// ===== Levels: Grade school (the original lands), High school and College labs =====
let LEVEL='gs';
const LVNAME={pre:'Little Keeper',gs:'Grade school',hs:'High school',col:'College'};
const LVKEY={pre:'keepers-vale-pre-v1',gs:'keepers-vale-v1',hs:'keepers-vale-hs-v1',col:'keepers-vale-col-v1'};
const ZDG={};for(const z of ORDER){const d=ZD[z];ZDG[z]={title:d.title,topic:d.topic,chal:d.chal,lesson:d.lesson,recap:d.recap,flines:d.f.lines,sign:d.sign}}
const LVDATA={};   // filled by hs.js and col.js: {zones:{z:{title,topic,kname,chal,lesson,recap,lab}},qb:{topic:[...]},ending:'...'}
// Each level is one realm. Grade school is the Vale; High school and College are deeper realms picked straight from the title screen
let ACT=0;
const ACTS={pre:['pre'],gs:['gs'],hs:['hs'],col:['col']};
const DEPTHS=['gs','hs','col'];
const SRC=()=>(ACTS[LEVEL]||['gs'])[ACT]||'gs';
const DEPTH=()=>Math.max(0,DEPTHS.indexOf(SRC()));
const VZP=()=>{const s=SRC();return s==='gs'?'':s+':'};
const ZN0={};for(const z of [...ORDER,'heart','sea'])ZN0[z]=ZD[z].name;
const PAL0=JSON.parse(JSON.stringify(PAL));
const WORLDS=[{title:'The Vale'},
 {title:'The Starforge Reaches',tint:[-55,1.05,1],names:{village:'Starforge Citadel',woods:'Silverbark Forest',lake:'Mistral Lagoon',caves:'Prism Depths',ember:'Cinder Crown',marsh:'Glasswater Fen',sky:'Aurora Spire',heart:'Hollow Heart',sea:'The Amber Sea'},
  tock:'Those lands were the basics. Down here, every teacher runs a real lab: gases, stoichiometry, titrations, electrochemistry and nuclear decay.'},
 {title:'The Deep Vale',tint:[150,.65,.82],names:{village:'Obsidian Keep',woods:'Moonroot Wilds',lake:'Tidewell Abyss',caves:'Quartz Labyrinth',ember:'Solar Furnace',marsh:'Alchemist Mire',sky:'Celestial Library',heart:'Core of the Vale',sea:'The Night Sea'},
  tock:'This is the deepest layer of the Vale. The labs here go all the way: the full AP course, then organic and polymer chemistry.'}];
