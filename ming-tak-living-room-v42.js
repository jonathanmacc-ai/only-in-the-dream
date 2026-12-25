// Work in the doorway's frame: right is +x, the window is in front at -z.
function* buildMingTakLivingRoom(T,home,room){
  const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),rod=new T.CylinderGeometry(1,1,1,12);
  const ring=new T.TorusGeometry(1,.015,5,48);
  const paint=new T.MeshStandardMaterial({roughness:.78});
  const metal=new T.MeshStandardMaterial({roughness:.36,metalness:.32});
  const leather=new T.MeshStandardMaterial({roughness:.49});
  const batches=new Map(),o=new T.Object3D();
  function add(shape,mat,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const key=shape.id+'/'+mat.id;
    if(!batches.has(key))batches.set(key,{shape,mat,parts:[]});
    o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);o.updateMatrix();
    batches.get(key).parts.push([o.matrix.clone(),color]);
  }
  const box=(...args)=>add(cube,paint,...args),ell=(...args)=>add(ball,paint,...args);
  function solid(x,z,w,d,h){home.colliders.push({minX:-1.05-x-w/2,maxX:-1.05-x+w/2,minZ:7.92-z-d/2,maxZ:7.92-z+d/2,minY:0,top:h,climbable:false});}
  let seed=2912;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function print(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  }
  function panel(map,x,y,z,w,h,rx=0,ry=0,opts={}){
    const mat=new T.MeshStandardMaterial({map,roughness:.87,...opts});
    const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    m.rotation.set(rx,ry,0);m.position.set(x,y,z);room.add(m);m.receiveShadow=true;return m;
  }
  const floor=print(768,768,(g,w,h)=>{
    g.fillStyle='#82674a';g.fillRect(0,0,w,h);
    for(let row=0;row<18;row++){
      let y=-rand()*200;
      while(y<h){
        const len=160+rand()*185,x=row*w/18;
        g.fillStyle=['#a28160','#b29471','#987b59','#b39874','#a48968'][Math.floor(rand()*5)];
        g.fillRect(x+1,y+1,w/18-1,len-1);
        for(let i=0;i<21;i++){const xx=x+rand()*w/18;g.strokeStyle=i%2?'rgba(68,42,22,.10)':'rgba(246,227,188,.12)';
          g.beginPath();g.moveTo(xx,y+2);g.bezierCurveTo(xx+2,y+len*.35,xx-3,y+len*.62,xx+.5,y+len-2);g.stroke();}
        y+=len;
      }
    }
  });
  panel(floor,0,.004,-2.12,4.63,4.22,-Math.PI/2);
  yield;
  const mat=print(512,768,(g,w,h)=>{
    const palette=['#c86176','#e3ad4c','#74a8b0','#8ca85d','#c78ab4','#e5bc78'];
    const cols=4,rows=6,s=w/cols;
    g.fillStyle='#353b39';g.fillRect(0,0,w,h);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=i*s,y=j*s,k=(i*3+j*5+j*i)%6;
      g.fillStyle=palette[k];g.fillRect(x+2,y+2,s-3,s-3);
      g.fillStyle=palette[(k+2+j%2)%6];g.textAlign='center';g.textBaseline='middle';g.font='bold 90px sans-serif';
      g.save();g.translate(x+s/2,y+s/2);g.rotate((i+j)%3===0?.12:-.07);g.fillText('ABC345DEF789GHJ234KLM567'[j*cols+i],0,4);g.restore();
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=i*s,y=j*s;g.fillStyle=palette[(i*3+j*5+j*i)%6];
      for(let k=0;k<3;k++){if(i<cols-1)g.fillRect(x+s-3,y+15+k*38,10,16);if(j<rows-1)g.fillRect(x+18+k*36,y+s-3,15,10);}
    }
    for(let i=0;i<18000;i++){g.fillStyle=i%2?'rgba(255,255,250,.13)':'rgba(40,31,30,.095)';g.fillRect(rand()*w,rand()*h,1,1);}
    g.strokeStyle='#514d50';g.lineWidth=9;g.strokeRect(3,3,w-6,h-6);
  });
  panel(mat,-.10,.012,-2.29,1.82,2.47,-Math.PI/2);

  yield;
  // A shallow balcony, opposite façade and sky sit at different depths behind the gauze.
  const daylight=new T.MeshBasicMaterial({color:0xffffff});
  add(cube,daylight,'#c6d9dd',0,1.75,-8.7,9,5,.10);
  add(cube,daylight,'#d4c5aa',.55,1.32,-7.0,6.8,3.55,.14);
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
    add(cube,daylight,'#849c9e',-2.3+i*1.10,.76+j*1.30,-6.90,.78,.75,.05);
    box('#c6b9a1',-2.3+i*1.10,.37+j*1.30,-6.84,.87,.055,.15);
  }
  for(const y of [.83,2.43])box('#846e52',.05,y,-4.20,3.3,.062,.16);
  for(const x of [-1.54,.05,1.65])box('#786a5b',x,1.64,-4.17,.047,1.62,.11);
  box('#c3b392',.05,.80,-4.08,3.37,.055,.25);
  for(const x of [-1.52,-.46,.60,1.62])box('#f1ecdd',x,1.24,-4.43,.024,.79,.025);
  box('#e7dfca',.05,1.58,-4.43,3.25,.033,.035);
  box('#70533e',0,2.61,-3.76,4.60,.26,.24);
  add(rod,metal,'#5a4c3d',.05,2.40,-3.95,.016,3.40,.016,0,0,Math.PI/2);
  const gauze=print(64,128,(g,w,h)=>{g.fillStyle='#fff2d6';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){g.fillStyle='rgba(188,157,119,.28)';g.fillRect(i,0,1,h);}for(let i=1;i<h;i+=4)g.fillRect(0,i,w,.6);});
  const fabric=new T.MeshStandardMaterial({map:gauze,side:T.DoubleSide,transparent:true,opacity:.54,depthWrite:false,roughness:1});
  for(const [cx,width] of [[-1.14,.92],[1.11,1.12]]){
    const geo=new T.PlaneGeometry(width,1.55,44,6),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),u=x/width+.5;
      p.setXYZ(i,x*(1+.07*(.77-y)),y+(y<-.7?.017*Math.sin(44*u):0),(.043+.009*(.77-y))*Math.sin(u*47));}
    geo.computeVertexNormals();const m=new T.Mesh(geo,fabric);m.position.set(cx,1.60,-3.98);room.add(m);
  }

  // Creased three-seat leather sofa. Cushion shapes have flat centres and rounded piping.
  yield;
  const cushion=new T.BoxGeometry(1,1,1,10,8,10);
  const cp=cushion.attributes.position,v=new T.Vector3();
  for(let i=0;i<cp.count;i++){v.fromBufferAttribute(cp,i);const ax=T.MathUtils.clamp(v.x,-.37,.37),ay=T.MathUtils.clamp(v.y,-.28,.28),az=T.MathUtils.clamp(v.z,-.38,.38);
    v.sub(new T.Vector3(ax,ay,az)).normalize();
    cp.setXYZ(i,ax+.13*v.x,ay+.22*v.y,az+.12*v.z);}
  cushion.computeVertexNormals();
  const grain=print(128,128,(g,w,h)=>{g.fillStyle='#e5e3db';g.fillRect(0,0,w,h);
    for(let i=0;i<3700;i++){const x=rand()*w,y=rand()*h;g.fillStyle=i%4?'#e0dfd8':'#bab9ae';g.fillRect(x,y,1,1+rand()*1.4);}
    for(let i=0;i<9;i++){g.strokeStyle='rgba(84,90,77,.17)';const y=rand()*h;g.beginPath();g.moveTo(1,y);g.quadraticCurveTo(24,y+14,45+rand()*48,y+3);g.stroke();}});
  leather.map=grain;leather.bumpMap=grain;leather.bumpScale=.009;
  const pad=(color,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(cushion,leather,color,x,y,z,w,h,d,rx,ry,rz);
  pad('#5e665d',1.62,.27,-2.40,1.00,.35,2.32);
  for(const z of [-3.15,-2.41,-1.67]){
    pad('#858c7d',1.50,.47,z,.83,.20,.73);
    pad('#798475',1.96,.79,z,.28,.72,.74,0,0,-.13);
    home.seats.push({x:-2.52,z:7.92-z,seatTop:.56,yaw:Math.PI/2});
  }
  for(const z of [-3.58,-1.23])pad('#748171',1.60,.54,z,.93,.48,.17);
  for(const z of [-3.45,-1.35])for(const x of [1.23,1.94])add(rod,metal,'#a1a294',x,.085,z,.032,.15,.032);
  pad('#cda9a5',1.76,.72,-2.39,.16,.37,.47,.14,-.1,-.25);
  pad('#68756c',1.66,.285,-.89,.87,.47,.51);
  yield;
  const embroidered=print(128,128,(g)=>{g.fillStyle='#cdaba8';g.fillRect(0,0,128,128);g.strokeStyle='#b78286';g.lineWidth=2;g.strokeRect(5,5,118,118);
    for(let i=0;i<6;i++){let x=25+rand()*78,y=27+rand()*70;g.strokeStyle='#80907b';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-7,y+14,x+4,y+25);g.stroke();
      for(let k=0;k<5;k++){g.fillStyle='#d5888e';g.beginPath();g.ellipse(x+4*Math.cos(k*1.26),y+4*Math.sin(k*1.26),4,3,k*1.26,0,Math.PI*2);g.fill();}}});
  panel(embroidered,1.671,.73,-2.39,.33,.26,0,-Math.PI/2);
  solid(1.65,-2.40,1.04,2.55,1.02);solid(1.66,-.84,.88,.59,.56);

  // Mint-green panel door on the near right-hand wall with spring couplets.
  box('#735a41',2.243,1.10,-.54,.095,2.20,.99);
  box('#599e87',2.184,1.07,-.54,.045,2.09,.88);
  for(const y of [.47,1.47])for(const z of [-.74,-.34]){
    box('#468772',2.153,y,z,.018,.67,.29);
    box('#62a78d',2.136,y,z,.015,.60,.235);
  }
  ell('#5e5d51',2.10,.94,-.90,.05,.035,.035);
  const couplet=(words,z)=>{
    const tex=print(64,320,(g,w,h)=>{g.fillStyle='#aa4535';g.fillRect(0,0,w,h);g.fillStyle='#28241d';g.textAlign='center';g.font='37px "Songti TC",serif';
      [...words].forEach((ch,i)=>g.fillText(ch,32,51+i*47));});
    panel(tex,2.146,1.35,z,.095,.70,0,-Math.PI/2);
  };couplet('四季出入平安',-.995);couplet('家和萬事興',-.094);
  // TV opposite sofa, compact media cabinet and spines of old discs.
  box('#715e49',-2.01,.26,-2.18,.53,.50,1.52);solid(-2.0,-2.18,.55,1.55,1.22);
  box('#343c3c',-1.99,.54,-2.22,.32,.035,.48);
  box('#303637',-2.05,.92,-2.22,.075,.73,1.27);
  box('#253339',-2.005,.93,-2.22,.016,.64,1.18);
  for(const z of [-1.30,-.86])box('#5f5346',-2.05,.46,z,.42,.92,.035);
  for(let row=0;row<3;row++){
    box('#5c5040',-2.05,.045+row*.29,-1.08,.42,.035,.47);
    for(let i=0;i<12;i++)box(['#52616c','#aaa093','#77776d','#493f3c'][i%4],-1.99,.174+row*.29,-1.27+i*.034,.29,.23,.024);
  }solid(-2.04,-1.08,.44,.5,.94);

  // Floor fan with a deep wire cage and stationary curved blades.
  const fx=-1.26,fz=-3.58;
  ell('#938b78',fx,.057,fz,.24,.052,.20);add(rod,metal,'#a69e8d',fx,.46,fz,.026,.78,.026);
  for(const r of [.12,.19,.265])add(ring,metal,'#716f62',fx,.96,fz+.058,r,r,r);
  for(let i=0;i<12;i++)add(cube,metal,'#8a897c',fx,.96,fz+.058,.009,.52,.009,0,0,i*Math.PI/12);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;ell('#9b9986',fx+.118*Math.sin(a),.96+.118*Math.cos(a),fz,.067,.142,.022,.1,0,-a+.23);}
  ell('#746f60',fx,.96,fz+.087,.048,.048,.037);solid(fx,fz,.45,.39,1.21);

  // Slim display shelf by the front wall and the edge of the dining nook.
  for(const x of [.97,1.48])box('#a38a66',x,.68,-.17,.028,1.30,.25);
  for(let row=0;row<4;row++){
    const y=.10+row*.36;box('#b39a74',1.23,y,-.17,.55,.03,.27);
    for(let i=0;i<3;i++){
      const tint=['#8faaa9','#d9d3bd','#99776b'][(i+row)%3];
      add(rod,paint,tint,1.05+.14*i,y+.075,-.18,.035,.12+i*.015,.035);
    }
  }solid(1.23,-.17,.57,.30,1.36);
  box('#b2aa8d',-1.33,.74,-.39,.81,.065,.65);
  for(const x of [-1.67,-1.0])for(const z of [-.65,-.12])box('#86745d',x,.35,z,.05,.70,.05);
  for(const x of [-1.54,-1.15]){
    add(rod,paint,'#dad6bf',x,.824,-.42,.043,.105,.043);
    add(rod,paint,'#715640',x,.877,-.42,.038,.004,.038);
  }solid(-1.33,-.39,.82,.66,.78);
  // Family keepsakes along the sofa back, a small clock and framed prints.
  box('#a48760',2.14,1.14,-2.77,.27,.055,1.67);
  for(let i=0;i<5;i++){
    const z=-3.34+i*.286,y=1.29,c=['#c3a180','#7e9b9b','#b6a68a','#688a9b','#d4c6ad'][i];
    ell(c,2.09,y,z,.089,.12,.098);ell(c,2.07,y+.13,z,.082,.082,.088);
    for(const s of [-1,1]){ell(c,2.07,y+.196,z+s*.060,.030,.043,.034);ell('#3b3830',1.998,y+.142,z+s*.034,.010,.010,.009);}
  }
  const pictures=[[ -2.27,1.83,.53,.37],[-2.96,1.67,.43,.32],[-1.63,1.68,.41,.29]];
  pictures.forEach(([z,y,w,h],i)=>{
    box('#80634c',2.25,y,z,.056,h,w);box('#e6d9c0',2.21,y,z,.018,h-.038,w-.038);
    const pic=print(192,128,(g)=>{
      const grad=g.createLinearGradient(0,0,0,128);grad.addColorStop(0,['#86a6b0','#bac1b3','#94a9bf'][i]);grad.addColorStop(1,'#f2ddae');g.fillStyle=grad;g.fillRect(0,0,192,128);
      for(let hill=0;hill<3;hill++){g.fillStyle=['#8e9e94','#798879','#657869'][hill];g.beginPath();g.moveTo(0,128);
        for(let k=0;k<=12;k++)g.lineTo(k*16,51+hill*15+15*Math.sin(k*.55+hill+i));
        g.lineTo(192,128);g.fill();}
      if(i===0){for(let k=0;k<17;k++){let ht=12+rand()*26;g.fillStyle=['#e1c1a2','#caa888','#ddcdab'][k%3];g.fillRect(k*12,104-ht,11,ht);
        g.fillStyle='#657578';for(let l=0;l<3;l++)g.fillRect(k*12+2,107-ht+l*7,4,3);}}
      else if(i===1){g.fillStyle='#aec4bc';g.fillRect(0,89,192,39);for(let k=0;k<55;k++){g.fillStyle='#d1d5bb';g.fillRect(rand()*192,93+rand()*35,3+rand()*10,1);}}
      else {g.fillStyle='#c2a37c';g.beginPath();g.moveTo(32,128);g.quadraticCurveTo(113,94,134,78);g.quadraticCurveTo(122,98,103,128);g.fill();}
    });
    panel(pic,2.195,y,z,w-.087,h-.080,0,-Math.PI/2);
  });
  yield;
  const dial=print(160,160,(g)=>{g.fillStyle='#43637b';g.beginPath();g.arc(80,80,80,0,Math.PI*2);g.fill();g.fillStyle='#f1e8d5';g.beginPath();g.arc(80,80,70,0,Math.PI*2);g.fill();g.fillStyle='#434846';g.font='18px serif';g.textAlign='center';g.textBaseline='middle';for(let i=1;i<=12;i++)g.fillText(i,80+55*Math.sin(i*Math.PI/6),80-55*Math.cos(i*Math.PI/6));g.lineWidth=4;g.beginPath();g.moveTo(55,60);g.lineTo(80,80);g.lineTo(111,49);g.stroke();});
  panel(dial,2.20,2.12,-3.46,.33,.33,0,-Math.PI/2,{alphaTest:.4});
  box('#ad997a',.12,2.70,-1.94,.51,.055,.31);
  for(let i=0;i<4;i++)add(rod,paint,'#f3ead2',-.06+i*.12,2.595,-1.94,.045,.19,.045);
  yield;
  for(const {shape,mat,parts} of batches.values()){
    const mesh=new T.InstancedMesh(shape,mat,parts.length),col=new T.Color();
    parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col.set(c));});
    mesh.receiveShadow=true;mesh.computeBoundingSphere();room.add(mesh);
  }

  return room;
}
