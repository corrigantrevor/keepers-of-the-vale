// Random play of each puzzle and battle to gather the lines they speak
process.env.STUBS='1';process.env.VOLOG=process.env.VOLOG||'/home/user/tts/lines.jsonl';
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
const seed=+process.env.SEED||1;let x=seed*9301+49297;const rnd=()=>(x=(x*9301+49297)%233280)/233280;
R(`Math.random=(()=>{let s=${seed*7+3};return()=>(s=(s*16807)%2147483647)/2147483647})()`);
const steps=+process.env.STEPS||400;
if(process.env.LV)R(`useLevel('${process.env.LV}')`);R('S=fresh();S.intro=true;S.act='+(+process.env.ACT||0)+';syncAct();begin();DQ=null;$("#dlg").hidden=true');
const zones=R('ORDER');
const startAt=z=>{const st=R(`(()=>{const g=ents.find(e=>e.role==='teacher'&&e.zone==='${z}');return [g.x,g.y+1]})()`);R(`P.x=P.fx=${st[0]};P.y=P.fy=${st[1]}`)};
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
 // a riddle battle on this land's topic
 startAt(z);R(`S.hearts=maxH();battle({topic:ZD['${z}'].topic,hp:3,name:'Murkling',col:'#6d5a8a',onWin:()=>{}})`);
 for(let i=0;i<60&&!win.document.getElementById('modal').hidden;i++){const els=[...win.document.querySelectorAll('#sheet .opt, #bn')];if(!els.length)break;els[Math.floor(rnd()*els.length)].click()}
 R('if(!$("#modal").hidden)closeModal();DQ=null;$("#dlg").hidden=true;S.hearts=maxH()');
}
console.log('fuzz done seed',seed,errs.length?'ERRORS '+errs.slice(0,5).join(' | '):'no errors');process.exit(0);