const SHORT0={village:'Hearthmoor'};
function renm(t){if(!t||!DEPTH())return t;if(Array.isArray(t))return t.map(renm);const N=WORLDS[DEPTH()].names;let s=t;for(const z of Object.keys(N))s=s.split(ZN0[z]).join(N[z]);for(const z of Object.keys(SHORT0))s=s.split(SHORT0[z]).join(N[z]);return s}
function tintHex(h,[dh,sm,lm]){const n=parseInt(h.slice(1),16);let r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let H=0,S=0,L=(mx+mn)/2;const d=mx-mn;
 if(d){S=L>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}
 H=((H+dh)%360+360)%360;S=Math.min(1,S*sm);L=Math.min(1,L*lm);
 const f=k=>{const a=S*Math.min(L,1-L),kk=(k+H/30)%12;return L-a*Math.max(-1,Math.min(kk-3,9-kk,1))};
 return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
function applyAct(a){
 ACT=Math.max(0,Math.min(a|0,(ACTS[LEVEL]||['gs']).length-1));const src=SRC(),Wd=WORLDS[DEPTH()]||WORLDS[0];
 for(const z of ORDER){const sz=src==='gs'?ZDG[z]:LVDATA[src].zones[z],d=ZD[z];for(const k of ['title','topic','chal','lesson','recap'])d[k]=sz[k]??ZDG[z][k];
  d.lesson=renm(d.lesson);d.lab=src==='gs'?null:(sz.lab||(sz.parts?()=>sz.parts.flatMap(P=>P.lab()):null));d.parts=src!=='gs'&&sz.parts?sz.parts.map(P=>({...P,lesson:renm(P.lesson)})):null;
  if(d.parts){d.lesson=[...d.lesson,...d.parts.flatMap(P=>P.lesson)];d.recap=d.parts.flatMap(P=>P.recap)}
 d.f.lines=renm(sz.flines||ZDG[z].flines);d.sign=renm(sz.sign||ZDG[z].sign)}
 for(const z of [...ORDER,'heart','sea'])ZD[z].name=DEPTH()&&Wd.names?Wd.names[z]:ZN0[z];
 if(src!=='gs')Object.assign(QB,LVDATA[src].qb);
 for(const z of Object.keys(PAL))for(const k of ['g','g2','p','p2','lf','lf2','lf3'])if(PAL0[z][k])PAL[z][k]=Wd.tint?tintHex(PAL0[z][k],Wd.tint):PAL0[z][k];
 try{cache.clear()}catch(e){}
}
function useLevel(L){
 LEVEL=(L==='pre'||L==='hs'||L==='col')&&LVDATA[L]?L:'gs';SAVEKEY=LVKEY[LEVEL];
 try{document.body.classList.toggle('pre',LEVEL==='pre')}catch(e){}
 applyAct(0);
}
// Saves from before realms: High school and College once started in the grade school lands (old worlds below).
// A save that was still in an earlier world keeps its level, XP and shards and starts its own realm's lands fresh.
const OLDACTS={hs:['gs','hs'],col:['gs','hs','col']};
function actOfSave(o,L){return 0}
function migrateRealm(o,L){if(!o||o.realm===1)return o;o.realm=1;if(!OLDACTS[L])return o;
 const a=o.act!=null?o.act|0:((Object.keys(o.done||{}).length||o.won)?OLDACTS[L].length-1:0);
 if(OLDACTS[L][a]!==L){o.done={};o.gates={};o.talked={};o.chests={};o.won=false;o.intro=false;o.x=START[0];o.y=START[1];o.dir='down';
  o.xp=Math.max(o.xp||0,REALMXP[L]||0);o.hearts=Math.min(10,5+Math.floor(o.xp/100))}
 o.act=0;return o}
const REALMXP={hs:900,col:1800};   // a new realm starts with the level a Keeper who finished the realm before it would have
function syncAct(){if(!S)return;migrateRealm(S,LEVEL);applyAct(0);S.act=ACT}
// ---- lands with two lessons (the Starforge Reaches: thermochemistry, then kinetics)
// Each part has its own scroll, lab, simulator and library entry. S.part[z] counts the parts whose lab is done.
function partsOf(z){const d=ZD[z];return d&&d.parts&&d.parts.length?d.parts:null}
function partNow(z){const ps=partsOf(z);if(!ps)return 0;return Math.min(ps.length-1,(S&&S.part&&S.part[z])|0)}
function partInfo(z,p){const d=ZD[z],ps=partsOf(z);return ps?ps[p|0]:d}
// ---- lab runner: a lab is a list of steps; each step draws into #lab and calls next()
let LABAUTO=null;   // used by the automated tests to finish an interactive step
function runLab(z,rep,part){
 const d=ZD[z],ps=partsOf(z),p=ps?Math.min(ps.length-1,part==null?partNow(z):part|0):0,L=ps?ps[p]:d;const steps=L.lab();let i=0;
 openModal(L.chal,`${LVNAME[LEVEL]} lab ${ORDER.indexOf(z)+1}${ps?'ab'[p]||'':''}: ${L.title}`,`<div class="task" id="tk"></div><div id="lab"></div><div id="fb" class="fb"></div><div id="mcq"></div>`,d.key);
 const next=()=>{LABAUTO=null;fb('');$('#lab').innerHTML='';$('#mcq').innerHTML='';
  if(i<steps.length){steps[i++](next);$('#sheet').scrollTop=0;return}
  const more=ps&&!rep&&p<ps.length-1;
  if(LEVEL==='pre'){$('#tk').textContent='You did it! Tap the trophy to get your Keystone.';$('#mcq').innerHTML='<button class="btn wide go" id="lok" aria-label="Get the Keystone">🏆</button>'}
  else{$('#tk').innerHTML=`Lab complete!<small>${d.t.name} signs your lab notebook.</small>`;
  $('#mcq').innerHTML=more?`<button class="btn wide" id="lok">On to ${ps[p+1].title}</button>`:'<button class="btn wide" id="lok">Claim the Keystone</button>'}
  $('#lok').onclick=()=>more?partDone(z,p):finishMini(z,rep)};
 next();
}
const sup=n=>String(n).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)]||c).join('');
const fx=(v,n)=>Number(v).toFixed(n);
const sig=(v,n)=>{const s=Number(v).toPrecision(n);return /e/.test(s)?Number(s).toString():s};
// multiple-choice step, with an optional figure drawn first
const MC=(task,qs,fig)=>next=>{$('#tk').innerHTML=task;if(fig)$('#lab').innerHTML=fig;mcRun($('#mcq'),qs,next)};
// a single computed question: options are unique strings
const Q=(q,a,w,why)=>({q,a,w:[...new Set(w.filter(x=>x!==a))].slice(0,3),why});
// ---- shared SVG helpers
function plotSVG(series,o){o=o||{};const W=320,H=190,L=44,B=30,T=12,R=12;
 const xs=series.flatMap(s=>s.pts.map(p=>p[0])),ys=series.flatMap(s=>s.pts.map(p=>p[1]));
 const x0=o.x0??Math.min(...xs),x1=o.x1??Math.max(...xs),y0=o.y0??Math.min(0,...ys),y1=o.y1??(Math.max(...ys)*1.08||1);
 const X=x=>L+(x-x0)/(x1-x0||1)*(W-L-R),Y=y=>H-B-(y-y0)/(y1-y0||1)*(H-B-T);
 let s=`<svg viewBox="0 0 ${W} ${H}" class="plot" style="width:100%;max-width:360px;display:block;margin:4px auto;background:#fff;border-radius:12px">`;
 s+=`<line x1="${L}" y1="${H-B}" x2="${W-R}" y2="${H-B}" stroke="#333"/><line x1="${L}" y1="${T}" x2="${L}" y2="${H-B}" stroke="#333"/>`;
 const tk=(a,b,n)=>{const out=[];for(let k=0;k<=n;k++)out.push(a+(b-a)*k/n);return out};
 for(const v of tk(x0,x1,4))s+=`<text x="${X(v)}" y="${H-B+14}" font-size="10" text-anchor="middle">${+v.toFixed(o.xd??1)}</text>`;
 for(const v of tk(y0,y1,4))s+=`<text x="${L-4}" y="${Y(v)+3}" font-size="10" text-anchor="end">${+v.toFixed(o.yd??2)}</text>`;
 if(o.xl)s+=`<text x="${(L+W-R)/2}" y="${H-3}" font-size="11" text-anchor="middle" font-weight="700">${o.xl}</text>`;
 if(o.yl)s+=`<text x="11" y="${(T+H-B)/2}" font-size="11" text-anchor="middle" font-weight="700" transform="rotate(-90 11 ${(T+H-B)/2})">${o.yl}</text>`;
 for(const h of o.hl||[])s+=`<line x1="${L}" x2="${W-R}" y1="${Y(h.y)}" y2="${Y(h.y)}" stroke="${h.c||'#c33'}" stroke-dasharray="4 3"/>`;
 for(const sr of series){const c=sr.c||'#1d7f74';
  if(sr.line!==false&&sr.pts.length>1)s+=`<polyline fill="none" stroke="${c}" stroke-width="2" points="${sr.pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}"/>`;
  if(sr.dots)for(const p of sr.pts)s+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" fill="${c}"/>`;
  if(sr.bars)for(const p of sr.pts)s+=`<rect x="${X(p[0])-5}" y="${Y(p[1])}" width="10" height="${H-B-Y(p[1])}" fill="${c}"/><text x="${X(p[0])}" y="${Y(p[1])-4}" font-size="10" text-anchor="middle">${p[2]||''}</text>`}
 return s+'</svg>'}
