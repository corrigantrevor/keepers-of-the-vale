// The simulator window must stay still: drawing frames must never touch the page layout.
// Models a desktop scrollbar that appears and disappears (the box width flips each frame)
// and checks that no frame changes any element, style or text in the simulator window.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
const LV=process.env.LV||'gs';let fails=0;const ok=(c,m)=>{if(!c||process.env.VERBOSE)console.log((c?'PASS ':'FAIL ')+m);if(!c){fails++;process.exitCode=1}};
let flip=0;Object.defineProperty(win.HTMLCanvasElement.prototype,'clientWidth',{get(){return 600-(flip?17:0)}});
R(`useLevel('${LV}')`);R('newGame()');
const ids=R('Object.keys(SIMS)');let n=0;
for(const id of ids){
 if(!R(`openSim('${id}')`)){ok(false,`${id}: opens`);continue}
 const cv=$('#simc');R('simFrame(0)');
 const mo=new win.MutationObserver(()=>{});mo.observe($('#sim'),{subtree:true,attributes:true,childList:true,characterData:true});
 const w0=cv.width;let resized=0;
 for(let i=0;i<180;i++){flip=i%2;R('simFrame(1/60)');if(cv.width!==w0)resized++}
 // a real window resize (held for a moment) is still picked up
 flip=1;for(let i=0;i<20;i++)R('simFrame(1/60)');const grew=cv.width!==w0;flip=0;for(let i=0;i<20;i++)R('simFrame(1/60)');
 const recs=mo.takeRecords().filter(r=>!(r.target===cv&&/^(width|height)$/.test(r.attributeName||'')));mo.disconnect();
 ok(grew,`${id}: a real window resize is followed`);
 ok(recs.length===0,`${id}: 180 frames changed nothing on the page (${recs.length} changes${recs.length?': '+recs.slice(0,3).map(r=>r.type+' '+(r.attributeName||'')+' on '+r.target.nodeName).join(', '):''})`);
 ok(!cv.style.width&&!cv.style.height,`${id}: canvas size comes from the page style, not the drawing`);
 ok(resized===0,`${id}: a 17px scrollbar flicker does not resize the drawing every frame (${resized})`);
 R('closeSim(true)');n++}
ok(errs.length===0,`no console errors (${errs.length})`);
console.log(`${LV}: ${n} simulators checked, ${fails} failures`);process.exit(fails?1:0);
