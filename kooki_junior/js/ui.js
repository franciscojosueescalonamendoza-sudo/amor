/* Pantalla de Kooki Junior: habitación, animaciones, paneles, cartas y confesiones. */
(()=>{
'use strict';
const E=Engine,St=Store,Snd=Sound,Art=window.Art,U=E.U,H=E.H,NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fT=ts=>new Date(ts).toLocaleString('es-MX',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const now=()=>St.now(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let me=null,S=null,V=null,pick='copito',loaded=false,busy=false,tapBuf=0,tapT=0,reactCls='',reactT=0,seed=0,lastShown='',lastLv=0,lastMode='ok',lastLog=0,lastRet='',tab='mus',lastBubble='',curCls='';
const STATS=[['salud','❤️','Salud'],['hambre','🍓','Hambre'],['sueno','🌙','Sueño'],['felicidad','💜','Felicidad'],['estres','✨','Estrés'],['higiene','🧼','Higiene']];
const ST={salud:['Muy débil, necesita cuidados ya','Se siente flojito','Está bastante bien','Sano y fuerte'],hambre:['Tiene muchísima hambre','Su pancita hace ruiditos','Ya casi querrá comer','Llenito y feliz'],
 sueno:['Se cae de sueño','Bosteza seguido','Un poquito de sueñito','Bien descansado'],felicidad:['Muy tristecito','Podría estar más contento','Contento','Feliz y querido'],
 estres:['Muy estresado, necesita calma','Inquieto','Bastante tranquilo','Tranquilísimo'],higiene:['Necesita un bañito urgente','Anda un poquito sucio','Bastante limpio','Limpiecito y oliendo rico']};
const LVT={2:'¡Ya no soy un recién llegado!',3:'Me salió un mechoncito nuevo ✨',5:'Me siento un poquito más grande.',7:'Mis expresiones ahora son más definidas.',9:'Creo que me veo más maduro 😎',11:'Ya soy un jovencito, con bufandita y todo.',13:'Siento que ya tengo mi propia personalidad.',15:'Uy… creo que empieza mi adolescencia. Paciencia, papás. 😤'};
const LTAG={tristeza:'Carta de Kooki Junior (se fue de casa)',sueno:'Carta de Kooki Junior (se fue a descansar)',muerte:'Carta por su partida',regreso:'Carta de regreso',agradecimiento:'Carta de agradecimiento',confesion:'Confesión'};

/* ---------- utilidades de pantalla ---------- */
function toast(t,ms){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),ms||3200);}
function openSheet(h){$('sheet').innerHTML=h;$('sheet').classList.add('open');$('scrim').classList.add('on');}
function closeSheet(){$('sheet').classList.remove('open');$('scrim').classList.remove('on');}
function modal(h){$('mbox').innerHTML=h;$('modal').classList.add('on');$('mbox').scrollTop=0;}
function closeModal(){$('modal').classList.remove('on');}
function hearts(x,y,n,ch){const fx=$('fx');if(!fx)return;const r=fx.getBoundingClientRect();for(let i=0;i<n;i++){const s=document.createElement('span');s.className='fh';s.textContent=ch||'💜';
 s.style.left=(x-r.left+(Math.random()-.5)*40)+'px';s.style.top=(y-r.top-10)+'px';s.style.setProperty('--dx',((Math.random()-.5)*60)+'px');fx.appendChild(s);setTimeout(()=>s.remove(),1500);}}
function center(n,ch){const r=$('fx').getBoundingClientRect();for(let i=0;i<n;i++)setTimeout(()=>hearts(r.left+Math.random()*r.width,r.top+r.height*(.4+Math.random()*.4),1,ch||['💜','✨','⭐','💖'][i%4]),i*60);}
function say(t){$('bubble').textContent=t;lastBubble=t;}
function react(c,ms){reactCls=c;clearTimeout(reactT);reactT=setTimeout(()=>{reactCls='';paintBunny();},ms||1000);paintBunny();}
function paintBunny(){if(!V)return;const m=E.mood(V,now()),c='ex-'+m+(reactCls?' '+reactCls:'');if(c!==curCls){curCls=c;$('bunny').setAttribute('class',c);}}

/* ---------- datos y acciones ---------- */
async function run(name,arg){if(busy)return{ok:false};busy=true;
 try{return await St.mutate((s,n)=>E.act(s,me,n,name,arg));}catch(e){toast('No pude guardar. Revisa tu conexión 💜');return{ok:false};}finally{busy=false;tick();}}
async function commit(){try{await St.mutate((s,n)=>{E.settle(s,n);});}catch(e){}}
function onState(){
 const t=now();V=E.preview(S,t);
 if(!loaded){loaded=true;lastLv=S.level;lastMode=S.mode;lastLog=(S.log[S.log.length-1]||{ts:0}).ts;lastRet=(S.log.filter(e=>e.type==='return').pop()||{id:''}).id;return start();}
 const nw=S.log.filter(e=>e.ts>lastLog&&e.who!==me&&e.who!=='junior');lastLog=(S.log[S.log.length-1]||{ts:lastLog}).ts;
 if(nw.length){const e=nw[nw.length-1],d=E.describe(e);toast(d.ic+' '+d.tx,4200);react('love',900);if(e.type==='note')Snd.sfx('happy');setTimeout(()=>run('seen'),1500);}
 if(S.level>lastLv){celebrate(S.level);}lastLv=S.level;
 if(S.mode!==lastMode){if(lastMode==='ok')scene(true);lastMode=S.mode;}
 const ret=(S.log.filter(e=>e.type==='return').pop()||{id:''}).id;if(ret&&ret!==lastRet){lastRet=ret;comeback();}
 render();
}
function tick(){if(!S)return;const t=now();V=E.preview(S,t);
 if(V.mode!==S.mode||V.level!==S.level||!!V.sleeping!==!!S.sleeping){if(!tick.c||t-tick.c>4000){tick.c=t;commit();}}
 render();}

/* ---------- construcción ---------- */
function build(){
 document.body.insertAdjacentHTML('beforeend',Art.SP);
 $('roomWrap').innerHTML=Art.ROOM+'<div id="bubble"></div><div id="alert" hidden></div><div id="fx"></div><div id="sleepMsg"></div><div id="sceneCard" hidden></div>';
 $('stats').innerHTML=STATS.map(s=>`<button class="stat" data-a="stat:${s[0]}" aria-label="${s[2]}"><svg viewBox="0 0 44 44"><circle class="bg" cx="22" cy="22" r="19"/><circle class="fg" cx="22" cy="22" r="19" stroke-dasharray="119.4" stroke-dashoffset="0"/></svg><span>${s[1]}</span></button>`).join('');
 $('who').innerHTML=['copito','kooki'].map(u=>`<button class="pick${u===pick?' on':''}" data-u="${u}">${Art.AV[u]}<b>${U[u].name}</b></button>`).join('');
 document.querySelector('#splash .sv').innerHTML=Art.AV.kooki.replace('<svg','<svg style="width:120px;height:120px;border-radius:50%;box-shadow:0 8px 30px #7c4dcc66"');
 $('floaties').innerHTML=Array.from({length:14},(_,i)=>`<i style="left:${Math.random()*100}%;font-size:${12+Math.random()*16}px;animation-duration:${14+Math.random()*14}s;animation-delay:-${Math.random()*20}s">${['♥','✦','✧','☁'][i%4]}</i>`).join('');
 $('modeNote').textContent=St.kind==='local'?'🧪 Modo prueba: sin Firebase, la mascota se guarda solo en este navegador.':'';
}
async function start(){
 const t=now();$('game').hidden=false;$('login').hidden=true;
 $('meChip').innerHTML=Art.AV[me]+'<span>'+U[me].name+'</span> <i class="dotp" id="p1"></i><i class="dotp" id="p2"></i>';
 render();
 const g=me==='copito'?'¡Bienvenido de nuevo, Copito! Kooki Junior te estaba esperando. 💜':'¡Bienvenida de nuevo, Kooki! Tu pequeñito tiene muchas ganas de verte. 🐰';
 modal(`<div style="width:90px;margin:0 auto 8px">${Art.AV[me]}</div><h2>${g}</h2><button class="btn" data-a="welcomeOk">Entrar a casa</button>`);
 $('mbox').querySelector('svg').style.cssText='width:90px;height:90px;border-radius:50%';
}
function afterWelcome(){
 closeModal();const seen=S.seen[me]||0,o=E.other(me);
 const ev=S.log.filter(e=>e.ts>seen&&e.who!==me),notes=S.msgs.filter(m=>m.to===me&&m.ts>seen);
 if(S.mode!=='ok')setTimeout(()=>scene(false),50);
 if(!ev.length&&!notes.length){say(E.phrase(V,now(),0));return;}
 const by={};ev.forEach(e=>(by[e.who]=by[e.who]||[]).push(e));const line=e=>{const d=E.describe(e);return `<div class="item"><span class="ic">${d.ic}</span><div>${esc(d.tx)}<small>${fT(e.ts)}</small></div></div>`;};
 let h=by[o]?`<h2>${U[o].name} estuvo aquí. 💜</h2>`:'<h2>Mientras no estabas…</h2>';
 if(by[o])h+=`<div class="sum"><b>Lo que hizo ${U[o].name}</b>${by[o].map(line).join('')}</div>`;
 if(by.junior)h+=`<div class="sum"><b>Kooki Junior</b>${by.junior.map(line).join('')}</div>`;
 if(notes.length)h+=notes.map(m=>`<div class="paper"><span class="when">${esc(U[m.from].name)} te escribió · ${fT(m.ts)}</span>${esc(m.text)}</div>`).join('');
 modal(h+'<button class="btn" data-a="closeModal">Entendido 💜</button>');Snd.sfx('happy');
 St.mutate((s,n)=>{E.act(s,me,n,'seen');}).catch(()=>{});
}

/* ---------- dibujo del estado ---------- */
function render(){
 if(!V||!loaded)return;const t=now(),s=V.stats,room=$('room');
 STATS.forEach((m,i)=>{const b=$('stats').children[i],good=m[0]==='estres'?100-s[m[0]]:s[m[0]],fg=b.querySelector('.fg');
  fg.style.strokeDashoffset=(119.4*(1-good/100)).toFixed(1);fg.style.stroke=good>60?'#7fd6a0':good>30?'#f5c76a':'#ff7fa0';b.classList.toggle('low',good<22&&V.mode==='ok');});
 const L=V.level;$('lvl').innerHTML=`Nivel ${L} · ${E.stageName(L)}<div class="bar"><i style="width:${L>=E.C.MAXLV?100:Math.min(100,V.xp/E.need(L)*100)}%"></i></div>`;
 const h=E.heart(V,t);$('heartPct').textContent=h.pct+'%';
 const on=u=>S.presence&&S.presence[u]&&t-S.presence[u]<100000;$('p1')&&($('p1').className='dotp'+(on('copito')?' on':''),$('p2').className='dotp'+(on('kooki')?' on':''));
 let c='';[3,5,7,9,11,13,15].forEach(n=>{if(L>=n)c+=' l'+n;});
 const sl=!!V.sleeping,hr=new Date(t).getHours(),night=sl||V.mode!=='ok'?true:(hr>=19||hr<6);
 room.setAttribute('class',c.trim()+(sl?' sleeping':'')+(sl&&!V.light?' off':'')+(night?' night':'')+(V.mode==='dead'?' dead':'')+(V.mode.startsWith('away')?' away':''));
 room.style.setProperty('--sc',(.82+(L-1)*.02).toFixed(3));document.body.classList.toggle('m-dead',V.mode==='dead');
 paintBunny();
 const w=E.warnings(V,t)[0],al=$('alert');
 if(w){const hs=Math.floor((w.k==='hambre'?t-V.lastFed:w.k==='sueno'?t-V.lastRest:0)/H);
  al.textContent=w.k==='hambre'?`⚠️ ${hs} h sin comer. ¡Dale de comer pronto!`:w.k==='sueno'?`😴 ${hs} h sin dormir. Necesita descansar`:'💔 Se siente solito. ¡Dale mucho cariño!';al.hidden=false;}else al.hidden=true;
 const bt=E.phrase(V,t,seed);if(V.mode==='ok'&&!reactCls&&(bt!==lastBubble)&&!render.hold){say(bt);}
 if(V.mode==='dead')say('…');if(V.mode.startsWith('away'))say('La habitación está vacía… dejó una carta.');
 sceneCard();
}
function sceneCard(){
 const el=$('sceneCard');if(!S||S.mode==='ok'){el.hidden=true;return;}
 const a=S.away,mine=a.conf[me],oth=a.conf[E.other(me)],o=U[E.other(me)].name,dead=S.mode==='dead';
 el.innerHTML=`<h4>${dead?'Kooki Junior se durmió para siempre 🕊️':S.mode==='away_sad'?'Kooki Junior se fue de casa 🎒':'Kooki Junior se fue a descansar 😴'}</h4>
 <div class="tc">${mine?'<span class="ok">✓ Tu confesión está guardada</span>':'<span class="wait">✍️ Falta tu confesión</span>'} · ${oth?`<span class="ok">✓ ${o} ya escribió la suya</span>`:`<span class="wait">Falta la de ${o}</span>`}</div>
 <div class="row" style="justify-content:center"><button class="btn soft" data-a="letter:last">Leer su carta</button>${mine?'':'<button class="btn" data-a="confess">Escribir mi confesión</button>'}</div>`;
 el.hidden=false;
}

/* ---------- escenas: muerte, abandono, regreso, nivel ---------- */
function scene(live){const L=S.letters.filter(l=>l.from==='junior').pop();if(!L)return;Snd.sfx('sad');if(Snd.authorized)Snd.event('triste');if(live)setTimeout(()=>showLetter(L.id),400);}
function showLetter(id){const L=id==='last'?S.letters.filter(l=>l.from==='junior').pop():S.letters.find(l=>l.id===id);if(!L)return;
 const who=L.from==='junior'?'Kooki Junior':U[L.from].name;
 modal(`<h2>${LTAG[L.type]||'Carta'}</h2><div class="paper"><span class="when">${esc(who)} · ${fT(L.ts)}</span>${esc(L.text)}</div><button class="btn" data-a="closeModal">Cerrar</button>`);}
function openConfession(){const a=S.away;if(!a)return;const mine=a.conf[me],o=E.other(me);
 modal(`<h2>Mi confesión</h2><p class="hint">Escríbela con tus propias palabras. Solo tú puedes escribir la tuya y ${U[o].name} la suya: las dos son necesarias para que Kooki Junior vuelva. 💜</p>
 <div class="paper"><span class="when">${esc(U[me].name)} · ${fT(mine?mine.at:now())}</span>${mine?esc(mine.text):'<textarea id="conf" maxlength="600" placeholder="Perdón por…"></textarea>'}</div>
 <div class="tc">${a.conf[o]?`<span class="ok">✓ ${U[o].name} ya escribió la suya</span>`:`<span class="wait">Esperando la de ${U[o].name}…</span>`}</div>
 ${mine?'<button class="btn" data-a="closeModal">Cerrar</button>':'<label class="hint"><input type="checkbox" id="conf2"> La escribí yo personalmente, con mis propias palabras.</label><br><button class="btn" data-a="saveConf">Guardar mi confesión</button> <button class="btn soft" data-a="closeModal">Después</button>'}`);}
async function saveConf(){const t=$('conf').value,ok=$('conf2').checked;if(!ok){toast('Confirma que la escribiste tú 💜');return;}
 const r=await run('confess',t);if(!r.ok){toast(r.msg||'No se pudo guardar');return;}closeModal();toast('Tu confesión quedó guardada ✓');Snd.sfx('happy');}
function comeback(){Snd.stop();Snd.sfx('back');closeModal();center(26);
 const L=S.letters.filter(l=>l.from==='junior').pop();
 modal(`<h2>¡Kooki Junior volvió a casa! 🏡💜</h2><p class="hint">Con las confesiones de Copito y Kooki, su pequeñito regresó.</p><div class="paper"><span class="when">Kooki Junior · ${fT(L.ts)}</span>${esc(L.text)}</div><button class="btn" data-a="closeModal">Gracias, bebé 💜</button>`);}
function celebrate(lv){Snd.sfx('level');center(30);const e=[3,5,7,9,11,13,15].includes(lv);
 modal(`<h2>¡Nivel ${lv}! 🌟</h2><p><b>${E.stageName(lv)}</b></p><p class="hint">${LVT[lv]||'¡Crecí un poquito gracias a sus cuidados!'}${e?'<br>Se desbloqueó un detalle nuevo en la habitación. ✨':''}</p><button class="btn" data-a="closeModal">¡Qué orgullo! 💜</button>`);
 react('love',2500);$('bunnyJump').classList.add('hop');setTimeout(()=>$('bunnyJump').classList.remove('hop'),800);}

/* ---------- acciones con animación ---------- */
function eatAnim(key){const room=$('room'),L=$('foodLayer'),g=document.createElementNS(NS,'g'),u=document.createElementNS(NS,'use');
 u.setAttribute('href','#f-'+key);u.setAttribute('width','44');u.setAttribute('height','44');g.appendChild(u);g.style.cssText='transform:translate(330px,180px);opacity:0;transition:transform .9s ease-in,opacity .3s';L.appendChild(g);
 room.classList.add('eating');Snd.sfx('pop');
 requestAnimationFrame(()=>{g.style.transform='translate(272px,300px)';g.style.opacity='1';});
 setTimeout(()=>react('eat',2300),900);[1000,1600,2200].forEach((d,i)=>setTimeout(()=>{Snd.sfx('munch');g.style.transition='transform .4s';g.style.transform=`translate(272px,${300+i*8}px) scale(${.7-i*.22})`;},d));
 setTimeout(()=>{g.remove();room.classList.remove('eating');react('love',1400);Snd.sfx('happy');const r=$('room').getBoundingClientRect();hearts(r.left+r.width*.62,r.top+r.height*.55,4);
  say(['¡Ñam! ¡Qué rico!','Mmm… estaba buenísimo. 💜','¡Gracias por la comida!'][Math.floor(Math.random()*3)]);},2900);}
function bathAnim(){const r=$('room').getBoundingClientRect();for(let i=0;i<8;i++)setTimeout(()=>hearts(r.left+r.width*(.4+Math.random()*.3),r.top+r.height*(.45+Math.random()*.2),1,'🫧'),i*120);Snd.sfx('bubble');react('love',1600);say('¡Qué rico olorcito! 🫧');}
async function doFeed(k){closeSheet();const r=await run('feed',k);if(!r.ok){if(r.msg){say(r.msg);toast(r.msg);}react(r.r==='refuse'?'refuse':'',1400);Snd.sfx('pop');return;}eatAnim(k);}
async function doSleep(){closeSheet();const r=await run('sleep');if(!r.ok){toast(r.msg);return;}react('yawn',1500);Snd.sfx('sleep');
 const m=$('sleepMsg');m.textContent='Buenas noches, mi pequeño Kooki. Que descanses mucho. Mañana Copito y Kooki estarán aquí para ti. 💜';m.classList.add('on');setTimeout(()=>m.classList.remove('on'),5200);}
async function doWake(){closeSheet();const r=await run('wake');if(!r.ok){toast(r.msg);return;}toast(r.early?'Lo despertaste antes de tiempo… quedó cansadito y gruñón 😴':'¡Buenos días, pequeñito! ☀️');react('yawn',1500);}
async function onPet(e){if(!V||V.mode!=='ok')return;if(V.sleeping){toast('Shh… está dormidito 🌙');return;}const t=now();
 if(E.teenRefuses(V,t)){react('refuse',1500);say(['No necesito abrazos… bueno, tal vez uno.','Déjenme, estoy pensando.','Hoy no estoy de humor.'][Math.floor(Math.random()*3)]);Snd.sfx('pop');return;}
 const b=E.petBudget(V,t)-tapBuf*.06,x=e.clientX,y=e.clientY;react('love',900);
 if(b>.25){hearts(x,y,3,'💜');Snd.sfx('purr');}else{hearts(x,y,1,'🤍');Snd.sfx('pop');if(b<=.1&&Math.random()<.4)say('Mmm… ya me hiciste muchos mimos. ¡Gracias! Descansemos un ratito. 💤');}
 tapBuf++;clearTimeout(tapT);tapT=setTimeout(flush,1800);}
async function flush(){const n=tapBuf;tapBuf=0;if(!n)return;try{await St.mutate((s,t)=>E.act(s,me,t,'pet',n));}catch(e){}tick();}

/* ---------- paneles ---------- */
const sheets={
 food(){const s=V.stats.hambre,cd=now()-S.special;return `<h3>Alimentación <button data-a="closeSheet">✕</button></h3><p class="hint">${V.sleeping?'Está dormidito, mejor espera a que despierte. 🌙':ST.hambre[s<20?0:s<45?1:s<75?2:3]+'. Escoge algo rico:'}</p>
  <div class="grid">${Object.keys(E.FOODS).map(k=>{const F=E.FOODS[k],lock=F.cd&&cd<F.cd;return `<button class="opt" data-a="feed:${k}" ${lock?'disabled':''}><svg viewBox="0 0 40 40"><use href="#f-${k}"/></svg><b>${F.n}</b><small>${lock?'Listo en '+Math.ceil((F.cd-cd)/H)+' h':F.d}</small></button>`;}).join('')}</div>`;},
 care(){const b=Math.round(E.petBudget(V,now())*100);return `<h3>Cariño <button data-a="closeSheet">✕</button></h3><p class="hint">💜 <b>Toca directamente a Kooki Junior</b> para acariciarlo. Mientras más descansado esté de mimos, más le gustan.</p>
  <p class="hint">Mimos disponibles: <b>${b}%</b></p><div class="grid"><button class="opt" data-a="bath"><b>🫧 Bañito</b><small>Higiene +</small></button><button class="opt" data-a="open:words"><b>✨ Decirle algo bonito</b><small>Lo tranquiliza</small></button></div>`;},
 rest(){const s=V.stats.sueno;return `<h3>Descanso <button data-a="closeSheet">✕</button></h3><p class="hint">${ST.sueno[s<20?0:s<45?1:s<75?2:3]}.${V.sleeping?' Está durmiendo desde '+fT(V.sleeping.since)+'.':''}</p>
  <div class="grid">${V.sleeping?`<button class="opt" data-a="wake"><b>☀️ Despertarlo</b><small>Mejor si descansó bien</small></button><button class="opt" data-a="light"><b>${V.light?'🌑 Apagar la luz':'💡 Encender la luz'}</b><small>Estrellitas ✨</small></button>`:`<button class="opt" data-a="sleep"><b>🌙 Mandarlo a dormir</b><small>Lo arropamos</small></button>`}</div>`;},
 music(){const lst=S.msgs.slice(-12).reverse().map(m=>`<div class="item"><span class="ic">${m.from===me?'📤':'💌'}</span><div><b>${esc(U[m.from].name)}</b>: ${esc(m.text)}<small>${fT(m.ts)}</small></div></div>`).join('')||'<p class="hint">Todavía no hay mensajes. ¡Escribe el primero!</p>';
  const P=[['nubes','☁️ Nubecitas'],['cajita','🎼 Cajita de música'],['lluvia','🌧️ Lluvia suave']];
  return `<h3>Música y notas <button data-a="closeSheet">✕</button></h3><div class="tabs"><button class="${tab==='mus'?'on':''}" data-a="tab:mus">Música</button><button class="${tab==='not'?'on':''}" data-a="tab:not">Buzón</button></div>`+
  (tab==='mus'?`<p class="hint">Melodías suaves para tranquilizarlo. Solo suenan cuando tú las pones.</p><div class="grid">${P.map(p=>`<button class="opt" data-a="play:${p[0]}"><b>${p[1]}</b><small>${Snd.playing===p[0]?'Sonando…':'Reproducir'}</small></button>`).join('')}</div>
   <div class="row"><button class="btn soft" data-a="stopMusic">⏸ Pausar</button></div><div class="sw"><span>Volumen</span><input type="range" min="0" max="1" step=".05" value="${Snd.vol}" id="vol"></div>
   <div class="sw"><span>Sonidos</span><button class="btn soft" data-a="toggleSound">${Snd.on?'Activados 🔊':'Desactivados 🔇'}</button></div>`:
  `<p class="hint">Déjale una notita a ${U[E.other(me)].name}. La verá cuando entre. 💌</p><textarea id="note" maxlength="400" placeholder="Hoy le di de comer a nuestro pequeñito…"></textarea><div class="row"><button class="btn" data-a="sendNote">Dejar nota 💌</button></div>${lst}`);},
 words(){return `<h3>Decirle algo bonito <button data-a="closeSheet">✕</button></h3><p class="hint">Escríbele algo a Kooki Junior. Se queda guardado en el historial.</p><textarea id="wtext" maxlength="160" placeholder="Eres nuestro pequeño tesoro…"></textarea><div class="row"><button class="btn" data-a="sendWords">Decírselo 💜</button></div>`;},
 more(){return `<h3>Más <button data-a="closeSheet">✕</button></h3><div class="grid"><button class="opt" data-a="open:mem"><b>📖 Nuestros recuerdos</b><small>El álbum de los tres</small></button><button class="opt" data-a="open:hist"><b>🕒 Historial</b><small>Todos los cuidados</small></button><button class="opt" data-a="open:heart"><b>💞 Corazón de familia</b><small>Cuidar entre los dos</small></button><button class="opt" data-a="open:cfg"><b>⚙️ Configuración</b><small>Sonido y sesión</small></button></div>`;},
 mem(){const m=S.mem.slice().reverse().map(x=>`<div class="mem"><b>${x.ic} ${esc(x.t)}</b>${esc(x.x)}<small>${fT(x.ts)}${x.who?' · '+U[x.who].name:''}</small></div>`).join('');
  const l=S.letters.slice().reverse().map(x=>`<button class="opt" style="width:100%;margin:5px 0;text-align:left" data-a="letter:${x.id}"><b>✉️ ${LTAG[x.type]||'Carta'}</b><small>${x.from==='junior'?'Kooki Junior':U[x.from].name} · ${fT(x.ts)}</small></button>`).join('')||'<p class="hint">Todavía no hay cartas. Ojalá nunca haga falta… 💜</p>';
  return `<h3>Nuestros recuerdos <button data-a="closeSheet">✕</button></h3><div class="tabs"><button class="${tab==='alb'?'on':''}" data-a="tab2:alb">Álbum</button><button class="${tab==='car'?'on':''}" data-a="tab2:car">Cartas</button></div>${tab==='car'?l:m}`;},
 hist(){return `<h3>Historial de cuidados <button data-a="closeSheet">✕</button></h3>`+(S.log.slice().reverse().map(e=>{const d=E.describe(e);return `<div class="item"><span class="ic">${d.ic}</span><div>${esc(d.tx)}<small>${fT(e.ts)}</small></div></div>`;}).join('')||'<p class="hint">Aún no hay cuidados registrados.</p>');},
 heart(){const h=E.heart(V,now()),o=h.lag;return `<h3>Corazón de familia <button data-a="closeSheet">✕</button></h3><div style="text-align:center;font-size:70px">${h.pct>=70?'💖':h.pct>=35?'💗':'🤍'}</div><div class="bar" style="height:12px;border-radius:8px;background:#eadfff;overflow:hidden"><i style="display:block;height:100%;width:${h.pct}%;background:linear-gradient(90deg,#c4a1f5,#ff7fb3)"></i></div>
  <p class="hint" style="text-align:center">Se ilumina cuando <b>los dos</b> cuidan a Kooki Junior (últimos 7 días): ${h.pct}%</p>
  <div class="item"><span class="ic">${h.today.copito?'✅':'⬜'}</span><div>Copito hoy</div></div><div class="item"><span class="ic">${h.today.kooki?'✅':'⬜'}</span><div>Kooki hoy</div></div>
  <p class="hint">${o?`Últimamente ${U[o].name} ha cuidado poquito. Un abrazo y un ratito juntos ayudan. 💜`:h.today.copito&&h.today.kooki?'¡Hoy los dos cuidaron a nuestro pequeñito! 🥹':'Si hoy cuidan los dos, el corazón brilla más. No es una competencia, es un equipo. 💜'}</p>`;},
 cfg(){return `<h3>Configuración <button data-a="closeSheet">✕</button></h3><div class="sw"><span>Sesión de <b>${U[me].name}</b></span><button class="btn soft" data-a="logout">Cambiar usuario</button></div>
  <div class="sw"><span>Sonidos</span><button class="btn soft" data-a="toggleSound">${Snd.on?'Activados 🔊':'Desactivados 🔇'}</button></div>
  <p class="hint">Conexión: ${St.kind==='firebase'?'☁️ Firebase (compartido entre los dos)':'🧪 Modo prueba (solo este navegador)'}</p>
  ${St.kind==='local'?`<p class="hint"><b>Máquina del tiempo (solo modo prueba)</b>: para revisar rápido muerte, abandonos y niveles.</p><div class="row">${[[1,'+1 h'],[6,'+6 h'],[24,'+1 día'],[48,'+2 días'],[72,'+3 días']].map(a=>`<button class="btn soft" data-a="skip:${a[0]}">${a[1]}</button>`).join('')}</div><div class="row"><button class="btn soft" data-a="reset">Reiniciar todo</button></div>`:''}`;}
};
const OPEN={food:'food',care:'care',rest:'rest',music:'music',more:'more',words:'words',mem:'mem',hist:'hist',heart:'heart',cfg:'cfg'};
function show(k){if(!V||!loaded)return;if(V.mode!=='ok'&&['food','care','rest','words'].includes(k)){toast('Kooki Junior no está en casa… Primero hay que traerlo de vuelta. 💜');return;}openSheet(sheets[k]());const v=$('vol');if(v)v.oninput=()=>Snd.setVol(+v.value);}
async function handle(a,el){const[k,v]=a.split(':');
 switch(k){
  case'closeSheet':closeSheet();break;case'closeModal':closeModal();break;
  case'welcomeOk':Snd.sfx('pop');afterWelcome();break;
  case'open':show(v);break;
  case'feed':doFeed(v);break;case'bath':{closeSheet();const r=await run('bath');if(r.ok)bathAnim();else{toast(r.msg);say(r.msg);}break;}
  case'sleep':doSleep();break;case'wake':doWake();break;
  case'light':{const r=await run('light');if(r.ok){toast(r.light?'Luz encendida 💡':'Luz apagada 🌑 Dulces sueños');openSheet(sheets.rest());}else toast(r.msg);break;}
  case'sendWords':{const t=$('wtext').value,r=await run('words',t);if(!r.ok){toast(r.msg);break;}closeSheet();react('love',1800);center(8);Snd.sfx('happy');say(r.eff?'Me hizo sentir muy querido. Gracias, papás. 💜':'Ya te escuché muchas veces, ¡pero me encanta oírlo!');break;}
  case'sendNote':{const t=$('note').value,r=await run('note',t);if(!r.ok){toast(r.msg);break;}toast('Nota guardada 💌 '+U[E.other(me)].name+' la verá cuando entre');Snd.sfx('happy');openSheet(sheets.music());break;}
  case'tab':tab=v;openSheet(sheets.music());break;case'tab2':tab=v;openSheet(sheets.mem());break;
  case'play':{if(Snd.play(v)){run('music').then(r=>{if(r.eff)toast('Qué calmadito se está poniendo 🎵');});}else toast('Activa los sonidos para escuchar música 🔊');openSheet(sheets.music());break;}
  case'stopMusic':Snd.stop();openSheet(sheets.music());break;
  case'toggleSound':Snd.setOn(!Snd.on);if(Snd.on)Snd.sfx('pop');show(tab==='mus'&&$('sheet').innerHTML.includes('Música y notas')?'music':'cfg');break;
  case'letter':showLetter(v==='last'?'last':a.slice(7));break;
  case'confess':openConfession();break;case'saveConf':saveConf();break;
  case'stat':{const m=STATS.find(s=>s[0]===v),x=V.stats[v],g=v==='estres'?100-x:x;toast(m[1]+' '+m[2]+': '+ST[v][g<20?0:g<45?1:g<75?2:3]);break;}
  case'skip':St.skip(+v*H);closeSheet();await commit();tick();toast('⏩ Avanzó el tiempo');break;
  case'reset':if(confirm('¿Borrar todo y empezar de nuevo?')){St.reset();location.reload();}break;
  case'logout':await St.logout();location.reload();break;
 }}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)handle(b.dataset.a,b);const d=e.target.closest('[data-d]');if(d)show(OPEN[d.dataset.d]);if(e.target.id==='scrim')closeSheet();});

