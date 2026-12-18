// ===== Simulators: slide the variables in each land's key equation and watch what happens =====
// One simulator per land in each level. Grade school ones have one or two sliders; the Starforge Reaches and the
// Deep Vale add more variables and the numbers behind them. Little Keeper has two picture simulators.
// They are always optional: open one from the end of a lesson scroll, from the teacher, the toolkit or the topic library.

const SIMFOR={
 pre:{lake:'pstate',marsh:'pmix'},
 gs:{village:'atom',woods:'table',lake:'state',caves:'ionic',ember:'balance',marsh:'ph',sky:'mole'},
 hs:{village:'photon',woods:'vsepr',lake:'gas',caves:'limit',ember:'calor','ember#1':'collide',marsh:'phlog',sky:'galv','sky#1':'decay'},
 col:{village:'massspec','village#1':'pes','village#2':'zeff',woods:'fcharge','woods#1':'vsepr6','woods#2':'lattice',lake:'imf','lake#1':'realgas','lake#2':'beer','lake#3':'netionic','lake#4':'limit','lake#5':'redox',caves:'kinetics','caves#1':'mech','caves#2':'arrh',ember:'calor','ember#1':'bonden','ember#2':'heatcurve','ember#3':'gibbs','ember#4':'gk','ember#5':'galv',marsh:'kq','marsh#1':'lechat','marsh#2':'ksp','marsh#3':'weakacid','marsh#4':'buffer','marsh#5':'titr',sky:'namer','sky#1':'newman','sky#2':'sn','sky#3':'ester','sky#4':'arch','sky#5':'polymer','sky#6':'chain','sky#7':'mwd'}};
// A land with two lessons keeps the second lesson's simulator under 'land#1'.
function simFor(z,p){const m=SIMFOR[LEVEL==='pre'?'pre':SRC()]||{};return (p?m[z+'#'+p]:m[z])||null}

const SUPC='⁰¹²³⁴⁵⁶⁷⁸⁹',SUBC='₀₁₂₃₄₅₆₇₈₉';
const supN=n=>String(n).replace(/-/g,'⁻').replace(/\d/g,d=>SUPC[d]);
const subN=n=>String(n).replace(/\d/g,d=>SUBC[d]);
function sci(x,d){if(x===0)return '0';if(!isFinite(x))return '∞';const e=Math.floor(Math.log10(Math.abs(x)));if(e>=-2&&e<=4)return +x.toPrecision(d||3)+'';
 let m=x/Math.pow(10,e);if(Math.abs(+m.toFixed((d||3)-1))>=10){m/=10;return `${m.toFixed((d||3)-1)}×10${supN(e+1)}`}return `${m.toFixed((d||3)-1)}×10${supN(e)}`}
const s_fx=(x,d)=>(+x).toFixed(d);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
function mixHex(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}
function s_ramp(stops,x){if(x<=stops[0][0])return stops[0][1];for(let i=1;i<stops.length;i++)if(x<=stops[i][0]){const [a,ca]=stops[i-1],[b,cb]=stops[i];return mixHex(ca,cb,(x-a)/(b-a))}return stops[stops.length-1][1]}
const CH='#f3f0e4',CH2='rgba(243,240,228,.55)',YEL='#ffd24a',BLU='#7fd3ff',RED='#ff7a6b',GRN='#8be38b';
function ctext(c,s,x,y,o){o=o||{};c.fillStyle=o.col||CH;c.font=`${o.w||700} ${o.sz||12}px Nunito,system-ui,sans-serif`;c.textAlign=o.al||'left';c.textBaseline=o.bl||'alphabetic';c.fillText(s,x,y)}
function dot(c,x,y,r,f,s){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=1;c.stroke()}}
// A small line chart in a box: fn(x) over [x0,x1], marker at mx.
function chart(c,X,Y,w,h,o){c.save();c.strokeStyle=CH2;c.lineWidth=1;c.strokeRect(X,Y,w,h);
 const sx=x=>X+(x-o.x0)/(o.x1-o.x0)*w,sy=y=>Y+h-(y-o.y0)/(o.y1-o.y0)*h;
 if(o.zero&&o.y0<0&&o.y1>0){c.setLineDash([3,3]);c.beginPath();c.moveTo(X,sy(0));c.lineTo(X+w,sy(0));c.stroke();c.setLineDash([])}
 (o.vl||[]).forEach(([x,col])=>{if(x<o.x0||x>o.x1)return;c.strokeStyle=col;c.setLineDash([2,3]);c.beginPath();c.moveTo(sx(x),Y);c.lineTo(sx(x),Y+h);c.stroke();c.setLineDash([])});
 c.beginPath();c.strokeStyle=o.col||BLU;c.lineWidth=2;let first=true;const n=o.n||120;
 for(let i=0;i<=n;i++){const x=o.x0+(o.x1-o.x0)*i/n,y=o.fn(x);if(!isFinite(y)){first=true;continue}const py=clamp(sy(y),Y-2,Y+h+2);if(first){c.moveTo(sx(x),py);first=false}else c.lineTo(sx(x),py)}c.stroke();
 if(o.mx!=null){const y=o.fn(o.mx);if(isFinite(y))dot(c,sx(o.mx),clamp(sy(y),Y,Y+h),4.5,YEL,'#3a2a00')}
 if(o.xl)ctext(c,o.xl,X+w/2,Y+h+13,{al:'center',sz:10,col:CH2});if(o.yl)ctext(c,o.yl,X+3,Y+11,{sz:10,col:CH2});
 c.restore()}

// ---------- particles that sit in a lattice, slide as a liquid or fly as a gas ----------
// phase: 0 solid, 1 liquid, 2 gas. frac: how far a melt or boil has got (the top particles change first). tn: 0 to 1, how hot.
function partsInit(st,N){if(st.P&&st.P.length===N)return;st.P=[...Array(N)].map((_,i)=>({i,x:0,y:0,vx:0,vy:0,init:false}))}
function partsDraw(c,X,Y,w,h,st,dt,from,frac,tn,col){const N=st.P.length,cols=6,rows=Math.ceil(N/cols);const s=Math.min(w/9,h/(rows+2.2));
 const lx=X+w/2-(cols-1)*s/2,by=Y+h-s*.75;st.t=(st.t||0)+dt;
 c.strokeStyle=CH2;c.lineWidth=1.5;c.strokeRect(X+1,Y+1,w-2,h-2);
 for(const p of st.P){const r=Math.floor(p.i/cols),k=p.i%cols;const sx=lx+k*s,sy=by-(rows-1-r)*s;
  // the top rows change first in a melt or boil
  const order=p.i/N;let ph=from;if(frac>0&&order<frac)ph=from+1;
  if(!p.init){p.x=sx;p.y=sy;p.init=true;const a=Math.random()*6.28;p.vx=Math.cos(a);p.vy=Math.sin(a)}
  if(ph===0){const amp=s*(.04+.10*tn);p.x=lerp(p.x,sx+Math.sin(st.t*4+p.i*1.7)*amp,Math.min(1,dt*6));p.y=lerp(p.y,sy+Math.cos(st.t*5+p.i*2.3)*amp,Math.min(1,dt*6))}
  else{const sp=(ph===1?s*(.8+1.4*tn):s*(2.5+4*tn));p.vx+=(Math.random()-.5)*dt*2;p.vy+=(Math.random()-.5)*dt*2;const m=Math.hypot(p.vx,p.vy)||1;p.vx/=m;p.vy/=m;
   p.x+=p.vx*sp*dt;p.y+=p.vy*sp*dt;
   const top=ph===1?by-(rows-1)*s-s*.9:Y+s*.4;const x0=ph===1?lx-s*1.1:X+s*.4,x1=ph===1?lx+(cols-1)*s+s*1.1:X+w-s*.4;
   if(p.x<x0){p.x=x0;p.vx=Math.abs(p.vx)}if(p.x>x1){p.x=x1;p.vx=-Math.abs(p.vx)}if(p.y<top){p.y=top;p.vy=Math.abs(p.vy)}if(p.y>by){p.y=by;p.vy=-Math.abs(p.vy)}}
  dot(c,p.x,p.y,s*.36,col||BLU,'#0b3550')}}

// ---------- 3D shapes for VSEPR ----------
const DIRS={2:[[1,0,0],[-1,0,0]],3:[[1,0,0],[-.5,0,.866],[-.5,0,-.866]],4:[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]],
 5:[[1,0,0],[-.5,0,.866],[-.5,0,-.866],[0,1,0],[0,-1,0]],6:[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]};
// Which domains hold lone pairs: equatorial first for 5; opposite each other first for 6.
const LPAT={5:[0,1,2],6:[0,1,2]};
const VS={'2,0':['linear','linear','180°','sp','CO₂'],'3,0':['trigonal planar','trigonal planar','120°','sp²','BF₃'],'2,1':['trigonal planar','bent','just under 120°','sp²','SO₂'],
 '4,0':['tetrahedral','tetrahedral','109.5°','sp³','CH₄'],'3,1':['tetrahedral','trigonal pyramidal','about 107°','sp³','NH₃'],'2,2':['tetrahedral','bent','about 104.5°','sp³','H₂O'],
 '5,0':['trigonal bipyramidal','trigonal bipyramidal','90° and 120°','sp³d','PCl₅'],'4,1':['trigonal bipyramidal','seesaw','under 90° and 120°','sp³d','SF₄'],'3,2':['trigonal bipyramidal','T-shaped','under 90°','sp³d','ClF₃'],'2,3':['trigonal bipyramidal','linear','180°','sp³d','XeF₂'],
 '6,0':['octahedral','octahedral','90°','sp³d²','SF₆'],'5,1':['octahedral','square pyramidal','under 90°','sp³d²','BrF₅'],'4,2':['octahedral','square planar','90°','sp³d²','XeF₄'],'3,3':['octahedral','T-shaped','under 90°','sp³d²','(rare)'],'2,4':['octahedral','linear','180°','sp³d²','(rare)']};
const NONPOLAR=['2,0','3,0','4,0','5,0','6,0','2,3','4,2','2,4'];

// ---------- the simulators ----------
const s_ISO={1:[1,2],2:[3,4],3:[6,7],4:[9],5:[10,11],6:[12,13],7:[14,15],8:[16,17,18],9:[19],10:[20,21,22],11:[23],12:[24,25,26],13:[27],14:[28,29,30],15:[31],16:[32,33,34,36],17:[35,37],18:[36,38,40],19:[39,41],20:[40,42,43,44,46,48]};
const shellsOf=e=>{const out=[];for(const cap of [2,8,8,2]){if(e<=0)break;out.push(Math.min(cap,e));e-=cap}return out};
const chgStr=q=>q===0?'':q>0?(q>1?supN(q):'')+'⁺':(q<-1?supN(-q):'')+'⁻';
const ION_M=[['Na',1,'sodium'],['K',1,'potassium'],['Mg',2,'magnesium'],['Ca',2,'calcium'],['Al',3,'aluminum']],ION_N=[['F',-1,'fluoride'],['Cl',-1,'chloride'],['O',-2,'oxide'],['S',-2,'sulfide'],['N',-3,'nitride']];
const s_gcd=(a,b)=>b?s_gcd(b,a%b):a;
const RXN={h2o:{l:[['H₂',{H:2}],['O₂',{O:2}]],r:[['H₂O',{H:2,O:1}]],ans:[2,1,2]},ch4:{l:[['CH₄',{C:1,H:4}],['O₂',{O:2}]],r:[['CO₂',{C:1,O:2}],['H₂O',{H:2,O:1}]],ans:[1,2,1,2]},
 nh3:{l:[['N₂',{N:2}],['H₂',{H:2}]],r:[['NH₃',{N:1,H:3}]],ans:[1,3,2]},nacl:{l:[['Na',{Na:1}],['Cl₂',{Cl:2}]],r:[['NaCl',{Na:1,Cl:1}]],ans:[2,1,2]}};
const ACOL={H:'#f4f4f4',O:'#e85a4f',C:'#3a3a3a',N:'#4a7bd8',Na:'#b39ddb',Cl:'#6fd36f'};
const PHX=[[1.5,'stomach acid'],[2,'lemon juice'],[2.5,'vinegar'],[3.5,'orange juice'],[5,'coffee'],[6.5,'milk'],[7,'pure water'],[7.4,'blood'],[8.3,'baking soda water'],[10,'soapy water'],[11.5,'household ammonia'],[12.5,'bleach'],[14,'drain cleaner']];
const CABB=[[0,'#c8102e'],[2,'#d8213b'],[4,'#d0457b'],[6,'#9c4fa0'],[7,'#6b5fb5'],[8,'#3f7fd0'],[10,'#2fa89a'],[12,'#4cbb3c'],[14,'#e7d43a']];
const UNIV=[[0,'#c8102e'],[3,'#f0642a'],[5,'#f2c230'],[7,'#3fae49'],[9,'#2a7fc1'],[11,'#3b3da8'],[14,'#6a2b8f']];
const s_MOLS=[['water','H₂O',18.02],['carbon dioxide','CO₂',44.01],['table salt','NaCl',58.44],['gold','Au',196.97],['table sugar','C₁₂H₂₂O₁₁',342.30]];
function wlRGB(l){let r=0,g=0,b=0;if(l>=380&&l<440){r=-(l-440)/60;b=1}else if(l<490){g=(l-440)/50;b=1}else if(l<510){g=1;b=-(l-510)/20}else if(l<580){r=(l-510)/70;g=1}else if(l<645){r=1;g=-(l-645)/65}else if(l<=750){r=1}
 const f=l<420?.3+.7*(l-380)/40:l>700?.3+.7*(750-l)/50:1;const h=v=>Math.round(255*Math.pow(v*f,.8)).toString(16).padStart(2,'0');return l<380||l>750?null:'#'+h(r)+h(g)+h(b)}
const HLINES=[[656.3,'3 → 2'],[486.1,'4 → 2'],[434.0,'5 → 2'],[410.2,'6 → 2']];
const GALV={Mg:[-2.37,2,'#d9dde2',[200,205,215],'#e8ecf2','Mg²⁺'],Zn:[-0.76,2,'#9aa7b4',[190,200,210],'#cfd8e2','Zn²⁺'],Fe:[-0.44,2,'#6c6f73',[160,200,140],'#b5d79a','Fe²⁺'],Pb:[-0.13,2,'#7a8090',[185,185,205],'#c9c9dd','Pb²⁺'],Cu:[0.34,2,'#c8793f',[50,130,230],'#5aa8ff','Cu²⁺'],Ag:[0.80,1,'#e6e8ea',[205,205,215],'#f2f2f6','Ag⁺']};
const ISOT={c14:['Carbon-14',5730,'years','¹⁴₆C → ¹⁴₇N + ⁰₋₁e','beta'],i131:['Iodine-131',8.02,'days','¹³¹₅₃I → ¹³¹₅₄Xe + ⁰₋₁e','beta (and gamma)'],co60:['Cobalt-60',5.27,'years','⁶⁰₂₇Co → ⁶⁰₂₈Ni + ⁰₋₁e','beta (and gamma)'],u238:['Uranium-238',4.47e9,'years','²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂He','alpha']};
function slater(Z){const sh=shellsOf(Z).slice(0,3);if(Z>18)return null;const n=sh.length,same=sh[n-1]-1,inner=n>=2?sh[n-2]:0,deep=n>=3?sh[0]:0;
 return Z-(same*(n===1?.30:.35)+inner*(n===1?0:.85)+deep*1)}
const s_PTZ=Z=>(typeof PT!=='undefined'?PT[Z-1]:null);
// [name, equation, ΔH (kJ per mol of the first reactant, from standard enthalpies of formation), makes a gas]
const CALR={neut:['Acid + base: HCl + NaOH','H⁺ + OH⁻ → H₂O',-55.8,0],mg:['Magnesium + hydrochloric acid','Mg + 2HCl → MgCl₂ + H₂',-462.6,1],soda:['Baking soda + hydrochloric acid','NaHCO₃ + HCl → NaCl + H₂O + CO₂',31.4,1]};
const GIBBS={lime:['Limestone breaking down',178.3,160.6,1200],nh3:['Making ammonia',-92.2,-198.7,298],n2o4:['N₂O₄ splitting into 2 NO₂',57.2,175.8,298]};
const ACIDS={acetic:['acetic acid',4.74],formic:['formic acid',3.75],benzoic:['benzoic acid',4.20],ammonium:['ammonium ion',9.25]};
function titrPH(pKa,Vb){const Ca=.1,Va=25,Cb=.1,Ka=Math.pow(10,-pKa),Kw=1e-14,Vt=Va+Vb,Ct=Ca*Va/Vt,Na=Cb*Vb/Vt;
 let lo=-15,hi=1;for(let i=0;i<80;i++){const m=(lo+hi)/2,h=Math.pow(10,m);const f=h+Na-Ka*Ct/(Ka+h)-Kw/h;if(f>0)hi=m;else lo=m}return -(lo+hi)/2}
const s_POLY={nylon:['nylon-6,6',113.16],pet:['PET (polyester)',96.09]};

// Deep Vale organic and polymer helpers
const NAMG={ane:['none (-ane)','alkane','',1,'CH₄'],ene:['C=C (-ene)','alkene','double bond',2,''],ol:['OH (-ol)','alcohol','OH',1,'CH₃OH'],al:['CHO (-al)','aldehyde','CHO',1,'HCHO'],
 one:['C=O inside (-one)','ketone','C=O',3,''],oic:['COOH (-oic acid)','carboxylic acid','COOH',1,'HCOOH'],amine:['NH₂ (-amine)','amine','NH₂',1,'CH₃NH₂']};
const NAMS=['meth','eth','prop','but','pent','hex','hept','oct'];
function namLow(V){const {n,g,p}=V;return g==='ene'?Math.min(p,n-p):g==='one'||g==='ol'||g==='amine'?Math.min(p,n+1-p):1}
function namNoNum(V){const {n,g}=V;return g==='ane'||g==='al'||g==='oic'||(g==='ene'&&n<=3)||(g==='one'&&n===3)||((g==='ol'||g==='amine')&&n<=2)}
function namName(V){const {n,g}=V,s=NAMS[n-1],lo=namLow(V),nn=namNoNum(V);
 return g==='ane'?s+'ane':g==='ene'?(nn?s+'ene':`${s}-${lo}-ene`):g==='al'?s+'anal':g==='oic'?s+'anoic acid':g==='one'?(nn?s+'anone':`${s}an-${lo}-one`):g==='ol'?(nn?s+'anol':`${s}an-${lo}-ol`):(nn?s+'anamine':`${s}an-${lo}-amine`)}
function namForm(V){const {n,g}=V,h={ane:2*n+2,ene:2*n,ol:2*n+2,al:2*n,one:2*n,oic:2*n,amine:2*n+3}[g],o={ol:1,al:1,one:1,oic:2}[g]||0,f=(e,k)=>k?e+(k>1?subN(k):''):'';return f('C',n)+f('H',h)+f('N',g==='amine'?1:0)+f('O',o)}
function nmE(m,a){const r=a*Math.PI/180;return m==='butane'?Math.max(0,9.7667+2.2667*Math.cos(r)-.2667*Math.cos(2*r)+7.2333*Math.cos(3*r)):6*(1+Math.cos(3*r))}
function nmName(V){const d=((V.a%360)+360)%360,near=x=>Math.min(Math.abs(d-x),360-Math.abs(d-x))<=10;
 if(V.m==='ethane')return near(0)||near(120)||near(240)?'eclipsed':near(60)||near(180)||near(300)?'staggered':'in between';
 return near(180)?'anti, methyls opposite':near(60)||near(300)?'gauche, methyls 60° apart':near(120)||near(240)?'eclipsed, methyl lined up with H':near(0)?'fully eclipsed, methyls lined up':'in between'}
function snMix(V){const t=V.T/100,pro=V.sol==='pro',s=V.s,r=V.r;let w={SN2:0,SN1:0,E2:0,E1:0};
 if(s==='me'){if(r!=='weak')w.SN2=1}
 else if(s==='p1'){if(r==='nuc')w.SN2=1;else if(r==='base'){w.E2=.1+.3*t;w.SN2=1-w.E2}else if(r==='bulky'){w.E2=.85+.1*t;w.SN2=1-w.E2}}
 else if(s==='p2'){if(r==='nuc'){w.SN2=pro?.8:.95;w.E2=1-w.SN2}else if(r==='base'){w.E2=.75+.15*t;w.SN2=1-w.E2}else if(r==='bulky'){w.E2=.95;w.SN2=.05}else if(pro){w.SN1=.7-.4*t;w.E1=1-w.SN1}}
 else{if(r==='nuc'){if(pro){w.SN1=.75-.3*t;w.E1=1-w.SN1}else{w.E2=.7;w.SN1=.15;w.E1=.15}}else if(r==='base'||r==='bulky')w.E2=1;else if(pro){w.SN1=.8-.5*t;w.E1=1-w.SN1}}
 return w}
function snMajor(w){let k='none',b=0;for(const q in w)if(w[q]>b){b=w[q];k=q}return k}
function snWhy(V,k){const hot=V.T>=60?' The heat pushes some of it toward elimination.':'';
 if(k==='none')return V.s==='me'||V.s==='p1'?'Water and alcohols are weak nucleophiles, and this carbon cannot make a stable carbocation.':'A weak nucleophile needs a polar protic solvent to help the bromide leave. Try the other solvent.';
 if(k==='SN2')return (V.s==='me'||V.s==='p1'?'An open carbon lets the nucleophile in from the back.':'A good nucleophile that is a weak base attacks the carbon instead of taking a hydrogen.')+(V.sol==='apro'?' The aprotic solvent leaves the nucleophile free and fast.':'')+hot;
 if(k==='SN1')return 'A crowded carbon makes a stable carbocation, and the protic solvent helps the bromide leave.'+hot;
 if(k==='E2')return (V.r==='bulky'?'The bulky base cannot reach the carbon, so it takes a hydrogen instead.':'A strong base and a crowded carbon favor taking a hydrogen.')+hot;
 return 'Heat favors elimination from the carbocation.'}
function esterX(r,f){const a=-3-f,b=4*(1+r),c=-4*r;return (-b+Math.sqrt(b*b-4*a*c))/(2*a)}
function archSegs(V,W,H){const sh=V.cp==='graft'&&V.sh==='lin'?'br':V.sh,S=[];
 if(sh==='lin'||sh==='br'){const n=clamp(Math.floor((W-40)/15),8,30),y0=H*(sh==='br'?.5:.45),P=[...Array(n)].map((_,i)=>[20+i*(W-40)/(n-1),y0+(sh==='br'?6:12)*Math.sin(i*.55)]);S.push({p:P,k:'main'});
  if(sh==='br')[.2,.5,.8].forEach((f,j)=>{const i=Math.round((n-1)*f),[x,y]=P[i],d=j%2?1:-1,st=Math.min(14,H*.09);S.push({k:'br',j:[x,y],p:[1,2,3,4].map(k=>[x+k*8,y+d*k*st])})})}
 else if(sh==='star'){const cx=W/2,cy=H*.45,st=Math.min(14,H*.42/6);S.push({p:[[cx,cy]],k:'main'});for(let a=0;a<6;a++){const t=a/6*Math.PI*2-Math.PI/2;S.push({k:'arm',j:[cx,cy],p:[1,2,3,4,5,6].map(k=>[cx+Math.cos(t)*k*st*1.4,cy+Math.sin(t)*k*st])})}}
 else{const n=clamp(Math.floor((W-40)/18),8,22),ys=[.2,.45,.7].map(f=>H*f);const R=ys.map(y=>[...Array(n)].map((_,i)=>[20+i*(W-40)/(n-1),y]));
  for(let j=0;j<2;j++)for(let i=1+j*2;i<n-1;i+=4)S.push({x:true,p:[R[j][i],R[j+1][i]]});R.forEach(P=>S.push({p:P,k:'main'}))}
 S.forEach(sg=>{if(sg.j)sg.p=[sg.j,...sg.p];sg.skip=sg.j?1:0});return S}
