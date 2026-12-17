// ===== World generation =====
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const ZW=16,ZH=14,W=48,H=42;
const GRID=[['caves','ember','marsh'],['lake','heart','sky'],['woods','village','sea']];
const zoneAt=(x,y)=>(GRID[Math.floor(y/ZH)]||[])[Math.floor(x/ZW)];
const ZORG={};GRID.forEach((r,gr)=>r.forEach((z,gc)=>ZORG[z]=[gc*ZW,gr*ZH]));
const TG=0,TP=1,TW=2,TA=3,TB=4,TH=5;
const map=new Uint8Array(W*H),bdir=new Uint8Array(W*H);
const at=(x,y)=>(x<0||y<0||x>=W||y>=H)?TW:map[y*W+x];
const setT=(x,y,v)=>{if(x>=0&&y>=0&&x<W&&y<H)map[y*W+x]=v};
const LINKS=[
 {from:'village',to:'woods',a:[16,35],b:[15,35],dir:'west'},
 {from:'woods',to:'lake',a:[8,28],b:[8,27],dir:'north'},
 {from:'lake',to:'caves',a:[8,14],b:[8,13],dir:'north'},
 {from:'caves',to:'ember',a:[15,7],b:[16,7],dir:'east'},
 {from:'ember',to:'marsh',a:[31,7],b:[32,7],dir:'east'},
 {from:'marsh',to:'sky',a:[40,13],b:[40,14],dir:'south'},
 {from:'sky',to:'heart',a:[32,21],b:[31,21],dir:'west'}];
