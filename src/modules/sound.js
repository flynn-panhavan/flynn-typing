/* Keyboard sounds, made in the browser with Web Audio (no sound files, works offline) */
(()=>{
if(window.FTSND)return;
const KEY='flynn-typing.sound',DEF={on:true,type:'tactile',vol:60,err:true};
/* body: bandpass centre (Hz), decay (s); thock: low note; tick: extra high click */
const TYPES={linear:{f:1100,d:.045,thock:150,tick:0},tactile:{f:1900,d:.04,thock:190,tick:.25},clicky:{f:3200,d:.03,thock:230,tick:.8}};
let ctx=null,out=null,noise=null;
const get=()=>{try{return{...DEF,...JSON.parse(localStorage.getItem(KEY))}}catch(e){return{...DEF}}};
const set=o=>{try{localStorage.setItem(KEY,JSON.stringify({...get(),...o}))}catch(e){}};
function ready(){
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
 if(!ctx){ctx=new A();out=ctx.createGain();out.connect(ctx.destination);
  noise=ctx.createBuffer(1,ctx.sampleRate*.12,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 if(ctx.state==='suspended')ctx.resume();
 out.gain.value=get().vol/100;return true;
}
function env(node,peak,d){const g=ctx.createGain(),t=ctx.currentTime;g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.001,t+d);node.connect(g);g.connect(out);node.start(t);node.stop(t+d+.01)}
function hiss(f,q,peak,d){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter();s.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;s.connect(b);
 const g=ctx.createGain(),t=ctx.currentTime;g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.001,t+d);b.connect(g);g.connect(out);s.start(t);s.stop(t+d+.01)}
function tone(f,peak,d,type){const o=ctx.createOscillator();o.type=type||'sine';o.frequency.value=f;env(o,peak,d)}
/* kind: key, big (space, enter, backspace) or up (release) */
function play(kind){
 const p=get();if(!p.on||!ready())return;
 const s=TYPES[p.type]||TYPES.tactile,r=.92+Math.random()*.16,big=kind==='big';
 if(kind==='up'){hiss(s.f*1.4*r,1.2,.12,.018);return}
 hiss(s.f*r*(big?.6:1),.9,.7,s.d*(big?1.6:1));
 tone(s.thock*r*(big?.7:1),.45,big?.08:.05);
 if(s.tick)hiss(5200*r,6,s.tick,.012);
}
window.FTSND={get,set,play,types:Object.keys(TYPES),error(){const p=get();if(p.on&&p.err&&ready())tone(140,.35,.11,'triangle')}};
const inTest=e=>e.target&&e.target.id==='inp'&&!e.ctrlKey&&!e.metaKey;
const BIG=[' ','Enter','Backspace'],SILENT=['Shift','Control','Alt','AltGraph','Meta','CapsLock','Tab','Escape'];
document.addEventListener('keydown',e=>{if(inTest(e)&&!e.repeat&&!SILENT.includes(e.key))play(BIG.includes(e.key)?'big':'key')},true);
document.addEventListener('keyup',e=>{if(inTest(e)&&!SILENT.includes(e.key))play('up')},true);
})();
