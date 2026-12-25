// The 4B vignette shares the landing's coordinates and belongs to the home scene.
function createNeighbourFlat(T, home, root, box, materials) {
  const {wood, plaster, paint, dark} = materials;
  const cream=materials.interiorPaint.clone();cream.color.set('#ebd6aa');
  box(-1.05,-.065,10,4.70,.13,4.32,wood);
  box(-3.40,1.39,10,.13,2.78,4.32,cream,true);
  box(1.30,1.39,10,.13,2.78,4.32,cream,true);
  // The solid sill, piers and lintel leave a physical recess for the window.
  box(-1.05,.40,12.16,4.82,.80,.12,cream,true);
  box(-1.05,2.62,12.16,4.82,.34,.12,cream,true);
  box(-3.08,1.625,12.16,.74,1.65,.12,cream,true);
  box(.92,1.625,12.16,.87,1.65,.12,cream,true);
  home.colliders.push({minX:-2.71,maxX:.49,minZ:12.09,maxZ:12.24,minY:.80,top:2.46,climbable:false});
  box(-1.05,2.83,10,4.82,.09,4.4,cream);
  box(-2.51,1.39,7.91,1.72,2.78,.14,plaster,true);
  box(2.38,1.39,7.91,5.64,2.78,.14,plaster,true);
  const dressing=new T.Group();dressing.name='4B · 明德客廳';dressing.position.set(-1.05,0,7.92);dressing.rotation.y=Math.PI;root.add(dressing);dressing.visible=false;
  const lamp=new T.PointLight('#fff1d7',8,6.5,2);lamp.position.set(-.73,1.85,11.20);root.add(lamp);
  const builder=buildMingTakLivingRoom(T,home,dressing);
  let built=false;
  const family=new T.Group();family.name='4B • 明德父母';root.add(family);
  const blocks=[],parents=[],target=new T.Vector3();
  function parent(make,outfit,x,z,yaw,headTilt) {
    const actor=make(outfit,family);
    actor.root.position.set(x,0,z);actor.root.rotation.y=yaw;
    actor.skeleton.head.rotation.x=headTilt;
    parents.push(actor);
    blocks.push({minX:x-.17,maxX:x+.17,minZ:z-.15,maxZ:z+.15,minY:0,top:1.62,climbable:false});home.colliders.push(blocks[blocks.length-1]);
  }
  function prepare(make){
    if(!built){built=builder.next().done;return;}
    if(!make||parents.length===2)return;
    const facing=Math.atan2(.99,.23);
    if(parents.length===0)parent(make,{height:1.04,build:.99,hair:'crop',skin:'#b28468',glasses:true,style:'polo',top:'#9ebdc8',trousers:'#433d3a',faceWidth:.98},-1.73,10.12,facing,.04);
    else parent(make,{height:.94,build:.96,hair:'bob',skin:'#b98c74',style:'overshirt',top:'#322e31',accent:'#383336',trousers:'#343135'},-.74,10.35,facing+Math.PI,.02);
  }
  function updateFamily(p,make,time=0){
    prepare(make);
    family.visible=p.y>-.65&&p.z>5.5;
    dressing.visible=p.y>-.65&&p.z>4.35;
    if(!family.visible||updateFamily.out)return;
    const quiet=updateFamily.quiet||p.z>=7.91;
    // Alternate the emphasis and leave a beat between replies.
    parents.forEach((actor,i)=>{
      const turn=i===0?time%10.7:(time+5.2)%10.7;
      const facing=Math.atan2(.99,.23)+(i?Math.PI:0)+(quiet?1.44:0);
      const yaw=facing-actor.root.rotation.y;actor.root.rotation.y+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*.065;
      const emphasis=!quiet&&turn<4.15?Math.sin(turn*Math.PI/4.15)**2:0;
      actor.foldedArms=Boolean(i&&quiet);
      const chest=actor.skeleton.chest;
      chest.rotation.x=.025+emphasis*.075;
      chest.rotation.y=Math.sin(turn*2.4)*emphasis*.065;
      actor.skeleton.head.rotation.x=.035+Math.sin(time*4.1)*.045*emphasis;
      actor.skeleton.head.rotation.y=(1-emphasis)*.085*(i?1:-1);
      for(let side=0;side<2;side++){
        const lifting=side===i?emphasis:emphasis*.32;
        target.set((side?1:-1)*(.21+lifting*.04),-.04+.27*lifting,.075+.24*lifting);
        if(quiet)target.set(i?(side?-.10:.10):(side?.20:-.20),i?(side?.19:.24):-.29,i?(side?.19:.22):.05);
        actor.reach(chest.localToWorld(target),1,side);
      }
    });

  }
  Object.assign(updateFamily,{parents,blocks,group:family,prepare});return updateFamily;
}

function createDoorwayArgument() {
  let lastOpen=-1,buffer,loading=false,failedAt=-Infinity,source,gain,filter,level=0;
  function stop() {
    if(!source)return;
    const now=gain.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value,now);
    gain.gain.linearRampToValueAtTime(0,now+.06);
    const old=source,oldGain=gain,oldFilter=filter;
    old.onended=()=>{old.disconnect();oldGain.disconnect();oldFilter.disconnect();};
    old.stop(now+.07);source=null;level=0;
  }
  let preparing;
  function prepare(ctx){
    if(buffer||!ctx)return;
    if(preparing)return preparing;
    preparing=new Promise((resolve,reject)=>{
      const tag=document.createElement('script');tag.src='doorway-recording-v40.js';
      tag.onerror=()=>{tag.remove();reject(Error('Doorway audio failed to load'));};
      tag.onload=async()=>{
        try{
          const bytes=Uint8Array.from(atob(window.dreamDoorwayAAC),c=>c.charCodeAt(0));
          buffer=await ctx.decodeAudioData(bytes.buffer);resolve();
        }catch(error){reject(error);}
        finally{delete window.dreamDoorwayAAC;tag.remove();}
      };
      document.head.append(tag);
    }).finally(()=>{preparing=null;});
    return preparing;
  }
  return {stop,prepare,
    update(ctx,amount,openness=0){
      if(!ctx||!buffer||amount<=0||ctx.state!=='running'){stop();return;}
      if(!source){
        source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
        filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.64;
        gain=ctx.createGain();gain.gain.value=0;
        source.connect(filter).connect(gain).connect(ctx.destination);
        source.start(0,ctx.currentTime%buffer.duration);level=-1;
      }
      if(Math.abs(amount-level)<.008&&Math.abs(openness-lastOpen)<.009)return;
      lastOpen=openness;
      level=amount;const now=ctx.currentTime;
      filter.frequency.setTargetAtTime(650+950*amount+6500*openness,now,.09);
      gain.gain.setTargetAtTime(.70*amount,now,.08);
    }
  };
}
