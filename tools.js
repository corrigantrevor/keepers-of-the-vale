// ===== The Keeper's Toolkit: found in the Tinker's Workshop (the orange house at the top of the village) =====
// Little Keeper: a picture table and a ball builder, all spoken.
// Grade school: calculator, table of all 118 elements, molecule builder.
// Starforge Reaches and Deep Vale: science calculator with constants, trend tables
// (electronegativity, atom size, ionization energy), molecule builder with shapes.
// The toolkit opens over whatever is on screen (a challenge, lab or battle stays where it was).
const PTZ={};PT.forEach(r=>PTZ[r[1]]=r);
const PTFAMC={'Nonmetal':'#8fd694','Noble gas':'#b9a7f2','Alkali metal':'#ff9f7a','Alkaline earth metal':'#ffd27a','Metalloid':'#9fd8e0','Halogen':'#f7a8d0','Other metal':'#c9cfd6','Transition metal':'#e8b98a','Lanthanide':'#f3d0e8','Actinide':'#d6c4ea'};
const hasTools=()=>!!(S&&S.tools);
const advTools=()=>LEVEL==='hs'||LEVEL==='col';
let TL={tab:null,view:'fam',sel:null,calc:'',ans:0,just:false,mol:null};
function toolHouse(){
 const first=!S.tools;S.tools=true;save();updTools();
 const open={label:LEVEL==='pre'?'🧰':'Open the toolkit',fn:()=>openTools()};
 const shop=(t,ch)=>who('house','Tinker’s Workshop',t,ch);
 if(LEVEL==='pre'){
  if(first)return say([flick('Look! A toolbox for you!'),shop('Tap the toolbox at the top to see pictures of the elements, and to build with balls.',[open,{label:'👋'}])]);
  return say([shop('Your toolbox is at the top. Tap it any time!',[open,{label:'👋'}])]);
 }
 const what=advTools()?'a science calculator, element tables that show the trends, and a molecule builder':'a calculator, a table of every element, and a molecule builder';
 if(first)return say([flick('This is the Tinker’s Workshop. Keepers leave their tools here.'),
  shop(`You found the Keeper’s Toolkit: ${what}.`),
  shop('Tap Tools at the top any time, even in the middle of a challenge or a battle.',[open,{label:'Thanks!'}])],()=>gainXP(10));
 say([shop('Your toolkit is ready. Tap Tools at the top any time.',[open,{label:'Goodbye'}])]);
}
function updTools(){const b=$('#tbtn');if(b)b.hidden=!hasTools();const m=$('#mtl');if(m)m.hidden=!hasTools()}
function closeTools(){const t=$('#tools');if(!t||t.hidden)return;t.hidden=true;AU.hush();$('#tlb').innerHTML='';const f=TL.back;TL.back=null;f&&f.focus&&f.focus({preventScroll:true})}
function openTools(tab){
 if(!hasTools())return;AU.hush();held=[];
 const pre=LEVEL==='pre';
 const tabs=pre?[['pics','🖼️','Pictures'],['balls','⚪','Build'],['sims','🔬','Try it']]:[['calc','🔢','Calculator'],['table','🧪','Elements'],['mol','⚛️','Molecules'],['sims','🔬','Sims']];
 tab=tab||TL.tab||tabs[0][0];if(!tabs.some(t=>t[0]===tab))tab=tabs[0][0];TL.tab=tab;
 TL.back=document.activeElement;
 $('#tools').hidden=false;
 $('#tlh').innerHTML=`<div class="tabs" role="tablist">${tabs.map(([k,i,l])=>`<button role="tab" data-tt="${k}" class="${k===tab?'on':''}" aria-label="${l}">${pre?`<span class="em">${i}</span>`:l}</button>`).join('')}</div><button class="x" id="tlx" aria-label="Close the toolkit">${pre?'✖️':'Close'}</button>`;
 $('#tlh').querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{AU.hush();$('#tlh').querySelectorAll('[data-tt]').forEach(x=>x.classList.toggle('on',x===b));TL.tab=b.dataset.tt;toolTab()});
 $('#tlx').onclick=closeTools;
 toolTab();
 setTimeout(()=>{const x=$('#tlx');x&&x.focus({preventScroll:true})},30);
}
function toolTab(){const b=$('#tlb');b.scrollTop=0;({calc:calcTool,table:tableTool,mol:molTool,pics:picTool,balls:ballTool,sims:simTool})[TL.tab](b)}
// ---------- simulators: every land's simulator you have met (all of them in the two realms, where the library lists them too)
function simTool(b){const pre=LEVEL==='pre',all=LEVEL==='hs'||LEVEL==='col';
 const met=z=>all||(S.seen&&S.seen[z])||(S.done&&S.done[z])||(S.talked&&S.talked[z]);
 const L=ORDER.flatMap(z=>(partsOf(z)||[0]).map((_,q)=>[z,q])).filter(([z,q])=>simFor(z,q)),have=L.filter(([z,q])=>met(z)&&(!q||all||(S.done&&S.done[z])||partNow(z)>=q));
 if(pre){b.innerHTML=have.length?`<div class="simlist">${have.map(([z,q])=>`<button class="btn alt pb" data-s="${z}" data-p="${q}" aria-label="${SIMS[simFor(z,q)].title}" style="font-size:40px;justify-content:center">${(PREPIC[z]||['🔬'])[1]||'🔬'}</button>`).join('')}</div>`:`<p class="note" style="font-size:40px;text-align:center">👋🧑‍🏫 ➡️ 🔬</p>`;}
 else b.innerHTML=`<p class="note">${all?'Every simulator in this realm. Move the sliders and watch the numbers change.':'A teacher’s simulator shows up here once you have met that teacher.'}</p><div class="simlist">${have.map(([z,q])=>{const sp=SIMS[simFor(z,q)];return `<button class="btn alt" data-s="${z}" data-p="${q}"><span style="font-size:24px">🔬</span><span><b>${sp.title}</b><small>${partInfo(z,q).title} · ${ZD[z].t.name}</small></span></button>`}).join('')}</div>${have.length<L.length?`<p class="note">${L.length-have.length} more to find.</p>`:''}`;
 b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{AU.unlock();snd('pick');openSim(simFor(x.dataset.s,+x.dataset.p||0))})}

