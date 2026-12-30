// 部落格互動動畫共用引擎：方塊＋一顆移動的標籤＋逐步說明，可切換多個情境
// 用法：<div id="anim"></div> 後呼叫 runAnim(config)
(function(){
  const CSS=`
  :root{--bg:#faf8f8;--card:#fff;--text:#2b2b2b;--sub:#5b5b5b;--line:#d6d3d1;--accent:#284b63;--hi:#eef2ff;
    --blue:#2563eb;--green:#16a34a;--purple:#7c3aed;--orange:#d97706;--red:#dc2626;--gray:#64748b;--pink:#db2777;--teal:#0d9488;
    --blue-bg:#dbeafe;--green-bg:#dcfce7;--purple-bg:#ede9fe;--orange-bg:#fef3c7;--red-bg:#fee2e2;--gray-bg:#f1f5f9;--pink-bg:#fce7f3;--teal-bg:#ccfbf1}
  html.dark{--bg:#161618;--card:#1f1f22;--text:#ebebec;--sub:#a8a8ad;--line:#3a3a3f;--accent:#7b97aa;--hi:#1e2440;
    --blue:#60a5fa;--green:#4ade80;--purple:#a78bfa;--orange:#fbbf24;--red:#f87171;--gray:#94a3b8;--pink:#f472b6;--teal:#2dd4bf;
    --blue-bg:#172554;--green-bg:#0f2e1c;--purple-bg:#2e1f55;--orange-bg:#3a2a08;--red-bg:#3b1212;--gray-bg:#26262a;--pink-bg:#3b1229;--teal-bg:#0d2e2a}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font-family:"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;font-size:15px}
  .aw{max-width:840px;margin:0 auto;padding:10px}
  .tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
  .tabs button.on{background:var(--accent);color:#fff;border-color:var(--accent)}
  button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:8px;padding:6px 11px;cursor:pointer}
  button:hover{border-color:var(--accent)} button.primary{background:var(--accent);color:#fff;border-color:var(--accent)}
  svg{width:100%;height:auto;display:block}
  .nd{cursor:pointer;transition:opacity .4s}
  .nd rect,.nd circle{transition:fill .35s,stroke .35s,stroke-width .3s}
  .nd.hi rect,.nd.hi circle{stroke-width:3.5;filter:url(#glow)}
  .nd .t{font-size:13px;font-weight:700;fill:var(--text);pointer-events:none}
  .nd .s{font-size:11px;fill:var(--sub);pointer-events:none}
  .ln{transition:opacity .4s}
  .panel{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:11px 14px;margin-top:8px;min-height:96px}
  .panel h3{margin:0 0 5px;font-size:16px} .panel p{margin:0;line-height:1.7}
  .ctrl{display:flex;gap:8px;align-items:center;margin-top:9px;flex-wrap:wrap}
  .steps{flex:1;display:flex;gap:4px;min-width:120px}
  .steps i{flex:1;height:7px;border-radius:99px;background:var(--line);cursor:pointer} .steps i.done{background:var(--accent)}
  .hint{color:var(--sub);font-size:12.5px;margin-top:6px}`;

  window.runAnim=function(cfg){
    try{ if((localStorage.getItem('theme')||'')==='dark' || (!localStorage.getItem('theme') && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark'); }catch(e){}
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    const [VW,VH]=cfg.viewBox||[820,440];
    const root=document.getElementById('anim');
    root.innerHTML=`<div class="aw">${cfg.scenarios.length>1?'<div class="tabs" id="aTabs"></div>':''}
      <svg id="aSvg" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${cfg.title||''}"><defs>
      <filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--gray)"/></marker></defs>
      <g id="aAreas"></g><g id="aLines"></g><g id="aNodes"></g>
      <g id="aTok" opacity="0"><rect rx="11" height="22" y="-11" fill="var(--accent)" filter="url(#glow)"/><text text-anchor="middle" dy="4" font-size="11.5" fill="#fff" font-weight="700"></text></g>
      <g id="aX" opacity="0"><circle r="14" fill="var(--red)"/><path d="M-5,-5 L5,5 M5,-5 L-5,5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
      </svg>
      <div class="panel" aria-live="polite"><h3 id="aT"></h3><p id="aP"></p></div>
      <div class="ctrl"><button id="aPrev">⏮ 上一步</button><button id="aPlay" class="primary">▶ 播放</button><button id="aNext">下一步 ⏭</button><div class="steps" id="aSteps"></div></div>
      <div class="hint">${cfg.hint||'按播放，或按「下一步」一步一步看；點圖上的方塊可以看說明。'}</div></div>`;
    const NS='http://www.w3.org/2000/svg', $=id=>document.getElementById(id);
    const mk=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a) if(a[k]!==undefined&&a[k]!=='') e.setAttribute(k,a[k]);p.appendChild(e);return e;};
    (cfg.areas||[]).forEach(a=>{ const c=a.color||'gray';
      mk('rect',{x:a.x,y:a.y,width:a.w,height:a.h,rx:12,fill:`var(--${c}-bg)`,'fill-opacity':a.fade??0.55,stroke:`var(--${c})`,'stroke-width':1.6,'stroke-dasharray':a.dash?'7 4':''},$('aAreas'));
      if(a.label) mk('text',{x:a.x+12,y:a.y+20,'font-size':12.5,'font-weight':700,fill:`var(--${c})`},$('aAreas')).textContent=a.label; });
    const N={}; (cfg.nodes||[]).forEach(n=>N[n.id]=n);
    const nodeEl={}, txtEl={}, subEl={}, shapeEl={};
    (cfg.nodes||[]).forEach(n=>{
      const g=mk('g',{class:'nd',tabindex:0,role:'button','aria-label':n.label},$('aNodes'));
      let sh;
      if(n.shape==='dot') sh=mk('circle',{cx:n.x,cy:n.y,r:n.r||16},g);
      else { const w=n.w||110,h=n.h||46; sh=mk('rect',{x:n.x-w/2,y:n.y-h/2,width:w,height:h,rx:n.shape==='pill'?h/2:n.shape==='db'?16:9},g); }
      sh.setAttribute('stroke-width',2);
      const t=mk('text',{x:n.x,y:n.shape==='dot'?n.y+4:(n.sub!==undefined?n.y-2:n.y+5),'text-anchor':'middle',class:'t'},g);
      const s=mk('text',{x:n.x,y:n.shape==='dot'?n.y+(n.r||16)+15:n.y+14,'text-anchor':'middle',class:'s'},g);
      const show=()=>{pause(); const cur=state[n.id]||{}; $('aT').textContent=cur.label||n.label; $('aP').textContent=cur.d||n.d||''; hi([n.id]);};
      g.addEventListener('click',show); g.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();show();}});
      nodeEl[n.id]=g; txtEl[n.id]=t; subEl[n.id]=s; shapeEl[n.id]=sh;
    });
    const lineEl=(cfg.lines||[]).map(l=>{ const a=N[l.from], b=N[l.to];
      const p=mk('path',{d:l.d||`M${a.x},${a.y} L${b.x},${b.y}`,class:'ln',fill:'none',stroke:`var(--${l.color||'gray'})`,'stroke-width':l.width||2.2,'stroke-dasharray':l.dash?'6 4':'','marker-end':l.arrow?'url(#arr)':''},$('aLines'));
      return {l,p}; });

    let sc=0, step=-1, playing=false, timer=null, anim=null, pos=null, state={};
    function compute(){ // 從基本狀態套用到目前這一步
      state={}; (cfg.nodes||[]).forEach(n=>state[n.id]={label:n.label,sub:n.sub||'',color:n.color||'blue',hidden:!!n.hidden,d:n.d});
      const S=cfg.scenarios[sc]; Object.entries(S.base||{}).forEach(([id,v])=>Object.assign(state[id],v));
      for(let i=0;i<=step;i++) Object.entries(S.steps[i].set||{}).forEach(([id,v])=>Object.assign(state[id],v));
    }
    function paint(){
      for(const id in state){ const s=state[id], g=nodeEl[id]; if(!g) continue;
        g.style.opacity=s.hidden?0:1; g.style.pointerEvents=s.hidden?'none':'';
        shapeEl[id].setAttribute('fill',`var(--${s.color}-bg)`); shapeEl[id].setAttribute('stroke',`var(--${s.color})`);
        txtEl[id].textContent=s.label; subEl[id].textContent=s.sub||''; }
      lineEl.forEach(({l,p})=>{ const vis=!state[l.from]?.hidden && !state[l.to]?.hidden && !(l.showOn && !l.showOn.some(k=>state[k]&&!state[k].hidden)); p.style.opacity=vis?1:0; });
    }
    function hi(ids){ for(const k in nodeEl) nodeEl[k].classList.toggle('hi',ids.includes(k)); }
    function moveTok(at,label,color,bad){
      const tok=$('aTok'), X=$('aX');
      if(!at){ tok.setAttribute('opacity',0); X.setAttribute('opacity',0); pos=null; return; }
      const n=N[at]; const off=n.shape==='dot'?(n.r||16)+16:(n.h||46)/2+16; const tw=Math.max(44,14+(label||'').length*12.5);
      const to= n.tok==='right' ? [n.x+(n.w||110)/2+tw/2+10, n.y] : [n.x, n.y-off];
      const from=pos||to; pos=to;
      tok.querySelector('text').textContent=label||''; const w=Math.max(44,14+(label||'').length*12.5);
      const r=tok.querySelector('rect'); r.setAttribute('width',w); r.setAttribute('x',-w/2); r.setAttribute('fill',`var(--${bad?'red':(color||'accent')})`.replace('--accent','--accent'));
      if(!color&&!bad) r.setAttribute('fill','var(--accent)');
      tok.setAttribute('opacity',label?1:0); X.setAttribute('opacity',0);
      cancelAnimationFrame(anim); const t0=performance.now(), D=matchMedia('(prefers-reduced-motion: reduce)').matches?1:750;
      const tick=now=>{const p=Math.min(1,(now-t0)/D), e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
        tok.setAttribute('transform',`translate(${from[0]+(to[0]-from[0])*e},${from[1]+(to[1]-from[1])*e})`);
        if(p<1) anim=requestAnimationFrame(tick); else if(bad){ const w2=n.shape==='dot'?(n.r||16):(n.w||110)/2; X.setAttribute('transform',`translate(${n.x+w2+4},${n.y-(n.h||32)/2})`); X.setAttribute('opacity',1);} };
      anim=requestAnimationFrame(tick);
    }
    function render(){
      const S=cfg.scenarios[sc];
      if($('aTabs')) [...$('aTabs').children].forEach((b,i)=>b.classList.toggle('on',i===sc));
      $('aSteps').innerHTML=S.steps.map((_,i)=>`<i class="${i<=step?'done':''}" data-i="${i}"></i>`).join('');
      [...$('aSteps').children].forEach(el=>el.onclick=()=>{pause();go(+el.dataset.i);});
      compute(); paint();
      if(step<0){ $('aT').textContent=S.name; $('aP').textContent=S.intro||'按播放開始，或按「下一步」一步一步看。'; hi([]); moveTok(null); return; }
      const s=S.steps[step];
      $('aT').textContent=`${S.name}　第 ${step+1} / ${S.steps.length} 步${s.t?'：'+s.t:''}`; $('aP').textContent=s.x;
      hi(s.hi||(s.at?[s.at]:[])); moveTok(s.at,s.tok,s.color,s.bad);
    }
    function go(i){ step=Math.max(-1,Math.min(cfg.scenarios[sc].steps.length-1,i)); render(); }
    function tick(){ if(step>=cfg.scenarios[sc].steps.length-1){pause();$('aPlay').textContent='↺ 重播';return;} go(step+1); timer=setTimeout(tick,cfg.stepMs||3300); }
    function play(){ if(step>=cfg.scenarios[sc].steps.length-1){step=-1;pos=null;} playing=true; $('aPlay').textContent='⏸ 暫停'; tick(); }
    function pause(){ playing=false; clearTimeout(timer); $('aPlay').textContent='▶ 播放'; }
    if($('aTabs')) cfg.scenarios.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.name;b.onclick=()=>{pause();sc=i;pos=null;go(-1);};$('aTabs').appendChild(b);});
    $('aPlay').onclick=()=>playing?pause():play(); $('aNext').onclick=()=>{pause();go(step+1);}; $('aPrev').onclick=()=>{pause();pos=null;go(step-1);};
    go(-1);
    try{ const fe=window.frameElement; if(fe){ const fit=()=>fe.style.height=(document.documentElement.scrollHeight+4)+'px'; new ResizeObserver(fit).observe(document.body); fit(); } }catch(e){}
  };
})();
