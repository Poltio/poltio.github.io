/* Poltio Echo: alışverişçinin yanıtlarından yazılan, bu ürüne özel kişisel değerlendirme.
   Demo: "LLM" metni şablondan üretilip akışla yazılır. Yanıt yoksa tek soruyla başlar, her yanıtla netleşir. */
(function (root) {
  const { U, Cat, State, Match, Budget } = root.Oz
  const { esc, img, tl, list } = U
  const HIDE = 'ozp.echo.hidden'
  const VERDICT = { great: ['ok', 'Tam sana göre'], good: ['warn', 'Uygun, küçük bir farkla'], other: ['bad', 'Sana pek uygun olmayabilir'] }
  const lc = s => String(s || '').toLocaleLowerCase('tr')
  const MARK = '<span class="echo-mark"><span class="echo-dot" aria-hidden="true"></span>Echo <small>by Poltio</small></span>'

  function why(p, r) {
    if (r.key === 'type') return `bu bir ${lc(p.s)}; sen ${lc(r.want)} arıyordun`
    if (r.key === 'who') return `${lc(p.g || 'genel')} ürünü, sen ${lc(r.want)} için bakıyordun`
    if (r.key === 'color') return `rengi ${lc(p.props.Renk || 'belirtilmemiş')}, sen ${lc(r.want)} tonları istemiştin`
    if (r.key === 'budget') return `${tl(p.p)} fiyatıyla ${r.want} bütçenin dışında kalıyor`
    if (r.key === 'deal') return 'şu an indirimde değil'
    if (r.key === 'term') return `adında “${r.want}” geçmiyor`
    return ''
  }
  function okText(p, r) {
    if (r.key === 'type') return `aradığın ${lc(p.s)} kategorisinde`
    if (r.key === 'who') return p.g === 'Unisex' ? 'herkese uygun' : `${lc(r.want)} için tasarlanmış`
    if (r.key === 'color') return `${lc(p.props.Renk)} rengiyle tercihine uyuyor`
    if (r.key === 'budget') return `${r.want} bütçende kalıyor`
    if (r.key === 'deal') return `%${p.d} indirimde`
    if (r.key === 'term') return `aradığın “${r.want}” özelliğini taşıyor`
    return ''
  }
  function message(p, a, tier, alt) {
    const r = Match.reasons(p, a), ok = r.filter(x => x.ok), bad = r.filter(x => !x.ok)
    const extra = p.d && !a.deal ? ` Üstelik şu an %${p.d} indirimli.` : ''
    if (tier === 'great') return `<strong>Bu ürün tam sana göre.</strong> Bana söylediğin her şeyi karşılıyor: ${esc(list(ok.map(x => okText(p, x))))}.${extra}`
    if (tier === 'good') return `<strong>Uygun, tek bir farkla.</strong> ${esc(list(ok.map(x => okText(p, x))))}; ama ${esc(why(p, bad[0]))}.${alt ? ' Aşağıdaki öneri tüm tercihlerine uyuyor.' : extra}`
    const w = why(p, bad[0])
    return `<strong>Bu ürün sana pek uygun olmayabilir.</strong> ${esc(w[0].toLocaleUpperCase('tr') + w.slice(1))}${bad[1] ? `, ayrıca ${esc(why(p, bad[1]))}` : ''}.${alt ? ' Senin için daha yakın bir seçenek buldum.' : ''}`
  }
  /* Echo kutusu görünür olunca kısa bir "düşünüyor" anının ardından yorumunu yazarak verir; ✓/✕ satırları ve öneri yazı bitince belirir. */
  function stream(el, html) {
    if (!el) return
    const box = el.closest('.echo')
    const go = () => {
      el.innerHTML = '<span class="echo-think"><i></i><i></i><i></i> Echo bu ürünü senin yanıtlarına göre değerlendiriyor</span>'
      el._timeout = setTimeout(() => root.Oz.type(el, html, end => { if (end) box?.classList.add('echo-done') }, 24), 750)
    }
    if (el._io) { el._io.disconnect(); delete el._io }
    if (el._timeout) { clearTimeout(el._timeout); delete el._timeout }
    if (!('IntersectionObserver' in window)) return go()
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go() } }, { threshold: .4 })
    el._io = io
    io.observe(el)
  }
  /* Henüz sorulmamış ilk soru (kademeli profilleme) */
  function nextQ(c, a) { return c.questions.find(q => a[q.key] === undefined) }
  function qButtons(c, q, p) {
    if (q.key === 'type') return [p.s, ...q.opts.filter(o => o !== p.s)].slice(0, 8).map(o => `<button data-echo-set="type" data-v='${esc(JSON.stringify([o]))}'>${esc(o)}</button>`).join('')
    const opts = q.key === 'budget' ? q.opts.map(o => [o, Budget.label(o)]) : q.opts.slice(0, 8).map(o => [o, o])
    return opts.map(([v, l]) => `<button data-echo-set="${q.key}" data-v='${esc(JSON.stringify(v))}'>${esc(l)}</button>`).join('') + `<button class="muted" data-echo-set="${q.key}" data-v='"*"'>Fark etmez</button>`
  }

  function render(el, p) {
    const c = Cat.get(p.c), a = State.answers(p.c)
    if (sessionStorage.getItem(HIDE) === '1') {
      el.innerHTML = `<button class="link echo-restore" data-echo="show">✦ Echo’nun bu ürün hakkındaki yorumunu göster</button>`; return
    }
    const answered = c.questions.some(q => a[q.key] !== undefined && a[q.key] !== '*') || a.term || a.deal
    const q = nextQ(c, a)
    if (!answered && !q) {
      el.innerHTML = `<div class="echo echo-invite"><div class="echo-hd">${MARK}</div><div class="echo-bd">
        <p class="echo-msg">Tüm sorulara “Fark etmez” dedin; bu kategorideki her ürün sana uygun görünüyor. İstersen yanıtlarını daraltabilirsin.</p>
        <div class="echo-opts"><button data-act="profile">Yanıtlarımı düzenle</button></div></div></div>`
      return
    }
    if (!answered) {
      el.innerHTML = `<div class="echo echo-invite"><div class="echo-hd">${MARK}</div><div class="echo-bd">
        <p class="echo-msg" data-msg></p>
        <p class="echo-q">${esc(q.title)}</p><div class="echo-opts">${qButtons(c, q, p)}</div></div></div>`
      stream(U.$('[data-msg]', el), 'Bu ürün sana uygun mu? Bir soruya yanıt ver, Echo hemen söylesin.')
      return
    }
    const tier = Match.tier(p, a) || 'great'
    const [cls, label] = VERDICT[tier]
    const best = Match.rank(Cat.products(p.c), a)[0]
    const alt = best && best.p.id !== p.id && best.s > Match.score(p, a) + 5 ? best.p : null
    const rows = Match.reasons(p, a)
    el.innerHTML = `<div class="echo echo-live">
      <div class="echo-hd">${MARK}<span class="verdict v-${cls}">${label}</span></div>
      <div class="echo-bd">
        <p class="echo-msg" data-msg aria-live="polite"></p>
        <div class="echo-checks">${rows.map(r => `<div class="echo-check"><span class="ic ic-${r.ok ? 'ok' : 'bad'}" aria-label="${r.ok ? 'Uyuyor' : 'Uymuyor'}">${r.ok ? '✓' : '✕'}</span><span>${esc(r.short)}</span><span class="val">${esc(r.key === 'deal' || (r.key === 'budget' && r.ok) ? r.have : r.ok ? r.have || r.want : r.have + ' · istediğin: ' + r.want)}</span></div>`).join('')}</div>
        ${alt ? `<a class="echo-alt" href="${root.Shell.href.pdp(alt.id)}"><img src="${img(alt.im, 200)}" alt=""><span class="tx"><small>Senin için önerimiz</small><b>${esc(alt.n)}</b><span>${tl(alt.p)} · ${Match.tier(alt, a) === 'great' ? 'Tüm tercihlerine uyuyor' : 'Daha yakın eşleşme'}</span></span><span class="go">İncele →</span></a>` : ''}
        ${q ? `<div class="echo-more"><p class="echo-q">Bir soru daha, tavsiyem netleşsin: <b>${esc(q.title)}</b></p><div class="echo-opts">${qButtons(c, q, p)}</div></div>` : ''}
      </div>
      <div class="echo-ft"><button class="link" data-act="finder" data-cat="${p.c}">Yanıtlarımı düzenle</button><button class="link" data-act="ask" data-cat="${p.c}">Özdilek’e sor</button><button class="link muted" data-echo="hide">Bu ziyarette gizle</button></div>
    </div>`
    stream(U.$('[data-msg]', el), message(p, a, tier, alt))
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-echo-set],[data-echo]'); if (!b) return
    const box = b.closest('[data-echo-box]'), p = Cat.product(box?.dataset.echoBox)
    if (!p) return
    if (b.dataset.echo === 'hide') sessionStorage.setItem(HIDE, '1')
    if (b.dataset.echo === 'show') sessionStorage.removeItem(HIDE)
    if (b.dataset.echoSet) {
      const v = JSON.parse(b.dataset.v)
      State.set(p.c, b.dataset.echoSet, v, 'echo')
      root.Shell.toast('✓ Profilin güncellendi · Echo yeniden değerlendirdi')
      return
    }
    render(box, p)
  })

  root.Echo = { render }
})(window)
