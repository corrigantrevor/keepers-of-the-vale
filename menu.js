// ===== Satchel, ending, input, loop, boot =====
function openSatchel(tab){
 tab=tab||'quests';
 openModal('Satchel',`${ACTS[LEVEL].length>1?'World '+(ACT+1)+' · ':''}Level ${lvl()} · ${S.xp} XP · ${Object.keys(S.shards).length} of 21 shards`,`<div class="tabs" role="tablist">${[['quests','Quests'],['elements','Elements'],['notes','Notes'],...(hasLib()?[['library','📚 Library']]:[]),['options','Options']].map(([k,l])=>`<button role="tab" data-t="${k}" class="${k===tab?'on':''}">${l}</button>`).join('')}</div><div id="tabb"></div>`,'#103b3c');
 $('#sheet').querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{$('#sheet').querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));showTab(b.dataset.t)});
 showTab(tab);
}
function showTab(t){
 const b=$('#tabb');
 if(t==='library'){b.innerHTML=`<p class="note">Every topic in this realm, one by one: the lesson scroll, the simulator, the full lesson, and lab practice.</p><button class="btn" id="olib">📚 Open the topic library</button>`;$('#olib').onclick=()=>{snd('pick');openLib(false)};openLib(false);return}
 if(t==='quests'){
  const o=objective();
  b.innerHTML=`<div class="task">${o.text}</div><div class="ql">${ORDER.map(z=>{const d=ZD[z];const st=S.done[z]&&S.gates[z]?['Done','#c8f0d8']:S.done[z]?['Gate left','#fff0c2']:z===nextZone()?['Now','#d9ecff']:['Later','#eee'];
   const sh=ZD[z].shards.filter(e=>S.shards[e]).length;
   return `<div class="qi">${gemSVG(d.key,!!S.done[z])}<div><b>${d.name}</b><small>${d.title} with ${d.t.name} · shards ${sh} of 3${S.chests[z]?' · chest found':''}</small></div><span class="st" style="background:${st[1]}">${st[0]}</span></div>`}).join('')}
   <div class="qi"><div><b>${ZD.heart.name}</b><small>Face the Muddle with all 7 Keystones</small></div><span class="st" style="background:${S.won?'#c8f0d8':'#eee'}">${S.won?'Done':'Last'}</span></div></div>
   <p class="note" style="margin-top:12px">Fizz Tonics in your satchel: ${S.potions}. Drink one during a battle to get 3 hearts back.</p>`;
 }
 if(t==='elements'){
  let g='';for(let r=0;r<4;r++)for(let c=0;c<8;c++){const zn=[...Array(20)].map((_,k)=>k+1).find(k=>{const p=tpos(k);return p[0]===r&&p[1]===c});
   if(!zn){g+='<div class="cell gap"></div>';continue}const s=EL[zn][0];const have=S.shards[s];
   g+=`<button class="cell${have?' filled':''}" data-s="${s}" style="${have?`background:${FAMC[FAM[s]]}`:''}"><small>${zn}</small>${have?s:'?'}</button>`}
  b.innerHTML=`<p class="note">Tap an element you found to read about it. Find shards hidden around each land.</p><div class="ptab">${g}</div>
   <div style="display:flex;align-items:center;gap:8px"><button class="cell${S.shards.Fe?' filled':''}" data-s="Fe" style="width:48px;${S.shards.Fe?`background:${FAMC[FAM.Fe]}`:''}"><small>26</small>${S.shards.Fe?'Fe':'?'}</button><span class="note">A bonus shard from the middle of the table, where the transition metals live.</span></div>
   <div id="efact"></div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">${[...new Set(Object.values(FAM))].map(f=>`<span class="note"><i class="dot" style="background:${FAMC[f]}"></i> ${f}</span>`).join('')}</div>`;
  b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{const s=x.dataset.s;const zn=SYMZ[s];const nm=s==='Fe'?FE.n:EL[zn][1];
   AU.speak('quiz',S.shards[s]?`${nm}, atomic number ${zn}. ${FACTS[s]}`:`Atomic number ${zn} is still hidden.`,'replace');
   $('#efact').innerHTML=S.shards[s]?`<div class="fact"><b>${nm} (${s})</b>, atomic number ${zn}, ${FAM[s].toLowerCase()}. ${FACTS[s]}</div>`:`<div class="fact">Atomic number ${zn} is still hidden. Look in ${ZD[ORDER.find(z=>ZD[z].shards.includes(s))].name}.</div>`});
 }
 if(t==='notes'){
  const got=ORDER.filter(z=>S.done[z]);
  b.innerHTML=got.length?`<div class="les">${got.map(z=>{const ps=partsOf(z),rl=a=>`<ul>${a.map(r=>`<li>${r}</li>`).join('')}</ul>`;return ps?ps.filter((P,q)=>S.done[z]||q<=partNow(z)).map(P=>`<h3>${ZD[z].title}: ${P.title}</h3>${rl(P.recap)}`).join(''):`<h3>${ZD[z].title}</h3>${rl(ZD[z].recap)}`}).join('')}</div>`:'<p class="note">Notes from your teachers will appear here after each lesson.</p>';
 }
 if(t==='options'){
  const onoff=k=>S[k]!==false?'on':'off';
  b.innerHTML=`<div class="ql"><button class="btn alt wide" id="omus">Music: ${onoff('music')}</button>
   <button class="btn alt wide" id="ovoi">Voices: ${onoff('voice')}</button>${AU.canSpeak?'':'<p class="note">This device or browser cannot read aloud, so voices are off.</p>'}
   <button class="btn alt wide" id="osnd">Sound effects: ${S.sound?'on':'off'}</button>
   <button class="btn alt wide" id="ohelp">How to play</button>
   <button class="btn alt wide" id="olvl">Level: ${LVTITLE[LEVEL]}. Change level</button>
   <button class="btn alt wide" id="onew">Start over</button><div id="oconf"></div></div>
   <p class="note" style="margin-top:12px">Your quest saves by itself on this device. Each level keeps its own save.</p>`;
  $('#osnd').onclick=()=>{S.sound=!S.sound;save();$('#osnd').textContent=`Sound effects: ${S.sound?'on':'off'}`;snd('good');updAud()};
  $('#omus').onclick=()=>{AU.unlock();S.music=S.music===false;save();AU.musicLevel();$('#omus').textContent=`Music: ${onoff('music')}`;updAud()};
  $('#ovoi').onclick=()=>{AU.unlock();S.voice=S.voice===false;save();if(!S.voice)AU.hush();else AU.speak('quiz','Voices are on.','replace');$('#ovoi').textContent=`Voices: ${onoff('voice')}`;updAud()};
  $('#ohelp').onclick=()=>{closeModal();say(helpPages())};
  $('#olvl').onclick=()=>{save();closeModal();toTitle()};
  $('#onew').onclick=()=>{$('#oconf').innerHTML=`<div class="fb bad">This erases your ${LVTITLE[LEVEL]} keystones, shards and level. Your other levels stay as they are.</div>`+'<button class="btn wide" id="oyes" style="background:var(--bad)">Yes, start over</button>';
   $('#oyes').onclick=()=>{try{localStorage.removeItem(SAVEKEY)}catch(e){}closeModal();newGame()}};
 }
}
const helpPages=()=>LEVEL==='pre'?preHelp():[flick('Tap the ground to walk there. On a computer, the arrow keys or W A S D work too.'),
 flick('Bump into a monster to battle it. Pick the move whose chemistry beats what the monster is made of.'),
 DEPTH()?flick('Each teacher’s lab wins a Keystone. You already know every move. The yellow arrow points to your next goal.'):flick('Each teacher’s challenge wins a Keystone and a new move. The yellow arrow points to your next goal.'),
 flick(`The orange house in ${ZD.village.name} is the Tinker’s Workshop. Visit it for tools you can open any time.`)];

