(()=>{
'use strict';
const C=window.CONFIG,N=C.dias.length,NAME=C.nombre;
const $=i=>document.getElementById(i),TAU=Math.PI*2,rnd=Math.random;
const qs=new URLSearchParams(location.search),fake=qs.get('fecha')||C.fechaPrueba;
const KEY=fake?'adviento-prueba':'adviento-abiertas';
if(qs.get('reset')){try{localStorage.removeItem(KEY)}catch(e){}}
let opened=new Set();try{opened=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...opened]))}catch(e){}};

/* ---------- fechas ---------- */
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const startD=parse(C.inicio);
const today=()=>{const d=fake?parse(fake):new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const dayN=()=>Math.round((today()-startD)/864e5)+1;
const dateOf=n=>new Date(startD.getFullYear(),startD.getMonth(),startD.getDate()+n-1);
const fmt=d=>d.toLocaleDateString('es-MX',{day:'numeric',month:'long'});
const dias=n=>n+(n===1?' día':' días');
const pad=n=>String(n).padStart(2,'0');

/* ---------- estado ---------- */
const cv=$('scene'),ctx=cv.getContext('2d'),bg=$('song-bg');
let W,H,D,time=0,mode='cal',sky,ground,gifts=[],cardN=0,pendingFinale=false,fin=null,typeTok=0,noteT,musicOn=false,fadeT,dedAudio=null;
const PAL=['#d8344f','#27a56f','#4aa3e8','#b86cf0','#ffb347'];
const stars=Array.from({length:130},()=>({x:rnd(),y:rnd()*.6,r:.4+rnd()*1.2,ph:rnd()*TAU,sp:.6+rnd()*1.8}));
const flakes=Array.from({length:170},()=>({x:rnd(),y:rnd(),r:.8+rnd()*2.4,vy:.25+rnd()*.7,ph:rnd()*TAU}));
const pines=Array.from({length:30},()=>({x:rnd(),s:.6+rnd()*.7}));
let sparks=[];
const fr=a=>{const x=Math.sin(a*127.1)*43758.5453;return x-Math.floor(x)};

/* ---------- utilidades ---------- */
function glow(x,y,r,c,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.globalAlpha=1;}
function star(x,y,r,fill){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
function firework(x,y,c){const cols=c?[c,'#fff4df']:['#ffd36b','#ff5d73','#6fd0ff','#fff4df','#b86cf0'];for(let i=0;i<70;i++){const a=rnd()*TAU,v=1+rnd()*3.4;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,c:cols[i%cols.length],r:1+rnd()*1.8});}}
function typeInto(n,t,ms){const k=++typeTok;n.textContent='';let i=0;(function s(){if(k!==typeTok)return;n.textContent=t.slice(0,++i);if(i<t.length)setTimeout(s,ms);})();}
function note(t){const n=$('note');n.textContent=t;n.classList.add('show');clearTimeout(noteT);noteT=setTimeout(()=>n.classList.remove('show'),3800);}

