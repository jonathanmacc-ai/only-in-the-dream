/* White high-roof 16-seat light minibus, guided by the film's 12:15 exterior. */
window.DreamFilmMinibusV26=function(T,scene){
  const van=new T.Group(),cabin=new T.Group(),interior=new T.Group();van.add(cabin,interior);scene.add(van);
  const paint=new T.MeshPhysicalMaterial({color:'#d8dbd6',metalness:.14,roughness:.33,clearcoat:.55,clearcoatRoughness:.24});
  const trim=new T.MeshStandardMaterial({color:'#292e2e',roughness:.67});
  const glass=new T.MeshPhysicalMaterial({color:'#425858',roughness:.17,metalness:.12,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide,envMapIntensity:.8});
  const upholstery=new T.MeshStandardMaterial({color:'#536957',roughness:.91}),lining=new T.MeshStandardMaterial({color:'#a7a493',roughness:.9}),chrome=new T.MeshStandardMaterial({color:'#999e9a',metalness:.65,roughness:.35});
  const lamp=new T.MeshPhysicalMaterial({color:'#d7d9c4',roughness:.24,metalness:.16,clearcoat:.5}),red=new T.MeshStandardMaterial({color:'#8c3128',emissive:'#5c1810',emissiveIntensity:.25,roughness:.3});
  const cube=new T.BoxGeometry(1,1,1),rounded=new T.BoxGeometry(1,1,1,4,4,4),p=new T.Vector3(),q=new T.Vector3();
  for(let i=0;i<rounded.attributes.position.count;i++){p.fromBufferAttribute(rounded.attributes.position,i);q.copy(p).clampScalar(-.43,.43);p.sub(q).normalize().multiplyScalar(.07).add(q);rounded.attributes.position.setXYZ(i,p.x,p.y,p.z);}rounded.computeVertexNormals();
  function box(parent,m,x,y,z,w,h,d,round=false){const o=new T.Mesh(round?rounded:cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
  function pane(vertices){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const o=new T.Mesh(g,glass);cabin.add(o);return o;}
  box(cabin,paint,0,.72,-.13,2.05,.55,6.56,true); // floor/sill, not a solid passenger compartment
  // Separate side panels preserve a transparent cabin all the way through.
  for(const side of [-1,1]){
    box(cabin,paint,side*1.015,1.02,-.42,.065,.62,5.85,true);
    box(cabin,paint,side*.99,2.44,-.39,.09,.31,5.88,true);
    box(cabin,trim,side*1.052,1.04,-.39,.025,.085,5.86,true);
    for(const z of [-3.24,-2.03,-.82,.39,1.52])box(cabin,paint,side*.99,1.82,z,.075,1.04,.08,true);
    for(const [a,b] of [[-3.17,-2.09],[-1.97,-.88],[-.76,.33],[.45,1.46]])pane([[side*1.008,1.36,a],[side*1.008,1.36,b],[side*.967,2.29,b],[side*.967,2.29,a]]);
    box(cabin,paint,side*.98,1.69,2.01,.075,1.17,.09,true);
    pane([[side*1.006,1.35,1.61],[side*.95,1.35,2.76],[side*.84,2.28,2.29],[side*.96,2.30,1.61]]);
    box(cabin,trim,side*1.11,1.66,2.23,.20,.34,.16,true);
    box(cabin,chrome,side*1.055,1.60,2.1,.10,.025,.23);
    box(cabin,trim,side*1.04,1.31,.68,.025,.035,.22,true);
    for(const z of [-2.22,1.94])box(cabin,trim,side*.99,.50,z,.07,.25,.81,true);
  }
  // High rounded roof, swept windscreen and short cab-over nose.
  const roofPositions=[],roofIndices=[];for(let row=0;row<=8;row++)for(let col=0;col<=24;col++){const angle=(col/24-.5)*Math.PI;roofPositions.push(Math.sin(angle)*.99,2.43+Math.cos(angle)*.29,-3.35+row/8*5.73);}for(let row=0;row<8;row++)for(let col=0;col<24;col++){const a=row*25+col;roofIndices.push(a,a+1,a+25,a+1,a+26,a+25);}const roofGeo=new T.BufferGeometry();roofGeo.setAttribute('position',new T.Float32BufferAttribute(roofPositions,3));roofGeo.setIndex(roofIndices);roofGeo.computeVertexNormals();const roof=new T.Mesh(roofGeo,paint);roof.material.side=T.DoubleSide;roof.castShadow=roof.receiveShadow=true;cabin.add(roof);

  box(cabin,paint,0,1.17,2.80,1.94,.32,.82,true);
  box(cabin,paint,0,1.34,2.52,1.85,.15,.82,true).rotation.x=-.08;
  pane([[-.91,1.40,2.80],[.91,1.40,2.80],[.82,2.29,2.27],[-.82,2.29,2.27]]);
  box(cabin,paint,0,2.39,2.19,1.78,.18,.29,true);
  box(cabin,paint,0,1.06,-3.37,1.96,.78,.09,true);
  pane([[-.87,1.41,-3.42],[.87,1.41,-3.42],[.86,2.27,-3.42],[-.86,2.27,-3.42]]);
  box(cabin,paint,0,2.38,-3.34,1.92,.30,.10,true);
  box(cabin,trim,0,.61,3.22,1.98,.22,.21,true);box(cabin,trim,0,.56,-3.48,1.98,.22,.18,true);
  box(cabin,trim,0,.99,3.23,.99,.24,.035,true);
  for(let i=0;i<4;i++)box(cabin,chrome,0,.91+i*.055,3.25,.91,.012,.015);
  for(const side of [-1,1]){box(cabin,lamp,side*.72,1.07,3.22,.38,.22,.06,true);box(cabin,red,side*.86,1.04,-3.44,.16,.43,.04,true);}
  const logo=new T.Mesh(new T.TorusGeometry(.060,.008,7,24),chrome);logo.position.set(0,1.22,3.23);cabin.add(logo);
  for(let i=0;i<3;i++){const spoke=box(cabin,chrome,Math.sin(i*2.094)*.026,1.22+Math.cos(i*2.094)*.026,3.235,.008,.06,.008);spoke.rotation.z=-i*2.094;}
  const plateCanvas=document.createElement('canvas');plateCanvas.width=256;plateCanvas.height=64;const ink=plateCanvas.getContext('2d');ink.fillStyle='#292f2c';ink.fillRect(0,0,256,64);ink.fillStyle='#e6e7dd';ink.font='36px sans-serif';ink.textAlign='center';ink.fillText('MP · 12-16',128,46);const plateMap=new T.CanvasTexture(plateCanvas);plateMap.colorSpace=T.SRGBColorSpace;
  const plate=new T.Mesh(new T.PlaneGeometry(.44,.11),new T.MeshStandardMaterial({map:plateMap,roughness:.75}));plate.position.set(0,.64,3.334);cabin.add(plate);
  box(interior,lining,0,.64,-.34,1.91,.08,5.98);box(interior,lining,0,2.46,-.45,1.88,.08,5.64);
  box(interior,trim,0,1.12,2.45,1.86,.20,.46,true);
  const wheel=new T.Mesh(new T.TorusGeometry(.17,.017,8,24),trim);wheel.position.set(.52,1.27,2.18);wheel.rotation.x=-.48;interior.add(wheel);
  const seatPositions=[[-.52,1.82],[.52,1.82]];
  for(const z of [.57,-.25,-1.07,-1.89])for(const x of [-.62,-.14,.62])seatPositions.push([x,z]);seatPositions.push([-.52,-2.75],[.52,-2.75]);
  for(const [x,z] of seatPositions){box(interior,upholstery,x,.93,z,.42,.16,.44,true);box(interior,upholstery,x,1.29,z-.22,.42,.70,.13,true).rotation.x=-.08;box(interior,trim,x,.76,z,.04,.34,.30);}
  const wheels=[];for(const side of [-1,1])for(const z of [-2.22,1.94]){const group=new T.Group();group.position.set(side*.91,.39,z);van.add(group);wheels.push(group);const tyre=new T.Mesh(new T.CylinderGeometry(.39,.39,.23,28),trim);tyre.rotation.z=Math.PI/2;group.add(tyre);const rim=new T.Mesh(new T.CylinderGeometry(.22,.22,.025,24),chrome);rim.rotation.z=Math.PI/2;rim.position.x=side*.125;group.add(rim);}
  // Compact instancing for repeated seat cushions, backs and rails.
  for(const parent of [cabin,interior]){parent.updateMatrixWorld(true);const sets=new Map();for(const mesh of [...parent.children])if(mesh.isMesh&&mesh.geometry===cube||mesh.isMesh&&mesh.geometry===rounded){mesh.updateMatrix();const key=mesh.geometry.uuid+mesh.material.uuid;const group=sets.get(key)??[];group.push(mesh);sets.set(key,group);}for(const list of sets.values()){if(list.length<3)continue;const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);batch.castShadow=batch.receiveShadow=true;list.forEach((mesh,i)=>{batch.setMatrixAt(i,mesh.matrix);mesh.removeFromParent();});batch.computeBoundingSphere();parent.add(batch);}}
  // Recessed steel rims: vent holes, outer ring and a small hub, rather than blank discs.
  for(const wheel of wheels){const side=Math.sign(wheel.position.x);const ring=new T.Mesh(new T.TorusGeometry(.218,.012,7,28),chrome);ring.rotation.y=Math.PI/2;ring.position.x=side*.145;wheel.add(ring);for(let i=0;i<6;i++){const a=i*Math.PI/3,hole=new T.Mesh(new T.CylinderGeometry(.031,.031,.007,9),trim);hole.rotation.z=Math.PI/2;hole.position.set(side*.147,Math.sin(a)*.15,Math.cos(a)*.15);wheel.add(hole);}const hub=new T.Mesh(new T.SphereGeometry(.073,12,8),chrome);hub.scale.x=.35;hub.position.x=side*.15;wheel.add(hub);}
  let saved=[],party=[],driver=null;
  function mount(actors){if(saved.length)return;party=actors;for(const [i,a] of actors.entries()){saved.push({a,parent:a.root.parent,p:a.root.position.clone(),q:a.root.quaternion.clone(),visible:a.root.visible});interior.add(a.root);a.root.visible=true;a.root.position.set(i?.62:-.52,.93-.803*a.root.scale.y,i?-1.07:1.82);a.root.rotation.set(0,i?.18:0,0);a.setMourning?.(true);}}
  function poseParty(time,dt=.033){if(driver){driver.animate(0,dt,time);driver.sit(1);const target=van.localToWorld(new T.Vector3(.40,1.29,2.19));driver.reach(target,.85);driver.reach(van.localToWorld(new T.Vector3(.64,1.29,2.19)),.85,1);}
    for(const [i,a] of party.entries()){a.animate(0,dt,time);a.sit(1);if(i)a.lookOut(time);}}
  function unmount(){for(const s of saved){s.parent.add(s.a.root);s.a.root.position.copy(s.p);s.a.root.quaternion.copy(s.q);s.a.root.visible=s.visible;}saved=[];party=[];}
  return {van,cabin,interior,wheels,mount,unmount,poseParty,setDriver(a){driver=a;interior.add(a.root);a.root.position.set(.52,.93-.803*a.root.scale.y,1.82);a.root.rotation.y=0;},seatCount:seatPositions.length};
};
