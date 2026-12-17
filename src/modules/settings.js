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

/* Typing colours: running text, coming-up text, mistakes and caret. Saved in the browser (prefs.colors) and applied on every page. */
{
 const KEYS=['typed','upcoming','miss','caret'],HEX=/^#[0-9a-f]{6}$/i;
 const PRESETS=[['','Theme'],['#14a08f','Teal'],['#3b82f6','Blue'],['#8b5cf6','Violet'],['#ec4899','Pink'],['#f97316','Orange'],['#d4a017','Gold'],['#22a35a','Green']];
 const prev=$('ct-prev'),box=$('ct-presets');
 const sample={typed:()=>prev.querySelector('i.c'),upcoming:()=>prev.querySelector('i.u'),miss:()=>prev.querySelector('i.e'),caret:()=>prev.querySelector('.pcar')};
 /* the browser may report a colour as rgb() or color(srgb ...); either way it becomes #rrggbb for the picker */
 const hex=css=>{const n=(css.match(/-?\d*\.?\d+/g)||[]).map(Number);if(n.length<3)return'#000000';const f=/^color\(/.test(css)?255:1;return'#'+n.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,'0')).join('')};
 const cur=()=>{const c=FT.prefs().colors;return c&&typeof c==='object'?c:{}};
 PRESETS.forEach(([c,n])=>{const b=document.createElement('button');b.type='button';b.className='sg-swatch ct-sw';b.dataset.c=c;b.setAttribute('aria-label',n);b.title=n;if(c)b.style.setProperty('--sw',c);box.appendChild(b)});
 function refresh(){
  const c=cur();
  KEYS.forEach(k=>{
   const on=HEX.test(c[k]||''),el=sample[k](),inp=$('ct-'+k);
   inp.value=on?c[k]:hex(getComputedStyle(el)[k==='caret'?'backgroundColor':'color']);
   document.querySelector('[data-ct-reset="'+k+'"]').hidden=!on;
  });
  box.querySelectorAll('.ct-sw').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c||'')===(HEX.test(c.typed||'')?c.typed.toLowerCase():''))));
 }
 function set(k,v){
  const c={...cur()};if(v)c[k]=v.toLowerCase();else delete c[k];
  FT.setPrefs({colors:c});FT.applyColors();refresh();
 }
 document.querySelectorAll('[data-ct]').forEach(i=>i.addEventListener('input',()=>set(i.dataset.ct,i.value)));
 document.querySelectorAll('[data-ct-reset]').forEach(b=>b.addEventListener('click',()=>set(b.dataset.ctReset,'')));
 box.addEventListener('click',e=>{const b=e.target.closest('.ct-sw');if(b)set('typed',b.dataset.c)});
 $('ct-reset').addEventListener('click',()=>{FT.setPrefs({colors:{}});FT.applyColors();refresh();SGS.toast({type:'ok',title:'Colours reset',key:'ct'})});
 /* the theme's own colours change with light/dark, so the pickers show the new ones */
 const onTheme=e=>{if(e.target.closest&&e.target.closest('[data-sg-theme],[data-sg-theme-toggle]'))setTimeout(refresh,80)};
 typeof FTR!=='undefined'?FTR.listen(document,'click',onTheme):document.addEventListener('click',onTheme);
 refresh();
}
