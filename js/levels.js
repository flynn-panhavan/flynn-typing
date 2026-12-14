/* Levels, ranks and achievements. Loaded once on every page (the router keeps it alive).
   XP is earned per finished test and kept in one small record per account, so it never
   shrinks when old results roll out of the 200-result history. */
const FTL=(()=>{
 const K='flynn-typing.prog.',MAXL=100;
 /* ranks: a new category every few levels */
 const RANKS=[
  {min:1,id:'novice',name:'Novice',km:'អ្នកចាប់ផ្តើម',icon:'seedling',tone:'plain'},
  {min:5,id:'apprentice',name:'Apprentice',km:'សិស្ស',icon:'feather',tone:'plain'},
  {min:10,id:'typist',name:'Typist',km:'អ្នកវាយ',icon:'keyboard',tone:'ok'},
  {min:20,id:'skilled',name:'Skilled',km:'ជំនាញ',icon:'bolt',tone:'ok'},
  {min:30,id:'expert',name:'Expert',km:'អ្នកជំនាញ',icon:'fire',tone:'accent'},
  {min:45,id:'master',name:'Master',km:'ម្ចាស់',icon:'gem',tone:'accent'},
  {min:65,id:'grandmaster',name:'Grandmaster',km:'មហាម្ចាស់',icon:'crown',tone:'warn'},
  {min:90,id:'legend',name:'Legend',km:'រឿងព្រេង',icon:'trophy',tone:'warn'}];
 const cost=L=>100+40*(L-1);                       /* XP from level L to L+1 */
 const total=L=>100*(L-1)+20*(L-1)*(L-2);          /* XP needed to reach level L */
 const levelOf=xp=>{let L=1;while(L<MAXL&&xp>=total(L+1))L++;return L};
 const rankOf=L=>{let r=RANKS[0];for(const x of RANKS)if(L>=x.min)r=x;return r};
 const info=xp=>{const level=levelOf(xp),max=level>=MAXL,need=max?0:cost(level),into=max?0:xp-total(level);
  return{level,rank:rankOf(level),into,need,pct:max?100:Math.min(100,Math.round(into/need*100)),max,next:RANKS.find(x=>x.min>level)||null}};

 const empty=()=>({v:1,xp:0,tests:0,chars:0,sec:0,best:0,bestAcc:0,bestCon:0,flawless:0,streak:0,bestStreak:0,lastDay:'',modes:{},learn:{},ach:{}});
 const num=v=>Number.isFinite(+v)?+v:0;
 const clean=o=>{const p=empty();if(!o||typeof o!=='object')return p;
  for(const k of['xp','tests','chars','sec','best','bestAcc','bestCon','flawless','streak','bestStreak'])p[k]=Math.max(0,num(o[k]));
  p.lastDay=typeof o.lastDay==='string'?o.lastDay.slice(0,10):'';
  for(const k of['modes','learn','ach'])if(o[k]&&typeof o[k]==='object')for(const i of Object.keys(o[k]).slice(0,80)){const j=i.replace(/[.#$\[\]\/]/g,'~');p[k][j]=Math.max(p[k][j]||0,num(o[k][i]))}
  return p};
 /* two copies (this device, the account) become one: counters take the larger, achievements are the union */
 const merge=(a,b)=>{a=clean(a);b=clean(b);
  /* a reset stamps modes['rs~at']; the copy with the newer reset wins as a whole, so old data on another device cannot bring it back */
  const ra=a.modes['rs~at']||0,rb=b.modes['rs~at']||0;if(ra!==rb)return ra>rb?a:b;
  const p=empty();
  for(const k of['xp','tests','chars','sec','best','bestAcc','bestCon','flawless','bestStreak'])p[k]=Math.max(a[k],b[k]);
  const later=a.lastDay>b.lastDay||(a.lastDay===b.lastDay&&a.streak>=b.streak)?a:b;p.streak=later.streak;p.lastDay=later.lastDay;
  for(const k of['modes','learn'])for(const s of[a,b])for(const i in s[k])p[k][i]=Math.max(p[k][i]||0,s[k][i]);
  for(const s of[a,b])for(const i in s.ach)p.ach[i]=p.ach[i]?Math.min(p.ach[i],s.ach[i]):s.ach[i];
  return p};

 /* lesson path: the order of the Learn lessons, and the accuracy that unlocks the next one */
 const PASS=90;
 const PATH={km:['home','top','bottom','shift','consonants','vowels','signs','subs','indep','nums','words','days','months','prov'],en:['home','top','bottom','letters','words','nums','days','months']};
 const lessonKey=(lang,c)=>(lang==='en'?'EN · ':'')+c.l;
 const passedV=v=>v===1||v>=PASS;
 const pad=n=>String(n).padStart(2,'0');
 const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
 const gap=(a,b)=>Math.round((Date.UTC(+b.slice(0,4),+b.slice(5,7)-1,+b.slice(8,10))-Date.UTC(+a.slice(0,4),+a.slice(5,7)-1,+a.slice(8,10)))/864e5);
 /* streak freeze: one missed day is forgiven, then the freeze recharges for 7 days. The day it was used is kept in modes['fz~day'] (days since 1970). */
 const FZ='fz~day',FZ_DAYS=7;
 const dnum=d=>Math.round(Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))/864e5);
 const freezeInfo=(p,day)=>{day=day||dayKey(Date.now());const f=p.modes[FZ]||0,left=f?Math.max(0,FZ_DAYS-(dnum(day)-f)):0;return{ready:left===0,left}};
 const streakNow=p=>{if(!p.lastDay)return 0;const day=dayKey(Date.now()),g=gap(p.lastDay,day);return g<=1||(g===2&&p.streak>0&&freezeInfo(p,day).ready)?p.streak:0};

 /* achievements. test(p,r,ctx): r is the result just finished, ctx {pb, con}. prog(p) gives [now, goal] for the bar. */
/* English stats live in the existing maps (the database rules only allow numbers there): modes['en:time'] = tests, modes['en~best'] = best WPM (Firebase keys cannot contain a dot), learn['EN · home row'] = lesson done */
const isEn=r=>/^(EN · |English$)/.test((r&&r.detail)||'');
const sv=(p,l,k)=>l==='en'?(p.modes['en~'+k]||0):p[k];
const nModes=(p,l)=>Object.keys(p.modes).filter(k=>p.modes[k]>0&&(l==='en'?k.startsWith('en:'):!/[:~]/.test(k))).length,nLearn=(p,l)=>Object.keys(p.learn).filter(k=>l==='en'?k.startsWith('EN · '):!k.startsWith('EN · ')).length;
const lv=p=>levelOf(p.xp);
const A=[];
const add=(g,id,name,desc,icon,prog)=>A.push({g,id,name,desc,icon,prog});
const LANGS=[['km','Khmer','',''],['en','English','en_',' (English)']];
LANGS.forEach(([l,LN,pre,sfx])=>{const a2=(g,id,name,desc,icon,prog)=>add(g+' · '+LN,pre+id,name,desc+sfx,icon,prog);
 [[10,'First steps','person-running'],[20,'Warming up','gauge'],[30,'Finding rhythm','wind'],[40,'Quick fingers','gauge-high'],[60,'Speedster','rocket'],[80,'Lightning','meteor']]
  .forEach(([w,n,i])=>a2('Speed','wpm'+w,n,'Reach '+w+' WPM in one test.',i,p=>[sv(p,l,'best'),w]));
 a2('Accuracy','flawless','Flawless','Finish a test with 100% accuracy.','bullseye',p=>[sv(p,l,'flawless'),1]);
 a2('Accuracy','flawless10','Clean sheet','Finish 10 tests with 100% accuracy.','circle-check',p=>[sv(p,l,'flawless'),10]);
 a2('Accuracy','steady','Steady hands','Score 98% or more in a test of 30 seconds or longer.','shield-halved',p=>[sv(p,l,'bestAcc')>=98?1:0,1]);
 a2('Accuracy','metronome','Metronome','Reach 85% consistency in one test.','stopwatch',p=>[sv(p,l,'bestCon'),85]);
 a2('Explorer','modes','Explorer','Try all six modes.','compass',p=>[nModes(p,l),6]);
 a2('Explorer','learn1','Student','Finish a Learn lesson.','graduation-cap',p=>[nLearn(p,l),1]);
 a2('Explorer','learn5','Scholar','Finish 5 different Learn lessons.','book-open',p=>[nLearn(p,l),5]);
});
 [[1,'First test'],[10,'Getting started'],[50,'Regular'],[100,'Dedicated'],[500,'Unstoppable']]
  .forEach(([n,t])=>add('Practice','tests'+n,t,'Finish '+n+(n===1?' test.':' tests.'),'list-check',p=>[p.tests,n]));
 [[1000,'Thousand keys'],[10000,'Ten thousand keys'],[100000,'Hundred thousand keys']]
  .forEach(([n,t])=>add('Practice','chars'+n,t,'Type '+n.toLocaleString('en-US')+' correct characters.','keyboard',p=>[p.chars,n]));
 [[600,'Ten minutes','clock','10 minutes'],[3600,'One hour','hourglass-half','1 hour'],[36000,'Ten hours','hourglass-half','10 hours']]
  .forEach(([s,t,i,d])=>add('Practice','sec'+s,t,'Spend '+d+' typing.',i,p=>[p.sec,s]));
 [[3,'Three in a row'],[7,'One week'],[30,'One month']]
  .forEach(([n,t])=>add('Streak','streak'+n,t,'Practise '+n+' days in a row.','fire-flame-curved',p=>[p.bestStreak,n]));
 [[5,'Level 5'],[10,'Level 10'],[25,'Level 25'],[50,'Level 50'],[100,'Level 100']]
  .forEach(([n,t])=>add('Levels','lvl'+n,t,'Reach level '+n+'.',n>=50?'crown':n>=25?'gem':'star',p=>[lv(p),n]));
 A.forEach(a=>{a.done=p=>{const x=a.prog(p);return x[0]>=x[1]}});
 const GROUPS=['Speed · Khmer','Accuracy · Khmer','Practice','Streak','Explorer · Khmer','Levels','Speed · English','Accuracy · English','Explorer · English'];

 /* score one finished result into p (a copy is returned) */
 function apply(src,r,ctx){
  const p=clean(src),before=levelOf(p.xp),out={xp:0,parts:[],ach:[],before,rankBefore:rankOf(before)};
  ctx=ctx||{};const zen=r.mode==='zen',chars=num(r.chars),acc=num(r.acc);
  p.tests++;p.chars+=chars;p.sec+=num(r.sec);
  const en=isEn(r),mk=en?'en:'+r.mode:r.mode;p.modes[mk]=(p.modes[mk]||0)+1;
  const get=k=>sv(p,en?'en':'km',k),set=(k,v)=>{if(en)p.modes['en~'+k]=v;else p[k]=v};
  if(!zen&&r.wpm>get('best'))set('best',num(r.wpm));
  if(!zen&&chars>=20){if(acc>get('bestAcc')&&num(r.sec)>=30)set('bestAcc',acc);if(acc>=100)set('flawless',get('flawless')+1)}
  if(ctx.con>get('bestCon'))set('bestCon',ctx.con);
  if(r.mode==='learn'&&r.detail)p.learn[r.detail]=Math.max(p.learn[r.detail]||0,chars>=20?Math.max(2,Math.round(acc)):2);
  if(chars>=5){
   const base=Math.round(10+chars*.5);out.parts.push(['Typing',base]);
   if(!zen){const m=acc>=98?1.5:acc>=95?1.25:acc>=90?1:acc>=80?.75:.5,d=Math.round(base*(m-1));if(d)out.parts.push([d>0?'Accuracy bonus':'Accuracy penalty',d])}
   if(ctx.pb)out.parts.push(['Personal best',25]);
   const day=dayKey(r.t);
   if(p.lastDay!==day){const g=p.lastDay?gap(p.lastDay,day):0;
    if(g===1)p.streak++;
    else if(g===2&&p.streak>0&&freezeInfo(p,day).ready){p.streak++;p.modes[FZ]=dnum(day);out.freeze=p.streak}   /* one missed day forgiven */
    else p.streak=1;
    p.lastDay=day;p.bestStreak=Math.max(p.bestStreak,p.streak);
    out.parts.push(['First test of the day',30]);if(p.streak>1)out.parts.push(['Streak · '+p.streak+' days',Math.min(p.streak,10)*5])}
   out.xp=out.parts.reduce((s,x)=>s+x[1],0);p.xp+=out.xp;
  }
  for(let go=true;go;){go=false;for(const a of A)if(!p.ach[a.id]&&a.done(p)){p.ach[a.id]=num(r.t)||Date.now();out.ach.push(a);go=true}}
  out.after=levelOf(p.xp);out.rankAfter=rankOf(out.after);out.p=p;return out;
 }

 /* state, storage, sync */
 let prog=null,uid='',stop=null,remoteSeen=false;
 const read=id=>{try{const v=localStorage.getItem(K+(id||'guest'));return v?clean(JSON.parse(v)):null}catch(e){return null}};
 const keep=()=>{try{localStorage.setItem(K+(uid||'guest'),JSON.stringify(prog))}catch(e){}};
 const emit=()=>window.dispatchEvent(new Event('ft:level'));
 const same=(a,b)=>JSON.stringify(clean(a))===JSON.stringify(clean(b));
 const push=()=>{if(typeof FTC!=='undefined'&&FTC.db&&FTC.user&&FTC.user.uid===uid){try{FTC.db.ref('progress/'+uid).set(prog).catch(()=>{})}catch(e){}}};
 function backfill(){
  let p=empty();const best={};
  FT.list(uid).slice().sort((a,b)=>a.t-b.t).forEach(r=>{
   const k=r.mode+'|'+(r.detail||''),pb=r.mode!=='zen'&&r.wpm>0&&r.wpm>(best[k]||0);
   if(r.mode!=='zen')best[k]=Math.max(best[k]||0,r.wpm);
   p=apply(p,r,{pb}).p});
  return p;
 }
 const api={RANKS,ACH:A,GROUPS,MAXL,cost,total,levelOf,rankOf,info,streakNow,PASS,FZ_DAYS,
  freeze:()=>freezeInfo(prog||empty()),
  /* the lessons of one language in path order. cats = [{id,l}], lock = whether a lesson needs the one before it to be passed. */
  path(lang,cats,lock){
   const p=prog||empty(),ids=PATH[lang]||[],ordered=ids.map(id=>cats.find(c=>c.id===id)).filter(Boolean).concat(cats.filter(c=>!ids.includes(c.id)));
   let next=-1;
   const list=ordered.map((c,i)=>{const best=p.learn[lessonKey(lang,c)]||0;return{c,i,best,passed:passedV(best),open:true,next:false}});
   list.forEach((x,i)=>{x.open=lock===false||i===0||x.passed||list[i-1].passed;if(next<0&&!x.passed)next=i});
   if(next>=0)list[next].next=true;
   return list;
  },
  get state(){return prog||empty()},
   /* reset parts of the progress: o = {xp, ach, streak}. Test history is not touched. */
   reset(o){
    const p=clean(prog||empty()),fz=p.modes[FZ];o=o||{};
    if(o.xp)p.xp=0;
    if(o.ach){p.ach={};p.modes={};p.learn={};Object.assign(p,{tests:0,chars:0,sec:0,best:0,bestAcc:0,bestCon:0,flawless:0,bestStreak:p.streak});if(fz)p.modes[FZ]=fz}
    if(o.streak){p.streak=0;p.lastDay='';p.bestStreak=0;delete p.modes[FZ]}
    p.modes['rs~at']=Date.now();
    prog=p;keep();push();emit();return p;
   },
  /* call BEFORE FT.addResult, so a first-time backfill does not count this result twice */
  record(r,ctx){
   const out=apply(prog||empty(),r,ctx);prog=out.p;keep();push();emit();return out;
  },
  resultHtml(o){
   if(!o)return '';
   const i=info(o.p.xp),rk=i.rank,up=o.after>o.before;
   let h='<div class="xpb"><div class="xph"><span class="xpt"><i class="fa-solid fa-star" aria-hidden="true"></i> +'+o.xp+' XP</span><span class="sg-badge '+rk.tone+'"><i class="fa-solid fa-'+rk.icon+'" aria-hidden="true"></i> '+rk.name+' · Level '+i.level+'</span></div>';
   if(up)h+='<div class="xpup"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i> Level up! You reached level '+o.after+(o.rankAfter.id!==o.rankBefore.id?' and the rank '+o.rankAfter.name:'')+'.</div>';
   if(o.freeze)h+='<div class="xpup"><i class="fa-solid fa-snowflake" aria-hidden="true"></i> Streak freeze used: you missed a day and your '+o.freeze+'-day streak is safe. It is ready again in '+FZ_DAYS+' days.</div>';
   h+='<div class="sg-meter" style="--value:'+i.pct+'%"><span></span></div><div class="sg-small">'+(i.max?'Maximum level':i.into.toLocaleString('en-US')+' / '+i.need.toLocaleString('en-US')+' XP to level '+(i.level+1))+'</div>';
   if(o.parts.length)h+='<ul class="xpl">'+o.parts.map(x=>'<li><span>'+x[0]+'</span><b class="sg-mono">'+(x[1]>0?'+':'')+x[1]+'</b></li>').join('')+'</ul>';
   else h+='<div class="sg-small">Type a little more to earn XP (at least 5 correct characters).</div>';
   if(o.ach.length)h+='<div class="xpa">'+o.ach.map(a=>'<span class="sg-badge ok"><i class="fa-solid fa-'+a.icon+'" aria-hidden="true"></i> '+a.name+'</span>').join('')+'</div>';
   return h+'<a class="sg-small sg-link" href="pages/levels.html">See levels and achievements</a></div>';
  },
  announce(o){
   if(!o||typeof SGS==='undefined')return;
   if(o.after>o.before)SGS.toast({type:'ok',icon:'arrow-up',title:'Level up!',message:'You are now level '+o.after+(o.rankAfter.id!==o.rankBefore.id?' · '+o.rankAfter.name:'')+'.'});
   if(o.freeze)SGS.toast({type:'ok',icon:'snowflake',title:'Streak freeze used',message:'Your '+o.freeze+'-day streak is safe. The freeze recharges in '+FZ_DAYS+' days.'});
   o.ach.slice(0,3).forEach(a=>SGS.toast({type:'ok',icon:a.icon,title:'Achievement unlocked',message:a.name+' · '+a.desc}));
   if(o.ach.length>3)SGS.toast({type:'ok',icon:'trophy',title:(o.ach.length-3)+' more achievements unlocked'});
  }
 };

 /* follow the signed-in account (or the guest) */
 function attach(u){
  if(stop){stop();stop=null}
  uid=u?u.uid:'';remoteSeen=false;prog=read(uid);
  if(u&&typeof FTC!=='undefined'&&FTC.db){
   const ref=FTC.db.ref('progress/'+uid),f=ref.on('value',s=>{
    const remote=s.exists()?clean(s.val()):null;
    if(!prog&&!remote)prog=backfill();           /* first time here: credit the saved history */
    const m=merge(prog||empty(),remote||empty());
    const changed=!prog||!same(m,prog);prog=m;if(changed)keep();
    if(!remote||!same(m,remote))push();
    remoteSeen=true;emit();
   },()=>{if(!prog)prog=backfill();keep();emit()});
   stop=()=>ref.off('value',f);
   if(prog)emit();
  }else{
   if(!prog){prog=backfill();keep()}
   emit();
  }
 }
 if(typeof FTC!=='undefined')FTC.on(attach);else attach(null);
 return api;
})();
