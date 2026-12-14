const {win,R,errs}=require('./run.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 R("document.querySelector('#lgs').click();document.querySelector('#bnew').click()");await wait(300);
 const idx=JSON.parse(require('fs').readFileSync('/home/user/chemrpg/voice/index.json','utf8'));
 console.log('index clips',Object.keys(idx.c).length,'packs',idx.p.length);
 await wait(4000);
 console.log('clips played',win.__clips,'decoded',win.__decoded,'device spoken',win.__spoken.length, win.__spoken.slice(0,3));
 console.log('fetched',(win.__fetched||[]).map(u=>u.replace('https://x.test/','')).join(' '));
 R("AU.hush();AU.speak('quiz',['Which particle has a negative (−) charge?','Is it:',{opt:'Proton'},'Or:',{opt:'Electron'}],'replace')");await wait(1500);
 console.log('after quiz: clips',win.__clips,'device',win.__spoken.length,win.__spoken.slice(-3));
 R("AU.hush();AU.speak('oona','This sentence was never recorded at all.','replace')");await wait(800);
 console.log('unrecorded -> device',win.__spoken.slice(-1));
 console.log('errors',errs.length);process.exit(0)})();
