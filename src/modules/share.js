/* Share card: draws a result as a picture (1080 x 1350) for Facebook, Telegram and friends.
   It is made in the browser from the result on screen; nothing is uploaded. */
const FTS=(()=>{
 const W=1080,H=1350;
 const css=n=>{try{return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}catch(e){return ''}};
 const SANS='"Plus Jakarta Sans","Noto Sans Khmer",system-ui,sans-serif',MONO='"JetBrains Mono",ui-monospace,monospace',KH='"Noto Sans Khmer","Plus Jakarta Sans",sans-serif';
 const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
 const fonts=()=>{
  if(!document.fonts||!document.fonts.load)return Promise.resolve();
  return Promise.all([['800 120px "JetBrains Mono"','0123456789'],['700 40px "JetBrains Mono"','0123456789%'],['800 40px "Plus Jakarta Sans"','Aa'],['600 30px "Plus Jakarta Sans"','Aa'],['700 30px "Noto Sans Khmer"','កខគ']]
   .map(([f,t])=>document.fonts.load(f,t).catch(()=>{}))).then(()=>{});
 };
 /* shrink the text until it fits the width */
 const fit=(c,t,w,size,weight,fam)=>{let s=size;do{c.font=weight+' '+s+'px '+fam;s-=2}while(c.measureText(t).width>w&&s>14)};

 /* d: {mode, label, lang, wpm, acc, con, chars, sec, level, rank, rankKm, pb, xp, streak} */
 async function render(d){
  await fonts();
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const fill=css('--accent-fill')||'#208179',strong=css('--accent-strong')||'#1a6b64',acc=css('--accent')||'#278f86';
  /* background */
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,strong);g.addColorStop(.6,fill);g.addColorStop(1,acc);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.arc(W-90,150,300,0,7);c.fill();c.beginPath();c.arc(40,H-120,360,0,7);c.fill();
  c.textBaseline='alphabetic';
  /* brand */
  rr(c,70,70,84,84,24);c.fillStyle='rgba(255,255,255,.2)';c.fill();
  c.fillStyle='#fff';
  for(let r=0;r<3;r++)for(let k=0;k<(r===1?5:4);k++){rr(c,88+k*11.4+(r===1?0:5.7),94+r*14,8.6,9,2.5);c.fill()}
  c.textAlign='left';c.fillStyle='#fff';c.font='800 44px '+SANS;c.fillText('Flynn Typing',178,108);
  c.fillStyle='rgba(255,255,255,.85)';c.font='600 32px '+KH;c.fillText('វាយអក្សរខ្មែរ',178,148);
  /* card */
  const X=70,Y=230,CW=W-140,CH=800;
  c.save();c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=60;c.shadowOffsetY=24;rr(c,X,Y,CW,CH,56);c.fillStyle='#fff';c.fill();c.restore();
  const cx=W/2;c.textAlign='center';
  /* test label pill */
  const lab=(d.lang==='en'?'English':'Khmer')+' · '+d.label;
  fit(c,lab.toUpperCase(),CW-160,30,'800',SANS);const lw=Math.min(CW-120,c.measureText(lab.toUpperCase()).width+60);
  rr(c,cx-lw/2,Y+48,lw,60,30);c.fillStyle=fill+'22';c.fill();
  c.fillStyle=strong;c.fillText(lab.toUpperCase(),cx,Y+89);
  /* hero number */
  const zen=d.mode==='zen',big=String(zen?d.chars:d.wpm);
  c.fillStyle='#16201f';c.font='800 '+(big.length>3?220:290)+'px '+MONO;c.fillText(big,cx,Y+370);
  c.fillStyle='#6b7a78';c.font='800 40px '+SANS;c.fillText(zen?'CHARACTERS':'WORDS PER MINUTE',cx,Y+440);
  if(d.pb){const t='NEW PERSONAL BEST';c.font='800 28px '+SANS;const w=c.measureText(t).width+56;rr(c,cx-w/2,Y+470,w,52,26);c.fillStyle='#f5b83d';c.fill();c.fillStyle='#3b2a00';c.fillText(t,cx,Y+506)}
  /* stats */
  const cells=zen?[['TIME',d.sec+'s'],['CHARACTERS',String(d.chars)]]:[['ACCURACY',d.acc+'%'],['CONSISTENCY',d.con==null?'–':d.con+'%'],['TIME',d.sec+'s']];
  const gap=22,bw=(CW-120-gap*(cells.length-1))/cells.length,by=Y+560;
  cells.forEach((x,k)=>{const bx=X+60+k*(bw+gap);rr(c,bx,by,bw,150,28);c.fillStyle='#f1f6f5';c.fill();
   c.fillStyle='#6b7a78';c.font='800 22px '+SANS;c.fillText(x[0],bx+bw/2,by+46);
   c.fillStyle='#16201f';fit(c,x[1],bw-30,50,'800',MONO);c.fillText(x[1],bx+bw/2,by+108)});
  /* rank */
  const ry=Y+CH+34;
  rr(c,X,ry,CW,150,40);c.fillStyle='rgba(255,255,255,.16)';c.fill();
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.stroke();
  c.textAlign='left';c.fillStyle='#fff';c.font='800 30px '+SANS;c.fillText('LEVEL '+d.level,X+44,ry+58);
  c.font='800 52px '+SANS;c.fillText(d.rank,X+44,ry+116);
  c.textAlign='right';c.font='700 40px '+KH;c.fillText(d.rankKm||'',X+CW-44,ry+84);
  /* footer */
  c.textAlign='center';c.fillStyle='#fff';c.font='800 40px '+KH;c.fillText('តើអ្នកអាចវាយលឿនជាងខ្ញុំទេ?',cx,H-92);
  c.fillStyle='rgba(255,255,255,.85)';c.font='600 28px '+SANS;
  const host=/^https?:$/.test(location.protocol)?location.host:'';c.fillText(host?'Can you type faster than me? · '+host:'Can you type faster than me?',cx,H-48);
  return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('image')),'image/png'));
 }

 const fileOf=(b,d)=>new File([b],'flynn-typing-'+(d.mode==='zen'?d.chars+'chars':d.wpm+'wpm')+'.png',{type:'image/png'});
 const canShareFile=f=>!!(navigator.canShare&&navigator.share&&navigator.canShare({files:[f]}));
 function save(b,d){const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=fileOf(b,d).name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
 const toast=(t,m,type)=>{if(typeof SGS!=='undefined'&&SGS.toast)SGS.toast({type:type||'ok',icon:'share-nodes',title:t,message:m||''})};
 const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};

 /* btn opens a preview inside panel; get() returns the data for the card */
 function wire(btn,panel,get){
  let url='',busy=false;
  const close=()=>{panel.hidden=true;panel.textContent='';if(url){URL.revokeObjectURL(url);url=''}btn.setAttribute('aria-expanded','false')};
  btn.setAttribute('aria-expanded','false');
  btn.addEventListener('click',async()=>{
   if(!panel.hidden){close();return}
   if(busy)return;busy=true;btn.disabled=true;
   try{
    const d=get(),blob=await render(d),file=fileOf(blob,d);url=URL.createObjectURL(blob);
    panel.textContent='';
    const img=mk('img','shimg');img.src=url;img.alt='Your result card: '+(d.mode==='zen'?d.chars+' characters':d.wpm+' WPM')+', '+d.rank+', level '+d.level;
    const row=mk('div','actions tight');
    if(canShareFile(file)){const s=mk('button','sg-btn primary','<i class="fa-solid fa-share-nodes" aria-hidden="true"></i>Share');s.type='button';
     s.onclick=()=>navigator.share({files:[file],title:'Flynn Typing',text:(d.mode==='zen'?d.chars+' characters':d.wpm+' WPM · '+d.acc+'% accuracy')+' · '+d.rank+' · Level '+d.level}).catch(e=>{if(e&&e.name!=='AbortError')toast('Could not share','Save the image and send it instead.','warn')});row.appendChild(s)}
    const sv=mk('button','sg-btn'+(canShareFile(file)?'':' primary'),'<i class="fa-solid fa-download" aria-hidden="true"></i>Save image');sv.type='button';sv.onclick=()=>{save(blob,d);toast('Image saved','Send it on Facebook or Telegram.')};
    const cl=mk('button','sg-btn','<i class="fa-solid fa-xmark" aria-hidden="true"></i>Close');cl.type='button';cl.onclick=close;
    row.append(sv,cl);panel.append(img,row);panel.hidden=false;btn.setAttribute('aria-expanded','true');
    panel.scrollIntoView({block:'nearest',behavior:'smooth'});
   }catch(e){toast('Could not make the image','Please try again.','warn')}
   busy=false;btn.disabled=false;
  });
  return close;
 }
 return{render,wire};
})();
