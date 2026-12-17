/* Sonidos y música 100% generados en el navegador (sin archivos, libres de derechos). Nada suena sin que el usuario lo active. */
(function(root){
'use strict';
let ctx,master,mus,filt,timer,noiseSrc;
const A={on:true,vol:.7,playing:null,authorized:false};
try{const s=JSON.parse(localStorage.getItem('kooki-audio')||'{}');if(s.on===false)A.on=false;if(s.vol!=null)A.vol=s.vol;}catch(e){}
const save=()=>{try{localStorage.setItem('kooki-audio',JSON.stringify({on:A.on,vol:A.vol}));}catch(e){}};
function init(){if(!ctx){const C=root.AudioContext||root.webkitAudioContext;if(!C)return false;ctx=new C();master=ctx.createGain();master.gain.value=A.vol;master.connect(ctx.destination);
 filt=ctx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=1800;mus=ctx.createGain();mus.gain.value=.55;mus.connect(filt);filt.connect(master);}
 if(ctx.state==='suspended')ctx.resume();return true;}
function tone(f,t,d,v,type,dest,att){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.value=f;att=att||.02;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+d+.05);}
A.sfx=n=>{if(!A.on||!init())return;const t=ctx.currentTime;
 const seq=(fs,gap,d,v)=>fs.forEach((f,i)=>tone(f,t+i*gap,d,v));
 switch(n){case'pop':seq([660,880],.07,.14,.12);break;case'munch':seq([180,150,190,140],.13,.1,.12);break;
  case'happy':seq([784,988,1175],.09,.35,.1);break;case'purr':seq([220,233,220,233,220],.08,.12,.07);break;
  case'level':seq([523,659,784,1047,1319,1568],.12,.7,.11);break;case'sleep':seq([392,330,262],.3,1.1,.08);break;
  case'sad':seq([392,349,294,262],.35,1.2,.09);break;case'back':seq([262,330,392,523,659,784],.2,1.2,.1);break;
  case'bubble':seq([900,1200,1000],.06,.12,.07);break;default:tone(500,t,.1,.08);}};
function stopLoop(){clearInterval(timer);timer=null;if(noiseSrc){try{noiseSrc.stop();}catch(e){}noiseSrc=null;}}
const P={
 nubes(){const ch=[[220,262,330],[175,220,262],[196,247,294],[165,196,247]];let i=0;const go=()=>{const t=ctx.currentTime;ch[i++%4].forEach(f=>{tone(f,t,7,.06,'sine',mus,1.8);tone(f*2,t+.3,6,.02,'sine',mus,2);});};go();timer=setInterval(go,6000);},
 cajita(){const n=[523,587,659,784,880,1047];const go=()=>{const t=ctx.currentTime,f=n[Math.floor(Math.random()*n.length)];tone(f,t,2.2,.07,'sine',mus);tone(f*2,t,1.2,.025,'sine',mus);if(Math.random()<.4)tone(n[Math.floor(Math.random()*n.length)],t+.35,2,.05,'sine',mus);};go();timer=setInterval(go,900);},
 lluvia(){const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.5;
  noiseSrc=ctx.createBufferSource();noiseSrc.buffer=b;noiseSrc.loop=true;const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2600;bp.Q.value=.5;const g=ctx.createGain();g.gain.value=.16;
  noiseSrc.connect(bp);bp.connect(g);g.connect(mus);noiseSrc.start();timer=setInterval(()=>{if(Math.random()<.5)tone(1400+Math.random()*900,ctx.currentTime,.25,.02,'sine',mus);},1200);},
 triste(){const n=[294,262,220,196];let i=0;const go=()=>{const t=ctx.currentTime,f=n[i++%4];tone(f,t,5,.07,'sine',mus,1.2);tone(f/2,t,5,.05,'sine',mus,1.2);};go();timer=setInterval(go,4800);}};
A.play=name=>{if(!A.on||!init())return false;stopLoop();A.playing=name;A.authorized=true;P[name]();return true;};
A.stop=()=>{stopLoop();A.playing=null;};
A.event=name=>{if(!A.on||!A.authorized||!init())return;stopLoop();A.playing=name;P[name]();};
A.setVol=v=>{A.vol=v;if(master)master.gain.value=v;save();};
A.setOn=b=>{A.on=b;if(!b)A.stop();save();};
root.Sound=A;
})(window);
