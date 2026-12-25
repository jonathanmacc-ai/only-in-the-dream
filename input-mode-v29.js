window.DreamInputModeV29=function(game){
 const media=matchMedia('(pointer: coarse)');let mode=media.matches?'touch':'keyboard';
 const set=value=>{mode=value;game.dataset.input=mode;};set(mode);
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')set('touch');else if(e.pointerType==='mouse')set('keyboard');},{passive:true});
 window.addEventListener('keydown',e=>{if(/^(Key[WASDEQIFB]|Space|Shift|Arrow)/.test(e.code))set('keyboard');});
 media.addEventListener?.('change',e=>set(e.matches?'touch':'keyboard'));
 return{get mode(){return mode;}};
};
window.DreamSubtitlesV29=function(game,blocked){
 const panel=document.createElement('div');panel.id='ambient-subtitles';panel.setAttribute('aria-live','polite');panel.hidden=true;game.append(panel);
 let active=null;const queue=[],last=new Map();
 function say(speaker,text){if(!text)return;const key=speaker+':'+text,now=performance.now();if(now-(last.get(key)??-Infinity)<6000)return;last.set(key,now);if(queue.length>3)queue.shift();queue.push({speaker,text,left:3.6,at:now});}
 function update(dt){if(blocked()){panel.hidden=true;return;}if(!active){while(queue.length&&performance.now()-queue[0].at>15000)queue.shift();active=queue.shift();if(active)panel.textContent=active.speaker+'：'+active.text;}
  panel.hidden=!active;if(active){active.left-=dt;if(active.left<=0)active=null;}}
 return{say,update,panel};
};
