/* Hide or show the sidebar (desktop); the choice is remembered */
(()=>{
 const b=document.getElementById('side-toggle'),root=document.documentElement;
 const sync=()=>{const off=root.classList.contains('hide-side'),t=off?'Show sidebar':'Hide sidebar';
  b.setAttribute('aria-expanded',!off);b.setAttribute('aria-label',t);b.title=t};
 b.addEventListener('click',()=>{const off=root.classList.toggle('hide-side');
  try{localStorage.setItem('flynn-typing.side',off?'hidden':'shown')}catch(e){}sync()});
 sync();
})();
