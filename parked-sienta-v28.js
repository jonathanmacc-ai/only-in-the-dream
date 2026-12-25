window.DreamParkedSientaV28 = async function(THREE,parent,colliders) {
  const Loader=window.DreamGLTFLoader(THREE);
  const asset=await new Loader().loadAsync('models/sienta-v28.glb');
  const root=new THREE.Group(), body=asset.scene;
  const bounds=new THREE.Box3().setFromObject(body), size=bounds.getSize(new THREE.Vector3());
  // Normalize the source's long axis to local Z and keep real MPV dimensions.
  if(size.x>size.z)body.rotation.y=Math.PI/2;
  body.updateMatrixWorld(true);
  bounds.setFromObject(body);bounds.getSize(size);
  const center=bounds.getCenter(new THREE.Vector3());
  const fit=new THREE.Group();fit.add(body);body.position.sub(center);
  fit.scale.set(1.69/size.x,1.675/size.y,4.235/size.z);
  fit.position.y=.8375;root.add(fit);
  body.traverse(o=>{if(o.isMesh){
    o.castShadow=o.receiveShadow=true;
    for(const m of (Array.isArray(o.material)?o.material:[o.material])){
      m.roughness=.52;m.metalness=.08;
      if(m.isMeshPhysicalMaterial){m.clearcoat=.28;m.clearcoatRoughness=.30;}
    }
  }});
  root.updateMatrixWorld(true);
  const details=DreamSientaDetailV23(THREE,root,fit);
  const glassRay=new THREE.Raycaster(),normalMatrix=new THREE.Matrix3();
  const tickets=[];
  function ticket(index) {
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=512;
    const ink=canvas.getContext('2d');
    ink.fillStyle='#e7e3cf';ink.fillRect(0,0,384,512);
    ink.strokeStyle='#8b6657';ink.lineWidth=3;ink.strokeRect(18,16,348,480);
    ink.fillStyle='#654535';ink.textAlign='center';
    ink.font='bold 30px "PingFang TC",sans-serif';ink.fillText('澳門交通事務',192,63);
    ink.font='bold 31px "PingFang TC",sans-serif';ink.fillText('違例泊車通知',192,118);
    ink.textAlign='left';ink.font='21px "PingFang TC",sans-serif';
    ink.fillText('編號  MC-'+(48271+index),32,174);
    ink.fillText('地點：渡船街',32,219);ink.fillText('事由：違例泊車',32,260);
    ink.fillStyle='#a49b86';
    for(let row=0;row<5;row++)ink.fillRect(32,302+row*22,240+(row%2)*60,3);
    ink.fillStyle='#665a49';
    for(let x=35;x<343;x+=6)ink.fillRect(x,440,(x%4)+1,32);
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    const slip=new THREE.Mesh(new THREE.PlaneGeometry(.13,.19,1,2),new THREE.MeshStandardMaterial({map,roughness:.98,side:THREE.DoubleSide}));
    glassRay.set(new THREE.Vector3(index?-.22:.30,1.065,3),new THREE.Vector3(0,0,-1));
    const hit=glassRay.intersectObject(fit,true)[0];
    if(hit) {
      const normal=hit.face.normal.clone().applyMatrix3(normalMatrix.getNormalMatrix(hit.object.matrixWorld)).normalize();
      if(normal.z<0)normal.negate();
      slip.position.copy(hit.point).addScaledVector(normal,.016);
      slip.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),normal);
      slip.rotateZ(index?-.12:.06);
    } else {slip.position.set(index?-.22:.30,1.08,1.15);slip.rotation.x=-.95;}
    slip.castShadow=true;
    root.add(slip);tickets.push(slip);

  }
  ticket(0);ticket(1);
  root.position.set(-20.4,-.15,4.47);root.rotation.y=Math.PI/2;
  parent.add(root);
  const hull={minX:-22.56,maxX:-18.24,minZ:3.60,maxZ:5.34,top:1.525,roadObstacle:true};
  colliders.push(hull);
  return {root,body,hull,details,tickets,near(position){
    const dx=Math.max(hull.minX-position.x,0,position.x-hull.maxX);
    const dz=Math.max(hull.minZ-position.z,0,position.z-hull.maxZ);
    return Math.hypot(dx,dz)<1.15;
  }};
};
