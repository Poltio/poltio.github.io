/* Geri dönen ziyaretçi: ilk ziyarette aranan ve önerilen ürünler hatırlanır, "1 hafta sonra" bu tercihlere uyan
   yeni ürünler arama ve widget içinde gösterilir. Demo: hafıza localStorage'da, yeni ürünler core.js'te ayrılır. */
(function (root) {
  const { U, Cat, State, Match, Budget, parse } = root.Oz
  const { esc, img, tl, tl0, list } = U
  const lc = s => String(s || '').toLocaleLowerCase('tr')
  const set = v => v !== undefined && v !== '*' && !(Array.isArray(v) && !v.length)

  /* Hatırlanan ihtiyacın kısa hâli: "siyah erkek sweatshirt" */
  function need(m) {
    if (m.query) return `“${m.query}”`
    const a = m.answers, c = Cat.get(m.cat)
    const who = set(a.who) ? a.who : { erkek: 'Erkek', kadin2: 'Kadın', cocuk: 'Çocuk' }[m.cat]
    const type = set(a.type) ? list([].concat(a.type)) : who === c.name ? 'ürünleri' : `${c.name} ürünleri`
    return [set(a.color) && a.color, who, type].filter(Boolean).map(lc).join(' ')
  }
  const sentence = m => m.query ? `Geçen hafta ${need(m)} aramıştın.` : `Geçen hafta ${m.via}’da ${need(m)} bakmıştın.`
  const prefs = m => Object.entries(m.answers).filter(([, v]) => set(v)).map(([k, v]) => Match.label(m.cat, k, v)).concat(Object.values(m.feat || {}).filter(set))
  const past = m => m.recs.map(Cat.product).filter(Boolean)

  /* Yeni ürünler: önce tüm tercihlere uyanlar; 3'ten azsa yalnızca rengi, bütçesi ya da markası farklı olanlar eklenir.
     Ürün tipi, kişi ve ölçü gibi özellikler hep aynı kalır ("çift kişilik" arayana tek kişilik gösterilmez). */
  function news(m) {
    const must = ['who', set(m.answers.type) ? 'type' : 'term']
    const all = Match.rank(Cat.products(m.cat).filter(p => p.isNew && root.Ask.featOk(p, m.feat)), m.answers).map(({ p }) => {
      const bad = Match.reasons(p, m.answers).filter(r => !r.ok)
      return { p, bad, exact: !bad.length }
    })
    const exact = all.filter(x => x.exact)
    const near = all.filter(x => !x.exact && x.bad.every(r => !must.includes(r.key))).sort((x, y) => x.bad.length - y.bad.length)
    return exact.length >= 3 ? exact.slice(0, 5) : exact.concat(near).slice(0, 3)
  }
  /* Yeni ürünü geçen haftaki ilk öneriyle karşılaştıran cümle */
  const saves = (x, m) => { const old = past(m)[0]; return old ? Math.max(0, Math.round(old.p - x.p.p)) : 0 }
  function versus(x, m) {
    const diff = x.bad.find(r => r.have && r.have !== 'Belirtilmemiş')
    if (diff) return `Tek fark: ${lc(diff.short)} (${diff.have})`
    if (saves(x, m)) return `Geçen haftaki ilk önerimizden ${tl0(saves(x, m))} daha uygun`
    return x.exact ? 'Tüm tercihlerine uyuyor' : 'Tercihlerine yakın'
  }

  const recall = source => State.visit() === 2 ? State.memory(source) : null
  const strip = m => `<div class="past"><p>Geçen hafta önerdiklerimiz</p><div>${past(m).slice(0, 3).map(p => `<a href="${root.Shell.href.pdp(p.id)}"><img src="${img(p.im, 160)}" alt=""><span>${esc(p.n)}</span><b>${tl(p.p)}</b></a>`).join('')}</div></div>`
  const jumpBtn = () => State.visit() === 1 ? '<button class="jump" data-act="jump">Demo: 1 hafta sonra geri dön →</button>' : ''

  /* Hiç arama yapılmadan ileri sarılırsa kullanılan örnek geçmiş */
  function sample() {
    const save = (source, cat, answers, extra) => {
      State.merge(cat, answers, source)
      State.remember(source, { cat, answers, recs: Match.rank(Cat.products(cat), answers).slice(0, 3).map(x => x.p.id), ...extra })
    }
    const q = 'siyah erkek sweatshirt', { cat, type, color } = parse(q)
    save('widget', 'ev-tekstili', { type: ['Battaniye'], color: 'Kırmızı & Bordo' }, { via: 'Ürün Bulucu' })
    save('search', cat, { type, color }, { query: q })
  }

  function jump() {
    U.$$('dialog[open]').forEach(d => d.close())
    if (!State.memory('search')) sample()
    State.goto(2)
    const day = n => { const d = new Date(Date.now() + n * 864e5); return `<small>${d.toLocaleDateString('tr-TR', { month: 'long' })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('tr-TR', { weekday: 'long' })}</small>` }
    const el = document.createElement('div')
    el.className = 'leap'; el.setAttribute('role', 'status')
    el.innerHTML = `<div class="leap-day">${day(0)}</div><p>1 hafta geçiyor…</p>`
    document.body.append(el)
    let n = matchMedia('(prefers-reduced-motion: reduce)').matches ? 6 : 0
    const t = setInterval(() => {
      U.$('.leap-day', el).innerHTML = day(++n)
      if (n < 7) return
      clearInterval(t)
      U.$('p', el).textContent = 'Bu sırada mağazaya yeni ürünler eklendi.'
      setTimeout(() => { location.href = 'index.html' }, 1100)
    }, 190)
  }

  /* Arama kutusunun altındaki karşılama */
  function tease() {
    const m = recall('search'), form = U.$('form.search')
    if (!m || !form) return
    const items = news(m)
    if (!items.length) return
    form.q.placeholder = `${need(m)} için ${items.length} yeni ürün var`
    U.$('.ask-btn', form).insertAdjacentHTML('beforeend', `<sup>${items.length}</sup>`)
    if (document.body.dataset.page !== 'home' || sessionStorage.getItem('ozp.tease')) return
    setTimeout(() => {
      if (U.$('dialog[open]')) return
      form.insertAdjacentHTML('beforeend', `<div class="tease" role="status">
        <button type="button" class="tease-go" data-act="ask-from-search"><span class="tease-im">${items.slice(0, 3).map(x => `<img src="${img(x.p.im, 160)}" alt="">`).join('')}</span>
        <span class="tease-tx"><b>Sana uygun ${items.length} yeni ürün var</b><span>${esc(sentence(m))}</span></span><span class="btn sm">Göster</span></button>
        <button type="button" class="x" data-act="tease-close" aria-label="Kapat">×</button></div>`)
    }, 900)
  }

  /* Katalogdaki birkaç görsel artık CDN'de yok; kırık simge göstermeyelim. */
  document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.style.visibility = 'hidden' }, true)
  document.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act
    if (act === 'jump') jump()
    if (act === 'restart') { State.wipe(); sessionStorage.clear(); location.href = 'index.html' }
    if (act === 'tease-close' || act === 'ask-from-search') { sessionStorage.setItem('ozp.tease', '1'); U.$('.tease')?.remove() }
  })

  root.Return = { recall, sentence, prefs, past, news, saves, versus, strip, jumpBtn, tease }
  /* index.html?return=1 doğrudan ikinci ziyareti örnek geçmişle açar. */
  root.addEventListener('DOMContentLoaded', () => {
    if (!U.param('return') || State.visit() === 2) return tease()
    if (!State.memory('search')) sample()
    State.goto(2); location.replace('index.html')
  })
})(window)
