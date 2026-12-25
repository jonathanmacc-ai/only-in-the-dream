// Painted paper over a bamboo frame. The three static figures share one atlas and mesh.
function DreamPaperFigures(T, parent, block, contactShadow) {
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d'),tile=256;
  const outfits=['#38335a','#b15a5d','#f5f4f7'],rims=['#39334c','#a34c50','#b32934'];
  let seed=9321;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function oval(x,y,rx,ry,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
  function brush(x,y,cx,cy,ex,ey,color,width){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(cx,cy,ex,ey);ctx.stroke();
  }
  ctx.fillStyle='#fff';ctx.fillRect(0,0,1024,512);
  for(let i=0;i<3;i++){
    ctx.save();ctx.translate(i*tile,0);
    ctx.fillStyle=['#d47c9d','#df91ab','#df85aa'][i];ctx.fillRect(0,0,tile,tile);
    // Overlaps in the pasted cheek panels catch a trace of the paper edge.
    for(const side of [-1,1])brush(128+side*32,57,128+side*42,148,128+side*28,212,'rgba(158,110,83,.21)',1.1);
    for(let k=0;k<280;k++){ctx.fillStyle='rgba(137,109,94,.10)';ctx.fillRect(rand()*tile,rand()*tile,2+rand()*3,.55);}
    ctx.fillStyle='#2d2929';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(256,0);ctx.lineTo(256,181);
    ctx.lineTo(178,165);ctx.quadraticCurveTo(165,119,162,78);ctx.quadraticCurveTo(137,84,128,56+i*6);
    ctx.quadraticCurveTo(117,81,94,81);ctx.quadraticCurveTo(91,118,81,166);ctx.lineTo(0,181);ctx.fill();
    for(const side of [-1,1]){
      const x=128+side*(12+i);
      brush(x-7,112+i,x,109+i,x+6,111+i,'#453539',1.8);
      brush(x-6,126,x,123+i*.4,x+6,126,'#494047',2);
      oval(x+side*.6,126,1.8,1.65,'#322c31');
    }
    brush(126,135,126,148,124,151,'#a46578',1.1);
    brush(125,152,128,154,131,151,'#9d6375',1.3);
    brush(122,173+i*.4,128,172,134,173,'#983751',2.3);
    brush(124,175,128,176,131,175,'#b65870',1.1);
    ctx.restore();ctx.save();ctx.translate(i*tile,tile);
    ctx.fillStyle=outfits[i];ctx.fillRect(0,0,tile,tile);
    for(let k=0;k<1150;k++){ctx.fillStyle=k%3?'rgba(241,223,175,.13)':'rgba(43,29,24,.1)';ctx.fillRect(rand()*tile,rand()*tile,1+rand()*6,.65);}
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,tile,tile);ctx.clip();
    if(i<2){
      ctx.translate(128,128);if(i===1)ctx.rotate(Math.PI/4);
      for(let k=-200;k<200;k+=9){
        ctx.fillStyle='rgba(255,245,224,.65)';ctx.fillRect(k,-200,3,400);
        ctx.fillStyle='rgba(255,235,224,.48)';ctx.fillRect(-200,k,400,3);
      }
    }else{
      for(let k=0;k<18;k++){
        const x=rand()*256,y=rand()*256;
        brush(x,y,x+4,y+14,x-5,y+40,'rgba(116,122,145,.19)',1.6);
      }
    }
    ctx.restore();
    for(let fold=0;fold<8;fold++){
      const x=rand()*240,y=rand()*195;
      brush(x,y,x+2,y+12,x+10,y+32,'rgba(56,41,49,.16)',1.6);
      brush(x+1,y,x+3,y+12,x+11,y+32,'rgba(255,249,229,.27)',1);
    }
    ctx.restore();
  }
  // Front of the white attendant's medallion occupies the spare atlas tile.
  ctx.save();ctx.translate(768,256);
  oval(128,128,115,120,'#b72036');oval(128,128,102,106,'#ffd94c');
  ctx.fillStyle='#a01e30';ctx.font='bold 74px "Songti TC",serif';ctx.textAlign='center';
  ctx.fillText('轎',128,122);ctx.fillText('伕',128,199);ctx.restore();
  const positions=[],uvs=[],colors=[],indices=[],tint=new T.Color();
  let ox,oz,size,yaw;
  function vertex(x,y,z,s,t,slot,color){
    const n=positions.length/3,cs=Math.cos(yaw),sn=Math.sin(yaw);
    // A tall bamboo body with a narrower pasted head, including its hat and hair.
    const head=T.MathUtils.smoothstep(y,1.18,1.24);
    x*=1-.28*head;z*=1-.22*head;
    y=y<=1.2?y*1.12:1.344+(y-1.2)*.78;
    positions.push(ox+size*(x*cs+z*sn),size*y,oz+size*(z*cs-x*sn));
    tint.set(color);colors.push(tint.r,tint.g,tint.b);
    if(slot==null)uvs.push(.875,.75);
    else uvs.push(((slot%4)*tile+2+s*252)/1024,1-(Math.floor(slot/4)*tile+2+t*252)/512);
    return n;
  }
  // Horizontal paper hoops, or rings normal to a bent sleeve's centre line.
  function shell(rows,color,slot=null,n=18,alongSleeve=false){
    const first=positions.length/3;
    for(let j=0;j<rows.length;j++){
      const [x,y,z,w,d]=rows[j],prev=rows[Math.max(j-1,0)],next=rows[Math.min(j+1,rows.length-1)];
      const dx=next[0]-prev[0],dy=next[1]-prev[1],dz=next[2]-prev[2];
      const tangent=new T.Vector3(dx,dy,dz).normalize(),u=new T.Vector3(1,0,0),v=new T.Vector3(0,0,1);
      if(alongSleeve){u.crossVectors(tangent,v).normalize();v.crossVectors(u,tangent).normalize();}
      for(let k=0;k<=n;k++){
        const angle=(k/n-.5)*2*Math.PI,fold=slot>=4?1+.046*Math.cos(angle*5+j*.34)+.018*Math.sin(angle*3-j*.7):1;
        const a=w*fold*Math.sin(angle),b=d*fold*Math.cos(angle);
        vertex(x+u.x*a+v.x*b,y+u.y*a+v.y*b,z+u.z*a+v.z*b,k/n,1-j/(rows.length-1),slot,color);
        if(j&&k){const i=first+j*(n+1)+k;indices.push(i-n-2,i-n-1,i,i-n-2,i,i-1);}
      }
    }
  }
  function spindle(x,y,z,w,h,d,color,n=16){
    shell([[-1,.01],[-.82,.60],[-.4,.93],[0,1],[.45,.90],[.81,.57],[1,.01]].map(([a,r])=>[x,y+h*a,z,w*r,d*r]),color,null,n);
  }
  function hoop(x,y,z,w,d,h,color,n=18){shell([[x,y,z,w,d],[x,y+h,z,w,d]],color,null,n);}
  const places=[[-5.75,-2.32,.55,.95],[-4.49,-3.10,0,1.04],[-3.23,-2.32,-.55,.98]];
  for(let i=0;i<3;i++){
    [ox,oz,yaw,size]=places[i];const black='#302d2c',gold='#d8b06a',skin='#e9bca2';
    for(const side of [-1,1]){
      spindle(side*.119,.062,.035,.064,.057,.121,black);
      shell([[side*.119,.092,0,.076,.079],[side*.110,.15,0,.079,.082],
        [side*.096,.46,0,.072,.080],[side*.087,.76,0,.088,.090]],'#fff',i+4,12);
    }
    shell([[0,.655,0,.192,.113],[0,.70,0,.194,.115],[0,.87,0,.18,.115],
      [0,1.095,0,.207,.128],[0,1.142,0,.195,.115],[0,1.19,0,.083,.073]],'#fff',i+4,20);
    hoop(0,1.171,0,.083,.077,.033,rims[i]);
    shell([[0,1.20,.012,.05,.052],[0,1.234,.014,.095,.088],[0,1.29,.013,.136,.113],[0,1.36,.010,.151,.129],[0,1.43,.008,.147,.128],[0,1.50,0,.119,.105],[0,1.54,0,.069,.064],[0,1.55,0,.004,.004]],'#fff',i,30);
    for(const side of [-1,1]){
      const handX=side*(i===1?.186:.243),handY=.78;
      shell([[handX,handY,.098,.053,.057],[side*.231,.86,.048,.063,.062],
        [side*.232,1.01,.012,.069,.07],[side*.179,1.108,.003,.082,.076]],'#fff',i+4,12,true);
      spindle(handX,handY-.016,.124,.031,.056,.03,'#d984a5');
      spindle(handX-side*.023,handY+.008,.144,.014,.028,.016,'#d984a5');
    }
    if(i===0){
      shell([[0,1.474,0,.175,.15],[0,1.488,0,.173,.148],[0,1.491,0,.133,.113],
        [0,1.554,-.004,.121,.10],[0,1.568,0,.001,.001]],black);
      hoop(0,1.494,0,.135,.115,.015,'#514650');
    }else if(i===1){
      for(const side of [-1,1])spindle(side*.112,1.337,-.038,.040,.174,.053,'#25212b');
      spindle(0,1.445,-.048,.144,.104,.105,'#25212b');
      spindle(0,.76,.157,.201,.011,.088,'#a54d51');
      shell([[.018,.773,.154,.027,.027],[.018,.826,.154,.034,.034],[.018,.827,.154,.001,.001]],'#f5ebe3');
    }else{
      shell([[0,1.475,0,.168,.149],[0,1.49,0,.165,.146],[0,1.541,0,.11,.096],[0,1.557,0,.003,.003]],'#f9f3e6');
      shell([[0,1.499,0,.149,.132],[0,1.543,0,.097,.088],[0,1.56,0,.002,.002]],'#da224e');
      for(const side of [-1,1]){
        shell([[side*.207,1.07,.071,.024,.026],[side*.035,1.167,.086,.025,.025]],'#bd3e36',null,8,true);
        for(let k=0;k<5;k++)spindle(side*(.043+k*.037),1.164-k*.021,.104,.013,.014,.009,gold);
      }
      const center=vertex(0,1.005,.134,.5,.5,7,'#fff');
      let previous;
      for(let k=0;k<=32;k++){
        const angle=k*Math.PI/16,x=Math.cos(angle),y=Math.sin(angle);
        const edge=vertex(x*.068,1.005+y*.077,.134,.5+.44*x,.5-.46*y,7,'#fff');
        if(k)indices.push(center,previous,edge);previous=edge;
      }
    }
    const col=block(ox,oz,.58*size,.52*size,1.64*size);col.climbable=false;
    contactShadow(ox,oz,1.08*size,.91*size,.58);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const figures=new T.Mesh(geo,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.96,metalness:0,side:T.DoubleSide}));
  figures.name='長生店 · 紙紮人偶';figures.castShadow=figures.receiveShadow=true;parent.add(figures);
  // Keep the display present while the embedded photographic texture decodes.
  new (DreamGLTFLoader(T))().loadAsync('models/paper-figures-v73.glb').then(asset=>{
    const display=asset.scene;
    display.name=figures.name;
    display.traverse(part=>{if(part.isMesh){part.castShadow=true;part.receiveShadow=true;}});
    parent.add(display);parent.remove(figures);
    geo.dispose();map.dispose();figures.material.dispose();
  }).catch(error=>console.warn('Paper figure model could not load',error));
}
