// Usage: node compose.js <public dir> <out dir> <width> <height> <file name>
// Needs @sparticuz/chromium and playwright-core (npm i in this folder). One size per run.
// Renders the share graphics from the game's own page: hides the UI, keeps the live world as background,
// and draws the hero, Flick and monsters with the game's sprite functions.
const c=require('@sparticuz/chromium');const {chromium}=require('playwright-core');
const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],outDir=process.argv[3];
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p=='/')p='/index.html';fs.readFile(path.join(root,p),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.end(d)})}).listen(8767,async()=>{
 const b=await chromium.launch({executablePath:await c.executablePath(),args:c.args});
 {const W=+process.argv[4],H=+process.argv[5],name=process.argv[6];
  const pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});
  pg.on('pageerror',e=>console.log('pageerror',e.message));
  await pg.goto('http://localhost:8767/',{waitUntil:'load'});await pg.waitForTimeout(1200);
  await pg.addStyleTag({content:fs.readFileSync(path.join(__dirname,'poster.css'),'utf8')});
  await pg.evaluate(()=>window.dispatchEvent(new Event('resize')));
  await pg.evaluate(fs.readFileSync(path.join(__dirname,'poster.js'),'utf8').replace('__SQ__',W===H?'true':'false'));
  await pg.waitForTimeout(900);
  await pg.screenshot({path:path.join(outDir,name)});console.log('saved',name);await pg.close();
 }
 await b.close();srv.close()});
