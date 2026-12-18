// The Starforge Reaches' fifth land teaches two separate lessons: thermochemistry, then kinetics.
// Each has its own scroll, lab, simulator and library card. The keystone comes after the second lab.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);const $$=s=>[...win.document.querySelectorAll(s)];
const LV=process.env.LV||'hs';let fails=0;const ok=(c,m)=>{if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m);if(!c){fails++;process.exitCode=1}};
const vis=s=>!!$(s)&&!$(s).hidden;
const dlg=()=>{let k=0;while(vis('#dlg')&&k++<30){const b=$$('#dch button')[0];if(b)b.click();else $('#dlg').click()}};
R(`useLevel('${LV}')`);R('newGame()');dlg();
const ps=R("partsOf('ember')");
if(LV!=='hs'){ok(LV==='col'?(ps&&ps.length===6):!ps,LV==='col'?'col: the forge teaches six lessons (checked in colunits.js)':`${LV}: no land teaches two lessons`);ok(errs.length===0,'no console errors');console.log(`${LV}: ${fails} failures`);process.exit(fails?1:0)}
ok(ps&&ps.length===2&&ps[0].title==='Thermochemistry'&&ps[1].title==='Reaction Kinetics','fifth land has two lessons: '+(ps||[]).map(p=>p.title).join(', '));
ok(R("ZD.ember.recap.length")>=8,'notes hold both lessons');
// first visit: thermochemistry scroll
R("teacherTalk('ember')");dlg();
ok(vis('#board')&&/Thermochemistry/.test($('.bt small').textContent),'first visit unrolls the thermochemistry scroll: '+($('.bt small')||{}).textContent);
const txt1=$('#chalk').textContent;ok(!/collide|activation|catalyst/i.test(txt1),'thermo scroll step 1 is about heat only');
R('BD.i=BD.B.length-1');R('showStep(true)');
const thermoBoard=R("BD.B.map(b=>b.l.join(' ')).join(' ')");ok(!/activation|catalyst|rate law/i.test(thermoBoard),'thermo scroll never mentions kinetics');
ok(R("simFor(BD.z,BD.p)")==='calor','thermo scroll offers the calorimeter simulator');
$$('#bfoot button').find(b=>/Start/.test(b.textContent)).click();
ok(vis('#modal')&&/Calorimetry Lab/.test($('#modal').textContent),'Start opens the Calorimetry Lab');
const labText=[];let n=0;
function runLab(){n=0;while(n++<40){labText.push($('#modal').textContent);const lok=$('#lok');if(lok)return lok;
 if(R('LABAUTO')){R('LABAUTO()');continue}
 const opts=$$('#mcq button');if(!opts.length)break;
 const ans=R("(()=>{try{return window.__mcA||null}catch(e){return null}})()");
 // pick the right option: mcRun marks the right one in data
 const right=opts.find(b=>b.dataset.ok==='1')||opts[0];right.click();const nx=$$('#mcq button').find(b=>/Next|Continue|Done/i.test(b.textContent));if(nx)nx.click()}
 return $('#lok')}
