/* Typing test engine */
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const seg=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('km',{granularity:'grapheme'}):null;
function clusters(s){if(seg)return [...seg.segment(s)].map(x=>({t:x.segment,i:x.index}));let o=[],i=0;for(const c of s){o.push({t:c,i});i+=c.length}return o}
const MODES=[['time','stopwatch','Time'],['words','font','Words'],['quote','quote-left','Quote'],['learn','graduation-cap','Learn'],['zen','mountain','Zen'],['custom','pen','Custom']];
const S={mode:'time',time:30,count:25,punct:false,nums:false,cat:'consonants',custom:'ភាសាខ្មែរ ជាភាសា ដ៏ស្រស់ស្អាត។ ខ្ញុំ ស្រឡាញ់ ប្រទេស កម្ពុជា។'};
{const p=FT.prefs();
 for(const k of Object.keys(S))if(typeof p[k]===typeof S[k])S[k]=p[k];
 if(!MODES.some(m=>m[0]===S.mode))S.mode='time';
 if(!CATS.some(c=>c.id===S.cat))S.cat='consonants';
 if(![15,30,60,120].includes(S.time))S.time=30;
 if(![10,25,50,100].includes(S.count))S.count=25;
 showKb=p.showKb!==false;}
const save=()=>FT.setPrefs({...S,showKb});
let W=[],idx=0,run=false,fin=false,t0=0,tm=null,tot=0,err=0,okc=0,prev=0;
function gen(n){const a=[];for(let i=0;i<n;i++){let w=WORDS[Math.random()*WORDS.length|0];
 if(S.nums&&Math.random()<.15)w=String(1+Math.random()*999|0).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
 if(S.punct&&Math.random()<.12)w+='។';a.push(w)}return a}
function chip(p,t,on,f,icon){
 const b=document.createElement('button');b.type='button';b.className='sg-chip';b.setAttribute('aria-pressed',on);
 if(icon){const i=document.createElement('i');i.className='fa-solid fa-'+icon;i.setAttribute('aria-hidden','true');b.appendChild(i)}
 b.appendChild(document.createTextNode(t));b.onclick=f;p.appendChild(b)}
const catLabel=()=>CATS.find(c=>c.id===S.cat).l;
function ui(){
 const g2=$('g2'),g3=$('g3');g2.innerHTML='';g3.innerHTML='';
 MODES.forEach(([m,i,l])=>chip(g2,l,S.mode===m,()=>{S.mode=m;save();ui();setup()},i));
 const o=S.mode==='time'?[[15,30,60,120],'time']:S.mode==='words'?[[10,25,50,100],'count']:S.mode==='learn'?[CATS.map(c=>c.id),'cat']:null;
 g3.hidden=!o;
 if(o)o[0].forEach(v=>chip(g3,o[1]==='cat'?CATS.find(c=>c.id===v).l:o[1]==='time'?v+' s':v+' words',S[o[1]]===v,()=>{S[o[1]]=v;save();ui();setup()}));
 $('g1').hidden=!(S.mode==='time'||S.mode==='words');
 $('bp').setAttribute('aria-pressed',S.punct);$('bn').setAttribute('aria-pressed',S.nums);
 $('cu').hidden=S.mode!=='custom';
}
function build(from){const w=$('words');for(let i=from;i<W.length;i++){const s=document.createElement('span');s.className='wd';s.id='w'+i;w.appendChild(s);paint(i,null,-1)}}
function paint(i,v,st){
 const t=W[i],e=$('w'+i);if(!e)return;
 if(v==null){e.innerHTML=st===1||st===0?'<i class="'+(st?'c':'e')+'">'+esc(t)+'</i>':esc(t);return}
 let ok=0;while(ok<t.length&&ok<v.length&&t[ok]===v[ok])ok++;
 const bad=v.length>ok;let h='',car=false;
 clusters(t).forEach(c=>{if(c.i+c.t.length<=ok)h+='<i class="c">'+esc(c.t)+'</i>';else{if(!car){h+='<b class="car"></b>';car=true}h+='<i'+(bad?' class="e"':'')+'>'+esc(c.t)+'</i>'}});
 if(!car)h+='<b class="car"></b>';e.innerHTML=h;
}
function sc(){const e=$('w'+idx);if(!e)return;const lh=parseFloat(getComputedStyle($('words')).lineHeight);const r=Math.round(e.offsetTop/lh);$('words').style.transform=r>1?'translateY('+(-(r-1)*lh)+'px)':'none'}
function nh(v){const t=W[idx];if(!t||!t.startsWith(v)){hint(null);return}hint(v===t?(idx<W.length-1?' ':null):t.slice(v.length))}
function setup(){
 clearInterval(tm);run=fin=false;idx=tot=err=okc=prev=0;t0=0;
 $('res').hidden=true;$('play').hidden=false;$('inp').value='';$('words').innerHTML='';$('words').style.transform='none';
 if(S.mode==='time')W=gen(120);else if(S.mode==='words')W=gen(S.count);
 else if(S.mode==='quote')W=QUOTES[Math.random()*QUOTES.length|0].split(/\s+/);
 else if(S.mode==='learn')W=CATS.find(c=>c.id===S.cat).g();
 else if(S.mode==='custom')W=(S.custom.trim()||'ក').split(/\s+/);else W=[];
 $('lt').textContent='Khmer'+(S.mode==='learn'?' · '+catLabel():'');
 $('live').textContent=S.mode==='time'?S.time:S.mode==='words'?'0/'+W.length:S.mode==='zen'?'Zen · press Enter to finish':'';
 if(S.mode==='zen'){$('words').innerHTML='<b class="car"></b>';hint(null)}else{build(0);paint(0,'');nh('')}
 $('inp').focus({preventScroll:true});
}
function commit(t,last){
 const ok=t===W[idx];if(ok)okc+=[...t].length+1;tot++;
 paint(idx,null,ok?1:0);idx++;prev=0;$('inp').value='';
 if(S.mode==='time'&&W.length-idx<30){const n=W.length;W.push(...gen(60));build(n)}
 if(idx>=W.length||last)return finish();
 paint(idx,'');sc();nh('');
}
function tick(){const s=(Date.now()-t0)/1000;
 if(S.mode==='time'){const r=S.time-s;$('live').textContent=Math.max(0,Math.ceil(r));if(r<=0)finish()}
 else if(S.mode==='words')$('live').textContent=idx+'/'+W.length}
