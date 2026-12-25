// Paired Chinese condolence stands. Build once when the wake first opens.
function prepareHallFlowerStands(T,hall) {
  let arrangement;
  return function prepare() {
    if(arrangement)return arrangement;
    arrangement=new T.Group();
    arrangement.name='靈堂 · 弔唁花牌';
    hall.root.add(arrangement);
    const petals=[],leaves=[],poles=[];
    const obj=new T.Object3D(),axis=new T.Vector3(0,1,0);
    const direction=new T.Vector3(),start=new T.Vector3(),end=new T.Vector3();
    const full=Math.PI*2;
    let seed=4102;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    function surface(positions,colours,indices){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
      g.setIndex(indices);g.computeVertexNormals();return g;
    }
    function chrysanthemum(){
      const pos=[],col=[],tri=[];
      // Cupped spoon petals: broad older outer florets and tightly curled centres.
      for(let ring=0;ring<4;ring++){
        const count=[18,15,12,9][ring],radius=[1,.77,.55,.32][ring];
        for(let i=0;i<count;i++){
          const angle=full*(i+.39*ring)/count+.07*Math.sin(i+ring);
          const c=Math.cos(angle),s=Math.sin(angle),k=pos.length/3;
          for(const [r,w,z,b] of [[.09,0,.08,.67],[.63,-.19,.23,.85],[.61,0,.12,.92],[.63,.19,.23,.87],[.93,-.115,.39,1],[1,0,.43,.96],[.93,.115,.39,.98]]){
            pos.push(radius*(r*c-w*s),radius*(r*s+w*c),z*radius+ring*.125);
            col.push(b,b,b*.96);
          }
          for(const ix of [0,1,2,0,2,3,1,4,2,2,4,5,2,5,6,2,6,3])tri.push(k+ix);
        }
      }
      const k=pos.length/3;pos.push(0,0,.56);col.push(.88,.69,.28);
      for(let i=0;i<10;i++){const a=i*full/10;pos.push(.15*Math.cos(a),.15*Math.sin(a),.51);col.push(.79,.60,.27);tri.push(k,k+1+i,k+1+(i+1)%10);}
      return surface(pos,col,tri);
    }
    const leaf=surface([0,0,0,-.10,.41,0,0,.48,.065,.105,.41,.008,-.075,.70,.021,.06,.78,.045,0,1,.075],
      [.45,.50,.43,.64,.71,.62,.96,1,.93,.73,.81,.70,.71,.78,.69,.78,.85,.72,.89,.94,.81],
      [0,1,2,0,2,3,1,4,2,4,6,2,2,6,5,2,5,3]);
    function stand(x,heading,words,sender,index) {
      const rig=new T.Group();rig.position.set(x,0,-6.13);rig.rotation.y=heading;
      arrangement.add(rig);rig.updateMatrix();
      function add(list,colour) {
        obj.updateMatrix();list.push([rig.matrix.clone().multiply(obj.matrix),colour]);
      }
      function place(list,colour,x,y,z,sx,sy,sz,ax,ay,az){
        obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.rotation.set(ax,ay,az);add(list,colour);
      }
      function stick(a,b,r,colour){
        start.set(...a);end.set(...b);direction.subVectors(end,start);
        obj.position.copy(start).lerp(end,.5);obj.scale.set(r,direction.length(),r);
        obj.quaternion.setFromUnitVectors(axis,direction.normalize());add(poles,colour);
      }
      for(const side of [-1,1])stick([side*.44,.015,.15],[side*.12,2.09,-.12],.025,'#92724e');
      stick([0,.02,-.42],[0,2.15,-.10],.027,'#816345');
      stick([-.34,.65,.089],[.34,.65,.089],.020,'#9b815d');
      const greens=['#486146','#35533d','#58704e','#627749'];
      function foliage(cx,cy,angles,length,width,z){
        for(const angle of angles){
          const l=length*(.86+random()*.22);
          place(leaves,greens[Math.floor(random()*4)],cx,cy,z,width,l,l,.08-random()*.23,random()*.32-.16,angle);
        }
      }
      const angles=Array.from({length:33},(_,i)=>i*full/33);
      for(const a of angles){
        const dx=Math.sin(a),dy=Math.cos(a);
        foliage(.39*dx,1.80+.52*dy,[-a],.45,.74,-.06);
      }
      function bloom(x,y,z,r,palette){
        const hue=palette[Math.floor(random()*palette.length)];
        place(petals,hue,x,y,z,r,r,r,(random()-.5)*.55,(random()-.5)*.64,random()*full);
      }
      const ivory=['#faf5df','#f4eee0','#eee8d8','#f6f2e6'];
      const accent=index===0?['#dcb65b','#e7c76c','#ddc579']:['#c4afbf','#cdb9cb','#ded0d9'];
      for(const [n,rx,ry,palette,r,z] of [[38,.56,.70,ivory,.103,.10],[30,.44,.56,accent,.094,.15],[24,.33,.435,ivory,.097,.17]]){
        for(let i=0;i<n;i++){
          const a=(i+.18*index)*full/n;
          bloom(rx*Math.sin(a)+(random()-.5)*.025,1.82+ry*Math.cos(a)+(random()-.5)*.027,
            z+.035*random(),r*(.89+.22*random()),palette);
        }
      }
      for(const side of [-1,1]){
        foliage(side*.14,1.08,Array.from({length:9},(_,i)=>side*(1.05+i*.24)),.43,.65,.015);
        for(let i=0;i<8;i++)bloom(side*(.11+i*.034),1.09+i*.015+.08*Math.sin(i*.8),.14,.076+.014*random(),i%3?ivory:accent);
      }
      // Printed paper and silk are separate from the flowers so the inscription stays legible.
      const canvas=document.createElement('canvas');canvas.width=192;canvas.height=640;
      const ctx=canvas.getContext('2d');
      const wash=ctx.createLinearGradient(0,0,192,0);
      wash.addColorStop(0,'#d8ceae');wash.addColorStop(.13,'#f4edd7');wash.addColorStop(.70,'#fff8e6');wash.addColorStop(1,'#dfd3b5');
      ctx.fillStyle=wash;ctx.fillRect(0,0,192,640);
      ctx.strokeStyle='#99886a';ctx.lineWidth=2;ctx.strokeRect(9,10,174,620);
      ctx.fillStyle='#292820';ctx.textAlign='center';ctx.textBaseline='middle';
      const font=(sz)=>'600 '+sz+'px "Songti TC","Noto Serif CJK TC","PMingLiU",serif';
      ctx.font=font(33);ctx.fillText('敬　悼',96,58);
      ctx.font=font(88);Array.from(words).forEach((ch,i)=>ctx.fillText(ch,96,151+i*103));
      ctx.font=font(29);ctx.fillText(sender,96,573);
      const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
      const paper=new T.Mesh(new T.PlaneGeometry(.36,1.20),new T.MeshStandardMaterial({map:texture,roughness:.94,side:T.DoubleSide}));
      paper.position.set(0,1.81,.295);rig.add(paper);
      hall.colliders.push({minX:x-.67,maxX:x+.67,minZ:-6.58,maxZ:-5.78,minY:0,top:2.58,climbable:false});
    }
    stand(-3.22,.18,'永遠懷念','家人敬輓',0);
    stand(3.22,-.18,'音容宛在','親友敬輓',1);
    function batch(name,geometry,instances,coloured) {
      const mat=new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide,vertexColors:coloured});
      const mesh=new T.InstancedMesh(geometry,mat,instances.length);
      mesh.name=name;mesh.receiveShadow=true;
      const color=new T.Color();
      instances.forEach(([matrix,shade],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(shade));});
      mesh.computeBoundingSphere();arrangement.add(mesh);
    }
    batch('菊花',chrysanthemum(),petals,true);
    batch('襯葉',leaf,leaves,true);
    batch('竹腳',new T.CylinderGeometry(1,1,1,9),poles,false);
    return arrangement;
  };
}
