// The top landing and the pavement use separate scene roots. Cross only at the
// existing paired street gate, and use the same stair heights as the player.
function createMingRoutine(T,npc,home,street,access,nav){
  const actor={root:npc,name:'明德'};
  const landing=[access.neighbour.x,access.neighbour.z];
  const stair=[landing,[-1.50,5.22],[1.20,5.22],[4.51,5.22],[4.51,7.20],[1.27,7.20],[-1.80,7.20]];
  const exitX=access.entryX;
  let location=home,state='door',wait=20+Math.random()*65,points=[],path=[],replan=0;
  let passing=false,blocked=0,mealWait=0,tracking=false;
  const p=npc.position;
  const solids=[home,street].map(zone=>{
    const body={disabled:true,climbable:false};zone.colliders.push(body);return body;
  });
  function sync(solid){
    solids.forEach((b,i)=>{b.disabled=!solid||location!==(i?street:home);
      if(!b.disabled)Object.assign(b,{minX:p.x-.15,maxX:p.x+.15,minZ:p.z-.14,maxZ:p.z+.14,minY:p.y,top:p.y+1.50});});
  }
  function travel(mode,route){state=mode;points=route.slice();path=[];passing=false;blocked=0;replan=0;}
  function changeZone(next){
    if(next===street)access.toStreet(p);else access.toHome(p);
    npc.rotation.y+=next===street?Math.PI/2:-Math.PI/2;
    location=next;next.root.add(npc);
  }
  function returnHome(){if(location===street&&state!=='meal')travel('return',[[exitX,1.62],[exitX,.67]]);}
  let familyHeld=false;
  function pickOuting(){
    if(Math.random()<.5){mealWait=0;travel('noodles',[[-14.45,1.57]]);}
    else travel('stroll',[[Math.random()*12-9,1.70+Math.random()*.35]]);
  }
  function arrive(){
    if(state==='down'){changeZone(street);travel('outside',[[exitX,1.62]]);}
    else if(state==='outside')pickOuting();
    else if(state==='return'){changeZone(home);travel('up',stair.slice(0,-1).reverse());}
    else if(state==='up'){state='door';wait=32+Math.random()*85;npc.rotation.y=Math.PI;}
    else if(state==='stroll'){state='pause';wait=4+Math.random()*13;}
    else if(state==='noodles'){state='queue';wait=0;}
  }
  // Some visits begin while he is already out, before either scene is visible.
  if(Math.random()<.42){
    location=street;street.root.add(npc);p.set(exitX+2+Math.random()*3,0,1.68);pickOuting();
  }
  function step(dt,visible,conversation){
    if(conversation||state==='meal')return 0;
    if(state==='door'||state==='pause'){
      wait-=dt;if(wait<=0){if(state==='door')travel('down',stair.slice(1));else pickOuting();}
      return 0;
    }
    if(state==='queue'){
      wait-=dt;mealWait+=dt;
      if(wait<=0){wait=2;
        if(visible&&actor.hand&&nav.admit(actor)){state='meal';return 0;}
        if(mealWait>22)travel('stroll',[[Math.random()*12-9,1.7]]);
      }return 0;
    }
    const goal=points[0];if(!goal){arrive();return 0;}
    if(Math.hypot(p.x-goal[0],p.z-goal[1])<.045){points.shift();path=[];passing=false;replan=0;return 0;}
    replan-=dt;
    // Let the physical leaf clear the pedestrian before testing the threshold.
    const gate=location===home?access.exit:access.exterior;
    if(visible&&gate.near(p,.90)&&!passing){gate.open(actor);passing=true;}
    let next={x:goal[0],z:goal[1]};
    if(visible&&location===street&&!gate.near(p,1.0)){
      if(!path.length&&replan<=0){path=nav.route(p,next)||[];replan=1.3;}
      if(!path.length){
        blocked+=dt;
        if(blocked>5&&(state==='stroll'||state==='noodles'))pickOuting();
        return 0;
      }
      next=path[0];
    }
    const dx=next.x-p.x,dz=next.z-p.z,d=Math.hypot(dx,dz);
    if(d<.035){path.shift();return 0;}
    const n=Math.min(dt*(location===home?.79:.98),d),x=p.x+dx/d*n,z=p.z+dz/d*n;
    if(visible&&!nav.clear(actor,x,z,location,p.y)){
      blocked+=dt;
      if(blocked>1.6){path=[];passing=false;blocked=0;}
      return 0;
    }
    blocked=0;
    const y=location===home?access.floor(x,z,p.y):0;
    if(y===null)return 0;
    p.set(x,y,z);
    const delta=Math.atan2(dx,dz)-npc.rotation.y;
    npc.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*6));
    if(n>=d&&path.length)path.shift();
    return n/dt;
  }
  actor.finishMeal=()=>{p.y=0;travel('stroll',[[Math.random()*12-9,1.7]]);};
  function interruptMeal(){
    if(state==='meal'){nav.release(actor);actor.finishMeal();}
  }
  return {actor,zone:()=>location,activity:()=>state,track(on){tracking=on;sync(on);},
    update(dt,zone,talking){
      // A diner's waiter belongs to the street simulation. Relinquish that slot
      // when the player leaves so an off-screen guest cannot stall indefinitely.
      if(state==='meal'&&zone!==street)interruptMeal();
      if(familyHeld){sync(false);return 0;}
      sync(false);const speed=step(dt,zone===location,talking);sync(tracking);return speed;
    },holdFamily(){interruptMeal();familyHeld=true;state="family";},held:()=>familyHeld,familyZone(next){location=next;},releaseFamily(){familyHeld=false;state="door";wait=30+Math.random()*80;},interruptMeal,returnHome,atDoor:()=>state==='door',
    near(p,zone){return tracking&&location===zone&&state!=='meal'&&Math.abs(p.y-npc.position.y)<.45&&
      (zone!==home||p.z<access.neighbour.gateZ)&&Math.hypot(p.x-npc.position.x,p.z-npc.position.z)<1.28;}};
}
