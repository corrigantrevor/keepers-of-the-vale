// Saves from before realms: High school and College once started in the grade school lands.
// A save already in its own realm's world keeps its progress; one still in an earlier world starts the realm's lands fresh
// but keeps XP (raised to the realm's starting level) and shards. Grade school saves are untouched.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('PASS',m)};
const fresh=R('fresh()');delete fresh.realm;
const mk=o=>JSON.stringify(Object.assign({},fresh,o));
win.localStorage.setItem('keepers-vale-hs-v1',mk({lvl:'hs',act:undefined,intro:true,xp:1200,done:{village:true,woods:true},gates:{village:true}}));
win.localStorage.setItem('keepers-vale-col-v1',mk({lvl:'col',act:0,intro:true,xp:300,done:{village:true,woods:true,lake:true},gates:{village:true},shards:{He:true}}));
win.localStorage.setItem('keepers-vale-v1',mk({lvl:'gs',act:0,intro:true,xp:250,done:{village:true}}));
R('pickScreen()');
const rows=[...win.document.querySelectorAll('.lvb')].map(b=>b.textContent.replace(/\s+/g,' ').slice(0,80));console.log(rows.join('\n'));
assert(/Grade school · 1 of 7/.test(rows[1]),'grade school save untouched on the title screen');
assert(/The Starforge Reaches \(High school\) · 2 of 7/.test(rows[2]),'old High school save in its lab world keeps 2 Keystones');
assert(/The Deep Vale \(College\) · 0 of 7/.test(rows[3]),'old College save still in the grade school lands starts its realm fresh');
$('#lhs').click();
assert(R('SRC()')==='hs'&&R('!!ZD.village.lab')&&R('ZD.village.name')==='Starforge Citadel','High school opens straight in the Starforge Reaches with labs');
$('#bcont').click();for(let i=0;i<5;i++)R('update(1/60);render()');
assert(R('S.realm')===1&&R('S.done.woods')===true&&R('S.xp')===1200,'progress and XP kept, save marked');
R('toTitle()');$('#lcol').click();
assert(R('SRC()')==='col'&&R('ZD.village.name')==='Obsidian Keep'&&R('PAL.village.g')!=='#8fd066','College opens straight in the Deep Vale with its colors');
assert(R('Object.keys(S.done).length')===0&&R('S.xp')===1800&&R('S.shards.He')===true&&R('S.intro')===false,'old College lands reset, XP raised to the realm start, shards kept, realm intro next');
R('toTitle()');$('#lgs').click();
assert(R('SRC()')==='gs'&&R('ZD.village.name')==='Hearthmoor Village'&&R('S.done.village')===true&&R('S.xp')===250,'Grade school still starts in the Vale with its save');
R('toTitle()');win.localStorage.removeItem('keepers-vale-hs-v1');$('#lhs').click();$('#bnew').click();for(let i=0;i<5;i++)R('update(1/60);render()');
assert(R('S.xp')===900&&R('maxH()')===10&&R('S.hearts')===10&&R('ZD.village.name')==='Starforge Citadel','a new High school quest starts at Level 10 with full hearts in the Starforge Reaches');
assert(/Starforge Reaches/.test($('#dtext')?$('#dtext').textContent:R('DQ&&DQ.pages[0].text')),'the realm intro plays');
console.log(errs.length?'ERRORS '+errs.join('\n'):'no console errors');process.exit(process.exitCode||0);
