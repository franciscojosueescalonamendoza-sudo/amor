/* Cerebro de Kooki Junior: toda la lógica del tiempo y las reglas (sin pantalla). */
(function(root){
'use strict';
const MIN=6e4,H=36e5,DAY=864e5,TZ=-6; // TZ: zona horaria para "el día de hoy" (México = -6)
const C={DEAD:48*H,NOSLEEP:72*H,SAD:48*H,STEP:15*MIN,TEEN:72*H,MAXLV:15,XP0:60,XPG:.2};
const U={copito:{name:'Copito',email:'copito@kooki-junior.app'},kooki:{name:'Kooki',email:'kooki@kooki-junior.app'}};
const other=u=>u==='copito'?'kooki':'copito';
const FOODS={
 zanahoria:{n:'Zanahoria',ic:'🥕',h:30,f:2,d:'Crujiente y clásica'},lechuga:{n:'Lechuga',ic:'🥬',h:22,f:1,d:'Fresquita y ligera'},
 fresa:{n:'Fresa',ic:'🍓',h:20,f:6,d:'Su favorita para sonreír'},manzana:{n:'Manzana',ic:'🍎',h:28,f:3,d:'Dulce y jugosa'},
 heno:{n:'Heno',ic:'🌾',h:18,f:0,d:'Para la pancita'},especial:{n:'Galletita estrellada',ic:'⭐',h:45,f:10,cd:12*H,d:'Un premio (1 cada 12 h)'}};
const STAGES={1:'Recién llegado',2:'Bebé',3:'Primera evolución',5:'Un poquito más grande',7:'Expresiones definidas',9:'Más maduro',11:'Etapa juvenil',13:'Personalidad desarrollada',15:'Adolescencia rebelde'};
const stageName=L=>STAGES[Object.keys(STAGES).map(Number).filter(k=>k<=L).pop()];
const need=L=>Math.round(C.XP0*(1+C.XPG*(L-1)));
const cl=(v,a=0,b=100)=>v<a?a:v>b?b:v;
const uid=ts=>ts.toString(36)+Math.random().toString(36).slice(2,6);
const dayKey=ts=>new Date(ts+TZ*H).toISOString().slice(0,10);
const hash=n=>{n=Math.imul(n^n>>>15,2246822507);n=Math.imul(n^n>>>13,3266489909);return(n^n>>>16)>>>0};
const LT={
 tristeza:'Copito... Kooki...\n\nHe estado pensando mucho.\n\nTengo comida y he podido dormir, pero siento que algo me falta.\n\nTal vez debería salir a buscar unos papás que tengan un poquito más de tiempo para mí.\n\nNo sé cuánto tardaré, pero quería dejarles esta cartita.\n\nLos quiero mucho.\n\nAtentamente,\nKooki Junior. 🐰💜',
 sueno:'Creo que necesito irme un ratito...\n\nEstoy muy cansado y ya no puedo mantener mis ojitos abiertos.\n\nIntenté esperar, pero necesito descansar.\n\nEspero que cuando vuelva podamos dormir juntos más temprano.\n\nCon cariño,\nKooki Junior. 💜',
 muerte:'Pasaron 48 horas sin que nadie le diera de comer a Kooki Junior.\n\nSus orejitas se fueron cayendo poco a poco, su pancita dejó de hacer ruiditos y, en silencio, se quedó dormido para siempre.\n\nLa habitación se llenó de quietud. Su camita sigue tibia y su platito sigue vacío.\n\nTodavía hay una forma de traerlo de vuelta: que Copito y Kooki le escriban, cada uno con sus propias palabras, lo que sienten.',
 regreso:'Ya volví.\n\nLeí sus confesiones una y otra vez. Me di cuenta de que sí me quieren, aunque a veces se les olvide el reloj.\n\nGracias por escribirme con el corazón. Prometo no irme sin avisar... y ustedes prometan no dejarme solito. 🐰💜\n\nKooki Junior.',
 agradecimiento:'Mmm... ¿dónde estoy? ¡Ah! ¡En casa!\n\nSentí sus palabras desde muy lejos, calentitas, como una mantita.\n\nGracias por no rendirse conmigo. Prometo comer mis zanahorias y ustedes prometen darme de comer, ¿trato? 💜\n\nKooki Junior.'};
const PH={
 sleep:['Zzz… zzz…','(respira despacito)','Mmm… cinco minutitos más…'],
 weak:['Estoy muy débil… necesito comer…','Mis orejitas pesan mucho hoy…'],
 hungry:['¿Ya comimos? Mi pancita está haciendo ruiditos.','Creo que una zanahoria estaría bastante bien.','Tengo hambre… ¿me ayudan?'],
 tired:['Mis ojitos ya no quieren estar abiertos.','¿Podemos dormir un ratito?','*bosteza* Tengo sueñito…'],
 stress:['Estoy inquieto… ¿me pueden decir algo bonito?','Mis orejitas no se quedan quietas…','Necesito un poquito de calma.'],
 sad:['¿Hoy tendrán un poquito de tiempo para mí?','Los extraño aunque estén aquí.','Me siento un poquito solito…'],
 happy:['Hoy me siento muy querido.','Me gusta cuando vienen los dos a verme.','Creo que tengo los mejores papás.','¡Hoy fue un día bonito!'],
 neutral:['¿Podemos quedarnos así un ratito?','Estoy bien… pero un mimito no caería mal.','Hola, ¿qué hacemos hoy?'],
 teen:['Ya soy grande, déjenme.','No necesito que me estén cuidando cada cinco minutos.','Déjenme, estoy pensando.','Hoy no estoy de humor.','Estoy grande, yo puedo solo.','¿Por qué siempre quieren saber qué estoy haciendo?','No necesito abrazos... bueno, tal vez uno.'],
 dead:['…'] };
function newState(now){const S={v:1,born:now,t:now,stats:{hambre:80,sueno:90,higiene:90,felicidad:75,estres:15,salud:100},sleeping:null,light:true,
 lastFed:now,lastRest:now,unhappySince:null,xp:0,level:1,teen:null,teenDone:false,mode:'ok',away:null,budget:{v:1,t:now},feeds:[],special:0,lastBath:0,lastMusic:0,words:[],
 presence:{},seen:{},care:{},firsts:{},months:0,lastBoth:'',log:[],mem:[],msgs:[],letters:[]};
 mem(S,now,'🐣','Llegó Kooki Junior','Nuestro pequeñito llegó a su hogar. Empieza la historia de los tres. 💜');return S;}
function ev(S,ts,who,type,d){const e={id:uid(ts),ts,who,type,d:d||{}};S.log.push(e);if(S.log.length>400)S.log.splice(0,S.log.length-400);return e;}
function mem(S,ts,ic,t,x,who){S.mem.push({id:uid(ts),ts,ic,t,x,who:who||null});if(S.mem.length>500)S.mem.splice(1,1);}
function first(S,k,ts,ic,t,x,who){if(S.firsts[k])return;S.firsts[k]=ts;mem(S,ts,ic,t,x,who);}
function care(S,u,ts,n){const k=dayKey(ts);const c=S.care[k]||(S.care[k]={copito:0,kooki:0});c[u]+=(n==null?1:n);
 Object.keys(S.care).sort().slice(0,-30).forEach(x=>delete S.care[x]);}
const teenActive=(S,now)=>!!(S.teen&&!S.teenDone&&now>=S.teen.start&&now<S.teen.end);
const teenRefuses=(S,now)=>teenActive(S,now)&&S.stats.estres<=70&&hash(Math.floor(now/15000))%100<28;
function levelUp(S,b){const L=S.level;ev(S,b,'junior','level',{lv:L});
 mem(S,b,L===2?'🌱':[3,5,7,9,11,13,15].includes(L)?'✨':'⭐',L===2?'Primer nivel':'Nivel '+L,L===2?'¡Kooki Junior subió de nivel por primera vez!':'Kooki Junior llegó al nivel '+L+': '+stageName(L)+'.');
 if(L===C.MAXLV){S.teen={start:b,end:b+C.TEEN};S.xp=0;mem(S,b,'😤','Empieza la adolescencia','Kooki Junior ya se siente grande… y un poquito rebelde. ¡Mucha paciencia, papás!');}}
function step(S,a,b){
 const h=(b-a)/H,s=S.stats,sl=!!S.sleeping,k=sl?.4:1;
 s.hambre=cl(s.hambre-h*3.5*k);
 s.sueno=cl(s.sueno+(sl?12.5:-4.2)*h);
 s.higiene=cl(s.higiene-h*2.2*k);
 let fd=sl?.4:2.2;if(s.hambre<25)fd+=2;if(!sl&&s.sueno<20)fd+=1.5;if(s.higiene<20)fd+=1;
 s.felicidad=cl(s.felicidad-h*fd);
 let ed=sl?-4:-1.2;if(s.hambre<30)ed+=3;if(!sl&&s.sueno<30)ed+=3;if(s.higiene<30)ed+=2;if(s.felicidad<30)ed+=3;
 s.estres=cl(s.estres+h*ed);
 let sd=0;if(s.hambre<=1)sd-=3;if(!sl&&s.sueno<=1)sd-=2;if(s.higiene<10)sd-=1.5;if(s.estres>85)sd-=1;
 if(!sd&&s.hambre>40&&s.higiene>30&&s.estres<60)sd=1.5;
 s.salud=cl(s.salud+h*sd);
 if(sl){S.lastRest=b;if(s.sueno>=100){S.sleeping=null;S.light=true;ev(S,b,'junior','wake',{auto:true});}}
 if(s.felicidad<30){if(!S.unhappySince)S.unhappySince=b;}else S.unhappySince=null;
 if(S.level<C.MAXLV&&s.hambre>40&&(sl||s.sueno>25)&&s.higiene>30&&s.felicidad>40&&s.salud>50&&s.estres<65){
  const c=S.care[dayKey(b)];S.xp+=h*(c&&c.copito>0&&c.kooki>0?1.5:1);
  while(S.level<C.MAXLV&&S.xp>=need(S.level)){S.xp-=need(S.level);S.level++;levelUp(S,b);}}
 if(S.teen&&!S.teenDone&&b>=S.teen.end){S.teenDone=true;ev(S,S.teen.end,'junior','teenEnd',{});mem(S,S.teen.end,'🌈','Terminó la adolescencia','Kooki Junior se siente un poquito más maduro. Sigue siendo su bebé, claro. 💜');}
}
function trigger(S,reason,at){
 S.mode=reason==='hambre'?'dead':reason==='tristeza'?'away_sad':'away_sleep';
 S.away={reason,at,id:uid(at),conf:{}};S.sleeping=null;S.light=true;
 const lt=reason==='hambre'?'muerte':reason;
 S.letters.push({id:uid(at),type:lt,ts:at,from:'junior',text:LT[lt]});
 ev(S,at,'junior',S.mode,{});
 mem(S,at,reason==='hambre'?'🕊️':'🎒',reason==='hambre'?'Kooki Junior se durmió para siempre':reason==='tristeza'?'Kooki Junior se fue a buscar más tiempo':'Kooki Junior se fue a descansar',
  reason==='hambre'?'Pasaron 48 horas sin comer.':reason==='tristeza'?'Dejó una carta en su habitación.':'Pasó 72 horas sin dormir y dejó una carta.');
}
function settle(S,now){
 if(now<S.t)now=S.t;
 if(S.mode!=='ok'){S.t=now;return S;}
 let cur=S.t;
 while(cur<now&&S.mode==='ok'){
  const dD=S.lastFed+C.DEAD,dS=S.sleeping?Infinity:S.lastRest+C.NOSLEEP,dl=Math.min(dD,dS);
  let nx=Math.min(now,cur+C.STEP);if(dl>cur&&dl<nx)nx=dl;
  step(S,cur,nx);cur=nx;
  if(dl<=cur){if(dD<=dS)trigger(S,'hambre',dD);else trigger(S,'sueno',dS);break;}
  if(S.unhappySince&&cur-S.unhappySince>=C.SAD&&S.stats.hambre>=20&&(S.sleeping||S.stats.sueno>=20)){trigger(S,'tristeza',cur);break;}
 }
 const m=Math.floor((now-S.born)/(30*DAY));while(S.months<m){S.months++;mem(S,S.born+S.months*30*DAY,'🎂',S.months+(S.months===1?' mes':' meses')+' juntos','¡Celebramos '+S.months+(S.months===1?' mes':' meses')+' desde que llegó Kooki Junior!');}
 S.t=now;return S;}
function preview(S,now){const P=Object.assign({},S,{stats:Object.assign({},S.stats),log:[],mem:[],letters:[],firsts:Object.assign({},S.firsts),
 away:S.away?Object.assign({},S.away):null,teen:S.teen?Object.assign({},S.teen):null,sleeping:S.sleeping?Object.assign({},S.sleeping):null});return settle(P,now);}
function revive(S,now){
 const a=S.away,dead=a.reason==='hambre';
 ['copito','kooki'].forEach(u=>S.letters.push({id:uid(now),type:'confesion',ts:a.conf[u].at,from:u,text:a.conf[u].text,reason:a.reason}));
 S.letters.push({id:uid(now),type:dead?'agradecimiento':'regreso',ts:now,from:'junior',text:LT[dead?'agradecimiento':'regreso']});
 S.stats=dead?{hambre:55,sueno:60,higiene:60,felicidad:60,estres:30,salud:55}:{hambre:65,sueno:75,higiene:70,felicidad:65,estres:25,salud:75};
 S.mode='ok';S.lastFed=now;S.lastRest=now;S.unhappySince=null;S.sleeping=null;S.light=true;S.away=null;
 ev(S,now,'junior','return',{reason:a.reason});
 mem(S,now,dead?'🌟':'🏡',dead?'Kooki Junior volvió a la vida':'Kooki Junior regresó a casa','Con las confesiones de Copito y Kooki, nuestro pequeñito volvió a casa. Las cartas quedaron guardadas.');}
const no=(msg,r)=>({ok:false,msg,r});
const A={
 feed(S,u,now,key){const F=FOODS[key],s=S.stats;if(!F)return no('');
  if(S.sleeping)return no('Shh… Kooki Junior está dormidito. 🌙');
  if(teenActive(S,now)&&(key==='zanahoria'||key==='lechuga')&&s.hambre>=15)return no(key==='zanahoria'?'No quiero zanahorias. Ya no soy un bebé. >:(':'¿Lechuga? Qué aburrido… no, gracias.','refuse');
  S.feeds=S.feeds.filter(t=>t>now-6*H);
  if(S.feeds.length>=6||s.hambre>=92)return no('Estoy llenito, de verdad. Mi pancita ya no cabe nada más. 🥹','full');
  if(F.cd&&now-S.special<F.cd)return no('La galletita estrellada es un premio. ¡Mañana otra vez! ⭐','full');
  s.hambre=cl(s.hambre+F.h);s.felicidad=cl(s.felicidad+F.f);s.estres=cl(s.estres-1);S.lastFed=now;S.feeds.push(now);if(key==='especial')S.special=now;
  care(S,u,now);ev(S,now,u,'feed',{food:key});first(S,'feed',now,'🍓','Primera comida',U[u].name+' le dio '+F.n.toLowerCase()+' por primera vez.',u);return{ok:true,food:key};},
 pet(S,u,now,n){if(S.sleeping)return no('Shh… está dormidito. 🌙');n=Math.max(1,Math.min(40,n|0));const b=S.budget,s=S.stats;
  b.v=Math.min(1,b.v+(now-b.t)/H*.5);b.t=now;let g=0,e=0;for(let i=0;i<n;i++){g+=2.2*b.v;e+=1.8*b.v;b.v=Math.max(0,b.v-.06);}
  s.felicidad=cl(s.felicidad+g);s.estres=cl(s.estres-e);care(S,u,now,n/10);
  const l=S.log[S.log.length-1];if(l&&l.type==='pet'&&l.who===u&&now-l.ts<10*MIN){l.d.n+=n;l.ts=now;}else ev(S,now,u,'pet',{n});
  first(S,'pet',now,'💜','Primer cariño',U[u].name+' acarició a Kooki Junior por primera vez.',u);return{ok:true};},
 bath(S,u,now){const s=S.stats;if(S.sleeping)return no('Shh… está dormidito. 🌙');if(s.higiene>=80)return no('¡Ya estoy limpiecito! Más tarde, ¿sí? 🫧','full');
  s.higiene=cl(s.higiene+65);s.estres=cl(s.estres-2);S.lastBath=now;care(S,u,now);ev(S,now,u,'bath',{});return{ok:true};},
 sleep(S,u,now){if(S.sleeping)return no('Ya está dormidito. 🌙');if(S.stats.sueno>85)return no('Todavía no tengo sueño… ¿jugamos un ratito más?','full');
  S.sleeping={since:now,by:u};S.light=true;care(S,u,now);ev(S,now,u,'sleep',{});first(S,'sleep',now,'🌙','Primer descanso',U[u].name+' arropó a Kooki Junior por primera vez.',u);return{ok:true};},
 wake(S,u,now){if(!S.sleeping)return no('Ya está despierto.');const early=S.stats.sueno<70;
  if(early){S.stats.felicidad=cl(S.stats.felicidad-10);S.stats.estres=cl(S.stats.estres+10);}
  S.sleeping=null;S.light=true;S.lastRest=now;care(S,u,now);ev(S,now,u,'wake',{early});return{ok:true,early};},
 light(S,u,now){if(!S.sleeping)return no('Primero hay que mandarlo a dormir. 🌙');S.light=!S.light;return{ok:true,light:S.light};},
 words(S,u,now,text){text=String(text||'').trim().slice(0,160);if(text.length<2)return no('Escribe algo bonito para él. 💜');
  S.words=S.words.filter(t=>t>now-3*H);const eff=S.words.length<3,s=S.stats;
  s.felicidad=cl(s.felicidad+(eff?6:1));s.estres=cl(s.estres-(eff?4:.5));S.words.push(now);S.dream={who:u,text};care(S,u,now);
  ev(S,now,u,'words',{text});first(S,'msg',now,'✉️','Primer mensaje',U[u].name+' le escribió algo bonito a Kooki Junior.',u);return{ok:true,eff};},
 note(S,u,now,text){text=String(text||'').trim().slice(0,400);if(text.length<2)return no('Escribe tu mensaje primero. ✉️');
  const m={id:uid(now),ts:now,from:u,to:other(u),text};S.msgs.push(m);if(S.msgs.length>300)S.msgs.shift();ev(S,now,u,'note',{id:m.id});
  first(S,'msg',now,'✉️','Primer mensaje',U[u].name+' dejó el primer mensaje en el buzón.',u);return{ok:true};},
 music(S,u,now){const eff=now-S.lastMusic>H;S.stats.estres=cl(S.stats.estres-(eff?8:1));S.lastMusic=now;
  const l=S.log[S.log.length-1];if(!(l&&l.type==='music'&&l.who===u&&now-l.ts<30*MIN))ev(S,now,u,'music',{});return{ok:true,eff};},
 seen(S,u,now){S.seen[u]=now;return{ok:true};},
 confess(S,u,now,text){if(S.mode==='ok'||!S.away)return no('Kooki Junior está en casa. 💜');text=String(text||'').trim();
  if(text.length<20)return no('Escríbela con tus propias palabras (mínimo 20 letras). ✍️');if(S.away.conf[u])return no('Tu confesión ya está guardada. ✓');
  S.away.conf[u]={text:text.slice(0,600),at:now};ev(S,now,u,'confess',{});const both=S.away.conf.copito&&S.away.conf.kooki;if(both)revive(S,now);return{ok:true,revived:!!both};}
};
function act(S,u,now,name,arg){settle(S,now);now=S.t;if(!U[u])return no('Usuario no válido.');
 if(S.mode!=='ok'&&name!=='confess'&&name!=='seen')return no('Kooki Junior no está en casa ahora…');return A[name](S,u,now,arg);}
function mood(S,now){if(S.mode==='dead')return'dead';if(S.sleeping)return'sleep';const s=S.stats;
 if(s.salud<30||s.hambre<12)return'weak';if(s.hambre<30)return'hungry';if(s.sueno<25)return'tired';if(s.estres>70)return'stress';
 if(teenActive(S,now)&&hash(Math.floor(now/40000))%100<55)return'teen';if(s.felicidad<35)return'sad';if(s.felicidad>70)return'happy';return'neutral';}
function phrase(S,now,seed){const m=mood(S,now),p=PH[m]||PH.neutral,d=S.dream;
 if(m==='sleep'&&d&&hash(Math.floor(now/30000))%2)return '💭 Estoy soñando con '+U[d.who].name+', que me dijo: «'+d.text+'»';return p[hash(Math.floor(now/30000)+(seed||0)*7919)%p.length];}
function warnings(S,now){const w=[];if(S.mode!=='ok')return w;const d=S.lastFed+C.DEAD-now;if(d<24*H)w.push({k:'hambre',left:d});
 if(!S.sleeping){const l=S.lastRest+C.NOSLEEP-now;if(l<24*H)w.push({k:'sueno',left:l});}
 if(S.unhappySince&&S.stats.hambre>=20){const l=S.unhappySince+C.SAD-now;if(l<24*H)w.push({k:'tristeza',left:l});}return w;}
function heart(S,now){const days=Math.min(7,Math.floor((now+TZ*H)/DAY-(S.born+TZ*H)/DAY)+1);let sum=0,tc=0,tk=0;
 for(let i=0;i<days;i++){const c=S.care[dayKey(now-i*DAY)]||{copito:0,kooki:0};tc+=c.copito;tk+=c.kooki;sum+=c.copito>0&&c.kooki>0?1:(c.copito>0||c.kooki>0)?.35:0;}
 const t=tc+tk;let lag=null;if(t>=6&&Math.max(tc,tk)/t>.82)lag=tc>tk?'kooki':'copito';
 const td=S.care[dayKey(now)]||{copito:0,kooki:0};return{pct:Math.round(sum/days*100),lag,today:{copito:td.copito>0,kooki:td.kooki>0}};}
function petBudget(S,now){return Math.min(1,S.budget.v+(now-S.budget.t)/H*.5);}
function describe(e){const n=U[e.who]?U[e.who].name:'Kooki Junior',d=e.d||{};
 switch(e.type){
  case'feed':return{ic:FOODS[d.food].ic,tx:n+' le dio '+FOODS[d.food].n.toLowerCase()};
  case'pet':return{ic:'💜',tx:n+' lo acarició'+(d.n>1?' ('+d.n+' mimos)':'')};
  case'bath':return{ic:'🫧',tx:n+' le dio un bañito'};
  case'sleep':return{ic:'🌙',tx:n+' lo mandó a dormir'};
  case'wake':return{ic:'☀️',tx:d.auto?'Kooki Junior despertó solito, bien descansado':n+' lo despertó'+(d.early?' (antes de tiempo 😴)':'')};
  case'words':return{ic:'✨',tx:n+' le dijo: “'+d.text+'”'};
  case'note':return{ic:'✉️',tx:n+' dejó una nota en el buzón'};
  case'music':return{ic:'🎵',tx:n+' puso música relajante'};
  case'level':return{ic:'🌟',tx:'Kooki Junior subió al nivel '+d.lv};
  case'teenEnd':return{ic:'🌈',tx:'Terminó la adolescencia de Kooki Junior'};
  case'dead':return{ic:'🕊️',tx:'Kooki Junior se durmió para siempre (48 h sin comer)'};
  case'away_sad':return{ic:'🎒',tx:'Kooki Junior se fue de casa (se sentía solito)'};
  case'away_sleep':return{ic:'😴',tx:'Kooki Junior se fue a descansar (72 h sin dormir)'};
  case'confess':return{ic:'✍️',tx:n+' escribió su confesión'};
  case'return':return{ic:'🏡',tx:'Kooki Junior volvió a casa'};
  case'both':return{ic:'👨‍👩‍👦',tx:'¡Vinieron los dos papás a verlo!'};
 }return{ic:'•',tx:e.type};}
const E={C,U,FOODS,STAGES,H,DAY,MIN,other,stageName,need,newState,settle,preview,act,mood,phrase,warnings,heart,petBudget,describe,teenActive,teenRefuses,dayKey,hash};
if(typeof module!=='undefined')module.exports=E;else root.Engine=E;
})(typeof window!=='undefined'?window:globalThis);
