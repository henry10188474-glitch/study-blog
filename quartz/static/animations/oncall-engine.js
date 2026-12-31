// 維運守候引擎：runOncall({key,title,story,acts,events,base,gauges,budget,pick,shift,rule,lowBad})
(function(){
const CSS=`
.hud{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center}
.clock{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;background:#111827;color:#4ade80;border-radius:8px;padding:2px 10px}
.sat{height:14px;background:var(--chip);border-radius:99px;overflow:hidden}.sat i{display:block;height:100%;background:var(--ok);transition:width .4s,background .4s}
.sat i.mid{background:var(--gold)}.sat i.low{background:var(--bad)}
.money{font-weight:800}
.gauges{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}
.g{background:var(--chip);border-radius:10px;padding:8px;text-align:center}
.g b{display:block;font-size:20px;font-variant-numeric:tabular-nums;transition:color .3s}.g small{color:var(--sub);font-size:12px}
.g.warn b{color:var(--gold)}.g.hot b{color:var(--bad)}.g.hot{animation:kpop 1s infinite}
.evs{display:flex;flex-direction:column;gap:6px;margin-top:10px;min-height:64px}
.ev{border:2px solid var(--bad);background:var(--bad-bg);border-radius:10px;padding:8px 10px;cursor:pointer;line-height:1.6;font-size:14px}
.ev.sel{outline:3px solid var(--gold)} .ev .st{font-size:12.5px;color:var(--sub)}
.ev.ok{border-color:var(--ok);background:var(--ok-bg);cursor:default}
.quiet{color:var(--sub);font-size:13.5px;text-align:center;padding:16px;border:1.5px dashed var(--line);border-radius:10px}
.acts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}
.acts button{font-size:13px;padding:7px 4px;line-height:1.35}
.acts button i{display:block;font-style:normal;font-size:11px;color:var(--gold)}
.log{margin-top:8px;font-size:13.5px;line-height:1.6;min-height:42px;padding:6px 10px;border-radius:8px;background:var(--chip)}
@media (max-width:560px){.gauges{grid-template-columns:repeat(2,1fr)}.acts{grid-template-columns:repeat(3,1fr)}}`;
window.runOncall=function(cfg){
const K=GameKit({key:cfg.key,title:cfg.title,hearts:cfg.hearts||3,css:CSS,story:cfg.story});
const SHIFT=cfg.shift||120, PICK=cfg.pick||6, BUDGET=cfg.budget||8, ACTS=cfg.acts, EVENTS=cfg.events, BASE=cfg.base; let tm, sec, sat, money, active, sel, done, plan, metrics, over;
function intro(){ clearInterval(tm); K.intro(`<div class="rule">怎麼玩：救火十分鐘（實際大約兩分鐘）。一次會挑 ${PICK} 個狀況出來。<b>先點紅色的狀況，再點下面的對策</b>。${cfg.rule||''}</div>`,start); }
function start(){ over=false; sec=0; sat=100; money=BUDGET; active=[]; sel=null; done=0; metrics=Object.assign({},BASE);
  const pool=K.prioritize(K.shuffle(EVENTS),e=>e.id).slice(0,PICK); plan=pool.map((e,i)=>({e,at:6+i*17}));
  K.stage('救火中');
  K.main.innerHTML=`<div class="hud"><span class="clock" id="rClock">${cfg.clock||22}:00</span><div><div class="muted">使用者滿意度</div><div class="sat"><i id="rSat" style="width:100%"></i></div></div><span>預算 <span class="money" id="rMoney">$${BUDGET}</span></span></div>
   <div class="gauges">${cfg.gauges.map(g=>`<div class="g" id="g${g.k}"><b></b><small>${g.n}</small></div>`).join('')}</div>
   <div class="evs" id="rEvs"></div><div class="acts" id="rActs"></div><div class="log" id="rLog">一切正常，喝口咖啡……</div>`;
  Object.entries(ACTS).forEach(([k,[n,c]])=>{ const b=document.createElement('button'); b.dataset.k=k; b.innerHTML=`${n}${c?`<i>$${c}</i>`:'<i>&nbsp;</i>'}`; b.onclick=()=>act(k,b); document.getElementById('rActs').appendChild(b); });
  drawEvs(); paint(); tm=setInterval(tick,1000); }
function target(){ const t=Object.assign({},BASE); active.filter(a=>!a.ok).forEach(a=>Object.entries(a.e.m).forEach(([k,v])=>{ t[k]= (cfg.lowBad||[]).includes(k)?Math.min(t[k],v):Math.max(t[k],v); })); return t; }
function paint(){ const t=target(); for(const k in metrics){ metrics[k]+= (t[k]-metrics[k])*0.45; }
  const set=(id,txt,lvl)=>{ const g=document.getElementById(id); if(!g) return; g.querySelector('b').textContent=txt; g.className='g'+(lvl?' '+lvl:''); };
  cfg.gauges.forEach(g=>set('g'+g.k,g.fmt(metrics[g.k]),g.lvl(metrics[g.k])));
  const s=document.getElementById('rSat'); if(s){ s.style.width=Math.max(0,sat)+'%'; s.className=sat<30?'low':sat<60?'mid':''; }
  const m=document.getElementById('rMoney'); if(m) m.textContent='$'+money;
  const c=document.getElementById('rClock'); if(c){ const g=Math.floor(sec/SHIFT*600); c.textContent=`${cfg.clock||22}:${String(Math.min(10,Math.floor(g/60))).padStart(2,'0')}:${String(g%60).padStart(2,'0')}`; } }
function drawEvs(){ const box=document.getElementById('rEvs'); if(!box) return; const open=active.filter(a=>!a.ok);
  if(!active.length){ box.innerHTML='<div class="quiet">目前沒有狀況。</div>'; return; }
  if(sel&&sel.ok) sel=null; if(!sel&&open.length) sel=open[0];
  box.innerHTML=''; active.slice(-4).forEach(a=>{ const d=document.createElement('div'); d.className='ev'+(a.ok?' ok':'')+(a===sel?' sel':'');
    d.innerHTML=`<b>${a.ok?'✅ ':''}${a.e.t}</b><div class="st">${a.ok?'已處理（'+a.e.src+'）':`第 ${a.step+1} / ${a.e.need.length} 步　${a===sel?'👈 對策會用在這個狀況':'點我選這個狀況'}`}</div>`;
    if(!a.ok) d.onclick=()=>{ sel=a; drawEvs(); }; box.appendChild(d); }); }
function tick(){ if(over) return; sec++;
  plan.filter(p=>p.at===sec).forEach(p=>{ active.push({e:p.e,step:0,ok:false,t0:sec}); document.getElementById('rLog').innerHTML=`🚨 <b>${p.e.t}</b>`; drawEvs(); });
  const open=active.filter(a=>!a.ok).length; sat-=open*1.6; paint();
  if(sat<=0) return end(false);
  if(sec>=SHIFT || (done===PICK && sec>plan[plan.length-1].at)) return end(true); }
function act(k,btn){ if(over) return; const log=document.getElementById('rLog'); const [n,c]=ACTS[k];
  if(!sel){ log.innerHTML='目前沒有要處理的狀況，先別亂動。'; return; }
  if(c>money){ log.innerHTML=`預算不夠了（需要 $${c}，剩 $${money}）。`; btn.classList.add('shake'); setTimeout(()=>btn.classList.remove('shake'),400); return; }
  const a=sel, E=a.e; money-=c;
  if(E.need[a.step]===k){ log.innerHTML=`✔ <b>${n}</b>：${E.step[a.step]}`; a.step++; K.add(30,btn);
    if(a.step>=E.need.length){ a.ok=true; done++; const fast=Math.max(0,20-(sec-a.t0)); K.good(60+fast*4,btn); K.cleared(E.id); sat=Math.min(100,sat+8); } }
  else { btn.classList.add('shake'); setTimeout(()=>btn.classList.remove('shake'),400); sat-=8; K.add(-15,btn);
    const why=E.no[k]||E.no._; log.innerHTML=`✘ <b>${n}</b> 沒用。${why}`;
    if(K.miss({id:E.id,s:E.t,a:E.need.map(x=>ACTS[x][0]).join(' → '),w:why+`（${E.src}）`})) return end(false); }
  drawEvs(); paint(); }
function end(win){ over=true; clearInterval(tm); const left=Math.max(0,Math.round(sat));
  if(win){ K.add(left*3+money*20); }
  K.result(win&&sat>0,`<p>處理了 <b>${done}</b> / ${PICK} 個狀況，滿意度剩 <b>${left}%</b>，預算剩 <b>$${money}</b>${win?`（加分 ${left*3+money*20}）`:''}</p>`,intro); }
intro();
};
})();
