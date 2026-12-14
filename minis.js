// ===== Modals, minigames, battles =====
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const SUB='₀₁₂₃₄₅₆₇₈₉';
const sub=n=>n>1?String(n).split('').map(d=>SUB[+d]).join(''):'';
const chg=q=>q===0?'0':(q>0?'+':'−')+Math.abs(q);
const supc=q=>{const m=Math.abs(q);return (m>1?['','','²','³'][m]:'')+(q>0?'⁺':'⁻')};
let modalClose=null;
function openModal(title,small,body,col,onClose){
 $('#sheet').innerHTML=`<div class="mh" style="--k:${col||'#13a090'}"><div><small>${small}</small><h2>${title}</h2></div><button class="x" id="mx">${onClose===false?'':'Leave'}</button></div><div class="mb" id="mb">${body}</div>`;
 $('#modal').hidden=false;held=[];$('#sheet').scrollTop=0;
 modalClose=onClose||null;const x=$('#mx');if(onClose===false)x.hidden=true;else x.onclick=()=>{closeModal();modalClose&&modalClose()};
}
function closeModal(){AU.hush();$('#modal').hidden=true;$('#sheet').innerHTML='';stopAnim();updHUD()}
let animId=0;function stopAnim(){cancelAnimationFrame(animId);animId=0}
function fb(msg,kind){const e=$('#fb');if(!e)return;if(msg)AU.speak(AU.who,msg,'replace');e.textContent=msg;e.className='fb'+(kind?' '+kind:'')}
// MC runner used in minigames (no hearts lost)
function mcRun(box,qs,done){
 let i=0;const next=()=>{if(i>=qs.length)return done();const q=qs[i++];const opts=shuffle([q.a,...q.w]);
  box.innerHTML=`<p class="q">${q.q}</p><div class="opts">${opts.map((o,k)=>`<button class="opt" data-k="${k}">${o}</button>`).join('')}</div><div id="mcw"></div>`;
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(box.dataset.lock==='1')return;box.dataset.lock='1';const ok=b.textContent===q.a;
   box.querySelectorAll('.opt').forEach(x=>{if(x.textContent===q.a)x.classList.add('right');else if(x===b)x.classList.add('wrong')});snd(ok?'good':'bad');
   box.querySelector('#mcw').innerHTML=`<div class="why">${ok?'Correct! ':'Not quite. '}${q.why}</div><button class="btn wide" style="margin-top:10px" id="mcn">Next</button>`;
   box.querySelector('#mcn').onclick=()=>{box.dataset.lock='0';next()}})};
 next();
}
function finishMini(z,replay){if(LEVEL==='pre')return preFinish(z,replay);
 closeModal();snd('win');
 const d=ZD[z];
 if(replay){S.hearts=maxH();save();return say([who(d.t.id,d.t.name,'Splendid practice! Your mind is as sharp as ever.')])}
 S.done[z]=true;S.hearts=maxH();save();updHUD();
 const nextName=ZD[d.gateTo].name;
 say([who(d.t.id,d.t.name,`You did it! This is the ${d.kname}. Keep it safe.`),
  who(d.t.id,d.t.name,`A Murkling guards the road to ${nextName}. It will test you on ${d.title.toLowerCase()}, so remember what you learned!`),
  flick(`Keystone ${ORDER.filter(k=>S.done[k]).length} of 7! I'll point the way with the yellow arrow.`)],()=>gainXP(50));
}
function startMini(z,replay){AU.who=ZD[z].t.id;if(ZD[z].lab)return runLab(z,!!replay);({village:miniAtom,woods:miniTable,lake:miniStates,caves:miniBonds,ember:miniEq,marsh:miniPH,sky:miniMole})[z](z,!!replay)}
function showNotes(z){const d=ZD[z];openModal(d.title,`${d.t.name}'s notes`,`<div class="les"><ul>${d.recap.map(r=>`<li>${r}</li>`).join('')}</ul></div><button class="btn wide" id="nok" style="margin-top:14px">Close</button>`,d.key);$('#nok').onclick=closeModal}

