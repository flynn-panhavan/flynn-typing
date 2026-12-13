/* Hide or show the sidebar (desktop); the choice is remembered */
(()=>{
 const b=document.getElementById('side-toggle'),root=document.documentElement;
 const sync=()=>{const off=root.classList.contains('hide-side'),t=off?'Show sidebar':'Hide sidebar';
  b.setAttribute('aria-expanded',!off);b.setAttribute('aria-label',t);b.title=t};
 b.addEventListener('click',()=>{const off=root.classList.toggle('hide-side');
  try{localStorage.setItem('flynn-typing.side',off?'hidden':'shown')}catch(e){}sync()});
 sync();
})();
/* level chip in the top bar: links to the Levels page, kept up to date as XP changes */
(()=>{
 const bar=document.querySelector('.sg-top');if(!bar||document.getElementById('lvl-chip')||typeof FTL==='undefined')return;
 const a=document.createElement('a');a.id='lvl-chip';a.className='sg-badge accent lvl-chip';
 a.href=new URL('pages/levels.html',FTC.root).href;a.title='Levels and achievements';
 const tg=bar.querySelector('[data-sg-theme-toggle]'),end=document.createElement('span');
 end.className='top-end';tg.before(end);end.append(a,tg);
 const draw=()=>{const i=FTL.info(FTL.state.xp);a.textContent='';
  const ic=document.createElement('i');ic.className='fa-solid fa-'+i.rank.icon;ic.setAttribute('aria-hidden','true');
  a.append(ic,' Lv '+i.level+' · '+i.rank.name)};
 draw();window.addEventListener('ft:level',draw);
})();
