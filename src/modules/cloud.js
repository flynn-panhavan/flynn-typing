/* Firebase (Realtime Database): sign-in state, profile, live result sync and site settings */
const FTC=(()=>{
 const ADMIN='panha.flynnman@gmail.com',LS='flynn-typing.firebase';
 const valid=c=>!!(c&&c.apiKey&&c.authDomain&&c.projectId&&c.appId);
 let local=null;try{local=JSON.parse(localStorage.getItem(LS))}catch(e){}
 const source=valid(window.FT_FIREBASE_CONFIG)?'file':valid(local)?'browser':'';
 const config=source==='file'?window.FT_FIREBASE_CONFIG:source==='browser'?local:null;
 /* absolute, so it stays right after the router moves between /index.html and /pages/ */
 const root=new URL(document.querySelector('link[href$="src/styles/app.css"]').getAttribute('href').replace('src/styles/app.css',''),document.baseURI).href;
 let auth=null,db=null,user=null,known=false,notice='';
 let stopResults=null,stopBlock=null;
 const subs=[];
 const denied=e=>/permission[_-]denied/i.test((e&&e.code)||'');
 const api={ADMIN,LS,source,config,root,pendingName:'',denied,
  get auth(){return auth},get db(){return db},get user(){return user},
  get notice(){return notice},
  isAdmin:()=>!!user&&(user.email||'').toLowerCase()===ADMIN&&user.emailVerified,
  on(f){subs.push(f);if(known)f(user);return()=>{const i=subs.indexOf(f);if(i>=0)subs.splice(i,1)}},
  saveResult(r){
   if(!db||!user)return;const id=user.uid;
   db.ref('results/'+id+'/'+r.t).set(r)
    .then(()=>FT.setList(id,FT.list(id).map(x=>{if(x.t===r.t)delete x.p;return x}))).catch(()=>{});
  },
  async clearResults(id){
   id=id||(user&&user.uid);if(!db||!id)return;
   try{await db.ref('results/'+id).remove()}
   catch(e){SGS.toast.error('Couldn’t remove the cloud copy. Check your connection and try again.')}
  }
 };
 function emit(){
  known=true;const a=document.getElementById('nav-admin');if(a)a.hidden=!api.isAdmin();
  subs.forEach(f=>f(user));gate();
 }
 function gate(){
  if(known&&!user&&document.body.hasAttribute('data-gate')&&FT.site().requireSignIn!==false)location.replace(root+'pages/auth.html');
 }
 async function profile(u){
  const ref=db.ref('users/'+u.uid),now=firebase.database.ServerValue.TIMESTAMP;
  const snap=await ref.once('value');
  if(!snap.exists()){await ref.set({name:(u.displayName||api.pendingName||'').slice(0,60),email:u.email,createdAt:now,lastSeen:now});return true}
  if(snap.val().blocked)return false;
  await ref.update({lastSeen:now,email:u.email});return true;
 }
 /* live: results follow the account on every device, and a block takes effect at once */
 function watch(u){
  unwatch();
  /* results made as a guest, or not yet uploaded, join the account */
  const mine=FT.list(u.uid),guest=FT.list(''),have=new Set(mine.map(r=>r.t));
  const joined=guest.filter(r=>!have.has(r.t)).map(r=>({...r,p:true}));
  if(joined.length){FT.setList(u.uid,[...joined,...mine].sort((a,b)=>b.t-a.t))}
  FT.setList('',[]);
  FT.list(u.uid).filter(r=>r.p).forEach(r=>{const c={...r};delete c.p;api.saveResult(c)});
  const q=db.ref('results/'+u.uid).orderByChild('t').limitToLast(200);
  const onResults=q.on('value',s=>{
   const map=new Map();s.forEach(d=>{const v=d.val();if(v&&Number.isFinite(v.t))map.set(v.t,v)});
   FT.list(u.uid).filter(r=>r.p&&!map.has(r.t)).forEach(r=>map.set(r.t,r));
   FT.setList(u.uid,[...map.values()].sort((a,b)=>b.t-a.t));
   window.dispatchEvent(new Event('ft:synced'));
  },()=>{});
  stopResults=()=>q.off('value',onResults);
  const b=db.ref('users/'+u.uid+'/blocked');
  const onBlock=b.on('value',s=>{
   if(s.val()===true&&(u.email||'').toLowerCase()!==ADMIN){notice='This account is blocked. Contact the site admin.';auth.signOut()}
  },()=>{});
  stopBlock=()=>b.off('value',onBlock);
 }
 function unwatch(){if(stopResults)stopResults();if(stopBlock)stopBlock();stopResults=stopBlock=null}
 /* live: the admin's site settings reach every open page */
 function loadSite(){
  db.ref('config/app').on('value',s=>{
   const v=s.val()||{};
   if(JSON.stringify(v)!==JSON.stringify(FT.site())){FT.setSite(v);window.dispatchEvent(new Event('ft:site'))}
   gate();
  },()=>{});
 }
 if(config){
  try{
   firebase.initializeApp(config);auth=firebase.auth();
   /* databaseURL is optional for projects in the default (us-central1) region */
   db=firebase.database();
   loadSite();
   auth.onAuthStateChanged(async u=>{
    if(!u){unwatch();user=null;FT.setUid('');emit();return}
    /* the database rules read email_verified from the sign-in token, which can be older than the account:
       refresh it so a freshly verified admin is not refused */
    if((u.email||'').toLowerCase()===ADMIN){
     try{if(!u.emailVerified)await u.reload();
      const r=await u.getIdTokenResult();
      if(u.emailVerified&&r.claims.email_verified!==true)await u.getIdToken(true)}catch(e){}
    }
    let ok=true;
    try{ok=await profile(u);if(!ok)notice='This account is blocked. Contact the site admin.'}
    catch(e){if(denied(e)){ok=false;notice='New accounts are turned off, or the database rules are not published yet.'}}
    if(!ok&&(u.email||'').toLowerCase()!==ADMIN){await auth.signOut();return}
    user=u;FT.setUid(u.uid);emit();
    watch(u);
   });
  }catch(e){console.warn('Firebase did not start:',e.message);setTimeout(emit)}
 }else{FT.setUid('');setTimeout(emit)}
 return api;
})();