function archB(V,sg,i,n,idx){if(sg.skip&&i===0)return null;const cp=V.cp,ii=i-(sg.skip||0),nn=n-(sg.skip||0);
 return cp==='alt'?idx%2===1:cp==='rand'?((Math.sin(idx*12.9898)*43758.5453)%1+1)%1<V.fb:cp==='block'?ii>=nn*(1-V.fb):cp==='graft'?sg.k!=='main':false}
function chainMn(mode,c,dp){const M0=86.09;return mode==='frp'?400*(1-.3*c)*M0:c*dp*M0}
function chainD(mode,c,dp){return mode==='frp'?1.8+.2*c:1.06+1/Math.max(1,c*dp)}
function polyXn(V){const r=V.r==null?1:V.r;return (1+r)/(1+r-2*r*V.p)}
// ---------- Deep Vale, AP units 1 to 4 ----------
// Mass spectrometer: two-isotope elements from ISO (levels.js). The slider shifts the lighter isotope's share.
const MS_EL=['Cl','Br','B','Cu'];
function msAb(V){const iso=ISO[V.el].iso,p=clamp(iso[0][1]/100+V.d/100,.01,.99);return [[iso[0][0],p],[iso[1][0],1-p]]}
function msPeaks(V){const ab=msAb(V);if(V.m!=='x2')return ab;const [a,b]=ab;return [[2*a[0],a[1]*a[1]],[a[0]+b[0],2*a[1]*b[1]],[2*b[0],b[1]*b[1]]]}
// PES: approximate binding energies (MJ/mol) for each occupied subshell, H to Ca, from standard teaching tables.
const PESD=[null,[1.31],[2.37],[6.26,.52],[11.5,.90],[19.3,1.36,.80],[28.6,1.72,1.09],[39.6,2.45,1.40],[52.6,3.12,1.31],[67.2,3.88,1.68],[84.0,4.68,2.08],
 [104,6.84,3.67,.50],[126,9.07,5.31,.74],[151,12.1,7.19,1.09,.58],[178,15.1,10.3,1.46,.79],[208,18.7,13.5,1.95,1.01],[239,22.7,16.5,2.05,1.00],[273,26.8,20.2,2.44,1.25],[309,31.5,24.1,2.82,1.52],[347,37.1,29.1,3.93,2.38,.42],[390,42.7,34.0,4.65,2.9,.59]];
const PES_SUB=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2]];
function pesFill(z){let r=z;return PES_SUB.map(([n,c])=>{const e=Math.min(c,r);r-=e;return [n,e]}).filter(x=>x[1]>0)}
// Formal charge: linear three-atom species with 16 valence electrons. Structure s picks the bond orders.
const FCS={co2:['CO₂',['O','C','O'],0],scn:['SCN⁻',['S','C','N'],-1],ocn:['OCN⁻',['O','C','N'],-1],n2o:['N₂O',['N','N','O'],0],n3:['N₃⁻',['N','N','N'],-1]};
const FC_VAL={C:4,N:5,O:6,S:6},FC_EN={C:2.55,N:3.04,O:3.44,S:2.58},FC_ST=[[2,2],[1,3],[3,1]];
function fcOf(sp,s){const A=FCS[sp][1],[b1,b2]=FC_ST[s-1],lp=[4-b1,0,4-b2],bo=[b1,b1+b2,b2];return A.map((a,i)=>FC_VAL[a]-2*lp[i]-bo[i])}
function fcScore(sp,s){const A=FCS[sp][1],f=fcOf(sp,s);let sc=f.reduce((a,x)=>a+Math.abs(x),0)*10;f.forEach((x,i)=>{if(x<0)sc-=FC_EN[A[i]];if(x>0)sc+=FC_EN[A[i]]});return sc}
function fcBest(sp){let b=1;for(let s=2;s<=3;s++)if(fcScore(sp,s)<fcScore(sp,b)-1e-9)b=s;return b}
// Lattice energies (kJ/mol, Born-Haber values) and ionic radii (pm).
const LAT_C={Li:['Li⁺','lithium',1,76],Na:['Na⁺','sodium',1,102],K:['K⁺','potassium',1,138],Mg:['Mg²⁺','magnesium',2,72],Ca:['Ca²⁺','calcium',2,100]};
const LAT_A={F:['F⁻','fluoride',1,133],Cl:['Cl⁻','chloride',1,181],Br:['Br⁻','bromide',1,196],O:['O²⁻','oxide',2,140]};
const LAT_U={Li:{F:1037,Cl:853,Br:807,O:2799},Na:{F:923,Cl:786,Br:747,O:2481},K:{F:821,Cl:715,Br:682,O:2238},Mg:{F:2957,Cl:2526,Br:2440,O:3791},Ca:{F:2630,Cl:2258,Br:2176,O:3401}};
function latForm(c,a){const m=LAT_C[c][2],n=LAT_A[a][2],g=m===n?m:1,ca=n/g,an=m/g;return c+(ca>1?subN(ca):'')+a+(an>1?subN(an):'')}
// Forces between molecules: formula, boiling point (°C), electrons, polar?, hydrogen bonds?
const IMF={he:['He',-269,2,0,0],ch4:['CH₄',-162,10,0,0],f2:['F₂',-188,18,0,0],cl2:['Cl₂',-34,34,0,0],i2:['I₂',184,106,0,0],oct:['C₈H₁₈',126,66,0,0],hcl:['HCl',-85,18,1,0],h2s:['H₂S',-60,18,1,0],me:['CH₃OCH₃',-24,26,1,0],nh3:['NH₃',-33,10,1,1],h2o:['H₂O',100,10,1,1],et:['CH₃CH₂OH',78,26,1,1]};
function imfWhy(a,b){const A=IMF[a],B=IMF[b];if(a===b)return 'Pick two different molecules to compare.';
 const [w,l]=A[1]>=B[1]?[A,B]:[B,A];
 if(w[4]&&!l[4])return w[2]>=l[2]-8?`${w[0]} forms hydrogen bonds and ${l[0]} cannot.`:`${w[0]} forms hydrogen bonds, which beat ${l[0]}’s larger electron cloud.`;
 if(!w[4]&&l[4])return `${w[0]} has no hydrogen bonds, but its big electron cloud (${w[2]} electrons) gives London forces stronger than ${l[0]}’s hydrogen bonds.`;
 if(w[2]>l[2]+4)return `${w[0]} has more electrons (${w[2]} against ${l[2]}), so its London forces are stronger.`;
 if(w[3]&&!l[3])return `They have similar electron clouds, but ${w[0]} is polar, so dipole forces add to its pull.`;
 return `Their forces are similar, so their boiling points are close.`}
// Real gases: van der Waals a (L²·atm/mol²) and b (L/mol). The gas branch of the cubic is found by bisection.
const RG={he:['He',.0346,.0238],h2:['H₂',.2476,.02661],n2:['N₂',1.37,.0387],ch4:['CH₄',2.253,.04278],co2:['CO₂',3.64,.04267]};
function rgV(g,P,T){const a=RG[g][1],b=RG[g][2],R=.08206,f=V=>(P+a/V/V)*(V-b)-R*T;let lo=b*(1+1e-9),hi=R*T/P+b+1;for(let i=0;i<70;i++){const m=(lo+hi)/2;if(f(m)>0)hi=m;else lo=m}return (lo+hi)/2}
function rgZ(g,P,T){return P*rgV(g,P,T)/(.08206*T)}
// Precipitates: cation solution and sodium salt solution, both 0.100 M; 10.0 mL of the cation solution.
const NI_C={ag:['Ag⁺','AgNO₃',1,null],pb:['Pb²⁺','Pb(NO₃)₂',2,null],ba:['Ba²⁺','Ba(NO₃)₂',2,null],cu:['Cu²⁺','Cu(NO₃)₂',2,'#4f8fe8'],k:['K⁺','KNO₃',1,null]};
const NI_A={cl:['Cl⁻','NaCl',1],so4:['SO₄²⁻','Na₂SO₄',2],oh:['OH⁻','NaOH',1],co3:['CO₃²⁻','Na₂CO₃',2],s:['S²⁻','Na₂S',2]};
const NI_P={ag:{cl:['AgCl','#f4f4f4','white'],oh:['Ag₂O','#7a5634','brown'],co3:['Ag₂CO₃','#efe2a0','pale yellow'],s:['Ag₂S','#262626','black']},pb:{cl:['PbCl₂','#f4f4f4','white'],so4:['PbSO₄','#f4f4f4','white'],oh:['Pb(OH)₂','#f4f4f4','white'],co3:['PbCO₃','#f4f4f4','white'],s:['PbS','#262626','black']},ba:{so4:['BaSO₄','#f4f4f4','white'],co3:['BaCO₃','#f4f4f4','white']},cu:{oh:['Cu(OH)₂','#5a9cf0','pale blue'],co3:['CuCO₃','#5fb3a0','blue-green'],s:['CuS','#262626','black']},k:{}};
function niCalc(V){const C=NI_C[V.c],A=NI_A[V.a],p=NI_P[V.c][V.a];if(!p)return {p:null};
 const ag2o=V.c==='ag'&&V.a==='oh',m=C[2],n=A[2],g=m===n?m:1,ca=ag2o?2:n/g,an=ag2o?2:m/g,nc=1.0,na=.1*V.v,mm=Math.min(nc/ca,na/an);
 const eq=ag2o?'2Ag⁺(aq) + 2OH⁻(aq) → Ag₂O(s) + H₂O(l)':`${ca>1?ca:''}${C[0]}(aq) + ${an>1?an:''}${A[0]}(aq) → ${p[0]}(s)`;
 return {p,eq,mm,lim:na===0?null:Math.abs(nc/ca-na/an)<1e-9?'both':nc/ca<na/an?C[0]:A[0]}}
// Redox: metals from GALV, plus hydrogen ions from an acid.
const RDX_I=['Mg','Zn','Fe','Cu','Ag','H'];
function rdxE(k){return k==='H'?0:GALV[k][0]}
function rdxCalc(V){const m=V.m,i=V.i,zm=GALV[m][1],zi=i==='H'?1:GALV[i][1],ion=i==='H'?'H⁺':GALV[i][5];
 if(m===i)return {go:false,why:`${m} metal in its own ions: nothing changes.`};
 if(rdxE(i)<=rdxE(m))return {go:false,why:`${m} is less active than ${i==='H'?'hydrogen':i}, so it cannot give its electrons to ${ion}.`};
 const ze=i==='H'?2:zi,g=(a,b)=>b?g(b,a%b):a,n=zm*ze/g(zm,ze),km=n/zm,ki=i==='H'?n:n/zi,kp=i==='H'?n/2:n/zi,c=k=>k>1?k:'';
 return {go:true,n,eq:`${c(km)}${m}(s) + ${c(ki)}${ion}(aq) → ${c(km)}${GALV[m][5]}(aq) + ${c(kp)}${i==='H'?'H₂(g)':i+'(s)'}`}}
// ---- Deep Vale units 5, 6 and 9 helpers ----
// Average bond energies (kJ/mol) and standard enthalpies of formation (kJ/mol, gases unless marked).
const BE={'C–H':413,'O=O':495,'C=O':799,'O–H':463,'H–H':436,'Cl–Cl':242,'H–Cl':431,'N≡N':945,'N–H':391,'C=C':614,'C–C':348};
const BEN_R={
 ch4:{n:'CH₄ + 2O₂ → CO₂ + 2H₂O(g)',br:[['C–H',4],['O=O',2]],mk:[['C=O',2],['O–H',4]],re:[['CH₄',1,-74.8],['O₂',2,0]],pr:[['CO₂',1,-393.5],['H₂O(g)',2,-241.8]]},
 hcl:{n:'H₂ + Cl₂ → 2HCl',br:[['H–H',1],['Cl–Cl',1]],mk:[['H–Cl',2]],re:[['H₂',1,0],['Cl₂',1,0]],pr:[['HCl',2,-92.3]]},
 nh3:{n:'N₂ + 3H₂ → 2NH₃',br:[['N≡N',1],['H–H',3]],mk:[['N–H',6]],re:[['N₂',1,0],['H₂',3,0]],pr:[['NH₃',2,-45.9]]},
 eth:{n:'C₂H₄ + H₂ → C₂H₆',br:[['C=C',1],['H–H',1]],mk:[['C–C',1],['C–H',2]],re:[['C₂H₄',1,52.4],['H₂',1,0]],pr:[['C₂H₆',1,-84.0]]}};
// Returns the energy of the bonds broken and made, both estimates of ΔH, and the sums of the formation enthalpies.
function benCalc(r){const R=BEN_R[r],sum=l=>l.reduce((s,[b,n])=>s+BE[b]*n,0),hf=l=>l.reduce((s,[,n,h])=>s+n*h,0);
 const br=sum(R.br),mk=sum(R.mk),hr=hf(R.re),hp=hf(R.pr);return {br,mk,bond:br-mk,hr,hp,form:hp-hr}}
// Energy profile through a list of [x, energy] points, eased between each pair so peaks and valleys are smooth.
function profY(pts,x){for(let i=0;i<pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1];if(x<=x1||i===pts.length-2){const t=clamp((x-x0)/(x1-x0),0,1),s=(1-Math.cos(Math.PI*t))/2;return y0+(y1-y0)*s}}return pts[pts.length-1][1]}
// Two-step mechanism for NO₂ + CO: the step whose transition state sits highest is the slow one.
function mechCalc(V){const ts1=V.e1,int=V.i,ts2=Math.max(int+V.e2,V.h+5,int+5);return {ts1,int,ts2,slow:ts1>=ts2?1:2}}
// Arrhenius: A = 1e10 per second for every setting, so only Ea and T change k.
const ARR_A=1e10,RGAS=8.314;
function arrEa(V){return V.cat?Math.max(5,V.E-30):V.E}
function arrK(Ea,T){return ARR_A*Math.exp(-Ea*1000/(RGAS*T))}
// Free energy of a mixture A ⇌ B as it reacts (per mole), and where it bottoms out.
function gkK(V){return Math.exp(-V.g*1000/(RGAS*V.T))}
function gkG(V,x){x=clamp(x,1e-6,1-1e-6);return x*V.g+RGAS*V.T/1000*(x*Math.log(x)+(1-x)*Math.log(1-x))}
// ---- Deep Vale units 7 and 8 helpers ----
// Bisection on a function that changes sign once between lo and hi.
function bisect(f,lo,hi,n){let flo=f(lo);for(let i=0;i<(n||200);i++){const m=(lo+hi)/2,fm=f(m);if((fm<0)===(flo<0)){lo=m;flo=fm}else hi=m}return (lo+hi)/2}
// N₂O₄ ⇌ 2NO₂ from a M of N₂O₄ and b M of NO₂: x is N₂O₄ used up (negative means some NO₂ joined back).
function kqCalc(V){const K=Math.pow(10,V.lk),a=V.a,b=V.b,Q=a>0?b*b/a:Infinity;if(a+b/2<=0)return {K,Q:NaN,x:0,ea:0,eb:0};
 const x=bisect(x=>(b+2*x)*(b+2*x)-K*(a-x),-b/2,a);return {K,Q,x,ea:a-x,eb:b+2*x}}
// Haber process at equilibrium, then one change. Kc at 700 K is set so 1.00 M N₂ and 1.00 M H₂ sit with NH₃ at √K.
const LC_K0=.5,LC_T0=700,LC_DH=-92;
const LC_CH={n2:'Add N₂',h2:'Add H₂',nh3:'Add NH₃',rnh3:'Remove NH₃',sq:'Squeeze (smaller volume)',ex:'Expand (bigger volume)',hot:'Heat it up',cold:'Cool it down',cat:'Add a catalyst',ar:'Add argon'};
function lcCalc(V){const a=V.amt;let n=1,h=1,m=Math.sqrt(LC_K0),T=LC_T0;
 if(V.ch==='n2')n+=a;else if(V.ch==='h2')h+=a;else if(V.ch==='nh3')m+=a;else if(V.ch==='rnh3')m=Math.max(0,m-a*m);
 else if(V.ch==='sq'){const f=1+a;n*=f;h*=f;m*=f}else if(V.ch==='ex'){const f=1/(1+a);n*=f;h*=f;m*=f}
 else if(V.ch==='hot')T+=100*a;else if(V.ch==='cold')T-=100*a;
 const K=LC_K0*Math.exp(-LC_DH*1000/RGAS*(1/T-1/LC_T0)),Q=m*m/(n*h*h*h);
 const x=bisect(x=>(m+2*x)*(m+2*x)-K*(n-x)*Math.pow(h-3*x,3),-m/2,Math.min(n,h/3));
 return {K,Q,T,s:[n,h,m],e:[n-x,h-3*x,m+2*x],x}}
// Salts: formula MₘXₙ, Ksp at 25 °C, the salt that adds the common anion.
const KSP={AgCl:['AgCl',1,1,1.8e-10,'Ag⁺','Cl⁻','NaCl'],BaSO4:['BaSO₄',1,1,1.1e-10,'Ba²⁺','SO₄²⁻','Na₂SO₄'],PbI2:['PbI₂',1,2,9.8e-9,'Pb²⁺','I⁻','NaI'],CaF2:['CaF₂',1,2,3.5e-11,'Ca²⁺','F⁻','NaF'],Ag2CrO4:['Ag₂CrO₄',2,1,1.1e-12,'Ag⁺','CrO₄²⁻','Na₂CrO₄']};
function kspS(k,c){const [,m,n,K]=KSP[k];return Math.exp(bisect(ls=>{const s=Math.exp(ls);return m*Math.log(m*s)+n*Math.log(n*s+c)-Math.log(K)},-60,2))}
// Acids for the pH and buffer labs: name, pKa (null for strong).
const WACID={hcl:['HCl (strong)',null],hf:['HF',3.17],acetic:['Acetic acid',4.74],hocl:['HOCl',7.54],nh4:['NH₄⁺',9.25]};
// [H⁺] of an acid at total concentration C from the full charge balance, water included.
function waH(pKa,C){const Kw=1e-14;if(pKa==null)return C/2+Math.sqrt(C*C/4+Kw);const Ka=Math.pow(10,-pKa);
 return Math.pow(10,-bisect(p=>{const H=Math.pow(10,-p);return H-C*Ka/(Ka+H)-Kw/H},0,14))}
// Buffer in 100 mL: HA and A⁻ (as its sodium salt) in mmol, plus strong acid (add < 0) or strong base (add > 0) in mmol.
function bufPH(pKa,ha,a,add){const V=.1,Ka=Math.pow(10,-pKa),Kw=1e-14,Ct=(ha+a)/1000/V,Na=(a+Math.max(0,add))/1000/V,Cl=Math.max(0,-add)/1000/V;
 return bisect(p=>{const H=Math.pow(10,-p);return H+Na-Kw/H-Cl-Ct*Ka/(Ka+H)},0,14)}
