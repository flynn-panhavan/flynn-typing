/* Typing test engine */
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const seg=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('km',{granularity:'grapheme'}):null;
function clusters(s){if(seg)return [...seg.segment(s)].map(x=>({t:x.segment,i:x.index}));let o=[],i=0;for(const c of s){o.push({t:c,i});i+=c.length}return o}
const MODES=[['time','stopwatch','Time'],['daily','calendar-day','Daily'],['words','font','Words'],['quote','quote-left','Quote'],['learn','graduation-cap','Learn'],['zen','mountain','Zen'],['custom','pen','Custom']];
const S={lang:'km',customEn:'Typing every day makes you faster and more accurate.',mode:'time',time:30,count:25,punct:false,nums:false,cat:'consonants',custom:'ភាសាខ្មែរ ជាភាសា ដ៏ស្រស់ស្អាត។ ខ្ញុំ ស្រឡាញ់ ប្រទេស កម្ពុជា។'};
const en=()=>S.lang==='en',cats=()=>en()?CATS_EN:CATS,ck=()=>en()?'customEn':'custom';
{const p=FT.prefs();
 for(const k of Object.keys(S))if(typeof p[k]===typeof S[k])S[k]=p[k];
 if(!MODES.some(m=>m[0]===S.mode))S.mode='time';
 if(!['km','en'].includes(S.lang))S.lang='km';
 if(!cats().some(c=>c.id===S.cat))S.cat=cats()[0].id;
 if(![15,30,60,120].includes(S.time))S.time=30;
 if(![10,25,50,100].includes(S.count))S.count=25;
 showKb=p.showKb!==false;}
const save=()=>FT.setPrefs({...S,showKb});
let W=[],idx=0,run=false,fin=false,t0=0,tm=null,tot=0,err=0,okc=0,prev=0,samples=[],lastSec=0,lastTot=0,lastErr=0;
function gen(n){const a=[],L=en()?WORDS_EN:WORDS;for(let i=0;i<n;i++){let w=L[Math.random()*L.length|0];
 if(S.nums&&Math.random()<.15)w=en()?String(1+Math.random()*999|0):String(1+Math.random()*999|0).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
 if(S.punct&&Math.random()<.12)w+=en()?(Math.random()<.5?',':'.'):'។';a.push(w)}return a}
