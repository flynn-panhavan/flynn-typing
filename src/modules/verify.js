/* Check-your-email screen */
const $=id=>document.getElementById(id);
const say=(t,c)=>{const m=$('msg');m.className='sg-note'+(c?' '+c:'');m.textContent=t;m.hidden=!t};
let wait=0;
FTC.on(u=>{
 if(!u){location.replace('auth.html');return}
 if(u.emailVerified){location.replace('../../index.html');return}
 $('vmail').textContent=u.email;
});
$('check').onclick=async()=>{
 SGS.busy($('check'),true);
 try{await FTC.user.reload();await FTC.auth.currentUser.getIdToken(true);
  if(FTC.auth.currentUser.emailVerified)location.replace('../../index.html');
  else say('Not verified yet. Open the link in the email first, then try again.','warn')}
 catch(e){say(e.message,'danger')}
 SGS.busy($('check'),false);
};
$('resend').onclick=async()=>{
 if(wait)return;const b=$('resend');
 try{await FTC.user.sendEmailVerification()}catch(e){say(e.code==='auth/too-many-requests'?'Too many tries. Wait a moment.':e.message,'danger');return}
 SGS.toast({type:'ok',title:'Email sent again'});wait=45;b.disabled=true;
 const t=setInterval(()=>{wait--;if(wait<=0){clearInterval(t);b.disabled=false;b.innerHTML='<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> Send the email again'}else b.textContent='Send again in '+wait+' s'},1000);
};
$('other').onclick=()=>FTC.auth.signOut();
