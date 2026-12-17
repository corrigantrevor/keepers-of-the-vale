const fs=require('fs'),vm=require('vm');const {JSDOM}=require('jsdom');
const html=fs.readFileSync('/home/user/chemrpg/shell.html','utf8').replace('/*GAME*/','');
const code=['data','world','sprites','audio','engine','minis','combat','levels','hs','col','pre','ptdata','tools','board','sims','lib','menu'].map(f=>fs.readFileSync(`/home/user/chemrpg/${f}.js`,'utf8')).join('\n');
const W0=+process.env.VWID||390,H0=+process.env.VHGT||700;
const dom=new JSDOM(html,{url:'https://x.test/',runScripts:'outside-only',pretendToBeVisual:true});
const win=dom.window;const errs=[];
win.console.error=(...a)=>{errs.push(a.map(x=>x&&x.stack||String(x)).join(' '));console.log('CONSOLE.ERROR',...a)};
const mkctx=()=>{const st={};return new Proxy(st,{get(t,k){if(k in t)return t[k];if(k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern')return()=>({addColorStop(){}});if(k==='measureText')return s=>({width:String(s).length*7});if(k==='getImageData')return()=>({data:new Uint8ClampedArray(4)});if(k==='canvas')return{width:100,height:100};return(...args)=>{for(const a of args)if(typeof a==='number'&&!isFinite(a))throw new Error('nonfinite arg to '+String(k))}},set(t,k,v){t[k]=v;return true}})};
win.HTMLCanvasElement.prototype.getContext=function(){return this._c||(this._c=mkctx())};
win.matchMedia=()=>({matches:false,addEventListener(){}});
win.HTMLElement.prototype.getBoundingClientRect=function(){return{left:0,top:0,width:W0,height:H0,right:W0,bottom:H0}};
Object.defineProperty(win.HTMLElement.prototype,'clientWidth',{get(){return W0-30}});
Object.defineProperty(win.HTMLElement.prototype,'clientHeight',{get(){return 180}});
win.HTMLElement.prototype.focus=function(){};
if(process.env.FETCHDIR){const base=process.env.FETCHDIR;win.fetch=u=>{const f=require('path').join(base,String(u).replace(/^https:\/\/x\.test\//,''));const ok=fs.existsSync(f);win.__fetched=(win.__fetched||[]).concat(String(u));return Promise.resolve({ok,status:ok?200:404,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(f,'utf8'))),arrayBuffer:()=>{const b=fs.readFileSync(f);return Promise.resolve(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}})}}
const ctx=dom.getInternalVMContext();
if(process.env.PRELOAD)vm.runInContext(process.env.PRELOAD,ctx);if(process.env.STUBS)vm.runInContext(fs.readFileSync('/home/user/testenv/stubs.js','utf8'),ctx);
if(process.env.CARRY){vm.runInContext(fs.readFileSync('/home/user/testenv/carry-stub.js','utf8'),ctx);process.on('exit',()=>{console.log('CARRY carried-over',win.__carry.length,'long lines',win.__long.length,'said',win.__said);[...new Set(win.__carry)].slice(0,6).forEach(t=>console.log('  OLD',t.slice(0,100)));[...new Set(win.__long)].slice(0,6).forEach(t=>console.log('  LONG',t.slice(0,100)))})}
if(process.env.VOLOG){vm.runInContext("window.__vo=[];window.__voLog=i=>{let z='village';try{z=zoneAt(P.x,P.y);z=(typeof VZP==='function'?VZP():(LEVEL!=='gs'?LEVEL+':':''))+z}catch(e){}window.__vo.push([i.id,i.text,i.opt||0,z])}",ctx);process.on('exit',()=>{fs.appendFileSync(process.env.VOLOG,win.__vo.map(x=>JSON.stringify(x)).join('\n')+'\n')})}
new vm.Script(code,{filename:'game.js'}).runInContext(ctx);
const R=s=>vm.runInContext(s,ctx);
module.exports={win,R,errs,dom};
if(process.env.FETCHDIR)process.on('exit',()=>{const sp=(win.__spoken||[]).filter(x=>x.t.trim());console.log('VOICECHECK clips',win.__clips||0,'device',sp.length);sp.slice(0,15).forEach(x=>console.log('  DEV',x.t))});
