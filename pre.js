// ===== Little Keeper: a picture-and-voice level for children who cannot read yet =====
// Everything is spoken. Answers are pictures, colors or counts. A wrong tap never costs anything.
const PREYES=['Yes!','Good job!','You found one!'];
const PREOOPS=['Hmm, not that one. Try again!','Oops! Try another one.','Almost! Try again.'];
const oneOf=a=>a[Math.floor(Math.random()*a.length)];
// pictures
const sw=c=>`<i class="sw" style="background:${c}"></i>`;
const COL={red:'#e53935',yellow:'#fdd835',blue:'#1e88e5',orange:'#fb8c00',green:'#43a047',purple:'#8e24aa',white:'#ffffff',pink:'#f48fb1',brown:'#8d6e63'};
const molSVG=b=>`<svg viewBox="0 0 100 100" class="mol">${b.map(([x,y,r,c])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#333" stroke-width="2.5"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.25}" fill="#fff" opacity=".6"/>`).join('')}</svg>`;
const MOL={water:[[24,66,14,'#fff'],[76,66,14,'#fff'],[50,44,22,'#e53935']],co2:[[22,50,17,'#e53935'],[78,50,17,'#e53935'],[50,50,15,'#444']],
 o2:[[34,50,19,'#e53935'],[66,50,19,'#e53935']],h2:[[38,50,15,'#fff'],[62,50,15,'#fff']]};
const jarSVG=n=>{const P=[[34,92],[50,92],[66,92],[42,78],[58,78],[34,64],[50,64],[66,64]],C=['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa','#fb8c00','#1abc9c','#f48fb1'];
 let s='<svg viewBox="0 0 100 110" class="mol"><rect x="22" y="6" width="56" height="10" rx="4" fill="#b98a4a"/><path d="M18 18h64v78a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8z" fill="#e9f6fb" stroke="#6a9aa6" stroke-width="3"/>';
 for(let i=0;i<n;i++)s+=`<circle cx="${P[i][0]}" cy="${P[i][1]}" r="7.5" fill="${C[i]}" stroke="#333" stroke-width="1.5"/>`;return s+'</svg>'};
const num=(n,ok)=>({h:`<b class="num">${n}</b><span class="dots">${'●'.repeat(n)}</span>`,w:String(n),ok});
const em=(e,w,ok,say)=>({h:`<span class="big">${e}</span>`,w,ok,say});
const rep=(e,n)=>Array(n).fill(e).join(' ');
// ---- the picture game: tap the right picture (or every right picture, when there are several)
WG.pick=rounds=>next=>{let k=0;const voice=AU.who;
 const one=()=>{if(k>=rounds.length)return next();const r=rounds[k++];const opts=r.keep?r.opts.slice():shuffle(r.opts.slice());
  const need=opts.filter(o=>o.ok).length;let got=0,lock=false;
  $('#tk').textContent=r.say;$('#mcq').innerHTML='';
  $('#lab').innerHTML=`${r.pic?`<div class="ppic">${r.pic}</div>`:''}<div class="ptiles n${opts.length}">${opts.map((o,i)=>`<button class="ptile" data-i="${i}" aria-label="${o.w}">${o.h}</button>`).join('')}</div><div class="prow"><button class="again" id="hear" aria-label="Hear it again">🔊</button></div>`;
  $('#hear').onclick=()=>{AU.unlock();AU.speak(voice,r.say,'replace')};
  const tiles=[...$('#lab').querySelectorAll('.ptile')];
  const win=()=>{lock=true;snd('win');if(r.fx){const p=$('#lab .ppic');p&&p.classList.add(r.fx)}AU.speak(voice,r.yes,'replace');
   $('#mcq').innerHTML='<button class="btn wide go" id="pgo" aria-label="Next">▶</button>';$('#pgo').onclick=()=>{AU.unlock();one()}};
  tiles.forEach(b=>b.onclick=()=>{if(lock||b.disabled)return;AU.unlock();const o=opts[+b.dataset.i];
   if(o.ok){b.disabled=true;b.classList.add('right');got++;snd('good');if(got>=need)win();else AU.speak(voice,o.say||oneOf(PREYES),'replace')}
   else{b.disabled=true;b.classList.add('wiggle','dim');snd('bad');AU.speak(voice,o.say||oneOf(PREOOPS),'replace')}});
  LABAUTO=()=>{tiles.forEach((b,i)=>{if(opts[i].ok&&!b.disabled)b.click()});const g=$('#pgo');g&&g.click()};
 };
 one()};
const pickN=(arr,n)=>shuffle(arr.slice()).slice(0,n);
// ---- float or sink, hot or cold: the same two big buttons every time
const flt=(e,name,fl)=>({say:`Here is ${name}. Will it float on top, or sink down? Tap the up arrow for float, or the down arrow for sink.`,keep:1,
 pic:`<div class="pool"><span class="obj">${e}</span></div>`,fx:fl?'up':'down',
 opts:[em('⬆️','Float',fl,fl?null:'Hmm, it is too heavy to float. Try again!'),em('⬇️','Sink',!fl,fl?'Hmm, it is light. Try again!':null)],
 yes:fl?`Yes! ${name[0].toUpperCase()+name.slice(1)} floats on top.`:`Yes! ${name[0].toUpperCase()+name.slice(1)} sinks to the bottom.`});
const hc=(e,name,hot)=>({say:`Is ${name} hot or cold?`,keep:1,pic:`<span class="big">${e}</span>`,
 opts:[em('🔥','Hot',hot),em('❄️','Cold',!hot)],yes:hot?`Yes! ${name[0].toUpperCase()+name.slice(1)} is hot.`:`Yes! ${name[0].toUpperCase()+name.slice(1)} is cold.`});
const mix=(a,b,c,wrong)=>({say:`${a[0].toUpperCase()+a.slice(1)} and ${b} go in the pot. What color do they make?`,
 pic:`<span class="mixr">${sw(COL[a])}<b>+</b>${sw(COL[b])}<b>=</b><span class="big">❓</span></span>`,
 opts:[{h:sw(COL[c]),w:c,ok:1},...wrong.map(x=>({h:sw(COL[x]),w:x}))],yes:`Yes! ${a[0].toUpperCase()+a.slice(1)} and ${b} make ${c}.`});

const PRE_ROUNDS={
 village:()=>[
  {say:'Look at my little building. Tap the one that looks just the same.',pic:molSVG(MOL.water),
   opts:[{h:molSVG(MOL.water),w:'Same',ok:1},{h:molSVG(MOL.co2),w:'Different'},{h:molSVG(MOL.o2),w:'Different'}],yes:'Yes! They match. Good eyes!'},
  {say:'How many balls are in this piece? Count them with me.',pic:molSVG(MOL.water),opts:[num(2),num(3,1),num(4)],yes:'Yes! One, two, three. Three balls.'},
  {say:'Which one is the smallest?',opts:[em('🐘','Elephant'),em('🐕','Dog'),em('🐜','Ant',1)],yes:'Yes! An ant is tiny. But atoms are even tinier than an ant!'},
  {say:'Water is made of one big red ball and two little white balls. Tap the water piece!',
   opts:[{h:molSVG(MOL.water),w:'Water',ok:1},{h:molSVG(MOL.o2),w:'Two red balls'},{h:molSVG(MOL.h2),w:'Two white balls'}],yes:'Yes! That is a tiny piece of water.'}],
 woods:()=>[
  {say:'Tap all the things that stick to the magnet. There are three!',pic:'<span class="big">🧲</span>',
   opts:[em('📎','Paper clip',1,'Click! It sticks.'),em('🔩','Bolt',1,'Click! It sticks.'),em('🧷','Safety pin',1,'Click! It sticks.'),
    em('🧸','Teddy bear',0,'No, a teddy bear will not stick. Try again!'),em('🍎','Apple',0,'No, an apple will not stick. Try again!'),em('🧦','Sock',0,'No, a sock will not stick. Try again!')],
   yes:'You found them all! The magnet pulls on these metal things.'},
  {say:'Which one is made of wood?',opts:[em('🪵','Log',1),em('🧦','Sock'),em('🪙','Coin')],yes:'Yes! Wood comes from trees.'},
  {say:'Which one is soft and squishy?',opts:[em('🧸','Teddy bear',1),em('🪨','Rock'),em('🔨','Hammer')],yes:'Yes! A teddy bear is soft.'},
  {say:'Which one is shiny metal?',opts:[em('🔑','Key',1),em('🧸','Teddy bear'),em('🪵','Log')],yes:'Yes! A key is made of metal.'}],
 lake:()=>[
  {say:'Which one is ice?',opts:[em('🧊','Ice',1),em('💧','Water'),em('☁️','Steam')],yes:'Yes! Ice is hard and cold. Ice is a solid.'},
  {say:'Which one can you pour into a cup?',opts:[em('💧','Water',1),em('🧊','Ice'),em('🪨','Rock')],yes:'Yes! Water is a liquid. You can pour it.'},
  {say:'The ice cube sits in the hot sun. What happens?',pic:'<span class="big">🧊 ☀️</span>',opts:[em('💧','It melts',1),em('🧊','It stays the same'),em('⛄','It makes a snowman')],yes:'Yes! The ice melts into water.'},
  {say:'We heat water in a pot until it is very hot. What comes out?',pic:'<span class="big">💧 🔥</span>',opts:[em('☁️','Steam',1),em('🧊','Ice'),em('🪨','Rock')],yes:'Yes! Hot water turns into steam. Steam is a gas.'},
  {say:'We put water in the freezer. What do we get?',pic:'<span class="big">💧 ❄️</span>',opts:[em('🧊','Ice',1),em('☁️','Steam'),em('🔥','Fire')],yes:'Yes! Very cold water freezes into ice.'}],
 caves:()=>[flt('🦆','a rubber duck',1),flt('🪨','a rock',0),flt('🪵','a piece of wood',1),flt('🔑','a key',0),flt('🍎','an apple',1),flt('🪙','a coin',0)],
 ember:()=>[hc('☕','hot cocoa',1),hc('🍦','ice cream',0),hc('☀️','the sun',1),hc('⛄','a snowman',0),hc('🍲','soup on the stove',1),hc('🧊','an ice cube',0),
  {say:'Now a magic trick! We pour vinegar on baking soda. What happens?',pic:'<span class="big">🧪 🥄</span>',
   opts:[em('🫧','Bubbles',1),em('🧊','Ice'),em('💤','Nothing')],yes:'Yes! Fizz, fizz! It makes lots of bubbles. That is a chemical reaction!'}],
 marsh:()=>[mix('red','yellow','orange',['green','purple']),mix('blue','yellow','green',['orange','pink']),mix('red','blue','purple',['green','orange']),mix('red','white','pink',['blue','brown']),
  {say:'Purple cabbage juice is a magic color changer. We add sour lemon juice. What color does it turn?',pic:`<span class="mixr">${sw(COL.purple)}<b>+</b><span class="big">🍋</span></span>`,
   opts:[{h:sw(COL.pink),w:'pink',ok:1},{h:sw(COL.blue),w:'blue'},{h:sw(COL.brown),w:'brown'}],yes:'Yes! Sour lemon turns the cabbage juice pink.'},
  {say:'You find a bottle of potion on the table. What should you do?',keep:1,
   opts:[em('🙋','Ask a grown-up',1),em('👅','Taste it',0,'No! Never taste it. Always ask a grown-up first.')],yes:'Yes! Always ask a grown-up first.'}],
 sky:()=>[
  {say:'How many stars? Count them with me.',pic:`<span class="big">${rep('⭐',3)}</span>`,opts:[num(2),num(3,1),num(4)],yes:'Yes! Three stars.'},
  {say:'Which jar has more marbles?',opts:[{h:jarSVG(5),w:'Five marbles',ok:1},{h:jarSVG(2),w:'Two marbles'}],yes:'Yes! That jar has more marbles.'},
  {say:'How many moons? Count them with me.',pic:`<span class="big">${rep('🌙',2)}</span>`,opts:[num(1),num(2,1),num(3)],yes:'Yes! Two moons.'},
  {say:'Which plate has fewer cookies?',opts:[{h:`<span class="pile">${rep('🍪',4)}</span>`,w:'Four cookies'},{h:'<span class="pile">🍪</span>',w:'One cookie',ok:1}],yes:'Yes! That plate has just one cookie. That is fewer.'},
  {say:'How many planets? Count them with me.',pic:`<span class="big">${rep('🪐',5)}</span>`,opts:[num(4),num(5,1),num(6)],yes:'Yes! Five planets. Great counting!'}]
};
const PRE_PICK={caves:r=>pickN(r,5),ember:r=>[...pickN(r.slice(0,6),4),r[6]]};
const LN=(...a)=>a;
LVDATA.pre={ending:'Hooray for you, little Keeper! You learned about tiny atoms, sorting, ice and water, floating and sinking, hot and cold, mixing colors, and counting. You are a real scientist!',
zones:{
village:{title:'Tiny Pieces',topic:'pre_atom',chal:'Building game',
 lesson:LN('Hello, little Keeper! I am Oona. I build things with tiny pieces.','Everything is made of tiny, tiny pieces. They are called atoms. They are much too small to see!','Atoms stick together like building blocks. Let us play my building game. Tap the green arrow!'),
 recap:LN('Everything is made of tiny pieces called atoms.','Atoms are too small to see.','Atoms stick together like blocks.'),
 flines:LN('Hello! I bake bread. Little bubbles make my bread puff up!','Oona is in the middle of the village. Go say hello!'),sign:'Hearthmoor Village! This path goes to the Whispering Woods.'},
woods:{title:'Sorting',topic:'pre_sort',chal:'Magnet game',
 lesson:LN('Hello! I am Rowan. I love to sort things into groups.','Some things are made of metal. Metal is shiny and hard. A magnet can pull on some metal things.','Wood comes from trees. Cloth is soft, like your socks. Let us play my magnet game. Tap the green arrow!'),
 recap:LN('We can sort things into groups.','A magnet pulls on some metal things, like paper clips.','Wood comes from trees. Cloth is soft.'),
 flines:LN('Trees are made of wood. Wood comes from trees!','Look for sparkly stones on the ground. Walk over them to pick them up!'),sign:'Whispering Woods! This path goes to Frostfall Lake.'},
lake:{title:'Ice and Water',topic:'pre_state',chal:'Melting game',
 lesson:LN('Ahoy, little Keeper! I am Tull. Water can change!','When water gets very cold, it freezes into hard ice. Ice is a solid.','When ice gets warm, it melts into water you can pour. Water is a liquid.','When water gets very hot, it turns into steam, like a little cloud. Steam is a gas. Tap the green arrow to play!'),
 recap:LN('Ice is a solid. It is hard and keeps its shape.','Water is a liquid. You can pour it.','Steam is a gas. It floats away like a cloud.'),
 flines:LN('I skate on the ice. Ice is frozen water!','Tull is by the water. He knows all about ice.'),sign:'Frostfall Lake! This path goes to the Glimmer Caves.'},
caves:{title:'Float or Sink',topic:'pre_float',chal:'Splash game',
 lesson:LN('Hello! I am Ziva. My cave has a big pool of water.','Some things float on top of the water, like a duck. Some things sink to the bottom, like a rock.','Let us drop things in the water and watch. Tap the green arrow to play!'),
 recap:LN('Some things float on top of water.','Some things sink to the bottom.','A rock sinks. Wood floats.'),
 flines:LN('Splash! I like to drop things in the water and see if they float.','Ziva is deeper in the cave.'),sign:'Glimmer Caves! This path goes up to Ember Peak.'},
ember:{title:'Hot and Cold',topic:'pre_hot',chal:'Hot or cold game',
 lesson:LN('Ho there! I am Brann. My fire is very, very hot!','Fire and the sun are hot. Ice and snow are cold. Never touch something hot. Ask a grown-up first!','Heat can change things. It melts ice and cooks food. Tap the green arrow to play hot or cold!'),
 recap:LN('Fire and the sun are hot. Ice and snow are cold.','Never touch something hot. Ask a grown-up.','Heat melts ice and cooks food.'),
 flines:LN('Brann’s fire is hot! Never touch it.','Brann is by the big fire.'),sign:'Ember Peak! This path goes to Bitterbog Marsh.'},
marsh:{title:'Mixing Colors',topic:'pre_color',chal:'Potion game',
 lesson:LN('Hello, little one! I am Wren. I mix colors in my potion pots.','When you mix two colors together, you get a brand new color!','My potions are for looking, not for tasting. Never taste anything without a grown-up. Tap the green arrow to mix!'),
 recap:LN('Mixing two colors makes a new color.','Red and yellow make orange. Blue and yellow make green. Red and blue make purple.','Never taste a potion. Ask a grown-up.'),
 flines:LN('Wren mixes pretty colors in her pots.','Remember, never taste a potion!'),sign:'Bitterbog Marsh! This path goes up to the Sky Archive.'},
sky:{title:'Counting',topic:'pre_count',chal:'Counting game',
 lesson:LN('Hello, little Keeper. I am Tock. I count everything in the sky!','Scientists count things. Counting tells us how many.','Let us count stars and find which one has more. Tap the green arrow to play!'),
 recap:LN('Counting tells us how many.','More means a bigger number. Fewer means a smaller number.'),
 flines:LN('I count the stars every night. One, two, three!','After the last gate, go find the Muddle.'),sign:'Sky Archive! The cloud bridge goes to the Heart of the Vale.'}},
qb:{
 pre_atom:[{q:'Which one is the tiniest?',a:'🐜 Ant',w:['🐘 Elephant','🐕 Dog'],why:'An ant is tiny. Atoms are even tinier!'},
  {q:'Atoms stick together like what?',a:'🧱 Blocks',w:['💧 Rain','🎵 Music'],why:'Atoms stick together like building blocks.'},
  {q:'Can you see one atom with just your eyes?',a:'🙈 No, too tiny',w:['👀 Yes, easily'],why:'Atoms are much too small to see.'},
  {q:'What is everything made of?',a:'⚛️ Tiny atoms',w:['🍬 Candy','🎈 Balloons'],why:'Everything is made of tiny atoms.'}],
 pre_sort:[{q:'Which one sticks to a magnet?',a:'📎 Paper clip',w:['🧸 Teddy bear','🍎 Apple'],why:'A paper clip is metal, so the magnet pulls it.'},
  {q:'Which one is made of wood?',a:'🪵 Log',w:['🧦 Sock','🔑 Key'],why:'Wood comes from trees.'},
  {q:'Which one is soft?',a:'🧸 Teddy bear',w:['🪨 Rock','🔨 Hammer'],why:'A teddy bear is soft and squishy.'},
  {q:'Which one is metal?',a:'🔑 Key',w:['🧦 Sock','🍌 Banana'],why:'A key is shiny metal.'}],
 pre_state:[{q:'Tap the ice.',a:'🧊 Ice',w:['💧 Water','☁️ Steam'],why:'Ice is hard and cold.'},
  {q:'What happens to ice in the hot sun?',a:'💧 It melts',w:['🧊 Nothing','🔥 It burns'],why:'Ice melts into water.'},
  {q:'Which one can you pour?',a:'💧 Water',w:['🧊 Ice','🪨 Rock'],why:'Water is a liquid. You can pour it.'},
  {q:'Very hot water turns into what?',a:'☁️ Steam',w:['🧊 Ice','🪨 Rock'],why:'Hot water turns into steam.'}],
 pre_float:[{q:'What does a rubber duck do in water?',a:'⬆️ Float',w:['⬇️ Sink'],why:'A rubber duck floats on top.'},
  {q:'What does a rock do in water?',a:'⬇️ Sink',w:['⬆️ Float'],why:'A rock sinks to the bottom.'},
  {q:'Which one floats?',a:'🪵 Wood',w:['🪨 Rock','🔑 Key'],why:'Wood floats on water.'},
  {q:'Which one sinks?',a:'🪙 Coin',w:['🦆 Duck','🍎 Apple'],why:'A coin sinks to the bottom.'}],
 pre_hot:[{q:'Which one is hot?',a:'🔥 Fire',w:['🧊 Ice','⛄ Snowman'],why:'Fire is very hot.'},
  {q:'Which one is cold?',a:'🍦 Ice cream',w:['☕ Hot cocoa','☀️ Sun'],why:'Ice cream is cold.'},
  {q:'Something is very hot. What do you do?',a:'🙋 Ask a grown-up',w:['✋ Touch it'],why:'Never touch something hot. Ask a grown-up.'},
  {q:'Vinegar and baking soda make what?',a:'🫧 Bubbles',w:['🧊 Ice','🌈 A rainbow'],why:'Fizz! They make lots of bubbles.'}],
 pre_color:[{q:'Red and yellow make what color?',a:'🟠 Orange',w:['🟢 Green','🟣 Purple'],why:'Red and yellow make orange.'},
  {q:'Blue and yellow make what color?',a:'🟢 Green',w:['🟠 Orange','🟤 Brown'],why:'Blue and yellow make green.'},
  {q:'Red and blue make what color?',a:'🟣 Purple',w:['🟢 Green','🟡 Yellow'],why:'Red and blue make purple.'},
  {q:'Can you taste a potion?',a:'🙅 No, ask a grown-up',w:['👅 Yes, yum'],why:'Never taste a potion. Ask a grown-up.'}],
 pre_count:[{q:'How many stars? ⭐ ⭐ ⭐',a:'3',w:['2','5'],why:'One, two, three. Three stars!'},
  {q:'Which one has more cookies?',a:'🍪🍪🍪🍪 Four cookies',w:['🍪 One cookie'],why:'Four cookies is more than one.'},
  {q:'How many moons? 🌙 🌙',a:'2',w:['1','4'],why:'One, two. Two moons!'},
  {q:'Which one has fewer apples?',a:'🍎 One apple',w:['🍎🍎🍎 Three apples'],why:'Just one apple. That is fewer.'}]}};
for(const z in LVDATA.pre.zones){const d=LVDATA.pre.zones[z];d.lab=()=>[WG.pick(PRE_PICK[z]?PRE_PICK[z](PRE_ROUNDS[z]()):PRE_ROUNDS[z]())]}

// ---- spoken dialogs for Little Keeper
const preIntro=()=>[flick('Hi there! I am Flick, a little fire lizard.'),...preHelp(),flick('Let us go! The yellow arrow points to Oona.')];
const preHelp=()=>[flick('We are going on a big adventure! Tap the ground, and you walk there.'),flick('Tap a friend to say hello. Follow the yellow arrow to find your next friend.')];
function preTeacher(z){
 const d=ZD[z],tp=(text,ch)=>who(d.t.id,d.t.name,text,ch);S.hearts=maxH();save();
 const start={label:'▶️ Play',fn:()=>startMini(z)};
 if(S.done[z])return say([tp('You did it! Do you want to play my game again?',[{label:'🔁 Play again',fn:()=>startMini(z,true)},{label:'👋 Bye'}])]);
 if(!S.talked[z]){S.talked[z]=1;save();const pages=d.lesson.map(t=>tp(t));pages[pages.length-1].choices=[start,{label:'✋ Not yet'}];return say(pages)}
 say([tp('Do you want to play my game? Tap the green arrow!',[start,{label:'👂 Hear it again',fn:()=>{S.talked[z]=0;teacherTalk(z)}},{label:'✋ Not yet'}])]);
}
function preGate(e){
 const d=ZD[e.zone];
 if(!S.done[e.zone])return say([who('murk','Murkling','Hee hee! You cannot pass yet!'),flick(`Let us play ${d.t.name}’s game first. Follow the yellow arrow!`)]);
 say([who('murk','Murkling','Hee hee! Answer my picture riddles, and I will let you pass!',[{label:'⚔️ Go',fn:()=>battle({topic:d.topic,hp:3,name:'Murkling',col:'#6d5a8a',onWin:()=>{S.gates[e.zone]=true;save();say([flick('Pop! The goo monster is gone. The road is open!')],()=>gainXP(30))}})},{label:'✋ Not yet'}])]);
}
function preBoss(){
 if(S.won)return say([who('sign','The Great Table','The magic table is glowing again. You did it!')]);
 S.hearts=maxH();save();
 say([who('boss','The Muddle','I am the Muddle! I love making big messes. Can you answer my riddles?'),
  flick('You can do it! I will help you.',[{label:'⚔️ Go',fn:()=>battle({topic:'all',hp:5,name:'The Muddle',col:'#4b3a6a',boss:true,onWin:winGame})},{label:'✋ Not yet'}])]);
}
function preFinish(z,replay){
 closeModal();snd('win');const d=ZD[z];
 if(replay){S.hearts=maxH();save();return say([who(d.t.id,d.t.name,'Great playing! You are so smart.')])}
 S.done[z]=true;S.hearts=maxH();save();updHUD();
 say([who(d.t.id,d.t.name,'Hooray! You get a shining Keystone!'),
  flick(`Keystone ${ORDER.filter(k=>S.done[k]).length} of 7! A goo monster is on the road. Follow the yellow arrow to find it.`)],()=>gainXP(50));
}
function preWin(n){
 say([who('boss','The Muddle','Oh no! Everything is so clear! I am fizzling away!'),
  flick('You did it! You saved the Vale!'),who('tock','Archivist Tock',LVDATA.pre.ending)],
  ()=>{openModal('You saved the Vale!','Hooray!',`<div class="end"><div class="big" style="font-size:72px">🎉🏆🎉</div><div class="task" id="tk">You saved the Vale! You can keep exploring and find more sparkly stones.</div><button class="btn wide go" id="kex" aria-label="Keep exploring">▶</button></div>`,'#c79a2a',false);
   $('#kex').onclick=()=>{closeModal();updHUD()}});
}
const preOpt=x=>LEVEL==='pre'?String(x).replace(/^([^\sA-Za-z0-9]+) /,'<span class="em">$1</span> '):x;
