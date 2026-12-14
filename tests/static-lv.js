process.env.STUBS='1';
const fs=require('fs');const {R}=require('./run.js');
const out=[];const add=(who,text,z)=>{for(const i of R('AU.items')(who,text))out.push([i.id,i.text,i.opt||0,z])};
const ORDER=R('ORDER');
for(const L of ['hs','col']){
 R(`useLevel('${L}')`);const ZD=R('ZD'),D=R(`LVDATA['${L}']`);
 const tz={};for(const z of ORDER)tz[D.zones[z].topic]=z;
 for(const t in D.qb){const z=L+':'+(tz[t]||'heart');for(const q of D.qb[t]){add('quiz',q.q,z);for(const o of [q.a,...q.w])add('quiz',[{opt:o}],z);add('quiz',q.why,z)}}
 for(const z of ORDER){const d=ZD[z];for(const l of d.lesson)add(d.t.id,l,L+':'+z);for(const l of d.recap)add(d.t.id,l,L+':'+z)}
 add('tock',D.ending,L+':heart');
}
fs.appendFileSync(process.env.OUT,out.map(x=>JSON.stringify(x)).join('\n')+'\n');console.error('static lv items',out.length);process.exit(0);
