// Older High school / College saves had no worlds: check they carry on in the world with their labs,
// and that an empty old save starts in world 1.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('PASS',m)};
const fresh=R('fresh()');
const mk=o=>JSON.stringify(Object.assign({},fresh,o));
win.localStorage.setItem('keepers-vale-hs-v1',mk({lvl:'hs',act:undefined,intro:true,done:{village:true,woods:true},gates:{village:true}}));
win.localStorage.setItem('keepers-vale-col-v1',mk({lvl:'col',act:undefined,intro:true}));
R('pickScreen()');
const rows=[...win.document.querySelectorAll('.lvb')].map(b=>b.textContent.replace(/\s+/g,' ').slice(0,70));console.log(rows.join('\n'));
assert(/World 2 of 2, 2 of 7/.test(rows[2]),'old High school save shows as World 2');
assert(/World 1 of 3, 0 of 7/.test(rows[3]),'empty old College save shows as World 1');
$('#lhs').click();
assert(R('ACT')===1&&R('SRC()')==='hs'&&R('!!ZD.village.lab')&&R('ZD.village.name')==='Starforge Citadel','old hs save loads into world 2 with labs');
$('#bcont').click();for(let i=0;i<5;i++)R('update(1/60);render()');
assert(R('S.act')===1&&R('S.done.woods')===true,'progress kept, act stored');
R('toTitle()');$('#lcol').click();
assert(R('ACT')===0&&R('SRC()')==='gs'&&!R('ZD.village.lab')&&R('ZD.village.name')==='Hearthmoor Village'&&R('PAL.village.g')==='#8fd066','old empty col save starts in world 1 with grade school lands and colors');
R('toTitle()');$('#lhs').click();assert(R('ACT')===1,'switching back to High school returns to world 2');
console.log(errs.length?'ERRORS '+errs.join('\n'):'no console errors');process.exit(process.exitCode||0);
