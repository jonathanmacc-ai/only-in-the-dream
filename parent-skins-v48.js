// Retarget the two 4B NPCs' existing reach and gait controls to their own skins.
function createParentSkins(T, family, home, street) {
  const slots = ['father','mother'].map(role=>({role}));
  const loader = new (DreamGLTFLoader(T))();
  const a=new T.Vector3(), b=new T.Vector3(), parentQ=new T.Quaternion(), turn=new T.Quaternion();
  let pending=false;
  async function load(slot,actor) {
    const asset=await loader.loadAsync('models/ming-'+slot.role+'-v48.glb');
    const skin=asset.scene, bones=new Map();
    skin.traverse(part=>{
      if(part.isBone)bones.set(part.name.replace(/^mixamorig[:_]?/i,''),part);
      if(part.isSkinnedMesh){part.castShadow=true;part.receiveShadow=true;part.frustumCulled=false;}
    });
    DreamFaces.bind(T,skin,slot.role==='father'?'father':'mingMother');
    const bounds=new T.Box3().setFromObject(skin,true);
    const scale=1.70/(bounds.max.y-bounds.min.y);
    skin.scale.multiplyScalar(scale);
    skin.position.y-=bounds.min.y*scale;
    const s=actor.skeleton,links=[];
    for(const [i,side] of ['Right','Left'].entries()){
      const arm=s.arms[i],leg=s.legs[i];
      const sign=i?1:-1;
      // Elbows stay low. Stack the forearms across the ribs and turn the
      // fingers back towards the opposite sleeve instead of past the wrist.
      const folded={
        Arm:new T.Vector3(-sign*.30,-.77,i?.82:.95).normalize(),
        ForeArm:new T.Vector3(-sign*.95,i?.33:.07,i?-.02:.04).normalize(),
        Hand:new T.Vector3(-sign*.32,i?.30:.24,-.91).normalize()
      };
      for(const [name,child,start,end] of [
        ['Arm','ForeArm',arm.shoulder,arm.elbow],['ForeArm','Hand',arm.elbow,arm.hand],
        ['Hand','HandMiddle1',null,null],
        ['UpLeg','Leg',leg.thigh,leg.knee],['Leg','Foot',leg.knee,leg.foot]
      ]){
        const bone=bones.get(side+name),tip=bones.get(side+child);
        if(!bone||!tip)throw Error('Missing '+side+name);
        bone.updateWorldMatrix(true,true);
        const axis=bone.worldToLocal(tip.getWorldPosition(a)).clone().normalize();
        links.push({bone,axis,rest:bone.quaternion.clone(),start,end,fold:folded[name]});
      }
    }
    const head=bones.get('Head'),headRest=head?.quaternion.clone();
    const chest=bones.get('Spine2')||bones.get('Chest'),chestRest=chest?.quaternion.clone();
    actor.root.add(skin);
    s.rig.visible=false;
    slot.pose=()=>{
      skin.position.y=-bounds.min.y*scale+s.rig.position.y;
      if(chest)chest.quaternion.copy(chestRest).multiply(s.chest.quaternion);
      if(head)head.quaternion.copy(headRest).multiply(s.head.quaternion);
      for(const {bone,axis,rest,start,end,fold} of links){
        if(actor.foldedArms && !family.out && fold){
          s.chest.getWorldQuaternion(parentQ);
          b.copy(fold).applyQuaternion(parentQ);
        }else if(start){
          start.getWorldPosition(a);end.getWorldPosition(b);b.sub(a).normalize();
        }else{bone.quaternion.copy(rest);continue;}
        bone.parent.getWorldQuaternion(parentQ).invert();
        b.applyQuaternion(parentQ);
        turn.setFromUnitVectors(a.copy(axis).applyQuaternion(rest),b);
        bone.quaternion.copy(turn).multiply(rest);
      }
    };
    slot.pose();
  }
  function update(zone,player) {
    for(const [i,slot] of slots.entries()){
      const actor=family.parents[i];
      if(!actor || !(zone===home && (actor.root.parent===family.group?family.group.visible:actor.root.parent===home.root) ||
        zone===street && actor.root.parent===street.root))continue;
      if(slot.pose){slot.pose();continue;}
      if(pending || performance.now()<(slot.retry||0)||actor.root.position.distanceTo(player)>10)continue;
      pending=true;
      load(slot,actor).catch(err=>{slot.retry=performance.now()+15000;console.warn('4B character',slot.role,err.message);}).finally(()=>{pending=false;});
    }
  }
  update.prepare=async()=>{
    for(const [i,slot] of slots.entries())if(!slot.pose)await load(slot,family.parents[i]);
  };
  return update;
}