// ===== Interactive widgets =====
const WG={};
// Electron configurations: tap subshells in order of energy
const SUBS=['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d','5p'],CAPS={s:2,p:6,d:10};
WG.config=(list)=>next=>{let k=0;
 const one=()=>{const el=list[k];let fill={},left=el.z;
  const cfg=()=>SUBS.filter(s=>fill[s]).map(s=>s+sup(fill[s])).join(' ')||'(empty)';
  const draw=()=>{$('#tk').innerHTML=`Atom ${k+1} of ${list.length}: build the ground-state electron configuration of ${el.name} (${el.sym}, ${el.z} electrons).<small>Tap a subshell to fill it. Lowest energy first: 1s 2s 2p 3s 3p 4s 3d 4p.</small>`;
   $('#lab').innerHTML=`<div class="big2" style="font-size:20px;text-align:center;margin:6px 0">${cfg()}</div><p class="note" style="text-align:center">Electrons left to place: ${left}</p><div class="bins" style="grid-template-columns:repeat(4,minmax(0,1fr))">${SUBS.slice(0,el.z>36?11:8).map(s=>`<button class="btn alt" data-s="${s}" ${fill[s]?'disabled':''}>${s}</button>`).join('')}</div>`;
   $('#lab').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>tap(b.dataset.s))};
  const tap=s=>{const want=SUBS.find(x=>!fill[x]);
   if(s!==want){snd('bad');fb(`Not yet. ${want} is lower in energy, so it fills before ${s}.`,'bad');return}
   const n=Math.min(CAPS[s[1]],left);fill[s]=n;left-=n;snd('pick');fb('');draw();
   if(!left){const nmax=Math.max(...SUBS.filter(x=>fill[x]).map(x=>+x[0]));const val=SUBS.filter(x=>fill[x]&&+x[0]===nmax).reduce((a,x)=>a+fill[x],0);
    snd('good');fb(`${el.name}: ${cfg()}. The outermost shell, n = ${nmax}, holds ${val} electron${val>1?'s':''}.${el.note?' '+el.note:''}`,'good');
    $('#lab').querySelectorAll('[data-s]').forEach(b=>b.disabled=true);
    $('#lab').insertAdjacentHTML('beforeend','<button class="btn wide" id="cfn" style="margin-top:10px">Next</button>');$('#cfn').onclick=()=>{k++;fb('');k<list.length?one():next()}}};
  LABAUTO=()=>{while(left){tap(SUBS.find(x=>!fill[x]))}$('#cfn').click()};
  draw()};
 one()};
// Mass spectrum: read the peaks, work out the average atomic mass
const ISO={Cl:{name:'chlorine',iso:[[34.969,75.78],[36.966,24.22]]},B:{name:'boron',iso:[[10.013,19.9],[11.009,80.1]]},Cu:{name:'copper',iso:[[62.930,69.15],[64.928,30.85]]},Mg:{name:'magnesium',iso:[[23.985,78.99],[24.986,10.00],[25.983,11.01]]},Br:{name:'bromine',iso:[[78.918,50.69],[80.916,49.31]]}};
WG.massSpec=(syms)=>syms.map(s=>{const e=ISO[s];const avg=e.iso.reduce((a,[m,p])=>a+m*p/100,0);const mean=e.iso.reduce((a,[m])=>a+m,0)/e.iso.length;
 const top=e.iso.slice().sort((a,b)=>b[1]-a[1])[0][0];const rev=e.iso.reduce((a,[m],i)=>a+m*e.iso[e.iso.length-1-i][1]/100,0);
 const fig=plotSVG([{pts:e.iso.map(([m,p])=>[m,p,p+'%']),bars:true,line:false,c:'#c0504d'}],{x0:Math.floor(e.iso[0][0])-1,x1:Math.ceil(e.iso[e.iso.length-1][0])+1,y0:0,y1:100,xl:'mass (u)',yl:'abundance (%)',xd:0,yd:0});
 return MC(`Mass spectrometer: a sample of ${e.name} is ionized and sorted by mass.<small>Peaks: ${e.iso.map(([m,p])=>`${fx(m,3)} u at ${p}%`).join(', ')}.</small>`,
  [Q(`What is the average atomic mass of ${e.name}?`,`${fx(avg,2)} u`,[`${fx(mean,2)} u`,`${fx(top,2)} u`,`${fx(rev,2)} u`,`${fx(avg+1,2)} u`],`Weight each isotope by its abundance: ${e.iso.map(([m,p])=>`(${p/100})(${fx(m,3)})`).join(' + ')} = ${fx(avg,2)} u. The answer sits closest to the most common isotope.`)],fig)});
