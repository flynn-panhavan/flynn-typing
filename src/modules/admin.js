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
 $('gate').hidden=admin||!FTC.config;$('rules-note').hidden=!admin;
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
 $('ucount').textContent=list.length+(list.length===1?' member':' members');
 $('uempty').hidden=!!list.length;
 const body=$('urows');body.textContent='';
 list.forEach(p=>{
  const tr=document.createElement('tr'),cell=(v,cls)=>{const td=document.createElement('td');if(cls)td.className=cls;if(v!=null)td.textContent=v;tr.appendChild(td);return td};
  /* member: avatar, name and email */
  const box=document.createElement('div'),av=document.createElement('span'),t=document.createElement('span'),s=document.createElement('strong'),e=document.createElement('small');
  box.className='sg-row';av.className='sg-avatar sm';av.setAttribute('aria-hidden','true');av.textContent=SGS.avatar.initials(p.name,p.email);
  s.textContent=p.name||'–';e.className='sg-row-sub';e.textContent=p.email||'–';t.className='t';t.appendChild(s);t.appendChild(e);box.appendChild(av);box.appendChild(t);cell().appendChild(box);
  const adm=(p.email||'').toLowerCase()===FTC.ADMIN,role=document.createElement('span');
  role.className='sg-badge '+(adm?'accent':'plain');role.textContent=adm?'Administrator':'Member';cell().appendChild(role);
  cell(day(p.createdAt));cell(day(p.lastSeen));
  const badge=document.createElement('span');badge.className='sg-badge '+(p.blocked?'danger':'ok');badge.textContent=p.blocked?'Blocked':'Active';cell().appendChild(badge);
  const act=document.createElement('div'),self=p.id===FTC.user.uid;act.className='rowact';cell().appendChild(act);
  const btn=(label,cls,f)=>{const b=document.createElement('button');b.type='button';b.className='sg-btn sm '+cls;b.textContent=label;b.onclick=f;act.appendChild(b)};
  if(!self)btn(p.blocked?'Unblock':'Block','',async()=>{
   if(!p.blocked&&!await SGS.confirm({title:'Block this member?',message:p.email+' will be signed out and can’t save results.',tone:'warn',confirmText:'Block member'}))return;
   try{await FTC.db.ref('users/'+p.id).update({blocked:!p.blocked});p.blocked=!p.blocked;draw();SGS.toast.ok(p.blocked?'Member blocked':'Member unblocked')}catch(e){fail(e)}});
  btn('Delete results','danger-outline',async()=>{
   if(!await SGS.confirm({title:'Delete results?',message:'Every saved result for '+p.email+' will be removed. This can’t be undone.',tone:'danger',confirmText:'Delete results'}))return;
   await FTC.clearResults(p.id);SGS.toast.ok('Results deleted')});
  body.appendChild(tr)});
}
$('find').oninput=draw;$('refresh').onclick=users;
/* Firebase connection: paste a config and the fields fill in, or type them */
const KEYS=['apiKey','authDomain','databaseURL','projectId','storageBucket','messagingSenderId','appId'],NEED=['apiKey','authDomain','projectId','appId'];
const fld=k=>$('c-'+k);
function fill(c){KEYS.forEach(k=>{fld(k).value=(c&&c[k])||''})}
function read(){const c={};KEYS.forEach(k=>{const v=fld(k).value.trim();if(v)c[k]=v});return c}
function parse(){
 const c=read(),miss=NEED.filter(k=>!c[k]);
 KEYS.forEach(k=>fld(k).classList.toggle('is-bad',miss.includes(k)));
 $('cfg-error').hidden=!miss.length;
 if(miss.length){fld(miss[0]).focus();return null}
 return c;
}
$('cfg').addEventListener('input',()=>{
 const t=$('cfg').value,c={};
 KEYS.forEach(k=>{const m=t.match(new RegExp('["\']?'+k+'["\']?\\s*:\\s*["\'`]([^"\'`\\s]+)["\'`]'));if(m)c[k]=m[1]});
 if(!c.apiKey)return;
 fill(c);$('cfg-error').hidden=true;KEYS.forEach(k=>fld(k).classList.remove('is-bad'));
 SGS.toast({type:'ok',title:'Fields filled in',message:'Check them, then save.',key:'paste'});
});
if(FTC.config)fill(FTC.config);
const SRC={file:['Published (src/config/firebase-config.js)','ok'],browser:['This browser only','warn']}[FTC.source]||['Not connected','warn'];
$('cfg-src').textContent=SRC[0];$('cfg-src').className='sg-badge '+SRC[1];
$('cfg-lead').textContent=FTC.source==='file'?'Every visitor connects with the settings in src/config/firebase-config.js. Changes made here only affect this browser until you replace that file.':'This browser uses the settings saved here. Download firebase-config.js and upload it with the site so every member connects automatically.';
$('cfg-remove').hidden=FTC.source!=='browser';
$('cfg-form').onsubmit=e=>{e.preventDefault();const c=parse();if(!c)return;
 try{localStorage.setItem(FTC.LS,JSON.stringify(c));location.reload()}catch(x){fail(x)}};
$('cfg-download').onclick=()=>{const c=parse();if(!c)return;
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['window.FT_FIREBASE_CONFIG = '+JSON.stringify(c,null,2)+';\n'],{type:'text/javascript'}));
 a.href=url;a.download='firebase-config.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);SGS.toast.ok('firebase-config.js downloaded')};
$('cfg-remove').onclick=async()=>{
 if(!await SGS.confirm({title:'Remove the connection?',message:'This browser will stop using these Firebase settings.',tone:'warn',confirmText:'Remove'}))return;
 try{localStorage.removeItem(FTC.LS)}catch(e){}location.reload()};
$('rules').textContent=FT_RULES;
$('copy-rules').onclick=()=>navigator.clipboard.writeText(FT_RULES).then(()=>SGS.toast.ok('Rules copied'),()=>SGS.toast.warn('Select the text and copy it.'));
FTC.on(show);
FTR.cleanup(()=>{if(stopUsers)stopUsers()});
