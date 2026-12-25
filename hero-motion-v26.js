/* Small, bounded hero-only corrections. Original GLBs and NPC rigs stay untouched. */
window.DreamHeroMotionV26=function(T,actor,skin,bones,id,settings={}) {
  const v=()=>new T.Vector3(), q=()=>new T.Quaternion(), joint=n=>bones.get('mixamorig'+n);
  const armRatio=id==='mother'?Math.min(1.10,settings.mumArmLength??1.08):(settings.lokArmLength??1.22);
  for(const side of ['Left','Right']) {
    // Translate joints, rather than scaling bones: palms and sleeve widths retain their size.
    joint(side+'ForeArm').position.multiplyScalar(armRatio);
    joint(side+'Hand').position.multiplyScalar(armRatio);
  }
  skin.updateMatrixWorld(true);
  const bagParts=[];const p=v(),rootInverse=new T.Matrix4();
  actor.root.updateMatrixWorld(true);rootInverse.copy(actor.root.matrixWorld).invert();
  if(id==='mother')skin.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return;
    const g=mesh.geometry,position=g.attributes.position;
    const local=rootInverse.clone().multiply(mesh.matrixWorld);
    const anchor=v().set(-.185,1.23,-.005);
    const pivot=new T.Bone();pivot.name='Mum bag carrier';pivot.position.copy(anchor);
    actor.root.add(pivot);actor.root.updateMatrixWorld(true);
    const skeleton=mesh.skeleton,index=skeleton.bones.length;
    skeleton.bones.push(pivot);
    skeleton.boneInverses.push(pivot.matrixWorld.clone().invert().multiply(mesh.matrixWorld).multiply(mesh.bindMatrix.clone().invert()));
    if(skeleton.boneTexture)skeleton.boneTexture.dispose();
    skeleton.init();
    const ids=g.attributes.skinIndex,weights=g.attributes.skinWeight;
    const indices=[],bounds=new T.Box3(),smooth=T.MathUtils.smoothstep;
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(local);
      // Both sides of the woven tote, the gusset and the seam share the same carrier.
      // Fade into the shoulder and jacket in bind space, independent of UV seams.
      const lateral=smooth(-p.x,.137,.173);
      const satchel=smooth(p.z,.032,.067)*smooth(-p.x,.060,.112)*(1-smooth(p.y,.955,1.045));
      const coverage=Math.max(lateral,satchel)*smooth(p.y,.675,.738)*(1-smooth(p.y,1.18,1.31))*(1-smooth(-p.x,.291,.33));
      if(coverage<=0)continue;
      const old=['getX','getY','getZ','getW'].map(k=>[ids[k](i),weights[k](i)]).sort((a,b)=>b[1]-a[1]);
      const rem=(1-coverage)/(old[0][1]+old[1][1]+old[2][1]||1);
      ids.setXYZW(i,index,old[0][0],old[1][0],old[2][0]);
      weights.setXYZW(i,coverage,old[0][1]*rem,old[1][1]*rem,old[2][1]*rem);
      if(coverage>.99){indices.push(i);bounds.expandByPoint(p);}
    }
    ids.needsUpdate=weights.needsUpdate=true;
    bagParts.push({mesh,pivot,anchor,kind:1,bounds,indices:indices.length,vertexIndices:indices,angle:0,velocity:0,follow:v()});
  });
  const upper=joint('RightArm'),lower=joint('RightForeArm'),hand=joint('RightHand');
  const shoulderRest=upper.position.clone(),shoulderLocal=v();
  const a=v(),b=v(),c=v(),direction=v(),pole=v(),elbow=v(),target=v(),axis=v(),aim=v(),forward=v();
  const delta=q(),current=q(),parent=q(),rootQ=q();let lastSpeed=0,hold=0,time=0;
  const driver=v(),desiredFollow=v();
  
  const tote=bagParts.find(part=>part.kind===1);
  const gripPoint=v().set(-.252,1.012,.084),localGrip=v(),origin=v();
  const upperBind=upper.quaternion.clone(),lowerBind=lower.quaternion.clone();
  const leftAnkle=joint('LeftFoot'),rightAnkle=joint('RightFoot');
  const freeSwing=v(),strideVector=v();
  const palmOffset=v(),neutralWrist=hand.quaternion.clone();
  let handle,gripSocket;
  if(tote){
    // Centre of the closed finger curl in the imported hand bone's space.
    palmOffset.set(-.617,1.243,-.025).applyMatrix4(tote.mesh.skeleton.boneInverses[tote.mesh.skeleton.bones.indexOf(hand)]);
    gripSocket=new T.Object3D();gripSocket.position.copy(palmOffset);hand.add(gripSocket);
    const curve=new T.CatmullRomCurve3([
      v().set(-.203,1.095,-.057),v().set(-.24,1.041,.006),
      gripPoint.clone(),v().set(-.249,1.028,.113),v().set(-.212,1.099,.133)
    ].map(pt=>pt.sub(tote.anchor)));
    const webbing=new T.TubeGeometry(curve,20,.009,8,false),vertices=webbing.attributes.position;
    for(let ring=0;ring<=20;ring++){
      const centre=curve.getPointAt(ring/20);
      for(let j=0;j<9;j++){
        const i=ring*9+j;
        vertices.setX(i,centre.x+(vertices.getX(i)-centre.x)*.36);
      }
    }
    webbing.computeVertexNormals();
    handle=new T.Mesh(webbing,new T.MeshStandardMaterial({color:'#d9d4c8',roughness:.94}));
    handle.name='Mum • canvas hand loop';handle.matrixAutoUpdate=false;skin.add(handle);
  }
  function rotate(bone,child,end) {
    bone.getWorldPosition(a);child.getWorldPosition(b);axis.subVectors(b,a).normalize();aim.subVectors(end,a).normalize();
    delta.setFromUnitVectors(axis,aim);bone.getWorldQuaternion(current);bone.parent.getWorldQuaternion(parent).invert();
    bone.quaternion.copy(parent.multiply(delta.multiply(current)));bone.updateMatrixWorld(true);
  }
  const leftUpper=joint('LeftArm'),leftLower=joint('LeftForeArm'),leftHand=joint('LeftHand');
  const shoulder=v(),leftElbow=v(),leftWrist=v(),elbowGoal=v(),wristGoal=v();
  let leftWeight=0;
  function relaxLeftArm(dt,speed,phase,special){
    if(id!=='mother'||!leftUpper||!leftLower||!leftHand)return;
    const weight=T.MathUtils.damp(leftWeight,special||actor.propHeld||actor.phoneHeld?0:1,13,dt);
    leftWeight=weight;
    if(weight<.002||special||actor.propHeld||actor.phoneHeld)return;
    actor.root.getWorldQuaternion(rootQ);
    leftUpper.getWorldPosition(shoulder);leftLower.getWorldPosition(leftElbow);leftHand.getWorldPosition(leftWrist);
    const humerus=shoulder.distanceTo(leftElbow),forearm=leftElbow.distanceTo(leftWrist);
    // Read the animated feet, so a change of clip or cadence keeps the free
    // arm forward when the opposite foot is forward.
    rightAnkle.getWorldPosition(strideVector);leftAnkle.getWorldPosition(freeSwing);
    strideVector.sub(freeSwing).applyQuaternion(parent.copy(rootQ).invert());
    const swing=T.MathUtils.clamp(strideVector.z*1.25,-.62,.62)*T.MathUtils.smoothstep(speed,.06,.65);
    const side=Math.sign(actor.root.worldToLocal(p.copy(shoulder)).x)||1;
    elbowGoal.set(side*.14,-1,-.12+swing).normalize().applyQuaternion(rootQ).multiplyScalar(humerus).add(shoulder);
    elbowGoal.lerp(leftElbow,1-weight*.82);
    rotate(leftUpper,leftLower,elbowGoal);
    leftLower.getWorldPosition(leftElbow);leftHand.getWorldPosition(leftWrist);
    wristGoal.set(side*.025,-.95,.27+swing).normalize().applyQuaternion(rootQ).multiplyScalar(forearm).add(leftElbow);
    wristGoal.lerp(leftWrist,1-weight*.82);rotate(leftLower,leftHand,wristGoal);
  }
  function update(dt,speed,phase,special) {
    time+=dt;const step=Math.min(.033,Math.max(0,dt));
    const accel=T.MathUtils.clamp((speed-lastSpeed)/Math.max(.016,dt),-5,5);lastSpeed=speed;
    const handLead=Math.sin(phase*Math.PI*2)*.003*Math.min(speed,2);
    driver.set(0,Math.sin(phase*Math.PI*2+.5)*.002*Math.min(speed,2),handLead);
    for(const bag of bagParts) {
      const desired=T.MathUtils.clamp((-accel*.004+Math.sin(phase*Math.PI*2-.5)*.009*Math.min(speed,2))*(settings.bagSwing??1),-.075,.075);
      bag.velocity+=(34*(desired-bag.angle)-10*bag.velocity)*step;bag.angle+=bag.velocity*step;
      bag.pivot.rotation.set(bag.angle,0,Math.sin(time*.8)*.004+bag.angle*.24);
      // Follow body weight transfer but preserve the strap attachment height.
      // Damp the carry motion so the hand and handle move together.
      desiredFollow.copy(driver).multiplyScalar(bag.kind? .65:1);
      bag.follow.lerp(desiredFollow,1-Math.exp(-Math.max(0,dt)/.12));
      bag.pivot.position.copy(bag.anchor).add(bag.follow);
      bag.pivot.position.y-=.169;
      bag.pivot.position.z-=.033;
      bag.pivot.updateMatrixWorld(true);
    }
    const idle=1-T.MathUtils.smoothstep(speed,.08,.45);
    if(!special && idle>0) {
      const chest=joint('Spine2'),head=joint('Head');
      chest.rotation.z+=Math.sin(time*.83)*.008*idle*(settings.idleSway??1);
      chest.rotation.x+=Math.sin(time*1.7)*.004*idle;
      head.rotation.y+=Math.sin(time*.61)*.009*idle;
      skin.updateMatrixWorld(true);
    }
    relaxLeftArm(dt,speed,phase,special);
    if(!tote)return;
    // Phone/reach/bow/sit actions own this arm; ordinary locomotion holds the bag.
    const enabled=!actor.phoneHeld&&!actor.propHeld&&!special&&!actor.mourning;
    handle.matrix.copy(skin.matrixWorld).invert().multiply(tote.pivot.matrixWorld);
    handle.matrixWorldNeedsUpdate=true;handle.visible=!actor.mourning;
    for(const bag of bagParts){
      const mesh=bag.mesh,index=mesh.morphTargetDictionary?.BagGrip;
      if(index!==undefined)mesh.morphTargetInfluences[index]=T.MathUtils.damp(mesh.morphTargetInfluences[index],enabled?1:0,19,dt);
    }
    if(!enabled){hold=0;upper.position.copy(shoulderRest);upper.updateMatrixWorld(true);return;}
    hold=T.MathUtils.damp(hold,1,15,dt);
    upper.parent.getWorldQuaternion(parent).invert();actor.root.getWorldQuaternion(rootQ);
    shoulderLocal.set(-.032,-.004,0).applyQuaternion(rootQ).applyQuaternion(parent);
    upper.position.copy(shoulderRest).addScaledVector(shoulderLocal,hold);
    upper.quaternion.slerp(upperBind,hold);lower.quaternion.slerp(lowerBind,hold);
    upper.updateMatrixWorld(true);
    // Solve to the grip inside the curled fingers, keeping the wrist neutral.
    localGrip.copy(gripPoint).sub(tote.anchor);
    target.copy(localGrip);tote.pivot.localToWorld(target);
    hand.quaternion.slerp(neutralWrist,hold);hand.updateMatrixWorld(true);
    upper.getWorldPosition(a);lower.getWorldPosition(b);gripSocket.getWorldPosition(c);
    const l1=a.distanceTo(b),l2=b.distanceTo(c);origin.copy(a);
    target.lerp(c,1-hold);direction.subVectors(target,origin);
    const reach=T.MathUtils.clamp(direction.length(),Math.abs(l1-l2)+.001,(l1+l2)*.99);direction.normalize();
    actor.root.getWorldQuaternion(rootQ);
    forward.set(-.055,-.28,-.15).applyQuaternion(rootQ);
    pole.copy(forward).addScaledVector(direction,-forward.dot(direction)).normalize();
    const along=(l1*l1-l2*l2+reach*reach)/(2*reach),bend=Math.sqrt(Math.max(0,l1*l1-along*along));
    elbow.copy(origin).addScaledVector(direction,along).addScaledVector(pole,bend);
    target.copy(origin).addScaledVector(direction,reach);
    rotate(upper,lower,elbow);rotate(lower,gripSocket,target);

  }
  actor.heroMotionInfo={armRatio,bagVertices:bagParts.map(b=>({kind:b.kind,count:b.indices,bounds:b.bounds}))};
  return {update,bagParts};
};