function waterPH(add){const V=.1,c=Math.abs(add)/1000/V,h=c/2+Math.sqrt(c*c/4+1e-14);return add<0?-Math.log10(h):add>0?14+Math.log10(h):7}
const SIMS={
 // ===== Little Keeper =====
 pstate:{title:'Ice, water, steam',who:'tull',pre:true,
  ctl:[{k:'h',l:'🧊 Cold ←→ Hot 🔥',min:0,max:100,st:1,v:10}],
  state:V=>V.h<34?0:V.h<67?1:2,
  say:(V,o)=>{const a=SIMS.pstate.state(V),b=o?SIMS.pstate.state(o):-1;if(a===b)return null;if(a===0)return b>0?'Brrr! It froze into hard ice. Ice is a solid.':'Brrr! It is ice. Ice is a solid.';if(a===1)return b===2?'It cooled down. The steam turned back into water.':'It melted! Now it is water you can pour.';return 'So hot! The water turned into steam.'},
  draw(c,W,H,V,st,dt){partsInit(st,24);const s=SIMS.pstate.state(V);partsDraw(c,8,8,W*.62,H-16,st,dt,s,0,(V.h%34)/34,'#8fd0ff');
   ctext(c,['🧊','💧','☁️'][s],W*.83,H*.55,{al:'center',sz:64,bl:'middle'})},
  out:V=>`<div class="simbig">${['🧊 Ice','💧 Water','☁️ Steam'][SIMS.pstate.state(V)]}</div>`},
 pmix:{title:'Mix the colors',who:'wren',pre:true,
  ctl:[{k:'a',l:'',opts:[['red','🔴'],['yellow','🟡'],['blue','🔵'],['white','⚪']],v:'red'},{k:'b',l:'',opts:[['red','🔴'],['yellow','🟡'],['blue','🔵'],['white','⚪']],v:'yellow'}],
  mix(V){const k=[V.a,V.b].sort().join('+');return {'red+yellow':['orange','#f5902a'],'blue+yellow':['green','#3fae49'],'blue+red':['purple','#8a3fb5'],'red+white':['pink','#f6a3c0'],'blue+white':['light blue','#9fd4ff'],'white+yellow':['light yellow','#fff3a6'],'red+red':['red','#e02b2b'],'yellow+yellow':['yellow','#f5d63a'],'blue+blue':['blue','#2f6fd6'],'white+white':['white','#f8f8f8']}[k]},
  base:{red:'#e02b2b',yellow:'#f5d63a',blue:'#2f6fd6',white:'#f8f8f8'},
  say:(V,o)=>{if(o&&o.a===V.a&&o.b===V.b)return null;const m=SIMS.pmix.mix(V);const n={red:'Red',yellow:'Yellow',blue:'Blue',white:'White'};return V.a===V.b?`${n[V.a]} and ${V.b} make ${m[0]}.`:`${n[V.a]} and ${V.b} make ${m[0]}!`},
  draw(c,W,H,V,st,dt){st.t=(st.t||0)+dt;const sp=SIMS.pmix;const m=sp.mix(V);const pot=(x,col,r)=>{c.fillStyle='#3a3f4a';c.beginPath();c.ellipse(x,H*.62,r,r*.8,0,0,Math.PI*2);c.fill();c.fillStyle=col;c.beginPath();c.ellipse(x,H*.5,r*.85,r*.3,0,0,Math.PI*2);c.fill()};
   pot(W*.16,sp.base[V.a],W*.1);pot(W*.38,sp.base[V.b],W*.1);ctext(c,'+',W*.27,H*.55,{al:'center',sz:28,bl:'middle'});ctext(c,'=',W*.52,H*.55,{al:'center',sz:28,bl:'middle'});
   pot(W*.76,m[1],W*.15);for(let i=0;i<5;i++){const y=H*.45-((st.t*30+i*20)%60);dot(c,W*.7+i*W*.03,y,4,m[1])}},
  out:V=>{const m=SIMS.pmix.mix(V);return `<div class="simbig"><i class="sw" style="background:${m[1]}"></i> ${m[0]}</div>`}},

 // ===== Grade school =====
 atom:{title:'Atom builder',ctl:[{k:'p',l:'Protons',min:1,max:20,st:1,v:6},{k:'n',l:'Neutrons',min:0,max:26,st:1,v:6},{k:'e',l:'Electrons',min:0,max:20,st:1,v:6}],
  draw(c,W,H,V,st,dt){st.t=(st.t||0)+dt;const cx=W/2,cy=H/2,tot=V.p+V.n,rn=Math.max(6,Math.sqrt(tot)*3.2);
   for(let i=0;i<tot;i++){const a=i*2.39996,r=rn*Math.sqrt((i+.5)/tot),isP=Math.floor((i+1)*V.p/tot)>Math.floor(i*V.p/tot);dot(c,cx+r*Math.cos(a),cy+r*Math.sin(a),3.4,isP?'#e85a4f':'#c9c4b8','#222')}
   shellsOf(V.e).forEach((e,k)=>{const R=rn+14+k*Math.min(18,(H/2-rn-16)/4);c.strokeStyle=CH2;c.setLineDash([3,3]);c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.stroke();c.setLineDash([]);
    for(let j=0;j<e;j++){const a=j/e*Math.PI*2+st.t*(.9-k*.18);dot(c,cx+R*Math.cos(a),cy+R*Math.sin(a),4,BLU,'#0b3550')}})},
  out(V){const q=V.p-V.e,s=EL[V.p][0],A=V.p+V.n;const stable=(s_ISO[V.p]||[]).includes(A);
   return `<b>${EL[V.p][1]}</b>-${A} &nbsp;<span class="mono">${supN(A)}${s}${chgStr(q)}</span><br>Mass number = ${V.p} + ${V.n} = <b>${A}</b><br>Charge = ${V.p} − ${V.e} = <b>${q>0?'+':''}${q}</b> ${q===0?'(a neutral atom)':'(an ion)'}<br>Shells: ${shellsOf(V.e).join(', ')||'none'}<br>${stable?'✓ A real, stable isotope':'This isotope is not stable in nature'}${V.p===19&&A===40?' (potassium-40 is radioactive, but very slow)':''}`}},
 table:{title:'Find it on the table',ctl:[{k:'z',l:'Atomic number',min:1,max:20,st:1,v:11}],
  draw(c,W,H,V){const cw=Math.min((W-16)/8,42),ch=Math.min((H-16)/4,40),x0=(W-cw*8)/2,y0=(H-ch*4)/2;
   for(let z=1;z<=20;z++){const [r,k]=tpos(z),x=x0+k*cw,y=y0+r*ch;const on=z===V.z;c.fillStyle=on?YEL:'rgba(243,240,228,.12)';c.fillRect(x+2,y+2,cw-4,ch-4);
    ctext(c,EL[z][0],x+cw/2,y+ch/2+5,{al:'center',sz:14,w:900,col:on?'#2a2000':CH});ctext(c,z,x+4,y+12,{sz:8,col:on?'#2a2000':CH2})}},
  out(V){const [r,k]=tpos(V.z),g=k<2?k+1:k+11,sh=shellsOf(V.z),s=EL[V.z][0];
   return `<b>${EL[V.z][1]} (${s})</b>, ${FAM[s]||''}<br>Period ${r+1} (row) · Group ${g} (column)<br>Shells: ${sh.join(', ')} → <b>${sh[sh.length-1]}</b> outer electron${sh[sh.length-1]>1?'s':''}`}},
 state:{title:'Heat up the particles',ctl:[{k:'T',l:'Temperature of water (°C)',min:-30,max:130,st:1,v:-10,f:v=>v+' °C'}],
  ph(T){return T<0?[0,0]:T===0?[0,.5]:T<100?[1,0]:T===100?[1,.5]:[2,0]},
  draw(c,W,H,V,st,dt){partsInit(st,24);const [p,f]=SIMS.state.ph(V.T);partsDraw(c,8,8,W-16,H-16,st,dt,p,f,clamp((V.T+30)/160,0,1))},
  out(V){const [p,f]=SIMS.state.ph(V.T);const n=f?(p===0?'Melting: solid and liquid together':'Boiling: liquid and gas together'):['Solid (ice)','Liquid (water)','Gas (steam)'][p];
   return `<b>${n}</b><br>${['Particles locked in a pattern, wiggling in place.','Particles close together, sliding past each other.','Particles far apart, flying fast.'][p]}<br>Water melts at 0 °C and boils at 100 °C.`}},
 ionic:{title:'Balance the charges',ctl:[{k:'m',l:'Metal ion',opts:ION_M.map(([s,q])=>[s,s+chgStr(q)]),v:'Mg'},{k:'x',l:'Nonmetal ion',opts:ION_N.map(([s,q])=>[s,s+chgStr(q)]),v:'Cl'}],
  calc(V){const M=ION_M.find(a=>a[0]===V.m),X=ION_N.find(a=>a[0]===V.x),l=M[1]*(-X[1])/s_gcd(M[1],-X[1]);return {M,X,nm:l/M[1],nx:l/(-X[1])}},
  draw(c,W,H,V){const {M,X,nm,nx}=SIMS.ionic.calc(V);const tot=nm+nx,gap=Math.min(70,(W-30)/tot);let x=W/2-(tot-1)*gap/2;
   for(let i=0;i<tot;i++){const cat=i<nm;const r=cat?16:22;dot(c,x,H/2,r,cat?'#b39ddb':'#6fd36f','#222');ctext(c,(cat?M[0]:X[0])+chgStr(cat?M[1]:X[1]),x,H/2+5,{al:'center',sz:12,w:900,col:'#111'});x+=gap}},
  out(V){const {M,X,nm,nx}=SIMS.ionic.calc(V);const f=M[0]+(nm>1?subN(nm):'')+X[0]+(nx>1?subN(nx):'');
   return `Formula: <b>${f}</b>, ${M[2]} ${X[2]}<br>Charges: ${nm} × (+${M[1]}) + ${nx} × (${X[1]}) = <b>0</b> ✓`}},
 balance:{title:'Balance the equation',ctl:[{k:'r',l:'Reaction',opts:[['h2o','Water'],['ch4','Burning methane'],['nh3','Ammonia'],['nacl','Salt']],v:'h2o'},{k:'a',l:'1st',min:1,max:6,st:1,v:1},{k:'b',l:'2nd',min:1,max:6,st:1,v:1},{k:'c',l:'3rd',min:1,max:6,st:1,v:1},{k:'d',l:'4th',min:1,max:6,st:1,v:1}],
  hide:V=>RXN[V.r].l.length+RXN[V.r].r.length<4?['d']:[],
  count(V){const R=RXN[V.r],co=[V.a,V.b,V.c,V.d];const L={},Rt={};R.l.forEach(([,f],i)=>{for(const e in f)L[e]=(L[e]||0)+f[e]*co[i]});R.r.forEach(([,f],j)=>{for(const e in f)Rt[e]=(Rt[e]||0)+f[e]*co[R.l.length+j]});return {L,Rt,co,R}},
  draw(c,W,H,V){const {L,Rt}=SIMS.balance.count(V);const tl=Object.values(L).reduce((a,b)=>a+b,0),tr=Object.values(Rt).reduce((a,b)=>a+b,0);const tilt=clamp((tr-tl)*.04,-.35,.35);
   const cx=W/2,cy=H*.38,arm=W*.36;c.strokeStyle=CH;c.lineWidth=3;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx,H-12);c.stroke();c.save();c.translate(cx,cy);c.rotate(tilt);c.beginPath();c.moveTo(-arm,0);c.lineTo(arm,0);c.stroke();
   [[L,-arm],[Rt,arm]].forEach(([side,x])=>{let i=0;for(const e in side)for(let j=0;j<side[e];j++){const col=i%6,row=Math.floor(i/6);dot(c,x-30+col*12,-10-row*12,5,ACOL[e]||'#ccc','#111');i++}});c.restore();dot(c,cx,cy,5,YEL)},
  out(V){const {L,Rt,co,R}=SIMS.balance.count(V);const els=[...new Set([...Object.keys(L),...Object.keys(Rt)])];const ok=els.every(e=>L[e]===Rt[e]);const n=R.l.length+R.r.length;
   const g=co.slice(0,n).reduce(s_gcd);const side=(arr,o)=>arr.map(([f],i)=>`${co[o+i]>1?co[o+i]:''}${f}`).join(' + ');
   return `<span class="mono">${side(R.l,0)} → ${side(R.r,R.l.length)}</span><br>${els.map(e=>`${e}: ${L[e]||0} | ${Rt[e]||0}${L[e]===Rt[e]?' ✓':''}`).join(' &nbsp; ')}<br>${ok?(g===1?'<b>Balanced! ✓</b>':'Balanced, but every number can be divided by '+g+'. Use the smallest whole numbers.'):'Not balanced yet: the atom counts differ.'}`}},
 ph:{title:'pH and cabbage juice',ctl:[{k:'p',l:'pH',min:0,max:14,st:.5,v:7}],
  draw(c,W,H,V){const col=s_ramp(CABB,V.p);const bx=W*.12,bw=W*.3,bt=H*.15,bb=H-14;c.fillStyle=col;c.fillRect(bx,bt+(bb-bt)*.3,bw,(bb-bt)*.7);c.strokeStyle=CH;c.lineWidth=2;c.strokeRect(bx,bt,bw,bb-bt);
   const sx=W*.5,sw=W*.44;for(let i=0;i<=56;i++){c.fillStyle=s_ramp(CABB,i/4);c.fillRect(sx+i/56*sw,H*.4,sw/56+1,22)}ctext(c,'acid',sx,H*.4-6,{sz:11});ctext(c,'base',sx+sw,H*.4-6,{sz:11,al:'right'});
   const mx=sx+V.p/14*sw;c.fillStyle=YEL;c.beginPath();c.moveTo(mx,H*.4+26);c.lineTo(mx-7,H*.4+38);c.lineTo(mx+7,H*.4+38);c.fill();ctext(c,'pH '+V.p,mx,H*.4+52,{al:'center',sz:12})},
  out(V){const t=V.p<7?'Acidic':V.p>7?'Basic':'Neutral';const near=PHX.reduce((a,b)=>Math.abs(b[0]-V.p)<Math.abs(a[0]-V.p)?b:a);const f=Math.pow(10,Math.abs(7-V.p));
   return `<b>${t}</b>, like ${near[1]} (about pH ${near[0]})<br>${V.p===7?'Pure water is neutral.':`${f>=1e3?sci(f,2):Math.round(f*10)/10} times more ${V.p<7?'acidic':'basic'} than pure water`}<br>Red cabbage juice turns this color.`}},
 mole:{title:'Grams to moles',ctl:[{k:'s',l:'Substance',opts:s_MOLS.map((m,i)=>[i,m[1]]),v:0},{k:'g',l:'Mass (g)',min:0,max:500,st:1,v:36,f:v=>v+' g'}],
  draw(c,W,H,V){const m=s_MOLS[V.s],n=V.g/m[2];const cx=W/2,by=H-20;c.fillStyle='#8a8f99';c.fillRect(cx-60,by,120,8);c.fillRect(cx-6,by-40,12,40);
   const piles=Math.min(80,Math.round(V.g/6));for(let i=0;i<piles;i++){const row=Math.floor(i/10),k=i%10;dot(c,cx-45+k*10+(row%2)*5,by-48-row*8,4.5,['#9fd4ff','#dcdcdc','#f3f3f3','#ffd24a','#fff7e6'][V.s],'#333')}
   ctext(c,`${s_fx(n,2)} mol`,cx,22,{al:'center',sz:18,w:900,col:YEL})},
  out(V){const m=s_MOLS[V.s],n=V.g/m[2];return `Molar mass of ${m[1]} (${m[0]}): ${m[2]} g/mol<br>moles = ${V.g} g ÷ ${m[2]} g/mol = <b>${s_fx(n,3)} mol</b><br>That is ${sci(n*6.022e23,3)} ${V.s==3?'atoms':V.s==2?'formula units':'molecules'}.`}},

 // ===== Starforge Reaches =====
 photon:{title:'Light and energy',ctl:[{k:'l',l:'Wavelength λ (nm)',min:200,max:900,st:1,v:656,f:v=>v+' nm'}],
  draw(c,W,H,V,st,dt){st.t=(st.t||0)+dt;const col=wlRGB(V.l)||'#9a9aa8';const y0=H*.32,amp=H*.16,per=clamp(V.l/900*W*.35,12,W);c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();
   for(let x=0;x<=W;x+=2){const y=y0+amp*Math.sin((x/per-st.t*1.2)*Math.PI*2);x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
   const sy=H*.68,sh=18;for(let x=0;x<W-16;x++){const l=200+x/(W-16)*700;c.fillStyle=wlRGB(l)||'#2b3340';c.fillRect(8+x,sy,1.2,sh)}
   ctext(c,'UV',12,sy-4,{sz:10,col:CH2});ctext(c,'IR',W-12,sy-4,{sz:10,col:CH2,al:'right'});
   HLINES.forEach(([l])=>{const x=8+(l-200)/700*(W-16);c.fillStyle='#fff';c.fillRect(x,sy+sh+2,1.5,7)});ctext(c,'hydrogen lines',W-10,sy+sh+20,{sz:9,al:'right',col:CH2});
   const mx=8+(V.l-200)/700*(W-16);c.fillStyle=YEL;c.beginPath();c.moveTo(mx,sy-2);c.lineTo(mx-6,sy-12);c.lineTo(mx+6,sy-12);c.fill()},
  out(V){const nu=2.998e8/(V.l*1e-9),E=6.626e-34*nu,eV=E/1.602e-19,kj=E*6.022e23/1000;const hl=HLINES.find(h=>Math.abs(h[0]-V.l)<=3);const band=V.l<380?'ultraviolet':V.l>750?'infrared':'visible';
   return `ν = c ÷ λ = <b>${sci(nu,3)} Hz</b><br>E = hν = <b>${sci(E,3)} J</b> = ${s_fx(eV,2)} eV per photon (${Math.round(kj)} kJ/mol)<br>${band[0].toUpperCase()+band.slice(1)} light.${hl?` Matches hydrogen’s n = ${hl[1]} line (${hl[0]} nm).`:''}`}},
 vsepr:{title:'Shape builder (VSEPR)',maxD:4,ctl:[{k:'b',l:'Bonded atoms',min:1,max:4,st:1,v:2},{k:'lp',l:'Lone pairs on the center',min:0,max:3,st:1,v:2}],
  fix(V,sp){if(V.b+V.lp>sp.maxD)V.lp=sp.maxD-V.b;if(V.b+V.lp<2&&V.b===1)V.lp=Math.max(V.lp,0)},
  draw(c,W,H,V,st,dt){vsDraw(c,W,H,V,st,dt)},out(V){return vsOut(V,false)}},
 gas:{title:'Gas in a piston',ctl:[{k:'V',l:'Volume V (L)',min:1,max:10,st:.5,v:5,f:v=>v+' L'},{k:'T',l:'Temperature T (K)',min:100,max:600,st:10,v:300,f:v=>v+' K'},{k:'n',l:'Amount n (mol)',min:.5,max:3,st:.1,v:1,f:v=>s_fx(v,1)+' mol'}],
  draw(c,W,H,V,st,dt){const N=Math.round(V.n*14);if(!st.G||st.G.length!==N)st.G=[...Array(N)].map(()=>({x:Math.random(),y:Math.random(),a:Math.random()*6.28}));
   const bw=(W-90)*V.V/10,X=10,Y=14,h=H-28;c.strokeStyle=CH;c.lineWidth=2;c.strokeRect(X,Y,bw,h);c.fillStyle='#9aa3ad';c.fillRect(X+bw,Y-6,8,h+12);c.fillRect(X+bw+8,Y+h/2-3,W-bw-40,6);
   const sp=Math.sqrt(V.T/300)*.55;let hits=0;for(const p of st.G){p.x+=Math.cos(p.a)*sp*dt*(80/bw);p.y+=Math.sin(p.a)*sp*dt*(80/h);if(p.x<0||p.x>1){p.a=Math.PI-p.a;p.x=clamp(p.x,0,1);hits++}if(p.y<0||p.y>1){p.a=-p.a;p.y=clamp(p.y,0,1);hits++}
    dot(c,X+4+p.x*(bw-8),Y+4+p.y*(h-8),3.5,s_ramp([[100,'#7fd3ff'],[350,'#ffd24a'],[600,'#ff6b4a']],V.T))}
   const P=V.n*.08206*V.T/V.V,gx=W-28,gy=H/2;c.strokeStyle=CH;c.beginPath();c.arc(gx,gy,18,0,Math.PI*2);c.stroke();const a=Math.PI*.75+clamp(P/50,0,1)*Math.PI*1.5;c.strokeStyle=YEL;c.beginPath();c.moveTo(gx,gy);c.lineTo(gx+15*Math.cos(a),gy+15*Math.sin(a));c.stroke();ctext(c,'P',gx,gy+32,{al:'center',sz:10})},
  out(V){const P=V.n*.08206*V.T/V.V,u=Math.sqrt(3*8.314*V.T/.028);return `P = nRT ÷ V = ${s_fx(V.n,1)} × 0.0821 × ${V.T} ÷ ${V.V} = <b>${s_fx(P,2)} atm</b><br>Particles move faster when hot: N₂ averages ${Math.round(u)} m/s at ${V.T} K (u = √(3RT/M)).<br>Halve V and P doubles (Boyle). Double T in kelvin and P doubles.`}},
 limit:{title:'Limiting reactant',ctl:[{k:'h',l:'H₂ (mol)',min:0,max:6,st:.5,v:4,f:v=>s_fx(v,1)+' mol'},{k:'o',l:'O₂ (mol)',min:0,max:4,st:.5,v:3,f:v=>s_fx(v,1)+' mol'}],
  calc(V){const w=Math.min(V.h,2*V.o);return {w,lh:V.h-w,lo:V.o-w/2}},
  draw(c,W,H,V){const {w,lh,lo}=SIMS.limit.calc(V);const mol=(x,y,col,two,col2)=>{dot(c,x,y,6,col,'#111');if(two)dot(c,x+9,y,6,col2||col,'#111')};
   const grid=(items,X)=>{let i=0;for(const [n,col,two,col2] of items)for(let k=0;k<Math.round(n*2);k++){mol(X+(i%5)*22,24+Math.floor(i/5)*18,col,two,col2);i++}};
   ctext(c,'Before',W*.06,14,{sz:11,col:CH2});ctext(c,'After',W*.56,14,{sz:11,col:CH2});grid([[V.h,'#f4f4f4',1],[V.o,'#e85a4f',1]],W*.06);
   grid([[w,'#e85a4f',1,'#f4f4f4'],[lh,'#f4f4f4',1],[lo,'#e85a4f',1]],W*.56);c.strokeStyle=CH2;c.beginPath();c.moveTo(W/2,8);c.lineTo(W/2,H-8);c.stroke();ctext(c,'each molecule = 0.5 mol',W/2,H-6,{al:'center',sz:9,col:CH2})},
  out(V){const {w,lh,lo}=SIMS.limit.calc(V);const lim=V.h===0||V.o===0?'Nothing reacts without both.':lh===0&&lo===0?'Both run out together: exactly the right ratio.':lh===0?'<b>H₂ is limiting</b>; O₂ is in excess.':'<b>O₂ is limiting</b>; H₂ is in excess.';
   return `2H₂ + O₂ → 2H₂O<br>${lim}<br>Makes <b>${s_fx(w,1)} mol H₂O</b> = ${s_fx(w*18.02,1)} g. Left over: ${s_fx(lh,1)} mol H₂, ${s_fx(lo,2)} mol O₂.`}},
 // Thermochemistry: a coffee-cup calorimeter with real reactions. The heat the reaction gives off (or takes in) warms (or cools) the water.
 calor:{title:'Coffee-cup calorimeter',ctl:[{k:'r',l:'Reaction',opts:Object.keys(CALR).map(k=>[k,CALR[k][0]]),v:'neut'},{k:'n',l:'Amount that reacts (mmol)',min:5,max:50,st:1,v:50,f:v=>v+' mmol'},{k:'m',l:'Water in the cup (g)',min:50,max:200,st:5,v:100,f:v=>v+' g'}],
  calc(V){const R=CALR[V.r]||CALR.neut,dH=R[2],qr=V.n/1000*dH,qw=-qr,dT=qw*1000/(V.m*4.18);return {R,dH,qr,qw,dT,Tf:22+dT}},
  draw(c,W,H,V,st,dt){const k=SIMS.calor.calc(V);st.t=(st.t||0)+dt;const goal=clamp(k.Tf,0,100);st.T=st.T==null?22:lerp(st.T,goal,Math.min(1,dt*2.2));
   const cw=Math.min(W*.28,150),cx=12,cy=H*.24,ch=H*.68,lv=.35+.5*(V.m-50)/150,ly=cy+ch*(1-lv);
   c.fillStyle='#9aa3ad';c.fillRect(cx-4,cy-10,cw+8,8);
   const edge=y=>cw*.08*(y-cy)/ch;
   c.fillStyle=mixHex('#6fb6ff','#ff8a6b',clamp((st.T-12)/30,0,1));c.beginPath();c.moveTo(cx+edge(ly),ly);c.lineTo(cx+cw-edge(ly),ly);c.lineTo(cx+cw*.92,cy+ch);c.lineTo(cx+cw*.08,cy+ch);c.closePath();c.fill();
   if(k.R[3])for(let i=0;i<10;i++){const f=((st.t*.45+i*.137)%1),y=cy+ch-f*(cy+ch-ly-4),x=cx+cw*(.2+.6*((i*.618)%1))+Math.sin(st.t*3+i)*3;dot(c,x,y,2+(i%3),'rgba(255,255,255,.7)')}
   c.strokeStyle=CH;c.lineWidth=2;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+cw*.08,cy+ch);c.lineTo(cx+cw*.92,cy+ch);c.lineTo(cx+cw,cy);c.stroke();
   const tx=cx+cw+14,t0=10,t1=H-26,ty=T=>t1-(clamp(T,0,100)/100)*(t1-t0);
   c.fillStyle='#f3f0e4';c.fillRect(tx-4,t0,8,t1-t0);dot(c,tx,t1+7,8,RED);c.fillStyle=RED;c.fillRect(tx-2,ty(st.T),4,t1-ty(st.T)+4);
   c.strokeStyle=YEL;c.setLineDash([3,3]);c.beginPath();c.moveTo(tx-9,ty(22));c.lineTo(tx+9,ty(22));c.stroke();c.setLineDash([]);
   ctext(c,s_fx(st.T,1)+' °C',tx+12,Math.max(18,ty(st.T)+4),{sz:12});ctext(c,'start 22 °C',tx+12,ty(22)+16,{sz:9,col:CH2});
   const X=Math.max(tx+70,W*.5),w=W-X-8;if(w<90)return;
   const exo=k.dH<0,yR=exo?H*.38:H*.7,yP=exo?H*.7:H*.38;
   ctext(c,'Energy diagram',X,14,{sz:11,col:CH2});c.lineWidth=3;c.strokeStyle=CH;
   c.beginPath();c.moveTo(X,yR);c.lineTo(X+w*.38,yR);c.stroke();c.beginPath();c.moveTo(X+w*.62,yP);c.lineTo(X+w,yP);c.stroke();
   ctext(c,'reactants',X+w*.19,yR-6,{al:'center',sz:11});ctext(c,'products',X+w*.81,yP-6,{al:'center',sz:11});
   const ax=X+w*.5;c.strokeStyle=exo?RED:BLU;c.lineWidth=2;c.beginPath();c.moveTo(ax,yR);c.lineTo(ax,yP);c.stroke();
   c.beginPath();c.moveTo(ax-5,yP+(exo?-7:7));c.lineTo(ax,yP);c.lineTo(ax+5,yP+(exo?-7:7));c.stroke();
   ctext(c,`ΔH = ${k.dH>0?'+':'−'}${Math.abs(k.dH)} kJ/mol`,ax,H-10,{al:'center',sz:11,col:exo?RED:BLU});
   ctext(c,exo?'heat flows out to the water':'heat flows in from the water',ax,H-24,{al:'center',sz:10,col:CH2})},
  out(V){const k=SIMS.calor.calc(V),sg=x=>(x>0?'+':'')+String(x).replace('-','−');
   return `${k.R[1]} &nbsp; ΔH = ${sg(k.dH)} kJ/mol<br>q of reaction = n × ΔH = ${s_fx(V.n/1000,3)} mol × ${sg(k.dH)} = <b>${sg(+s_fx(k.qr,2))} kJ</b><br>The water gets the opposite: ΔT = q ÷ (m c) = ${sg(Math.round(k.qw*1000))} J ÷ (${V.m} × 4.18) = <b>${sg(+s_fx(k.dT,1))} °C</b>, so ${s_fx(Math.min(k.Tf,100),1)} °C<br>${k.dH<0?'Exothermic: the water warms up.':'Endothermic: the water cools down.'}${k.Tf>=100?' <b>The water would boil.</b> Use more water or less reactant.':''}`}},
 // Kinetics: A and B fly around and react only when a collision clears the activation energy.
 collide:{title:'Collisions and reaction rate',ctl:[{k:'T',l:'Temperature T (K)',min:250,max:500,st:10,v:300,f:v=>v+' K'},{k:'c',l:'Starting [A] = [B] (M)',min:.5,max:2,st:.25,v:1,f:v=>s_fx(v,2)+' M'},{k:'E',l:'Activation energy Ea (kJ/mol)',min:20,max:100,st:5,v:50,f:v=>v+' kJ/mol'},{k:'cat',l:'Catalyst',opts:[[0,'None'],[1,'Added']],v:0}],
  set(V,k){if(SM)SM.st.reset=1},
  Ea(V){return V.cat?V.E*.6:V.E},                                  // this catalyst's path has a hill 40% lower
  f(V){return Math.exp(-SIMS.collide.Ea(V)*1000/(8.314*V.T))},     // share of collisions with enough energy
  pvis(V){return Math.exp(-SIMS.collide.Ea(V)*1000/(8.314*V.T)/10)},// the same, with the hill shrunk so the picture shows reactions
  draw(c,W,H,V,st,dt){const sp=SIMS.collide,bx=8,by=8,bw=Math.max(120,W*.5),bh=H-16,r=6,N=Math.round(V.c*10);
   if(!st.P||st.reset||(st.end&&st.t-st.end>2.5)){st.reset=0;st.end=0;st.t=0;st.hist=[[0,V.c]];st.fl=[];st.ns=0;
    const sd=()=>Math.sqrt(-2*Math.log(Math.random()+1e-9))*.7;   // speeds spread like a real gas
    st.P=[];for(let i=0;i<2*N;i++){const a=Math.random()*6.283,v=sd();st.P.push({k:i<N?'A':'B',x:bx+r+Math.random()*(bw-2*r),y:by+r+Math.random()*(bh-2*r),vx:Math.cos(a)*v,vy:Math.sin(a)*v})}}
   st.t+=dt;const base=46*Math.sqrt(V.T/300),pv=sp.pvis(V);
   for(const q of st.P){q.x+=q.vx*base*dt;q.y+=q.vy*base*dt;if(q.x<bx+r){q.x=bx+r;q.vx=Math.abs(q.vx)}if(q.x>bx+bw-r){q.x=bx+bw-r;q.vx=-Math.abs(q.vx)}if(q.y<by+r){q.y=by+r;q.vy=Math.abs(q.vy)}if(q.y>by+bh-r){q.y=by+bh-r;q.vy=-Math.abs(q.vy)}}
   const gone=new Set();
   for(let i=0;i<st.P.length;i++)for(let j=i+1;j<st.P.length;j++){const a=st.P[i],b=st.P[j];if(gone.has(a)||gone.has(b))continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2>4*r*r||d2===0)continue;
    const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rel<=0)continue;
    if(a.k!==b.k&&a.k!=='C'&&b.k!=='C'&&Math.random()<pv){gone.add(a);gone.add(b);st.P.push({k:'C',x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:(a.vx+b.vx)/2,vy:(a.vy+b.vy)/2});st.fl.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,t:0});continue}
    a.vx-=rel*nx;a.vy-=rel*ny;b.vx+=rel*nx;b.vy+=rel*ny;const o=(2*r-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o}
   if(gone.size)st.P=st.P.filter(q=>!gone.has(q));
   const nA=st.P.filter(q=>q.k==='A').length;
   if(st.t-st.ns>=.25){st.ns=st.t;st.hist.push([st.t,nA/10]);if(st.hist.length>400)st.hist.shift()}
   if(!nA&&!st.end)st.end=st.t;if(st.t>90&&!st.end)st.end=st.t;
   c.strokeStyle=CH2;c.lineWidth=1.5;c.strokeRect(bx,by,bw,bh);
   for(const f of st.fl){f.t+=dt;dot(c,f.x,f.y,r+f.t*30,`rgba(255,210,74,${Math.max(0,.8-f.t*1.6)})`)}st.fl=st.fl.filter(f=>f.t<.5);
   for(const q of st.P){if(q.k==='C'){dot(c,q.x-3,q.y,r-.5,'#7fd3ff','#0b3550');dot(c,q.x+3,q.y,r-.5,'#ffab6b','#5a2a00')}else dot(c,q.x,q.y,r,q.k==='A'?'#7fd3ff':'#ffab6b',q.k==='A'?'#0b3550':'#5a2a00')}
   ctext(c,'A',bx+6,by+14,{sz:11,col:'#7fd3ff'});ctext(c,'+ B',bx+16,by+14,{sz:11,col:'#ffab6b'});ctext(c,'→ AB',bx+38,by+14,{sz:11,col:CH});
   const X=bx+bw+14,w=W-X-8;if(w<90)return;const h1=(H-20)*.46;
   // energy hill, with the catalyst's lower path dashed
   const yR=8+h1*.78,yP=8+h1*.95,top=26,pk=e=>yR-(e/100)*(yR-top);   // reactants, products and the top of the hill
   const hy=(x,e)=>{const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);return yR+(yP-yR)*sm((x-.42)/.36)-(yR-pk(e))*Math.exp(-Math.pow((x-.45)/.13,2))};
   const hill=(e,dash,col)=>{c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=2;c.beginPath();for(let i=0;i<=48;i++){const x=i/48,px=X+x*w,py=hy(x,e);i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();c.setLineDash([])};
   hill(V.E,[],CH);if(V.cat)hill(sp.Ea(V),[4,3],GRN);
   c.strokeStyle=YEL;c.lineWidth=1.5;const ax=X+w*.2;c.beginPath();c.moveTo(ax,yR);c.lineTo(ax,pk(V.E)+2);c.stroke();c.setLineDash([2,3]);c.beginPath();c.moveTo(ax,pk(V.E));c.lineTo(X+w*.45,pk(V.E));c.stroke();c.setLineDash([]);
   ctext(c,'Ea',ax-4,(yR+pk(V.E))/2+4,{al:'right',sz:11,col:YEL});ctext(c,'A + B',X+2,yR+13,{sz:10,col:CH2});ctext(c,'AB',X+w-2,yP-5,{al:'right',sz:10,col:CH2});
   ctext(c,`Ea = ${V.E}${V.cat?' → '+s_fx(sp.Ea(V),0):''} kJ/mol`,X+w-2,14,{al:'right',sz:11,col:V.cat?GRN:CH});
   const Y2=by+h1+12,h2=H-Y2-14,mx=Math.max(30,Math.ceil(st.t/10)*10);
   chart(c,X,Y2,w,h2,{x0:0,x1:mx,y0:0,y1:Math.max(.7,V.c*1.3),fn:t=>{let lo=st.hist[0];for(const p of st.hist){if(p[0]>t)break;lo=p}return t<=st.t?lo[1]:NaN},n:Math.min(200,Math.round(w)),col:'#7fd3ff',xl:'time (s)',yl:'[A] (M)'});
   ctext(c,`[A] = ${s_fx(nA/10,1)} M`,X+w-4,Y2+12,{al:'right',sz:11})},
  out(V){const sp=SIMS.collide,Ea=sp.Ea(V),f=sp.f(V),f0=Math.exp(-50000/(8.314*300)),ratio=f/f0*V.c*V.c,up10=Math.exp(Ea*1000/8.314*(1/V.T-1/(V.T+10)));
   return `rate = k[A][B], &nbsp; k = A·e<sup>−Ea/RT</sup><br>Collisions with enough energy: e<sup>−Ea/RT</sup> = <b>${sci(f,2)}</b>${V.cat?` (the catalyst lowers Ea from ${V.E} to ${s_fx(Ea,0)} kJ/mol)`:''}<br>Starting rate compared with 300 K, 1.00 M, Ea = 50 kJ/mol and no catalyst: <b>×${sci(ratio,2)}</b><br>Warming by 10 K makes it ×${s_fx(up10,1)} faster.<br><span class="nb">The picture shrinks the hill so you can watch reactions happen. The numbers are the real ones.</span>`}},
 galv:{title:'Galvanic cell',ctl:[{k:'an',l:'Anode metal (left)',opts:Object.keys(GALV).map(k=>[k,k]),v:'Zn'},{k:'ca',l:'Cathode metal (right)',opts:Object.keys(GALV).map(k=>[k,k]),v:'Cu'},
  {k:'qa',l:'Left ion concentration',min:.01,max:2,st:.01,v:1,f:v=>s_fx(v,2)+' M'},{k:'qc',l:'Right ion concentration',min:.01,max:2,st:.01,v:1,f:v=>s_fx(v,2)+' M'}],
  // Standard reduction potentials at 25 °C; the cell voltage follows the Nernst equation.
  calc(V){const A=GALV[V.an],C=GALV[V.ca],za=A[1],zc=C[1],g=(a,b)=>b?g(b,a%b):a,n=za*zc/g(za,zc),ka=n/za,kc=n/zc;
   const E0=C[0]-A[0],lq=ka*Math.log10(V.qa)-kc*Math.log10(V.qc),E=E0-0.05916/n*lq;return {A,C,za,zc,n,ka,kc,E0,lq,E,dG:-n*96485*E/1000}},
  draw(c,W,H,V,st,dt){const k=SIMS.galv.calc(V),A=k.A,C=k.C;st.t=(st.t||0)+dt;
   const bw=Math.min(W*.3,150),xL=12,xR=W-12-bw,yB=H*.46,hB=H*.4,yW=24;
   const sol=(x,ion,q)=>{const a=clamp(.15+q*.3,.15,.75),t=ion[3],bg=[18,38,44];c.fillStyle=`rgb(${t.map((v,i)=>Math.round(bg[i]+(v-bg[i])*a)).join(',')})`;c.fillRect(x+2,yB+hB*.18,bw-4,hB*.82-2);c.strokeStyle=CH2;c.lineWidth=2;c.beginPath();c.moveTo(x,yB);c.lineTo(x,yB+hB);c.lineTo(x+bw,yB+hB);c.lineTo(x+bw,yB);c.stroke()};
   sol(xL,A,V.qa);sol(xR,C,V.qc);
   // salt bridge
   const sbL=xL+bw*.82,sbR=xR+bw*.18,sbT=yB-14;c.strokeStyle='#4a5d63';c.lineWidth=12;c.lineJoin='round';c.beginPath();c.moveTo(sbL,yB+hB*.45);c.lineTo(sbL,sbT);c.lineTo(sbR,sbT);c.lineTo(sbR,yB+hB*.45);c.stroke();c.lineWidth=1;
   ctext(c,'salt bridge',(sbL+sbR)/2,sbT-9,{al:'center',sz:9,col:CH2});
   // electrodes
   const eL=xL+bw*.38,eR=xR+bw*.62,ew=12,eT=yB-22,eH=hB*.78+22;
   c.fillStyle=A[2];c.fillRect(eL-ew/2,eT,ew,eH);c.fillStyle=C[2];c.fillRect(eR-ew/2,eT,ew,eH);
   // wire and voltmeter
   c.strokeStyle='#bbb';c.lineWidth=2.5;c.beginPath();c.moveTo(eL,eT);c.lineTo(eL,yW);c.lineTo(eR,yW);c.lineTo(eR,eT);c.stroke();
   const mx=W/2,mr=33;c.fillStyle='#20303a';c.fillRect(mx-mr,yW-13,2*mr,26);c.strokeStyle=CH;c.lineWidth=1.5;c.strokeRect(mx-mr,yW-13,2*mr,26);ctext(c,(k.E>=0?'+':'−')+s_fx(Math.abs(k.E),2)+' V',mx,yW+5,{al:'center',sz:13,col:k.E>0.005?GRN:k.E<-0.005?RED:CH});
   // moving electrons and ions: speed follows the voltage, and direction its sign
   const sp=clamp(Math.abs(k.E),0,3)/3,dir=k.E>0.005?1:k.E<-0.005?-1:0,L1=eT-yW,L2=eR-eL,LT=2*L1+L2;
   if(!st.e)st.e=[...Array(9)].map((_,i)=>i/9);
   st.e=st.e.map(s=>((s+dir*dt*(.05+.25*sp))%1+1)%1);
   for(const s of st.e){const d=s*LT;let x,y;if(d<L1){x=eL;y=eT-d}else if(d<L1+L2){x=eL+(d-L1);y=yW}else{x=eR;y=yW+(d-L1-L2)}if(Math.abs(x-mx)<mr+2&&y===yW)continue;dot(c,x,y,4,YEL);ctext(c,'−',x,y+3,{al:'center',sz:8,col:'#222'})}
   const ionsIn=(key,x0,xe,q,col,out)=>{if(!st[key])st[key]=[...Array(14)].map((_,i)=>({u:Math.random(),v:Math.random(),sd:i%2?1:-1}));const N=Math.round(clamp(3+q*5,3,13));
    st[key].forEach((p,i)=>{if(i>=N)return;p.u+=dir*out*dt*(.04+.18*sp);if(p.u>1)p.u-=1;if(p.u<0)p.u+=1;   // anode ions leave the metal; cathode ions come to it
     const room=p.sd>0?x0+bw-6-(xe+9):(xe-9)-(x0+6),x=xe+p.sd*(9+p.u*room),y=yB+hB*.25+p.v*hB*.68;dot(c,x,y,3.5,col,'rgba(0,0,0,.4)')})};
   ionsIn('ia',xL,eL,V.qa,A[4],1);ionsIn('ic',xR,eR,V.qc,C[4],-1);
   const yl=Math.min(H-3,yB+hB+14);
   ctext(c,`${V.an}: ${dir>=0?'anode (−)':'cathode (+)'}`,xL+bw/2,yl,{al:'center',sz:11,col:CH});
   ctext(c,`${V.ca}: ${dir>=0?'cathode (+)':'anode (−)'}`,xR+bw/2,yl,{al:'center',sz:11,col:CH});
   ctext(c,`${A[5]} ${s_fx(V.qa,2)} M`,xL+bw-5,yB+hB-5,{al:'right',sz:10,col:CH2});ctext(c,`${C[5]} ${s_fx(V.qc,2)} M`,xR+5,yB+hB-5,{sz:10,col:CH2});
   ctext(c,dir>0?'e⁻ →':dir<0?'← e⁻':'no current',mx,yW+28,{al:'center',sz:10,col:YEL})},
  out(V){const k=SIMS.galv.calc(V),A=k.A,C=k.C,cf=x=>x===1?'':x,sg=x=>(x>=0?'+':'−')+s_fx(Math.abs(x),2);
   const sm=V.an===V.ca,iL=A[5]+(sm?'(left)':''),iR=C[5]+(sm?'(right)':'');
   const ox=`${V.an} → ${iL} + ${cf(k.za)}e⁻`,red=`${iR} + ${cf(k.zc)}e⁻ → ${V.ca}`,all=`${cf(k.ka)}${V.an} + ${cf(k.kc)}${iR} → ${cf(k.ka)}${iL} + ${cf(k.kc)}${V.ca}`;
   const Qs=`${k.ka>1?`[${iL}]<sup>${k.ka}</sup>`:`[${iL}]`} ÷ ${k.kc>1?`[${iR}]<sup>${k.kc}</sup>`:`[${iR}]`}`;
   const same=V.an===V.ca?'<br><span class="nb">Same metal on both sides: this is a concentration cell. Only the difference in concentration makes a voltage.</span>':'';
   const verdict=k.E>0.005?`ΔG = −nFE = <b>${s_fx(k.dG,0).replace('-','−')} kJ</b>: spontaneous. Electrons flow through the wire from ${sm?'the left electrode':V.an} to ${sm?'the right one':V.ca}.`:k.E<-0.005?`ΔG = −nFE = <b>+${s_fx(k.dG,0)} kJ</b>: not spontaneous this way. The cell would run backward, so swap the two metals.`:'E = 0: the cell is at equilibrium, a dead battery. No current flows.';
   return `Anode (oxidation): ${ox} &nbsp; Cathode (reduction): ${red}<br>Overall: ${all} &nbsp; (n = ${k.n})<br>E°cell = E°cathode − E°anode = ${sg(C[0])} − (${sg(A[0])}) = <b>${sg(k.E0)} V</b><br>Nernst: E = E° − (0.0592/n) log Q, with Q = ${Qs} = ${sci(Math.pow(10,k.lq),3)} → E = <b>${sg(k.E)} V</b><br>${verdict}${same}`}},
 phlog:{title:'pH, [H⁺] and indicators',ctl:[{k:'p',l:'pH',min:0,max:14,st:.1,v:3,f:v=>s_fx(v,1)}],
  draw(c,W,H,V){const tube=(x,col,lab)=>{c.fillStyle=col;c.fillRect(x,H*.35,26,H*.5);c.strokeStyle=CH;c.lineWidth=2;c.strokeRect(x,H*.12,26,H*.73);ctext(c,lab,x+13,H-4,{al:'center',sz:9,col:CH2})};
   tube(W*.06,s_ramp(UNIV,V.p),'universal');const pp=V.p<8.2?'rgba(255,255,255,.18)':V.p<10?'#f7a1d0':'#e0399a';tube(W*.22,pp,'phenol.');
   const X=W*.42,w=W*.52,bar=(y,val,col,lab)=>{const L=clamp((14+Math.log10(val))/14,0,1)*w;c.fillStyle=col;c.fillRect(X,y,L,14);ctext(c,lab,X,y-4,{sz:10,col:CH2})};
   bar(H*.3,Math.pow(10,-V.p),RED,'[H⁺] (log scale)');bar(H*.62,Math.pow(10,V.p-14),BLU,'[OH⁻] (log scale)')},
  out(V){const h=Math.pow(10,-V.p),oh=Math.pow(10,V.p-14);return `[H⁺] = 10<sup>−${s_fx(V.p,1)}</sup> = <b>${sci(h,2)} M</b> &nbsp; pOH = ${s_fx(14-V.p,1)}<br>[OH⁻] = <b>${sci(oh,2)} M</b> &nbsp; [H⁺][OH⁻] = 1.0×10⁻¹⁴<br>Phenolphthalein: ${V.p<8.2?'colorless':'pink'} (it turns pink above pH 8.2).`}},
 decay:{title:'Half-life',ctl:[{k:'i',l:'Isotope',opts:Object.keys(ISOT).map(k=>[k,ISOT[k][0]]),v:'c14'},{k:'t',l:'Time (half-lives)',min:0,max:6,st:.1,v:1,f:v=>s_fx(v,1)}],
  draw(c,W,H,V,st){if(!st.ord){const o=[...Array(100).keys()];let s=7;for(let i=99;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[o[i],o[j]]=[o[j],o[i]]}st.ord=o}
   const left=Math.round(100*Math.pow(.5,V.t)),gw=Math.min(W*.45,H-16)/10;const gone=new Set(st.ord.slice(0,100-left));
   for(let i=0;i<100;i++)dot(c,10+gw/2+(i%10)*gw,10+gw/2+Math.floor(i/10)*gw,gw*.36,gone.has(i)?'rgba(243,240,228,.15)':'#7fe08a');
   const cx=gw*10+26;chart(c,cx,10,W-cx-8,H-34,{x0:0,x1:6,y0:0,y1:100,fn:t=>100*Math.pow(.5,t),mx:V.t,xl:'half-lives',yl:'% left',col:'#7fe08a'})},
  out(V){const I=ISOT[V.i],f=Math.pow(.5,V.t),yrs=V.t*I[1];return `${I[0]}: half-life ${I[1]>=1e6?sci(I[1],3):I[1].toLocaleString('en-US')} ${I[2]}, ${I[4]} decay<br><span class="mono">${I[3]}</span><br>After ${yrs>=1e6?sci(yrs,3):Math.round(yrs*100)/100} ${I[2]}: <b>${s_fx(f*100,1)}% left</b> = (½)<sup>${s_fx(V.t,1)}</sup>`}},

 // ===== Deep Vale =====
 zeff:{title:'Effective nuclear charge',ctl:[{k:'z',l:'Element (H to Ar)',min:1,max:18,st:1,v:8}],
  draw(c,W,H,V){const X=8,w=W-16,Y=10,h=H-40,bw=w/18;for(let z=1;z<=18;z++){const r=s_PTZ(z);const ie=r?r[10]:0;const bh=ie/2400*h;c.fillStyle=z===V.z?YEL:'rgba(127,211,255,.55)';c.fillRect(X+(z-1)*bw+1,Y+h-bh,bw-2,bh);ctext(c,EL[z][0],X+(z-.5)*bw,Y+h+12,{al:'center',sz:8,col:z===V.z?YEL:CH2})}
   ctext(c,'first ionization energy (NIST)',X+4,Y+10,{sz:10,col:CH2})},
  out(V){const r=s_PTZ(V.z),ze=slater(V.z),sh=shellsOf(V.z);const nt=V.z===8||V.z===16?'<br>Lower than the element before it: the new electron is paired in a p orbital, and the pair repels.':V.z===5||V.z===13?'<br>Lower than the element before it: the new electron is in a p orbital, higher in energy than s.':'';
   return `<b>${r?r[2]:EL[V.z][1]}</b> · shells ${sh.join(', ')}<br>Z<sub>eff</sub> on the outer electron ≈ ${V.z} − shielding = <b>${s_fx(ze,2)}</b> (Slater’s rules)<br>Covalent radius ${r&&r[9]?r[9]+' pm':'n/a'} · first ionization energy ${r&&r[10]?r[10]+' kJ/mol':'n/a'}${nt}`}},
 vsepr6:{title:'Shapes and hybrids',maxD:6,ctl:[{k:'b',l:'Bonded atoms',min:1,max:6,st:1,v:4},{k:'lp',l:'Lone pairs on the center',min:0,max:3,st:1,v:1}],
  fix(V,sp){if(V.b+V.lp>sp.maxD)V.lp=sp.maxD-V.b},
  draw(c,W,H,V,st,dt){vsDraw(c,W,H,V,st,dt)},out(V){return vsOut(V,true)}},
 beer:{title:'Beer’s law',ctl:[{k:'e',l:'Molar absorptivity ε (L/mol·cm)',min:1000,max:20000,st:500,v:10000},{k:'b',l:'Path length b (cm)',min:.5,max:5,st:.5,v:1,f:v=>s_fx(v,1)+' cm'},{k:'c',l:'Concentration c (µM)',min:0,max:100,st:1,v:40,f:v=>v+' µM'}],
  draw(c,W,H,V){const A=V.e*V.b*V.c*1e-6,T=Math.pow(10,-A);const cx=W*.08,cw=W*.08*V.b,cy=H*.25,ch=H*.5;
   c.fillStyle='rgba(255,240,150,.9)';c.fillRect(4,cy+ch/2-5,cx-4,10);c.fillStyle=`rgba(80,120,230,${clamp(1-T,0.05,.95)})`;c.fillRect(cx,cy,cw,ch);c.strokeStyle=CH;c.strokeRect(cx,cy,cw,ch);
   c.fillStyle=`rgba(255,240,150,${clamp(T,.03,1)})`;c.fillRect(cx+cw,cy+ch/2-5,W*.48-cx-cw,10);ctext(c,`${s_fx(T*100,1)}% through`,cx+cw+4,cy+ch/2-10,{sz:10,col:CH2});
   chart(c,W*.55,10,W*.42,H-34,{x0:0,x1:100,y0:0,y1:Math.max(1,V.e*V.b*1e-4*1.05),fn:x=>V.e*V.b*x*1e-6,mx:V.c,xl:'c (µM)',yl:'A',col:'#9fb6ff'})},
  out(V){const A=V.e*V.b*V.c*1e-6;return `A = εbc = ${V.e} × ${s_fx(V.b,1)} × ${V.c?sci(V.c*1e-6,2):'0'} M = <b>${s_fx(A,3)}</b><br>%T = 100 × 10<sup>−A</sup> = ${s_fx(100*Math.pow(10,-A),1)}%<br>${A>1.5?'Above about A = 1.5 too little light gets through to measure well; dilute the sample.':'Double c, b or ε and A doubles: a straight line.'}`}},
 kinetics:{title:'Rate laws',ctl:[{k:'o',l:'Order',opts:[[0,'Zero'],[1,'First'],[2,'Second']],v:1},{k:'k',l:'Rate constant k',min:.005,max:.1,st:.005,v:.03,f:v=>s_fx(v,3)},{k:'a',l:'[A]₀ (M)',min:.2,max:2,st:.1,v:1,f:v=>s_fx(v,1)+' M'},{k:'y',l:'Plot',opts:[['A','[A]'],['ln','ln[A]'],['inv','1/[A]']],v:'A'}],
  conc(V,t){const o=+V.o;return o===0?Math.max(0,V.a-V.k*t):o===1?V.a*Math.exp(-V.k*t):V.a/(1+V.k*t*V.a)},
  draw(c,W,H,V){const f=t=>{const A=SIMS.kinetics.conc(V,t);return V.y==='A'?A:V.y==='ln'?(A>0?Math.log(A):NaN):(A>0?1/A:NaN)};let lo=Infinity,hi=-Infinity;for(let t=0;t<=100;t+=2){const y=f(t);if(isFinite(y)){lo=Math.min(lo,y);hi=Math.max(hi,y)}}if(hi-lo<1e-6){hi+=.5;lo-=.5}
   chart(c,34,10,W-44,H-34,{x0:0,x1:100,y0:lo-(hi-lo)*.08,y1:hi+(hi-lo)*.08,fn:f,xl:'time (s)',yl:{A:'[A] (M)',ln:'ln[A]',inv:'1/[A] (1/M)'}[V.y],col:'#ffb86b'})},
  out(V){const o=+V.o,half=o===0?V.a/(2*V.k):o===1?Math.LN2/V.k:1/(V.k*V.a);const lin={0:'A',1:'ln',2:'inv'}[o]===V.y;const u=['M/s','s⁻¹','M⁻¹s⁻¹'][o];
   return `rate = k[A]${o===1?'':o===2?'²':'⁰'} &nbsp; k = ${s_fx(V.k,3)} ${u}<br>Half-life t½ = <b>${s_fx(half,1)} s</b> ${o===0?'([A]₀ ÷ 2k, shrinks as [A] drops)':o===1?'(0.693 ÷ k, always the same)':'(1 ÷ k[A]₀, grows as [A] drops)'}<br>${lin?'<b>This plot is a straight line</b>, which shows the order.':'This plot curves. Try another plot to find the straight one.'}`}},
 gibbs:{title:'Free energy',ctl:[{k:'pre',l:'Reaction',opts:[...Object.keys(GIBBS).map(k=>[k,GIBBS[k][0]]),['own','Your own']],v:'lime'},{k:'H',l:'ΔH (kJ)',min:-200,max:200,st:.1,v:178.3,f:v=>s_fx(v,1)+' kJ'},{k:'S',l:'ΔS (J/K)',min:-300,max:300,st:.1,v:160.6,f:v=>s_fx(v,1)+' J/K'},{k:'T',l:'Temperature T (K)',min:100,max:2000,st:1,v:1200,f:v=>v+' K'}],
  set(V,k){if(k==='pre'&&GIBBS[V.pre]){const g=GIBBS[V.pre];V.H=g[1];V.S=g[2];V.T=g[3]}else if(k==='H'||k==='S')V.pre='own'},
  draw(c,W,H,V){const f=T=>V.H-T*V.S/1000;const ys=[f(0),f(2000),f(V.T)];const lo=Math.min(...ys,-10),hi=Math.max(...ys,10);
   chart(c,34,10,W-44,H-34,{x0:0,x1:2000,y0:lo,y1:hi,fn:f,mx:V.T,zero:true,xl:'T (K)',yl:'ΔG (kJ)',col:'#c6a0ff',vl:V.S!==0&&V.H/V.S*1000>0?[[V.H/V.S*1000,YEL]]:[]})},
  out(V){const G=V.H-V.T*V.S/1000,lnK=-G*1000/(8.314*V.T),K=Math.exp(lnK);const x=V.S!==0?V.H/V.S*1000:NaN;
   const Ks=Math.abs(lnK)>690?`e<sup>${s_fx(lnK,0)}</sup>`:sci(K,3);
   return `ΔG = ΔH − TΔS = ${s_fx(V.H,1)} − ${V.T} × ${s_fx(V.S/1000,4)} = <b>${s_fx(G,1)} kJ</b><br>${G<0?'Favored: it runs by itself at this temperature.':G>0?'Not favored at this temperature.':'At equilibrium.'} K = e<sup>−ΔG/RT</sup> = ${Ks}<br>${isFinite(x)&&x>0?`ΔG changes sign at T = ΔH ÷ ΔS ≈ ${Math.round(x)} K.`:V.H<0&&V.S>0?'ΔH − and ΔS +: favored at every temperature.':V.H>0&&V.S<0?'ΔH + and ΔS −: never favored.':''}`}},
 titr:{title:'Weak acid titration',ctl:[{k:'acid',l:'Acid (25.0 mL, 0.100 M)',opts:[...Object.keys(ACIDS).map(k=>[k,ACIDS[k][0]])],v:'acetic'},{k:'pk',l:'pKa',min:2,max:10,st:.01,v:4.74,f:v=>s_fx(v,2)},{k:'vb',l:'0.100 M NaOH added (mL)',min:0,max:50,st:.5,v:12.5,f:v=>s_fx(v,1)+' mL'}],
  set(V,k){if(k==='acid'&&ACIDS[V.acid])V.pk=ACIDS[V.acid][1]},
  draw(c,W,H,V){chart(c,34,10,W-44,H-34,{x0:0,x1:50,y0:0,y1:14,fn:vb=>titrPH(V.pk,vb),mx:V.vb,n:160,xl:'NaOH added (mL)',yl:'pH',col:'#7fe08a',vl:[[12.5,CH2],[25,YEL]]})},
  out(V){const pH=titrPH(V.pk,V.vb);const r=V.vb===0?'Only the weak acid: it is partly ionized.':V.vb<25?`A buffer: ${s_fx(V.vb*.1,2)} mmol A⁻ and ${s_fx(2.5-V.vb*.1,2)} mmol HA.${Math.abs(V.vb-12.5)<.01?' Halfway: [A⁻] = [HA], so pH ≈ pKa'+(Math.abs(pH-V.pk)>.1?' (a stronger acid ionizes a little more, so the pH sits a bit off pKa).':'.'):''}`:V.vb===25?'Equivalence: only A⁻ is left, so the pH is above 7.':'Past equivalence: extra OH⁻ sets the pH.';
   return `pH = <b>${s_fx(pH,2)}</b><br>${r}<br>Half-equivalence at 12.5 mL (pH ${s_fx(titrPH(V.pk,12.5),2)}), equivalence at 25.0 mL (pH ${s_fx(titrPH(V.pk,25),2)}).`}},
 // ---------- the Deep Vale's organic and polymer lessons ----------
 namer:{title:'Name a molecule',ctl:[{k:'n',l:'Carbons in the chain',min:1,max:8,st:1,v:4,mnf:V=>NAMG[V.g][3]},
   {k:'g',l:'Main group',opts:Object.keys(NAMG).map(k=>[k,NAMG[k][0]]),v:'ol'},
   {k:'p',l:'Position of the group',min:1,max:8,st:1,v:2,mnf:V=>V.g==='one'?2:1,mxf:V=>V.g==='ene'||V.g==='one'?V.n-1:(V.g==='al'||V.g==='oic'?1:V.n)}],
  hide:V=>namNoNum(V)?['p']:[],
  draw(c,W,H,V){const n=V.n,g=V.g,q=V.p-1,lo=namLow(V),rev=lo!==V.p;
   if(n===1){ctext(c,NAMG[g][4],W/2,H/2,{al:'center',sz:26});ctext(c,'one carbon: written out in full',W/2,H/2+26,{al:'center',sz:11,col:CH2});return}
   const dx=Math.min(46,(W-120)/(n-1)),x0=(W-dx*(n-1))/2,y0=H*.46,P=[...Array(n)].map((_,i)=>[x0+i*dx,y0+(i%2?-15:15)]);
   c.strokeStyle=CH;c.lineWidth=3;c.lineCap='round';c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
   const dbl=(a,b,s)=>{const [x1,y1]=a,[x2,y2]=b,L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/L*6*s,ny=(x2-x1)/L*6*s;c.beginPath();c.moveTo(lerp(x1,x2,.18)+nx,lerp(y1,y2,.18)+ny);c.lineTo(lerp(x1,x2,.82)+nx,lerp(y1,y2,.82)+ny);c.stroke()};
   const out=i=>i===0?[-1,0]:i===n-1?[1,0]:[0,P[i][1]<y0?-1:1];
   const grp=(i,lab,dbond,col)=>{const [ux,uy]=out(i),[x,y]=P[i],ex=x+ux*30,ey=y+uy*30;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();if(dbond)dbl([x,y],[ex,ey],1);ctext(c,lab,ex+ux*20,ey+uy*12,{al:'center',bl:'middle',sz:14,col})};
   if(g==='ene'&&n>1)dbl(P[q],P[q+1],P[q][1]<y0?-1:1);
   if(g==='ol')grp(q,'OH',0,RED);if(g==='amine')grp(q,'NH₂',0,BLU);if(g==='one')grp(q,'O',1,RED);
   if(g==='al'||g==='oic'){const [x,y]=P[0],a=P[0][1]<y0?-1:1;c.strokeStyle=RED;c.beginPath();c.moveTo(x,y);c.lineTo(x-26,y-a*16);c.stroke();dbl([x,y],[x-26,y-a*16],1);ctext(c,'O',x-36,y-a*22,{al:'center',bl:'middle',sz:14,col:RED});
    if(g==='oic'){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+a*30);c.stroke();ctext(c,'OH',x,y+a*42,{al:'center',bl:'middle',sz:14,col:RED})}else ctext(c,'H',x+(dx>30?0:-4),y+a*22,{al:'center',bl:'middle',sz:12,col:CH2})}
   P.forEach(([x,y],i)=>{dot(c,x,y,3,CH);const gi=(g==='ol'||g==='amine'||g==='one')?q:(g==='al'||g==='oic'?0:-1),up=y<y0,ins=i===gi;ctext(c,rev?n-i:i+1,x+(ins&&(i===0||i===n-1)?(i?-10:10):0),y+(up!==ins?-12:20),{al:'center',sz:10,col:YEL})});
   ctext(c,`yellow numbers: how the chain is counted${rev?', from the right':''}`,W/2,H-8,{al:'center',sz:10,col:CH2})},
  out(V){const G=NAMG[V.g];return `Name: <b>${namName(V)}</b><br>Class: ${G[1]} · formula ${namForm(V)}<br>${V.g==='ane'?'No group, so the name is just the chain.':V.g==='al'||V.g==='oic'?'This group sits at the end, so it is always carbon 1.':namNoNum(V)?'With so few carbons, no number is needed.':'The chain is numbered from the end nearest the '+G[2]+'.'}`}},
 newman:{title:'Spin a bond',ctl:[{k:'m',l:'Molecule',opts:[['butane','Butane'],['ethane','Ethane']],v:'butane'},{k:'a',l:'Rotation angle',min:0,max:360,st:5,v:180,f:v=>v+'°'}],
  draw(c,W,H,V){const R=Math.min(42,H*.22),cx=Math.max(R+40,W*.24),cy=H/2,me=V.m==='butane';
   const bond=(ang,r0,r1,lab,col)=>{const a=ang*Math.PI/180,x0=cx+Math.cos(a)*r0,y0=cy+Math.sin(a)*r0,x1=cx+Math.cos(a)*r1,y1=cy+Math.sin(a)*r1;c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();ctext(c,lab,cx+Math.cos(a)*(r1+12),cy+Math.sin(a)*(r1+12),{al:'center',bl:'middle',sz:lab.length>1?11:12,col})};
   for(let j=0;j<3;j++)bond(-90+V.a+j*120,R,R+20,me&&j===0?'CH₃':'H',me&&j===0?YEL:CH2);
   c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fillStyle='#24303a';c.fill();c.strokeStyle=CH;c.lineWidth=2;c.stroke();
   for(let j=0;j<3;j++)bond(-90+j*120,0,R+20,me&&j===0?'CH₃':'H',me&&j===0?YEL:CH);dot(c,cx,cy,3.5,CH);
   ctext(c,'front carbon: lines to the center',cx,H-6,{al:'center',sz:9,col:CH2});
   const X=cx+R+58,w=W-X-12;if(w>90)chart(c,X,14,w,H-44,{x0:0,x1:360,y0:-1,y1:me?21:14,fn:a=>nmE(V.m,a),mx:V.a,xl:'rotation angle',yl:'energy, kJ/mol',vl:[[V.a,CH2]]})},
  out(V){const e=nmE(V.m,V.a);return `Shape: <b>${nmName(V)}</b><br>Energy above the best shape: <b>${s_fx(e,1)} kJ/mol</b><br>${V.m==='butane'?'The methyl groups want to stay apart. Most butane molecules sit anti, with some gauche.':'Ethane has only hydrogens, so every 60° it flips between staggered and eclipsed.'}`}},
 sn:{title:'Substitution or elimination',ctl:[{k:'s',l:'Carbon holding the bromine',opts:[['me','Methyl'],['p1','Primary'],['p2','Secondary'],['p3','Tertiary']],v:'p2'},
   {k:'r',l:'Reagent',opts:[['nuc','I⁻ or CN⁻ (good nucleophile)'],['base','OH⁻ or CH₃O⁻ (strong base)'],['bulky','t-BuO⁻ (bulky base)'],['weak','H₂O or CH₃OH (weak)']],v:'base'},
   {k:'sol',l:'Solvent',opts:[['pro','Polar protic'],['apro','Polar aprotic']],v:'pro'},{k:'T',l:'Temperature',min:0,max:100,st:5,v:25,f:v=>v+' °C'}],
  draw(c,W,H,V,st,dt){st.t=(st.t||0)+dt;const w=snMix(V),k=snMajor(w),u=(st.t%3.2)/3.2;
   const L=Math.min(150,W*.42),cx=L*.55,cy=H/2;const deg={me:0,p1:1,p2:2,p3:3}[V.s];
   const lv=k==='SN1'||k==='E1'?clamp(u/.45,0,1):clamp((u-.45)/.3,0,1),inn=k==='SN1'||k==='E1'?clamp((u-.5)/.35,0,1):clamp(u/.5,0,1);
   const flip=k==='SN2'?clamp((u-.45)/.3,0,1)*2-1:-1;
   [[-1,-1],[-1,1],[0,-1.25]].forEach(([sx,sy],i)=>{const x=cx+(sx===0?0:sx*-flip*22),y=cy+sy*20;c.strokeStyle=CH2;c.lineWidth=2;c.beginPath();c.moveTo(cx,cy);c.lineTo(x,y);c.stroke();dot(c,x,y,i<deg?8:5,i<deg?'#3a3a3a':'#f4f4f4','#111');if(i<deg)ctext(c,'C',x,y+1,{al:'center',bl:'middle',sz:8})});
   dot(c,cx,cy,9,'#3a3a3a','#ddd');ctext(c,'C',cx,cy+1,{al:'center',bl:'middle',sz:9});
   const bx=cx+24+lv*40;dot(c,bx,cy,10,'#a0522d','#111');ctext(c,'Br',bx,cy+1,{al:'center',bl:'middle',sz:9});if(lv<.2){c.strokeStyle=CH;c.lineWidth=2;c.beginPath();c.moveTo(cx+9,cy);c.lineTo(bx-10,cy);c.stroke()}
   if(k==='none'){ctext(c,'too slow',cx,H-10,{al:'center',sz:11,col:CH2})}
   else if(k.startsWith('S')){const nx=k==='SN2'?lerp(cx-70,cx-26,inn):cx,ny=k==='SN2'?cy:lerp(cy-80,cy-28,inn);dot(c,nx,ny,9,BLU,'#111');ctext(c,'Nu',nx,ny+1,{al:'center',bl:'middle',sz:8,col:'#06223a'})}
   else{const hx=cx-20,hy=cy+22;const bx2=lerp(cx-70,hx-14,inn);dot(c,bx2,hy+8,9,'#ffb86b','#111');ctext(c,'B',bx2,hy+9,{al:'center',bl:'middle',sz:9,col:'#3a2000'});if(inn>.95)ctext(c,'C=C forms',cx,H-10,{al:'center',sz:11,col:YEL})}
   const X=L+10,bw=W-X-50,rows=['SN2','SN1','E2','E1'];rows.forEach((r,i)=>{const y=22+i*(H-40)/4,f=w[r]||0;ctext(c,r,X,y+12,{sz:12,col:r===k?YEL:CH});c.fillStyle='#2b3540';c.fillRect(X+38,y,bw-38,16);c.fillStyle=r===k?YEL:BLU;c.fillRect(X+38,y,(bw-38)*f,16);ctext(c,Math.round(f*100)+'%',X+bw+6,y+12,{sz:11,col:CH2})})},
  out(V){const w=snMix(V),k=snMajor(w),why=snWhy(V,k);return k==='none'?`<b>Barely any reaction.</b> ${why}`:`Main pathway: <b>${k}</b>, about ${Math.round(w[k]*100)}% of the product.<br>${why}<br>${k==='SN2'?'Rate = k[RBr][Nu]. One step, backside attack, inversion.':k==='SN1'?'Rate = k[RBr]. A carbocation forms first.':k==='E2'?'Rate = k[RBr][base]. One step makes the C=C bond.':'Rate = k[RBr]. Carbocation first, then a weak base takes an H.'}`}},
 ester:{title:'Make an ester',ctl:[{k:'r',l:'Alcohol per acid (mole ratio)',min:1,max:10,st:.5,v:1,f:v=>s_fx(v,1)+' : 1'},{k:'f',l:'Water removed as it forms',min:0,max:95,st:5,v:0,f:v=>v+'%'}],
  draw(c,W,H,V){const x=esterX(V.r,V.f/100),sp=[['acid',1-x,RED],['alcohol',V.r-x,BLU],['ester',x,YEL],['water',x*(1-V.f/100),'#9fd8ff']],mx=Math.max(1,V.r);
   const bw=Math.min(46,(W*.6-20)/4),X=16;sp.forEach(([n,m,col],i)=>{const h=(H-60)*m/mx,x0=X+i*(bw+10);c.fillStyle=col;c.fillRect(x0,H-30-h,bw,h);ctext(c,n,x0+bw/2,H-14,{al:'center',sz:10,col:CH2});ctext(c,s_fx(m,2),x0+bw/2,H-34-h,{al:'center',sz:10})});
   ctext(c,'moles, starting from 1 mol acid',X,14,{sz:10,col:CH2});
   const gx=W*.78,gy=H*.55,gr=Math.min(52,W*.16);c.lineWidth=12;c.strokeStyle='#2b3540';c.beginPath();c.arc(gx,gy,gr,Math.PI,2*Math.PI);c.stroke();c.strokeStyle=YEL;c.beginPath();c.arc(gx,gy,gr,Math.PI,Math.PI*(1+x));c.stroke();
   ctext(c,Math.round(x*100)+'%',gx,gy-6,{al:'center',sz:20});ctext(c,'ester yield',gx,gy+14,{al:'center',sz:10,col:CH2})},
  out(V){const x=esterX(V.r,V.f/100);return `CH₃COOH + CH₃CH₂OH ⇌ CH₃COOCH₂CH₃ + H₂O, K ≈ 4<br>Ester yield: <b>${Math.round(x*100)}%</b> of the acid<br>${V.r===1&&V.f===0?'Equal amounts stop at about two thirds. Add alcohol or remove water to push it further.':'Extra alcohol and removing water both pull the equilibrium toward ester: Le Chatelier.'}`}},
 arch:{title:'Polymer shapes',ctl:[{k:'sh',l:'Shape',opts:[['lin','Linear'],['br','Branched'],['star','Star'],['net','Network']],v:'lin'},
   {k:'cp',l:'Monomers',opts:[['homo','One kind'],['alt','Alternating'],['rand','Random'],['block','Block'],['graft','Graft']],v:'block'},
   {k:'fb',l:'Share of monomer B',min:.1,max:.9,st:.05,v:.5,f:v=>Math.round(v*100)+'%'}],
  hide:V=>V.cp==='homo'||V.cp==='alt'||V.cp==='graft'?['fb']:[],
  draw(c,W,H,V,st,dt){st.t=(st.t||0)+dt;const segs=archSegs(V,W,H);let idx=0;
   segs.forEach(sg=>{c.strokeStyle=sg.x?'#c9a0ff':CH2;c.lineWidth=sg.x?2:3;c.setLineDash(sg.x?[3,3]:[]);c.beginPath();sg.p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([])});
   segs.forEach(sg=>{if(sg.x)return;const n=sg.p.length;sg.p.forEach(([x,y],i)=>{const b=archB(V,sg,i,n,idx);if(b===null)return;idx++;dot(c,x+Math.sin(st.t*1.4+idx)*.8,y+Math.cos(st.t*1.2+idx*.7)*.8,5.5,b?'#ffb86b':BLU,'#111')})});
   ctext(c,'blue: monomer A · orange: monomer B'+(V.sh==='net'?' · purple: cross-links':''),W/2,H-6,{al:'center',sz:10,col:CH2})},
  out(V){const S={lin:'Linear chains can line up and crystallize.',br:'Branches keep chains apart, so they pack loosely: softer and less dense, like LDPE.',star:'Several arms meet at one core. Stars flow more easily than a linear chain of the same mass.',net:'Cross-links tie everything into one network: a thermoset, which will not melt.'},
   C={homo:'A homopolymer has one kind of repeat unit.',alt:'Alternating: ABABAB, as in nylon-6,6.',rand:'Random: the two units are mixed, so properties fall in between.',block:'Block: long runs of A then B. Blocks can sort into tiny domains, as in tough SBS rubber.',graft:'Graft: B chains hang off an A backbone, as in high-impact polystyrene.'};
   return `<b>${S[V.sh]}</b><br>${C[V.cp]}`}},
 chain:{title:'Chain growth: free radical or RAFT',ctl:[{k:'mode',l:'Method',opts:[['frp','Free radical'],['raft','RAFT']],v:'raft'},{k:'c',l:'Conversion',min:0,max:.95,st:.01,v:.5,f:v=>Math.round(v*100)+'%'},{k:'dp',l:'[M]₀ ÷ [CTA]₀',min:50,max:1000,st:10,v:200,f:v=>v}],
  hide:V=>V.mode==='frp'?['dp']:[],
  draw(c,W,H,V){const M0=86.09,top=Math.max(400,V.dp)*M0/1000,cw=W*.55;
   chart(c,40,12,cw-50,H-44,{x0:0,x1:1,y0:0,y1:top*1.05,fn:x=>chainMn('frp',x,V.dp)/1000,col:V.mode==='frp'?BLU:'#3a4a58',mx:V.mode==='frp'?V.c:null,xl:'conversion',yl:'Mₙ, kg/mol'});
   chart(c,40,12,cw-50,H-44,{x0:0,x1:1,y0:0,y1:top*1.05,fn:x=>chainMn('raft',x,V.dp)/1000,col:V.mode==='raft'?GRN:'#3a4a58',mx:V.mode==='raft'?V.c:null});
   ctext(c,'free radical',cw-12,24,{al:'right',sz:9,col:V.mode==='frp'?BLU:CH2});ctext(c,'RAFT',cw-12,H-40,{al:'right',sz:9,col:V.mode==='raft'?GRN:CH2});
   const X=cw+8,w=W-X-8,Xn=chainMn(V.mode,V.c,V.dp)/M0,big=Math.max(400,V.dp);ctext(c,'eight sample chains',X,14,{sz:10,col:CH2});
   for(let i=0;i<8;i++){const sp=V.mode==='frp'?[.25,1.9,.7,1.4,.4,1.1,2.4,.9][i]:[.95,1.04,.98,1.08,.92,1.01,1.05,.97][i],L=V.c<.01?0:Math.min(1,Xn*sp/big/1.2);c.fillStyle=V.mode==='frp'?BLU:GRN;c.fillRect(X,22+i*((H-30)/8),Math.max(V.c<.01?0:2,w*L),Math.max(4,(H-30)/8-5))}},
  out(V){const M0=86.09,Mn=chainMn(V.mode,V.c,V.dp),D=chainD(V.mode,V.c,V.dp);if(V.c<.01)return 'No monomer has reacted yet, so there are no chains. Raise the conversion.';
   return `Methyl acrylate, 86.09 g/mol. Mₙ ≈ <b>${Math.round(Mn).toLocaleString('en-US')} g/mol</b> (Xₙ ≈ ${Math.round(Mn/M0)})<br>Dispersity Đ ≈ <b>${s_fx(D,2)}</b><br>${V.mode==='frp'?'Free radical: long chains appear at once and die quickly, so Mₙ hardly changes and lengths vary a lot.':'RAFT: every chain grows together, so Mₙ = conversion × '+V.dp+' × 86.09, a straight line.'}`}},
 massspec:{title:'Mass spectrometer',ctl:[{k:'el',l:'Element',opts:MS_EL.map(s=>[s,s]),v:'Cl'},{k:'m',l:'What goes in',opts:[['x','Single atoms'],['x2','Two-atom molecules']],v:'x'},
   {k:'d',l:'Change the lighter isotope’s share',min:-30,max:30,st:1,v:0,f:v=>(v>0?'+':'')+v+'%'}],
  draw(c,W,H,V){const pk=msPeaks(V),lo=pk[0][0]-2,hi=pk[pk.length-1][0]+2,X=26,Y=16,w=W-40,h=H-48,mx=Math.max(...pk.map(p=>p[1]));
   c.strokeStyle=CH2;c.lineWidth=1;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y+h);c.lineTo(X+w,Y+h);c.stroke();
   pk.forEach(([m,a])=>{const x=X+(m-lo)/(hi-lo)*w,bh=a/mx*(h-20);c.fillStyle=BLU;c.fillRect(x-7,Y+h-bh,14,bh);ctext(c,Math.round(a*100)+'%',x,Y+h-bh-5,{al:'center',sz:11,col:YEL});ctext(c,String(Math.round(m)),x,Y+h+13,{al:'center',sz:10,col:CH2})});
   ctext(c,'relative abundance',X+6,Y+4,{sz:10,col:CH2});ctext(c,'mass (u)',X+w,H-6,{al:'right',sz:10,col:CH2})},
  out(V){const ab=msAb(V),e=ISO[V.el],avg=ab[0][0]*ab[0][1]+ab[1][0]*ab[1][1],L=Math.round(ab[0][0]),Hh=Math.round(ab[1][0]),real=V.d===0;
   if(V.m==='x2'){const p=ab[0][1],q=ab[1][1];return `${V.el}₂ molecules: three peaks, ${L}+${L}, ${L}+${Hh} and ${Hh}+${Hh}<br>Ratio p² : 2pq : q² = ${s_fx(p*p*100,0)} : ${s_fx(2*p*q*100,0)} : ${s_fx(q*q*100,0)}<br>Average molar mass of ${V.el}₂: <b>${s_fx(2*avg,2)} g/mol</b>`}
   return `${V.el}-${L}: ${s_fx(ab[0][1]*100,1)}% · ${V.el}-${Hh}: ${s_fx(ab[1][1]*100,1)}%<br>Average atomic mass = ${s_fx(ab[0][0],3)} × ${s_fx(ab[0][1],3)} + ${s_fx(ab[1][0],3)} × ${s_fx(ab[1][1],3)} = <b>${s_fx(avg,2)} u</b><br>${real?'That is the mass on the periodic table for '+e.name+'.':'Nature’s mix gives '+s_fx(e.iso.reduce((a,[m,p])=>a+m*p/100,0),2)+' u. More of the lighter isotope pulls the average down.'}`}},
 pes:{title:'Photoelectron spectrum',ctl:[{k:'z',l:'Element (H to Ca)',min:1,max:20,st:1,v:11,f:v=>EL[v][0]+' ('+v+')'}],
  draw(c,W,H,V){const X=14,Y=16,w=W-28,h=H-52,fill=pesFill(V.z),E=PESD[V.z],sx=e=>X+(3-Math.log10(e))/4*w;
   c.strokeStyle=CH2;c.lineWidth=1;c.beginPath();c.moveTo(X,Y+h);c.lineTo(X+w,Y+h);c.stroke();
   [1000,100,10,1,.1].forEach(t=>{const x=sx(t);c.beginPath();c.moveTo(x,Y+h);c.lineTo(x,Y+h+4);c.stroke();ctext(c,String(t),x,Y+h+14,{al:'center',sz:9,col:CH2})});
   fill.forEach(([n,e],i)=>{const x=sx(E[i]),bh=e/6*(h-30),val=i===fill.length-1,pc=i&&x-sx(E[i-1])<34,nc=i<fill.length-1&&sx(E[i+1])-x<34,al=nc?'right':pc?'left':'center',lx=nc?x-9:pc?x+9:x;c.fillStyle=val?YEL:BLU;c.fillRect(x-7,Y+h-bh,14,bh);ctext(c,n,lx,Y+h-bh-16+(nc||pc?12:0),{al,sz:11});ctext(c,e+'e⁻',lx,Y+h-bh-4+(nc||pc?12:0),{al,sz:10,col:CH2})});
   ctext(c,'binding energy (MJ/mol), log scale, highest on the left',X+w/2,H-6,{al:'center',sz:10,col:CH2})},
  out(V){const fill=pesFill(V.z),E=PESD[V.z],cfg=fill.map(([n,e])=>n+supN(e)).join(' '),last=E[fill.length-1];
   return `<b>${EL[V.z][1]}</b>: ${cfg}<br>${fill.length} peaks, one per subshell. Peak heights add up to ${V.z} electrons.<br>The yellow peak is the outermost subshell: ${s_fx(last,2)} MJ/mol, close to the first ionization energy (${Math.round(last*1000)} kJ/mol).`}},
 fcharge:{title:'Formal charge',ctl:[{k:'sp',l:'Molecule or ion',opts:Object.keys(FCS).map(k=>[k,FCS[k][0]]),v:'scn'},{k:'s',l:'Structure',min:1,max:3,st:1,v:1,f:v=>['','middle double bonds','triple bond on the right','triple bond on the left'][v]}],
  draw(c,W,H,V){const A=FCS[V.sp][1],[b1,b2]=FC_ST[V.s-1],f=fcOf(V.sp,V.s),d=Math.min(110,W*.27),cx=W/2,y=H*.52,xs=[cx-d,cx,cx+d],best=fcBest(V.sp)===V.s;
   const bond=(x1,x2,b)=>{c.strokeStyle=CH;c.lineWidth=2.5;for(let k=0;k<b;k++){const o=(k-(b-1)/2)*7;c.beginPath();c.moveTo(x1+17,y+o);c.lineTo(x2-17,y+o);c.stroke()}};
   bond(xs[0],xs[1],b1);bond(xs[1],xs[2],b2);
   const pair=(x,yy,vert)=>{if(vert){dot(c,x,yy-4,2.6,CH);dot(c,x,yy+4,2.6,CH)}else{dot(c,x-4,yy,2.6,CH);dot(c,x+4,yy,2.6,CH)}};
   [[0,b1,-1],[2,b2,1]].forEach(([i,b,s])=>{const x=xs[i],n=4-b;if(n>=2){pair(x,y-20,0);pair(x,y+20,0)}if(n===1||n===3)pair(x+s*20,y,1)});
   A.forEach((a,i)=>{ctext(c,a,xs[i],y+8,{al:'center',sz:24,w:900});const fc=f[i];ctext(c,fc>0?'+'+fc:fc<0?'−'+(-fc):'0',xs[i]+14,y-26,{al:'center',sz:13,w:900,col:fc>0?BLU:fc<0?RED:CH2})});
   if(FCS[V.sp][2]){ctext(c,'[',xs[0]-42,y+12,{al:'center',sz:44,w:400,col:CH2});ctext(c,']⁻',xs[2]+48,y+12,{al:'center',sz:44,w:400,col:CH2})}
   ctext(c,best?'★ best structure':'not the best structure',cx,22,{al:'center',sz:13,col:best?GRN:CH2})},
  out(V){const A=FCS[V.sp][1],f=fcOf(V.sp,V.s),tot=f.reduce((a,x)=>a+Math.abs(x),0),best=fcBest(V.sp)===V.s,fs=x=>x>0?'+'+x:x<0?'−'+(-x):'0';
   return `Formal charges: ${A.map((a,i)=>a+' '+fs(f[i])).join(', ')} (they add up to the overall charge)<br>Total size of formal charges: ${tot}<br>${best?'<b>Best structure:</b> charges as small as possible, with any negative charge on the most electronegative atom.':'<b>Try another structure.</b> The best keeps charges near zero and puts any negative charge on the most electronegative atom.'}`}},
 lattice:{title:'Lattice energy',ctl:[{k:'c',l:'Cation',opts:Object.keys(LAT_C).map(k=>[k,LAT_C[k][0]]),v:'Na'},{k:'a',l:'Anion',opts:Object.keys(LAT_A).map(k=>[k,LAT_A[k][0]]),v:'Cl'}],
  draw(c,W,H,V){const C=LAT_C[V.c],A=LAT_A[V.a],s=.2,rc=C[3]*s,ra=A[3]*s,lw=W*.44,cy=H*.48,x1=lw/2-(rc+ra)/2+rc-ra/2;
   dot(c,x1,cy,rc,'#b39ddb','#222');dot(c,x1+rc+ra,cy,ra,'#6fd36f','#222');ctext(c,C[0],x1,cy-rc-8,{al:'center',sz:13,w:900,col:'#c9b6ff'});ctext(c,A[0],x1+rc+ra,cy-ra-8,{al:'center',sz:13,w:900,col:'#8be38b'});
   c.strokeStyle=YEL;c.lineWidth=1.5;c.beginPath();c.moveTo(x1,cy+ra+16);c.lineTo(x1+rc+ra,cy+ra+16);c.stroke();ctext(c,(C[3]+A[3])+' pm apart',x1+(rc+ra)/2,cy+ra+30,{al:'center',sz:11,col:YEL});
   const X=W*.5,bw=(W*.48)/4,Y=18,h=H-48;Object.keys(LAT_A).forEach((k,i)=>{const u=LAT_U[V.c][k],bh=u/4000*h,on=k===V.a,x=X+i*bw;c.fillStyle=on?YEL:'rgba(127,211,255,.45)';c.fillRect(x+4,Y+h-bh,bw-8,bh);ctext(c,latForm(V.c,k),x+bw/2,Y+h+13,{al:'center',sz:10,col:on?YEL:CH2});ctext(c,String(u),x+bw/2,Y+h-bh-4,{al:'center',sz:9,col:on?YEL:CH2})});
   ctext(c,'lattice energy, kJ/mol',X+4,12,{sz:10,col:CH2})},
  out(V){const C=LAT_C[V.c],A=LAT_A[V.a],u=LAT_U[V.c][V.a];return `<b>${latForm(V.c,V.a)}</b>, ${C[1]} ${A[1]}: lattice energy <b>${u} kJ/mol</b><br>Coulomb: charges ${C[2]} × ${A[2]} = ${C[2]*A[2]}, ions ${C[3]+A[3]} pm apart<br>${C[2]*A[2]>1?'Double charges multiply the pull: lattice energies jump into the thousands.':'Smaller ions sit closer together, so fluorides beat bromides.'}`}},
 imf:{title:'Boiling points',ctl:[{k:'a',l:'Molecule A',opts:Object.keys(IMF).map(k=>[k,IMF[k][0]]),v:'h2s'},{k:'b',l:'Molecule B',opts:Object.keys(IMF).map(k=>[k,IMF[k][0]]),v:'h2o'}],
  draw(c,W,H,V){const t0=-280,t1=200,Y=14,h=H-58,sy=t=>Y+h-(t-t0)/(t1-t0)*h;
   c.strokeStyle=CH2;c.setLineDash([3,3]);[[0,'0 °C'],[100,'100 °C'],[-200,'−200 °C']].forEach(([t,l])=>{c.beginPath();c.moveTo(16,sy(t));c.lineTo(W-16,sy(t));c.stroke();ctext(c,l,16,sy(t)-3,{sz:9,col:CH2})});c.setLineDash([]);
   [[V.a,W*.3],[V.b,W*.62]].forEach(([k,x])=>{const m=IMF[k],yb=sy(m[1]);c.fillStyle='#2b3540';c.fillRect(x-9,Y,18,h);c.fillStyle=RED;c.fillRect(x-6,yb,12,Y+h-yb);dot(c,x,Y+h+8,11,RED);
    ctext(c,m[0],x,H-24,{al:'center',sz:13,w:900});ctext(c,(m[1]<0?'−'+(-m[1]):m[1])+' °C',x+14,yb+4,{sz:11,col:YEL});
    const fs=['London']; if(m[3])fs.push('dipole');if(m[4])fs.push('H-bond');ctext(c,fs.join(' + '),x,H-8,{al:'center',sz:10,col:m[4]?GRN:m[3]?BLU:CH2})})},
  out(V){const A=IMF[V.a],B=IMF[V.b],f=t=>t<0?'−'+(-t):String(t);return `${A[0]} boils at ${f(A[1])} °C · ${B[0]} boils at ${f(B[1])} °C<br>${V.a===V.b?'':`<b>${A[1]>=B[1]?A[0]:B[0]} boils higher.</b> `}${imfWhy(V.a,V.b)}`}},
 realgas:{title:'Real gases',ctl:[{k:'g',l:'Gas',opts:Object.keys(RG).map(k=>[k,RG[k][0]]),v:'co2'},{k:'P',l:'Pressure (atm)',min:1,max:400,st:1,v:150,f:v=>v+' atm'},{k:'T',l:'Temperature (K)',min:320,max:800,st:10,v:350,f:v=>v+' K'}],
  draw(c,W,H,V){const X=10,Y=12,w=W*.6,h=H-40;chart(c,X,Y,w,h,{x0:0,x1:400,y0:.2,y1:1.8,fn:P=>rgZ(V.g,Math.max(P,.5),V.T),mx:V.P,xl:'pressure (atm)',yl:'PV/nRT',col:BLU,n:80});
   const sy=z=>Y+h-(z-.2)/1.6*h;c.strokeStyle=GRN;c.setLineDash([4,3]);c.beginPath();c.moveTo(X,sy(1));c.lineTo(X+w,sy(1));c.stroke();c.setLineDash([]);ctext(c,'ideal',X+w-4,sy(1)-4,{al:'right',sz:10,col:GRN});
   const Vi=.08206*V.T/V.P,Vr=rgV(V.g,V.P,V.T),mx=Math.max(Vi,Vr),bx=W*.68,bw=Math.min(40,W*.11),bh=h-10;
   [[Vi,'ideal',GRN],[Vr,'real',YEL]].forEach(([v,l,col],i)=>{const x=bx+i*(bw+14),hh=v/mx*bh;c.strokeStyle=CH2;c.strokeRect(x,Y+10,bw,bh);c.fillStyle=col;c.globalAlpha=.55;c.fillRect(x,Y+10+bh-hh,bw,hh);c.globalAlpha=1;ctext(c,l,x+bw/2,H-14,{al:'center',sz:10,col})});
   ctext(c,'volume of 1 mol',bx,Y+4,{sz:10,col:CH2})},
  out(V){const z=rgZ(V.g,V.P,V.T),Vi=.08206*V.T/V.P,Vr=rgV(V.g,V.P,V.T);return `1 mol of ${RG[V.g][0]} at ${V.P} atm and ${V.T} K<br>Ideal volume ${sci(Vi,3)} L · van der Waals volume ${sci(Vr,3)} L · PV/nRT = <b>${s_fx(z,3)}</b><br>${Math.abs(z-1)<.02?'Close to ideal here.':z<1?'Below 1: attractions pull the molecules together, so the gas takes less room than ideal.':'Above 1: the molecules’ own size takes up room, so the gas fills more than ideal.'}`}},
 netionic:{title:'Precipitates',ctl:[{k:'c',l:'First solution (10.0 mL, 0.100 M)',opts:Object.keys(NI_C).map(k=>[k,NI_C[k][1]]),v:'ag'},{k:'a',l:'Second solution (0.100 M)',opts:Object.keys(NI_A).map(k=>[k,NI_A[k][1]]),v:'cl'},
   {k:'v',l:'Second solution added (mL)',min:0,max:20,st:1,v:10,f:v=>v+' mL'}],
  draw(c,W,H,V,st,dt){st.t=(st.t||0)+dt;const k=niCalc(V),bw=Math.min(180,W*.5),bx=(W-bw)/2,by=18,bh=H-36,lvl=by+bh*(.45-.012*V.v);
   const sol=NI_C[V.c][3];c.fillStyle=sol?sol+'55':'rgba(160,200,230,.18)';c.fillRect(bx+2,lvl,bw-4,by+bh-lvl-2);
   c.strokeStyle=CH;c.lineWidth=2;c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by+bh);c.lineTo(bx+bw,by+bh);c.lineTo(bx+bw,by);c.stroke();
   const sp=['Na⁺','NO₃⁻'].concat(V.c==='k'?['K⁺']:[]);let n=0;for(let i=0;i<9;i++){const lab=sp[i%sp.length],x=bx+16+((i*53)%(bw-32)),y=lvl+14+((i*37)%Math.max(10,(by+bh-lvl-50)));ctext(c,lab,x+Math.sin(st.t+i)*3,y,{al:'center',sz:9,col:CH2});n++}
   if(k.p&&V.v>0){const ph=Math.max(4,k.mm*26),col=k.p[1];c.fillStyle=col;c.beginPath();for(let j=0;j<=20;j++){const t=Math.PI*j/20;c.lineTo(bx+bw/2-Math.cos(t)*bw*.42,by+bh-2-Math.sin(t)*ph)}c.closePath();c.fill();
    for(let i=0;i<6;i++){const fy=lvl+((st.t*30+i*23)%Math.max(10,by+bh-lvl-ph-6));dot(c,bx+bw*(.25+.1*i),fy,2.2,col)}}
   ctext(c,k.p&&V.v>0?k.p[0]+'(s)':'no solid',bx+bw/2,by+bh+14,{al:'center',sz:11,col:k.p&&V.v>0?YEL:CH2});ctext(c,'spectators float',bx+bw+6,lvl+12,{sz:9,col:CH2})},
  out(V){const k=niCalc(V),C=NI_C[V.c],A=NI_A[V.a];if(V.v===0)return 'Add some of the second solution.';
   if(!k.p)return `${C[1]} + ${A[1]}: every possible product dissolves.<br><b>No reaction.</b> All the ions are spectators.`;
   const sp=['Na⁺','NO₃⁻'].concat(V.c==='k'?['K⁺']:[]);return `Net ionic: <b>${k.eq}</b><br>A ${k.p[2]} solid forms. Spectators: ${sp.join(' and ')}.<br>Makes ${s_fx(k.mm,2)} mmol of ${k.p[0]}. ${k.lim==='both'?'Both ions run out together.':k.lim+' runs out first: it is limiting.'}`}},
 redox:{title:'Metals in solutions',ctl:[{k:'m',l:'Metal strip',opts:['Mg','Zn','Fe','Cu','Ag'].map(k=>[k,k]),v:'Zn'},{k:'i',l:'Solution',opts:RDX_I.map(k=>[k,k==='H'?'H⁺ (acid)':GALV[k][5]]),v:'Cu'}],
  draw(c,W,H,V,st,dt){st.t=(st.t||0)+dt;const k=rdxCalc(V),bw=Math.min(170,W*.46),bx=12,by=22,bh=H-34;
   const ic=V.i==='H'?[200,225,240]:GALV[V.i][3];c.fillStyle=`rgba(${ic.join(',')},.35)`;c.fillRect(bx+2,by+bh*.3,bw-4,bh*.7-2);
   c.strokeStyle=CH;c.lineWidth=2;c.beginPath();c.moveTo(bx,by);c.lineTo(bx,by+bh);c.lineTo(bx+bw,by+bh);c.lineTo(bx+bw,by);c.stroke();
   const sx=bx+bw/2-8;c.fillStyle=GALV[V.m][2];c.fillRect(sx,by-12,16,bh*.85);ctext(c,V.m,sx+8,by-16,{al:'center',sz:11});
   if(k.go){if(V.i==='H'){for(let i=0;i<8;i++){const y=by+bh*.8-((st.t*40+i*17)%(bh*.48));dot(c,sx+(i%2?22:-6)+Math.sin(st.t*3+i)*2,y,3,'rgba(255,255,255,.75)')}}
    else{c.fillStyle=GALV[V.i][2];for(let i=0;i<14;i++){const y=by+bh*.34+i*(bh*.5/14);c.fillRect(sx-4+(i%3),y,4,4);c.fillRect(sx+16-(i%2),y+2,4,4)}}}
   const L=['Mg','Zn','Fe','H','Cu','Ag'],lx=W*.62,ly=26,lh=(H-50)/(L.length-1);ctext(c,'more active',lx,12,{sz:9,col:CH2});ctext(c,'less active',lx,H-5,{sz:9,col:CH2});
   L.forEach((e,j)=>{const y=ly+j*lh,on=e===V.m||e===V.i;dot(c,lx+8,y,4,on?YEL:CH2);ctext(c,(e==='H'?'H₂ / H⁺':e)+'  '+(rdxE(e)>=0?'+':'')+s_fx(rdxE(e),2)+' V',lx+18,y+4,{sz:10,col:on?YEL:CH2})})},
  out(V){const k=rdxCalc(V);if(!k.go)return `<b>No reaction.</b> ${k.why}`;
   return `<b>${k.eq}</b><br>${V.m} is oxidized (0 → +${GALV[V.m][1]}), losing electrons. ${V.i==='H'?'H⁺ is reduced to hydrogen gas.':GALV[V.i][5]+' is reduced to '+V.i+' metal, which coats the strip.'}<br>${k.n} electrons move for each pass of the equation. The more active metal always gives up its electrons.`}},
 mech:{title:'Two-step mechanism',ctl:[{k:'e1',l:'Step 1 hill, Ea₁ (kJ/mol)',min:20,max:200,st:1,v:120,f:v=>v+' kJ/mol'},{k:'i',l:'Intermediate energy (kJ/mol)',min:-60,max:80,st:1,v:40,f:v=>(v>0?'+':'')+v+' kJ/mol'},
   {k:'e2',l:'Step 2 hill, Ea₂ from the intermediate (kJ/mol)',min:10,max:200,st:1,v:40,f:v=>v+' kJ/mol'},{k:'h',l:'Overall ΔH (kJ/mol)',min:-260,max:-20,st:1,v:-226,f:v=>v+' kJ/mol'}],
  draw(c,W,H,V){const m=mechCalc(V),pts=[[.04,0],[.28,m.ts1],[.5,m.int],[.72,m.ts2],[.96,V.h]];
   const lo=Math.min(0,m.int,V.h)-25,hi=Math.max(m.ts1,m.ts2)+30,X=30,Y=12,w=W-38,h=H-40,sx=x=>X+x*w,sy=e=>Y+h-(e-lo)/(hi-lo)*h;
   c.strokeStyle=CH2;c.lineWidth=1;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y+h);c.lineTo(X+w,Y+h);c.stroke();
   ctext(c,'energy',X+4,Y+10,{sz:10,col:CH2});
   const seg=(a,b,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let i=0;i<=60;i++){const x=a+(b-a)*i/60,px=sx(x),py=sy(profY(pts,x));i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()};
   seg(.04,.96,CH,2);if(m.slow===1)seg(.04,.5,RED,3);else seg(.5,.96,RED,3);
   const pk=m.slow===1?[.28,m.ts1]:[.72,m.ts2];ctext(c,'slow step',sx(pk[0]),sy(pk[1])-8,{al:'center',sz:11,col:RED});
   const arr=(x,e0,e1,lab,al)=>{c.strokeStyle=YEL;c.lineWidth=1.5;c.beginPath();c.moveTo(sx(x),sy(e0));c.lineTo(sx(x),sy(e1)+2);c.stroke();
    c.setLineDash([2,3]);c.strokeStyle=CH2;c.lineWidth=1;c.beginPath();c.moveTo(sx(x-.03),sy(e0));c.lineTo(sx(x+.03),sy(e0));c.stroke();c.setLineDash([]);
    ctext(c,lab,sx(x)+(al==='right'?-4:4),(sy(e0)+sy(e1))/2+4,{al,sz:11,col:YEL})};
   arr(.16,0,m.ts1,'Ea₁','right');arr(.6,m.int,m.ts2,'Ea₂','right');
   ctext(c,'ΔH = '+(V.h<0?'−'+(-V.h):V.h),sx(.96),sy(V.h)-6,{al:'right',sz:10,col:CH2});
   ctext(c,'reactants',sx(.02),Y+h+13,{sz:10,col:CH2});ctext(c,'intermediate',sx(.5),Y+h+13,{al:'center',sz:10,col:CH2});ctext(c,'products',sx(.98),Y+h+13,{al:'right',sz:10,col:CH2})},
  out(V){const m=mechCalc(V),gap=Math.abs(m.ts1-m.ts2);
   return `Step 1: NO₂ + NO₂ → NO₃ + NO &nbsp; Step 2: NO₃ + CO → NO₂ + CO₂<br>The highest hill is step ${m.slow} (${Math.round(Math.max(m.ts1,m.ts2))} kJ/mol above the start), so <b>step ${m.slow} is slow</b>.<br>`+
    (m.slow===1?'Rate law: <b>rate = k[NO₂]²</b>. CO only reacts after the slow step, so it is not in the rate law.':'Rate law: <b>rate = k[NO₂]²[CO] ÷ [NO]</b>. Step 1 goes back and forth fast, and the slow step needs its NO₃.')+
    `<br>NO₃ is the intermediate: it sits in the valley between the hills.${gap<8?' The two hills are almost the same height, so both steps matter.':''}`}},
 arrh:{title:'Arrhenius and catalysts',ctl:[{k:'T',l:'Temperature T (K)',min:250,max:600,st:5,v:300,f:v=>v+' K'},{k:'E',l:'Activation energy Ea (kJ/mol)',min:20,max:120,st:1,v:60,f:v=>v+' kJ/mol'},{k:'cat',l:'Catalyst',opts:[[0,'None'],[1,'Added']],v:0}],
  draw(c,W,H,V){const Ea=arrEa(V),pw=W*.48,X=8,Y=12,w=pw-14,h=H-38;
   // left: how collision energies spread out, with the hill shrunk tenfold so the tail shows
   const fd=(E,T)=>{const rt=RGAS*T/1000;return E<=0?0:2*Math.sqrt(E/Math.PI)*Math.pow(1/rt,1.5)*Math.exp(-E/rt)};
   const ev=V.E/10,ec=Ea/10,x1=Math.max(16,ev*1.5),y1=Math.max(fd(RGAS*V.T/2000,V.T),fd(RGAS*.15,250))*1.12,o={x0:0,x1,y0:0,y1};
   const sx=x=>X+x/x1*w,sy=y=>Y+h-y/y1*h;
   c.fillStyle='rgba(255,210,74,.35)';c.beginPath();c.moveTo(sx(ec),sy(0));for(let i=0;i<=60;i++){const e=ec+(x1-ec)*i/60;c.lineTo(sx(e),sy(fd(e,V.T)))}c.lineTo(sx(x1),sy(0));c.closePath();c.fill();
   if(V.T!==300)chart(c,X,Y,w,h,{...o,fn:e=>fd(e,300),col:CH2});
   chart(c,X,Y,w,h,{...o,fn:e=>fd(e,V.T),col:'#ffb86b',xl:'collision energy',vl:V.cat?[[ev,CH2],[ec,GRN]]:[[ev,YEL]]});
   ctext(c,V.cat?'Ea with catalyst':'Ea',sx(ec)+4,Y+12,{sz:10,col:V.cat?GRN:YEL});if(V.T!==300)ctext(c,'grey: 300 K',X+w-3,Y+24,{al:'right',sz:10,col:CH2});
   // right: ln k against 1000/T, a straight line with slope −Ea/R
   const X2=pw+14,w2=W-X2-8,la=Math.log(ARR_A),lk=(E,x)=>la-E*x/RGAS,yl=lk(V.E,4),yh=lk(Ea,1.667),p=(yh-yl)*.08;const o2={x0:1.667,x1:4,y0:yl-p,y1:yh+p};
   if(V.cat)chart(c,X2,Y,w2,h,{...o2,fn:x=>lk(V.E,x),col:CH2});
   chart(c,X2,Y,w2,h,{...o2,fn:x=>lk(Ea,x),mx:1000/V.T,col:V.cat?GRN:'#c6a0ff',xl:'1000 ÷ T',yl:'ln k'});
   ctext(c,'slope −Ea/R',X2+w2-3,Y+h-6,{al:'right',sz:10,col:CH2})},
  out(V){const Ea=arrEa(V),k=arrK(Ea,V.T),f=Math.exp(-Ea*1000/(RGAS*V.T)),up=arrK(Ea,V.T+10)/k,cr=arrK(Ea,V.T)/arrK(V.E,V.T);
   return `k = A·e<sup>−Ea/RT</sup> = <b>${sci(k,3)} s⁻¹</b> &nbsp; (A = 10¹⁰ s⁻¹)<br>Share of collisions with at least Ea: e<sup>−Ea/RT</sup> = ${sci(f,2)}<br>Warming by 10 K makes k ×${s_fx(up,2)} bigger.${V.cat?`<br>The catalyst lowers Ea from ${V.E} to ${Ea} kJ/mol: <b>×${sci(cr,2)}</b> faster. ΔH and K stay the same.`:''}<br>Arrhenius plot slope = −Ea ÷ R = <b>${Math.round(-Ea*1000/RGAS)} K</b><br><span class="nb">The left picture shrinks the hill tenfold so you can see the tail. The numbers are the real ones.</span>`}},
 bonden:{title:'Bond energies and Hess’s law',ctl:[{k:'r',l:'Reaction',opts:Object.keys(BEN_R).map(k=>[k,BEN_R[k].n]),v:'hcl'},{k:'m',l:'Method',opts:[['b','Bond energies'],['f','Formation enthalpies']],v:'b'},
   {k:'d',l:'Direction',opts:[[1,'Forward'],[-1,'Flipped']],v:1},{k:'n',l:'Multiply the reaction by',min:.5,max:4,st:.5,v:1,f:v=>'× '+s_fx(v,1)}],
  draw(c,W,H,V){const R=benCalc(V.r),d=+V.d,n=V.n,X=34,Y=14,w=W-44,h=H-42;
   if(V.m==='b'){const br=(d>0?R.br:R.mk)*n,mk=(d>0?R.mk:R.br)*n,top=br,lo=Math.min(0,br-mk),hi=top,sy=e=>Y+h-(e-lo)/(hi-lo||1)*h,x0=X,x1=X+w*.33,x2=X+w*.66,x3=X+w;
    c.lineWidth=3;c.strokeStyle=CH;[[x0,0],[x1,br],[x2,br-mk]].forEach(([x,e],i)=>{c.beginPath();c.moveTo(x+6,sy(e));c.lineTo(x+(i===1?x2-x1:x1-x0)-6,sy(e));c.stroke()});
    const ar=(x,e0,e1,col,lab)=>{c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(x,sy(e0));c.lineTo(x,sy(e1));c.stroke();const up=e1>e0;c.beginPath();c.moveTo(x-5,sy(e1)+(up?7:-7));c.lineTo(x,sy(e1));c.lineTo(x+5,sy(e1)+(up?7:-7));c.stroke();ctext(c,lab,x+6,(sy(e0)+sy(e1))/2+4,{sz:11,col})};
    ar(x1-2,0,br,RED,'broken +'+Math.round(br));ar(x2-2,br,br-mk,GRN,'made −'+Math.round(mk));
    c.setLineDash([3,3]);c.strokeStyle=CH2;c.lineWidth=1;c.beginPath();c.moveTo(X,sy(0));c.lineTo(x3,sy(0));c.stroke();c.setLineDash([]);
    ctext(c,'ΔH = '+Math.round(br-mk)+' kJ',x3-2,sy(br-mk)-8,{al:'right',sz:12,col:YEL});
    ctext(c,'reactants',x0+4,Y+h+14,{sz:10,col:CH2});ctext(c,'loose atoms',(x1+x2)/2,Y+h+14,{al:'center',sz:10,col:CH2});ctext(c,'products',x3-2,Y+h+14,{al:'right',sz:10,col:CH2})}
   else{const hr=(d>0?R.hr:R.hp)*n,hp=(d>0?R.hp:R.hr)*n,sp0=Math.max(0,hr,hp)-Math.min(0,hr,hp)||1,lo=Math.min(0,hr,hp)-sp0*.16,hi=Math.max(0,hr,hp)+sp0*.12,sy=e=>Y+h-(e-lo)/(hi-lo)*h,xa=X+w*.1,xb=X+w*.6;
    c.setLineDash([3,3]);c.strokeStyle=CH2;c.lineWidth=1;c.beginPath();c.moveTo(X,sy(0));c.lineTo(X+w,sy(0));c.stroke();c.setLineDash([]);ctext(c,'elements: 0',X+2,sy(0)-4,{sz:10,col:CH2});
    c.lineWidth=3;c.strokeStyle=BLU;c.beginPath();c.moveTo(xa,sy(hr));c.lineTo(xa+w*.28,sy(hr));c.stroke();c.strokeStyle='#ffb86b';c.beginPath();c.moveTo(xb,sy(hp));c.lineTo(xb+w*.28,sy(hp));c.stroke();
    ctext(c,'reactants '+s_fx(hr,1),xa,sy(hr)+15,{sz:11,col:BLU});ctext(c,'products '+s_fx(hp,1),xb,sy(hp)+15,{sz:11,col:'#ffb86b'});
    c.strokeStyle=YEL;c.lineWidth=2;const xm=xa+w*.38;c.beginPath();c.moveTo(xm,sy(hr));c.lineTo(xm,sy(hp));c.stroke();ctext(c,'ΔH = '+s_fx(hp-hr,1),xm+6,(sy(hr)+sy(hp))/2+4,{sz:12,col:YEL})}},
  out(V){const R=benCalc(V.r),d=+V.d,n=V.n,B=BEN_R[V.r],sh=l=>l.map(([b,k])=>(k*n===1?'':s_fx(k*n,1)+' ')+b).join(' + '),sp=l=>l.map(([s,k,h])=>(k*n===1?'':s_fx(k*n,1))+s+' ('+h+')').join(' + ');
   const eq=d>0?B.n:B.n.split(' → ').reverse().join(' → '),pre=n===1?'':'× '+s_fx(n,1)+': ';
   if(V.m==='b'){const br=d>0?B.br:B.mk,mk=d>0?B.mk:B.br,H=(d>0?R.bond:-R.bond)*n;
    return `${pre}${eq}<br>Broken: ${sh(br)} = +${Math.round((d>0?R.br:R.mk)*n)} kJ &nbsp; Made: ${sh(mk)} = −${Math.round((d>0?R.mk:R.br)*n)} kJ<br>ΔH ≈ broken − made = <b>${Math.round(H)} kJ</b> &nbsp; (formation enthalpies give ${s_fx(d*R.form*n,1)} kJ; bond energies are averages)`}
   const re=d>0?B.re:B.pr,pr=d>0?B.pr:B.re,H=d*R.form*n;
   return `${pre}${eq}<br>ΣΔHf° products: ${sp(pr)} &nbsp; ΣΔHf° reactants: ${sp(re)}<br>ΔH° = products − reactants = <b>${s_fx(H,1)} kJ</b>${d<0?' (flipped, so the sign flips)':''}${n!==1?' (multiplied, so ΔH is multiplied too)':''}`}},
 heatcurve:{title:'Heating curve of water',ctl:[{k:'q',l:'Heat added to 18.0 g of ice at −20 °C (kJ)',min:0,max:60,st:.5,v:0,f:v=>s_fx(v,1)+' kJ'}],
  K:(()=>{const m=18.02,a=m*2.09*20/1000,b=6.01,c=m*4.18*100/1000,d=40.7;return {m,a,b,c,d}})(),
  at(q){const {m,a,b,c,d}=SIMS.heatcurve.K;if(q<a)return [ -20+q*1000/(m*2.09),0,0,'q = mcΔT (ice, c = 2.09 J/g·°C)'];if(q<a+b)return [0,0,(q-a)/b,'q = n × ΔH fus (6.01 kJ/mol)'];
   if(q<a+b+c)return [(q-a-b)*1000/(m*4.18),1,0,'q = mcΔT (water, c = 4.18 J/g·°C)'];if(q<a+b+c+d)return [100,1,(q-a-b-c)/d,'q = n × ΔH vap (40.7 kJ/mol)'];return [100+(q-a-b-c-d)*1000/(m*2.01),2,0,'q = mcΔT (steam, c = 2.01 J/g·°C)']},
  draw(c,W,H,V,st,dt){partsInit(st,24);const [T,p,f]=SIMS.heatcurve.at(V.q);const pw=W*.42;partsDraw(c,6,6,pw,H-12,st,dt,p,f,clamp((T+20)/260,0,1));
   chart(c,pw+22,10,W-pw-30,H-34,{x0:0,x1:60,y0:-30,y1:250,fn:q=>SIMS.heatcurve.at(q)[0],mx:V.q,xl:'heat added (kJ)',yl:'T (°C)',col:'#ff9f6b',vl:[]})},
  out(V){const [T,p,f,eq]=SIMS.heatcurve.at(V.q);const name=f?(p===0?`Melting: ${Math.round(f*100)}% melted`:`Boiling: ${Math.round(f*100)}% boiled`):['Solid ice','Liquid water','Steam'][p];
   return `<b>${name}</b>, T = ${s_fx(T,1)} °C<br>Now using ${eq}<br>While it melts or boils, the heat goes into breaking particles free, so T stays flat.`}},
 gk:{title:'Free energy and K',ctl:[{k:'g',l:'ΔG° (kJ/mol)',min:-30,max:30,st:.1,v:-5.7,f:v=>s_fx(v,1)+' kJ/mol'},{k:'T',l:'Temperature T (K)',min:250,max:600,st:5,v:300,f:v=>v+' K'},{k:'q',l:'Where the mixture starts: log Q',min:-4,max:4,st:.1,v:-2,f:v=>s_fx(v,1)}],
  draw(c,W,H,V){const K=gkK(V),xe=K/(1+K),Q=Math.pow(10,V.q),xq=Q/(1+Q),pw=W*.5,Y=12,h=H-38;
   // left: the free energy of the mixture as A turns into B; the bottom is equilibrium
   let lo=Infinity,hi=-Infinity;for(let i=1;i<100;i++){const g=gkG(V,i/100);lo=Math.min(lo,g);hi=Math.max(hi,g)}hi=Math.max(hi,0,V.g);const pd=(hi-lo)*.1;
   chart(c,8,Y,pw-16,h,{x0:0,x1:1,y0:lo-pd,y1:hi+pd,fn:x=>gkG(V,x),mx:xq,n:100,xl:'all A → all B',yl:'G',col:'#c6a0ff',vl:[[xe,GRN]]});
   ctext(c,Math.abs(xq-xe)<.01?'at the bottom':xq<xe?'rolls right →':'← rolls left',8+xq*(pw-16),Y+h-6,{al:xq<.5?'left':'right',sz:10,col:YEL});
   // right: ΔG against log Q, crossing zero where Q = K
   const lK=Math.log10(K),f=x=>V.g+RGAS*V.T/1000*Math.LN10*x,ys=[f(-4),f(4)];
   chart(c,pw+20,Y,W-pw-28,h,{x0:-4,x1:4,y0:Math.min(...ys)-2,y1:Math.max(...ys)+2,fn:f,mx:V.q,zero:true,xl:'log Q',yl:'ΔG (kJ)',col:'#7fd3ff',vl:[[lK,GRN]]});
   ctext(c,'Q = K',pw+20+(clamp(lK,-4,4)+4)/8*(W-pw-28)+3,Y+h-6,{sz:10,col:GRN})},
  out(V){const K=gkK(V),G=V.g+RGAS*V.T/1000*Math.LN10*V.q,Q=Math.pow(10,V.q);
   return `K = e<sup>−ΔG°/RT</sup> = <b>${sci(K,3)}</b> ${V.g<0?'(more than 1: products favored)':V.g>0?'(less than 1: reactants favored)':'(exactly 1)'}<br>ΔG = ΔG° + RT ln Q = ${s_fx(V.g,1)} + ${s_fx(RGAS*V.T/1000*Math.LN10*V.q,1)} = <b>${s_fx(G,1)} kJ/mol</b><br>${Math.abs(G)<.3?'ΔG ≈ 0: the mixture is at equilibrium, Q = K.':G<0?'ΔG is negative, so the reaction runs forward until Q grows to K.':'ΔG is positive, so the reaction runs backward until Q shrinks to K.'}`}},
 kq:{title:'K and Q',ctl:[{k:'a',l:'Starting [N₂O₄] (M)',min:0,max:1,st:.05,v:.5,f:v=>s_fx(v,2)+' M'},{k:'b',l:'Starting [NO₂] (M)',min:0,max:.5,st:.01,v:.1,f:v=>s_fx(v,2)+' M'},{k:'lk',l:'K (set by the temperature)',min:-3,max:1,st:.1,v:-2.3,f:v=>sci(Math.pow(10,v),2)}],
  draw(c,W,H,V){const r=kqCalc(V),cv=(c0,ce,t)=>t<1?c0:ce+(c0-ce)*Math.exp(-(t-1)),top=Math.max(V.a,V.b,r.ea,r.eb,.05)*1.15,h1=H-72,o={x0:0,x1:8,y0:0,y1:top};
   chart(c,34,8,W-44,h1,{...o,fn:t=>cv(V.a,r.ea,t),col:BLU,vl:[[1,CH2]]});chart(c,34,8,W-44,h1,{...o,fn:t=>cv(V.b,r.eb,t),col:'#ffb86b',xl:'time',yl:'M'});
   ctext(c,'N₂O₄',W-14,8+Math.max(14,h1-r.ea/top*h1)-4,{al:'right',sz:11,col:BLU});ctext(c,'NO₂',W-14,8+Math.max(26,h1-r.eb/top*h1)-4,{al:'right',sz:11,col:'#ffb86b'});
   // a log line comparing Q with K
   const y=H-22,x0=34,x1=W-10,lg=v=>x0+(clamp(Math.log10(v),-4,2)+4)/6*(x1-x0);c.strokeStyle=CH2;c.lineWidth=1;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();
   [-4,-2,0,2].forEach(e=>{const x=x0+(e+4)/6*(x1-x0);c.beginPath();c.moveTo(x,y-3);c.lineTo(x,y+3);c.stroke();ctext(c,'10'+supN(e),x,y+14,{al:'center',sz:9,col:CH2})});
   const xk=lg(r.K);c.fillStyle=GRN;c.fillRect(xk-1.5,y-12,3,24);ctext(c,'K',xk,y-15,{al:'center',sz:11,col:GRN});
   if(isFinite(r.Q)&&r.Q>0){const xq=lg(r.Q);dot(c,xq,y,5,YEL,'#3a2a00');ctext(c,'Q',xq,y-9,{al:'center',sz:11,col:YEL});if(Math.abs(xq-xk)>16){c.strokeStyle=YEL;c.beginPath();const d=Math.sign(xk-xq);c.moveTo(xq+d*8,y+8);c.lineTo(xk-d*6,y+8);c.lineTo(xk-d*11,y+4);c.stroke()}}
   else ctext(c,'Q = 0',x0+2,y-8,{sz:11,col:YEL})},
  out(V){const r=kqCalc(V),dir=!(r.Q>0)?'Q = 0, so it runs forward.':r.Q===Infinity?'No N₂O₄, so Q is infinite and it runs backward.':Math.abs(Math.log10(r.Q/r.K))<.02?'Q = K: already at equilibrium.':r.Q<r.K?'Q &lt; K, so it <b>runs forward</b> and makes NO₂.':'Q &gt; K, so it <b>runs backward</b> and makes N₂O₄.';
   const q=isFinite(r.Q)?sci(r.Q,2):'∞',x=r.x,sg=x>=0?'−':'+',sg2=x>=0?'+':'−';
   return `Q = [NO₂]² ÷ [N₂O₄] = ${q} &nbsp; K = ${sci(r.K,2)}<br>${dir}<br>ICE: N₂O₄ ${s_fx(V.a,2)} ${sg} ${s_fx(Math.abs(x),3)} = <b>${s_fx(r.ea,3)} M</b>, NO₂ ${s_fx(V.b,2)} ${sg2} 2(${s_fx(Math.abs(x),3)}) = <b>${s_fx(r.eb,3)} M</b>`}},
 lechat:{title:'Le Chatelier and the Haber process',ctl:[{k:'ch',l:'Change',opts:Object.keys(LC_CH).map(k=>[k,LC_CH[k]]),v:'n2'},{k:'amt',l:'How big a change',min:.1,max:1,st:.1,v:.5,f:v=>v<=.3?'small':v<=.6?'medium':'large'}],
  draw(c,W,H,V){const r=lcCalc(V),e0=[1,1,Math.sqrt(LC_K0)],cv=(i,t)=>t<2?e0[i]:r.e[i]+(r.s[i]-r.e[i])*Math.exp(-(t-2)*1.2),top=Math.max(...r.s,...r.e,...e0)*1.15,cols=[BLU,CH,YEL],o={x0:0,x1:8,y0:0,y1:top};
   [0,1,2].forEach(i=>chart(c,34,22,W-44,H-48,{...o,fn:t=>cv(i,t),n:160,col:cols[i],vl:i?[]:[[2,CH2]],...(i===2?{xl:'time',yl:'M'}:{})}));
   ['N₂','H₂','NH₃'].forEach((n,i)=>ctext(c,n,40+i*38,14,{sz:11,col:cols[i]}));ctext(c,LC_CH[V.ch],W-10,14,{al:'right',sz:11,col:CH2})},
  out(V){const r=lcCalc(V),sh=Math.abs(r.x)<1e-4?'<b>No shift.</b>':r.x>0?'<b>Shifts right</b>, toward NH₃.':'<b>Shifts left</b>, toward N₂ and H₂.';
   const why={n2:'Extra reactant makes Q &lt; K.',h2:'Extra reactant makes Q &lt; K.',nh3:'Extra product makes Q &gt; K.',rnh3:'Less product makes Q &lt; K.',sq:'Squeezing raises every concentration, and the left side has 4 moles of gas to the right side’s 2, so Q &lt; K.',ex:'Expanding favors the side with more gas moles: Q &gt; K.',hot:'The forward reaction is exothermic, so heating lowers K.',cold:'The forward reaction is exothermic, so cooling raises K.',cat:'A catalyst speeds both ways equally.',ar:'Argon at fixed volume changes no concentration.'}[V.ch];
   return `N₂ + 3H₂ ⇌ 2NH₃ &nbsp; ΔH = −92 kJ<br>${why} Q = ${sci(r.Q,2)}, K = ${sci(r.K,2)}${r.T!==LC_T0?` at ${r.T} K`:''}<br>${sh} New [NH₃] = ${s_fx(r.e[2],3)} M (it was ${s_fx(Math.sqrt(LC_K0),3)} M)`}},
 ksp:{title:'Solubility and Ksp',ctl:[{k:'s',l:'Salt',opts:Object.keys(KSP).map(k=>[k,KSP[k][0]]),v:'AgCl'},{k:'c',l:'Common ion added (M)',min:0,max:.1,st:.005,v:0,f:v=>s_fx(v,3)+' M'}],
  draw(c,W,H,V){const pw=W*.5,k=V.s,X=34,Y=10,w=pw-42,h=H-36;
   chart(c,X,Y,w,h,{x0:0,x1:.1,y0:-10,y1:-2,fn:cc=>Math.log10(kspS(k,cc)),mx:V.c,col:'#7fd3ff',xl:'common ion (M)',yl:'log s'});
   const X2=pw+8,w2=W-X2-8,ks=Object.keys(KSP),rh=(H-24)/ks.length,bx=X2+52,bw=w2-56,ln=s=>clamp((Math.log10(s)+10)/8,0,1);
   ctext(c,'s in pure water (log scale)',X2+w2,H-6,{al:'right',sz:9,col:CH2});
   ks.forEach((q,i)=>{const y=6+i*rh,s=kspS(q,0),on=q===k;ctext(c,KSP[q][0],X2,y+rh/2+4,{sz:11,col:on?YEL:CH2});c.fillStyle=on?YEL:'rgba(243,240,228,.35)';c.fillRect(bx,y+rh*.25,bw*ln(s),rh*.4);
    if(on&&V.c>0){c.fillStyle=BLU;c.fillRect(bx,y+rh*.68,bw*ln(kspS(q,V.c)),rh*.18)}})},
  out(V){const [n,m,x,K,ca,an,salt]=KSP[V.s],s=kspS(V.s,0),sc=kspS(V.s,V.c),ex=m===1&&x===1?'Ksp = s²':m===1?'Ksp = s(2s)² = 4s³':'Ksp = (2s)²s = 4s³';
   return `${n}(s) ⇌ ${m>1?m:''}${ca} + ${x>1?x:''}${an} &nbsp; Ksp = ${sci(K,2)}<br>${ex}, so s = <b>${sci(s,2)} M</b> in pure water.${V.c>0?`<br>With ${s_fx(V.c,3)} M ${an} from ${salt}: s = <b>${sci(sc,2)} M</b>, ${s_fx(s/sc,0)} times less.`:'<br>Add some '+salt+' to see the common ion effect.'}`}},
 weakacid:{title:'Strong and weak acids',ctl:[{k:'ac',l:'Acid',opts:Object.keys(WACID).map(k=>[k,WACID[k][0]]),v:'acetic'},{k:'lc',l:'Concentration',min:-3,max:0,st:.1,v:-1,f:v=>sci(Math.pow(10,v),2)+' M'}],
  draw(c,W,H,V){const pk=WACID[V.ac][1],C=Math.pow(10,V.lc),Hh=waH(pk,C),al=pk==null?1:1/(1+Hh*Math.pow(10,pk)),pw=W*.42,N=20,ni=al>.005?Math.max(1,Math.round(al*N)):0;
   for(let i=0;i<N;i++){const cx=14+(i%5)*(pw-20)/5+(pw-20)/10,cy=22+Math.floor(i/5)*((H-40)/4)+(H-40)/8,io=i<ni;
    if(io){dot(c,cx-7,cy,7,BLU,'#0b3550');dot(c,cx+9,cy-6,4,YEL,'#3a2a00')}else{dot(c,cx-3,cy,7,BLU,'#0b3550');dot(c,cx+6,cy,4,YEL,'#3a2a00')}}
   const pc=al*100;ctext(c,`${pc>=99.5?'100':pc>=10?pc.toFixed(0):pc>=1?pc.toFixed(1):pc.toFixed(2)}% split apart`,pw/2,H-6,{al:'center',sz:10,col:CH2});
   chart(c,pw+24,10,W-pw-32,H-36,{x0:-3,x1:0,y0:0,y1:7,fn:x=>-Math.log10(waH(pk,Math.pow(10,x))),mx:V.lc,col:'#ffd24a',xl:'log C',yl:'pH'});
   if(pk!=null)chart(c,pw+24,10,W-pw-32,H-36,{x0:-3,x1:0,y0:0,y1:7,fn:x=>-Math.log10(waH(null,Math.pow(10,x))),col:CH2})},
  out(V){const pk=WACID[V.ac][1],C=Math.pow(10,V.lc),Hh=waH(pk,C),pH=-Math.log10(Hh);
   if(pk==null)return `HCl is strong: it ionizes completely, so [H⁺] = C = ${sci(C,2)} M<br>pH = <b>${s_fx(pH,2)}</b><br>Ten times more dilute: one pH unit higher.`;
   const Ka=Math.pow(10,-pk),ap=Math.sqrt(Ka*C),pct=Hh/C*100;
   return `Ka = ${sci(Ka,2)} &nbsp; [H⁺] = <b>${sci(Hh,2)} M</b>, pH = <b>${s_fx(pH,2)}</b><br>Shortcut √(Ka × C) = ${sci(ap,2)} M: ${pct<5?'good, x is under 5% of C.':'off, x is over 5% of C, so solve the quadratic.'}<br>${s_fx(pct,pct<1?2:1)}% ionized. Kb of the conjugate base = ${sci(1e-14/Ka,2)}. (Grey line: a strong acid.)`}},
 buffer:{title:'Buffers',ctl:[{k:'pk',l:'Buffer pair',opts:[[4.74,'Acetic acid / acetate'],[7.21,'H₂PO₄⁻ / HPO₄²⁻'],[9.25,'NH₄⁺ / NH₃']],v:4.74},{k:'ha',l:'Weak acid HA (mmol in 100 mL)',min:0,max:10,st:.5,v:5,f:v=>s_fx(v,1)+' mmol'},
   {k:'a',l:'Conjugate base A⁻ (mmol)',min:0,max:10,st:.5,v:5,f:v=>s_fx(v,1)+' mmol'},{k:'add',l:'Add strong acid (−) or strong base (+)',min:-10,max:10,st:.5,v:0,f:v=>v<0?s_fx(-v,1)+' mmol HCl':v>0?s_fx(v,1)+' mmol NaOH':'nothing'}],
  draw(c,W,H,V){const pk=+V.pk,pw=W*.66;
   chart(c,34,10,pw-42,H-36,{x0:-10,x1:10,y0:0,y1:14,fn:x=>waterPH(x),col:CH2});
   chart(c,34,10,pw-42,H-36,{x0:-10,x1:10,y0:0,y1:14,fn:x=>bufPH(pk,V.ha,V.a,x),mx:V.add,col:GRN,xl:'acid ← added → base (mmol)',yl:'pH'});
   ctext(c,'grey: plain water',pw-12,H-30,{al:'right',sz:10,col:CH2});
   const ha=Math.max(0,V.ha-V.add),a=Math.max(0,V.a+V.add),X=pw+6,bw=(W-X-14)/2,hh=H-50,mx=20;
   [[ha,'HA',BLU],[a,'A⁻','#ffb86b']].forEach(([v,l,col],i)=>{const x=X+i*(bw+6),bh=v/mx*hh;c.fillStyle=col;c.fillRect(x,10+hh-bh,bw,bh);ctext(c,l,x+bw/2,H-26,{al:'center',sz:11,col});ctext(c,s_fx(v,1),x+bw/2,6+hh-bh,{al:'center',sz:10})});
   ctext(c,'mmol now',X+bw+3,H-10,{al:'center',sz:9,col:CH2})},
  out(V){const pk=+V.pk,pH=bufPH(pk,V.ha,V.a,V.add),w=waterPH(V.add),ha=V.ha-V.add,a=V.a+V.add,ok=ha>0&&a>0;
   const hh=ok?`Henderson-Hasselbalch: ${s_fx(pk,2)} + log(${s_fx(a,1)} ÷ ${s_fx(ha,1)}) = ${s_fx(pk+Math.log10(a/ha),2)}`:(ha<=0?'All the HA is used up, so the buffer is broken: extra base sets the pH.':'All the A⁻ is used up, so the buffer is broken: extra acid sets the pH.');
   return `pH = <b>${s_fx(pH,2)}</b> &nbsp; (plain water with the same addition: ${s_fx(w,2)})<br>${hh}<br>${V.add<0?'Added H⁺ turned some A⁻ into HA.':V.add>0?'Added OH⁻ turned some HA into A⁻.':'Slide the last control to add acid or base.'}`}},
 mwd:{title:'Molar mass distribution',ctl:[{k:'mn',l:'Mₙ (kg/mol)',min:10,max:200,st:5,v:50,f:v=>v},{k:'d',l:'Dispersity Đ',min:1.05,max:3,st:.05,v:1.5,f:v=>s_fx(v,2)}],
  draw(c,W,H,V){const k=1/(V.d-1),Mn=V.mn*1000,lf=lm=>{const M=Math.pow(10,lm);return (k+1)*Math.log(M)-k*M/Mn},pk=lf(Math.log10(Mn*V.d));
   chart(c,30,12,W-44,H-46,{x0:3,x1:6.5,y0:0,y1:1.1,fn:lm=>Math.exp(lf(lm)-pk),n:200,vl:[[Math.log10(Mn),BLU],[Math.log10(Mn*V.d),RED]],xl:'log M: bigger chains to the right',yl:'amount of polymer'});
   const sx=lm=>30+(lm-3)/3.5*(W-44);ctext(c,'Mₙ',sx(Math.log10(Mn))-3,26,{al:'right',sz:11,col:BLU});ctext(c,'Mw',sx(Math.log10(Mn*V.d))+3,26,{sz:11,col:RED})},
  out(V){const Mw=V.mn*V.d,Tg=100-1e5/(V.mn*1000);return `Mₙ = <b>${V.mn} kg/mol</b>, Mw = Đ × Mₙ = <b>${s_fx(Mw,0)} kg/mol</b><br>${V.d<1.2?'Narrow: the chains are nearly the same length, as RAFT can make.':V.d>1.8?'Broad, like a step-growth or plain free radical polymer.':'Medium spread.'}<br>On a GPC trace the big chains come out first.<br>If this were polystyrene, Flory–Fox gives Tg ≈ 100 − 100,000 ÷ Mₙ = <b>${s_fx(Tg,1)} °C</b>`}},
 polymer:{title:'Step-growth chains',ctl:[{k:'m',l:'Polymer',opts:Object.keys(s_POLY).map(k=>[k,s_POLY[k][0]]),v:'nylon'},{k:'p',l:'Extent of reaction p',min:.5,max:.999,st:.001,v:.95,f:v=>s_fx(v,3)},{k:'r',l:'Balance of the two groups r',min:.9,max:1,st:.005,v:1,f:v=>s_fx(v,3)}],
  draw(c,W,H,V){const Xn=polyXn(V),p=1-1/Xn;const qs=[.1,.25,.4,.5,.6,.75,.9];const len=q=>Math.max(1,Math.ceil(Math.log(1-q)/Math.log(p)));const mx=Math.max(len(.9),40);
   qs.forEach((q,i)=>{const L=len(q);const w=(W-60)*L/mx;const y=16+i*(H-30)/qs.length;c.fillStyle='#ffb86b';c.fillRect(10,y,Math.max(3,w),8);ctext(c,L,16+w,y+8,{sz:9,col:CH2})});
   ctext(c,'sample chains (units long)',W-8,H-4,{al:'right',sz:9,col:CH2})},
  out(V){const P=s_POLY[V.m],Xn=polyXn(V),Mn=Xn*P[1],D=1+(1-1/Xn);return `${V.r<1?'With imbalance: Xₙ = (1 + r) ÷ (1 + r − 2rp)':'Carothers: Xₙ = 1 ÷ (1 − p)'} = <b>${s_fx(Xn,1)}</b><br>Mₙ ≈ Xₙ × ${P[1]} g/mol = <b>${Math.round(Mn).toLocaleString('en-US')} g/mol</b><br>Dispersity Đ ≈ 1 + p = ${s_fx(D,3)}. ${V.r<1?'The excess group caps the chains, however long you wait.':'Long chains need p very close to 1.'}`}}};

