// The street shutter faces +Z. The audience looks towards the -X wall.
function createScreeningRoom(T,world,block,center){
  const room=new T.Group();room.position.x=center;world.add(room);room.name='龍威 · 放映室';
  const material=(color,metalness=0,roughness=.75)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const iron=material('#302e2c',.55,.40),leather=material('#333137',.035,.45),black=material('#242328'),cream=material('#bab3a2');
  const cube=new T.BoxGeometry();
  function put(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);room.add(m);return m;}
  function box(mat,x,y,z,w,h,d){const m=put(cube,mat,x,y,z);m.scale.set(w,h,d);return m;}
  function rod(mat,x,y,z,r,l){return put(new T.CylinderGeometry(r,r,l,16),mat,x,y,z);}
  const finishes=new Map();
  world.traverse(object=>{
    const mat=object.material;
    if(mat?.userData?.cinemaFinish)finishes.set(mat.userData.cinemaFinish,mat);
  });
  function loadFinishes(){
    const loader=new T.TextureLoader();
    for(const [kind,mat] of finishes){
      loader.load('assets-v28/cinema-'+kind+'-v64.jpg',map=>{
        map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        mat.map=map;mat.color.set(0xffffff);mat.roughness=kind==='carpet'?.98:.91;mat.needsUpdate=true;
      });
    }
    finishes.clear();
  }
  const screenX=-3.03,cz=-3.51,cy=1.55,w=3.58,h=w*9/16;
  box(black,screenX-.013,cy,cz,.055,h+.09,w+.085);
  rod(cream,screenX,cy+h/2+.09,cz,.075,w+.22).rotation.x=Math.PI/2;
  rod(iron,screenX+.025,cy-h/2-.05,cz,.027,w+.11).rotation.x=Math.PI/2;
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;
  const ctx=canvas.getContext('2d',{alpha:false}),texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const face=new T.MeshBasicMaterial({map:texture,toneMapped:false});const screen=put(new T.PlaneGeometry(w,h),face,screenX+.022,cy,cz);screen.rotation.y=Math.PI/2;
  const seats=[];
  function padded(w,h,d){
    const s=new T.Shape(),r=.045;s.moveTo(r,0);s.lineTo(w-r,0);s.quadraticCurveTo(w,0,w,r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(r,h);s.quadraticCurveTo(0,h,0,h-r);s.lineTo(0,r);s.quadraticCurveTo(0,0,r,0);
    return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.022,bevelSize:.02,bevelSegments:2,curveSegments:4}).translate(-w/2,-h/2,-d/2);
  }
  const cells=[];for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    const x=-.68+row*1.05,z=-4.91+col*.80;cells.push([x,z]);seats.push({x:center+x,z,yaw:-Math.PI/2,seatTop:.48,cinema:true});block(center+x+.055,z,.59,.70,1.07);
  }
  function repeat(geo,mat,offset,scale,angle=0){
    const inst=new T.InstancedMesh(geo,mat,cells.length);const m=new T.Object3D();
    cells.forEach(([x,z],i)=>{m.position.set(x+offset[0],offset[1],z+offset[2]);m.rotation.set(0,-Math.PI/2,angle);m.scale.set(...scale);m.updateMatrix();inst.setMatrixAt(i,m.matrix);});room.add(inst);
  }
  // A rounded, softly crowned leather insert. The two families of diagonal
  // seams indent the padding itself so they catch moving highlights.
  function insert(horizontal){
    const width=.442,height=horizontal?.38:.40;
    const g=new T.PlaneGeometry(width,height,48,44),pos=g.attributes.position;
    const colors=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i);
      const s=Math.abs(Math.sin(Math.PI*(x/.090+y/.137)));
      const t=Math.abs(Math.sin(Math.PI*(x/.090-y/.137)));
      const crown=Math.min(1,(width/2-Math.abs(x))*42,(height/2-Math.abs(y))*42);
      const fullness=Math.pow(s*t,.48);
      const puff=.013*Math.max(0,crown)*fullness;
      const shade=.73+.27*fullness;colors.push(shade,shade,shade);
      if(horizontal)pos.setXYZ(i,x,.473+puff,-y);
      else pos.setXYZ(i,x,.733+y,-.167-.17*y+puff);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
  }
  const stitched=leather.clone();stitched.vertexColors=true;
  repeat(padded(.64,.36,.47),leather,[.025,.237,0],[1,1,1]);
  repeat(padded(.49,.10,.425),leather,[-.022,.399,0],[1,1,1]);
  repeat(padded(.52,.61,.128),leather,[.264,.78,0],[1,1,1]);
  repeat(insert(false),stitched,[0,0,0],[1,1,1]);
  repeat(insert(true),stitched,[-.020,0,0],[1,1,1]);
  repeat(padded(.425,.155,.112),leather,[.168,1.031,0],[1,1,1]);
  repeat(padded(.455,.105,.105),leather,[.146,.525,0],[1,1,1]);
  repeat(padded(.56,.19,.08),leather,[-.216,.24,0],[1,1,1]);
  const handleLeather=leather.clone();handleLeather.color.set('#393639');handleLeather.roughness=.34;
  for(const side of [-1,1]){
    repeat(padded(.087,.48,.43),leather,[.01,.344,side*.295],[1,1,1]);
    repeat(padded(.092,.065,.445),handleLeather,[.001,.595,side*.295],[1,1,1]);
    repeat(padded(.061,.405,.109),leather,[.193,.741,side*.232],[1,1,1]);
  }
  const blue=new T.MeshBasicMaterial({color:'#354ca0',toneMapped:false});
  repeat(cube,blue,[-.245,.051,0],[.50,.011,.016]);
  // The front of the easel faces the shutter and incoming visitors.
  const grain=document.createElement('canvas');grain.width=96;grain.height=256;
  const woodInk=grain.getContext('2d');woodInk.fillStyle='#eac592';woodInk.fillRect(0,0,96,256);
  for(let i=0;i<100;i++){
    woodInk.strokeStyle=i%4?'rgba(138,89,47,.13)':'rgba(255,235,192,.39)';
    woodInk.beginPath();
    for(let y=0;y<=256;y+=8){
      const x=i*.97+1.7*Math.sin(y*.019+i*.7)+.6*Math.sin(y*.041+i);
      if(y===0)woodInk.moveTo(x,y);else woodInk.lineTo(x,y);
    }
    woodInk.stroke();
  }
  const maple=material('#ffffff',0,.61);maple.map=new T.CanvasTexture(grain);maple.map.colorSpace=T.SRGBColorSpace;
  const cx=2.36, tilt=.09, front=y=>-.84-y*Math.tan(tilt);
  function stile(x1,y1,z1,x2,y2,z2,w,d){
    const delta=new T.Vector3(x2-x1,y2-y1,z2-z1);
    const bar=box(maple,cx+(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,delta.length(),d);
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return bar;
  }
  for(const side of [-1,1])stile(side*.38,.015,front(0),side*.20,1.47,front(1.47),.044,.048);
  stile(0,.24,front(.24),0,1.98,front(1.98),.049,.049);
  stile(0,.015,-1.47,0,1.34,front(1.34)-.04,.047,.054);
  for(const [y,w] of [[.40,.66],[1.31,.44]])stile(-w/2,y,front(y)-.024,w/2,y,front(y)-.024,.042,.045);
  const boardH=.90,boardW=boardH*870/1280,base=.68,mid=base+boardH/2;
  const board=box(cream,cx,mid,front(mid)+.034,boardW+.006,boardH+.006,.014);
  board.rotation.x=-tilt;
  box(maple,cx,base-.018,front(base)+.046,boardW+.105,.034,.116).rotation.x=-tilt;
  const capY=base+boardH+.017;
  box(maple,cx,capY,front(capY)+.045,.251,.037,.088).rotation.x=-tilt;
  box(maple,cx,capY+.028,front(capY)+.023,.195,.026,.052).rotation.x=-tilt;
  for(const x of [-.073,.073])rod(iron,cx+x,capY+.004,front(capY)+.091,.006,.005).rotation.x=Math.PI/2;
  const print=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  const poster=put(new T.PlaneGeometry(boardW,boardH),print,cx,mid,front(mid)+.043);
  poster.rotation.x=-tilt;
  poster.visible=false;poster.name='夢醒時該接受 · 電影海報';
  let posterRequested=false;
  function loadPoster(){
    posterRequested=true;
    new T.TextureLoader().load('assets-v28/dream-poster-v51.jpg',map=>{
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;print.map=map;print.needsUpdate=true;poster.visible=true;wallFilm.map=map;wallFilm.needsUpdate=true;
    },undefined,()=>{posterRequested=false;});
  }
  block(center+cx,-1.13,.79,.72,1.98);
  // The left reveal between the street shutter and the pull-down screen.
  const wallFilm=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  function entranceGallery(){
    const surround=material('#17191c',.5,.36);
    const posterCanvas=document.createElement('canvas');posterCanvas.width=960;posterCanvas.height=1440;
    const g=posterCanvas.getContext('2d');g.scale(2,2);
    const sky=g.createLinearGradient(0,0,0,720);sky.addColorStop(0,'#162846');sky.addColorStop(.54,'#49809a');sky.addColorStop(1,'#101e37');
    g.fillStyle=sky;g.fillRect(0,0,480,720);
    g.fillStyle='#ffd6a5';g.beginPath();g.arc(320,232,94,0,Math.PI*2);g.fill();
    g.fillStyle='#21364d';g.beginPath();g.moveTo(30,365);g.lineTo(431,365);g.lineTo(366,409);g.lineTo(90,409);g.fill();
    g.fillRect(92,328,256,32);g.fillRect(140,304,136,20);
    g.fillStyle='#ffd8aa';for(let i=0;i<11;i++)g.fillRect(103+i*22,335,14,8);
    for(let i=0;i<27;i++){g.fillStyle='rgba(244,195,149,'+(.68-i*.022)+')';g.fillRect(110+22*Math.sin(i*2.8)+i*2,416+i*4,222-i*5,1+i%3);}
    g.fillStyle='#f8e6cd';g.textAlign='center';g.font='bold 82px serif';g.fillText('夜 航',240,606);g.font='22px sans-serif';g.fillText('N I G H T    F E R R Y',240,650);
    const ferry=new T.CanvasTexture(posterCanvas);ferry.colorSpace=T.SRGBColorSpace;ferry.anisotropy=4;
    const haloCanvas=document.createElement('canvas');haloCanvas.width=192;haloCanvas.height=288;
    const h=haloCanvas.getContext('2d');h.shadowColor='#ffffff';h.shadowBlur=16;h.fillStyle='#fff';h.fillRect(25,24,142,240);
    const halo=new T.CanvasTexture(haloCanvas);halo.colorSpace=T.SRGBColorSpace;
    const centreY=1.39;
    function wallPlane(w,height,mat,x,z){const panel=put(new T.PlaneGeometry(w,height),mat,x,centreY,z);panel.rotation.y=Math.PI/2;return panel;}
    const outline=new T.Shape();
    outline.moveTo(-.406,-.603);outline.lineTo(.406,-.603);outline.lineTo(.406,.603);outline.lineTo(-.406,.603);outline.closePath();
    const opening=new T.Path();
    opening.moveTo(-.365,-.562);opening.lineTo(-.365,.562);opening.lineTo(.365,.562);opening.lineTo(.365,-.562);opening.closePath();
    outline.holes.push(opening);
    const bezel=new T.ExtrudeGeometry(outline,{depth:.026,bevelEnabled:true,bevelSize:.004,bevelThickness:.005,bevelSegments:2});
    const graphite=material('#37383b',.58,.37);
    const glass=new T.MeshPhysicalMaterial({color:'#c5d0d8',roughness:.16,metalness:0,ior:1.5,transparent:true,opacity:.055,depthWrite:false});
    function lightbox(z,face,tint){
      wallPlane(1.05,1.49,new T.MeshBasicMaterial({map:halo,color:tint,blending:T.AdditiveBlending,transparent:true,opacity:.81,depthWrite:false,toneMapped:false}),-3.161,z);
      box(surround,-3.098,centreY,z,.134,1.21,.813);
      const lip=put(bezel,graphite,-3.032,centreY,z);lip.rotation.y=Math.PI/2;
      wallPlane(.737,1.134,new T.MeshBasicMaterial({color:tint,toneMapped:false}),-3.026,z);
      const image=wallPlane(.722,1.117,face,-3.023,z);image.name='入口電影燈箱';
      wallPlane(.731,1.126,glass,-3.012,z);
      return image;
    }
    const art={dream:wallFilm,ferry:new T.MeshBasicMaterial({map:ferry,toneMapped:false})};
    const frames=[lightbox(-.33,art.dream,'#ffdfae'),lightbox(-1.24,art.ferry,'#a5dcff')];
    const sign=document.createElement('canvas');sign.width=768;sign.height=240;
    const ctx=sign.getContext('2d');
    ctx.fillStyle='#00804d';ctx.fillRect(0,0,768,240);ctx.fillStyle='#f8fff4';
    function lettering(text,font,x,y,width,height){
      ctx.font=font;const m=ctx.measureText(text);
      ctx.save();ctx.translate(x,y);ctx.scale(width/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),height/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
      ctx.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);ctx.restore();
    }
    lettering('SAÍDA','bold 152px sans-serif',30,30,326,185);
    lettering('出口','bold 184px sans-serif',375,18,354,197);
    const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const enamel=material('#eeeae0',.08,.33);
    box(enamel,-3.09,2.57,-.83,.15,.354,1.02);
    const exitFace=put(new T.PlaneGeometry(.953,.294),new T.MeshBasicMaterial({map,toneMapped:false}),-3.013,2.578,-.83);
    exitFace.rotation.y=Math.PI/2;exitFace.name='SAÍDA 出口';
    box(new T.MeshBasicMaterial({color:'#891f1a'}),-3.012,2.408,-1.21,.005,.008,.024);

    return {frames,art};
  }
  const gallery=entranceGallery();
  const px=.40,py=2.48;
  rod(iron,px,2.70,cz,.035,.30);box(iron,px,2.81,cz,.24,.045,.20);
  const shell=material('#8999aa',.42,.31),gunmetal=material('#293744',.55,.32);
  put(padded(.58,.175,.43),shell,px,py,cz).rotation.y=-Math.PI/2;
  box(gunmetal,px-.239,py-.051,cz,.005,.009,.57);
  box(black,px-.240,py+.018,cz+.195,.008,.088,.139);
  for(let n=0;n<7;n++)box(gunmetal,px-.248,py+.018,cz+.136+n*.019,.012,.085,.006);
  for(let n=0;n<9;n++)box(gunmetal,px-.12+n*.030,py+.01,cz+.312,.013,.075,.003);
  const barrel=rod(gunmetal,px-.253,py,cz,.104,.072);barrel.rotation.z=Math.PI/2;
  for(const [offset,radius,tube,mat] of [[.288,.097,.008,shell],[.297,.079,.008,gunmetal],[.302,.067,.004,shell]]){
    put(new T.TorusGeometry(radius,tube,8,48),mat,px-offset,py,cz).rotation.y=-Math.PI/2;
  }
  // An opaque radial lens keeps the highlights tied to the curved glass.
  const glassCanvas=document.createElement('canvas');glassCanvas.width=glassCanvas.height=128;
  const glass=glassCanvas.getContext('2d'),glow=glass.createRadialGradient(63,67,2,64,64,64);
  for(const [stop,color] of [[0,'#ffffff'],[.36,'#f7ffff'],[.56,'#93f7ff'],[.72,'#24a6c0'],[.87,'#193d64'],[.94,'#82e9ed'],[1,'#172f47']])glow.addColorStop(stop,color);
  glass.fillStyle=glow;glass.fillRect(0,0,128,128);
  const lensTexture=new T.CanvasTexture(glassCanvas);lensTexture.colorSpace=T.SRGBColorSpace;
  const lensMat=new T.MeshBasicMaterial({map:lensTexture,toneMapped:false});
  put(new T.CircleGeometry(.065,48),lensMat,px-.305,py,cz).rotation.y=-Math.PI/2;
  // Integrate a tapered rectangular beam through its bounding volume. This
  // stays continuous even when the player sees the projection side-on.
  const length=px-.306-screenX-.04, rise=py-cy;
  const fog=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
    uniforms:{strength:{value:.032},eye:{value:new T.Vector3()},length:{value:length},rise:{value:rise}},
    vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 pos;uniform vec3 eye;uniform float strength,length,rise;
    void main(){vec3 ray=normalize(pos-eye);float depth=min(distance(pos,eye),6.);vec3 sum=vec3(0.);
    for(int i=0;i<32;i++){vec3 p=pos-ray*(float(i)+.5)*depth/32.;float t=-p.x/length;
    if(t>0.&&t<1.){vec2 d=abs(vec2(p.y+rise*t,p.z))/(vec2(.032)+vec2(.99,1.77)*t);
    float edge=max(d.x,d.y);vec3 tint=mix(vec3(.50,.90,1.),vec3(.08,.40,.88),smoothstep(.12,.88,edge));sum+=tint*(1.-smoothstep(.43,1.,edge))*(.68+3.*exp(-5.*t));}}
    gl_FragColor=vec4(min(vec3(.8),sum*depth/32.*strength),1.);}`});
  const volume=new T.BoxGeometry(length,1.99+rise,3.59).translate(-length/2,-rise/2,0);
  const shaft=put(volume,fog,px-.306,py,cz);
  shaft.onBeforeRender=(_renderer,_scene,camera)=>shaft.worldToLocal(camera.getWorldPosition(fog.uniforms.eye.value));
  const plane=new T.PlaneGeometry(1,1);
  const acoustic=material('#423c3b',.04,.97),trim=material('#615449',.14,.67);
  for(let n=0;n<6;n++){
    box(acoustic,3.13,1.51,-.62-n*.88,.056,1.72,.71);
    box(trim,3.09,.23,-.62-n*.88,.12,.08,.80);
  }
  for(let n=0;n<6;n++)box(acoustic,-2.50+n*.95,1.51,-5.69,.78,1.72,.07);
  const spill=new T.MeshBasicMaterial({color:'#c4b88d',transparent:true,depthWrite:false,opacity:.045});
  const wash=put(plane,spill,screenX+.41,.006,cz);wash.rotation.x=-Math.PI/2;wash.scale.set(.78,w,1);
  const video=document.createElement('video');video.playsInline=true;video.preload='auto';video.loop=false;video.muted=true;
  const panel=document.createElement('dialog');panel.className='projection-panel';
  panel.innerHTML='<form method="dialog"><strong>放映機影片庫</strong><button aria-label="關閉面板">關閉</button></form><button type="button" data-power></button><label>投影效果<select><option value="default">預設 · 柔光</option><option value="custom">自訂</option></select></label><label data-density>光束濃度<input type="range" min="0" max="100" value="38"></label><label>匯入影片<input type="file" accept="video/*" multiple></label><label>本機影片庫<select data-library></select></label><button type="button" data-start disabled>播放 · 5 秒後開場</button> <button type="button" data-delete disabled>刪除所選影片</button><label>影片原聲<input type="checkbox" data-audio></label><details><summary>更換入口海報</summary><label>左邊燈箱<select data-poster="left"></select></label><label>右邊燈箱<select data-poster="right"></select></label></details><small role="status"></small>';
  document.getElementById('game').append(panel);
  const button=document.createElement('button');button.textContent='放映機';button.className='projection-toggle';button.hidden=true;
  document.getElementById('hud').append(button);
  const q=s=>panel.querySelector(s),power=q('[data-power]'),mode=q('select'),density=q('[type=range]'),file=q('[type=file]'),status=q('small');
  for(const [index,select] of panel.querySelectorAll('[data-poster]').entries()){
    const key='dream.cinema.poster.'+select.dataset.poster;
    select.add(new Option('夢醒時該接受 · Only in the Dream','dream'));
    select.add(new Option('夜航 · Night Ferry','ferry'));
    let choice=index===0?'dream':'ferry';
    try{
      const saved=localStorage.getItem(key);
      if(saved==='dream'||saved==='ferry')choice=saved;
    }catch{}
    select.value=choice;gallery.frames[index].material=gallery.art[choice];
    select.onchange=()=>{
      gallery.frames[index].material=gallery.art[select.value];
      try{localStorage.setItem(key,select.value);}
      catch{status.textContent='海報已更換，今次遊玩有效。';}
    };
  }
  let on=true,url='',near=false,last=-Infinity,deadline=0,playingFilm=false,filmName='',session=0,remaining=0;
  const library=q('[data-library]'),start=q('[data-start]'),remove=q('[data-delete]');
  const cue=document.createElement('output');cue.hidden=true;
  cue.style.cssText='position:absolute;top:8%;left:50%;transform:translateX(-50%);background:#171611df;color:#fff4d6;padding:.4em .8em;border-radius:6px;pointer-events:none';
  document.getElementById('hud').append(cue);
  const logo=document.createElement('canvas');logo.width=102;logo.height=60;
  const ink=logo.getContext('2d');
  ink.fillStyle='#fff';ink.textAlign='center';ink.font='italic 900 42px Arial,sans-serif';
  ink.fillText('DVD',51,36,99);
  ink.beginPath();ink.ellipse(51,46,48,7,-.025,0,2*Math.PI);ink.fill();
  ink.globalCompositeOperation='destination-out';ink.beginPath();ink.ellipse(51,46,11,2,-.025,0,2*Math.PI);ink.fill();
  const colours=['#84d7ff','#ed9ce0','#ffe284','#92dfb1','#c5acf0'];
  let logoColour=-1;
  function idleScreen(t){
    const width=canvas.width-logo.width,height=canvas.height-logo.height;
    const dx=45+t*.064,dy=30+t*.043;
    const fold=(d,limit)=>limit-Math.abs(d%(2*limit)-limit);
    const colour=(Math.floor(dx/width)+Math.floor(dy/height))%colours.length;
    if(colour!==logoColour){
      ink.globalCompositeOperation='source-in';ink.fillStyle=colours[colour];ink.fillRect(0,0,logo.width,logo.height);logoColour=colour;
    }
    ctx.fillStyle='#101219';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(logo,fold(dx,width),fold(dy,height));
  }
  function project(t=performance.now()){
    ctx.fillStyle=on?'#cdc8b5':'#514f49';ctx.fillRect(0,0,640,360);
    if(on&&playingFilm&&url&&video.readyState>=2&&video.videoWidth){
      const k=Math.min(640/video.videoWidth,360/video.videoHeight),width=video.videoWidth*k,height=video.videoHeight*k;
      ctx.fillStyle='#34332f';ctx.fillRect(0,0,640,360);ctx.globalAlpha=.87;ctx.drawImage(video,(640-width)/2,(360-height)/2,width,height);ctx.globalAlpha=1;
      ctx.fillStyle='rgba(223,216,193,.13)';ctx.fillRect(0,0,640,360);
    }else if(on&&!deadline&&!playingFilm){
      idleScreen(t);
    }else if(on){
      const g=ctx.createRadialGradient(320,175,12,320,175,370);g.addColorStop(0,'#ece7d4');g.addColorStop(1,'#bdb9aa');ctx.fillStyle=g;ctx.fillRect(0,0,640,360);
    }
    if(on&&deadline){ctx.fillStyle='#322e28';ctx.textAlign='center';ctx.font='bold 82px system-ui';ctx.fillText(String(remaining),320,205);ctx.textAlign='left';}
    texture.needsUpdate=true;
  }
  function play(){
    if(!playingFilm||!on||document.hidden){video.pause();return;}
    const id=session;
    video.play().catch(()=>{if(id===session&&playingFilm&&!document.hidden){status.textContent='播放受阻，請重新撳播放。';stopFilm();}});
  }
  function stopFilm(){
    session++;deadline=0;remaining=0;playingFilm=false;filmName='';cue.hidden=true;
    video.pause();video.removeAttribute('src');video.load();
    if(url)URL.revokeObjectURL(url);url='';project();
  }
  function sync(){
    power.textContent=on?'熄投影機':'開投影機';power.setAttribute('aria-pressed',String(on));q('[data-density]').hidden=mode.value!=='custom';
    fog.uniforms.strength.value=mode.value==='custom'?Number(density.value)/100*.46:.14;
    shaft.visible=wash.visible=on;lensMat.color.set(on?'#ffffff':'#263747');project();
  }
  q('[data-audio]').onchange=e=>{video.muted=!e.target.checked;play();};
  power.onclick=()=>{on=!on;if(!on)stopFilm();sync();};
  mode.onchange=sync;density.oninput=sync;
  const memory=new Map();
  let db=null,chosen=null,selection=0,busy=false;
  function storage(action,key,value){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('films',action==='get'||action==='getAllKeys'?'readonly':'readwrite');
      const store=tx.objectStore('films');
      const req=action==='put'?store.put(value,key):action==='getAllKeys'?store.getAllKeys():store[action](key);
      tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(tx.error);
    });
  }
  const ready=new Promise(resolve=>{
    try{
      const req=indexedDB.open('dream-projector-library',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('films');
      req.onsuccess=()=>{db=req.result;resolve();};
      req.onerror=req.onblocked=()=>resolve();
    }catch{resolve();}
  });
  function controls(){start.disabled=remove.disabled=!chosen||busy;file.disabled=library.disabled=busy;}
  async function selectFilm(){
    const id=++selection,name=library.value;chosen=null;controls();
    if(!name)return;
    try{const blob=memory.get(name)??await storage('get',name);if(id===selection)chosen=blob;}
    catch{status.textContent='讀唔到呢條片，請再匯入。';}
    controls();
  }
  async function refresh(preferred){
    await ready;
    let keys=[];if(db)try{keys=await storage('getAllKeys');}catch{status.textContent='暫時讀唔到已儲存影片。';}
    const names=[...new Set([...keys,...memory.keys()])].sort();
    library.replaceChildren(...names.map(name=>new Option(name,name)));
    if(names.includes(preferred))library.value=preferred;
    await selectFilm();
  }
  library.onchange=selectFilm;
  file.onchange=async()=>{
    const files=Array.from(file.files);if(!files.length)return;
    busy=true;controls();await ready;let temporary=false;
    try{
      for(const f of files){
        try{await storage('put',f.name,f);memory.delete(f.name);}
        catch{memory.set(f.name,f);temporary=true;}
      }
      await refresh(files[0].name);
      status.textContent=temporary?'部分影片只可喺今次遊玩使用。':'已儲存到呢個瀏覽器。';
    }finally{file.value='';busy=false;controls();}
  };
  remove.onclick=async()=>{
    const name=library.value;if(!chosen||busy)return;
    busy=true;controls();
    try{
      if(db)await storage('delete',name);
      memory.delete(name);if(filmName===name)stopFilm();
      await refresh();status.textContent='已從影片庫刪除。';
    }catch{status.textContent='刪除失敗，請再試。';}
    finally{busy=false;controls();}
  };
  start.onclick=()=>{
    if(!chosen||busy)return;
    stopFilm();on=true;filmName=library.value;url=URL.createObjectURL(chosen);
    video.src=url;video.muted=true;video.load();
    deadline=performance.now()+5000;remaining=5;cue.textContent='5 秒後開場';cue.hidden=false;
    const id=session;
    // Prime this media element during the tap for browsers requiring user activation.
    video.play().then(()=>{if(id===session&&deadline){video.pause();video.currentTime=0;}}).catch(()=>{});
    if(panel.open)panel.close();sync();
  };
  video.onended=()=>{if(playingFilm)stopFilm();};
  video.onerror=()=>{if(url&&video.error){stopFilm();status.textContent='播唔到呢個格式，可以再揀另一條片。';if(near&&!panel.open)panel.showModal();}};
  document.addEventListener('visibilitychange',play);window.addEventListener('pagehide',()=>video.pause());sync();
  return {seats,panel,button,video,prepare(){if(finishes.size)loadFinishes();if(!posterRequested)loadPoster();},open(){panel.showModal();refresh(library.value);},near(p){return p.x>center-3&&p.x<center+3&&p.z<-.35&&p.z>-5.72;},
    tick(active,t){
      room.visible=near=active;
      if(active&&finishes.size)loadFinishes();
      if(active&&!posterRequested)loadPoster();
      if(deadline){
        const seconds=Math.max(0,Math.ceil((deadline-performance.now())/1000));
        cue.hidden=!active;
        if(seconds===0){deadline=0;cue.hidden=true;video.currentTime=0;video.muted=!q('[data-audio]').checked;playingFilm=true;play();}
        else if(seconds!==remaining){remaining=seconds;cue.textContent=seconds+' 秒後開場';project();}
      }
      const refreshScreen=playingFilm?!video.paused:!deadline;
      if(active&&on&&refreshScreen&&t-last>=62){last=t;project(t);}
    }};
}