function winGame(){
 if(ACT<(ACTS[LEVEL]||[]).length-1)return nextWorld();
 S.won=true;AU.play('heart');S.hearts=maxH();save();snd('win');gainXP(100);
 const n=Object.keys(S.shards).length;
 if(LEVEL==='pre')return preWin(n);
 say([who('boss','The Muddle','No! No, no! Everything is so… clear. Bah! I’m fizzling out!'),
  flick('You did it! The seven Keystones are glowing on the Great Table again!'),
  who('tock','Archivist Tock',LEVEL==='gs'?'The Vale is in order. Atoms, the table, states of matter, bonds, reactions, acids and bases, and the mole. That is real high school chemistry, Keeper.':LVDATA[LEVEL].ending)],
  ()=>{openModal('The Vale is saved!','Victory',`<div class="end"><svg viewBox="0 0 200 120" style="width:220px;max-width:70%">${ORDER.map((z,i)=>{const a=Math.PI+i/6*Math.PI;return `<circle cx="${100+Math.cos(a)*70}" cy="${105+Math.sin(a)*70}" r="13" fill="${ZD[z].key}" stroke="#fff" stroke-width="3"/>`}).join('')}<text x="100" y="104" text-anchor="middle" font-size="34" font-weight="900" fill="#103b3c">7/7</text></svg>
   <div class="big2">Level ${lvl()}</div><p>You restored the Great Table of Elements and beat the Muddle${ACTS[LEVEL].length===2?' in both worlds':ACTS[LEVEL].length>2?' in all '+ACTS[LEVEL].length+' worlds':''}.</p><p><b>${n} of 21</b> element shards found.${n<21?' The rest are still hidden around the Vale.':' You found every one!'}</p>
   <button class="btn wide" id="kex">Keep exploring</button></div>`,'#c79a2a',false);
   $('#kex').onclick=()=>{closeModal();updHUD()}});
}

