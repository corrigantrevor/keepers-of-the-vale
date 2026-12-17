// Speech that takes real time, to catch a line from an old challenge screen still playing after the screen moved on
(function(){
 const wc=t=>String(t).trim().split(/\s+/).filter(Boolean).length;
 let cur=null;window.__carry=[];window.__long=[];window.__said=0;
 window.__voLog=i=>{try{const dlg=document.getElementById('dlg');if(!document.getElementById('modal').hidden&&(!dlg||dlg.hidden)&&LEVEL!=='pre'&&wc(i.text)>16)window.__long.push(i.text)}catch(e){}};
 const SS=window.speechSynthesis;
 Object.defineProperty(SS,'speaking',{get:()=>!!cur,configurable:true});
 SS.speak=function(u){window.__said++;const it={t:u.text,start:performance.now()};cur=it;
  it.tm=setTimeout(()=>{if(cur===it)cur=null;u.onend&&u.onend()},80*wc(u.text)+150)};
 SS.cancel=function(){if(cur){clearTimeout(cur.tm);cur=null}};
 const seen=new WeakMap();
 const check=()=>{const at=performance.now();setTimeout(()=>{if(cur&&cur.start<at-5&&!(wc(cur.t)<=10&&at-cur.start<400))window.__carry.push(cur.t)},20)};
 window.addEventListener('DOMContentLoaded',()=>{});
 const start=()=>{const m=document.getElementById('modal');if(!m)return setTimeout(start,50);
  new MutationObserver(()=>{const sh=document.getElementById('sheet');if(!sh||m.hidden)return;let ch=false;
   const tk=sh.querySelector('#tk');if(tk&&seen.get(tk)!==tk.textContent){seen.set(tk,tk.textContent);ch=true}
   sh.querySelectorAll('.q').forEach(q=>{if(!seen.get(q)){seen.set(q,1);ch=true}});if(ch)check()}).observe(m,{childList:true,subtree:true,characterData:true})};
 start();
})();