// ---------- calculator: a small parser, no eval
const CONSTS=[['N<sub>A</sub>','Nₐ',6.02214076e23,'Avogadro’s number, per mole'],['R','R',8.314462618,'gas constant, J/(mol·K)'],['R<small>atm</small>','Rₐ',0.082057366,'gas constant, L·atm/(mol·K)'],
 ['h','h',6.62607015e-34,'Planck’s constant, J·s'],['c','c',2.99792458e8,'speed of light, m/s'],['F','F',96485.33212,'Faraday constant, C/mol'],['k<sub>B</sub>','kᴮ',1.380649e-23,'Boltzmann constant, J/K'],['e','ℯ',Math.E,'the number e']];
function calcEval(src){
 const s=src.replace(/\s+/g,'');let i=0;
 const fail=()=>{throw new Error('x')};
 const num=()=>{const m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);if(!m)return null;i+=m[0].length;return parseFloat(m[0])};
 function prim(){
  if(s[i]==='('){i++;const v=expr();if(s[i]===')')i++;return v}
  for(const [nm,f] of [['√',Math.sqrt],['log',Math.log10],['ln',Math.log]]){if(s.startsWith(nm,i)){i+=nm.length;return f(unary())}}
  if(s.startsWith('Ans',i)){i+=3;return TL.ans}
  for(const c of CONSTS)if(s.startsWith(c[1],i)){i+=c[1].length;return c[2]}
  if(s[i]==='π'){i++;return Math.PI}
  const n=num();if(n===null)fail();return n}
 function post(){let v=prim();for(;;){if(s[i]==='²'){i++;v=v*v}else if(s[i]==='E'){i++;let sg=1;if(s[i]==='−'||s[i]==='-'){sg=-1;i++}else if(s[i]==='+')i++;const n=num();if(n===null)fail();v=v*Math.pow(10,sg*n)}else break}
  // implied multiplication: 2(3), 2π, 3Nₐ
  if(i<s.length&&/[(√lAπNRhcFkℯ]/.test(s[i])&&!/^E/.test(s.slice(i)))return v*post();return v}
 function pow(){const b=post();if(s[i]==='^'){i++;return Math.pow(b,unary())}return b}
 function unary(){if(s[i]==='−'||s[i]==='-'){i++;return -unary()}if(s[i]==='+'){i++;return unary()}return pow()}
 function term(){let v=unary();for(;;){const c=s[i];if(c==='×'||c==='*'){i++;v*=unary()}else if(c==='÷'||c==='/'){i++;v/=unary()}else break}return v}
 function expr(){let v=term();for(;;){const c=s[i];if(c==='+'){i++;v+=term()}else if(c==='−'||c==='-'){i++;v-=term()}else break}return v}
 if(!s)return null;const v=expr();if(i<s.length)fail();return v}
const SUPD='⁰¹²³⁴⁵⁶⁷⁸⁹';
function fmtNum(v){if(!isFinite(v))return isNaN(v)?'Not a number':'Too big';if(v===0)return '0';
 const a=Math.abs(v);if(a>=1e10||a<1e-5){let [m,e]=v.toExponential(6).split('e');m=m.replace(/\.?0+$/,'');const n=+e;return `${m.replace('-','−')} × 10${(n<0?'⁻':'')+String(Math.abs(n)).split('').map(d=>SUPD[+d]).join('')}`}
 return String(+v.toPrecision(10)).replace('-','−')}
