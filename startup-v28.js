/* Stage timing and one-at-a-time optional streaming; no workers or render loop. */
window.DreamStartupV28={started:performance.now(),stages:[],firstFrame:0,
  begin(){this.started=performance.now();this.stages=[];this.firstFrame=0;},
  stage(note,label){this.stages.push({label,at:Math.round(performance.now()-this.started)});note.textContent=label;},
  progress(note,label){return event=>{const mb=n=>(n/1000000).toFixed(1);note.textContent=label+' '+mb(event.loaded)+(event.total?' / '+mb(event.total):'')+' MB · '+Math.round((performance.now()-this.started)/1000)+'s';};},
  markReady(){this.firstFrame=Math.round(performance.now()-this.started);this.save();
    const fps=document.getElementById('performance-readout');if(fps&&!document.getElementById('startup-timing-readout')){const p=document.createElement('p');p.id='startup-timing-readout';p.textContent='First playable · '+(this.firstFrame/1000).toFixed(1)+' s';fps.insertAdjacentElement('afterend',p);}},
  save(){try{localStorage.setItem('dream-startup-v28',JSON.stringify({firstPlayableMs:this.firstFrame,stages:this.stages}));}catch{}},
  idle(){return new Promise(resolve=>setTimeout(resolve,32));},
  deferred(T,position){let task;
    const object={root:new T.Group(),ready:false,details:{camera(){},setInspection(){},setTicketView(){}},tickets:[],update(){},contact(){},near(){return false;}};
    if(position)object.root.position.fromArray(position);
    object.load=factory=>task??=(async()=>{const real=await factory();Object.assign(object,real);object.ready=true;return real;})();return object;
  },
  stream(tasks){
    requestAnimationFrame(()=>setTimeout(async()=>{
      for(const [label,run] of tasks){
        await this.idle();
        try{await run();}catch(error){console.warn('Optional scene detail could not stream',label,error);}
      }
      this.save();
    },0));
  }
};
