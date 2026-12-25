// Coordinates are local to the active street or 4B scene.
function createMingFamily(T,home,street,access,ming,walkers,route,say){
  const rooms=[[-1.73,10.12],[-.74,10.35],[-1.45,9.30]];
  const steps=[[-1.05,8.12],[-1.05,6.45],[-1.05,5.22],[1.25,5.22],[4.52,5.22],[4.52,7.2],[1.25,7.2],[-1.80,7.20]];
  const gate=access.entryX;
  let phase='home',awaySince=null,until=0,actors=[],nextAsk=0,last=null,askedAt=0;
  const family=access.updateFamily;
  function destinations(a,points){a.goals=points.map(([x,z])=>({x,z}));a.path=[];a.retry=0;}
  function join(actor,place){
    const a={actor,place,goals:[],path:[],retry:0};
    actors.push(a);return a;
  }
  function place(a,next){
    const p=a.actor.root.position;
    if(next===street)access.toStreet(p);else access.toHome(p);
    next.root.add(a.actor.root);a.place=next;
  }
  function walk(a,dt,view,time,pace){
    const goal=a.goals[0],actor=a.actor,p=actor.root.position;
    let speed=0;
    if(goal){
      if(Math.hypot(p.x-goal.x,p.z-goal.z)<.09){a.goals.shift();a.path=[];}
      else{
        if(view===a.place){
          for(const d of a.place===home?[access.neighbourDoor,access.exit]:[access.exterior])
            if(d.near(p,.92))d.open(actor);
        }
        let target=goal;
        if(a.place===street&&view===street){
          if(!a.path.length&&time>=a.retry){
            a.path=route(p,goal,.15)||[];a.retry=time+.8;
            if(!a.path.length && phase==='search'){a.goals.shift();last=null;askedAt=0;}
            if(!a.path.length && phase==='chase' && Math.hypot(p.x-ming.npc.position.x,p.z-ming.npc.position.z)<1.5)a.goals.shift();
          }
          target=a.path[0];
        }
        if(target){
          const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);
          if(d<.07)a.path.shift();
          else{
            const n=Math.min(dt*pace,d),x=p.x+n*dx/d,z=p.z+n*dz/d;
            const y=a.place===home?access.floor(x,z,p.y):0;
            if(y!=null){
              p.set(x,y,z);const yaw=Math.atan2(dx,dz)-actor.root.rotation.y;
              actor.root.rotation.y+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-6*dt));speed=n/dt;
            }
          }
        }
      }
    }
    if(view===a.place)actor.animate?.(speed,dt,time);
  }
  function seen(a,p){
    const from=a.actor.root.position,dx=p.x-from.x,dz=p.z-from.z,d=Math.hypot(dx,dz);
    if(d>7||d>1.3&&(dx*Math.sin(a.actor.root.rotation.y)+dz*Math.cos(a.actor.root.rotation.y))<.25*d)return false;
    return !street.colliders.some(b=>{
      if(b.disabled||b.top<1.25||b.minY>1.25)return false;
      for(let i=.35;i<d-.35;i+=.22){const x=from.x+dx*i/d,z=from.z+dz*i/d;if(x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ)return true;}
      return false;
    });
  }
  function line(text,a,view,player){if(a.place===view&&a.actor.root.position.distanceTo(player)<10)say(text);}
  return function tick(dt,view,player,time){
    const now=performance.now()/1000,r=ming.routine;
    if(ming.active()){awaySince=null;return;}
    if(phase==='home'){
      if(r.zone()!==street){awaySince=null;return;}
      awaySince??=now;if(now-awaySince<600)return;
      family.prepareParents();if(family.parents.length<2)return;
      family.out=true;family.blocks.forEach(b=>b.disabled=true);
      actors=[];family.parents.forEach((actor,i)=>{home.root.add(actor.root);destinations(join(actor,home),steps);});
      phase='down';line('明德媽媽：個仔去咗邊呀？',actors[1],view,player);until=now+3;
    }
    if(phase==='down'&&until&&now>=until){line('明德爸爸：你又話佢喺門口等？',actors[0],view,player);until=0;}
    if(phase==="search"&&r.zone()!==street){actors.forEach((a,i)=>destinations(a,[[gate+(i-1)*.23,1.62],[gate+(i-1)*.23,.67]]));phase="back";}
    actors.forEach((a,i)=>walk(a,dt,view,time,phase==='chase'?2.25:1.00+i*.045));
    const finished=actors.every(a=>!a.goals.length);
    if(phase==='down'&&finished){
      actors.forEach(a=>{place(a,street);destinations(a,[[gate,1.62]]);});phase='search';nextAsk=now;
    }else if(phase==='search'){
      const son=ming.npc.position;
      if(r.zone()===street&&actors.some(a=>seen(a,son))){
        if(last)last.familyWait=0;r.holdFamily();phase='chase';actors.forEach((a,i)=>destinations(a,[[son.x+(i?.43:-.43),son.z+.20]]));return;
      }
      if(now>=nextAsk&&finished){
        if(last&&askedAt===0){line('明德媽媽：唔該，有冇見過我個仔明德呀？',actors[1],view,player);askedAt=now;nextAsk=now+2;return;}
        if(last&&askedAt){last.familyWait=0;line('路人：我啱啱冇留意呀。',actors[1],view,player);}
        const choices=walkers.filter(w=>w.actor!==last&&w.actor.root.visible&&w.actor.root.position.z>1&&w.actor.root.position.z<3.1&&!w.crossState);
        const who=choices[Math.floor(Math.random()*choices.length)]?.actor;
        last=who;askedAt=0;if(who)who.familyWait=now+35;
        const x=who?.root.position.x??gate+Math.random()*6,z=who?.root.position.z??1.68;
        actors.forEach((a,i)=>destinations(a,[[x+(i?.52:-.52),z]]));nextAsk=now+3;
      }
    }else if(phase==='chase'&&finished){
      line('明德爸爸：明德，我哋返屋企啦。',actors[0],view,player);
      join(r.actor,street);actors.forEach((a,i)=>destinations(a,[[gate+(i-1)*.23,1.62],[gate+(i-1)*.23,.67]]));phase='back';
    }else if(phase==='back'&&finished){
      actors.forEach((a,i)=>{place(a,home);destinations(a,[...steps.slice(0,-1).reverse(),rooms[i]]);});if(actors.length===3)r.familyZone(home);phase='up';
    }else if(phase==='up'&&finished){
      actors.slice(0,2).forEach(a=>family.group.add(a.actor.root));
      family.blocks.forEach(b=>b.disabled=false);family.out=false;family.quiet=actors.length===3;
      actors=[];until=now+1800;phase=family.quiet?'rest':'home';awaySince=null;
    }else if(phase==='rest'&&now>=until){
      family.quiet=false;actors=[join(r.actor,home)];destinations(actors[0],[steps[0],steps[1],[access.neighbour.x,access.neighbour.z]]);phase='leave';
    }else if(phase==='leave'&&finished){actors=[];r.releaseFamily();awaySince=null;phase='home';}
  };
}