/* daily challenge: the date (Cambodia time) seeds the text, so everyone gets the same one. It uses the built-in lists only. */
const today=()=>new Date(Date.now()+7*36e5).toISOString().slice(0,10);
let day='';
function seeded(s){let a=2166136261;for(const c of s)a=Math.imul(a^c.charCodeAt(0),16777619);
 return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function daily(){
 const r=seeded(day+S.lang),from=a=>a[r()*a.length|0];
 if(en())return Array.from({length:40},()=>from(WORDS_EN));
 const left=[...BASE.q];
 return Array.from({length:4},()=>left.splice(r()*left.length|0,1)[0]).join(' ').split(/\s+/);
}
function setLang(l){S.lang=l;if(!cats().some(c=>c.id===S.cat))S.cat=cats()[0].id;save();buildKb(l);$('ct').value=S[ck()];$('khnote').hidden=en();ui();setup()}
function chip(p,t,on,f,icon){
 const b=document.createElement('button');b.type='button';b.className='sg-chip';b.setAttribute('aria-pressed',on);
 if(icon){const i=document.createElement('i');i.className='fa-solid fa-'+icon;i.setAttribute('aria-hidden','true');b.appendChild(i)}
 b.appendChild(document.createTextNode(t));b.onclick=f;p.appendChild(b);return b}
const catLabel=()=>cats().find(c=>c.id===S.cat).l;
function ui(){
 const g2=$('g2'),g3=$('g3'),gl=$('gl');g2.innerHTML='';g3.innerHTML='';gl.innerHTML='';
 [['km','ខ្មែរ'],['en','English']].forEach(([l,t])=>chip(gl,t,S.lang===l,()=>{if(S.lang!==l)setLang(l)},'globe'));
 MODES.forEach(([m,i,l])=>chip(g2,l,S.mode===m,()=>{S.mode=m;save();ui();setup()},i));
 const o=S.mode==='time'?[[15,30,60,120],'time']:S.mode==='words'?[[10,25,50,100],'count']:S.mode==='learn'?[cats().map(c=>c.id),'cat']:null;
 g3.hidden=!o;
 if(o)o[0].forEach(v=>chip(g3,o[1]==='cat'?cats().find(c=>c.id===v).l:o[1]==='time'?v+' s':v+' words',S[o[1]]===v,()=>{S[o[1]]=v;save();ui();setup()}));
 $('g1').hidden=!(S.mode==='time'||S.mode==='words');
 $('bp').setAttribute('aria-pressed',S.punct);$('bn').setAttribute('aria-pressed',S.nums);
 $('cu').hidden=S.mode!=='custom';
 if(window.FTM)FTM.chips();
}
function build(from){const w=$('words');for(let i=from;i<W.length;i++){const s=document.createElement('span');s.className='wd';s.id='w'+i;w.appendChild(s);paint(i,null,-1)}}
/* width of a piece of text in the words' font (hidden helper, rebuilt when the words are cleared) */
const mwc=new Map();let mz=null;
function mw(x){
 if(mwc.has(x))return mwc.get(x);
 if(!mz||!mz.isConnected){mz=document.createElement('i');mz.setAttribute('aria-hidden','true');mz.style.cssText='position:absolute;visibility:hidden;white-space:pre;left:0;top:0;pointer-events:none';$('words').appendChild(mz)}
 mz.textContent=x;const w=mz.getBoundingClientRect().width;if(mwc.size>400)mwc.clear();mwc.set(x,w);return w}
function paint(i,v,st){
 const t=W[i],e=$('w'+i);if(!e)return;
 if(v==null){e.innerHTML=st===1||st===0?'<i class="'+(st?'c':'e')+'">'+esc(t)+'</i>':esc(t);return}
 let ok=0;while(ok<t.length&&ok<v.length&&t[ok]===v[ok])ok++;
 const bad=v.length>ok,cl=clusters(t),cls=bad?' class="e"':'';let h='',car=false;
 /* progress follows every typed character, not just whole clusters: if you are part-way through a cluster
    (the base letter of ស+ា, say), the typed part lights up and the caret moves on straight away instead of
    waiting for the vowel. The font fuses a cluster into one glyph run (ក្រោ is one piece), so colouring part of it
    would colour all of it. Instead the whole cluster stays in place (so nothing moves) and the characters typed
    so far are drawn on top, shaped on their own (.mc / .pc in app.css). */
 let cs=ok;for(const c of cl)if(c.i<ok&&c.i+c.t.length>ok){cs=c.i;break}
 cl.forEach(c=>{
  const end=c.i+c.t.length;
  if(end<=ok)h+='<i class="c">'+esc(c.t)+'</i>';
  else if(c.i===cs&&cs<ok){
   /* vowels like េ ែ ៃ are typed after the letter but drawn before it; so are the left halves of the split
      vowels ើ ឿ ៀ ោ ៅ (the font draws េ first). Until they are typed the typed part sits to the right of that
      empty slot; the slot is measured as the extra width the same text gets with a េ (or ែ ៃ) in front.
      A coeng (្) typed but not yet followed by its letter is left out: alone it draws a stray mark. */
   const T=t.slice(cs,ok).replace(/\u17D2$/,''),pre=(t.slice(ok,end).match(/[\u17BE-\u17C5]/g)||[]).map(v=>/[\u17C2\u17C3]/.test(v)?v:'\u17C1').join(''),sh=pre?Math.max(0,mw(T+pre)-mw(T)):0;
   h+='<i class="mc"><i'+cls+'>'+esc(c.t)+'</i><i class="c pc"'+(sh?' style="left:'+sh.toFixed(2)+'px"':'')+'>'+esc(T)+'</i></i>'}
  else{if(!car&&cs===ok){h+='<b class="car"></b>';car=true}h+='<i'+cls+'>'+esc(c.t)+'</i>'}});
 if(cs===ok&&!car)h+='<b class="car"></b>';e.innerHTML=h;
}
/* single scrolling line: the caret stays pinned at a fixed spot (even at the start) and the words glide under it.
   The glide is a critically damped spring (it keeps its speed from one key to the next, so a run of quick keys
   flows as one motion instead of restarting the ease each time). The visible caret (#caret) is pinned by CSS;
   the in-text .car is only a hidden marker used to measure where the next letter sits. */
let tx=0,tgt=0,vx=0,raf=0,lastF=0,caretT=0;
const calm=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const OMEGA=22;/* higher = snappier (about 1/OMEGA seconds to catch up) */
function put(){const d=window.devicePixelRatio||1;$('words').style.transform='translate3d('+(Math.round(tx*d)/d)+'px,0,0)'}
function frame(now){
 const dt=Math.min(.05,(now-(lastF||now-16))/1000);lastF=now;
 const a=tx-tgt,b=vx+OMEGA*a,e=Math.exp(-OMEGA*dt);
 tx=tgt+(a+b*dt)*e;vx=(b-OMEGA*(a+b*dt))*e;
 if(Math.abs(tgt-tx)<.1&&Math.abs(vx)<.5){tx=tgt;vx=0;put();raf=0;lastF=0;return}
 put();raf=requestAnimationFrame(frame)}
function sc(snap){const w=$('words'),c=w.querySelector('.car'),pc=c?null:w.querySelector('.pc');if(!c&&!pc)return;
 const x=(c?c.getBoundingClientRect().left:pc.getBoundingClientRect().right)-w.getBoundingClientRect().left;
 tgt=$('stage').clientWidth*.38-x;
 if(snap===true||calm()){cancelAnimationFrame(raf);raf=0;lastF=0;vx=0;tx=tgt;put();return}
 /* the caret holds steady while keys are coming and blinks again when you pause */
 const cr=$('caret');if(cr){cr.classList.add('mv');clearTimeout(caretT);caretT=setTimeout(()=>cr.classList.remove('mv'),700)}
 if(!raf){lastF=0;raf=requestAnimationFrame(frame)}}
function nh(v){const t=W[idx];if(!t||!t.startsWith(v)){hint(null);return}hint(v===t?(idx<W.length-1?' ':null):t.slice(v.length))}
function setup(){
 const back=!$('res').hidden;
 clearInterval(tm);run=fin=false;idx=tot=err=okc=prev=0;t0=0;samples=[];lastSec=lastTot=lastErr=0;
 $('pg').style.transform='scaleX(0)';$('lw').textContent='0';$('la').textContent='100%';$('lstats').hidden=S.mode==='zen';document.body.classList.remove('typing');
 $('res').hidden=true;$('play').hidden=false;$('inp').value='';$('words').innerHTML='';tx=tgt=vx=0;$('words').style.transform='none';
 if(S.mode==='time')W=gen(120);else if(S.mode==='words')W=gen(S.count);
 else if(S.mode==='quote'){const Q=en()?QUOTES_EN:QUOTES;W=Q[Math.random()*Q.length|0].split(/\s+/)}
 else if(S.mode==='daily'){day=today();W=daily()}
 else if(S.mode==='learn')W=cats().find(c=>c.id===S.cat).g();
 else if(S.mode==='custom')W=(S[ck()].trim()||(en()?'a':'ក')).split(/\s+/);else W=[];
 $('words').lang=S.lang==='en'?'en':'km';$('lt').textContent=(en()?'English':'Khmer')+(S.mode==='learn'?' · '+catLabel():S.mode==='daily'?' · '+day:'');
 $('live').textContent=S.mode==='time'?S.time:S.mode==='words'?'0/'+W.length:S.mode==='zen'?'Zen · press Enter to finish':'';
 if(S.mode==='zen'){$('words').innerHTML='<b class="car"></b>';hint(null)}else{build(0);paint(0,'');nh('')}
 sc(true);
 if(window.FTM)FTM.words(back);
 $('inp').focus({preventScroll:true});
}
function commit(t,last){
 const ok=t===W[idx];if(ok)okc+=[...t].length+1;tot++;
 paint(idx,null,ok?1:0);idx++;prev=0;$('inp').value='';if(S.mode==='words')$('live').textContent=idx+'/'+W.length;
 if(S.mode==='time'&&W.length-idx<30){const n=W.length;W.push(...gen(60));build(n)}
 if(idx>=W.length||last)return finish();
 paint(idx,'');sc();nh('');
}
const curOk=()=>{const v=$('inp').value;return okc+(S.mode!=='zen'&&W[idx]&&v&&W[idx].startsWith(v)?[...v].length:0)};
const accNow=()=>tot?Math.max(0,Math.round(100*(1-err/tot))):100;
function liveStats(s){
 const m=Math.max(s,1)/60;
 $('lw').textContent=run?Math.round(curOk()/5/m):0;$('la').textContent=accNow()+'%';
}
function sample(s){
 const n=Math.floor(s);if(n<1||n<=lastSec)return;
 const m=n/60,span=Math.max(n-lastSec,1)/60;
 samples.push({s:n,wpm:Math.round(curOk()/5/m),raw:Math.round(tot/5/m),inst:Math.round((tot-lastTot)/5/span),err:err-lastErr});
 lastSec=n;lastTot=tot;lastErr=err;
}
function progress(s){
 let f=0;
 if(S.mode==='time')f=s/S.time;else if(S.mode!=='zen'&&W.length)f=idx/W.length;
 $('pg').style.transform='scaleX('+Math.min(1,Math.max(0,f))+')';
}
function tick(){const s=(Date.now()-t0)/1000;
 sample(s);progress(s);if(S.mode!=='zen')liveStats(s);
 if(S.mode==='time'){const r=S.time-s;$('live').textContent=Math.max(0,Math.ceil(r));if(r<=0)finish()}
 else if(S.mode==='words')$('live').textContent=idx+'/'+W.length}
function chart(){
 if(samples.length<2)return '';
 const W_=640,H_=220,L=40,R=12,T=12,B=26,pw=W_-L-R,ph=H_-T-B,n=samples.length;
 const top=Math.max(10,Math.ceil(Math.max(...samples.map(x=>Math.max(x.wpm,x.raw)))*1.15/10)*10);
 const X=k=>L+(n===1?0:k/(n-1)*pw),Y=v=>T+ph-(v/top)*ph;
 const line=key=>samples.map((x,k)=>(k?'L':'M')+X(k).toFixed(1)+' '+Y(x[key]).toFixed(1)).join(' ');
 let g='';
 for(let k=0;k<=4;k++){const v=top/4*k,y=Y(v);g+='<line x1="'+L+'" x2="'+(W_-R)+'" y1="'+y+'" y2="'+y+'" class="gl"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end" class="gt">'+Math.round(v)+'</text>'}
 const step=Math.max(1,Math.ceil(n/8));
 samples.forEach((x,k)=>{if((k%step===0&&n-1-k>=step/2)||k===n-1)g+='<text x="'+X(k)+'" y="'+(H_-6)+'" text-anchor="middle" class="gt">'+x.s+'s</text>'});
 const dots=samples.map((x,k)=>x.err>0?'<circle cx="'+X(k)+'" cy="'+Y(x.raw)+'" r="'+Math.min(6,3+x.err)+'" class="ed"><title>'+x.err+' mistake'+(x.err>1?'s':'')+' at '+x.s+'s</title></circle>':'').join('');
 return '<svg class="wchart" viewBox="0 0 '+W_+' '+H_+'" role="img" aria-label="Words per minute over time">'+g+'<path d="'+line('raw')+'" class="lr"/><path d="'+line('wpm')+'" class="lw"/>'+dots+'</svg>'+
  '<div class="legend"><span><i class="sw w"></i>WPM</span><span><i class="sw r"></i>Raw</span><span><i class="sw e"></i>Mistake</span></div>';
}
function consistency(){
 const a=samples.map(x=>x.inst).filter(v=>v>0);if(a.length<3)return null;
 const mean=a.reduce((p,c)=>p+c,0)/a.length,sd=Math.sqrt(a.reduce((p,c)=>p+(c-mean)**2,0)/a.length);
 return Math.max(0,Math.round(100*(1-sd/mean)));
}
function item(label,value,sub){return '<div class="ri"><span class="rl">'+label+'</span><span class="rv sg-mono">'+value+'</span>'+(sub?'<span class="rs">'+sub+'</span>':'')+'</div>'}
function finish(){
 if(fin)return;fin=true;clearInterval(tm);document.body.classList.remove('typing');
 let sec=(Date.now()-t0)/1000;if(S.mode==='time')sec=S.time;
 const v=$('inp').value;
 if(S.mode==='zen'){okc=[...v].length;tot=okc}else if(W[idx]&&W[idx].startsWith(v))okc+=[...v].length;
 const m=Math.max(sec,1)/60,wpm=Math.round(okc/5/m),raw=Math.round(tot/5/m),acc=tot?Math.max(0,Math.round(100*(1-err/tot))):100;
 /* personal bests are kept per detail, so it names everything that changes the difficulty */
 const extra=(S.punct?' · punct':'')+(S.nums?' · nums':''),size=()=>[...W.join(' ')].length+' chars';
 const d0=S.mode==='time'?S.time+' s'+extra:S.mode==='words'?S.count+' words'+extra:S.mode==='learn'?catLabel():S.mode==='daily'?day:S.mode==='quote'||S.mode==='custom'?size():'';
 const detail=en()?(d0?'EN · '+d0:'English'):d0;
 const prior=FT.history().filter(r=>r.mode===S.mode&&(r.detail||'')===detail&&r.mode!=='zen');
 const best=prior.length?Math.max(...prior.map(r=>r.wpm)):0,pb=S.mode!=='zen'&&wpm>0&&wpm>best;
 const con=S.mode==='zen'?null:consistency();
 const res={t:Date.now(),mode:S.mode,detail,wpm,raw,acc,chars:okc,sec:Math.round(sec),err};
 /* score first: a first-time backfill reads the saved history, which must not include this test yet */
 const lvl=FTL.record(res,{pb,con});
 FT.addResult(res);
 $('play').hidden=true;$('res').hidden=false;
 const label=(MODES.find(x=>x[0]===S.mode)||[])[2]+(detail?' · '+detail:'');
 let h='';
 if(S.mode==='zen')h+='<div class="rh"><div class="hero"><span class="rl">Characters</span><span class="big sg-mono">'+okc+'</span></div><div class="hero"><span class="rl">Time</span><span class="big sg-mono">'+Math.round(sec)+'<small>s</small></span></div></div>';
 else h+='<div class="rh"><div class="hero"><span class="rl">wpm</span><span class="big sg-mono">'+wpm+'</span>'+(pb?'<span class="pb"><i class="fa-solid fa-trophy" aria-hidden="true"></i> New personal best</span>':(best?'<span class="rs">Best '+best+'</span>':''))+'</div><div class="hero"><span class="rl">accuracy</span><span class="big sg-mono">'+acc+'<small>%</small></span></div></div>';
 h+=chart();
 h+='<div class="rg">'+(S.mode==='zen'?'':item('Raw',raw,'all keystrokes')+item('Consistency',con==null?'–':con+'%','steadiness'))+item('Characters',okc+'<span class="sl">/</span>'+err,'correct / mistakes')+item('Time',Math.round(sec)+'s')+item('Test','<span class="tx">'+esc(label)+'</span>')+'</div>';
 h+=FTL.resultHtml(lvl);
 h+='<div class="actions"><button type="button" class="sg-btn primary" id="nx"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>Next test <kbd>Tab</kbd></button><button type="button" class="sg-btn" id="shb"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i>Share card</button><a class="sg-btn" href="pages/progress.html">See progress</a></div><div class="shp" id="shp" hidden></div>';
 $('res').innerHTML=h;
 if(window.FTM)FTM.results($('res'));
 FTL.announce(lvl);
 $('nx').onclick=setup;hint(null);
 FTS.wire($('shb'),$('shp'),()=>{const i=FTL.info(lvl.p.xp),d2=detail.replace(/^EN · /,'').replace(/^English$/,'');return{mode:S.mode,label:(MODES.find(x=>x[0]===S.mode)||[])[2]+(d2?' · '+d2:''),lang:S.lang,wpm,acc,con,chars:okc,sec:Math.round(sec),level:i.level,rank:i.rank.name,rankKm:i.rank.km,pb}});
$('nx').focus({preventScroll:true});
}
function kbState(){
 $('kbc').hidden=!showKb;$('kbt').setAttribute('aria-pressed',showKb);
}
$('inp').addEventListener('input',()=>{
 if(fin)return;const v=$('inp').value.replace(/[\u200b\u00a0]/g,' ');/* Khmer keyboards may send a zero-width space on Space */
 if(!run){run=true;t0=Date.now();tm=setInterval(tick,100);document.body.classList.add('typing')}
 if(S.mode==='zen'){$('words').textContent=v;const c=document.createElement('b');c.className='car';$('words').appendChild(c);sc();$('live').textContent=[...v].length+' chars · Enter to finish';return}
 if(v.includes(' ')){const t=v.split(' ')[0];if(!t){$('inp').value='';return}commit(t);return}
 /* judge only what this keystroke added, so one slip counts once */
 let hit=null;
 if(v.length>prev){tot++;hit=W[idx].slice(prev,v.length)===v.slice(prev);if(!hit){err++;FTSND.error()}}
 prev=v.length;paint(idx,v);sc();nh(v);
 if(hit!==null&&window.FTM)FTM.key(idx,hit);
 if(idx===W.length-1&&v===W[idx]&&S.mode!=='time')commit(v,true);
});
const sndState=()=>{const on=FTSND.get().on;$('snd').setAttribute('aria-pressed',on);$('snd').querySelector('i').className='fa-solid fa-volume-'+(on?'high':'xmark')};
$('snd').onclick=()=>{FTSND.set({on:!FTSND.get().on});sndState();$('inp').focus()};sndState();
$('rs').onclick=setup;$('stage').onclick=()=>$('inp').focus();
$('inp').onfocus=()=>{$('stage').classList.add('on');$('fo').hidden=true};$('inp').onblur=()=>{$('stage').classList.remove('on');if(!fin)$('fo').hidden=false};
$('bp').onclick=()=>{S.punct=!S.punct;save();ui();setup()};$('bn').onclick=()=>{S.nums=!S.nums;save();ui();setup()};
$('ca').onclick=()=>{S[ck()]=$('ct').value;save();setup()};$('ct').value=S[ck()];$('khnote').hidden=en();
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
FTR.listen(window,'resize',sc);
FTR.cleanup(()=>{clearInterval(tm);cancelAnimationFrame(raf)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(!run)sc(true)});
applySite();
buildKb(S.lang);kbState();ui();setup();