// ---------- 1. Atom Forge
function miniAtom(z,rep){
 const tasks=[{p:1,n:0,e:1,t:'Build a neutral hydrogen-1 atom.',h:'Hydrogen-1: mass number 1.'},{p:2,n:2,e:2,t:'Build a neutral helium-4 atom.',h:'Helium-4: mass number 4.'},{p:3,n:4,e:3,t:'Build a neutral lithium-7 atom.',h:'Lithium-7: mass number 7.'},{p:6,n:6,e:6,t:'Build a neutral carbon-12 atom.',h:'Carbon-12: mass number 12.'},{p:8,n:8,e:8,t:'Build a neutral oxygen-16 atom.',h:'Oxygen-16: mass number 16.'},{p:11,n:12,e:10,t:'Build a sodium-23 ion with a +1 charge.',h:'Sodium-23: mass number 23. It lost one electron.'}];
 let i=0,c={p:0,n:0,e:0};const max={p:12,n:14,e:12};
 openModal('Atom Forge','Lesson 1: Atoms',`<div class="task" id="tk"></div><div class="two"><svg class="big" id="asvg" viewBox="-115 -115 230 230" aria-label="Atom picture"></svg><div class="read" id="ard"></div></div>
 <div class="ctr">${[['p','Protons (+)','#e8412f'],['n','Neutrons','#9aa3ad'],['e','Electrons (−)','#2f7fe0']].map(([k,l,col])=>`<div class="cnt"><span class="lab"><i class="dot" style="background:${col}"></i>${l}</span><button data-k="${k}" data-d="-1" aria-label="Remove">−</button><b id="c${k}">0</b><button data-k="${k}" data-d="1" aria-label="Add">+</button></div>`).join('')}</div>
 <div id="fb" class="fb"></div><button class="btn wide" id="chk">Forge it!</button>`,ZD[z].key);
 const draw=()=>{const tk=tasks[i];$('#tk').innerHTML=`Atom ${i+1} of ${tasks.length}: ${tk.t}<small>${tk.h}</small>`;['p','n','e'].forEach(k=>$('#c'+k).textContent=c[k]);
  const nuc=[];const tot=c.p+c.n;let a=c.p,b=c.n;for(let k=0;k<tot;k++){if((k%2===0&&a)||!b){nuc.push('p');a--}else{nuc.push('n');b--}}
  let s='<circle r="112" fill="#f4fbf9"/>';const sh=[[0,2,44],[2,10,74],[10,18,100]];
  sh.forEach(([lo,hi,r])=>{if(c.e>lo||lo===0)s+=`<circle r="${r}" fill="none" stroke="#b9d2cc" stroke-width="2" stroke-dasharray="${c.e>lo?'0':'4 4'}"/>`});
  s+='<g class="spin">';sh.forEach(([lo,hi,r])=>{const n=Math.max(0,Math.min(c.e,hi)-lo);for(let k=0;k<n;k++){const an=k/n*Math.PI*2-Math.PI/2;s+=`<circle cx="${(Math.cos(an)*r).toFixed(1)}" cy="${(Math.sin(an)*r).toFixed(1)}" r="7" fill="#2f7fe0" stroke="#fff" stroke-width="2"/>`}});s+='</g>';
  nuc.forEach((t,k)=>{const rr=6.2*Math.sqrt(k),an=k*2.39996;s+=`<circle cx="${(Math.cos(an)*rr).toFixed(1)}" cy="${(Math.sin(an)*rr).toFixed(1)}" r="7.5" fill="${t==='p'?'#e8412f':'#9aa3ad'}" stroke="rgba(0,0,0,.25)"/>`});
  $('#asvg').innerHTML=s;
  const el=c.p>0&&c.p<=20?EL[c.p][1]+' ('+EL[c.p][0]+')':c.p===0?'Nothing yet':'?';const q=c.p-c.e;
  $('#ard').innerHTML=`<div>Element <b>${el}</b></div><div>Atomic number <b>${c.p}</b></div><div>Mass number <b>${c.p+c.n}</b></div><div>Charge <b>${q===0?'0 (neutral)':chg(q)}</b></div><div>Shells <b>${[Math.min(c.e,2),Math.max(0,Math.min(c.e,10)-2),Math.max(0,c.e-10)].filter((v,k)=>v||k===0).join(', ')}</b></div>`;
 };
 $('#mb').querySelectorAll('.cnt button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;c[k]=Math.max(0,Math.min(max[k],c[k]+ +b.dataset.d));fb('');draw()});
 $('#chk').onclick=()=>{const tk=tasks[i];const nm=EL[tk.p][1];
  if(c.p!==tk.p)return fb(`Check the protons. ${nm} always has ${tk.p} proton${tk.p>1?'s':''}.`,'bad'),snd('bad');
  if(c.n!==tk.n)return fb(`Protons + neutrons must equal the mass number, ${tk.p+tk.n}.`,'bad'),snd('bad');
  if(c.e!==tk.e)return fb(tk.p===tk.e?'A neutral atom has as many electrons as protons.':'A +1 ion has one fewer electron than protons.','bad'),snd('bad');
  snd('good');i++;
  if(i>=tasks.length){fb('Perfect! Every atom is forged.','good');$('#chk').textContent='Claim the Keystone';$('#chk').onclick=()=>finishMini(z,rep);return}
  fb(`Yes! That is ${nm}. On to the next one.`,'good');c={p:0,n:0,e:0};setTimeout(draw,0)};
 draw();
}

// ---------- 2. Table restoration
const tpos=zn=>zn===1?[0,0]:zn===2?[0,7]:zn<=10?[1,zn-3]:zn<=18?[2,zn-11]:[3,zn-19];
function miniTable(z,rep){
 let round=0,sel=null,placed=new Set(),miss=0;
 openModal('Table Restoration','Lesson 2: The periodic table',`<div class="task" id="tk"></div><div class="ptab" id="pt"></div><div class="cards" id="cd"></div><div id="fb" class="fb"></div><div id="tend"></div>`,ZD[z].key);
 const rng=()=>round===0?[1,10]:[11,20];
 let deck=[];
 const setup=()=>{const [a,b]=rng();deck=shuffle(Array.from({length:b-a+1},(_,k)=>a+k));draw();
  $('#tk').innerHTML=round===0?'Round 1: Put elements 1 to 10 back in order.<small>Tap a stone, then tap its spot. Rows go left to right, like reading.</small>':'Round 2: Now elements 11 to 20.<small>Row 3 starts again at the left with sodium (11).</small>'};
 const draw=()=>{let g='';const [a,b]=rng();
  for(let r=0;r<4;r++)for(let col=0;col<8;col++){const zn=[...Array(20)].map((_,k)=>k+1).find(k=>{const p=tpos(k);return p[0]===r&&p[1]===col});
   if(!zn){g+='<div class="cell gap"></div>';continue}
   if(placed.has(zn)){g+=`<div class="cell filled" style="background:${FAMC[FAM[EL[zn][0]]]}"><small>${zn}</small>${EL[zn][0]}</div>`;continue}
   const act=zn>=a&&zn<=b;g+=`<button class="cell${act?'':' dim'}${act&&miss>=2&&sel===zn?' glow':''}" data-z="${zn}" aria-label="Empty spot"></button>`}
  $('#pt').innerHTML=g;
  $('#cd').innerHTML=deck.filter(k=>!placed.has(k)).map(k=>`<button class="card${sel===k?' sel':''}" data-c="${k}"><small>${k}</small>${EL[k][0]}</button>`).join('');
  $('#cd').querySelectorAll('.card').forEach(b=>b.onclick=()=>{sel=+b.dataset.c;miss=0;fb(`${EL[sel][1]}, atomic number ${sel}. Where does it go?`);draw()});
  $('#pt').querySelectorAll('button.cell').forEach(b=>b.onclick=()=>{const zn=+b.dataset.z;if(sel==null)return fb('First tap a stone below.','bad');
   if(zn===sel){placed.add(zn);snd('good');fb(`${EL[zn][1]} clicks into place.`,'good');sel=null;miss=0;
    const [a2,b2]=rng();if([...Array(b2-a2+1)].every((_,k)=>placed.has(a2+k))){if(round===0){round=1;setTimeout(setup,600)}else endT()}draw()}
   else{snd('bad');miss++;const p=tpos(sel);fb(miss>=2?'The glowing spot is the right one.':`Not there. Count along: ${EL[sel][1]} is number ${sel}. ${p[0]===0?'Row 1 has only H on the left and He on the far right.':`It belongs in row ${p[0]+1}.`}`,'bad');draw()}})};
 const endT=()=>{$('#tk').innerHTML='The Great Table, rows 1 to 4, is whole again!<small>The colors show families that act alike.</small>';$('#cd').innerHTML='';
  $('#tend').innerHTML=`<div class="les"><ul><li><i class="dot" style="background:${FAMC['Alkali metal']}"></i>Group 1 (left): alkali metals Li, Na, K. Hydrogen sits above them, but it is a nonmetal.</li><li><i class="dot" style="background:${FAMC['Noble gas']}"></i>Group 18 (right): noble gases He, Ne, Ar. They hardly ever react.</li><li><i class="dot" style="background:${FAMC['Halogen']}"></i>Halogens F and Cl, next to the noble gases, react very easily.</li><li>The full table has a block of transition metals, like iron, in the middle. It starts in row 4, after calcium.</li></ul></div><button class="btn wide" id="tok" style="margin-top:12px">Claim the Keystone</button>`;
  $('#tok').onclick=()=>finishMini(z,rep)};
 setup();
}

// ---------- 3. States of matter
function miniStates(z,rep){
 const tasks=[{goal:'solid',t:'Freeze the lake solid so the villagers can walk across.'},{goal:'liquid',t:'Melt the ice into liquid water for the village wells.'},{goal:'gas',t:'Boil the water into steam to spin the mill wheel.'}];
 let i=0,temp=20;
 openModal('Thermo Staff','Lesson 3: States of matter',`<div class="task" id="tk"></div><canvas id="pcv" style="width:100%;height:190px;display:block;border-radius:14px;background:#eaf6fb"></canvas>
 <div style="display:flex;align-items:center;gap:10px;margin-top:10px"><span style="font-weight:800">−50</span><input id="tsl" type="range" min="-50" max="150" step="5" value="20" style="flex:1;height:44px;accent-color:#4aa8ff" aria-label="Temperature"><span style="font-weight:800">150</span></div>
 <div class="big2" id="tv"></div><div id="fb" class="fb"></div><button class="btn wide" id="chk">Cast the spell</button><div id="mcq"></div>`,ZD[z].key);
 const pc=$('#pcv'),g=pc.getContext('2d');const dpr=Math.min(2,window.devicePixelRatio||1);let pw=300,ph=190;
 const size=()=>{pw=pc.clientWidth||300;ph=pc.clientHeight||190;pc.width=pw*dpr;pc.height=ph*dpr};size();
 const N=24,ps=[];for(let k=0;k<N;k++)ps.push({x:Math.random()*pw,y:ph*.6+Math.random()*ph*.35,vx:0,vy:0,a:Math.random()*6,va:0});
 const state=()=>temp<0?'solid':temp===0?'melting':temp<100?'liquid':temp===100?'boiling':'gas';
 const label={solid:'Solid ice',melting:'0 °C: melting point (ice and water mixed)',liquid:'Liquid water',boiling:'100 °C: boiling point (water and steam mixed)',gas:'Gas (steam)'};
 const showT=()=>{$('#tv').textContent=`${temp} °C → ${label[state()]}`};
 const step=()=>{const st=state();const sp=(temp+60)/60;g.setTransform(dpr,0,0,dpr,0,0);
  const bg=st==='solid'?'#d9eef9':st==='gas'||st==='boiling'?'#f3f7fa':'#e3f2fb';g.fillStyle=bg;g.fillRect(0,0,pw,ph);
  if(st==='liquid'||st==='melting'||st==='boiling'){g.fillStyle='rgba(74,168,255,.18)';g.fillRect(0,ph*.42,pw,ph*.58)}
  ps.forEach((p,k)=>{let mode=st;if(st==='melting')mode=k<N/2?'solid':'liquid';if(st==='boiling')mode=k<N/2?'liquid':'gas';
   if(mode==='solid'){const cols=8,rx=k%cols,ry=Math.floor(k/cols)%3;const tx=pw/2+(rx-(cols-1)/2)*30,ty=ph-28-ry*28;p.x+=(tx-p.x)*.12+(Math.random()-.5)*sp*1.2;p.y+=(ty-p.y)*.12+(Math.random()-.5)*sp*1.2;p.va=(Math.random()-.5)*.05}
   else{const lim=mode==='liquid'?[ph*.45,ph-12]:[12,ph-12];const v=mode==='liquid'?.9*sp:2.6*sp;p.vx+=(Math.random()-.5)*v*.5;p.vy+=(Math.random()-.5)*v*.5;const m=Math.hypot(p.vx,p.vy)||1;if(m>v){p.vx*=v/m;p.vy*=v/m}
    p.x+=p.vx;p.y+=p.vy;if(p.x<12){p.x=12;p.vx=Math.abs(p.vx)}if(p.x>pw-12){p.x=pw-12;p.vx=-Math.abs(p.vx)}if(p.y<lim[0]){p.y+=(lim[0]-p.y)*.2;p.vy=Math.abs(p.vy)}if(p.y>lim[1]){p.y=lim[1];p.vy=-Math.abs(p.vy)}p.va=(Math.random()-.5)*.3*sp}
   p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle='#e8412f';circ(g,0,0,7);g.fillStyle='#fff';g.strokeStyle='#9aa3ad';g.lineWidth=1;
   for(const s of [-1,1]){const an=Math.PI/2+s*0.912;g.beginPath();g.arc(Math.cos(an)*8,Math.sin(an)*8,4.5,0,7);g.fill();g.stroke()}g.restore()});
  g.fillStyle='#1d2827';g.font='800 13px Nunito,sans-serif';g.textAlign='left';g.fillText('Water molecules (H₂O)',8,18);
  if(!RM)animId=requestAnimationFrame(step)};
 $('#tsl').oninput=e=>{temp=+e.target.value;showT();fb('');if(RM)step()};
 const draw=()=>{$('#tk').innerHTML=`Spell ${i+1} of 3: ${tasks[i].t}<small>Slide the temperature, watch the molecules, then cast.</small>`;showT()};
 $('#chk').onclick=()=>{const st=state(),goal=tasks[i].goal;
  if(st==='melting'||st==='boiling')return fb('Right at that temperature, two states are mixed together. Go a little further.','bad'),snd('bad');
  if(st!==goal)return fb(goal==='solid'?'The water is still not frozen. Water freezes below 0 °C.':goal==='liquid'?'Liquid water lives between 0 °C and 100 °C.':'Water boils into steam above 100 °C.','bad'),snd('bad');
  snd('good');i++;
  if(i<3){fb(goal==='solid'?'The lake freezes solid! The molecules lock into place and just wiggle.':'Splash! The molecules slide past each other now.','good');draw();return}
  fb('Whoosh! Steam spins the mill. The molecules fly apart and fill the space.','good');$('#chk').hidden=true;
  setTimeout(()=>{$('#tk').innerHTML='Last part: Tull has three riddles about other materials.<small>Different substances melt and boil at different temperatures.</small>';
   mcRun($('#mcq'),[
    {q:'Iron melts at 1,538 °C. At 1,000 °C, iron is a…',a:'Solid',w:['Liquid','Gas'],why:'1,000 °C is below iron’s melting point, so it stays solid, even though it glows red-hot.'},
    {q:'Oxygen boils at −183 °C. In a warm room, oxygen is a…',a:'Gas',w:['Solid','Liquid'],why:'Room temperature is far above −183 °C, so oxygen is a gas.'},
    {q:'Butter melts at about 35 °C. On a 40 °C summer day, butter left outside becomes a…',a:'Liquid',w:['Solid','Gas'],why:'40 °C is above butter’s melting point, so it turns into a puddle!'}],
    ()=>{$('#mcq').innerHTML='<div class="why">The lake is calm again. Well done, Keeper!</div><button class="btn wide" id="sok" style="margin-top:10px">Claim the Keystone</button>';$('#sok').onclick=()=>finishMini(z,rep)})},700)};
 draw();step();
}

// ---------- 4. Bond builder
function miniBonds(z,rep){
 const tasks=[{k:'cov',f:'H₂O',c:'O',v:2,n:'water'},{k:'cov',f:'NH₃',c:'N',v:3,n:'ammonia'},{k:'cov',f:'CH₄',c:'C',v:4,n:'methane'},{k:'co2',f:'CO₂',n:'carbon dioxide'},
  {k:'ion',f:'NaCl',m:'Na',mq:1,x:'Cl',xq:-1,n:'table salt'},{k:'ion',f:'CaCl₂',m:'Ca',mq:2,x:'Cl',xq:-1,n:'calcium chloride'},{k:'ion',f:'Al₂O₃',m:'Al',mq:3,x:'O',xq:-2,n:'aluminum oxide (the gem ruby is mostly this!)'}];
 let i=0,a=0,b=1;
 openModal('Bond Builder','Lesson 4: Chemical bonds',`<div class="task" id="tk"></div><svg class="big" id="bsv" viewBox="-120 -100 240 200"></svg><div class="read" id="brd"></div><div class="ctr" id="bct"></div><div id="fb" class="fb"></div><button class="btn wide" id="chk">Build it!</button>`,ZD[z].key);
 const atom=(x,y,sym,r,txt)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${AC[sym]||'#ccc'}" stroke="#1d2827" stroke-width="2"/><text x="${x}" y="${y+6}" text-anchor="middle" font-weight="900" font-size="${r>20?20:15}" fill="${['H','Al'].includes(sym)?'#1d2827':'#fff'}">${txt||sym}</text>`;
 const ctr=(defs)=>{$('#bct').innerHTML=defs.map(([k,l])=>`<div class="cnt"><span class="lab">${l}</span><button data-k="${k}" data-d="-1" aria-label="Fewer">−</button><b id="v${k}"></b><button data-k="${k}" data-d="1" aria-label="More">+</button></div>`).join('');
  $('#bct').querySelectorAll('button').forEach(bt=>bt.onclick=()=>{const d=+bt.dataset.d;if(bt.dataset.k==='a')a=Math.max(0,Math.min(6,a+d));else b=Math.max(1,Math.min(4,b+d));fb('');draw()})};
 const setup=()=>{const tk=tasks[i];a=tk.k==='ion'?1:tk.k==='co2'?1:0;b=1;
  if(tk.k==='cov')ctr([['a','Hydrogen atoms']]);else if(tk.k==='co2')ctr([['a','Bonds to each O']]);else ctr([['a',`${tk.m}${supc(tk.mq)} ions`],['b',`${tk.x}${supc(tk.xq)} ions`]]);draw()};
 const draw=()=>{const tk=tasks[i];if(!tk)return;let s='';
  $('#tk').innerHTML=`Crystal ${i+1} of ${tasks.length}: build ${tk.f}, ${tk.n}.<small>${tk.k==='cov'?`Covalent: ${tk.c} makes ${tk.v} bonds, and each H makes 1.`:tk.k==='co2'?'Covalent: carbon needs 4 bonds, each oxygen needs 2.':'Ionic: the + and − charges must add up to zero. Use the smallest numbers.'}</small>`;
  if(tk.k==='cov'){$('#va').textContent=a;for(let k=0;k<a;k++){const an=k/Math.max(a,1)*Math.PI*2+Math.PI/2+(a===2?Math.PI/5:0);const x=Math.cos(an)*78,y=Math.sin(an)*68;s+=`<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#1d2827" stroke-width="5"/>`}
   for(let k=0;k<a;k++){const an=k/Math.max(a,1)*Math.PI*2+Math.PI/2+(a===2?Math.PI/5:0);s+=atom(Math.cos(an)*78,Math.sin(an)*68,'H',16)}s+=atom(0,0,tk.c,28);
   $('#brd').innerHTML=`<div>${tk.c} bonds <b style="color:${a===tk.v?'#1f9d55':a>tk.v?'#d4442e':'inherit'}">${a} of ${tk.v}</b></div>`}
  else if(tk.k==='co2'){$('#va').textContent=a;for(const sx of [-1,1])for(let k=0;k<a;k++){const off=(k-(a-1)/2)*10;s+=`<line x1="0" y1="${off}" x2="${sx*85}" y2="${off}" stroke="#1d2827" stroke-width="4"/>`}
   s+=atom(-85,0,'O',24)+atom(85,0,'O',24)+atom(0,0,'C',26);
   $('#brd').innerHTML=`<div>Carbon bonds <b style="color:${2*a===4?'#1f9d55':'#d4442e'}">${2*a} of 4</b></div><div>Each oxygen <b style="color:${a===2?'#1f9d55':'#d4442e'}">${a} of 2</b></div>`}
  else{$('#va').textContent=a;$('#vb').textContent=b;const tot=a*tk.mq+b*tk.xq;const all=[...Array(a)].map(()=>[tk.m,tk.mq]).concat([...Array(b)].map(()=>[tk.x,tk.xq]));
   all.forEach(([sym,q],k)=>{const cols=Math.min(4,all.length),row=Math.floor(k/4),col=k%4,n=Math.min(4,all.length-row*4);const x=(col-(n-1)/2)*54,y=(row-(Math.ceil(all.length/4)-1)/2)*58;s+=atom(x,y,sym,22,sym+supc(q))});
   $('#brd').innerHTML=`<div>Total charge <b style="color:${tot===0?'#1f9d55':'#d4442e'}">${chg(tot)}</b></div>`}
  $('#bsv').innerHTML=s};
 $('#chk').onclick=()=>{const tk=tasks[i];let ok=false,msg='';
  if(tk.k==='cov'){ok=a===tk.v;msg=a<tk.v?`${tk.c} still has room for more bonds.`:`Too many! ${tk.c} can only make ${tk.v} bonds.`}
  else if(tk.k==='co2'){ok=a===2;msg=a<2?'Carbon only has 2 bonds so far. It needs 4.':'Too many! Each oxygen can only make 2 bonds.'}
  else{const tot=a*tk.mq+b*tk.xq;ok=tot===0&&gcd(a,b)===1;msg=tot!==0?`The charges add up to ${chg(tot)}. They need to cancel out to 0.`:'The charges cancel, but use the smallest whole numbers.'}
  if(!ok){snd('bad');return fb(msg,'bad')}
  snd('good');const good=tk.k==='co2'?'O=C=O! Two double bonds.':`${tk.f}! ${tk.k==='ion'?'The charges cancel out perfectly.':'Every atom has the bonds it needs.'}`;i++;
  if(i>=tasks.length){fb(good+' All the crystals are whole again.','good');$('#chk').textContent='Claim the Keystone';$('#chk').onclick=()=>finishMini(z,rep);return}
  fb(good,'good');setup()};
 setup();
}

// ---------- 5. Equation forge
const SP={H2:['H₂',{H:2}],O2:['O₂',{O:2}],H2O:['H₂O',{H:2,O:1}],N2:['N₂',{N:2}],NH3:['NH₃',{N:1,H:3}],Na:['Na',{Na:1}],Cl2:['Cl₂',{Cl:2}],NaCl:['NaCl',{Na:1,Cl:1}],CH4:['CH₄',{C:1,H:4}],CO2:['CO₂',{C:1,O:2}],Fe:['Fe',{Fe:1}],Fe2O3:['Fe₂O₃',{Fe:2,O:3}]};
function miniEq(z,rep){
 const eqs=[{l:['H2','O2'],r:['H2O'],n:'Making water'},{l:['N2','H2'],r:['NH3'],n:'Making ammonia for plant food'},{l:['Na','Cl2'],r:['NaCl'],n:'Making table salt'},{l:['CH4','O2'],r:['CO2','H2O'],n:'Burning methane gas'},{l:['Fe','O2'],r:['Fe2O3'],n:'Making rust'}];
 let i=0,co=[];
 openModal('Equation Forge','Lesson 5: Chemical reactions',`<div class="task" id="tk"></div><div class="eq" id="eqv"></div><table class="tally" id="tal"></table><div id="fb" class="fb"></div><button class="btn wide" id="chk">Balance it!</button>`,ZD[z].key);
 const count=(side,off)=>{const m={};side.forEach((k,j)=>{for(const [e,n] of Object.entries(SP[k][1]))m[e]=(m[e]||0)+n*co[off+j]});return m};
 const draw=()=>{const q=eqs[i],all=[...q.l,...q.r];
  $('#tk').innerHTML=`Equation ${i+1} of ${eqs.length}: ${q.n}.<small>Change only the big numbers in front.</small>`;
  let h='';all.forEach((k,j)=>{if(j===q.l.length)h+='<span class="arrow">→</span>';else if(j)h+='<span class="plus">+</span>';
   h+=`<div class="sp"><div class="co"><button data-j="${j}" data-d="-1" aria-label="Less">−</button><b>${co[j]}</b><button data-j="${j}" data-d="1" aria-label="More">+</button></div><span class="f">${SP[k][0]}</span></div>`});
  $('#eqv').innerHTML=h;
  $('#eqv').querySelectorAll('button').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;co[j]=Math.max(1,Math.min(9,co[j]+ +b.dataset.d));fb('');draw()});
  const L=count(q.l,0),R=count(q.r,q.l.length);const els=[...new Set([...Object.keys(L),...Object.keys(R)])];
  const dots=(e,n)=>`<span style="white-space:normal">${[...Array(Math.min(n,12))].map(()=>`<i class="dot" style="background:${AC[e]};margin:1px"></i>`).join('')}</span>`;
  $('#tal').innerHTML=`<tr><th>Atom</th><th>Left</th><th>Right</th><th></th></tr>`+els.map(e=>`<tr><td><i class="dot" style="background:${AC[e]}"></i>${e}</td><td>${L[e]||0}<br>${dots(e,L[e]||0)}</td><td>${R[e]||0}<br>${dots(e,R[e]||0)}</td><td><span class="pill${L[e]===R[e]?' ok':''}">${L[e]===R[e]?'equal':'not yet'}</span></td></tr>`).join('')};
 const setup=()=>{const q=eqs[i];co=Array(q.l.length+q.r.length).fill(1);draw()};
 $('#chk').onclick=()=>{const q=eqs[i];const L=count(q.l,0),R=count(q.r,q.l.length);const bal=Object.keys({...L,...R}).every(e=>L[e]===R[e]);
  if(!bal){snd('bad');return fb('Some atoms do not match yet. Look for the red "not yet" rows.','bad')}
  if(co.reduce(gcd)!==1){snd('bad');return fb('Balanced, but you can make every number smaller. Use the smallest whole numbers.','bad')}
  snd('good');const txt=q.l.map((k,j)=>(co[j]>1?co[j]:'')+SP[k][0]).join(' + ')+' → '+q.r.map((k,j)=>(co[q.l.length+j]>1?co[q.l.length+j]:'')+SP[k][0]).join(' + ');i++;
  if(i>=eqs.length){fb(`${txt}. Every equation is balanced!`,'good');$('#chk').textContent='Claim the Keystone';$('#chk').onclick=()=>finishMini(z,rep);return}
  fb(`${txt}. Balanced!`,'good');setup()};
 setup();
}

