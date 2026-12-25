/* Original compact three-door Macau city bus. Shared instances keep the cabin inexpensive. */
window.DreamCityBusV33=function(T,parent){
  const root=new T.Group();root.name='新福利 · 特別班次';parent.add(root);
  const box=new T.BoxGeometry(),head=new T.SphereGeometry(1,12,8),wheel=new T.CylinderGeometry(1,1,1,20).rotateZ(Math.PI/2);
  const uniform=new T.LatheGeometry([[.61,-1],[.81,-.92],[.84,-.58],[.94,.28],[1,.56],[.85,.72],[.39,.89],[.36,1]].map(([r,y])=>new T.Vector2(r,y)),20);
  const batches=new Map(),transform=new T.Object3D();
  function part(shape,color,x,y,z,w,h,d){
    const key=shape.uuid+(color==='glass'?' glass':' opaque');
    if(!batches.has(key))batches.set(key,{shape,color,matrices:[],colors:[]});
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.updateMatrix();
    batches.get(key).colors.push(color);
    batches.get(key).matrices.push(transform.matrix.clone());
  }
  const panel=(...args)=>part(box,...args);
  const gold='#ebbd43',ivory='#ede4cd',navy='#263746',frame='#27383c';
  panel('#555756',0,.74,0,2.26,.16,8.9);
  panel(gold,0,2.91,0,2.31,.17,8.95);
  panel('#c2c4bb',0,3.06,-.6,1.48,.23,2.7);
  for(const side of [-1,1]){
    panel(gold,side*1.12,1.16,0,.09,.81,8.84);
    panel('#bd6035',side*1.17,.82,0,.025,.16,8.83);
    for(const z of [-4.32,-3.14,-1.92,-.72,.53,1.84,3.0,4.32])
      panel(frame,side*1.12,2.15,z,.085,1.46,.083);
    panel('glass',side*1.13,2.18,0,.014,1.24,8.7);
    for(const z of [-2.82,2.65]){
      part(wheel,'#272a2c',side*1.015,.49,z,.34,.49,.49);
      part(wheel,'#a8acaa',side*1.19,.49,z,.04,.28,.28);
    }
  }
  for(const z of [-4.40,4.40]){
    panel(gold,0,1.04,z,2.28,.95,.10);
    panel('#363b39',0,.65,z,2.23,.16,.17);
    panel('glass',0,2.1,z,2.19,1.20,.025);
    for(const x of [-.85,.85])panel(z>0?'#ffefbc':'#c83e33',x,1.05,z*1.018,.37,.16,.043);
  }
  panel(frame,0,1.53,4.47,2.25,.078,.044);
  for(const x of [-.57,.56]){
    panel(frame,x,1.65,4.435,.64,.020,.019);
    panel('#838880',x*.5,1.04,4.467,.45,.027,.019);
    panel(frame,Math.sign(x)*1.18,2.54,4.10,.22,.033,.055);
    part(head,frame,Math.sign(x)*1.27,2.44,4.10,.063,.12,.051);
  }
  panel('#474941',0,.87,4.468,.63,.135,.018);
  panel('#d8cba1',0,.87,4.48,.35,.087,.01);
  panel(frame,0,2.62,4.44,2.29,.032,.024);
  for(const side of [-1,1])panel(frame,side*1.15,1.58,0,.025,.06,8.86);
  for(const z of [-3.3,-.14,3.45]){
    panel(frame,-1.175,1.62,z,.04,1.95,.057);
    for(const dz of [-.49,.49])panel(frame,-1.175,1.62,z+dz,.04,1.95,.052);
    for(const dz of [-.25,.25])panel('glass',-1.181,1.19,z+dz,.02,.62,.40);
  }
  function seated(x,z,shirt,skin,driver,look=0){
    panel('#575978',x,1.12,z,.52,.14,.54);
    panel('#575978',x,1.42,z-.22,.52,.62,.10);
    part(uniform,shirt,x,1.54,z,.214,.31,.14);
    part(head,skin,x,1.94,z,.126,.164,.116);
    const hair=['#292422','#57443a','#302e2b','#655d53','#302523','#48332b'][look%6];
    part(head,hair,x,2.045,z-.022,.129,.087,.119);
    if(look===1||look===4)part(head,hair,x,1.973,z-.102,.096,.124,.07);
    part(head,skin,x,1.925,z+.114,.022,.032,.025);
    part(head,'#854f40',x,1.875,z+.102,.037,.006,.008);
    part(head,skin,x,1.79,z,.064,.065,.061);
    for(const side of [-1,1]){
      part(head,skin,x+side*.119,1.942,z,.021,.034,.017);
      part(head,'#42312a',x+side*.046,1.965,z+.108,.015,.007,.007);
      panel(hair,x+side*.045,1.985,z+.106,.036,.007,.009);
      if(look===2){panel('#443f3b',x+side*.047,1.976,z+.116,.076,.007,.009);}
      if(driver)panel(navy,x+side*.094,1.777,z+.048,.078,.012,.063);
    }
    for(const sign of [-1,1]){
      part(head,shirt,x+sign*.197,1.61,z+.014,.074,.130,.082);
      part(head,skin,x+sign*.198,1.49,z+.069,.054,.091,.065);
      if(driver||look%3===0)part(head,shirt,x+sign*.055,1.78,z+.078,.047,.022,.035);
    }
    if(look===4)part(head,hair,x,1.955,z-.167,.075,.068,.078);
    if(driver)panel('#f5e3bc',x+.076,1.625,z+.139,.066,.038,.009);
    for(const side of [-1,1]){
      panel(navy,x+side*.105,1.22,z+.14,.16,.14,.42);
      panel(navy,x+side*.105,.99,z+.30,.14,.40,.14);
      part(head,shirt,x+side*.19,1.53,z+.09,.075,.085,driver?.21:.13);
      part(head,skin,x+side*.18,1.50,z+(driver?.30:.19),.06,.056,.09);
    }
  }
  seated(.64,3.56,'#bcdae4','#bd9071',true);
  panel(frame,.61,1.34,4.02,.86,.21,.42);
  const steering=new T.Mesh(new T.TorusGeometry(.18,.018,7,18),new T.MeshStandardMaterial({color:frame}));
  steering.position.set(.64,1.49,3.88);steering.rotation.x=-.65;root.add(steering);
  const shirts=['#876d67','#315954','#c7af7c','#737881','#6e4b50','#697e9b'];
  for(let i=0;i<6;i++)seated(i%2?.65:-.66,-3.56+i*.94,shirts[i],['#b27f61','#ce9c7d','#ab795b','#c99577','#9c6f54','#c18d6b'][i],false,i);
  for(const z of [-2.3,0,2.15])panel('#d3a53e',-.38,1.82,z,.036,2.0,.036);
  for(const batch of batches.values()){
    const glass=batch.color==='glass';
    const mat=new T.MeshStandardMaterial(glass?{color:'#83aaa9',transparent:true,opacity:.16,depthWrite:false,roughness:.22}:{color:'#ffffff',roughness:.65});
    const mesh=new T.InstancedMesh(batch.shape,mat,batch.matrices.length);
    batch.matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);if(!glass)mesh.setColorAt(i,new T.Color(batch.colors[i]));});mesh.receiveShadow=true;root.add(mesh);
  }
  const c=document.createElement('canvas');c.width=512;c.height=64;
  const ink=c.getContext('2d');ink.fillStyle='#181c19';ink.fillRect(0,0,512,64);ink.textAlign='center';ink.fillStyle='#ffb649';ink.font='bold 48px sans-serif';ink.fillText('新福利　特別班次',256,50);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const display=new T.Mesh(new T.PlaneGeometry(2.13,.28),new T.MeshBasicMaterial({map}));
  display.position.set(0,2.73,4.47);root.add(display);
  return {root,rolling:[],signals:[],tails:[]};
};
