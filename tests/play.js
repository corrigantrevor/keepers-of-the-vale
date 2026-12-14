const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);const $$=s=>[...win.document.querySelectorAll(s)];
const PRE=process.env.LV==='pre',STARTL=PRE?'Play':'Start';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1;throw new Error(m)}};
const click=el=>{assert(el,'click on missing element');el.click()};
const vis=s=>!$(s).hidden;
function tick(n=1){for(let i=0;i<n;i++){R('update(1/60);NOW+=1/60;render()')}}
let dlgCount=0;
function dlgAll(prefer){let k=0;while(vis('#dlg')&&k++<60){const bs=$$('#dch button');let b=bs[0];if(prefer){const f=bs.find(x=>x.textContent.includes(prefer));if(f)b=f}dlgCount++;click(b)}}
function walkToEnt(e){R(`tapTile(${e.x},${e.y})`);let k=0;while(!vis('#modal')&&k++<4000){if(vis('#dlg')){if(/^(Element shard|Sparkle)/.test($('#dtext').textContent)){console.log('  (picked up a shard on the way)',R('[P.x,P.y]'),R('path.length'));dlgAll();continue}break}tick()}assert(k<4000,'never reached '+JSON.stringify(e))}
function walkToTile(x,y){R(`tapTile(${x},${y})`);let k=0;while(R(`P.x!==${x}||P.y!==${y}||P.moving`)&&k++<5000){tick();if(vis('#dlg'))dlgAll()}assert(k<5000,'never reached tile '+x+','+y)}
const QA={};const tmp=win.document.createElement('div');
const mkQA=()=>{for(const [t,arr] of Object.entries(R('QB')))for(const q of arr){tmp.innerHTML=q.q;QA[tmp.textContent]=q.a}};mkQA();
async function battleAll(wrongFirst){let k=0;while(vis('#modal')&&$('#bq')&&k++<40){const q=$('#bq .q').textContent;const a=QA[q];assert(a,'unknown q '+q);const opts=$$('#bq .opt');
 let b=opts.find(o=>o.textContent===a);if(wrongFirst&&k===1){const w=opts.find(o=>o.textContent!==a);click(w);if(PRE){assert(!$('#bq .why')&&w.disabled&&R('S.hearts')===R('maxH()'),'pre wrong answer should cost nothing');console.log('  pre wrong answer: faded, no heart lost')}else b=null}
 if(b){assert(b,'answer not among options '+q);click(b)}
 assert($('#bq .why'),'no why');click($('#bn'))}}
async function mcAll(){let k=0;while($('#mcq .opt')&&k++<10){click($('#mcq .opt'));click($('#mcn'))}}
const ent=f=>R('ents').find(f);
const plus=(sel,n)=>{for(let i=0;i<n;i++)click($(sel))};
const labLog=[];
async function labSolve(z){let k=0;
 while(vis('#modal')&&k++<400){
  if($('#lok')){click($('#lok'));break}
  if($('#mcn')){click($('#mcn'));continue}
  if($('#mcq .opt')){const os=$$('#mcq .opt');const t=os.map(o=>o.textContent);assert(new Set(t).size===t.length,'duplicate options '+$('#mcq .q').textContent+' '+t);
   const pick=os[k%os.length];click(pick);
   const r=$('#mcq .right');assert(r,'no right answer marked');labLog.push(z+' Q: '+$('#mcq .q').textContent.replace(/\s+/g,' ').slice(0,160)+' => '+r.textContent+'   [opts: '+t.join(' / ')+']');continue}
  if(R('!!LABAUTO')){const tk=$('#tk').textContent.slice(0,80);R('LABAUTO()');await sleep(30);const f=$('#fb');if(f&&/bad/.test(f.className))labLog.push(z+' LABAUTO BAD: '+tk+' :: '+f.textContent);else labLog.push(z+' auto: '+tk+' :: '+(f?f.textContent.slice(0,160):''));continue}
  await sleep(50)}
 assert(k<400,'lab stuck '+z+' '+$('#sheet').textContent.slice(0,300))}