function vsDraw(c,W,H,V,st,dt){st.a=(st.a||0)+dt*.6;const D=V.b+V.lp;if(D<2&&V.b===1){const cx=W/2,cy=H/2;dot(c,cx-25,cy,14,'#9aa3ad','#111');dot(c,cx+25,cy,11,'#6fd36f','#111');c.strokeStyle=CH;c.lineWidth=3;c.beginPath();c.moveTo(cx-11,cy);c.lineTo(cx+14,cy);c.stroke();return}
 let dirs=(DIRS[D]||DIRS[2]).slice();const lpIdx=new Set(D===5?[0,1,2].slice(0,V.lp):D===6?[0,1,2].slice(0,V.lp):[...Array(V.lp).keys()].map(i=>D-1-i));
 if(V.b===1){/* one atom plus lone pairs: still a line */}
 const cx=W/2,cy=H/2,R=Math.min(W,H)*.32,ca=Math.cos(st.a),sa=Math.sin(st.a),tilt=.35;
 const pr=([x,y,z])=>{const X=x*ca+z*sa,Z=-x*sa+z*ca,Y=y*Math.cos(tilt)-Z*Math.sin(tilt),Z2=y*Math.sin(tilt)+Z*Math.cos(tilt);return [cx+X*R,cy-Y*R,Z2]};
 const items=dirs.map((d,i)=>({p:pr(d),lp:lpIdx.has(i)}));items.sort((a,b)=>a.p[2]-b.p[2]);
 const back=items.filter(i=>i.p[2]<0),front=items.filter(i=>i.p[2]>=0);
 const drawI=it=>{const [x,y,z]=it.p;const s=1+z*.18;if(it.lp){c.fillStyle='rgba(255,210,74,.35)';c.beginPath();c.ellipse(lerp(cx,x,.6),lerp(cy,y,.6),9*s,6*s,Math.atan2(y-cy,x-cx),0,Math.PI*2);c.fill();dot(c,lerp(cx,x,.6)-2,lerp(cy,y,.6),2,YEL);dot(c,lerp(cx,x,.6)+2,lerp(cy,y,.6),2,YEL)}
  else{c.strokeStyle=CH;c.lineWidth=3*s;c.beginPath();c.moveTo(cx,cy);c.lineTo(x,y);c.stroke();dot(c,x,y,10*s,'#6fd36f','#111')}};
 back.forEach(drawI);dot(c,cx,cy,14,'#9aa3ad','#111');front.forEach(drawI)}
