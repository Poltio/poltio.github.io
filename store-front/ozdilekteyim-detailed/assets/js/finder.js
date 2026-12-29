/* Poltio Ürün Bulucu: Özdilek Outlet / Yılbaşı widget akışının mağazaya gömülü hali.
   Kategori → kim için → ürün (çoklu) → renk → bütçe → AI açıklamalı sonuçlar. Her yanıt profile yazılır. */
(function (root) {
  const { U, Cat, State, Match, Budget } = root.Oz
  const { esc, img, tl, list } = U
  const MODES = {
    finder: { name: 'Ürün Bulucu', start: 'Bugün ne arıyorsun?', who: 'Kimin için arıyorsun?', result: 'Sana en uygun ürünler' },
    gift: { name: 'Yılbaşı Hediye Bulucu', start: 'Hangi kategoride hediye fırsatlarını keşfetmek istiyorsun?', who: 'Hangisi için hediye arayalım?', result: 'Yeni yıl için hediye önerilerimiz' },
    outlet: { name: 'Outlet Ürün Bulucu', start: 'Hangi kategoride fırsatları keşfetmek istiyorsun?', who: 'Hangisi için ürün arayalım?', result: 'Senin için seçtiğimiz fırsatlar' },
  }
  const SWATCH = { 'Siyah': '#1d1d1f', 'Beyaz': '#fff', 'Gri': '#9a9a9a', 'Bej & Krem': '#e7dcc4', 'Kahverengi': '#7a4b2a', 'Lacivert': '#1f2f5c', 'Mavi': '#3c7dd9', 'Kırmızı & Bordo': '#b3202a', 'Yeşil': '#3f7d3a', 'Pembe': '#f1a7c1', 'Mor': '#7d4fa3', 'Sarı & Turuncu': '#f4a024', 'Altın': '#c9a24a', 'Çok Renkli': 'conic-gradient(#e33,#fc3,#3c6,#39f,#c3c,#e33)' }
  let F = null, dlg

  function ensure() {
    if (dlg) return
    dlg = document.createElement('dialog'); dlg.className = 'pf'; dlg.setAttribute('aria-label', 'Poltio Ürün Bulucu')
    document.body.append(dlg)
    dlg.addEventListener('click', e => {
      if (e.target === dlg) return dlg.close()
      const b = e.target.closest('[data-f]'); if (!b) return
      const [act, v] = [b.dataset.f, b.dataset.v]
      if (act === 'close') dlg.close()
      if (act === 'cat') { F.cat = v; F.draft = { ...pick(v) }; F.i = 1; render() }
      if (act === 'ans') answer(v)
      if (act === 'toggle') { const a = F.multi = F.multi || []; F.multi = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; b.classList.toggle('on'); b.setAttribute('aria-pressed', F.multi.includes(v)); U.$('[data-f="next"]', dlg).disabled = !F.multi.length }
      if (act === 'next') answer(F.multi)
      if (act === 'skip') answer('*')
      if (act === 'back') back()
      if (act === 'restart') { F.cat = F.presetCat; F.i = 0; F.draft = {}; render() }
      if (act === 'all') { dlg.close(); location.href = root.Shell.href.plp(F.cat) }
    })
  }
  /* Kapak: trigger'dan gelmediyse (kampanya linki vb.) moda göre */
  function cover() {
    const c = Cat.get(F.presetCat)
    if (c) return { img: img(c.img, 480), title: c.name, sub: `Aradığın ${c.name} Ürününü Beraber Bulalım.` }
    if (F.mode === 'outlet') return { img: 'https://sdk.poltio.com/sdk/assets/widget/1797344798.7225.jpg', title: 'Outlet Fırsatları', sub: 'Aradığın İndirimli Yılbaşı Hediyesini Beraber Bulalım.' }
    return { img: 'https://sdk.poltio.com/sdk/assets/widget/1797344798.7225.jpg', title: 'Yılbaşı Hediyeleri', sub: 'Aradığın Yılbaşı Hediyesini Beraber Bulalım.' }
  }
  const pick = k => { const a = { ...State.answers(k) }; delete a.term; return a }
  const steps = () => {
    const s = F.presetCat ? [] : [{ key: 'cat' }]
    return F.cat ? s.concat(Cat.get(F.cat).questions) : s
  }

  function open(opts = {}) {
    ensure()
    const m = root.Shell.market()
    F = { mode: MODES[opts.mode] ? opts.mode : 'finder', cover: opts.cover || null, presetCat: opts.cat || null, cat: opts.cat || null, i: 0, draft: opts.cat ? pick(opts.cat) : {}, market: m }
    render()
    if (!dlg.open) dlg.showModal()
  }

  function answer(v) {
    const q = steps()[F.i]
    if (v !== undefined) F.draft[q.key] = v; else delete F.draft[q.key]
    State.set(F.cat, q.key, v, 'finder', true)
    if (F.mode === 'outlet') State.set(F.cat, 'deal', true, 'finder', true)
    F.multi = null
    F.i++
    root.dispatchEvent(new CustomEvent('ozp:change', { detail: { k: F.cat, source: 'finder' } }))
    render()
  }
  function back() { F.multi = null; if (F.i > 0) { F.i--; if (!F.presetCat && F.i === 0) F.cat = null } render() }

  /* Cevap kartı görseli: o seçimle eşleşen en iyi ürünün fotoğrafı */
  const thumb = (pool, fn) => { const p = pool.filter(fn).sort((a, b) => (b.r || 0) - (a.r || 0) || (b.d || 0) - (a.d || 0))[0]; return p ? img(p.im, 300) : '' }

  function render() {
    const M = MODES[F.mode], st = steps(), q = st[F.i], done = F.cat && F.i >= st.length
    const total = Math.max(st.length, (F.presetCat ? 0 : 1) + 3)
    const pct = done ? 100 : Math.round((F.i / total) * 100)
    let body
    if (done) body = results()
    else if (q.key === 'cat') {
      const cats = Cat.of(F.market)
      body = `<h2>${M.start}</h2><div class="pf-media">${cats.map(c => `<button data-f="cat" data-v="${c.key}"><span class="im"><img src="${img(c.img, 300)}" alt=""></span><span>${esc(c.name)}</span></button>`).join('')}</div>
        <p class="pf-switch">${F.market ? 'Mağaza ürünlerinde mi arıyorsun?' : 'Market alışverişi mi yapıyorsun?'} <button class="link" data-f="mode" data-v="${F.mode}" onclick="Finder._store(${!F.market})">${F.market ? 'Mağaza kategorileri' : 'Gusto Market kategorileri'} →</button></p>`
    } else {
      const pool = Cat.products(F.cat), cur = F.draft[q.key]
      const title = q.key === 'who' ? M.who : F.mode === 'gift' && q.key === 'type' ? q.title.replace('arıyorsun', 'hediye etmek istersin').replace('bakalım', 'hediye edelim') : q.title
      let opts
      if (q.key === 'who') opts = `<div class="pf-media small">${q.opts.map(o => `<button data-f="ans" data-v="${esc(o)}" class="${cur === o ? 'on' : ''}"><span class="im"><img src="${thumb(pool, p => p.g === o)}" alt=""></span><span>${esc(o)}</span></button>`).join('')}</div>`
      else if (q.key === 'type') opts = `<div class="pf-text img">${q.opts.map(o => `<button data-f="toggle" data-v="${esc(o)}" aria-pressed="${(cur || []).includes(o)}" class="${(cur || []).includes(o) ? 'on' : ''}"><img src="${thumb(pool, p => p.s === o && (!F.draft.who || F.draft.who === '*' || p.g === F.draft.who || p.g === 'Unisex'))}" alt=""><span>${esc(o)}</span></button>`).join('')}</div><button class="pf-next" data-f="next" ${(cur || []).length ? '' : 'disabled'}>Devam</button>`
      else if (q.key === 'color') opts = `<div class="pf-text">${q.opts.map(o => `<button data-f="ans" data-v="${esc(o)}" class="${cur === o ? 'on' : ''}"><i class="sw" style="background:${SWATCH[o] || '#ddd'}"></i>${esc(o)}</button>`).join('')}</div>`
      else opts = `<div class="pf-text">${q.opts.map(o => `<button data-f="ans" data-v="${esc(o)}" class="${cur === o ? 'on' : ''}">${esc(Budget.label(o))}</button>`).join('')}</div>`
      if (q.key === 'type') F.multi = (cur || []).slice()
      body = `<p class="pf-cat">${esc(Cat.get(F.cat).name)}</p><h2>${esc(title)}</h2>${q.multi ? '<p class="pf-hint">Birden fazla seçebilirsin</p>' : ''}${opts}<button class="pf-skip" data-f="skip">Fark etmez →</button>`
    }
    const cv = F.cover || cover()
    dlg.innerHTML = `<aside class="pf-cover"><div class="pf-cover-tx"><b>${esc((cv.title ?? '').toLocaleUpperCase('tr'))}</b><span>${esc(cv.sub)}</span></div><img src="${cv.img}" alt=""></aside><div class="pf-main">
      <button class="pf-close" data-f="close" aria-label="Kapat"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><g opacity=".2"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.3 7.3C7.7 6.9 8.3 6.9 8.7 7.3L16 14.6L23.3 7.3C23.7 6.9 24.3 6.9 24.7 7.3C25.1 7.7 25.1 8.3 24.7 8.7L17.4 16L24.7 23.3C25.1 23.7 25.1 24.3 24.7 24.7C24.3 25.1 23.7 25.1 23.3 24.7L16 17.4L8.7 24.7C8.3 25.1 7.7 25.1 7.3 24.7C6.9 24.3 6.9 23.7 7.3 23.3L14.6 16L7.3 8.7C6.9 8.3 6.9 7.7 7.3 7.3Z" fill="#232323"/></g></svg></button>
      <div class="pf-bar" role="progressbar" aria-label="Soru" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      <div class="pf-bd">${body}</div>
      <div class="pf-ft">${F.i > 0 || (F.presetCat && done) ? '<button class="link" data-f="back">↶ Geri Al</button>' : '<span></span>'}<span class="pf-pow">powered by <b>poltio</b></span></div></div>`
    if (done) streamDescs()
  }

  /* Sonuçlar: Poltio "LLM açıklaması" (demo: şablon metin, akışla yazılır) */
  function desc(p, a, rank) {
    const r = Match.reasons(p, a), ok = r.filter(x => x.ok), bad = r.filter(x => !x.ok)
    const bits = ok.map(x => x.key === 'type' ? `aradığın ${p.s.toLocaleLowerCase('tr')} kategorisinde` : x.key === 'who' ? `${p.g === 'Unisex' ? 'herkese uygun' : (a.who || '').toLocaleLowerCase('tr') + ' için'}` : x.key === 'color' ? `${(p.props.Renk || '').toLocaleLowerCase('tr')} rengiyle tercihine uyuyor` : x.key === 'budget' ? `${Budget.label(a.budget)} bütçende kalıyor` : x.key === 'deal' ? `%${p.d} indirimde` : '')
      .filter(Boolean)
    const head = F.mode === 'gift' ? ['Hediye paketine çok yakışacak bir seçim.', 'Yeni yıl sürprizi için güvenli bir tercih.', 'Sevdiklerini mutlu edecek bir hediye.'][rank % 3]
      : F.mode === 'outlet' ? (p.o ? `${tl(p.o)} yerine ${tl(p.p)}: %${p.d} tasarruf.` : 'Outlet seçkisinden.') : rank === 0 ? 'Yanıtlarına en çok uyan ürün.' : 'Tercihlerine uygun bir alternatif.'
    const tail = bad.length ? ` Tek fark: ${bad[0].short.toLocaleLowerCase('tr')} (${bad[0].have}).` : ''
    return `${head} ${p.b ? p.b + ' imzalı bu ürün ' : 'Bu ürün '}${bits.length ? list(bits) : 'popüler seçimler arasında'}.${tail}`
  }
  function results() {
    const M = MODES[F.mode], a = { ...F.draft, ...(F.mode === 'outlet' ? { deal: true } : {}) }
    let pool = Cat.products(F.cat)
    if (F.mode === 'outlet') pool = pool.filter(p => p.d > 0)
    const ranked = Match.rank(pool, a, F.mode === 'outlet')
    const top = ranked.slice(0, 6), great = ranked.filter(x => x.t === 'great').length
    const chips = Object.entries(F.draft).filter(([k, v]) => v !== undefined && v !== '*').map(([k, v]) => `<span class="chip">${esc(Match.label(F.cat, k, v))}</span>`).join('')
    F.top = top.map((x, i) => [x.p.id, desc(x.p, a, i)])
    const lead = top[0] ? `<div class="pf-compare">${root.Shell.ICON.spark}<span><b>Karşılaştırma:</b> ${esc(top[0].p.n.split(' ').slice(0, 5).join(' '))} ${top[0].t === 'great' ? 'tüm tercihlerine uyan' : 'tercihlerine en yakın'} seçenek${top[1] ? `; ${tl(top[0].p.p)} fiyatıyla ${top[0].p.p <= top[1].p.p ? 'ikinci öneriden daha uygun' : 'ikinci öneriye göre daha üst segmentte'}` : ''}${top[0].p.d ? `, ayrıca %${top[0].p.d} indirimde` : ''}.</span></div>` : ''
    return `<div class="pf-loading" aria-hidden="true"><i></i><i></i><i></i><span>Sana uygun ürünler hazırlanıyor…</span></div>
      <div class="pf-res"><h2>${M.result}</h2><div class="chips">${chips}</div>
      <p class="pf-count">${great ? `<b>${great}</b> ürün tüm yanıtlarına uyuyor` : 'Tüm yanıtlarına uyan ürün bulamadım, en yakın seçenekleri getirdim'} · ${esc(Cat.get(F.cat).name)}</p>${lead}
      <div class="pf-list">${top.map((x, i) => `<div class="pf-item"><a href="${root.Shell.href.pdp(x.p.id)}"><img src="${img(x.p.im, 300)}" alt=""></a><div><a class="nm" href="${root.Shell.href.pdp(x.p.id)}">${esc(x.p.n)}</a>
        <div class="pr">${x.p.o ? `<del>${tl(x.p.o)}</del> ` : ''}${x.p.d ? `<em>%${x.p.d}</em> ` : ''}<b>${tl(x.p.p)}</b></div><p class="ai" data-ai="${i}"></p>
        <div class="row"><a class="btn sm" href="${root.Shell.href.pdp(x.p.id)}">Ürüne git</a><button class="btn sm ghost" data-add="${esc(x.p.id)}">Sepete ekle</button></div></div></div>`).join('')}</div>
      <div class="row center"><button class="btn" data-f="all">Tümünü gör (${pool.length} ürün)</button><button class="btn ghost" data-f="restart">Yeniden başla</button></div></div>`
  }
  function streamDescs() {
    const res = U.$('.pf-res', dlg); res.hidden = true
    setTimeout(() => {
      U.$('.pf-loading', dlg)?.remove(); res.hidden = false
      F.top.forEach(([, text], i) => {
        const el = U.$(`[data-ai="${i}"]`, dlg); if (!el) return
        let n = 0; const t = setInterval(() => { n += 4; el.textContent = text.slice(0, n); if (n >= text.length) clearInterval(t) }, 14 + i * 3)
      })
    }, 900)
  }

  root.Finder = { open, _store(m) { F.market = m; F.cat = null; F.i = 0; F.draft = {}; setTimeout(render) } }
})(window)
