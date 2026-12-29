/* Sayfalar: ana sayfa (Mağaza / Gusto Market), PLP, PDP, sepet. <body data-page> ile seçilir. */
(function (root) {
  const { U, Cat, State, Match, Budget, search, C } = root.Oz
  const { esc, img, raw, tl, list } = U
  const S = root.Shell, H = S.href
  const main = () => U.$('main')
  const page = document.body.dataset.page
  const B = C.banners

  /* ---------- Ortak parçalar ---------- */
  function slider(slides) {
    let i = 0
    const html = `<section class="slider" aria-roledescription="carousel" aria-label="Kampanyalar"><div class="track">${slides.map((s, k) => `<a class="slide" href="#" data-slide="${k}" aria-label="${esc(s.t)}"><img src="${raw(s.im)}" alt="${esc(s.t)}" ${k ? 'loading="lazy"' : 'fetchpriority="high"'}></a>`).join('')}</div>
      <button class="arr prev" aria-label="Önceki">‹</button><button class="arr next" aria-label="Sonraki">›</button><div class="dots">${slides.map((_, k) => `<i data-dot="${k}"></i>`).join('')}</div></section>`
    const bind = el => {
      const tr = U.$('.track', el), go = n => { i = (n + slides.length) % slides.length; tr.style.transform = `translateX(-${i * 100}%)`; U.$$('[data-dot]', el).forEach((d, k) => d.classList.toggle('on', k === i)) }
      U.$('.prev', el).onclick = () => go(i - 1); U.$('.next', el).onclick = () => go(i + 1)
      U.$$('[data-dot]', el).forEach(d => d.onclick = () => go(+d.dataset.dot))
      U.$$('[data-slide]', el).forEach(a => a.onclick = e => { e.preventDefault(); slideAction(slides[+a.dataset.slide]) })
      let t = setInterval(() => go(i + 1), 5000); el.onmouseenter = () => clearInterval(t); el.onmouseleave = () => { clearInterval(t); t = setInterval(() => go(i + 1), 5000) }
      go(0)
    }
    return [html, bind]
  }
  // Gerçek kampanya linklerini demo kategorilerine eşle; eşleşmezse Ürün Bulucu aç.
  const LINKS = [[/tekstil|nevresim|battaniye|bornoz|havlu|koltuk|floretta|sadem|linera/, 'ev-tekstili'], [/cottons/, 'cottons-clouds'], [/lokum/, 'ozdilek-lokum'], [/makyaj|parfum|guzellik|loreal|isiltili/, 'parfum-kozmetik'], [/ayakkabi|kosu|bot/, 'ayakkabi'], [/susleri|stanley|isitici|delonghi|masaj|ev-hediye|mutfak|teknoloji|oda-koku|araciniz|hava/, 'ev-yasam'], [/hot-wheels|oyun|kutu/, 'kirtasiye-oyuncak'], [/hunter|giyim|davet|buyuk-beden|jack|kayak/, 'kadin2'], [/canta/, 'kadin2'], [/sneaker/, 'ayakkabi'],
    [/glade|finish|koroplast|solo|selpak/, 'm-temizlik'], [/sutas|president|recel|bal/, 'm-sut-urunleri-kahvaltilik'], [/pilic|kuzu|hindi|balik|kofte|polonez|durdane-ana-kasab|sarkuteri/, 'm-et-balik'], [/knorr|cansiparane|kuhne|develey|makarna|yayla|fersan|cook|seker|ton/, 'm-paketli-gida'], [/sorbe|gorilla|cay|zuber|kahve/, 'm-icecek'], [/kurabiye|firin|eker/, 'm-unlu-mamuller'], [/ceviz|kuruyemis|jelibon/, 'm-atistirmaliklar'], [/hipp|dalin|bebek/, 'm-bebek-urunleri'], [/elseve|nivea|duru|signal|arko|pantene|excellence/, 'm-kisisel-bakim'], [/manav|meyve|sebze/, 'm-meyve-sebze']]
  function slideAction(s) {
    const u = U.norm(s.u + ' ' + s.t).replace(/ /g, '-')
    if (/outlet|firsat|indirim/.test(u)) return root.Finder.open({ mode: 'outlet' })
    if (/yilbasi-heyecan|hediye/.test(u)) return root.Finder.open({ mode: 'gift' })
    const m = LINKS.find(([re]) => re.test(u))
    if (m) location.href = H.plp(m[1]); else root.Finder.open({})
  }
  const shelf = (title, items, more = '') => items.length ? `<section class="shelf wrap"><div class="sec-hd"><h2>${title}</h2>${more}</div>${S.grid(items)}</section>` : ''

  /* ---------- Ana sayfa ---------- */
  const PANEL = {
    magaza: { q: 'Bugün kimin için alışveriş yapıyorsun?', opts: [['Kendim için · Kadın', 'kadin2'], ['Kendim için · Erkek', 'erkek'], ['Çocuğum için', 'cocuk'], ['Evim için', 'ev-tekstili'], ['Patili dostum için', 'crony-pet2'], ['Hediye arıyorum 🎁', 'gift']] },
    market: { q: 'Bugün mutfağında neler eksik?', opts: [['Kahvaltılık', 'm-sut-urunleri-kahvaltilik'], ['Atıştırmalık', 'm-atistirmaliklar'], ['İçecek', 'm-icecek'], ['Et & Tavuk', 'm-et-balik'], ['Temizlik', 'm-temizlik'], ['Bebek', 'm-bebek-urunleri']] },
  }
  function home() {
    const m = S.market(), b = m ? B.market : B.magaza, P = PANEL[m ? 'market' : 'magaza']
    document.title = (m ? 'Gusto Market' : 'Online Alışveriş') + ' | Özdilekteyim · Poltio konsept demo'
    const [sl, bindSlider] = slider(b.slides)
    const last = State.get().last && Cat.get(State.get().last)?.market === m ? State.get().last : null
    const stories = m ? Cat.of(true).slice(0, 8).map(c => `<a class="story" href="${H.plp(c.key)}"><span><img src="${img(c.img, 200)}" alt=""></span>${esc(c.name)}</a>`)
      : b.stories.map(s => `<a class="story" href="#" data-story="${esc(s.u)}" data-t="${esc(s.t)}"><span><img src="${raw(s.im)}" alt=""></span>${esc(s.t)}</a>`)
    main().innerHTML = `
      ${b.taksit ? `<div class="wrap"><img class="strip" src="${raw(b.taksit)}" alt="Peşin fiyatına taksit"></div>` : ''}
      ${b.lead ? `<div class="wrap"><img class="strip" src="${raw(b.lead)}" alt="İlk alışverişe özel indirim"></div>` : ''}
      <div class="wrap">${sl}</div>
      <section class="wrap hero-poltio" data-panel aria-live="polite"></section>
      <div class="wrap stories">${stories.join('')}</div>
      <div data-shelf-main></div>
      <section class="wrap askband">
        <div class="ask-copy"><span class="ai-badge">${S.ICON.spark} Yeni · Poltio AI Search</span><h2>Ne aradığını <b>Özdilek’e sor</b></h2><p>Kendi cümlelerinle anlat: ürün, kimin için, renk ya da bütçe. Özdilek’e Sor yalnızca eksik olanı sorar, tüm katalogdan seçer ve her öneri için nedenini yazar. Her yanıt profilini de günceller, mağaza sana göre şekillenmeye devam eder.</p></div>
        <div class="ask-try"><form data-home-ask autocomplete="off"><input placeholder="${esc(root.Ask.examples()[0])}" aria-label="Özdilek’e sor"><button class="btn">Özdilek’e sor</button></form>
        <p class="lbl">Bir tane dene</p><div class="ex">${root.Ask.examples().map(x => `<button data-act="ask" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
      </section>
      <section class="wrap experiences">
        <button class="exp" data-act="finder"><span class="ico">✦</span><b>Ürün Bulucu</b><span>3-4 soruda ${m ? 'market' : 'mağaza'} ürünlerinden sana en uygunlarını bulalım.</span><i>Başla →</i></button>
        <button class="exp gift" data-act="finder" data-mode="gift"><span class="ico">🎁</span><b>Yılbaşı Hediye Bulucu</b><span>Kime, hangi kategoride, hangi bütçeyle? Hediyeyi birlikte seçelim.</span><i>Hediyeyi bul →</i></button>
        <button class="exp outlet" data-act="finder" data-mode="outlet"><span class="ico">%</span><b>Outlet Ürün Bulucu</b><span>Sadece indirimdeki ürünler arasından sana uygun fırsatlar.</span><i>Fırsatları gör →</i></button>
      </section>
      ${!m && b.gifts.length ? `<section class="wrap"><div class="sec-hd"><h2>Sevdiklerinize Özel Yeni Yıl Hediyeleri</h2><button class="link" data-act="finder" data-mode="gift">Hediye Bulucu →</button></div><div class="gifts">${b.gifts.map((g, k) => `<button data-gift="${['kadin2', 'kadin2', 'ayakkabi', 'ev-yasam', 'ev-yasam', 'ev-yasam'][k]}"><img src="${raw(g.im)}" alt="${esc(g.t)}" loading="lazy"></button>`).join('')}</div></section>` : ''}
      ${m && b.tiles.length ? `<section class="wrap tiles4">${b.tiles.map(t => `<a href="#" data-story="${esc(t.u)}" data-t="${esc(t.t)}"><img src="${raw(t.im)}" alt="${esc(t.t)}" loading="lazy"></a>`).join('')}</section>` : ''}
      <div data-shelves></div>
      <section class="wrap promos">${(b.promos || []).slice(0, 4).map(p => `<a href="#" data-story="${esc(p.u)}" data-t="${esc(p.t)}"><img src="${raw(p.im)}" alt="${esc(p.t)}" loading="lazy"></a>`).join('')}</section>
      ${m && b.grid.length ? `<section class="wrap grid-banners">${b.grid.map(p => `<a href="#" data-story="${esc(p.u)}" data-t="${esc(p.t)}"><img src="${raw(p.im)}" alt="${esc(p.t)}" loading="lazy"></a>`).join('')}</section>` : ''}
      <section class="wrap"><div class="sec-hd"><h2>Kategorilere Göre Keşfet</h2></div><div class="cat-tiles">${Cat.of(m).map(c => `<a href="${H.plp(c.key)}"><span><img src="${img(c.img, 300)}" alt="" loading="lazy"></span><b>${esc(c.name)}</b>${State.answered(c.key).length ? '<i>✦ Sana göre</i>' : ''}</a>`).join('')}</div></section>`
    bindSlider(U.$('.slider'))
    U.$('[data-home-ask]').addEventListener('submit', e => { e.preventDefault(); root.Ask.open(e.target.querySelector('input').value || root.Ask.examples()[0]) })
    U.$$('[data-story]').forEach(a => a.onclick = e => { e.preventDefault(); slideAction({ u: a.dataset.story, t: a.dataset.t }) })
    U.$$('[data-gift]').forEach(a => a.onclick = () => root.Finder.open({ mode: 'gift', cat: a.dataset.gift }))
    panel(P, m); homeShelves(m)
  }
  /* "3 dokunuşta" Poltio paneli: kategori → sıradaki soru → raf yeniden dizilir */
  let panelCat = null
  function panel(P, m) {
    const el = U.$('[data-panel]'); if (!el) return
    const c = Cat.get(panelCat)
    if (!c) {
      const done = Object.keys(State.get().answers).filter(k => Cat.get(k)?.market === m)
      el.innerHTML = `<div class="hp-copy"><span class="eyebrow">${S.ICON.spark} Poltio · Sana özel Özdilek</span><h2>3 dokunuşta mağaza<br><b>sana göre şekillensin</b></h2><p>${done.length ? `Şu ana kadar <b>${done.length}</b> kategoride tercihlerini öğrendik. Raflar ve sıralamalar buna göre düzenlendi.` : 'Birkaç soruya yanıt ver; ana sayfa, kategori listeleri ve ürün sayfaları senin için yeniden sıralansın.'}</p></div>
        <div class="hp-q"><p class="q">${P.q}</p><div class="opts">${P.opts.map(([l, k]) => `<button data-hp="${k}">${esc(l)}${State.answered(k).length ? ' <i>✓</i>' : ''}</button>`).join('')}</div></div>`
    } else {
      const a = State.answers(c.key), q = c.questions.find(x => a[x.key] === undefined)
      if (!q) {
        el.innerHTML = `<div class="hp-copy"><span class="eyebrow">${S.ICON.spark} Poltio</span><h2>${esc(c.name)} rafın <b>hazır</b></h2><p>${esc(Object.entries(a).filter(([, v]) => v !== '*').map(([k, v]) => Match.label(c.key, k, v)).join(' · ') || 'Tüm seçenekler açık')}</p></div>
          <div class="hp-q"><p class="q">Aşağıda senin için sıraladık.</p><div class="opts"><a class="btn" href="${H.plp(c.key)}">Tüm ${esc(c.name)} ürünlerini gör</a><button data-hp="__back">Başka bir kategori</button><button data-act="finder" data-cat="${c.key}">Yanıtlarımı düzenle</button></div></div>`
      } else {
        const opts = q.key === 'budget' ? q.opts.map(o => [o, Budget.label(o)]) : q.opts.slice(0, 10).map(o => [o, o])
        const step = c.questions.indexOf(q) + 1
        el.innerHTML = `<div class="hp-copy"><span class="eyebrow">${S.ICON.spark} Poltio · ${esc(c.name)} · ${step}/${c.questions.length}</span><h2>${esc(q.title)}</h2><p>Her yanıtla aşağıdaki raf anında yeniden diziliyor.</p><div class="hp-prog"><i style="width:${(step - 1) / c.questions.length * 100}%"></i></div></div>
          <div class="hp-q"><div class="opts">${opts.map(([v, l]) => `<button data-hpk="${q.key}" data-v='${esc(JSON.stringify(q.key === 'type' ? [v] : v))}'>${esc(l)}</button>`).join('')}<button class="muted" data-hpk="${q.key}" data-v='"*"'>Fark etmez</button></div><button class="link" data-hp="__back">← Kategori değiştir</button></div>`
      }
    }
    U.$$('[data-hp]', el).forEach(b => b.onclick = () => { const k = b.dataset.hp; if (k === 'gift') return root.Finder.open({ mode: 'gift' }); panelCat = k === '__back' ? null : k; panel(P, m); homeShelves(m) })
    U.$$('[data-hpk]', el).forEach(b => b.onclick = () => { State.set(c.key, b.dataset.hpk, JSON.parse(b.dataset.v), 'home') })
  }
  function homeShelves(m) {
    const focus = panelCat || (State.get().last && Cat.get(State.get().last)?.market === m ? State.get().last : null)
    const box = U.$('[data-shelf-main]')
    if (focus) {
      const c = Cat.get(focus), a = State.answers(focus)
      const items = Match.rank(Cat.products(focus), a).slice(0, 5).map(x => x.p)
      const great = Cat.products(focus).filter(p => Match.tier(p, a) === 'great').length
      box.innerHTML = shelf(`${State.answered(focus).length ? 'Senin için seçtiklerimiz' : 'Öne çıkanlar'} · <span class="accent">${esc(c.name)}</span>`, items, `<span class="muted">${State.answered(focus).length ? `${great} ürün tüm yanıtlarına uyuyor` : ''}</span><a class="link" href="${H.plp(focus)}">Tümünü gör →</a>`)
    } else {
      const deals = Cat.of(m).map(c => Cat.products(c.key).slice().sort((x, y) => (y.d || 0) - (x.d || 0))[0]).filter(Boolean).slice(0, 5)
      box.innerHTML = shelf('Haftanın Fırsatları', deals, `<button class="link" data-act="finder" data-mode="outlet">Outlet Ürün Bulucu →</button>`)
    }
    const order = Cat.of(m).map(c => c.key).sort((x, y) => State.answered(y).length - State.answered(x).length).filter(k => k !== focus).slice(0, 4)
    U.$('[data-shelves]').innerHTML = order.map(k => {
      const c = Cat.get(k), a = State.answers(k), on = State.answered(k).length
      return shelf(`${esc(c.name)}${on ? ' <span class="pill-mini">✦ Sana göre sıralandı</span>' : ''}`, Match.rank(Cat.products(k), a).slice(0, 5).map(x => x.p), `${on ? '' : `<button class="link" data-act="finder" data-cat="${k}">✦ 3 soruda kişiselleştir</button>`}<a class="link" href="${H.plp(k)}">Tümünü gör →</a>`)
    }).join('')
    S.counts()
  }

  /* ---------- PLP ---------- */
  let sort = 0, shown = 24, brandF = [], onlyDeal = false
  function plp() {
    const k = U.param('cat'), q = U.param('q'), c = Cat.get(k)
    if (!c && !q) { location.replace('index.html'); return }
    if (c && U.param('type') && !plp.applied) { plp.applied = true; State.set(k, 'type', [U.param('type')], 'menu', true) }
    const a = c ? State.answers(k) : {}
    let pool = c ? Cat.products(k) : search(q)
    if (brandF.length) pool = pool.filter(p => brandF.includes(p.b))
    if (onlyDeal) pool = pool.filter(p => p.d > 0)
    let ranked = c ? Match.rank(pool, a, !!a.deal) : pool.map(p => ({ p, t: null, s: 0 }))
    if (sort === 1) ranked.sort((x, y) => x.p.p - y.p.p); if (sort === 2) ranked.sort((x, y) => y.p.p - x.p.p); if (sort === 3) ranked.sort((x, y) => (y.p.d || 0) - (x.p.d || 0))
    const answered = c && State.answered(k).some(x => a[x] !== '*')
    const great = ranked.filter(x => x.t === 'great').length, good = ranked.filter(x => x.t === 'good').length
    document.title = (c ? c.name : `“${q}” araması`) + ' | Özdilekteyim · Poltio konsept demo'
    const title = c ? esc(c.name) : `“${esc(q)}” araması için ${pool.length} sonuç`
    const head = !c ? `<p class="muted">Klasik arama kelime eşleşmesiyle çalışır. Ne istediğini anlatırsan <button class="link" data-act="ask" data-q="${esc(q)}">Özdilek’e Sor daha iyi sonuç verir →</button></p>`
      : answered ? `<div class="advisor"><span class="ai-badge">${S.ICON.spark} Poltio</span><span><b>${great}</b> ürün tüm yanıtlarına uyuyor${good ? `, <b>${good}</b> yakın eşleşme` : ''} · ${pool.length} ürün arasından sana göre sıralandı</span><button class="link" data-act="finder" data-cat="${k}">Yanıtlarımı düzenle</button></div>`
        : `<div class="advisor"><span class="ai-badge">${S.ICON.spark} Poltio</span><span>${pool.length} ürün · Soldaki soruları yanıtla, liste sana göre sıralansın. Bunlar çözmen gereken filtreler değil, bir Özdilek satış danışmanının soracağı sorular.</span><button class="btn sm" data-act="finder" data-cat="${k}">Ürün Bulucu</button></div>`
    const chips = c ? `<div class="qchips">${c.questions.map(qq => a[qq.key] !== undefined ? `<button class="on" data-clear="${qq.key}">${esc(qq.short)}: ${esc(Match.label(k, qq.key, a[qq.key]))} ×</button>` : `<button data-askq="${qq.key}">+ ${esc(qq.short)}</button>`).join('')}${a.deal ? '<button class="on" data-clear="deal">Sadece fırsatlar ×</button>' : ''}${a.term ? `<button class="on" data-clear="term">“${esc(a.term)}” ×</button>` : ''}</div>` : ''
    // ızgara: yalnızca Akıllı sıralamada eşleşme ayracı
    const items = ranked.slice(0, shown)
    let cells = []
    items.forEach((x, i) => {
      if (c && sort === 0 && answered && x.t === 'other' && (i === 0 || items[i - 1].t !== 'other')) cells.push(`<div class="divider"><span>${i ? 'Tercihlerinin dışında kalanlar' : 'Tüm yanıtlarına uyan ürün yok · en yakın seçenekler'}</span></div>`)
      cells.push(S.card(x.p))
      if (c && (i === 3 || i === 11)) { const nq = inlineQ(c, a, i === 3 ? 0 : 1); if (nq) cells.push(nq) }
    })
    const brands = U.uniq((c ? Cat.products(k) : search(q)).map(p => p.b).filter(Boolean)).slice(0, 14)
    main().innerHTML = `<div class="wrap crumb"><a href="${H.home(c?.market)}">Ana Sayfa</a> › ${c ? `<b>${esc(c.name)}</b>` : 'Arama'}</div>
      <div class="wrap plp">
        <aside class="rail">${c ? `<div class="rail-poltio"><h4>${S.ICON.spark} Sana uygun olanı bulalım</h4>${c.questions.map(qq => railGroup(c, qq, a)).join('')}<p class="note">Yanıtların Ürün Bulucu, Özdilek’e Sor ve ürün sayfalarındaki Echo ile ortaktır.</p></div>` : ''}
          <div class="rail-classic"><h4>Markalar</h4>${brands.map(b => `<label><input type="checkbox" data-brand="${esc(b)}" ${brandF.includes(b) ? 'checked' : ''}> ${esc(b)}</label>`).join('')}
          <h4>Fırsatlar</h4><label><input type="checkbox" data-deal ${onlyDeal ? 'checked' : ''}> Sadece indirimli ürünler</label></div></aside>
        <section class="plp-main">
          <div class="plp-hd"><h1>${title}</h1>${head}${chips}
            <div class="bar"><span class="muted">${ranked.length} ürün</span><select data-sort aria-label="Sırala">${['Akıllı sıralama (Poltio)', 'Fiyat: artan', 'Fiyat: azalan', 'İndirim oranı'].map((o, i) => `<option value="${i}" ${sort === i ? 'selected' : ''}>${o}</option>`).join('')}</select></div></div>
          <div class="grid">${cells.join('')}</div>
          ${ranked.length > shown ? `<div class="center"><button class="btn ghost" data-more>Daha fazla göster (${ranked.length - shown})</button></div>` : ''}
          ${!ranked.length ? `<div class="empty">Sonuç bulunamadı. <button class="btn" data-act="ask" data-q="${esc(q || '')}">Özdilek’e sor →</button></div>` : ''}
        </section></div>`
    const m = main()
    U.$$('[data-rail]', m).forEach(b => b.onclick = () => railSet(k, b.dataset.rail, JSON.parse(b.dataset.v)))
    U.$$('[data-clear]', m).forEach(b => b.onclick = () => State.set(k, b.dataset.clear, undefined, 'plp'))
    U.$$('[data-askq]', m).forEach(b => b.onclick = () => U.$(`[data-group="${b.dataset.askq}"]`, m)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) || U.$(`[data-group="${b.dataset.askq}"]`, m)?.classList.add('flash'))
    U.$$('[data-inline]', m).forEach(b => b.onclick = () => railSet(k, b.dataset.inline, JSON.parse(b.dataset.v)))
    U.$$('[data-brand]', m).forEach(x => x.onchange = () => { brandF = x.checked ? [...brandF, x.dataset.brand] : brandF.filter(v => v !== x.dataset.brand); shown = 24; plp() })
    U.$('[data-deal]', m).onchange = e => { onlyDeal = e.target.checked; plp() }
    U.$('[data-sort]', m).onchange = e => { sort = +e.target.value; plp() }
    const more = U.$('[data-more]', m); if (more) more.onclick = () => { shown += 24; plp() }
    S.counts()
  }
  function railGroup(c, q, a) {
    const cur = a[q.key]
    const opts = q.key === 'budget' ? q.opts.map(o => [o, Budget.label(o)]) : q.opts.map(o => [o, o])
    const on = v => q.key === 'type' ? (cur || []).includes(v) : cur === v
    return `<div class="rg" data-group="${q.key}"><p>${esc(q.title)}${cur !== undefined ? `<button class="link" data-clear="${q.key}">Temizle</button>` : ''}</p><div class="opts">${opts.map(([v, l]) => `<button data-rail="${q.key}" data-v='${esc(JSON.stringify(v))}' aria-pressed="${on(v)}">${esc(l)}</button>`).join('')}<button data-rail="${q.key}" data-v='"*"' aria-pressed="${cur === '*'}" class="muted">Fark etmez</button></div></div>`
  }
  function railSet(k, key, v) {
    if (key === 'type' && v !== '*') { const cur = State.answers(k).type; const arr = Array.isArray(cur) ? cur : []; v = arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v] }
    State.set(k, key, v, 'plp')
  }
  function inlineQ(c, a, nth) {
    const qs = c.questions.filter(q => a[q.key] === undefined)
    const q = qs[nth]; if (!q) return ''
    const opts = q.key === 'budget' ? q.opts.map(o => [o, Budget.label(o)]) : q.opts.slice(0, 8).map(o => [o, o])
    return `<div class="inline-q"><span class="eyebrow">${S.ICON.spark} Poltio · hızlı soru</span><b>${esc(q.title)}</b><div class="opts">${opts.map(([v, l]) => `<button data-inline="${q.key}" data-v='${esc(JSON.stringify(v))}'>${esc(l)}</button>`).join('')}</div><small>Yanıtın listeyi anında yeniden sıralar.</small></div>`
  }

  /* ---------- PDP ---------- */
  function pdp() {
    const p = Cat.product(U.param('id'))
    if (!p) { location.replace('index.html'); return }
    const c = Cat.get(p.c), a = State.answers(p.c)
    document.title = p.n + ' | Özdilekteyim · Poltio konsept demo'
    const pics = [p.im, ...(p.gal || [])]
    const props = Object.entries(p.props)
    const brand = p.b && p.n.startsWith(p.b) ? `<b>${esc(p.b)}</b>${esc(p.n.slice(p.b.length))}` : esc(p.n)
    const ranked = Match.rank(Cat.products(p.c).filter(x => x.id !== p.id), a)
    const similar = ranked.filter(x => x.p.s === p.s).slice(0, 5).map(x => x.p)
    const others = ranked.filter(x => x.p.s !== p.s).slice(0, 5).map(x => x.p)
    main().innerHTML = `<div class="wrap crumb"><a href="${H.home(c.market)}">Ana Sayfa</a> › <a href="${H.plp(c.key)}">${esc(c.name)}</a> › <a href="${H.plp(c.key, { type: p.s })}">${esc(p.s)}</a> › <span>${esc(p.n)}</span></div>
      <div class="wrap pdp">
        <div class="gallery"><div class="thumbs">${pics.map((x, i) => `<button data-pic="${i}" class="${i ? '' : 'on'}"><img src="${img(x, 160)}" alt=""></button>`).join('')}</div>
          <div class="main-pic"><img data-main src="${img(p.im, 848)}" alt="${esc(p.n)}">${(p.bd || []).length ? `<span class="badges">${p.bd.map(b => `<i>${esc(b)}</i>`).join('')}</span>` : ''}</div></div>
        <section class="info">
          ${(p.bd || []).length ? `<div class="offer">● ${esc(p.bd.join(' · '))}</div>` : ''}
          <h1>${brand}</h1>
          ${p.r ? `<div class="rating">★★★★★ <span>${p.r} değerlendirme</span></div>` : ''}
          ${props.length ? `<div class="props">${props.map(([k2, v]) => `<div><small>${esc(k2)}</small><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
          <div class="cost"><strong>${tl(p.p)}</strong>${p.o ? `<del>${tl(p.o)}</del>` : ''}${p.d ? `<em>%${p.d} İndirim</em>` : ''}</div>
          <div data-echo-box="${esc(p.id)}"></div>
          <p class="lbl">Teslimat Yöntemi</p><div class="delivery"><button class="on">◉ Eve Teslim</button><button>▣ Mağazadan Teslim Al</button></div>
          <div class="buy"><div class="qty"><button data-q="-1" aria-label="Azalt">−</button><span data-qv>1</span><button data-q="1" aria-label="Arttır">+</button></div><button class="btn big" data-buy>Sepete Ekle</button><button class="heart big" data-fav="${esc(p.id)}" aria-label="Favorilerime ekle">${S.ICON.heartO}</button></div>
          <ul class="perks"><li>${S.ICON.truck} ${c.market ? 'Gusto Market ile aynı gün teslimat' : 'Aynı gün kargo seçeneği'}</li><li>↺ 14 gün içinde ücretsiz iade</li></ul>
          <details class="spec" open><summary>Ürün Bilgileri</summary><p>${esc([c.name, ...p.path].join(' › '))}</p><p>Marka: ${esc(p.b || '-')} · Ürün kodu: ${esc(p.id)}</p><a href="https://www.ozdilekteyim.com/${esc(p.u)}" target="_blank" rel="noopener">Ürünü Özdilekteyim’de incele ↗</a></details>
        </section></div>
      ${shelf(State.answered(p.c).length ? 'Sana daha uygun benzer ürünler' : 'Benzer Ürünler', similar)}
      ${shelf('Bunlar da ilgini çekebilir', others)}`
    root.Echo.render(U.$('[data-echo-box]'), p)
    let qty = 1
    U.$$('[data-pic]').forEach(b => b.onclick = () => { U.$('[data-main]').src = img(pics[+b.dataset.pic], 848); U.$$('[data-pic]').forEach(x => x.classList.toggle('on', x === b)) })
    U.$$('.delivery button').forEach(b => b.onclick = () => U.$$('.delivery button').forEach(x => x.classList.toggle('on', x === b)))
    U.$$('[data-q]').forEach(b => b.onclick = () => { qty = Math.max(1, qty + +b.dataset.q); U.$('[data-qv]').textContent = qty })
    U.$('[data-buy]').onclick = () => { State.add(p.id, qty); S.toast(`<b>Sepete eklendi</b> · ${qty} adet <a href="cart.html">Sepete git →</a>`) }
    S.counts()
  }

  /* ---------- Sepet ---------- */
  function cart() {
    document.title = 'Sepetim | Özdilekteyim · Poltio konsept demo'
    const rows = State.get().cart.map(r => ({ ...r, p: Cat.product(r.id) })).filter(r => r.p)
    const total = rows.reduce((n, r) => n + r.p.p * r.q, 0), save = rows.reduce((n, r) => n + ((r.p.o || r.p.p) - r.p.p) * r.q, 0)
    const cats = U.uniq(rows.map(r => r.p.c)).concat(Object.keys(State.get().answers)).filter((x, i, a) => a.indexOf(x) === i)
    const recs = cats.flatMap(k => Match.rank(Cat.products(k).filter(p => !rows.some(r => r.id === p.id)), State.answers(k)).slice(0, 2).map(x => x.p)).slice(0, 5)
    main().innerHTML = `<div class="wrap crumb"><a href="index.html">Ana Sayfa</a> › <b>Sepetim</b></div>
      <div class="wrap cartp"><section><h1>Sepetim <small>(${State.cartCount()} ürün)</small></h1>
        ${rows.length ? rows.map(r => `<div class="cart-row"><a href="${H.pdp(r.id)}"><img src="${img(r.p.im, 200)}" alt=""></a><div class="tx"><a href="${H.pdp(r.id)}">${esc(r.p.n)}</a><small>${esc(Cat.get(r.p.c).name)}${r.p.props.Renk ? ' · ' + esc(r.p.props.Renk) : ''}</small></div>
          <div class="qty"><button data-cq="${esc(r.id)}" data-d="-1" aria-label="Azalt">−</button><span>${r.q}</span><button data-cq="${esc(r.id)}" data-d="1" aria-label="Arttır">+</button></div><b>${tl(r.p.p * r.q)}</b></div>`).join('') : '<div class="empty">Sepetin boş. <a class="btn" href="index.html">Alışverişe başla</a></div>'}
      </section>
      <aside class="summary"><h3>Sipariş Özeti</h3><div class="row"><span>Ürünler</span><b>${tl(total + save)}</b></div>${save ? `<div class="row ok"><span>İndirim</span><b>−${tl(save)}</b></div>` : ''}<div class="row"><span>Kargo</span><b>${total >= 500 || !total ? 'Ücretsiz' : tl(49.9)}</b></div><div class="row tot"><span>Toplam</span><b>${tl(total + (total && total < 500 ? 49.9 : 0))}</b></div>
        <button class="btn big" disabled>Sepeti Onayla</button><p class="muted">Bu bir Poltio konsept demosudur; ödeme adımı kapalıdır.</p></aside></div>
      ${shelf(`${S.ICON.spark} Poltio · Sepetini tamamla`, recs)}`
    U.$$('[data-cq]').forEach(b => b.onclick = () => { const r = State.get().cart.find(x => x.id === b.dataset.cq); State.qty(b.dataset.cq, r.q + +b.dataset.d) })
    S.counts()
  }

  /* ---------- Başlat ---------- */
  S.mount()
  const R = { home, plp, pdp, cart }[page]
  R && R()
  root.addEventListener('ozp:change', e => {
    if (e.detail && (e.detail.fav || e.detail.cart) && page !== 'cart') return
    if (page === 'home') { const m = S.market(); panel(PANEL[m ? 'market' : 'magaza'], m); homeShelves(m) }
    if (page === 'plp') plp()
    if (page === 'pdp') { const box = U.$('[data-echo-box]'); const p = Cat.product(U.param('id')); root.Echo.render(box, p); S.counts() }
    if (page === 'cart') cart()
  })
  root.addEventListener('pageshow', e => { if (e.persisted) location.reload() })
})(window)