// after the boss of a world that is not the last: the Muddle flees deeper, and a new world opens
function nextWorld(){
 AU.play('heart');S.hearts=maxH();snd('win');gainXP(100);
 const nx=ACT+1,Wd=WORLDS[nx];
 say([who('boss','The Muddle','Bah! You beat me up here, Keeper. But the Vale goes much deeper than you know. Follow me if you dare!'),
  flick(`It dove through a crack under the Great Table! There is a whole new world down there. Tock calls it ${Wd.title}.`),
  who('tock','Archivist Tock',Wd.tock),
  flick('Your Keystones will have to be won again down there, one land at a time. You keep your level, your hearts and your shards. Ready? Let’s jump!')],
  ()=>{S.act=nx;S.done={};S.gates={};S.talked={};S.chests={};applyAct(nx);S.act=ACT;S.x=START[0];S.y=START[1];S.dir='down';S.hearts=maxH();
   placePlayer();spawnMobs();mobGrace=2;path=[];pending=null;save();AU.zone(zoneAt(P.x,P.y));updHUD();
   banner(ZD[zoneAt(P.x,P.y)].name,`World ${nx+1}: ${Wd.title}`);
   say([flick(`Welcome to ${ZD.village.name}, the first land of World ${nx+1}. ${ZD.village.t.name} came with us and has a new lab ready. Follow the yellow arrow!`)])});
}

// ---- layout & input
function resize(){
 const r=$('#stage').getBoundingClientRect();VW=Math.max(200,r.width);VH=Math.max(200,r.height);
 const nd=Math.min(3,Math.max(2,window.devicePixelRatio||1));
 const nt=Math.round(Math.max(34,Math.min(56,Math.min(VW,VH)/9)));
 if(nt!==T||nd!==DPR){T=nt;DPR=nd;cache.clear()}
 cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);cv.style.width=VW+'px';cv.style.height=VH+'px';
}
window.addEventListener('resize',resize);
cv.addEventListener('pointerdown',ev=>{if(!started||busy())return;const r=cv.getBoundingClientRect();
 const tx=Math.floor((ev.clientX-r.left+CAM.x)/T),ty=Math.floor((ev.clientY-r.top+CAM.y)/T);if(tx<0||ty<0||tx>=W||ty>=H)return;held=[];tapTile(tx,ty)});
