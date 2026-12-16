/* SPDX-License-Identifier: MIT — Original synthesized glass-and-paper sounds; no audio assets. */
'use strict';
window.Sound = (() => {
  let context,enabled=false;
  function start(){if(!context)context=new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{});}
  function note(frequency,time,duration,volume=.08,type='sine') {
    const oscillator=context.createOscillator(),amp=context.createGain();
    oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,time);
    amp.gain.setValueAtTime(.0001,time);amp.gain.exponentialRampToValueAtTime(volume,time+.015);amp.gain.exponentialRampToValueAtTime(.0001,time+duration);
    oscillator.connect(amp);amp.connect(context.destination);oscillator.start(time);oscillator.stop(time+duration+.04);
  }
  function play(kind,index=0) {
    if(!enabled)return;
    try{start();const t=context.currentTime;
      if(kind==='find'){const base=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51,1567.98][index%9];note(base,t,.46,.09);note(base*1.5,t+.09,.55,.045);note(base*2,t+.17,.6,.025);}
      if(kind==='hint'){note(659.25,t,.5,.045);note(880,t+.15,.6,.04);}
      if(kind==='miss'){note(174.61,t,.15,.04,'triangle');note(164.81,t+.07,.18,.025,'triangle');}
      if(kind==='complete')[523.25,659.25,783.99,1046.5,1318.51].forEach((f,i)=>note(f,t+i*.13,.85,.065));
      if(kind==='travel'){note(392,t,.4,.03);note(523.25,t+.1,.5,.04);}
    }catch{enabled=false;}
  }
  return {toggle(){enabled=!enabled;if(enabled)try{start();play('hint');}catch{enabled=false;}return enabled;},play,get enabled(){return enabled;}};
})();
