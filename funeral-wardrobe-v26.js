/* Film 05:20–05:40: dark formal clothes, white mourning hood and ochre hemp bib. */
window.DreamFuneralWardrobeV26=function(T,actor,skin,bones,id,heroMotion){
  const wearing={value:0},root=actor.root,joint=n=>bones.get('mixamorig'+n),outfit=new T.Group();root.add(outfit);outfit.visible=false;
  root.updateMatrixWorld(true);
  const toCharacter=root.matrixWorld.clone().invert();
  // One mipmapped cloth swatch per actor. Rest coordinates keep the yarn on the garment during a step.
  const swatch=document.createElement('canvas');swatch.width=swatch.height=64;
  const cxCloth=swatch.getContext('2d'),pixels=cxCloth.createImageData(64,64);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const cross=(x>>2)+(y>>2),warp=Math.cos(x*Math.PI*.5),weft=Math.cos(y*Math.PI*.5);
    const i=(y*64+x)*4;
    pixels.data[i]=128+35*(cross%2?warp:weft);
    pixels.data[i+1]=128+42*Math.cos((x+y)*Math.PI*.25);
    pixels.data[i+2]=128+35*Math.cos(x*Math.PI*.25)*Math.cos(y*Math.PI*.50);
    pixels.data[i+3]=255;
  }
  cxCloth.putImageData(pixels,0,0);const clothDetail=new T.CanvasTexture(swatch);
  clothDetail.wrapS=clothDetail.wrapT=T.RepeatWrapping;clothDetail.anisotropy=2;
  skin.traverse(mesh=>{if(!mesh.isSkinnedMesh)return;
    const mask=new Float32Array(mesh.geometry.attributes.position.count);
    for(const bag of heroMotion.bagParts??[])for(const i of bag.vertexIndices??[])mask[i]=1;
    if(id==='girl'&&mesh.material.map?.image){
      const image=mesh.material.map.image,canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const rgba=ctx.getImageData(0,0,image.width,image.height).data,uv=mesh.geometry.attributes.uv,pos=mesh.geometry.attributes.position,mat=toCharacter.clone().multiply(mesh.matrixWorld),p=new T.Vector3();
      for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i).applyMatrix4(mat);if(p.z>-.055||p.y<.78||p.y>1.40||Math.abs(p.x)>.29)continue;const u=T.MathUtils.clamp(Math.floor(uv.getX(i)*image.width),0,image.width-1),v=T.MathUtils.clamp(Math.floor((1-uv.getY(i))*image.height),0,image.height-1),k=(v*image.width+u)*4;if(rgba[k]>90&&rgba[k]>rgba[k+1]*1.20&&rgba[k+2]>rgba[k+1]*1.08)mask[i]=1;}
    }
    mesh.geometry.setAttribute('funeralBag',new T.BufferAttribute(mask,1));
    const mat=toCharacter.clone().multiply(mesh.matrixWorld),previous=mesh.material.onBeforeCompile;
    mesh.material.onBeforeCompile=shader=>{
      previous.call(mesh.material,shader);shader.uniforms.clothDetail={value:clothDetail};shader.uniforms.funeralWear={value:0};shader.uniforms.funeralWear=wearing;shader.uniforms.funeralBind={value:mat};
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 funeralBind; attribute float funeralBag; varying vec3 funeralPosition; varying float funeralBagMask;').replace('#include <project_vertex>','funeralPosition=(funeralBind*vec4(position,1.)).xyz;funeralBagMask=funeralBag;\n#include <project_vertex>');
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D clothDetail; uniform float funeralWear; varying vec3 funeralPosition; varying float funeralBagMask;').replace('#include <map_fragment>',`#include <map_fragment>
        vec3 bindP=funeralPosition;
        float bodyMask=smoothstep(${id==='girl'?'.49':'.15'},${id==='girl'?'.53':'.19'},bindP.y)*(1.-smoothstep(1.35,1.46,bindP.y))
          *(1.-smoothstep(.42,.50,abs(bindP.x)))*(1.-smoothstep(.08,.65,funeralBagMask));
        float skinPixel=smoothstep(.13,.25,diffuseColor.r)*smoothstep(.025,.08,diffuseColor.r-diffuseColor.g)*smoothstep(.015,.055,diffuseColor.g-diffuseColor.b);
        float textile=bodyMask*(1.-skinPixel);
        vec3 yarn=texture2D(clothDetail,vec2(bindP.x+bindP.z*.70,bindP.y)*${id==='girl'?'11.':'14.'}).rgb-.5;
        float thread=mix(yarn.g,${id==='girl'?'yarn.b':'yarn.r'},smoothstep(.83,1.02,bindP.y));
        diffuseColor.rgb*=1.+textile*thread*.49;
        if(funeralWear>.5){

          vec3 p=funeralPosition;
          ${id==='mother'?`bool cream=diffuseColor.r>.25&&diffuseColor.g>.22&&diffuseColor.b>.14&&diffuseColor.r<diffuseColor.g*1.25;bool leather=diffuseColor.r>.035&&diffuseColor.r<.28&&diffuseColor.r>diffuseColor.g*1.3&&diffuseColor.b<diffuseColor.g*.8;if(p.x<-.16&&p.y>.72&&p.y<1.22&&p.z>-.05&&(cream||leather))discard;`:`if(p.z<-.055&&p.y>.78&&p.y<1.4&&abs(p.x)<.29&&diffuseColor.r>.12&&diffuseColor.r>diffuseColor.g*1.20&&diffuseColor.b>diffuseColor.g*1.10)discard;`}

          float fabric=step(.06,p.y)*(1.-step(1.445,p.y));
          float skinTone=step(.22,diffuseColor.r)*step(.11,diffuseColor.g)*step(.065,diffuseColor.b)*step(diffuseColor.g*1.16,diffuseColor.r)*step(diffuseColor.b*1.15,diffuseColor.g);
          fabric*=1.-skinTone;
          float lightness=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.013,.018,.020)+lightness*.035,fabric);
        }
      `);
      shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+textile*(.042+.30*thread),.05,1.);');
    };mesh.material.customProgramCacheKey=()=>id+'-woven-film-v36';mesh.material.needsUpdate=true;
  });
  const cotton=new T.MeshStandardMaterial({color:'#e4e3d6',roughness:.98,side:T.DoubleSide});
  const dark=new T.MeshStandardMaterial({color:'#242c2e',roughness:.92});
  const cloth=document.createElement('canvas');cloth.width=cloth.height=128;const ink=cloth.getContext('2d');ink.fillStyle='#9e8b55';ink.fillRect(0,0,128,128);
  for(let i=0;i<128;i+=3){ink.fillStyle=i%2?'#ab9965':'#8f7d4c';ink.fillRect(i,0,1,128);ink.fillRect(0,i,128,1);}
  const weave=new T.CanvasTexture(cloth);weave.colorSpace=T.SRGBColorSpace;weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(4,6);
  const hemp=new T.MeshStandardMaterial({map:weave,roughness:1,side:T.DoubleSide});
  const cottonMap=document.createElement('canvas');cottonMap.width=cottonMap.height=128;const cx=cottonMap.getContext('2d');cx.fillStyle='#c3c1b7';cx.fillRect(0,0,128,128);for(let i=0;i<128;i+=2){cx.fillStyle=i%4?'#c8c6bc':'#b9b8ae';cx.fillRect(i,0,1,128);cx.fillRect(0,i,128,1);}const cottonWeave=new T.CanvasTexture(cottonMap);cottonWeave.wrapS=cottonWeave.wrapT=T.RepeatWrapping;cottonWeave.repeat.set(5,7);cotton.bumpMap=cottonWeave;cotton.bumpScale=.0012;cotton.roughnessMap=clothDetail;cotton.roughness=1;
  function sheet(vertices,indices,material,parentBone){
    // Subdivide each panel; small folds retain volume under grazing light.
    const positions=[],uvs=[],ix=[],steps=7;
    for(let k=0;k<indices.length;k+=3){const a=new T.Vector3(...vertices[indices[k]]),b=new T.Vector3(...vertices[indices[k+1]]),c=new T.Vector3(...vertices[indices[k+2]]);const normal=new T.Vector3().crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();const rows=[];
      for(let row=0;row<=steps;row++){rows[row]=[];for(let col=0;col<=steps-row;col++){const u=row/steps,v=col/steps,w=1-u-v,p=a.clone().multiplyScalar(w).addScaledVector(b,u).addScaledVector(c,v);const fold=Math.sin((p.x*33+p.y*11))*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)*.012;p.addScaledVector(normal,fold);rows[row][col]=positions.length/3;positions.push(...p.toArray());uvs.push(p.x+.5,p.y);}}
      for(let row=0;row<steps;row++)for(let col=0;col<steps-row;col++){ix.push(rows[row][col],rows[row+1][col],rows[row][col+1]);if(col<steps-row-1)ix.push(rows[row+1][col],rows[row+1][col+1],rows[row][col+1]);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(ix);geo.computeVertexNormals();const mesh=new T.Mesh(geo,material);mesh.castShadow=mesh.receiveShadow=true;outfit.add(mesh);root.updateMatrixWorld(true);parentBone.attach(mesh);return mesh;
  }
  function drapeBib(parentBone){const vs=[],uv=[],ix=[],n=14,m=20;for(let y=0;y<=m;y++)for(let x=0;x<=n;x++){const t=y/m,u=x/n,width=.19-.025*t,xx=(u-.5)*2*width,yy=.91+t*.51-Math.max(0,1-Math.abs(xx)/.10)*Math.pow(t,8)*.10,zz=.177+Math.cos((u-.5)*Math.PI)*.040+Math.sin(u*21+t*5)*.005;vs.push(xx,yy,zz);uv.push(u,t);}
    for(let y=0;y<m;y++)for(let x=0;x<n;x++){const a=y*(n+1)+x;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();const mesh=new T.Mesh(geo,hemp);mesh.castShadow=mesh.receiveShadow=true;outfit.add(mesh);root.updateMatrixWorld(true);parentBone.attach(mesh);return mesh;}
  const pieces=[];
  if(id==='mother'){
    // Ring sections share the actor skeleton so the waist, elbows and cuffs bend with her.
    function sewnPanel(rings) {
      const vertices=[],indices=[],uv=[],joints=[],weights=[],count=28;
      const skeletonBones=[...new Set(rings.map(r=>r.bone))];
      rings.forEach((r,row)=>{
        for(let i=0;i<=count;i++){
          const angle=i/count*Math.PI*2,fold=1+.022*Math.cos(angle*9+row*.2);
          const position=r.center.clone().addScaledVector(r.u,Math.cos(angle)*r.w*fold).addScaledVector(r.v,Math.sin(angle)*r.d*fold);
          vertices.push(...position.toArray());uv.push(i/count,row/(rings.length-1));
          joints.push(skeletonBones.indexOf(r.bone),0,0,0);weights.push(1,0,0,0);
          const n=row*(count+1)+i;
          if(row&&i)indices.push(n-count-2,n-1,n,n-count-2,n,n-count-1);
        }
      });
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
      geo.setIndex(indices);geo.computeVertexNormals();
      const panel=new T.SkinnedMesh(geo,cotton);
      outfit.add(panel);root.updateMatrixWorld(true);panel.bind(new T.Skeleton(skeletonBones));panel.castShadow=panel.receiveShadow=true;
      panel.frustumCulled=false;pieces.push(panel);
    }
    const xAxis=new T.Vector3(1,0,0),zAxis=new T.Vector3(0,0,1);
    sewnPanel([[.77,.248,.175,'Hips'],[.96,.237,.171,'Hips'],[1.14,.226,.17,'Spine'],[1.32,.245,.174,'Spine2'],[1.425,.245,.147,'Spine2'],[1.465,.083,.082,'Spine2']].map(([y,w,d,name])=>({center:new T.Vector3(0,y,.006),w,d,bone:joint(name),u:xAxis,v:zAxis})));
    for(const side of ['Left','Right']){
      const bones=['Arm','ForeArm','Hand'].map(name=>joint(side+name));
      const [a,b,c]=bones.map(bone=>root.worldToLocal(bone.getWorldPosition(new T.Vector3())));
      const armAxis=c.clone().sub(a).normalize(),u=new T.Vector3().crossVectors(armAxis,zAxis).normalize(),v=new T.Vector3().crossVectors(armAxis,u).normalize();
      sewnPanel([[a,.094,bones[0]],[a.clone().lerp(b,.70),.079,bones[0]],[b,.081,bones[1]],[b.clone().lerp(c,.73),.066,bones[1]],[b.clone().lerp(c,.91),.06,bones[1]]].map(([center,r,bone])=>({center,w:r,d:r,u,v,bone})));
    }
    const hoodGeo=new T.PlaneGeometry(1,1,30,12),pts=hoodGeo.attributes.position;
    for(let i=0;i<pts.count;i++){
      const u=pts.getX(i)+.5,t=pts.getY(i)+.5;
      const angle=(u-.5)*Math.PI*1.60;
      const crown=Math.sqrt(Math.max(.012,1-Math.max(0,(t-.64)/.36)**2));
      const fold=.007*Math.cos(angle*9)*(1-t);
      const w=(.168+.055*(1-t)+fold)*crown,d=(.16+.029*(1-t)+fold)*crown;
      pts.setXYZ(i,Math.sin(angle)*w,1.39+t*.36+.050*Math.abs(u-.5)*2*(1-t),-.018-Math.cos(angle)*d);
    }
    hoodGeo.computeVertexNormals();const hood=new T.Mesh(hoodGeo,cotton);
    outfit.add(hood);root.updateMatrixWorld(true);joint('Head').attach(hood);hood.castShadow=true;pieces.push(hood);
    pieces.push(drapeBib(joint('Spine')));
  }else{
    const collar=new T.Mesh(new T.CylinderGeometry(.067,.075,.115,24,1,true),dark);root.add(collar);collar.position.set(0,1.455,.015);root.updateMatrixWorld(true);joint('Neck').attach(collar);pieces.push(collar);
    for(const sign of [-1,1])pieces.push(sheet([[sign*.065,1.40,.125],[sign*.18,1.35,.13],[sign*.10,1.13,.16],[sign*.02,1.18,.145]],[0,1,2,0,2,3],dark,joint('Spine2')));
  }
  const belt=new T.Mesh(new T.CylinderGeometry(.175,.177,.047,40,1,true),cotton);root.add(belt);belt.position.set(0,1.005,.004);belt.scale.z=.72;root.updateMatrixWorld(true);joint('Hips').attach(belt);pieces.push(belt);

  return {set(enabled){wearing.value=enabled?1:0;for(const p of pieces)p.visible=enabled;outfit.visible=enabled;},pieces};
};
