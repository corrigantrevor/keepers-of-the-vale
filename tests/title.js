process.env.PRELOAD="localStorage.setItem('keepers-vale-v1',JSON.stringify({v:1,music:true,voice:true,x:25,y:21,dir:'up',hearts:10,xp:900,potions:3,done:{village:true,woods:true,lake:true,caves:true,ember:true,marsh:true,sky:true},gates:{village:true},shards:{H:true},chests:{},talked:{},intro:true,won:true,sound:true}))";
process.env.STUBS='1';
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
const tick=n=>{for(let i=0;i<n;i++)R('typeof loop==="function"&&0')};
setTimeout(()=>{
 console.log('picker:',$('#tbx').textContent.replace(/\s+/g,' '));$('#lgs').click();console.log('continue shown',!!$('#bcont'));
 $('#bnew').click();console.log('first tap text:',$('#bnew').textContent);$('#bnew').click();
 const sv=JSON.parse(win.localStorage.getItem('keepers-vale-v1'));
 console.log('pos',R('[P.x,P.y]'),'START',R('START'),'saved',[sv.x,sv.y],'won',sv.won,'done',JSON.stringify(sv.done),'xp',sv.xp);
 console.log('murk voice',R('AU.voices&&JSON.stringify(Object.fromEntries(Object.entries(AU.voices).map(([k,v])=>[k,v&&v.name])))'));
 console.log(errs.length?'ERRORS '+errs.join('\n'):'no console errors');process.exit(0)},300);
