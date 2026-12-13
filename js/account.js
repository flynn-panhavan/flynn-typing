/* Account page */
const $=id=>document.getElementById(id);
FTC.on(u=>{
 $('loading').hidden=true;$('out').hidden=!!u;$('in').hidden=!u;
 $('off').hidden=!!FTC.auth;$('go').hidden=!FTC.auth;
 if(!u)return;
 SGS.avatar.render($('av'),{name:u.displayName,email:u.email,photo:u.photoURL});
 $('pname').textContent=u.displayName||'No name yet';$('pmail').textContent=u.email;$('nm').value=u.displayName||'';
 $('verified').hidden=!u.emailVerified;$('unverified').hidden=u.emailVerified;$('verify').hidden=u.emailVerified;
 $('to-admin').hidden=!FTC.isAdmin();
 $('pw-row').hidden=!u.providerData.some(p=>p.providerId==='password');
});
const fail=e=>SGS.toast.error(e.message);
$('name-form').onsubmit=async e=>{
 e.preventDefault();const n=$('nm').value.trim().slice(0,60),u=FTC.user;if(!n){$('nm').focus();return}
 try{await u.updateProfile({displayName:n});await FTC.db.collection('users').doc(u.uid).update({name:n});$('pname').textContent=n;SGS.avatar.render($('av'),{name:n,email:u.email,photo:u.photoURL});SGS.toast.ok('Name saved')}catch(x){fail(x)}
};
$('send').onclick=()=>FTC.user.sendEmailVerification().then(()=>SGS.toast.ok('Verification email sent')).catch(fail);
$('check').onclick=async()=>{try{await FTC.user.reload();await FTC.auth.currentUser.getIdToken(true);location.reload()}catch(x){fail(x)}};
$('reset').onclick=()=>FTC.auth.sendPasswordResetEmail(FTC.user.email).then(()=>SGS.toast.ok('Reset link sent')).catch(fail);
$('signout').onclick=()=>FTC.auth.signOut();
