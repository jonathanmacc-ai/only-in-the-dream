// Keep the device at palm scale even where the imported armature uses different units.
function fitReadingPhone(T,phone,hand,head,size){
  const tmp=phone.userData.gripMath??={scale:new T.Vector3(),eye:new T.Vector3(),origin:new T.Vector3(),up:new T.Vector3(),matrix:new T.Matrix4(),q:new T.Quaternion()};
  hand.getWorldScale(tmp.scale);
  phone.scale.set(size/tmp.scale.x,size/tmp.scale.y,size/tmp.scale.z);
  const finger=hand.children.find(c=>c.isBone);
  if(finger)phone.position.copy(finger.position).multiplyScalar(.58);
  else phone.position.set(.038,-.038,.074);
  phone.getWorldPosition(tmp.origin);head.getWorldPosition(tmp.eye);
  tmp.up.set(0,1,0);
  // The model's illuminated surface faces local +Z.
  tmp.matrix.lookAt(tmp.eye,tmp.origin,tmp.up);
  phone.quaternion.setFromRotationMatrix(tmp.matrix);
  hand.getWorldQuaternion(tmp.q).invert();phone.quaternion.premultiply(tmp.q);
}
// One lazy asset supplies the stationary doorway encounter and the playable skin.
function createMingTak(T,home,mother,phone,access,street,nav){
  const neighbour=access.neighbour;
  const sourceBones=mother.heroBones;
  const npc=new T.Group();
  npc.name='明德 · Ming Tak';npc.position.set(neighbour.x,0,neighbour.z);npc.rotation.y=Math.PI;
  home.root.add(npc);
  const routine=createMingRoutine(T,npc,home,street,access,nav);
  const mobile=new T.Group(),caseMat=new T.MeshStandardMaterial({color:'#202c33',roughness:.45});
  const shell=new T.Mesh(new T.BoxGeometry(.061,.112,.009),caseMat);
  const screen=new T.Mesh(new T.PlaneGeometry(.052,.093),new T.MeshBasicMaterial({color:'#98b7c3'}));
  screen.position.z=.005;mobile.add(shell,screen);mobile.position.set(-.007,-.026,.022);mobile.rotation.set(-1.32,0,0);
  let phase=0,cycleMixer,walkAction,runAction;const sampleBones=new Map();
  function poseNpc(speed,dt,time,reading){
    const stride=T.MathUtils.smoothstep(speed,.02,.86);
    phase=(phase+speed*dt/1.29)%1;
    const run=T.MathUtils.smoothstep(speed,1.65,2.75);
    for(const [action,weight] of [[walkAction,1-run],[runAction,run]]){
      action.time=phase*action.getClip().duration;action.setEffectiveWeight(weight);
    }
    cycleMixer.update(0);
    skin.position.y=0;retarget(true,stride);
    bones.get('Head').rotation.set(reading?.29:.13,.024*Math.sin(time*.65),0);
    if(reading){
      const arm=bones.get('RightArm'),fore=bones.get('RightForeArm');
      arm.rotation.set(-.29,0,.045);fore.rotation.set(-1.55,-.16,0);
      fitReadingPhone(T,mobile,bones.get('RightHand'),bones.get('Head'),.97);
    }
    mobile.visible=reading;
  }
  let source=null,pending=null,retryAt=0,active=false,oldHand=null,oldPhone=null,skin=null,restHipY=0;
  const links=[],bones=new Map(),dir=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
  const inverse=new T.Quaternion(),origin=new T.Vector3();
  const palm=new T.Group();
  function load(){
    if(pending)return pending;
    pending=(async()=>{
      const loader=new (DreamGLTFLoader(T))();
      const gltf=await loader.loadAsync('models/ming-tak-v35.glb');
      skin=gltf.scene;skin.scale.setScalar(1.10);skin.visible=false;
      skin.traverse(part=>{
        if(part.isBone)bones.set(part.name,part);
        if(!part.isSkinnedMesh)return;
        part.frustumCulled=false;part.castShadow=part.receiveShadow=true;
        // Doorway and playable meshes share this material. Bind coordinates keep the
        // correction registered to the original painted gaze when the head turns.
        const faceMaterial=part.material.clone();
        faceMaterial.onBeforeCompile=shader=>{
          shader.vertexShader='varying vec3 eyeBind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\neyeBind=position;');
          shader.fragmentShader='varying vec3 eyeBind;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
            #include <map_fragment>
            bool left=eyeBind.x<0.;
            vec2 offset=eyeBind.xy-(left?vec2(-.0300,1.25994):vec2(.02966,1.25643));
            float front=smoothstep(.153,.163,eyeBind.z);
            float lid=offset.y+(left?.09:-.045)*offset.x;
            float orbit=front*(1.-smoothstep(.95,1.25,length(vec2(offset.x/.018,lid/.011))));
            float whiteness=smoothstep(.24,.60,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));
            diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.90,.87),orbit*whiteness);
          `).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-orbit;')
            .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.66,orbit);');
        };
        faceMaterial.customProgramCacheKey=()=> 'ming-tak-eyes-v78';
        part.material=faceMaterial;
      });
      DreamFaces.bind(T,skin,'ming');
      for(const [boneName,from,to] of [
        ['Spine','Spine','Spine1'],['Chest','Spine1','Neck'],['Neck','Neck','Head'],
        ...['Left','Right'].flatMap(side=>[['Arm','ForeArm'],['ForeArm','Hand'],['UpLeg','Leg'],['Leg','Foot'],['Foot','ToeBase']].map(([start,end])=>[side+start,side+start,side+end]))
      ]){
        const bone=bones.get(boneName),child=bone?.children.find(c=>c.isBone);
        const start=sourceBones.get('mixamorig'+from),end=sourceBones.get('mixamorig'+to);
        if(child && start && end)links.push({bone,start,end,rest:child.position.clone().normalize()});
      }
      const rig=new T.Group();
      function copyBone(b,parent){
        const clone=new T.Bone();clone.position.copy(b.position);clone.quaternion.copy(b.quaternion);clone.scale.copy(b.scale);
        parent.add(clone);sampleBones.set(b.name.replace(/:/g,''),clone);
        for(const child of b.children)if(child.isBone)copyBone(child,clone);
      }
      const hips=sourceBones.get('mixamorigHips');
      hips.parent.getWorldQuaternion(rig.quaternion);
      mother.root.getWorldQuaternion(inverse).invert();rig.quaternion.premultiply(inverse);
      copyBone(hips,rig);npc.add(rig);
      cycleMixer=new T.AnimationMixer(rig);
      function gait(name){
        const tracks=window.DreamCharacterClips.mother[name].flatMap(t=>{
          const bone=sampleBones.get(t.bone);if(!bone)return [];
          const Track=t.type==='position'?T.VectorKeyframeTrack:T.QuaternionKeyframeTrack;
          return [new Track(bone.uuid+'.'+(t.type==='position'?'position':'quaternion'),t.times,t.values)];
        });
        const action=cycleMixer.clipAction(new T.AnimationClip(name,-1,tracks)).play();action.paused=true;return action;
      }
      walkAction=gait('walk');runAction=gait('run');
      for(const l of links){l.sampleStart=sampleBones.get(l.start.name.replace(/:/g,''));l.sampleEnd=sampleBones.get(l.end.name.replace(/:/g,''));}
      npc.add(skin);skin.visible=true;bones.get('RightHand').add(palm,mobile);
      source=sourceBones.get('mixamorigHips');
      const guest=routine.actor;guest.hand=palm;
      guest.animate=(speed,dt,time)=>poseNpc(speed,dt,time,false);
      guest.sit=()=>{for(const side of ['Left','Right']){
        bones.get(side+'UpLeg').rotation.x=-1.44;bones.get(side+'Leg').rotation.x=1.5;
      }skin.position.y=.08;};
      guest.reach=(point,weight)=>{
        const local=npc.worldToLocal(a.copy(point));const lift=T.MathUtils.clamp(local.y-.75,0,.7);
        bones.get('RightArm').rotation.x=-.61*weight;bones.get('RightForeArm').rotation.x=-(.75+lift)*weight;
      };routine.track(true);
      const detail=gltf.parser.json.extras?.mingDetail;
      if(detail){
        const warm=async()=>{
          const mats=new Set();skin.traverse(o=>{if(o.isSkinnedMesh)mats.add(o.material);});
          for(const kind of ['normal','packed']){
            await new Promise(done=>requestAnimationFrame(()=>setTimeout(done,180)));
            const map=await gltf.parser.getDependency('texture',detail[kind]);
            for(const mat of mats){
              if(kind==='normal')mat.normalMap=map;
              else{mat.roughnessMap=mat.metalnessMap=map;if(detail.occlusion)mat.aoMap=map;}
              mat.needsUpdate=true;
            }
          }
        };await warm();
      }
      return true;
    })().catch(error=>{pending=null;retryAt=performance.now()+12000;throw error;});
    return pending;
  }
  const neutral=new T.Quaternion();
  function retarget(sample,amount){
    for(const link of links){
      (sample?link.sampleStart:link.start).getWorldPosition(a);(sample?link.sampleEnd:link.end).getWorldPosition(b);
      link.bone.parent.getWorldQuaternion(inverse).invert();
      dir.subVectors(b,a).applyQuaternion(inverse).normalize();
      link.bone.quaternion.setFromUnitVectors(link.rest,dir);
      if(amount<1)link.bone.quaternion.slerp(neutral,1-amount);
      link.bone.updateWorldMatrix(false,false);
    }
  }
  function setActive(on){
    if(on===active||!skin)return;
    if(on){
      routine.interruptMeal();routine.track(false);mobile.visible=false;
      mother.root.add(skin);skin.position.y=0;
      for(const bone of bones.values())bone.quaternion.identity();
      oldHand=mother.hand;oldPhone=phone.parent;
      oldHand.children.slice().forEach(p=>palm.add(p));mother.hand=palm;palm.add(phone);
      mother.root.updateWorldMatrix(true,true);
      source.getWorldPosition(origin);mother.root.worldToLocal(origin);restHipY=origin.y;
    }else{
      // load() already built the gait rig, mixer and clips; they are independent of the player.
      npc.add(skin);skin.position.y=0;for(const bone of bones.values())bone.quaternion.identity();
      routine.track(true);
      palm.children.slice().forEach(p=>oldHand.add(p));mother.hand=oldHand;oldPhone.add(phone);
    }
    mother.mingBody=on;active=on;skin.visible=true;mother.heroSkin.visible=!on;npc.visible=!on;
  }
  function update(dt,p,zone,time,talking=false){
    if(!active){
      const speed=routine.update(dt,zone,talking);
      const visible=zone===routine.zone();
      const distance=Math.hypot(npc.position.x-p.x,npc.position.z-p.z);
      if(visible && distance<12 && !pending && performance.now()>retryAt)load().catch(()=>{});
      if(skin&&visible&&!routine.held()&&routine.activity()!=='meal')poseNpc(speed,dt,time,zone===street);
      return;
    }
    source.getWorldPosition(origin);mother.root.worldToLocal(origin);
    skin.position.y=T.MathUtils.clamp(origin.y-restHipY,-.58,.12)*.90;
    skin.updateWorldMatrix(true,true);
    retarget(false,1);
    bones.get('Head').quaternion.copy(mother.skeleton.head.quaternion);
    if(mother.phoneHeld){
      const arm=bones.get('RightArm'),fore=bones.get('RightForeArm');
      arm.rotation.set(-.32,.04,.06);fore.rotation.set(-1.59,-.12,0);
    }
    bones.get('Head').rotateX(mother.phoneHeld?.24:.11);
    skin.updateWorldMatrix(false,true);
    // Anchor the lowest shoe to its animated controller foot, including on steps.
    const footHeight=side=>bones.get(side+'Foot').getWorldPosition(a).y;
    const refLow=Math.min(...mother.feet.map(f=>f.getWorldPosition(b).y));
    skin.position.y+=T.MathUtils.clamp(refLow-Math.min(footHeight('Left'),footHeight('Right')),-.22,.22);
  }
  return {npc,load,setActive,update,routine,head:()=>bones.get('Head'),ready:()=>!!source,active:()=>active,
    near:(p,zone)=>!active&&routine.near(p,zone)};
}
