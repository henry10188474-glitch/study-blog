// 玩家狀態欄和經驗值：全部存在這台瀏覽器的 localStorage，不用後端
// 讀一篇文章第一次 +10 EXP，小遊戲打到「任務完成」+30 EXP；技能樹的總數從 contentIndex.json 自動算
(() => {
  if (window.__rpgLoaded) return; window.__rpgLoaded = true
  const KEY = 'rpg-player-v1'
  const SKILLS = [
    { k: 'net', n: '網路基礎', ic: '🌐', pre: ['1-觀念筆記/1-網路與資安', '1-觀念筆記/7-cisco-網路設備'] },
    { k: 'linux', n: 'Linux', ic: '🐧', pre: ['1-觀念筆記/2-linux-系統'] },
    { k: 'cloud', n: '雲端與 DevOps', ic: '☁️', pre: ['1-觀念筆記/3-雲端', '1-觀念筆記/6-部落格建置', '2-實作紀錄/1-部落格實作', '2-實作紀錄/3-監控實作'] },
    { k: 'aws', n: 'AWS', ic: '🟧', pre: ['1-觀念筆記/4-aws', '2-實作紀錄/4-aws實作', '2-實作紀錄/5-cloudformation實作', '2-實作紀錄/6-資料庫'] },
    { k: 'k8s', n: '容器與 K8s', ic: '🐳', pre: ['1-觀念筆記/5-容器與-kubernetes', '2-實作紀錄/2-容器實作'] },
  ]
  const TITLES = [[1, '實習生'], [3, '初級工程師'], [5, '維運工程師'], [8, '雲端工程師'], [12, 'SRE'], [16, '架構師']]
  const ACH = [
    { id: 'first', ic: '📖', n: '第一步', d: '讀完第一篇', ok: s => s.readN >= 1 },
    { id: 'ten', ic: '📚', n: '十篇達成', d: '讀過 10 篇', ok: s => s.readN >= 10 },
    { id: 'fifty', ic: '🏯', n: '半百修行', d: '讀過 50 篇', ok: s => s.readN >= 50 },
    { id: 'game1', ic: '🎮', n: '初次通關', d: '打完一個小遊戲', ok: s => s.clearN >= 1 },
    { id: 'game10', ic: '🏆', n: '遊戲達人', d: '打完 10 個小遊戲', ok: s => s.clearN >= 10 },
    { id: 'lv5', ic: '⭐', n: '五級冒險者', d: '升到 Lv.5', ok: s => s.lv >= 5 },
    ...SKILLS.map(k => ({ id: 'm-' + k.k, ic: k.ic, n: k.n + '大師', d: k.n + '技能樹全滿', ok: s => s.sk[k.k] && s.sk[k.k].t > 0 && s.sk[k.k].r >= s.sk[k.k].t })),
  ]
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } }
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)) } catch (e) {} }
  const D = Object.assign({ read: {}, clear: {}, ach: {} }, load())
  const skillOf = slug => (SKILLS.find(k => k.pre.some(p => slug.startsWith(p))) || {}).k
  const counts = slug => slug && !/(^|\/)index$/.test(slug) && !slug.startsWith('tags/') && slug !== '關於我' && !!skillOf(slug)
  const levelOf = exp => { let l = 1; while (exp >= 30 * l * (l + 1)) l++; return l }   // Lv.L 需要 30·L·(L-1)
  const need = l => 30 * l * (l - 1)
  const titleOf = l => TITLES.filter(t => l >= t[0]).pop()[1]
  let INDEX = null
  const idxUrl = () => { const ic = document.querySelector('link[rel="icon"]'); return ic ? ic.href.replace(/icon\.png.*$/, 'contentIndex.json') : null }
  let TITLE = {}
  async function index() { if (INDEX) return INDEX; try { const j = await (await fetch(idxUrl())).json(); INDEX = Object.keys(j); INDEX.forEach(k => TITLE[k] = j[k].title) } catch (e) { INDEX = [] } return INDEX }
  function stats() {
    const exp = Object.keys(D.read).length * 10 + Object.keys(D.clear).length * 30, lv = levelOf(exp)
    const sk = {}; SKILLS.forEach(k => sk[k.k] = { r: 0, t: 0 })
    ;(INDEX || []).filter(counts).forEach(s => sk[skillOf(s)].t++)
    Object.keys(D.read).forEach(s => { const k = skillOf(s); if (k) sk[k].r++ })
    return { exp, lv, sk, readN: Object.keys(D.read).length, clearN: Object.keys(D.clear).length }
  }
  // ---- 提示（右下角） ----
  function toast(html, big) {
    let box = document.getElementById('rpg-toasts'); if (!box) { box = document.createElement('div'); box.id = 'rpg-toasts'; document.body.appendChild(box) }
    const t = document.createElement('div'); t.className = 'rpg-toast' + (big ? ' big' : ''); t.innerHTML = html; box.appendChild(t)
    setTimeout(() => t.classList.add('out'), big ? 3600 : 2600); setTimeout(() => t.remove(), big ? 4200 : 3200)
  }
  function gain(kind, id, label, ic) {
    const before = stats()
    if (kind === 'read') { if (D.read[id]) return; D.read[id] = Date.now() } else { if (D.clear[id]) return; D.clear[id] = Date.now() }
    const after = stats(); save(D)
    toast(`<b>+${kind === 'read' ? 10 : 30} EXP</b><span>${ic || '✨'} ${label}</span><i style="--w:${Math.round((after.exp - need(after.lv)) / (need(after.lv + 1) - need(after.lv)) * 100)}%"></i>`)
    if (after.lv > before.lv) setTimeout(() => toast(`<b>升級了！</b><span>Lv.${after.lv} ${titleOf(after.lv)}</span>`, true), 500)
    ACH.forEach((a, i) => { if (!D.ach[a.id] && a.ok(after)) { D.ach[a.id] = Date.now(); save(D); setTimeout(() => toast(`<b>解鎖成就</b><span>${a.ic} ${a.n}：${a.d}</span>`, true), 900 + i * 150) } })
    render()
  }
  // ---- 首頁的玩家狀態欄 ----
  function render() {
    const rec = document.getElementById('recent-visits')
    if (rec) { const list = Object.entries(D.read).sort((a, b) => b[1] - a[1]).slice(0, 5); const base = idxUrl() ? idxUrl().replace(/static\/contentIndex\.json$/, '') : './'
      if (list.length) rec.innerHTML = list.map(([slug]) => { const k = SKILLS.find(x => x.k === skillOf(slug)); return `<a href="${base}${slug}">${(TITLE[slug] || slug.split('/').pop()).replace(/</g, '&lt;')}<span>${k ? k.n : ''}</span></a>` }).join('') }
    const el = document.getElementById('player-status'); if (!el) return
    const s = stats(), lo = need(s.lv), hi = need(s.lv + 1), pct = Math.min(100, Math.round((s.exp - lo) / (hi - lo) * 100))
    const total = Object.values(s.sk).reduce((a, b) => a + b.t, 0)
    el.innerHTML = `<div class="kv"><div><small>等級</small><span class="big">Lv.${s.lv}</span></div><div><small>已讀</small><span class="big">${s.readN}</span></div><div><small>演練完成</small><span class="big">${s.clearN}</span></div></div>
      <div class="title">${titleOf(s.lv)}　·　EXP ${s.exp} / ${hi}</div><div class="pb"><i style="width:${pct}%"></i></div>
      ${SKILLS.map(k => { const v = s.sk[k.k], p = v.t ? Math.round(v.r / v.t * 100) : 0; return `<div class="sk"><span>${k.ic} ${k.n}</span><span class="pb"><i style="width:${p}%"></i></span><span>${v.r}/${v.t}</span></div>` }).join('')}
      <div class="ach">${ACH.map(a => `<span class="${D.ach[a.id] ? 'on' : ''}" title="${a.n}：${a.d}">${a.ic}</span>`).join('')}</div>
      <div class="note">第一次讀一篇 +10 EXP，演練完成 +30 EXP；共 ${total} 篇。<button id="rpg-reset">重置</button></div>`
    document.getElementById('rpg-reset').onclick = () => { if (confirm('確定要把等級和經驗值歸零嗎？')) { D.read = {}; D.clear = {}; D.ach = {}; save(D); render() } }
  }
  // ---- 每次換頁 ----
  let last = null
  async function onPage() {
    const slug = document.body && document.body.dataset.slug; if (!slug || slug === last) { render(); return } last = slug
    await index()
    if (counts(slug)) { const k = SKILLS.find(x => x.k === skillOf(slug)); gain('read', slug, k.n, k.ic) } else render()
  }
  // 小遊戲（iframe）打完會在 localStorage 寫 rpg-clear-<key>，這裡收
  function pullClears() { try { Object.keys(localStorage).filter(k => k.startsWith('rpg-clear-')).forEach(k => { const id = k.slice(10); if (!D.clear[id]) gain('clear', id, '演練完成：' + (localStorage.getItem(k) || id), '🎮') }) } catch (e) {} }
  window.addEventListener('storage', e => { if (e.key && e.key.startsWith('rpg-clear-')) pullClears() })
  document.addEventListener('nav', () => { onPage(); pullClears() })
  if (document.readyState !== 'loading') { onPage(); pullClears() } else document.addEventListener('DOMContentLoaded', () => { onPage(); pullClears() })
})()
