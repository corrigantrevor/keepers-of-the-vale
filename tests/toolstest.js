// Keeper's Toolkit: get it from the Tinker's Workshop, use every tool, open it mid-challenge and mid-battle.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);const $$=s=>[...win.document.querySelectorAll(s)];
const LV=process.env.LV||'gs',PRE=LV==='pre';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c){fails++;process.exitCode=1}};
const vis=s=>!$(s).hidden;
function tick(n=1){for(let i=0;i<n;i++){R('update(1/60);NOW+=1/60;render()')}}
function dlgAll(){let k=0;while(vis('#dlg')&&k++<60){const bs=$$('#dch button');bs[0].click()}}
(async()=>{
 R(`useLevel('${LV}')`);R('newGame()');dlgAll();
 ok(!vis('#tbtn'),'no Tools button before the visit');
 const tool=R("ents.filter(e=>e.type==='tools')");ok(tool.length===4,'workshop has 4 tappable tiles');
 const h=R("houses.find(h=>h.tool)");ok(h&&h.col==='#d98a2b','the orange house is the workshop at '+h.x+','+h.y);
 R(`tapTile(${tool[3].x},${tool[3].y})`);let k=0;while(!vis('#dlg')&&k++<3000)tick();ok(vis('#dlg'),'walking to the house opens its dialogue after '+k+' frames');
 const lines=[];let j=0;while(vis('#dlg')&&j++<10){lines.push($('#dtext').textContent);const bs=$$('#dch button');const o=bs.find(b=>/toolkit|🧰/.test(b.textContent+b.getAttribute('aria-label')));(o||bs[0]).click();if(o)break}
 console.log('  lines:',lines.join(' | '));
 ok(R('S.tools===true'),'toolkit saved');ok(vis('#tools'),'toolkit opens from the dialogue');ok(vis('#tbtn'),'Tools button now in the top bar');
 ok(R('busy()'),'map is paused while the toolkit is open');
 const tabs=$$('#tlh [data-tt]').map(b=>b.dataset.tt);console.log('  tabs:',tabs.join(','));
 if(PRE){ok(tabs.join()==='pics,balls,sims','Little Keeper gets pictures and ball builder');
  $$('.pic')[1].click();
  $$('#tlh [data-tt]')[1].click();const B=i=>$$('#tlb [data-b]')[i];B(0).click();B(0).click();B(1).click();ok($('#tray').classList.contains('made'),'two white and one red make water');
  $('#bclr').click();ok(!$('#tray').classList.contains('made'),'start again clears');
 }else{
  ok(tabs.join()==='calc,table,mol,sims','three tools');
  const press=s=>R(`(()=>{${JSON.stringify(s)}.split('|').forEach(v=>TL.press(v))})()`);
  const val=()=>$('#cres').textContent;
  press('clr|2|+|3|×|4|=');ok(val()==='14','2+3×4 = 14 ('+val()+')');
  press('clr|(|2|+|3|)|×|4|=');ok(val()==='20','(2+3)×4 = 20');
  press('clr|1|0|÷|4|=');ok(val()==='2.5','10÷4 = 2.5');
  press('clr|−|3|+|5|=');ok(val()==='2','−3+5 = 2');
  if(LV!=='gs'){press('clr|log(|1|0|0|0|)|=');ok(val()==='3','log 1000 = 3');
   press('clr|6|.|0|2|2|E|2|3|×|2|=');ok(val().startsWith('1.2044 × 10²⁴'),'6.022E23×2 = '+val());
   press('clr|Nₐ|×|0|.|5|=');ok(val().startsWith('3.01107038 × 10²³')||val().startsWith('3.011070 × 10²³')||val().startsWith('3.01107 × 10²³'),'Nₐ×0.5 = '+val());
   press('clr|−|log(|1|.|0|E|−|7|)|=');ok(val()==='7','pH: −log(1.0E−7) = 7 ('+val()+')');
   press('clr|2|^|1|0|=');ok(val()==='1024','2^10 = 1024');press('clr|3|²|=');ok(val()==='9','3² = 9');
   press('clr|√(|1|6|)|+|ln(|ℯ|)|=');ok(val()==='5','√16 + ln e = 5 ('+val()+')');
   press('clr|0|.|0|8|2|1|×|2|7|3|=');ok(val()==='22.4133','0.0821×273 = '+val())}
  press('clr|2|+|=');ok(/Check/.test(val()),'bad input gives a gentle message');
  $$('#tlh [data-tt]')[1].click();ok($$('.pc').length===118,'all 118 elements shown');
  $('.pc[data-z="8"]').click();console.log('  O:',$('#pdet').textContent);ok(/Oxygen/.test($('#pdet').textContent)&&/15\.999/.test($('#pdet').textContent),'oxygen detail');
  const views=$$('[data-v]').map(b=>b.dataset.v);console.log('  views:',views.join(','));
  if(LV!=='gs'){ok(views.join()==='fam,en,rad,ie','trend views');
   for(const v of ['en','rad','ie']){$(`[data-v="${v}"]`).click();const c=z=>$(`.pc[data-z="${z}"]`).getAttribute('style');console.log('  ',v,'F',c(9),'Cs',c(55))}
   $('[data-v="en"]').click();$('.pc[data-z="9"]').click();ok(/3\.98/.test($('#pdet').textContent),'fluorine EN 3.98');
   $('.pc[data-z="55"]').click();ok(/244 pm/.test($('#pdet').textContent)&&/376 kJ/.test($('#pdet').textContent),'cesium size 244 pm, IE 376 kJ/mol');
   $('.pc[data-z="2"]').click();ok(/2372 kJ/.test($('#pdet').textContent)&&/none/.test($('#pdet').textContent),'helium IE 2372, no EN')}
  else ok(views.length===0,'grade school: families table only');
  $$('#tlh [data-tt]')[2].click();
  const pick=e=>$(`[data-e="${e}"]`).click();const put=i=>$(`#mbg [data-i="${i}"]`).click();const bond=b=>$(`#mbg [data-b="${b}"]`).click();
  pick('O');put(7);pick('H');put(6);put(8);bond('h6');bond('h7');
  console.log('  water:',$('#mbout').textContent);ok(/H₂O/.test($('#mbout').textContent)&&/water/.test($('#mbout').textContent)&&/18\.02/.test($('#mbout').textContent),'builds water, 18.02 g/mol');
  $('#mbc').click();pick('C');put(6);put(7);pick('O');put(8);bond('h6');bond('h7');$('#mbh').click();
  console.log('  ethanol:',$('#mbout').textContent);ok(/ethanol/.test($('#mbout').textContent),'C–C–O filled with H is ethanol');
  $('#mbc').click();pick('C');put(7);pick('O');put(6);put(8);bond('h6');bond('h6');bond('h7');bond('h7');
  console.log('  CO2:',$('#mbout').textContent);ok(/carbon dioxide/.test($('#mbout').textContent),'O=C=O is carbon dioxide');
  bond('h7');ok(/Too many bonds/.test($('#mbout').textContent),'triple bond to O flagged as too many');
  if(LV!=='gs'){$('#mbc').click();pick('N');put(7);$('#mbh').click();pick('look');put(7);console.log('  NH3 shape:',$('.mbshape').textContent);ok(/trigonal pyramidal/.test($('.mbshape').textContent)&&/ammonia/.test($('#mbout').textContent),'ammonia is trigonal pyramidal');
   pick('C');$('#mbc').click();pick('O');put(7);$('#mbh').click();pick('look');put(7);ok(/bent/.test($('.mbshape').textContent),'water is bent')}
 }
 $('#tlx').click();ok(!vis('#tools'),'closes');
 R("startMini('village')");
 const tk0=$('#tk')?$('#tk').textContent:'';
 ok(vis('#modal')&&!!$('#mtl')&&!$('#mtl').hidden,'Tools button in the challenge header');
 $('#mtl').click();ok(vis('#tools')&&vis('#modal'),'toolkit opens over the challenge');
 $('#tlx').click();ok(vis('#modal')&&($('#tk')?$('#tk').textContent:'')===tk0,'challenge question unchanged after closing the toolkit');
 R('closeModal()');
 if(!PRE){R("battle({topic:ZD.village.topic,zone:'village',hp:3,name:'Murkling',col:'#6d5a8a',onWin:()=>{}})");ok(!$('#mtl').hidden,'Tools button in a battle');$('#mtl').click();ok(vis('#tools'),'toolkit opens in a battle');
  win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));ok(!vis('#tools')&&vis('#modal'),'Escape closes only the toolkit, battle stays');R('closeModal()')}
 R(`tapTile(${tool[0].x},${tool[0].y})`);k=0;while(!vis('#dlg')&&k++<3000)tick();console.log('  revisit:',$('#dtext').textContent);dlgAll();
 R('say(helpPages())');dlgAll();
 ok(errs.length===0,'no console errors '+errs.slice(0,3).join(' / '));
 console.log(fails?'TOOLS FAILURES '+fails:'TOOLS ALL PASS',LV);process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH',e.stack);process.exit(1)});
