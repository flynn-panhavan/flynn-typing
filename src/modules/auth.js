/* Sign in, create account, Google, password reset */
const $=id=>document.getElementById(id);
let up=false,working=false;
const MSG={'auth/invalid-credential':'Email or password is wrong.','auth/wrong-password':'Email or password is wrong.','auth/user-not-found':'Email or password is wrong.',
 'auth/email-already-in-use':'That email already has an account. Sign in instead.','auth/weak-password':'Choose a stronger password.','auth/too-many-requests':'Too many tries. Wait a moment.',
 'auth/network-request-failed':'No connection. Check your internet.','auth/operation-not-allowed':'This sign-in method is off in the Firebase console.',
 'auth/unauthorized-domain':'Add this website to Authorized domains in the Firebase console.','auth/operation-not-supported-in-this-environment':'Open the site through a web server, not as a file.','auth/popup-closed-by-user':''};
const say=(t)=>{$('au-error').textContent=t;$('au-error').hidden=!t};
function error(id,text){const e=$('e-'+id);e.textContent=text;e.hidden=!text;$(id).classList.toggle('is-bad',!!text);$(id).setAttribute('aria-invalid',!!text)}
function mode(next){
 up=next&&FT.site().allowSignup!==false;
 $('w-nm').hidden=$('w-pw2').hidden=!up;$('au-forgot').hidden=up;
 $('au-title').textContent=up?'Create your account':'Welcome back';
 $('au-submit').textContent=up?'Create account':'Sign in';
 $('pw').autocomplete=up?'new-password':'current-password';
 ['nm','em','pw','pw2'].forEach(i=>error(i,''));say('');
 $('au-in').setAttribute('aria-selected',!up);$('au-up').setAttribute('aria-selected',up);
}
const site=()=>{$('au-guest').hidden=FT.site().requireSignIn!==false;const off=FT.site().allowSignup===false;document.querySelector('.sg-tabs').hidden=off;$('au-closed').hidden=!off;if(off&&up)mode(false)};
window.addEventListener('ft:site',site);site();
$('au-in').onclick=()=>mode(false);$('au-up').onclick=()=>mode(true);
$('au-show').onchange=e=>{$('pw').type=$('pw2').type=e.target.checked?'text':'password'};
if(!FTC.auth){$('au-setup').hidden=false;document.querySelectorAll('#au-form input,#au-submit,#au-google,#au-forgot').forEach(e=>e.disabled=true)}
if(location.protocol==='file:')$('au-file').hidden=false;
FTC.on(u=>{if(u&&!working)location.replace(u.emailVerified||!up?'../../index.html':'verify.html');else if(!u&&FTC.notice)say(FTC.notice)});
async function run(button,fn){
 say('');working=true;SGS.busy(button,true);
 try{const to=await fn();location.replace(to||'../../index.html')}
 catch(e){working=false;SGS.busy(button,false);const m=MSG[e.code];say(m??e.message)}
}
/* wait until the profile is written (or refused) before leaving the page */
const settled=()=>new Promise((ok,no)=>{let t=setInterval(()=>{
 if(FTC.user){clearInterval(t);ok()}else if(FTC.notice&&!FTC.auth.currentUser){clearInterval(t);no(new Error(FTC.notice))}},100)});
$('au-google').onclick=e=>run(e.currentTarget,async()=>{await FTC.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());await settled()});
$('au-forgot').onclick=async()=>{
 const em=$('em').value.trim();if(!em||!$('em').checkValidity()){error('em','Enter your email first.');$('em').focus();return}
 error('em','');say('');
 try{await FTC.auth.sendPasswordResetEmail(em);SGS.toast({type:'info',title:'Check your inbox',message:'If that email has an account, a reset link is on its way.'})}
 catch(e){say(MSG[e.code]??e.message)}
};
$('au-form').onsubmit=e=>{
 e.preventDefault();if(!FTC.auth)return;
 const nm=$('nm').value.trim(),em=$('em').value.trim(),pw=$('pw').value;
 const checks={nm:up&&!nm?'Enter your name.':'',em:!em||!$('em').checkValidity()?'Enter a valid email.':'',pw:!pw?'Enter your password.':up&&pw.length<8?'Use at least 8 characters.':'',pw2:up&&$('pw2').value!==pw?'Passwords do not match.':''};
 let first='';for(const k in checks){error(k,checks[k]);if(checks[k]&&!first)first=k}
 if(first){$(first).focus();return}
 run($('au-submit'),async()=>{
  if(up){FTC.pendingName=nm;const c=await FTC.auth.createUserWithEmailAndPassword(em,pw);await c.user.updateProfile({displayName:nm});await c.user.sendEmailVerification().catch(()=>{})}
  else await FTC.auth.signInWithEmailAndPassword(em,pw);
  await settled();
  return up&&FTC.user&&!FTC.user.emailVerified?'verify.html':'';
 });
};
