// ===== The lesson scroll: each teacher unrolls a chalkboard before the forge =====
// Three short steps per land: the big idea, a worked example like the ones in the challenge, and some background.
// Lines are written on one at a time; a tap writes the rest at once, and Skip jumps to the end.
// The voice says only the short line in each step (v), and stops as soon as the step changes.
// Little Keeper's boards use the teacher's own spoken lesson, word for word, with big pictures.

const bt=s=>`<p class="ln">${s}</p>`,            // chalk text
 bq=s=>`<p class="ln qq">${s}</p>`,               // the example's question
 be=s=>`<p class="ln eq">${s}</p>`,               // an equation, written big
 by=s=>`<p class="ln ans">${s}</p>`,              // the answer, in yellow chalk
 bp=s=>`<p class="ln pic">${s}</p>`,              // a row of big pictures
 bm=s=>`<pre class="ln mono">${s}</pre>`,         // a drawn structure, spaced by hand
 btab=(rows,head)=>`<table class="ln btab">${head?`<tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>`:''}${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`,
 bw=s=>`<p class="ln win">${s}</p>`;              // what winning the challenge gives
const BS=(h,v,...l)=>({h,v,l});

// A Bohr-style atom: protons and neutrons in the middle, electrons on rings.
function atomSVG(p,n,shells,sz){sz=sz||150;const c=75;const tot=p+n,rn=Math.max(7,Math.sqrt(tot)*3.4);
 const nuc=[];for(let i=0;i<tot;i++){const a=i*2.39996,r=rn*Math.sqrt((i+.5)/tot);const isP=Math.floor((i+1)*p/tot)>Math.floor(i*p/tot);
  nuc.push(`<circle cx="${(c+r*Math.cos(a)).toFixed(1)}" cy="${(c+r*Math.sin(a)).toFixed(1)}" r="3.6" fill="${isP?'#e85a4f':'#c9c4b8'}" stroke="#2a2a2a" stroke-width=".6"/>`)}
 const rings=shells.map((e,k)=>{const R=rn+12+k*16;let s=`<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#f3f0e4" stroke-opacity=".45" stroke-dasharray="3 3"/>`;
  let el='';for(let j=0;j<e;j++){const a=j/e*Math.PI*2-Math.PI/2;el+=`<circle cx="${(c+R*Math.cos(a)).toFixed(1)}" cy="${(c+R*Math.sin(a)).toFixed(1)}" r="4" fill="#7fd3ff" stroke="#0b3550" stroke-width=".8"/>`}
  return s+`<g class="spin" style="transform-origin:${c}px ${c}px;animation-duration:${8+k*4}s">${el}</g>`}).join('');
 return `<svg class="ln atom" viewBox="0 0 150 150" width="${sz}" height="${sz}" role="img" aria-label="An atom with ${p} protons, ${n} neutrons and ${shells.reduce((a,b)=>a+b,0)} electrons">${rings}${nuc.join('')}</svg>`}

// A short table of the first 20 elements in their real columns (groups 1, 2 and 13 to 18).
function miniTableHTML(hi){let g='';for(let r=0;r<4;r++)for(let c=0;c<8;c++){const z=[...Array(20)].map((_,k)=>k+1).find(k=>{const p=tpos(k);return p[0]===r&&p[1]===c});
  g+=z?`<span class="mt${z===hi?' hi':''}"><small>${z}</small>${EL[z][0]}</span>`:'<span class="mt gap"></span>'}
 return `<div class="ln mtab">${g}</div>`}
function phBarHTML(marks){return `<div class="ln phbar"><div class="phg"></div>${marks.map(([v,l])=>`<span class="phm" style="left:${(v/14*100).toFixed(1)}%">${l}<small>${v}</small></span>`).join('')}<div class="phn"><span>0 acid</span><span>7</span><span>base 14</span></div></div>`}

