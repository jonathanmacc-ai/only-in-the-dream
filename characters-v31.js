/* Meshy hero skins; original actor controllers remain the authority for gameplay. */
window.DreamCharactersV31 = async function (THREE, actors, note, groundAt=()=>0, tuning={},options={}) {
  const Loader = window.DreamGLTFLoader(THREE), loader = new Loader();
  const skins = [],pendingDetails=[];
  for (const [id, actor, url, provided] of (options.entries??[
    ['mother', actors.mother, 'models/mum-core-v28.glb'],
    ['girl', actors.girl, 'models/lok-yee-rig-v28.glb']
  ])) {
    note.textContent = 'Loading '+(id==='girl'?'Lok Yee':'Mum')+' character…';
    const gltf = provided??await loader.loadAsync(url,DreamStartupV28.progress(note,'Loading '+(id==='girl'?'Lok Yee':'Mum')));
    const skin = gltf.scene, carrier = actor.skeleton;
    if (!carrier) throw new Error('Missing character control rig');
    const bounds = new THREE.Box3().setFromObject(skin);
    const scale = 1.70 / (bounds.max.y-bounds.min.y);
    skin.scale.setScalar(scale); skin.position.y = -bounds.min.y*scale;
    const oldMeshes = [];
    carrier.rig.traverse(o => {if(o.isMesh)oldMeshes.push(o);});
    actor.root.add(skin); actor.root.updateMatrixWorld(true);
    const bones = new Map(), materials = [], mourning = {value:0};
    skin.traverse(o => {
      if (o.isBone) bones.set(o.name.replace(/:/g,''),o);
      if (o.isMesh) {
        if(id==='girl'&&matchMedia('(pointer:coarse)').matches&&o.material.map){
          const map=o.material.map;
          o.material=new THREE.MeshLambertMaterial({map,side:o.material.side,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.12});
        }
        o.castShadow = true; o.receiveShadow = !matchMedia('(pointer:coarse)').matches; o.frustumCulled = false;
        for (const m of (Array.isArray(o.material)?o.material:[o.material])) {
          m.roughness = Math.max(.60,m.roughness ?? .85); m.metalness = 0;
          materials.push(m);
        }
      }
    });
    for(const detail of gltf.parser.json.extras?.dreamDeferredMaterials??[])pendingDetails.push(async()=>{
      const texture=await gltf.parser.getDependency('texture',detail.texture),original=await gltf.parser.getDependency('material',detail.material);
      for(const m of new Set(materials))if(m.name===original.name){m[detail.property]=texture;if(detail.property==='roughnessMap')m.metalnessMap=texture;if(detail.property==='normalMap')m.normalScale.set(detail.scale,detail.scale);m.needsUpdate=true;}
    });
    const joint = name => bones.get('mixamorig'+name);
    if (!joint('Hips') || !joint('Head')) throw new Error('Unsupported hero skeleton');
    const heroMotion=id==='wahkin'?{update(){}}:DreamHeroMotionV26(THREE,actor,skin,bones,id,tuning);
    const wardrobe=id==='wahkin'?{set(){},pieces:[]}:DreamFuneralWardrobeV26(THREE,actor,skin,bones,id,heroMotion);wardrobe.set(false);
    if(id!=='wahkin')DreamFaces.bind(THREE,skin,id);
    const bindHipInRoot=new THREE.Vector3();joint('Hips').getWorldPosition(bindHipInRoot);actor.root.worldToLocal(bindHipInRoot);
    const neutralControllerHip=new THREE.Vector3(0,.837,0),hipShift=new THREE.Vector3();
    let speed=0,phase=0,special=false,runBlend=0,clock=0,lastPlant=-1;
    const footImpacts=[];
    const supportGround=(z,x=actor.root.position.x)=>{
      const base=actor.supportFloor??actor.root.position.y;
      const floor=groundAt(z,x,actor.root.position.y);
      return actor.onStairs?THREE.MathUtils.clamp(floor,base-.18,base+.18):Math.max(floor,base);
    };
    const grounding=DreamGroundingV21(THREE,actor,bones,supportGround,point=>{
      if(speed>.45 && clock-lastPlant>.22){
        footImpacts.push({x:point.x,z:point.z,pace:speed,running:runBlend,scuff:false,landing:false});
        lastPlant=clock;
      }
    },tuning);
    actor.takeFootImpact=()=>footImpacts.shift();
    actor.feet=[joint('LeftFoot'),joint('RightFoot')];
    const mixer = new THREE.AnimationMixer(skin);
    const clips = id==='wahkin'?{walk:window.DreamWahKinWalkV25,run:window.DreamWahRunV31}:window.DreamCharacterClips[id];
    const actions = {};
    for (const name of ['walk','run']) {
      const tracks = clips[name].map(t => {
        const bone = bones.get(t.bone);
        return bone ? t.type==='position'?new THREE.VectorKeyframeTrack(bone.uuid+'.position',t.times,t.values):new THREE.QuaternionKeyframeTrack(bone.uuid+'.quaternion',t.times,t.values) : null;
      }).filter(Boolean);
      const clip = new THREE.AnimationClip(name,-1,tracks);
      actions[name] = mixer.clipAction(clip).play();
      actions[name].paused = true;
    }
    const rootQ = new THREE.Quaternion(), inverseRoot = new THREE.Quaternion();
    actor.root.getWorldQuaternion(rootQ); inverseRoot.copy(rootQ).invert();
    const sourcePoint = new THREE.Vector3(), endPoint = new THREE.Vector3();
    const desired = new THREE.Quaternion(), parentQ = new THREE.Quaternion(), deltaQ = new THREE.Quaternion();
    const direction = new THREE.Vector3(), restDirection = new THREE.Vector3();
    const mapping = [];
    function link(name, start, end, forward = false) {
      const bone = joint(name); if(!bone)return;
      const child = bone.children.find(o=>o.isBone) || bone.children[0];
      bone.getWorldPosition(sourcePoint);
      if (forward) endPoint.copy(sourcePoint).add(new THREE.Vector3(0,0,1));
      else if(child) child.getWorldPosition(endPoint);
      else return;
      const q = new THREE.Quaternion(); bone.getWorldQuaternion(q);
      const controllerToBone=forward?start.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q):null;
      mapping.push({name,bone,start,end,forward,controllerToBone,restQ:inverseRoot.clone().multiply(q),
        restDir:endPoint.clone().sub(sourcePoint).normalize().applyQuaternion(inverseRoot)});
    }
    link('Spine',carrier.hip,carrier.chest);
    link('Spine1',carrier.chest,carrier.neck);
    link('Spine2',carrier.chest,carrier.neck);
    link('Neck',carrier.neck,carrier.head);
    link('Head',carrier.head,null,true);
    for (const [i, side] of ['Left','Right'].entries()) {
      // Original controller index 0 is the character's right side.
      const index = side==='Left'?1:0, arm=carrier.arms[index], leg=carrier.legs[index];
      link(side+'Arm',arm.shoulder,arm.elbow);
      link(side+'ForeArm',arm.elbow,arm.hand);
      link(side+'UpLeg',leg.thigh,leg.knee);
      link(side+'Leg',leg.knee,leg.foot);
      link(side+'Foot',leg.foot,null,true);
    }
    // Measure source stride on the actual skeleton, instead of assuming equal leg lengths.
    const measuredStride={};
    const projection=new THREE.Vector3(), facing=new THREE.Vector3(0,0,1);
    actor.root.getWorldQuaternion(rootQ);facing.applyQuaternion(rootQ);
    for(const name of ['walk','run']) {
      const action=actions[name];actions.walk.setEffectiveWeight(name==='walk'?1:0);actions.run.setEffectiveWeight(name==='run'?1:0);
      let min=Infinity,max=-Infinity;
      for(let i=0;i<=36;i++) {
        action.time=action.getClip().duration*i/36;mixer.update(0);skin.updateMatrixWorld(true);
        joint('LeftFoot').getWorldPosition(projection);const z=projection.dot(facing);min=Math.min(min,z);max=Math.max(max,z);
      }
      measuredStride[name]=THREE.MathUtils.clamp((max-min)/(name==='walk'?.55:.43),id==='girl'?.70:1.0,name==='walk'?1.65:2.6);
    }
    actions.walk.setEffectiveWeight(1);actions.run.setEffectiveWeight(0);
    const smoothedBones=[...bones.values()].map(bone=>({bone,q:bone.quaternion.clone()}));
    const smoothedHip=new THREE.Vector3();let posed=false;

    const animate=actor.animate;
    actor.animate=function(pace,dt,...args) {
      speed=pace; special=false;
      const travel=pace*dt;
      const mix=THREE.MathUtils.smoothstep(pace,1.85,2.75);
      const cycle=THREE.MathUtils.lerp(measuredStride.walk*((tuning.strideTime??1.1)/1.1),measuredStride.run,mix);
      phase=(phase+travel/Math.max(.1,cycle))%1;
      animate.call(actor,pace,dt,...args);
      return null; // Foot contacts now come from the visible skinned feet.
    };
    for (const name of ['reach','sit','lookOut','bow','jumpPose','streetGesture','recoverBalance']) {
      const fn=actor[name]; if(!fn)continue;
      actor[name]=function(...args){special=true;return fn.apply(actor,args);};
    }
    const originalMourning=actor.setMourning;
    actor.setMourning=wearing=>{actor.mourning=wearing;wardrobe.set(wearing);if(id!=='wahkin')originalMourning?.(wearing);};
    function poseFromController(upperOnly=false) {
      actor.root.updateMatrixWorld(true); actor.root.getWorldQuaternion(rootQ);
      if(!upperOnly) {
        const hips=joint('Hips');
        hipShift.copy(carrier.hip.position).sub(neutralControllerHip);
        sourcePoint.copy(bindHipInRoot).add(hipShift);actor.root.localToWorld(sourcePoint);
        hips.parent.worldToLocal(sourcePoint); hips.position.copy(sourcePoint);
        hips.updateMatrixWorld(true);
      }
      for(const item of mapping) {
        if(upperOnly&&!((actor.phoneHeld&&['RightArm','RightForeArm'].includes(item.name))||(actor.propHeld&&['LeftArm','LeftForeArm'].includes(item.name))))continue;
        const {bone,start,end,forward,controllerToBone,restQ,restDir}=item;
        if(forward){start.getWorldQuaternion(desired).multiply(controllerToBone);bone.parent.getWorldQuaternion(parentQ).invert();bone.quaternion.copy(parentQ.multiply(desired));bone.updateMatrixWorld(true);continue;}
        start.getWorldPosition(sourcePoint);
        if(forward) endPoint.set(0,0,1).applyQuaternion(start.getWorldQuaternion(desired)).add(sourcePoint);
        else end.getWorldPosition(endPoint);
        direction.subVectors(endPoint,sourcePoint).normalize();
        restDirection.copy(restDir).applyQuaternion(rootQ);
        deltaQ.setFromUnitVectors(restDirection,direction);
        desired.copy(deltaQ).multiply(parentQ.copy(rootQ).multiply(restQ));
        bone.parent.getWorldQuaternion(parentQ).invert();
        bone.quaternion.copy(parentQ.multiply(desired)); bone.updateMatrixWorld(true);
      }
    }
    function update(dt) {
      if(!actor.root.visible)return;
      const target=THREE.MathUtils.smoothstep(speed,1.85,2.75);
      runBlend=THREE.MathUtils.damp(runBlend,target,8,dt);
      for(const [name,action] of Object.entries(actions)) {
        action.time=phase*action.getClip().duration;
        action.setEffectiveWeight(name==='run'?runBlend:1-runBlend);
      }
      mixer.update(0);
      if(speed<.20 || (special && !actor.phonePoseOnly)) poseFromController();
      else if(actor.phoneHeld||actor.propHeld) poseFromController(true);
      const blend=posed?1-Math.exp(-Math.max(0,dt)*3/(tuning.poseBlend??.16)):1;
      for(const state of smoothedBones) {
        state.q.slerp(state.bone.quaternion,blend);state.bone.quaternion.copy(state.q);
      }
      const hips=joint('Hips');
      if(!posed)smoothedHip.copy(hips.position);else smoothedHip.lerp(hips.position,blend);
      hips.position.copy(smoothedHip);posed=true;
      skin.updateMatrixWorld(true);
      clock+=dt;
      if(dt>0)grounding.update(dt,!special || actor.phonePoseOnly);
      if(!actor.mingBody)heroMotion.update(dt,speed,phase,special && !actor.phonePoseOnly);
    }
    // Preserve held-item attachments on the original gameplay rig.
    oldMeshes.forEach(o=>{o.visible=false;});
    actor.heroSkin=skin;actor.heroBones=bones;
    // Held items follow the visible palm, while the original hand joint still drives IK.
    const palm=new THREE.Group();palm.position.set(0,-.035,.015);joint('RightHand').add(palm);actor.hand=palm;
    skins.push({update,skin,id});
    update(0);
  }
  return {update(dt){for(const skin of skins)if(!skin.disabled)skin.update(dt);},skins,async warmDetails(){for(const load of pendingDetails){await load();await DreamStartupV28.idle();}}};
};
