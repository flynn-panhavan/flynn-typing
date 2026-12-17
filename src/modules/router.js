/* Smooth page changes. Sidebar links swap the page in place, so the sidebar, top bar and
   Firebase connection stay alive and nothing reloads. If anything goes wrong it falls back to a
   normal page load. Loaded before the page scripts on every page that has the sidebar. */
const FTR=(()=>{
 let bucket=[];
 const flush=()=>{const b=bucket;bucket=[];b.forEach(f=>{try{f()}catch(e){}})};
 /* what a page script must register so it can be torn down when you leave the page */
 const api={
  cleanup(f){if(typeof f==='function')bucket.push(f)},
  listen(t,type,fn,o){t.addEventListener(type,fn,o);bucket.push(()=>t.removeEventListener(type,fn,o))}
 };
 /* FTC.on subscriptions belong to the page that made them */
 if(typeof FTC!=='undefined'){const on=FTC.on;FTC.on=f=>{const off=on(f);api.cleanup(off);return off}}

 const SKIP=/(?:^|\/)(?:firebase[\w.-]*|anime[\w.-]*|motion|store|cloud|levels|router|shell|soft-glass)\.js$/;
 const PAGE=/(?:^|\/)(?:index|pages\/(?:progress|levels|keyboard|settings|account|admin))\.html$|\/$/;
 const shell=u=>u.origin===location.origin&&PAGE.test(u.pathname);
 const key=u=>u.origin+u.pathname;
 const cache=new Map();
 const text=async href=>{const r=await fetch(href);if(!r.ok)throw new Error(r.status);return r.text()};
 const load=u=>{
  const k=key(u);
  if(!cache.has(k))cache.set(k,(async()=>{
   const doc=new DOMParser().parseFromString(await text(u.origin+u.pathname),'text/html');
   if(!doc.querySelector('[data-sg-nav]')||!doc.querySelector('.sg-main main.sg-page'))throw new Error('not a page');
   const srcs=[...doc.querySelectorAll('body script[src]')].map(s=>new URL(s.getAttribute('src'),u)).filter(x=>!SKIP.test(x.pathname));
   return{doc,srcs,code:await Promise.all(srcs.map(x=>text(x.href)))};
  })().catch(e=>{cache.delete(k);throw e}));
  return cache.get(k);
 };

 const root=document.documentElement;
 let latest=0;
 async function go(u,push){
  const id=++latest,wait=setTimeout(()=>root.classList.add('ft-busy'),150);
  let page;
  try{page=await load(u)}catch(e){clearTimeout(wait);location.href=u.href;return}
  clearTimeout(wait);
  if(id!==latest)return;
  root.classList.remove('ft-busy');
  /* the old page eases out first (short, so a click never feels slow); skipped in Calm motion */
  try{
   const old=document.querySelector('.sg-main main.sg-page');
   if(old&&root.dataset.motion!=='calm'&&!(matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)&&old.animate){
    const out=old.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:120,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
    await out.finished.catch(()=>{});
    if(id!==latest){out.cancel();return}
    out.cancel();old.style.opacity='0';
   }
  }catch(e){}
  try{
   flush();
   if(push)history.pushState(null,'',u.href);
   const d=page.doc,main=document.querySelector('.sg-main main.sg-page'),nm=d.querySelector('.sg-main main.sg-page');
   document.title=d.title;
   const desc=document.querySelector('meta[name="description"]'),nd=d.querySelector('meta[name="description"]');
   if(desc&&nd)desc.content=nd.content;
   /* links in the sidebar are relative to the page, so they are replaced with this page's */
   document.querySelector('[data-sg-nav]').innerHTML=d.querySelector('[data-sg-nav]').innerHTML;
   const adm=document.getElementById('nav-admin');if(adm)adm.hidden=!FTC.isAdmin();
   const tt=document.querySelector('.sg-top-title'),nt=d.querySelector('.sg-top-title');if(tt&&nt)tt.textContent=nt.textContent;
   main.className=nm.className;main.innerHTML=nm.innerHTML;main.style.removeProperty('opacity');
   scrollTo(0,0);main.scrollTop=0;
   if(window.SGS){if(SGS.select)SGS.select.init(main);if(SGS.tabs)SGS.tabs.init(main);if(SGS.appearance)SGS.appearance.set({})}
   if(window.FTM)FTM.enter(main);
   const s=document.createElement('script');
   s.textContent='(()=>{\n'+page.code.join('\n;\n')+'\n})();';
   document.body.appendChild(s);s.remove();
   main.classList.remove('ft-enter');void main.offsetWidth;main.classList.add('ft-enter');
   main.tabIndex=-1;main.focus({preventScroll:true});
  }catch(e){console.warn('Page change failed, reloading:',e);location.href=u.href}
 }

 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest&&e.target.closest('a[href]');
  if(!a||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);
  if(!shell(u))return;
  e.preventDefault();
  if(key(u)!==key(new URL(location.href)))go(u,true);
 });
 /* start fetching as soon as a link is touched, and the rest while idle */
 const warm=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const u=new URL(a.href,location.href);if(shell(u))load(u).catch(()=>{})};
 ['pointerover','focusin','touchstart'].forEach(t=>document.addEventListener(t,warm,{passive:true}));
 addEventListener('load',()=>setTimeout(()=>document.querySelectorAll('[data-sg-nav] a[href]').forEach(a=>{const u=new URL(a.href,location.href);if(shell(u)&&key(u)!==key(new URL(location.href)))load(u).catch(()=>{})}),600));
 addEventListener('popstate',()=>{const u=new URL(location.href);if(shell(u))go(u,false);else location.reload()});
 return api;
})();