const SOLVE={
 async village(){const T=[[1,0,1],[2,2,2],[3,4,3],[6,6,6],[8,8,8],[11,12,10]];
  click($('#chk'));assert($('#fb').className.includes('bad'),'atom wrong not flagged');
  for(const [p,n,e] of T){plus('.cnt button[data-k=p][data-d="1"]',p);plus('.cnt button[data-k=n][data-d="1"]',n);plus('.cnt button[data-k=e][data-d="1"]',e);click($('#chk'));assert($('#fb').className.includes('good'),'atom fail '+p+' '+$('#fb').textContent);await sleep(5)}
  click($('#chk'))},
 async woods(){for(const r of [[1,10],[11,20]]){for(let z=r[0];z<=r[1];z++){
   if(z===r[0]+1){click($(`[data-c="${z}"]`));const wrong=$$('#pt button.cell').find(c=>!c.classList.contains('dim')&&+c.dataset.z!==z);click(wrong);assert($('#fb').className.includes('bad'),'table wrong')}
   click($(`[data-c="${z}"]`));click($(`#pt button[data-z="${z}"]`));assert($('#fb').className.includes('good'),'table '+z+$('#fb').textContent)}await sleep(700)}
  click($('#tok'))},
 async lake(){const s=$('#tsl');for(const v of [0,-20,50,120]){s.value=String(v);s.dispatchEvent(new win.Event('input'));click($('#chk'));if(v===0)assert($('#fb').className.includes('bad'),'0 accepted');else assert($('#fb').className.includes('good'),'states '+v+' '+$('#fb').textContent)}
  await sleep(800);await mcAll();click($('#sok'))},
 async caves(){const steps=[[2],[3],[4],[1],[0,0],[0,1],[1,2]];
  for(const [a,b] of steps){plus('#bct button[data-k=a][data-d="1"]',a);if(b!=null)plus('#bct button[data-k=b][data-d="1"]',b);click($('#chk'));assert($('#fb').className.includes('good'),'bonds '+a+','+b+' '+$('#fb').textContent)}click($('#chk'))},
 async ember(){const C=[[2,1,2],[1,3,2],[2,1,2],[1,2,1,2],[4,3,2]];
  click($('#chk'));assert($('#fb').className.includes('bad'),'eq unbalanced accepted');
  for(const cs of C){cs.forEach((c,j)=>plus(`#eqv button[data-j="${j}"][data-d="1"]`,c-1));click($('#chk'));assert($('#fb').className.includes('good'),'eq '+cs+' '+$('#fb').textContent)}click($('#chk'))},
 async marsh(){const M={'Lemon juice':'Acid','Vinegar':'Acid','Tomato juice':'Acid','Pure water':'Neutral','Baking soda water':'Base','Soapy water':'Base','Ammonia cleaner':'Base'};
  for(let i=0;i<7;i++){const n=$('#pa .pond').textContent;click($$('.bins button').find(b=>b.dataset.k===M[n]));assert($('#fb').className.includes('good'),'ph '+n);click($('#pn'))}
  const ph=[];for(let i=0;i<10;i++){ph.push($('#pa .pond').textContent);click($('#ab'))}console.log('  pond pH while adding base:',ph.join(' | '));
  assert($('#pok'),'no neutral at 10');click($('#pok'))},
 async sky(){const F=[['H','H','O'],['C','O','O'],['C','H','H','H','H'],['Na','Cl']];
  click($('.wt[data-e="H"]'));click($('#chk'));assert($('#fb').className.includes('bad'),'mole wrong ok');click($('#und'));
  for(const f of F){for(const e of f)click($(`.wt[data-e="${e}"]`));click($('#chk'));assert($('#fb').className.includes('good'),'mole '+f);console.log('  ',$('#fb').textContent)}
  await sleep(700);await mcAll();click($('#mok'))}
};
(async()=>{
 tick(5);
 assert(vis('#title'),'title not shown');click($(process.env.LV?'#l'+process.env.LV:'#lgs'));assert(!$('#bcont'),'continue shown without save');mkQA();
 click($('#bnew'));assert(vis('#dlg'),'intro missing');dlgAll();tick(2);
 console.log('start',R('[P.x,P.y]'),'goal:',$('#goal').textContent);
 walkToEnt(ent(e=>e.type==='well'));dlgAll();
 const order=R('ORDER');let acts=0;
 while(true){acts++;mkQA();console.log('=== world',R('ACT')+1,'of',R('(ACTS[LEVEL]||[1]).length'),R('ZD.village.name'),'src',R('SRC()'));
 for(const z of order){
  const t=ent(e=>e.role==='teacher'&&e.zone===z);
  const f=ent(e=>e.type==='npc'&&e.role!=='teacher'&&e.zone===z);walkToEnt(f);assert(vis('#dlg'),'folk '+z);dlgAll();
  walkToEnt(t);assert(vis('#dlg'),'teacher dlg '+z);
  let pages=0;while(vis('#dlg')&&!$$('#dch button').some(b=>b.textContent.includes(STARTL)) && pages++<20)click($('#dch button'));
  click($$('#dch button').find(b=>b.textContent.includes(STARTL)));assert(vis('#modal'),'mini not open '+z);
  if(R('!!ZD.'+z+'.lab'))await labSolve(z);else await SOLVE[z]();assert(!vis('#modal'),'mini not closed '+z);assert(R(`S.done.${z}`),'not done '+z);dlgAll();
  const ch=ent(e=>e.type==='chest'&&e.zone===z);walkToEnt(ch);dlgAll();
  for(const s of R('ents').filter(e=>e.type==='shard'&&e.zone===z)){walkToTile(s.x,s.y);dlgAll();console.log('  shard',s.el,R('!!S.shards["'+s.el+'"]'))}
  const g=ent(e=>e.type==='gate'&&e.zone===z);walkToEnt(g);console.log('gate',JSON.stringify(g),R('[P.x,P.y]'),$('#dtext').textContent,$('#dch').textContent);dlgAll(PRE?'Go':'Battle');assert(vis('#modal'),'battle not open '+z);
  await battleAll(z==='woods');assert(!vis('#modal'),'battle open '+z);dlgAll();assert(R(`S.gates.${z}`),'gate not open '+z);
  console.log(z,'ok  level',R('lvl()'),'hearts',R('S.hearts'),'pos',R('[P.x,P.y]'),'goal:',$('#goal').textContent);
 }
 click($('#bag'));for(const t of ['elements','notes','options','quests']){click($(`.tabs button[data-t=${t}]`))}click($('.tabs button[data-t=elements]'));click($('#tabb [data-s="Fe"]'));assert($('#efact .fact'),'fact');click($('#mx'));
 const b=ent(e=>e.type==='boss');walkToEnt(b);dlgAll(PRE?'Go':'Face');assert(vis('#modal'),'boss battle');await battleAll(true);
 const a0=R('ACT');dlgAll();if(R('S.won'))break;
 assert(R('ACT')===a0+1&&R('S.act')===a0+1&&!Object.keys(R('S.done')).length&&!Object.keys(R('S.gates')).length,'next world not set up');tick(3);
 const sv=JSON.parse(win.localStorage.getItem(R('SAVEKEY')));assert(sv.act===a0+1,'act not saved');
 console.log('  new world:',R('WORLDS[ACT].title'),'pos',R('[P.x,P.y]'),'goal:',$('#goal').textContent,'village:',R('ZD.village.name'),'sign:',R('ZD.village.sign'),'grass',R('PAL.village.g'));
 }
 console.log('worlds played:',acts);assert(vis('#modal'),'ending modal');console.log('ending:',$('#mb').textContent.replace(/\s+/g,' ').slice(0,200));click($('#kex'));
 assert(R('S.won'),'not won');console.log('won. shards',Object.keys(R('S.shards')).length,'potions',R('S.potions'),'dialogs',dlgCount,'goal:',$('#goal').textContent);
 if(!PRE){walkToEnt(ent(e=>e.role==='teacher'&&e.zone==='sky'));dlgAll('Read my notes');assert(vis('#modal'),'notes');click($('#nok'))}
 const sv=win.localStorage.getItem(R('SAVEKEY'));assert(sv&&JSON.parse(sv).won,'save missing');
 walkToEnt(ent(e=>e.type==='boss'));dlgAll();if(vis('#modal'))click($('#mx'));const before=R('[P.x,P.y]');
 click($('#bag'));click($('.tabs button[data-t=options]'));click($('#onew'));click($('#oyes'));tick(5);
 const after=R('[P.x,P.y]'),st=R('START'),sv2=JSON.parse(win.localStorage.getItem(R('SAVEKEY')));
 console.log('start over: from',before,'to',after,'START',st,'saved at',[sv2.x,sv2.y],'won',sv2.won,'done',JSON.stringify(sv2.done),'shards',Object.keys(sv2.shards).length);
 assert(after[0]===st[0]&&after[1]===st[1]&&sv2.x===st[0]&&sv2.y===st[1]&&!sv2.won&&!Object.keys(sv2.done).length,'start over did not reset');
 dlgAll();tick(30);
 click($('#bag'));click($('.tabs button[data-t=options]'));console.log('level row:',$('#olvl').textContent);click($('#olvl'));assert(vis('#title'),'picker not shown');console.log('picker after change:',$$('.lvb').map(b=>b.querySelector('b').textContent+' '+(b.querySelector('small:not(.lvd)')||{textContent:''}).textContent).join(' | '),'started',R('started'),'keys',Object.keys(win.localStorage).join(','));
 require('fs').writeFileSync('/home/user/testenv/lablog-'+(process.env.LV||'gs')+'.txt',labLog.join('\n'));console.log(errs.length?'ERRORS '+errs.join('\n'):'no console errors');
 process.exit(process.exitCode||0);
})().catch(e=>{console.log('EXC',e.stack);process.exit(1)});