// Lewis structure figure for VSEPR questions
function lewisSVG(m){const n=m.atoms.length+m.lp;const R=62,cx=110,cy=95;let s=`<svg viewBox="0 0 220 190" style="width:100%;max-width:240px;display:block;margin:0 auto;background:#fff;border-radius:12px">`;
 const ang=k=>-Math.PI/2+k*2*Math.PI/n;let k=0;
 for(const [a,b] of m.atoms){const t=ang(k++),x=cx+R*Math.cos(t),y=cy+R*Math.sin(t);const nx=-Math.sin(t)*3,ny=Math.cos(t)*3;
  for(let j=0;j<b;j++){const o=(j-(b-1)/2)*2;s+=`<line x1="${cx+Math.cos(t)*14+nx*o}" y1="${cy+Math.sin(t)*14+ny*o}" x2="${x-Math.cos(t)*14+nx*o}" y2="${y-Math.sin(t)*14+ny*o}" stroke="#333" stroke-width="2"/>`}
  s+=`<text x="${x}" y="${y+6}" font-size="18" font-weight="800" text-anchor="middle">${a}</text>`}
 for(let j=0;j<m.lp;j++){const t=ang(k++),x=cx+26*Math.cos(t),y=cy+26*Math.sin(t),px=-Math.sin(t)*4,py=Math.cos(t)*4;s+=`<circle cx="${x+px}" cy="${y+py}" r="3" fill="#c0504d"/><circle cx="${x-px}" cy="${y-py}" r="3" fill="#c0504d"/>`}
 return s+`<text x="${cx}" y="${cy+7}" font-size="20" font-weight="900" text-anchor="middle">${m.c}</text></svg><p class="note" style="text-align:center">Red dots are lone pairs on the central atom. Lone pairs on the outer atoms are not shown.</p>`}
const SHAPES=['Linear','Trigonal planar','Tetrahedral','Trigonal pyramidal','Bent','Trigonal bipyramidal','Seesaw','T-shaped','Octahedral','Square planar'];
const ANGLES=['180°','120°','109.5°','about 107°','about 104.5°','90° and 120°','90°'];
WG.vsepr=(mols,hyb)=>mols.map(m=>{const qs=[Q(`How many electron domains surround the central ${m.c} atom in ${m.f}?`,String(m.dom),['2','3','4','5','6'],`Count each bonded atom once (a double bond is one domain) plus each lone pair: ${m.atoms.length} + ${m.lp} = ${m.dom}.`),
  Q(`What is the molecular shape of ${m.f}?`,m.shape,shuffle(SHAPES),`${m.dom} domains with ${m.lp} lone pair${m.lp===1?'':'s'} gives a ${m.shape.toLowerCase()} shape. Lone pairs push but are not part of the shape.`),
  Q(`What bond angle do you expect in ${m.f}?`,m.angle,shuffle(ANGLES),m.why)];
 if(hyb)qs.push(Q(`What is the hybridization of the central ${m.c} atom?`,m.hyb,['sp','sp²','sp³','sp³d','sp³d²'],`${m.dom} electron domains need ${m.dom} hybrid orbitals: ${m.hyb}.`));
 return MC(`Model kit: ${m.f}${m.name?', '+m.name:''}.<small>Look at the Lewis structure, then predict the shape.</small>`,qs,lewisSVG(m))});
