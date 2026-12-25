/* Cosmetic actor-slot swap: story state, root transform and controls remain in place. */
window.DreamWahAvatarV31=function(actor,options){
 const keys=['heroSkin','heroBones','hand','feet','animate','setMourning','takeFootImpact','reach','sit','lookOut','bow','jumpPose','streetGesture','recoverBalance'];
 const snapshot=()=>Object.fromEntries(keys.map(k=>[k,actor[k]]));const original=snapshot(),baseDriver=options.baseDriver;
 let alternate=null,alternateDriver=null,asset=null,loading=false,building=false,pending=false,wanted=false,enabled=false,error=null;
 function restore(state){for(const key of keys)actor[key]=state[key];}
 function request(){wanted=!wanted;pending=true;error=null;if(wanted&&!asset&&!loading){loading=true;Promise.resolve().then(options.load).then(value=>{asset=value;loading=false;}).catch(e=>{error=e;loading=false;pending=false;wanted=enabled;options.notify?.('華健模型未能載入，請再試');});}return wanted?'已接收 Wahkin98，載入後切換華健':'已接收 Wahkin98，返回媽媽';}
 function apply(next){const from=actor.hand,to=(next?alternate:original).hand;if(from!==to)for(const child of [...from.children])to.add(child);
  actor.setMourning?.(false);restore(next?alternate:original);original.heroSkin.visible=!next;alternate.heroSkin.visible=next;baseDriver.disabled=next;alternateDriver.disabled=!next;enabled=next;pending=false;actor.propHeld=next;
  actor.setMourning?.(options.mourning());options.changed?.(next);options.notify?.(next?'Wahkin98：華健已取代媽媽 · 再輸入可還原':'已還原媽媽');}
 function update(){if(!pending||loading||building||!options.safe())return;
  if(wanted===enabled){pending=false;return;}
  if(wanted&&!alternate){if(!asset)return;building=true;const children=new Set(actor.root.children);options.beforeBuild?.();Promise.resolve().then(()=>options.build(asset)).then(driver=>{
    alternate=snapshot();alternateDriver=driver;alternateDriver.disabled=true;alternate.heroSkin.visible=false;restore(original);original.heroSkin.visible=true;actor.setMourning?.(options.mourning());building=false;
  }).catch(e=>{error=e;for(const child of [...actor.root.children])if(!children.has(child))actor.root.remove(child);restore(original);original.heroSkin.visible=true;building=false;pending=false;wanted=enabled;options.notify?.('角色切換未完成，已保留媽媽');});return;}
  apply(wanted);
 }
 return{request,update,get wanted(){return wanted;},get enabled(){return enabled;},get busy(){return loading||building;},get error(){return error;}};
};
window.DreamCheatConsoleV31=function(game,hooks){
 const ua=navigator.userAgent??'',mobile=/Android|iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||navigator.userAgentData?.mobile===true;
 if(mobile)return{enabled:false,isOpen:false};
 const form=document.createElement('form');form.className='cheat-console-v31';form.hidden=true;form.setAttribute('aria-label','Game cheat code');
 const title=document.createElement('label');title.textContent='輸入暗號 · Cheat code';const input=document.createElement('input');input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=32;input.setAttribute('aria-label','Cheat code');title.append(input);
 const submit=document.createElement('button');submit.type='submit';submit.textContent='套用 · Enter';const close=document.createElement('button');close.type='button';close.textContent='關閉 · Esc';const status=document.createElement('p');status.textContent='WAHKIN98 · MINGTAK98 · 再輸入可還原';form.append(title,submit,close,status);game.append(form);
 function hide(){form.hidden=true;input.blur();hooks.onClose?.();}
 close.onclick=hide;form.onsubmit=e=>{e.preventDefault();const message=hooks.execute(input.value);if(message){hide();}else status.textContent='請檢查暗號，並先開始遊戲';};
 window.addEventListener('keydown',e=>{if(!form.hidden&&(e.code==='Escape'||e.code==='Backquote')){e.preventDefault();e.stopImmediatePropagation();hide();return;}
  if(e.code!=='Backquote'||e.repeat||e.target.closest?.('input,textarea,[contenteditable]'))return;e.preventDefault();e.stopImmediatePropagation();hooks.onOpen?.();form.hidden=false;input.value='';status.textContent='WAHKIN98 · MINGTAK98 · 再輸入可還原';input.focus();},true);
 return{enabled:true,get isOpen(){return!form.hidden;},close:hide};
};
