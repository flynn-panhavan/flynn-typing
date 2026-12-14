/* Settings page */
const $=id=>document.getElementById(id);
$('kb-pref').checked=FT.prefs().showKb!==false;
$('kb-pref').addEventListener('change',e=>{FT.setPrefs({showKb:e.target.checked});SGS.toast({type:'ok',title:e.target.checked?'Keyboard hint on':'Keyboard hint off',key:'kb'})});
$('path-lock').checked=FT.prefs().pathLock!==false;
$('path-lock').addEventListener('change',e=>{FT.setPrefs({pathLock:e.target.checked});SGS.toast({type:'ok',title:e.target.checked?'Lesson path on':'All lessons open',key:'pl'})});
$('export').addEventListener('click',()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify({prefs:FT.prefs(),history:FT.history()},null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='flynn-typing-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 SGS.toast.ok('Backup downloaded')});
$('clear').addEventListener('click',()=>FT.clearHistory());
$('reset-look').addEventListener('click',()=>SGS.appearance.reset());
