// Lesson scrolls, simulators and the topic library, for one level (LV).
// Every land: the scroll opens, steps forward, Skip jumps to the end, the last step has its buttons,
// the voice says only the short line, and the simulator opens and redraws for every slider and chip.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);const $$=s=>[...win.document.querySelectorAll(s)];
const LV=process.env.LV||'gs',PRE=LV==='pre',LIB=LV==='hs'||LV==='col';
let fails=0;const ok=(c,m)=>{if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m);if(!c){fails++;process.exitCode=1}};
const vis=s=>!!$(s)&&!$(s).hidden;
function dlgAll(){let k=0;while(vis('#dlg')&&k++<60){const bs=$$('#dch button');bs[0].click()}}
win.addEventListener('error',e=>{errs.push('UNCAUGHT '+(e.error&&e.error.message||e.message));console.log('UNCAUGHT',e.error&&e.error.stack.split('\n').slice(0,3).join(' | '))});
R("window.__said=[];const _sp=AU.speak;AU.speak=function(w,t,m){window.__said.push([w,t,m]);return _sp.apply(this,arguments)};const _h=AU.hush;AU.hush=function(){window.__said.push(['HUSH']);return _h.apply(this,arguments)}");
R(`useLevel('${LV}')`);R('newGame()');dlgAll();
const ORDER=R('ORDER');const LESS=R(`ORDER.flatMap(z=>{const ps=partsOf(z);return ps?ps.map((P,i)=>[z,i]):[[z,0]]})`);let sims=0,steps=0,ctlChanges=0;const lens=[];
for(const [z0,P] of LESS){const z=P?z0+'#'+P:z0;
 R('window.__said.length=0;window.__started=0');
 const okOpen=R(`openBoard('${z0}',{part:${P},start:{label:'Start the forge',fn:()=>{window.__started=1}},more:{label:'Tell me more',fn:()=>{}}})`);
 ok(okOpen&&vis('#board'),`${z}: scroll opens`);
 ok(R('busy()'),`${z}: map paused under the scroll`);
 const n=R('BD.B.length');ok(n>=2,`${z}: ${n} steps`);
 const tch=$('#bpor')?$('#bpor').getContext('2d'):null;
 let k=0;while(R('BD.i<BD.B.length-1')&&k++<12){
  ok($('#chalk').textContent.trim().length>5,`${z} step ${R('BD.i')+1}: chalk has writing`);
  const nx=$$('#bfoot button').find(b=>/Next|▶️/.test(b.textContent+b.getAttribute('aria-label')));
  nx.click();if(R('BD.writing'))nx.click();steps++}
 ok(R('BD.i===BD.B.length-1'),`${z}: reached the last step`);
 const labs=$$('#bfoot button').map(b=>b.getAttribute('aria-label')||b.textContent);
 ok(labs.some(l=>/Start/.test(l)),`${z}: last step has Start (${labs.join(' / ')})`);
 const said=R('window.__said').filter(x=>x[0]!=='HUSH');
 ok(said.length>=n,`${z}: voice spoke each step (${said.length})`);
 ok(said.every(x=>x[2]==='replace'),`${z}: voice replaces, never queues`);
 said.forEach(x=>lens.push(x[1].split(/\s+/).length));
 if(!PRE)ok(said.every(x=>x[1].split(/\s+/).length<=16),`${z}: voice lines short (${said.map(x=>x[1].split(/\s+/).length).join(',')})`);
 ok(R('window.__said').filter(x=>x[0]==='HUSH').length>=n-1,`${z}: voice hushed on each Next`);
 // Again, then Skip
 const ag=$$('#bfoot button').find(b=>/Again|start the scroll again/i.test(b.textContent+b.getAttribute('aria-label')));ag.click();ok(R('BD.i')===0,`${z}: Again goes back to step 1`);
 $$('#bfoot button').find(b=>/Skip/i.test(b.getAttribute('aria-label')||'')).click();ok(R('BD.i===BD.B.length-1')&&$('#chalk').classList.contains('all'),`${z}: Skip jumps to the end, all written`);
 // simulator
 const sid=R(`simFor('${z0}',${P})`);
 if(sid){const sb=$$('#bfoot button').find(b=>/simulator|Try it/i.test(b.textContent+b.getAttribute('aria-label')));ok(!!sb,`${z}: simulator button on the scroll`);
  sb.click();ok(vis('#sim')&&R('simOpen()'),`${z}: simulator ${sid} opens over the scroll`);sims++;
  const rows=$$('#simctl .sr');ok(rows.length>=1,`${sid}: ${rows.length} controls`);
  ok($('#simout').textContent.trim().length>2,`${sid}: readout "${$('#simout').textContent.trim().slice(0,90)}"`);
  const errs0=errs.length;
  for(const row of rows){const i=row.querySelector('input');
   if(i){for(const v of [i.min,i.max,(+i.min+ +i.max)/2,+i.min+ +i.step]){i.value=v;i.dispatchEvent(new win.Event('input'));R('simFrame(1/30);simFrame(1/30)');ctlChanges++;
     const t=$('#simout').textContent;ok(t.length>2&&!/NaN|undefined|Infinity/.test(t),`${sid} ${row.dataset.k}=${v}: "${t.slice(0,100)}"`)}}
   else for(const c of row.querySelectorAll('.chip')){c.click();R('simFrame(1/30);simFrame(1/30)');ctlChanges++;const t=$('#simout').textContent;ok(t.length>2&&!/NaN|undefined|Infinity/.test(t),`${sid} ${row.dataset.k}=${c.dataset.v}: "${t.slice(0,100)}"`)}}
  for(let f=0;f<120;f++)R('simFrame(1/60)');
  ok(errs.length===errs0,`${sid}: no errors while drawing`);
  $('#simx').click();ok(!vis('#sim')&&vis('#board'),`${sid}: closing the simulator leaves the scroll`);
 }
 // Start closes the board and runs the challenge callback
 $$('#bfoot button').find(b=>/Start/.test(b.getAttribute('aria-label')||b.textContent)).click();
 ok(!vis('#board')&&R('window.__started')===1,`${z}: Start closes the scroll and starts`);
}
console.log(`  ${LV}: ${LESS.length} scrolls, ${steps} steps, ${sims} simulators, ${ctlChanges} control changes; voice words per line max ${Math.max(...lens)}`);
// The teacher in the game opens the scroll on the first visit
R('S.talked={};S.done={}');R(`teacherTalk('village')`);dlgAll();ok(vis('#board'),'meeting the first teacher opens the scroll');
R('closeBoard()');R(`teacherTalk('village')`);const ch=$$('#dch button').map(b=>b.getAttribute('aria-label')||b.textContent);ok(vis('#dlg')&&ch.some(l=>/scroll|Hear it/i.test(l)),'second visit offers the scroll: '+ch.join(' / '));
$$('#dch button').find(b=>/scroll|Hear it/i.test(b.getAttribute('aria-label')||b.textContent)).click();ok(vis('#board'),'scroll opens again from the choice');R('closeBoard()');
// Keyboard: Escape closes the scroll and the simulator
R(`openBoard('woods',{})`);win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'ArrowRight'}));win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape'}));ok(!vis('#board'),'Escape closes the scroll');
// Toolkit Sims tab
R('S.tools=true');R('openTools("sims")');ok(vis('#tools')&&$$('#tlb [data-s]').length>=1,'toolkit Sims tab lists '+$$('#tlb [data-s]').length+' simulators');
$$('#tlb [data-s]')[0].click();ok(vis('#sim'),'a simulator opens from the toolkit');win.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape'}));ok(!vis('#sim')&&vis('#tools'),'Escape closes the simulator, toolkit stays');R('closeTools()');
// Topic library
if(LIB){
 R('openSatchel()');const tabs=$$('#sheet .tabs button').map(b=>b.dataset.t);ok(tabs.includes('library'),'Satchel has a Library tab');
 $$('#sheet .tabs button').find(b=>b.dataset.t==='library').click();ok(vis('#lib'),'Library tab opens the library');
 const NL=LESS.length;ok($$('#libb .lt').length===NL,`library lists all ${NL} topics`);
 ok($$('#libb [data-a="lab"]').length===NL,'in the game, each topic has lab practice');
 $('#libb [data-a="read"]').click();ok(!$('#libb .ltr').hidden&&$('#libb .ltr').textContent.length>50,'Full lesson expands');
 $('#libb [data-a="scroll"]').click();ok(vis('#board')&&vis('#lib'),'Lesson opens the scroll over the library');
 R('closeBoard()');$('#libb [data-a="sim"]').click();ok(vis('#sim'),'Simulator opens from the library');R('closeSim()');
 $$('#libb [data-a="lab"]')[2].click();ok(!vis('#lib')&&vis('#modal'),'Practice closes the library and opens the lab');
 R('closeModal()');
 R('toTitle()');R(`levelScreen('${LV}')`);const bl=$('#blib');ok(!!bl,'title screen has a Topic library button');
 bl.click();ok(vis('#lib')&&$$('#libb .lt').length===NL&&$$('#libb [data-a="lab"]').length===0,`library from the title lists ${NL} topics, no practice`);
 const t=$$('#libb .ltt b').map(b=>b.textContent);console.log('  topics:',t.join(' | '));
 ok($$('#libb .lt').some(x=>/Spectro/i.test(x.textContent)),'spectroscopy is listed');
 $('#libb [data-a="scroll"]').click();ok(vis('#board'),'scroll opens from the title library');R('closeBoard()');
 $$('#libb [data-a="sim"]')[3].click();ok(vis('#sim'),'simulator opens from the title library');R('closeSim()');
 $('#libx').click();ok(!vis('#lib'),'library closes');
}else{R('toTitle()');R(`levelScreen('${LV}')`);ok(!$('#blib'),'no library button at this level');R('openSatchel()');ok(!$$('#sheet .tabs button').some(b=>b.dataset.t==='library'),'no Library tab at this level');R('closeModal()')}
ok(errs.length===0,'no console errors ('+errs.length+')');
console.log(fails?`${LV}: ${fails} FAILED`:`${LV}: all passed`);process.exit(fails?1:0);