function calcTool(b){
 const adv=advTools();
 const K=adv?[['C','clr'],['(','('],[')',')'],['⌫','del'],['÷','÷'],['x²','²'],['xʸ','^'],['√','√('],['log','log('],['ln','ln('],
  ['7','7'],['8','8'],['9','9'],['×','×'],['×10ˣ','E'],['4','4'],['5','5'],['6','6'],['−','−'],['(−)','−'],['1','1'],['2','2'],['3','3'],['+','+'],['Ans','Ans'],['0','0'],['.','.'],['π','π'],['=','=']]
  :[['C','clr'],['(','('],[')',')'],['⌫','del'],['7','7'],['8','8'],['9','9'],['÷','÷'],['4','4'],['5','5'],['6','6'],['×','×'],['1','1'],['2','2'],['3','3'],['−','−'],['0','0'],['.','.'],['=','='],['+','+']];
 b.innerHTML=`<div class="cdisp"><div id="cexp" aria-live="polite"></div><div id="cres"></div></div>
  <div class="ckeys ${adv?'c5':'c4'}">${K.map(([l,v])=>`<button data-c="${v}" class="${v==='='?'eq':/^[0-9.]$/.test(v)?'d':''}${v==='clr'?' cl':''}"${v==='='?' style="grid-column:span '+(adv?1:1)+'"':''}>${l}</button>`).join('')}</div>
  ${adv?`<div class="note" style="margin:8px 0 4px">Constants (tap to use)</div><div class="consts">${CONSTS.map((c,k)=>`<button data-k="${k}"><b>${c[0]}</b><small>${fmtNum(c[2])}</small></button>`).join('')}</div><div class="note" id="cnote" style="min-height:20px"></div>
   <p class="note">log is base 10 and ln is base e. ×10ˣ writes a power of ten, so 6.02 ×10ˣ 23 is 6.02 × 10²³.</p>`:''}`;
 const show=()=>{$('#cexp').textContent=TL.calc||'0';let r='';if(TL.calc&&!TL.just){try{const v=calcEval(TL.calc);if(v!==null&&isFinite(v))r='= '+fmtNum(v)}catch(e){}}$('#cres').textContent=r};
 const press=v=>{
  if(v==='clr'){TL.calc='';TL.just=false}
  else if(v==='del'){TL.calc=TL.calc.replace(/(Ans|log\(|ln\(|√\(|Nₐ|Rₐ|kᴮ|.)$/,'');TL.just=false}
  else if(v==='='){if(!TL.calc)return;try{const x=calcEval(TL.calc);if(x===null)return;TL.ans=x;$('#cexp').textContent=TL.calc+' =';$('#cres').textContent=fmtNum(x);TL.calc=String(x).replace('e','E').replace('-','−');TL.just=true;return}catch(e){$('#cres').textContent='Check the brackets and signs';return}}
  else{if(TL.just&&/^[0-9.(√lπ]|^Ans|^[NRhcFkℯ]/.test(v))TL.calc='';TL.just=false;TL.calc+=v}
  show()};
 b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>press(x.dataset.c));
 b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{const c=CONSTS[+x.dataset.k];press(c[1]);$('#cnote').textContent=`${c[1]} = ${fmtNum(c[2])}, ${c[3]}`});
 TL.press=press;show();
}

// ---------- periodic tables
const VIEWS={fam:{name:'Families'},mass:{name:'Atomic mass'},en:{name:'Electronegativity',k:8,unit:'',tip:'Electronegativity is how hard an atom pulls on shared electrons. It rises across a period, left to right, and up a group, so fluorine pulls hardest. Noble gases have no value because they rarely share electrons.',src:'Pauling scale'},
 rad:{name:'Atom size',k:9,unit:' pm',tip:'Atoms get bigger down a group, because each row adds a shell of electrons. They get smaller across a period, because more protons pull the same shell in tighter.',src:'Covalent radius in picometers'},
 ie:{name:'Ionization energy',k:10,unit:' kJ/mol',tip:'Ionization energy is the energy to pull off the first electron. It rises across a period and up a group, so helium holds its electrons tightest and cesium lets go most easily.',src:'First ionization energy'}};
function ramp(t){// light yellow → orange → deep purple
 const st=[[255,244,196],[253,190,110],[240,110,80],[190,60,110],[100,40,130]];const x=Math.max(0,Math.min(1,t))*(st.length-1);const i=Math.min(st.length-2,Math.floor(x)),f=x-i;
 const c=st[i].map((v,k)=>Math.round(v+(st[i+1][k]-v)*f));return {bg:`rgb(${c})`,fg:(c[0]*.299+c[1]*.587+c[2]*.114)<140?'#fff':'#1d2827'}}
function ptPos(r){const [z,, , ,g,p]=r;if(g)return [p,g];if(z>=58&&z<=71)return [9,z-54];if(z>=90&&z<=103)return [10,z-86];return [p,3]}
function tableTool(b){
 const adv=advTools();const views=adv?['fam','en','rad','ie']:['fam'];if(!views.includes(TL.view))TL.view='fam';
 b.innerHTML=`${adv?`<div class="vchips">${views.map(v=>`<button data-v="${v}" class="${v===TL.view?'on':''}">${VIEWS[v].name}</button>`).join('')}</div>`:''}
  <div id="pdet" class="pdet"></div><div class="pt18" id="pt18"></div><div id="pleg"></div>`;
 b.querySelectorAll('[data-v]').forEach(x=>x.onclick=()=>{TL.view=x.dataset.v;b.querySelectorAll('[data-v]').forEach(y=>y.classList.toggle('on',y===x));drawPT()});
 drawPT();
}
function drawPT(){
 const V=VIEWS[TL.view];const vals=V.k?PT.map(r=>r[V.k]).filter(v=>v!=null):[];const lo=Math.min(...vals),hi=Math.max(...vals);
 let h='';const cells={};PT.forEach(r=>{const [row,col]=ptPos(r);cells[row+','+col]=r});
 for(let row=1;row<=10;row++){if(row===8){h+='<i class="ptgap"></i>';continue}
  for(let col=1;col<=18;col++){const r=cells[row+','+col];
   if(!r){h+=row===6&&col===3||row===7&&col===3?'<i></i>':'<i></i>';continue}
   let st,val='';
   if(V.k){const v=r[V.k];if(v==null)st='background:#ece8de;color:#9a9486';else{const c=ramp((v-lo)/(hi-lo));st=`background:${c.bg};color:${c.fg}`;val=V.k===8?v.toFixed(2):String(v)}}
   else st=`background:${PTFAMC[r[6]]}`;
   h+=`<button class="pc${TL.sel===r[0]?' sel':''}" data-z="${r[0]}" style="${st}" aria-label="${r[2]}"><span>${r[1]}</span>${val?`<small>${val}</small>`:''}</button>`}}
 $('#pt18').innerHTML=h;
 $('#pt18').querySelectorAll('.pc').forEach(x=>x.onclick=()=>{TL.sel=+x.dataset.z;$('#pt18').querySelectorAll('.pc').forEach(y=>y.classList.toggle('sel',y===x));detPT()});
 $('#pleg').innerHTML=V.k?`<div class="leg"><span>${V.k===8?lo.toFixed(2):lo}${V.unit}</span><i style="background:linear-gradient(90deg,${[0,.25,.5,.75,1].map(t=>ramp(t).bg).join(',')})"></i><span>${V.k===8?hi.toFixed(2):hi}${V.unit}</span></div><p class="note">${V.tip}</p><p class="note"><small>${V.src}. Grey squares have no measured value.</small></p>`
  :`<div class="fams">${Object.keys(PTFAMC).map(f=>`<span class="note"><i class="dot" style="background:${PTFAMC[f]}"></i> ${f}</span>`).join('')}</div><p class="note">Rows are periods and columns are groups. Elements in the same group act alike. The two rows at the bottom fit into period 6 and period 7.</p>`;
 detPT();
}
function detPT(){
 const e=$('#pdet');if(!e)return;const r=PT[(TL.sel||0)-1];
 if(!r){e.innerHTML=`<div class="note">Tap an element to read about it.</div>`;return}
 const [z,sym,name,mass,g,p,fam,conf,en,rad,ie,calc]=r;const adv=advTools();
 const bits=[`Atomic number <b>${z}</b>`,`Atomic mass <b>${mass}</b>${mass[0]==='['?' (most stable isotope)':''}`];
 if(adv){bits.push(`Electronegativity <b>${en==null?'none':en.toFixed(2)}</b>`,`Size <b>${rad==null?'unknown':rad+' pm'}</b>`,`Ionization energy <b>${ie==null?'unknown':ie+' kJ/mol'}</b>${calc?' (calculated)':''}`,`Electrons <b>${conf}</b>`)}
 bits.push(`${g?'Group '+g+', p':'P'}eriod ${p}`);
 e.innerHTML=`<div class="pbig" style="background:${PTFAMC[fam]}"><small>${z}</small><b>${sym}</b></div><div><b>${name}</b> · ${fam.toLowerCase()}<div class="pbits">${bits.map(x=>`<span>${x}</span>`).join('')}</div></div>`;
}

// ---------- molecule builder: atoms on a small grid, tap the gap between two atoms to add a bond
const MB_EL=()=>advTools()?['H','C','N','O','F','Cl','Br','S','P','B']:['H','C','N','O','Cl'];
const VAL={H:[1],C:[4],N:[3],O:[2],F:[1],Cl:[1],Br:[1],I:[1],S:[2],P:[3],B:[3]};
const VAL_ADV={S:[2,4,6],P:[3,5]};
const VE={H:1,B:3,C:4,N:5,O:6,F:7,Cl:7,Br:7,I:7,S:6,P:5};
const MB_COL={H:'#ffffff',C:'#3b3b3b',N:'#3d6fe0',O:'#e53935',F:'#9be06a',Cl:'#3fbf5a',Br:'#a5402a',S:'#f2d12f',P:'#f08c2a',B:'#f6b8a2'};
const MOLNAMES={'H2':'hydrogen gas','O2':'oxygen gas','N2':'nitrogen gas','F2':'fluorine gas','Cl2':'chlorine gas','Br2':'bromine','H2O':'water','H2O2':'hydrogen peroxide','CO2':'carbon dioxide','CH4':'methane','H3N':'ammonia',
 'C2H6':'ethane','C2H4':'ethene (ethylene)','C2H2':'ethyne (acetylene)','C3H8':'propane','C3H6':'propene','C3H4':'propyne','C5H12':'pentane (or an isomer)','C6H6':'benzene','C6H12':'cyclohexane','C4H8':'cyclobutane or a butene',
 'CH4O':'methanol','CH2O':'formaldehyde (methanal)','CH2O2':'formic acid','CHN':'hydrogen cyanide','ClH':'hydrogen chloride','FH':'hydrogen fluoride','BrH':'hydrogen bromide','CH3Cl':'chloromethane','CH2Cl2':'dichloromethane','CHCl3':'chloroform','CCl4':'carbon tetrachloride','CH3F':'fluoromethane','CF4':'carbon tetrafluoride',
 'H4N2':'hydrazine','Cl3P':'phosphorus trichloride','F3P':'phosphorus trifluoride','H2S':'hydrogen sulfide','H3P':'phosphine','BH3':'borane','BF3':'boron trifluoride','BCl3':'boron trichloride','F3N':'nitrogen trifluoride','F2O':'oxygen difluoride','O2S':'sulfur dioxide','O3S':'sulfur trioxide','H2O4S':'sulfuric acid','H3O4P':'phosphoric acid','Cl5P':'phosphorus pentachloride','F6S':'sulfur hexafluoride',
 'CH4N2O':'urea','C2H3N':'acetonitrile','HNO':'nitroxyl','C2H5Cl':'chloroethane','CS2':'carbon disulfide','COS':'carbonyl sulfide','ClHO':'hypochlorous acid','C2H4O':'acetaldehyde (ethanal)','C2H5N':'an imine'};
function hill(cnt){const ks=Object.keys(cnt);const out=[];const add=k=>{out.push(k+(cnt[k]>1?cnt[k]:''))};
 if(cnt.C){add('C');if(cnt.H)add('H');ks.filter(k=>k!=='C'&&k!=='H').sort().forEach(add)}else ks.sort().forEach(add);return out.join('')}
// Hill order is used to look names up; these are shown the way chemists usually write them
const MOLSHOW={'H3N':'NH3','ClH':'HCl','FH':'HF','BrH':'HBr','H4N2':'N2H4','O2S':'SO2','O3S':'SO3','F2O':'OF2','F3N':'NF3','H3P':'PH3','Cl5P':'PCl5','F6S':'SF6','H2O4S':'H2SO4','H3O4P':'H3PO4','ClHO':'HOCl','CHN':'HCN','Cl3P':'PCl3','F3P':'PF3'};
const pretty=f=>(MOLSHOW[f]||f).replace(/\d+/g,d=>d.split('').map(x=>SUB[+x]).join(''));
function newMol(){return {cols:5,rows:4,a:Array(20).fill(null),h:{},v:{},pick:'C',look:false,focus:null}}
function molTool(b){
 if(!TL.mol)TL.mol=newMol();const M=TL.mol;const adv=advTools();
 b.innerHTML=`<div class="mbpal">${MB_EL().map(s=>`<button data-e="${s}" class="mbe${M.pick===s&&!M.look?' on':''}" style="--ac:${MB_COL[s]}" aria-label="${PTZ[s][2]}"><b>${s}</b></button>`).join('')}
  <button data-e="erase" class="mbe tool${M.pick==='erase'&&!M.look?' on':''}" aria-label="Eraser">🧽</button>${adv?`<button data-e="look" class="mbe tool${M.look?' on':''}" aria-label="Look at the shape around an atom">🔍</button>`:''}</div>
  <p class="note" id="mbhint"></p><div class="mbg" id="mbg"></div><div id="mbout" class="mbout"></div>
  <div style="display:flex;gap:8px;margin-top:8px"><button class="btn alt" id="mbh" style="flex:1">Fill with H</button><button class="btn alt" id="mbc" style="flex:1">Clear</button></div>`;
 b.querySelectorAll('[data-e]').forEach(x=>x.onclick=()=>{const e=x.dataset.e;if(e==='look'){M.look=!M.look}else{M.look=false;M.pick=e}
  b.querySelectorAll('[data-e]').forEach(y=>y.classList.toggle('on',y.dataset.e==='look'?M.look:(!M.look&&y.dataset.e===M.pick)));hint()});
 $('#mbc').onclick=()=>{TL.mol=newMol();TL.mol.pick=M.pick;molTool(b)};
 $('#mbh').onclick=()=>{fillH(M);drawMol()};
 const hint=()=>{$('#mbhint').textContent=M.look?'Tap an atom to see the shape around it.':M.pick==='erase'?'Tap an atom to take it away.':`Tap a spot to put ${PTZ[M.pick][2].toLowerCase()} there. Tap the gap between two atoms to add a bond. Tap again for a double or triple bond.`};
 hint();drawMol();
}
const mbN=(M,i)=>{const c=M.cols,x=i%c,y=(i-x)/c,o=[];if(x>0)o.push([i-1,'h',i-1]);if(x<c-1)o.push([i+1,'h',i]);if(y>0)o.push([i-c,'v',i-c]);if(y<M.rows-1)o.push([i+c,'v',i]);return o};
const mbBonds=(M,i)=>mbN(M,i).reduce((s,[,k,j])=>s+(M[k][j]||0),0);
const mbNb=(M,i)=>mbN(M,i).filter(([n,k,j])=>M[k][j]&&M.a[n]);
function okVal(el,b){return (advTools()&&VAL_ADV[el]||VAL[el]).includes(b)}
function freeOf(el,b){const vs=(advTools()&&VAL_ADV[el]||VAL[el]);const nx=vs.find(v=>v>=b);return nx===undefined?-(b-vs[vs.length-1]):nx-b}
function fillH(M){for(let i=0;i<M.a.length;i++){const el=M.a[i];if(!el||el==='H')continue;let f=freeOf(el,mbBonds(M,i));
 for(const [n,k,j] of mbN(M,i)){if(f<=0)break;if(!M.a[n]&&!M[k][j]){M.a[n]='H';M[k][j]=1;f--}}}}
function drawMol(){
 const M=TL.mol,c=M.cols;let h='';
 for(let y=0;y<M.rows;y++){
  for(let x=0;x<c;x++){const i=y*c+x,el=M.a[i];
   if(el){const b=mbBonds(M,i),f=freeOf(el,b);h+=`<button class="mba${M.focus===i?' foc':''}" data-i="${i}" style="--ac:${MB_COL[el]}" aria-label="${PTZ[el][2]}"><b>${el}</b>${f!==0?`<i class="${f<0?'bad':''}">${f<0?'!':f}</i>`:''}</button>`}
   else h+=`<button class="mba empty" data-i="${i}" aria-label="Empty spot"></button>`;
   if(x<c-1){const k=M.h[i]||0,ok=el&&M.a[i+1];h+=`<button class="mbb h b${k}" data-b="h${i}"${ok?'':' disabled'} aria-label="Bond"><i></i><i></i><i></i></button>`}}
  if(y<M.rows-1)for(let x=0;x<c;x++){const i=y*c+x,k=M.v[i]||0,ok=M.a[i]&&M.a[i+c];h+=`<button class="mbb v b${k}" data-b="v${i}"${ok?'':' disabled'} aria-label="Bond"><i></i><i></i><i></i></button>`;if(x<c-1)h+='<span></span>'}}
 $('#mbg').innerHTML=h;
 $('#mbg').querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{const i=+x.dataset.i;
  if(M.look){if(M.a[i]){M.focus=i;drawMol()}return}
  if(M.pick==='erase'){M.a[i]=null;for(const [,k,j] of mbN(M,i))M[k][j]=0;M.focus=null}
  else{if(M.a[i]!==M.pick){M.a[i]=M.pick;for(const [,k,j] of mbN(M,i))if(M[k][j]&&M.pick==='H'&&M[k][j]>1)M[k][j]=1}}
  drawMol()});
 $('#mbg').querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{const k=x.dataset.b[0],j=+x.dataset.b.slice(1);M[k][j]=((M[k][j]||0)+1)%4;
  const a1=M.a[j],a2=M.a[j+(k==='h'?1:c)];if((a1==='H'||a2==='H'||a1==='F'||a2==='F'||a1==='Cl'||a2==='Cl'||a1==='Br'||a2==='Br')&&M[k][j]>1)M[k][j]=0;drawMol()});
 molReport();
}
function molReport(){
 const M=TL.mol,out=$('#mbout');const at=[];M.a.forEach((e,i)=>{if(e)at.push(i)});
 if(!at.length){out.innerHTML='';return}
 // connected pieces
 const seen=new Set(),parts=[];for(const s of at){if(seen.has(s))continue;const q=[s],pc=[];seen.add(s);while(q.length){const i=q.pop();pc.push(i);for(const [n] of mbNb(M,i))if(!seen.has(n)){seen.add(n);q.push(n)}}parts.push(pc)}
 const cnt={};at.forEach(i=>cnt[M.a[i]]=(cnt[M.a[i]]||0)+1);
 const f=hill(cnt);const mass=at.reduce((s,i)=>s+parseFloat(PTZ[M.a[i]][3]),0);
 const open=at.filter(i=>freeOf(M.a[i],mbBonds(M,i))>0),over=at.filter(i=>freeOf(M.a[i],mbBonds(M,i))<0);
 let msg;
 if(over.length)msg=`<b class="bad">Too many bonds on ${[...new Set(over.map(i=>PTZ[M.a[i]][2].toLowerCase()))].join(' and ')}.</b> ${over.map(i=>M.a[i]).filter((v,k,a)=>a.indexOf(v)===k).map(e=>`${PTZ[e][2]} makes ${(advTools()&&VAL_ADV[e]||VAL[e]).join(' or ')} bond${(VAL[e][0]>1||VAL_ADV[e])?'s':''}`).join('. ')}.`;
 else if(parts.length>1)msg=`These are ${parts.length} separate pieces. Join them with bonds to make one molecule.`;
 else if(open.length)msg=`Almost! The numbers show how many more bonds each atom wants. ${advTools()?'Tap Fill with H to finish it with hydrogen.':'Add more atoms and bonds, or tap Fill with H.'}`;
 else{const nm=molName(f,M,at);msg=`<b class="good">A complete molecule!</b> ${nm?`This is <b>${nm}</b>.`:'This one isn’t in my list, but every atom has the right number of bonds.'}`}
 let shape='';if(advTools()&&M.focus!=null&&M.a[M.focus])shape=`<div class="mbshape">${shapeAt(M,M.focus)}</div>`;
 out.innerHTML=`<div class="mbf"><b>${pretty(f)}</b><span>${mass.toFixed(2)} g/mol</span></div><div class="note">${msg}</div>${shape}`;
}
function molName(f,M,at){
 const nb=i=>mbNb(M,i).map(([n,k,j])=>({el:M.a[n],o:M[k][j]}));
 const has=(el,test)=>at.some(i=>M.a[i]===el&&test(nb(i)));
 if(f==='C2H6O')return has('O',n=>n.filter(x=>x.el==='C').length===2)?'dimethyl ether':'ethanol';
 if(f==='C4H10')return has('C',n=>n.filter(x=>x.el==='C').length===3)?'isobutane (2-methylpropane)':'butane';
 if(f==='C2H4O2')return has('O',n=>n.filter(x=>x.el==='C').length===2)?'methyl formate':'acetic acid';
 if(f==='C3H6O'){if(has('C',n=>n.some(x=>x.el==='O'&&x.o===2)&&n.filter(x=>x.el==='C').length===2))return 'acetone';if(has('C',n=>n.some(x=>x.el==='O'&&x.o===2)))return 'propanal';return null}
 if(f==='C3H8O')return has('O',n=>n.filter(x=>x.el==='C').length===2)?'methoxyethane (ethyl methyl ether)':has('C',n=>n.some(x=>x.el==='O')&&n.filter(x=>x.el==='C').length===2)?'isopropyl alcohol (2-propanol)':'1-propanol';
 if(f==='C3H6')return 'propene';
 return MOLNAMES[f]||null}
