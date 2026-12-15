(()=>{
'use strict';
const C=window.CONFIG,NAME=C.name,S=C.systems;
const $=i=>document.getElementById(i),TAU=Math.PI*2,rnd=Math.random,mod=(a,n)=>((a%n)+n)%n;
const cv=$('space'),ctx=cv.getContext('2d'),song=$('song'),msg=$('message');
let W,H,D,time=0,focus=0,allMode=true,zoomMul=1,toastT,noteT,typeTok=0,musicOn=false,fadeT,letterOpen=false;
const cam={x:0,y:0,z:.1},tgt={x:0,y:0,z:.1},tilt={x:0,y:0,tx:0,ty:0};
let found=new Set();
try{found=new Set(JSON.parse(localStorage.getItem('uni-found')||'[]'))}catch(e){}
const save=()=>{try{localStorage.setItem('uni-found',JSON.stringify([...found]))}catch(e){}};
const total=S.reduce((a,s)=>a+s.messages.length,0);
const beat=t=>{const p=t%1.15;return Math.exp(-Math.pow((p-.08)*10,2))+.6*Math.exp(-Math.pow((p-.36)*10,2))};

/* ---------- construcción del mundo ---------- */
function nebula(s){
 const c=document.createElement('canvas');c.width=c.height=720;const g=c.getContext('2d');
 for(let i=0;i<14;i++){const x=160+rnd()*400,y=160+rnd()*400,r=90+rnd()*190,col=i%3?s.color:s.alt,gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,col+'40');gr.addColorStop(.5,col+'14');gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(0,0,720,720);}
 return c;
}
S.forEach((s,i)=>{
 s.x=i*1550;s.y=Math.sin(i*1.55)*440;s.neb=nebula(s);
 s.planets=s.messages.map((text,j)=>({key:i+'-'+j,idx:j,text,r:(i==4?190:125)+j*(i==4?70:65),size:9+rnd()*8,speed:(.28+rnd()*.25)*(rnd()<.5?-1:1),phase:rnd()*TAU,color:`hsl(${(i*63+j*43+rnd()*25)%360},78%,70%)`,ring:j==2}));
 s.done=()=>s.planets.every(p=>found.has(p.key));
});
const layers=[[.04,180],[.1,120],[.22,70]].map(([par,n],li)=>({par,stars:Array.from({length:n},()=>({x:rnd(),y:rnd(),r:(.3+rnd()*1.1)*(1+li*.35),ph:rnd()*TAU,sp:.5+rnd()*1.6,c:rnd()<.2?'#ffd9ed':rnd()<.3?'#cde7ff':'#fff'}))}));
const flies=Array.from({length:38},()=>({x:rnd(),y:rnd(),sp:.2+rnd()*.5,ph:rnd()*TAU,r:.8+rnd()*1.6}));
const heartPts=Array.from({length:430},()=>{const u=rnd()*TAU,f=rnd()<.55?1:Math.sqrt(rnd())*.92;return{x:16*Math.pow(Math.sin(u),3)*f,y:-(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))*f,s:.6+rnd()*1.6,ph:rnd()*TAU,c:rnd()<.22?'#ffd49b':'#ff6f9c'}});
const shooting=[];let P=[],hits=[];

/* ---------- cámara y pantalla ---------- */
const allZoom=()=>Math.min(W/7600,.14);
const fitZoom=()=>Math.min(1.1,Math.min(W,H*1.3)/(focus==4?860:640))*zoomMul;
const zoomFor=()=>allMode?allZoom():fitZoom();
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D|0;cv.height=H*D|0;ctx.setTransform(D,0,0,D,0,0);tgt.z=zoomFor();}
addEventListener('resize',resize,{passive:true});
const sx=x=>(x-cam.x)*cam.z+W/2,sy=y=>(y-cam.y)*cam.z+H/2;

