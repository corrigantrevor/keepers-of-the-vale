// ===== Sprites =====
function person(c,cx,by,s,L,dir,t,moving){
 const bob=moving?Math.abs(Math.sin(t*14))*s*.05:Math.sin(t*2.4)*s*.015;
 c.fillStyle='rgba(0,0,0,.22)';elp(c,cx,by-s*.03,s*.25,s*.08);
 const y=by-bob;
 // feet
 c.fillStyle='#3a2a20';const st=moving?Math.sin(t*14)*s*.05:0;elp(c,cx-s*.09,y-s*.05+st*.3,s*.07,s*.045);elp(c,cx+s*.09,y-s*.05-st*.3,s*.07,s*.045);
 // robe
 c.fillStyle=L.robe;c.beginPath();c.moveTo(cx-s*.23,y-s*.07);c.lineTo(cx+s*.23,y-s*.07);c.lineTo(cx+s*.15,y-s*.5);c.lineTo(cx-s*.15,y-s*.5);c.fill();
 c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.moveTo(cx+s*.03,y-s*.07);c.lineTo(cx+s*.23,y-s*.07);c.lineTo(cx+s*.15,y-s*.5);c.lineTo(cx+s*.05,y-s*.5);c.fill();
 if(L.apron){c.fillStyle=L.apron;c.fillRect(cx-s*.1,y-s*.42,s*.2,s*.32)}
 c.fillStyle=L.trim;c.fillRect(cx-s*.16,y-s*.3,s*.32,s*.05);
 // arms
 c.fillStyle=L.robe;elp(c,cx-s*.2,y-s*.36,s*.06,s*.11);elp(c,cx+s*.2,y-s*.36,s*.06,s*.11);
 c.fillStyle=L.skin;circ(c,cx-s*.21,y-s*.26,s*.045);circ(c,cx+s*.21,y-s*.26,s*.045);
 // prop
 const P=L.prop;
 if(P==='hammer'){c.fillStyle='#6b4a2a';c.fillRect(cx+s*.22,y-s*.5,s*.04,s*.3);c.fillStyle='#8a8f98';c.fillRect(cx+s*.16,y-s*.56,s*.16,s*.08)}
 if(P==='staff'||P==='staff2'){c.fillStyle='#7a5230';c.fillRect(cx+s*.24,y-s*.72,s*.035,s*.66);c.fillStyle=P==='staff'?'#9cf07a':'#8fd8ff';circ(c,cx+s*.257,y-s*.74,s*.06)}
 if(P==='gem'){c.fillStyle='#7ff0ff';c.beginPath();c.moveTo(cx+s*.27,y-s*.36);c.lineTo(cx+s*.33,y-s*.28);c.lineTo(cx+s*.27,y-s*.2);c.lineTo(cx+s*.21,y-s*.28);c.fill()}
 if(P==='flask'){c.fillStyle='#c8e046';circ(c,cx+s*.27,y-s*.24,s*.07);c.fillStyle='#e9f3ef';c.fillRect(cx+s*.25,y-s*.36,s*.04,s*.07)}
 if(P==='book'){c.fillStyle='#8a2b2b';c.fillRect(cx+s*.17,y-s*.34,s*.14,s*.17);c.fillStyle='#f4e7c4';c.fillRect(cx+s*.19,y-s*.32,s*.1,s*.13)}
 // head
 const hy=y-s*.64,hr=s*.17;
 if(L.hat==='hood'){c.fillStyle=L.hood;circ(c,cx,hy-s*.01,hr*1.3);c.beginPath();c.moveTo(cx-hr*1.25,hy);c.lineTo(cx-s*.16,y-s*.46);c.lineTo(cx+s*.16,y-s*.46);c.lineTo(cx+hr*1.25,hy);c.fill()}
 const bot=L.hat==='bot';
 c.fillStyle=bot?'#c9a85a':L.skin;circ(c,cx,hy,hr);
 c.fillStyle='rgba(255,255,255,.25)';circ(c,cx-hr*.35,hy-hr*.4,hr*.3);
 if(L.beard&&dir!=='up'){c.fillStyle=L.beard;c.beginPath();c.arc(cx,hy+hr*.25,hr*.85,0,Math.PI);c.fill()}
 // hair / hats
 if(dir==='up'&&!bot&&L.hat!=='hood'){c.fillStyle=L.hair||'#333';circ(c,cx,hy,hr*.98)}
 if(L.hat==='bun'){c.fillStyle=L.hair;c.beginPath();c.arc(cx,hy-hr*.1,hr*1.02,Math.PI,0);c.fill();circ(c,cx,hy-hr*1.05,hr*.45)}
 if(L.hat==='none'||L.hat==='goggles'){c.fillStyle=L.hair;c.beginPath();c.arc(cx,hy-hr*.15,hr*1.02,Math.PI*1.02,Math.PI*1.98);c.fill()}
 if(L.hat==='goggles'){c.fillStyle='#5a3a1a';c.fillRect(cx-hr,hy-hr*.55,hr*2,hr*.28);c.fillStyle='#8fe0ff';circ(c,cx-hr*.4,hy-hr*.42,hr*.24);circ(c,cx+hr*.4,hy-hr*.42,hr*.24)}
 if(L.hat==='pointy'){c.fillStyle=L.hood;elp(c,cx,hy-hr*.55,hr*1.5,hr*.32);c.beginPath();c.moveTo(cx-hr*.85,hy-hr*.6);c.lineTo(cx+hr*.2,hy-hr*2.9);c.lineTo(cx+hr*.85,hy-hr*.6);c.fill();c.fillStyle=L.trim;c.fillRect(cx-hr*.8,hy-hr*.85,hr*1.6,hr*.2)}
 if(L.hat==='wide'){c.fillStyle=L.hood;elp(c,cx,hy-hr*.55,hr*1.8,hr*.38);c.beginPath();c.arc(cx,hy-hr*.6,hr*.85,Math.PI,0);c.fill()}
 if(L.hat==='cap'){c.fillStyle=L.hood;c.beginPath();c.arc(cx,hy-hr*.2,hr*1.02,Math.PI,0);c.fill();if(dir!=='up')elp(c,cx+(dir==='left'?-hr*.6:dir==='right'?hr*.6:0),hy-hr*.2,hr*.75,hr*.18)}
 if(bot){c.fillStyle='#8a6a2a';c.fillRect(cx-s*.012,hy-hr*1.7,s*.024,hr*.8);c.fillStyle='#6fd3ff';circ(c,cx,hy-hr*1.75,hr*.18)}
 // face
 if(dir!=='up'){const ox=dir==='left'?-hr*.35:dir==='right'?hr*.35:0;
  if(bot){c.fillStyle='#6fd3ff';circ(c,cx-hr*.38+ox,hy,hr*.17);circ(c,cx+hr*.38+ox,hy,hr*.17)}
  else{c.fillStyle='#2a1a14';if(dir!=='right')circ(c,cx-hr*.35+ox,hy+hr*.05,hr*.11);if(dir!=='left')circ(c,cx+hr*.35+ox,hy+hr*.05,hr*.11);
   c.fillStyle='rgba(230,110,110,.4)';circ(c,cx-hr*.55+ox,hy+hr*.35,hr*.13);circ(c,cx+hr*.55+ox,hy+hr*.35,hr*.13)}}
}
function newt(c,cx,by,s,dir,t){
 const f=dir==='left'?-1:1;const bob=Math.sin(t*6)*s*.02;
 c.fillStyle='rgba(0,0,0,.2)';elp(c,cx,by-s*.04,s*.2,s*.06);
 const y=by-s*.16+bob;
 // tail + flame
 c.strokeStyle='#e8662a';c.lineWidth=s*.07;c.lineCap='round';c.beginPath();c.moveTo(cx-f*s*.1,y);c.quadraticCurveTo(cx-f*s*.25,y+s*.02,cx-f*s*.28,y-s*.12);c.stroke();c.lineCap='butt';
 const fl=1+Math.sin(t*18)*.15;c.fillStyle='#ffcf3a';elp(c,cx-f*s*.28,y-s*.17,s*.06*fl,s*.09*fl);c.fillStyle='#ff7a1a';elp(c,cx-f*s*.28,y-s*.15,s*.035,s*.05);
 c.fillStyle='#ff8a3d';elp(c,cx,y,s*.15,s*.09);c.fillStyle='#ffd0a0';elp(c,cx,y+s*.03,s*.1,s*.04);
 c.fillStyle='#c9541e';elp(c,cx-s*.08,y+s*.07,s*.03,s*.025);elp(c,cx+s*.08,y+s*.07,s*.03,s*.025);
 c.fillStyle='#ff8a3d';circ(c,cx+f*s*.13,y-s*.07,s*.09);
 c.fillStyle='#fff';circ(c,cx+f*s*.15,y-s*.1,s*.035);c.fillStyle='#1a1a1a';circ(c,cx+f*s*.16,y-s*.1,s*.02);
}
function murk(c,cx,by,s,t,col,big){
 const k=big?1.7:1;c.fillStyle='rgba(0,0,0,.25)';elp(c,cx,by-s*.04,s*.32*k,s*.09*k);
 const r=s*.3*k,y=by-r*.95;
 c.fillStyle=col||'#6d5a8a';c.beginPath();
 for(let i=0;i<=24;i++){const a=i/24*Math.PI*2;const w=1+Math.sin(a*3+t*3)*.06+(Math.sin(a)>0?.1:0);const px=cx+Math.cos(a)*r*w,py=y+Math.sin(a)*r*w*(Math.sin(a)>0?.8:1.05);i?c.lineTo(px,py):c.moveTo(px,py)}
 c.fill();c.fillStyle='rgba(255,255,255,.22)';elp(c,cx-r*.35,y-r*.45,r*.28,r*.16);
 c.fillStyle='rgba(0,0,0,.18)';elp(c,cx+r*.3,y+r*.35,r*.45,r*.25);
 const ey=y-r*.1,bl=(Math.sin(t*1.3)>.97)?.15:1;
 c.fillStyle='#fff';elp(c,cx-r*.32,ey,r*.22,r*.26*bl);elp(c,cx+r*.32,ey,r*.22,r*.26*bl);
 c.fillStyle='#1a1028';circ(c,cx-r*.28+Math.sin(t)*r*.05,ey+r*.05,r*.1*bl);circ(c,cx+r*.36+Math.sin(t)*r*.05,ey+r*.05,r*.1*bl);
 if(big){c.strokeStyle='#ffd24a';c.lineWidth=s*.03;for(const sx of [-1,1]){c.beginPath();c.arc(cx+sx*r*.32,ey,r*.32,t*2,t*2+4);c.stroke()}
  c.fillStyle='#ffd24a';for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.35;c.beginPath();c.moveTo(cx+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9);c.lineTo(cx+Math.cos(a)*r*1.35,y+Math.sin(a)*r*1.35);c.lineTo(cx+Math.cos(a+.12)*r*.95,y+Math.sin(a+.12)*r*.95);c.fill()}}
 c.strokeStyle='#1a1028';c.lineWidth=s*.025;c.beginPath();c.arc(cx,y+r*.35,r*.18,.2,Math.PI-.2);c.stroke();
}
function chestArt(c,x,y,s,open){
 c.fillStyle='rgba(0,0,0,.22)';elp(c,x+s*.52,y+s*.86,s*.34,s*.08);
 c.fillStyle='#8a5a2a';c.fillRect(x+s*.18,y+s*.45,s*.64,s*.38);c.fillStyle='#6a4220';c.fillRect(x+s*.5,y+s*.45,s*.32,s*.38);
 if(open){c.fillStyle='#2a1a0a';c.fillRect(x+s*.2,y+s*.4,s*.6,s*.08);c.fillStyle='#a06a32';c.fillRect(x+s*.18,y+s*.18,s*.64,s*.2)}
 else{c.fillStyle='#a06a32';c.beginPath();c.moveTo(x+s*.18,y+s*.47);c.lineTo(x+s*.18,y+s*.36);c.quadraticCurveTo(x+s*.5,y+s*.2,x+s*.82,y+s*.36);c.lineTo(x+s*.82,y+s*.47);c.fill()}
 c.fillStyle='#f4c542';c.fillRect(x+s*.3,y+s*.4,s*.06,s*.43);c.fillRect(x+s*.64,y+s*.4,s*.06,s*.43);if(!open)c.fillRect(x+s*.46,y+s*.48,s*.08,s*.1);
}
function shardArt(c,x,y,s,t,col,sym){
 const b=Math.sin(t*3+x)*s*.05;const cx=x+s/2,cy=y+s*.45+b;
 c.fillStyle='rgba(0,0,0,.18)';elp(c,cx,y+s*.86,s*.16,s*.05);
 c.fillStyle=col;c.globalAlpha=.35;circ(c,cx,cy,s*.3);c.globalAlpha=1;
 c.fillStyle=col;c.beginPath();c.moveTo(cx,cy-s*.26);c.lineTo(cx+s*.17,cy);c.lineTo(cx,cy+s*.26);c.lineTo(cx-s*.17,cy);c.fill();
 c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(cx,cy-s*.26);c.lineTo(cx-s*.17,cy);c.lineTo(cx,cy);c.fill();
 c.fillStyle='#1d2827';c.font=`900 ${Math.round(s*.2)}px Nunito,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(sym,cx,cy+s*.02);
}
function signArt(c,x,y,s){
 c.fillStyle='rgba(0,0,0,.2)';elp(c,x+s*.52,y+s*.88,s*.2,s*.06);c.fillStyle='#6b4a2a';c.fillRect(x+s*.46,y+s*.4,s*.08,s*.48);
 c.fillStyle='#b98a4f';rr(c,x+s*.16,y+s*.2,s*.68,s*.32,s*.05);c.fillStyle='#8a6232';c.fillRect(x+s*.24,y+s*.3,s*.5,s*.03);c.fillRect(x+s*.24,y+s*.39,s*.38,s*.03);
}
function wellArt(c,x,y,s){
 c.fillStyle='rgba(0,0,0,.22)';elp(c,x+s*.54,y+s*.88,s*.38,s*.09);
 c.fillStyle='#8f8a85';elp(c,x+s*.5,y+s*.78,s*.36,s*.12);c.fillRect(x+s*.14,y+s*.5,s*.72,s*.28);c.fillStyle='#aaa49e';elp(c,x+s*.5,y+s*.5,s*.36,s*.12);
 c.fillStyle='#3d9ad9';elp(c,x+s*.5,y+s*.51,s*.27,s*.07);
 c.fillStyle='#6b4a2a';c.fillRect(x+s*.16,y+s*.05,s*.05,s*.45);c.fillRect(x+s*.79,y+s*.05,s*.05,s*.45);
 c.fillStyle='#c94f3d';c.beginPath();c.moveTo(x+s*.05,y+s*.15);c.lineTo(x+s*.5,y-s*.12);c.lineTo(x+s*.95,y+s*.15);c.fill();
}
function houseArt(c,x,y,s,col){
 const w=s*2;c.fillStyle='rgba(0,0,0,.22)';elp(c,x+w*.55,y+s*1.9,w*.5,s*.12);
 c.fillStyle='#f1e2c2';c.fillRect(x+s*.15,y+s*.85,w-s*.3,s*1.05);c.fillStyle='#dcc8a0';c.fillRect(x+w*.55,y+s*.85,w*.45-s*.15,s*1.05);
 c.fillStyle='#7a5230';c.fillRect(x+s*.15,y+s*.85,s*.08,s*1.05);c.fillRect(x+w-s*.23,y+s*.85,s*.08,s*1.05);
 c.fillStyle=col;c.beginPath();c.moveTo(x,y+s*.95);c.lineTo(x+w/2,y+s*.05);c.lineTo(x+w,y+s*.95);c.fill();
 c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.moveTo(x+w/2,y+s*.05);c.lineTo(x+w,y+s*.95);c.lineTo(x+w/2,y+s*.95);c.fill();
 c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.moveTo(x+w/2,y+s*.05);c.lineTo(x+s*.25,y+s*.6);c.lineTo(x+s*.35,y+s*.6);c.fill();
 c.fillStyle='#8a8a8a';c.fillRect(x+w*.68,y+s*.2,s*.2,s*.4);
 c.fillStyle='#6b3e1f';rr(c,x+w/2-s*.2,y+s*1.35,s*.4,s*.55,s*.12);c.fillStyle='#f4c542';circ(c,x+w/2+s*.1,y+s*1.65,s*.035);
 c.fillStyle='#ffe08a';c.fillRect(x+s*.35,y+s*1.15,s*.32,s*.28);c.fillRect(x+w-s*.67,y+s*1.15,s*.32,s*.28);
 c.fillStyle='#7a5230';c.fillRect(x+s*.5,y+s*1.15,s*.03,s*.28);c.fillRect(x+w-s*.52,y+s*1.15,s*.03,s*.28);
}
function toolSign(c,x,y,s,still){// the Tinker's Workshop: a hanging board with a flask and a gear, and a bobbing toolbox until the Keeper has visited
 const w=s*2,bx=x+w*.06,by=y+s*1.02,bw=s*.62,bh=s*.36;
 c.strokeStyle='#5b3c22';c.lineWidth=Math.max(1,s*.03);c.beginPath();c.moveTo(bx+bw*.2,by-s*.08);c.lineTo(bx+bw*.2,by);c.moveTo(bx+bw*.8,by-s*.08);c.lineTo(bx+bw*.8,by);c.stroke();
 c.fillStyle='#8a5a2e';rr(c,bx,by,bw,bh,s*.06);c.fillStyle='#b07a42';rr(c,bx+s*.03,by+s*.03,bw-s*.06,bh-s*.06,s*.04);
 c.fillStyle='#e9f6fb';c.beginPath();c.moveTo(bx+bw*.22,by+bh*.22);c.lineTo(bx+bw*.34,by+bh*.22);c.lineTo(bx+bw*.34,by+bh*.4);c.lineTo(bx+bw*.46,by+bh*.8);c.lineTo(bx+bw*.1,by+bh*.8);c.lineTo(bx+bw*.22,by+bh*.4);c.fill();
 c.fillStyle='#3fc06a';c.beginPath();c.moveTo(bx+bw*.16,by+bh*.62);c.lineTo(bx+bw*.4,by+bh*.62);c.lineTo(bx+bw*.46,by+bh*.8);c.lineTo(bx+bw*.1,by+bh*.8);c.fill();
 c.fillStyle='#f4c542';circ(c,bx+bw*.72,by+bh*.5,bh*.27);c.fillStyle='#b07a42';circ(c,bx+bw*.72,by+bh*.5,bh*.1);
 if(!still&&typeof S!=='undefined'&&S&&!S.tools&&typeof started!=='undefined'&&started){const t=typeof NOW==='number'?NOW:0;const b=Math.sin(t*4)*s*.06;
  c.font=`${Math.round(s*.5)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.fillText('🧰',x+w/2,y-s*.02+b)}
}
function altarArt(c,x,y,s,t,restored){
 const cx=x+s/2;c.fillStyle='rgba(0,0,0,.22)';elp(c,cx,y+s*.88,s*.5,s*.12);
 c.fillStyle='#cfc4dc';c.fillRect(x-s*.1,y+s*.45,s*1.2,s*.42);c.fillStyle='#f7f2fb';c.fillRect(x-s*.1,y+s*.45,s*.6,s*.42);
 c.fillStyle='#e6c96a';c.fillRect(x-s*.15,y+s*.38,s*1.3,s*.1);
 if(restored){const cols=ORDER.map(z=>ZD[z].key);cols.forEach((k,i)=>{const gx=x-s*.05+i*s*.183,gy=y+s*.2+Math.sin(t*3+i)*s*.03;c.fillStyle=k;c.globalAlpha=.35;circ(c,gx+s*.06,gy,s*.12);c.globalAlpha=1;c.save();c.translate(gx+s*.06,gy);c.rotate(Math.PI/4);c.fillRect(-s*.05,-s*.05,s*.1,s*.1);c.restore()})}
 else{c.strokeStyle='#7a6a8a';c.lineWidth=s*.03;c.beginPath();c.moveTo(cx-s*.1,y+s*.45);c.lineTo(cx,y+s*.62);c.lineTo(cx-s*.05,y+s*.86);c.stroke()}
}
function gemSVG(col,on){return `<span class="ks${on?' on':''}" style="${on?`background:${col};color:${col}`:''}"></span>`}
