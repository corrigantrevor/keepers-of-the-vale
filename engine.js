// ===== Engine =====
const $=s=>document.querySelector(s);
const cv=$('#cv'),ctx=cv.getContext('2d');
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let SAVEKEY='keepers-vale-v1';
let T=40,DPR=1,VW=300,VH=300,NOW=0,S=null,started=false;
genWorld();
const fresh=()=>({v:1,lvl:typeof LEVEL==='string'?LEVEL:'gs',act:0,music:true,voice:true,x:START[0],y:START[1],dir:'down',realm:1,hearts:LEVEL==='hs'||LEVEL==='col'?10:5,xp:typeof REALMXP!=='undefined'&&REALMXP[LEVEL]||0,potions:1,done:{},gates:{},shards:{},chests:{},talked:{},intro:false,won:false,sound:true});
function loadSave(){try{const r=localStorage.getItem(SAVEKEY);const o=r?JSON.parse(r):null;return o&&o.v===1?o:null}catch(e){return null}}
function save(){if(!S)return;S.x=P.x;S.y=P.y;S.dir=P.dir;try{localStorage.setItem(SAVEKEY,JSON.stringify(S))}catch(e){}}
const lvl=()=>1+Math.floor(S.xp/100);
const maxH=()=>Math.min(10,4+lvl());
const P={x:START[0],y:START[1],fx:START[0],fy:START[1],t:1,dir:'down',moving:false};
const F={x:START[0],y:START[1]+1,fx:START[0],fy:START[1]+1,t:1,dir:'down'};
const CAM={x:0,y:0};
let path=[],pending=null,held=[],tapMark=null,lastZone=null;

