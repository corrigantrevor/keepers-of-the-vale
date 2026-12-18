// The Deep Vale's AP units: each land splits into lessons, each with its own scroll, simulator, lab and notes.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
let fails=0;const ok=(c,m)=>{if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const vis=s=>!!$(s)&&!$(s).hidden;
R(`useLevel('col')`);R('newGame()');
const PLAN={
 village:[['Moles and Mass Spectra','massspec'],['Electron Configuration and PES','pes'],['Periodic Trends','zeff']],
 woods:[['Lewis Structures and Formal Charge','fcharge'],['VSEPR and Hybridization','vsepr6'],['Types of Solids','lattice']],
 lake:[['Forces Between Molecules','imf'],['Ideal and Real Gases','realgas'],['Solutions and Beer’s Law','beer'],['Net Ionic Equations','netionic'],['Stoichiometry and Titration','limit'],['Redox Basics','redox']]};
for(const z in PLAN){const ps=R(`partsOf('${z}')`)||[];ok(ps.length===PLAN[z].length,`${z} has ${PLAN[z].length} lessons`);
 PLAN[z].forEach(([t,sim],q)=>{ok(ps[q]&&ps[q].title===t,`${z} lesson ${q+1}: ${t}`);ok(R(`simFor('${z}',${q})`)===sim,`${z} lesson ${q+1} simulator ${sim}`);
  ok(R(`openBoard('${z}',{part:${q}})`)!==false&&vis('#board'),`${z} lesson ${q+1} scroll opens`);R('closeBoard()');
  R(`openSim('${sim}')`);ok(vis('#sim')&&!/NaN|undefined/.test($('#simout').textContent),`${sim} opens with a clean readout`);R('closeSim(true)');
  ok(R(`ZD.${z}.parts[${q}].lab().length`)>=1,`${z} lesson ${q+1} has a lab`);ok(R(`ZD.${z}.parts[${q}].recap.length`)>=4,`${z} lesson ${q+1} has notes`);
  ok(q===PLAN[z].length-1?!ps[q].next:!!ps[q].next,`${z} lesson ${q+1} next line`)})}
// Chemistry checks behind the simulators
ok(Math.abs(R("msAb({el:'Cl',d:0,m:'x'}).reduce((a,[m,p])=>a+m*p,0)")-35.45)<.01,'chlorine averages 35.45 u');
ok(R("msPeaks({el:'Br',d:0,m:'x2'}).length")===3,'Br₂ shows three peaks');
ok(R("pesFill(19).map(x=>x[0]).join(' ')")==='1s 2s 2p 3s 3p 4s'&&R("PESD.slice(1).every((e,z)=>e.length===pesFill(z+1).length)"),'PES data match the configurations');
ok(R("fcBest('scn')")===1&&R("fcBest('ocn')")===2&&R("fcBest('n2o')")===3&&R("fcBest('co2')")===1,'best formal charge structures');
ok(R("[1,2,3].every(s=>fcOf('scn',s).reduce((a,b)=>a+b,0)===-1)"),'formal charges add up to the ion charge');
ok(R("latForm('Mg','Cl')")==='MgCl₂'&&R("latForm('Na','O')")==='Na₂O'&&R("latForm('Ca','O')")==='CaO','lattice formulas');
ok(Math.abs(R("rgZ('he',1,300)")-1)<.01&&R("rgZ('co2',100,350)")<.9&&R("rgZ('he',400,320)")>1.1,'van der Waals PV/nRT');
ok(R("niCalc({c:'pb',a:'cl',v:10}).eq")==='Pb²⁺(aq) + 2Cl⁻(aq) → PbCl₂(s)','PbCl₂ net ionic');
ok(R("niCalc({c:'ag',a:'co3',v:10}).eq")==='2Ag⁺(aq) + CO₃²⁻(aq) → Ag₂CO₃(s)','Ag₂CO₃ net ionic');
ok(R("niCalc({c:'k',a:'so4',v:10}).p")===null&&R("niCalc({c:'ba',a:'cl',v:10}).p")===null,'soluble pairs give no solid');
ok(R("niCalc({c:'pb',a:'cl',v:10}).lim")==='Cl⁻'&&Math.abs(R("niCalc({c:'pb',a:'cl',v:10}).mm")-.5)<1e-9,'limiting ion in the beaker');
ok(R("rdxCalc({m:'Cu',i:'Ag'}).eq")==='Cu(s) + 2Ag⁺(aq) → Cu²⁺(aq) + 2Ag(s)','copper in silver nitrate');
ok(R("rdxCalc({m:'Mg',i:'H'}).eq")==='Mg(s) + 2H⁺(aq) → Mg²⁺(aq) + H₂(g)','magnesium in acid');
ok(!R("rdxCalc({m:'Cu',i:'H'}).go")&&!R("rdxCalc({m:'Ag',i:'Zn'}).go"),'less active metals do nothing');
ok(errs.length===0,`no console errors (${errs.length}) ${errs.slice(0,2).join(' | ')}`);
console.log(`col units 1-4: ${fails} failures`);process.exit(fails?1:0);
