/* Flynn Typing: word lists, quotes and learn categories */
const WORDS='ខ្ញុំ អ្នក គាត់ យើង ពួកគេ នេះ នោះ ហើយ ជា មាន ទៅ មក ធ្វើ ឃើញ ដឹង ចង់ អាច ត្រូវ បាន នៅ ពី ក្នុង លើ ក្រោម មុន ក្រោយ ថ្ងៃ យប់ ព្រឹក ល្ងាច ឆ្នាំ ខែ ម៉ោង ពេល ផ្ទះ សាលា ទឹក ភ្លើង ដី ខ្យល់ ភ្នំ ទន្លេ សមុទ្រ ព្រៃ ផ្កា ស្រូវ បាយ ត្រី សាច់ បន្លែ តែ ស្អាត ល្អ ធំ តូច ខ្ពស់ ទាប វែង ខ្លី ថ្មី ចាស់ ឆាប់ យឺត ស្រឡាញ់ សប្បាយ ដេក ញ៉ាំ ផឹក រត់ ដើរ អង្គុយ ឈរ អាន សរសេរ រៀន សួរ ឆ្លើយ ជួយ ស្តាប់ និយាយ ទិញ លក់ ប្រាក់ ការងារ មិត្ត គ្រួសារ ម្តាយ ឪពុក កូន ប្រទេស ភាសា សៀវភៅ ទូរស័ព្ទ ផ្លូវ ម៉ូតូ ទូក ភ្នំពេញ សៀមរាប កំពត អរគុណ សូម សួស្តី'.split(' ');
const QUOTES=['ភាសាខ្មែរ ជាភាសា ដ៏ស្រស់ស្អាត។','ប្រទេសកម្ពុជា មានប្រវត្តិសាស្ត្រ ដ៏យូរលង់។','ខ្ញុំចូលចិត្ត វាយអក្សរខ្មែរ ជារៀងរាល់ថ្ងៃ។','ភ្នំពេញ ជារាជធានី នៃប្រទេសកម្ពុជា។','ការហាត់ប្រាណ ជារៀងរាល់ថ្ងៃ ធ្វើឲ្យ រាងកាយ មានសុខភាពល្អ។'];
const pick=a=>a[Math.random()*a.length|0],sh=a=>[...a].sort(()=>Math.random()-.5);
const fill=(p,n=30)=>{let o=[];while(o.length<n)o=o.concat(sh(p));return o.slice(0,Math.max(n,Math.min(p.length,45)))};
const mix=(p,n=30)=>Array.from({length:n},()=>Array.from({length:2+(Math.random()*2|0)},()=>pick(p)).join(''));
const sp=s=>s.split(' ');
const CONS='កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ'.split('');
const VOW=sp('ា ិ ី ឹ ឺ ុ ូ ួ ើ ឿ ៀ េ ែ ៃ ោ ៅ ុំ ំ ាំ ះ ុះ េះ ោះ');
const DG=n=>String(Math.random()*n|0).replace(/\d/g,d=>'០១២៣៤៥៦៧៨៩'[d]);
const CATS=[
 {id:'consonants',l:'consonants',g:()=>fill(CONS)},
 {id:'vowels',l:'vowels',g:()=>Array.from({length:30},()=>pick(CONS)+pick(VOW))},
 {id:'signs',l:'signs',g:()=>fill(sp('ក់ ក័ ក៍ ក៏ ក៌ ប៉ ម៉ ស៊ ហ៊ ញ៉ យ៉ ង៉ ណ៍ ន៍ ល៍ ច់ ត់ ប់ ន់ ស់ ។ ៕ ៗ ៛'))},
 {id:'indep',l:'independent vowels (AltGr)',g:()=>fill(sp('ឥ ឲ ឪ ឧ ឭ ឮ ឬ ឯ ឫ ឨ ឦ ឱ ឰ ឩ ឳ ឯង ឱកាស ឫសី ឦសាន ឥឡូវ ឧទាហរណ៍ ឪពុក'))},
 {id:'subs',l:'subscripts ្',g:()=>fill(sp('ក្រ ក្ល ក្ស ក្ត ក្ន ក្ម ខ្ញ ខ្ម ខ្ល គ្រ គ្ល គ្ន ច្រ ជ្រ ត្រ ត្ម ទ្រ ទ្ទ ន្ត ន្ទ ន្ធ ប្រ ប្ល ប្ត ផ្ទ ផ្ក ព្រ ព្យ ម្ព ម្ភ ម្ត ម្ន ម្ល ល្អ ស្រ ស្ត ស្ន ស្ម ស្ល ស្វ ស្អ ហ្វ ហ្គ ហ្ន'))},
 {id:'nums',l:'numbers',g:()=>Array.from({length:25},()=>DG(Math.pow(10,1+(Math.random()*4|0))))},
 {id:'home',l:'home row',g:()=>mix('កលសដថងហា្ើ់'.split(''))},
 {id:'top',l:'top row',g:()=>mix(sp('ឆ រ ត យ ផ ឹ េ ុ ិ ោ ៀ ឪ ឭ'))},
 {id:'bottom',l:'bottom row',g:()=>mix(sp('ឋ ខ ច វ ប ន ម ។ ៊'))},
 {id:'shift',l:'shift row',g:()=>mix(sp('ឈ ឺ ែ ឬ ទ ួ ូ ី ៅ ភ ឿ ឧ ឮ ាំ ៃ ឌ ធ អ ះ ញ គ ឡ ោះ ៉ ឍ ឃ ជ េះ ព ណ ំ ុះ ៕'))},
 {id:'words',l:'common words',g:()=>fill(WORDS)},
 {id:'days',l:'days',g:()=>fill(sp('ច័ន្ទ អង្គារ ពុធ ព្រហស្បតិ៍ សុក្រ សៅរ៍ អាទិត្យ'))},
 {id:'months',l:'months',g:()=>fill(sp('មករា មីនា មេសា ឧសភា មិថុនា កក្កដា សីហា កញ្ញា តុលា វិច្ឆិកា ធ្នូ'))},
 {id:'prov',l:'provinces',g:()=>fill(sp('ភ្នំពេញ សៀមរាប បាត់ដំបង កំពង់ចាម កំពត កែប កោះកុង ព្រះសីហនុ ក្រចេះ ស្ទឹងត្រែង រតនគិរី មណ្ឌលគិរី ពោធិ៍សាត់ បន្ទាយមានជ័យ ឧត្តរមានជ័យ ព្រះវិហារ កំពង់ធំ កំពង់ស្ពឺ កណ្ដាល ស្វាយរៀង ព្រៃវែង តាកែវ ត្បូងឃ្មុំ'))}
];

