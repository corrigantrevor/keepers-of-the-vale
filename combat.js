// ===== Combat: chemistry moves, typed foes, roaming monsters =====
// Each foe has chemistry tags. Each move reacts with those tags the way the real chemistry does,
// so knowing the chemistry is how you win fights fast.
const MOVES=[
 {id:'strike',ic:'⚔️',n:'Strike',cost:0,base:2,col:'#ffffff',tip:'Free. Gives back 1 spark.'},
 {id:'spark',ic:'✨',n:'Heat Spark',cost:1,base:3,col:'#ffd24a',tip:'Heat. Melts frozen things.'},
 {id:'proton',ic:'⊕',n:'Proton Bolt',cost:1,base:3,col:'#ff6a5a',un:'village',tip:'A + charge.'},
 {id:'electron',ic:'⊖',n:'Electron Bolt',cost:1,base:3,col:'#5aa0ff',un:'village',tip:'A − charge.'},
 {id:'water',ic:'💧',n:'Water Splash',cost:1,base:3,col:'#4ab0ff',un:'woods',tip:'Water.'},
 {id:'frost',ic:'❄️',n:'Frost',cost:1,base:2,col:'#bfefff',un:'lake',tip:'Cools. The foe skips a turn.'},
 {id:'shield',ic:'🛡️',n:'Bond Shield',cost:1,base:0,col:'#c99bff',un:'caves',tip:'Blocks every hit this turn.'},
 {id:'oxygen',ic:'🔥',n:'Oxygen Burst',cost:2,base:4,col:'#ff8a3a',un:'ember',tip:'Oxygen. Burns fuels.'},
 {id:'acid',ic:'🍋',n:'Acid Splash',cost:1,base:3,col:'#e6e05a',un:'marsh',tip:'An acid.'},
 {id:'base',ic:'🧼',n:'Base Splash',cost:1,base:3,col:'#8fd3ff',un:'marsh',tip:'A base.'},
 {id:'mole',ic:'🌟',n:'Mole Swarm',cost:3,base:3,col:'#f2c230',un:'sky',aoe:true,tip:'Hits every foe.'}
];
const MOVE_OF={};MOVES.forEach(m=>MOVE_OF[m.id]=m);
// [move, tag] -> [multiplier, line]. A multiplier below 0 heals the foe.
const NOREACT='No effect! Noble gases don’t react.';
const EFX={
 'spark:ice':[2,'Super effective! Heat melts frozen solids.'],
 'spark:fire':[0,'No effect! Fire loves heat.'],
 'proton:anion':[2,'Super effective! Opposite charges attract.'],
 'proton:cation':[0,'No effect! Like charges push apart.'],
 'electron:cation':[2,'Super effective! Opposite charges attract.'],
 'electron:anion':[0,'No effect! Like charges push apart.'],
 'water:alkali':[2,'Super effective! Alkali metals burst when they touch water.'],
 'water:fire':[2,'Super effective! Water puts out fire.'],
 'water:ice':[.5,'Not very effective. The water just freezes on.'],
 'water:noble':[0,NOREACT],
 'frost:gas':[2,'Super effective! Cold turns a gas into a liquid.'],
 'frost:fire':[2,'Super effective! Cold takes away the heat.'],
 'frost:ice':[0,'No effect! Ice loves the cold.'],
 'oxygen:fuel':[2,'Super effective! Fuel plus oxygen burns.'],
 'oxygen:fire':[-1,'Oops! Oxygen feeds the fire.'],
 'oxygen:noble':[0,NOREACT],
 'acid:base':[2,'Super effective! An acid and a base cancel out.'],
 'acid:acid':[.5,'Not very effective. Acid on acid does little.'],
 'acid:noble':[0,NOREACT],
 'base:acid':[2,'Super effective! An acid and a base cancel out.'],
 'base:base':[.5,'Not very effective. Base on base does little.'],
 'base:noble':[0,NOREACT]
};
// foes: sh = shape, lb = what the foe is at [grade school, high school, college]
const FOES={
 pup:{n:'Goo Pup',sh:'blob',col:'#8a78b0',tags:[],lb:['Muddle goo','Muddle goo','Muddle goo']},
 murk:{n:'Murkling',sh:'blob',col:'#6d5a8a',tags:[],lb:['Muddle goo','Muddle goo','Muddle goo']},
 ice:{n:'Frost Lump',sh:'crystal',col:'#bfe8ff',tags:['ice'],lb:['Ice, frozen water','H₂O(s)','CO₂(s)']},
 plus:{n:'Plus Mote',sh:'orb',col:'#ff8a7a',tags:['cation'],sign:'+',lb:['A positive ion (+)','Na⁺','Fe³⁺']},
 minus:{n:'Minus Mote',sh:'orb',col:'#7ab0ff',tags:['anion'],sign:'−',lb:['A negative ion (−)','Cl⁻','SO₄²⁻']},
 imp:{n:'Fizzy Imp',sh:'imp',col:'#cdbdf0',tags:['alkali'],lb:['Sodium (Na), an alkali metal','Na','K']},
 ghost:{n:'Glow Ghost',sh:'cloud',col:'#ff9a66',tags:['noble','gas'],lb:['Neon (Ne), a noble gas','Ar','Xe']},
 wisp:{n:'Swamp Wisp',sh:'cloud',col:'#a6dc72',tags:['fuel','gas'],lb:['Methane (CH₄), a fuel gas','CH₄','C₃H₈']},
 flame:{n:'Flame Imp',sh:'flame',col:'#ff8a2a',tags:['fire'],lb:['Fire','Fire','Fire']},
 sour:{n:'Sour Sprite',sh:'drop',col:'#e3dc4e',tags:['acid'],lb:['Vinegar, an acid','HCl','HNO₃']},
 suds:{n:'Suds Slime',sh:'drop',col:'#93d6ff',tags:['base'],lb:['Soap, a base','NaOH','Ca(OH)₂']},
 sugar:{n:'Sugar Golem',sh:'crystal',col:'#fff1dc',tags:['fuel'],lb:['Sugar, a fuel','C₁₂H₂₂O₁₁','C₆H₁₂O₆']},
 stink:{n:'Stink Puff',sh:'cloud',col:'#d8cc86',tags:['base','gas'],lb:['Ammonia gas, a base','NH₃','CH₃NH₂']}
};
const POOL={village:['pup','ice'],woods:['pup','plus','minus','ice'],lake:['imp','ghost','plus','minus'],caves:['wisp','ghost','ice','imp'],
 ember:['flame','wisp','imp','minus'],marsh:['sour','suds','sugar','flame'],sky:['stink','sour','suds','wisp','ghost']};