// Gas piston: change volume and temperature, read the pressure (P = nRT/V)
WG.piston=(tasks)=>next=>{let V=6,T=250,k=0;const nR=0.1;const P=()=>nR*T/V;
 const draw=()=>{const tk=tasks[k];$('#tk').innerHTML=`Task ${k+1} of ${tasks.length}: ${tk.t}<small>The cylinder holds 1.22 mol of gas (nR = 0.100 L·atm/K).</small>`;
  const h=Math.min(130,8+V*4.2);
  $('#lab').innerHTML=`<svg viewBox="0 0 220 170" style="width:100%;max-width:260px;display:block;margin:0 auto"><rect x="60" y="20" width="100" height="140" fill="#eef7f4" stroke="#333" stroke-width="3"/><rect x="62" y="${158-h}" width="96" height="${h}" fill="${T>400?'#ffd0b0':T<200?'#cfe8ff':'#e8f5ff'}"/><rect x="56" y="${150-h}" width="108" height="10" fill="#777"/><rect x="104" y="6" width="12" height="${150-h-4}" fill="#999"/><circle cx="185" cy="60" r="26" fill="#fff" stroke="#333" stroke-width="2"/><text x="185" y="64" text-anchor="middle" font-size="12" font-weight="800">${fx(P(),2)}</text><text x="185" y="100" text-anchor="middle" font-size="11">atm</text></svg>
  <div class="read"><div><span>Volume</span><b>${V.toFixed(1)} L</b></div><div><span>Temperature</span><b>${T} K (${T-273} °C)</b></div><div><span>Pressure</span><b>${fx(P(),2)} atm</b></div></div>
  <div class="bins" style="grid-template-columns:repeat(4,minmax(0,1fr))"><button class="btn alt" id="vd">V −1</button><button class="btn alt" id="vu">V +1</button><button class="btn alt" id="td">T −25</button><button class="btn alt" id="tu">T +25</button></div>`;
  $('#vd').onclick=()=>set(V-1,T);$('#vu').onclick=()=>set(V+1,T);$('#td').onclick=()=>set(V,T-25);$('#tu').onclick=()=>set(V,T+25)};
 const set=(v,t)=>{V=Math.max(1,Math.min(30,v));T=Math.max(100,Math.min(600,t));draw();const tk=tasks[k];
  if(T===tk.T&&Math.abs(P()-tk.P)<.005){snd('good');fb(tk.ok,'good');$('#lab').querySelectorAll('button').forEach(b=>b.disabled=true);
   $('#lab').insertAdjacentHTML('beforeend','<button class="btn wide" id="gn" style="margin-top:10px">Next</button>');$('#gn').onclick=()=>{k++;fb('');k<tasks.length?draw():next()}}};
 LABAUTO=()=>{const tk=tasks[k];while(T<tk.T)$('#tu').click();while(T>tk.T)$('#td').click();const v=nR*tk.T/tk.P;while(V<v-.01)$('#vu').click();while(V>v+.01)$('#vd').click();$('#gn').click()};
 draw()};
// Molecule mixer: 2 H2 + O2 -> 2 H2O, see what is left over
WG.mixer=(tasks)=>next=>{let k=0,h=0,o=0,made=null;
 const mol=(t,c,n)=>Array.from({length:n},()=>`<span class="chip" style="background:${c};margin:2px">${t}</span>`).join('');
 const draw=()=>{const tk=tasks[k];$('#tk').innerHTML=`Task ${k+1} of ${tasks.length}: ${tk.t}<small>2 H₂ + O₂ → 2 H₂O</small>`;
  $('#lab').innerHTML=`<div class="pond" style="border-radius:20px;height:auto;min-height:90px;flex-wrap:wrap;padding:8px;background:#f4fbff;border-color:#9bb">${made?mol('H₂O','#3a8fd0',made.w)+mol('H₂','#8a9aa8',made.h)+mol('O₂','#d04a3a',made.o):mol('H₂','#8a9aa8',h)+mol('O₂','#d04a3a',o)||'<span class="note">Empty flask</span>'}</div>
  <div class="bins" style="grid-template-columns:repeat(4,minmax(0,1fr))"><button class="btn alt" id="ah" ${tk.lock||made?'disabled':''}>Add H₂</button><button class="btn alt" id="ao" ${tk.lock||made?'disabled':''}>Add O₂</button><button class="btn alt" id="em" ${tk.lock?'disabled':''}>Empty</button><button class="btn" id="rx" ${made?'disabled':''}>React!</button></div>`;
  $('#ah').onclick=()=>{if(h<12)h++;draw()};$('#ao').onclick=()=>{if(o<12)o++;draw()};$('#em').onclick=()=>{h=o=0;made=null;fb('');draw()};$('#rx').onclick=react};
 const react=()=>{const tk=tasks[k];const e=Math.min(Math.floor(h/2),o);made={w:2*e,h:h-2*e,o:o-e};draw();
  const lim=made.h<2&&made.o?'H₂':made.o===0&&made.h?'O₂':'neither';
  const r=tk.check(h,o,made);snd(r.ok?'good':'bad');fb(`${made.w} H₂O made. Left over: ${made.h} H₂ and ${made.o} O₂. ${r.msg}`,r.ok?'good':'bad');
  if(r.ok){$('#lab').insertAdjacentHTML('beforeend','<button class="btn wide" id="mn" style="margin-top:10px">Next</button>');$('#mn').onclick=()=>{k++;made=null;fb('');if(k<tasks.length){h=tasks[k].h0||0;o=tasks[k].o0||0;draw()}else next()}}
  else{$('#rx').disabled=true}};
 LABAUTO=()=>{const tk=tasks[k];if(!tk.lock){$('#em').click();while(h<tk.h)$('#ah').click();while(o<tk.o)$('#ao').click()}$('#rx').click();$('#mn').click()};
 h=tasks[0].h0||0;o=tasks[0].o0||0;draw()};