/* ---------- utilidades de dibujo ---------- */
function glow(x,y,r,col,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.globalAlpha=1;}
function heart(x,y,s,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();ctx.moveTo(0,s*.3);ctx.bezierCurveTo(-s*1.2,-s*.45,-s*.6,-s*1.2,0,-s*.55);ctx.bezierCurveTo(s*.6,-s*1.2,s*1.2,-s*.45,0,s*.3);ctx.fill();ctx.restore();}
function burst(x,y,c,n,sp=2.6){for(let i=0;i<n;i++){const a=rnd()*TAU,v=.6+rnd()*sp;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,life:1,s:3+rnd()*6,c,rot:rnd()*TAU,vr:(rnd()-.5)*.1});}}

/* ---------- bucle principal ---------- */
function frame(ms){
 time=ms/1000;
 cam.x+=(tgt.x-cam.x)*.05;cam.y+=(tgt.y-cam.y)*.05;cam.z+=(tgt.z-cam.z)*.05;
 tilt.x+=(tilt.tx-tilt.x)*.05;tilt.y+=(tilt.ty-tilt.y)*.05;
 const b=beat(time),z=cam.z,far=z<.34;
 ctx.fillStyle='#050310';ctx.fillRect(0,0,W,H);
 const big=Math.max(W,H);
 glow(W*(.3+.1*Math.sin(time*.07)),H*.35,big*.7,'#3a1450',.4);glow(W*(.75+.08*Math.cos(time*.05)),H*.8,big*.6,'#102a55',.34);
 layers.forEach(l=>{const ox=-cam.x*l.par*.6-tilt.x*l.par*260,oy=-cam.y*l.par*.6-tilt.y*l.par*260;
  l.stars.forEach(st=>{ctx.globalAlpha=(.3+.7*Math.abs(Math.sin(time*st.sp+st.ph)))*(.5+l.par*2);ctx.fillStyle=st.c;ctx.beginPath();ctx.arc(mod(st.x*W+ox,W),mod(st.y*H+oy,H),st.r,0,TAU);ctx.fill();});});
 ctx.globalAlpha=1;
 if(rnd()<.008)shooting.push({x:rnd()*W,y:rnd()*H*.5,life:1});
 for(let i=shooting.length-1;i>=0;i--){const q=shooting[i];q.x+=13;q.y+=5.5;q.life-=.022;const g=ctx.createLinearGradient(q.x,q.y,q.x-90,q.y-38);g.addColorStop(0,`rgba(255,255,255,${Math.max(0,q.life)})`);g.addColorStop(1,'transparent');ctx.strokeStyle=g;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x-90,q.y-38);ctx.stroke();if(q.life<=0)shooting.splice(i,1);}
 hits=[];
 S.forEach((s,i)=>{
  const X=sx(s.x),Y=sy(s.y),k=Math.max(z,.1)*3.4,m=360*k;
  if(X<-m||X>W+m||Y<-m||Y>H+m)return;
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9;ctx.drawImage(s.neb,X-360*k,Y-360*k,720*k,720*k);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  const pulse=1+.055*Math.sin(time*2+i),isFocus=!allMode&&focus===i;
  if(!far)s.planets.forEach(p=>{ctx.strokeStyle='#ffffff1c';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(X,Y,p.r*z,p.r*z*.55,0,0,TAU);ctx.stroke();});
  if(i==4){
   const sc=(far?2.6:4.2*(1+.08*b))*z;glow(X,Y,Math.max(40,sc*34),'#ff557f',.5+.2*b);
   heartPts.forEach(h=>{ctx.globalAlpha=(.4+.55*Math.abs(Math.sin(time*1.5+h.ph)))*Math.min(1,.5+b*.4);ctx.fillStyle=h.c;ctx.beginPath();ctx.arc(X+h.x*sc,Y+h.y*sc,Math.max(.9,h.s*Math.max(z,.5)*.8),0,TAU);ctx.fill();});ctx.globalAlpha=1;
   if(!far){glow(X,Y,95*z,'#2a0820',.45);ctx.textAlign='center';ctx.fillStyle='#fff';ctx.shadowColor='#ff557f';ctx.shadowBlur=22;ctx.font=`${Math.max(30,58*z)}px "Great Vibes",cursive`;ctx.fillText('Te amo',X,Y+6*z);ctx.font=`italic ${Math.max(16,26*z)}px "Cormorant Garamond",Georgia,serif`;ctx.fillText(NAME,X,Y+44*z);ctx.shadowBlur=0;}
  }else{
   glow(X,Y,175*z*pulse,s.color,.75);
   ctx.strokeStyle=s.color;ctx.lineWidth=Math.max(1,1.5*z);
   for(let r=0;r<18;r++){const a=r/18*TAU+time*.1*(i%2?-1:1),l=(46+16*Math.sin(time*2+r*2))*z;ctx.globalAlpha=.16+.14*Math.sin(time*2+r);ctx.beginPath();ctx.moveTo(X+Math.cos(a)*24*z,Y+Math.sin(a)*24*z);ctx.lineTo(X+Math.cos(a)*l+Math.cos(a)*14*z,Y+Math.sin(a)*l+Math.sin(a)*14*z);ctx.stroke();}
   ctx.globalAlpha=1;glow(X,Y,52*z*pulse,'#fff',.95);
   const g=ctx.createRadialGradient(X,Y,0,X,Y,20*z);g.addColorStop(0,'#fff');g.addColorStop(1,s.color);ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y,20*z*pulse,0,TAU);ctx.fill();
  }
  if(far){ctx.fillStyle=s.done()?'#ffd49b':s.color;ctx.font='italic 16px "Cormorant Garamond",Georgia,serif';ctx.textAlign='center';ctx.fillText((s.done()?'♥ ':'')+s.name,X,Y+70*Math.max(z,.12)+14);}
  if(far&&z<.09)return;
  const pos=s.planets.map(p=>{const a=time*p.speed+p.phase;return[X+Math.cos(a)*p.r*z,Y+Math.sin(a)*p.r*z*.55]});
  if(isFocus){const f=s.planets.filter(p=>found.has(p.key));if(f.length>1){ctx.strokeStyle='#ffd49b99';ctx.lineWidth=1.3;ctx.setLineDash([4,7]);ctx.beginPath();f.forEach((p,n)=>{const q=pos[p.idx];n?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});if(s.done())ctx.closePath();ctx.stroke();ctx.setLineDash([]);}}
  s.planets.forEach((p,j)=>{
   const [px,py]=pos[j],r=Math.max(p.size*z,far?1.6:3),got=found.has(p.key);
   if(p.ring){ctx.strokeStyle='#ffe6c8aa';ctx.lineWidth=Math.max(1,2*z);ctx.beginPath();ctx.ellipse(px,py,r*2,r*.65,-.4,0,TAU);ctx.stroke();}
   if(got)glow(px,py,r*3.6,'#ffd49b',.5);
   glow(px,py,r*2.7,p.color,.4);
   const pg=ctx.createRadialGradient(px-r*.35,py-r*.35,0,px,py,r);pg.addColorStop(0,'#fff');pg.addColorStop(.32,p.color);pg.addColorStop(1,'#080513');ctx.fillStyle=pg;ctx.beginPath();ctx.arc(px,py,r,0,TAU);ctx.fill();
   ctx.fillStyle='#ddd';ctx.beginPath();ctx.arc(px+Math.cos(time*2+j)*r*2,py+Math.sin(time*2+j)*r*.9,Math.max(r*.2,1),0,TAU);ctx.fill();
   if(isFocus){
    if(!got){const pr=(time*.7+j*.25)%1;ctx.globalAlpha=(1-pr)*.55;ctx.strokeStyle='#fff';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(px,py,r*(1.5+pr*2.4),0,TAU);ctx.stroke();ctx.globalAlpha=1;}
    else{ctx.fillStyle='#ffd49b';heart(px,py-r-12,7+2*b);}
    hits.push({x:px,y:py,r:Math.max(24,r+14),key:p.key,idx:j,sys:i,text:p.text,color:s.color});
   }
  });
 });
 flies.forEach(f=>{ctx.globalAlpha=.25+.45*Math.abs(Math.sin(time*f.sp*2+f.ph));ctx.fillStyle='#ffe3b0';ctx.beginPath();ctx.arc(mod(f.x*W+Math.sin(time*f.sp+f.ph)*40-tilt.x*50,W),mod(f.y*H-time*8*f.sp+Math.cos(time*f.sp)*20,H),f.r,0,TAU);ctx.fill();});ctx.globalAlpha=1;
 if((!allMode&&focus==4&&rnd()<.05)||(letterOpen&&rnd()<.25))P.push({x:rnd()*W,y:H+10,vx:(rnd()-.5)*.6,vy:-1-rnd()*1.6,life:1.6,s:5+rnd()*10,c:rnd()<.3?'#ffd49b':'#ff5c91',rot:0,vr:(rnd()-.5)*.04,float:1});
 P=P.filter(p=>p.life>0);
 P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(!p.float)p.vy+=.03;p.rot+=p.vr;p.life-=.016;ctx.globalAlpha=Math.max(0,Math.min(1,p.life));ctx.fillStyle=p.c;heart(p.x,p.y,p.s,p.rot);});
 ctx.globalAlpha=1;
 requestAnimationFrame(frame);
}