/* English */
const WORDS_EN='the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us small large water light house school friend family morning evening happy quick simple learn study write read type fast keep long great world little right still every found should never always place again point where help line turn move live thing night start city story under answer large each different program computer network security password system data'.split(' ');
const QUOTES_EN=['Practice makes progress, so keep typing every day.', 'The quick brown fox jumps over the lazy dog.', 'Typing fast is useful, but typing accurately is better.', 'Small steps every day lead to big results.', 'Learn the basics well and the rest becomes easier.'];
const CATS_EN=[
 {id:'letters',l:'letters',g:()=>fill('abcdefghijklmnopqrstuvwxyz'.split(''))},
 {id:'home',l:'home row',g:()=>mix('asdfghjkl'.split(''))},
 {id:'top',l:'top row',g:()=>mix('qwertyuiop'.split(''))},
 {id:'bottom',l:'bottom row',g:()=>mix('zxcvbnm'.split(''))},
 {id:'words',l:'common words',g:()=>fill(WORDS_EN)},
 {id:'nums',l:'numbers',g:()=>Array.from({length:25},()=>String(Math.random()*Math.pow(10,1+(Math.random()*4|0))|0))},
 {id:'days',l:'days',g:()=>fill(sp('monday tuesday wednesday thursday friday saturday sunday'))},
 {id:'months',l:'months',g:()=>fill(sp('january february march april may june july august september october november december'))}
];