function shapeAt(M,i){
 const el=M.a[i],n=mbNb(M,i).length,b=mbBonds(M,i);const lp=Math.max(0,Math.round((VE[el]-b)/2));const nm=PTZ[el][2];
 if(el==='H')return `Hydrogen has one bond and no lone pairs, so there is no shape around it.`;
 if(n<2)return `This ${nm.toLowerCase()} has ${n} neighbor${n===1?'':'s'} and ${lp} lone pair${lp===1?'':'s'}. It needs at least two neighbors to have a shape around it.`;
 const T={'2,0':['linear','180°'],'3,0':['trigonal planar','120°'],'2,1':['bent','just under 120°'],'4,0':['tetrahedral','109.5°'],'3,1':['trigonal pyramidal','about 107°'],'2,2':['bent','about 104.5°'],'5,0':['trigonal bipyramidal','90° and 120°'],'4,1':['seesaw','about 90° and 120°'],'3,2':['T-shaped','about 90°'],'2,3':['linear','180°'],'6,0':['octahedral','90°']}[n+','+lp];
 if(!T)return `${n} neighbors and ${lp} lone pairs.`;
 return `Around this ${nm.toLowerCase()}: ${n} bonded atoms and ${lp} lone pair${lp===1?'':'s'}, ${n+lp} electron groups. The shape is <b>${T[0]}</b>, with angles of ${T[1]}. The grid is flat, but the real molecule is 3D.`}