const HUB={};
let ents=[],houses=[],START=[24,36];
function genWorld(){
 const R=mulberry32(20261214);
 map.fill(TG);bdir.fill(0);ents=[];houses=[];
 const ell=(cx,cy,rx,ry,v)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(d<=1&&zoneAt(x,y)===zoneAt(Math.round(cx),Math.round(cy)))setT(x,y,v)}};
 for(const z in ZORG){
  const [x0,y0]=ZORG[z];
  HUB[z]=[x0+8,y0+7];
  for(let y=y0;y<y0+ZH;y++)for(let x=x0;x<x0+ZW;x++){
   if(z==='sea'){setT(x,y,TA);continue}
   if(x===x0||y===y0||x===x0+ZW-1||y===y0+ZH-1)setT(x,y,TW);
  }
 }
 HUB.lake=[8,25];HUB.heart=[24,21];HUB.village=[24,34];
 // features
 const [lx,ly]=ZORG.lake;ell(lx+8,ly+5.5,5.6,3.4,TA);
 const [ex,ey]=ZORG.ember;ell(ex+4.5,ey+3.8,2.8,1.9,TA);ell(ex+11,ey+10.3,3,1.8,TA);ell(ex+3.5,ey+10.5,1.6,1.3,TA);
 const [mx,my]=ZORG.marsh;ell(mx+4,my+4,2.6,2,TA);ell(mx+11.5,my+3.5,2.2,1.6,TA);ell(mx+10.5,my+10,3,1.8,TA);ell(mx+3.5,my+10.5,2,1.5,TA);
 const [sx,sy]=ZORG.sky;ell(sx+3,sy+3,2.2,1.8,TA);ell(sx+12.5,sy+3.5,2,1.7,TA);ell(sx+12,sy+10.5,2.4,1.7,TA);ell(sx+3.5,sy+11,2,1.4,TA);
 const [hx,hy]=ZORG.heart;ell(hx+3,hy+3,2,1.6,TA);ell(hx+13,hy+3,2,1.6,TA);ell(hx+3,hy+11,2,1.6,TA);ell(hx+13,hy+11,2,1.6,TA);
 for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;setT(Math.round(24+Math.cos(a)*4),Math.round(21+Math.sin(a)*3.4),TW)}
 const [cx,cy]=ZORG.caves;[[4,4],[12,3],[4,10],[12,10],[8,3]].forEach(([a,b])=>{ell(cx+a,cy+b,1.4,1.1,TW)});
 const [wx,wy]=ZORG.woods;[[4,4],[12,4],[4,10],[12,10]].forEach(([a,b])=>{ell(wx+a,wy+b,2,1.6,TW)});
 // village houses (2x2)
 const [vx,vy]=ZORG.village;
 [[2,2,'#c94f3d'],[12,2,'#2f7f9e'],[2,9,'#4f8a3c'],[12,9,'#8a5bb8'],[7,1,'#d98a2b']].forEach(([a,b,col])=>{
  const X=vx+a,Y=vy+b;houses.push({x:X,y:Y,col,tool:col==='#d98a2b'});for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)setT(X+dx,Y+dy,TH)});
 // openings
 for(const L of LINKS){setT(...L.a,TP);setT(...L.b,TP)}
 // carve paths
 const carve=(p,q)=>{let [x,y]=p;const [tx,ty]=q;const hfirst=R()<.5;
  const mark=(d)=>{const t=at(x,y);if(t===TA||t===TB){setT(x,y,TB);bdir[y*W+x]=d}else if(t!==TH)setT(x,y,TP)};
  mark(1);
  const stepX=()=>{while(x!==tx){x+=Math.sign(tx-x);mark(1)}},stepY=()=>{while(y!==ty){y+=Math.sign(ty-y);mark(2)}};
  if(hfirst){stepX();stepY()}else{stepY();stepX()}};
 for(const L of LINKS){
  const inA=[2*L.a[0]-L.b[0],2*L.a[1]-L.b[1]],inB=[2*L.b[0]-L.a[0],2*L.b[1]-L.a[1]];
  carve(inA,HUB[L.from]);carve(inB,HUB[L.to]);
  const dA=L.a[0]!==L.b[0]?1:2;bdir[L.a[1]*W+L.a[0]]=dA;bdir[L.b[1]*W+L.b[0]]=dA;
 }
 // village: path to houses' doors
 houses.forEach(h=>carve([h.x+1,h.y+2],HUB.village));
 const isPath=(x,y)=>{const t=at(x,y);return t===TP||t===TB};
 const nearPath=(x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(isPath(x+dx,y+dy))return true;return false};
 // scatter walls
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const z=zoneAt(x,y);if(z==='sea'||z==='heart')continue;if(at(x,y)!==TG||nearPath(x,y))continue;
  const [x0,y0]=ZORG[z];const dh=Math.abs(x-HUB[z][0])+Math.abs(y-HUB[z][1]);if(dh<3)continue;
  if(R()<(z==='woods'?.16:.08))setT(x,y,TW)}
 // entities
 const occupied=new Set();const key=(x,y)=>x+','+y;
 const free=(x,y)=>at(x,y)===TG&&!occupied.has(key(x,y));
 const place=(z,list,o)=>{const [hx2,hy2]=HUB[z];for(const [dx,dy] of list){const x=hx2+dx,y=hy2+dy;const t=at(x,y);if((t===TG||t===TW)&&!occupied.has(key(x,y))&&zoneAt(x,y)===z&&x%ZW&&y%ZH&&x%ZW!==ZW-1&&y%ZH!==ZH-1){setT(x,y,TG);occupied.add(key(x,y));o.x=x;o.y=y;ents.push(o);return o}}return null};
 const TOFF=[[-1,-1],[1,-1],[-1,1],[1,1],[-2,-1],[2,-1],[-2,1],[2,1],[-2,0],[2,0],[0,-2],[0,2]];
 const FOFF=[[3,2],[-3,2],[3,-2],[-3,-2],[2,3],[-2,3],[4,1],[-4,1],[3,0],[-3,0]];
 for(const z of ORDER){
  const d=ZD[z];
  place(z,TOFF,{type:'npc',role:'teacher',zone:z,id:d.t.id,name:d.t.name});
  place(z,FOFF,{type:'npc',role:'folk',zone:z,id:d.f.id,name:d.f.name});
 }
 // the Tinker's Workshop (orange house): tapping any of its four tiles opens it
 houses.filter(h=>h.tool).forEach(h=>{for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)ents.push({type:'tools',zone:'village',x:h.x+dx,y:h.y+dy})});
 // well in village
 place('village',[[-2,-2],[2,-2],[-3,-1]],{type:'well',zone:'village'});
 // signs at each zone's entrance
 for(const L of LINKS){if(L.to==='heart')continue;
  const inB=[2*L.b[0]-L.a[0],2*L.b[1]-L.a[1]];const perp=L.a[0]!==L.b[0]?[[0,-1],[0,1]]:[[-1,0],[1,0]];
  for(const [px,py] of perp){const x=inB[0]+px,y=inB[1]+py;if((at(x,y)===TG||at(x,y)===TW)&&!occupied.has(key(x,y))){setT(x,y,TG);occupied.add(key(x,y));ents.push({type:'sign',zone:L.to,x,y});break}}}
 {const [vx2,vy2]=HUB.village;ents.push({type:'sign',zone:'village',x:vx2+2,y:vy2+1});setT(vx2+2,vy2+1,TG);occupied.add(key(vx2+2,vy2+1))}
 // gates
 for(const L of LINKS)ents.push({type:'gate',zone:L.from,x:L.a[0],y:L.a[1],to:L.to,dir:L.dir});
 // boss
 ents.push({type:'boss',zone:'heart',x:24,y:21});setT(24,21,TG);occupied.add(key(24,21));
 START=[HUB.village[0],HUB.village[1]+1];occupied.add(key(...START));
 // reachability (gates passable)
 const seen=new Uint8Array(W*H);const q=[START];seen[START[1]*W+START[0]]=1;
 const entAtG=(x,y)=>ents.find(e=>e.x===x&&e.y===y&&e.type!=='gate');
 while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||seen[ny*W+nx])continue;const t=at(nx,ny);if(t===TW||t===TA||t===TH)continue;if(entAtG(nx,ny))continue;seen[ny*W+nx]=1;q.push([nx,ny])}}
 // chests and shards on reachable ground away from paths
 for(const z of ORDER){
  const [x0,y0]=ZORG[z];const cand=[];
  for(let y=y0+1;y<y0+ZH-1;y++)for(let x=x0+1;x<x0+ZW-1;x++){if(!seen[y*W+x]||!free(x,y)||nearPath(x,y))continue;
   let open=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const t=at(x+dx,y+dy);if(t===TG||t===TP||t===TB)open++}
   if(open<2)continue;cand.push([x,y])}
  for(let i=cand.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]]}
  const picked=[];const far=(p)=>picked.every(o=>Math.abs(o[0]-p[0])+Math.abs(o[1]-p[1])>=4);
  for(const p of cand){if(picked.length>=4)break;if(far(p))picked.push(p)}
  if(picked.length<4){for(const p of cand){if(picked.length>=4)break;if(!picked.includes(p))picked.push(p)}}
  picked.forEach((p,i)=>{occupied.add(key(...p));if(i===0)ents.push({type:'chest',zone:z,x:p[0],y:p[1]});else ents.push({type:'shard',zone:z,x:p[0],y:p[1],el:ZD[z].shards[i-1]})});
 }
 return seen;
}

