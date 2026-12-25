/* Analytic two-bone ground correction. No rigid-body solver or per-frame raycasts. */
window.DreamGroundingV21=function(THREE,actor,bones,groundAt,onPlant=()=>{},settings={}) {
  const vec=()=>new THREE.Vector3(), quat=()=>new THREE.Quaternion();
  const hip=vec(), knee=vec(), ankle=vec(), toe=vec(), target=vec(), aim=vec();
  const axis=vec(), pole=vec(), proposedKnee=vec(), footTarget=vec(), delta=quat(), current=quat(), parent=quat();
  const rootQ=quat(), forward=vec(), originalRoot=vec();
  actor.root.updateMatrixWorld(true);actor.root.getWorldQuaternion(rootQ);
  const legs=['Left','Right'].map(side=>{
    const upper=bones.get('mixamorig'+side+'UpLeg'),lower=bones.get('mixamorig'+side+'Leg');
    const foot=bones.get('mixamorig'+side+'Foot'),end=bones.get('mixamorig'+side+'ToeBase');
    upper.getWorldPosition(hip);lower.getWorldPosition(knee);foot.getWorldPosition(ankle);
    const flat=quat();foot.getWorldQuaternion(flat);
    return {upper,lower,foot,end,a:hip.distanceTo(knee),b:knee.distanceTo(ankle),
      clearance:Math.max(.025,ankle.y-actor.root.position.y),
      flat:rootQ.clone().invert().multiply(flat),lock:vec(),locked:false,weight:0};
  });
  actor.root.getWorldPosition(originalRoot);
  function rotateToward(bone,child,desired) {
    bone.getWorldPosition(hip);child.getWorldPosition(ankle);
    axis.subVectors(ankle,hip).normalize();aim.subVectors(desired,hip).normalize();
    delta.setFromUnitVectors(axis,aim);bone.getWorldQuaternion(current);
    bone.parent.getWorldQuaternion(parent).invert();
    bone.quaternion.copy(parent.multiply(delta.multiply(current)));bone.updateMatrixWorld(true);
  }
  function update(dt,enabled=true) {
    actor.root.updateMatrixWorld(true);actor.root.getWorldQuaternion(rootQ);
    forward.set(0,0,1).applyQuaternion(rootQ);
    actor.root.getWorldPosition(target);
    const teleported=target.distanceToSquared(originalRoot)>.7*.7;
    originalRoot.copy(target);
    for(const leg of legs) {
      const {upper,lower,foot}=leg;
      foot.getWorldPosition(ankle);
      const floor=groundAt(ankle.z,ankle.x)+leg.clearance;
      const near=ankle.y-floor<.027;
      if(!enabled || teleported || actor.root.position.y-groundAt(actor.root.position.z,actor.root.position.x)>.12) {
        leg.locked=false;leg.weight=0;continue;
      }
      if(near && !leg.locked){leg.lock.copy(ankle);leg.locked=true;onPlant(ankle);}
      if(ankle.y-floor>.050)leg.locked=false;
      leg.weight=THREE.MathUtils.damp(leg.weight,leg.locked?(settings.footPlant??1):0,22,dt);
      target.copy(ankle);
      if(leg.locked && target.distanceTo(leg.lock)>.22){leg.locked=false;leg.weight=0;}
      target.x=THREE.MathUtils.lerp(target.x,leg.lock.x,leg.weight);
      target.z=THREE.MathUtils.lerp(target.z,leg.lock.z,leg.weight);
      target.y=Math.max(target.y,groundAt(target.z,target.x)+leg.clearance);
      if(leg.locked)target.y=THREE.MathUtils.lerp(target.y,groundAt(target.z,target.x)+leg.clearance,leg.weight);
      upper.getWorldPosition(hip);lower.getWorldPosition(knee);
      axis.subVectors(target,hip);
      const length=THREE.MathUtils.clamp(axis.length(),Math.abs(leg.a-leg.b)+.001,(leg.a+leg.b)*.996);
      axis.normalize();
      // Use an explicit forward knee pole: an ankle target alone leaves twist ambiguous.
      pole.copy(forward).addScaledVector(axis,-forward.dot(axis)).normalize();
      const along=(leg.a*leg.a-leg.b*leg.b+length*length)/(2*length);
      const bend=Math.sqrt(Math.max(0,leg.a*leg.a-along*along));
      proposedKnee.copy(hip).addScaledVector(axis,along).addScaledVector(pole,bend);
      footTarget.copy(target);
      rotateToward(upper,lower,proposedKnee);
      rotateToward(lower,foot,footTarget);
      // Relax sole roll into the ground during support, retaining the source swing pose.
      if(leg.weight>.02) {
        current.copy(rootQ).multiply(leg.flat);
        foot.parent.getWorldQuaternion(parent).invert();current.premultiply(parent);
        foot.quaternion.slerp(current,leg.weight*.72);foot.updateMatrixWorld(true);
      }
    }
  }
  return {update,reset(){legs.forEach(leg=>{leg.locked=false;leg.weight=0;});}};
};