// ---------- Little Keeper: picture table and ball builder
const PICS=[['H','💧','Hydrogen. It is in every drop of water.'],['He','🎈','Helium. It makes balloons float up.'],['C','✏️','Carbon. Pencils are made of it.'],['N','🌬️','Nitrogen. Most of the air is nitrogen.'],
 ['O','🌳','Oxygen. We breathe it, and trees make it.'],['Ne','💡','Neon. It glows in bright signs.'],['Na','🧂','Sodium. It is in salt.'],['Al','🥫','Aluminum. Soda cans are made of it.'],
 ['S','🥚','Sulfur. It makes rotten eggs stinky.'],['Ca','🦴','Calcium. It makes your bones strong.'],['Fe','🔩','Iron. Nails are made of it.'],['Cu','🪙','Copper. Pennies are covered in it.'],
 ['Ag','🥄','Silver. Some spoons are made of it.'],['Au','👑','Gold. Shiny crowns are made of it.']];
function picTool(b){
 b.innerHTML=`<div class="pics">${PICS.map(([s,e,t],k)=>`<button class="pic" data-k="${k}" style="background:${PTFAMC[PTZ[s][6]]}" aria-label="${PTZ[s][2]}"><span class="em">${e}</span><b>${s}</b></button>`).join('')}</div>`;
 b.querySelectorAll('.pic').forEach(x=>x.onclick=()=>{AU.unlock();b.querySelectorAll('.pic').forEach(y=>y.classList.toggle('sel',y===x));AU.speak('quiz',PICS[+x.dataset.k][2],'replace')});
 AU.speak('quiz','Tap a picture to hear about it.','replace');
}
const BALLS=[['H','#ffffff','white'],['O','#e53935','red'],['C','#444444','black'],['N','#1e88e5','blue']];
const BREC=[['💧','water',{H:2,O:1},'Water is two white balls and one red ball.'],['🌬️','oxygen',{O:2},'Oxygen is two red balls.'],['🫧','carbon dioxide',{C:1,O:2},'Carbon dioxide is one black ball and two red balls.'],
 ['🔥','methane',{C:1,H:4},'Methane is one black ball and four white balls. It is a gas for cooking.'],['🧽','ammonia',{N:1,H:3},'Ammonia is one blue ball and three white balls. It is in some cleaners.']];
