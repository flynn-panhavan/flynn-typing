/* NiDA standard Khmer layout: on-screen keyboard and next-key hint */
const R=[
 [['`','«','»'],['1','១','!'],['2','២','ៗ'],['3','៣','"'],['4','៤','៛'],['5','៥','%'],['6','៦','័'],['7','៧','៏'],['8','៨','៍'],['9','៩','('],['0','០',')'],['-','ឥ','៌'],['=','ឲ','=']],
 [['q','ឆ','ឈ'],['w','ឹ','ឺ'],['e','េ','ែ'],['r','រ','ឬ'],['t','ត','ទ'],['y','យ','ួ'],['u','ុ','ូ'],['i','ិ','ី'],['o','ោ','ៅ'],['p','ផ','ភ'],['[','ៀ','ឿ'],[']','ឪ','ឧ'],['\\','ឭ','ឮ']],
 [['a','ា','ាំ'],['s','ស','ៃ'],['d','ដ','ឌ'],['f','ថ','ធ'],['g','ង','អ'],['h','ហ','ះ'],['j','្','ញ'],['k','ក','គ'],['l','ល','ឡ'],[';','ើ','ោះ'],["'",'់','៉']],
 [['z','ឋ','ឍ'],['x','ខ','ឃ'],['c','ច','ជ'],['v','វ','េះ'],['b','ប','ព'],['n','ន','ណ'],['m','ម','ំ'],[',',',','ុះ'],['.','។','៕'],['/','៊','?']]
];
const AL={e:'ឯ',r:'ឫ',t:'ឨ',i:'ឦ',o:'ឱ',p:'ឰ','[':'ឩ',']':'ឳ'};
const KH=/[\u1780-\u17ff]/,MAP={' ':{k:' ',s:0}};
R.forEach(r=>r.forEach(([k,u,s])=>{if(KH.test(u)&&!MAP[u])MAP[u]={k,s:0};if(KH.test(s)&&!MAP[s])MAP[s]={k,s:1}}));
Object.entries(AL).forEach(([k,c])=>{MAP[c]={k,s:2}});
const mk=(s,sh)=>[...s].map((c,i)=>[c,c,sh?sh[i]:'']);
const RE=[mk('`1234567890-=','~!@#$%^&*()_+'),[...mk('qwertyuiop'),...mk('[]\\','{}|')],[...mk('asdfghjkl'),...mk(';\'',':"')],[...mk('zxcvbnm'),...mk(',./','<>?')]];
let showKb=true,kbLang='km';
function buildKb(lang){
 kbLang=lang==='en'?'en':'km';const kb=$('kb');kb.innerHTML='';const RR=kbLang==='en'?RE:R;
 const lab=c=>c&&/^[\u17B6-\u17D3]/.test(c)?'\u25CC'+c:c;
 const mod=(t,w,k,c)=>{const e=document.createElement('div');e.className='k m '+(c||'');e.style.setProperty('--w',w);if(k)e.dataset.k=k;e.textContent=t;return e};
 const ML=[[],[['Tab',1.5]],[['Caps Lock',1.75]],[['Shift',2.25,'shiftL']],[]],MR=[[['Backspace',2]],[],[['Enter',2.25,'','y']],[['Shift',2.75,'shiftR']],[]];
 RR.forEach((r,ri)=>{const d=document.createElement('div');d.className='row';
  ML[ri].forEach(m=>d.appendChild(mod(...m)));
  r.forEach(([k,u,s])=>{const e=document.createElement('div');e.className='k';e.style.setProperty('--w',k==='\\'?1.5:1);e.dataset.k=k;e.innerHTML=(kbLang==='km'&&AL[k]?'<i>'+AL[k]+'</i>':'')+'<em>'+lab(s)+'</em><b>'+lab(u)+'</b><small>'+k+'</small>';d.appendChild(e)});
  MR[ri].forEach(m=>d.appendChild(mod(...m)));kb.appendChild(d)});
 const d=document.createElement('div');d.className='row';
 [['Ctrl',1.25],['Win',1.25],['Alt',1.25],['Space',8.75,' ','y'],[kbLang==='en'?'Alt':'AltGr',1.25,'altgr'],['Ctrl',1.25]].forEach(m=>d.appendChild(mod(...m)));kb.appendChild(d);
 if(window.FTM)FTM.keys();
}
function hint(want){
 document.querySelectorAll('.k.h').forEach(e=>e.classList.remove('h'));
 if(!want||!showKb)return;
 let m=null;const cs=[...want];
 if(kbLang==='en'){const ch=cs[0],lo=ch.toLowerCase();m=ch===' '?{k:' ',s:0}:ch!==lo?{k:lo,s:1}:{k:ch,s:0}}else
 for(let n=Math.min(3,cs.length);n>=1&&!m;n--)m=MAP[cs.slice(0,n).join('')];
 if(!m)return;
 const e=document.querySelector('.k[data-k="'+CSS.escape(m.k)+'"]');if(e)e.classList.add('h');
 if(m.s===2){const g=document.querySelector('.k[data-k="altgr"]');if(g)g.classList.add('h')}
 if(m.s===1){const RH="67890-=yuiop[]\\hjkl;'nm,./";const s=document.querySelector('.k[data-k="'+(RH.includes(m.k)?'shiftL':'shiftR')+'"]');if(s)s.classList.add('h')}
}
