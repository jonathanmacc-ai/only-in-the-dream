/* Quiet, restrained grief from the seated 06:10 shot; no video playback. */
window.DreamQuietCryV26=function(T,actor){
  const bones=actor.heroBones,joint=n=>bones.get('mixamorig'+n),root=actor.root,head=joint('Head');
  const tearMaterial=new T.MeshPhysicalMaterial({color:'#d1e1e0',roughness:.07,metalness:0,clearcoat:1,transparent:true,opacity:.38,depthWrite:false});
  const drops=[];root.updateMatrixWorld(true);const hp=new T.Vector3();head.getWorldPosition(hp);root.worldToLocal(hp);
  for(const side of [-1,1]){const drop=new T.Mesh(new T.SphereGeometry(1,10,8),tearMaterial);drop.scale.set(.0015,.006,.0012);root.add(drop);drop.position.set(hp.x+side*.034,hp.y+.023,hp.z+.080);root.updateMatrixWorld(true);head.attach(drop);drops.push({drop,base:drop.position.clone()});drop.visible=false;}
  let time=0,weight=0;
  return {pose(t,w){time=t;weight=w;},update(){const w=weight;for(const d of drops){d.drop.visible=w>.06;d.drop.position.copy(d.base);d.drop.position.y-=((time*.012)% .028)*w;d.drop.material.opacity=.35*w;}
    if(w>0){const breath=Math.sin(time*1.8)*.004+Math.sin(time*7.3)*.001;head.rotation.x+=w*(.06+breath);head.rotation.y+=Math.sin(time*.48)*.012*w;joint('Spine2').rotation.x+=w*(.018+breath);actor.heroSkin.updateMatrixWorld(true);}weight=0;
  }};
};