function ballTool(b){
 let tray=[];
 b.innerHTML=`<div class="brow">${BREC.map((r,k)=>`<button class="btg" data-r="${k}" aria-label="How to make ${r[1]}"><span class="em">${r[0]}</span></button>`).join('')}</div>
  <div class="tray" id="tray" aria-live="polite"></div>
  <div class="brow">${BALLS.map(([s,c,w],k)=>`<button class="ball" data-b="${k}" style="--bc:${c}" aria-label="${w} ball"></button>`).join('')}<button class="btg" id="bclr" aria-label="Start again"><span class="em">🔄</span></button></div>`;
 const draw=()=>{$('#tray').innerHTML=tray.length?tray.map(s=>`<i class="ball sm" style="--bc:${BALLS.find(x=>x[0]===s)[1]}"></i>`).join(''):'<span class="em" style="opacity:.35">⬇️</span>'};
 const check=()=>{const c={};tray.forEach(s=>c[s]=(c[s]||0)+1);const hit=BREC.find(r=>Object.keys(r[2]).length===Object.keys(c).length&&Object.keys(r[2]).every(k=>c[k]===r[2][k]));
  if(hit){snd('win');$('#tray').classList.add('made');AU.speak('quiz',`You made ${hit[1]}!`,'replace')}else $('#tray').classList.remove('made')};
 b.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{AU.unlock();if(tray.length>=6){AU.speak('quiz','The tray is full. Tap the arrows to start again.','replace');return}tray.push(BALLS[+x.dataset.b][0]);snd('talk');draw();check()});
 b.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>{AU.unlock();AU.speak('quiz',BREC[+x.dataset.r][3],'replace')});
 $('#bclr').onclick=()=>{tray=[];draw();check()};
 draw();AU.speak('quiz','Tap a picture to hear what to make. Then tap the balls.','replace');
}