const KEYS={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'};
window.addEventListener('keydown',ev=>{
 if(!$('#sim').hidden){if(ev.key==='Escape'){ev.preventDefault();closeSim()}return}
 if(!$('#board').hidden){boardKey(ev);return}
 if(!$('#lib').hidden){if(ev.key==='Escape'){ev.preventDefault();closeLib()}return}
 if(!$('#tools').hidden){if(ev.key==='Escape'){ev.preventDefault();closeTools();return}
  if(TL.tab==='calc'&&TL.press&&!ev.metaKey&&!ev.ctrlKey&&!(ev.target&&ev.target.tagName==='BUTTON'&&(ev.key==='Enter'||ev.key===' '))){const m={'*':'×','/':'÷','-':'−','+':'+','^':'^','(':'(',')':')','.':'.',Enter:'=','=':'=',Backspace:'del',Delete:'clr'}[ev.key]||(/^[0-9]$/.test(ev.key)?ev.key:null);if(m){ev.preventDefault();TL.press(m)}}
  return}
 if(!$('#dlg').hidden){if(['Enter',' '].includes(ev.key)&&DQ&&!DQ.pages[DQ.i].choices){ev.preventDefault();choose({})}if(ev.key==='Escape'&&DQ&&!DQ.pages[DQ.i].choices)closeDlg();return}
 if(!$('#modal').hidden){if(ev.key==='Escape'&&!$('#mx').hidden)$('#mx').click();return}
 if(!started)return;
 const d=KEYS[ev.key];if(d){ev.preventDefault();if(!held.includes(d))held.push(d);return}
 if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();const [dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[P.dir];const e=entAt(P.x+dx,P.y+dy);if(e&&e.type!=='shard')interact(e)}
 if(ev.key==='i'||ev.key==='m')openSatchel();
});
window.addEventListener('keyup',ev=>{const d=KEYS[ev.key];if(d)held=held.filter(k=>k!==d)});
window.addEventListener('blur',()=>{held=[]});
function updAud(){const on=S&&(S.music!==false||S.voice!==false||S.sound);const b=$('#aud');b.setAttribute('aria-label',on?'Turn sound off':'Turn sound on');b.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on?'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>':'<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`}
$('#aud').onclick=()=>{if(!S)return;AU.unlock();const on=S.music!==false||S.voice!==false||S.sound;S.music=S.voice=S.sound=!on;save();if(on)AU.hush();AU.musicLevel();updAud();toast(on?'Music, voices and sounds off':'Music, voices and sounds on')};
$('#por').addEventListener('click',ev=>{ev.stopPropagation();if(DQ){const p=DQ.pages[DQ.i];AU.unlock();AU.speak(p.who&&p.who.startsWith('shard')?'quiz':p.who,p.text,'replace')}});
['pointerdown','touchend','keydown'].forEach(t=>window.addEventListener(t,()=>{if(started)AU.unlock()},{capture:true,passive:true}));
$('#bag').onclick=()=>{if(started&&$('#dlg').hidden&&$('#tools').hidden&&$('#board').hidden&&$('#sim').hidden&&$('#lib').hidden)openSatchel()};
$('#sim').addEventListener('click',ev=>{if(ev.target===$('#sim'))closeSim()});
$('#lib').addEventListener('click',ev=>{if(ev.target===$('#lib'))closeLib()});
$('#tbtn').onclick=()=>{if(started&&$('#dlg').hidden)openTools()};
$('#tools').addEventListener('click',ev=>{if(ev.target===$('#tools'))closeTools()});
$('#goal').onclick=()=>{if(started&&$('#dlg').hidden)openSatchel('quests')};
$('#modal').addEventListener('click',ev=>{if(ev.target===$('#modal')&&!$('#mx').hidden)$('#mx').click()});

// ---- loop
let last=0;
function loop(ts){const t=ts/1000;const dt=Math.min(.05,last?t-last:0);last=t;NOW=t;try{update(dt);render()}catch(e){console.error(e)}requestAnimationFrame(loop)}

// ---- title & boot
function placePlayer(){P.x=P.fx=S.x;P.y=P.fy=S.y;P.t=1;P.dir=S.dir||'down';P.moving=false;F.x=F.fx=S.x;F.y=F.fy=Math.min(H-1,S.y+1);if(solid(F.x,F.y)){F.y=F.fy=S.y}F.t=1;lastZone=zoneAt(P.x,P.y)}
function begin(){AU.unlock();updAud();updTools();$('#title').hidden=true;started=true;placePlayer();spawnMobs();mobGrace=2;AU.play(zoneAt(P.x,P.y));updHUD();$('#hud').classList.add('on');$('#goal').classList.add('on');
 if(!S.intro){S.intro=true;save();
  if(LEVEL==='pre')say(preIntro());else if(DEPTH())say(realmIntro());else say([flick('Hi! I’m Flick, an ember newt. You must be the new Keeper of the Vale!'),
   flick('The Muddle smashed the Great Table of Elements, and its monsters are loose all over the Vale. Let’s go fight them!'),
   ...helpPages().slice(0,2),
   flick('Smith Oona lives right here in Hearthmoor. Follow the yellow arrow!')])}
 else banner(ZD[zoneAt(P.x,P.y)].name,'Welcome back, Keeper');
}
function realmIntro(){const Wd=WORLDS[DEPTH()];return [
  flick(`Welcome to ${Wd.title.replace(/^The /,'the ')}, Keeper! It lies deep under the Vale, and the Muddle has been hiding down here.`),
  who('tock','Archivist Tock',REALMTOCK[LEVEL]),
  flick('The monsters here are tougher, but you already know every move. Pick the move whose chemistry beats what each monster is made of.'),
  flick(`${ZD.village.t.name} has a lab ready right here in ${ZD.village.name}. Follow the yellow arrow!`)]}
const REALMTOCK={hs:'Every teacher down here runs a real lab: gases, stoichiometry, titrations, electrochemistry and nuclear decay. It is a full year of high school chemistry.',
 col:'The labs here go all the way: the full AP Chemistry course, then organic and polymer chemistry. It is college chemistry.'};
function newGame(){S=fresh();syncAct();P.x=P.fx=S.x;P.y=P.fy=S.y;P.t=1;P.dir='down';P.moving=false;path=[];pending=null;held=[];tapMark=null;save();begin()}
const LVINFO={pre:['Little Keeper','Ages 4 to 6, no reading needed. Every word is spoken. Picture games about ice and water, floating and sinking, hot and cold, mixing colors, sorting and counting.'],
 gs:['Grade school','Ages 8 to 13. Atoms, the periodic table, states of matter, bonds, reactions, acids and bases, and the mole.'],
 hs:['The Starforge Reaches','A new realm deep under the Vale, for Keepers ready to move on. A full year of general chemistry with a lab in every land: gases, stoichiometry, titrations, electrochemistry, nuclear decay and more.','High school'],
 col:['The Deep Vale','The deepest realm. The whole AP Chemistry course at full depth, plus intro organic and polymer chemistry, with a lab in every land. Built to get you ready for a 5.','College']};
const LVTITLE={pre:'Little Keeper',gs:'Grade school',hs:'The Starforge Reaches (High school)',col:'The Deep Vale (College)'};
const LVICON={pre:'🧸',gs:'🎒',hs:'🔬',col:'🎓'};
function lvProgress(L){try{const o=migrateRealm(JSON.parse(localStorage.getItem(LVKEY[L])||'null'),L);if(o&&o.v===1){const w=ACTS[L].length>1?`World ${actOfSave(o,L)+1} of ${ACTS[L].length}, `:'';return o.won?'Finished':`${w}${ORDER.filter(z=>o.done&&o.done[z]).length} of 7 Keystones`}}catch(e){}return ''}
function pickScreen(){
 $('#tsub').textContent='Choose your level. Each level keeps its own save.';
 $('#tbx').innerHTML=['pre','gs','hs','col'].map(L=>{const p=lvProgress(L);return `<button class="btn${L==='pre'?'':' alt'} lvb${L==='pre'?' lvpre':''}" id="l${L}"><span class="lvi">${LVICON[L]}</span><b>${LVINFO[L][0]}</b>${LVINFO[L][2]?` <span class="lvq">(${LVINFO[L][2]})</span>`:''}${p?` <small>· ${p}</small>`:''}<small class="lvd">${LVINFO[L][1]}</small></button>`}).join('')+'<span class="note">Turn your sound on: the guides talk, and every land has its own music. Tap to walk, or use the arrow keys.</span>';
 for(const L of ['pre','gs','hs','col'])$('#l'+L).onclick=()=>{AU.unlock();snd('pick');levelScreen(L)};
}
function levelScreen(L){
 useLevel(L);const sv=loadSave();S=sv||fresh();syncAct();
 if(L==='pre'){
  $('#tsub').textContent=LVINFO.pre[0]+': '+LVINFO.pre[1];
  $('#tbx').innerHTML=`<button class="btn go bigplay" id="${sv?'bcont':'bnew'}" aria-label="Play">▶</button><button class="btn alt" id="bback" aria-label="Choose another level">🔙</button>${sv?'<button class="btn alt small" id="bnew">Start over (grown-ups)</button>':''}`;
  AU.speak('flick',sv?'Little Keeper! Welcome back! Tap the big green arrow to keep playing.':'Little Keeper! Tap the big green arrow to play.','replace');
  let armed=false;
  if(sv)$('#bcont').onclick=()=>{snd('good');begin()};
  $('#bnew').onclick=()=>{if(sv&&!armed){armed=true;$('#bnew').textContent='Tap again to erase and start over';return}try{localStorage.removeItem(SAVEKEY)}catch(e){}newGame()};
  $('#bback').onclick=()=>{AU.hush();pickScreen()};return}
 AU.speak('quiz',LVINFO[L][0]+'.','replace');
 $('#tsub').textContent=LVTITLE[L]+': '+LVINFO[L][1];
 $('#tbx').innerHTML=`${sv?'<button class="btn" id="bcont">Continue your quest</button>':''}<button class="btn${sv?' alt':''}" id="bnew">Start a new quest</button>${hasLib()?'<button class="btn alt" id="blib">📚 Topic library</button>':''}<button class="btn alt" id="bback">Choose another level</button>`;
 if(hasLib())$('#blib').onclick=()=>{AU.unlock();snd('pick');openLib(true)};
 let armed=false;
 if(sv)$('#bcont').onclick=()=>{snd('good');begin()};
 $('#bnew').onclick=()=>{if(sv&&!armed){armed=true;$('#bnew').textContent='Tap again to erase this level’s save and start over';return}try{localStorage.removeItem(SAVEKEY)}catch(e){}newGame()};
 $('#bback').onclick=pickScreen;
}
function toTitle(){AU.hush();closeTools();closeBoard();closeLib();started=false;path=[];pending=null;held=[];$('#hud').classList.remove('on');$('#goal').classList.remove('on');$('#dlg').hidden=true;$('#title').hidden=false;pickScreen()}
function start(hot){
 const hs=hot&&hot.S&&hot.S.v===1?hot.S:null;
 resize();requestAnimationFrame(loop);
 useLevel(hs&&hs.lvl||'gs');S=hs||fresh();syncAct();
 if(hs&&hot.started){begin()}else pickScreen();
 setTimeout(resize,200);
}
window.claude?.hot?.snapshot?.(()=>({S:S&&started?(save(),S):null,started}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