// Calorimeter: run the experiment, read the temperature curve
WG.calor=(c)=>next=>{$('#tk').innerHTML=c.t+'<small>'+c.s+'</small>';
 $('#lab').innerHTML=`<div id="cplot">${plotSVG([{pts:[[0,c.T0],[1,c.T0]]}],{x0:0,x1:5,y0:c.ylo,y1:c.yhi,xl:'time (min)',yl:'temperature (°C)',yd:1,xd:0})}</div><button class="btn wide" id="cgo">${c.go}</button>`;
 $('#cgo').onclick=()=>{const pts=[];for(let t=0;t<=5.001;t+=.25){const r=t<1?c.T0:c.Tf-(c.Tf-c.T0)*Math.exp(-(t-1)*4)-(t>2?(t-2)*c.drift:0);pts.push([t,r])}
  $('#cplot').innerHTML=plotSVG([{pts,dots:false}],{x0:0,x1:5,y0:c.ylo,y1:c.yhi,xl:'time (min)',yl:'temperature (°C)',yd:1,xd:0,hl:[{y:c.Tf}]});
  snd('good');fb(`Highest temperature: ${fx(c.Tf,2)} °C. Starting temperature: ${fx(c.T0,2)} °C.`,'good');
  $('#cgo').outerHTML='<button class="btn wide" id="cn" style="margin-top:8px">Record the data</button>';$('#cn').onclick=next};
 LABAUTO=()=>{$('#cgo').click();$('#cn').click()};};
// The first lab of a two-lesson land is done: the teacher unrolls the next lesson's scroll.
function partDone(z,p){closeModal();snd('win');const d=ZD[z],ps=partsOf(z);S.part=S.part||{};S.part[z]=Math.max(S.part[z]|0,p+1);S.hearts=maxH();save();updHUD();
 const q=p+1;say([who(d.t.id,d.t.name,ps[p].next||`Well done! Next, ${ps[q].title}.`)],()=>{gainXP(25);S.talked[z]=Math.max(S.talked[z]|0,q+1);save();
  openBoard(z,{part:q,start:partStart(z,q),more:partMore(z,q)})||startMini(z,false,q)})}
function partStart(z,q){const P=partInfo(z,q);return {label:`Start the ${P.chal}`,fn:()=>startMini(z,false,q)}}
function partMore(z,q){const d=ZD[z],P=partInfo(z,q);return {label:'Tell me more',fn:()=>{const pg=P.lesson.map(t=>who(d.t.id,d.t.name,t));pg[pg.length-1].choices=[partStart(z,q),{label:'Not yet'}];say(pg)}}}
// Titration: add base from a buret, watch the pH and the indicator
WG.titr=(o)=>next=>{let v=0,pts=[[0,null]];const Va=o.Va,Ca=o.Ca,Cb=o.Cb,veq=Math.round(Ca*Va/Cb*100);
 const pH=vh=>{const V=vh/100,a=Ca*Va,b=Cb*V,tot=Va+V;
  if(!o.Ka){if(Math.abs(a-b)<1e-9)return 7;return b<a?-Math.log10((a-b)/tot):14+Math.log10((b-a)/tot)}
  const Ka=o.Ka;if(b===0){const x=(-Ka+Math.sqrt(Ka*Ka+4*Ka*Ca))/2;return -Math.log10(x)}
  if(b<a-1e-9){return -Math.log10(Ka)+Math.log10(b/(a-b))}
  if(Math.abs(a-b)<1e-9){const Kb=1e-14/Ka,cc=a/tot;return 14+Math.log10(Math.sqrt(Kb*cc))}
  return 14+Math.log10((b-a)/tot)};
 pts=[[0,pH(0)]];
 const color=p=>p>=8.2?`rgba(230,60,160,${Math.min(.85,.25+(p-8.2)*.2)})`:'rgba(220,235,255,.6)';
 const draw=()=>{const p=pH(v);$('#tk').innerHTML=`${o.t}<small>Add ${fx(Cb,3)} M NaOH from the buret. Phenolphthalein turns pink at the endpoint. Stop at the first drop that stays pink.</small>`;
  $('#lab').innerHTML=`<div style="display:flex;gap:10px;align-items:center;justify-content:center"><svg viewBox="0 0 90 150" style="width:90px"><rect x="38" y="4" width="14" height="70" fill="#eef" stroke="#333"/><rect x="39" y="${5+Math.min(68,v/100/50*68)}" width="12" height="${68-Math.min(68,v/100/50*68)}" fill="#cde"/><path d="M15 90 L75 90 L85 145 L5 145 Z" fill="${color(p)}" stroke="#333" stroke-width="2"/></svg>
  <div class="read" style="min-width:150px"><div><span>Base added</span><b>${fx(v/100,2)} mL</b></div><div><span>pH</span><b>${fx(p,2)}</b></div></div></div>${plotSVG([{pts,dots:true}],{x0:0,x1:Math.max(10,Math.ceil(veq/100*1.6/5)*5),y0:0,y1:14,xl:'NaOH added (mL)',yl:'pH',xd:0,yd:0})}
  <div class="bins" style="grid-template-columns:repeat(4,minmax(0,1fr))"><button class="btn alt" data-d="500">+5 mL</button><button class="btn alt" data-d="100">+1 mL</button><button class="btn alt" data-d="10">+0.1 mL</button><button class="btn alt" id="trs">Refill</button></div>`;
  $('#lab').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>add(+b.dataset.d));$('#trs').onclick=()=>{v=0;pts=[[0,pH(0)]];fb('');draw()}};
 const add=d=>{v+=d;const p=pH(v);pts.push([v/100,p]);draw();
  if(p>=8.2){if(v-veq<=10){snd('good');fb(`Pink! Endpoint at ${fx(v/100,2)} mL. ${o.ok}`,'good');$('#lab').querySelectorAll('.bins button').forEach(b=>b.disabled=true);
    $('#lab').insertAdjacentHTML('beforeend','<button class="btn wide" id="tn" style="margin-top:10px">Record the endpoint</button>');$('#tn').onclick=next}
   else{snd('bad');fb('Too far past the endpoint: the flask is bright pink. Tap Refill and try again, going drop by drop near the end.','bad')}}
  else if(v>=veq-100)fb('The pink flashes and fades. You are close: go drop by drop.')};
 LABAUTO=()=>{while(v+500<=veq-100)add(500);while(v+100<=veq-50)add(100);while(pH(v)<8.2)add(10);$('#tn').click()};
 draw()};
