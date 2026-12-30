// 部落格小遊戲共用引擎：排順序關（order）和選擇關（pick）
// 用法：在 HTML 裡先放 <div id="game"></div>，再呼叫 runGame(config)
(function(){
  const CSS=`
  :root{--bg:#faf8f8;--card:#fff;--text:#2b2b2b;--sub:#5b5b5b;--line:#d6d3d1;--accent:#284b63;--ok:#16a34a;--ok-bg:#dcfce7;--bad:#dc2626;--bad-bg:#fee2e2;--chip:#f1f5f9;--gold:#d97706}
  html.dark{--bg:#161618;--card:#1f1f22;--text:#ebebec;--sub:#a8a8ad;--line:#3a3a3f;--accent:#7b97aa;--ok:#4ade80;--ok-bg:#0f2e1c;--bad:#f87171;--bad-bg:#3b1212;--chip:#26262a;--gold:#fbbf24}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font-family:"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;font-size:15px}
  .gw{max-width:820px;margin:0 auto;padding:12px}
  .top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
  .top h2{margin:0;font-size:18px}
  .stats{display:flex;gap:14px;color:var(--sub);font-size:14px;font-variant-numeric:tabular-nums}.stats b{color:var(--text)}
  .box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}
  .center{text-align:center}
  button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:10px;padding:8px 14px;cursor:pointer;transition:transform .1s,border-color .2s}
  button:hover{border-color:var(--accent)} button:active{transform:scale(.97)}
  button.primary{background:var(--accent);color:#fff;border-color:var(--accent);padding:10px 22px;font-weight:700}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:12px}
  .grid.c2{grid-template-columns:1fr 1fr}.grid.c3{grid-template-columns:repeat(3,1fr)}
  @media (max-width:560px){.grid{grid-template-columns:repeat(2,1fr)}.grid.c2{grid-template-columns:1fr}}
  .grid button{min-height:52px;font-weight:700}
  .grid.c2 button{text-align:left;font-weight:500;line-height:1.5}
  .grid button.ok{background:var(--ok-bg);border-color:var(--ok);color:var(--ok);cursor:default}
  .grid button.bad{background:var(--bad-bg);border-color:var(--bad)}
  .grid button.used{opacity:.35;cursor:default}
  .path{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin-top:10px;min-height:36px}
  .path span{padding:5px 10px;border-radius:8px;font-size:13.5px}
  .path .fill{background:var(--ok-bg);border:1px solid var(--ok);color:var(--ok);font-weight:700}
  .path .empty{border:1px dashed var(--line);color:var(--sub)} .path .arr{color:var(--sub)}
  .scene{background:var(--chip);border-radius:10px;padding:10px 12px;line-height:1.75;margin-top:6px}
  .scene code{font-family:ui-monospace,Consolas,monospace;font-size:13px;background:var(--card);padding:1px 5px;border-radius:5px}
  .term{font-size:26px;font-weight:800;margin:6px 0 2px}
  .q{color:var(--sub)}
  .fb{margin-top:12px;padding:10px 12px;border-radius:10px;line-height:1.7;display:none}
  .fb.ok{display:block;background:var(--ok-bg);border:1px solid var(--ok)} .fb.bad{display:block;background:var(--bad-bg);border:1px solid var(--bad)}
  .bar{height:6px;background:var(--chip);border-radius:99px;margin-top:12px;overflow:hidden}.bar i{display:block;height:100%;background:var(--accent);transition:width .3s}
  .shake{animation:sh .35s}@keyframes sh{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
  .pop{animation:pp .35s}@keyframes pp{50%{transform:scale(1.1)}}
  .big{font-size:42px;font-weight:800;color:var(--gold);margin:6px 0}
  ul.rev{text-align:left;line-height:1.8;margin:10px auto;max-width:600px;padding-left:20px}
  .muted{color:var(--sub);font-size:13px}`;

  window.runGame=function(cfg){
    try{ if((localStorage.getItem('theme')||'')==='dark' || (!localStorage.getItem('theme') && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark'); }catch(e){}
    const st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st);
    const root=document.getElementById('game');
    root.innerHTML=`<div class="gw"><div class="top"><h2 id="gStage"></h2><div class="stats"><span>分數 <b id="gScore">0</b></span><span>連對 <b id="gCombo">0</b></span><span>時間 <b id="gClock">0</b> 秒</span></div></div><div class="box" id="gMain"></div></div>`;
    const $=id=>document.getElementById(id), main=$('gMain');
    const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    let score=0,combo=0,best=0,t0=0,timer=null,wrongs=[],orderMiss=0,picked=0;
    const stage=t=>$('gStage').textContent=t;
    function setScore(add){score=Math.max(0,score+add);$('gScore').textContent=score;$('gCombo').textContent=combo;const s=$('gScore');s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop');}
    function nextBtn(label,fn){const p=document.createElement('p');p.className='center';p.style.margin='12px 0 0';p.innerHTML=`<button class="primary">${label}</button>`;p.firstChild.onclick=fn;main.appendChild(p);p.firstChild.focus();}

    function intro(){
      stage(cfg.title);
      main.innerHTML=`<div class="center"><p style="font-size:17px;font-weight:700;margin:4px 0 8px">${cfg.heading||cfg.title}</p>
        <p class="q">${cfg.rounds.map((r,i)=>`第${'一二三四'[i]}關「${r.name}」：${r.desc}`).join('<br>')}</p>
        <p style="margin-top:16px"><button class="primary" id="gGo">開始</button></p>
        <p class="muted">${cfg.note||'題目每次隨機抽，可以多玩幾次。'}</p></div>`;
      $('gGo').onclick=()=>{score=0;combo=0;best=0;wrongs=[];orderMiss=0;picked=0;setScore(0);t0=Date.now();clearInterval(timer);
        timer=setInterval(()=>$('gClock').textContent=Math.floor((Date.now()-t0)/1000),250);runRound(0);};
    }
    function runRound(r){ if(r>=cfg.rounds.length) return result(); const R=cfg.rounds[r]; (R.type==='order'?orderRound:pickRound)(R,r,()=>runRound(r+1)); }
    const after=(r)=> r+1<cfg.rounds.length?'進入第'+'一二三四'[r+1]+'關':'看結果';

    function orderRound(R,r,done){
      let k=0;
      (function one(){
        const it=R.items[k]; let n=0;
        stage(`第${'一二三四'[r]}關：${R.name}${R.items.length>1?`（${k+1}/${R.items.length}）`:''}`);
        main.innerHTML=`<p class="center" style="font-weight:700;margin:0">${it.name}</p><p class="q center" style="margin:4px 0 0">${it.hint||'照順序點'}</p>
          <div class="path" id="gPath"></div><div class="grid ${R.cols?'c'+R.cols:''}" id="gGrid"></div><div class="fb" id="gFb"></div>`;
        const draw=()=>$('gPath').innerHTML=it.path.map((p,i)=>`<span class="${i<n?'fill':'empty'}">${i<n?p:'？'}</span>`).join('<span class="arr">→</span>');
        draw();
        const btns=shuffle(it.path.map((p,i)=>({p,i})).concat((it.trap||[]).map(p=>({p,i:-1}))));
        btns.forEach(({p,i})=>{const b=document.createElement('button');b.textContent=p;
          b.onclick=()=>{ if(b.classList.contains('used')||n>=it.path.length) return;
            if(i===n || (i>=0 && it.path[n]===p)){ n++;combo++;best=Math.max(best,combo);setScore(40);b.classList.add('used');draw();$('gFb').className='fb';
              if(n===it.path.length){ $('gFb').className='fb ok';$('gFb').textContent='過關！'+(it.why||'');
                nextBtn(k+1<R.items.length?'下一題':after(r),()=>{k++;k<R.items.length?one():done();}); }
            }else{ combo=0;orderMiss++;setScore(-15);b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake','bad');setTimeout(()=>b.classList.remove('bad'),450);
              $('gFb').className='fb bad';
              $('gFb').textContent= i<0 ? `「${p}」是陷阱，這一題用不到它。` : `「${p}」有用到，但不是這一步。上一個是「${n?it.path[n-1]:'起點'}」。`; }
          };
          $('gGrid').appendChild(b);});
      })();
    }

    function pickRound(R,r,done){
      const qs=shuffle(R.pool).slice(0,R.count||R.pool.length); let k=0;
      (function ask(){
        const Q=qs[k]; let ok=false, done1=false; const opts=Q.o||R.options;
        stage(`第${'一二三四'[r]}關：${R.name}（${k+1}/${qs.length}）`);
        main.innerHTML=(R.termStyle? `<div class="center"><div class="q">第 ${k+1} / ${qs.length} 題</div><div class="term">${Q.s}</div><div class="q">${R.ask||''}</div></div>`
                                   : `<div class="q">${R.label||'情境'}</div><div class="scene">${Q.s}</div><p style="font-weight:700;margin:12px 0 0">${R.ask||'要選哪一個？'}</p>`)
          +`<div class="grid ${R.cols?'c'+R.cols:''}" id="gGrid"></div><div class="fb" id="gFb"></div><div class="bar"><i style="width:${k/qs.length*100}%"></i></div>`;
        const order= R.keepOrder||!Q.o ? opts.map((_,i)=>i) : shuffle(opts.map((_,i)=>i));
        order.forEach(i=>{const b=document.createElement('button');b.textContent=opts[i];b.dataset.i=i;
          b.onclick=()=>{ if(done1) return; done1=true; picked++;
            if(i===Q.a){combo++;best=Math.max(best,combo);const add=100+Math.min(combo-1,5)*20;setScore(add);b.className='ok';$('gFb').className='fb ok';$('gFb').innerHTML=`${R.okWord||'答對了'} +${add}${combo>1?`（連對 ${combo}）`:''}！${Q.w}`;}
            else{combo=0;setScore(0);wrongs.push({right:opts[Q.a],s:Q.s,w:Q.w});b.classList.add('bad','shake');[...$('gGrid').children].find(x=>+x.dataset.i===Q.a).className='ok';
              $('gFb').className='fb bad';$('gFb').innerHTML=`正確是「${opts[Q.a]}」。${Q.w}`;}
            nextBtn(k+1<qs.length?'下一題':after(r),()=>{k++;k<qs.length?ask():done();});
          };
          $('gGrid').appendChild(b);});
      })();
    }

    function result(){
      clearInterval(timer); const sec=Math.floor((Date.now()-t0)/1000), right=picked-wrongs.length, ratio=picked?right/picked:1;
      const rk=cfg.ranks||['全對！這一章已經很熟了 🏆','很不錯，只差一點點','概念有了，再看一次動畫會更熟','先回去看一次動畫，再來挑戰'];
      const rank= ratio===1&&orderMiss===0?rk[0]: ratio>=.75?rk[1]: ratio>=.5?rk[2]:rk[3];
      stage('結果');
      main.innerHTML=`<div class="center"><div class="big">${score} 分</div>
        <p>${cfg.rounds.some(r=>r.type==='order')?`排順序點錯 <b>${orderMiss}</b> 次；`:''}選擇題答對 <b>${right} / ${picked}</b>，最高連對 <b>${best}</b>，花了 <b>${sec}</b> 秒</p>
        <p style="font-weight:700">${rank}</p>
        ${wrongs.length?`<p class="q" style="margin-top:12px">答錯的再看一次：</p><ul class="rev">${wrongs.map(x=>`<li><b>${x.s.replace(/<[^>]+>/g,'').slice(0,40)}${x.s.length>40?'…':''}</b> → ${x.right}：${x.w}</li>`).join('')}</ul>`:''}
        <p style="margin-top:14px"><button class="primary" id="gAgain">再玩一次（題目會換）</button></p></div>`;
      $('gAgain').onclick=intro;
    }
    intro();
    try{ const fe=window.frameElement; if(fe){ const fit=()=>fe.style.height=(document.documentElement.scrollHeight+4)+'px'; new ResizeObserver(fit).observe(document.body); fit(); } }catch(e){}
  };
})();
