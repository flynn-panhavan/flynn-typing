/* Motion for Flynn Typing, built on anime.js (js/vendor/anime.umd.min.js).
   Loaded once on every page. Rules it keeps:
   - only transform and opacity move (plus the results chart line), so it stays smooth;
   - every inline style it sets is removed when the animation ends, so the theme's hover and press effects keep working;
   - nothing runs in Calm motion (Settings) or when the system asks for reduced motion;
   - if anime.js is missing or something throws, the app behaves exactly as before. */
window.FTM=(()=>{
 const A=window.anime,root=document.documentElement,$=id=>document.getElementById(id);
 const api={};
 if(!A)return new Proxy(api,{get:(t,k)=>t[k]||(()=>{})});
 root.classList.add('ftm');
 const reduced=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 const on=()=>!reduced()&&root.dataset.motion!=='calm';
 const shown=e=>!!e&&e.getClientRects().length>0;
 const list=(r,s)=>[...r.querySelectorAll(s)];
 const done=(els,props)=>()=>els.forEach(e=>props.forEach(p=>e.style.removeProperty(p)));
 const guard=f=>(...a)=>{try{return f(...a)}catch(e){console.warn('motion:',e)}};
 let routeAt=0;
 const fresh=()=>document.readyState==='loading'||performance.now()-routeAt<450;

 /* soft rise-in for a group of elements, one after another */
 function rise(els,o={}){
  els=els.filter(shown);if(!els.length)return;
  A.remove(els);
  A.animate(els,{opacity:[0,1],translateY:[o.y??18,0],scale:[o.s??.985,1],
   delay:A.stagger(o.gap??42,{start:o.start||0}),duration:o.d??680,ease:o.ease||'outExpo',
   onComplete:done(els,['opacity','transform'])});
 }
 /* quick springy pop for one element */
 function pop(el,o={}){
  if(!on()||!shown(el))return;
  A.remove(el);
  A.animate(el,{scale:[o.from??.86,1],duration:o.d??650,ease:'outElastic(1,.55)',onComplete:done([el],['transform'])});
 }
 /* numbers count up from zero to what the page already wrote */
 function count(el,ms=1100){
  const tn=[...el.childNodes].find(n=>n.nodeType===3&&/\d/.test(n.nodeValue));if(!tn)return;
  const m=tn.nodeValue.match(/^(\s*)(\d[\d,]*)(\.\d+)?([\s\S]*)$/);if(!m)return;
  const dec=m[3]?m[3].length-1:0,comma=m[2].includes(','),end=parseFloat(m[2].replace(/,/g,'')+(m[3]||''));
  if(!(end>0))return;
  const fmt=v=>comma?v.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec}):v.toFixed(dec);
  const o={v:0},final=tn.nodeValue;let last=tn.nodeValue=m[1]+fmt(0)+m[4],an=null;
  an=A.animate(o,{v:end,duration:ms,ease:'outCubic',
   onUpdate:()=>{if(tn.nodeValue!==last){an&&an.pause();return}last=tn.nodeValue=m[1]+fmt(o.v)+m[4]},
   onComplete:()=>{if(tn.nodeValue===last)tn.nodeValue=final}});
 }
 /* progress bars fill with the theme's spring */
 function meters(scope,delay=250){
  list(scope,'.sg-meter').filter(shown).forEach((m,i)=>{
   const v=m.style.getPropertyValue('--value')||getComputedStyle(m).getPropertyValue('--value');
   if(!parseFloat(v))return;
   m.style.setProperty('--value','0%');
   setTimeout(()=>m.style.setProperty('--value',v.trim()),delay+i*60);
  });
 }

 /* ---------- page ---------- */
 function chrome(){
  if(!on())return;
  const phone=innerWidth<=820;
  const s=list(document,'.sg-side > *').filter(shown);
  if(s.length)A.animate(s,{opacity:[0,1],[phone?'translateY':'translateX']:[phone?16:-14,0],delay:A.stagger(40),duration:700,ease:'outExpo',onComplete:done(s,['opacity','transform'])});
  const t=document.querySelector('.sg-top');
  if(t&&shown(t))A.animate(t,{opacity:[0,1],translateY:[-10,0],duration:650,ease:'outExpo',onComplete:done([t],['opacity','transform'])});
 }
 function run(main){
  if(!on())return;
  main=main||document.querySelector('main.sg-page')||document.querySelector('.sg-auth');
  if(!main)return;
  let t;
  if(main.classList.contains('sg-auth'))t=list(main,'.sg-brand-panel, .sg-auth-wrap > *');
  else{const w=main.querySelector(':scope > .sg-stack')||main;
   t=[...w.children].filter(e=>!e.dataset.ftm&&!/^(INPUT|SCRIPT)$/.test(e.tagName))}
  rise(t.slice(0,12));
  list(main,'.sg-stat-value').forEach(e=>count(e));
  meters(main);
 }
 /* called by the router after a page swap, and once when a page first loads */
 api.enter=guard(main=>{routeAt=performance.now();requestAnimationFrame(()=>guard(run)(main))});

 /* ---------- typing test ---------- */
 api.words=guard(back=>{
  if(!on())return;
  const p=$('play');
  if(back&&p){A.remove(p);A.animate(p,{opacity:[0,1],translateY:[14,0],duration:560,ease:'outExpo',onComplete:done([p],['opacity','transform'])})}
  const w=list(document,'#words .wd').slice(0,18);if(!w.length)return;
  A.remove(w);
  A.animate(w,{opacity:[0,1],translateY:[12,0],delay:A.stagger(16,{start:fresh()?240:0}),duration:520,ease:'outQuart',onComplete:done(w,['opacity','transform'])});
 });
 /* one keystroke: the newest correct letter glows, a slip flashes red and nudges the line */
 let shook=0;
 api.key=guard((i,ok)=>{
  if(!on())return;
  const w=$('w'+i);if(!w)return;
  if(ok){const c=w.querySelectorAll('i.c'),e=c[c.length-1];if(e)e.classList.add('ft-hit')}
  else{
   const e=w.querySelector('i.e');if(e)e.classList.add('ft-miss');
   const s=$('stage');if(!s||performance.now()-shook<160)return;
   shook=performance.now();A.remove(s);
   A.animate(s,{translateX:[0,-2,2,-1,0],duration:220,ease:'inOutSine',onComplete:done([s],['transform'])});
  }
 });
 /* mode, language and length chips: a new set slides in, a changed choice pops */
 const seen={};
 api.chips=guard(()=>{
  if(!on())return;
  ['gl','g2','g3'].forEach(id=>{
   const g=$(id);
   if(!g||g.hidden){delete seen[id];return}
   const items=[...g.children],key=items.map(c=>c.textContent).join('|');
   const sel=items.find(c=>c.getAttribute('aria-pressed')==='true'),now=sel?sel.textContent:'',was=seen[id];
   seen[id]={key,now};
   if(!was||was.key!==key){
    A.remove(items);
    A.animate(items,{opacity:[0,1],translateY:[10,0],scale:[.9,1],delay:A.stagger(34,{start:fresh()?200:0}),duration:560,ease:'outExpo',onComplete:done(items,['opacity','transform'])});
   }else if(was.now!==now&&sel)pop(sel);
  });
 });
 /* on-screen keyboard builds in row by row */
 api.keys=guard(()=>{
  if(!on())return;
  const k=list(document,'#kb .k');if(!k.length||!shown(k[0]))return;
  A.remove(k);
  A.animate(k,{opacity:[0,1],translateY:[10,0],delay:A.stagger(7,{start:fresh()?260:60}),duration:520,ease:'outQuart',onComplete:done(k,['opacity','transform'])});
 });
 /* results */
 function chart(svg){
  const lw=svg.querySelector('.lw'),lr=svg.querySelector('.lr'),ed=list(svg,'.ed');
  if(lw){const L=lw.getTotalLength();lw.style.strokeDasharray=L;lw.style.strokeDashoffset=L;
   A.animate(lw,{strokeDashoffset:[L,0],duration:1500,delay:380,ease:'inOutQuad',
    onComplete:()=>{lw.style.removeProperty('stroke-dasharray');lw.style.removeProperty('stroke-dashoffset')}})}
  if(lr)A.animate(lr,{opacity:[0,.8],duration:900,delay:520,ease:'outQuad',onComplete:done([lr],['opacity'])});
  if(ed.length)A.animate(ed,{scale:[0,1],opacity:[0,1],delay:A.stagger(55,{start:1150}),duration:650,ease:'outElastic(1,.6)',onComplete:done(ed,['transform','opacity'])});
 }
 function spark(res,a){
  const r=res.getBoundingClientRect(),b=a.getBoundingClientRect(),cx=b.left-r.left+b.width/2,cy=b.top-r.top+b.height/2,els=[],n=18;
  for(let i=0;i<n;i++){
   const s=document.createElement('i');s.className='ft-spark '+(i%3?'a':'b');s.setAttribute('aria-hidden','true');
   s.style.left=cx+'px';s.style.top=cy+'px';res.appendChild(s);els.push(s);
  }
  const d=(i,f)=>f(i/n*Math.PI*2+.3)*(70+(i%4)*24);
  A.animate(els,{translateX:(e,i)=>d(i,Math.cos),translateY:(e,i)=>d(i,Math.sin),scale:[1,0],opacity:[1,0],
   delay:A.stagger(12),duration:1000,ease:'outCubic',onComplete:()=>els.forEach(e=>e.remove())});
 }
 api.results=guard(res=>{
  if(!on()||!res)return;
  const q=s=>res.querySelector(s);
  rise(list(res,'.hero'),{y:26,s:.9,gap:120,d:900});
  list(res,'.big').forEach(e=>count(e,1300));
  const pb=q('.pb');if(pb)setTimeout(()=>{pop(pb,{from:.2,d:900});spark(res,pb)},520);
  const svg=q('.wchart');if(svg)chart(svg);
  rise(list(res,'.rg'),{y:14,s:1,start:520,d:700});
  list(res,'.rv').forEach(e=>count(e,1000));
  const xp=q('.xpb');if(xp){rise([xp],{y:18,s:1,start:760});meters(xp,950)}
  rise(list(res,'.actions'),{y:12,s:1,start:950});
 });
 api.pop=pop;

 /* ---------- always on ---------- */
 /* the key you press lights up on the on-screen keyboard (by physical key, so Khmer layouts work) */
 const SYM={Space:' ',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backquote:'`'};
 const MOD={Backspace:'Backspace',Tab:'Tab',Enter:'Enter',CapsLock:'Caps Lock'};
 const SIDE={ShiftLeft:'shiftL',ShiftRight:'shiftR',AltRight:'altgr'};
 function keyEl(code){
  const kb=$('kb');if(!kb)return null;
  let k=SYM[code];
  if(!k){const m=/^(?:Key|Digit)(.)$/.exec(code);if(m)k=m[1].toLowerCase()}
  k=k||SIDE[code];
  if(k)return kb.querySelector('.k[data-k="'+CSS.escape(k)+'"]');
  return MOD[code]?[...kb.querySelectorAll('.k.m')].find(e=>e.textContent===MOD[code])||null:null;
 }
 document.addEventListener('keydown',e=>{const k=keyEl(e.code);if(k)k.classList.add('pr')},true);
 document.addEventListener('keyup',e=>{const k=keyEl(e.code);if(k)setTimeout(()=>k.classList.remove('pr'),70)},true);
 addEventListener('blur',()=>list(document,'#kb .k.pr').forEach(k=>k.classList.remove('pr')));
 /* level chip in the top bar pops when your level changes */
 addEventListener('ft:level',()=>requestAnimationFrame(()=>pop($('lvl-chip'),{from:.7,d:800})));

 const boot=()=>{guard(chrome)();api.enter()};
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();
 return api;
})();
