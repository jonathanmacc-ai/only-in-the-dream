/* Tunable forward jump, shared by keyboard and touch. Units: metres / seconds. */
window.DreamJumpV28=function(T,options={}){
 const tune={gravity:9.81,walkLift:3.35,runLift:3.50,walkForward:1.80,runForward:2.75,maxForward:3.8,airSteer:.9,...options};
 function launch(velocity,wish,running){const moving=wish.lengthSq()>.001||velocity.lengthSq()>.04;
  const direction=(wish.lengthSq()>.001?wish:velocity).clone().normalize();
  const pace=moving?T.MathUtils.clamp(Math.max(velocity.length(),running?tune.runForward:tune.walkForward),0,tune.maxForward):0;
  return{horizontal:direction.multiplyScalar(pace),vertical:running?tune.runLift:tune.walkLift};}
 function steer(velocity,wish,dt){if(wish.lengthSq()<.001)return;const pace=velocity.length();if(pace<.01)return;
  const target=wish.clone().normalize().multiplyScalar(pace);velocity.lerp(target,1-Math.exp(-dt*tune.airSteer));if(velocity.lengthSq()>.0001)velocity.setLength(pace);}
 return{tune,launch,steer};
};
