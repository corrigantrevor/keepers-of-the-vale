const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
R('window.__cbfast=true');
R("useLevel(process.env.LV||'gs')".replace('process.env.LV',JSON.stringify(process.env.LV||'gs')));
R('S=fresh();S.intro=true;S.act='+(+process.env.ACT||0)+';syncAct();begin();DQ=null;$("#dlg").hidden=true;S.done={village:1,woods:1,lake:1,caves:1,ember:1,marsh:1,sky:1};S.gates={village:1,woods:1,lake:1,caves:1,ember:1,marsh:1};');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let fights=0,wins=0,faints=0,t=0;const z0=R('MOBS.length');
 const targets=R('ORDER').map(z=>R(`HUB['${z}']`));
 for(const [tx,ty] of targets.concat(targets)){R(`tapTile(${tx},${ty})`);
  for(let k=0;k<2500;k++){
   if(R('!!cbState()')){fights++;const h=R('S.hearts');let n=0;
    while(R('!!cbState()')&&n++<500){await sleep(1);if($('#bn')){$('#bn').click();continue}if($('#bq .opt')&&!$('#bq .right')){$('#bq .opt').click();continue}
     if(R('cbState()&&!cbState().lock')){const b=[...win.document.querySelectorAll('.mv:not([disabled])')];b[Math.floor(Math.random()*b.length)].click()}}
    await sleep(5);if(!$('#dlg').hidden&&/fainted/.test($('#dtext').textContent))faints++;else wins++;R('DQ=null;$("#dlg").hidden=true');R(`tapTile(${tx},${ty})`)}
   if(!$('#dlg').hidden){R('DQ=null;$("#dlg").hidden=true')}
   R('update(1/30);NOW+=1/30;render()');t++;
   if(R(`P.x===${tx}&&P.y===${ty}&&!P.moving`))break}}
 console.log('mobs',z0,'fights',fights,'won',wins,'fainted',faints,'frames',t,'mobs now',R('MOBS.length'),errs.length?'ERRORS '+errs.slice(0,3).join('|'):'no errors');process.exit(0)})();