// ---- sound
let actx=null;
function snd(kind){if(!S||!S.sound)return;try{actx=AU.ctx();if(!actx||actx.state!=='running')return;const seq={good:[[660,.08],[990,.14]],bad:[[180,.18]],pick:[[880,.06],[1175,.06],[1568,.12]],talk:[[520,.04]],win:[[523,.1],[659,.1],[784,.1],[1047,.25]],hit:[[300,.06],[600,.08]],growl:[[140,.09],[95,.16]]}[kind]||[];let t0=actx.currentTime;for(const [f,d] of seq){const o=actx.createOscillator(),g=actx.createGain();o.type=kind==='bad'||kind==='growl'?'sawtooth':'triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g).connect(AU.sfxOut());o.start(t0);o.stop(t0+d+.02);t0+=d*.9}}catch(e){}}

// ---- tiles cache
const cache=new Map();
function tileCanvas(key,draw){let c=cache.get(key);if(c)return c;c=document.createElement('canvas');const n=Math.round(T*DPR);c.width=c.height=n;const g=c.getContext('2d');g.scale(DPR,DPR);draw(g,T);cache.set(key,c);return c}
const isLiq=(x,y)=>{const t=at(x,y);return t===TA||t===TB};
function tileFor(x,y){
 const z=zoneAt(x,y);if(!z)return null;const t=at(x,y);const v=Math.floor(hash(x,y)*8);
 if(t===TA||t===TB){let m=0;if(!isLiq(x,y-1)&&zoneAt(x,y-1))m|=1;if(!isLiq(x+1,y)&&zoneAt(x+1,y))m|=2;if(!isLiq(x,y+1)&&zoneAt(x,y+1))m|=4;if(!isLiq(x-1,y)&&zoneAt(x-1,y))m|=8;
  if(z==='sea')m=0;
  if(t===TB){const d=bdir[y*W+x]||1;return tileCanvas(`${z}b${v%4}${m}${d}`,(g,s)=>bridgeArt(g,s,z,v%4,0,m,d))}
  return tileCanvas(`${z}a${v%4}${m}`,(g,s)=>liquidArt(g,s,PAL[z].liq,m,v%4,0))}
 if(t===TW)return tileCanvas(`${z}w${v}`,(g,s)=>wallArt(g,s,z,v,1));
 if(t===TP)return tileCanvas(`${z}p${v}`,(g,s)=>groundArt(g,s,z,v,2,true));
 return tileCanvas(`${z}g${v}`,(g,s)=>groundArt(g,s,z,v,3,false));
}

// ---- entities
const entActive=e=>e.type==='gate'?!S.gates[e.zone]:e.type==='shard'?!S.shards[e.el]:true;
const entAt=(x,y)=>ents.find(e=>e.x===x&&e.y===y&&entActive(e));
function solid(x,y){const t=at(x,y);if(t===TW||t===TA||t===TH)return true;const e=entAt(x,y);return !!(e&&e.type!=='shard')}
function bfs(sx,sy,goals){
 const gs=new Set(goals.map(([x,y])=>y*W+x));if(gs.has(sy*W+sx))return [];
 const prev=new Int32Array(W*H).fill(-2);prev[sy*W+sx]=-1;const q=[sy*W+sx];let qi=0;
 while(qi<q.length){const c=q[qi++];const cx=c%W,cy=(c-cx)/W;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;if(prev[n]!==-2||solid(nx,ny))continue;prev[n]=c;if(gs.has(n)){const out=[];let k=n;while(k!==sy*W+sx){out.unshift([k%W,(k-k%W)/W]);k=prev[k]}return out}q.push(n)}}
 return null}
const busy=()=>!$('#dlg').hidden||!$('#modal').hidden||!$('#title').hidden||!$('#tools').hidden||!$('#board').hidden||!$('#sim').hidden||!$('#lib').hidden;
const near=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1;
const faceTo=(e)=>{P.dir=e.x>P.x?'right':e.x<P.x?'left':e.y>P.y?'down':'up'};
function tapTile(tx,ty){
 if(busy()||!started)return;
 const e=entAt(tx,ty);
 if(e&&e.type!=='shard'){
  if(near(P,e)&&!P.moving){faceTo(e);interact(e);return}
  const goals=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[e.x+dx,e.y+dy]).filter(([x,y])=>!solid(x,y));
  const p=bfs(P.x,P.y,goals);if(p){path=p;pending=e;tapMark={x:tx,y:ty,t:NOW}}return}
 if(solid(tx,ty))return;
 const p=bfs(P.x,P.y,[[tx,ty]]);if(p){path=p;pending=null;tapMark={x:tx,y:ty,t:NOW}}
}
function tryStep(nx,ny){
 const d=nx>P.x?'right':nx<P.x?'left':ny>P.y?'down':'up';P.dir=d;
 if(solid(nx,ny)){const e=entAt(nx,ny);path=[];if(e&&e.type!=='shard'){held=[];interact(e)}return}
 F.fx=F.x;F.fy=F.y;F.x=P.x;F.y=P.y;F.t=0;F.dir=d==='left'?'left':d==='right'?'right':F.dir;
 P.fx=P.x;P.fy=P.y;P.x=nx;P.y=ny;P.t=0;P.moving=true;
}
function arrive(){
 P.moving=false;P.t=1;
 const sh=ents.find(e=>e.type==='shard'&&e.x===P.x&&e.y===P.y&&!S.shards[e.el]);
 if(sh){collectShard(sh)}
 const z=zoneAt(P.x,P.y);if(z!==lastZone){lastZone=z;AU.zone(z);banner(ZD[z].name,z==='heart'&&!S.won?'The Muddle waits here':'');if(LEVEL==='pre'&&!busy())AU.speak('flick',`${ZD[z].name}!`,'replace');updHUD()}
 checkMob();
 if(!path.length&&pending&&!busy()){const e=pending;pending=null;if(near(P,e)&&entActive(e)){faceTo(e);interact(e)}}
 save();
}
function update(dt){
 const sp=7*dt;
 if(F.t<1)F.t=Math.min(1,F.t+sp);
 if(busy())return;
 updMobs(dt);
 if(P.moving){P.t+=sp;if(P.t>=1)arrive();return}
 if(held.length){const d=held[held.length-1];const [dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];path=[];pending=null;tryStep(P.x+dx,P.y+dy);return}
 if(path.length){const [nx,ny]=path.shift();tryStep(nx,ny)}
}

// ---- render
const parts=[];
function render(){
 const w=VW,h=VH;ctx.setTransform(DPR,0,0,DPR,0,0);
 const px=(P.fx+(P.x-P.fx)*P.t),py=(P.fy+(P.y-P.fy)*P.t);
 let cx,cy;
 if(!started){cx=24*T+Math.sin(NOW*.15)*T*5-w/2+T/2;cy=33*T+Math.cos(NOW*.11)*T*3-h/2}
 else{cx=px*T+T/2-w/2;cy=py*T+T/2-h/2}
 cx=Math.max(0,Math.min(W*T-w,cx));cy=Math.max(0,Math.min(H*T-h,cy));
 if(W*T<w)cx=(W*T-w)/2;if(H*T<h)cy=(H*T-h)/2;
 cx=Math.round(cx*DPR)/DPR;cy=Math.round(cy*DPR)/DPR;CAM.x=cx;CAM.y=cy;
 ctx.fillStyle='#2468b0';ctx.fillRect(0,0,w,h);
 const x0=Math.max(0,Math.floor(cx/T)),y0=Math.max(0,Math.floor(cy/T)),x1=Math.min(W-1,Math.floor((cx+w)/T)),y1=Math.min(H-1,Math.floor((cy+h)/T));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const im=tileFor(x,y);if(im)ctx.drawImage(im,x*T-cx,y*T-cy,T,T)}
 if(tapMark&&NOW-tapMark.t<.6){const a=1-(NOW-tapMark.t)/.6;ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(tapMark.x*T-cx+T/2,tapMark.y*T-cy+T*.8,T*.3*(1.4-a*.4),T*.12*(1.4-a*.4),0,0,7);ctx.stroke()}
 // drawables
 const list=[];
 for(const hs of houses)list.push([hs.y+1.9,()=>{houseArt(ctx,hs.x*T-cx,hs.y*T-cy,T,hs.col);if(hs.tool)toolSign(ctx,hs.x*T-cx,hs.y*T-cy,T)}]);
 for(const e of ents){if(e.x<x0-2||e.x>x1+2||e.y<y0-2||e.y>y1+2)continue;if(!entActive(e))continue;list.push([e.y+.5,()=>drawEnt(e,e.x*T-cx,e.y*T-cy)])}
 if(started){
  const fx=(F.fx+(F.x-F.fx)*F.t),fy=(F.fy+(F.y-F.fy)*F.t);
  list.push([fy+.45,()=>newt(ctx,fx*T-cx+T/2,fy*T-cy+T*.95,T,F.dir,NOW)]);
  for(const m of MOBS){if(m.dead||m.x<x0-2||m.x>x1+2||m.y<y0-2||m.y>y1+2)continue;list.push([m.fy+(m.y-m.fy)*m.t+.5,()=>drawMob(m,cx,cy)])}
  list.push([py+.5,()=>person(ctx,px*T-cx+T/2,py*T-cy+T*.97,T,LK.you,P.dir,NOW,P.moving)]);
 }
 list.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
 ambient(cx,cy,w,h);
 if(started&&!busy())pointer(cx,cy,w,h);
}
function drawEnt(e,x,y){
 const s=T;
 if(e.type==='npc'){let d='down';if(Math.abs(e.x-P.x)+Math.abs(e.y-P.y)<=3)d=P.x<e.x-0?'left':P.x>e.x?'right':P.y<e.y?'up':'down';if(e.role==='teacher'&&!S.done[e.zone]){ctx.fillStyle='#ffd24a';const b=Math.sin(NOW*4)*s*.05;ctx.font=`900 ${Math.round(s*.42)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.strokeStyle='#5a3a00';ctx.lineWidth=3;ctx.strokeText('!',x+s/2,y-s*.18+b);ctx.fillText('!',x+s/2,y-s*.18+b)}
  person(ctx,x+s/2,y+s*.97,s,LK[e.id],d,NOW+e.x,false);return}
 if(e.type==='gate'){murk(ctx,x+s/2,y+s*.95,s,NOW+e.x,ZD[e.zone].key&&'#6d5a8a');ctx.fillStyle=ZD[e.zone].key;circ(ctx,x+s*.5,y+s*.12,s*.06);return}
 if(e.type==='chest'){chestArt(ctx,x,y,s,!!S.chests[e.zone]);return}
 if(e.type==='shard'){shardArt(ctx,x,y,s,NOW,ZD[e.zone].key,e.el);return}
 if(e.type==='sign'){signArt(ctx,x,y,s);return}
 if(e.type==='well'){wellArt(ctx,x,y,s);return}
 if(e.type==='boss'){altarArt(ctx,x,y,s,NOW,S.won);if(!S.won)murk(ctx,x+s/2,y+s*.55,s,NOW,'#4b3a6a',true);return}
}
function ambient(cx,cy,w,h){
 if(RM)return;const z=started?zoneAt(P.x,P.y):'village';
 const sty={village:['#fff8c0',.3,-.2,2],woods:['#d9ff7a',.2,-.1,2.5],lake:['#ffffff',.1,.8,2.5],caves:['#9ff0ff',.1,-.15,2],ember:['#ffb03a',.2,-.9,2],marsh:['#e9f5c0',.15,-.1,1.5],sky:['#ffffff',.6,0,1.5],heart:['#ffe58a',.1,-.3,2]}[z]||['#fff',0,0,0];
 while(parts.length<26)parts.push({x:Math.random(),y:Math.random(),p:Math.random()*6});
 ctx.fillStyle=sty[0];
 for(const q of parts){q.x+=sty[1]*.0015+Math.sin(NOW+q.p)*.0004;q.y+=sty[2]*.0015;if(q.y<-.05)q.y=1.05;if(q.y>1.05)q.y=-.05;if(q.x>1.05)q.x=-.05;
  ctx.globalAlpha=.35+.35*Math.sin(NOW*2+q.p);circ(ctx,q.x*w,q.y*h,sty[3])}
 ctx.globalAlpha=1;
}
function pointer(cx,cy,w,h){
 const o=objective();if(!o.target)return;
 const tx=o.target[0]*T-cx+T/2,ty=o.target[1]*T-cy+T/2;
 if(tx>0&&tx<w&&ty>0&&ty<h){const b=Math.sin(NOW*5)*4;ctx.fillStyle='#ffd24a';ctx.strokeStyle='#5a3a00';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(tx,ty-T*.55+b);ctx.lineTo(tx-9,ty-T*.55-12+b);ctx.lineTo(tx+9,ty-T*.55-12+b);ctx.closePath();ctx.fill();ctx.stroke();return}
 const mx=w/2,my=h/2,a=Math.atan2(ty-my,tx-mx);const r=Math.min(w,h)/2-30;const ax=mx+Math.cos(a)*r,ay=my+Math.sin(a)*r;
 ctx.save();ctx.translate(ax,ay);ctx.rotate(a);ctx.globalAlpha=.6+.3*Math.sin(NOW*4);ctx.fillStyle='#ffd24a';ctx.strokeStyle='#5a3a00';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-8,-12);ctx.lineTo(-3,0);ctx.lineTo(-8,12);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}

// ---- HUD
const heartSVG=on=>`<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17C-5 7 3-4 10 3.5C17-4 25 7 10 17Z" fill="${on?'#ff4d6d':'rgba(255,255,255,.22)'}"/></svg>`;
function updHUD(){
 if(!S)return;const z=zoneAt(P.x,P.y);
 $('#zname').textContent=ZD[z]?ZD[z].name:'';$('#lvl').textContent='Level '+lvl();
 let hs='';for(let i=0;i<maxH();i++)hs+=heartSVG(i<S.hearts);$('#hearts').innerHTML=hs;
 $('#keys').innerHTML=ORDER.map(z=>gemSVG(ZD[z].key,!!S.done[z])).join('');
 const o=objective();$('#goal').innerHTML='<b>Goal:</b> '+o.text;
}
function nextZone(){return ORDER.find(z=>!S.done[z]||!S.gates[z])}
function objective(){
 if(!S)return{text:''};
 if(S.won){const n=Object.keys(S.shards).length;return{text:n<21?`The Table is whole! ${21-n} element shards are still hidden.`:'You found all 21 shards. You are a true Keeper!'}}
 const z=nextZone();
 if(!z)return{text:`Take all 7 Keystones to the ${ZD.heart.name} and face the Muddle.`,target:[24,21]};
 const d=ZD[z];
 if(!S.done[z]){const e=ents.find(e=>e.role==='teacher'&&e.zone===z);return{text:`Find ${d.t.name} in ${d.name}.`,target:[e.x,e.y]}}
 const g=ents.find(e=>e.type==='gate'&&e.zone===z);return{text:`Beat the Murkling at the gate to ${ZD[d.gateTo].name}.`,target:[g.x,g.y]};
}
let toastT=0;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2200)}
let banT=0;function banner(a,b){const e=$('#banner');$('#bantxt').innerHTML=a+(b?`<small>${b}</small>`:'');e.classList.add('show');clearTimeout(banT);banT=setTimeout(()=>e.classList.remove('show'),2200)}
function gainXP(n){const l0=lvl();S.xp+=n;toast(`+${n} XP`);if(lvl()>l0){S.hearts=maxH();setTimeout(()=>{toast(`Level ${lvl()}! ${maxH()>4+l0?'You gain a heart.':'Your hearts are full.'}`);snd('win')},900)}updHUD();save()}

// ---- dialogue
let DQ=null;
function drawPortrait(who,cv){
 const c=(cv||$('#por')).getContext('2d');if(!c)return;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,152,152);
 const s=118;
 if(who==='flick'){c.save();c.scale(1.5,1.5);newt(c,50,80,70,'right',1);c.restore();return}
 if(who==='murk'){murk(c,76,140,120,1,'#6d5a8a');return}
 if(who==='boss'){murk(c,76,146,78,1,'#4b3a6a',true);return}
 if(who==='sign'){signArt(c,10,10,132);return}
 if(who==='chest'){chestArt(c,10,6,132,true);return}
 if(who==='well'){wellArt(c,14,24,120);return}
 if(who==='house'){houseArt(c,8,14,68,'#d98a2b');toolSign(c,8,14,68,true);return}
 if(who&&who.startsWith('shard:')){const [, el,col]=who.split(':');shardArt(c,10,10,132,0,col,el);return}
 if(LK[who]){c.save();person(c,76,190,s*1.25,LK[who],'down',0,false);c.restore()}
}
function say(pages,done){DQ={pages,i:0,done};$('#dlg').hidden=false;held=[];showPage()}
function showPage(){
 const p=DQ.pages[DQ.i];drawPortrait(p.who);
 $('#dwho').textContent=p.name||'';$('#dtext').textContent=p.text;
 const ch=$('#dch');ch.innerHTML='';
 const list=p.choices||[{label:DQ.i<DQ.pages.length-1?'Next':'OK'}];
 const pre=LEVEL==='pre';list.forEach((o,i)=>{const b=document.createElement('button');b.className='btn'+(i>0?' alt':'');if(pre){const lb=p.choices?o.label:'▶️';const m=lb.match(/^(\S+)\s*(.*)$/);b.innerHTML=`<span class="em">${m[1]}</span>${m[2]?`<small>${m[2]}</small>`:''}`;b.setAttribute('aria-label',m[2]||'Next');b.classList.add('pb')}else b.textContent=o.label;b.onclick=ev=>{ev.stopPropagation();choose(o)};ch.appendChild(b)});
 snd('talk');AU.speak(p.who&&p.who.startsWith('shard')?'quiz':p.who,p.text,'replace');
 setTimeout(()=>{const b=ch.querySelector('button');b&&b.focus({preventScroll:true})},30);
}
function choose(o){
 if(o.fn){const d=DQ;closeDlg();o.fn();return}
 if(DQ.i<DQ.pages.length-1){DQ.i++;showPage();return}
 const done=DQ.done;closeDlg();done&&done();
}
function closeDlg(){AU.hush();$('#dlg').hidden=true;DQ=null;updHUD()}
$('#dlg').addEventListener('click',()=>{if(!DQ)return;const p=DQ.pages[DQ.i];if(!p.choices)choose({})});
const who=(id,name,text,choices)=>({who:id,name,text,choices});
const flick=(text,choices)=>who('flick','Flick',text,choices);