/* ---------- interfaz ---------- */
function typeInto(n,t,ms){const k=++typeTok;n.textContent='';let i=0;(function step(){if(k!==typeTok)return;n.textContent=t.slice(0,++i);if(i<t.length)setTimeout(step,ms);})();}
function hideMsg(){msg.classList.remove('show');clearTimeout(toastT);}
function note(t){const n=$('note');n.textContent=t;n.classList.add('show');clearTimeout(noteT);noteT=setTimeout(()=>n.classList.remove('show'),3600);}
function updateCount(){
 $('cnum').textContent=found.size;$('ctot').textContent=total;$('count').classList.toggle('full',found.size>=total);
 [...$('dots').children].forEach((d,i)=>d.classList.toggle('done',S[i].done()));
}
function updateUI(){
 [...$('dots').children].forEach((d,i)=>d.classList.toggle('active',!allMode&&i===focus));
 const s=S[focus];document.documentElement.style.setProperty('--accent',allMode?'#ffffff':s.color);
 $('title').textContent=allMode?'Nuestro universo':s.name;
 $('subtitle').textContent=allMode?'cinco sistemas, un solo amor':s.sub+' · para ti, '+NAME;
 hideMsg();
}
function selectSystem(i){allMode=false;focus=mod(i,S.length);tgt.x=S[focus].x;tgt.y=S[focus].y;tgt.z=fitZoom();updateUI();}
function showAll(){allMode=true;tgt.x=S[2].x;tgt.y=0;tgt.z=allZoom();updateUI();}
S.forEach((s,i)=>{const b=document.createElement('button');b.className='dot';b.setAttribute('aria-label',s.name);b.onclick=()=>selectSystem(i);$('dots').appendChild(b);});
$('prev').onclick=()=>selectSystem(focus-1);$('next').onclick=()=>selectSystem(focus+1);$('all').onclick=showAll;

