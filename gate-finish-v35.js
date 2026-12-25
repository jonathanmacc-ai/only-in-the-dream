// Project a small view through the moving gate panel from the reflected eye.
// The panel itself is the near plane, which clips the other side of the door.
function createGateFinish(T, renderer, scene, home, street, doors) {
  const target=new T.WebGLRenderTarget(96,128,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const mirror=new T.PerspectiveCamera(),projection=new T.Matrix4();
  const uniforms={panelMap:{value:target.texture},panelProjection:{value:projection},panelGain:{value:0}};
  const gates=[doors.exit.root.getObjectByName('gate'),doors.exterior.root.getObjectByName('gate'),doors.neighbourGate];
  for(const gate of gates){
    if(!gate)continue;
    gate.traverse(part=>{
      if(!part.isMesh)return;
      const finish=part.material.clone();part.material=finish;
      finish.roughness=.52;finish.metalness=.29;
      finish.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,uniforms);
        shader.vertexShader='varying vec3 gateLocal,gateWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',
          '#include <project_vertex>\ngateLocal=position;gateWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
        shader.fragmentShader='varying vec3 gateLocal,gateWorld;uniform mat4 panelProjection;uniform sampler2D panelMap;uniform float panelGain;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          float streak=.5+.5*sin(gateLocal.y*337.+sin(gateLocal.x*5.+gateLocal.y*13.)*2.1);
          float resolved=1.-smoothstep(.002,.024,fwidth(gateLocal.y));
          roughnessFactor+=resolved*(streak-.5)*.18;
          diffuseColor.rgb*=mix(vec3(.97,.955,.93),vec3(1.04,1.015,.99),mix(.5,streak,resolved));`);
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          if(panelGain>.001 && gateLocal.y<1.51 && abs(abs(gateLocal.z)-.0425)<.001){
            vec4 clip=panelProjection*vec4(gateWorld,1.);
            vec2 uv=clamp(.5+.5*clip.xy/clip.w,.015,.985);
            vec2 blur=vec2(.016,.014);
            vec3 echo=.4*texture2D(panelMap,uv).rgb;
            echo+=.15*(texture2D(panelMap,uv+blur).rgb+texture2D(panelMap,uv-blur).rgb
                       +texture2D(panelMap,uv+vec2(blur.x,-blur.y)).rgb+texture2D(panelMap,uv+vec2(-blur.x,blur.y)).rgb);
            float angle=1.-abs(dot(normal,normalize(vViewPosition)));
            outgoingLight=mix(outgoingLight,echo*vec3(.97,.94,.88),panelGain*(.21+.20*angle));
          }
          #include <opaque_fragment>`);
      };
      finish.customProgramCacheKey=()=> 'brushed gate v35';
    });
  }
  const center=new T.Vector3(),n=new T.Vector3(),eye=new T.Vector3(),toEye=new T.Vector3(),aim=new T.Vector3(),c=new T.Vector3();
  const sphere=new T.Sphere(),frustum=new T.Frustum(),vp=new T.Matrix4();
  const savedVisibility=[];
  let last=-Infinity,lastGate=null,lastSide=0;
  return (camera,time)=>{
    const gate=home.root.visible?(camera.position.y>-.45&&gates[2]?gates[2]:gates[0]):street.root.visible?gates[1]:null;
    if(!gate){uniforms.panelGain.value=0;return;}
    gate.updateWorldMatrix(true,false);
    center.set(0,.77,0).applyMatrix4(gate.matrixWorld);
    camera.getWorldPosition(eye);toEye.subVectors(eye,center);
    camera.updateMatrixWorld();vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    sphere.center.copy(center);sphere.radius=.87;
    if(toEye.lengthSq()>49||!frustum.setFromProjectionMatrix(vp).intersectsSphere(sphere)){uniforms.panelGain.value=0;return;}
    n.set(0,0,1).transformDirection(gate.matrixWorld);
    const signed=toEye.dot(n),side=Math.sign(signed);
    if(Math.abs(signed)<.09){uniforms.panelGain.value=0;return;}
    if(time-last<160 && lastGate===gate && lastSide===side && uniforms.panelGain.value)return;
    n.multiplyScalar(side);center.addScaledVector(n,.031);
    const near=toEye.dot(n)-.031;
    mirror.position.copy(eye).addScaledVector(n,-2*near);
    mirror.lookAt(aim.copy(mirror.position).add(n));mirror.updateMatrixWorld();
    c.copy(center).applyMatrix4(mirror.matrixWorldInverse);
    mirror.near=near;mirror.far=near+35;
    mirror.projectionMatrix.makePerspective(c.x-.49,c.x+.49,c.y+.66,c.y-.66,near,mirror.far);
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    const previous=renderer.getRenderTarget(),shadowEnabled=renderer.shadowMap.autoUpdate;
    // All iron panels share this render target. Exclude every panel that samples it.
    gates.forEach((panel,i)=>{if(panel){savedVisibility[i]=panel.visible;panel.visible=false;}});
    renderer.shadowMap.autoUpdate=false;
    try{renderer.setRenderTarget(target);renderer.render(scene,mirror);}
    finally{renderer.setRenderTarget(previous);gates.forEach((panel,i)=>{if(panel)panel.visible=savedVisibility[i];});renderer.shadowMap.autoUpdate=shadowEnabled;}
    lastGate=gate;lastSide=side;last=time;uniforms.panelGain.value=1;
  };
}
