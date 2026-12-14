// Check that the new world lines and the deeper-world lab lines play from recorded clips
const {win,R,errs}=require('./run.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 R("document.querySelector('#lhs').click();document.querySelector('#bnew').click()");await wait(300);
 R("AU.hush();DQ=null;$('#dlg').hidden=true");
 const lines=[['boss','Bah! You beat me up here, Keeper. But the Vale goes much deeper than you know.'],
  ['flick','Welcome to Starforge Citadel, the first land of World 2.'],
  ['murk','So you want to reach Silverbark Forest?'],
  ['tull','Boyle: P₁V₁ = P₂V₂.']];
 R("S.act=1;syncAct()");
 for(const [w,t] of lines){const c0=win.__clips||0,d0=(win.__spoken||[]).length;R(`AU.hush();AU.speak(${JSON.stringify(w)},${JSON.stringify(t)},'replace')`);await wait(1500);
  console.log((win.__clips||0)>c0?'CLIP  ':'DEVICE',w,t,(win.__spoken||[]).slice(d0).map(x=>x.t).join(' | '))}
 console.log('errors',errs.length);process.exit(0)})();
