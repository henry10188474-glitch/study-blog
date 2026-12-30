// 除錯偵探引擎：runDetective({key,title,story,cases,per,ask})
(function(){
const CSS=`
.case{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.case h3{margin:0;font-size:16px}
.tag{font-size:12px;padding:2px 8px;border-radius:99px;background:var(--purple-bg);color:var(--purple);font-weight:700}
.sym{background:var(--bad-bg);border-left:4px solid var(--bad);border-radius:8px;padding:8px 12px;margin:8px 0;line-height:1.7}
.ev{background:#111827;color:#e5e7eb;border-radius:8px;padding:8px 10px;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;white-space:pre-wrap;margin:6px 0;line-height:1.55}
.file{border:1px solid var(--line);border-radius:10px;overflow:hidden;margin-top:8px}
.fname{background:var(--chip);padding:5px 10px;font-size:12.5px;font-weight:700;display:flex;justify-content:space-between}
.ln{display:grid;grid-template-columns:34px 1fr;font-family:ui-monospace,Consolas,monospace;font-size:13px;cursor:pointer;border-top:1px solid transparent;transition:background .15s}
.ln:hover{background:var(--gold-bg)}
.ln span{color:var(--sub);text-align:right;padding:3px 8px 3px 0;user-select:none;border-right:1px solid var(--line)}
.ln code{padding:3px 10px;white-space:pre-wrap;word-break:break-all}
.ln.hint{background:var(--gold-bg)} .ln.found{background:var(--ok-bg);cursor:default} .ln.found code{text-decoration:line-through;color:var(--ok)}
.ln.wrong{background:var(--bad-bg);animation:ksh .35s}
.fix{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;background:var(--ok-bg);border-radius:6px;padding:4px 8px;margin-top:4px;white-space:pre-wrap}
.tools{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}
.pts{font-weight:800;color:var(--gold)}
.stamp{position:absolute;right:16px;top:190px;border:4px solid var(--ok);color:var(--ok);font-size:26px;font-weight:900;padding:4px 14px;border-radius:10px;transform:rotate(-12deg);animation:kpop .5s;background:var(--card);opacity:.92;z-index:5}`;
window.runDetective=function(cfg){
const K=GameKit({key:cfg.key,title:cfg.title,hearts:cfg.hearts||3,css:CSS,story:cfg.story});
const CASES=cfg.cases;
const PER=cfg.per||5; let order=[], ci=0, hintUsed=0, found=new Set(), solved=0;
function intro(){ K.intro(`<div class="rule">怎麼玩：每次 ${PER} 個案件。先看紅色的症狀和黑色的證據，再點設定檔裡有問題的那一行。提示最多兩次，每次少 30 分；點錯行扣一顆愛心。</div>`,()=>{ order=K.prioritize(K.shuffle(CASES),c=>c.id).slice(0,PER); ci=0; solved=0; show(); }); }
function show(){ const C=order[ci]; hintUsed=0; found=new Set(); K.stage(`案件 ${ci+1} / ${order.length}：${C.title}`);
  K.main.innerHTML=`<div class="case"><h3>📁 ${C.title}</h3><span class="tag">${C.tag}</span></div><div class="sym">😵 ${C.sym}</div><div class="ev">${C.ev.replace(/</g,'&lt;')}</div>
   <div class="file"><div class="fname"><span>📄 ${C.file}</span><span class="muted">${C.ask||cfg.ask||'點有問題的那一行'}${C.bugs.length>1?`（共 ${C.bugs.length} 行）`:''}</span></div><div id="dLines"></div></div>
   <div class="tools"><span>這案最高 <span class="pts" id="dPts">150</span> 分</span><button id="dHint">💡 給我提示（剩 2 次）</button></div><div class="fb" id="dFb"></div>`;
  const box=document.getElementById('dLines');
  C.lines.forEach((l,i)=>{ const d=document.createElement('div'); d.className='ln'; d.innerHTML=`<span>${i+1}</span><code>${l.replace(/</g,'&lt;')||' '}</code>`; d.onclick=()=>pick(i,d); box.appendChild(d); });
  document.getElementById('dHint').onclick=hint; }
const maxPts=()=>150-hintUsed*30;
function hint(){ const C=order[ci]; if(hintUsed>=2) return; const f=document.getElementById('dFb'); f.className='fb ok'; f.style.background='var(--gold-bg)'; f.style.borderColor='var(--gold)';
  f.innerHTML=`💡 提示 ${hintUsed+1}：${C.hints[hintUsed]}`; hintUsed++; document.getElementById('dPts').textContent=maxPts();
  if(hintUsed===2){ const ls=document.querySelectorAll('.ln'); const b=C.bugs[0]; [b-1,b,b+1].forEach(i=>ls[i]&&ls[i].classList.add('hint')); }
  const h=document.getElementById('dHint'); h.textContent=hintUsed>=2?'💡 沒有提示了':`💡 給我提示（剩 ${2-hintUsed} 次）`; h.disabled=hintUsed>=2; }
function pick(i,el){ const C=order[ci]; if(found.size===C.bugs.length||el.classList.contains('found')) return;
  const f=document.getElementById('dFb'); f.style.background=''; f.style.borderColor='';
  if(C.bugs.includes(i)){ found.add(i); el.classList.add('found'); el.insertAdjacentHTML('beforeend','');
    if(found.size===C.bugs.length){ K.good(maxPts(),el); K.cleared(C.id); solved++;
      f.className='fb ok'; f.innerHTML=`<b>破案！</b>${C.why}<div class="fix">改成：\n${C.fix.replace(/</g,'&lt;')}</div>`;
      const s=document.createElement('div'); s.className='stamp'; s.textContent='破案'; K.main.appendChild(s);
      const p=document.createElement('p'); p.className='center'; p.innerHTML=`<button class="primary">${ci+1<order.length?'下一個案件 ▶':'看結算 ▶'}</button>`; p.firstChild.onclick=()=>{ ci++; ci<order.length?show():K.result(true,`<p>破了 <b>${solved}</b> / ${order.length} 案</p>`,intro); }; K.main.appendChild(p); }
    else { f.className='fb ok'; f.textContent=`找到一行了，還有 ${C.bugs.length-found.size} 行。`; } }
  else { el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong'); f.className='fb bad'; f.textContent=`第 ${i+1} 行沒問題，扣一顆愛心。再對照一次證據。`; K.add(-20,el);
    if(K.miss({id:C.id,s:`${C.title}（${C.file}）`,a:`第 ${C.bugs.map(b=>b+1).join('、')} 行`,w:C.why})) setTimeout(()=>K.result(false,`<p>破了 <b>${solved}</b> 案</p>`,intro),900); } }
intro();
};
})();