function reveal(h){
 const wasDone=S[h.sys].done();found.add(h.key);save();
 msg.style.setProperty('--c',h.color);
 $('msgMeta').textContent=S[h.sys].name+' · mensaje '+(h.idx+1)+' de '+S[h.sys].messages.length;
 typeInto($('msgText'),'“'+h.text+'”',30);msg.classList.add('show');
 clearTimeout(toastT);toastT=setTimeout(hideMsg,7500);
 $('hint').classList.add('gone');
 burst(h.x,h.y,h.color,22);updateCount();
 if(!wasDone&&S[h.sys].done()){setTimeout(()=>{note('Completaste '+S[h.sys].name+' ♥');burst(W/2,H/2,'#ffd49b',40,4);},1200);}
 if(found.size>=total&&!reveal.opened){reveal.opened=1;setTimeout(openLetter,5200);}
}
function openLetter(){
 letterOpen=true;hideMsg();$('letterTitle').textContent=C.letterTitle;
 if(C.since){const d=Math.floor((Date.now()-new Date(C.since))/864e5);if(d>0)$('days').textContent='Llevamos '+d+' días de historia ♥';}
 const t=C.letter.replace(/\{name\}/g,NAME),box=$('letterText');
 $('letter').classList.add('open');typeInto(box,t,26);box.onclick=()=>{typeTok++;box.textContent=t;};
}
$('closeLetter').onclick=()=>{typeTok++;letterOpen=false;$('letter').classList.remove('open');};
$('count').onclick=()=>{found.size>=total?openLetter():note('Te faltan '+(total-found.size)+' mensajes por descubrir ✦');};

