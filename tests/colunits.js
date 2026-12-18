// The Deep Vale's AP units: each land splits into lessons, each with its own scroll, simulator, lab and notes.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
let fails=0;const ok=(c,m)=>{if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const vis=s=>!!$(s)&&!$(s).hidden;
R(`useLevel('col')`);R('newGame()');
const PLAN={
 village:[['Moles and Mass Spectra','massspec'],['Electron Configuration and PES','pes'],['Periodic Trends','zeff']],
 woods:[['Lewis Structures and Formal Charge','fcharge'],['VSEPR and Hybridization','vsepr6'],['Types of Solids','lattice']],
 lake:[['Forces Between Molecules','imf'],['Ideal and Real Gases','realgas'],['Solutions and Beer’s Law','beer'],['Net Ionic Equations','netionic'],['Stoichiometry and Titration','limit'],['Redox Basics','redox']],
 caves:[['Rate Laws','kinetics'],['Reaction Mechanisms','mech'],['Catalysts and Arrhenius','arrh']],
 ember:[['Enthalpy and Calorimetry','calor'],['Hess’s Law and Bond Energies','bonden'],['Phase Changes','heatcurve'],['Entropy and Free Energy','gibbs'],['Free Energy and Equilibrium','gk'],['Galvanic and Electrolytic Cells','galv']],
 marsh:[['K and Q','kq'],['Le Chatelier’s Principle','lechat'],['Solubility and Ksp','ksp'],['pH of Strong and Weak Acids','weakacid'],['Buffers','buffer'],['Titration Curves','titr']]};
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
ok(R("benCalc('hcl').bond")===-184&&Math.abs(R("benCalc('hcl').form")+184.6)<.01,'H₂ + Cl₂: −184 kJ from bonds, −184.6 from formation');
ok(R("benCalc('ch4').bond")===-808&&Math.abs(R("benCalc('ch4').form")+802.3)<.01,'methane: −808 from bonds, −802.3 from formation');
ok(R("benCalc('nh3').bond")===-93&&R("benCalc('eth').bond")===-124,'ammonia and ethene bond estimates');
ok(R("mechCalc({e1:120,i:40,e2:40,h:-226}).slow")===1&&R("mechCalc({e1:60,i:20,e2:90,h:-226}).slow")===2,'the highest hill is the slow step');
ok(Math.abs(R("Math.log(arrK(60,310)/arrK(60,300))")-60000/8.314*(1/300-1/310))<1e-9&&R("arrEa({E:60,cat:1})")===30,'Arrhenius k and the catalyst');
ok(Math.abs(R("gkK({g:-11.4,T:298})")-99.3)<1,'ΔG° = −11.4 kJ/mol gives K ≈ 100');
ok(Math.abs(R("(()=>{const V={g:-5.7,T:300};let b=0,bg=1e9;for(let i=1;i<1000;i++){const g=gkG(V,i/1000);if(g<bg){bg=g;b=i/1000}}const K=gkK(V);return b-K/(1+K)})()"))<.002,'the free energy curve bottoms out at K');
ok(Math.abs(R("SIMS.heatcurve.at(20)[0]")-0)<1e-9||R("SIMS.heatcurve.at(5)[0]")===0,'ice sits at 0 °C while melting');
ok(R("kqCalc({a:.5,b:.1,lk:Math.log10(.005)}).x")<0&&Math.abs(R("(()=>{const r=kqCalc({a:1,b:0,lk:Math.log10(.005)});return r.eb*r.eb/r.ea})()")-.005)<1e-6,'N₂O₄ runs backward from Q > K, and the ICE answer gives K back');
ok(R("lcCalc({ch:'n2',amt:.5}).x")>0&&R("lcCalc({ch:'nh3',amt:.5}).x")<0&&R("lcCalc({ch:'sq',amt:.5}).x")>0&&R("lcCalc({ch:'hot',amt:.5}).x")<0&&Math.abs(R("lcCalc({ch:'cat',amt:.5}).x"))<1e-6,'Le Chatelier shifts');
ok(Math.abs(R("kspS('AgCl',0)")-1.342e-5)<1e-7&&Math.abs(R("kspS('PbI2',0)")-1.348e-3)<1e-5&&Math.abs(R("kspS('AgCl',.1)")-1.8e-9)<1e-11,'Ksp solubilities and the common ion');
ok(Math.abs(-Math.log10(R("waH(4.74,.1)"))-2.88)<.01&&Math.abs(-Math.log10(R("waH(null,.01)"))-2)<1e-6,'weak and strong acid pH');
ok(Math.abs(R("bufPH(4.74,5,5,0)")-4.74)<.01&&Math.abs(R("bufPH(4.74,5,5,-1)")-4.56)<.01&&R("bufPH(4.74,5,5,8)")>11,'buffer pH, with acid added and past its capacity');
ok(errs.length===0,`no console errors (${errs.length}) ${errs.slice(0,2).join(' | ')}`);
console.log(`col units 1-4: ${fails} failures`);process.exit(fails?1:0);