/* ---------- inicio de sesión ---------- */
async function login(){const p=$('pass').value,m=$('loginMsg');if(!p){m.textContent='Escribe la contraseña 💜';return;}m.textContent='';$('enter').disabled=true;
 try{await St.login(pick,p);Snd.sfx('pop');enter(pick);}catch(e){const c=e.code||'';m.textContent=c==='bad'||/wrong|invalid|user-not|credential/.test(c)?'Esa contraseña no es correcta 💜 Inténtalo otra vez':c.includes('network')?'Sin conexión… revisa tu internet':'No pude entrar ('+c+')';}finally{$('enter').disabled=false;}}
async function enter(u){me=u;$('login').hidden=true;$('splash').classList.add('out');
 St.subscribe(snap=>{S=snap;onState();},()=>toast('Sin conexión… reintentando 💜'));
 try{await St.mutate((s,n)=>{E.settle(s,n);});}catch(e){toast('No pude conectar con la casa de Kooki Junior. Revisa tu conexión y la configuración de Firebase.',6000);}}
$('who')&&0;
document.addEventListener('click',e=>{const p=e.target.closest('.pick');if(p){pick=p.dataset.u;document.querySelectorAll('.pick').forEach(x=>x.classList.toggle('on',x===p));}});
build();
$('enter').onclick=login;$('pass').addEventListener('keydown',e=>{if(e.key==='Enter')login();});
document.addEventListener('pointerdown',e=>{if(e.target.closest('#bunnyPos'))onPet(e);});
addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();Snd.stop();}else if(S)tick();});
setInterval(tick,1000);
setInterval(()=>{if(me&&!document.hidden)St.presence(me);},45000);
setInterval(()=>{seed++;},30000);
setInterval(()=>{if(!V||V.mode!=='ok'||V.sleeping||reactCls)return;const m=E.mood(V,now()),o=m==='tired'?['yawn','scratch']:['look','ear','scratch','look'];
 if(Math.random()<.4){$('bunnyJump').classList.add('hop');setTimeout(()=>$('bunnyJump').classList.remove('hop'),800);}else react(o[Math.floor(Math.random()*o.length)],1800);},9000);
(async()=>{await sleep(1500);let u=null;try{u=await St.ready();}catch(e){}
 if(u)enter(u);else{$('splash').classList.add('out');$('login').hidden=false;}})();
})();
