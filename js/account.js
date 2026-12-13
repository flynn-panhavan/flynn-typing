/* Account page: profile, photo, completeness */
const $=id=>document.getElementById(id);
let photo='',bioSaved='';
const fail=e=>SGS.toast.error(FTC.denied(e)?'Refused. The admin must publish the latest database rules.':e.message);
function look(){
 const u=FTC.user;if(!u)return;
 const n=$('nm').value.trim()||u.displayName||'';
 SGS.avatar.render($('av'),{name:n,email:u.email,photo});SGS.avatar.render($('form-av'),{name:n,email:u.email,photo});
 $('pname').textContent=n||'No name yet';$('photo-del').hidden=!photo;
 const todo=[[!!(u.displayName||n),'name'],[!!photo,'photo'],[!!bioSaved,'about you'],[u.emailVerified,'verified email']];
 const done=todo.filter(t=>t[0]).length,pct=Math.round(done/todo.length*100);
 $('pct').textContent=pct+'%';$('meter').style.setProperty('--value',pct+'%');
 $('missing').textContent=done===todo.length?'Your profile is complete.':'Still to add: '+todo.filter(t=>!t[0]).map(t=>t[1]).join(', ')+'.';
}
const count=()=>{$('bio-n').textContent=$('bio').value.length+' / 280'};
let fill='';
FTC.on(async u=>{
 $('loading').hidden=true;$('out').hidden=!!u;$('in').hidden=!u;
 $('off').hidden=!!FTC.auth;$('go').hidden=!FTC.auth;
 if(!u)return;
 $('pmail').textContent=$('pmail2').textContent=u.email;
 $('verified').hidden=!u.emailVerified;$('unverified').hidden=u.emailVerified;$('verify').hidden=u.emailVerified;
 $('to-admin').hidden=!FTC.isAdmin();
 $('pw-row').hidden=!u.providerData.some(p=>p.providerId==='password');
 if(fill!==u.uid){
  fill=u.uid;$('nm').value=u.displayName||'';look();
  try{const[p,b]=await Promise.all([FTC.db.ref('photos/'+u.uid).once('value'),FTC.db.ref('users/'+u.uid+'/bio').once('value')]);
   photo=p.val()||'';bioSaved=b.val()||'';$('bio').value=bioSaved;count()}catch(e){}
 }
 look();
});
$('bio').oninput=count;$('nm').oninput=look;
$('photo-pick').onclick=()=>$('photo-file').click();
$('photo-file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f||!FTC.user)return;
 try{const d=await SGS.avatar.fromFile(f,{size:192,quality:.82});
  if(d.length>60000)throw new Error('That photo is too large. Choose a smaller one.');
  await FTC.db.ref('photos/'+FTC.user.uid).set(d);photo=d;look();SGS.toast.ok('Photo saved')}catch(x){fail(x)}
};
$('photo-del').onclick=async()=>{try{await FTC.db.ref('photos/'+FTC.user.uid).remove();photo='';look();SGS.toast.ok('Photo removed')}catch(x){fail(x)}};
$('name-form').onsubmit=async e=>{
 e.preventDefault();const n=$('nm').value.trim().slice(0,60),b=$('bio').value.trim().slice(0,280),u=FTC.user;if(!n){$('nm').focus();return}
 try{await u.updateProfile({displayName:n});await FTC.db.ref('users/'+u.uid).update({name:n,bio:b});bioSaved=b;look();SGS.toast.ok('Profile saved')}catch(x){fail(x)}
};
$('reset').onclick=()=>FTC.auth.sendPasswordResetEmail(FTC.user.email).then(()=>SGS.toast.ok('Reset link sent')).catch(fail);
$('signout').onclick=()=>FTC.auth.signOut();
