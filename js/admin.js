/* Admin: site settings, typing content, users and the Firebase connection */
const $=id=>document.getElementById(id);
const TABS=['site','content','users','firebase'];
let tab=FTC.config?'site':'firebase',loaded=false;
const fail=e=>SGS.toast.error(FTC.denied(e)?'Refused. Publish database.rules.json and verify the admin email.':e.message);
function show(){
 const admin=FTC.isAdmin(),open=FTC.source!=='file';
 /* the Firebase tab stays reachable until the config is published, so a wrong one can be fixed */
 const allowed=TABS.filter(t=>admin||(t==='firebase'&&open));
 if(!allowed.includes(tab))tab=allowed[0]||'';
 TABS.forEach(t=>{$('p-'+t).hidden=t!==tab;const b=$('t-'+t);b.hidden=!allowed.includes(t);b.setAttribute('aria-selected',t===tab)});
 $('tabs').hidden=allowed.length<2;
 $('gate').hidden=admin||!FTC.config;
 $('gate-text').textContent=!FTC.user?'Sign in with the admin account to manage this site.':(FTC.user.email||'').toLowerCase()===FTC.ADMIN?'Verify your email on the Account page to unlock admin tools.':'This account is not the admin.';
 $('gate-link').href=FTC.user?'account.html':'auth.html';
 if(admin&&!loaded){loaded=true;load();users()}
}
TABS.forEach(t=>$('t-'+t).onclick=()=>{tab=t;show()});
async function load(){
 try{const s=await FTC.db.ref('config/app').once('value'),c=s.val()||{};
  $('allow').checked=c.allowSignup!==false;$('require').checked=c.requireSignIn!==false;$('news').value=c.announcement||'';
  $('words').value=c.words||'';$('quotes').value=c.quotes||'';$('replace').checked=!!c.replace;
  $('save-site').disabled=$('save-content').disabled=false;
 }catch(e){loaded=false;fail(e)}
}
async function save(button,data){
 SGS.busy(button,true);
 try{await FTC.db.ref('config/app').update(data);FT.setSite({...FT.site(),...data});SGS.toast.ok('Saved for everyone')}catch(e){fail(e)}
 SGS.busy(button,false);
}
$('site-form').onsubmit=e=>{e.preventDefault();save($('save-site'),{allowSignup:$('allow').checked,requireSignIn:$('require').checked,announcement:$('news').value.trim().slice(0,200)})};
$('content-form').onsubmit=e=>{e.preventDefault();save($('save-content'),{words:$('words').value.trim().slice(0,20000),quotes:$('quotes').value.trim().slice(0,20000),replace:$('replace').checked})};
const day=v=>Number.isFinite(v)?new Date(v).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'–';
let people=[];
let stopUsers=null;
/* live: new sign-ups and sign-ins appear without a refresh */
function users(){
 if(stopUsers)stopUsers();
 const q=FTC.db.ref('users').limitToFirst(500);
 const f=q.on('value',s=>{people=[];s.forEach(d=>{people.push({id:d.key,...d.val()})});draw()},fail);
 stopUsers=()=>q.off('value',f);
}
function draw(){
 const q=$('find').value.trim().toLowerCase(),list=people.filter(p=>((p.name||'')+' '+(p.email||'')).toLowerCase().includes(q));
 $('ucount').textContent=list.length+(list.length===1?' user':' users');
 const body=$('urows');body.textContent='';
 list.forEach(p=>{
  const tr=document.createElement('tr'),cell=v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td);return td};
  cell(p.name||'–');cell(p.email||'–');cell(day(p.createdAt));cell(day(p.lastSeen));
  const badge=document.createElement('span');badge.className='sg-badge '+(p.blocked?'danger':'ok');badge.textContent=p.blocked?'Blocked':'Active';cell('').appendChild(badge);
  const act=document.createElement('div'),self=p.id===FTC.user.uid;act.className='rowact';cell('').appendChild(act);
  const btn=(label,cls,f)=>{const b=document.createElement('button');b.type='button';b.className='sg-btn sm '+cls;b.textContent=label;b.onclick=f;act.appendChild(b)};
  if(!self)btn(p.blocked?'Unblock':'Block','',async()=>{
   if(!p.blocked&&!await SGS.confirm({title:'Block this user?',message:p.email+' will be signed out and can’t save results.',tone:'warn',confirmText:'Block user'}))return;
   try{await FTC.db.ref('users/'+p.id).update({blocked:!p.blocked});p.blocked=!p.blocked;draw();SGS.toast.ok(p.blocked?'User blocked':'User unblocked')}catch(e){fail(e)}});
  btn('Delete results','danger-outline',async()=>{
   if(!await SGS.confirm({title:'Delete results?',message:'Every saved result for '+p.email+' will be removed. This can’t be undone.',tone:'danger',confirmText:'Delete results'}))return;
   await FTC.clearResults(p.id);SGS.toast.ok('Results deleted')});
  body.appendChild(tr)});
}
$('find').oninput=draw;$('refresh').onclick=users;
/* Firebase connection */
const KEYS=['apiKey','authDomain','databaseURL','projectId','storageBucket','messagingSenderId','appId'];
function parse(){
 const t=$('cfg').value,c={};
 KEYS.forEach(k=>{const m=t.match(new RegExp('["\']?'+k+'["\']?\\s*:\\s*["\']([^"\'\\s]+)["\']'));if(m)c[k]=m[1]});
 const ok=c.apiKey&&c.authDomain&&c.projectId&&c.appId;
 $('cfg-error').hidden=!!ok;return ok?c:null;
}
if(FTC.config)$('cfg').value='const firebaseConfig = '+JSON.stringify(FTC.config,null,2)+';';
$('cfg-src').textContent=FTC.source==='file'?'Published (js/firebase-config.js)':FTC.source==='browser'?'This browser only':'Not connected';
$('cfg-src').className='sg-badge '+(FTC.source==='file'?'ok':'warn');
$('cfg-remove').hidden=FTC.source!=='browser';
$('cfg-form').onsubmit=e=>{e.preventDefault();const c=parse();if(!c)return;
 try{localStorage.setItem(FTC.LS,JSON.stringify(c));location.reload()}catch(x){fail(x)}};
$('cfg-download').onclick=()=>{const c=parse();if(!c)return;
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['window.FT_FIREBASE_CONFIG = '+JSON.stringify(c,null,2)+';\n'],{type:'text/javascript'}));
 a.href=url;a.download='firebase-config.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('cfg-remove').onclick=()=>{try{localStorage.removeItem(FTC.LS)}catch(e){}location.reload()};
$('rules').textContent=FT_RULES;
$('copy-rules').onclick=()=>navigator.clipboard.writeText(FT_RULES).then(()=>SGS.toast.ok('Rules copied'),()=>SGS.toast.warn('Select the text and copy it.'));
FTC.on(show);
FTR.cleanup(()=>{if(stopUsers)stopUsers()});
