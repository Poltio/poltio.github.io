/* Özdilek’e Sor (Poltio AI Search): ne aradığını kendi cümlelerinle anlat; yalnızca eksik olanı sorar,
   her öneri için gerekçe yazar ve her yanıt alışveriş profiline işlenir. Demo: kural tabanlı ayrıştırıcı. */
(function (root) {
  const { U, Cat, State, Match, Budget, parse } = root.Oz
  const { esc, img, tl, list } = U
  let dlg, I = {}, asked = 0, shown = [], first = ''
  const KEYS = ['cat', 'type', 'who', 'color', 'budget', 'deal', 'term']
  const EX = {
    magaza: ['1000 TL altı kırmızı battaniye', 'Anneme yılbaşı için parfüm', 'Oğluma 1500 TL altı mont', 'İndirimli erkek sweatshirt', 'Kedim için mama', 'Spiderman havlu seti'],
    market: ['Kahvaltı için peynir', 'Bitter çikolata', 'Türk kahvesi', 'Bebek bezi', '100 TL altı çamaşır deterjanı', 'Yılbaşı için kuruyemiş'],
  }
  const examples = () => EX[root.Shell.market() ? 'market' : 'magaza']

  function ensure() {
    if (dlg) return
    dlg = document.createElement('dialog'); dlg.className = 'ask'; dlg.setAttribute('aria-label', 'Özdilek’e Sor')
    document.body.append(dlg)
    dlg.addEventListener('click', e => {
      if (e.target === dlg) return dlg.close()
      const b = e.target.closest('[data-a]'); if (!b) return
      const v = b.dataset.v ? JSON.parse(b.dataset.v) : undefined, k = b.dataset.a
      if (k === 'close') dlg.close()
      if (k === 'say') handle(v)
      if (k === 'set') { say(b.textContent.trim(), true); set(b.dataset.k, v) }
      if (k === 'drop') { delete I[b.dataset.k]; if (b.dataset.k === 'cat') I = {}; asked = 0; next() }
      if (k === 'classic') { const q = U.$('input', dlg).value.trim() || first; dlg.close(); if (q) location.href = root.Shell.href.search(q); else if (I.cat) location.href = root.Shell.href.plp(I.cat) }
      if (k === 'all') { dlg.close(); location.href = root.Shell.href.plp(I.cat) }
      if (k === 'new') start()
    })
  }

  function open(text = '', opts = {}) {
    ensure()
    dlg.innerHTML = `<div class="ask-hd"><div><span class="ai-badge">${root.Shell.ICON.spark} Poltio AI Search</span><h3>Özdilek’e sor</h3></div><button class="link" data-a="classic">Klasik arama</button><button class="x" data-a="close" aria-label="Kapat">×</button></div>
      <div class="ask-chips" data-chips></div><div class="ask-thread" data-thread aria-live="polite"></div><div class="ask-replies" data-replies></div>
      <form class="ask-form" autocomplete="off"><input name="q" placeholder="Ne arıyorsun? Örn: 1000 TL altı kırmızı battaniye" aria-label="Özdilek’e sor"><button class="btn">Gönder</button></form>
      <div class="ask-ft"><small>Yanıtların alışveriş profiline kaydedilir ve mağaza buna göre sıralanır.</small><button class="link" data-a="new">Yeni arama</button></div>`
    U.$('form', dlg).addEventListener('submit', e => { e.preventDefault(); const q = e.target.q.value; e.target.reset(); handle(q) })
    if (!dlg.open) dlg.showModal()
    start(text, opts.cat)
  }
  function start(text = '', cat) {
    I = {}; asked = 0; shown = []; first = ''
    U.$('[data-thread]', dlg).innerHTML = ''; chips()
    if (text) return handle(text)
    const c = cat && Cat.get(cat)
    if (c) { I = { cat }; say(`${c.name} kategorisinde sana yardımcı olayım.`); return next() }
    say('Merhaba! Ne aradığını kendi cümlelerinle anlat: ürün, kimin için, renk ya da bütçe. Sadece eksik olanı soracağım.')
    replies(examples().map(x => btn(x, 'say', x)).join('') + btn('Kategori seçerek başla', 'say', '__cats'))
    U.$('input', dlg).focus()
  }

  const btn = (label, a, v, k) => `<button data-a="${a}" ${k ? `data-k="${k}"` : ''} data-v='${esc(JSON.stringify(v))}'>${esc(label)}</button>`
  function say(text, me = false, html = false) { const t = U.$('[data-thread]', dlg); t.insertAdjacentHTML('beforeend', `<div class="msg ${me ? 'me' : 'bot'}">${html ? text : esc(text)}</div>`); t.scrollTop = t.scrollHeight }
  function replies(html) { U.$('[data-replies]', dlg).innerHTML = html }
  function think(fn) { replies(''); const t = U.$('[data-thread]', dlg); t.insertAdjacentHTML('beforeend', '<div class="msg bot typing-dots" data-think><i></i><i></i><i></i></div>'); t.scrollTop = t.scrollHeight; setTimeout(() => { U.$('[data-think]', dlg)?.remove(); fn() }, 550) }
  function chips() {
    const c = Cat.get(I.cat)
    U.$('[data-chips]', dlg).innerHTML = KEYS.filter(k => I[k] !== undefined && I[k] !== '*' && !(Array.isArray(I[k]) && !I[k].length)).map(k => `<button data-a="drop" data-k="${k}" title="Kaldır">${esc(k === 'cat' ? c.name : Match.label(I.cat, k, I[k]))} ×</button>`).join('')
  }
  function set(k, v) { I[k] = v; next() }

  function handle(text) {
    text = String(text || '').trim(); if (!text) return
    if (text === '__cats') { say('Kategori seçerek başlayalım.', true); return next() }
    if (text === '__color') { const q = Cat.q(I.cat, 'color'); say('Renk seçmek istiyorum', true); say('Hangi rengi tercih edersin?'); return replies(q.opts.map(o => btn(o, 'set', o, 'color')).join('')) }
    say(text, true); if (!first) first = text
    const n = U.norm(text)
    if (/yeni arama|sifirla|bastan/.test(n)) return start()
    const p = parse(text, { market: root.Shell.market() })
    if (/daha ucuz|daha uygun|daha ekonomik/.test(n) && shown.length) { p.budget = `0-${Math.floor(Math.min(...shown.map(x => x.p)) - 1)}` }
    if (/baska renk|renk fark etmez/.test(n)) { delete I.color }
    if (/fark etmez|hepsi|farketmez/.test(n) && !p.cat) { const q = pending(); if (q) { I[q] = '*' } }
    const hasNew = KEYS.some(k => p[k] !== undefined)
    if (p.cat && p.cat !== I.cat) { I = {}; asked = 0 }
    KEYS.forEach(k => { if (p[k] !== undefined) I[k] = p[k] })
    if (p.gift) I.gift = true
    if (!hasNew && !I.cat && !/fark etmez|hepsi/.test(n)) {
      return think(() => { say('Bunu katalogla tam eşleştiremedim. Bir ürün adı yazabilir ya da kategori seçebilirsin.'); askCat() })
    }
    think(next)
  }
  function pending() { const c = Cat.get(I.cat); if (!c) return null; return ['type', 'who', 'budget'].find(k => I[k] === undefined && c.questions.some(q => q.key === k)) }

  function askCat() {
    const m = root.Shell.market()
    replies(Cat.of(m).map(c => btn(c.name, 'set', c.key, 'cat')).join('') + Cat.of(!m).slice(0, 6).map(c => btn((m ? 'Mağaza · ' : 'Market · ') + c.name, 'set', c.key, 'cat')).join(''))
  }

  function next() {
    chips()
    const c = Cat.get(I.cat)
    if (!c) { say('Hangi kategoride arayalım?'); return askCat() }
    const need = asked < 2
    const pool = Cat.products(c.key)
    if (need && I.type === undefined && !I.term && c.subs.length > 2) {
      asked++; say(`${c.name} içinde hangi ürüne bakalım?`)
      return replies(c.subs.map(s => btn(s, 'set', [s], 'type')).join('') + btn('Hepsi', 'set', '*', 'type'))
    }
    const whoQ = c.questions.find(q => q.key === 'who')
    if (need && whoQ && I.who === undefined) {
      asked++; say(I.gift ? 'Hediye kimin için?' : 'Kimin için bakıyoruz?')
      return replies(whoQ.opts.map(o => btn(o, 'set', o, 'who')).join('') + btn('Fark etmez', 'set', '*', 'who'))
    }
    if (need && I.budget === undefined) {
      asked++; say('En fazla ne kadar harcamak istersin?')
      return replies(c.questions.find(q => q.key === 'budget').opts.map(o => btn(Budget.label(o), 'set', o, 'budget')).join('') + btn('Fark etmez', 'set', '*', 'budget'))
    }
    results(c, pool)
  }

  function results(c, pool) {
    const hard = { ...I }; delete hard.cat; delete hard.gift
    const fits = (p, a) => Match.reasons(p, a).every(r => r.ok)
    let a = { ...hard }, relaxed = [], hits = pool.filter(p => fits(p, a))
    for (const k of ['color', 'term', 'budget', 'who', 'deal']) {
      if (hits.length) break
      if (a[k] !== undefined && a[k] !== '*') { relaxed.push(k); delete a[k]; hits = pool.filter(p => fits(p, a)) }
    }
    // profile yaz
    const save = {}; ['type', 'who', 'color', 'budget', 'deal', 'term'].forEach(k => { if (I[k] !== undefined) save[k] = I[k] })
    State.merge(c.key, save, 'ai')
    if (!hits.length) {
      say('Bu tercihlerin hepsine uyan ürün bulamadım. Üstteki seçimlerden birini kaldırmayı dener misin?')
      return replies(btn('Bütçeyi kaldır', 'set', '*', 'budget') + btn('Başka ürün', 'set', '*', 'type') + btn('Yeni arama', 'new'))
    }
    const ranked = Match.rank(hits, hard, !!I.deal)
    shown = ranked.slice(0, 3).map(x => x.p)
    const rl = relaxed.length ? ` (${list(relaxed.map(k => ({ color: 'renk', term: '“' + I.term + '”', budget: 'bütçe', who: 'kişi', deal: 'indirim' }[k])))} tercihini biraz esnettim)` : ''
    say(`${c.name} kategorisinde ${hits.length} ürün buldum${rl}. ${I.gift ? 'Hediye için' : 'Sana'} en uygun ${shown.length} tanesi:`)
    const t = U.$('[data-thread]', dlg)
    t.insertAdjacentHTML('beforeend', `<div class="picks">${shown.map((p, i) => {
      const r = Match.reasons(p, hard).filter(x => x.ok)
      const reason = r.map(x => x.key === 'budget' ? Budget.label(hard.budget) : x.key === 'deal' ? `%${p.d} indirim` : x.key === 'color' ? p.props.Renk : x.key === 'type' ? p.s : x.key === 'who' ? (p.g || x.want) : x.want)
      if (!hard.deal && p.d) reason.push(`%${p.d} indirim`)
      return `<a class="pick" href="${root.Shell.href.pdp(p.id)}"><span class="n">${i + 1}</span><img src="${img(p.im, 200)}" alt=""><span class="tx"><b>${esc(p.n)}</b><span class="pr">${p.o ? `<del>${tl(p.o)}</del> ` : ''}${tl(p.p)}</span><small>${reason.length ? '✓ ' + esc(reason.join(' · ')) : esc(p.s)}</small></span></a>`
    }).join('')}</div>`)
    t.scrollTop = t.scrollHeight
    root.Shell.toast(`✓ Profilin güncellendi · ${esc(c.name)}`)
    replies(btn(`Tümünü gör (${hits.length})`, 'all') + (shown.length ? btn('Daha ucuz', 'say', 'daha ucuz') : '') + (!I.deal ? btn('Sadece indirimli', 'say', 'indirimli') : '') + (c.questions.some(q => q.key === 'color') && !I.color ? btn('Renk seç', 'say', '__color') : '') + btn('Yeni arama', 'new'))
  }

  root.Ask = { open, examples }
})(window)