function stat(label,value,icon){
 return '<div class="sg-stat"><span class="sg-icon-chip"><i class="fa-solid fa-'+icon+'" aria-hidden="true"></i></span><div class="sg-stat-body"><span class="sg-stat-label">'+label+'</span><span class="sg-stat-value">'+value+'</span></div></div>'}
function finish(){
 if(fin)return;fin=true;clearInterval(tm);
 let sec=(Date.now()-t0)/1000;if(S.mode==='time')sec=S.time;
 const v=$('inp').value;
 if(S.mode==='zen'){okc=[...v].length;tot=okc}else if(W[idx]&&W[idx].startsWith(v))okc+=[...v].length;
 const m=Math.max(sec,1)/60,wpm=Math.round(okc/5/m),raw=Math.round(tot/5/m),acc=tot?Math.max(0,Math.round(100*(1-err/tot))):100;
 const detail=S.mode==='time'?S.time+' s':S.mode==='words'?S.count+' words':S.mode==='learn'?catLabel():'';
 FT.addResult({t:Date.now(),mode:S.mode,detail,wpm,raw,acc,chars:okc,sec:Math.round(sec),err});
 $('play').hidden=true;$('res').hidden=false;
 $('res').innerHTML='<div class="sg-stats is-even cols-3">'+stat('WPM',wpm,'gauge-high')+stat('Accuracy',acc+'%','bullseye')+stat('Raw WPM',raw,'bolt')+stat('Correct chars',okc,'check')+stat('Time',Math.round(sec)+' s','clock')+stat('Mistakes',err,'xmark')+'</div><div class="actions"><button type="button" class="sg-btn primary" id="nx"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>Next test</button><a class="sg-btn" href="pages/progress.html">See progress</a></div>';
 $('nx').onclick=setup;hint(null);$('nx').focus({preventScroll:true});
}
function kbState(){
 $('kbc').hidden=!showKb;$('kbt').setAttribute('aria-pressed',showKb);
}
$('inp').addEventListener('input',()=>{
 if(fin)return;const v=$('inp').value;
 if(!run){run=true;t0=Date.now();tm=setInterval(tick,100)}
 if(S.mode==='zen'){$('words').textContent=v;const c=document.createElement('b');c.className='car';$('words').appendChild(c);$('live').textContent=[...v].length+' chars · Enter to finish';return}
 if(v.includes(' ')){const t=v.split(' ')[0];if(!t){$('inp').value='';return}commit(t);return}
 if(v.length>prev){tot++;if(!W[idx].startsWith(v))err++}
 prev=v.length;paint(idx,v);sc();nh(v);
 if(idx===W.length-1&&v===W[idx]&&S.mode!=='time')commit(v,true);
});
$('rs').onclick=setup;$('stage').onclick=()=>$('inp').focus();
$('inp').onfocus=()=>$('stage').classList.add('on');$('inp').onblur=()=>$('stage').classList.remove('on');
$('bp').onclick=()=>{S.punct=!S.punct;save();ui();setup()};$('bn').onclick=()=>{S.nums=!S.nums;save();ui();setup()};
$('ca').onclick=()=>{S.custom=$('ct').value;save();setup()};$('ct').value=S.custom;
$('kbt').onclick=()=>{showKb=!showKb;save();kbState();if(!showKb)hint(null);else nh($('inp').value)};
/* Tab / Esc restart from the typing box; elsewhere Tab keeps moving focus so the menu stays reachable */
FTR.listen(document,'keydown',e=>{
 const at=e.target,typing=at===$('inp')||at===document.body||at.id==='nx';
 if((e.key==='Tab'&&!e.shiftKey||e.key==='Escape')&&typing){e.preventDefault();setup();return}
 if(e.key==='Enter'&&at===$('inp')&&S.mode==='zen'&&run&&!fin){e.preventDefault();finish();return}
 if(at!==$('inp')&&e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!at.closest('textarea,input,select,[contenteditable]'))$('inp').focus();
});
/* words and quotes added by the admin */
const BASE={w:[...WORDS],q:[...QUOTES]};
function applySite(){
 const c=FT.site(),w=String(c.words||'').split(/\s+/).filter(Boolean),q=String(c.quotes||'').split('\n').map(x=>x.trim()).filter(Boolean);
 WORDS.splice(0,WORDS.length,...(c.replace&&w.length?w:[...BASE.w,...w]));
 QUOTES.splice(0,QUOTES.length,...(c.replace&&q.length?q:[...BASE.q,...q]));
 $('news').textContent=c.announcement||'';$('news').hidden=!c.announcement;
}
FTR.listen(window,'ft:site',()=>{applySite();if(!run)setup()});
FTR.cleanup(()=>clearInterval(tm));
applySite();
buildKb();kbState();ui();setup();