const BOARDS={
 gs:{
  village:[
   BS('Inside an atom','Protons and neutrons sit in the middle. Electrons zip around outside.',
    atomSVG(6,6,[2,4]),bt('<b class="r">Protons</b> (+) and <b class="g">neutrons</b> (no charge) sit in the middle, the nucleus.'),bt('<b class="b">Electrons</b> (−) zip around in shells.'),bt('The first shell holds 2. The next holds up to 8.')),
   BS('Watch me build one','Oxygen sixteen: eight protons, eight neutrons, eight electrons.',
    bq('Build oxygen-16.'),bt('Oxygen is element 8, so it has 8 protons.'),be('neutrons = 16 − 8 = 8'),bt('A neutral atom has as many electrons as protons: 8.'),atomSVG(8,8,[2,6],120),by('Shells: 2 + 6 = 8 ✓')),
   BS('How we found out','A tiny, heavy nucleus. Now try my Atom Forge!',
    bt('In 1909, scientists working with Ernest Rutherford shot tiny particles at thin gold foil.'),bt('A few bounced straight back! The middle of an atom must be tiny and heavy.'),bt('Lose an electron and an atom becomes an ion:'),be('Na → Na⁺ + e⁻'),bw('Win: Proton Bolt and Electron Bolt'))],
  woods:[
   BS('Rows and columns','Rows are periods. Columns are groups.',
    miniTableHTML(0),bt('A row is a <b>period</b>. A column is a <b>group</b>.'),bt('Elements in a group have the same number of outer electrons, so they act alike.')),
   BS('Watch me place one','Magnesium goes in row three, group two.',
    bq('Where does magnesium, number 12, go?'),bt('Row 1 holds 2 elements and row 2 holds 8. That gets us to 10.'),bt('Number 11, sodium, starts row 3. Number 12 comes right after it.'),miniTableHTML(12),by('Magnesium: period 3, group 2')),
   BS('A table that predicted','Mendeleev even predicted missing elements!',
    bt('In 1869 Dmitri Mendeleev lined up the elements and left gaps.'),bt('He said new elements would fill them, and told what they would be like. Gallium was found six years later and matched!'),bw('Win: Water Splash (the alkali metals in group 1 react with water)'))],
  lake:[
   BS('Three states','Solid, liquid, gas. Heat makes particles move faster.',
    bp('🧊 → 💧 → ☁️'),bt('<b>Solid:</b> particles packed tight, just wiggling in place.'),bt('<b>Liquid:</b> close together but sliding past each other.'),bt('<b>Gas:</b> far apart and flying fast.')),
   BS('Watch me work one','Fifty degrees is between melting and boiling. Liquid!',
    bq('Water at 50 °C: solid, liquid or gas?'),bt('Water melts at 0 °C and boils at 100 °C.'),be('0 °C &lt; 50 °C &lt; 100 °C'),by('In between, so it is a liquid 💧')),
   BS('Skipping a step','Dry ice skips the liquid. That is sublimation.',
    bt('Dry ice is frozen carbon dioxide. It turns straight into gas without melting first.'),bt('That jump is called <b>sublimation</b>.'),bt('Try the simulator to heat particles yourself!'),bw('Win: Frost'))],
  caves:[
   BS('Bond counts','Hydrogen one, oxygen two, nitrogen three, carbon four.',
    bt('Atoms bond to fill their outer shell.'),btab([['H','1'],['O','2'],['N','3'],['C','4']],['Atom','Bonds']),bm('H — O — H')),
   BS('Watch me build one','Methane: carbon takes four bonds, each hydrogen takes one.',
    bq('Build methane, CH₄.'),bt('Carbon needs 4 bonds. Each H takes 1.'),bm('    H\n    |\nH — C — H\n    |\n    H'),by('4 bonds on C, 1 on each H ✓')),
   BS('Giving instead of sharing','Metals give electrons away. That makes salt!',
    bt('A metal can give electrons to a nonmetal. That is an <b>ionic</b> bond.'),be('Na⁺ + Cl⁻ → NaCl'),bt('The charges add up to zero: +1 − 1 = 0. That is table salt!'),bw('Win: Bond Shield'))],
  ember:[
   BS('Atoms are never lost','Count the atoms on each side.',
    be('H₂ + O₂ → H₂O'),bt('Left side: 2 O. Right side: 1 O. Not balanced!'),bt('Change only the big numbers in front, never the small ones.')),
   BS('Watch me balance one','Two H two plus O two makes two H two O.',
    bt('Put a 2 in front of H₂O. Now there are 2 O on the right, but 4 H.'),bt('Put a 2 in front of H₂. Now there are 4 H on the left.'),be('2H₂ + O₂ → 2H₂O'),by('Left: 4 H, 2 O. Right: 4 H, 2 O ✓')),
   BS('Weighing everything','Mass is never lost. Atoms just rearrange.',
    bt('In the 1770s Antoine Lavoisier weighed everything before and after things burned in sealed jars.'),bt('The total mass stayed the same. Atoms just move into new partners.'),bw('Win: Oxygen Burst'))],
  marsh:[
   BS('The pH scale','Below seven, acid. Seven, neutral. Above seven, base.',
    phBarHTML([[2,'🍋'],[7,'💧'],[10,'🧼']]),bt('Below 7 is acid. 7 is neutral. Above 7 is base.')),
   BS('Watch me test one','Pink cabbage juice means acid.',
    bq('Vinegar turns red cabbage juice pink. Acid or base?'),bt('Cabbage juice turns pink or red in acids, and green or yellow in bases.'),by('Pink means acid! Vinegar is about pH 2 to 3.')),
   BS('Canceling out','Acid plus base makes salt and water.',
    be('HCl + NaOH → NaCl + H₂O'),bt('An acid plus a base makes a salt and water.'),bt('Each pH step is 10 times stronger: pH 3 is 10 times more acidic than pH 4.'),bt('⚠️ Potions are for looking, never for tasting.'),bw('Win: Acid Splash and Base Splash'))],
  sky:[
   BS('A mole is a count','A mole is a huge count, like a giant dozen.',
    bt('A dozen is 12. A mole is 602,200,000,000,000,000,000,000.'),be('1 mole = 6.022 × 10²³'),bt('A mole of water is only 18 grams, about one big spoonful!')),
   BS('Watch me weigh one','Twelve plus thirty two is forty four grams per mole.',
    bq('What is the molar mass of CO₂?'),be('C: 12'),be('O: 16 × 2 = 32'),by('12 + 32 = 44 g/mol'),bt('So 88 g of CO₂ is'),be('88 ÷ 44 = 2 mol')),
   BS('The number’s name','The number is named after Amedeo Avogadro.',
    bt('In 1811 Amedeo Avogadro said equal volumes of gas hold equal numbers of particles.'),bt('Scientists named the big number after him a century later.'),bw('Win: Mole Swarm'))]},
 hs:{
  village:[
   BS('Weighing isotopes','Average atomic mass weights each isotope by how common it is.',
    be('average mass = Σ (mass × fraction)'),bt('Chlorine is 75.8% chlorine-35 and 24.2% chlorine-37.'),be('34.97(0.758) + 36.97(0.242)'),by('= 35.45 u')),
   BS('Filling orbitals','Watch phosphorus fill up, lowest energy first.',
    bt('Electrons fill the lowest energy first: 1s, 2s, 2p, 3s, 3p, 4s, 3d …'),bq('Phosphorus has 15 electrons.'),be('1s² 2s² 2p⁶ 3s² 3p³'),bt('Hund’s rule: the three 3p electrons take one orbital each, ↑ ↑ ↑'),by('2 + 2 + 6 + 2 + 3 = 15 ✓')),
   BS('Light from atoms','Shorter wavelength means more energy.',
    be('c = λν &nbsp;&nbsp; E = hν'),bq('Red light, λ = 700 nm'),be('ν = 3.00×10⁸ ÷ 7.00×10⁻⁷ = 4.29×10¹⁴ Hz'),be('E = 6.626×10⁻³⁴ × 4.29×10¹⁴ = 2.84×10⁻¹⁹ J'),bt('Each element glows its own colors, which is how we know what stars are made of.'))],
  woods:[
   BS('Electron pairs push apart','Electron pairs spread as far apart as they can.',
    bt('Count the electron domains on the center atom: bonds and lone pairs.'),btab([['2','linear','180°'],['3','trigonal planar','120°'],['4','tetrahedral','109.5°']],['Domains','Shape','Angle'])),
   BS('Watch me shape water','Two bonds and two lone pairs make water bent.',
    bq('What shape is H₂O?'),bt('Oxygen has 2 bonds and 2 lone pairs: 4 domains, arranged tetrahedrally.'),bt('Only the atoms count for the shape.'),by('Bent, about 104.5°'),bt('NH₃: 3 bonds and 1 lone pair → trigonal pyramidal, about 107°.')),
   BS('Polar or not?','Shape decides whether a molecule is polar.',
    bt('CO₂ has polar C=O bonds, but they point in opposite directions and cancel.'),be('O=C=O → nonpolar'),bt('Water is bent, so its pulls add up. Water is polar, and that is why it dissolves salt.'))],
  lake:[
   BS('The ideal gas law','P V equals n R T. Always use kelvin.',
    be('PV = nRT'),bt('P pressure, V volume, n moles, T temperature in kelvin.'),be('R = 0.0821 L·atm/(mol·K)'),be('K = °C + 273')),
   BS('Watch me squeeze one','Squeeze it to a quarter and the pressure goes up four times.',
    bq('2.0 L of gas at 1.0 atm is squeezed to 0.50 L. New pressure?'),be('P₁V₁ = P₂V₂'),be('1.0 × 2.0 = P₂ × 0.50'),by('P₂ = 4.0 atm')),
   BS('Where pressure comes from','One mole of gas at S T P fills twenty two point four liters.',
    bt('At STP (0 °C and 1 atm), one mole of any ideal gas takes up 22.4 L.'),be('V = nRT ÷ P = 1 × 0.0821 × 273 ÷ 1 = 22.4 L'),bt('Pressure is particles hitting the walls. Hotter particles hit faster and harder.'))],
  caves:[
   BS('Equations are mole recipes','The big numbers are mole ratios.',
    be('2H₂ + O₂ → 2H₂O'),bt('2 mol H₂ react with 1 mol O₂ to make 2 mol H₂O.')),
   BS('Who runs out first?','Hydrogen runs out first, so it is limiting.',
    bq('4 mol H₂ and 3 mol O₂. Which runs out?'),bt('4 mol H₂ needs 4 ÷ 2 = 2 mol O₂.'),bt('We have 3 mol O₂, so 1 mol O₂ is left over.'),by('H₂ is limiting. It makes 4 mol H₂O.')),
   BS('Percent yield','Real reactions rarely make the full amount.',
    be('% yield = actual ÷ theoretical × 100'),bt('Theory says 4 mol of water, which is 72 g. You collect 63 g.'),be('63 ÷ 72 × 100 = 87.5%'))],
  ember:[
   BS('Heat in, heat out','Exothermic gives heat out. Endothermic takes heat in.',
    be('ΔH = H(products) − H(reactants)'),bt('ΔH negative: exothermic, and the beaker warms up.'),bt('ΔH positive: endothermic, and the beaker cools down.'),bt('Breaking bonds takes energy. Making bonds gives energy back.')),
   BS('Measuring heat','q equals m c delta T.',
    be('q = m c ΔT'),bt('For water, c = 4.18 J/(g·°C).'),bq('100 g of water warms from 20.0 °C to 26.5 °C.'),be('q = 100 × 4.18 × 6.5 = 2720 J'),bt('The water got warmer, so the reaction gave off heat: exothermic.')),
   BS('Hess’s law','Add the steps, and add their delta H values.',
    bq('Find ΔH for C + ½O₂ → CO.'),be('C + O₂ → CO₂ &nbsp; ΔH = −393.5 kJ'),be('CO₂ → CO + ½O₂ &nbsp; ΔH = +283.0 kJ'),by('Add them: ΔH = −110.5 kJ'),bt('The second step was reversed, so its sign flipped.'))],
  'ember#1':[
   BS('Getting over the hill','Particles must collide hard enough to get over the hill.',
    bt('Only collisions with at least the activation energy, Ea, can react.'),bt('The particles must also hit facing the right way.'),bt('A big ΔH does not mean fast. Burning diamond gives off lots of heat, but it is very slow.')),
   BS('Speeding it up','Heat, concentration and catalysts make it faster.',
    bt('Hotter: faster particles, so more collisions clear Ea.'),bt('More concentrated: more collisions every second.'),bt('A catalyst: a new path with a lower hill. ΔH stays the same.')),
   BS('Watch me find an order','Double it, rate times four. Second order.',
    btab([['0.10 M','2.0×10⁻³'],['0.20 M','8.0×10⁻³']],['[A]','rate (M/s)']),bt('Double [A] and the rate goes up 4 times.'),be('2ˣ = 4, so x = 2'),by('rate = k[A]²'))],
  marsh:[
   BS('pH','p H is minus the log of the hydrogen ion concentration.',
    be('pH = −log[H⁺]'),bq('[H⁺] = 1.0 × 10⁻³ M'),by('pH = 3.00'),be('pH + pOH = 14.00')),
   BS('Watch me titrate','At the endpoint, moles of base equal moles of acid.',
    bq('25.0 mL of HCl needs 20.0 mL of 0.100 M NaOH. What is [HCl]?'),be('mol NaOH = 0.100 × 0.0200 = 0.00200'),bt('HCl and NaOH react 1 to 1.'),by('[HCl] = 0.00200 ÷ 0.0250 = 0.0800 M'),bt('Phenolphthalein turns pink at the endpoint.')),
   BS('Pushing back','Equilibrium pushes back against any change.',
    be('N₂ + 3H₂ ⇌ 2NH₃'),bt('Add more N₂ and the reaction shifts right to use it up.'),bt('This is Le Chatelier’s principle.'))],
  sky:[
   BS('Electrons flow','Oxidation is loss. Reduction is gain.',
    bt('OIL RIG: Oxidation Is Loss, Reduction Is Gain of electrons.'),be('Zn → Zn²⁺ + 2e⁻ &nbsp;(anode)'),be('Cu²⁺ + 2e⁻ → Cu &nbsp;(cathode)'),bt('Electrons flow through the wire from the anode to the cathode.')),
   BS('Watch me find the voltage','Zinc and copper make one point one zero volts.',
    be('E°cell = E°cathode − E°anode'),be('= +0.34 V − (−0.76 V)'),by('= +1.10 V'),bt('A positive E°cell means the cell runs by itself.')),
   BS('Free energy from a cell','A positive voltage means negative delta G.',
    be('ΔG° = −nFE°'),bq('Zinc and copper: n = 2, E° = +1.10 V'),be('ΔG° = −2 × 96,485 × 1.10'),by('= −212 kJ: it runs by itself'),bt('The salt bridge lets ions flow so the current keeps going.'))],
  'sky#1':[
   BS('Three kinds of decay','Alpha, beta and gamma change the nucleus in different ways.',
    btab([['alpha ⁴₂He','−4','−2','paper'],['beta ⁰₋₁e','0','+1','aluminum'],['gamma γ','0','0','lead']],['Decay','Mass','Atomic','Stopped by']),bt('Mass number and atomic number change by these amounts.')),
   BS('Watch me balance a decay','The top numbers add up, and so do the bottom numbers.',
    be('²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂He'),bt('Mass numbers: 238 = 234 + 4'),bt('Atomic numbers: 92 = 90 + 2'),by('Alpha decay: uranium becomes thorium')),
   BS('Half-lives','Every half-life, half is left.',
    bt('Carbon-14 has a half-life of about 5,730 years.'),be('100 g → 50 g → 25 g → 12.5 g'),be('amount left = start × (½)ⁿ'),bt('After 3 half-lives, about 17,200 years, 12.5% is left.'))]},
 col:{
  village:[
   BS('Counting atoms','One mole is a huge, fixed number.',
    be('1 mol = 6.022 × 10²³ particles'),bt('Molar mass in g/mol is the average mass of one particle in u.'),by('Moles = grams ÷ molar mass')),
   BS('Reading a mass spectrum','Each peak is an isotope.',
    bq('Chlorine: peaks at 35 and 37'),btab([['Cl-35','34.97 u','75.8%'],['Cl-37','36.97 u','24.2%']],['Isotope','Mass','Abundance']),bt('Average = 34.97 × 0.758 + 36.97 × 0.242'),by('35.45 u, the number on the periodic table')),
   BS('Watch me find a formula','Grams to moles, then divide by the smallest.',
    bq('40.0% C, 6.7% H, 53.3% O'),bt('Per 100 g: 3.33 mol C, 6.65 mol H, 3.33 mol O.'),by('Divide by 3.33: CH₂O'))],
  'village#1':[
   BS('Filling order','Electrons fill the lowest energy subshell first.',
    be('1s 2s 2p 3s 3p 4s 3d'),btab([['s','2'],['p','6'],['d','10']],['Subshell','Holds']),bt('Iron: [Ar] 4s² 3d⁶. As Fe²⁺, the 4s electrons leave first: [Ar] 3d⁶.')),
   BS('Reading a PES spectrum','Position is energy. Height counts electrons.',
    bq('Sodium: 1s² 2s² 2p⁶ 3s¹'),btab([['1s','highest','2'],['2s','high','2'],['2p','lower','6'],['3s','lowest','1']],['Peak','Binding energy','Height']),by('The tallest peak is 2p, with 6 electrons.'))],
  'village#2':[
   BS('Why the trends happen','More charge and less distance mean a stronger pull.',
    be('F ∝ q₁q₂ ÷ r²'),bt('Across a period, protons are added but the inner shielding stays about the same, so Z<sub>eff</sub> rises.'),bt('Atoms shrink across a period, and ionization energy rises.')),
   BS('The trend table','Across shrinks, down grows.',
    btab([['radius','smaller','larger'],['ionization energy','higher','lower'],['electronegativity','higher','lower']],['Trend','Across a period','Down a group'])),
   BS('The nitrogen and oxygen exception','Paired electrons repel, so oxygen gives one up more easily.',
    be('N 1402 kJ/mol &nbsp; O 1314 kJ/mol'),bt('Oxygen has one 2p orbital holding a pair. Those two electrons repel, so one is easier to pull off.'))],
  woods:[
   BS('Formal charge','Valence, minus lone pair electrons, minus bonds.',
    be('FC = V − L − B'),bt('V: valence electrons. L: electrons in lone pairs. B: number of bonds.'),bt('The best structure keeps formal charges near zero.')),
   BS('Watch me score SCN⁻','Put the negative charge on the most electronegative atom.',
    btab([['[S=C=N]⁻','0, 0, −1','best'],['[S–C≡N]⁻','−1, 0, 0','close'],['[S≡C–N]⁻','+1, 0, −2','worst']],['Structure','S, C, N','Verdict']),by('Nitrogen is the most electronegative, so it takes the −1.')),
   BS('Resonance','The real molecule is an average.',
    bq('Nitrate, NO₃⁻'),bt('One double bond can sit on any of the three oxygens.'),by('Each N–O bond order is 4/3'))],
  'woods#1':[
   BS('Domains and hybrids','Count domains to find the hybridization.',
    btab([['2','sp','linear 180°'],['3','sp²','trigonal planar 120°'],['4','sp³','tetrahedral 109.5°'],['5','sp³d','trigonal bipyramidal'],['6','sp³d²','octahedral 90°']],['Domains','Hybrid','Arrangement'])),
   BS('Watch me shape SF₄','Four bonds and one lone pair make a seesaw.',
    bq('What shape is SF₄?'),bt('S has 6 valence electrons. Four S–F bonds use 4, leaving 1 lone pair.'),bt('5 domains: trigonal bipyramidal, sp³d. The lone pair takes an equatorial spot.'),by('Molecular shape: seesaw'))],
  'woods#2':[
   BS('Four kinds of solids','What holds the solid sets how it behaves.',
    btab([['ionic','ions','NaCl'],['metallic','sea of electrons','copper'],['network','covalent bonds','diamond'],['molecular','forces between molecules','ice']],['Solid','Held by','Example'])),
   BS('Lattice energy','Bigger charges and smaller ions pull harder.',
    be('U ∝ q₁q₂ ÷ (r₁ + r₂)'),btab([['NaCl','786'],['NaF','923'],['MgO','3791']],['Solid','kJ/mol']),by('MgO: double charges, small ions'))],
  lake:[
   BS('Three forces','Every molecule has London forces.',
    btab([['London','all molecules','grows with electrons'],['dipole','polar molecules','medium'],['H-bond','H on N, O, F','strongest']],['Force','Found in','Strength'])),
   BS('Forces and boiling points','Hydrogen bonds make water boil so high.',
    btab([['CH₄','London','−162 °C'],['H₂S','dipole','−60 °C'],['H₂O','H-bonds','100 °C']],['Molecule','Strongest force','Boils at']),bt('Hydrogen bonds hold water so tightly that it boils 160 °C higher than H₂S.'))],
  'lake#1':[
   BS('The ideal gas law','Pressure, volume, moles and temperature.',
    be('PV = nRT'),bt('R = 0.08206 L·atm/(mol·K). Temperature in kelvin.'),by('At STP, 1 mol fills 22.4 L')),
   BS('Watch me use it','Solve for what you need.',
    bq('2.00 mol at 1.00 atm and 300 K'),bt('V = nRT ÷ P = 2.00 × 0.08206 × 300 ÷ 1.00'),by('V = 49.2 L')),
   BS('When gases are not ideal','Size and attraction both matter.',
    btab([['high pressure','molecules take up space','PV/nRT above 1'],['low temperature','molecules attract','PV/nRT below 1']],['Condition','What happens','Effect']))],
  'lake#2':[
   BS('Beer’s law','Absorbance rises in a straight line with concentration.',
    be('A = εbc'),bt('ε: how strongly the substance absorbs. b: path length in cm. c: concentration in M.')),
   BS('Watch me use a calibration line','Read the unknown off the line.',
    bt('The standards give a line: A = 0.250 × c, with c in mM.'),bq('The unknown reads A = 0.600.'),by('c = 0.600 ÷ 0.250 = 2.40 mM'))],
  'lake#3':[
   BS('Watch me cross out spectators','Spectator ions just watch.',
    be('Ag⁺ + NO₃⁻ + Na⁺ + Cl⁻ → AgCl(s) + Na⁺ + NO₃⁻'),bt('Na⁺ and NO₃⁻ appear on both sides. Cross them out.'),by('Ag⁺(aq) + Cl⁻(aq) → AgCl(s)')),
   BS('Always soluble','These ions never make a precipitate.',
    btab([['Na⁺, K⁺, NH₄⁺','always dissolve'],['NO₃⁻','always dissolves'],['Cl⁻','except with Ag⁺ and Pb²⁺'],['SO₄²⁻','except with Ba²⁺ and Pb²⁺']],['Ion','Rule']))],
  'lake#4':[
   BS('The mole road','Every stoichiometry problem takes the same road.',
    be('grams → moles → ratio → moles → grams'),bt('The coefficients of the balanced equation give the ratio.')),
   BS('Watch me do a titration','Moles of base match moles of acid.',
    bq('25.00 mL HCl needs 20.00 mL of 0.100 M NaOH'),bt('mol NaOH = 0.100 × 0.02000 = 0.00200 mol'),by('[HCl] = 0.00200 ÷ 0.02500 = 0.0800 M'))],
  'lake#5':[
   BS('OIL RIG','Oxidation is loss, reduction is gain.',
    btab([['oxidized','loses electrons','number goes up'],['reduced','gains electrons','number goes down']],['Change','Electrons','Oxidation number'])),
   BS('Watch me split a redox reaction','Electrons lost equal electrons gained.',
    be('Zn + Cu²⁺ → Zn²⁺ + Cu'),bt('Zn → Zn²⁺ + 2e⁻ is oxidation.'),bt('Cu²⁺ + 2e⁻ → Cu is reduction.'),by('Zinc is more active, so it gives up its electrons'))],
  caves:[
   BS('Three plots','The straight plot tells you the order.',
    btab([['zero','[A] vs t'],['first','ln[A] vs t'],['second','1/[A] vs t']],['Order','Straight-line plot']),bt('Whichever plot comes out straight tells you the order.')),
   BS('Watch me read initial rates','Double it and watch the rate.',
    btab([['×1','zero'],['×2','first'],['×4','second']],['Rate when [A] doubles','Order in A']),by('rate = k[A]ᵐ[B]ⁿ')),
   BS('Watch me find a half-life','First-order half-life is zero point six nine three over k.',
    be('t½ = 0.693 ÷ k'),bq('First order, k = 0.0231 min⁻¹'),by('t½ = 0.693 ÷ 0.0231 = 30.0 min'),bt('After 90 min, three half-lives, 1/8 is left.'))],
  'caves#1':[
   BS('Mechanisms','The slow step sets the rate law.',
    be('Step 1 (slow): NO₂ + NO₂ → NO₃ + NO'),be('Step 2 (fast): NO₃ + CO → NO₂ + CO₂'),by('rate = k[NO₂]²'),bt('NO₃ is made and then used up: an intermediate.')),
   BS('Two hills','Each step gets its own hill.',
    bt('The tallest hill from the start is the slow step.'),bt('The valley between the hills is the intermediate.'))],
  'caves#2':[
   BS('Arrhenius','Heat makes k grow fast.',
    be('k = A e^(−Ea/RT)'),bt('A higher T or a lower Ea gives a bigger k.')),
   BS('Watch me find Ea','The slope gives the activation energy.',
    bt('Plot ln k against 1/T. It comes out straight.'),be('slope = −Ea ÷ R'),bq('slope = −6000 K'),by('Ea = 6000 × 8.314 = 49.9 kJ/mol')),
   BS('Catalysts','A catalyst digs a lower pass through the mountain.',
    bt('It lowers Ea for the forward and reverse reactions.'),bt('ΔH and K stay the same.'))],
  ember:[
   BS('Heat in, heat out','Negative delta H gives heat away.',
    btab([['ΔH &lt; 0','exothermic','gets warm'],['ΔH &gt; 0','endothermic','gets cold']],['Sign','Name','Surroundings'])),
   BS('Watch me do calorimetry','Heat lost equals heat gained.',
    be('q = mcΔT'),bq('Water: 100.0 g warms 22.00 → 25.43 °C'),bt('q = 100.0 × 4.18 × 3.43 = 1434 J'),by('The metal lost 1434 J'))],
  'ember#1':[
   BS('Hess’s law','Add the reactions, add their delta H.',
    bt('Flip a reaction: flip the sign of ΔH.'),bt('Double a reaction: double ΔH.')),
   BS('Watch me use bond energies','Break, then make.',
    be('H₂ + Cl₂ → 2HCl'),bt('Broken: 436 + 242 = 678 kJ'),bt('Made: 2 × 431 = 862 kJ'),by('ΔH = 678 − 862 = −184 kJ')),
   BS('Formation enthalpies','Products minus reactants.',
    be('ΔH° = ΣΔHf°(products) − ΣΔHf°(reactants)'),bt('Elements in their standard state count as zero.'))],
  'ember#2':[
   BS('A heating curve','Flat parts are phase changes.',
    btab([['slope','one phase warming','q = mcΔT'],['flat','melting or boiling','q = nΔH']],['Part','What happens','Heat'])),
   BS('Watch me melt ice','Two moles of ice.',
    bq('36.0 g ice = 2.00 mol'),be('q = 2.00 × 6.01 kJ/mol'),by('q = 12.0 kJ, and the temperature stays at 0 °C'))],
  'ember#3':[
   BS('Free energy','Negative delta G means it runs by itself.',
    be('ΔG = ΔH − TΔS'),bt('ΔG &lt; 0: the reaction runs by itself (it is thermodynamically favored).')),
   BS('Four cases','The signs decide.',
    btab([['−','+','always'],['+','−','never'],['−','−','low T'],['+','+','high T']],['ΔH','ΔS','Favorable'])),
   BS('Watch me find the crossover','Above that temperature, limestone breaks down.',
    bq('CaCO₃ → CaO + CO₂ &nbsp; ΔH = +178 kJ, ΔS = +161 J/K'),be('ΔG = 0 when T = ΔH ÷ ΔS'),be('T = 178,000 ÷ 161 ≈ 1106 K'),by('Above about 1106 K, ΔG turns negative.'))],
  'ember#4':[
   BS('Free energy and K','Negative delta G nought means K is bigger than one.',
    be('ΔG° = −RT ln K'),btab([['negative','greater than 1'],['zero','1'],['positive','less than 1']],['ΔG°','K'])),
   BS('Off balance','Q tells you which way it runs.',
    be('ΔG = ΔG° + RT ln Q'),bt('Q &lt; K: ΔG is negative, so it runs forward.'),by('At equilibrium, ΔG = 0 and Q = K'))],
  'ember#5':[
   BS('Free energy and voltage','A positive voltage means a negative delta G.',
    be('ΔG° = −nFE°'),bq('Zn/Cu cell: n = 2, E° = 1.10 V'),be('ΔG° = −2 × 96,485 × 1.10 = −212 kJ')),
   BS('Watch me plate copper','Current times time gives charge.',
    bq('2.00 A for 965 s'),bt('q = 1930 C = 0.0200 mol e⁻'),bt('Cu²⁺ + 2e⁻ → Cu, so 0.0100 mol Cu'),by('0.0100 × 63.55 = 0.636 g'))],
  marsh:[
   BS('Q against K','Compare them to see which way it runs.',
    btab([['Q &lt; K','forward, makes products'],['Q = K','at equilibrium'],['Q &gt; K','backward, makes reactants']],['Compare','It runs'])),
   BS('Watch me find Q','Same form as K, but right now.',
    be('N₂O₄ ⇌ 2NO₂ &nbsp; K = 0.0050'),bq('0.50 M N₂O₄ and 0.10 M NO₂'),bt('Q = 0.10² ÷ 0.50 = 0.020'),by('Q &gt; K, so it runs backward')),
   BS('Changing the reaction','K changes with the equation.',
    btab([['flip it','1 ÷ K'],['double it','K²'],['add two reactions','K₁ × K₂']],['Do this','New K']))],
  'marsh#1':[
   BS('Le Chatelier','Push on it and it pushes back.',
    btab([['add reactant','toward products'],['remove product','toward products'],['smaller volume','fewer gas moles'],['catalyst','no shift']],['Change','Shift'])),
   BS('Temperature is special','Heat changes K itself.',
    be('N₂ + 3H₂ ⇌ 2NH₃ + heat'),bt('Exothermic: heat is like a product.'),by('Warmer: shifts left and K falls'))],
  'marsh#2':[
   BS('Ksp','The solid stays out of the expression.',
    be('PbI₂(s) ⇌ Pb²⁺ + 2I⁻'),be('Ksp = [Pb²⁺][I⁻]² = s(2s)² = 4s³')),
   BS('Watch me add a common ion','Less dissolves.',
    bq('AgCl in 0.10 M NaCl, Ksp = 1.8 × 10⁻¹⁰'),bt('s × 0.10 = 1.8 × 10⁻¹⁰'),by('s = 1.8 × 10⁻⁹ M, down from 1.3 × 10⁻⁵ M'))],
  'marsh#3':[
   BS('Strong or weak','Strong acids go all the way.',
    btab([['HCl, HNO₃, H₂SO₄','all the way','[H⁺] = C'],['acetic, HF, NH₄⁺','a little','use Ka']],['Acid','Ionizes','pH from'])),
   BS('A weak acid','Weak acids only partly ionize.',
    be('HA ⇌ H⁺ + A⁻'),bq('0.10 M acetic acid, Ka = 1.8 × 10⁻⁵'),be('x² ÷ 0.10 = 1.8 × 10⁻⁵'),by('x = 1.3 × 10⁻³ M, so pH = 2.87'))],
  'marsh#4':[
   BS('Buffers','Pick a p K a near the p H you want.',
    be('pH = pKa + log([A⁻] ÷ [HA])'),bt('A buffer is a weak acid and its conjugate base. It soaks up added acid or base.')),
   BS('Watch me add acid to a buffer','The base soaks it up.',
    bq('5.0 mmol HA and 5.0 mmol A⁻, add 1.0 mmol HCl'),bt('A⁻ + H⁺ → HA: now 4.0 mmol A⁻ and 6.0 mmol HA'),by('pH = 4.74 + log(4.0 ÷ 6.0) = 4.56'))],
  'marsh#5':[
   BS('Watch me read the curve','Halfway there, p H equals p K a.',
    bt('Halfway to the equivalence point, [HA] = [A⁻].'),be('pH = pKa + log([A⁻] ÷ [HA])'),by('pH = pKa = 4.74')),
   BS('The equivalence point','For a weak acid, it is above seven.',
    bt('At equivalence only A⁻ is left, so the pH is above 7.'),bt('Phenolphthalein changes near pH 9, so it is a good indicator.'))],
  sky:[
   BS('Counting carbons','Meth, eth, prop, but: one, two, three, four.',
    btab([['meth','1','pent','5'],['eth','2','hex','6'],['prop','3','hept','7'],['but','4','oct','8']],['Prefix','C','Prefix','C']),bt('Every corner and line end of a skeletal formula is one carbon.')),
   BS('Watch me name one','Longest chain, lowest number, right ending.',
    bq('CH₃–CH(OH)–CH₂–CH₃'),bt('Longest chain: 4 carbons, so but-.'),bt('The OH sits on carbon 2 from the left, carbon 3 from the right. Use the lower number.'),by('butan-2-ol')),
   BS('Endings','The main group sets the ending.',
    btab([['–OH','-ol'],['–CHO','-al'],['C=O in the chain','-one'],['–COOH','-oic acid'],['–COO–R','-oate'],['–NH₂','-amine'],['C=C','-ene']],['Group','Ending']))],
  'sky#1':[
   BS('Two kinds of isomers','Same formula, different structure or different shape.',
    btab([['constitutional','atoms joined differently','butane, isobutane'],['stereo','same bonds, new 3D shape','cis and trans, R and S']],['Isomers','What differs','Example'])),
   BS('Watch me find a chiral center','Four different groups make a chiral center.',
    bq('Butan-2-ol: CH₃–CH(OH)–CH₂CH₃'),bt('Carbon 2 holds H, OH, CH₃ and CH₂CH₃.'),by('Four different groups: chiral, with R and S mirror images')),
   BS('Spinning butane','Anti is lowest, eclipsed methyls are highest.',
    btab([['180° anti','0'],['60° gauche','3.8'],['120° eclipsed','16'],['0° methyls eclipsed','19']],['Shape','Energy, kJ/mol']),bt('Big groups want to be far apart.'))],
  'sky#2':[
   BS('Four pathways','The substrate and the reagent pick the pathway.',
    btab([['SN2','methyl, primary','strong nucleophile'],['SN1','tertiary','weak nucleophile, protic'],['E2','secondary, tertiary','strong or bulky base'],['E1','tertiary','weak base, heat']],['Path','Best carbon','Reagent'])),
   BS('Watch me follow the arrows','Arrows start at the electrons.',
    be('HO⁻ + CH₃–Br → HO–CH₃ + Br⁻'),bt('Arrow 1: a lone pair on OH⁻ attacks the carbon from the back.'),bt('Arrow 2: the C–Br bond pair leaves with the bromine.'),by('SN2: one step, rate = k[CH₃Br][OH⁻]'))],
  'sky#3':[
   BS('Markovnikov','The hydrogen goes where hydrogens already are.',
    be('CH₂=CH–CH₃ + HBr → CH₃–CHBr–CH₃'),bt('H adds to carbon 1, making the more stable carbocation on carbon 2.'),by('2-bromopropane')),
   BS('Watch me make an ester','Acid plus alcohol gives ester plus water.',
    be('CH₃COOH + CH₃CH₂OH ⇌ CH₃COOCH₂CH₃ + H₂O'),bt('K is about 4, so equal amounts stop at 67% ester.'),by('Remove water or add extra alcohol to push it further')),
   BS('Carbonyl reductions','Hydride turns C=O into an alcohol.',
    btab([['aldehyde','primary alcohol'],['ketone','secondary alcohol']],['NaBH₄ reduces','to']))],
  'sky#4':[
   BS('Chain shapes','Shape decides how chains pack.',
    btab([['linear','packs well, can crystallize'],['branched','packs loosely, softer'],['network','cross-linked, does not melt']],['Shape','What it means'])),
   BS('Copolymers','Two monomers, four patterns.',
    bm('alternating  ABABABAB\nrandom       AABABBBA\nblock        AAAABBBB\ngraft        AAAAAAAA\n               B   B\n               B   B')),
   BS('Watch me find a molar mass','Repeat units times the unit’s mass.',
    bq('Polystyrene, DP = 500, repeat unit 104.15 g/mol'),be('M = 500 × 104.15'),by('≈ 52,000 g/mol'))],
  'sky#5':[
   BS('Step growth','Any two groups can join.',
    be('HOOC–R–COOH + HO–R′–OH → –CO–R–COO–R′–O– + H₂O'),bt('Monomers, dimers and long chains all react with each other.')),
   BS('Watch me use Carothers','Long chains need almost every group to react.',
    be('Xₙ = 1 ÷ (1 − p)'),btab([['0.90','10'],['0.99','100'],['0.995','200']],['p','Xₙ']),by('Even 99% conversion gives only 100 units')),
   BS('Balance matters','A small excess caps the chains.',
    be('Xₙ = (1 + r) ÷ (1 + r − 2rp)'),bq('r = 0.99, p = 1'),by('Xₙ = 1.99 ÷ 0.01 = 199'))],
  'sky#6':[
   BS('Three steps','Start, grow, stop.',
    be('I → 2R• &nbsp;(initiation)'),be('R• + M → RM• &nbsp;(propagation)'),be('RMₙ• + •MₘR → dead chain &nbsp;(termination)')),
   BS('Watch me aim a RAFT polymer','Every chain grows together.',
    bq('[M]₀ ÷ [CTA]₀ = 200, methyl acrylate 86.09 g/mol, 50% conversion'),be('Xₙ = 0.50 × 200 = 100'),be('Mₙ ≈ 100 × 86.09'),by('≈ 8,600 g/mol, Đ about 1.1'))],
  'sky#7':[
   BS('Two averages','Mw always weighs the big chains more.',
    be('Mₙ = ΣNᵢMᵢ ÷ ΣNᵢ'),be('Mw = ΣNᵢMᵢ² ÷ ΣNᵢMᵢ'),be('Đ = Mw ÷ Mₙ ≥ 1')),
   BS('Watch me average two chains','One of each, ten and thirty thousand.',
    bq('1 mol at 10,000 and 1 mol at 30,000 g/mol'),be('Mₙ = 40,000 ÷ 2 = 20,000'),be('Mw = (10,000² + 30,000²) ÷ 40,000 = 25,000'),by('Đ = 1.25')),
   BS('Glass and rubber','Below Tg it is glassy, above it is rubbery.',
    btab([['polystyrene','100 °C','glassy'],['polyethylene','−120 °C','tough, waxy'],['natural rubber','−70 °C','rubbery']],['Polymer','Tg','At room temperature']),bt('GPC sorts by size: the biggest chains come out first.'))]}};

