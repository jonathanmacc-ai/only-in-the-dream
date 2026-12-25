/* Real geometry beyond open window apertures; camera motion produces real parallax. */
window.DreamHomeCityV26=function(T,home){
  const root=new T.Group();home.root.add(root);
  const skyMaterial=new T.MeshBasicMaterial({color:'#14232f',side:T.BackSide,depthWrite:false});const sky=new T.Mesh(new T.BoxGeometry(120,80,120),skyMaterial);sky.position.set(0,-3,-10);sky.renderOrder=-5;root.add(sky);
  const wallMaterial=new T.MeshStandardMaterial({color:'#777f7b',roughness:.94}),windowMaterial=new T.MeshStandardMaterial({color:'#8faaa3',emissive:'#b9aa78',emissiveIntensity:.6,roughness:.32,metalness:.06});
  windowMaterial.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)\ntotalEmissiveRadiance *= vColor;\n#endif');};windowMaterial.customProgramCacheKey=()=> 'city-window-emission-v26';
  const frameMaterial=new T.MeshStandardMaterial({color:'#3a4849',roughness:.65,metalness:.20}),unitMaterial=new T.MeshStandardMaterial({color:'#9a9c90',roughness:.66,metalness:.15});
  const blocks=[],windows=[],frames=[],units=[],dummy=new T.Object3D();
  for(const [i,b] of [[-9.8,-8,5.6,5,18],[-13.5,4.7,5.5,5,24],[-20,-3.5,7,6,30],[-24,9,7,6,26],[7,-14.8,6,5,19],[-2,-22,7,6,28],[-12,-29,7,7,34],[16,-30,8,7,29]].entries()){
    const [x,z,w,d,h]=b,y=h*.5-9;blocks.push({p:[x,y,z],s:[w,h,d],c:['#697572','#7b8077','#637377','#737b7c'][i%4]});
    const side=i<4,front=side?x+w*.5+.02:z+d*.5+.02;
    for(let floor=0;floor<Math.floor(h/2.7);floor++)for(let col=0;col<3;col++){
      const u=(col-1)*(side?d:w)*.25,yy=-7.5+floor*2.7,lit=(floor*5+col*3+i)%4!==0;
      const p=side?[front,yy,z+u]:[x+u,yy,front],r=side?Math.PI/2:0;
      windows.push({p,s:[.73,1.17,.02],r,c:lit?(col%2?'#a4b8b1':'#c5ad76'):'#253b40'});
      frames.push({p:[p[0]+(side?.025:0),p[1]-.63,p[2]+(side?0:.025)],s:side?[.05,.055,.88]:[.88,.055,.05],r:0,c:'#3a4849'});
      if((floor+col+i)%3===0)units.push({p:[p[0]+(side?.16:0),p[1]-.88,p[2]+(side?0:.16)],s:side?[.36,.34,.56]:[.56,.34,.36],r:0,c:'#989c92'});
    }
  }
  function batch(list,geometry,material){const mesh=new T.InstancedMesh(geometry,material,list.length);for(const [i,d] of list.entries()){dummy.position.set(...d.p);dummy.scale.set(...d.s);dummy.rotation.set(0,d.r??0,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(d.c));}mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);return mesh;}
  batch(blocks,new T.BoxGeometry(1,1,1),wallMaterial);const litWindows=batch(windows,new T.PlaneGeometry(1,1),windowMaterial);batch(frames,new T.BoxGeometry(1,1,1),frameMaterial);batch(units,new T.BoxGeometry(1,1,1),unitMaterial);
  const rail=new T.Mesh(new T.CylinderGeometry(.016,.016,3.10,9),frameMaterial);rail.position.set(-6.2,1.56,.28);rail.rotation.x=Math.PI/2;root.add(rail);
  for(const z of [-1.2,-.22,.72,1.78]){const bar=new T.Mesh(new T.CylinderGeometry(.012,.012,1.05,8),frameMaterial);bar.position.set(-6.2,1.04,z);root.add(bar);}
  return {root,setMood(mode){const day=mode==='morning'||mode==='dream';skyMaterial.color.set(day?'#a7bcc4':'#14232f');windowMaterial.emissiveIntensity=day?.10:.60;wallMaterial.color.set(day?'#a4aaa4':'#777f7b');},windowCount:windows.length};
};