const ALLFOES=Object.keys(FOES).filter(k=>k!=='murk'&&k!=='pup');
// forms the Muddle takes in the final fight
const FORMS=[{tags:['acid'],lb:['an acid','HCl','HClO₄'],col:'#b8b23a'},{tags:['fuel','gas'],lb:['a fuel gas','CH₄','C₄H₁₀'],col:'#6f9a3a'},
 {tags:['alkali'],lb:['an alkali metal','K','Cs'],col:'#8f7fbf'},{tags:['fire'],lb:['fire','fire','fire'],col:'#c2562a'},
 {tags:['base'],lb:['a base','KOH','NH₃'],col:'#3f86b0'},{tags:['cation'],lb:['a positive ion','Al³⁺','Cr³⁺'],col:'#b04a4a'},
 {tags:['ice'],lb:['frozen solid','H₂O(s)','CO₂(s)'],col:'#7fb7d0'}];
const lvIx=()=>LEVEL==='col'?2:LEVEL==='hs'?1:0;
const hasMove=m=>!m.un||DEPTH()>0||!!S.done[m.un];
const myMoves=()=>MOVES.filter(hasMove);
function moveUnlockedBy(z){return MOVES.filter(m=>m.un===z)}
function effect(m,tags){let mult=1,line='',best=0;
 for(const t of tags){const e=EFX[m.id+':'+t];if(!e)continue;if(e[0]<0){return[-1,e[1]]}mult*=e[0];const w=Math.abs(Math.log2(e[0]||1/16));if(w>=best){best=w;line=e[1]}}
 return[mult,line]}

