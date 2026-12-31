// 新玩法共用工具：主題、版面、愛心、分數、結算、彩帶、複習紀錄（答錯的題目存在這台瀏覽器）
(function(){
  const CSS=`
  :root{--bg:#faf8f8;--card:#fff;--text:#2b2b2b;--sub:#5b5b5b;--line:#d6d3d1;--accent:#284b63;--ok:#16a34a;--ok-bg:#dcfce7;--bad:#dc2626;--bad-bg:#fee2e2;--chip:#f1f5f9;--gold:#d97706;--gold-bg:#fef3c7;--blue:#2563eb;--blue-bg:#dbeafe;--purple:#7c3aed;--purple-bg:#ede9fe}
  html.dark{--bg:#161618;--card:#1f1f22;--text:#ebebec;--sub:#a8a8ad;--line:#3a3a3f;--accent:#7b97aa;--ok:#4ade80;--ok-bg:#0f2e1c;--bad:#f87171;--bad-bg:#3b1212;--chip:#26262a;--gold:#fbbf24;--gold-bg:#3a2a08;--blue:#60a5fa;--blue-bg:#172554;--purple:#a78bfa;--purple-bg:#2e1f55}
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--text);font-family:"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;font-size:15px;overflow-x:hidden}
  .kw{max-width:860px;margin:0 auto;padding:10px;position:relative}
  .ktop{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
  .ktop h2{margin:0;font-size:17px} .kst{display:flex;gap:12px;align-items:center;color:var(--sub);font-size:14px;font-variant-numeric:tabular-nums}.kst b{color:var(--text)}
  .khearts.hit{animation:khit .5s}@keyframes khit{20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}
  .kbox{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;min-height:240px;position:relative;overflow:hidden}
  button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:10px;padding:8px 14px;cursor:pointer;transition:transform .1s,border-color .2s}
  button:hover{border-color:var(--accent)} button:active{transform:scale(.97)} button:disabled{opacity:.45;cursor:default}
  button.primary{background:var(--accent);color:#fff;border-color:var(--accent);padding:10px 22px;font-weight:700}
  .brief{display:flex;gap:14px;align-items:flex-start;background:var(--chip);border-radius:12px;padding:14px;margin:4px 0 12px}
  .brief .ava{font-size:40px;line-height:1} .brief>div>b:first-child{display:block;margin-bottom:4px} .brief p{margin:0;line-height:1.75}
  .center{text-align:center} .muted{color:var(--sub);font-size:13px}
  .rule{background:var(--gold-bg);border:1px solid var(--gold);border-radius:10px;padding:8px 12px;line-height:1.7;margin:8px 0}
  .fb{margin-top:10px;padding:10px 12px;border-radius:10px;line-height:1.7;display:none}
  .fb.ok{display:block;background:var(--ok-bg);border:1px solid var(--ok)} .fb.bad{display:block;background:var(--bad-bg);border:1px solid var(--bad)}
  .float{position:absolute;font-weight:800;color:var(--ok);pointer-events:none;animation:kup 1s forwards;z-index:9}.float.neg{color:var(--bad)}
  @keyframes kup{to{transform:translateY(-36px);opacity:0}}
  .big{font-size:42px;font-weight:800;color:var(--gold);margin:4px 0} .stars{font-size:38px;letter-spacing:6px}
  ul.rev{text-align:left;line-height:1.8;margin:10px auto;max-width:640px;padding-left:20px}
  .revbox{background:var(--purple-bg);border:1px solid var(--purple);border-radius:10px;padding:8px 12px;margin:8px 0;text-align:left;line-height:1.7}
  .shake{animation:ksh .35s}@keyframes ksh{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
  .pop{animation:kpop .35s}@keyframes kpop{50%{transform:scale(1.12)}}
  .conf{position:fixed;top:-10px;width:8px;height:14px;z-index:99;animation:kfall linear forwards;border-radius:2px}@keyframes kfall{to{transform:translateY(105vh) rotate(720deg)}}`;

  window.GameKit=function(opt){
    try{ if((localStorage.getItem('theme')||'')==='dark' || (!localStorage.getItem('theme') && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark'); }catch(e){}
    const st=document.createElement('style'); st.textContent=CSS+(opt.css||''); document.head.appendChild(st);
    const root=document.getElementById('game');
    root.innerHTML=`<div class="kw" id="kW"><div class="ktop"><h2 id="kStage"></h2><div class="kst"><span class="khearts" id="kHearts"></span><span>分數 <b id="kScore">0</b></span>${opt.extraStat||''}</div></div><div class="kbox" id="kMain"></div></div>`;
    const $=id=>document.getElementById(id);
    const K={ $, main:$('kMain'), test:location.hash==='#test', score:0, hearts:0, maxH:opt.hearts||3, right:0, total:0, wrongs:[] };
    const RK='review-'+opt.key, BK='game-best-'+opt.key;
    K.stage=t=>$('kStage').textContent=t;
    K.hud=()=>{ $('kScore').textContent=K.score; $('kHearts').textContent='❤️'.repeat(Math.max(0,K.hearts))+'🤍'.repeat(Math.max(0,K.maxH-K.hearts)); };
    K.reset=()=>{ K.score=0; K.hearts=K.test?99:K.maxH; if(K.test) K.maxH=99; K.right=0; K.total=0; K.wrongs=[]; K.hud(); };
    K.float=(el,txt,neg)=>{ if(!el) return; const r=el.getBoundingClientRect(), w=$('kW').getBoundingClientRect(); const f=document.createElement('div'); f.className='float'+(neg?' neg':''); f.textContent=txt; f.style.left=(r.left-w.left+r.width/2-14)+'px'; f.style.top=(r.top-w.top-4)+'px'; $('kW').appendChild(f); setTimeout(()=>f.remove(),1000); };
    K.add=(n,el)=>{ K.score=Math.max(0,K.score+n); K.hud(); if(el) K.float(el,(n>0?'+':'')+n,n<0); };
    K.good=(n,el)=>{ K.right++; K.total++; K.add(n,el); };
    // 答錯：記下來給結算和下次複習；回傳 true 代表愛心用完
    K.miss=(rec,costHeart=true)=>{ K.total++; if(rec){ K.wrongs.push(rec); } if(costHeart){ K.hearts--; const h=$('kHearts'); h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); } K.hud(); return K.hearts<=0; };
    // 複習紀錄
    K.review={
      get(){ try{ return JSON.parse(localStorage.getItem(RK)||'[]'); }catch(e){ return []; } },
      ids(){ return new Set(this.get().map(x=>x.id)); },
      save(){ const old=this.get().filter(x=>!K._cleared.has(x.id)); const m=new Map(old.map(x=>[x.id,x])); K.wrongs.forEach(x=>{ if(x.id) m.set(x.id,{id:x.id,s:x.s,a:x.a,w:x.w,t:Date.now()}); }); const arr=[...m.values()].slice(-40); try{ localStorage.setItem(RK,JSON.stringify(arr)); }catch(e){} return arr; },
      clear(){ try{ localStorage.removeItem(RK);}catch(e){} }
    };
    K._cleared=new Set(); K.cleared=id=>K._cleared.add(id); // 這次答對了，就從複習清單拿掉
    // 把上次答錯的排到前面
    K.prioritize=(arr,idf)=>{ const ids=K.review.ids(); return arr.filter(x=>ids.has(idf(x))).concat(arr.filter(x=>!ids.has(idf(x)))); };
    K.shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    K.reviewHtml=()=>{ const r=K.review.get(); if(!r.length) return ''; return `<div class="revbox">📒 <b>上次答錯 ${r.length} 題</b>，這次會先出這些：<ul class="rev" style="margin:4px 0">${r.slice(-5).map(x=>`<li>${x.s}</li>`).join('')}</ul><button id="kClr" style="font-size:12px;padding:3px 10px">清掉複習紀錄</button></div>`; };
    K.intro=(html,go)=>{ K.reset(); K.stage(opt.title); let best=0; try{best=+localStorage.getItem(BK)||0}catch(e){}
      K.main.innerHTML=`<div class="brief"><div class="ava">${opt.story.avatar}</div><div><b>你是：${opt.story.role}</b><p>${opt.story.brief}</p></div></div>${html}${K.reviewHtml()}
        <p class="muted center">❤️ 有 ${K.maxH} 顆愛心。答錯的題目會記在這台瀏覽器，下次先考。${best?`　最高分：<b>${best}</b>`:''}</p><p class="center" style="margin-top:10px"><button class="primary" id="kGo">開始</button></p>`;
      const c=$('kClr'); if(c) c.onclick=()=>{ K.review.clear(); c.parentNode.remove(); };
      $('kGo').onclick=go; };
    K.confetti=()=>{ const cs=['#f59e0b','#10b981','#3b82f6','#ef4444','#8b5cf6','#ec4899']; for(let i=0;i<70;i++){ const d=document.createElement('div'); d.className='conf'; d.style.left=Math.random()*100+'vw'; d.style.background=cs[i%cs.length]; d.style.animationDuration=(1.6+Math.random()*1.6)+'s'; d.style.animationDelay=(Math.random()*.6)+'s'; document.body.appendChild(d); setTimeout(()=>d.remove(),4000);} };
    K.result=(win,extra,again)=>{ const ratio=K.total?K.right/K.total:1; const stars=!win?0:(ratio>=0.9&&K.hearts>=K.maxH)?3:ratio>=0.7?2:1;
      if(win) try{localStorage.setItem('rpg-clear-'+(opt.key||opt.title),opt.title||document.title)}catch(e){}
      let prev=0; try{prev=+localStorage.getItem(BK)||0}catch(e){} const rec=win&&K.score>prev; if(rec) try{localStorage.setItem(BK,K.score)}catch(e){}
      const saved=K.review.save();
      K.stage(win?'任務完成':'任務失敗');
      K.main.innerHTML=`<div class="center">${win?`<div class="stars">${[0,1,2].map(i=>i<stars?'⭐':'☆').join('')}</div>`:'<div style="font-size:44px">💔</div>'}
        <div class="big">${K.score} 分</div><div class="brief" style="max-width:600px;margin:8px auto"><div class="ava">${opt.story.avatar}</div><div><p>${win?opt.story.win:opt.story.lose}</p></div></div>
        ${extra||''}<p>答對 <b>${K.right} / ${K.total}</b></p>${rec?'<p style="font-weight:800;color:var(--gold)">🏆 新的最高分！</p>':prev?`<p class="muted">最高分：${prev}</p>`:''}
        ${K.wrongs.length?`<p class="muted" style="margin-top:10px">這次答錯的（已存進複習紀錄，下次先考）：</p><ul class="rev">${K.wrongs.map(x=>`<li><b>${x.s}</b> → ${x.a}：${x.w}</li>`).join('')}</ul>`:(saved.length?`<p class="muted">複習紀錄還有 ${saved.length} 題，下次會先出。</p>`:'<p class="muted">複習紀錄清空了 🎉</p>')}
        <p style="margin-top:12px"><button class="primary" id="kAgain">${win?'再玩一次':'再挑戰一次'}</button></p></div>`;
      $('kAgain').onclick=again; if(win&&stars>=2) K.confetti(); };
    try{ const fe=window.frameElement; if(fe){ const fit=()=>fe.style.height=(document.documentElement.scrollHeight+4)+'px'; new ResizeObserver(fit).observe(document.body); fit(); } }catch(e){}
    return K;
  };
})();