let lok=runLab();ok(lok&&/Reaction Kinetics/.test(lok.textContent),'thermo lab ends with a button to the kinetics lesson: '+(lok||{}).textContent);
ok(!/rate law|initial rates/i.test(labText.join(' ')),'thermo lab has no kinetics questions');
lok.click();ok(vis('#dlg'),'teacher says the next lesson is coming');dlg();
ok(R('S.part.ember')===1,'progress saved: thermo lab done');ok(!R('S.done.ember'),'no keystone yet');
ok(vis('#board')&&/Reaction Kinetics/.test($('.bt small').textContent),'the kinetics scroll unrolls next');
R('BD.i=BD.B.length-1');R('showStep(true)');ok(R("simFor(BD.z,BD.p)")==='collide','kinetics scroll offers the collision simulator');
$$('#bfoot button').find(b=>/Try the simulator/.test(b.textContent)).click();ok(vis('#sim')&&/Collisions/.test($('.simh').textContent),'collision simulator opens');R('closeSim(true)');
// leave and come back: the teacher offers the kinetics lab, with a way back to thermo
R('closeBoard()');R("teacherTalk('ember')");const ch=$$('#dch button').map(b=>b.textContent);
ok(ch.some(t=>/Reaction Rates Lab/.test(t))&&ch.some(t=>/Review Thermochemistry/.test(t)),'revisit: '+ch.join(' | '));
$$('#dch button').find(b=>/Reaction Rates Lab/.test(b.textContent)).click();
ok(vis('#modal')&&/Reaction Rates Lab/.test($('#modal').textContent),'kinetics lab opens');labText.length=0;
lok=runLab();ok(lok&&/Keystone/.test(lok.textContent),'kinetics lab ends with the keystone');
ok(!/calorimeter|q = m c/i.test(labText.join(' ')),'kinetics lab has no calorimetry');
lok.click();dlg();ok(R('S.done.ember')===true,'keystone earned after both labs');
// done: practice either lesson
R("teacherTalk('ember')");const ch2=$$('#dch button').map(b=>b.textContent);ok(ch2.includes('Thermochemistry')&&ch2.includes('Reaction Kinetics'),'done: choose a lesson to practice: '+ch2.join(' | '));
$$('#dch button').find(b=>b.textContent==='Reaction Kinetics').click();const ch3=$$('#dch button').map(b=>b.textContent);
ok(ch3.some(t=>/Reaction Rates Lab again/.test(t))&&ch3.some(t=>/Collisions/.test(t)),'kinetics practice menu: '+ch3.join(' | '));dlg();
// library: 9 cards, thermo and kinetics separate, electrochemistry and nuclear separate
R('openLib(false)');const cards=$$('#libb .lt b').map(b=>b.textContent);ok(cards.length===9&&cards.includes('5. Thermochemistry')&&cards.includes('6. Reaction Kinetics')&&cards.includes('8. Electrochemistry')&&cards.includes('9. Nuclear Chemistry'),'library: '+cards.join(', '));
const kc=$$('#libb .lt').find(c=>/Reaction Kinetics/.test(c.textContent));kc.querySelector('[data-a=read]').click();ok(/activation energy/.test(kc.textContent)&&!/calorimeter/i.test(kc.querySelector('.ltr').textContent),'kinetics full lesson is kinetics only');
kc.querySelector('[data-a=sim]').click();ok(/Collisions/.test($('.simh').textContent),'library opens the collision simulator');R('closeSim(true)');
kc.querySelector('[data-a=scroll]').click();ok(vis('#board')&&/Reaction Kinetics/.test($('.bt small').textContent),'library opens the kinetics scroll');R('closeBoard()');R('closeLib()');
R('openLib(false)');{const cs=$$('#libb .lt');const ec=cs.find(x=>/Electrochemistry/.test(x.textContent)),nc=cs.find(x=>/Nuclear/.test(x.textContent));
 ec.querySelector('[data-a=sim]').click();ok(/Galvanic/.test($('.simh').textContent),'library opens the galvanic cell simulator');
 const up=$$('#simctl .sb[data-d="1"]')[0],before=R('SM.V.qa');up.click();ok(Math.abs(R('SM.V.qa')-before-0.01)<1e-9,'the up button steps the concentration by 0.01');
 const dn=$$('#simctl .sb[data-d="-1"]')[0];dn.click();dn.click();ok(Math.abs(R('SM.V.qa')-before+0.01)<1e-9,'the down button steps it back down');
 ok($$('#simctl .srw').every(r=>r.querySelectorAll('.sb').length===2&&r.querySelector('input[type=range]')),'every slider keeps its bar and has two buttons');R('closeSim(true)');
 nc.querySelector('[data-a=sim]').click();ok(/Half-life/.test($('.simh').textContent),'library opens the half-life simulator for nuclear');R('closeSim(true)');
 nc.querySelector('[data-a=scroll]').click();ok(vis('#board')&&/Nuclear Chemistry/.test($('.bt small').textContent),'library opens the nuclear scroll');R('closeBoard()');R('closeLib()')}
// toolkit lists both
const box=win.document.createElement('div');R('window.__b=null');win.__b=box;R('simTool(window.__b)');const tl=[...box.querySelectorAll('b')].map(b=>b.textContent);
ok(tl.includes('Coffee-cup calorimeter')&&tl.includes('Collisions and reaction rate')&&!tl.includes('Heating curve of water'),'toolkit: '+tl.join(', '));
ok(errs.length===0,`no console errors (${errs.length})`);console.log(`${LV}: ${fails} failures`);process.exit(fails?1:0);