/* ---------- calendario (puertas) ---------- */
const grid=$('grid');
C.dias.forEach((d,i)=>{const n=i+1,b=document.createElement('button');b.className='orn c'+(i%4)+(d.especial?' gold':'');b.innerHTML='<span class="cap"></span><span class="ball"><i>'+n+'</i></span>';b.onclick=()=>tap(n,b);grid.appendChild(b);});
function refresh(){
 const t=dayN();
 [...grid.children].forEach((b,i)=>{const n=i+1,o=opened.has(n);b.classList.toggle('open',o);b.classList.toggle('today',n===t&&!o);b.classList.toggle('locked',n>t);
  b.setAttribute('aria-label','Puerta '+n+', '+fmt(dateOf(n))+(o?', abierta':n>t?', bloqueada':''));});
 head();
}
function head(){
 const t=dayN();let s;
 if(mode==='tree'){$('title').textContent='Nuestro árbol';s=opened.size+' de '+N+' regalos bajo el árbol';}
 else{$('title').textContent='Calendario de Adviento';
  s=t<1?'Empieza el '+fmt(startD)+' · faltan '+dias(1-t):t>N?'Ya llegaron los Reyes ♥':t===N?'Hoy es Día de Reyes ♥':'Hoy se abre la puerta '+t+' · faltan '+dias(N-t)+' para Reyes';}
 $('sub').textContent=s;
}
function tap(n,b){
 const t=dayN();
 if(n>t){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');note('Esta puerta se abre el '+fmt(dateOf(n))+' ♥');return;}
 if(!opened.has(n)&&!C.atrasados&&n<t){note('Esa puerta ya pasó ♥');return;}
 const fresh=!opened.has(n);opened.add(n);save();refresh();layout();showCard(n,fresh);
}

/* ---------- tarjeta del día ---------- */
let mediaTok=0;
function loadMedia(n,d){
 const im=$('cardImg'),v=$('cardVid'),tk=++mediaTok,base='img/dia'+pad(n)+'.';
 v.pause();v.hidden=true;im.hidden=true;
 const vids=d.video?[d.video]:['mp4','webm','mov','m4v'].map(x=>base+x),imgs=d.foto?[d.foto]:['jpg','jpeg','png','webp'].map(x=>base+x);
 let a=0,b=0;
 v.onloadedmetadata=()=>{if(tk!==mediaTok)return;v.hidden=false;im.hidden=true;ded.pause();};
 v.onerror=()=>{if(tk!==mediaTok)return;a++;if(a<vids.length)v.src=vids[a];};
 im.onload=()=>{if(tk===mediaTok&&v.hidden)im.hidden=false;};
 im.onerror=()=>{if(tk!==mediaTok)return;b++;if(b<imgs.length)im.src=imgs[b];else im.hidden=true;};
 v.src=vids[0];im.src=imgs[0];
}
function showCard(n,fresh){
 const d=C.dias[n-1];cardN=n;
 $('cardDay').textContent='Día '+n+' · '+fmt(dateOf(n));
 $('cardBox').classList.toggle('gold',!!d.especial);
 loadMedia(n,d);typeInto($('cardText'),d.msg,24);
 $('songT').textContent=d.titulo+' — '+d.artista;$('songD').textContent=d.dedica||'';
 $('song').hidden=!d.titulo;setupPlayer(n,d);
 $('card').classList.add('open');
 pendingFinale=fresh&&n===N;
 if(fresh&&d.especial)firework(innerWidth/2,innerHeight*.3,'#ffd36b');
}
const vid=$('cardVid');vid.onplay=()=>{ded.pause();duck(true);};vid.onpause=()=>{if(ded.paused)duck(false);};
const ded=new Audio();ded.preload='metadata';let playerTok=0,dlDone=false;
const duck=on=>{if(!musicOn)return;if(on)fade(0,800);else{bg.play().catch(()=>{});fade(.85,1600);}};
function stopDed(){ded.pause();}
function setupPlayer(n,d){
 const tok=++playerTok;stopDed();dlDone=false;
 $('player').hidden=true;$('songLink').hidden=!d.link;if(d.link)$('songLink').href=d.link;
 $('pBtn').textContent='▶ Escuchar';$('pBar').firstElementChild.style.width='0';
 const names=d.audio?[d.audio]:['mp3','m4a','ogg','wav'].map(x=>'FVM/canciones/dia'+pad(n)+'.'+x);let k=0;
 const next=()=>{if(tok!==playerTok||k>=names.length)return;ded.src=names[k++];};
 ded.onerror=()=>next();
 ded.onloadedmetadata=()=>{if(tok!==playerTok)return;const f=names[k-1];
  $('player').hidden=false;const dl=$('pDl');dl.href=f;dl.dataset.src=f;dl.dataset.name=d.titulo+' - '+d.artista+'.'+f.split('.').pop();dl.setAttribute('download',dl.dataset.name);
  if(C.reproducirAlAbrir!==false)ded.play().catch(()=>{});};
 next();
}
ded.onplay=()=>{$('pBtn').textContent='❚❚ Pausa';vid.pause();duck(true);};
ded.onpause=()=>{$('pBtn').textContent='▶ Escuchar';if(vid.paused)duck(false);};
ded.onended=()=>{$('pBar').firstElementChild.style.width='0';duck(false);};
ded.ontimeupdate=()=>{$('pBar').firstElementChild.style.width=(ded.duration?ded.currentTime/ded.duration*100:0)+'%';};
$('pBtn').onclick=()=>{if(ded.paused){ded.play().catch(()=>note('No pude reproducir la canción'));if(C.descargarAlEscuchar&&!dlDone){dlDone=true;$('pDl').click();}}else ded.pause();};
$('pDl').onclick=async e=>{
 e.preventDefault();const a=$('pDl'),url=a.dataset.src,name=a.dataset.name;
 if(location.protocol==='file:'){note('Para descargar, abre el calendario publicado en internet (hosting). Desde un archivo local el navegador no lo permite.');return;}
 try{const r=await fetch(url);if(!r.ok)throw 0;const u=URL.createObjectURL(await r.blob()),t=document.createElement('a');t.href=u;t.download=name;document.body.appendChild(t);t.click();t.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);}
 catch(err){window.open(url,'_blank');}
};
$('pBar').onclick=e=>{const r=$('pBar').getBoundingClientRect();if(ded.duration)ded.currentTime=ded.duration*(e.clientX-r.left)/r.width;};
$('cardClose').onclick=()=>{typeTok++;stopDed();vid.pause();$('card').classList.remove('open');if(pendingFinale){pendingFinale=false;setTimeout(startFinale,600);}};