// ---------- foe art (canvas)
function foeArt(g,cx,by,s,t,f,col){
 col=col||f.col;const r=s*.3;const y=by-r*1.05;const bob=Math.sin(t*3+cx*.01)*s*.03;
 g.fillStyle='rgba(0,0,0,.22)';elp(g,cx,by-s*.04,r*1.05,s*.08);
 const eyes=(ey,sc)=>{const bl=Math.sin(t*1.7+cx)>.97?.15:1;g.fillStyle='#fff';elp(g,cx-r*.33*sc,ey,r*.2*sc,r*.24*sc*bl);elp(g,cx+r*.33*sc,ey,r*.2*sc,r*.24*sc*bl);
  g.fillStyle='#1a1028';circ(g,cx-r*.3*sc,ey+r*.05*sc,r*.09*sc*bl);circ(g,cx+r*.36*sc,ey+r*.05*sc,r*.09*sc*bl);
  g.strokeStyle='#1a1028';g.lineWidth=Math.max(1.5,s*.025);g.beginPath();g.moveTo(cx-r*.5*sc,ey-r*.32*sc);g.lineTo(cx-r*.15*sc,ey-r*.2*sc);g.moveTo(cx+r*.5*sc,ey-r*.32*sc);g.lineTo(cx+r*.15*sc,ey-r*.2*sc);g.stroke()};
 if(f.sh==='blob'){murk(g,cx,by,s,t,col,false);return}
 if(f.sh==='cloud'){g.globalAlpha=.88;g.fillStyle=col;const yy=y+bob;for(const [dx,dy,rr] of [[-.55,.15,.5],[.55,.15,.5],[0,-.2,.65],[-.25,.35,.5],[.3,.35,.5]])circ(g,cx+dx*r,yy+dy*r,rr*r);
  g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.3)';elp(g,cx-r*.25,yy-r*.45,r*.3,r*.15);eyes(yy,1);return}
 if(f.sh==='drop'){const yy=y+bob;g.fillStyle=col;g.beginPath();g.moveTo(cx,yy-r*1.25);g.bezierCurveTo(cx+r*.4,yy-r*.6,cx+r*1.05,yy-r*.1,cx+r*.95,yy+r*.4);g.bezierCurveTo(cx+r*.85,yy+r*1.05,cx-r*.85,yy+r*1.05,cx-r*.95,yy+r*.4);g.bezierCurveTo(cx-r*1.05,yy-r*.1,cx-r*.4,yy-r*.6,cx,yy-r*1.25);g.fill();
  g.fillStyle='rgba(255,255,255,.4)';elp(g,cx-r*.35,yy-r*.2,r*.15,r*.3);eyes(yy+r*.25,.9);return}
 if(f.sh==='flame'){const yy=y+r*.2;g.fillStyle=col;g.beginPath();g.moveTo(cx-r*.95,yy+r*.6);for(let i=0;i<=6;i++){const a=i/6;const fl=Math.sin(t*9+i*2)*r*.15;g.lineTo(cx-r*.95+a*r*1.9,yy-r*(i%2?1.0:1.6)-fl+(i===0||i===6?r*.6:0))}g.lineTo(cx+r*.95,yy+r*.6);g.quadraticCurveTo(cx,yy+r*1.25,cx-r*.95,yy+r*.6);g.fill();
  g.fillStyle='#ffd24a';elp(g,cx,yy+r*.35,r*.55,r*.55);eyes(yy+r*.2,.85);return}
 if(f.sh==='crystal'){const yy=y+bob*.4;g.fillStyle=col;g.beginPath();g.moveTo(cx,yy-r*1.2);g.lineTo(cx+r*.95,yy-r*.35);g.lineTo(cx+r*.75,yy+r*.85);g.lineTo(cx-r*.75,yy+r*.85);g.lineTo(cx-r*.95,yy-r*.35);g.closePath();g.fill();
  g.strokeStyle='rgba(60,90,120,.45)';g.lineWidth=Math.max(1,s*.02);g.stroke();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(cx,yy-r*1.2);g.lineTo(cx-r*.95,yy-r*.35);g.lineTo(cx-r*.3,yy-r*.2);g.closePath();g.fill();eyes(yy+r*.15,.9);return}
 if(f.sh==='orb'){const yy=y+bob;g.strokeStyle=col;g.lineWidth=Math.max(1.5,s*.025);g.beginPath();g.ellipse(cx,yy,r*1.25,r*.45,t*.8,0,7);g.stroke();
  g.fillStyle=col;circ(g,cx,yy,r*.75);g.fillStyle='rgba(255,255,255,.35)';elp(g,cx-r*.25,yy-r*.3,r*.22,r*.13);
  g.fillStyle='#fff';circ(g,cx+Math.cos(t*2.4)*r*1.25,yy+Math.sin(t*2.4)*r*.45,r*.13);
  g.fillStyle='#1a1028';g.font=`900 ${Math.round(r*.9)}px Nunito,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(f.sign||'',cx,yy+r*.3);eyes(yy-r*.25,.7);return}
 if(f.sh==='imp'){const yy=y+bob;g.fillStyle=col;g.beginPath();g.moveTo(cx-r*.6,yy-r*.6);g.lineTo(cx-r*.75,yy-r*1.15);g.lineTo(cx-r*.25,yy-r*.8);g.lineTo(cx+r*.25,yy-r*.8);g.lineTo(cx+r*.75,yy-r*1.15);g.lineTo(cx+r*.6,yy-r*.6);g.fill();
  circ(g,cx,yy,r*.85);const sh=g.createLinearGradient(cx-r,yy-r,cx+r,yy+r);sh.addColorStop(0,'rgba(255,255,255,.55)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.15)');g.fillStyle=sh;circ(g,cx,yy,r*.85);
  if(Math.sin(t*5)>.3){g.fillStyle='#fff';circ(g,cx+r*.9,yy-r*.7,r*.08);circ(g,cx-r*.95,yy-r*.2,r*.06)}eyes(yy,.95);return}
}

// ---------- the fight
let CB=null;
const cbT=ms=>window.__cbfast?0:ms;
function cbState(){return CB}
function mkFoe(id,hp,extra){const f=FOES[id];return Object.assign({id,f,name:f.n,label:f.lb[lvIx()],tags:f.tags.slice(),hp,max:hp,atk:1,
 pat:shuffle([['hit','rest','rest'],['rest','hit','rest','charge','big'],['hit','rest','charge','big','rest']])[0],pi:Math.floor(Math.random()*2),chill:0,hitT:-9,dieT:-9,num:null},extra||{})}
const landIx=z=>Math.max(0,ORDER.indexOf(z));
function mobFoes(z){
 const li=landIx(z);let pool=POOL[z]||POOL.village;
 if(DEPTH()>0)pool=pool.concat(shuffle(ALLFOES).slice(0,3));
 const n=li<1?1+(Math.random()<.3):li<3?1+(Math.random()<.55):1+Math.floor(Math.random()*3);
 const hp=4+li+DEPTH()*4;
 return Array.from({length:n},()=>mkFoe(oneOf(pool),hp+Math.floor(Math.random()*2)))}

// o: {mob:true,zone,foes,onWin,onRun} | gate {topic,zone,onWin} | boss {boss:true,onWin}
function battle(o){
 if(LEVEL==='pre')return quizBattle(o);
 AU.who='flick';
 const z=o.zone||zoneAt(P.x,P.y);
 let foes,mode,title,small,col;
 if(o.boss){mode='boss';title='The Muddle';small='Final battle';col='#4b3a6a';
  foes=[mkFoe('murk',40+DEPTH()*8,{name:'The Muddle',boss:true,pat:['hit','rest','charge','big','rest'],pi:0,form:-1})]}
 else if(o.mob){mode='mob';foes=o.foes;title=foes.length>1?`${foes.length} monsters!`:foes[0].name;small='Wild monsters';col='#3d6b5e'}
 else{mode='gate';title='Murkling';small='Gate battle';col='#6d5a8a';const li=landIx(z);
  foes=[mkFoe('murk',8+li+DEPTH()*5,{pat:['rest','hit','rest','charge','big','rest'],pi:0})];if(li>=2||DEPTH()>0)foes.push(mkFoe(oneOf(POOL[z]||POOL.village),4+li+DEPTH()*4))}
 const bank=mode==='boss'?shuffle(ORDER.map(k=>shuffle(QB[ZD[k].topic]).slice(0,2)).flat()):mode==='gate'?shuffle(QB[o.topic||ZD[z].topic]):[];
 CB={o,mode,foes,energy:3,turn:0,shield:false,lock:false,tgt:0,bank,qi:0,fx:[],t0:performance.now(),hurtT:-9,riddles:0,over:false,summoned:false};
 const C=CB;
 openModal(title,small,`<div class="cbw"><canvas id="bcv"></canvas></div>
  <div class="bt" style="margin-top:6px"><div id="bh" class="bhh"></div><div id="ben" class="ben"></div></div>
  <div id="tinfo" class="tinfo"></div><div id="clog" class="clog"></div>
  <div id="bq"></div><div id="mvs" class="mvs"></div>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn alt" id="pot" style="flex:1"></button></div>`,col,()=>{C.over=true;CB=null;if(o.onRun)o.onRun();else toast('You ran away. Come back when you are ready!')});
 snd('growl');
 const bc=$('#bcv'),g=bc.getContext('2d');const dpr=Math.min(2,window.devicePixelRatio||1);const bw=bc.clientWidth||320,bh=bc.clientHeight||170;bc.width=bw*dpr;bc.height=bh*dpr;
 const now=()=>(performance.now()-C.t0)/1000;
 const live=()=>C.foes.filter(f=>f.hp>0);
 const posX=i=>{const n=C.foes.length;return bw*(n===1?.7:n===2?[.58,.84][i]:[.47,.67,.87][i])};
 const scaleOf=f=>bh*(f.boss?.62:C.foes.length>2?.4:.46);
 const frame=()=>{if(C.over)return;const t=now();g.setTransform(dpr,0,0,dpr,0,0);
  const sky=g.createLinearGradient(0,0,0,bh);const boss=mode==='boss';sky.addColorStop(0,boss?'#3a2a55':'#bfe4ef');sky.addColorStop(1,boss?'#6a5a8a':'#e8f6f0');g.fillStyle=sky;g.fillRect(0,0,bw,bh);
  g.fillStyle=boss?'#2a1f3d':(PAL[z]&&PAL[z].g)||'#9fd18a';g.fillRect(0,bh*.8,bw,bh*.2);
  person(g,bw*.12,bh*.93,bh*.42,LK.you,'right',t,false);newt(g,bw*.24,bh*.95,bh*.36,'right',t);
  if(C.shield){g.strokeStyle='rgba(180,140,255,.8)';g.lineWidth=3;g.beginPath();g.arc(bw*.18,bh*.7,bh*.33,0,7);g.stroke()}
  C.foes.forEach((f,i)=>{const x=posX(i),by=bh*.93,s=scaleOf(f);
   if(f.hp<=0&&t-f.dieT>.6)return;
   g.globalAlpha=f.hp>0?1:Math.max(0,1-(t-f.dieT)/.6);
   const sh=t-f.hitT<.35?Math.sin(t*70)*5:0;
   if(i===C.tgt&&f.hp>0&&!C.lock){g.strokeStyle='#ffd24a';g.lineWidth=3;g.beginPath();g.ellipse(x,by-s*.02,s*.42,s*.11,0,0,7);g.stroke()}
   if(f.boss)murk(g,x+sh,by,s*.72,t,f.form>=0?FORMS[f.form].col:'#4b3a6a',true);else foeArt(g,x+sh,by,s,t,f.f);
   if(f.chill>0){g.fillStyle='rgba(190,235,255,.35)';circ(g,x,by-s*.35,s*.38)}
   // bar
   const bwid=Math.min(s*.95,bw*.27),bx=x-bwid/2,byy=by-s*(f.boss?1.12:.98)-8;
   g.fillStyle='rgba(0,0,0,.35)';g.fillRect(bx,byy,bwid,7);g.fillStyle=f.hp/f.max>.35?'#3fc06a':'#e8503a';g.fillRect(bx,byy,bwid*Math.max(0,f.hp)/f.max,7);
   const nx=f.pat[f.pi%f.pat.length];const ic=f.chill>0?'❄️':nx==='big'?'💥':nx==='charge'?'💢':nx==='rest'?'💤':'⚔️';
   g.font=`900 ${Math.round(Math.max(11,bh*.075))}px Nunito,sans-serif`;g.textAlign='center';g.textBaseline='bottom';g.fillStyle=boss?'#fff':'#16312f';
   g.fillText(ic,x+bwid/2+2,byy+8);
   if(f.num&&t-f.num.t<.9){const k=(t-f.num.t)/.9;g.globalAlpha=1-k;g.font=`900 ${Math.round(bh*.13)}px Nunito,sans-serif`;g.fillStyle=f.num.c;g.strokeStyle='#1a1028';g.lineWidth=3;g.strokeText(f.num.s,x,byy-4-k*18);g.fillText(f.num.s,x,byy-4-k*18)}
   g.globalAlpha=1});
  for(const p of C.fx){const k=(t-p.t)/.38;if(k<0||k>1)continue;g.fillStyle=p.c;const x=p.x0+(p.x1-p.x0)*k,y=bh*.62-Math.sin(k*Math.PI)*bh*.18;circ(g,x,y,6);g.globalAlpha=.4;circ(g,x-(p.x1-p.x0)*.06,y,4);g.globalAlpha=1}
  if(t-C.hurtT<.3){g.fillStyle='rgba(220,40,40,.25)';g.fillRect(0,0,bw,bh)}
  animId=requestAnimationFrame(frame)};
 frame();
 bc.addEventListener('pointerdown',ev=>{if(C.lock)return;const r=bc.getBoundingClientRect();const x=ev.clientX-r.left;let best=-1,bd=1e9;C.foes.forEach((f,i)=>{if(f.hp<=0)return;const d=Math.abs(posX(i)-x);if(d<bd){bd=d;best=i}});if(best>=0){C.tgt=best;info()}});
 const log=(txt,kind,voice)=>{const e=$('#clog');if(!e)return;e.textContent=txt;e.className='clog'+(kind?' '+kind:'');if(voice)AU.speak('flick',txt,'replace')};
 const info=()=>{const f=C.foes[C.tgt];if(!f||f.hp<=0){const i=C.foes.findIndex(x=>x.hp>0);if(i<0)return;C.tgt=i;return info()}
  const lbl=f.boss?(f.form>=0?`Now it is ${FORMS[f.form].lb[lvIx()]}`:'A big gloopy mess'):f.label;
  $('#tinfo').innerHTML=`<b>${f.name}</b> <span>${lbl}</span>${live().length>1?'<small>Tap a monster to aim at it.</small>':''}`};
 const hud=()=>{let s='';for(let k=0;k<maxH();k++)s+=heartSVG(k<S.hearts).replace('<svg','<svg style="width:17px;height:15px"');$('#bh').innerHTML=s;
  $('#ben').innerHTML='Spark '+Array.from({length:5},(_,k)=>`<i class="${k<C.energy?'on':''}"></i>`).join('');
  $('#pot').textContent=`🧪 Fizz Tonic (${S.potions} left)`;$('#pot').disabled=C.lock||!S.potions||S.hearts>=maxH();
  $('#mvs').innerHTML=myMoves().map(m=>`<button class="mv" data-m="${m.id}" style="--mc:${m.col}"${C.lock||m.cost>C.energy?' disabled':''}><span class="mi">${m.ic}</span><b>${m.n}</b><small>${m.cost?'●'.repeat(m.cost):'free'}</small></button>`).join('');
  $('#mvs').querySelectorAll('.mv').forEach(b=>b.onclick=()=>useMove(MOVE_OF[b.dataset.m]));
  $('#mvs').hidden=!!C.riddle};
 $('#pot').onclick=()=>{if(C.lock||!S.potions)return;S.potions--;S.hearts=Math.min(maxH(),S.hearts+3);snd('pick');save();updHUD();log('You drink a Fizz Tonic. +3 hearts!','good');hud()};
 const hit=(f,dmg,mcol)=>{const t=now();C.fx.push({t,x0:bw*.24,x1:posX(C.foes.indexOf(f)),c:mcol});
  setTimeout(()=>{if(C.over)return;const tt=now();if(dmg>0){f.hp=Math.max(0,f.hp-dmg);f.hitT=tt;f.num={s:'−'+dmg,c:'#fff3a0',t:tt};snd('hit');if(f.hp<=0)f.dieT=tt}
   else if(dmg<0){f.hp=Math.min(f.max,f.hp-dmg);f.num={s:'+'+(-dmg),c:'#ffb0a0',t:tt};snd('bad')}else{f.num={s:'0',c:'#ddd',t:tt}}},cbT(380))};
 function useMove(m){if(C.lock||C.over||m.cost>C.energy)return;
  const f=C.foes[C.tgt];if(!f||f.hp<=0)return;
  C.lock=true;C.energy-=m.cost;if(m.id==='strike')C.energy=Math.min(5,C.energy+1);
  let line='',kind='';
  if(m.id==='shield'){C.shield=true;line='Bond Shield! You and Flick share electrons and hold tight.';kind='good';snd('good')}
  else{const tg=m.aoe?live():[f];let bestL='',bestK='';
   for(const x of tg){const [mult,l]=effect(m,x.tags);let dmg=mult<0?-3:Math.round(m.base*mult);if(x.boss&&mult===1&&m.id!=='strike'&&m.id!=='mole')dmg=Math.max(1,dmg-1);hit(x,dmg,m.col);
    if(m.id==='frost'&&mult>0)x.chill=1;
    if(l&&!bestL){bestL=l;bestK=mult>1?'good':mult<1?'bad':''}}
   line=bestL||(m.aoe?`${m.n}! A mole of tiny sparks hits every monster.`:`${m.n} hits ${f.name}.`);kind=bestK}
  log(line,kind,!!kind&&kind!=='');hud();
  setTimeout(afterPlayer,cbT(820))}
 function afterPlayer(){if(C.over)return;
  if(!live().length)return win();
  if(mode==='boss'){const b=C.foes[0];
   if(b.hp>0&&!C.summoned&&b.hp<b.max/2){C.summoned=true;C.foes.push(mkFoe('pup',6+DEPTH()*4,{pat:['rest','hit','rest']}));log('The Muddle splits off a Goo Pup!','bad')}}
  enemyPhase(live().slice(),0)}
 function enemyPhase(list,i){if(C.over)return;
  if(i>=list.length){C.turn++;C.shield=false;
   if(S.hearts<=0)return lose();
   if(mode==='boss'&&C.turn%3===1){const b=C.foes[0];if(b.hp>0){let k;do{k=Math.floor(Math.random()*FORMS.length)}while(k===b.form);b.form=k;b.tags=FORMS[k].tags.slice();log(`The Muddle changes! Now it is ${FORMS[k].lb[lvIx()]}.`,'');info()}}
   if((mode==='gate'&&C.turn%3===2)||(mode==='boss'&&C.turn%3===0))return setTimeout(riddle,cbT(500));
   C.lock=false;if(!C.foes[C.tgt]||C.foes[C.tgt].hp<=0)info();hud();return}
  const f=list[i];if(f.hp<=0)return enemyPhase(list,i+1);
  if(f.chill>0){f.chill=0;log(`${f.name} is too cold to move!`,'good');return setTimeout(()=>enemyPhase(list,i+1),cbT(520))}
  const act=f.pat[f.pi%f.pat.length];f.pi++;
  let d=0,msg='';
  if(act==='hit'){d=f.atk;msg=`${f.name} attacks!`}
  else if(act==='big'){d=f.atk+1;msg=`${f.name} slams you!`}
  else if(act==='charge'){msg=`${f.name} is winding up a big attack!`}
  else msg=`${f.name} is resting.`;
  if(d>0&&C.shield){msg+=' Your shield blocks it.';d=0}
  if(d>0){S.hearts=Math.max(0,S.hearts-d);C.hurtT=now();snd('bad');save();updHUD();msg+=d>1?` −${d} hearts.`:' −1 heart.'}
  log(msg,d>0?'bad':'');hud();
  if(S.hearts<=0)return setTimeout(lose,cbT(600));
  setTimeout(()=>enemyPhase(list,i+1),cbT(560))}
 function riddle(){if(C.over)return;const q=C.bank[C.qi++%C.bank.length];if(!q){C.lock=false;hud();return}C.riddle=true;C.riddles++;hud();
  const who=mode==='boss'?'The Muddle':'The Murkling';const opts=shuffle([q.a,...q.w]);
  log(`${who} throws a riddle! Get it right for a big hit.`,'');
  $('#bq').innerHTML=`<p class="q">${q.q}</p><div class="opts">${opts.map(x=>`<button class="opt">${x}</button>`).join('')}</div><div id="bw"></div>`;
  $('#bq').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(!C.riddle||C.riddleDone)return;C.riddleDone=true;const ok=b.textContent===q.a;
   $('#bq').querySelectorAll('.opt').forEach(x=>{if(x.textContent===q.a)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
   const boss=C.foes[0];
   if(ok){const dmg=mode==='boss'?7:6;hit(boss,dmg,'#ffd24a');boss.chill=1;C.energy=Math.min(5,C.energy+2);S.hearts=Math.min(maxH(),S.hearts+1);save();updHUD();snd('good')}
   else{AU.hush();S.hearts=Math.max(0,S.hearts-1);C.hurtT=now();snd('bad');save();updHUD()}
   $('#bw').innerHTML=ok?`<div class="clog good">Right! Clear thinking stuns ${who.toLowerCase()}. +1 heart, +2 spark.</div><button class="btn wide" id="bn" style="margin-top:8px">Fight on!</button>`
    :`<div class="why">Not quite. ${q.why}</div><button class="btn wide" id="bn" style="margin-top:8px">${S.hearts<=0?'Oh no…':'Fight on!'}</button>`;
   $('#bn').onclick=()=>{C.riddle=false;C.riddleDone=false;$('#bq').innerHTML='';if(S.hearts<=0)return lose();setTimeout(()=>{if(C.over)return;if(!live().length)return win();C.lock=false;info();hud();log('Your move!','')},cbT(ok?420:0))}})}
 function win(){if(C.over)return;C.over=true;CB=null;setTimeout(()=>{closeModal();snd('win');o.onWin&&o.onWin()},cbT(500))}
 function lose(){if(C.over)return;C.over=true;CB=null;closeModal();faint()}
 info();hud();
 log(mode==='mob'?(foes.length>1?`${foes.map(f=>f.name).join(' and ')} jump out!`:`A ${foes[0].name} jumps out!`):mode==='gate'?(foes.length>1?'The Murkling and a helper attack!':'The Murkling attacks!'):'The Muddle rises up!','');
}

// ---------- roaming monsters on the map
let MOBS=[];let mobGrace=0;
function spawnMobs(){MOBS=[];if(LEVEL==='pre')return;
 for(const z of ORDER){const n=3;for(let k=0;k<n;k++)spawnMob(z)}}
function spawnMob(z){
 const [hx,hy]=HUB[z];for(let tries=0;tries<60;tries++){
  const x=hx+Math.floor(Math.random()*13)-6,y=hy+Math.floor(Math.random()*11)-5;
  if(x<1||y<1||x>=W-1||y>=H-1||zoneAt(x,y)!==z||solid(x,y)||at(x,y)===TB)continue;
  if(Math.abs(x-START[0])+Math.abs(y-START[1])<6)continue;
  if(ents.some(e=>Math.abs(e.x-x)+Math.abs(e.y-y)<3))continue;
  if(P&&Math.abs(x-P.x)+Math.abs(y-P.y)<5)continue;
  const pool=POOL[z];const id=DEPTH()>0&&Math.random()<.4?oneOf(ALLFOES):oneOf(pool);
  MOBS.push({z,id,x,y,fx:x,fy:y,t:1,cd:Math.random()*1.5,stun:0,dead:0});return}}
function mobAt(x,y){return MOBS.find(m=>!m.dead&&m.x===x&&m.y===y)}
function updMobs(dt){
 if(LEVEL==='pre'||!started||window.__nomobs)return;
 if(mobGrace>0)mobGrace-=dt;
 const gone=[];
 for(const m of MOBS){
  if(m.dead){m.dead-=dt;if(m.dead<=0)gone.push(m);continue}
  if(m.t<1){m.t=Math.min(1,m.t+dt*2.6);continue}
  if(m.stun>0){m.stun-=dt;continue}
  m.cd-=dt;if(m.cd>0)continue;m.cd=.55+Math.random()*.9;
  const dist=Math.abs(m.x-P.x)+Math.abs(m.y-P.y);
  let dirs=shuffle([[1,0],[-1,0],[0,1],[0,-1]]);
  if(dist<=4&&mobGrace<=0&&Math.random()<.75)dirs.sort((a,b)=>(Math.abs(m.x+a[0]-P.x)+Math.abs(m.y+a[1]-P.y))-(Math.abs(m.x+b[0]-P.x)+Math.abs(m.y+b[1]-P.y)));
  else if(Math.random()<.35)continue;
  for(const [dx,dy] of dirs){const nx=m.x+dx,ny=m.y+dy;if(zoneAt(nx,ny)!==m.z||solid(nx,ny)||at(nx,ny)===TB||mobAt(nx,ny))continue;
   m.fx=m.x;m.fy=m.y;m.x=nx;m.y=ny;m.t=0;break}
 }
 for(const m of gone){MOBS.splice(MOBS.indexOf(m),1);spawnMob(m.z)}
 checkMob();
}
function checkMob(){if(window.__nomobs||LEVEL==='pre'||mobGrace>0||busy()||!started)return;
 const m=MOBS.find(m=>!m.dead&&m.x===P.x&&m.y===P.y);
 if(m)startMobFight(m)}
function startMobFight(m){path=[];pending=null;held=[];P.moving=false;P.t=1;
 const foes=mobFoes(m.z);foes[0]=mkFoe(m.id,foes[0].max);
 battle({mob:true,zone:m.z,foes,onWin:()=>{m.dead=40;mobGrace=2;const n=foes.length;S.hearts=Math.min(maxH(),S.hearts+1);
   if(Math.random()<.2){S.potions++;toast('It dropped a Fizz Tonic!')}save();updHUD();gainXP(6+5*n)},
  onRun:()=>{m.stun=4;mobGrace=3;toast('You got away!')}})}
function drawMob(m,cx,cy){const k=m.t;const x=(m.fx+(m.x-m.fx)*k)*T-cx,y=(m.fy+(m.y-m.fy)*k)*T-cy;
 foeArt(ctx,x+T/2,y+T*.95,T*.85,NOW+m.x*.3,FOES[m.id])}

// ---------- short lessons: the key idea and what you win. The full lesson is behind "Tell me more".
const QUICK={
 gs:{village:['Everything is made of tiny atoms. Protons and neutrons sit in the middle, and electrons zip around the outside.','Win my Atom Forge and you’ll learn Proton Bolt and Electron Bolt. Opposite charges attract!'],
  woods:['The periodic table lines up the elements by their protons. Elements in the same column act alike.','The first column, the alkali metals, bursts when it touches water. Win my Table Restoration to learn Water Splash!'],
  lake:['Matter can be a solid, a liquid or a gas. Heat melts and boils it. Cold turns it back.','Win my Thermo Staff challenge to learn Frost. Cold turns a gas into a liquid!'],
  caves:['Atoms hold on to each other with bonds. Some share electrons, and some trade them to become ions.','Win my Bond Builder to learn Bond Shield. It blocks every hit for one turn.'],
  ember:['Burning is a reaction. A fuel and oxygen turn into carbon dioxide and water, and no atoms are lost.','Win my Equation Forge to learn Oxygen Burst. It burns fuels, but it feeds fire, so be careful!'],
  marsh:['Acids are sour, like lemon juice. Bases are slippery, like soap. Mix them and they cancel each other out.','Win my Potion Tester to learn Acid Splash and Base Splash.'],
  sky:['Atoms are so tiny that chemists count them in moles. One mole is about 602 sextillion of them!','Win my Great Scale to learn Mole Swarm. It hits every monster at once.']},
 hs:{village:['Down here we look inside the atom. Isotopes differ in neutrons, and electrons fill the lowest energy orbitals first.','My Spectrometer Lab has mass spectra, electron configurations and the light atoms give off.'],
  woods:['Electron pairs push each other as far apart as they can, and that push sets the shape of a molecule.','Build shapes in my VSEPR Lab and decide which molecules are polar.'],
  lake:['Gases follow PV = nRT. Squeeze a gas and its pressure rises. Heat it and it expands.','Work the pistons in my Gas Law Lab.'],
  caves:['A balanced equation is a recipe in moles. The reactant that runs out first decides how much you make.','Find the limiting reactant in my Reaction Yield Lab.'],
  ember:['Reactions give off or take in heat, and q = mcΔT measures it. Heat and catalysts make reactions faster.','Measure both in my Calorimetry and Rates Lab.'],
  marsh:['At equilibrium, the forward and reverse reactions run at the same speed. pH tells you how much H⁺ there is.','Find the endpoint in my Titration Lab.'],
  sky:['In a battery, electrons flow from the anode to the cathode. Unstable nuclei decay with a fixed half-life.','Build cells and track decay in my Cell and Decay Lab.']},
 col:{village:['Effective nuclear charge explains the trends. Atoms shrink across a period, and ionization energy rises.','Read real spectra in my Spectroscopy Lab, photoelectron spectra included.'],
  woods:['Hybrid orbitals set bond angles, and intermolecular forces set boiling points.','Match them up in my Hybridization Lab.'],
  lake:['Absorbance rises with concentration, A = εbc, so light can measure what is dissolved.','Build a calibration line in my Beer’s Law Lab.'],
  caves:['Rate laws come from experiments, not from the balanced equation. The slowest step sets the rate.','Find orders and half-lives in my Kinetics Lab.'],
  ember:['ΔG = ΔH − TΔS decides whether a reaction runs by itself, and ΔG° = −nFE° ties it to a cell’s voltage.','Work it out in my Thermo and Electrolysis Lab.'],
  marsh:['Weak acids only partly ionize. Halfway to the equivalence point, pH equals pKa.','Read the curve in my Weak Acid Titration Lab.'],
  sky:['Carbon chains build organic molecules, and functional groups decide how they react. Polymers are long chains of repeating units.','Grow chains in my Polymer Reactor Lab.']}};
function quickFor(z){const src=SRC();return (QUICK[src]&&QUICK[src][z])||(QUICK.gs[z])}