/* ---------- entrada del usuario ---------- */
let ptr=null,moved=0;
cv.addEventListener('pointerdown',e=>{ptr={x:e.clientX,y:e.clientY};moved=0;cv.setPointerCapture(e.pointerId);cv.classList.add('drag');});
cv.addEventListener('pointermove',e=>{
 tilt.tx=e.clientX/W-.5;tilt.ty=e.clientY/H-.5;if(!ptr)return;
 const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;moved+=Math.abs(dx)+Math.abs(dy);
 if(moved>6){cam.x-=dx/Math.max(cam.z,.04);cam.y-=dy/Math.max(cam.z,.04);tgt.x=cam.x;tgt.y=cam.y;}
 ptr={x:e.clientX,y:e.clientY};
});
cv.addEventListener('pointerup',e=>{
 cv.classList.remove('drag');
 if(ptr&&moved<10){
  let best=null,dist=1e9;hits.forEach(h=>{const d=Math.hypot(h.x-e.clientX,h.y-e.clientY);if(d<h.r&&d<dist){best=h;dist=d;}});
  if(best)reveal(best);
  else if(allMode){let n=-1,nd=1e9;S.forEach((s,i)=>{const d=Math.hypot(sx(s.x)-e.clientX,sy(s.y)-e.clientY);if(d<nd){nd=d;n=i;}});if(nd<110)selectSystem(n);else burst(e.clientX,e.clientY,'#ff9cc4',6);}
  else burst(e.clientX,e.clientY,'#ff9cc4',6);
 }
 ptr=null;
});
cv.addEventListener('pointercancel',()=>{ptr=null;cv.classList.remove('drag');});
cv.addEventListener('wheel',e=>{e.preventDefault();zoomMul=Math.min(1.8,Math.max(.6,zoomMul*(e.deltaY<0?1.08:.93)));if(!allMode)tgt.z=fitZoom();},{passive:false});
addEventListener('keydown',e=>{if(e.key==='ArrowRight')selectSystem(focus+1);if(e.key==='ArrowLeft')selectSystem(focus-1);if(e.key==='Escape'){letterOpen?$('closeLetter').click():showAll();}});

/* ---------- música: FVM/te_amo ---------- */
function fade(to,ms=1800){clearInterval(fadeT);const from=song.volume,st=performance.now();fadeT=setInterval(()=>{const k=Math.min(1,(performance.now()-st)/ms);song.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1){clearInterval(fadeT);if(to===0)song.pause();}},50);}
function playMusic(){
 song.volume=0;musicOn=true;$('sound').classList.add('on');
 const p=song.play();
 if(p&&p.catch)p.catch(()=>{musicOn=false;$('sound').classList.remove('on');note('No encuentro la canción: revisa que exista FVM/te_amo.mp3');});
 fade(.85);
}
function stopMusic(){musicOn=false;$('sound').classList.remove('on');fade(0,500);}
$('sound').onclick=()=>musicOn?stopMusic():playMusic();
document.addEventListener('visibilitychange',()=>{if(document.hidden)song.pause();else if(musicOn)song.play().catch(()=>{});});

$('enter').onclick=()=>{
 playMusic();$('intro').classList.add('hidden');setTimeout(()=>$('intro').remove(),1700);
 selectSystem(0);
};

/* ---------- inicio ---------- */
resize();updateCount();
cam.x=tgt.x=S[2].x;cam.y=tgt.y=0;cam.z=tgt.z=allZoom();
showAll();requestAnimationFrame(frame);
})();
