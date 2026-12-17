// ===== Topic library (Starforge Reaches and Deep Vale) =====
// Every topic in the realm in one list: open its lesson scroll, its simulator, or the full lesson and notes,
// without playing to it. Reachable from the level's title screen and from the Satchel. In the game you can also practice the lab.
const hasLib=()=>LEVEL==='hs'||LEVEL==='col';
let LIBF=null;
function openLib(fromTitle){if(!hasLib())return;LIBF={fromTitle:!!fromTitle,open:null};const el=$('#lib');el.hidden=false;
 const realm={hs:'The Starforge Reaches',col:'The Deep Vale'}[LEVEL];
 el.innerHTML=`<div class="libsheet"><div class="libh"><b>📚 Topic library</b><small>${realm} · ${LVINFO[LEVEL][2]||''}</small><button class="x" id="libx" aria-label="Close the library">✕</button></div><div class="libb" id="libb"></div></div>`;
 $('#libx').onclick=()=>{snd('pick');closeLib()};
 $('#libb').innerHTML=`<p class="note">Pick any topic. The lesson scroll, the simulator and the full lesson are all here${fromTitle?'':', and you can practice the lab'}.</p>`+ORDER.map((z,i)=>{const d=ZD[z];const q=quickFor(z)[0];
  return `<div class="lt" style="--k:${d.key}"><div class="ltt"><b>${i+1}. ${d.title}</b><small>${d.chal} · ${d.t.name} · ${d.name}</small></div><p class="ltq">${q}</p>
   <div class="ltb"><button class="btn" data-a="scroll" data-z="${z}">📜 Lesson</button>${simFor(z)?`<button class="btn alt" data-a="sim" data-z="${z}">🔬 Simulator</button>`:''}<button class="btn alt" data-a="read" data-z="${z}" aria-expanded="false">📖 Full lesson</button>${fromTitle?'':`<button class="btn alt" data-a="lab" data-z="${z}">🧪 Practice</button>`}</div>
   <div class="ltr" id="ltr_${z}" hidden></div></div>`}).join('');
 $('#libb').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{AU.unlock();snd('pick');const z=b.dataset.z,a=b.dataset.a;
  if(a==='scroll')openBoard(z,{});
  if(a==='sim')openSim(simFor(z));
  if(a==='lab'){closeLib();if(!$('#modal').hidden)closeModal();startMini(z,true)}
  if(a==='read'){const r=$('#ltr_'+z),d=ZD[z];const show=r.hidden;r.hidden=!show;b.setAttribute('aria-expanded',show);
   if(show)r.innerHTML=d.lesson.map(t=>`<p>${t}</p>`).join('')+(d.recap?`<b>Key points</b><ul>${d.recap.map(x=>`<li>${x}</li>`).join('')}</ul>`:'')}})}
function closeLib(){if($('#lib').hidden)return;AU.hush();LIBF=null;$('#lib').hidden=true;$('#lib').innerHTML=''}
