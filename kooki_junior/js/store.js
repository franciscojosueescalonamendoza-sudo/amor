/* Capa de datos: MODO PRUEBA (localStorage) o FIREBASE (Firestore + Auth). Un solo documento compartido: kooki/home */
(function(root){
'use strict';
const E=root.Engine,CFG=root.APP_CONFIG||{},subs=[];
const emit=S=>subs.forEach(f=>f(S));
const clean=o=>JSON.parse(JSON.stringify(o));
const norm=p=>String(p||'').trim().toLowerCase();
let Store;
if(!CFG.firebase){
 /* ----- MODO PRUEBA: solo para probar en un dispositivo. La seguridad real viene con Firebase. ----- */
 const LK='kooki-home-v1',DK='kooki-dev-offset',UK='kooki-user';
 const hs=(s,seed=0)=>{let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0);};
 const PASS={copito:446058452100686,kooki:3195196683569642};
 const get=()=>{try{return JSON.parse(localStorage.getItem(LK))}catch(e){return null}};
 Store={kind:'local',
  now:()=>Date.now()+Number(localStorage.getItem(DK)||0),
  async ready(){return localStorage.getItem(UK)||null},
  async login(u,p){if(!PASS[u]||hs(norm(p))!==PASS[u])throw{code:'bad'};localStorage.setItem(UK,u);return u;},
  async logout(){localStorage.removeItem(UK);},
  async mutate(fn){const now=Store.now();let S=get()||E.newState(now);const r=fn(S,now);localStorage.setItem(LK,JSON.stringify(S));emit(S);return r;},
  subscribe(cb){subs.push(cb);const S=get();if(S)cb(S);addEventListener('storage',e=>{if(e.key===LK){const x=get();if(x)cb(x);}});},
  async presence(u){},
  skip(ms){localStorage.setItem(DK,String(Number(localStorage.getItem(DK)||0)+ms));},
  reset(){localStorage.removeItem(LK);localStorage.removeItem(DK);}};
}else{
 /* ----- FIREBASE ----- */
 firebase.initializeApp(CFG.firebase);
 const auth=firebase.auth(),db=firebase.firestore(),ref=db.collection('kooki').doc('home');
 const who=()=>{const m=auth.currentUser&&auth.currentUser.email;return Object.keys(E.U).find(k=>E.U[k].email===m)||null;};
 Store={kind:'firebase',
  now:()=>Date.now(),
  ready(){return new Promise(res=>{const off=auth.onAuthStateChanged(()=>{off();res(who());});});},
  async login(u,p){try{await auth.signInWithEmailAndPassword(E.U[u].email,norm(p));return u;}catch(e){throw{code:e.code||'err'};}},
  async logout(){await auth.signOut();},
  mutate(fn){return db.runTransaction(async tx=>{const snap=await tx.get(ref);const now=Date.now();const S=snap.exists?snap.data():E.newState(now);const r=fn(S,now);tx.set(ref,clean(S));return r;});},
  subscribe(cb,onErr){ref.onSnapshot(s=>{if(s.exists)cb(s.data());},e=>onErr&&onErr(e));},
  async presence(u){try{await ref.update({['presence.'+u]:Date.now()});}catch(e){}}};
}
root.Store=Store;
})(window);
