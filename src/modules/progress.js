/* Progress page: totals and recent results from this browser */
const $=id=>document.getElementById(id);
const NAMES={time:'Time',daily:'Daily',words:'Words',quote:'Quote',learn:'Learn',zen:'Zen',custom:'Custom'};
let filter='all',lang=FT.prefs().lang==='en'?'en':'km';
const langOf=r=>/^(EN · |English$)/.test(r.detail||'')?'en':'km';
const dur=s=>s<60?s+' s':s<3600?Math.floor(s/60)+' min':(s/3600).toFixed(1)+' h';
function render(){
 const all=FT.history().filter(r=>langOf(r)===lang),list=filter==='all'?all:all.filter(r=>r.mode===filter);
 /* zen has no target text, so it is left out of speed and accuracy totals */
 const scored=list.filter(r=>r.mode!=='zen');
 const avg=k=>scored.length?Math.round(scored.reduce((a,r)=>a+(+r[k]||0),0)/scored.length):null;
 $('s-best').textContent=scored.length?Math.max(...scored.map(r=>r.wpm)):'–';
 $('s-wpm').textContent=avg('wpm')??'–';
 $('s-acc').textContent=scored.length?avg('acc')+'%':'–';
 $('s-time').textContent=dur(list.reduce((a,r)=>a+(+r.sec||0),0));
 $('none').hidden=list.length>0;$('tbl').hidden=!list.length;
 $('count').textContent=list.length+(list.length===1?' test':' tests');
 const body=$('rows');body.textContent='';
 list.slice(0,50).forEach(r=>{
  const tr=document.createElement('tr');
  [new Date(r.t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),
   (NAMES[r.mode]||r.mode)+(r.detail?' · '+r.detail:''),r.wpm,r.acc+'%',r.err].forEach((v,i)=>{
   const td=document.createElement('td');td.textContent=v;if(i>1)td.className='num sg-mono';tr.appendChild(td)});
  body.appendChild(tr)});
}
$('filters').addEventListener('click',e=>{
 const b=e.target.closest('.sg-chip');if(!b)return;filter=b.dataset.mode;
 $('filters').querySelectorAll('.sg-chip').forEach(c=>c.setAttribute('aria-pressed',c===b));render()});
const langChips=$('langs').querySelectorAll('.sg-chip');
const mark=()=>langChips.forEach(c=>c.setAttribute('aria-pressed',c.dataset.lang===lang));
$('langs').addEventListener('click',e=>{
 const b=e.target.closest('.sg-chip');if(!b)return;lang=b.dataset.lang;mark();render()});
mark();render();
FTR.listen(window,'ft:synced',render);FTC.on(render);
