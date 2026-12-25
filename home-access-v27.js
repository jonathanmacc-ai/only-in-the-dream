/* Tang-lau landing, two half-flights, two households and a street entrance. */
function DreamHomeAccessV27(T,home,street,materials={}) {
  const root=new T.Group();root.name='Tang-lau access v27';home.root.add(root);
  const concrete=materials.concrete??new T.MeshStandardMaterial({color:'#88877c',roughness:.96});
  const plaster=materials.plaster??new T.MeshStandardMaterial({color:'#b5b39f',roughness:.95});
  const dark=new T.MeshStandardMaterial({color:'#434d49',roughness:.72,metalness:.32});
  const paint=new T.MeshStandardMaterial({color:'#587468',roughness:.77,metalness:.22});
  const wood=materials.wood??new T.MeshStandardMaterial({color:'#6b5541',roughness:.82});
  const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,10);
  function box(x,y,z,w,h,d,mat,solid=false,minY=y-h/2){const m=new T.Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;root.add(m);
    if(solid)home.colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,top:y+h/2,minY});return m;}
  function label(parent,text,x,y,z,w=.25,h=.12,yaw=0){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#d3c9a6';c.fillRect(0,0,512,128);c.fillStyle='#3c4039';c.textAlign='center';c.textBaseline='middle';c.font='bold 52px sans-serif';c.fillText(text,256,68);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.92}));m.position.set(x,y,z);m.rotation.y=yaw;parent.add(m);return m;}
  // Upper landing. It has exactly two flat doors facing each other.
  const neighbour={x:-1.52,z:6.43,gateZ:6.82};
  box(-1.55,-.10,5.61,5.5,.20,2.60,concrete);
  box(-4.31,1.39,5.57,.16,2.78,2.64,plaster,true);
  box(-2.97,1.39,6.88,2.85,2.78,.15,plaster,true);
  box(.44,1.39,6.88,1.76,2.78,.15,plaster,true);
  box(-1.05,2.57,6.88,1.16,.42,.15,plaster,true,2.36);
  box(-1.05,-.06,7.34,1.21,.12,1.10,wood);
  for(const x of [-1.64,-.46])box(x,1.18,7.33,.08,2.36,1.06,plaster,true);
  const interiorPaint=plaster.clone();
  interiorPaint.map=new T.TextureLoader().load('assets-v28/tang-lau-paint-v46.jpg');
  interiorPaint.map.colorSpace=T.SRGBColorSpace;interiorPaint.color.set('#e6dec5');
  home.wallFinish.map=interiorPaint.map;
  const updateFamily=createNeighbourFlat(T,home,root,box,{wood,plaster,paint,dark,interiorPaint});
  for(const x of [-1.60,-.50])box(x,1.17,6.82,.052,2.34,.11,dark);
  box(-1.05,2.34,6.82,1.15,.06,.11,dark);
  label(root,'4B',-.32,1.78,6.79,.22,.12,Math.PI);
  const slip=new T.MeshStandardMaterial({color:'#944438',roughness:.88});
  box(-1.74,1.57,6.786,.16,.57,.018,slip);
  Array.from('出入平安').forEach((ch,i)=>label(root,ch,-1.74,1.75-i*.12,6.772,.107,.098,Math.PI));
  // Cloth loop and shopping bag hanging beside the grille.
  const hanger=new T.Mesh(new T.TorusGeometry(.067,.007,6,16),dark);
  hanger.scale.y=1.45;hanger.position.set(-.32,1.34,6.75);root.add(hanger);
  const hanging=box(-.32,1.14,6.75,.19,.26,.07,wood);hanging.rotation.z=.06;

  const entryX=-16.32;
  const landingZ=7.20;
  const streetOffset=landingZ-entryX;
  const push={contactRange:.68,latchDelay:.09};
  const neighbourDoor=DreamDoorHingeV27(T,root,home.colliders,{...push,onOpening:materials.soundGate,x:-1.59,z:6.82,width:1.08,height:2.29,material:paint});
  const flat=DreamDoorHingeV27(T,root,home.colliders,{...push,x:-1.525,z:4.30,material:wood});
  label(flat.root,'4A',.47,1.73,-.03,.21,.10,Math.PI);
  // Scuffed steps: nine risers in each half-flight (3.06 m between floors).
  const chips=document.createElement('canvas');chips.width=chips.height=192;
  const ink=chips.getContext('2d');ink.fillStyle='#978e7c';ink.fillRect(0,0,192,192);
  let seed=408;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tones=['#706d60','#b7af97','#655f55','#c5baa2','#d4cdb8'];
  for(let i=0;i<4800;i++){ink.fillStyle=tones[i%tones.length];const x=rand()*192,y=rand()*192;
    ink.beginPath();ink.moveTo(x,y);ink.lineTo(x+rand()*3.1,y+.5);ink.lineTo(x+.4,y+rand()*2.8);ink.fill();}
  const grain=new T.CanvasTexture(chips);grain.colorSpace=T.SRGBColorSpace;
  const tread=new T.MeshStandardMaterial({map:grain,color:'#d1c6ae',roughness:.84});
  const edge=new T.MeshStandardMaterial({color:'#988970',metalness:.14,roughness:.67});
  const lowerFlight=[];
  for(let i=0;i<9;i++){
    const top=-(i+1)*.17,x=1.3+(i+.5)*.30;
    box(x,top-.09,5.25,.30,.18,1.10,tread);
    box(x-.14,top+.005,5.25,.025,.012,1.08,edge);
    const lower=-1.53-(i+1)*.17,rx=4-(i+.5)*.30;
    lowerFlight.push(box(rx,lower-.09,7.25,.30,.18,1.10,tread));
    lowerFlight.push(box(rx+.14,lower+.005,7.25,.025,.012,1.08,edge));
  }
  lowerFlight.push(box(4.55,-1.63,6.25,1.10,.20,3.12,tread));
  lowerFlight.push(box(-.05,-3.16,7.25,2.70,.20,1.10,tread));
  box(-1.68,-3.16,7.25,.56,.20,1.10,concrete);
  box(3.17,-.10,4.61,4.15,.16,.17,plaster);
  box(3.22,-.83,4.56,4.05,5.2,.16,plaster,true,-3.2);
  box(.08,-1.65,4.57,2.64,3.25,.16,plaster);
  box(1.85,-3.29,6.19,6.55,.24,3.34,concrete);
  lowerFlight.push(box(5.18,-.65,6.25,.16,4.05,3.55,plaster,true,-3.0));
  lowerFlight.push(box(1.87,-1.58,7.90,6.65,3.22,.16,plaster,true,-3.19));
  // Carry the enclosing walls up to the upper landing ceiling.
  box(5.18,2.085,6.25,.16,1.42,3.55,plaster);
  box(1.87,1.415,7.90,6.65,2.77,.16,plaster);
  // Masonry around the ground-floor gate closes the unused side of the stairwell.
  box(-1.48,-1.73,6.02,.18,2.68,1.42,plaster);
  box(-1.48,-1.73,7.79,.18,2.68,.20,plaster);
  box(-1.45,-1.88,6.61,.17,2.37,.20,plaster,true,-3.06);
  box(-1.45,-.40,7.25,.17,.6,1.12,plaster,true,-.70);
  root.children.forEach(mesh=>{
    if(mesh.material===plaster&&mesh.scale.y>1.5&&mesh.scale.x+mesh.scale.z>2.3)mesh.material=interiorPaint;
  });
  const dado=interiorPaint.clone();dado.color.set('#6c8879');
  box(5.075,-.99,6.24,.035,1.10,3.12,dado);
  box(5.054,-.435,6.24,.022,.042,3.12,paint);
  for(let i=0;i<9;i++){const x=1.3+(i+.5)*.30,y=-3.06+(i+.5)*.17;
    box(x,y+.51,7.806,.302,1.02,.027,dado);}
  box(-.15,-2.51,7.805,2.9,1.10,.03,dado);
  label(root,'地下　G',1.48,-1.45,7.78,.44,.18,Math.PI);
  label(root,'四樓　4/F',-2.32,1.60,6.787,.49,.18,Math.PI);
  function rail(ax,ay,az,bx,by,bz){const start=new T.Vector3(ax,ay,az),end=new T.Vector3(bx,by,bz),delta=end.clone().sub(start);const m=new T.Mesh(cylinder,dark);m.scale.set(.025,delta.length(),.025);m.position.copy(start).add(end).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());root.add(m);}
  rail(1.25,.87,5.87,4.06,-.66,5.87);rail(4.06,-.66,5.87,4.06,-.66,6.63);rail(4.06,-.66,6.63,1.25,-2.19,6.63);
  for(let i=0;i<6;i++){const x=1.3+i*.54;rail(x,-i*.306,5.87,x,.86-i*.306,5.87);rail(x,-3.06+i*.306,6.63,x,-2.20+i*.306,6.63);}
  // Narrow metal postboxes stacked vertically at the foot of the stairs.
  const postboxes=new T.Group();root.add(postboxes);
  function letterbox(y,colour,number){
    const unit=new T.Group();postboxes.add(unit);unit.position.set(.63,y,7.745);unit.rotation.y=Math.PI;
    const paint=document.createElement('canvas');paint.width=192;paint.height=288;
    const c=paint.getContext('2d');c.fillStyle=colour;c.fillRect(0,0,192,288);
    for(let i=0;i<5200;i++){
      const x=rand()*192,v=rand()*288;
      const chipped=x<5||x>187||v>269+10*Math.sin(x*.05)||v>208&&(x+v*.65>304)&&rand()<.57;
      c.fillStyle=chipped?(rand()<.46?'rgba(116,79,54,.52)':'rgba(140,138,124,.61)'):'rgba(27,35,27,.055)';
      c.fillRect(x,v,rand()*4+.6,rand()*3+.5);
    }
    const surface=new T.CanvasTexture(paint);surface.colorSpace=T.SRGBColorSpace;
    const sheet=new T.MeshStandardMaterial({map:surface,roughness:.76,metalness:.18,side:T.DoubleSide});
    const inside=new T.MeshStandardMaterial({color:'#252720',roughness:.96});
    function piece(x,y,z,w,h,d,m){
      const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);unit.add(o);return o;
    }
    piece(0,0,.03,.244,.387,.056,inside);
    for(const x of [-.124,.124])piece(x,0,.046,.008,.39,.09,sheet);
    const panel=new T.Shape();panel.moveTo(-.123,-.194);panel.lineTo(.123,-.194);panel.lineTo(.123,.194);panel.lineTo(-.123,.194);panel.closePath();
    function opening(x,y,rx,ry,angle=0){
      const hole=new T.Path();hole.absellipse(x,y,rx,ry,0,2*Math.PI,true,angle);panel.holes.push(hole);
    }
    // Punched vents form the lozenge pattern of the supplied sheet-metal boxes.
    for(const sign of [-1,1]){
      opening(sign*.037,.04,.021,.007,sign*.17);
      opening(sign*.061,.01,.006,.019,sign*.08);
      opening(sign*.025,-.018,.007,.015,-sign*.32);
      opening(sign*.04,-.04,.016,.005,-sign*.18);
    }
    const faceGeo=new T.ShapeGeometry(panel,8),uv=faceGeo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+.123)/.246,(uv.getY(i)+.194)/.388);
    const face=new T.Mesh(faceGeo,sheet);face.position.z=.092;unit.add(face);
    piece(0,.17,.095,.183,.013,.005,inside);
    piece(0,.192,.057,.263,.012,.114,sheet).rotation.x=.09;
    piece(0,.141,.103,.040,.036,.009,sheet);
    const latch=new T.Mesh(new T.SphereGeometry(.007,8,5),dark);latch.position.set(0,.142,.114);unit.add(latch);
    label(unit,number,.075,-.158,.094,.048,.024);
  }
  letterbox(-1.66,'#426d5b','4A');
  letterbox(-2.12,'#9a4d43','4B');
  label(root,'住宅 · 樓梯',-.62,-1.22,7.80,.54,.14,Math.PI);
  // Ceramic dado beside the first flight. Grout, damp at the foot and
  // narrow drip marks are baked once, shared by street and interior views.
  const tiles=document.createElement('canvas');tiles.width=1024;tiles.height=880;
  const brush=tiles.getContext('2d');brush.fillStyle='#87867c';brush.fillRect(0,0,1024,880);
  for(let y=0;y<880;y+=11)for(let x=0;x<1024;x+=11){
    const shade=Math.round(172+rand()*17-7*y/880+4*Math.sin(x*.012+y*.003));
    brush.fillStyle='rgb('+shade+','+(shade+1)+','+(shade-8)+')';
    brush.fillRect(x+.7,y+.7,10.1,10.1);
  }
  const damp=brush.createLinearGradient(0,630,0,880);
  damp.addColorStop(0,'transparent');damp.addColorStop(1,'rgba(72,65,45,.34)');
  brush.fillStyle=damp;brush.fillRect(0,0,1024,880);
  for(let n=0;n<250;n++){brush.fillStyle='rgba(85,78,54,.08)';brush.fillRect(rand()*1024,rand()*880,.7+rand()*2,4+rand()*48);}
  const tileMap=new T.CanvasTexture(tiles);tileMap.colorSpace=T.SRGBColorSpace;
  const tileMat=new T.MeshStandardMaterial({map:tileMap,roughness:.79});
  const utilities=new T.Group();utilities.name='樓梯格仔牆、電錶及束線';root.add(utilities);
  function fitting(x,y,z,w,h,d,mat){const o=new T.Mesh(cube,mat);o.scale.set(w,h,d);o.position.set(x,y,z);utilities.add(o);return o;}
  fitting(-.04,-1.85,7.782,2.83,2.42,.02,tileMat);
  const enamel=new T.MeshStandardMaterial({color:'#b6ae97',roughness:.78});
  fitting(-.39,-1.36,7.685,.32,.40,.13,enamel);
  fitting(-.39,-1.32,7.611,.22,.105,.024,dark);
  label(utilities,'036274',-.39,-1.31,7.59,.18,.052,Math.PI);
  for(let n=0;n<4;n++){
    const x=-.51+n*.041,y=-.75+n*.033;
    const pts=[[x,-1.16,7.68],[x,-.92,7.68],[x+.12,y,7.68],[.18,y+.02,7.68],[.79,y-.045,7.68],[1.5,y+.02,7.68]];
    const run=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
    utilities.add(new T.Mesh(new T.TubeGeometry(run,18,.011,5,false),dark));
  }
  for(const x of [.17,1.30])fitting(x,-.695,7.667,.031,.16,.036,enamel);
  // Continue the same physical tile pitch beside the first nine steps.
  const flightTiles=tileMap.clone();flightTiles.wrapS=flightTiles.wrapT=T.RepeatWrapping;
  flightTiles.repeat.set(2.86/2.83,2.36/2.42);flightTiles.needsUpdate=true;
  const flightMat=tileMat.clone();flightMat.map=flightTiles;
  fitting(2.805,-1.14,7.779,2.86,2.36,.02,flightMat);
  lowerFlight.push(utilities,postboxes);
  // Share the lower flight's meshes across the doorway. The upstairs scene
  // takes over collision and rendering when the player crosses the threshold.
  const streetFlight=new T.Group();streetFlight.name='住宅入口 · 樓梯';
  streetFlight.rotation.y=Math.PI/2;streetFlight.position.set(-streetOffset,3.06,-1.11);
  for(const part of lowerFlight){
    const copy=part.clone();
    // Only the narrow entrance bay belongs to the street mesh. The return flight
    // is rendered in the home scene, beyond the portal, alongside the cinema.
    if(copy.isMesh&&copy.scale.z>2){copy.scale.z=1.17;copy.position.z=7.25;}
    streetFlight.add(copy);
  }
  // Keep only the entrance-side railing in the street view.
  for(const part of root.children){
    if(part.geometry===cylinder && part.position.z>=6.62)
      streetFlight.add(part.clone());
  }
  const stairLamp=new T.MeshStandardMaterial({color:'#fff0c9',emissive:'#fff1d1',emissiveIntensity:.8});
  const lamp=box(.25,-.61,7.75,.45,.07,.10,stairLamp);
  streetFlight.add(lamp.clone());
  street.root.add(streetFlight);
  label(street.root,'4A 樂兒　／　4B 明德　↑',entryX,2.42,.36,1.06,.21);
  const exit=DreamDoorHingeV27(T,root,home.colliders,{...push,onOpening:materials.soundGate,x:-1.41,y:-3.06,z:6.725,yaw:-Math.PI/2,material:paint,height:2.22});
  const exterior=DreamDoorHingeV27(T,street.root,street.colliders,{...push,onOpening:materials.soundGate,x:entryX-.475,z:.30,material:paint,height:2.22});
  const grille=street.root.getObjectByName('gate');
  const neighbourGate=grille?.clone();
  if(neighbourGate){neighbourDoor.leaf.visible=false;neighbourDoor.root.add(neighbourGate);neighbourGate.position.set(.54,0,0);neighbourGate.rotation.y=Math.PI;neighbourGate.scale.y*=.92;}
  if(grille) {
    for(const [door,mesh] of [[exit,grille.clone()],[exterior,grille]]) {
      mesh.traverse(part=>{if(part.isMesh)part.castShadow=part.receiveShadow=true;});
      door.root.add(mesh);
      mesh.position.set(.475,0,0);
      door.leaf.visible=false;
    }
  }
  // The stairwell is a separate scene. Carry the street sun through the same opening.
  // A narrow shadow frustum resolves the individual iron bars at phone resolution.
  const gateSun=new T.SpotLight('#ffd299',110,9,.31,.48,2);
  gateSun.position.set(-4.96,-.40,6.12);
  gateSun.target.position.set(.32,-2.36,7.83);
  gateSun.castShadow=!matchMedia('(pointer:coarse)').matches;
  gateSun.shadow.mapSize.set(512,512);
  gateSun.shadow.camera.near=.34;gateSun.shadow.camera.far=9;
  gateSun.shadow.bias=-.00025;gateSun.shadow.normalBias=.012;
  gateSun.shadow.autoUpdate=false;gateSun.intensity=0;
  root.add(gateSun,gateSun.target);
  let lastGateAngle=Infinity;
  // The short street vista belongs to the stairwell, so approaching the gate
  // never activates the traffic, reflection or exterior lighting scene.
  box(-8,-3.18,7.20,12,.20,14,concrete);
  box(-13,.55,7.2,.38,7.4,16,plaster);
  for(const z of [2.6,5.7,8.8,11.9]){
    box(-12.72,-1.85,z,.09,2.40,2.6,dark);
    box(-12.72,1.24,z,.09,1.42,1.85,paint);
  }

  box(1.62,2.84,6.25,7.20,.16,3.48,plaster);
  label(exterior.root,'住宅樓梯',.47,1.60,.165,.55,.14);
  const bulb=new T.Mesh(new T.BoxGeometry(.48,.055,.14),new T.MeshStandardMaterial({color:'#e9e3c6',emissive:'#e9e3c6',emissiveIntensity:.65}));bulb.position.set(-1.05,2.65,5.22);root.add(bulb);
  const light=new T.PointLight('#ead5ac',7,7,2);light.position.set(.2,1.95,5.6);root.add(light);
  const lowerLight=new T.PointLight('#c3cbbb',5,5,2);lowerLight.position.set(1,-1,7.2);root.add(lowerLight);
  home.bounds={...home.bounds,maxX:5.08,maxZ:12.13};
  function floor(x,z,y=0){
    if(y>-.85){
      if(x>=-1.6&&x<=-.49&&z>=6.50&&z<=8.07)return 0;
      if(x>=-3.39&&x<=1.29&&z>=7.91&&z<=12.12)return 0;
    }
    if(z<=4.42&&x>=-4.57&&x<=4.57)return 0;
    if(x>=-4.23&&x<=1.30&&z>=4.22&&z<=6.67)return 0;
    if(x>=1.30&&x<=4&&z>=4.70&&z<=5.80)return -Math.min(9,Math.floor((x-1.30)/.30)+1)*.17;
    if(x>=4&&x<=5.08&&z>=4.70&&z<=7.80)return -1.53;
    if(x>=1.30&&x<4&&z>=6.70&&z<=7.80)return -1.53-Math.min(9,Math.floor((4-x)/.30)+1)*.17;
    if(x>=-1.96&&x<1.30&&z>=6.70&&z<=7.80)return -3.06;
    return null;
  }
  function allowed(x,z,y,radius=.20){const f=floor(x,z,y);if(f===null||f-y>.245)return false;
    // A chest-high rail is a real obstacle between the two flights.
    if(x>1.27&&x<4.10&&z>5.80-radius&&z<6.70+radius)return false;
    if(x>4.95-radius)return false;return true;}
  function stairs(p){return p.z>4.43&&p.x>1.25||p.y<-.1;}
  const upperDoors=[flat,neighbourDoor,exit],outsideDoors=[exterior],doors=[...upperDoors,exterior];
  function doorwayLevel(p){
    if(p.y<-.72||p.z<4.43)return 0;
    if(p.z>=neighbour.gateZ){
      if(p.z<7.91 && (p.x< -1.60||p.x>-.49))return 0;
      if(p.x< -3.39||p.x>1.29)return 0;
      return .71+.29*Math.max(0,1-Math.hypot(p.x+1.2,p.z-10.25)/4);
    }
    return Math.max(0,1-Math.hypot(p.x+1.05,p.z-neighbour.gateZ,p.y)/3.4);
  }
  return {invalidateLighting(){lastGateAngle=Infinity;gateSun.shadow.needsUpdate=true;},root,flat,exit,exterior,neighbourDoor,doorwayLevel,updateFamily,neighbour,neighbourGate,entryX,atEntry:p=>Math.abs(p.x-entryX)<.86&&p.z> -1.61&&p.z<1.75,floor,allowed,stairs,doors,
    followTarget(from,to,crumb){
      const lower=p=>p.z>=6.25&&p.y<-.9;
      if(lower(from)!==lower(to) && (lower(from)||lower(to)) && (stairs(from)||stairs(to))){
        if(from.x<4.47)return {x:4.53,z:lower(from)?7.22:5.22};
        return {x:4.54,z:lower(to)?7.22:5.22};
      }
      if(stairs(from)&&from.z>4.68 && stairs(to)&&lower(from)===lower(to))
        return {x:to.x,z:lower(to)?7.22:5.22};
      return crumb;
    },
    update(dt,actors,inside,stage){
      for(const door of inside?upperDoors:outsideDoors)door.update(dt,actors);
      const nearGate=inside&&stage==='shop'&&actors.some(a=>a.root.position.y<-.9);
      if(nearGate&&(gateSun.intensity===0||Math.abs(exit.angle-lastGateAngle)>.018)){
        gateSun.shadow.needsUpdate=true;lastGateAngle=exit.angle;
      }
      gateSun.intensity=nearGate?110:0;
    },
    contact(actor,dx,dz,dt,inside){for(const door of inside?upperDoors:outsideDoors)door.contact(actor,dx,dz,dt);},
    pose(actor,inside){for(const door of inside?upperDoors:outsideDoors)door.pose(actor);},
    nearby(p,inside){return (inside?upperDoors:outsideDoors).find(d=>d.near(p,.70));},
    toHome(p){const x=p.x,z=p.z;p.set(-1.11-z,p.y-3.06,streetOffset+x);return p;},
    toStreet(p){const x=p.x,z=p.z;p.set(z-streetOffset,p.y+3.06,-x-1.11);return p;},
  };
}