// Little Keeper: the teacher's own spoken lesson, one sentence group per step, with pictures.
const PREPIC={village:['👋🧱','⚛️🔍','🧱🧱🧱'],woods:['👋🗂️','🔩🧲✨','🌳🧦'],lake:['👋💧','❄️🧊','☀️💧','🔥☁️'],caves:['👋🌊','🦆⬆️ 🪨⬇️','💦👀'],ember:['👋🔥','☀️🔥 🧊❄️ ✋','🧊➡️💧 🍳'],marsh:['👋🧪','🔴+🟡=🟠','👀🚫👅'],sky:['👋✨','🔢👩‍🔬','⭐⭐⭐']};
function preBoard(z){const d=ZD[z];return d.lesson.map((t,i)=>BS('',t,bp((PREPIC[z]||[])[i]||'✨')))}
function boardFor(z,p){if(LEVEL==='pre')return ZD[z]&&ZD[z].lesson?preBoard(z):null;const s=SRC(),t=BOARDS[s]||BOARDS.gs;return (p?t[z+'#'+p]:null)||t[z]||null}

let BD=null;
function openBoard(z,o){o=o||{};const p=partsOf(z)?Math.min(partsOf(z).length-1,o.part|0):0;const B=boardFor(z,p);if(!B)return false;const d=ZD[z],T0=d.t,pre=LEVEL==='pre',ttl=partsOf(z)?partInfo(z,p).title:d.title;
 BD={z,B,i:0,o,T:T0,pre,p};if(S&&S.v){S.seen=S.seen||{};S.seen[z]=1;if(started)save()}
 const el=$('#board');el.hidden=false;el.setAttribute('aria-label',`${T0.name}’s lesson scroll`);
 el.innerHTML=`<div class="scroll"><div class="rod"></div><div class="sbody" id="sbody"><div class="bhead"><canvas id="bpor" width="152" height="152" aria-hidden="true"></canvas><div class="bt"><b>${T0.name}</b><small>${pre?'':ttl+' · '+d.name}</small></div><button class="bx" id="bx" aria-label="Close the scroll">✕</button></div><div class="chalk" id="chalk" tabindex="-1"></div><div class="bdots" id="bdots"></div><div class="bfoot" id="bfoot"></div></div><div class="rod rb"></div></div>`;
 drawPortrait(T0.id,$('#bpor'));
 const sb=$('#sbody');sb.addEventListener('animationend',()=>sb.classList.add('open'),{once:true});
 $('#bx').onclick=()=>{snd('pick');closeBoard()};
 $('#chalk').onclick=()=>finishWrite();
 $('#bpor').onclick=ev=>{ev.stopPropagation();AU.unlock();AU.speak(T0.id,BD.B[BD.i].v,'replace')};
 snd('pick');showStep();return true}
