/* Çekirdek: yardımcılar, katalog dizini, alışveriş profili (State), eşleştirme (Match) ve doğal dil ayrıştırma (Parse). */
(function (root) {
  const C = root.CATALOG
  const IMG = 'https://img-ozdilekteyim.mncdn.com/'
  const U = {
    img: (path, size = 400) => path ? `${IMG}mnresize/${size}/${size}/${path}` : '',
    raw: path => path ? IMG + path : '',
    esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    tl: n => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL',
    tl0: n => Number(n).toLocaleString('tr-TR') + ' TL',
    norm: s => String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(),
    list: a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1],
    param: k => new URLSearchParams(location.search).get(k),
    uniq: a => [...new Set(a)],
    $: (s, el = document) => el.querySelector(s),
    $$: (s, el = document) => [...el.querySelectorAll(s)],
  }

  /* Kayıtlı durum. visit 1: ilk ziyaret, 2: 1 hafta sonrası. memory: aramada ve widget'ta aranan ve önerilen son ürünler. */
  const KEY = 'ozp.returning.v1'
  const blank = () => ({ answers: {}, fav: [], cart: [], store: 'magaza', last: null, log: [], visit: 1, memory: {} })
  let S
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) { S = blank() }

  /* Demo: her ürün grubunun üçte biri ilk ziyarette gizlidir, 1 hafta sonra "yeni" olarak eklenir. */
  const seen = {}, remembered = Object.values(S.memory).map(m => m.cat)
  C.products.forEach(p => {
    const g = [p.c, p.s, p.g, p.cf].join('|')
    seen[g] = (seen[g] || 0) + 1
    p.isNew = seen[g] % 3 === 2
    if (p.isNew) { p.r = 0; if (remembered.includes(p.c)) p.bd = ['Yeni', ...(p.bd || [])] }
  })
  if (S.visit === 1) C.products = C.products.filter(p => !p.isNew)

  /* Katalog dizini */
  const byId = new Map(C.products.map(p => [p.id, p]))
  const byCat = {}
  C.products.forEach(p => (byCat[p.c] = byCat[p.c] || []).push(p))
  const Cat = {
    all: C.cats,
    get: k => C.cats.find(c => c.key === k),
    of: market => C.cats.filter(c => !!c.market === !!market),
    products: k => byCat[k] || [],
    product: id => byId.get(id),
    q: (k, key) => (Cat.get(k)?.questions || []).find(q => q.key === key),
  }

  /* Bütçe değerleri "min-max" (0 = sınırsız) olarak tutulur. */
  const Budget = {
    parse: v => { const [a, b] = String(v || '0-0').split('-').map(Number); return [a || 0, b || 0] },
    label: v => { const [a, b] = Budget.parse(v); return !a && b ? `${U.tl0(b)} altı` : a && !b ? `${U.tl0(a)} üzeri` : `${U.tl0(a)} – ${U.tl0(b)}` },
    fits: (p, v) => { const [a, b] = Budget.parse(v); return p.p >= a && (!b || p.p <= b) },
  }

  /* Profil: kategori başına yanıtlar + favori + sepet. Poltio yanıtları tüm sayfalarda ortak kullanılır. */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) {} }
  const emit = (detail) => root.dispatchEvent(new CustomEvent('ozp:change', { detail }))
  const State = {
    get: () => S,
    answers: k => S.answers[k] || {},
    answered: k => Object.keys(State.answers(k)).filter(x => State.answers(k)[x] !== undefined && State.answers(k)[x] !== '' && !(Array.isArray(State.answers(k)[x]) && !State.answers(k)[x].length)),
    set(k, key, val, source = 'site', quiet = false) {
      const a = S.answers[k] = S.answers[k] || {}
      if (val === undefined || val === null || val === '' || (Array.isArray(val) && !val.length)) delete a[key]; else a[key] = val
      if (!Object.keys(a).length) delete S.answers[k]
      S.last = k
      S.log.unshift({ k, key, val, source, t: Date.now() }); S.log = S.log.slice(0, 30)
      save(); if (!quiet) emit({ k, key, val, source })
    },
    merge(k, obj, source = 'site') {
      Object.entries(obj).forEach(([key, val]) => State.set(k, key, val, source, true))
      emit({ k, source, merge: true })
    },
    clear(k) { delete S.answers[k]; save(); emit({ k, clear: true }) },
    reset() { S.answers = {}; S.last = null; S.log = []; save(); emit({ reset: true }) },
    visit: () => S.visit,
    /* İlk ziyarette aramanın ve widget'ın son önerisini sakla; hatırlarken kendi kaydı yoksa diğerininki kullanılır. */
    remember(source, m) { if (S.visit === 1) { S.memory[source] = m; save() } },
    memory: source => S.memory[source] || Object.values(S.memory)[0] || null,
    goto(v) { S.visit = v; S.store = Object.values(S.memory).every(m => Cat.get(m.cat).market) ? 'market' : 'magaza'; save() },
    wipe() { S = blank(); save() },
    store: v => { if (v) { S.store = v; save() } return S.store },
    fav(id) { S.fav = S.fav.includes(id) ? S.fav.filter(x => x !== id) : [id, ...S.fav]; save(); emit({ fav: id }); return S.fav.includes(id) },
    add(id, q = 1) { const row = S.cart.find(r => r.id === id); row ? row.q += q : S.cart.push({ id, q }); save(); emit({ cart: id }) },
    qty(id, q) { S.cart = S.cart.map(r => r.id === id ? { ...r, q } : r).filter(r => r.q > 0); save(); emit({ cart: id }) },
    cartCount: () => S.cart.reduce((n, r) => n + r.q, 0),
    profileCount: () => Object.values(S.answers).reduce((n, a) => n + Object.keys(a).length, 0),
  }

  /* Eşleştirme: her yanıtlanmış soru için ✓/✕ gerekçe üretir. */
  const W = { type: 40, who: 30, budget: 20, color: 15, deal: 10, term: 25 }
  const whoOk = (p, who) => !who || p.g === who || (p.g === 'Unisex' && who !== 'Bebek') || (p.g === 'Çocuk' && /Çocuk/.test(who))
  /* Poltio yazma efekti: metin harf harf akar (LLM yanıtı gibi), sonra biçimli hâline döner. */
  function type(el, html, step, speed = 18) {
    if (!el) return
    clearInterval(el._t)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.innerHTML = html; return }
    const plain = html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    let i = 0; el.classList.add('typing'); el.textContent = ''
    el._t = setInterval(() => { if (!el.isConnected) { clearInterval(el._t); return } i += 2; if (i >= plain.length) { clearInterval(el._t); el.innerHTML = html; el.classList.remove('typing'); step && step(true); return } el.textContent = plain.slice(0, i); step && step(false) }, speed)
  }

  const Match = {
    label(k, key, v) {
      if (v === '*') return 'Fark etmez'
      if (key === 'budget') return Budget.label(v)
      if (key === 'type') return [].concat(v).join(', ')
      if (key === 'deal') return 'İndirimli ürünler'
      if (key === 'term') return `“${v}”`
      return v
    },
    reasons(p, a0) {
      const a = {}; for (const k in a0) if (a0[k] !== '*') a[k] = a0[k]
      const r = []
      if (a.who) r.push({ key: 'who', ok: whoOk(p, a.who), short: 'Kim için', want: a.who, have: p.g || 'Herkes' })
      if (a.type && a.type.length) r.push({ key: 'type', ok: a.type.includes(p.s), short: 'Ürün', want: a.type.join(', '), have: p.s })
      if (a.color) r.push({ key: 'color', ok: p.cf === a.color, short: 'Renk', want: a.color, have: p.props.Renk || 'Belirtilmemiş' })
      if (a.budget) r.push({ key: 'budget', ok: Budget.fits(p, a.budget), short: 'Bütçe', want: Budget.label(a.budget), have: U.tl(p.p) })
      if (a.deal) r.push({ key: 'deal', ok: p.d > 0, short: 'Fırsat', want: 'İndirimli', have: p.d ? `%${p.d} indirimli` : 'İndirimsiz' })
      if (a.term) { const n = U.norm(p.n + ' ' + (p.b ?? '')); r.push({ key: 'term', ok: U.norm(a.term).split(' ').every(w => n.includes(w)), short: 'Aradığın', want: a.term, have: '' }) }
      return r
    },
    score(p, a) {
      let s = 0
      for (const r of Match.reasons(p, a)) s += r.ok ? W[r.key] : 0
      return s + (p.d || 0) / 25 + Math.min(p.r || 0, 50) / 100
    },
    tier(p, a) {
      const r = Match.reasons(p, a)
      if (!r.length) return null
      const bad = r.filter(x => !x.ok)
      if (!bad.length) return 'great'
      if (bad.length === 1 && bad[0].key !== 'type' && bad[0].key !== 'who') return 'good'
      return 'other'
    },
    rank(list, a, deal) {
      return list.map(p => ({ p, s: Match.score(p, a), t: Match.tier(p, a) }))
        .sort((x, y) => (deal ? (y.t === 'great') - (x.t === 'great') || y.p.d - x.p.d : 0) || y.s - x.s || (y.p.d || 0) - (x.p.d || 0))
    },
  }

  /* Doğal dil ayrıştırma: "1000 TL altı kırmızı battaniye", "annem için parfüm", "indirimli erkek mont" */
  const STOP = new Set('bir icin icn istiyorum ariyorum aramak bana olsun olan olarak ve ile en cok daha gibi bul goster lazim lutfen tl lira alti altinda kadar ustu uzeri civari butce butcem fiyat fiyatli uygun ucuz pahali hediye hediyesi indirimli indirim outlet firsat kampanyali bu su o de da mi mu icinde tane adet her seyi neler var yok yeni guzel kaliteli sik rahat ozel yas yasinda yasindaki numara no aylik beden boy'.split(' '))
  const COLORS = [['Siyah', /siyah/], ['Beyaz', /beyaz/], ['Gri', /\bgri\b|antrasit/], ['Bej & Krem', /\bbej\b|krem|ekru/], ['Kahverengi', /kahverengi|kahve rengi|taba/], ['Lacivert', /lacivert/], ['Mavi', /\bmavi\b|turkuaz/], ['Kırmızı & Bordo', /kirmizi|bordo/], ['Yeşil', /yesil|haki/], ['Pembe', /pembe|pudra/], ['Mor', /\bmor\b|lila/], ['Sarı & Turuncu', /\bsari\b|turuncu/], ['Altın', /altin rengi|gold/]]
  const WHO = [['Kız Çocuk', /kiz cocu|kizim|kizima|kiz kardes/], ['Erkek Çocuk', /erkek cocu|oglum|ogluma|ogul/], ['Bebek', /bebek|bebegim|yeni dogan/], ['Kadın', /kadin|bayan|annem|anneme|anne |kiz arkadas|sevgilime k|esime k|teyze|hala|ablam/], ['Erkek', /erkek|babam|babama|baba |dedem|abim|erkek arkadas|sevgilime e|esime e|amca|dayi/], ['Çocuk', /cocuk|cocugum|cocuguma|yegen/]]
  // Kelime → (kategori, alt kategori) eşlemesi: alt kategori adlarından otomatik + elle eklenen eşanlamlılar.
  const ALIAS = [
    [/kosu ayakkabi|spor ayakkabi|sneaker/, 'ayakkabi', 'Sneaker'], [/terlik/, 'ayakkabi', 'Terlik'], [/panduf|ev ayakkabisi/, 'ayakkabi', 'Panduf'], [/bot|cizme/, 'kadin2', 'Ayakkabı'],
    [/parfum|koku/, 'parfum-kozmetik', 'Parfüm'], [/fondoten/, 'parfum-kozmetik', 'Fondöten'], [/ruj|makyaj/, 'parfum-kozmetik', null], [/sampuan/, 'parfum-kozmetik', 'Şampuan'],
    [/kedi\w* .{0,12}mama|mama.{0,12} kedi/, 'crony-pet2', 'Kedi Maması'], [/kopeg?\w* .{0,12}mama|mama.{0,12} kopek/, 'crony-pet2', 'Köpek Maması'], [/\bkedi|\bkopek|patili/, 'crony-pet2', null], [/tasma/, 'crony-pet2', 'Tasma'],
    [/battaniye|usuyorum|sicak tut|polar ortu/, 'ev-tekstili', 'Battaniye'], [/nevresim/, 'ev-tekstili', 'Nevresim Takımı'], [/havlu/, 'ev-tekstili', 'Havlu'], [/bornoz/, 'ev-tekstili', 'Bornoz'], [/hali|kilim/, 'ev-tekstili', 'Halı'],
    [/lokum/, 'ozdilek-lokum', null], [/cikolata/, 'm-atistirmaliklar', null], [/biskuvi/, 'm-atistirmaliklar', null], [/cips|kraker/, 'm-atistirmaliklar', null],
    [/kahve/, 'm-icecek', null], [/\bcay\b|caylar/, 'm-icecek', null], [/kola|gazoz/, 'm-icecek', null], [/peynir/, 'm-sut-urunleri-kahvaltilik', null], [/recel/, 'm-sut-urunleri-kahvaltilik', 'Reçeller'],
    [/deterjan|camasir/, 'm-temizlik', null], [/bebek bezi|\bbez\b/, 'm-bebek-urunleri', 'Bebek Bezleri'], [/mama/, 'm-bebek-urunleri', null],
    [/lego|yapi oyuncag/, 'kirtasiye-oyuncak', 'Yapı Oyuncağı'], [/pelus/, 'kirtasiye-oyuncak', 'Pelüş Oyuncak'], [/puzzle|yapboz/, 'kirtasiye-oyuncak', 'Puzzle'], [/oyuncak araba|hot wheels/, 'kirtasiye-oyuncak', 'Oyuncak Araba'], [/kutu oyunu|aile oyunu/, 'ev-yasam', 'Kutu Oyunu'],
    [/kulaklik/, 'ev-yasam', 'Kulaklık'], [/hoparlor/, 'ev-yasam', 'Hoparlör'], [/plak/, 'ev-yasam', 'Plak'], [/yilbasi susu|yilbasi agaci|sus/, 'ev-yasam', 'Yılbaşı Süsü'],
    [/esofman/, 'spor-outdoor', 'Eşofman Altı'], [/bisiklet/, 'spor-outdoor', 'Bisiklet'], [/yuzme/, 'spor-outdoor', 'Yüzme Gözlüğü'],
  ]
  const subIndex = []
  C.cats.forEach(c => c.subs.forEach(s => subIndex.push({ c: c.key, s, n: U.norm(s), market: c.market, w: Cat.products(c.key).filter(p => p.s === s).length })))
  const catIndex = C.cats.map(c => ({ c: c.key, n: U.norm(c.name), market: c.market }))
  const brands = U.uniq(C.products.map(p => p.b).filter(b => b && b.length > 2)).map(b => ({ b, n: U.norm(b) }))

  function parse(text, ctx = {}) {
    const raw = ' ' + U.norm(String(text).replace(/(\d)\.(?=\d{3})/g, '$1')) + ' '
    const out = {}
    // bütçe
    let m
    if ((m = raw.match(/ (\d{2,6}) (?:tl |lira )?(?:ile|-|ila|ve)? ?(\d{2,6}) (?:tl|lira)? ?(?:arasi|arasinda)/)) || (m = raw.match(/ (\d{2,6}) ?(?:tl|lira)? ?- ?(\d{2,6}) /))) out.budget = `${m[1]}-${m[2]}`
    else if ((m = raw.match(/ (\d{2,6}) ?(?:tl|lira)? ?(?:alti|altinda|altina|kadar|gecmesin|max|maksimum)/)) || (m = raw.match(/(?:en fazla|max|maksimum|butcem|butce) (\d{2,6})/))) out.budget = `0-${m[1]}`
    else if ((m = raw.match(/ (\d{2,6}) ?(?:tl|lira)? ?(?:ustu|uzeri|ustunde)/))) out.budget = `${m[1]}-0`
    else if ((m = raw.match(/ (\d{3,6}) (?:tl|lira) /))) out.budget = `0-${m[1]}`
    if (/ indirim| outlet| firsat| kampanya/.test(raw)) out.deal = true
    if (/ hediye/.test(raw)) out.gift = true
    const col = COLORS.find(([, re]) => re.test(raw)); if (col) out.color = col[0]
    const who = WHO.find(([, re]) => re.test(raw)); if (who) out.who = who[0]
    // kategori + ürün tipi
    const preferMarket = ctx.market
    let hit = null
    const al = ALIAS.find(([re]) => re.test(raw))
    if (al) hit = { c: al[1], s: al[2] }
    const subs = subIndex.filter(x => x.w >= 3 && x.n.length > 2 && (raw.includes(' ' + x.n + ' ') || (x.n.split(' ').length > 1 && x.n.split(' ').every(w => raw.includes(' ' + w)))))
      .sort((a, b) => b.n.length - a.n.length || (a.market === !!preferMarket ? -1 : 1) - (b.market === !!preferMarket ? -1 : 1) || b.w - a.w)
    // Baş isim eşleşmesi: "çikolata" → Sütlü Çikolata, Çikolata Bar… (aynı kategorideki tüm eşleşmeler birlikte)
    let multi = null
    if (!subs.length) {
      const hn = subIndex.filter(x => x.w >= 3 && x.n.split(' ').length > 1 && x.n.split(' ').some(w => w.length > 4 && raw.includes(' ' + w))).sort((a, b) => (a.market === !!preferMarket ? -1 : 1) - (b.market === !!preferMarket ? -1 : 1) || b.w - a.w)
      hn.forEach(x => subs.push(x))
      if (hn.length) { const same = hn.filter(x => x.c === hn[0].c); if (same.length > 1) multi = same.map(x => x.s) }
    }
    const WHO_CAT = { 'Kadın': 'kadin2', 'Erkek': 'erkek', 'Kız Çocuk': 'cocuk', 'Erkek Çocuk': 'cocuk', 'Bebek': 'cocuk', 'Çocuk': 'cocuk' }
    const inWhoCat = out.who && subs.find(x => x.c === WHO_CAT[out.who] || (Cat.get(x.c).genders || []).includes(out.who))
    const inAliasCat = hit && subs.find(x => x.c === hit.c)
    // Birden çok kelime varsa: tüm kelimeleri ürün adında taşıyan alt kategoriyi tercih et ("spiderman havlu" → Lisanslı > Spiderman)
    const cw = raw.trim().split(' ').filter(w => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w) && !COLORS.some(([, re]) => re.test(' ' + w + ' ')) && !WHO.some(([, re]) => re.test(' ' + w + ' ')))
    const full = cw.length > 1 && subs.map(x => ({ x, n: Cat.products(x.c).filter(p => p.s === x.s && cw.every(w => U.norm(p.n + ' ' + p.s).includes(w.slice(0, Math.min(5, w.length))))).length })).filter(y => y.n).sort((a, b) => b.n - a.n)[0]
    const lic = subs.find(x => x.c === 'lisansli-urunler' && raw.includes(' ' + x.n + ' '))
    if (full && (!inWhoCat || full.x.c === inWhoCat.c)) hit = { c: full.x.c, s: full.x.s }
    else if (lic) hit = { c: lic.c, s: lic.s }
    else if (inWhoCat) hit = { c: inWhoCat.c, s: inWhoCat.s }
    else if (inAliasCat) hit = { c: inAliasCat.c, s: inAliasCat.s }
    else if (subs.length && (!hit || subs[0].n.length > 5)) hit = { c: subs[0].c, s: subs[0].s }
    if (!hit) { const cat = catIndex.filter(x => raw.includes(' ' + x.n + ' ')).sort((a, b) => (a.market === !!preferMarket ? -1 : 1) - (b.market === !!preferMarket ? -1 : 1))[0]; if (cat) hit = { c: cat.c } }
    // kişi → kategori (Kadın/Erkek giyim) yalnızca ürün tipi yoksa
    if (hit && hit.c && ['Kadın', 'Erkek'].includes(out.who) && ['kadin2', 'erkek'].includes(hit.c)) hit.c = out.who === 'Kadın' ? 'kadin2' : 'erkek'
    if (hit && (hit.c === 'kadin2' || hit.c === 'erkek') && out.who && !['Kadın', 'Erkek'].includes(out.who)) hit.c = 'cocuk'
    // kategori yoksa ürün adlarından tahmin et
    const words = raw.trim().split(' ').filter(w => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w))
    const brand = brands.find(x => raw.includes(' ' + x.n + ' '))
    if (brand) out.brand = brand.b
    if (!hit && words.length) {
      const scored = C.products.map(p => { const n = U.norm(p.n + ' ' + (p.b ?? '') + ' ' + (p.s ?? '')); return { p, h: words.filter(w => n.includes(w)).length } }).filter(x => x.h).sort((a, b) => b.h - a.h || ((a.p.c.startsWith('m-')) === !!preferMarket ? -1 : 1))
      if (scored.length) { const best = scored[0]; hit = { c: best.p.c }; const sameSub = scored.filter(x => x.h === best.h && x.p.c === best.p.c && x.p.s === best.p.s).length; if (sameSub >= 2) hit.s = best.p.s }
    }
    if (hit && multi && hit.c === subs[0]?.c && !inWhoCat && !(al && al[2])) hit.s = multi
    if (hit) { out.cat = hit.c; const t = [].concat(hit.s || []).filter(s => Cat.get(hit.c)?.subs.includes(s)); if (t.length) out.type = t }
    // Ürün adında geçmesi gereken ek kelimeler (ör. marka/model)
    if (out.cat) {
      const known = U.norm([Cat.get(out.cat)?.name ?? '', ...(out.type ?? []), out.color ?? '', out.who ?? ''].join(' '))
      const pool = Cat.products(out.cat)
      const kw = known.split(' ')
      const extra = words.filter(w => !known.includes(w) && !kw.some(k => k.startsWith(w.slice(0, Math.min(4, w.length - 1)))) && !COLORS.some(([, re]) => re.test(' ' + w + ' ')) && !WHO.some(([, re]) => re.test(' ' + w + ' ')) && pool.some(p => U.norm(p.n + ' ' + (p.b ?? '')).includes(w)) && pool.filter(p => U.norm(p.n + ' ' + (p.b ?? '')).includes(w)).length < pool.length * 0.6)
      if (extra.length) out.term = extra.slice(0, 3).join(' ')
    }
    if (out.who && out.cat && (Cat.get(out.cat).genders || []).length < 2) {
      const w = { 'Kadın': 'kadin', 'Erkek': 'erkek' }[out.who]
      if (w && !['kadin2', 'erkek'].includes(out.cat) && Cat.products(out.cat).some(p => U.norm(p.n).includes(w))) out.term = (out.term ? out.term + ' ' : '') + w
      delete out.who
    }
    if (out.color && out.cat && !Cat.q(out.cat, 'color')) delete out.color
    out.words = words
    return out
  }

  /* Klasik arama: kelime eşleşmesi + ayrıştırılan niyet */
  function search(text) {
    const words = U.norm(text).split(' ').filter(w => w.length > 1 && !STOP.has(w))
    if (!words.length) return []
    return C.products.map(p => { const n = U.norm([p.n, p.b, p.s, Cat.get(p.c).name].join(' ')); const h = words.filter(w => n.includes(w) || (w.length > 5 && n.includes(w.slice(0, -2)))).length; return { p, h } })
      .filter(x => x.h).sort((a, b) => b.h - a.h || (b.p.d || 0) - (a.p.d || 0)).filter((x, i, arr) => x.h >= Math.max(1, arr[0].h - (words.length > 2 ? 1 : 0))).map(x => x.p)
  }

  root.Oz = { type, U, Cat, Budget, State, Match, parse, search, C }
})(window)
