const DreamFaceProfiles={"girl": [[-0.027059, 1.071765, 0.09511, 0.010588, 0.005882], [0.028235, 1.070588, 0.0955, 0.009412, 0.005882]], "mother": [[-0.030588, 1.521765, 0.06139, 0.014118, 0.005882], [0.030588, 1.524118, 0.06277, 0.014118, 0.007059]], "wahkin": [[-0.035294, 1.561176, 0.0694, 0.012941, 0.004706], [0.032941, 1.561176, 0.0694, 0.012941, 0.004706]], "ming": [[-0.029412, 1.258824, 0.15019, 0.014118, 0.007059], [0.034118, 1.255294, 0.1501, 0.014118, 0.007059]], "father": [[-0.036471, 1.624118, 0.07038, 0.010588, 0.004706], [0.027059, 1.624118, 0.06983, 0.010588, 0.004706]], "mingMother": [[-0.030588, 1.517059, 0.07201, 0.011765, 0.005882], [0.028235, 1.517059, 0.07304, 0.010588, 0.005882]]};
// Coordinates are measured in each mesh's unposed model space.
const DreamFaces=(()=>{
  const clocks=new Map(),procedural=[];
  let atlas,openEyes,wahFilm;
  function clock(id){
    if(!clocks.has(id))clocks.set(id,{weight:{value:0},remaining:1+Math.random()*4,elapsed:-1});
    return clocks.get(id);
  }
  function update(dt){
    for(const c of clocks.values()){
      c.remaining-=dt;
      if(c.remaining<=0){c.elapsed=0;c.remaining=2.7+Math.random()*3.4;}
      if(c.elapsed<0)continue;
      c.elapsed+=dt;
      const t=c.elapsed;
      c.weight.value=t<.08?t/.08:t<.105?1:Math.max(0,1-(t-.105)/.135);
      if(t>=.24)c.elapsed=-1;
    }
    for(const e of procedural)e.group.scale.y=1-.94*e.clock.weight.value;
  }
  function bind(T,skin,id){
    const profile=DreamFaceProfiles[id],row=Object.keys(DreamFaceProfiles).indexOf(id);
    if(!profile)return;
    if(!atlas){atlas=new T.TextureLoader().load('models/eyelids-v75.png');atlas.colorSpace=T.SRGBColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter;}
    if(!openEyes){
      openEyes=new T.TextureLoader().load('models/reference-eyes-v77.png');
      openEyes.colorSpace=T.SRGBColorSpace;openEyes.anisotropy=2;
    }
    // The family GLBs already carry a complete painted eye, including its iris.
    const paintedEyes=['ming','father','mingMother'].includes(id);
    const gaze={girl:-.05,mother:-.14,wahkin:.12,ming:-.25,father:.03,mingMother:.09}[id];
    if(id==='wahkin'&&!wahFilm){
      wahFilm=new T.TextureLoader().load('models/wah-film-face-v83.png');
      wahFilm.colorSpace=T.SRGBColorSpace;
    }
    const seen=new Set();
    skin.traverse(o=>{
      if(!o.isSkinnedMesh)return;
      for(const mat of [].concat(o.material)){
        if(seen.has(mat))continue;seen.add(mat);
        const previous=mat.onBeforeCompile,baseKey=mat.customProgramCacheKey();
        mat.onBeforeCompile=function(shader,renderer){
          previous.call(this,shader,renderer);
          shader.uniforms.lidAmount=clock(id).weight;shader.uniforms.lidAtlas={value:atlas};shader.uniforms.openEyes={value:openEyes};
          shader.vertexShader='varying vec3 faceBind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfaceBind=position;');
          if(id==='mingMother'){
            // Move the existing lid, painted iris and blink together in bind space.
            shader.vertexShader=shader.vertexShader.replace('faceBind=position;',`
              faceBind=position;
              vec3 center=position.x<0.?vec3(${profile[0].slice(0,3)}):vec3(${profile[1].slice(0,3)});
              vec3 delta=position-center;
              float lidZone=(1.-smoothstep(.013,.027,abs(delta.x)))*
                (1.-smoothstep(.008,.019,abs(delta.y)))*smoothstep(-.008,.001,delta.z);
              transformed.y+=delta.y*.25*lidZone;
            `);
          }
          if(id==='wahkin')shader.uniforms.wahFilm={value:wahFilm};
          shader.fragmentShader=(id==='wahkin'?'uniform sampler2D wahFilm;\n':'')+'varying vec3 faceBind; uniform float lidAmount; uniform sampler2D lidAtlas;uniform sampler2D openEyes;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec3 eyeCenter=faceBind.x<0.?vec3(${profile[0].slice(0,3)}):vec3(${profile[1].slice(0,3)});
            vec2 radius=faceBind.x<0.?vec2(${profile[0].slice(3)}):vec2(${profile[1].slice(3)});
            vec2 ep=(faceBind.xy-eyeCenter.xy)/radius;
            if(faceBind.z>eyeCenter.z-.030 && abs(faceBind.x)<.082 && abs(faceBind.y-eyeCenter.y)<.106){
              #ifdef USE_MAP
              vec2 pixel=1./vec2(textureSize(map,0));
              vec3 smoothColor=(texture2D(map,vMapUv+pixel).rgb+texture2D(map,vMapUv-pixel).rgb)*.5;
              vec3 detail=texture2D(map,vMapUv).rgb-smoothColor;
              diffuseColor.rgb=max(vec3(0.),diffuseColor.rgb+clamp(detail,vec3(-.035),vec3(.035))*.16);
              #endif
              ${id==='wahkin'?`
              vec2 filmUV=vec2((120.+850.*faceBind.x)/240.,1.-850.*(1.70-faceBind.y)/280.);
              vec4 film=texture2D(wahFilm,filmUV);
              diffuseColor.rgb=mix(diffuseColor.rgb,film.rgb,film.a*.74*smoothstep(.04,.067,faceBind.z));`:''}
              if(${paintedEyes?'false':'true'} && faceBind.z>eyeCenter.z && abs(ep.x)<1.05 && abs(ep.y)<1.0){
                // Keep each original lid outline. Blend the actor's photographed iris and sclera beneath it.
                float arch=pow(max(0.,1.-abs(ep.x)*abs(ep.x)),.76);
                float h=ep.y+ep.x*(faceBind.x<0.?.085:-.085);
                float opening=arch*(h>0.?.86:.70)-abs(h);
                float weight=smoothstep(-.04,.20,opening)*smoothstep(.0,.11,1.-abs(ep.x));
                vec2 tile=clamp(vec2(ep.x,h/(h>0.?.86:.70))*.5+.5,.012,.988);
                vec2 uv=vec2((step(0.,faceBind.x)+tile.x)*.5,(5.-${row}.+tile.y)/6.);
                vec3 photo=texture2D(openEyes,uv).rgb;
                // Keep the two eyes fixed on the same point despite angle and exposure differences in the source photos.
                vec2 ir=vec2((ep.x-(${gaze}))*radius.x,ep.y*radius.y);
                float irisRadius=radius.x*${id==="wahkin"?".35":".42"};
                float radial=length(ir)/irisRadius;
                float pigment=1.-smoothstep(.81,1.09,radial);
                vec3 brown=mix(vec3(.019,.012,.009),vec3(.084,.049,.031),smoothstep(.35,.84,radial));
                brown*=.86+.24*clamp(dot(photo,vec3(.3,.6,.1))*4.,0.,1.);
                float glint=1.-smoothstep(.06,.20,length(ir/irisRadius-vec2(-.25,.30)));
                vec3 eye=mix(clamp(photo,vec3(.13,.116,.106),vec3(.49,.45,.41)),brown,pigment);
                ${id==='wahkin'?`
                vec3 sclera=mix(vec3(.31,.285,.26),vec3(.55,.515,.48),clamp(photo.r,0.,1.));
                eye=mix(sclera,brown*1.28,pigment);`:''}
                eye+=vec3(.17,.15,.13)*glint*pigment;
                diffuseColor.rgb=mix(diffuseColor.rgb,eye,weight*.94);
              }
              ${id==='mingMother'?`
              if(faceBind.z>eyeCenter.z && dot(ep,ep)<1.){
                float interior=1.-smoothstep(.55,1.,length(ep));
                float midtone=smoothstep(.02,.13,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
                diffuseColor.rgb+=vec3(.052,.049,.046)*interior*midtone;
              }`:''}
              if(lidAmount>0. && faceBind.z>eyeCenter.z && dot(ep,ep)<1.5){
                float edge=mix(1.30,-1.25,lidAmount);
                float cover=smoothstep(edge-.15,edge+.15,ep.y)*(1.-smoothstep(.87,1.18,length(ep)));
                vec2 tileUV=clamp(ep*.5+.5,.02,.98);
                vec2 uv=vec2((step(0.,faceBind.x)+tileUV.x)*.5,(5.-${row}.+tileUV.y)/6.);
                vec3 skinColor=texture2D(lidAtlas,uv).rgb;
                float lash=exp(-pow((ep.y-max(edge,-.24-.16*(1.-ep.x*ep.x)))*4.,2.));
                diffuseColor.rgb=mix(diffuseColor.rgb,skinColor*(1.-.64*lash),cover);
              }
            }`);
        };
        mat.customProgramCacheKey=()=>baseKey+'-eyes81-'+id;mat.needsUpdate=true;
      }
    });
  }
  return {bind,update,procedural(group,id){procedural.push({group,clock:clock(id)});}};
})();
