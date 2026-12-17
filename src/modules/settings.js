/* Settings page */
const $=id=>document.getElementById(id);
$('kb-pref').checked=FT.prefs().showKb!==false;
$('kb-pref').addEventListener('change',e=>{FT.setPrefs({showKb:e.target.checked});SGS.toast({type:'ok',title:e.target.checked?'Keyboard hint on':'Keyboard hint off',key:'kb'})});
$('export').addEventListener('click',()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify({prefs:FT.prefs(),history:FT.history()},null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='flynn-typing-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 SGS.toast.ok('Backup downloaded')});
$('clear').addEventListener('click',()=>FT.clearHistory());
$('reset-look').addEventListener('click',()=>SGS.appearance.reset());

{const s=FTSND.get();$('snd-on').checked=s.on;$('snd-type').value=s.type;$('snd-vol').value=s.vol;$('snd-err').checked=s.err}
$('snd-on').onchange=e=>FTSND.set({on:e.target.checked});
$('snd-type').onchange=e=>{FTSND.set({type:e.target.value});FTSND.play('key')};
$('snd-vol').onchange=e=>{FTSND.set({vol:+e.target.value});FTSND.play('key')};
$('snd-err').onchange=e=>FTSND.set({err:e.target.checked});
$('snd-test').onclick=()=>{if(!FTSND.get().on){SGS.toast({type:'warn',title:'Turn typing sound on first',key:'snd'});return}[0,110,220,360].forEach((t,i)=>setTimeout(()=>FTSND.play(i===3?'big':'key'),t))};
