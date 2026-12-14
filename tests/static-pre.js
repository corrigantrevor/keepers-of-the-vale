// Every line the Little Keeper level can speak that random play might miss
process.env.STUBS='1';
const fs=require('fs');const {R}=require('./run.js');
const out=[];const add=(who,text,z)=>{for(const i of R('AU.items')(who,text))out.push([i.id,i.text,i.opt||0,z])};
const ORDER=R('ORDER');
R("useLevel('pre')");const ZD=R('ZD'),D=R("LVDATA.pre");
const tz={};for(const z of ORDER)tz[D.zones[z].topic]=z;
for(const t in D.qb){const z='pre:'+(tz[t]||'heart');for(const q of D.qb[t]){add('quiz',q.q,z);for(const o of [q.a,...q.w])add('quiz',[{opt:o}],z);add('quiz',q.why,z)}}
for(const z of ORDER){const d=ZD[z],id=d.t.id,zz='pre:'+z;
 for(const l of d.lesson)add(id,l,zz);for(const l of d.recap)add(id,l,zz);
 for(const l of d.f.lines)add(d.f.id,l,zz);add('sign',d.sign,zz);add('flick',d.name+'!',zz);
 for(const l of [...R('PREYES'),...R('PREOOPS')]){add(id,l,zz);add('quiz',l,zz)}
 const rounds=R(`PRE_ROUNDS.${z}()`);
 for(const r of rounds){add(id,r.say,zz);add(id,r.yes,zz);for(const o of r.opts)if(o.say)add(id,o.say,zz)}
}
add('tock',D.ending,'pre:heart');add('flick',R('ZD.heart.name')+'!','pre:heart');add('flick','Little Keeper! Tap the big green arrow to play.','pre:village');add('flick','Little Keeper! Welcome back! Tap the big green arrow to keep playing.','pre:village');
for(const n of ['Little Keeper','Grade school','High school','College'])add('quiz',n+'.','pre:village');
fs.appendFileSync(process.env.OUT,out.map(x=>JSON.stringify(x)).join('\n')+'\n');console.error('static pre items',out.length);process.exit(0);
