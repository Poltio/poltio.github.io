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
      if (act === 'ans') answer(v === '*' ? '*' : v)
      if (act === 'toggle') { const a = F.multi || []; F.multi = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; b.classList.toggle('on', F.multi.includes(v)); b.setAttribute('aria-pressed', F.multi.includes(v)); U.$('[data-f="next"]', dlg).disabled = !F.multi.length }
      if (act === 'next') answer(F.multi)
      if (act === 'skip') answer('*')
      if (act === 'back') { if (F.view) { clearTimeout(F.timer); F.view = null } back() }
      if (act === 'news') load(root.Return.news(F.mem).map((x, i) => ({ p: x.p, text: desc(x.p, F.mem.answers, i, `Bu hafta eklendi.${x.bad.length || root.Return.saves(x, F.mem) ? ` ${root.Return.versus(x, F.mem)}.` : ''}`) })))
      if (act === 'edit') { F.mem = null; render() }
      if (act === 'restart') { clearTimeout(F.timer); F.mem = null; F.cat = F.presetCat; F.i = 0; F.draft = {}; F.view = null; render() }
      if (act === 'prev' && F.slide > 0) { F.slide--; slide() }
      if (act === 'nxt' && F.slide < F.top.length - 1) { F.slide++; slide() }
      if (act === 'compare') compare()
      if (act === 'back-slide') slide()
      if (act === 'share') share()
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
    F.mem = opts.returning ? root.Return.recall('widget') : null
    if (F.mem) { Object.assign(F, { cat: F.mem.cat, presetCat: F.mem.cat, draft: { ...F.mem.answers }, mode: F.mem.mode || 'finder', cover: null }); welcome() }
    else render()
    if (!dlg.open) dlg.showModal()
  }

  /* Geri dönen ziyaretçi: soru sormadan önce hatırlananlar ve yeni ürün sayısı */
  function welcome() {
    const R = root.Return, m = F.mem, items = R.news(m)
    dlg.className = 'pf'
    dlg.innerHTML = `<aside class="pf-cover"><div class="pf-cover-tx"><b>TEKRAR HOŞ GELDİN</b><span>Geçen haftadan beri senin için yeniler var.</span></div><img src="${img(items[0].p.im, 600)}" alt=""></aside><div class="pf-main">${CLOSE}
      <div class="pf-bd pf-back"><h2>Sana uygun ${items.length} yeni ürün geldi</h2><p>${esc(R.sentence(m))} Tercihlerini hatırlıyoruz:</p>
      <div class="pf-tags">${R.prefs(m).map(x => `<span>${I.ok}${esc(x)}</span>`).join('')}</div>
      <button class="pf-cta" data-f="news">Yeni ürünleri göster</button><button class="pf-pill" data-f="edit">Yanıtlarımı değiştir</button>
      ${R.strip(m)}</div></div>`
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

  const CLOSE = '<button class="pf-close" data-f="close" aria-label="Kapat"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><g opacity=".2"><path fill-rule="evenodd" clip-rule="evenodd" d="M7.3 7.3C7.7 6.9 8.3 6.9 8.7 7.3L16 14.6L23.3 7.3C23.7 6.9 24.3 6.9 24.7 7.3C25.1 7.7 25.1 8.3 24.7 8.7L17.4 16L24.7 23.3C25.1 23.7 25.1 24.3 24.7 24.7C24.3 25.1 23.7 25.1 23.3 24.7L16 17.4L8.7 24.7C8.3 25.1 7.7 25.1 7.3 24.7C6.9 24.3 6.9 23.7 7.3 23.3L14.6 16L7.3 8.7C6.9 8.3 6.9 7.7 7.3 7.3Z" fill="#232323"/></g></svg></button>'
  const I = {
    check: '<svg class="ck" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    undo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 14L4 9l5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    left: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.5 4C10 8.5 11.5 10 16 10.5 11.5 11 10 12.5 9.5 17 9 12.5 7.5 11 3 10.5 7.5 10 9 8.5 9.5 4zM18 2c.2 1.8.8 2.4 2.6 2.6-1.8.2-2.4.8-2.6 2.6-.2-1.8-.8-2.4-2.6-2.6C17.2 4.4 17.8 3.8 18 2z" fill="#ff6c0c"/></svg>',
    ok: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#ff6c0c"/><path d="M5.8 10.2l2.8 2.8 5.6-5.8" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    restart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 3v5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    compare: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    share: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="18" cy="5" r="3" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="19" r="3" stroke="currentColor" stroke-width="2"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" stroke="currentColor" stroke-width="2"/></svg>',
  }
  const tl0 = n => Number(n).toLocaleString('tr-TR', Number.isInteger(+n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL'

  function render() {
    const M = MODES[F.mode], st = steps(), q = st[F.i], done = F.cat && F.i >= st.length
    if (done) return results()
    const total = Math.max(st.length, (F.presetCat ? 0 : 1) + 3)
    const pct = Math.max(8, Math.round(((F.i + 1) / total) * 100))
    let body
    if (q.key === 'cat') {
      const cats = Cat.of(F.market)
      body = '<h2>' + M.start + '</h2><div class="pf-media">' + cats.map(c => '<button data-f="cat" data-v="' + c.key + '"><span class="im"><img src="' + img(c.img, 300) + '" alt=""></span><span>' + esc(c.name) + '</span></button>').join('') + '</div>'
        + '<p class="pf-switch">' + (F.market ? 'Mağaza ürünlerinde mi arıyorsun?' : 'Market alışverişi mi yapıyorsun?') + ' <button class="link" onclick="Finder._store(' + !F.market + ')">' + (F.market ? 'Mağaza kategorileri' : 'Gusto Market kategorileri') + ' →</button></p>'
    } else {
      const pool = Cat.products(F.cat), cur = F.draft[q.key]
      const title = q.key === 'who' ? M.who : F.mode === 'gift' && q.key === 'type' ? q.title.replace('arıyorsun', 'hediye etmek istersin').replace('bakalım', 'hediye edelim') : q.title
      const row = (o, label, pre = '') => '<button data-f="ans" data-v="' + esc(o) + '" class="' + (cur === o ? 'on' : '') + '">' + pre + '<span>' + esc(label) + '</span>' + I.check + '</button>'
      let opts
      if (q.key === 'who') opts = '<div class="pf-media">' + q.opts.map(o => '<button data-f="ans" data-v="' + esc(o) + '" class="' + (cur === o ? 'on' : '') + '"><span class="im"><img src="' + (thumb(pool, p => p.g === o) || img(Cat.get(F.cat).img, 300)) + '" alt=""></span><span>' + esc(o) + '</span></button>').join('') + '</div>'
      else if (q.key === 'type') {
        F.multi = (cur || []).slice()
        opts = '<div class="pf-multi"><span>Birden fazla seçebilirsiniz</span><button class="pf-next" data-f="next" ' + (F.multi.length ? '' : 'disabled') + '>Devam</button></div><div class="pf-opts">'
          + q.opts.map(o => '<button data-f="toggle" data-v="' + esc(o) + '" aria-pressed="' + F.multi.includes(o) + '" class="' + (F.multi.includes(o) ? 'on' : '') + '"><span>' + esc(o) + '</span>' + I.check + '</button>').join('') + '</div>'
      }
      else if (q.key === 'color') opts = '<div class="pf-opts">' + q.opts.map(o => row(o, o, '<i class="sw" style="background:' + (SWATCH[o] || '#ddd') + '"></i>')).join('') + row('*', 'Fark etmez') + '</div>'
      else opts = '<div class="pf-opts">' + q.opts.map(o => row(o, Budget.label(o))).join('') + row('*', 'Fark etmez') + '</div>'
      if (q.key === 'who') opts += '<div class="pf-opts">' + row('*', 'Fark etmez') + '</div>'
      body = '<h2>' + esc(title) + '</h2>' + opts
    }
    const cv = F.cover || cover()
    dlg.className = 'pf'
    dlg.innerHTML = '<aside class="pf-cover"><div class="pf-cover-tx"><b>' + esc((cv.title ?? '').toLocaleUpperCase('tr')) + '</b><span>' + esc(cv.sub) + '</span></div><img src="' + cv.img + '" alt=""></aside><div class="pf-main">' + CLOSE
      + '<div class="pf-bd">' + body + '</div>'
      + '<div class="pf-ft">' + (F.i > 0 ? '<button class="pf-pill" data-f="back">' + I.undo + 'Geri Al</button>' : '') + '<div class="pf-line" role="progressbar" aria-label="İlerleme" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div></div></div>'
  }

  /* Sonuçlar: Poltio "LLM açıklaması" (demo: şablon metin, yazılarak gelir) */
  function desc(p, a, rank, intro) {
    const r = Match.reasons(p, a), ok = r.filter(x => x.ok), bad = r.filter(x => !x.ok)
    const bits = ok.map(x => x.key === 'type' ? 'aradığın ' + p.s.toLocaleLowerCase('tr') + ' kategorisinde' : x.key === 'who' ? (p.g === 'Unisex' ? 'herkese uygun' : (a.who ?? '').toLocaleLowerCase('tr') + ' için') : x.key === 'color' ? (p.props?.Renk ?? '').toLocaleLowerCase('tr') + ' rengiyle tercihine uyuyor' : x.key === 'budget' ? Budget.label(a.budget) + ' bütçende kalıyor' : x.key === 'deal' ? '%' + p.d + ' indirimde' : '')
      .filter(Boolean)
    const head = F.mode === 'gift' ? ['Hediye paketine çok yakışacak bir seçim.', 'Yeni yıl sürprizi için güvenli bir tercih.', 'Sevdiklerini mutlu edecek bir hediye.'][rank % 3]
      : F.mode === 'outlet' ? (p.o ? tl0(p.o) + ' yerine ' + tl0(p.p) + ': %' + p.d + ' tasarruf.' : 'Outlet seçkisinden.') : rank === 0 ? 'Yanıtlarına en çok uyan ürün.' : 'Tercihlerine uygun bir alternatif.'
    const real = intro ? [] : bad.filter(x => x.have && x.have !== 'Belirtilmemiş'), tail = real.length ? ' Tek fark: ' + real[0].short.toLocaleLowerCase('tr') + ' (' + real[0].have + ').' : ''
    return (intro || head) + ' ' + (p.b ? p.b + ' imzalı bu ürün ' : 'Bu ürün ') + (bits.length ? list(bits) : 'popüler seçimler arasında') + '.' + tail
  }
  function results() {
    const a = { ...F.draft, ...(F.mode === 'outlet' ? { deal: true } : {}) }
    let pool = Cat.products(F.cat)
    if (F.mode === 'outlet') pool = pool.filter(p => p.d > 0)
    const top = Match.rank(pool, a, F.mode === 'outlet').slice(0, 5).map((x, i) => ({ p: x.p, text: desc(x.p, a, i) }))
    State.remember('widget', { cat: F.cat, mode: F.mode, via: MODES[F.mode].name, answers: a, recs: top.map(x => x.p.id) })
    load(top)
  }
  function load(top) {
    F.top = top; F.slide = 0; F.view = 'load'
    dlg.className = 'pf pf-full'
    dlg.innerHTML = '<div class="pf-load"><b>' + (F.mem ? 'Yeni ürünleri tercihlerinle karşılaştırıyoruz...' : 'Kişiselleştirilmiş sonuçlarınızı hazırlıyoruz...') + '</b><div class="pf-load-bar"><i></i></div></div>'
    clearTimeout(F.timer)
    F.timer = setTimeout(() => { if (dlg.open && F.view === 'load') slide() }, 1600)
  }
  function slide() {
    F.view = 'slide'
    const n = F.top.length, k = F.slide, x = F.top[k]
    if (!x) { dlg.innerHTML = CLOSE + '<div class="pf-load"><b>Bu seçimlere uyan ürün bulamadık.</b><button class="pf-pill" data-f="restart">' + I.restart + 'Başa Dön</button></div>'; return }
    const p = x.p, color = F.draft.color && F.draft.color !== '*' && p.props?.Renk ? '<span>' + I.ok + 'Renk: ' + esc(p.props.Renk) + '</span>' : ''
    const href = root.Shell.href.pdp(p.id)
    dlg.innerHTML = CLOSE + '<div class="pf-rc"><a class="pf-rc-img" href="' + href + '">' + (p.isNew ? '<em class="new">Yeni</em>' : '') + '<img src="' + img(p.im, 600) + '" alt="' + esc(p.n) + '"></a><div class="pf-rc-info">'
      + '<div class="pf-rc-nav"><button class="pf-arrow" data-f="prev" aria-label="Önceki öneri" ' + (k ? '' : 'disabled') + '>' + I.left + '</button><div><span class="lbl">' + (F.mem ? 'SANA UYGUN YENİ ÜRÜNLER' : 'ÖNERİLERİMİZ') + '</span><div class="pf-dots">' + F.top.map((_, i) => '<i class="' + (i === k ? 'on' : '') + '"></i>').join('') + '</div></div><button class="pf-arrow" data-f="nxt" aria-label="Sonraki öneri" ' + (k < n - 1 ? '' : 'disabled') + '>' + I.right + '</button></div>'
      + '<h3>' + esc(p.n) + '</h3><div class="pr"><b>' + tl0(p.p) + '</b>' + (p.o ? '<del>' + tl0(p.o) + '</del>' : '') + (p.d ? '<em>-%' + p.d + '</em>' : '') + '</div>'
      + '<a class="pf-cta" href="' + href + '">Ürünü İncele</a>'
      + '<div class="pf-ai">' + I.spark + '<p data-ai></p></div>'
      + '<div class="pf-tags">' + (p.b ? '<span>' + I.ok + 'Marka: ' + esc(p.b) + '</span>' : '') + '<span>' + I.ok + 'Kategori: ' + esc(p.s) + '</span>' + color + '</div>'
      + '<div class="pf-actions"><button class="pf-pill" data-f="restart">' + I.restart + 'Başa Dön</button><button class="pf-pill" data-f="compare">' + I.compare + 'Karşılaştır</button><button class="pf-pill" data-f="share">' + I.share + 'Paylaş</button></div>' + root.Return.jumpBtn()
      + '</div></div>'
    root.Oz.type(U.$('[data-ai]', dlg), esc(x.text), null, 16)
  }
  function compare() {
    F.view = 'compare'
    /* Geri dönüşte ilk sütun geçen haftaki öneri olur. */
    const old = F.mem && root.Return.past(F.mem)[0]
    const top = old ? [{ p: old }, ...F.top.slice(0, 2)] : F.top.slice(0, 3)
    const cell = fn => top.map(x => '<td>' + fn(x.p) + '</td>').join('')
    dlg.innerHTML = CLOSE + '<div class="pf-cmp"><div class="pf-rc-nav"><button class="pf-arrow" data-f="back-slide" aria-label="Önerilere dön">' + I.left + '</button><div><span class="lbl">KARŞILAŞTIR</span></div><span></span></div>'
      + '<table><tbody><tr><th></th>' + cell(p => '<a href="' + root.Shell.href.pdp(p.id) + '"><img src="' + img(p.im, 300) + '" alt=""></a>') + '</tr>'
      + (old ? '<tr><th></th>' + cell(p => p === old ? 'Geçen hafta önerdiğimiz' : '<em class="new">Yeni</em>') + '</tr>' : '')
      + '<tr><th>Ürün</th>' + cell(p => '<b>' + esc(p.n) + '</b>') + '</tr>'
      + '<tr><th>Fiyat</th>' + cell(p => '<span class="o">' + tl0(p.p) + '</span>' + (p.o ? ' <del>' + tl0(p.o) + '</del>' : '')) + '</tr>'
      + '<tr><th>İndirim</th>' + cell(p => p.d ? '%' + p.d : '–') + '</tr>'
      + '<tr><th>Marka</th>' + cell(p => esc(p.b || '–')) + '</tr>'
      + '<tr><th>Kategori</th>' + cell(p => esc(p.s)) + '</tr>'
      + '<tr><th>Renk</th>' + cell(p => esc(p.props?.Renk || '–')) + '</tr>'
      + '<tr><th></th>' + cell(p => '<a class="pf-cta sm" href="' + root.Shell.href.pdp(p.id) + '">Ürünü İncele</a>') + '</tr></tbody></table></div>'
  }
  async function share() {
    const p = F.top[F.slide]?.p; if (!p) return
    const url = new URL(root.Shell.href.pdp(p.id), location.href).href
    try {
      if (navigator.share) await navigator.share({ title: p.n, url })
      else { await navigator.clipboard.writeText(url); root.Shell.toast('<b>Bağlantı kopyalandı</b> · ' + esc(p.n.slice(0, 40))) }
    } catch (e) { /* paylaşım iptal edildi */ }
  }

  root.Finder = { open, _store(m) { F.market = m; F.cat = null; F.i = 0; F.draft = {}; setTimeout(render) } }
})(window)