function vsOut(V,col){const D=V.b+V.lp;if(V.b===1)return `<b>Linear</b>: two atoms always make a straight line.<br>Example: HF (the F atom carries 3 lone pairs).`;
 const k=V.b+','+V.lp,r=VS[k];if(!r)return 'Try another combination.';
 return `${D} electron domains: <b>${r[0]}</b> arrangement<br>Molecular shape: <b>${r[1]}</b>, angles ${r[2]}${col?` · hybridization <b>${r[3]}</b>`:''}<br>Example: ${r[4]}${NONPOLAR.includes(k)?' · nonpolar if all outer atoms match':' · polar'}`}

// ---------- the simulator window ----------
const RAF=f=>window.requestAnimationFrame?window.requestAnimationFrame(f):setTimeout(()=>f(performance.now()),33),CAF=h=>window.cancelAnimationFrame?window.cancelAnimationFrame(h):clearTimeout(h);
let SM=null;
function openSim(id,back){const sp=SIMS[id];if(!sp)return;closeSim(true);const V={};sp.ctl.forEach(o=>V[o.k]=o.v);if(sp.fix)sp.fix(V,sp);s_lims(V,sp);
 SM={id,sp,V,st:{},last:0,raf:0,back};const el=$('#sim');el.hidden=false;const pre=!!sp.pre;
 el.innerHTML=`<div class="simsheet${pre?' pre':''}" role="document"><div class="simh"><b>🔬 ${sp.title}</b><button class="x" id="simx" aria-label="Close the simulator">✕</button></div><div class="simcv"><canvas id="simc"></canvas></div><div class="simout" id="simout" aria-live="polite"></div><div class="simctl" id="simctl"></div></div>`;
 $('#simx').onclick=()=>{snd('pick');closeSim()};
 const cc=$('#simctl');sp.ctl.forEach(o=>{const row=document.createElement('div');row.className='sr';row.dataset.k=o.k;
  if(o.opts){row.innerHTML=`${o.l?`<label>${o.l}</label>`:''}<div class="chips">${o.opts.map(([v,l])=>`<button class="chip${String(v)===String(V[o.k])?' on':''}" data-v="${v}">${l}</button>`).join('')}</div>`;
   row.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const v=typeof o.v==='number'?+b.dataset.v:b.dataset.v;setSim(o.k,v);snd('pick')})}
  else{const nm=o.l.replace(/<[^>]*>/g,'');
   row.innerHTML=`<label for="sl_${o.k}">${o.l} <output id="so_${o.k}"></output></label><div class="srw"><button class="sb" data-d="-1" aria-label="Lower ${nm}">−</button><input type="range" id="sl_${o.k}" min="${o.min}" max="${o.max}" step="${o.st}" value="${V[o.k]}"><button class="sb" data-d="1" aria-label="Raise ${nm}">+</button></div>`;
   row.querySelector('input').oninput=e=>setSim(o.k,+e.target.value);
   // up and down buttons step the value one notch; holding one down keeps stepping
   row.querySelectorAll('.sb').forEach(b=>{const d=+b.dataset.d;let hold=0;const step=()=>{if(!SM)return stop();const v=SM.V[o.k];setSim(o.k,v+d*o.st);if(SM.V[o.k]===v)stop()};const stop=()=>{clearTimeout(hold);clearInterval(hold);hold=0};
    b.onclick=e=>{if(b._held){b._held=0;return}step();snd('pick')};
    b.onpointerdown=()=>{stop();hold=setTimeout(()=>{b._held=1;hold=setInterval(step,90)},450)};b.onpointerup=b.onpointerleave=b.onpointercancel=stop})}
  cc.appendChild(row)});
 simSync(true);SM.raf=RAF(simLoop);return true}
