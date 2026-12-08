'use strict';
const Sound=(()=>{
 let ctx,noise,ambient,music,sfx,timer;
 function gain(){const g=ctx.createGain();g.connect(ctx.destination);return g;}
 function tone(hz,duration,volume,bus,delay=0,type='sine'){const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay;o.type=type;o.frequency.value=hz;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.018);v.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(v);v.connect(bus);o.start(t);o.stop(t+duration+.02);}
 async function enable(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();ambient=gain();music=gain();sfx=gain();const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){last=.92*last+.08*(Math.random()*2-1);d[i]=last*2;}noise=ctx.createBufferSource();noise.buffer=b;noise.loop=true;noise.connect(ambient);noise.start();let k=0;timer=setInterval(()=>{if(ctx.state==='running'&&!document.hidden){tone([174.61,220,261.63,196,233.08,293.66][k++%6],2.9,.055,music);if(k%2===0)tone(1200,.035,.022,ambient);}},1800);}await ctx.resume();levels();}
 function levels(){if(!ctx)return;for(const [b,key] of [[ambient,'ambient'],[music,'music'],[sfx,'effects']])b.gain.setTargetAtTime(prefs.sound?prefs[key]/100:0,ctx.currentTime,.05);}
 function play(name){if(!ctx||!prefs.sound)return;const notes=name==='award'?[392,494,587,784]:name==='page'?[270,230]:[640];notes.forEach((n,i)=>tone(n,name==='award'?.38:.07,.075,sfx,i*.095));}
 return {enable,levels,play};
})();