// ---- interactions
function interact(e){
 if(e.type==='npc')return e.role==='teacher'?teacherTalk(e.zone):folkTalk(e);
 if(e.type==='sign')return say([who('sign','Signpost',ZD[e.zone].sign)]);
 if(e.type==='tools')return toolHouse();
 if(e.type==='well'){S.hearts=maxH();save();return say([who('well','Village well','You drink the cool, clear water. Your hearts are full again!')])}
 if(e.type==='chest')return openChest(e);
 if(e.type==='gate')return gateTalk(e);
 if(e.type==='boss')return bossTalk();
}
function folkTalk(e){const d=ZD[e.zone].f;S.talked['f'+e.zone]=(S.talked['f'+e.zone]||0)+1;const line=d.lines[(S.talked['f'+e.zone]-1)%d.lines.length];say([who(d.id,d.name,line)])}
function teacherTalk(z){if(LEVEL==='pre')return preTeacher(z);
 const d=ZD[z],T0=d.t;const heal=S.hearts<maxH();S.hearts=maxH();save();
 const tp=(text,ch)=>who(T0.id,T0.name,text,ch);
 if(partsOf(z))return partTeacher(z,heal,tp);
 const start={label:`Start the ${d.chal}`,fn:()=>startMini(z)};
 const sim=simFor(z),simC={label:'🔬 Try my simulator',fn:()=>openSim(sim)},scroll={label:'📜 Show me the scroll',fn:()=>openBoard(z,{start,more})};
 if(S.done[z]){
  return say([tp(`You have mastered ${d.title}, Keeper. Take my notes with you, and come back any time to practice.`,[{label:`Play the ${d.chal} again`,fn:()=>startMini(z,true)},...(sim?[simC]:[]),{label:'📜 See the scroll',fn:()=>openBoard(z,{})},{label:'Read my notes',fn:()=>showNotes(z)},{label:'Goodbye'}])]);
 }
 const more={label:'Tell me more',fn:()=>{const pg=d.lesson.map(t=>tp(t));pg[pg.length-1].choices=[start,{label:'Not yet'}];say(pg)}};
 if(!S.talked[z]){
  S.talked[z]=1;save();
  // The first visit unrolls the lesson scroll; its last step has the challenge, the simulator and "Tell me more".
  if(heal)return say([flick('A rest here filled your hearts back up.')],()=>openBoard(z,{start,more}));
  return openBoard(z,{start,more})||say(quickFor(z).map(t=>tp(t)));
 }
 say([tp(`Ready for the ${d.chal}?`,[start,scroll,...(sim?[simC]:[]),{label:'Not yet'}])]);
}
// A land with two lessons: each lesson gets its own scroll first, then its own lab. The keystone comes after the last lab.
function partTeacher(z,heal,tp){const d=ZD[z],ps=partsOf(z);
 const simC=q=>{const sm=simFor(z,q);return sm?[{label:`🔬 ${SIMS[sm].title}`,fn:()=>openSim(sm)}]:[]};
 const pick=fn=>ps.map((P,q)=>({label:P.title,fn:()=>fn(q)}));
 if(S.done[z]){
  const menu=q=>{const P=ps[q];say([tp(`${P.title}. What would you like?`,[{label:`Play the ${P.chal} again`,fn:()=>startMini(z,true,q)},...simC(q),{label:'📜 See the scroll',fn:()=>openBoard(z,{part:q})},{label:'Goodbye'}])])};
  return say([tp(ps.length>2?`You have mastered all ${ps.length} lessons here, Keeper. Which lesson would you like to practice?`:`You have mastered ${ps.map(P=>P.title).join(' and ')}, Keeper. Which lesson would you like to practice?`,[...pick(menu),{label:'Read my notes',fn:()=>showNotes(z)},{label:'Goodbye'}])]);
 }
 const p=partNow(z),P=ps[p],start=partStart(z,p),more=partMore(z,p);
 if((S.talked[z]|0)<p+1){
  S.talked[z]=p+1;save();
  const go=()=>openBoard(z,{part:p,start,more})||say((P.quick||quickFor(z)).map(t=>tp(t)));
  if(heal)return say([flick('A rest here filled your hearts back up.')],go);
  return go();
 }
 const back=p===1?[{label:`📜 Review ${ps[0].title}`,fn:()=>openBoard(z,{part:0})}]:p>1?[{label:'📜 Review an earlier lesson',fn:()=>say([tp('Which lesson would you like to see again?',[...ps.slice(0,p).map((P,q)=>({label:P.title,fn:()=>openBoard(z,{part:q})})),{label:'Not now'}])])}]:[];
 say([tp(`Ready for the ${P.chal}?`,[start,{label:'📜 Show me the scroll',fn:()=>openBoard(z,{part:p,start,more})},...simC(p),...back,{label:'Not yet'}])]);
}
function openChest(e){
 if(S.chests[e.zone])return say([who('chest','Treasure chest',LEVEL==='pre'?'It is empty. You already looked inside.':'Empty. You already took the Fizz Tonic.')]);
 S.chests[e.zone]=true;S.potions++;snd('pick');save();
 say([who('chest','Treasure chest',LEVEL==='pre'?'You found a treasure chest! Inside is a yummy berry drink.':'You found a Fizz Tonic! In a battle, drink it to get 3 hearts back.')],()=>gainXP(10));
}
function collectShard(e){
 S.shards[e.el]=true;snd('pick');save();
 const z=SYMZ[e.el],nm=e.el==='Fe'?FE.n:EL[z][1];
 say([who(`shard:${e.el}:${ZD[e.zone].key}`,`${nm} (${e.el})`,LEVEL==='pre'?`Sparkle! You found a magic stone. It is called ${nm}.`:`Element shard! ${nm}, atomic number ${z}. ${FACTS[e.el]}`)],()=>gainXP(10));
}
function gateTalk(e){if(LEVEL==='pre')return preGate(e);
 const d=ZD[e.zone],to=ZD[e.to].name;
 if(!S.done[e.zone])return say([who('murk','Murkling','Nobody gets past the Muddle’s goo.'),flick(`It's too strong for us right now. Let's win ${d.t.name}'s challenge first.`)]);
 say([who('murk','Murkling',`You want to reach ${to}? You'll have to beat me first.`,[{label:'Fight!',fn:()=>battle({topic:d.topic,zone:e.zone,hp:3,name:'Murkling',col:'#6d5a8a',onWin:()=>{S.gates[e.zone]=true;save();say([flick(`It popped like a bubble! The way to ${to} is open.`)],()=>gainXP(30))}})},{label:'Not yet'}])]);
}
function bossTalk(){if(LEVEL==='pre')return preBoss();
 if(S.won)return say([who('sign','The Great Table','The Great Table of Elements glows with all seven Keystones. The Vale is in order again.')]);
 S.hearts=maxH();save();
 say([who('boss','The Muddle','So, the little Keeper has all seven Keystones. Let’s see if your head stays clear.'),
  flick('Your hearts are full. The Muddle keeps changing what it’s made of, so watch it and pick the right move!',[{label:'Face the Muddle',fn:()=>battle({topic:'all',hp:8,name:'The Muddle',col:'#4b3a6a',boss:true,onWin:winGame})},{label:'Not yet'}])]);
}
function faint(){
 S.hearts=maxH();P.x=P.fx=START[0];P.y=P.fy=START[1];P.t=1;P.moving=false;F.x=F.fx=START[0];F.y=F.fy=START[1]+1;path=[];pending=null;save();
 mobGrace=3;
 say([flick(`Whew! You fainted, so I carried you back to ${ZD.village.name}. Your hearts are full again.`)]);
}
