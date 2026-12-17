// ===== Audio: original music per land, and read-aloud voices =====
const AU=(()=>{
 let ac=null,master=null,musicBus=null,sfxBus=null,voiceBus=null,delay=null,noiseBuf=null,unlocked=false;
 const musicOn=()=>!!S&&S.music!==false, voiceOn=()=>!!S&&S.voice!==false;
 function ctx(){
  if(ac)return ac;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{ac=new C()}catch(e){return null}
  master=ac.createDynamicsCompressor();master.connect(ac.destination);
  musicBus=ac.createGain();musicBus.gain.value=0;musicBus.connect(master);
  sfxBus=ac.createGain();sfxBus.gain.value=1;sfxBus.connect(master);voiceBus=ac.createGain();voiceBus.gain.value=1.15;voiceBus.connect(ac.destination);
  delay=ac.createDelay(1);const fbk=ac.createGain();fbk.gain.value=.35;const dw=ac.createGain();dw.gain.value=.5;
  delay.connect(fbk);fbk.connect(delay);delay.connect(dw);dw.connect(musicBus);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  return ac}
 const sfxOut=()=>{ctx();return sfxBus};
 // ---------- music
 const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],LYD=[0,2,4,6,7,9,11],PHR=[0,1,4,5,7,8,10],HMIN=[0,2,3,5,7,8,11];
 const SONGS={
  village:{bpm:100,root:60,mode:MAJ,prog:[0,4,5,3,0,4,3,4],lead:'pluck',acc:'arp',bass:'root',drums:'light',dly:.12,seed:11,dens:.75},
  woods:{bpm:84,root:62,mode:DOR,prog:[0,6,0,6,3,3,0,6],lead:'flute',acc:'pad',bass:'long',drums:'none',dly:.25,seed:23,dens:.6},
  lake:{bpm:72,root:65,mode:LYD,prog:[0,1,0,1,5,4,0,1],lead:'bell',acc:'arp',bass:'long',drums:'none',dly:.35,seed:37,dens:.5},
  caves:{bpm:66,root:57,mode:MIN,prog:[0,5,3,4,0,5,6,4],lead:'bell',acc:'pad',bass:'long',drums:'none',dly:.55,seed:41,dens:.35},
  ember:{bpm:124,root:52,mode:PHR,prog:[0,0,1,0,6,6,1,0],lead:'reed',acc:'none',bass:'eighth',drums:'drive',dly:.08,seed:53,dens:.7},
  marsh:{bpm:92,root:55,mode:DOR,prog:[0,3,0,4,0,3,5,4],lead:'wobble',acc:'arp',bass:'bounce',drums:'light',dly:.15,seed:67,dens:.6},
  sky:{bpm:96,root:58,mode:MAJ,prog:[0,3,4,0,5,3,1,4],lead:'flute',acc:'sparkle',bass:'root',drums:'none',dly:.3,seed:79,dens:.6},
  heart:{bpm:116,root:50,mode:HMIN,prog:[0,5,3,4,0,5,1,4],lead:'reed',acc:'pad',bass:'eighth',drums:'drive',dly:.12,seed:89,dens:.7},
  victory:{bpm:104,root:55,mode:MAJ,prog:[0,3,4,0,0,3,4,4],lead:'pluck',acc:'sparkle',bass:'root',drums:'light',dly:.2,seed:97,dens:.75}
 };
 const RHY=[[2,0,2,0,2,0,2,0],[3,0,0,1,2,0,2,0],[1,1,2,0,1,1,2,0],[4,0,0,0,2,0,2,0],[2,0,1,1,4,0,0,0],[2,0,2,0,4,0,0,0]];
 const SPARSE=[[4,0,0,0,0,0,0,0],[0,0,2,0,4,0,0,0],[6,0,0,0,0,0,2,0],[2,0,0,0,4,0,0,0]];
 function compose(s){
  const r=mulberry32(s.seed);const bars=[];let deg=4;
  const near=(d,set)=>{let best=set[0],bd=99;for(const c of set)for(const o of [-7,0,7]){const v=c+o;if(v<0||v>11)continue;if(Math.abs(v-d)<bd){bd=Math.abs(v-d);best=v}}return best};
  for(let b=0;b<8;b++){
   if(b===4||b===5){bars.push(bars[b-4].map(n=>n&&{...n}));if(b===5){const k=bars[5].map((n,i)=>n?i:-1).filter(i=>i>0);if(k.length){const n=bars[5][k[k.length-1]];n.d=Math.max(0,Math.min(11,n.d+(r()<.5?2:-2)))}}continue}
   const pool=r()<s.dens?RHY:SPARSE;const pat=b===7?[4,0,0,0,4,0,0,0]:pool[Math.floor(r()*pool.length)];
   const c=s.prog[b],ct=[c,c+2,c+4];const bar=[];
   for(let i=0;i<8;i++){if(!pat[i]){bar.push(null);continue}
    if(i===0||i===4)deg=near(deg,ct);else{deg+=[-2,-1,-1,1,1,2][Math.floor(r()*6)];deg=Math.max(0,Math.min(11,deg))}
    if(b===7&&i===4)deg=near(deg,[0]);
    bar.push({d:deg,len:pat[i]})}
   bars.push(bar)}
  return bars}
 const midi=(s,deg,oct)=>s.root+12*oct+12*Math.floor(deg/7)+s.mode[((deg%7)+7)%7];
 const hz=m=>440*Math.pow(2,(m-69)/12);
 function note(dest,t,f,dur,type,v,o={}){
  const g=ac.createGain(),a=o.a||.01,rel=o.r||.12;let src;
  src=ac.createOscillator();src.type=type;src.frequency.value=f;
  if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.2;lg.gain.value=f*.012;l.connect(lg).connect(src.frequency);l.start(t);l.stop(t+dur+rel+.05)}
  let out=src;if(o.lp){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(o.lp,t);if(o.sweep)fl.frequency.linearRampToValueAtTime(o.sweep,t+dur);fl.Q.value=o.q||1;src.connect(fl);out=fl}
  out.connect(g);g.connect(dest);if(o.send)g.connect(o.send);
  g.gain.setValueAtTime(0.0001,t);
  if(o.decay){g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+o.decay)}
  else{g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,dur-.02));g.gain.linearRampToValueAtTime(0.0001,t+dur+rel)}
  src.start(t);src.stop(t+dur+rel+(o.decay||0)+.05)}
 function inst(dest,send,t,f,dur,kind,v){
  if(kind==='pluck')return note(dest,t,f,dur,'triangle',v,{decay:Math.min(.9,dur+.3),send});
  if(kind==='flute')return note(dest,t,f,dur,'sine',v,{a:.06,r:.18,vib:1,send});
  if(kind==='bell'){note(dest,t,f,dur,'sine',v,{decay:1.4,send});return note(dest,t,f*2.01,dur,'sine',v*.35,{decay:.5,send})}
  if(kind==='reed')return note(dest,t,f,dur,'square',v*.55,{a:.02,r:.08,lp:1600,send});
  if(kind==='wobble')return note(dest,t,f,dur,'sawtooth',v*.6,{a:.02,r:.1,lp:500,sweep:1800,q:6,send});
  return note(dest,t,f,dur,'triangle',v,{send})}
 function drum(dest,t,kind){
  if(kind==='kick'){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(dest);o.start(t);o.stop(t+.22);return}
  const n=ac.createBufferSource();n.buffer=noiseBuf;const f=ac.createBiquadFilter(),g=ac.createGain();
  if(kind==='hat'){f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.05)}
  else{f.type='bandpass';f.frequency.value=1800;g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.14)}
  n.connect(f).connect(g).connect(dest);n.start(t);n.stop(t+.2)}
 let cur=null,curName='',step=0,nextT=0,timer=0;
 function sched(tr,i,t){
  const s=tr.s,bar=Math.floor(i/8)%8,st=i%8,sp=60/s.bpm/2,c=s.prog[bar],dest=tr.bus,send=s.dly?tr.send:null;
  const n=tr.mel[bar][st];if(n)inst(dest,send,t,hz(midi(s,n.d,s.lead==='reed'||s.lead==='wobble'?1:1)),n.len*sp*.95,s.lead,.2);
  const ch=[c,c+2,c+4].map(d=>hz(midi(s,d,0)));
  if(s.acc==='arp'){const k=[0,1,2,1][st%4];note(dest,t,ch[k],sp*.9,'sine',.06,{decay:sp*1.6,send})}
  if(s.acc==='sparkle'&&st%2===0){note(dest,t,ch[[0,1,2,1][(st/2)%4]]*2,sp,'sine',.045,{decay:.6,send})}
  if(s.acc==='pad'&&st===0){ch.forEach(f=>note(dest,t,f,sp*7.5,'triangle',.035,{a:.4,r:.6}))}
  const bf=hz(midi(s,c,-1));
  if(s.bass==='root'&&(st===0||st===4))note(dest,t,bf,sp*1.8,'triangle',.2,{r:.08});
  if(s.bass==='long'&&st===0)note(dest,t,bf,sp*7,'sine',.18,{a:.1,r:.4});
  if(s.bass==='eighth')note(dest,t,st%4===3?bf*1.5:bf,sp*.8,'triangle',.18,{r:.04,lp:900});
  if(s.bass==='bounce'&&st%2===0)note(dest,t,st%4===2?bf*1.5:bf,sp*.6,'triangle',.2,{r:.03});
  if(s.drums==='light'){if(st===0||st===4)drum(dest,t,'kick');if(st===2||st===6)drum(dest,t,'hat')}
  if(s.drums==='drive'){if(st===0||st===3||st===4)drum(dest,t,'kick');if(st===2||st===6)drum(dest,t,'snare');if(st%2)drum(dest,t,'hat')}
 }
 function pumpMusic(){if(!cur||!ac||ac.state!=='running')return;const sp=60/cur.s.bpm/2;
  if(nextT<ac.currentTime)nextT=ac.currentTime+.05;
  while(nextT<ac.currentTime+.3){try{sched(cur,step,nextT)}catch(e){if(!pumpMusic.err){pumpMusic.err=1;console.error(e)}}nextT+=sp;step++}}
 const songFor=z=>z==='heart'?(S&&S.won?'victory':'heart'):SONGS[z]?z:'village';
 function play(z){prefetch(z);
  const name=songFor(z);if(!ctx()||name===curName)return;curName=name;
  if(cur){const old=cur;old.bus.gain.setTargetAtTime(0,ac.currentTime,.4);setTimeout(()=>{try{old.bus.disconnect()}catch(e){}},2500)}
  const s=SONGS[name];const bus=ac.createGain();bus.gain.value=0;bus.connect(musicBus);bus.gain.setTargetAtTime(1,ac.currentTime+.3,.5);
  const send=ac.createGain();send.gain.value=s.dly;send.connect(delay);delay.delayTime.setValueAtTime(60/s.bpm*.75,ac.currentTime);
  cur={s,bus,send,mel:s.mel||(s.mel=compose(s))};step=0;nextT=ac.currentTime+.2;
  if(!timer)timer=setInterval(pumpMusic,60);}
 let ducked=false;
 function musicLevel(){if(!ac)return;const v=musicOn()?(ducked?.1:.32):0;musicBus.gain.setTargetAtTime(v,ac.currentTime,.25)}
 // ---------- voices
 const SS=window.speechSynthesis,canSpeak=!!(SS&&window.SpeechSynthesisUtterance);
 const PROF={
  quiz:{p:1,r:.95,g:'f',pref:['Samantha','Ava','Allison','Google US English','Microsoft Aria','Microsoft Jenny','Microsoft Zira']},
  oona:{p:.95,r:.95,g:'f',pref:['Moira','Karen','Fiona','Microsoft Sonia']},
  rowan:{p:.72,r:.86,g:'m',pref:['Daniel','Arthur','Oliver','Google UK English Male','Microsoft George']},
  tull:{p:.85,r:.92,g:'m',pref:['Rishi','Aaron','Lee','Tom','Microsoft Guy']},
  ziva:{p:1.25,r:1.02,g:'f',pref:['Tessa','Veena','Zoe','Google UK English Female','Microsoft Libby']},
  brann:{p:.8,r:.92,g:'m',pref:['Gordon','Lee','Microsoft Ryan','Google UK English Male']},
  wren:{p:1.12,r:.95,g:'f',pref:['Kate','Serena','Martha','Catherine','Karen','Microsoft Natasha']},
  tock:{p:1,r:.84,g:'m',pref:['Alex','Evan','Nathan','Tom','Microsoft David']},
  flick:{p:1.75,r:1.06,g:'f',pref:['Samantha','Ava']},
  pip:{p:1.3,r:1.04,g:'m'},bram:{p:.8,r:.95,g:'m'},juno:{p:1.38,r:1.08,g:'f'},gus:{p:.7,r:.95,g:'m'},ash:{p:1.15,r:1.05,g:'m'},ferd:{p:.62,r:.82,g:'m'},lumi:{p:1.4,r:.98,g:'f'},
  murk:{p:.82,r:1,g:'m',share:1,pref:['Arthur','Daniel','Oliver','Gordon','Aaron','Google UK English Male','Microsoft Ryan','Microsoft George']},boss:{p:.74,r:.9,g:'m',share:1,pref:['Gordon','Arthur','Daniel','Aaron','Lee','Microsoft Ryan','Microsoft George','Google UK English Male']}};
 const ORDERV=['quiz','oona','rowan','tull','ziva','brann','wren','tock','flick','pip','bram','juno','gus','ash','ferd','lumi','murk','boss'];
 const FEM=/samantha|karen|moira|tessa|victoria|allison|ava|susan|zoe|fiona|veena|serena|kate|martha|catherine|nicky|joelle|flo|sandy|shelley|grandma|female|zira|aria|jenny|libby|sonia|natasha|hazel|susan|emma|olivia|amy|salli|kimberly|joanna/i;
 const MAL=/daniel|alex|tom|oliver|rishi|aaron|arthur|gordon|lee|fred|evan|nathan|reed|rocko|eddy|grandpa|male|david|mark|guy|ryan|george|william|james|brian|matthew|joey|justin|ralph/i;
 const NOVEL=/fred|ralph|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|kathy|eloquence|pipe organ/i;
 let VMAP={};
 function pickVoices(){
  if(!canSpeak)return;let vs=SS.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang)&&!NOVEL.test(v.name));if(!vs.length)return;
  const seen=new Set();vs=vs.filter(v=>!seen.has(v.name)&&seen.add(v.name));
  const qual=v=>/premium/i.test(v.name+' '+v.voiceURI)?2:/enhanced|neural|natural/i.test(v.name+' '+v.voiceURI)?1:0;
  vs.sort((a,b)=>(qual(b)-qual(a))||(b.localService-a.localService)||((/en[-_]US/i.test(b.lang))-(/en[-_]US/i.test(a.lang))));
  const best=qual(vs[0]);
  const used=new Map();const g=v=>FEM.test(v.name)&&!/male/i.test(v.name.replace(/female/i,''))?'f':MAL.test(v.name)?'m':'u';
  VMAP={};
  for(const id of ORDERV){const pr=PROF[id];let v=null;
   for(const p of pr.pref||[]){const c=vs.find(x=>x.name.toLowerCase().startsWith(p.toLowerCase())&&(pr.share||!used.has(x.name)));if(c){v=c;break}}
   const min=k=>{const c=vs.filter(k);if(!c.length)return null;return c.reduce((a,b)=>(used.get(a.name)||0)<=(used.get(b.name)||0)?a:b)};
   if(!v&&best)v=min(x=>qual(x)===best&&g(x)===pr.g)||min(x=>qual(x)===best);
   if(!v)v=min(x=>g(x)===pr.g)||min(x=>g(x)==='u')||min(()=>true);
   VMAP[id]=v;used.set(v.name,(used.get(v.name)||0)+1)}
 }
 if(canSpeak){pickVoices();try{SS.addEventListener('voiceschanged',pickVoices)}catch(e){SS.onvoiceschanged=pickVoices}}
 const SYM=new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Fe Cu Zn Ag Pb Br I U Th Xe Se Mn Ba Cr Co Ni Sn Au Hg Ra Rn Pa Sr Cs Kr Ga'.split(' '));
 const SUBD='₀₁₂₃₄₅₆₇₈₉',SUPD='⁰¹²³⁴⁵⁶⁷⁸⁹';
 function sayFormula(tok){
  if(/^(OK|NO|SO|ON|HI)$/.test(tok))return tok;
  const m=tok.match(/^(\d*)((?:[A-Z][a-z]?[₀-₉]*)+)([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]?)$/);if(!m)return tok;
  const parts=m[2].match(/[A-Z][a-z]?[₀-₉]*/g);
  if(!parts.every(p=>SYM.has(p.replace(/[₀-₉]/g,''))))return tok;
  const hasSub=/[₀-₉]/.test(m[2]),hasChg=!!m[3];if(!hasSub&&!hasChg&&parts.length<2)return tok;
  let out=(m[1]?m[1]+' ':'')+parts.map(p=>{const sy=p.replace(/[₀-₉]/g,''),n=p.slice(sy.length).split('').map(c=>SUBD.indexOf(c)).join('');return sy.split('').join(' ').toUpperCase()+(n?' '+n:'')}).join(' ');
  if(hasChg){const n=m[3].replace(/[⁺⁻]/g,'').split('').map(c=>SUPD.indexOf(c)).join('');out+=' '+(n?n+' ':'')+(m[3].includes('⁻')?'minus':'plus')}
  return out}
 const SPHR=[['PV = nRT','P V equals n R T'],['E = hν','E equals h nu'],['c = λν','c equals lambda nu'],['E = hc/λ','E equals h c over lambda'],['q = m c ΔT','q equals m c delta T'],['A = εbc','A equals epsilon b c'],
  ['ΔG = ΔH − TΔS','delta G equals delta H minus T delta S'],['ΔG° = −RT ln K','delta G naught equals minus R T times the natural log of K'],['ΔG° = −nFE°','delta G naught equals minus n F E naught'],['e^(−Ea/RT)','e to the power minus E A over R T'],['t½','t one half'],['mol ÷ L','moles divided by liters'],['Ag⁺/Ag','silver ion to silver'],['Cu²⁺/Cu','copper ion to copper'],
  ['M₁V₁ = M₂V₂','M 1 V 1 equals M 2 V 2'],['P₁V₁ = P₂V₂','P 1 V 1 equals P 2 V 2'],['V₁/T₁ = V₂/T₂','V 1 over T 1 equals V 2 over T 2'],['L·atm/(mol·K)','liter atmospheres per mole kelvin'],['J/(g·°C)','joules per gram degree Celsius'],['J·s','joule seconds'],
  ['m/s','meters per second'],['M/s','molar per second'],['M⁻² s⁻¹','per molar squared per second'],['M⁻¹ s⁻¹','per molar per second'],['M s⁻¹','molar per second'],['s⁻¹','per second'],['kJ/mol','kilojoules per mole'],['MJ/mol','megajoules per mole'],['J/K','joules per kelvin'],['kJ/K','kilojoules per kelvin'],
  ['g/L','grams per liter'],['g/mL','grams per milliliter'],['L/mol','liters per mole'],['[A]₀','the starting concentration of A'],['VSEPR','vesper'],['Hund’s','Hunds'],['nylon-6,6','nylon six six'],['Nylon-6,6','Nylon six six'],['q₁q₂ ÷ r²','q 1 q 2 divided by r squared']];
 const ABBR={pKa:'P K A',Ka:'K A',Kb:'K B',Kw:'K W',Ksp:'K S P',Kc:'K C',Kp:'K P',pOH:'P O H',DP:'D P',HDPE:'H D P E',LDPE:'L D P E',PES:'P E S',PET:'P E T',STP:'S T P',Tg:'T G',ln:'the natural log of',Ea:'E A',Hz:'hertz',AP:'A P'};
 const INAME={Cl:'chlorine',Ga:'gallium',U:'uranium',Th:'thorium',Pa:'protactinium',C:'carbon',N:'nitrogen',B:'boron',I:'iodine',Br:'bromine',Cu:'copper',Mg:'magnesium',Ne:'neon'};
 const UNIT={mL:'milliliters',L:'liters',atm:'atmospheres',K:'kelvin',kJ:'kilojoules',J:'joules',M:'molar',mM:'millimolar',V:'volts',u:'atomic mass units',g:'grams',mol:'moles',min:'minutes',s:'seconds',A:'amps',nm:'nanometers',C:'coulombs',days:'days'};
 const sup2d=x=>x.split('').map(c=>SUPD.indexOf(c)).join('');
 function clean(t){
  t=String(t).replace(/<[^>]*>/g,' ').replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D\u20E3●]/gu,' ').replace(/^\s*[,.]\s*/,'');
  for(const [a,b] of SPHR)t=t.split(a).join(' '+b+' ');
  t=t.replace(/(\d)\.(?=\)|\s+[a-z(])/g,'$1').replace(/=\s*\?/g,' equals what?').replace(/\blog\(/g,'log of (').replace(/\bHA\b/g,'H A').replace(/(\d)\/\s*/g,'$1 over ').replace(/(\d\.\d+) A\b/g,'$1 amps');
  if(/\bMw\b/.test(t))t=t.replace(/\bM([nw])\b/g,'M $1');
  t=t.replace(/\b(pKa|Ka|Kb|Kw|Ksp|Kc|Kp|pOH|DP|HDPE|LDPE|PES|PET|STP|Tg|ln|Ea|Hz|AP)\b/g,m=>ABBR[m]);
  t=t.replace(/\[(He|Ne|Ar|Kr)\]/g,(m,a)=>'the '+{He:'helium',Ne:'neon',Ar:'argon',Kr:'krypton'}[a]+' core');
  t=t.replace(/\bsp([²³])(d?)([²]?)|\bsp\b/g,(m,a,d,b)=>'S P'+(a?' '+sup2d(a):'')+(d?' D':'')+(b?' '+sup2d(b):''));
  t=t.replace(/\b(\d)([spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(m,n,l,e)=>n+' '+l.toUpperCase()+' '+sup2d(e)).replace(/\b(\d)([spdf])\b/g,(m,n,l)=>n+' '+l.toUpperCase());
  t=t.replace(/\b([A-Z][a-z]?)-(\d{1,3})\b/g,(m,e,n)=>INAME[e]?INAME[e]+' '+n:m);
  t=t.replace(/10([⁻]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(m,mi,e)=>'10 to the '+(mi?'minus ':'')+sup2d(e));
  t=t.replace(/([A-Za-z])–([A-Z])/g,'$1 $2').replace(/\bk\[/g,'k times [');
  t=t.replace(/\]([²³]?)\[/g,']$1 times [').replace(/\[([^\]]+)\]([²³]?)/g,(m,a,p)=>' the concentration of '+a+(p==='²'?' squared':p==='³'?' cubed':'')+' ');
  t=t.replace(/([A-Za-z₀-₉⁺⁻)])\((aq|s|l|g)\)/g,(m,a,b)=>a+' '+{aq:'aqueous',s:'solid',l:'liquid',g:'gas'}[b]);
  t=t.replace(/°C/g,' degrees Celsius').replace(/(\d)°/g,'$1 degrees').replace(/([A-Za-zΔ])°/g,'$1 naught')
   .replace(/Δ/g,' delta ').replace(/λ/g,' lambda ').replace(/ν/g,' nu ').replace(/ε/g,' epsilon ').replace(/√/g,' the square root of ').replace(/½/g,' half').replace(/⇌/g,' is in equilibrium with ').replace(/•/g,' dot ');
  t=t.replace(/g\/mol/g,'grams per mole').replace(/\bpH\b/g,'P H')
   .replace(/(\d) (mL|L|atm|K|kJ|J|M|mM|V|u|g|mol|min|s|nm|C)(?![A-Za-z₀-₉⁺⁻(]| \d)/g,(m,n,u)=>n+' '+UNIT[u]);
  t=t.replace(/→/g,' makes ').replace(/×/g,' times ').replace(/÷/g,' divided by ').replace(/(\d) = /g,'$1 equals ').replace(/ = /g,' equals ').replace(/−(?=[\d(a-zA-Z√])/g,'minus ').replace(/\+(?=\d)/g,'plus ').replace(/\(\+\)/g,'(plus)').replace(/\(−\)/g,'(minus)').replace(/ − /g,' minus ').replace(/[−–—]/g,', ');
  t=t.replace(/(\S)\/(\S)/g,'$1 over $2');
  t=t.replace(/([A-Za-z₀-₉])=([A-Z][a-z]?) (?:double )?bond/g,'$1 $2 double bond').replace(/([A-Za-z₀-₉])=([A-Z])/g,'$1 double bond $2');
  t=t.replace(/\d*[A-Z][A-Za-z₀-₉]*[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]?/g,sayFormula);
  t=t.replace(/\b(Ne|Na|Mg|Al|Si|Cl|Ar|Ca|Fe|Cu|Zn|Ag|Pb|Br|Th|Xe|Se|Mn|Ba|Cr|Co|Ni|Sn|Au|Hg|Ra|Rn|Pa|Sr|Cs|Kr|Ga|Li)\b/g,m=>m[0]+' '+m[1].toUpperCase());
  t=t.replace(/([A-Za-z])⁻/g,'$1 minus').replace(/([A-Za-z])⁺/g,'$1 plus').replace(/([₀-₉]+)/g,m=>' '+m.split('').map(c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('')+' ');
  t=t.replace(/ \+ /g,' plus ').replace(/[²]/g,' squared').replace(/ ,/g,',').replace(/\s+/g,' ').trim();
  return t}
 // ---------- recorded voice clips (natural voices made ahead of time), device speech as backup
 let VIDX=null,vidxP=null,idxDone=false,idxWait=0;const PACKS={},DEC=new Map();
 const vbase=()=>{try{return new URL('voice/',document.baseURI).href}catch(e){return 'voice/'}};
 function loadIdx(){if(vidxP)return vidxP;if(typeof fetch!=='function'){idxDone=true;return vidxP=Promise.resolve(null)}vidxP=fetch(vbase()+'index.json').then(r=>r.ok?r.json():null).then(j=>{VIDX=j;idxDone=true;return j}).catch(()=>{idxDone=true;return null});return vidxP}
 function loadPack(n){if(!PACKS[n])PACKS[n]=fetch(vbase()+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete PACKS[n];return null});return PACKS[n]}
 const vkey=(id,t)=>id+'|'+t.toLowerCase().replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
 function clipOf(it){if(!VIDX)return null;return VIDX.c[vkey(it.id,it.text)]||null}
 function decodeClip(c){const k=c.join(',');if(DEC.has(k))return DEC.get(k);
  const pr=loadPack(VIDX.p[c[0]]).then(buf=>{if(!buf||!ac)return null;const sl=buf.slice(c[1],c[1]+c[2]);
   return new Promise(res=>{let d=false;const ok=b=>{if(!d){d=true;res(b)}},no=()=>{if(!d){d=true;res(null)}};try{const r=ac.decodeAudioData(sl,ok,no);if(r&&r.then)r.then(ok,no)}catch(e){no()}})});
  DEC.set(k,pr);if(DEC.size>80)DEC.delete(DEC.keys().next().value);return pr}
 function prefetch(z){loadIdx().then(j=>{if(!j)return;const L=typeof VZP==='function'?VZP():'';const n=j.z&&(j.z[L+z]||j.z[z]);(n||[]).forEach(loadPack)})}
 const DEVP={quiz:[1,1],flick:[1.12,1],murk:[.92,1],boss:[.86,.95]};
 let Q=[],speaking=null,gen=0,cancelAt=0,pumpT=0,wd=0,src=null;
 function hush(){Q.length=0;gen++;if(src){try{src.onended=null;src.stop()}catch(e){}src=null}
  if(speaking||(canSpeak&&(SS.speaking||SS.pending))){speaking=null;try{SS.cancel()}catch(e){}cancelAt=performance.now()}speaking=null;clearTimeout(wd);clearTimeout(pumpT);pumpT=0;duck(false)}
 function duck(on){if(ducked!==on){ducked=on;musicLevel()}}
 function items(who,text){const id=PROF[who]?who:'quiz';const parts=Array.isArray(text)?text:[text];const out=[];
  for(const p of parts){if(p&&p.opt){const t=clean(p.opt).replace(/[.!?]+$/,'');if(t)out.push({id,text:t+'.',opt:1});continue}
   for(const s of (clean(p).match(/(?:[^.!?]|[.!?]+(?!["”’)]*(?:\s|$)))+[.!?]*["”’)]*\s*/g)||[]).map(s=>s.trim()))if(/[a-z0-9]/i.test(s))out.push({id,text:s})}
  return out}
 function speak(who,text,mode){
  if(!voiceOn()||!text)return;
  const its=items(who,text);if(!its.length)return;
  if(window.__voLog)its.forEach(i=>window.__voLog(i));
  if(mode==='replace'||(mode==='replaceQuiz'&&[speaking,...Q].filter(Boolean).every(x=>x.id==='quiz')))hush();
  else if(mode==='next')Q.length=0;
  Q.push(...its);pump()}
 function pump(){
  if(speaking||pumpT)return;if(!Q.length){duck(false);return}
  const wait=80-(performance.now()-cancelAt);if(wait>0){pumpT=setTimeout(()=>{pumpT=0;pump()},wait);return}
  if(!idxDone&&ac&&ac.state==='running'&&idxWait<15){idxWait++;loadIdx();pumpT=setTimeout(()=>{pumpT=0;pump()},200);return}
  const it=Q.shift();speaking=it;const my=gen;let done=false;duck(true);
  const fin=gap=>{if(done)return;done=true;clearTimeout(wd);src=null;if(my!==gen)return;
   const go=()=>{if(my!==gen)return;speaking=null;pump()};if(gap)pumpT=setTimeout(()=>{pumpT=0;go()},gap);else go()};
  const device=()=>{if(my!==gen||done)return;if(!canSpeak){fin(0);return}
   const u=new SpeechSynthesisUtterance(it.text);const v=VMAP[it.id];if(v){u.voice=v;u.lang=v.lang}else u.lang='en-US';
   const dp=DEVP[it.id]||[1,1];u.pitch=dp[0];u.rate=dp[1];u.volume=1;
   u.onend=()=>fin(0);u.onerror=()=>fin(0);clearTimeout(wd);wd=setTimeout(()=>fin(0),2500+it.text.length*120);
   try{SS.speak(u)}catch(e){fin(0)}};
  const c=ac&&ac.state==='running'?clipOf(it):null;
  if(!c){device();return}
  wd=setTimeout(device,4000);
  decodeClip(c).then(b=>{if(my!==gen||done)return;clearTimeout(wd);if(!b||!ac){device();return}
   try{const s=ac.createBufferSource();s.buffer=b;s.connect(voiceBus);src=s;
    s.onended=()=>fin(it.opt?140:/[,:;]$/.test(it.text)?60:220);s.start();
    wd=setTimeout(()=>fin(0),b.duration*1000+1500);
    const nx=Q[0]&&clipOf(Q[0]);if(nx)decodeClip(nx)}catch(e){device()}})}
 // ---------- unlock (must run inside a tap on iPhone)
 function unlock(){
  const c=ctx();if(c&&c.state!=='running'){try{c.resume()}catch(e){}}
  if(c&&!unlocked){try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(e){}}
  if(canSpeak&&!unlocked){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS.speak(u)}catch(e){}}
  unlocked=true;musicLevel();loadIdx()}
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden){hush();try{ac.suspend()}catch(e){}}else if(started){try{ac.resume()}catch(e){}}});
 // ---------- read new text that appears in puzzles and battles
 const last=new WeakMap();let modalWho='quiz';
 // Challenges and battles say only a few words: the first short sentence, never the whole screen, and any new
 // screen or button tap stops what was playing. Little Keeper players can't read yet, so they still hear everything.
 const isPre=()=>typeof LEVEL!=='undefined'&&LEVEL==='pre';
 const nwords=s=>String(s).trim().split(/\s+/).filter(Boolean).length;
 function first(t,max){const s=((String(t).replace(/<[^>]*>/g,' ').trim().match(/^(?:[^.!?]|[.!?]+(?!["”’)]*(?:\s|$)))+[.!?]*["”’)]*/)||[''])[0]).trim();if(!s||!/[a-z0-9]/i.test(s))return '';if(nwords(clean(s))<=max)return s;
  const c=s.split(':')[0].trim();return c!==s&&/[a-z]/i.test(c)&&nwords(clean(c))<=6?c+'.':''}
 let cueAt=-1e9;   // a feedback cue said in the same tap as a new screen finishes first, then the new screen's words follow
 const toolsUp=()=>{const t=document.getElementById('tools');return !!(t&&!t.hidden)};
 function cue(who,text,max){if(toolsUp())return;cueAt=performance.now();if(isPre())return speak(who,text,'replace');const s=first(text,max||10);if(s)speak(who,s,'replace');else hush()}
 const tkMode=()=>performance.now()-cueAt<400?'next':'replace';
 function scan(){
  const sh=document.getElementById('sheet');if(!sh||document.getElementById('modal').hidden)return;const mute=toolsUp(),say=mute?()=>{}:speak,quiet=mute?()=>{}:hush;
  const tk=sh.querySelector('#tk');
  if(tk&&last.get(tk)!==tk.textContent){last.set(tk,tk.textContent);const sm=tk.querySelector('small');const main=tk.textContent.slice(0,tk.textContent.length-(sm?sm.textContent.length:0));
   const s=isPre()?main+(sm?'. '+sm.textContent:''):first(main,12);if(s)say(modalWho,s,tkMode());else if(tkMode()==='replace')quiet()}
  sh.querySelectorAll('.q').forEach(q=>{if(last.get(q))return;last.set(q,1);
   if(isPre()){const opts=[...q.parentNode.querySelectorAll('.opt')].map(o=>o.textContent);
    say('quiz',[q.textContent,...(opts.length>1?['Is it:',...opts.slice(0,-1).map(o=>({opt:o})),'Or:',{opt:opts[opts.length-1]}]:[])],'replace');return}
   say('quiz',nwords(clean(q.textContent))<=14?q.textContent:'Pick the answer.','replace')});
  sh.querySelectorAll('.why').forEach(w=>{if(last.get(w))return;last.set(w,1);cue('quiz',w.textContent,8)});
 }
 try{document.getElementById('modal').addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('button,.opt,[data-m],[data-z]'))hush()},true)}catch(e){}
 try{new MutationObserver(scan).observe(document.getElementById('modal'),{childList:true,subtree:true,characterData:true})}catch(e){}
 setTimeout(loadIdx,0);
 return{ctx,sfxOut,unlock,play,hush,speak,cue,first,clean,musicLevel,
  set who(w){modalWho=w},get who(){return modalWho},
  zone(z){if(started)play(z);prefetch(z)},prefetch,items,vkey,loadIdx,get idx(){return VIDX},
  canSpeak,get voices(){return VMAP}}
})();