// ---------- 6. Potion tester (pH)
const cabbage=ph=>{const st=[[0,[214,32,78]],[3,[224,69,123]],[5,[164,91,181]],[7,[123,92,196]],[8,[63,111,209]],[9,[47,159,168]],[11,[60,180,90]],[13,[216,210,58]],[14,[216,210,58]]];for(let k=0;k<st.length-1;k++){const [a,ca]=st[k],[b,cb]=st[k+1];if(ph<=b){const t=(ph-a)/(b-a);return `rgb(${ca.map((v,j)=>Math.round(v+(cb[j]-v)*t)).join(',')})`}}return 'rgb(216,210,58)'};
function miniPH(z,rep){
 const items=shuffle([['Lemon juice',2],['Vinegar',3],['Tomato juice',4],['Pure water',7],['Baking soda water',9],['Soapy water',10],['Ammonia cleaner',11]]);
 let i=0;
 openModal('Potion Tester','Lesson 6: Acids and bases',`<div class="task" id="tk"></div><div id="pa"></div><div id="fb" class="fb"></div><p class="note">In real life, never taste or mix chemicals, and use cleaners only with a grown-up.</p>`,ZD[z].key);
 const bar=ph=>`<div class="phbar"><i style="left:${ph/14*100}%">pH ${ph}</i></div><div class="phlab"><span>0 acid</span><span>7 neutral</span><span>14 base</span></div>`;
 const kind=ph=>ph<7?'Acid':ph===7?'Neutral':'Base';
 const drawA=()=>{const [n,ph]=items[i];$('#tk').innerHTML=`Potion ${i+1} of ${items.length}: is it an acid, neutral, or a base?<small>Wren dips red cabbage juice in to check.</small>`;
  $('#pa').innerHTML=`<div class="pond" style="background:#7b5cc4;height:90px;border-color:#a8894d">${n}</div><div class="bins">${['Acid','Neutral','Base'].map(k=>`<button class="btn alt" data-k="${k}">${k}</button>`).join('')}</div><div id="ph"></div>`;
  $('#pa').querySelectorAll('.bins button').forEach(b=>b.onclick=()=>{const ok=b.dataset.k===kind(ph);snd(ok?'good':'bad');$('#pa').querySelector('.pond').style.background=cabbage(ph);
   $('#pa').querySelectorAll('.bins button').forEach(x=>x.disabled=true);
   fb(`${ok?'Right!':'Not quite.'} ${n} is about pH ${ph}, so it is ${kind(ph)==='Acid'?'acidic':kind(ph)==='Base'?'basic':'neutral'}. The cabbage juice turns ${ph<=4?'red-pink':ph<=7?'purple':ph<=10?'blue-green':'green'}.`,ok?'good':'bad');
   $('#ph').innerHTML=bar(ph)+`<button class="btn wide" id="pn" style="margin-top:10px">Next</button>`;$('#pn').onclick=()=>{fb('');i++;if(i<items.length)drawA();else partB()}})};
 const partB=()=>{let k=0;const phv=()=>{const ex=10-k;if(ex>0)return -Math.log10(ex*.001);if(ex===0)return 7;return 14+Math.log10(-ex*.001)};
  $('#tk').innerHTML='The marsh pond is acidic, and the frogs are grumpy. Neutralize it to pH 7.<small>Base cancels acid: acid + base → salt + water.</small>';
  const dr=()=>{const p=phv();const r=Math.round(p*10)/10;$('#pa').innerHTML=`<div class="pond" style="background:${cabbage(p)}">pH ${r}</div>${bar(r)}<p class="note" style="text-align:center">Scoops of base added: ${k}</p><div class="bins" style="grid-template-columns:1fr 1fr"><button class="btn" id="ab">Add a scoop of base</button><button class="btn alt" id="aa">Add a drop of acid</button></div>`;
   $('#ab').onclick=()=>{k++;go()};$('#aa').onclick=()=>{k=Math.max(0,k-1);go()}};
  const go=()=>{dr();const p=phv();
   if(Math.abs(p-7)<.01){snd('win');$('#ab').disabled=$('#aa').disabled=true;fb('Neutral! The acid and base cancelled out, making salt and water. Like HCl + NaOH → NaCl + H₂O.','good');
    $('#pa').insertAdjacentHTML('beforeend','<div class="why" style="margin-top:10px">Did you see the pH barely move at first, then jump at the very end? That is because each pH step means ten times more acid or base.</div><button class="btn wide" id="pok" style="margin-top:10px">Claim the Keystone</button>');$('#pok').onclick=()=>finishMini(z,rep)}
   else if(p>7){fb('Too far! Now the pond is basic. Add a drop of acid to come back.','bad')}else fb(k?'Still acidic. Keep going.':'')};
  go()};
 drawA();
}

