// Draw a simulator into an SVG file (a small canvas-to-SVG recorder), to look at its layout.
// SIM=collide W=640 FRAMES=300 node simsvg.js > out.svg
const {win,R}=require('./run.js');const JSONOUT=!!process.env.JSONOUT;
const id=process.env.SIM||'collide',W=+process.env.W||640,H=+process.env.H||200,FR=+process.env.FRAMES||240;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function rec(){let out=[],ops=[],sub=[],cur=null,path='',st={fillStyle:'#000',strokeStyle:'#000',lineWidth:1,font:'12px sans-serif',textAlign:'left',dash:[]},stack=[];
 const c={get fillStyle(){return st.fillStyle},set fillStyle(v){st.fillStyle=v},get strokeStyle(){return st.strokeStyle},set strokeStyle(v){st.strokeStyle=v},
  get lineWidth(){return st.lineWidth},set lineWidth(v){st.lineWidth=v},get font(){return st.font},set font(v){st.font=v},get textAlign(){return st.textAlign},set textAlign(v){st.textAlign=v},textBaseline:'alphabetic',globalAlpha:1,lineCap:'',lineJoin:'',
  save(){stack.push({...st})},restore(){st=stack.pop()||st},setTransform(){},translate(){},rotate(){},scale(){},clearRect(){out=[];ops=[]},
  setLineDash(d){st.dash=d},beginPath(){path='';sub=[];cur=null},moveTo(x,y){path+=`M${x.toFixed(1)} ${y.toFixed(1)} `;cur=[[x,y]];sub.push(cur)},lineTo(x,y){path+=`L${x.toFixed(1)} ${y.toFixed(1)} `;if(!cur){cur=[];sub.push(cur)}cur.push([x,y])},closePath(){path+='Z ';if(cur)cur.closed=1},
  arc(x,y,r){sub.push({circ:[x,y,r]});path+=`M${(x+r).toFixed(1)} ${y.toFixed(1)} A${r} ${r} 0 1 0 ${(x-r).toFixed(1)} ${y.toFixed(1)} A${r} ${r} 0 1 0 ${(x+r).toFixed(1)} ${y.toFixed(1)} `},
  ellipse(x,y,rx,ry){sub.push({ell:[x,y,rx,ry]});path+=`M${x+rx} ${y} A${rx} ${ry} 0 1 0 ${x-rx} ${y} A${rx} ${ry} 0 1 0 ${x+rx} ${y} `},quadraticCurveTo(a,b,x,y){path+=`Q${a} ${b} ${x} ${y} `},bezierCurveTo(a,b,c2,d,x,y){path+=`C${a} ${b} ${c2} ${d} ${x} ${y} `},rect(x,y,w,h){path+=`M${x} ${y} h${w} v${h} h${-w} Z `},
  fill(){ops.push({t:'fill',sub:JSON.parse(JSON.stringify(sub.map(q=>q.circ||q.ell?q:{pts:q,closed:q.closed}))),c:st.fillStyle});out.push(`<path d="${path}" fill="${st.fillStyle}"/>`)},stroke(){ops.push({t:'stroke',sub:JSON.parse(JSON.stringify(sub.map(q=>q.circ||q.ell?q:{pts:q,closed:q.closed}))),c:st.strokeStyle,w:st.lineWidth});out.push(`<path d="${path}" fill="none" stroke="${st.strokeStyle}" stroke-width="${st.lineWidth}"${st.dash.length?` stroke-dasharray="${st.dash.join(' ')}"`:''}/>`)},
  fillRect(x,y,w,h){ops.push({t:'frect',r:[x,y,w,h],c:st.fillStyle});out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${st.fillStyle}"/>`)},strokeRect(x,y,w,h){ops.push({t:'srect',r:[x,y,w,h],c:st.strokeStyle,w:st.lineWidth});out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${st.strokeStyle}" stroke-width="${st.lineWidth}"/>`)},
  fillText(s,x,y){const m=/(\d+)px/.exec(st.font);ops.push({t:'text',s:String(s),x,y,sz:m?+m[1]:12,c:st.fillStyle,al:st.textAlign});out.push(`<text x="${x}" y="${y}" font-size="${m?m[1]:12}" font-family="sans-serif" font-weight="bold" fill="${st.fillStyle}" text-anchor="${{center:'middle',right:'end'}[st.textAlign]||'start'}">${esc(s)}</text>`)},
  measureText(s){return{width:String(s).length*7}},createLinearGradient(){return{addColorStop(){}}}};
 return {c,ops:()=>ops,svg:()=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#10282a"/>${out.join('')}</svg>`}}
R(`useLevel('${process.env.LV||'hs'}')`);R('newGame()');R(`openSim('${id}')`);
if(process.env.SET)for(const kv of process.env.SET.split(',')){const [k,v]=kv.split('=');R(`setSim('${k}',${isNaN(+v)?`'${v}'`:+v})`)}
const r=rec();win.__c=r.c;
for(let i=0;i<FR;i++)R(`window.__c.clearRect();SM.sp.draw(window.__c,${W},${H},SM.V,SM.st,1/60)`);
process.stdout.write(JSONOUT?JSON.stringify({W,H,ops:r.ops()}):r.svg());
console.error(win.document.querySelector('#simout').textContent);process.exit(0);
