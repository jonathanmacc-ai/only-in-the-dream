/* Bounded, damped hinge with a persistent oriented collider. No physics worker. */
function DreamDoorHingeV27(T,parent,colliders,options={}) {
  const tune={width:.95,height:2.30,thickness:.052,latchDelay:.21,maxAngle:1.43,
    maxSpeed:1.55,stiffness:15,damping:7,closeDelay:4.5,...options};
  const hinge=new T.Group();hinge.position.set(tune.x??0,tune.y??0,tune.z??0);parent.add(hinge);
  const wood=tune.material??new T.MeshStandardMaterial({color:'#605b4d',roughness:.83});
  const metal=new T.MeshStandardMaterial({color:'#8d928f',metalness:.72,roughness:.38});
  const frame=new T.MeshStandardMaterial({color:'#6d7069',roughness:.8});
  const box=(p,x,y,z,w,h,d,m)=>{const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;p.add(a);return a;};
  const leaf=box(hinge,tune.width/2,tune.height/2,0,tune.width,tune.height,tune.thickness,wood);
  for(const y of [.42,1.14,1.91])box(hinge,.025,y,0,.045,.13,.075,metal);
  const handle=new T.Group();handle.position.set(tune.width-.13,1.02,.045);hinge.add(handle);
  box(handle,0,0,0,.035,.14,.025,metal);box(handle,-.045,0,.022,.115,.025,.025,metal);
  box(hinge,tune.width*.5,.16,.03,tune.width-.08,.23,.012,metal);
  const base=tune.yaw??0;
  const jamb=new T.Group();jamb.position.copy(hinge.position);jamb.rotation.y=base;parent.add(jamb);
  for(const x of [-.055,tune.width+.055])box(jamb,x,tune.height/2,0,.075,tune.height+.08,.14,frame);
  box(jamb,tune.width/2,tune.height+.035,0,tune.width+.18,.07,.14,frame);
  const rect={minX:0,maxX:0,minZ:0,maxZ:0,minY:hinge.position.y,top:hinge.position.y+tune.height,door:true};colliders.push(rect);
  let angle=0,velocity=0,target=0,hold=0,latch=0,touch=null;
  let openingHeard=false;
  const touches=new WeakMap(),point=new T.Vector3();
  function geometry(a=angle){const phi=base+a,c=Math.cos(phi),s=Math.sin(phi);return{c,s,x:hinge.position.x+c*tune.width/2,z:hinge.position.z-s*tune.width/2};}
  function sync(){hinge.rotation.y=base+angle;const g=geometry(),hx=Math.abs(g.c)*tune.width/2+Math.abs(g.s)*tune.thickness/2,hz=Math.abs(g.s)*tune.width/2+Math.abs(g.c)*tune.thickness/2;
    Object.assign(rect,{minX:g.x-hx,maxX:g.x+hx,minZ:g.z-hz,maxZ:g.z+hz,oriented:{x:g.x,z:g.z,cos:g.c,sin:g.s,halfWidth:tune.width/2,halfDepth:tune.thickness/2}});}
  function local(p,a=angle){const g=geometry(a),dx=p.x-hinge.position.x,dz=p.z-hinge.position.z;return{u:dx*g.c-dz*g.s,n:dx*g.s+dz*g.c};}
  function near(p,range=.65){const q=local(p);return p.y>rect.minY-.3&&p.y<rect.minY+.45&&q.u>-.28&&q.u<tune.width+.28&&Math.abs(q.n)<range;}
  function open(actor){const q=local(actor.root.position),sign=q.n>=0?1:-1;target=sign*tune.maxAngle;hold=tune.closeDelay;latch=tune.latchDelay;touch={actor,remaining:.75};}
  function contact(actor,dx,dz,dt){const p=actor.root.position;if(!near(p,tune.contactRange??.49))return false;
    const g=geometry(),q=local(p),normalMotion=dx*g.s+dz*g.c,uMotion=dx*g.c-dz*g.s;
    const gap=v=>Math.hypot(v.n,Math.max(0,-v.u,v.u-tune.width));
    if(gap({u:q.u+uMotion,n:q.n+normalMotion})>=gap(q)-.000001)return false;
    let state=touches.get(actor);if(!state||state.age>.18){state={elapsed:0,age:0};touches.set(actor,state);}
    state.elapsed+=dt;state.age=0;touch={actor,remaining:.30};hold=tune.closeDelay;
    if(state.elapsed>=tune.latchDelay){target=(Math.abs(angle)>.35&&q.u>tune.width*.65?Math.sign(angle):(q.n>=0?1:-1))*tune.maxAngle;latch=0;}return true;
  }
  function blocked(a,actors){return actors.some(actor=>{const p=actor.root.position;if(p.y<rect.minY-.25||p.y>rect.minY+.55)return false;const q=local(p,a),before=local(p),distance=v=>Math.hypot(v.n,Math.max(0,-v.u,v.u-tune.width));
      return distance(q)<.255&&distance(q)<distance(before)-.000001;});}
  function update(dt,actors=[]){dt=Math.min(dt,.05);for(const actor of actors){const s=touches.get(actor);if(s)s.age+=dt;}
    hold=Math.max(0,hold-dt);latch=Math.max(0,latch-dt);if(hold===0)target=0;
    if(latch===0){velocity+=((target-angle)*tune.stiffness-velocity*tune.damping)*dt;velocity=T.MathUtils.clamp(velocity,-tune.maxSpeed,tune.maxSpeed);
      const next=T.MathUtils.clamp(angle+velocity*dt,-tune.maxAngle,tune.maxAngle);
      // A closing door that meets someone opens again, so it cannot pin them against a wall.
      if(blocked(next,actors)){velocity=0;if(target===0&&Math.abs(angle)>.2){target=Math.sign(angle)*tune.maxAngle;hold=tune.closeDelay;}else if(target===0)hold=1;}else if(Math.abs(next-angle)>1e-6){angle=next;sync();
        if(Math.abs(angle)<.035)openingHeard=false;
        if(!openingHeard&&target!==0&&Math.abs(angle)>.055){openingHeard=true;tune.onOpening?.(hinge.position);}}
    }
    if(touch){touch.remaining-=dt;if(touch.remaining<=0)touch=null;}
    handle.rotation.z=latch>0?-.22*Math.sin(Math.PI*latch/tune.latchDelay):0;
  }
  function pose(actor){if(touch?.actor!==actor)return;const q=local(actor.root.position);point.set(T.MathUtils.clamp(q.u,.16,tune.width-.12),1.05,q.n>=0?.06:-.06);
    point.y=Math.min(1.12,(actor.height??1.65)*.69);hinge.localToWorld(point);actor.phonePoseOnly=false;actor.reach(point,.70,1);}
  sync();
  return {root:hinge,leaf,rect,tune,update,contact,pose,near,open,get angle(){return angle;},get velocity(){return velocity;},setAngle(value){angle=T.MathUtils.clamp(value,-tune.maxAngle,tune.maxAngle);target=angle;velocity=0;hold=tune.closeDelay;openingHeard=Math.abs(angle)>.035;sync();}};
}