/* ---------- vistas ---------- */
function setMode(m){mode=m;document.body.dataset.mode=m;$('bCal').classList.toggle('on',m==='cal');$('bTree').classList.toggle('on',m==='tree');head();if(m==='tree')layout();}
$('bCal').onclick=()=>setMode('cal');$('bTree').onclick=()=>setMode('tree');

/* ---------- árbol ---------- */
function geo(){const h=Math.min(H*.58,W*1.05);return{h,w:h*.72,cx:W/2,base:H*.8,top:H*.8-h};}
function layout(){
 const g=geo();gifts=[];
 for(let n=1;n<=N;n++){const last=n===N;let s=g.h*(.065+.04*fr(n*3.1)),x=g.cx+(fr(n*7.7)-.5)*g.w*1.55,y=g.base+g.h*(.015+(n%3)*.055+fr(n*1.9)*.02);
  if(last){s=g.h*.17;x=g.cx;y=g.base+g.h*.15;}
  x=Math.max(s,Math.min(W-s,x));gifts.push({n,x,y,s,c:last?'#d9a331':PAL[n%PAL.length]});}
 gifts.sort((a,b)=>a.y-b.y);
}
function drawGift(t,on){
 const{x,y,s}=t,w=s*1.3,l=x-w/2,tp=y-s,last=t.n===N;
 if(!on){ctx.globalAlpha=.22;ctx.strokeStyle='#cfe8ff';ctx.lineWidth=1;ctx.setLineDash([4,4]);ctx.strokeRect(l,tp,w,s);ctx.setLineDash([]);ctx.globalAlpha=1;return;}
 if(last)glow(x,y-s/2,s*1.8,'#ffd36b',.45+.2*Math.sin(time*2));
 ctx.fillStyle=t.c;ctx.fillRect(l,tp,w,s);ctx.fillStyle='#0003';ctx.fillRect(l,tp,w,s*.22);
 ctx.fillStyle=last?'#fff4df':'#ffe9b0';ctx.fillRect(x-w*.07,tp,w*.14,s);ctx.fillRect(l,y-s*.55,w,s*.13);
 ctx.strokeStyle=last?'#fff4df':'#ffe9b0';ctx.lineWidth=Math.max(2,s*.07);ctx.beginPath();ctx.ellipse(x-s*.2,tp-s*.1,s*.2,s*.12,-.5,0,TAU);ctx.stroke();ctx.beginPath();ctx.ellipse(x+s*.2,tp-s*.1,s*.2,s*.12,.5,0,TAU);ctx.stroke();
}
function drawTree(){
 const g=geo(),{h,w,cx,top,base}=g,lit=opened.has(N),boost=fin&&fin.flash>0?fin.flash:0;
 ctx.fillStyle='#3b2412';ctx.fillRect(cx-w*.05,base-h*.12,w*.1,h*.14);
 const ty=[0,.2,.42,.64],by=[.3,.54,.78,.92],ww=[.42,.62,.82,1];
 for(let i=0;i<4;i++){const y0=top+h*ty[i],y1=top+h*by[i],hw=w*ww[i]/2;
  const gr=ctx.createLinearGradient(cx-hw,0,cx+hw,0);gr.addColorStop(0,'#0a3324');gr.addColorStop(.5,'#18613f');gr.addColorStop(1,'#0a3324');
  ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(cx,y0);ctx.quadraticCurveTo(cx+hw*.45,y0+(y1-y0)*.5,cx+hw,y1);ctx.quadraticCurveTo(cx,y1+h*.045,cx-hw,y1);ctx.quadraticCurveTo(cx-hw*.45,y0+(y1-y0)*.5,cx,y0);ctx.fill();
  ctx.strokeStyle='#ffffff40';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+hw,y1);ctx.quadraticCurveTo(cx,y1+h*.045,cx-hw,y1);ctx.stroke();}
 const P=u=>[cx+Math.sin(u*Math.PI*5.2)*w*(.2+.8*u)*.45,top+h*(.1+.78*u)];
 ctx.strokeStyle='#f2c46d88';ctx.lineWidth=1.5;ctx.beginPath();for(let k=0;k<=140;k++){const[x,y]=P(.02+.96*k/140);k?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();
 for(let k=0;k<N;k++){const u=(k+.7)/(N+.4),[x,y]=P(u),on=opened.has(k+1),c=PAL[k%PAL.length];
  if(on){const a=.65+.35*Math.sin(time*3+k);glow(x,y,h*.045,c,a*.7);ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,h*.009,0,TAU);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,h*.014,0,TAU);ctx.globalAlpha=a*.8;ctx.fill();ctx.globalAlpha=1;}
  else{ctx.fillStyle='#2b5a47';ctx.beginPath();ctx.arc(x,y,h*.008,0,TAU);ctx.fill();}}
 const sx=cx,sy=top-h*.02,sr=h*.065;
 if(lit||boost){glow(sx,sy,h*(.26+boost*.3),'#ffd36b',.55+.2*Math.sin(time*2)+boost*.3);ctx.save();ctx.translate(sx,sy);ctx.rotate(time*.15);ctx.strokeStyle='#ffd36b';ctx.lineWidth=1.4;for(let i=0;i<12;i++){ctx.globalAlpha=.25+.2*Math.sin(time*2+i);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-h*(.18+boost*.2));ctx.rotate(TAU/12);ctx.stroke();}ctx.restore();ctx.globalAlpha=1;}
 star(sx,sy,sr,lit?'#ffe38a':'#cfc7a5');
 gifts.forEach(t=>drawGift(t,opened.has(t.n)));
}

