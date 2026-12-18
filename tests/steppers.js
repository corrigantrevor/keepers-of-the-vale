// Every simulator slider keeps its bar and gets − and + buttons that step one notch and stop at the ends.
const {win,R,errs}=require('./run.js');const $=s=>win.document.querySelector(s);const $$=s=>[...win.document.querySelectorAll(s)];
let fails=0,checks=0;const ok=(c,m)=>{checks++;if(!c){fails++;console.log('FAIL',m)}};
R(`useLevel('${process.env.LV||'gs'}')`);
for(const id of R('Object.keys(SIMS)')){R(`openSim('${id}')`);
 for(const row of $$('#simctl .sr')){const i=row.querySelector('input');if(!i||row.hidden)continue;const k=row.dataset.k;const o=R(`SIMS['${id}'].ctl.find(q=>q.k==='${k}')`);
  const bs=row.querySelectorAll('.sb');ok(bs.length===2,`${id}.${k}: two buttons`);if(bs.length<2)continue;const [dn,up]=bs;
  const v0=R(`SM.V['${k}']`);if(!up.disabled){up.click();const v1=R(`SM.V['${k}']`);ok(Math.abs(v1-Math.min(o.max,v0+o.st))<1e-6&&+i.value===v1,`${id}.${k}: + steps ${v0} to ${v1}`);dn.click();ok(Math.abs(R(`SM.V['${k}']`)-v0)<1e-6,`${id}.${k}: − steps back`)}
  R(`setSim('${k}',${o.max})`);ok(up.disabled&&!dn.disabled,`${id}.${k}: + is off at the top`);
  R(`setSim('${k}',${o.min})`);ok(dn.disabled&&!up.disabled,`${id}.${k}: − is off at the bottom`);
  ok(!/NaN|undefined|Infinity/.test($('#simout').textContent),`${id}.${k}: readout fine`)}
 R('closeSim(true)')}
console.log(`${process.env.LV||'gs'}: ${checks} stepper checks, ${fails} failures${errs.length?' ERRORS '+errs.join(' | '):''}`);process.exit(fails?1:0);