function s_lims(V,sp){sp.ctl.forEach(o=>{if(o.mnf||o.mxf)V[o.k]=clamp(V[o.k],o.mnf?o.mnf(V):o.min,o.mxf?o.mxf(V):o.max)})}
function setSim(k,v){if(!SM)return;const o=SM.sp.ctl.find(q=>q.k===k);if(o&&o.st&&typeof v==='number'){v=Math.min(o.max,Math.max(o.min,o.min+Math.round((v-o.min)/o.st)*o.st));v=+v.toFixed(6)}const old={...SM.V};SM.V[k]=v;if(SM.sp.set)SM.sp.set(SM.V,k);if(SM.sp.fix)SM.sp.fix(SM.V,SM.sp);s_lims(SM.V,SM.sp);simSync(false,old)}
function simSync(first,old){const {sp,V}=SM;sp.ctl.forEach(o=>{const row=$('#simctl').querySelector(`[data-k="${o.k}"]`);if(!row)return;row.hidden=!!(sp.hide&&sp.hide(V).includes(o.k));
  if(o.opts)row.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on',b.dataset.v===String(V[o.k])));
  else{const i=row.querySelector('input'),lo=o.mnf?o.mnf(V):o.min,hi=o.mxf?o.mxf(V):o.max;if(+i.min!==lo)i.min=lo;if(+i.max!==hi)i.max=hi;if(+i.value!==V[o.k])i.value=V[o.k];row.querySelectorAll('.sb').forEach(b=>b.disabled=+b.dataset.d<0?V[o.k]<=lo:V[o.k]>=hi);const out=row.querySelector('output');if(out)out.textContent=o.f?o.f(V[o.k]):V[o.k]}});
 $('#simout').innerHTML=sp.out(V);
 if(sp.say){const line=sp.say(V,first?null:old);if(line)AU.speak(sp.who||'quiz',line,'replace')}
 if(!SM.raf)simFrame(0)}
