/* One simulation clock drives both signal heads and crossing permissions. */
window.DreamCrossingV33=function(){
  let elapsed=0;
  const green=12,amber=15,walkEnd=25,cycle=30,x=18.55;
  function update(dt,people){
    const occupied=people.some(p=>Math.abs(p.x-x)<1.45&&p.z>3.38&&p.z<11.55);
    elapsed+=dt;
    if(elapsed>=cycle)elapsed=occupied?cycle:elapsed%cycle;
  }
  function vehicle(){return elapsed<green?2:elapsed<amber?1:0;}
  function walk(){return elapsed>=amber+1.2&&elapsed<walkEnd;}
  return {x,update,vehicle,walk,reset(){elapsed=0;},flashing(){return elapsed>=walkEnd&&elapsed<cycle;}};
};
