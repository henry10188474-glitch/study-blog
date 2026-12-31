// 部落格小遊戲共用引擎 v2：故事任務、愛心、倒數計時、星星、最高分
// 玩法：order（照順序點）、pick（選擇題，有倒數）、sort（拖拉分類）、match（翻牌配對）、blitz（限時對錯，按鈕文字可換）、hop（在拓樸圖上一站一站送封包）
// 用法：<div id="game"></div> 後呼叫 runGame(config)
(function(){
  const CSS=`
  :root{--bg:#faf8f8;--card:#fff;--text:#2b2b2b;--sub:#5b5b5b;--line:#d6d3d1;--accent:#284b63;--ok:#16a34a;--ok-bg:#dcfce7;--bad:#dc2626;--bad-bg:#fee2e2;--chip:#f1f5f9;--gold:#d97706;--sel:#fef3c7}
  html.dark{--bg:#161618;--card:#1f1f22;--text:#ebebec;--sub:#a8a8ad;--line:#3a3a3f;--accent:#7b97aa;--ok:#4ade80;--ok-bg:#0f2e1c;--bad:#f87171;--bad-bg:#3b1212;--chip:#26262a;--gold:#fbbf24;--sel:#3a2a08}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font-family:"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;font-size:15px;overflow-x:hidden}
  .gw{max-width:820px;margin:0 auto;padding:10px;position:relative}
  .top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
  .top h2{margin:0;font-size:17px}
  .stats{display:flex;gap:12px;align-items:center;color:var(--sub);font-size:14px;font-variant-numeric:tabular-nums}.stats b{color:var(--text)}
  .hearts{font-size:17px;letter-spacing:1px}
  .hearts.hit{animation:hit .5s}@keyframes hit{20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}
  .box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;min-height:200px}
  .center{text-align:center}
  button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:10px;padding:8px 14px;cursor:pointer;transition:transform .1s,border-color .2s,background .2s}
  button:hover{border-color:var(--accent)} button:active{transform:scale(.97)}
  button.primary{background:var(--accent);color:#fff;border-color:var(--accent);padding:10px 22px;font-weight:700}
  .brief{display:flex;gap:14px;align-items:flex-start;text-align:left;background:var(--chip);border-radius:12px;padding:14px;margin:6px 0 12px}
  .ava{font-size:40px;line-height:1}
  .brief b{display:block;margin-bottom:4px}
  .brief p{margin:0;line-height:1.75}
  .mlist{text-align:left;margin:8px auto;max-width:520px;line-height:1.9;padding-left:0;list-style:none}
  .mlist li span{display:inline-block;min-width:64px;font-weight:700;color:var(--accent)}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:12px}
  .grid.c2{grid-template-columns:1fr 1fr}.grid.c3{grid-template-columns:repeat(3,1fr)}
  @media (max-width:560px){.grid,.grid.c3{grid-template-columns:repeat(2,1fr)}.grid.c2{grid-template-columns:1fr}}
  .grid button{min-height:52px;font-weight:700}
  .grid.c2 button{text-align:left;font-weight:500;line-height:1.5}
  .grid button.ok{background:var(--ok-bg);border-color:var(--ok);color:var(--ok);cursor:default}
  .grid button.bad{background:var(--bad-bg);border-color:var(--bad)}
  .grid button.used{opacity:.35;cursor:default}
  .path{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin-top:10px;min-height:36px}
  .path span{padding:5px 10px;border-radius:8px;font-size:13.5px}
  .path .fill{background:var(--ok-bg);border:1px solid var(--ok);color:var(--ok);font-weight:700;animation:pop .3s}
  .path .empty{border:1px dashed var(--line);color:var(--sub)} .path .arr{color:var(--sub)}
  .scene{background:var(--chip);border-radius:10px;padding:10px 12px;line-height:1.75;margin-top:6px}
  .scene code{font-family:ui-monospace,Consolas,monospace;font-size:13px;background:var(--card);padding:1px 5px;border-radius:5px}
  .term{font-size:26px;font-weight:800;margin:6px 0 2px}
  .q{color:var(--sub)}
  .fb{margin-top:12px;padding:10px 12px;border-radius:10px;line-height:1.7;display:none}
  .fb.ok{display:block;background:var(--ok-bg);border:1px solid var(--ok)} .fb.bad{display:block;background:var(--bad-bg);border:1px solid var(--bad)}
  .tbar{height:8px;background:var(--chip);border-radius:99px;margin-top:12px;overflow:hidden}.tbar i{display:block;height:100%;background:var(--ok);transition:width .25s linear,background .3s}
  .tbar i.warn{background:var(--gold)} .tbar i.hot{background:var(--bad)}
  .shake{animation:sh .35s}@keyframes sh{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
  .pop{animation:pop .35s}@keyframes pop{50%{transform:scale(1.12)}}
  .float{position:absolute;font-weight:800;color:var(--ok);pointer-events:none;animation:up 1s forwards;z-index:5}
  @keyframes up{to{transform:translateY(-40px);opacity:0}}
  .big{font-size:42px;font-weight:800;color:var(--gold);margin:4px 0}
  .stars{font-size:38px;letter-spacing:6px}
  .stars span{display:inline-block;animation:pop .5s backwards}
  ul.rev{text-align:left;line-height:1.8;margin:10px auto;max-width:600px;padding-left:20px}
  .muted{color:var(--sub);font-size:13px}
  /* sort */
  .tray{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:46px;margin:10px 0}
  .card{padding:8px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);cursor:grab;font-weight:700;font-size:14px;user-select:none;touch-action:none}
  .card.sel{border-color:var(--gold);background:var(--sel);transform:translateY(-3px)}
  .bins{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
  .bin{border:2px dashed var(--line);border-radius:12px;padding:8px;min-height:92px;cursor:pointer;transition:border-color .2s,background .2s}
  .bin.over,.bin.ready{border-color:var(--accent);background:var(--chip)}
  .bin h5{margin:0 0 6px;font-size:14px}
  .bin .in{display:flex;flex-wrap:wrap;gap:4px}
  .bin .in span{font-size:12px;padding:3px 7px;border-radius:7px;background:var(--ok-bg);color:var(--ok);font-weight:700;animation:pop .3s}
  /* match */
  .mgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px;perspective:800px}
  @media (max-width:560px){.mgrid{grid-template-columns:repeat(3,1fr)}}
  .mc{position:relative;height:84px;cursor:pointer;transform-style:preserve-3d;transition:transform .45s}
  .mc.up,.mc.done{transform:rotateY(180deg)}
  .mc div{position:absolute;inset:0;border-radius:10px;display:flex;align-items:center;justify-content:center;text-align:center;padding:6px;backface-visibility:hidden;font-size:13px;font-weight:700;line-height:1.35}
  .mc .back{background:var(--accent);color:#fff;font-size:24px}
  .mc .face{background:var(--card);border:1.5px solid var(--line);transform:rotateY(180deg)}
  .mc.done .face{background:var(--ok-bg);border-color:var(--ok);color:var(--ok)}
  /* blitz */
  .bq{font-size:19px;font-weight:700;line-height:1.6;min-height:92px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px}
  .yn{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
  .yn button{font-size:20px;font-weight:800;padding:16px}
  .yn .y{border-color:var(--ok);color:var(--ok)} .yn .n{border-color:var(--bad);color:var(--bad)}
  .flash-ok{animation:fok .4s}@keyframes fok{50%{background:var(--ok-bg)}}
  .flash-bad{animation:fbad .4s}@keyframes fbad{50%{background:var(--bad-bg)}}
  /* hop */
  .topo{width:100%;height:auto;display:block;margin-top:8px;background:var(--chip);border-radius:12px}
  .topo .ln{stroke:var(--line);stroke-width:4;transition:stroke .3s}
  .topo .ln.on{stroke:var(--ok)} .topo .ln.badl{stroke:var(--bad)}
  .topo .lt{font-size:11px;fill:var(--sub)}
  .topo .nd{cursor:pointer}
  .topo .nd rect{fill:var(--card);stroke:var(--line);stroke-width:2;transition:stroke .2s,fill .2s}
  .topo .nd:hover rect{stroke:var(--accent)}
  .topo .nd.cur rect{stroke:var(--gold);stroke-width:3;fill:var(--sel)}
  .topo .nd.goal rect{stroke-dasharray:5 3;stroke:var(--accent)}
  .topo .nd.ok rect{stroke:var(--ok);fill:var(--ok-bg)}
  .topo .nd.bad rect{stroke:var(--bad);fill:var(--bad-bg)}
  .topo .nd text{fill:var(--text);font-size:12px;font-weight:700;pointer-events:none}
  .topo .nd .ic{font-size:20px}
  .topo .nd .sub{font-size:10.5px;font-weight:500;fill:var(--sub)}
  .topo .pk{font-size:22px;transition:transform .45s ease-in-out;pointer-events:none}
  .note{margin-top:8px;font-size:14px;color:var(--sub);min-height:22px;text-align:center}
  .conf{position:fixed;top:-10px;width:8px;height:14px;z-index:9;animation:fall linear forwards;border-radius:2px}
  @keyframes fall{to{transform:translateY(105vh) rotate(720deg)}}`;

  window.runGame=function(cfg){
    try{ if((localStorage.getItem('theme')||'')==='dark' || (!localStorage.getItem('theme') && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark'); }catch(e){}
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    const root=document.getElementById('game');
    root.innerHTML=`<div class="gw" id="gW"><div class="top"><h2 id="gStage"></h2><div class="stats"><span class="hearts" id="gHearts"></span><span>分數 <b id="gScore">0</b></span><span>連對 <b id="gCombo">0</b></span></div></div><div class="box" id="gMain"></div></div>`;
    const $=id=>document.getElementById(id), main=$('gMain');
    const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    const NUM='一二三四五六';
    const story=cfg.story||{avatar:'🎮',role:'挑戰者',brief:cfg.heading||cfg.title,win:'任務完成！',lose:'愛心用完了，再挑戰一次吧。'};
    const MAXH=(location.hash==='#test')?99:(cfg.hearts||3), KEY='game-best-'+(cfg.key||cfg.title);
    let score,combo,best,hearts,wrongs,right,total,timer,stopped;
    const getBest=()=>{try{return +localStorage.getItem(KEY)||0}catch(e){return 0}};
    function hud(){ $('gScore').textContent=score; $('gCombo').textContent=combo; $('gHearts').textContent='❤️'.repeat(hearts)+'🤍'.repeat(MAXH-hearts); }
    function add(n,el){ score=Math.max(0,score+n); hud(); const s=$('gScore'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
      if(n>0&&el){ const r=el.getBoundingClientRect(), w=$('gW').getBoundingClientRect(); const f=document.createElement('div'); f.className='float'; f.textContent='+'+n; f.style.left=(r.left-w.left+r.width/2-14)+'px'; f.style.top=(r.top-w.top-4)+'px'; $('gW').appendChild(f); setTimeout(()=>f.remove(),1000);} }
    function good(el,pts){ combo++; best=Math.max(best,combo); right++; total++; add(pts+Math.min(combo-1,5)*20,el); }
    function miss(rec,costHeart=true){ combo=0; total++; if(rec) wrongs.push(rec); if(costHeart){ hearts--; const h=$('gHearts'); h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); } hud(); return hearts<=0; }
    function nextBtn(label,fn){ const p=document.createElement('p'); p.className='center'; p.style.margin='12px 0 0'; p.innerHTML=`<button class="primary">${label}</button>`; p.firstChild.onclick=fn; main.appendChild(p); p.firstChild.focus(); }
    function clearT(){ clearInterval(timer); timer=null; }

    function intro(){
      clearT(); score=0;combo=0;best=0;hearts=MAXH;wrongs=[];right=0;total=0;stopped=false; hud();
      $('gStage').textContent=cfg.title; const b=getBest();
      main.innerHTML=`<div class="brief"><div class="ava">${story.avatar}</div><div><b>你是：${story.role}</b><p>${story.brief}</p></div></div>
        <ul class="mlist">${cfg.rounds.map((r,i)=>`<li><span>任務 ${NUM[i]}</span>${r.name}</li>`).join('')}</ul>
        <p class="muted center">❤️ 有 ${MAXH} 顆愛心，答錯會扣一顆，扣完任務就失敗。選擇題有倒數，答越快分數越高。${b?`　你的最高分：<b>${b}</b>`:''}</p>
        <p class="center" style="margin-top:12px"><button class="primary" id="gGo">開始任務</button></p>`;
      $('gGo').onclick=()=>roundCard(0);
    }
    function roundCard(r){
      if(r>=cfg.rounds.length) return result(true);
      const R=cfg.rounds[r]; $('gStage').textContent=`任務 ${NUM[r]}：${R.name}`;
      if(!R.mission){ return run(r); }
      main.innerHTML=`<div class="brief"><div class="ava">${R.avatar||story.avatar}</div><div><b>任務 ${NUM[r]}：${R.name}</b><p>${R.mission}</p></div></div>
        <p class="muted center">${R.desc||''}</p><p class="center"><button class="primary" id="gGo">出發</button></p>`;
      $('gGo').onclick=()=>run(r); $('gGo').focus();
    }
    function run(r){ const R=cfg.rounds[r]; const done=()=>{ if(!stopped) roundCard(r+1); };
      ({order:orderRound,pick:pickRound,sort:sortRound,match:matchRound,blitz:blitzRound,hop:hopRound})[R.type](R,r,done); }
    const after=r=> r+1<cfg.rounds.length?`下一個任務 ▶`:'看結算 ▶';
    function failed(){ stopped=true; clearT(); setTimeout(()=>result(false),700); }

    // 照順序點
    function orderRound(R,r,done){
      let k=0;
      (function one(){
        const it=R.items[k]; let n=0;
        $('gStage').textContent=`任務 ${NUM[r]}：${R.name}${R.items.length>1?`（${k+1}/${R.items.length}）`:''}`;
        main.innerHTML=`<p class="center" style="font-weight:700;margin:0">${it.name}</p><p class="q center" style="margin:4px 0 0">${it.hint||'照順序點'}</p>
          <div class="path" id="gPath"></div><div class="grid ${R.cols?'c'+R.cols:''}" id="gGrid"></div><div class="fb" id="gFb"></div>`;
        const draw=()=>$('gPath').innerHTML=it.path.map((p,i)=>`<span class="${i<n?'fill':'empty'}">${i<n?p:'？'}</span>`).join('<span class="arr">→</span>');
        draw();
        shuffle(it.path.map((p,i)=>({p,i})).concat((it.trap||[]).map(p=>({p,i:-1})))).forEach(({p,i})=>{ const b=document.createElement('button'); b.textContent=p;
          b.onclick=()=>{ if(stopped||b.classList.contains('used')||n>=it.path.length) return;
            if(i===n || (i>=0 && it.path[n]===p)){ n++; good(b,40); b.classList.add('used'); draw(); $('gFb').className='fb';
              if(n===it.path.length){ $('gFb').className='fb ok'; $('gFb').textContent='過關！'+(it.why||''); nextBtn(k+1<R.items.length?'下一題':after(r),()=>{k++;k<R.items.length?one():done();}); }
            }else{ const trap=i<0; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake','bad'); setTimeout(()=>b.classList.remove('bad'),450);
              $('gFb').className='fb bad'; $('gFb').textContent= trap?`「${p}」是陷阱，扣一顆愛心。`:`「${p}」有用到，但不是這一步。上一個是「${n?it.path[n-1]:'起點'}」。`;
              add(-15); if(miss(trap?{right:'這一題用不到',s:p,w:it.why||''}:null,trap)) failed(); }
          }; $('gGrid').appendChild(b); });
      })();
    }

    // 選擇題（有倒數）
    function pickRound(R,r,done){
      const qs=shuffle(R.pool).slice(0,R.count||R.pool.length); let k=0; const LIM=R.time||20;
      (function ask(){
        const Q=qs[k]; let locked=false; const opts=Q.o||R.options;
        $('gStage').textContent=`任務 ${NUM[r]}：${R.name}（${k+1}/${qs.length}）`;
        main.innerHTML=(R.termStyle? `<div class="center"><div class="q">第 ${k+1} / ${qs.length} 題</div><div class="term">${Q.s}</div><div class="q">${R.ask||''}</div></div>`
                                   : `<div class="q">${R.label||'情境'}</div><div class="scene">${Q.s}</div><p style="font-weight:700;margin:12px 0 0">${R.ask||'要選哪一個？'}</p>`)
          +`<div class="grid ${R.cols?'c'+R.cols:''}" id="gGrid"></div><div class="tbar"><i id="gT" style="width:100%"></i></div><div class="fb" id="gFb"></div>`;
        const order= R.keepOrder||!Q.o ? opts.map((_,i)=>i) : shuffle(opts.map((_,i)=>i));
        const t0=Date.now();
        const finish=(i,b)=>{ if(locked||stopped) return; locked=true; clearT(); const left=Math.max(0,LIM-(Date.now()-t0)/1000);
          const correctBtn=[...$('gGrid').children].find(x=>+x.dataset.i===Q.a);
          if(i===Q.a){ b.className='ok'; good(b,100+Math.round(left*5)); $('gFb').className='fb ok'; $('gFb').innerHTML=`${R.okWord||'答對了'}${left>LIM*0.6?'，好快！':'！'}${Q.w}`; }
          else{ if(b) b.classList.add('bad','shake'); correctBtn.className='ok'; $('gFb').className='fb bad';
            $('gFb').innerHTML=`${b?'':'⏰ 時間到！'}正確是「${opts[Q.a]}」，扣一顆愛心。${Q.w}`;
            if(miss({right:opts[Q.a],s:Q.s,w:Q.w})) return failed(); }
          nextBtn(k+1<qs.length?'下一題':after(r),()=>{k++;k<qs.length?ask():done();}); };
        order.forEach(i=>{ const b=document.createElement('button'); b.textContent=opts[i]; b.dataset.i=i; b.onclick=()=>finish(i,b); $('gGrid').appendChild(b); });
        clearT(); timer=setInterval(()=>{ const left=LIM-(Date.now()-t0)/1000, el=$('gT'); if(!el) return clearT(); el.style.width=Math.max(0,left/LIM*100)+'%'; el.className=left<LIM*.25?'hot':left<LIM*.5?'warn':''; if(left<=0) finish(-1,null); },200);
      })();
    }

    // 拖拉分類（也可以先點卡片再點框）
    function sortRound(R,r,done){
      const cards=shuffle(R.cards).slice(0,R.count||R.cards.length); let sel=null, left=cards.length;
      main.innerHTML=`<p class="center" style="font-weight:700;margin:0">${R.ask||'把卡片放進對的框'}</p><p class="q center muted" style="margin:4px 0 0">拖過去，或先點卡片、再點框</p>
        <div class="tray" id="gTray"></div><div class="bins" id="gBins"></div><div class="fb" id="gFb"></div>`;
      const bins=R.bins.map((b,i)=>{ const d=document.createElement('div'); d.className='bin'; d.dataset.i=i; d.innerHTML=`<h5>${b}</h5><div class="in"></div>`; $('gBins').appendChild(d); return d; });
      const drop=(c,bi)=>{ if(stopped) return; const C=cards[+c.dataset.k];
        if(C.b===bi){ bins[bi].querySelector('.in').insertAdjacentHTML('beforeend',`<span>${C.t}</span>`); good(bins[bi],60); c.remove(); left--; $('gFb').className='fb ok'; $('gFb').textContent=`✔ ${C.t}：${C.w}`;
          if(!left){ $('gFb').textContent=`全部放對了！`+$('gFb').textContent.replace('✔',' 最後一張'); nextBtn(after(r),done); } }
        else{ c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); $('gFb').className='fb bad'; $('gFb').textContent=`「${C.t}」不是放「${R.bins[bi]}」，扣一顆愛心。提示：${C.hint||'再想想它是做什麼的'}`;
          if(miss({right:R.bins[C.b],s:C.t,w:C.w})) failed(); }
        sel=null; [...document.querySelectorAll('.card')].forEach(x=>x.classList.remove('sel')); bins.forEach(b=>b.classList.remove('ready')); };
      cards.forEach((C,k)=>{ const c=document.createElement('div'); c.className='card'; c.textContent=C.t; c.dataset.k=k; c.draggable=true;
        c.onclick=()=>{ sel=sel===c?null:c; document.querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x===sel)); bins.forEach(b=>b.classList.toggle('ready',!!sel)); };
        c.addEventListener('dragstart',e=>{ e.dataTransfer.setData('text/plain',k); });
        // 觸控拖拉
        c.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch') return; const sx=e.clientX, sy=e.clientY; let moved=false;
          const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy; if(Math.abs(dx)+Math.abs(dy)>8) moved=true; c.style.transform=`translate(${dx}px,${dy}px)`; bins.forEach(b=>{ const rr=b.getBoundingClientRect(); b.classList.toggle('over',ev.clientX>rr.left&&ev.clientX<rr.right&&ev.clientY>rr.top&&ev.clientY<rr.bottom); }); };
          const up=ev=>{ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); c.style.transform=''; const t=bins.find(b=>b.classList.contains('over')); bins.forEach(b=>b.classList.remove('over')); if(moved&&t) drop(c,+t.dataset.i); };
          document.addEventListener('pointermove',mv); document.addEventListener('pointerup',up); });
        $('gTray').appendChild(c); });
      bins.forEach((b,i)=>{ b.addEventListener('dragover',e=>{e.preventDefault();b.classList.add('over');}); b.addEventListener('dragleave',()=>b.classList.remove('over'));
        b.addEventListener('drop',e=>{ e.preventDefault(); b.classList.remove('over'); const c=document.querySelector(`.card[data-k="${e.dataTransfer.getData('text/plain')}"]`); if(c) drop(c,i); });
        b.onclick=()=>{ if(sel) drop(sel,i); }; });
    }

    // 翻牌配對
    function matchRound(R,r,done){
      const pairs=shuffle(R.pairs).slice(0,R.count||6); let open=[], found=0, moves=0, busy=false;
      const deck=shuffle(pairs.flatMap((p,i)=>[{t:p[0],i},{t:p[1],i}]));
      main.innerHTML=`<p class="center" style="font-weight:700;margin:0">${R.ask||'翻兩張，找出一對'}</p><p class="q center muted" style="margin:4px 0 0">翻了 <b id="gMv">0</b> 次，找到 <b id="gFd">0</b> / ${pairs.length} 對</p><div class="mgrid" id="gM"></div><div class="fb" id="gFb"></div>`;
      deck.forEach(d=>{ const c=document.createElement('div'); c.className='mc'; c.innerHTML=`<div class="back">?</div><div class="face">${d.t}</div>`;
        c.onclick=()=>{ if(busy||stopped||c.classList.contains('up')||c.classList.contains('done')) return; c.classList.add('up'); open.push([c,d]);
          if(open.length===2){ moves++; $('gMv').textContent=moves; const [[a,da],[b,db]]=open; open=[];
            if(da.i===db.i){ setTimeout(()=>{ a.classList.add('done'); b.classList.add('done'); },350); found++; $('gFd').textContent=found; good(b,80);
              $('gFb').className='fb ok'; $('gFb').textContent=`✔ ${pairs[da.i][0]} ↔ ${pairs[da.i][1]}`+(pairs[da.i][2]?`：${pairs[da.i][2]}`:'');
              if(found===pairs.length){ const bonus=Math.max(0,(pairs.length*2-moves)*20); if(bonus) add(bonus,b); $('gFb').textContent=`全部配對完成！翻了 ${moves} 次${bonus?`，少翻獎勵 +${bonus}`:''}。`; nextBtn(after(r),done); } }
            else{ busy=true; combo=0; hud(); setTimeout(()=>{ a.classList.remove('up'); b.classList.remove('up'); busy=false; },850); } } };
        $('gM').appendChild(c); });
    }

    // 限時對錯
    function blitzRound(R,r,done){
      const items=shuffle(R.items); let k=0, ok=0; const LIM=R.time||30, t0=Date.now(); let over=false;
      main.innerHTML=`<p class="center q" style="margin:0">${R.ask||'這句話對還是錯？'}　答對 <b id="gOk">0</b> 題</p><div class="tbar"><i id="gT" style="width:100%"></i></div>
        <div class="bq" id="gQ"></div><div class="yn"><button class="y" id="gY">${R.yes||'⭕ 對'}</button><button class="n" id="gN">${R.no||'❌ 錯'}</button></div><div class="fb" id="gFb"></div>`;
      const show=()=>{ $('gQ').textContent=items[k].s; };
      const end=(why)=>{ if(over) return; over=true; clearT(); $('gY').disabled=$('gN').disabled=true;
        $('gQ').textContent=`${why}　答對 ${ok} 題`; $('gFb').className='fb ok'; $('gFb').textContent=ok>=items.length*0.8?'反應超快！':'每一題的解說會在結算時列出來。'; nextBtn(after(r),done); };
      const ans=(v,btn)=>{ if(over||stopped) return; const it=items[k];
        if(v===it.ok){ ok++; $('gOk').textContent=ok; good(btn,50); $('gQ').classList.remove('flash-bad'); void $('gQ').offsetWidth; $('gQ').classList.add('flash-ok'); $('gFb').className='fb'; }
        else{ miss({right:it.ok?(R.yes||'對'):(R.no||'錯'),s:it.s,w:it.w},false); $('gQ').classList.remove('flash-ok'); void $('gQ').offsetWidth; $('gQ').classList.add('flash-bad'); $('gFb').className='fb bad'; $('gFb').textContent=`✘ ${it.s} → ${it.ok?(R.yes||'對'):(R.no||'錯')}。${it.w}`; }
        k++; if(k>=items.length) return end('題目全部答完！'); show(); };
      $('gY').onclick=e=>ans(true,e.target); $('gN').onclick=e=>ans(false,e.target); show();
      clearT(); timer=setInterval(()=>{ const left=LIM-(Date.now()-t0)/1000, el=$('gT'); if(!el) return clearT(); el.style.width=Math.max(0,left/LIM*100)+'%'; el.className=left<LIM*.25?'hot':left<LIM*.5?'warn':''; if(left<=0) end('⏰ 時間到！'); },200);
    }

    // 拓樸送封包：從起點一站一站點下一跳
    function hopRound(R,r,done){
      const W=R.w||600,H=R.h||280, N={}; R.nodes.forEach(n=>N[n.id]=n);
      const adj=(a,b)=>R.links.some(l=>(l[0]===a&&l[1]===b)||(l[0]===b&&l[1]===a));
      const items=R.shuffle===false?R.items:shuffle(R.items); let k=0;
      (function one(){
        const it=items[k]; let cur=it.from, n=0, locked=false;
        $('gStage').textContent=`任務 ${NUM[r]}：${R.name}（${k+1}/${items.length}）`;
        const links=R.links.map((l,i)=>{ const a=N[l[0]],b=N[l[1]]; return `<line class="ln" id="gL${i}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`+(l[2]?`<text class="lt" x="${(a.x+b.x)/2+4}" y="${(a.y+b.y)/2-6}">${l[2]}</text>`:''); }).join('');
        const nodes=R.nodes.map(n=>`<g class="nd" id="gN_${n.id}" data-id="${n.id}"><rect x="${n.x-46}" y="${n.y-26}" width="92" height="52" rx="10"/><text class="ic" x="${n.x-40}" y="${n.y+7}">${n.icon||'🖥️'}</text><text x="${n.x-14}" y="${n.y-2}">${n.label}</text>${n.sub?`<text class="sub" x="${n.x-14}" y="${n.y+14}">${n.sub}</text>`:''}</g>`).join('');
        main.innerHTML=`<div class="q">${R.label||'封包任務'}</div><div class="scene">${it.s}</div>
          <p style="font-weight:700;margin:10px 0 0">${R.ask||'點下一站，把封包送到目的地'}　<span class="muted">（${it.path.length} 跳）</span></p>
          <svg class="topo" viewBox="0 0 ${W} ${H}">${links}${nodes}<text class="pk" id="gPk">📦</text></svg><div class="note" id="gNote">${it.start||''}</div><div class="fb" id="gFb"></div>`;
        const pk=$('gPk'); const place=id=>{ const p=N[id]; pk.setAttribute('transform',`translate(${p.x+28},${p.y-18})`); };
        pk.setAttribute('x',0); pk.setAttribute('y',0); place(cur);
        const mark=()=>{ R.nodes.forEach(x=>{ const g=$('gN_'+x.id); g.classList.toggle('cur',x.id===cur); g.classList.toggle('goal',x.id===it.path[it.path.length-1]&&x.id!==cur); }); };
        mark();
        R.nodes.forEach(x=>{ const g=$('gN_'+x.id); g.onclick=()=>{ if(locked||stopped||x.id===cur) return;
          const li=R.links.findIndex(l=>(l[0]===cur&&l[1]===x.id)||(l[1]===cur&&l[0]===x.id)); const le=li<0?null:$('gL'+li);
          if(li<0){ $('gNote').textContent=`「${x.label}」跟目前位置沒有線連著，封包飛不過去。`; g.classList.add('bad'); setTimeout(()=>g.classList.remove('bad'),450); return; }
          if(x.id===it.path[n]){ le.classList.add('on'); cur=x.id; n++; place(cur); mark(); g.classList.add('ok'); setTimeout(()=>g.classList.remove('ok'),600); good(g,50);
            $('gNote').textContent=(it.notes&&it.notes[n-1])||''; $('gFb').className='fb';
            if(n===it.path.length){ locked=true; $('gFb').className='fb ok'; $('gFb').innerHTML='送達！'+(it.why||''); nextBtn(k+1<items.length?'下一個封包':after(r),()=>{k++;k<items.length?one():done();}); }
          }else{ le.classList.add('badl'); setTimeout(()=>le.classList.remove('badl'),500); g.classList.add('bad'); setTimeout(()=>g.classList.remove('bad'),500);
            $('gFb').className='fb bad'; $('gFb').innerHTML=`走「${x.label}」不對，扣一顆愛心。${(it.wrong&&it.wrong[x.id])||it.hint||'想想這一站是看什麼資訊決定往哪走。'}`;
            add(-15); if(miss({right:it.path.map(p=>N[p].label).join('→'),s:it.s,w:it.why||''})) failed(); }
        }; });
      })();
    }

    function confetti(){ const cs=['#f59e0b','#10b981','#3b82f6','#ef4444','#8b5cf6','#ec4899']; for(let i=0;i<70;i++){ const d=document.createElement('div'); d.className='conf'; d.style.left=Math.random()*100+'vw'; d.style.background=cs[i%cs.length]; d.style.animationDuration=(1.6+Math.random()*1.6)+'s'; d.style.animationDelay=(Math.random()*.6)+'s'; document.body.appendChild(d); setTimeout(()=>d.remove(),4000);} }
    function result(win){
      clearT(); const ratio=total?right/total:1; const stars= !win?0 : (ratio>=0.9&&hearts===MAXH)?3 : ratio>=0.7?2 : 1;
      if(win) try{localStorage.setItem('rpg-clear-'+(cfg.key||cfg.title),cfg.title||document.title)}catch(e){}
      const prev=getBest(), rec=win&&score>prev; if(rec) try{localStorage.setItem(KEY,score)}catch(e){}
      $('gStage').textContent=win?'任務完成':'任務失敗';
      main.innerHTML=`<div class="center">
        ${win?`<div class="stars">${[0,1,2].map(i=>`<span style="animation-delay:${i*.15}s">${i<stars?'⭐':'☆'}</span>`).join('')}</div>`:'<div style="font-size:44px">💔</div>'}
        <div class="big">${score} 分</div>
        <div class="brief" style="max-width:560px;margin:8px auto"><div class="ava">${story.avatar}</div><div><p>${win?story.win:story.lose}</p></div></div>
        <p>答對 <b>${right} / ${total}</b>，最高連對 <b>${best}</b>，剩下 ${'❤️'.repeat(Math.max(0,hearts))||'0 顆愛心'}</p>
        ${rec?'<p style="font-weight:800;color:var(--gold)">🏆 新的最高分！</p>':prev?`<p class="muted">最高分：${prev}</p>`:''}
        ${wrongs.length?`<p class="q" style="margin-top:12px">答錯的再看一次：</p><ul class="rev">${wrongs.map(x=>`<li><b>${String(x.s).replace(/<[^>]+>/g,'').slice(0,46)}</b> → ${x.right}：${x.w}</li>`).join('')}</ul>`:''}
        <p style="margin-top:14px"><button class="primary" id="gAgain">${win?'再玩一次（題目會換）':'再挑戰一次'}</button></p></div>`;
      $('gAgain').onclick=intro; if(win&&stars>=2) confetti();
    }
    intro();
    try{ const fe=window.frameElement; if(fe){ const fit=()=>fe.style.height=(document.documentElement.scrollHeight+4)+'px'; new ResizeObserver(fit).observe(document.body); fit(); } }catch(e){}
  };
})();
