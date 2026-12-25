/* One dismissible inspection window for the street props. */
window.DreamTicketViewV24=function(T,game,car,onClose){
  const panel=document.createElement('dialog');
  panel.className='examine-window';
  panel.setAttribute('aria-labelledby','examine-title');
  panel.innerHTML='<header><strong id="examine-title"></strong><button type="button" data-close>關閉 · Close</button></header><section></section><footer></footer>';
  game.append(panel);
  const title=panel.querySelector('strong'),body=panel.querySelector('section'),footer=panel.querySelector('footer');
  const closeButton=panel.querySelector('[data-close]');
  function close(){if(panel.open)panel.close();}
  closeButton.onclick=close;
  panel.addEventListener('close',()=>{
    car.details?.setTicketView(false);
    car.details?.setInspection(false);
    onClose();
  });
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  });
  panel.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();close();}
    e.stopPropagation();
  });
  function page(heading,description,actions=[]){
    title.textContent=heading;
    body.replaceChildren();
    body.textContent=description;
    footer.replaceChildren();
    for(const [label,run] of actions){
      const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=run;footer.append(button);
    }
    if(!panel.open)panel.showModal();
    closeButton.focus({preventScroll:true});
  }
  function open(index=0){
    if(!car.tickets[index])return;
    car.details.setInspection(false);car.details.setTicketView(true);
    page('違例泊車通知 · Parking notice','',car.tickets.map((_,i)=>['告票 '+(i+1),()=>open(i)]));
    const paper=document.createElement('img');paper.alt='違例泊車通知 '+(index+1);
    paper.src=car.tickets[index].material.map.image.toDataURL();body.append(paper);
  }
  return {open,page,close,get isOpen(){return panel.open;}};
};
