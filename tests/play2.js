// Edge cases: blocked gate, fainting, running away, continue from save, keyboard, desktop size
process.env.PRELOAD=process.env.PRELOAD||'';
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);const $$=s=>[...win.document.querySelectorAll(s)];
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exit(1)}};
const vis=s=>!$(s).hidden;const tick=(n=1)=>{for(let i=0;i<n;i++)R('update(1/60);NOW+=1/60;render()')};
const dlgAll=p=>{let k=0;while(vis('#dlg')&&k++<60){const bs=$$('#dch button');(bs.find(b=>p&&b.textContent.includes(p))||bs[0]).click()}};
const ent=f=>R('ents').find(f);
const walkToEnt=e=>{R(`tapTile(${e.x},${e.y})`);let k=0;while(!vis('#dlg')&&!vis('#modal')&&k++<4000)tick()};
tick(3);$('#lgs').click();
if(process.env.MODE==='cont'){
 assert(!$('#bcont').hidden,'continue hidden with save');$('#bcont').click();tick(2);
 console.log('continued at',R('[P.x,P.y]'),'done',JSON.stringify(R('S.done')),'goal',$('#goal').textContent);
 // keyboard: press right arrow and hold
 const ev=(t,k)=>win.dispatchEvent(new win.KeyboardEvent(t,{key:k}));
 const p0=R('[P.x,P.y]');ev('keydown','ArrowUp');tick(40);ev('keyup','ArrowUp');tick(20);console.log('after holding Up',R('[P.x,P.y]'),'from',p0);
 ev('keydown','m');assert(vis('#modal'),'m opens satchel');ev('keydown','Escape');assert(!vis('#modal'),'esc closes');
 // pointer tap on canvas
 const r0=R('[P.x,P.y]');const ce=new win.MouseEvent('pointerdown',{clientX:640,clientY:400+R('T')*2,bubbles:true});$('#cv').dispatchEvent(ce);tick(60);console.log('after tapping 2 tiles below',R('[P.x,P.y]'),'from',r0);
 console.log(errs.length?'ERRORS':'no console errors');process.exit(0);
}
$('#bnew').click();dlgAll();
// blocked gate before lesson
walkToEnt(ent(e=>e.type==='gate'&&e.zone==='village'));assert(/Nobody gets past/.test($('#dtext').textContent),'gate not blocked: '+$('#dtext').textContent);dlgAll();
assert(!R('S.gates.village'),'gate opened early');
// teacher: say Not yet
walkToEnt(ent(e=>e.role==='teacher'&&e.zone==='village'));dlgAll('Not yet');assert(!vis('#modal'),'not yet opened mini');
walkToEnt(ent(e=>e.role==='teacher'&&e.zone==='village'));console.log('repeat talk:',$('#dtext').textContent,'|',$('#dch').textContent);dlgAll('Start');assert(vis('#modal'),'mini');
// Leave mini
$('#mx').click();assert(!vis('#modal'),'leave');
// force done and battle with wrong answers to faint
R('S.done.village=true;S.hearts=2');
walkToEnt(ent(e=>e.type==='gate'&&e.zone==='village'));dlgAll('Fight');assert(vis('#modal'),'battle');
// run away first
$('#mx').click();assert(!vis('#modal'),'run away');console.log('toast:',$('#toast').textContent);
walkToEnt(ent(e=>e.type==='gate'&&e.zone==='village'));dlgAll('Fight');
// potion
const pot=$('#pot');console.log('potion button:',pot.textContent,'disabled',pot.disabled);pot.click();console.log('hearts after potion',R('S.hearts'),'potions',R('S.potions'));
(async()=>{R('window.__cbfast=true;S.hearts=1');let k=0;while(vis('#modal')&&k++<400){await new Promise(r=>setTimeout(r,3));if($('#bn')){$('#bn').click();continue}if($('#bq .opt')&&!$('#bq .right')){const q=$('#bq .q').textContent;const bank=Object.values(R('QB')).flat();const a=bank.find(x=>x.q===q);[...win.document.querySelectorAll('#bq .opt')].find(o=>!a||o.textContent!==a.a).click();continue}if(R('cbState()&&!cbState().lock'))$('.mv[data-m="strike"]').click()}
assert(vis('#dlg')&&/fainted/.test($('#dtext').textContent),'no faint dialog');dlgAll();
console.log('after faint pos',R('[P.x,P.y]'),'hearts',R('S.hearts'),'/',R('maxH()'));
// desktop size render
R('resize()');tick(5);
console.log(errs.length?'ERRORS '+errs.join('\n'):'no console errors');
console.log('SAVE='+win.localStorage.getItem('keepers-vale-v1'));
process.exit(0)})();
