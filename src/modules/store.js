/* Saved options, test history (per account) and the cached site settings */
const FT=(()=>{
 const P='flynn-typing.prefs',H='flynn-typing.history',U='flynn-typing.uid',C='flynn-typing.site';
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
 const prefs=()=>{const v=read(P,{});return v&&typeof v==='object'?v:{}};
 const uid=()=>{const v=read(U,'');return typeof v==='string'?v:''};
 const key=id=>id?H+'.'+id:H;
 const list=id=>{const v=read(key(id),[]);return Array.isArray(v)?v.filter(r=>r&&Number.isFinite(r.wpm)&&Number.isFinite(r.t)):[]};
 const setList=(id,v)=>write(key(id),v.slice(0,200));
 return{
  prefs,uid,list,setList,
  setUid:id=>write(U,id),
  history:()=>list(uid()),
  setPrefs:o=>write(P,{...prefs(),...o}),
  addResult:r=>{const id=uid();setList(id,[id?{...r,p:true}:r,...list(id)]);if(typeof FTC!=='undefined')FTC.saveResult(r)},
  clearHistory:()=>{setList(uid(),[]);if(typeof FTC!=='undefined')FTC.clearResults()},
  site:()=>{const v=read(C,{});return v&&typeof v==='object'?v:{}},
  setSite:v=>write(C,v),
  /* typing colours (Settings > Typing colours): CSS variables on <html>, empty = the theme's own colour */
  applyColors:()=>{
   const c=prefs().colors||{},r=document.documentElement,M={typed:['--ft-typed','--ft-hit'],upcoming:['--ft-upcoming'],miss:['--ft-miss'],caret:['--ft-caret']};
   Object.keys(M).forEach(k=>M[k].forEach(v=>/^#[0-9a-f]{6}$/i.test(c[k]||'')?r.style.setProperty(v,c[k]):r.style.removeProperty(v)));
  }
 };
})();
try{FT.applyColors()}catch(e){}
