/* One parked hero vehicle: shared environment reflections; no live reflection passes. */
window.DreamSientaDetailV23=function(T,root,fit) {
  root.updateMatrixWorld(true);
  const carInverse=root.matrixWorld.clone().invert(),p=new T.Vector3(),normal=new T.Vector3();
  const painted=[],windows=[];let glassTriangles=0;
  const sourceMeshes=[];fit.traverse(o=>{if(o.isMesh)sourceMeshes.push(o);});
  const maskGLSL=`
    varying vec3 carPointV23;
    float windowV23(vec3 rgb) {
      vec3 p=carPointV23;
      float saturation=max(rgb.r,max(rgb.g,rgb.b))-min(rgb.r,min(rgb.g,rgb.b));
      bool cabin=p.y>1.035 && p.y<1.62 && p.z> -1.77 && p.z<1.53;
      bool side=abs(p.x)>.54 && abs(p.x)<.81 && p.z> -1.55 && p.z<.92;
      bool front=p.z>.25 && abs(p.x)<.73;
      bool rear=p.z< -1.55 && abs(p.x)<.66;
      return cabin && (side||front||rear) ? 1.-smoothstep(.18,.30,saturation) : 0.;
    }`;
  function glazingShader(material,transform,glass) {
    material.onBeforeCompile=shader=>{
      shader.uniforms.carTransformV23={value:transform};
      shader.vertexShader='varying vec3 carPointV23; uniform mat4 carTransformV23;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n carPointV23=(carTransformV23*vec4(position,1.)).xyz;');
      shader.fragmentShader=maskGLSL+'\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        vec3 sourceV23=texture2D(map,vMapUv).rgb;
        float paneV23=windowV23(sourceV23);
        ${glass?'if(paneV23<.5) discard; diffuseColor.rgb=vec3(.36,.46,.49);':'if(paneV23>=.5) discard;'}
      `);
    };
    material.customProgramCacheKey=()=>glass?'sienta-glass-v23':'sienta-body-v23';
  }
  for(const mesh of sourceMeshes) {
    const old=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
    const transform=carInverse.clone().multiply(mesh.matrixWorld);
    const paint=new T.MeshPhysicalMaterial({color:'#d1e8b3',map:old.map,normalMap:old.normalMap,roughness:.34,metalness:.16,clearcoat:.65,clearcoatRoughness:.24,envMapIntensity:.8});
    paint.side=old.side;glazingShader(paint,transform,false);mesh.material=paint;painted.push(paint);
    const glass=new T.MeshPhysicalMaterial({map:old.map,roughness:.14,transparent:true,opacity:.20,depthWrite:false,side:T.DoubleSide,clearcoat:.7,clearcoatRoughness:.16,envMapIntensity:.65});
    glazingShader(glass,transform,true);windows.push(glass);
    const panes=new T.Mesh(mesh.geometry,glass);panes.name='SientaWindowGlassV23';panes.position.copy(mesh.position);panes.quaternion.copy(mesh.quaternion);panes.scale.copy(mesh.scale);panes.renderOrder=2;mesh.parent.add(panes);
    glassTriangles+=mesh.geometry.index.count/3;
  }
  const interior=new T.Group();root.add(interior);
  const cloth=new T.MeshStandardMaterial({color:'#333b3c',roughness:.91});
  const trim=new T.MeshStandardMaterial({color:'#22282b',roughness:.68});
  const rubber=new T.MeshStandardMaterial({color:'#141819',roughness:.86});
  function box(x,y,z,w,h,d,m=cloth,tilt=0){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.x=tilt;o.castShadow=o.receiveShadow=true;interior.add(o);return o;}
  box(0,.47,-.25,1.37,.07,2.63,rubber);
  for(const x of [-.39,.39]) {
    box(x,.66,.37,.47,.12,.49);box(x,.94,.10,.47,.55,.12,cloth,-.14);box(x,1.25,.08,.25,.19,.10,cloth,-.1);
    box(x,.66,-.60,.49,.12,.47);box(x,.95,-.87,.49,.54,.12,cloth,-.1);box(x,1.25,-.87,.25,.18,.10);
  }
  box(0,.73,-1.28,1.05,.12,.35);box(0,.96,-1.48,1.06,.42,.10);
  box(0,.94,.65,1.10,.12,.23,trim);box(0,.83,.60,.22,.36,.25,trim);
  // Macau right-hand-drive layout, with a real steering wheel and instrument binnacle.
  box(-.34,1.01,.64,.31,.07,.13,trim);
  const wheel=new T.Mesh(new T.TorusGeometry(.145,.018,8,24),rubber);wheel.position.set(-.34,.96,.48);wheel.rotation.x=-.35;interior.add(wheel);
  box(-.34,.96,.48,.18,.035,.025,trim);box(-.34,.92,.48,.035,.12,.025,trim);
  const display=new T.Mesh(new T.PlaneGeometry(.15,.07),new T.MeshStandardMaterial({color:'#829c9e',roughness:.55,emissive:'#203b40',emissiveIntensity:.10}));display.position.set(0,.955,.53);display.rotation.x=-.10;interior.add(display);
  for(const x of [-.59,.59])box(x,.80,-.20,.025,.25,2.3,trim);
  let inspection=false,ticketView=false;
  return {glassTriangles,interior,setTicketView(value){ticketView=value;},get inspectActive(){return inspection;},setInspection(value){
    inspection=value;for(const m of painted){m.transparent=value;m.opacity=value?.24:1;m.depthWrite=!value;m.needsUpdate=true;}
    for(const m of windows)m.opacity=value?.08:.20;
  },camera(camera){if(ticketView){camera.position.copy(root.localToWorld(new T.Vector3(.72,1.40,2.72)));camera.lookAt(root.localToWorld(new T.Vector3(0,1.12,1.08)));return;}if(!inspection)return;camera.position.copy(root.localToWorld(new T.Vector3(1.45,1.63,2.65)));camera.lookAt(root.localToWorld(new T.Vector3(0,.90,-.1)));}};
};