// ===== Art =====
const PAL={
 village:{g:'#8fd066',g2:'#7cc057',p:'#e0c186',p2:'#c9a86a',wall:'tree',liq:'water',lf:'#3e9a48',lf2:'#5fbf57',lf3:'#8fe07a'},
 woods:{g:'#5f9d4c',g2:'#518d40',p:'#b58f5c',p2:'#9a7748',wall:'oak',liq:'water',lf:'#24603a',lf2:'#347f45',lf3:'#58a95a'},
 lake:{g:'#eef5f9',g2:'#dbe9f1',p:'#c3d6e3',p2:'#a9c1d2',wall:'pine',liq:'water'},
 caves:{g:'#5e507c',g2:'#53466f',p:'#8a7b9e',p2:'#786a8d',wall:'crystal',liq:'water'},
 ember:{g:'#4d3b37',g2:'#41322f',p:'#76615a',p2:'#64504a',wall:'boulder',liq:'lava'},
 marsh:{g:'#7f8d48',g2:'#717f3f',p:'#80683f',p2:'#6c5634',wall:'deadtree',liq:'bog'},
 sky:{g:'#efe7d4',g2:'#e2d8c1',p:'#d2c4a3',p2:'#c0b18f',wall:'cloud',liq:'void'},
 heart:{g:'#f3eef7',g2:'#e6def0',p:'#ecd9a3',p2:'#dcc68a',wall:'column',liq:'void'},
 sea:{g:'#3b8fd0',liq:'sea'}};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
