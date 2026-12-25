window.DreamHallLifeV29=function(T,hall,makeActor,getParty=()=>[],isClear=()=>true){
  const seated=[],members=[];let clock=0;
  const outfits=[
    {height:.96,build:1.1,hair:'crop',hairColor:'#77756c',glasses:true,skin:'#ad876b',top:'#20272a',style:'work jacket',trousers:'#282b2c'},
    {height:.90,build:1.08,hair:'bob',glasses:true,skin:'#ad826a',top:'#232b31',style:'overshirt',trousers:'#333136'},
    {height:1.04,build:1.04,hair:'crop',skin:'#926a55',top:'#343230',style:'polo',trousers:'#292d30'},
    {height:.92,build:.95,hair:'wavybob',skin:'#bb937c',top:'#3b3540',style:'overshirt',trousers:'#282f34'}
  ];
  for(const [i,index] of [1,5,10,16,20,22].entries()){
    const seat=hall.seats[index],outfit=outfits[i%outfits.length],actor=makeActor(outfit,hall.root);members.push(actor);seated.push({actor,seat,height:outfit.height});
  }
  const clerk=makeActor({height:1.03,build:.95,hair:'crop',skin:'#9e785e',top:'#292d34',style:'work jacket',trousers:'#333238'},hall.root);clerk.root.position.set(.64,0,4.06);clerk.root.rotation.y=Math.PI;members.push(clerk);
  const paper=new T.Mesh(new T.PlaneGeometry(.28,.22),new T.MeshStandardMaterial({color:'#ded8c8',roughness:.98}));paper.rotation.x=-Math.PI/2;paper.position.set(.64,.83,3.73);hall.root.add(paper);
  for(let i=0;i<5;i++){const line=new T.Mesh(new T.BoxGeometry(.22,.001,.002),new T.MeshStandardMaterial({color:'#797b78',roughness:1}));line.position.set(.64,.832,3.66+i*.035);hall.root.add(line);}
  const pen=new T.Mesh(new T.CylinderGeometry(.003,.003,.11,7),new T.MeshStandardMaterial({color:'#303941',roughness:.5}));pen.rotation.x=.6;clerk.hand.add(pen);
  const guest=makeActor({height:.93,build:1.08,hair:'bob',skin:'#b58d73',top:'#34333b',style:'overshirt',trousers:'#292e32'},hall.root);members.push(guest);
  const guestSeat=hall.seats[8],path=[[-.30,3.65],[.38,3.05],[0,-4.12],[0,-3.65],[-1.52,-2.40],[-1.52,guestSeat.z-.60],[guestSeat.x,guestSeat.z-.60],[guestSeat.x,guestSeat.z]];
  let guestPoint=1,guestWait=0,registered=false,guestSeated=false,portraitBow=0,greet=false,greetComplete=false,greetBowed=false;
  function enter(){guest.root.position.set(...[path[0][0],0,path[0][1]]);guestPoint=1;guestWait=0;registered=guestSeated=false;portraitBow=0;greet=greetComplete=greetBowed=false;}
  enter();
  const target=new T.Vector3();let thanks=0;
  function update(dt,time){clock+=dt;
    for(const [i,d] of seated.entries()){d.actor.root.position.set(d.seat.x,d.seat.seatTop-.803*d.height+.026,d.seat.z);d.actor.root.rotation.y=d.seat.yaw;d.actor.animate(0,dt,time+i*.6);d.actor.sit(1);d.actor.skeleton.head.rotation.y+=Math.sin(time*.18+i)*.045;}
    clerk.animate(0,dt,time);
    if(guestPoint===2&&!registered){guestWait+=dt;target.set(.64+Math.sin(time*2)*.025,.84,3.73);clerk.reach(target,.7);clerk.skeleton.head.rotation.x+=.14;if(guestWait>3.1)registered=true;}
    if(guestPoint===3&&portraitBow<3.2)portraitBow+=dt;
    if(!guestSeated){
      const next=path[guestPoint],p=guest.root.position;
      if(guestPoint===2&&!registered)guest.animate(0,dt,time);
      else if(guestPoint===3&&portraitBow<3.2){guest.animate(0,dt,time);guest.root.rotation.y=Math.PI;const t=portraitBow/3.2;guest.bow(T.MathUtils.smoothstep(t,.12,.38)*(1-T.MathUtils.smoothstep(t,.60,.90)));}
      else if(guestPoint===4&&!greetComplete){greet=true;guest.animate(0,dt,time);const yaw=Math.atan2(1.4-guest.root.position.x,-3.6-guest.root.position.z);guest.root.rotation.y+=Math.atan2(Math.sin(yaw-guest.root.rotation.y),Math.cos(yaw-guest.root.rotation.y))*(1-Math.exp(-dt*3));guest.bow(thanks);}
      else if(next){const dx=next[0]-p.x,dz=next[1]-p.z,d=Math.hypot(dx,dz),step=Math.min(d,.84*dt),x=p.x+dx/Math.max(.001,d)*step,z=p.z+dz/Math.max(.001,d)*step;
        const blocked=(!(guestPoint===path.length-1&&d<.70)&&!isClear(x,z,.20))||[...members,...getParty()].some(a=>a!==guest&&a.root.visible&&Math.hypot(a.root.position.x-x,a.root.position.z-z)<.43&&Math.hypot(a.root.position.x-x,a.root.position.z-z)<Math.hypot(a.root.position.x-p.x,a.root.position.z-p.z));
        if(!blocked){p.x=x;p.z=z;const yaw=Math.atan2(dx,dz),error=Math.atan2(Math.sin(yaw-guest.root.rotation.y),Math.cos(yaw-guest.root.rotation.y));guest.root.rotation.y+=error*(1-Math.exp(-dt*3));guest.animate(.84,dt,time);if(d<.045)guestPoint++;}else guest.animate(0,dt,time);
      }else guestSeated=true;
    }
    if(guestSeated){guest.root.position.set(guestSeat.x,guestSeat.seatTop-.803*guest.root.scale.y+.026,guestSeat.z);guest.root.rotation.y=guestSeat.yaw;guest.animate(0,dt,time);guest.sit(1);}
    thanks=0;
  }
  return {update,enter,visitor:guest,guestReady:()=>greet,guestState:()=>({registered,seated:guestSeated,atFamily:greet,portraitBow:portraitBow>=3.2}),thank(weight){thanks=weight;if(weight>.2)greetBowed=true;if(greetBowed&&weight<.02)greetComplete=true;guest.bow(weight);},occupied:seat=>seated.some(d=>d.seat===seat)||seat===guestSeat,
    resolveContact(actor,previous,isClear){for(const npc of members){const p=actor.root.position,q=npc.root.position,dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d>=.43)continue;if(d<.001){p.x=previous.x;p.z=previous.z;continue;}const x=q.x+dx/d*.43,z=q.z+dz/d*.43;if(isClear(x,z,.2)){p.x=x;p.z=z;}else{p.x=previous.x;p.z=previous.z;}}}
  };
};
window.DreamWindowVasesV26=function(T,home){
  const ceramic=new T.MeshPhysicalMaterial({color:'#dddccd',roughness:.36,clearcoat:.22,clearcoatRoughness:.32});
  const stem=new T.MeshStandardMaterial({color:'#586b43',roughness:.95}),flower=new T.MeshStandardMaterial({color:'#b37b8a',roughness:.9});
  const shape=new T.LatheGeometry([[.035,0],[.078,.012],[.112,.07],[.117,.125],[.09,.171],[.046,.185],[.048,.205]].map(p=>new T.Vector2(...p)),28);
  for(const [i,x] of [.39,2.71].entries()){
    const vase=new T.Group();vase.position.set(x,1.335,-6.86);home.root.add(vase);const body=new T.Mesh(shape,ceramic);body.castShadow=true;vase.add(body);
    for(let j=0;j<6;j++){const a=j*2.4+i,dx=Math.sin(a)*.10,dz=Math.cos(a)*.055,h=.23+(j%3)*.035;const rod=new T.Mesh(new T.CylinderGeometry(.002,.002,h,5),stem);rod.position.set(dx*.45,.17+h*.5,dz*.45);rod.rotation.z=-dx*.7;vase.add(rod);for(let k=0;k<5;k++){const petal=new T.Mesh(new T.SphereGeometry(1,8,5),flower);petal.position.set(dx+Math.cos(k*1.257)*.023,.18+h+Math.sin(k*1.257)*.015,dz);petal.scale.set(.024,.014,.011);vase.add(petal);}}
    // Dark hand-painted leaf marks on the glazed body, as in the window reference.
    for(let j=0;j<5;j++){const mark=new T.Mesh(new T.SphereGeometry(1,8,5),stem);mark.position.set(Math.sin(j*2)*.062,.055+j*.018,.096);mark.scale.set(.014,.007,.003);mark.rotation.z=j*.6;vase.add(mark);}
  }
};
