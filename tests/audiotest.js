const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 $('#lgs').click();$('#bnew').click();await sleep(50);
 console.log('voices:',JSON.stringify(Object.fromEntries(Object.entries(R('AU.voices')).map(([k,v])=>[k,v&&v.name]))));
 console.log('first lines:',JSON.stringify(win.__spoken.slice(0,4)));
 for(const z of ['village','woods','lake','caves','ember','marsh','sky','heart','sea']){const n0=win.__notes||0;R(`AU.play('${z}')`);for(let i=0;i<40;i++){R('void 0');await sleep(65)}console.log(z,'notes scheduled',(win.__notes||0)-n0)}
 const samples=['H₂O, CO₂ and NaCl: 2H₂ + O₂ → 2H₂O','Na⁺ and Cl⁻ make Mg²⁺ ions','Water boils at 100 °C and oxygen at −183 °C.','CO₂ = 12 + 2 × 16 = 44 g/mol.','A mole is 6.022 × 10²³ things. pH 7 is neutral. OK? No, NO!','Fe₂O₃ is rust. Build Al₂O₃.'];
 for(const s of samples)console.log(' ',s,'=>',R('AU.clean('+JSON.stringify(s)+')'));
 // walk to Oona and check voice
 while(!$('#dlg').hidden)$('#dch button').click();win.__spoken.length=0;const t=R("ents.find(e=>e.role==='teacher'&&e.zone==='village')");R(`tapTile(${t.x},${t.y})`);for(let k=0;k<3000&&$('#dlg').hidden;k++)R('update(1/60)');
 await sleep(100);console.log('Oona says:',JSON.stringify(win.__spoken.slice(0,3)));
 console.log(errs.length?'ERRORS '+errs.join('\n'):'no console errors');process.exit(0);
})();
