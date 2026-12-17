(()=>{const SQ=__SQ__;const W=innerWidth,H=innerHeight;
const pv=document.createElement('div');pv.id='pv';
pv.innerHTML=`<div class="shade"></div><canvas></canvas><div class="tx"><h1>Keepers<br>of the Vale</h1>
<div class="tag">A fantasy adventure where real chemistry is your magic.</div>
<div class="sub">Explore seven lands, battle goo monsters with chemistry moves, and win back the Keystones.</div>
<div class="chips"><span class="chip">Little Keeper (ages 4 to 6)</span><span class="chip">Grade school</span><span class="chip">High school</span><span class="chip">College</span></div></div>
<div class="foot">Free to play in your browser, on a phone or a computer</div>`;
document.body.appendChild(pv);
const shade=pv.querySelector('.shade'),tx=pv.querySelector('.tx'),foot=pv.querySelector('.foot'),cv=pv.querySelector('canvas');
cv.width=W;cv.height=H;const g=cv.getContext('2d');
if(!SQ){shade.style.background='linear-gradient(90deg,rgba(8,30,31,.93) 0%,rgba(8,30,31,.86) 46%,rgba(8,30,31,.35) 70%,rgba(8,30,31,.15) 100%)';
 Object.assign(tx.style,{left:'54px',top:'48px',width:'640px'});Object.assign(foot.style,{left:'56px',bottom:'30px'});}
else{shade.style.background='linear-gradient(180deg,rgba(8,30,31,.92) 0%,rgba(8,30,31,.78) 40%,rgba(8,30,31,.15) 62%,rgba(8,30,31,.25) 84%,rgba(8,30,31,.9) 100%)';
 Object.assign(tx.style,{left:'60px',top:'56px',width:'960px',textAlign:'center'});tx.querySelector('h1').style.fontSize='92px';tx.querySelector('.tag').style.fontSize='34px';tx.querySelector('.sub').style.fontSize='24px';
 tx.querySelector('.chips').style.justifyContent='center';pv.querySelectorAll('.chip').forEach(e=>e.style.fontSize='20px');Object.assign(foot.style,{left:0,right:0,bottom:'40px',textAlign:'center',fontSize:'24px'});}
const t=1.3;
// a glowing ground disc for the battle
function glow(x,y,r,col){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function scene(ox,oy,k){ // hero side at left, foes at right
 glow(ox+250*k,oy+40*k,340*k,'rgba(255,214,120,.28)');
 person(g,ox+60*k,oy+70*k,150*k,{robe:'#1f8f86',trim:'#f4c542',skin:'#f2c79b',hat:'hood',hood:'#1a6f69',hair:'#6b3e1f',prop:'staff2'},'right',t,false);
 newt(g,ox+150*k,oy+72*k,90*k,'right',t);
 // a chemistry move in flight
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<14;i++){const a=i/14;const x=ox+(105+a*220)*k,y=oy+(-48-Math.sin(a*Math.PI)*44)*k;glow(x,y,(10+a*16)*k,'rgba(120,220,255,.55)')}
 glow(ox+335*k,oy-52*k,46*k,'rgba(170,240,255,.9)');g.restore();
 foeArt(g,ox+380*k,oy+20*k,120*k,t,{sh:'flame',col:'#ff8a2a'});
 foeArt(g,ox+470*k,oy+80*k,110*k,t+1,{sh:'drop',col:'#e3dc4e'});
 foeArt(g,ox+300*k,oy+95*k,90*k,t+2,{sh:'orb',col:'#ff8a7a',sign:'+'});
 murk(g,ox+470*k,oy-30*k,95*k,t,'#4b3a6a',true);
 shardArt(g,ox-10*k,oy-170*k,70*k,t,'#ff7a45','Na');shardArt(g,ox+140*k,oy-200*k,60*k,t+1,'#4aa8ff','O');shardArt(g,ox+250*k,oy-180*k,56*k,t+2,'#a66bff','C');
}
if(!SQ){scene(662,418,0.94)}else{scene(245,790,1.25)}
})();