// ---------- 7. The Great Scale (moles)
function miniMole(z,rep){
 const MM={H:1,C:12,N:14,O:16,Na:23,Cl:35.5};
 const tasks=[{f:'H₂O',c:{H:2,O:1},n:'water'},{f:'CO₂',c:{C:1,O:2},n:'carbon dioxide'},{f:'CH₄',c:{C:1,H:4},n:'methane'},{f:'NaCl',c:{Na:1,Cl:1},n:'table salt'}];
 let i=0,pan=[];
 openModal('The Great Scale','Lesson 7: The mole',`<div class="task" id="tk"></div><div class="pan" id="pan"></div><div class="big2" id="tot"></div><div class="wts">${Object.entries(MM).map(([e,m])=>`<button class="wt" data-e="${e}">${e}<small>${m} g/mol</small></button>`).join('')}</div>
 <div style="display:flex;gap:8px;margin-top:8px"><button class="btn alt" id="und" style="flex:1">Take one off</button><button class="btn" id="chk" style="flex:2">Weigh it!</button></div><div id="fb" class="fb"></div><div id="mcq"></div>`,ZD[z].key);
 const sum=()=>pan.reduce((s,e)=>s+MM[e],0);
 const draw=()=>{const tk=tasks[i];$('#tk').innerHTML=`Formula ${i+1} of ${tasks.length}: find the molar mass of ${tk.f}, ${tk.n}.<small>Put one weight on the pan for every atom in the formula.</small>`;
  $('#pan').innerHTML=pan.length?pan.map(e=>`<span class="chip" style="background:${e==='H'?'#8a9aa8':AC[e]}">${e}</span>`).join(''):'<span class="note">The pan is empty</span>';
  const s=sum();$('#tot').textContent=`${s} g/mol`};
 $('#mb').querySelectorAll('.wt').forEach(b=>b.onclick=()=>{if(pan.length<8)pan.push(b.dataset.e);fb('');draw()});
 $('#und').onclick=()=>{pan.pop();draw()};
 $('#chk').onclick=()=>{const tk=tasks[i];const have={};pan.forEach(e=>have[e]=(have[e]||0)+1);const ok=Object.keys({...have,...tk.c}).every(e=>have[e]===tk.c[e]);
  if(!ok){snd('bad');return fb(`Count the atoms. ${tk.f} has ${Object.entries(tk.c).map(([e,n])=>`${n} ${e}`).join(' and ')}.`,'bad')}
  snd('good');const s=sum();i++;
  const line=`${tk.f} = ${Object.entries(tk.c).map(([e,n])=>n>1?`${n} × ${MM[e]}`:MM[e]).join(' + ')} = ${s} g/mol. So one mole of ${tk.n} weighs ${s} grams.`;
  if(i<tasks.length){fb(line,'good');pan=[];draw();return}
  fb(line,'good');$('#chk').hidden=$('#und').hidden=true;$('#mb').querySelectorAll('.wt').forEach(b=>b.disabled=true);
  setTimeout(()=>{$('#tk').innerHTML='Tock has three counting puzzles for you.<small>Remember: moles = grams ÷ molar mass.</small>';
   mcRun($('#mcq'),[
    {q:'Water is 18 g/mol. How much do 2 moles of water weigh?',a:'36 g',w:['18 g','9 g','20 g'],why:'2 × 18 g = 36 g.'},
    {q:'Carbon dioxide is 44 g/mol. How many moles are in 88 g of it?',a:'2 moles',w:['44 moles','1 mole','4 moles'],why:'88 ÷ 44 = 2 moles.'},
    {q:'Which has more particles: 1 mole of sand grains or 1 mole of elephants?',a:'The same number',w:['The sand grains','The elephants'],why:'A mole is a count, like a dozen. Both have 6.022 × 10²³.'}],
    ()=>{$('#mcq').innerHTML='<div class="why">Tick, tock! Perfectly counted.</div><button class="btn wide" id="mok" style="margin-top:10px">Claim the Keystone</button>';$('#mok').onclick=()=>finishMini(z,rep)})},600)};
 draw();
}

