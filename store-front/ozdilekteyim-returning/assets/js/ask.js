/* Özdilek’e Sor (Poltio AI Search): ne aradığını kendi cümlelerinle anlat. Asistan elindeki ürünleri en iyi
   ayıran soruyu seçer (ölçü, kesim, yaş, aroma…), yanıtları görselli kartlarla sunar, her öneri için gerekçe
   yazar ve sonuçtan sonra da akışa uygun bir sonraki soruyla daraltmayı sürdürür. Demo: kural tabanlı. */
(function (root) {
  const { U, Cat, State, Match, Budget, parse } = root.Oz
  const { esc, img, tl, list } = U
  let dlg, I = {}, asked = 0, shown = [], first = '', done = new Set()
  const KEYS = ['cat', 'type', 'who', 'color', 'budget', 'deal', 'term']
  const MAX_ASK = 3
  const EX = {
    magaza: ['1000 TL altı kırmızı battaniye', 'Anneme yılbaşı için parfüm', 'Oğluma mont', 'Erkek sweatshirt', 'Kedim için mama', 'Spiderman havlu seti'],
    market: ['Kahvaltı için reçel', 'Çikolata', 'Kahve', 'Bebek bezi', 'Çamaşır deterjanı', 'Yılbaşı için kuruyemiş'],
  }
  const examples = () => EX[root.Shell.market() ? 'market' : 'magaza']
  const SWATCH = { 'Siyah': '#1d1d1f', 'Beyaz': '#fff', 'Gri': '#9a9a9a', 'Bej & Krem': '#e7dcc4', 'Kahverengi': '#7a4b2a', 'Lacivert': '#1f2f5c', 'Mavi': '#3c7dd9', 'Kırmızı & Bordo': '#b3202a', 'Yeşil': '#3f7d3a', 'Pembe': '#f1a7c1', 'Mor': '#7d4fa3', 'Sarı & Turuncu': '#f4a024', 'Altın': '#c9a24a', 'Çok Renkli': 'conic-gradient(#e33,#fc3,#3c6,#39f,#c3c,#e33)' }

  /* Ürün adlarından çıkarılan özellik soruları. Hangisinin sorulacağına o anki ürün havuzu karar verir:
     seçenekleri havuzu en dengeli bölen soru seçilir. */
  const age = (lo, hi) => n => { let m = n.match(/(\d{1,2}) (\d{1,2}) ay\b|(\d{1,2}) ay\b/); if (m) return lo === 0; m = n.match(/(\d{1,2}) (?:\d{1,2} )?yas/); if (!m) return false; const a = +m[1]; return a >= lo && a <= hi }
  const num = k => n => { const m = n.match(/(\d) numara|(?:paket|paketi|eko|care|bez|no) (\d)\b/); const v = m && +(m[1] || m[2]); return k === 6 ? v >= 6 : v === k }
  const FEATS = [
    { id: 'olcu', on: ['ev-tekstili','cottons-clouds','lisansli-urunler'], label: 'Ölçü', ask: 'Hangi ölçüde olsun?', why: 'Yatağına uygun olanları öne çıkarayım.', opts: [['Tek Kişilik', /tek kisilik/], ['Çift Kişilik', /cift kisilik/], ['King Size', /king|kral/], ['Bebek & Çocuk', /bebek|cocuk|junior/]] },
    { id: 'havlu', on: ['ev-tekstili','cottons-clouds','lisansli-urunler'], label: 'Kullanım', ask: 'Havluyu nerede kullanacaksın?', why: 'Boyutunu buna göre seçeyim.', opts: [['El & Yüz', /el ve yuz|el yuz|yuz havlu|30x50|50x(80|90|100)|40x60/], ['Banyo', /banyo|70x1[24]0|75x150|80x150|90x150|100x150/], ['Ayak', /ayak havlu|paspas/], ['Plaj & Peştamal', /plaj|pestemal/], ['Set', /\bset|li havlu/]] },
    { id: 'stil', on: ['kadin2','erkek','cocuk','ayakkabi','spor-outdoor'], label: 'Model', ask: 'Nasıl bir model düşünüyorsun?', why: 'Kullanımına uygun modelleri göstereyim.', opts: [['Bot & Çizme', /\bbot\b|bootie|cizme|postal/], ['Sneaker', /sneaker|spor ayakkabi|kosu|yuruyus/], ['Terlik & Panduf', /terlik|panduf/], ['Loafer & Makosen', /loafer|makosen/], ['Sandalet', /sandalet/], ['Babet & Topuklu', /babet|topuklu|stiletto/]] },
    { id: 'kesim', on: ['kadin2','erkek','cocuk','spor-outdoor','cottons-clouds'], label: 'Kesim', ask: 'Nasıl bir kesim seversin?', why: 'Kalıbı sana uyan modelleri öne alayım.', opts: [['Regular Fit', /regular/], ['Slim Fit', /slim/], ['Rahat & Oversize', /oversize|relaxed|loose|bol kesim|comfort/], ['Wide Leg', /wide leg|genis paca/], ['Skinny', /skinny|dar paca/]] },
    { id: 'yaka', on: ['kadin2','erkek','cocuk','spor-outdoor','cottons-clouds'], label: 'Yaka', ask: 'Yaka tercihin hangisi?', why: 'Tarzını daha iyi yakalayayım.', opts: [['Kapüşonlu', /kapusonlu|kapsonlu|hoodie/], ['Bisiklet Yaka', /bisiklet yaka|sifir yaka/], ['V Yaka', /\bv yaka/], ['Polo Yaka', /polo/], ['Fermuarlı', /fermuar/], ['Balıkçı & Dik Yaka', /balikci|dik yaka/]] },
    { id: 'kol', on: ['kadin2','erkek','cocuk','spor-outdoor','cottons-clouds'], label: 'Kol', ask: 'Uzun kollu mu, kısa kollu mu?', why: 'Mevsime uygun olanları ayırayım.', opts: [['Uzun Kollu', /uzun kol/], ['Kısa Kollu', /kisa kol/], ['Kolsuz', /kolsuz|askili/]] },
    { id: 'malzeme', on: ['kadin2','erkek','cocuk','ayakkabi','spor-outdoor','ev-tekstili','cottons-clouds'], label: 'Malzeme', ask: 'Malzemede tercihin var mı?', why: 'Dokusunu sevdiğin ürünleri göstereyim.', opts: [['Deri', /\bderi\b/], ['Süet', /suet/], ['Pamuk', /pamuk|cotton|penye/], ['Polar & Kadife', /polar|pelus|wellsoft|welsoft|kadife|flanel|peluş/], ['Yün & Triko', /\byun|triko|orgu|kasmir|wool/], ['Keten', /keten/], ['Saten & İpek', /saten|ipek/], ['Denim', /denim|\bkot\b|jean/]] },
    { id: 'ozellik', on: ['kadin2','erkek','cocuk','ayakkabi','spor-outdoor'], label: 'Özellik', ask: 'Senin için en önemli özellik hangisi?', why: 'Buna göre daraltayım.', opts: [['Su geçirmez', /su gecirmez|gore tex|waterproof/], ['Yüksek taban', /yuksek taban|platform/], ['Işıklı', /isikli/], ['Cırtlı', /cirt/], ['Bağcıklı', /bagcik/]] },
    { id: 'yas', on: ['cocuk','lisansli-urunler','kirtasiye-oyuncak','m-kirtasiye-oyuncak'], label: 'Yaş', ask: 'Kaç yaşında?', why: 'Yaşına ve bedenine uygun olanları göstereyim.', opts: [['0–2 yaş', age(0, 2)], ['3–6 yaş', age(3, 6)], ['7–10 yaş', age(7, 10)], ['11 yaş ve üzeri', age(11, 99)]] },
    { id: 'numara', on: ['m-bebek-urunleri'], label: 'Bez numarası', ask: 'Bebeğin kaç numara bez kullanıyor?', why: 'Doğru bedeni göstereyim.', opts: [['1–2 Numara', n => num(1)(n) || num(2)(n)], ['3 Numara', num(3)], ['4 Numara', num(4)], ['5 Numara', num(5)], ['6+ Numara', num(6)]] },
    { id: 'evre', on: ['crony-pet2','ev-yasam','m-ev-yasam2'], label: 'Dönem', ask: 'Dostun hangi dönemde?', why: 'Beslenme ihtiyacına göre seçeyim.', opts: [['Yavru', /yavru|kitten|puppy|junior/], ['Yetişkin', /yetiskin|adult/], ['Kısırlaştırılmış', /kisir|sterili/], ['Yaşlı', /yasli|senior|mature/]] },
    { id: 'mama', on: ['crony-pet2','ev-yasam','m-ev-yasam2'], label: 'Mama tipi', ask: 'Kuru mama mı, yaş mama mı?', why: 'Dostunun alışkanlığına göre ayırayım.', opts: [['Kuru mama', /kuru/], ['Yaş mama', /yas mama|konserve|pouch|soslu|jole|pate|parca etli/], ['Ödül maması', /odul|stick|biskuvi|cubuk/]] },
    { id: 'aroma', on: ['ozdilek-lokum','m-atistirmaliklar','m-sut-urunleri-kahvaltilik','m-unlu-mamuller','m-icecek'], label: 'Lezzet', ask: 'Hangi lezzeti seversin?', why: 'Damak tadına uyanları öne alayım.', opts: [['Antep Fıstıklı', /antep|fistik/], ['Fındıklı', /findik/], ['Cevizli', /ceviz/], ['Çikolatalı', /cikolata|kakao/], ['Bitter', /bitter|bitter/], ['Sütlü', /sutlu/], ['Meyveli', /meyve|cilek|visne|portakal|limon|frambuaz|kayisi|incir|seftali/], ['Güllü & Sade', /gul|sade/], ['Karamelli', /karamel/]] },
    { id: 'kahve', on: ['m-icecek'], label: 'Kahve', ask: 'Kahveni nasıl içersin?', why: 'Demleme yöntemine uygun olanları göstereyim.', opts: [['Türk kahvesi', /turk kahve/], ['Filtre kahve', /filtre/], ['Hazır & Granül', /granul|hazir|3 u 1|3u1|2 si 1|gold|crema/], ['Kapsül', /kapsul/], ['Çekirdek', /cekirdek/]] },
    { id: 'cay', on: ['m-icecek'], label: 'Çay', ask: 'Hangi çayı seversin?', why: 'Damak tadına göre seçeyim.', opts: [['Siyah çay', /siyah|rize|dokme cay|filiz|tiryaki/], ['Yeşil çay', /yesil/], ['Bitki & Meyve', /bitki|ihlamur|papatya|adacayi|kusburnu|nane|meyve/], ['Earl Grey', /earl grey|bergamot/]] },
    { id: 'parfum', on: ['parfum-kozmetik','m-kisisel-bakim'], label: 'Tür', ask: 'Kalıcılık mı, ferahlık mı?', why: 'EDP daha kalıcı, EDT daha hafif olur.', opts: [['EDP · Kalıcı', /\bedp\b|eau de parfum/], ['EDT · Ferah', /\bedt\b|eau de toilette/], ['Body Mist', /mist|body spray/], ['Deodorant', /deodorant|roll on/]] },
    { id: 'sac', on: ['parfum-kozmetik','m-kisisel-bakim'], label: 'Saç ihtiyacı', ask: 'Saçının en büyük ihtiyacı ne?', why: 'İhtiyacına uygun formülleri göstereyim.', opts: [['Kepeğe karşı', /kepek/], ['Onarıcı', /yipran|onarici|keratin|repair|kirik|bakim/], ['Boyalı saçlar', /boyali|renk koruyucu|color/], ['Yağlı saçlar', /yagli/], ['Hacim', /hacim|volum/], ['Uzun saçlar', /uzun|long/]] },
    { id: 'deterjan', on: ['m-temizlik'], label: 'Çamaşır', ask: 'Ne tür çamaşırlar için?', why: 'Kumaşına uygun olanı seçeyim.', opts: [['Renkliler', /renkli/], ['Beyazlar', /beyaz/], ['Siyahlar', /siyah/], ['Hassas & Bebek', /hassas|bebek|yunlu/]] },
    { id: 'oyun', on: ['kirtasiye-oyuncak','m-kirtasiye-oyuncak'], label: 'Oyun tipi', ask: 'Nasıl bir oyun seversin?', why: 'İlgi alanına göre seçeyim.', opts: [['Yapı & LEGO', /lego|yapi|blok/], ['Pilli & Kumandalı', /pilli|kumandali|uzaktan/], ['Pelüş', /pelus/], ['Eğitici & Zeka', /egitici|zeka|puzzle|stem|hafiza/], ['Figür & Bebek', /figur|bebek|barbie|lol/]] },
  ]
  const test = (o, n) => typeof o[1] === 'function' ? o[1](n) : o[1].test(n)
  const nm = p => ' ' + U.norm(p.n) + ' '
  const featOk = (p, f) => !f || Object.entries(f).every(([id, v]) => { const g = FEATS.find(x => x.id === id); const o = g && g.opts.find(x => x[0] === v); return !o || test(o, nm(p)) })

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
      if (k === 'set') { say(b.dataset.say || b.textContent.trim(), true); set(b.dataset.k, v) }
      if (k === 'drop') { drop(b.dataset.k); next() }
      if (k === 'classic') { const q = U.$('input', dlg).value.trim() || first; dlg.close(); if (q) location.href = root.Shell.href.search(q); else if (I.cat) location.href = root.Shell.href.plp(I.cat) }
      if (k === 'all') { dlg.close(); location.href = root.Shell.href.plp(I.cat) }
      if (k === 'new') start('', null, true)
    })
  }

  function open(text = '', opts = {}) {
    ensure()
    const S = root.Shell
    dlg.innerHTML = `<div class="ask-hd"><img class="ask-logo" src="assets/img/${S.market() ? 'market' : 'magaza'}.svg" alt=""><div><h3>Özdilek’e Sor</h3><span class="ask-sub"><b>Poltio AI Search</b> · Guided selling</span></div><button class="ask-classic" data-a="classic">Klasik arama</button><button class="x" data-a="close" aria-label="Kapat">×</button></div>
      <div class="ask-chips" data-chips></div><div class="ask-thread" data-thread aria-live="polite"></div><div class="ask-replies" data-replies></div>
      <form class="ask-form" autocomplete="off"><input name="q" placeholder="Ne arıyorsun? Örn: 1000 TL altı kırmızı battaniye" aria-label="Özdilek’e sor"><button class="btn">Gönder</button></form>
      <div class="ask-ft"><small>Yanıtların alışveriş profiline kaydedilir; mağaza buna göre sıralanır.</small><button class="link" data-a="new">Yeni arama</button></div>`
    U.$('form', dlg).addEventListener('submit', e => { e.preventDefault(); const q = e.target.q.value; e.target.reset(); handle(q) })
    dlg.classList.toggle('drop', !!opts.anchor)
    if (opts.anchor) { const r = opts.anchor.getBoundingClientRect(), w = Math.min(Math.max(r.width, 640), innerWidth - 16); dlg.style.top = (r.bottom + 6) + 'px'; dlg.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'; dlg.style.width = w + 'px' }
    else { dlg.style.top = dlg.style.left = dlg.style.width = '' }
    if (!dlg.open) dlg.showModal()
    start(text, opts.cat)
    if (opts.seed) { const i = U.$('input', dlg); i.value = opts.seed; i.focus() }
  }
  function start(text = '', cat, fresh) {
    I = {}; asked = 0; shown = []; first = ''; done = new Set()
    U.$('[data-thread]', dlg).innerHTML = ''; chips()
    if (text) return handle(text)
    const c = cat && Cat.get(cat), m = root.Return.recall('search')
    if (m && !fresh && (!c || c.key === m.cat)) return welcome(m)
    if (c) { I = { cat }; say(`${c.name} kategorisinde sana yardımcı olayım.`); return next() }
    say('Ne aradığını kendi cümlelerinle yaz: ürün, kimin için, renk ya da bütçe. Sadece seçimi gerçekten değiştirecek soruları sorarım.')
    const mk = root.Shell.market()
    cards(Cat.of(mk).slice(0, 10).map(c => card(c.name, 'cat', c.key, Match.rank(Cat.products(c.key), {})[0]?.p)).join(''), examples().map(x => btn(x, 'say', x)).join(''))
    U.$('input', dlg).focus()
  }

  /* Geri dönen ziyaretçi: tercihler sorulmadan yüklenir, yeni ürünler ve geçen haftaki öneriler gösterilir. */
  function welcome(m) {
    const R = root.Return, items = R.news(m), t = U.$('[data-thread]', dlg)
    I = { cat: m.cat, ...m.answers, feat: { ...m.feat } }; first = m.query || ''
    Object.keys(I).forEach(k => done.add(k)); Object.keys(I.feat).forEach(k => done.add('feat:' + k))
    shown = items.map(x => x.p); chips()
    say(`<b>Tekrar hoş geldin!</b> ${esc(R.sentence(m))} ${items.length ? `O günden beri sana uygun <b>${items.length} yeni ürün</b> geldi:` : 'Bu hafta yeni ürün gelmedi, tercihlerin duruyor.'}`, false, true, true)
    t.insertAdjacentHTML('beforeend', `<div class="picks">${items.map((x, i) => pick(x.p, i, (x.exact ? '✓ ' : '≈ ') + R.versus(x, m))).join('')}</div>${R.strip(m)}`)
    t.scrollTop = 0
    replies(btn('Tümünü gör', 'all') + cheaper() + btn('Biraz daha daralt', 'say', '__more') + btn('Yeni arama', 'new'))
  }
  const cheaper = () => shown.length && poolFor(Cat.get(I.cat)).some(p => p.p < Math.min(...shown.map(x => x.p))) ? btn('Daha ucuz', 'say', 'daha ucuz') : ''
  const pick = (p, i, note) => `<a class="pick" href="${root.Shell.href.pdp(p.id)}"><span class="n">${i + 1}</span><img src="${img(p.im, 200)}" alt=""><span class="tx"><b>${p.isNew ? '<em class="new">Yeni</em> ' : ''}${esc(p.n)}</b><span class="pr">${p.o ? `<del>${tl(p.o)}</del> ` : ''}${tl(p.p)}</span><small>${esc(note)}</small></span></a>`

  const btn = (label, a, v, k, extra = '') => `<button data-a="${a}" ${k ? `data-k="${k}"` : ''} data-v='${esc(JSON.stringify(v))}' ${extra}>${esc(label)}</button>`
  const card = (label, k, v, p, count, sw) => `<button class="ask-card" data-a="set" data-k="${k}" data-v='${esc(JSON.stringify(v))}' data-say="${esc(label)}">
      ${sw ? `<span class="im sw-big" style="background:${sw}"></span>` : p ? `<span class="im"><img src="${img(p.im, 160)}" alt=""></span>` : '<span class="im any">✦</span>'}
      <b>${esc(label)}</b>${count ? `<small>${count} ürün</small>` : ''}</button>`
  function say(text, me = false, html = false, stay = false) {
    const t = U.$('[data-thread]', dlg), h = html ? text : esc(text)
    t.insertAdjacentHTML('beforeend', `<div class="msg ${me ? 'me' : 'bot'}">${h}</div>`); t.scrollTop = t.scrollHeight
    if (!me) root.Oz.type(t.lastElementChild, h, () => { if (!stay) t.scrollTop = t.scrollHeight })
  }
  function replies(html) { U.$('[data-replies]', dlg).innerHTML = html }
  function cards(html, tail = '') { replies(`<div class="ask-cards">${html}</div>${tail ? `<div class="ask-tail">${tail}</div>` : ''}`) }
  function think(fn) { replies(''); const t = U.$('[data-thread]', dlg); t.insertAdjacentHTML('beforeend', '<div class="msg bot typing-dots" data-think><i></i><i></i><i></i></div>'); t.scrollTop = t.scrollHeight; setTimeout(() => { U.$('[data-think]', dlg)?.remove(); fn() }, 550) }
  function chips() {
    const c = Cat.get(I.cat)
    const base = KEYS.filter(k => I[k] !== undefined && I[k] !== '*' && !(Array.isArray(I[k]) && !I[k].length)).map(k => `<button data-a="drop" data-k="${k}" title="Kaldır">${esc(k === 'cat' ? c?.name ?? '' : Match.label(I.cat, k, I[k]))} ×</button>`)
    const feats = Object.entries(I.feat || {}).filter(([, v]) => v !== '*').map(([id, v]) => `<button data-a="drop" data-k="feat:${id}" title="Kaldır">${esc(v)} ×</button>`)
    U.$('[data-chips]', dlg).innerHTML = base.concat(feats).join('')
  }
  function drop(k) {
    if (k.startsWith('feat:')) delete (I.feat || {})[k.slice(5)]
    else { delete I[k]; if (k === 'cat') { I = {}; done = new Set() } }
    done.delete(k)
    asked = Math.max(0, asked - 1)
  }
  function assign(k, v) {
    if (k.startsWith('feat:')) I.feat = { ...(I.feat || {}), [k.slice(5)]: v }
    else I[k] = v
    done.add(k)
  }
  function set(k, v) { assign(k, v); next() }

  /* Havuz: kategori + şimdiye kadarki yanıtlar (bütçe ve renk hariç: onlar soru seçimini daraltmasın). */
  function poolFor(c, skip = []) {
    const a = {}; for (const k of ['type', 'who', 'term', 'deal', 'color', 'budget']) if (!skip.includes(k) && I[k] !== undefined && I[k] !== '*') a[k] = I[k]
    return Cat.products(c.key).filter(p => Match.reasons(p, a).every(r => r.ok) && featOk(p, I.feat))
  }
  function featSplit(pool, g) {
    const opts = g.opts.map(o => { const hit = pool.filter(p => test(o, nm(p))); return { o, hit } }).filter(x => x.hit.length >= (pool.length > 12 ? 2 : 1))
    const cov = new Set(opts.flatMap(x => x.hit)).size / (pool.length || 1)
    const max = Math.max(0, ...opts.map(x => x.hit.length)) / (pool.length || 1)
    return { g, opts, score: opts.length >= 2 && cov >= 0.3 && max <= 0.88 ? cov * Math.min(opts.length, 4) : 0 }
  }
  function bestFeat(pool) {
    const k = Cat.get(I.cat)?.key
    return FEATS.filter(g => (!g.on || g.on.includes(k)) && !done.has('feat:' + g.id) && !(I.feat || {})[g.id]).map(g => featSplit(pool, g)).filter(x => x.score).sort((a, b) => b.score - a.score)[0]
  }
  function textFeats(text, c) {
    const n = ' ' + U.norm(text) + ' ', pool = Cat.products(c.key)
    for (const g of FEATS.filter(x => !x.on || x.on.includes(c.key))) for (const o of g.opts) {
      if (!test(o, n)) continue
      if (test(o, ' ' + U.norm([].concat(I.type || []).join(' ')) + ' ')) continue
      if (pool.some(p => test(o, nm(p)))) { I.feat = { ...(I.feat || {}), [g.id]: o[0] }; done.add('feat:' + g.id); if (I.term && test(o, ' ' + U.norm(I.term) + ' ')) delete I.term }
    }
  }

  function handle(text) {
    text = String(text || '').trim(); if (!text) return
    if (text === '__cats') { say('Kategori seçerek başlayalım.', true); return next() }
    if (text === '__more') { say('Biraz daha daraltalım', true); asked = 0; return think(() => next(true)) }
    say(text, true); if (!first) first = text
    const n = U.norm(text)
    if (/yeni arama|sifirla|bastan/.test(n)) return start('', null, true)
    const p = parse(text, { market: root.Shell.market() })
    if (/daha ucuz|daha uygun|daha ekonomik/.test(n) && shown.length) { p.budget = `0-${Math.floor(Math.min(...shown.map(x => x.p)) - 1)}` }
    if (/baska renk|renk fark etmez/.test(n)) { delete I.color }
    if (/fark etmez|hepsi|farketmez/.test(n) && !p.cat) { const q = pending(); if (q) assign(q, '*') }
    const hasNew = KEYS.some(k => p[k] !== undefined)
    if (p.cat && p.cat !== I.cat) { I = {}; asked = 0; done = new Set() }
    KEYS.forEach(k => { if (p[k] !== undefined) { I[k] = p[k]; done.add(k) } })
    if (p.gift) I.gift = true
    const c = Cat.get(I.cat)
    if (c) textFeats(text, c)
    if (!hasNew && !c && !/fark etmez|hepsi/.test(n)) {
      return think(() => { say('Bunu katalogla tam eşleştiremedim. Bir ürün adı yazabilir ya da kategori seçebilirsin.'); askCat() })
    }
    think(next)
  }
  let lastAsk = null
  function pending() { return lastAsk }

  function askCat() {
    const m = root.Shell.market()
    lastAsk = 'cat'
    cards(Cat.of(m).map(c => card(c.name, 'cat', c.key, Cat.products(c.key)[0])).join(''), Cat.of(!m).slice(0, 6).map(c => btn((m ? 'Mağaza · ' : 'Market · ') + c.name, 'set', c.key, 'cat')).join(''))
  }

  /* Sıradaki en faydalı soruyu seç. */
  function plan(c, more) {
    const pool = poolFor(c)
    const limit = more ? 1 : MAX_ASK
    if (asked >= limit) return null
    if (pool.length < 4 || (!more && pool.length <= 6 && asked)) return null
    const narrow = Array.isArray(I.type) && I.type.length > 1 && !done.has('type:narrow')
    if (narrow || (I.type === undefined && !I.term && c.subs.length > 2 && !done.has('type'))) {
      if (narrow) done.add('type:narrow')
      const subs = (narrow ? I.type : c.subs).map(s => ({ s, ps: poolFor(c, ['type']).filter(p => p.s === s) })).filter(x => x.ps.length)
      if (subs.length > 1) return { key: 'type', text: narrow ? 'Bunlardan hangisi olsun?' : `${c.name} içinde hangi ürüne bakalım?`, why: narrow ? `Aradığına uyan ${subs.length} farklı ürün grubu var.` : '', cards: subs.slice(0, 10).map(x => card(x.s, 'type', [x.s], Match.rank(x.ps, {})[0].p, x.ps.length)).join(''), any: !narrow, anyVal: narrow ? I.type : '*' }
    }
    const whoQ = c.questions.find(q => q.key === 'who')
    if (whoQ && I.who === undefined && !done.has('who')) {
      const opts = whoQ.opts.map(o => ({ o, ps: poolFor(c, ['who']).filter(p => Match.reasons(p, { who: o }).every(r => r.ok)) })).filter(x => x.ps.length)
      if (opts.length > 1) return { key: 'who', text: I.gift ? 'Hediye kimin için?' : 'Kimin için bakıyoruz?', why: 'Doğru beden ve modelleri göstereyim.', cards: opts.map(x => card(x.o, 'who', x.o, Match.rank(x.ps, {})[0].p)).join(''), any: true }
    }
    const f = bestFeat(pool)
    if (f) return { key: 'feat:' + f.g.id, text: f.g.ask, why: f.g.why, cards: f.opts.slice(0, 6).map(x => card(x.o[0], 'feat:' + f.g.id, x.o[0], Match.rank(x.hit, { color: I.color })[0].p, x.hit.length)).join(''), any: true, count: pool.length }
    const colQ = c.questions.find(q => q.key === 'color')
    if (colQ && I.color === undefined && !done.has('color')) {
      const cp = poolFor(c, ['color'])
      const opts = colQ.opts.map(o => ({ o, n: cp.filter(p => p.cf === o).length })).filter(x => x.n)
      if (opts.length >= 3 && pool.length > 4) return { key: 'color', text: 'Bir renk tercihin var mı?', why: '', cards: opts.slice(0, 8).map(x => card(x.o, 'color', x.o, null, x.n, SWATCH[x.o] || '#ddd')).join(''), any: true }
    }
    if (I.budget === undefined && !done.has('budget') && pool.length > 6) {
      const pr = pool.map(p => p.p).sort((a, b) => a - b), lo = pr[Math.floor(pr.length * .1)], hi = pr[Math.floor(pr.length * .9)]
      if (hi > lo * 2.2) {
        const nice = v => { const m = Math.pow(10, Math.floor(Math.log10(v)) - 1) * 5; return Math.max(m, Math.round(v / m) * m) }
        const a = nice(pr[Math.floor(pr.length / 3)]), b = nice(pr[Math.floor(pr.length * 2 / 3)])
        const t = (b > a ? [`0-${a}`, `${a}-${b}`, `${b}-0`] : [`0-${a}`, `${a}-0`]).map(o => ({ o, n: pool.filter(p => Budget.fits(p, o)).length })).filter(x => x.n)
        if (t.length > 1) return { key: 'budget', text: 'Bütçen ne kadar?', why: `Bu seçimde fiyatlar ${tl(lo)} ile ${tl(hi)} arasında değişiyor.`, budget: t.map(x => btn(`${Budget.label(x.o)} · ${x.n} ürün`, 'set', x.o, 'budget', `data-say="${esc(Budget.label(x.o))}"`)).join(''), any: true }
      }
    }
    return null
  }

  function next(more = false) {
    chips()
    const c = Cat.get(I.cat)
    if (!c) { say('Hangi kategoride arayalım?'); return askCat() }
    const q = plan(c, more)
    if (q) {
      asked++; lastAsk = q.key
      const lead = q.count && q.count > 1 && asked === 1 ? `Bu aramaya uyan ${q.count} ürün var. ` : ''
      say(`${lead}${q.text}${q.why ? ` <span class="why">${esc(q.why)}</span>` : ''}`, false, true)
      const any = q.any ? btn('Fark etmez', 'set', '*', q.key, 'class="muted"') : q.anyVal ? btn('Hepsi olabilir', 'set', q.anyVal, q.key, 'class="muted"') : ''
      return q.budget ? replies(q.budget + any) : cards(q.cards, any)
    }
    lastAsk = null
    results(c)
  }

  function results(c) {
    const base = Cat.products(c.key)
    const hard = { ...I }; delete hard.cat; delete hard.gift; delete hard.feat
    const fits = (p, a, f) => Match.reasons(p, a).every(r => r.ok) && featOk(p, f)
    let a = { ...hard }, f = { ...(I.feat || {}) }, relaxed = [], hits = base.filter(p => fits(p, a, f))
    for (const k of ['color', 'feat', 'term', 'budget', 'who', 'deal']) {
      if (hits.length) break
      if (k === 'feat' && Object.keys(f).length) { relaxed.push('feat'); f = {}; hits = base.filter(p => fits(p, a, f)); continue }
      if (a[k] !== undefined && a[k] !== '*') { relaxed.push(k); delete a[k]; hits = base.filter(p => fits(p, a, f)) }
    }
    const save = {}; ['type', 'who', 'color', 'budget', 'deal', 'term'].forEach(k => { if (I[k] !== undefined) save[k] = I[k] })
    State.merge(c.key, save, 'ai')
    if (!hits.length) {
      say('Bu tercihlerin hepsine uyan ürün bulamadım. Üstteki seçimlerden birini kaldırmayı dener misin?')
      return replies(btn('Bütçeyi kaldır', 'set', '*', 'budget') + btn('Başka ürün', 'set', '*', 'type') + btn('Yeni arama', 'new'))
    }
    const ranked = Match.rank(hits, hard, !!I.deal)
    shown = ranked.slice(0, 3).map(x => x.p)
    const names = { color: 'renk', term: '“' + I.term + '”', budget: 'bütçe', who: 'kişi', deal: 'indirim', feat: 'özellik' }
    const rl = relaxed.length ? ` (${list(relaxed.map(k => names[k]))} tercihini biraz esnettim)` : ''
    say(`${c.name} kategorisinde ${hits.length} ürün buldum${rl}. ${I.gift ? 'Hediye için' : 'Sana'} en uygun ${shown.length} tanesi:`)
    const fl = Object.values(f).filter(v => v !== '*')
    const t = U.$('[data-thread]', dlg)
    t.insertAdjacentHTML('beforeend', `<div class="picks">${shown.map((p, i) => {
      const r = Match.reasons(p, hard).filter(x => x.ok)
      const reason = r.map(x => x.key === 'budget' ? Budget.label(hard.budget) : x.key === 'deal' ? `%${p.d} indirim` : x.key === 'color' ? p.props.Renk : x.key === 'type' ? p.s : x.key === 'who' ? (p.g || x.want) : x.want)
      reason.push(...fl)
      if (!hard.deal && p.d) reason.push(`%${p.d} indirim`)
      return pick(p, i, reason.length ? '✓ ' + U.uniq(reason).join(' · ') : p.s)
    }).join('')}</div>${root.Return.jumpBtn()}`)
    State.remember('search', { cat: c.key, query: first, via: 'Özdilek’e Sor', answers: save, feat: f, recs: shown.map(p => p.id) })
    t.scrollTop = t.scrollHeight
    root.Shell.toast(`✓ Profilin güncellendi · ${esc(c.name)}`)
    const actions = btn(`Tümünü gör (${hits.length})`, 'all') + cheaper() + (!I.deal ? btn('Sadece indirimli', 'say', 'indirimli') : '') + btn('Yeni arama', 'new')
    // Sonuçtan sonra da akış sürsün: sıradaki en faydalı soruyu görselli kartlarla öner.
    asked = 0
    const q = hits.length > 3 ? plan(c, true) : null
    if (q) {
      lastAsk = q.key; asked++
      say(`Daha da daraltalım mı? ${q.text}`)
      return q.budget ? replies(q.budget + actions) : cards(q.cards, actions)
    }
    replies(actions)
  }

  root.Ask = { open, examples, featOk }
})(window)