/* ---------- final de Reyes ---------- */
function startFinale(){
 setMode('tree');fin={t0:time,flash:0};
 setTimeout(()=>{if(!fin)return;fin.flash=1;const g=geo();firework(g.cx,g.top,'#ffd36b');},2400);
 setTimeout(()=>{$('final').classList.add('open');typeInto($('finalText'),C.cartaFinal.replace(/\{nombre\}/g,NAME),26);},5600);
}
$('finalClose').onclick=()=>{typeTok++;$('final').classList.remove('open');};
function comets(){
 const g=geo(),t=time-fin.t0,p=Math.min(1,t/2.4),e=p*p*(3-2*p),tx=g.cx,ty=g.top-g.h*.02;
 [[-30,H*.1,'Melchor'],[W+30,H*.1,'Gaspar'],[g.cx,-30,'Baltasar']].forEach(([x0,y0,name])=>{
  const at=q=>{const k=q*q*(3-2*q);return[x0+(tx-x0)*k,y0+(ty-y0)*k]},[x,y]=at(p),[x2,y2]=at(Math.max(0,p-.18));
  if(p>=1)return;const gr=ctx.createLinearGradient(x,y,x2,y2);gr.addColorStop(0,'#fff4df');gr.addColorStop(1,'transparent');
  ctx.strokeStyle=gr;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();glow(x,y,22,'#ffd36b',.9);star(x,y,9,'#fff4df');
  ctx.fillStyle='#fff4df';ctx.globalAlpha=.8;ctx.font='italic 15px Fraunces,Georgia,serif';ctx.textAlign='center';ctx.fillText(name,x,y-16);ctx.globalAlpha=1;});
}

/* ---------- escena ---------- */
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D|0;cv.height=H*D|0;ctx.setTransform(D,0,0,D,0,0);
 sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#030818');sky.addColorStop(.55,'#0b2147');sky.addColorStop(1,'#1c4468');
 ground=ctx.createLinearGradient(0,H*.74,0,H);ground.addColorStop(0,'#c9ddf5');ground.addColorStop(1,'#4a6a96');layout();}
