// Random play of each puzzle and battle to gather the lines they speak
process.env.STUBS='1';process.env.VOLOG=process.env.VOLOG||'/home/user/tts/lines.jsonl';
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
const seed=+process.env.SEED||1;let x=seed*9301+49297;const rnd=()=>(x=(x*9301+49297)%233280)/233280;
R(`Math.random=(()=>{let s=${seed*7+3};return()=>(s=(s*16807)%2147483647)/2147483647})()`);
const steps=+process.env.STEPS||400;
if(process.env.LV)R(`useLevel('${process.env.LV}')`);R('S=fresh();S.intro=true;S.act='+(+process.env.ACT||0)+';syncAct();begin();DQ=null;$("#dlg").hidden=true');
const zones=R('ORDER');R('window.__cbfast=true');
const startAt=z=>{const st=R(`(()=>{const g=ents.find(e=>e.role==='teacher'&&e.zone==='${z}');return [g.x,g.y+1]})()`);R(`P.x=P.fx=${st[0]};P.y=P.fy=${st[1]}`)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function randFight(start){R(start);
 for(let i=0;i<400&&!win.document.getElementById('modal').hidden;i++){await sleep(1);const els=[...win.document.querySelectorAll('#sheet .mv:not([disabled]), #sheet .opt, #bn, #pot:not([disabled]), #bcv')];if(!els.length)continue;const e=els[Math.floor(rnd()*els.length)];
  if(e.id==='bcv'){e.dispatchEvent(new win.MouseEvent('pointerdown',{bubbles:true,clientX:Math.floor(rnd()*360)}))}else e.click()}
 R('if(!$("#modal").hidden)closeModal();DQ=null;$("#dlg").hidden=true;S.hearts=maxH()')}
(async()=>{
for(const z of zones){
 for(let rep=0;rep<2;rep++){
  startAt(z);R(`startMini('${z}',${rep})`);
  for(let i=0;i<steps;i++){
   if(win.document.getElementById('modal').hidden)break;
   const els=[...win.document.querySelectorAll('#sheet button:not([disabled]), #sheet [data-k], #sheet [data-s], #sheet svg [data-i], #sheet .opt, #sheet .cell')].filter(e=>e.id!=='mx'&&!e.hidden);
   if(!els.length)break;const e=els[Math.floor(rnd()*els.length)];
   try{e.dispatchEvent(new win.MouseEvent('pointerdown',{bubbles:true}));e.click()}catch(err){}
  }
  R('if(!$("#modal").hidden)closeModal();DQ=null;$("#dlg").hidden=true');
 }
 R(`S.done['${z}']=true`);
 startAt(z);await randFight(`S.hearts=maxH();battle({topic:ZD['${z}'].topic,zone:'${z}',hp:3,name:'Murkling',col:'#6d5a8a',onWin:()=>{}})`);
 if(R("LEVEL")!=='pre'){startAt(z);await randFight(`mobGrace=0;battle({mob:true,zone:'${z}',foes:mobFoes('${z}'),onWin:()=>{}})`)}
}
await randFight(`S.hearts=maxH();battle({topic:'all',hp:8,name:'The Muddle',col:'#4b3a6a',boss:true,onWin:()=>{}})`);
console.log('fuzz done seed',seed,errs.length?'ERRORS '+errs.slice(0,5).join(' | '):'no errors');process.exit(0)})();
