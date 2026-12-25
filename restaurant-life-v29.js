/* Small event-driven service queue. Customers order before the chef starts cooking. */
window.DreamRestaurantLifeV29=function(T,c) {
  const {customers,waiter,cook,cashier,tray,prep,register,walk,route,rotateTo,groundAt,getPlayer}=c;
  const menu=[{name:'天麻豬腦湯',cook:8},{name:'豬腦麵',cook:10},{name:'招牌肉丸湯',cook:7}];
  const kitchenQueue=[];let chefJob=null,waiterJob=null;let party=[];
  const diners=()=>customers.concat(party);
  const people=()=>[...customers.map(d=>d.actor),waiter,cook,cashier,...(c.getParty?.()??[getPlayer()])];
  const blocked=new WeakMap();
  const point=new T.Vector3(),target=new T.Vector3(),quat=new T.Quaternion(),up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
  function bubble(actor) {
    let previous='';return text=>{if(text&&text!==previous){const speaker=c.nameFor?.(actor)??(actor===waiter?'侍應':actor===cook?'廚師':actor===cashier?'收銀員':actor===c.getParty?.()[0]?'家人':'客人');c.onSpeech?.(speaker,text,actor);}previous=text;};
  }
  const sayWaiter=bubble(waiter),sayCook=bubble(cook),sayCashier=bubble(cashier);
  const clock=[];customers.forEach((d,i)=>{d.state='away';d.elapsed=0;d.delay=i?12:(c.expectGuest?.()?35:1.5);d.say=bubble(d.actor);d.actor.root.visible=false;d.progress=0;d.actor.root.position.copy(d.arrival.getPoint(0));});
  // Keep the pen attached to the head; it cannot float away during turns.
  const pen=new T.Mesh(new T.CylinderGeometry(.003,.003,.10,7),new T.MeshStandardMaterial({color:'#324975',roughness:.55}));
  pen.position.set(-.091,.03,.006);pen.rotation.z=-.30;waiter.skeleton.head.add(pen);
  function state(d,next){d.state=next;d.elapsed=0;d.progress=0;d.say('');d.actor.onDiningState?.(next,d.food);}
  function move(actor,path,job,dt,time,speed=1.05) {
    const next=Math.min(1,job.progress+dt*speed/Math.max(.01,path.getLength()));point.copy(path.getPoint(next));
    const collision=people().find(other=>other!==actor&&other.root.visible!==false&&Math.hypot(other.root.position.x-point.x,other.root.position.z-point.z)<.43);
    if(collision||c.othersClear?.(actor,point.x,point.z)===false){const delay=(blocked.get(actor)??0)+dt;blocked.set(actor,delay);actor.animate(0,dt,time);if(actor===waiter&&delay>.8)sayWaiter('滾水滾水，唔該借借！');return false;}
    blocked.set(actor,0);
    job.progress=next;walk(actor,path,next,dt,time);return next>=1;
  }
  function waiterRoute(destination){return route([[waiter.root.position.x,waiter.root.position.z],[waiter.root.position.x,-1.78],[destination[0],-1.78],destination]);}
  function startJob(type,d){waiterJob={type,d,phase:'walk',elapsed:0,progress:0,path:waiterRoute(type==='order'||type==='serve'?[d.seat.x,-1.84]:[-12.08,-1.78])};}
  function update(dt,time) {
    if(!waiterJob||waiterJob.phase==='walk')sayWaiter('');
    if(!chefJob)sayCook('');
    if(!customers.some(d=>d.state==='pay'))sayCashier('');
    for(const d of diners()) {
      d.elapsed+=dt;const {actor,seat}=d;actor.root.visible=d.state!=='away';d.utensils.visible=d.state==='eat';d.card.visible=d.state==='pay';
      for(const mesh of seat.foodMeshes??[])mesh.visible=d.state==='eat';
      if(d.cancelled)continue;
      if(d.state==='away'){if(d.elapsed>d.delay && !c.isSeatOccupied?.(seat)){d.order=menu[Math.floor(Math.random()*menu.length)];state(d,'arrive');actor.root.visible=true;}continue;}
      if(d.state==='arrive'){if(move(actor,d.arrival,d,dt,time)){state(d,actor.handleCarton?'setDown':'wait');}continue;}
      if(d.state==='checkout'){
        if(!d.progress&&customers.some(other=>other!==d&&(other.state==='pay'||other.state==='exit'||(other.state==='checkout'&&other.progress>0)))){actor.animate(0,dt,time);continue;}
        if(move(actor,d.checkout,d,dt,time)){state(d,'pay');}continue;}
      if(d.state==='exit'){if(move(actor,d.exit,d,dt,time)){if(d.original){actor.finishMeal();d.actor=d.original;d.original=null;d.arrival=d.standardArrival;d.standardArrival=null;d.actor.hand.add(d.utensils,d.card);d.actor.root.visible=false;d.say=bubble(d.actor);}if(d.standardArrival){d.arrival=d.standardArrival;d.standardArrival=null;}state(d,'away');d.delay=9+Math.random()*20;}continue;}
      actor.animate(0,dt,time);
      if(d.state==='pay') {
        actor.root.position.set(-10.66,0,-1.86);rotateTo(actor.root,Math.PI,dt);target.set(...register.terminal);actor.reach(target,.8,0);sayCashier(d.elapsed<2?'多謝，慢行！':'');if(d.elapsed>3)state(d,'exit');continue;
      }
      const rise=d.state==='stand'?T.MathUtils.smoothstep(d.elapsed,0,.72):0;
      actor.root.position.set(seat.x,(seat.seatTop-.803*actor.root.scale.y+.026)*(1-rise),seat.z);
      rotateTo(actor.root,seat.yaw,dt);actor.sit(1-rise);
      if(d.state==='setDown'||d.state==='pickUp'){
        if(actor.handleCarton(d.state,d.elapsed,seat,d.food))state(d,d.state==='setDown'?'wait':'stand');
        continue;
      }
      if(d.state==='stand'){if(rise===1)state(d,'checkout');continue;}
      if(d.state==='eat') {
        const bite=d.elapsed%5.8,lift=T.MathUtils.smoothstep(bite,1.2,2.1)*(1-T.MathUtils.smoothstep(bite,2.9,4));
        target.copy(d.food);target.y+=.04;target.lerp(new T.Vector3(seat.x+(seat.x< -12?.21:-.21),seat.seatTop+.753*actor.root.scale.y,seat.z+.074),lift);actor.reach(target,.92);
        if(!d.isParty&&d.elapsed>d.eatFor)state(d,actor.handleCarton?'pickUp':'checkout');
      } else if(d.state==='wait'&&d.elapsed<2)d.say('唔該，落單。');
    }
    if(!waiterJob){const ready=diners().find(d=>d.state==='ready'),waiting=diners().find(d=>d.state==='wait'&&d.elapsed>1);if(ready)startJob('serve',ready);else if(waiting)startJob('order',waiting);}
    waiter.animate(0,dt,time);tray.visible=false;
    if(waiterJob) {
      const j=waiterJob;j.elapsed+=dt;
      if(j.phase==='walk') {if(move(waiter,j.path,j,dt,time,1.13)){j.phase='talk';j.elapsed=0;}}
      else if(j.type==='order') {
        rotateTo(waiter.root,Math.atan2(j.d.actor.root.position.x-waiter.root.position.x,j.d.actor.root.position.z-waiter.root.position.z),dt);
        sayWaiter('想食啲乜嘢？');
        if(j.d.isParty){
          if(!j.menuAsked&&j.elapsed>.65){j.menuAsked=true;c.onPartyMenu(menu,index=>{
            if(j!==waiterJob||j.d.cancelled)return;
            for(const [i,d] of party.entries()){d.order=menu[index];state(d,'ordered');d.say(i?'同佢一樣。':'唔該，'+d.order.name+'。');}
            j.elapsed=0;j.type='partyAnswer';
          });}
        }else j.d.say('唔該，'+j.d.order.name+'。');
        const handTarget=waiter.root.localToWorld(target.set(-.13,1.15,.27));waiter.reach(handTarget,.85,0);
        if(!j.d.isParty&&j.elapsed>3){state(j.d,'ordered');j.type='handoff';j.phase='walk';j.progress=0;j.path=waiterRoute([-12.08,-1.78]);}
      } else if(j.type==='partyAnswer') {
        sayWaiter('好，兩份。');
        if(j.elapsed>1.65){j.type='handoff';j.phase='walk';j.progress=0;j.path=waiterRoute([-12.08,-1.78]);}
      } else if(j.type==='handoff') {
        sayWaiter(j.d.order.name+(j.d.isParty?'，兩份！':'，一份！'));rotateTo(waiter.root,Math.PI,dt);
        if(j.elapsed>1.7){for(const d of (j.d.isParty?party:[j.d])){kitchenQueue.push(d);state(d,'cooking');}waiterJob=null;}
      } else if(j.type==='serve') {
        tray.visible=true;sayWaiter(j.d.order.name+'，慢用！');
        if(j.elapsed>2){state(j.d,'eat');j.d.eatFor=18+Math.random()*18;waiterJob=null;}
      }
      if(j.type==='serve')tray.visible=true;
    }
    if(!chefJob && kitchenQueue.length){chefJob={d:kitchenQueue.shift(),elapsed:0};}
    cook.animate(0,dt,time);
    c.ladle.visible=!!chefJob;
    if(chefJob) {
      chefJob.elapsed+=dt;sayCook('整緊：'+chefJob.d.order.name);
      const [x,y,z]=prep.pot;target.set(x+.05*Math.sin(time*3.2),y+.12,z+.05*Math.cos(time*3.2));cook.reach(target,1);
      cook.hand.getWorldPosition(point);cook.hand.getWorldQuaternion(quat).invert();target.sub(point).normalize().applyQuaternion(quat);c.ladle.quaternion.setFromUnitVectors(down,target);
      if(chefJob.elapsed>chefJob.d.order.cook){state(chefJob.d,'ready');chefJob=null;}
    }
    cashier.animate(0,dt,time);
    tray.rotation.y=waiter.root.rotation.y;tray.position.set(waiter.root.position.x+Math.sin(tray.rotation.y)*.24,1.035,waiter.root.position.z+Math.cos(tray.rotation.y)*.24);
    if(tray.visible)for(const hand of [0,1]){target.set(hand? .12:-.12,-.018,0).applyAxisAngle(up,tray.rotation.y).add(tray.position);waiter.reach(target,1,hand);}
    c.poseSteam(time);
  }
  function beginParty(entries){
    if(party.length)return;
    party=entries.map(e=>({...e,isParty:true,state:'wait',elapsed:0,progress:0,say:bubble(e.actor),order:null,eatFor:Infinity}));
  }
  function endParty(){
    for(const d of party){d.cancelled=true;d.say('');d.utensils.visible=false;d.card.visible=false;for(const m of d.seat.foodMeshes??[])m.visible=false;}
    if(waiterJob?.d.isParty)waiterJob=null;if(chefJob?.d.isParty)chefJob=null;
    for(let i=kitchenQueue.length-1;i>=0;i--)if(kitchenQueue[i].isParty)kitchenQueue.splice(i,1);
    party=[];sayWaiter('多謝，慢行！');
  }
  function resolveContact(actor,previous){
    for(const other of people()){
      if(other===actor||other.root.visible===false)continue;
      const dx=actor.root.position.x-other.root.position.x,dz=actor.root.position.z-other.root.position.z,d=Math.hypot(dx,dz),gap=.41;
      if(d>=gap)continue;
      if(d<.001){actor.root.position.x=previous.x;actor.root.position.z=previous.z;continue;}
      const x=other.root.position.x+dx/d*gap,z=other.root.position.z+dz/d*gap;
      if(c.isClear?.(x,z,.20)!==false){actor.root.position.x=x;actor.root.position.z=z;}else{actor.root.position.x=previous.x;actor.root.position.z=previous.z;}
    }
  }
  function admitGuest(actor){
    const d=customers.find(slot=>!slot.original&&slot.state==='away'&&!c.isSeatOccupied?.(slot.seat));
    if(!d)return false;
    d.standardArrival=d.arrival;
    const path=new T.CurvePath();path.add(new T.LineCurve3(actor.root.position.clone(),d.arrival.getPoint(0)));for(const segment of d.arrival.curves)path.add(segment);
    d.arrival=path;d.original=d.actor;d.original.root.visible=false;d.actor=actor;d.say=bubble(actor);
    actor.hand.add(d.utensils,d.card);d.order=menu.find(item=>item.name===actor.preferredMeal)??menu[Math.floor(Math.random()*menu.length)];
    state(d,'arrive');return true;
  }
  function releaseGuest(actor){
    const d=customers.find(slot=>slot.original&&slot.actor===actor);if(!d)return;
    // A replacement guest finishes the same order if the player changes avatars.
    const substitute=d.original;substitute.root.position.copy(actor.root.position);
    substitute.root.rotation.copy(actor.root.rotation);substitute.root.visible=true;
    substitute.hand.add(d.utensils,d.card);d.actor=substitute;d.original=null;
    d.say=bubble(substitute);
  }
  return {admitGuest,releaseGuest,update,menu,customers,beginParty,endParty,resolveContact,partyState:()=>party.map(d=>d.state)};
};