addEventListener('resize',resize,{passive:true});
function hill(y,a,f,p,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=12)ctx.lineTo(x,y+Math.sin(x*f+p)*a);ctx.lineTo(W,H);ctx.fill();}
function frame(ms){
 time=ms/1000;
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 stars.forEach(s=>{ctx.globalAlpha=.3+.7*Math.abs(Math.sin(time*s.sp+s.ph));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r,0,TAU);ctx.fill();});ctx.globalAlpha=1;
 const mr=Math.min(W,H)*.032;glow(W*.84,H*.2,mr*7,'#cfe6ff',.2);ctx.fillStyle='#f6f9ff';ctx.beginPath();ctx.arc(W*.84,H*.2,mr,0,TAU);ctx.fill();
 const fy=H*.68,fa=H*.025,ff=.006;hill(fy,fa,ff,1,'#16365e');
 ctx.fillStyle='#0a2a2e';pines.forEach(p=>{const x=p.x*W,y=fy+Math.sin(x*ff+1)*fa,s=p.s*H*.075;ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x+s*.34,y-s*.35);ctx.lineTo(x-s*.34,y-s*.35);ctx.fill();ctx.beginPath();ctx.moveTo(x,y-s*.7);ctx.lineTo(x+s*.42,y);ctx.lineTo(x-s*.42,y);ctx.fill();});
 hill(H*.74,H*.02,.004,3,'#8fb0d8');
 ctx.fillStyle=ground;ctx.beginPath();ctx.moveTo(0,H*.8);ctx.quadraticCurveTo(W/2,H*.73,W,H*.8);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 if(mode==='tree'){if(fin&&fin.flash>0)fin.flash=Math.max(0,fin.flash-.006);drawTree();}
 if(fin&&time-fin.t0<2.4)comets();
 if(fin&&time-fin.t0>2.4&&time-fin.t0<18&&rnd()<.05){const g=geo();firework(W*(.15+rnd()*.7),H*(.1+rnd()*.35));}
 if(fin&&time-fin.t0>=18)fin=null;
 flakes.forEach(f=>{f.y+=f.vy*(fin?1.6:1)/H*2.2;f.x+=Math.sin(time+f.ph)*.0004;if(f.y>1){f.y=-.02;f.x=rnd();}ctx.globalAlpha=.55+.4*Math.sin(f.ph+time);ctx.fillStyle=fin&&time-fin.t0>2.4?'#ffe9b0':'#fff';ctx.beginPath();ctx.arc(((f.x%1)+1)%1*W,f.y*H,f.r,0,TAU);ctx.fill();});ctx.globalAlpha=1;
 ctx.globalCompositeOperation='lighter';sparks=sparks.filter(s=>s.life>0);sparks.forEach(s=>{s.x+=s.vx;s.y+=s.vy;s.vy+=.04;s.vx*=.985;s.life-=.014;ctx.globalAlpha=Math.max(0,s.life);ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill();});ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 requestAnimationFrame(frame);
}
cv.addEventListener('click',e=>{
 if(mode!=='tree')return;const g=geo();
 if(opened.has(N)&&Math.hypot(e.clientX-g.cx,e.clientY-(g.top-g.h*.02))<g.h*.1){startFinale();return;}
 for(let i=gifts.length-1;i>=0;i--){const t=gifts[i];if(!opened.has(t.n))continue;const w=t.s*1.3;if(e.clientX>t.x-w/2&&e.clientX<t.x+w/2&&e.clientY>t.y-t.s*1.3&&e.clientY<t.y){showCard(t.n,false);return;}}
 firework(e.clientX,e.clientY,'#ffd36b');
});

/* ---------- música: FVM/te_amo ---------- */
function fade(to,ms=1800){clearInterval(fadeT);const from=bg.volume,st=performance.now();fadeT=setInterval(()=>{const k=Math.min(1,(performance.now()-st)/ms);bg.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1){clearInterval(fadeT);if(to===0)bg.pause();}},50);}
function playMusic(){bg.volume=0;musicOn=true;$('sound').classList.add('playing');const p=bg.play();if(p&&p.catch)p.catch(()=>{musicOn=false;$('sound').classList.remove('playing');note('No encuentro la canción: revisa que exista FVM/te_amo.mp3');});fade(.85);}
function stopMusic(){musicOn=false;$('sound').classList.remove('playing');fade(0,500);}
$('sound').onclick=()=>musicOn?stopMusic():playMusic();
document.addEventListener('visibilitychange',()=>{if(document.hidden){bg.pause();ded.pause();vid.pause();}else if(musicOn)bg.play().catch(()=>{});});

/* ---------- inicio ---------- */
$('introP').textContent='Para ti, '+NAME+'. Veinticuatro puertas, una canción y un recuerdo en cada una, y al final, un árbol lleno de regalos.';
$('enter').onclick=()=>{playMusic();$('intro').classList.add('hidden');setTimeout(()=>$('intro').remove(),1600);
 const t=document.querySelector('.today');if(t)t.scrollIntoView({block:'center',behavior:'smooth'});
 if(dayN()<1)note('El calendario empieza el '+fmt(startD)+' ♥');};
if(fake){$('badge').style.display='block';$('badge').textContent='modo prueba · '+fmt(today());}
['Escape'].forEach(k=>addEventListener('keydown',e=>{if(e.key===k){$('cardClose').click();$('finalClose').click();}}));
resize();refresh();requestAnimationFrame(frame);
})();
