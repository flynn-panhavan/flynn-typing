/* Levels page: level, ranks, achievements */
const $=id=>document.getElementById(id);
let filter='all';
const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const icon=(name,cls)=>{const i=mk('i','fa-solid fa-'+name+(cls?' '+cls:''));i.setAttribute('aria-hidden','true');return i};
const n=v=>Math.round(v).toLocaleString('en-US');
function render(){
 const s=FTL.state,i=FTL.info(s.xp),done=FTL.ACH.filter(a=>s.ach[a.id]).length;
 $('lv-n').textContent=i.level;$('lv-rank').textContent=i.rank.name;$('lv-km').textContent=i.rank.km;
 $('lv-badge').textContent='Level '+i.level;
 $('lv-next').textContent=i.max?'Maximum level':'To level '+(i.level+1);$('lv-pct').textContent=i.pct+'%';$('lv-meter').style.setProperty('--value',i.pct+'%');
 $('lv-xp').textContent=i.max?'You reached the top.':n(i.into)+' / '+n(i.need)+' XP'+(i.next?' · '+i.next.name+' at level '+i.next.min:'');
 $('st-xp').textContent=n(s.xp);$('st-ach').textContent=done+' / '+FTL.ACH.length;$('st-streak').textContent=FTL.streakNow(s);$('st-tests').textContent=n(s.tests);
 $('ach-count').textContent=done+' of '+FTL.ACH.length;
 const fz=FTL.freeze();$('fz-note').classList.toggle('used',!fz.ready);
 $('fz-text').textContent=fz.ready?'Streak freeze ready. If you miss one day, your streak stays alive.':'Streak freeze used. It is ready again in '+fz.left+(fz.left===1?' day.':' days.');
 /* ranks */
 const rk=$('rk-list');rk.textContent='';
 FTL.RANKS.forEach((r,k)=>{
  const row=mk('div','sg-row'+(r.id===i.rank.id?' now':'')),chip=mk('span','sg-icon-chip sm'),t=mk('span','t'),nm=mk('strong',null,r.name),sub=mk('small','sg-row-sub',r.km);
  chip.appendChild(icon(r.icon));t.append(nm,sub);row.append(chip,t);
  const reached=i.level>=r.min,b=mk('span','sg-badge '+(r.id===i.rank.id?'accent':reached?'ok':'plain'),r.id===i.rank.id?'You are here':reached?'Reached':'Level '+r.min);
  row.appendChild(b);rk.appendChild(row)});
 /* achievements, grouped */
 const list=$('ach-list');list.textContent='';
 FTL.GROUPS.forEach(g=>{
  const items=FTL.ACH.filter(a=>a.g===g&&(filter==='all'||(filter==='done')===!!s.ach[a.id]));
  if(!items.length)return;
  const sec=mk('section','sg-stack'),h=mk('h3','sg-cap',g),grid=mk('div','sg-grid cols-2');
  items.forEach(a=>{
   const got=s.ach[a.id],pr=a.prog(s),pct=Math.min(100,Math.round(pr[0]/pr[1]*100));
   const card=mk('div','ach'+(got?' got':'')),chip=mk('span','sg-icon-chip'+(got?' ok':''));chip.appendChild(icon(got?a.icon:'lock'));
   const body=mk('div','ach-b'),nm=mk('strong',null,a.name),ds=mk('div','sg-small',a.desc);body.append(nm,ds);
   if(got)body.appendChild(mk('div','sg-small ach-when','Unlocked '+new Date(got).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})));
   else{const m=mk('div','sg-meter');m.style.setProperty('--value',pct+'%');m.appendChild(mk('span'));body.append(m,mk('div','sg-small',n(Math.min(pr[0],pr[1]))+' / '+n(pr[1])))}
   card.append(chip,body);grid.appendChild(card)});
  sec.append(h,grid);list.appendChild(sec)});
 if(!list.children.length)list.appendChild(mk('p','sg-small','Nothing here yet. Finish a test to start unlocking achievements.'));
}
$('ach-filter').addEventListener('click',e=>{
 const b=e.target.closest('.sg-chip');if(!b)return;filter=b.dataset.f;
 $('ach-filter').querySelectorAll('.sg-chip').forEach(c=>c.setAttribute('aria-pressed',c===b));render()});
render();
FTR.listen(window,'ft:level',render);
/* reset progress */
$('rs-go').addEventListener('click',()=>{
 const o={xp:$('rs-xp').checked,ach:$('rs-ach').checked,streak:$('rs-streak').checked},names=[];
 if(o.xp)names.push('Level and XP');if(o.ach)names.push('Achievements and their counters');if(o.streak)names.push('Day streak');
 if(!names.length){SGS.toast({type:'warn',icon:'circle-info',title:'Nothing selected',message:'Turn on at least one option to reset.'});return}
 SGS.confirm({title:'Reset progress?',message:'This cannot be undone. It will reset:',details:names,confirmText:'Reset',tone:'danger',icon:'rotate-left',typeToConfirm:'RESET'}).then(ok=>{
  if(!ok)return;FTL.reset(o);['rs-xp','rs-ach','rs-streak'].forEach(id=>{$(id).checked=false});
  SGS.toast({type:'ok',icon:'rotate-left',title:'Progress reset',message:names.join(', ')+'.'})})});
