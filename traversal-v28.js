/* Static ledges and top-surface support; hand reach precedes the pull-over. */
window.DreamTraversalV28=function(T,getColliders,baseGround){
 let climb=null;const forward=new T.Vector3(),end=new T.Vector3(),hand=new T.Vector3();
 const eligible=r=>!r.disabled&&!r.door&&r.climbable!==false;
 function local(r,x,z){const h=r.oriented;if(!h)return{x:x-(r.minX+r.maxX)/2,z:z-(r.minZ+r.maxZ)/2,w:(r.maxX-r.minX)/2,d:(r.maxZ-r.minZ)/2,c:1,s:0,cx:(r.minX+r.maxX)/2,cz:(r.minZ+r.maxZ)/2};const dx=x-h.x,dz=z-h.z;return{x:dx*h.cos-dz*h.sin,z:dx*h.sin+dz*h.cos,w:h.halfWidth,d:h.halfDepth,c:h.cos,s:h.sin,cx:h.x,cz:h.z};}
 function contains(r,x,z,margin=0){const p=local(r,x,z);return Math.abs(p.x)<p.w-margin&&Math.abs(p.z)<p.d-margin;}
 function floor(x,z,maxY=Infinity){let height=baseGround(z,x);for(const r of getColliders()){if(!eligible(r)||r.top>maxY+.05||r.top>2.1)continue;if(contains(r,x,z,.06))height=Math.max(height,r.top);}return height;}
 function blocked(x,z,footY,height,except){return getColliders().some(r=>r!==except&&!r.disabled&&r.top>footY+.10&&(r.minY??-Infinity)<footY+height&&contains(r,x,z,-.20));}
 function tryClimb(actor,wish){
  if(climb)return false;const pos=actor.root.position;forward.set(Math.sin(actor.root.rotation.y),0,Math.cos(actor.root.rotation.y));
  if(wish&&wish.lengthSq()>.001)forward.set(wish.x,0,wish.y).normalize();
  const child=actor.root.scale.y<.9,reach=child?1.25:1.62,body=child?1.18:1.62;let best=null,bestDistance=Infinity;
  for(const r of getColliders()){
   const p=local(r,pos.x,pos.z),rise=r.top-pos.y;if(!eligible(r)||p.w<.24||p.d<.24||rise<.28||rise>reach||r.top>2.1)continue;
   const cx=T.MathUtils.clamp(p.x,-p.w,p.w),cz=T.MathUtils.clamp(p.z,-p.d,p.d),x=p.cx+cx*p.c+cz*p.s,z=p.cz-cx*p.s+cz*p.c,dx=x-pos.x,dz=z-pos.z,distance=Math.hypot(dx,dz);
   if(distance>.78||distance<.04||dx*forward.x+dz*forward.z<distance*.65)continue;
   const next=local(r,x+forward.x*.46,z+forward.z*.46),u=T.MathUtils.clamp(next.x,-p.w+.22,p.w-.22),v=T.MathUtils.clamp(next.z,-p.d+.22,p.d-.22);
   end.set(p.cx+u*p.c+v*p.s,r.top,p.cz-u*p.s+v*p.c);
   if(blocked(end.x,end.z,end.y,body,r)||distance>=bestDistance)continue;
   bestDistance=distance;best={rect:r,end:end.clone(),edge:new T.Vector3(x,r.top,z)};
  }
  if(!best)return false;actor.root.rotation.y=Math.atan2(forward.x,forward.z);climb={actor,...best,from:pos.clone(),time:0,duration:.85+Math.max(0,best.rect.top-pos.y)*.23};return true;
 }
 function update(dt){if(!climb)return;const c=climb;c.time+=Math.min(dt,.05);const t=Math.min(1,c.time/c.duration),lift=T.MathUtils.smoothstep(t,.12,.70),across=T.MathUtils.smoothstep(t,.59,1);
  c.actor.root.position.copy(c.from).lerp(c.end,across);c.actor.root.position.y=T.MathUtils.lerp(c.from.y,c.end.y+.075,lift)-.075*across;
  c.actor.animate(0,dt,c.time);c.actor.jumpPose(Math.min(.95,.20+t*.62),true);
  const weight=T.MathUtils.smoothstep(t,0,.20)*(1-T.MathUtils.smoothstep(t,.80,1));
  for(const side of [0,1]){hand.copy(c.edge);hand.x+=(side?1:-1)*Math.cos(c.actor.root.rotation.y)*.15;hand.z-=(side?1:-1)*Math.sin(c.actor.root.rotation.y)*.15;hand.y+=.045;c.actor.reach(hand,weight,side);}
  if(t===1){c.actor.root.position.copy(c.end);c.actor.supportFloor=c.end.y;climb=null;}
 }
 return{floor,tryClimb,update,get active(){return !!climb;},reset(){climb=null;}};
};