// ---------- Battle
function battle(o){AU.who='quiz';
 const bank=o.topic==='all'?shuffle(ORDER.map(z=>shuffle(QB[ZD[z].topic]).slice(0,2)).flat()):shuffle(QB[o.topic]);
 let hp=o.hp,qi=0,lock=false,hitT=-9,hurtT=-9;
 openModal(o.name,o.boss?'Final battle':'Riddle battle',`<canvas id="bcv"></canvas><div class="bt" style="margin-top:8px"><div><b>${o.name}</b><div class="hp"><i id="ehp" style="width:100%"></i></div></div><div style="text-align:right"><span id="bh"></span></div></div>
 <div id="bq"></div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn alt" id="pot" style="flex:1"></button></div>`,o.boss?'#4b3a6a':'#6d5a8a',()=>{toast('You ran away. Come back when you are ready!')});
 const bc=$('#bcv'),g=bc.getContext('2d');const dpr=Math.min(2,window.devicePixelRatio||1);const bw=bc.clientWidth||300,bh=bc.clientHeight||170;bc.width=bw*dpr;bc.height=bh*dpr;
 const t0=performance.now();
 const frame=()=>{const t=(performance.now()-t0)/1000;g.setTransform(dpr,0,0,dpr,0,0);
  const sky=g.createLinearGradient(0,0,0,bh);sky.addColorStop(0,o.boss?'#3a2a55':'#bfe4ef');sky.addColorStop(1,o.boss?'#6a5a8a':'#e8f6f0');g.fillStyle=sky;g.fillRect(0,0,bw,bh);
  g.fillStyle=o.boss?'#2a1f3d':'#9fd18a';g.fillRect(0,bh*.78,bw,bh*.22);
  const shake=t-hitT<.4?Math.sin(t*60)*6:0;const sc=o.boss?.9:1.1;
  g.globalAlpha=hp>0?1:Math.max(0,1-(t-hitT)*1.5);murk(g,bw*.68+shake,bh*.86,bh*.55*sc,t,o.col,!!o.boss);g.globalAlpha=1;
  if(t-hitT<.35){g.fillStyle='#ffd24a';const k=(t-hitT)/.35;circ(g,bw*.25+(bw*.43)*k,bh*.6-Math.sin(k*Math.PI)*30,8)}
  person(g,bw*.18,bh*.9,bh*.42,LK.you,'right',t,false);newt(g,bw*.3,bh*.92,bh*.36,'right',t);
  if(t-hurtT<.3){g.fillStyle='rgba(220,40,40,.25)';g.fillRect(0,0,bw,bh)}
  animId=requestAnimationFrame(frame)};
 frame();
 const hud=()=>{let s='';for(let k=0;k<maxH();k++)s+=heartSVG(k<S.hearts).replace('<svg','<svg style="width:18px;height:16px"');$('#bh').innerHTML=s;$('#ehp').style.width=(hp/o.hp*100)+'%';
  $('#pot').textContent=`Drink a Fizz Tonic (${S.potions} left)`;$('#pot').disabled=!S.potions||S.hearts>=maxH()};
 $('#pot').onclick=()=>{if(!S.potions)return;S.potions--;S.hearts=Math.min(maxH(),S.hearts+3);snd('pick');save();hud();updHUD()};
 const ask=()=>{const q=bank[qi++%bank.length];const opts=shuffle([q.a,...q.w]);lock=false;
  $('#bq').innerHTML=`<p class="q">${q.q}</p><div class="opts">${opts.map(x=>`<button class="opt">${preOpt(x)}</button>`).join('')}</div><div id="bw"></div>`;
  $('#bq').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(lock)return;lock=true;const ok=b.textContent===q.a;
   if(!ok&&LEVEL==='pre'){b.classList.add('wiggle','dim');b.disabled=true;snd('bad');AU.speak('quiz',oneOf(PREOOPS),'replace');lock=false;return}
   $('#bq').querySelectorAll('.opt').forEach(x=>{if(x.textContent===q.a)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
   const tt=(performance.now()-t0)/1000;
   if(ok){hp--;hitT=tt;snd('hit');AU.cry(o.boss)}else{AU.hush();S.hearts--;hurtT=tt;snd('bad');save();updHUD()}
   hud();
   const end=hp<=0?'win':S.hearts<=0?'lose':null;
   $('#bw').innerHTML=`<div class="why">${ok?(o.boss?'Flick blasts a spark! ':'Flick shoots a spark! '):'Ouch, the goo splats you. '}${q.why}</div><button class="btn wide${LEVEL==='pre'?' go':''}" id="bn" style="margin-top:10px"${LEVEL==='pre'?' aria-label="Next"':''}>${LEVEL==='pre'?'▶':end==='win'?'Victory!':end==='lose'?'Oh no…':'Next riddle'}</button>`;
   $('#bn').onclick=()=>{if(end==='win'){closeModal();snd('win');o.onWin()}else if(end==='lose'){closeModal();faint()}else ask()}})};
 if(LEVEL==='pre')$('#pot').hidden=true;
 hud();ask();
}