const elp=(c,x,y,rx,ry)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fill()};
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()};
function liquidArt(c,s,kind,mask,x,y){
 const g=c.createLinearGradient(0,0,s,s);
 const cols={water:['#4fb3e8','#2f86c8'],sea:['#3d9ad9','#2468b0'],lava:['#ffb02e','#f0521a'],bog:['#5e6e33','#3f4b22'],void:['#bfe4ff','#8cc8f5']}[kind];
 g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);c.fillStyle=g;c.fillRect(0,0,s,s);
 const v=hash(x,y);
 if(kind==='water'||kind==='sea'){c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=s*.04;c.beginPath();c.arc(s*(.3+v*.4),s*(.4+v*.2),s*.12,Math.PI*1.1,Math.PI*1.9);c.stroke();if(v>.5){c.beginPath();c.arc(s*.7,s*.75,s*.08,Math.PI*1.1,Math.PI*1.9);c.stroke()}}
 if(kind==='lava'){c.fillStyle='rgba(90,20,0,.45)';elp(c,s*(.3+v*.3),s*(.35+v*.3),s*.18,s*.1);c.fillStyle='rgba(255,240,150,.7)';circ(c,s*(.7-v*.3),s*(.6+v*.2),s*.05)}
 if(kind==='bog'){c.fillStyle='rgba(180,200,120,.5)';circ(c,s*(.25+v*.5),s*(.3+v*.4),s*.05);circ(c,s*(.6),s*(.2+v*.2),s*.03);if(v>.6){c.fillStyle='#4f8a3a';elp(c,s*.35,s*.7,s*.16,s*.1);c.fillStyle='#e8a6c8';circ(c,s*.4,s*.68,s*.04)}}
 if(kind==='void'){c.fillStyle='rgba(255,255,255,.85)';if(v>.4){circ(c,s*.3,s*.6,s*.1);circ(c,s*.42,s*.55,s*.13);circ(c,s*.55,s*.62,s*.09)}}
 // edges where land
 const edge={water:'rgba(255,255,255,.55)',sea:'rgba(255,255,255,.5)',lava:'#2a1a16',bog:'#4a3e24',void:'#a0765a'}[kind];
 c.fillStyle=edge;const e=s*.09;
 if(mask&1){if(kind==='void'){c.fillStyle='#8b6446';c.fillRect(0,0,s,s*.32);c.fillStyle='#6d4b33';c.fillRect(0,s*.22,s,s*.1);c.fillStyle=edge}else c.fillRect(0,0,s,e)}
 if(mask&2)c.fillRect(s-e,0,e,s);if(mask&4)c.fillRect(0,s-e,s,e);if(mask&8)c.fillRect(0,0,e,s);
}
function groundArt(c,s,z,x,y,path){
 const P=PAL[z];const v=hash(x,y),v2=hash(y+7,x+3);
 c.fillStyle=path?P.p:P.g;c.fillRect(0,0,s,s);
 if(path){c.fillStyle=P.p2;circ(c,s*(.2+v*.6),s*(.3+v2*.5),s*.05);circ(c,s*(.7-v2*.4),s*(.7-v*.3),s*.035);
  if(z==='sky'||z==='heart'){c.strokeStyle='rgba(0,0,0,.08)';c.lineWidth=1;c.strokeRect(.5,.5,s-1,s-1)}
  return}
 c.fillStyle=P.g2;
 if(z==='sky'||z==='heart'){c.strokeStyle='rgba(120,100,70,.12)';c.lineWidth=1;c.strokeRect(.5,.5,s-1,s-1);if(z==='heart'&&v>.8){c.fillStyle='#e6c96a';circ(c,s/2,s/2,s*.05)}return}
 if(v<.5){c.beginPath();c.ellipse(s*(.2+v2*.6),s*(.25+v*.6),s*.18,s*.1,0,0,7);c.fill()}
 const d=hash(x*3+1,y*5+2);
 if(z==='village'&&d>.72){const col=['#ffffff','#ff7aa8','#ffd447','#b48cff'][Math.floor(d*40)%4];for(let i=0;i<3;i++){const px=s*(.25+i*.22),py=s*(.55+((i*7+x)%3)*.1);c.fillStyle='#3e8a3a';c.fillRect(px-.5,py,1.4,s*.1);c.fillStyle=col;circ(c,px,py,s*.055);c.fillStyle='#ffe07a';circ(c,px,py,s*.02)}}
 else if(z==='woods'&&d>.78){c.fillStyle='#f1e6d2';c.fillRect(s*.47,s*.55,s*.07,s*.14);c.fillStyle='#d8443a';c.beginPath();c.ellipse(s*.5,s*.55,s*.13,s*.08,0,Math.PI,0);c.fill();c.fillStyle='#fff';circ(c,s*.46,s*.51,s*.02);circ(c,s*.54,s*.52,s*.02)}
 else if(z==='lake'&&d>.7){c.fillStyle='#ffffff';circ(c,s*.3,s*.4,s*.025);circ(c,s*.7,s*.65,s*.02);c.fillStyle='#9aa9b5';elp(c,s*.55,s*.75,s*.1,s*.06)}
 else if(z==='caves'&&d>.72){c.fillStyle='#8ff3ff';c.beginPath();c.moveTo(s*.5,s*.45);c.lineTo(s*.56,s*.7);c.lineTo(s*.44,s*.7);c.fill();c.fillStyle='#d2a8ff';c.beginPath();c.moveTo(s*.62,s*.55);c.lineTo(s*.67,s*.72);c.lineTo(s*.57,s*.72);c.fill()}
 else if(z==='ember'&&d>.6){c.strokeStyle='rgba(255,120,40,.7)';c.lineWidth=s*.03;c.beginPath();c.moveTo(s*.2,s*.3);c.lineTo(s*.4,s*.45);c.lineTo(s*.35,s*.6);c.moveTo(s*.4,s*.45);c.lineTo(s*.6,s*.5);c.stroke()}
 else if(z==='marsh'&&d>.66){c.strokeStyle='#4f5f2a';c.lineWidth=s*.03;c.beginPath();for(let i=0;i<4;i++){c.moveTo(s*(.35+i*.08),s*.8);c.lineTo(s*(.3+i*.1),s*(.45+(i%2)*.1))}c.stroke();c.fillStyle='#6b4a2a';elp(c,s*.38,s*.47,s*.025,s*.07)}
}
function wallArt(c,s,z,x,y){
 const P=PAL[z];const v=hash(x,y);
 groundArt(c,s,z,x,y,false);
 const sh=(cx,cy,rx,ry)=>{c.fillStyle='rgba(0,0,0,.22)';elp(c,cx,cy,rx,ry)};
 if(P.wall==='tree'||P.wall==='oak'){
  sh(s*.56,s*.88,s*.34,s*.09);
  c.fillStyle='#7a5230';c.fillRect(s*.43,s*.52,s*.14,s*.36);c.fillStyle='#5b3c22';c.fillRect(s*.5,s*.52,s*.07,s*.36);
  const r=s*(P.wall==='oak'?.4:.36)*(0.92+v*.12);
  c.fillStyle=P.lf;circ(c,s*.5,s*.42,r);if(P.wall==='oak'){circ(c,s*.3,s*.5,r*.6);circ(c,s*.7,s*.5,r*.6)}
  c.save();c.beginPath();c.arc(s*.5,s*.42,r,0,7);c.clip();c.fillStyle=P.lf2;circ(c,s*.42,s*.34,r*.82);c.restore();
  c.fillStyle=P.lf3;circ(c,s*.36,s*.28,r*.28);
  if(z==='village'&&v>.6){c.fillStyle='#e8402f';circ(c,s*.62,s*.45,s*.04);circ(c,s*.45,s*.55,s*.04);circ(c,s*.68,s*.3,s*.035)}
 }else if(P.wall==='pine'){
  sh(s*.56,s*.9,s*.3,s*.08);c.fillStyle='#6b4a2a';c.fillRect(s*.45,s*.75,s*.1,s*.15);
  for(let i=0;i<3;i++){const ty=s*(.08+i*.22),w=s*(.2+i*.11);c.fillStyle='#1f5a45';c.beginPath();c.moveTo(s*.5,ty);c.lineTo(s*.5+w,ty+s*.32);c.lineTo(s*.5-w,ty+s*.32);c.fill();
   c.fillStyle='#2f7a5c';c.beginPath();c.moveTo(s*.5,ty);c.lineTo(s*.5-w,ty+s*.32);c.lineTo(s*.5,ty+s*.32);c.fill();
   c.fillStyle='#fff';c.beginPath();c.moveTo(s*.5,ty);c.lineTo(s*.5+w*.45,ty+s*.14);c.lineTo(s*.5,ty+s*.1);c.lineTo(s*.5-w*.45,ty+s*.14);c.fill()}
 }else if(P.wall==='crystal'){
  sh(s*.55,s*.86,s*.36,s*.09);c.fillStyle='#3d3355';elp(c,s*.5,s*.75,s*.38,s*.16);
  const cr=[[.32,.75,.1,.45,'#7fe9ff','#46b8d8'],[.55,.78,.13,.6,'#c79bff','#8a5ad8'],[.72,.78,.09,.38,'#7fe9ff','#46b8d8']];
  for(const [cx,by,w,h,l,d] of cr){const X=s*cx,B=s*by,Wd=s*w,Ht=s*h*(0.8+v*.3);c.fillStyle=d;c.beginPath();c.moveTo(X-Wd,B);c.lineTo(X-Wd,B-Ht*.7);c.lineTo(X,B-Ht);c.lineTo(X+Wd,B-Ht*.7);c.lineTo(X+Wd,B);c.fill();c.fillStyle=l;c.beginPath();c.moveTo(X-Wd,B);c.lineTo(X-Wd,B-Ht*.7);c.lineTo(X,B-Ht);c.lineTo(X,B);c.fill()}
 }else if(P.wall==='boulder'){
  sh(s*.56,s*.86,s*.4,s*.1);c.fillStyle='#2c2220';elp(c,s*.5,s*.6,s*.42,s*.32);c.fillStyle='#4a3a36';elp(c,s*.44,s*.52,s*.32,s*.22);c.fillStyle='#6a5650';elp(c,s*.38,s*.44,s*.12,s*.07);
  c.strokeStyle='#ff7a2a';c.lineWidth=s*.035;c.beginPath();c.moveTo(s*.55,s*.4);c.lineTo(s*.62,s*.6);c.lineTo(s*.56,s*.78);c.stroke();
 }else if(P.wall==='deadtree'){
  sh(s*.56,s*.88,s*.3,s*.08);c.strokeStyle='#5a4632';c.lineCap='round';c.lineWidth=s*.12;c.beginPath();c.moveTo(s*.5,s*.88);c.quadraticCurveTo(s*.42,s*.5,s*.55,s*.2);c.stroke();
  c.lineWidth=s*.06;c.beginPath();c.moveTo(s*.48,s*.5);c.lineTo(s*.25,s*.32);c.moveTo(s*.52,s*.38);c.lineTo(s*.78,s*.22);c.moveTo(s*.25,s*.32);c.lineTo(s*.2,s*.18);c.stroke();
  c.strokeStyle='#3e5a2a';c.lineWidth=s*.03;c.beginPath();for(let i=0;i<5;i++){c.moveTo(s*(.2+i*.15),s*.95);c.lineTo(s*(.18+i*.15),s*.7)}c.stroke();c.lineCap='butt';
 }else if(P.wall==='cloud'){
  c.fillStyle='#b9d3ea';circ(c,s*.3,s*.62,s*.24);circ(c,s*.68,s*.62,s*.24);circ(c,s*.5,s*.5,s*.3);
  c.fillStyle='#ffffff';circ(c,s*.28,s*.56,s*.2);circ(c,s*.64,s*.55,s*.2);circ(c,s*.46,s*.42,s*.26);
 }else if(P.wall==='column'){
  sh(s*.58,s*.9,s*.28,s*.08);c.fillStyle='#d9cfe4';c.fillRect(s*.3,s*.18,s*.4,s*.7);c.fillStyle='#fbf8ff';c.fillRect(s*.3,s*.18,s*.18,s*.7);
  c.fillStyle='#e6c96a';c.fillRect(s*.24,s*.1,s*.52,s*.1);c.fillRect(s*.24,s*.84,s*.52,s*.08);c.fillStyle='rgba(0,0,0,.08)';c.fillRect(s*.38,s*.2,s*.03,s*.64);c.fillRect(s*.55,s*.2,s*.03,s*.64);
 }
}
function bridgeArt(c,s,z,x,y,mask,d){
 liquidArt(c,s,PAL[z].liq,mask,x,y);
 const stone=z==='ember',cloud=z==='sky'||z==='heart';
 c.fillStyle=stone?'#6e6662':cloud?'#fffaf0':'#a8743f';
 const dk=stone?'#4f4845':cloud?'#d8cdb4':'#7d5329';
 if(d===2){c.fillRect(s*.18,0,s*.64,s);c.fillStyle=dk;for(let i=0;i<4;i++)c.fillRect(s*.18,i*s/4,s*.64,s*.03);c.fillRect(s*.18,0,s*.04,s);c.fillRect(s*.78,0,s*.04,s)}
 else{c.fillRect(0,s*.18,s,s*.64);c.fillStyle=dk;for(let i=0;i<4;i++)c.fillRect(i*s/4,s*.18,s*.03,s*.64);c.fillRect(0,s*.18,s,s*.04);c.fillRect(0,s*.78,s,s*.04)}
}
