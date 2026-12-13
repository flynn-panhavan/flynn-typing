/* Firebase: sign-in state, profile, result sync and site settings */
const FTC=(()=>{
 const ADMIN='panha.flynnman@gmail.com',LS='flynn-typing.firebase';
 const valid=c=>!!(c&&c.apiKey&&c.authDomain&&c.projectId&&c.appId);
 let local=null;try{local=JSON.parse(localStorage.getItem(LS))}catch(e){}
 const source=valid(window.FT_FIREBASE_CONFIG)?'file':valid(local)?'browser':'';
 const config=source==='file'?window.FT_FIREBASE_CONFIG:source==='browser'?local:null;
 const root=document.querySelector('link[href$="css/app.css"]').getAttribute('href').replace('css/app.css','');
 let auth=null,db=null,user=null,known=false,notice='';
 const subs=[];
 const api={ADMIN,LS,source,config,root,pendingName:'',
  get auth(){return auth},get db(){return db},get user(){return user},
  get notice(){return notice},
  isAdmin:()=>!!user&&(user.email||'').toLowerCase()===ADMIN&&user.emailVerified,
  on(f){subs.push(f);if(known)f(user)},
  saveResult(r){
   if(!db||!user)return;const id=user.uid;
   db.collection('users').doc(id).collection('results').doc(String(r.t)).set(r)
    .then(()=>FT.setList(id,FT.list(id).map(x=>{if(x.t===r.t)delete x.p;return x}))).catch(()=>{});
  },
  async clearResults(id){
   id=id||(user&&user.uid);if(!db||!id)return;
   try{const col=db.collection('users').doc(id).collection('results');
    for(;;){const s=await col.limit(400).get();if(s.empty)break;const b=db.batch();s.forEach(d=>b.delete(d.ref));await b.commit()}
   }catch(e){SGS.toast.error('Couldn’t remove the cloud copy. Check your connection and try again.')}
  }
 };
 function emit(){
  known=true;const a=document.getElementById('nav-admin');if(a)a.hidden=!api.isAdmin();
  subs.forEach(f=>f(user));gate();
 }
 function gate(){
  if(known&&!user&&config&&document.body.hasAttribute('data-gate')&&FT.site().requireSignIn)location.replace(root+'pages/auth.html');
 }
 async function profile(u){
  const ref=db.collection('users').doc(u.uid),now=firebase.firestore.FieldValue.serverTimestamp();
  const snap=await ref.get();
  if(!snap.exists){await ref.set({name:u.displayName||api.pendingName||'',email:u.email,createdAt:now,lastSeen:now});return true}
  if(snap.data().blocked)return false;
  await ref.update({lastSeen:now,email:u.email});return true;
 }
 async function sync(u){
  const s=await db.collection('users').doc(u.uid).collection('results').orderBy('t','desc').limit(200).get();
  const map=new Map();s.forEach(d=>map.set(d.data().t,d.data()));
  /* results made as a guest, or not yet uploaded, join the account */
  const todo=[...FT.list(''),...FT.list(u.uid).filter(r=>r.p)].filter(r=>!map.has(r.t));
  todo.forEach(r=>map.set(r.t,{...r,p:true}));
  FT.setList(u.uid,[...map.values()].sort((a,b)=>b.t-a.t));FT.setList('',[]);
  todo.forEach(r=>{const c={...r};delete c.p;api.saveResult(c)});
  window.dispatchEvent(new Event('ft:synced'));
 }
 function loadSite(){
  return db.collection('config').doc('app').get().then(s=>{
   const v=s.exists?s.data():{};
   if(JSON.stringify(v)!==JSON.stringify(FT.site())){FT.setSite(v);window.dispatchEvent(new Event('ft:site'))}
   gate();
  }).catch(()=>{});
 }
 if(config){
  try{
   firebase.initializeApp(config);auth=firebase.auth();db=firebase.firestore();
   loadSite();
   auth.onAuthStateChanged(async u=>{
    if(!u){user=null;FT.setUid('');emit();return}
    let ok=true;
    try{ok=await profile(u);if(!ok)notice='This account is blocked. Contact the site admin.'}
    catch(e){if(e.code==='permission-denied'){ok=false;notice='New accounts are turned off, or the database rules are not published yet.'}}
    if(!ok&&(u.email||'').toLowerCase()!==ADMIN){await auth.signOut();return}
    user=u;FT.setUid(u.uid);emit();
    sync(u).catch(()=>{});
   });
  }catch(e){console.warn('Firebase did not start:',e.message);setTimeout(emit)}
 }else{FT.setUid('');setTimeout(emit)}
 return api;
})();