function boardOpen(){return !!BD&&!$('#board').hidden}
function finishWrite(){if(!BD)return;clearTimeout(BD.wt);BD.writing=false;$('#chalk').classList.add('all');
 if(BD.cb){const f=BD.cb;BD.cb=null;f()}}
function showStep(all){const {B,i,pre}=BD;const st=B[i],last=i===B.length-1;
 const ch=$('#chalk');ch.classList.toggle('all',!!all);ch.classList.toggle('pre',pre);
 ch.innerHTML=(st.h?`<h3 class="ln">${st.h}</h3>`:'')+st.l.join('')+(pre?`<p class="ln pv">${st.v}</p>`:'');
 const ls=[...ch.querySelectorAll('.ln')];const first=$('#sbody').classList.contains('open')?.15:.7;
 ls.forEach((e,k)=>e.style.animationDelay=(first+k*.5).toFixed(2)+'s');
 BD.writing=!all;clearTimeout(BD.wt);if(!all)BD.wt=setTimeout(()=>{if(BD)BD.writing=false},(first+ls.length*.5+.4)*1000);
 $('#bdots').innerHTML=B.length>1?B.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join(''):'';
 const f=$('#bfoot');f.innerHTML='';
 const add=(lab,cls,fn,aria)=>{const b=document.createElement('button');b.className='btn'+(cls?' '+cls:'');b.innerHTML=lab;if(aria)b.setAttribute('aria-label',aria);b.onclick=ev=>{ev.stopPropagation();AU.unlock();fn()};f.appendChild(b);return b};
 if(!last){
  add(pre?'⏭':'Skip','alt',()=>{snd('pick');AU.hush();BD.i=B.length-1;showStep(true)},'Skip to the end');
  add(pre?'▶️':'Next ▸','',()=>{if(BD.writing){finishWrite();return}snd('pick');AU.hush();BD.i++;showStep()},'Next');
 }else{
  const o=BD.o,z=BD.z;
  if(o.start)add(pre?'▶️ <small>Play</small>':o.start.label,'',()=>{closeBoard();o.start.fn()},o.start.label);
  if(simFor(z,BD.p))add(pre?'🔬 <small>Try it</small>':'🔬 Try the simulator','alt',()=>{AU.hush();openSim(simFor(z,BD.p))},'Try the simulator');
  if(o.more)add('Tell me more','alt',()=>{closeBoard();o.more.fn()});
  if(i>0)add(pre?'🔁':'↺ Again','alt',()=>{AU.hush();BD.i=0;showStep()},'Start the scroll again');
  add(pre?'✋ <small>Not yet</small>':(o.start?'Not yet':'Close'),'alt',()=>{snd('pick');closeBoard()},'Close the scroll');
 }
 [...f.children].forEach(b=>b.classList.toggle('pb',pre));
 if(st.v)AU.speak(BD.T.id,pre?st.v:st.v,'replace');
 ch.scrollTop=0}
function closeBoard(){if(!BD&&$('#board').hidden)return;AU.hush();if(BD)clearTimeout(BD.wt);BD=null;$('#board').hidden=true;$('#board').innerHTML='';closeSim()}
function boardKey(ev){if(!BD)return false;
 if(ev.key==='Escape'){ev.preventDefault();closeBoard();return true}
 if((ev.key==='ArrowRight'||ev.key==='Enter'||ev.key===' ')&&!(ev.target&&ev.target.tagName==='BUTTON')){ev.preventDefault();if(BD.writing){finishWrite();return true}if(BD.i<BD.B.length-1){AU.hush();BD.i++;showStep()}return true}
 if(ev.key==='ArrowLeft'&&BD.i>0){ev.preventDefault();AU.hush();BD.i--;showStep(true);return true}
 return true}