// Galvanic cell: pick the anode and cathode, read the voltmeter
const EMF={Mg:-2.37,Zn:-0.76,Fe:-0.44,Pb:-0.13,Cu:0.34,Ag:0.80};const ION={Mg:'Mg²⁺',Zn:'Zn²⁺',Fe:'Fe²⁺',Pb:'Pb²⁺',Cu:'Cu²⁺',Ag:'Ag⁺'};
WG.cell=(tasks)=>next=>{let k=0,an=null,ca=null;
 const draw=()=>{const tk=tasks[k];const E=an&&ca?EMF[ca]-EMF[an]:null;
  $('#tk').innerHTML=`Task ${k+1} of ${tasks.length}: ${tk.t}<small>Standard reduction potentials: ${tk.m.map(m=>`${ION[m]}/${m} ${EMF[m]>0?'+':''}${fx(EMF[m],2)} V`).join(', ')}.</small>`;
  $('#lab').innerHTML=`<svg viewBox="0 0 260 120" style="width:100%;max-width:320px;display:block;margin:0 auto"><rect x="20" y="50" width="80" height="60" fill="#e8f2ff" stroke="#333"/><rect x="160" y="50" width="80" height="60" fill="#e8f2ff" stroke="#333"/><path d="M80 60 L80 40 L180 40 L180 60" fill="none" stroke="#999" stroke-width="8"/><rect x="50" y="30" width="10" height="70" fill="${an?'#888':'#ddd'}"/><rect x="200" y="30" width="10" height="70" fill="${ca?'#c87':'#ddd'}"/><line x1="55" y1="30" x2="55" y2="12" stroke="#333"/><line x1="205" y1="30" x2="205" y2="12" stroke="#333"/><line x1="55" y1="12" x2="205" y2="12" stroke="#333"/><circle cx="130" cy="12" r="11" fill="#fff" stroke="#333"/><text x="130" y="16" text-anchor="middle" font-size="9" font-weight="800">${E===null?'--':fx(E,2)}</text><text x="55" y="118" font-size="10" text-anchor="middle">anode: ${an||'?'}</text><text x="205" y="118" font-size="10" text-anchor="middle">cathode: ${ca||'?'}</text></svg>
  <p class="note">Anode (oxidation, left):</p><div class="bins" style="grid-template-columns:repeat(${tk.m.length},minmax(0,1fr))">${tk.m.map(m=>`<button class="btn ${an===m?'':'alt'}" data-a="${m}">${m}</button>`).join('')}</div>
  <p class="note">Cathode (reduction, right):</p><div class="bins" style="grid-template-columns:repeat(${tk.m.length},minmax(0,1fr))">${tk.m.map(m=>`<button class="btn ${ca===m?'':'alt'}" data-c="${m}">${m}</button>`).join('')}</div>
  <button class="btn wide" id="clk" style="margin-top:10px" ${E===null?'disabled':''}>Close the switch</button>`;
  $('#lab').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{an=b.dataset.a;fb('');draw()});$('#lab').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ca=b.dataset.c;fb('');draw()});
  $('#clk').onclick=check};
 const check=()=>{const tk=tasks[k];const E=EMF[ca]-EMF[an];
  if(an===ca){snd('bad');return fb('The two electrodes must be different metals.','bad')}
  if(E<0){snd('bad');return fb(`The meter reads ${fx(E,2)} V. A negative cell potential means this setup is not spontaneous. Swap the electrodes.`,'bad')}
  if(!tk.ok(an,ca)){snd('bad');return fb(`E° cell = ${fx(EMF[ca],2)} − (${fx(EMF[an],2)}) = ${fx(E,2)} V. ${tk.miss}`,'bad')}
  snd('good');fb(`E° cell = E° cathode − E° anode = ${fx(EMF[ca],2)} − (${fx(EMF[an],2)}) = ${fx(E,2)} V. ${an} is oxidized and ${ION[ca]} is reduced.`,'good');
  $('#clk').outerHTML='<button class="btn wide" id="cn2" style="margin-top:10px">Next</button>';$('#cn2').onclick=()=>{k++;an=ca=null;fb('');k<tasks.length?draw():next()}};
 LABAUTO=()=>{const tk=tasks[k];[an,ca]=tk.best;draw();$('#clk').click();$('#cn2').click()};
 draw()};