// The canvas is sized by CSS (width 100%, fixed height), so drawing never changes the layout.
// Only the pixel buffer follows the canvas's own width, and only when that width really changes.
function simFrame(dt){const cv=$('#simc');if(!cv||!SM)return;const H=SM.sp.pre?190:200,dpr=Math.min(2,window.devicePixelRatio||1);
 const cw=Math.round(cv.clientWidth||(cv.getBoundingClientRect&&cv.getBoundingClientRect().width)||0);
 if(cw>0){if(!SM.cw)SM.cw=cw;else if(Math.abs(cw-SM.cw)>2){SM.pc=SM.pw===cw?(SM.pc||0)+1:1;SM.pw=cw;if(SM.pc>=12){SM.cw=cw;SM.pc=0}}else SM.pc=0}const W=Math.max(200,SM.cw||320);
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const c=cv.getContext('2d');if(!c||!c.setTransform)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);try{SM.sp.draw(c,W,H,SM.V,SM.st,dt)}catch(e){if(!SM.err){SM.err=1;console.error(e)}}}
function simLoop(t){if(!SM)return;const dt=SM.last?Math.min(.05,(t-SM.last)/1000):0;SM.last=t;simFrame(dt);SM.raf=RAF(simLoop)}
function closeSim(quiet){if(!SM&&$('#sim').hidden)return;if(SM&&SM.raf)CAF(SM.raf);const back=SM&&SM.back;SM=null;$('#sim').hidden=true;$('#sim').innerHTML='';if(!quiet)AU.hush();if(back&&!quiet)back()}
function simOpen(){return !!SM}
