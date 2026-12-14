// Enumerate every fixed line the game can speak, with the land it belongs to
process.env.STUBS='1';
const fs=require('fs'),vm=require('vm');
const {R}=require('./run.js');
const out=[];const add=(who,text,z)=>{for(const i of R('AU.items')(who,text))out.push([i.id,i.text,i.opt||0,z])};
const ORDER=R('ORDER'),ZD=R('ZD'),QB=R('QB');
const topicZone={};for(const z of ORDER)topicZone[ZD[z].topic]=z;
const quizQ=(q,z)=>{add('quiz',q.q,z);for(const o of [q.a,...q.w])add('quiz',[{opt:o}],z);add('quiz',q.why,z)};
for(const t in QB){const z=topicZone[t]||'heart';for(const q of QB[t])quizQ(q,z)}
// question objects written inside the puzzles
const src=fs.readFileSync(require('path').join(__dirname,'..','minis.js'),'utf8');
const re=/\{q:'(?:[^'\\]|\\.)*'(?:[^{}]|\{[^{}]*\})*?why:'(?:[^'\\]|\\.)*'\}/g;let m,n=0;
const zmap=['village','woods','lake','caves','ember','marsh','sky'];
const heads=[...src.matchAll(/\/\/ ---------- (\d)\./g)].map(h=>[h.index,zmap[+h[1]-1]]);
while((m=re.exec(src))){let z='village';for(const [i,zz] of heads)if(i<m.index)z=zz;try{const q=vm.runInNewContext('('+m[0]+')');quizQ(q,z);n++}catch(e){}}
console.error('puzzle questions',n);
for(const p of ['Is it:','Or:','Correct!','Not quite.','Flick shoots a spark!','Flick blasts a spark!','Ouch, the goo splats you.','Voices are on.','Tick, tock! Perfectly counted.'])add('quiz',p,'village');
for(const z of ORDER){const f=ZD[z].f;if(f)for(const l of f.lines)add(f.id,l,z)}
const EL=R('EL'),FE=R('FE'),SYMZ=R('SYMZ'),FACTS=R('FACTS');
for(const s in FACTS){const zn=SYMZ[s];const nm=s==='Fe'?FE.n:EL[zn][1];add('quiz',`${nm}, atomic number ${zn}. ${FACTS[s]}`,'satchel');add('quiz',`Atomic number ${zn} is still hidden.`,'satchel')}
for(const c of ['Argh! Lucky guess!','Bah! You’ll not beat me!','Hrmph! Again, then!','Oof! My poor goo!'])add('boss',c,'heart');
for(const c of ['Oof! Right on the nose!','Bah! Lucky!','Argh, my goo!','Hah! That one stung!'])for(const z of ORDER)add('murk',c,z);
fs.appendFileSync(require('path').join(__dirname,'..','tools','lines.jsonl'),out.map(x=>JSON.stringify(x)).join('\n')+'\n');
console.error('static items',out.length);process.exit(0);
