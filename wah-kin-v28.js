/* One distinctive supporting character, using the approved Meshy model and native gait. */
window.DreamWahKinV28=async function(T,scene,ground,isClear,planRoute,admitGuest) {
  const gltf=await new (DreamGLTFLoader(T))().loadAsync('models/wah-kin-rig-v28.glb');
  const root=new T.Group(),skin=gltf.scene;scene.add(root);root.add(skin);
  const bounds=new T.Box3().setFromObject(skin),height=bounds.max.y-bounds.min.y;skin.scale.setScalar(1.70/height);skin.position.y=-bounds.min.y*skin.scale.y;
  root.position.set(-15.92,0,1.98);root.updateMatrixWorld(true);
  const bones=new Map();skin.traverse(o=>{if(o.isBone){o.name=o.name.replace(/:/g,'');bones.set(o.name,o);}if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.material.roughness=.84;o.material.metalness=0;}});
  const joint=n=>bones.get('mixamorig'+n),v=()=>new T.Vector3(),q=()=>new T.Quaternion();
  const tracks=DreamWahKinWalkV25.map(t=>{const b=bones.get(t.bone);return !b?null:t.type==='position'?new T.VectorKeyframeTrack(b.uuid+'.position',t.times,t.values):new T.QuaternionKeyframeTrack(b.uuid+'.quaternion',t.times,t.values);}).filter(Boolean);
  const mixer=new T.AnimationMixer(skin),clip=new T.AnimationClip('walk',-1,tracks),action=mixer.clipAction(clip).play();action.paused=true;
  const rest=[...bones.values()].map(b=>({b,q:b.quaternion.clone(),p:b.position.clone()}));
  const p=v(),a=v(),b=v(),c=v(),target=v(),axis=v(),aim=v(),pole=v(),elbow=v(),origin=v(),head=v(),mouth=v();
  const current=q(),parent=q(),delta=q(),rootQ=q();
  const teaCanvas=document.createElement('canvas');teaCanvas.width=128;teaCanvas.height=256;const ink=teaCanvas.getContext('2d');ink.fillStyle='#e4bf21';ink.fillRect(0,0,128,256);ink.fillStyle='#285e32';ink.font='bold 33px sans-serif';ink.fillText('VLT',18,104);ink.font='19px "PingFang TC",sans-serif';ink.fillText('檸檬茶',19,144);ink.strokeStyle='#fff4a3';ink.lineWidth=4;ink.beginPath();ink.arc(63,197,29,0,Math.PI*2);ink.stroke();
  const map=new T.CanvasTexture(teaCanvas);map.colorSpace=T.SRGBColorSpace;
  const gripHand=joint('LeftHand');
  if(!gripHand)throw new Error('Wah Kin is missing his left-hand bone');
  const carton=new T.Group();gripHand.add(carton);
  const handScale=gripHand.getWorldScale(v());carton.scale.set(1/handScale.x,1/handScale.y,1/handScale.z);
  const palmLong=joint('LeftHandMiddle1').position.clone().normalize();
  const across=joint('LeftHandIndex1').position.clone().sub(joint('LeftHandPinky1').position).normalize();
  const palmNormal=v().crossVectors(palmLong,across).normalize();
  // Place the broad face against the pads below the knuckles. The top of the
  // pack points towards the index finger, letting the fingers wrap its narrow edge.
  carton.position.copy(joint('LeftHandMiddle1').position).multiplyScalar(.93).addScaledVector(palmNormal,.022/handScale.x);
  const gripUp=v().crossVectors(palmNormal,palmLong).normalize();
  const gripFront=v().crossVectors(palmLong,gripUp).normalize();
  carton.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(palmLong,gripUp,gripFront));
  const gripRotation=carton.quaternion.clone(),handGoal=q(),socketOffset=v(),wristGoal=v(),cartonGoal=v();
  const fingerGrip=[];
  for(const [i,finger] of ['Index','Middle','Ring','Pinky'].entries()){
    const y=.023-i*.014;
    for(const [segment,x,z] of [[1,.032,-.017],[2,.032,.009],[3,.021,.023]]){
      const bone=joint('LeftHand'+finger+segment),child=bone.children.find(o=>o.isBone);
      if(!child)continue;
      const direction=bone.worldToLocal(carton.localToWorld(v().set(x,y,z))).normalize();
      const pose=bone.quaternion.clone().multiply(q().setFromUnitVectors(child.position.clone().normalize(),direction));
      fingerGrip.push({name:bone.name,bone,pose});bone.quaternion.copy(pose);bone.updateMatrixWorld(true);
    }
  }
  // Oppose the thumb on the far face; store the solved pose for both character rigs.
  for(const [segment,x,y,z] of [[1,-.035,.023,-.013],[2,-.032,.019,.010]]){
    const bone=joint('LeftHandThumb'+segment),child=joint('LeftHandThumb'+(segment+1));
    const goal=carton.localToWorld(v().set(x,y,z));
    const direction=bone.worldToLocal(goal).normalize();
    const pose=bone.quaternion.clone().multiply(q().setFromUnitVectors(child.position.clone().normalize(),direction));
    fingerGrip.push({name:bone.name,bone,pose});bone.quaternion.copy(pose);bone.updateMatrixWorld(true);
  }
  const inverseGrip=gripRotation.clone().invert();
  const palmIn=q().setFromAxisAngle(v().set(0,1,0),-1.82),cartonRotation=q(),tiltAxis=v().set(1,0,0),strawTip=v().set(.0206,.1301,0);
  const paper=new T.Mesh(new T.BoxGeometry(.059,.113,.039),new T.MeshStandardMaterial({map,roughness:.9}));carton.add(paper);
  const strawMaterial=new T.MeshStandardMaterial({color:'#e6e4d4',roughness:.74});const straw=new T.Mesh(new T.CylinderGeometry(.0018,.0018,.075,7),strawMaterial);straw.position.set(.015,.093,0);straw.rotation.z=-.15;carton.add(straw);
  // Apply the reference lettering to the shirt surface, never a floating plane.
  const labelCanvas=document.createElement('canvas');labelCanvas.width=128;labelCanvas.height=384;
  const label=labelCanvas.getContext('2d');label.clearRect(0,0,128,384);label.fillStyle='#e8e8d6';label.font='bold 80px "Songti TC",serif';label.textAlign='center';
  ['毅','進','社'].forEach((ch,i)=>label.fillText(ch,64,93+i*118));
  const labelMap=new T.CanvasTexture(labelCanvas);labelMap.colorSpace=T.SRGBColorSpace;
  skin.traverse(mesh=>{if(!mesh.isSkinnedMesh)return;
    const bindToCharacter=root.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
    mesh.material.onBeforeCompile=shader=>{
      shader.uniforms.wahBind={value:bindToCharacter};shader.uniforms.wahLetters={value:labelMap};
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 wahBind; varying vec3 wahCloth;').replace('#include <project_vertex>','wahCloth=(wahBind*vec4(position,1.0)).xyz;\n#include <project_vertex>');
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D wahLetters; varying vec3 wahCloth;').replace('#include <map_fragment>',`#include <map_fragment>
        if(wahCloth.x>0.025 && wahCloth.x<0.175 && wahCloth.y>1.20 && wahCloth.y<1.39 && wahCloth.z> -0.04){
          float pale=smoothstep(0.025,0.08,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.023,0.205,0.052),pale);
          vec2 letterUv=vec2((wahCloth.x-0.075)/0.058,(wahCloth.y-1.225)/0.15);
          if(letterUv.x>=0.0 && letterUv.x<=1.0 && letterUv.y>=0.0 && letterUv.y<=1.0){vec4 lettering=texture2D(wahLetters,letterUv);diffuseColor.rgb=mix(diffuseColor.rgb,lettering.rgb,lettering.a);}
        }
      `);
    };mesh.material.customProgramCacheKey=()=> 'wah-original-lettering-v25d';mesh.material.needsUpdate=true;
  });
  const bagBones=[];
  skin.traverse(mesh=>{
    if(!mesh.isSkinnedMesh || !mesh.material.map?.image)return;
    const image=mesh.material.map.image,canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    const geometry=mesh.geometry,pos=geometry.attributes.position,uv=geometry.attributes.uv,indices=[];const fromMesh=root.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
    for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i).applyMatrix4(fromMesh);if(p.x>-.18||p.y<.66||p.y>1.23)continue;const u=T.MathUtils.clamp(Math.floor(uv.getX(i)*image.width),0,image.width-1),w=T.MathUtils.clamp(Math.floor((1-uv.getY(i))*image.height),0,image.height-1),k=(w*image.width+u)*4;if(Math.max(pixels[k],pixels[k+1],pixels[k+2])<105&&Math.abs(pixels[k]-pixels[k+2])<27)indices.push(i);}
    if(indices.length<20)return;const bone=new T.Bone();bone.position.set(-.24,1.20,0);root.add(bone);root.updateMatrixWorld(true);const skeleton=mesh.skeleton,index=skeleton.bones.length;skeleton.bones.push(bone);skeleton.boneInverses.push(bone.matrixWorld.clone().invert().multiply(mesh.matrixWorld).multiply(mesh.bindMatrix.clone().invert()));skeleton.init();if(skeleton.boneTexture){skeleton.boneTexture.dispose();skeleton.boneTexture=null;}
    for(const i of indices){geometry.attributes.skinIndex.setXYZW(i,index,0,0,0);geometry.attributes.skinWeight.setXYZW(i,1,0,0,0);}geometry.attributes.skinIndex.needsUpdate=geometry.attributes.skinWeight.needsUpdate=true;bagBones.push(bone);
  });
  function rotate(bone,child,end){bone.getWorldPosition(a);child.getWorldPosition(b);axis.subVectors(b,a).normalize();aim.subVectors(end,a).normalize();delta.setFromUnitVectors(axis,aim);bone.getWorldQuaternion(current);bone.parent.getWorldQuaternion(parent).invert();bone.quaternion.copy(parent.multiply(delta.multiply(current)));bone.updateMatrixWorld(true);}
  function solveArm(upper,lower,hand,end,orientation,left){
    upper.getWorldPosition(origin);lower.getWorldPosition(b);hand.getWorldPosition(c);
    const l1=origin.distanceTo(b),l2=b.distanceTo(c);
    axis.subVectors(end,origin);
    const length=T.MathUtils.clamp(axis.length(),Math.abs(l1-l2)+.001,(l1+l2)*.995);
    axis.normalize();
    // Keep the drinking elbow on the sleeve side as the wrist moves towards the chin.
    pole.set(left?.94:-.51,left?-.58:-.94,left?.34:-.30).applyQuaternion(orientation);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const along=(l1*l1-l2*l2+length*length)/(2*length);
    elbow.copy(origin).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
    p.copy(origin).addScaledVector(axis,length);
    rotate(upper,lower,elbow);rotate(lower,hand,p);
  }
  function reach(side,end){
    solveArm(joint(side+'Arm'),joint(side+'ForeArm'),joint(side+'Hand'),end,rootQ,side==='Left');
  }
  DreamFaces.bind(T,skin,'wahkin');
  const tableDrink=carton.clone(true);
  tableDrink.scale.setScalar(1);
  tableDrink.quaternion.identity();
  tableDrink.visible=false;
  scene.add(tableDrink);
  let qaHold=0;
  let phase=0,distance=0,nextSip=5+Math.random()*8,direction=1,mode='walk',elapsed=0,sips=0,nextSweat=Infinity,pace=0,bagAngle=0;
  const stops=[{x:2.2,z:1.7},{x:2.2,z:-1.45,linger:3.5},{x:2.2,z:1.7},{x:-12.4,z:1.52},{x:-15.15,z:1.74,meal:true}];
  let stop=stops.length-1,path=[],retry=0,linger=0,service=false;
  // Roll the forearm about its elbow-to-wrist axis before bending the wrist.
  const lowerWorld=q(), wristWorld=q(), desiredDelta=q(), twist=q(), rollAxis=v();
  function alignGrip(hand,rest,goal){
    const lower=hand.parent;
    lower.getWorldQuaternion(lowerWorld);
    rollAxis.copy(hand.position).normalize().applyQuaternion(lowerWorld);
    wristWorld.copy(lowerWorld).multiply(rest);
    desiredDelta.copy(goal).multiply(wristWorld.invert());
    let roll=2*Math.atan2(desiredDelta.x*rollAxis.x+desiredDelta.y*rollAxis.y+desiredDelta.z*rollAxis.z,desiredDelta.w);
    roll=Math.atan2(Math.sin(roll),Math.cos(roll));
    twist.setFromAxisAngle(rollAxis,T.MathUtils.clamp(roll,-1.50,1.50));
    lower.parent.getWorldQuaternion(parent).invert();
    lower.quaternion.copy(parent.multiply(twist).multiply(lowerWorld));
    lower.getWorldQuaternion(parent).invert();
    hand.quaternion.copy(rest).rotateTowards(parent.multiply(goal),1.05);
    hand.updateMatrixWorld(true);
  }
  const relaxedWrist=joint('LeftHand').quaternion.clone();
  function update(dt,time,player,conversation=false){
    if(service)return;
    let moved=0;retry-=dt;linger=Math.max(0,linger-dt);
    const pos=root.position,goal=stops[stop];
    if(!conversation && !linger && !qaHold){
      if(Math.hypot(goal.x-pos.x,goal.z-pos.z)<.07){
        if(goal.meal){
          if(admitGuest(guestActor)){service=true;return;}
          stop=0;linger=.45;
        }else{linger=goal.linger||0;stop=(stop+1)%stops.length;}
        path=[];
      }else{
        if(!path.length&&retry<=0){path=planRoute(pos,goal,.22)||[];retry=1.8;}
        if(path.length){
          const dx=path[0].x-pos.x,dz=path[0].z-pos.z,d=Math.hypot(dx,dz);
          const step=Math.min(d,.92*dt),x=pos.x+step*dx/(d||1),z=pos.z+step*dz/(d||1);
          if(isClear(x,z,.22)){
            pos.set(x,ground(z,x),z);moved=step;if(d<.06)path.shift();
            const yaw=Math.atan2(dx,dz);root.rotation.y+=Math.atan2(Math.sin(yaw-root.rotation.y),Math.cos(yaw-root.rotation.y))*(1-Math.exp(-dt*5));
          }else if(retry<=0){path=[];}
        }
      }
    }
    pose(moved,dt,time,conversation);
  }
  function pose(moved,dt,time,conversation){
    pace=moved/Math.max(.001,dt);
    distance+=moved;phase=(phase+moved/1.02)%1;
    // Subtle unequal timing is a performance direction, not an exaggerated marching gait.
    action.time=(phase<.5?phase*.97:.485+(phase-.5)*1.03)*clip.duration;mixer.update(0);
    if(pace<.1)for(const state of rest){state.b.quaternion.copy(state.q);state.b.position.copy(state.p);}
    const hips=joint('Hips');hips.rotation.z+=Math.sin(phase*Math.PI*2)*.012; joint('Spine2').rotation.z+=Math.sin(time*.8)*.008;
    skin.updateMatrixWorld(true);root.getWorldQuaternion(rootQ);joint('Head').getWorldPosition(head);
    if(qaHold>0){qaHold=Math.max(0,qaHold-dt);mode='sip';elapsed=.8;}else if(conversation){mode='walk';elapsed=0;nextSip=Math.max(nextSip,distance+3);}else elapsed+=dt;
    if(mode==='walk'&&distance>nextSip){mode='sip';elapsed=0;sips++;}
    if(mode==='walk'&&time>nextSweat){mode='sweat';elapsed=0;nextSweat=Infinity;}
    let lift=0;if(mode==='sip'){lift=T.MathUtils.smoothstep(elapsed,0,.45)*(1-T.MathUtils.smoothstep(elapsed,2.0,2.5));if(elapsed>2.5){mode='walk';nextSip=distance+7+Math.random()*12;if(sips%2===0)nextSweat=time+4+Math.random()*9;}}
    if(carton.visible){
      cartonGoal.set(.195+.009*Math.sin(phase*2*Math.PI),1.10,.255);root.localToWorld(cartonGoal);
      mouth.copy(head).add(p.set(.007,.010,.123).applyQuaternion(rootQ));
      cartonRotation.setFromAxisAngle(tiltAxis,-.52*lift).premultiply(rootQ).multiply(palmIn);
      target.copy(mouth).sub(p.copy(strawTip).applyQuaternion(cartonRotation));cartonGoal.lerp(target,lift);
      cartonGoal.addScaledVector(p.set(.062,0,.085).applyQuaternion(rootQ),Math.sin(Math.PI*lift));
      handGoal.copy(cartonRotation).multiply(inverseGrip);
      socketOffset.copy(carton.position).multiply(handScale).applyQuaternion(handGoal);
      wristGoal.copy(cartonGoal).sub(socketOffset);reach('Left',wristGoal);
      alignGrip(gripHand,relaxedWrist,handGoal);
      if(lift>.01){
        const tip=carton.localToWorld(p.copy(strawTip));
        wristGoal.addScaledVector(target.copy(mouth).sub(tip),lift);
        reach('Left',wristGoal);alignGrip(gripHand,relaxedWrist,handGoal);
      }
      for(const finger of fingerGrip)finger.bone.quaternion.copy(finger.pose);
      gripHand.updateMatrixWorld(true);
    }
    if(pace<.1&&mode!=='sweat'){root.localToWorld(target.set(-.23,.91,.05));reach('Right',target);}
    if(mode==='sweat'){const weight=T.MathUtils.smoothstep(elapsed,0,.4)*(1-T.MathUtils.smoothstep(elapsed,1.2,1.7));joint('RightHand').getWorldPosition(c);target.copy(head).add(p.set(-.025+Math.sin(elapsed*9)*.024,.075,.115).applyQuaternion(rootQ));target.lerp(c,1-weight);reach('Right',target);if(elapsed>1.7)mode='walk';}
    bagAngle=T.MathUtils.damp(bagAngle,Math.sin(phase*Math.PI*2-.45)*.035*Math.min(1,pace),8,dt);bagBones.forEach(bone=>{bone.rotation.x=bagAngle;bone.rotation.z=bagAngle*.3;});
  }
  const hipRest=q(),kneeRest=q();
  const guestActor={
    root,hand:joint('RightHand'),name:'華健',preferredMeal:'豬腦麵',
    handleCarton(state,time,seat,food){
      const placing=state==='setDown';
      const progress=T.MathUtils.smoothstep(time,.18,.88);
      const returning=T.MathUtils.smoothstep(time,1.04,1.60);
      const contact=progress*(1-returning);
      const side=Math.sign(seat.x-food.x);
      tableDrink.position.set(food.x+.10*side,food.y-.05+.115/2,food.z+.17*side);
      root.updateWorldMatrix(true,true);
      root.getWorldQuaternion(rootQ);
      root.localToWorld(cartonGoal.set(.23,.99,.18));
      cartonGoal.lerp(tableDrink.position,contact);
      cartonGoal.y+=.035*Math.sin(contact*Math.PI);
      handGoal.copy(rootQ).multiply(palmIn).multiply(inverseGrip);
      socketOffset.copy(carton.position).multiply(handScale).applyQuaternion(handGoal);
      reach('Left',wristGoal.copy(cartonGoal).sub(socketOffset));
      alignGrip(gripHand,relaxedWrist,handGoal);
      const holding=placing?time<.88:time>=.88;
      carton.visible=holding;
      tableDrink.visible=!holding;
      if(holding)for(const finger of fingerGrip)finger.bone.quaternion.copy(finger.pose);
      return time>=1.62;
    },
    animate(speed,dt,time){pose(speed*dt,dt,time,true);},
    sit(weight=1){
      root.updateMatrixWorld(true);
      for(const side of ['Left','Right']){
        const thigh=joint(side+'UpLeg'),shin=joint(side+'Leg'),foot=joint(side+'Foot');
        hipRest.copy(thigh.quaternion);kneeRest.copy(shin.quaternion);
        thigh.getWorldPosition(origin);target.copy(origin).add(p.set(0,-.045,.4).applyQuaternion(rootQ));rotate(thigh,shin,target);
        shin.getWorldPosition(origin);target.copy(origin).add(p.set(0,-.4,.045).applyQuaternion(rootQ));rotate(shin,foot,target);
        if(weight<1){thigh.quaternion.slerp(hipRest,1-weight);shin.quaternion.slerp(kneeRest,1-weight);}
      }
    },
    reach(end){reach('Right',end);},
    finishMeal(){service=false;stop=0;path=[];retry=0;linger=.8;}
  };
  function contact(actor){const pos=actor.root.position,dx=root.position.x-pos.x,dz=root.position.z-pos.z,d=Math.hypot(dx,dz);if(d>.5||d<.001)return;const push=(.5-d)*.65,x=root.position.x+dx/d*push,z=root.position.z+dz/d*push;if(isClear(x,z,.22))root.position.set(x,ground(z),z);else{pos.x-=dx/d*(.5-d);pos.z-=dz/d*(.5-d);}}
  return {root,skin,carton,gripHand,gripRotation,palmIn,fingerGrip,alignGrip,solveArm,relaxedWrist,previewSip(){if(window.DreamQA)qaHold=7;},update,contact,near(position){return position.distanceToSquared(root.position)<1.65*1.65;}};
};
