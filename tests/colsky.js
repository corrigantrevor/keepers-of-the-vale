// The Deep Vale's seventh land teaches eight lessons: four organic, four polymer.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);const $$=s=>[...win.document.querySelectorAll(s)];
let fails=0;const ok=(c,m)=>{if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const vis=s=>!!$(s)&&!$(s).hidden;
const dlg=()=>{let k=0;while(vis('#dlg')&&k++<30){const b=$$('#dch button')[0];if(b)b.click();else $('#dlg').click()}};
R(`useLevel('col')`);R('newGame()');dlg();
const ps=R("partsOf('sky')");
ok(ps&&ps.length===8,'sky has 8 lessons');
const T=['Naming Organic Molecules','Isomers and 3D Shape','Reaction Mechanisms','Key Organic Reactions','What a Polymer Is','Step-Growth Polymers','Chain-Growth Polymers','Molar Mass and Properties'];
ok(JSON.stringify((ps||[]).map(p=>p.title))===JSON.stringify(T),'lesson order');
const sims=['namer','newman','sn','ester','arch','polymer','chain','mwd'];
for(let q=0;q<8;q++){ok(R(`simFor('sky',${q})`)===sims[q],`lesson ${q+1} simulator ${sims[q]}`);
 ok(R(`openBoard('sky',{part:${q}})`)!==false&&vis('#board'),`lesson ${q+1} scroll opens`);R('closeBoard()');
 R(`openSim('${sims[q]}')`);ok(vis('#sim')&&!/NaN|undefined/.test($('#simout').textContent),`${sims[q]} opens with a clean readout`);R('closeSim(true)');
 ok(R(`ZD.sky.parts[${q}].lab().length`)>=1,`lesson ${q+1} has a lab`);ok(R(`ZD.sky.parts[${q}].recap.length`)>=4,`lesson ${q+1} has notes`)}
const nm=(n,g,p)=>R(`namName({n:${n},g:'${g}',p:${p}})`);
ok(nm(4,'ol',2)==='butan-2-ol','butan-2-ol');ok(nm(4,'ol',3)==='butan-2-ol','numbered from the nearer end');ok(nm(6,'ene',4)==='hex-2-ene','hex-2-ene');
ok(nm(3,'one',2)==='propanone','propanone');ok(nm(5,'oic',1)==='pentanoic acid','pentanoic acid');ok(nm(1,'ol',1)==='methanol','methanol');ok(nm(2,'amine',1)==='ethanamine','ethanamine');
ok(R("namForm({n:4,g:'ol',p:2})")==='C₄H₁₀O','formula C4H10O');
ok(Math.abs(R('esterX(1,0)')-2/3)<1e-6,'ester yield 2/3 at 1:1');
ok(Math.abs(R("nmE('butane',180)"))<.01&&Math.abs(R("nmE('butane',0)")-19)<.05,'butane energies');
ok(Math.abs(R("polyXn({p:1,r:.99})")-199)<1e-6,'Carothers with imbalance');
// namer: picking ketone with a short chain lengthens it, and the position stays inside the chain
R("openSim('namer')");R("setSim('n',2)");R("setSim('g','one')");ok(R("SM.V.n")===3&&R("SM.V.p")===2,'ketone needs 3 carbons, position 2');
R("setSim('g','ol')");R("setSim('n',8)");R("setSim('p',8)");R("setSim('n',3)");ok(R("SM.V.p")===3,'position shrinks with the chain');R('closeSim(true)');
// the teacher: on lesson 4, offer a review of any earlier lesson
R("S.part=S.part||{};S.part.sky=3;S.talked.sky=4");R("teacherTalk('sky')");
let rv=$$('#dch button').find(b=>/earlier lesson/.test(b.textContent));ok(rv,'review an earlier lesson offered');
if(rv){rv.click();const labs=$$('#dch button').map(b=>b.textContent);ok(labs.includes('Naming Organic Molecules')&&labs.includes('Reaction Mechanisms')&&!labs.includes('Key Organic Reactions'),'lists the three earlier lessons: '+labs.join(' | '));
 $$('#dch button').find(b=>b.textContent==='Isomers and 3D Shape').click();ok(vis('#board')&&/Isomers/.test($('#board').textContent),'opens that scroll');R('closeBoard()')}
dlg();
R("S.done.sky=true");R("teacherTalk('sky')");ok(/mastered all 8 lessons/.test($('#dlg').textContent),'mastered message for many lessons');ok($$('#dch button').length===10,'8 lessons plus notes and goodbye');dlg();
ok(errs.length===0,`no console errors (${errs.length}) ${errs.slice(0,2).join(' | ')}`);
console.log(`col sky: ${fails} failures`);process.exit(fails?1:0);