// Radioactive decay: watch a sample shrink, one half-life at a time
WG.decay=(o)=>next=>{let n=o.n0,t=0,hist=[[0,o.n0]];const alive=Array(o.n0).fill(1);
 const draw=()=>{$('#tk').innerHTML=`${o.t}<small>Half-life of ${o.iso}: ${o.half} ${o.unit}. Each tap waits one half-life.</small>`;
  $('#lab').innerHTML=`<svg viewBox="0 0 200 100" style="width:100%;max-width:300px;display:block;margin:0 auto;background:#111;border-radius:10px">${alive.map((a,i)=>`<circle cx="${6+(i%40)*4.8}" cy="${6+Math.floor(i/40)*9.6}" r="1.9" fill="${a?'#ffd24a':'#444'}"/>`).join('')}</svg>
  <div class="read"><div><span>Time</span><b>${t} ${o.unit}</b></div><div><span>${o.iso} atoms left</span><b>${n} of ${o.n0}</b></div></div>${plotSVG([{pts:hist,dots:true}],{x0:0,x1:o.half*o.steps,y0:0,y1:o.n0,xl:'time ('+o.unit+')',yl:'atoms left',xd:0,yd:0})}
  <button class="btn wide" id="dw" ${hist.length>o.steps?'disabled':''}>Wait ${o.half} ${o.unit}</button>`;
  $('#dw').onclick=step};
 const step=()=>{for(let i=0;i<alive.length;i++)if(alive[i]&&Math.random()<.5)alive[i]=0;n=alive.reduce((a,b)=>a+b,0);t+=o.half;hist.push([t,n]);draw();snd('pick');
  fb(`About half decayed: ${n} left. Expected: ${Math.round(o.n0/2**(hist.length-1))}.`,'',1);
  if(hist.length>o.steps){snd('good');fb(`After ${o.steps} half-lives, about 1/${2**o.steps} of the sample remains: ${n} of ${o.n0} atoms. Each decay is random, but the half-life is not.`,'good');
   $('#dw').outerHTML='<button class="btn wide" id="dn">Next</button>';$('#dn').onclick=next}};
 LABAUTO=()=>{while($('#dw'))$('#dw').click();$('#dn').click()};
 draw()};
// Kinetics: plot the data three ways and find the straight line
WG.kin=(o)=>next=>{const pts=o.t.map((t,i)=>[t,o.c[i]]);let picked=null;
 const tr={'[A]':c=>c,'ln[A]':c=>Math.log(c),'1/[A]':c=>1/c};
 const draw=g=>{$('#tk').innerHTML=`${o.title}<small>Plot the data each way. The graph that makes a straight line tells you the order.</small>`;
  const ys=pts.map(p=>tr[g||'[A]'](p[1]));
  $('#lab').innerHTML=`<table class="dt" style="width:100%;font-size:13px;text-align:center"><tr><th>t (${o.unit})</th>${o.t.map(t=>`<td>${t}</td>`).join('')}</tr><tr><th>[A] (M)</th>${o.c.map(c=>`<td>${fx(c,3)}</td>`).join('')}</tr></table>
  ${plotSVG([{pts:pts.map((p,i)=>[p[0],ys[i]]),dots:true}],{x0:0,y0:Math.min(0,...ys),y1:Math.max(...ys)*(Math.max(...ys)>0?1.1:.9),xl:'t ('+o.unit+')',yl:g||'[A]',xd:0,yd:2})}
  <div class="bins">${Object.keys(tr).map(k=>`<button class="btn ${g===k?'':'alt'}" data-g="${k}">Plot ${k}</button>`).join('')}</div>
  <p class="note">Which plot is a straight line?</p><div class="bins">${['Zero order: [A]','First order: ln[A]','Second order: 1/[A]'].map((k,i)=>`<button class="btn alt" data-o="${i}">${k}</button>`).join('')}</div>`;
  $('#lab').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>draw(b.dataset.g));
  $('#lab').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(+b.dataset.o===o.order){snd('good');fb(o.ok,'good');$('#lab').querySelectorAll('button').forEach(x=>x.disabled=true);
   $('#lab').insertAdjacentHTML('beforeend','<button class="btn wide" id="kn" style="margin-top:10px">Next</button>');$('#kn').onclick=next}else{snd('bad');fb('Check that plot again: are the points curved?','bad')}})};
 LABAUTO=()=>{$(`[data-o="${o.order}"]`).click();$('#kn').click()};
 draw()};
// Polymer reactor: chain growth (initiate, propagate, terminate) or step growth (alternate monomers, lose water)
WG.poly=(o)=>next=>{let chain=[],stage=0,water=0;
 const draw=()=>{$('#tk').innerHTML=`${o.t}<small>${o.s}</small>`;
  $('#lab').innerHTML=`<div class="task" style="background:#fff;font-family:monospace;font-size:14px;overflow-wrap:anywhere;min-height:44px">${chain.join('–')||'(empty reactor)'}</div>${o.step?`<p class="note">Water released: ${water}</p>`:''}
  <div class="bins" style="grid-template-columns:repeat(${o.btns.length},minmax(0,1fr))">${o.btns.map((b,i)=>`<button class="btn alt" data-b="${i}">${b.l}</button>`).join('')}</div>`;
  $('#lab').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>press(o.btns[+b.dataset.b]))};
 const press=b=>{const r=b.f({chain,stage,water});if(r.err){snd('bad');fb(r.err,'bad');return}chain=r.chain;stage=r.stage??stage;water=r.water??water;snd('pick');fb(r.msg||'');draw();
  if(r.done){snd('good');fb(r.msg,'good');$('#lab').querySelectorAll('button').forEach(x=>x.disabled=true);$('#lab').insertAdjacentHTML('beforeend','<button class="btn wide" id="pn" style="margin-top:10px">Next</button>');$('#pn').onclick=next}};
 LABAUTO=()=>{for(const i of o.auto)press(o.btns[i]);$('#pn').click()};
 draw()};
