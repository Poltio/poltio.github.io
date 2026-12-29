/* Ortak kabuk: üst bar, header, kategori menüsü, mega menü, ürün kartı, çekmeceler (Profilim, Favorilerim), footer, bildirim. */
(function (root) {
  const { U, Cat, State, Match, Budget } = root.Oz
  const { esc, img, tl } = U
  const ICON = {
    search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.5 1.1 5.2 3 1.7-1.9 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>',
    heartO: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.5 1.1 5.2 3 1.7-1.9 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7h3zm2 0h6V6a3 3 0 0 0-6 0v1z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2l1.8 5.6L19.5 9l-5.7 1.6L12 16l-1.8-5.4L4.5 9l5.7-1.4z"/><path d="M19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
  }
  const market = () => {
    const c = Cat.get(U.param('cat')) || (U.param('id') && Cat.get(Cat.product(U.param('id'))?.c))
    if (c) return c.market
    if (U.param('store')) return U.param('store') === 'market'
    return State.store() === 'market'
  }
  const href = {
    home: m => 'index.html' + (m ? '?store=market' : ''),
    plp: (k, extra = {}) => 'plp.html?' + new URLSearchParams({ cat: k, ...extra }).toString(),
    pdp: id => 'pdp.html?id=' + encodeURIComponent(id),
    search: q => 'plp.html?q=' + encodeURIComponent(q),
  }

  function header() {
    const m = market()
    State.store(m ? 'market' : 'magaza')
    document.body.classList.toggle('is-market', m)
    const cats = Cat.of(m)
    const cur = U.param('cat') || (U.param('id') && Cat.product(U.param('id'))?.c)
    const el = document.getElementById('shell-top')
    el.innerHTML = `
      <div class="demo-bar">Poltio konsept demosu · Özdilekteyim ürünleri ve fiyatlarıyla hazırlandı · Gerçek mağaza değildir, sipariş alınmaz</div>
      <div class="topbar"><div class="wrap">
        <a class="store-tab ${m ? '' : 'on'}" href="${href.home(false)}"><img src="assets/img/magaza.svg" alt="">Mağaza</a>
        <a class="store-tab ${m ? 'on' : ''}" href="${href.home(true)}"><img src="assets/img/market.svg" alt="">Gusto<br>Market</a>
        ${m ? '<span class="delivery-pill">' + ICON.truck + ' En Yakın Teslimat: <b>Bugün 10.00-12.30</b></span>' : ''}
        <span class="grow"></span><button class="top-link" data-act="orders">Sipariş Takip</button>
      </div></div>
      <div class="head wrap">
        <a class="logo" href="${href.home(m)}"><img src="assets/img/logo.svg" alt="Özdilekteyim" width="150"></a>
        <form class="search" role="search" autocomplete="off">
          <span class="search-ic">${ICON.search}</span>
          <input name="q" placeholder="Ürün, kategori veya marka arayınız" aria-label="Ürün ara">
          <button type="button" class="ask-btn" data-act="ask-from-search" title="Poltio AI Search">${ICON.spark}<span>Sor</span></button>
          <button class="go">ARA</button>
        </form>
        <div class="tools">
          <button class="tool" data-act="profile">${ICON.user}<span>Profilim</span><sup data-count="profile"></sup></button>
          <button class="tool" data-act="favs">${ICON.heart}<span>Favorilerim</span><sup data-count="fav"></sup></button>
          <a class="tool cart" href="cart.html" aria-label="Sepetim">${ICON.bag}<sup data-count="cart"></sup></a>
        </div>
      </div>
      <nav class="cats"><div class="wrap">${cats.filter(c => !['crony-pet2', 'cottons-clouds'].includes(c.key)).map(c => `<a href="${href.plp(c.key)}" data-cat="${c.key}" class="${cur === c.key ? 'on' : ''}">${esc(c.name)}</a>`).join('')}
        ${m ? '' : `<a href="${href.plp('cottons-clouds')}" data-cat="cottons-clouds" class="brand-link ${cur === 'cottons-clouds' ? 'on' : ''}">Cottons &amp; Clouds</a><a href="${href.plp('crony-pet2')}" data-cat="crony-pet2" class="brand-link ${cur === 'crony-pet2' ? 'on' : ''}">Crony Pet</a>`}
        <button class="nav-finder" data-act="finder" data-mode="outlet">Kampanyalar</button>
      </div><div class="mega" hidden></div></nav>`
    const form = U.$('form.search', el)
    form.addEventListener('submit', e => { e.preventDefault(); root.Ask.open(form.q.value.trim(), { anchor: form }) })
    // Arama kutusuna tıklayınca Poltio AI Search doğrudan açılır; yazmaya başlamak da açar.
    form.q.addEventListener('click', e => { e.preventDefault(); const val = form.q.value.trim(); form.q.blur(); root.Ask.open(val, { anchor: form }) })
    form.q.addEventListener('input', () => { const val = form.q.value; if (val) { form.q.value = ''; form.q.blur(); root.Ask.open('', { anchor: form, seed: val }) } })
    megaMenu(el)
    counts()
  }

  function megaMenu(el) {
    if (!matchMedia('(hover:hover)').matches) return
    const mega = U.$('.mega', el)
    let t
    U.$$('nav.cats a[data-cat]', el).forEach(a => {
      a.addEventListener('mouseenter', () => {
        clearTimeout(t)
        t = setTimeout(() => {
          const c = Cat.get(a.dataset.cat)
          if (!c) return
          const ans = State.answers(c.key)
          const best = Match.rank(Cat.products(c.key), ans)[0]?.p
          mega.innerHTML = `<div class="wrap mega-in">
            <div class="mega-subs"><h4>${esc(c.name)}</h4><div>${c.subs.map(s => `<a href="${href.plp(c.key, { type: s })}">${esc(s)}</a>`).join('')}</div><a class="all" href="${href.plp(c.key)}">Tümünü gör →</a></div>
            ${best ? `<a class="mega-pick" href="${href.pdp(best.id)}"><img src="${img(best.im, 300)}" alt=""><small>${State.answered(c.key).length ? 'Sana en uygun' : 'Öne çıkan'}</small><span>${esc(best.n)}</span><b>${tl(best.p)}</b></a>` : ''}
          </div>`
          mega.hidden = false
        }, 180)
      })
      a.addEventListener('mouseleave', () => clearTimeout(t))
    })
    U.$('nav.cats', el).addEventListener('mouseleave', () => { clearTimeout(t); mega.hidden = true })
  }

  function counts() {
    const s = State.get()
    const set = (k, n) => U.$$(`[data-count="${k}"]`).forEach(x => { x.textContent = n || ''; x.hidden = !n })
    set('profile', State.profileCount()); set('fav', s.fav.length); set('cart', State.cartCount())
    U.$$('[data-fav]').forEach(b => b.classList.toggle('on', s.fav.includes(b.dataset.fav)))
  }

  /* Ürün kartı (PLP, raflar). Yanıt varsa Poltio eşleşme etiketi gösterir. */
  function card(p, opts = {}) {
    const a = State.answers(p.c), t = Match.tier(p, a)
    const tag = !t ? '' : t === 'great' ? '<span class="fit fit-great">✓ Tam sana göre</span>' : t === 'good' ? '<span class="fit fit-good">≈ Yakın eşleşme</span>' : '<span class="fit fit-other">Tercihlerinin dışında</span>'
    const brand = p.b && p.n.startsWith(p.b) ? `<b>${esc(p.b)}</b>${esc(p.n.slice(p.b.length))}` : esc(p.n)
    return `<article class="card ${t === 'other' ? 'dim' : ''}" data-id="${esc(p.id)}">
      <a class="ph" href="${href.pdp(p.id)}"><img loading="lazy" src="${img(p.im, 400)}" alt="${esc(p.n)}">${(p.bd || []).length ? `<span class="badges">${p.bd.map(b => `<i>${esc(b)}</i>`).join('')}</span>` : ''}</a>
      <button class="heart" data-fav="${esc(p.id)}" aria-label="Favorilerime ekle">${ICON.heartO}</button>
      <a class="nm" href="${href.pdp(p.id)}">${brand}</a>
      <div class="pr">${p.o ? `<del>${tl(p.o)}</del>` : '<del class="none">&nbsp;</del>'}<div>${p.d ? `<em>%${p.d}</em>` : ''}<strong>${tl(p.p)}</strong></div></div>
      ${opts.reason ? `<p class="why">${opts.reason}</p>` : ''}
      <div class="foot">${tag}<button class="add" data-add="${esc(p.id)}">Sepete Ekle</button></div>
    </article>`
  }
  const grid = (list, opts) => `<div class="grid">${list.map(p => card(p, opts)).join('')}</div>`

  /* Bildirim */
  let tt
  function toast(html) {
    let el = U.$('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el) }
    el.innerHTML = html; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), 2600)
  }

  /* Çekmece */
  function drawer(title, body, cls = '') {
    let d = U.$('dialog.drawer')
    if (!d) { d = document.createElement('dialog'); d.className = 'drawer'; document.body.append(d); d.addEventListener('click', e => { if (e.target === d) d.close() }) }
    d.className = 'drawer ' + cls
    d.innerHTML = `<div class="drawer-hd"><h3>${title}</h3><button class="x" data-act="close" aria-label="Kapat">×</button></div><div class="drawer-bd">${body}</div>`
    if (!d.open) d.showModal()
    return d
  }
  function profile() {
    const s = State.get(), keys = Object.keys(s.answers)
    const rows = keys.map(k => {
      const c = Cat.get(k); if (!c) return ''
      const a = s.answers[k]
      return `<div class="prof-cat"><div class="row"><b>${esc(c.name)}</b>${c.market ? '<small class="mk">Market</small>' : ''}<span class="grow"></span><button class="link" data-act="finder" data-cat="${k}">Düzenle</button><button class="link muted" data-act="clear-cat" data-cat="${k}">Sil</button></div>
        <div class="chips">${Object.entries(a).map(([key, v]) => `<span class="chip">${esc((Cat.q(k, key)?.short || { deal: 'Fırsat', term: 'Aradığın' }[key] || key))}: <b>${esc(Match.label(k, key, v))}</b></span>`).join('')}</div>
        <a class="link" href="${href.plp(k)}">Sana uygun ${esc(c.name)} ürünleri →</a></div>`
    }).join('')
    drawer(`${ICON.spark} Poltio · Alışveriş profilim`, `
      <p class="muted">Kategori ve ürün sayfalarındaki Poltio sorularına, Özdilek’e Sor ve Echo’ya verdiğin her yanıt burada birikir. Mağaza bu yanıtlara göre yeniden sıralanır.</p>
      ${rows || '<div class="empty">Henüz yanıt yok. Bir kategoriye girip sağdaki Poltio sekmesinden soruları yanıtla, mağaza sana göre şekillensin.</div>'}
      <div class="stack"><button class="btn" data-act="ask">Özdilek’e sor</button>${keys.length ? '<button class="link muted" data-act="reset">Tüm yanıtlarımı sıfırla</button>' : ''}</div>`)
  }
  function favs() {
    const list = State.get().fav.map(Cat.product).filter(Boolean)
    drawer('Favorilerim', list.length ? list.map(p => `<div class="mini"><a href="${href.pdp(p.id)}"><img src="${img(p.im, 160)}" alt=""></a><div><a href="${href.pdp(p.id)}">${esc(p.n)}</a><b>${tl(p.p)}</b></div><button class="x" data-fav="${esc(p.id)}" aria-label="Favorilerden çıkar">×</button></div>`).join('') : '<div class="empty">Favori listen boş. Ürünlerdeki kalbe dokunarak ekleyebilirsin.</div>')
  }

  function footer() {
    const el = document.getElementById('shell-bottom'); if (!el) return
    el.innerHTML = `<footer class="foot-site"><div class="wrap cols">
      <div><img src="assets/img/logo.svg" alt="Özdilekteyim" width="140"><p>1948’den bu yana Özdilek. Bu sayfa, Özdilekteyim ürün kataloğuyla hazırlanmış bir <b>Poltio</b> konsept demosudur.</p></div>
      <div><h5>Mağaza</h5>${Cat.of(false).slice(0, 7).map(c => `<a href="${href.plp(c.key)}">${esc(c.name)}</a>`).join('')}</div>
      <div><h5>Gusto Market</h5>${Cat.of(true).slice(0, 7).map(c => `<a href="${href.plp(c.key)}">${esc(c.name)}</a>`).join('')}</div>
      <div><h5>Poltio deneyimleri</h5><button data-act="finder" data-mode="gift">Yılbaşı Hediye Bulucu</button><button data-act="finder" data-mode="outlet">Outlet Ürün Bulucu</button><button data-act="ask">Özdilek’e Sor (AI Search)</button><button data-act="profile">Alışveriş profilim</button></div>
    </div><div class="wrap legal">Ürün adları, görseller ve fiyatlar ${'29.12.2026'} tarihinde ozdilekteyim.com’dan alınmıştır. Sepet ve ödeme kapalıdır. · powered by <b>poltio</b></div></footer>`
  }

  /* Genel tıklama yönlendirici */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act],[data-add],[data-fav]')
    if (!b) return
    if (b.dataset.add) { e.preventDefault(); State.add(b.dataset.add); const p = Cat.product(b.dataset.add); toast(`<b>Sepete eklendi</b> · ${esc(p.n.slice(0, 48))}… <a href="cart.html">Sepete git →</a>`); return }
    if (b.dataset.fav && !b.dataset.act) { e.preventDefault(); const on = State.fav(b.dataset.fav); toast(on ? 'Favorilerine eklendi' : 'Favorilerinden çıkarıldı'); if (U.$('dialog.drawer[open]') && !on) favs(); return }
    const act = b.dataset.act
    if (act === 'close') b.closest('dialog').close()
    if (act === 'profile') profile()
    if (act === 'favs') favs()
    if (act === 'orders') drawer('Sipariş Takip', '<div class="empty">Bu bir konsept demo, gerçek sipariş alınmaz. Sepetini görmek için <a href="cart.html">buraya</a> tıklayabilirsin.</div>')
    if (act === 'clear-cat') { State.clear(b.dataset.cat); profile() }
    if (act === 'reset') { State.reset(); profile() }
    if (act === 'finder') { U.$('dialog.drawer[open]')?.close(); root.Finder.open({ cat: b.dataset.cat, mode: b.dataset.mode }) }
    if (act === 'ask') { U.$('dialog.drawer[open]')?.close(); root.Ask.open(b.dataset.q || '', { cat: b.dataset.cat }) }
    if (act === 'ask-from-search') { const f = U.$('form.search'); root.Ask.open(f.q.value.trim(), { anchor: f }) }
  })
  root.addEventListener('ozp:change', counts)

  /* Poltio "box" trigger: sdk.poltio.com'un ozdilekteyim.com'da çalışan kutusunun aynısı.
     240×240 kart -90° döndürülüp sağ kenara yaslanır, yalnızca başlık şeridi görünür; hover'da düzleşir.
     Dokunmatikte ilk dokunuş kartı açar, ikincisi widget'ı. PLP/PDP'de kategori bulucusu, diğer sayfalarda Yılbaşı. */
  const GIFT_IMG = 'https://sdk.poltio.com/sdk/assets/widget/1797344798.7225.jpg'
  function trigger() {
    const page = document.body.dataset.page
    const c = page === 'plp' ? Cat.get(U.param('cat')) : page === 'pdp' ? Cat.get(Cat.product(U.param('id'))?.c) : null
    const t = c
      ? { cat: c.key, img: img(c.img, 480), first: `${c.name} Ürün Bulucu ✨`, second: 'Sana Uygun Olanı Beraber Bulalım!', cover: c.name, sub: `Aradığın ${c.name} Ürününü Beraber Bulalım.` }
      : { mode: 'gift', img: GIFT_IMG, first: 'Yılbaşı Hediye Bulucu 🎁', second: 'Aradığın Hediyeyi Beraber Bulalım!', cover: 'Yılbaşı Hediyeleri', sub: 'Aradığın Yılbaşı Hediyesini Beraber Bulalım.' }
    const box = document.createElement('div')
    box.id = 'poltio-floating-container'; box.className = 'poltio-floating-container second centered'; box.dataset.poltioTrigger = 'box'
    box.innerHTML = `<div class="poltio-floating-body-second" role="button" tabindex="0" aria-label="${esc(t.first)}">
        <div class="poltio-first-text"><div class="poltio-first-text-child">${esc(t.first)}</div></div>
        <div class="poltio-middle-img" style="width:240px;height:120px;"><img height="120" width="240" src="${t.img}" alt=""></div>
        <div class="poltio-second-text"><div class="poltio-second-text-child">${esc(t.second)}</div></div>
      </div>`
    const hover = document.createElement('div'); hover.id = 'hoverdiv'; hover.className = 'hoverdiv'
    document.body.append(box, hover)
    const body = box.firstElementChild
    const canHover = window.matchMedia('(hover: hover)').matches
    let timer
    const on = () => box.classList.add('rotated')
    const off = () => { clearTimeout(timer); box.classList.remove('rotated') }
    /* Kart açılır ve süre dolunca kapanır; fare üstündeyse ya da klavye odağı içindeyse açık kalır (onlar mouseleave/focusout ile kapanır) */
    const peekFor = ms => {
      on(); clearTimeout(timer)
      timer = setTimeout(() => { if (!(canHover && box.matches(':hover')) && !body.matches(':focus-visible')) off() }, ms)
    }
    const start = () => {
      off(); if (!body.matches(':focus-visible')) body.blur()
      root.Finder.open({ cat: t.cat, mode: t.mode, cover: { img: t.img, title: t.cover, sub: t.sub } })
    }
    /* Dokunmatikte ilk dokunuş kartı açar, ikincisi widget'ı; dokunulmazsa 3 sn sonra kendiliğinden kapanır */
    body.addEventListener('click', () => box.classList.contains('rotated') ? start() : peekFor(3000))
    body.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start() } })
    box.addEventListener('focusin', () => { if (body.matches(':focus-visible')) on() })
    box.addEventListener('focusout', e => { if (!e.relatedTarget || !box.contains(e.relatedTarget)) off() })
    document.addEventListener('pointerdown', e => { if (box.classList.contains('rotated') && !box.contains(e.target)) off() }, true)
    /* Widget kapanınca kart kapalı kalsın (dialog odağı geri verse de) */
    document.addEventListener('close', e => { if (e.target.matches?.('dialog.pf')) setTimeout(() => { if (!(canHover && box.matches(':hover'))) off() }) }, true)
    /* SDK boxOpenOnScroll: ilk kaydırmada kart hover'daki gibi açılır, 3 sn sonra kapanır; sayfa başına bir kez */
    const peek = () => {
      if (scrollY < 100) return
      removeEventListener('scroll', peek)
      if (!box.classList.contains('rotated')) peekFor(3000)
    }
    addEventListener('scroll', peek, { passive: true })
    if (canHover) {
      box.addEventListener('mouseover', on); box.addEventListener('mouseleave', off)
      hover.addEventListener('mouseover', on); hover.addEventListener('mouseleave', off)
    }
  }

  root.Shell = { header, footer, card, grid, toast, drawer, profile, counts, href, ICON, market, mount() { header(); footer(); trigger() } }
})(window)
