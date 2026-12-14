/* Teknosa'ya Sor: Poltio AI search, the storefront's search box turned into a short conversation.
   In this demo a rule-based reader stands in for the LLM intent-mapping layer, and Match/Profile do the
   recommending, exactly as the production flow keeps the LLM away from choosing products. */
(function (root) {
  const { esc, price } = root.Ui;
  const C = () => root.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Q = k => C().questions.find(q => q.key === k);
  const MULTI = k => !!(Q(k) && Q(k).multi);
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';

  const EXAMPLES = [
    'Okul için hafif bir laptop, 40 bin altı',
    'Valorant ve CS2 için oyun bilgisayarı',
    '4 kişilik aileye No Frost buzdolabı',
    'Kedim var, tüy için robot süpürge',
    'iPhone kullanıyorum, gürültü engelleyen kulaklık',
    '20 m² oda için sessiz klima',
    '65 inç OLED televizyon, oyun için',
    'Sütlü kahve yapan tam otomatik espresso makinesi',
  ];
  const CAT_WORD = k => C().categories.find(c => c.key === k).plural.toLocaleLowerCase('tr');
  const NUM = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, tek: 1 };
  // Quick replies are matched back when clicked, so they are defined once.
  const QR = { similar: 'Benzerlerini göster', skip: 'Bu soruyu atla', now: 'Sonuçları hemen göster', over: 'Baştan başla', cheaper: 'Daha uygun fiyatlı', narrow: 'Daralt: ' };

  /* Answers here belong to the category being discussed (S.cat): budgets and must-haves told for a laptop stay with
     laptops. Until a category is known only the shared ones (household, ecosystem) and store-wide ones apply. */
  /* ---------- Reading the shopper's words (stands in for the LLM) ---------- */
  const CAT_RX = [
    ['headphone', /kulaklık|airpods|earbuds|\bbuds|kulak içi|kulak üstü|\btws\b/],
    ['watch', /akıllı saat|\bsaat|\bwatch|bileklik/],
    ['tablet', /tablet|\bipad/],
    ['laptop', /laptop|notebook|bilgisayar|macbook|dizüstü/],
    ['tv', /televizyon|\btv\b|\boled\b|\bqled\b|mini ?led|\bqned\b/],
    ['fridge', /buzdolab|no ?frost|derin dondurucu/],
    ['dishwasher', /bulaşık/],
    ['dryer', /(?<!saç )kurutma makine|çamaşır kurutma|kurutucu/],
    ['washer', /çamaşır|kurutmalı makine/],
    ['vacuum', /süpürge|roborock|dyson v\d/],
    ['airfryer', /air ?fryer|fritöz/],
    ['coffee', /kahve|espresso|çay makine|\bçay\b|latte|cappuccino/],
    ['aircon', /klima|\bbtu\b/],
    ['hair', /\bsaç|\bfön|düzleştirici|\bmaşa|airwrap|şekillendirici/],
    ['phone', /telefon|\biphone|galaxy [as]\d|redmi note|xiaomi 1\d/],
  ];
  function read(raw) {
    let t = ' ' + raw.toLocaleLowerCase('tr').replace(/[’'`]/g, ' ').replace(/[,.!?;]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ') + ' ';
    const a = {}; let cat = null, amount = null, brand = null;
    const has = rx => rx.test(t);
    for (const [k, rx] of CAT_RX) if (has(rx)) { cat = k; break; }
    // "akıllı saat" / "akıllı telefon" are names, not a wish for smart features.
    t = t.replace(/akıllı (saat|telefon|bileklik)/g, '$1');

    if (has(/\biphone|apple|\bios\b|macbook|\bmac\b|\bipad/)) a.eco = 'apple';
    else if (has(/android|samsung|xiaomi|huawei|windows|honor/)) a.eco = 'other';

    const m = t.match(/(\d{1,2}|bir|iki|üç|dört|beş|altı|yedi|tek) ?kişi/);
    if (m) { const k = NUM[m[1]] || +m[1]; a.household = k <= 2 ? '1' : k <= 4 ? '3' : '5'; }
    else if (has(/kalabalık|geniş aile|büyük aile/)) a.household = '5';
    else if (has(/yalnız|bekar|öğrenci evi|yurt|\bçift\b|ikimiz/)) a.household = '1';
    else if (has(/\baile|çocuk/) && !has(/çocuğum için|çocuk saati/)) a.household = '3';

    // "40 bin altı", "40 bine kadar", "40.000 TL", "40k", "bütçem 30 bin"
    const bm = t.match(/(\d{1,3}(?:[.,]\d)?) ?(?:bin|k)\b/) || t.match(/(\d{1,3}\.\d{3}|\d{4,6}) ?(?:tl|₺|lira)/) || t.match(/(?:bütçe(?:m)?|en fazla|maksimum|max) (\d{4,6})/);
    if (bm) { const v = bm[1].replace(',', '.'); amount = /bin|k\b/.test(bm[0]) ? Math.round(parseFloat(v) * 1000) : +v.replace(/\./g, ''); if (amount < 500) amount = null; }
    if (has(/ucuz|uygun fiyat|ekonomik|bütçe dostu|hesaplı/)) a.budget = 'eco';
    else if (has(/orta segment|fiyat ?performans/)) a.budget = 'mid';
    else if (has(/en iyi|en iyisi|amiral gemisi|premium|üst segment|en üst/)) a.budget = 'top';

    const pr = [];
    if (has(/indirim|kampanya|fırsat/)) pr.push('deal');
    if (has(/çok satan|en beğenilen|yüksek puan|popüler/)) pr.push('rated');
    if (has(/performans|güçlü işlemci|hızlı|akıcı/)) pr.push('performance');
    if (has(/kamera|fotoğraf|selfie/)) pr.push('camera');
    if (has(/depolama|hafıza|512 ?gb|1 ?tb/)) pr.push('storage');
    if (has(/\boyun|gaming|valorant|cs2|\bfps\b|playstation|\bps5|xbox/)) pr.push('gaming');
    if (has(/hafif|taşınabilir|seyahat|\bince\b|çantada/)) pr.push('portable');
    if (has(/gürültü engel|\banc\b|gürültüyü kes/)) pr.push('anc');
    if (has(/\bpil|batarya|şarjı uzun|uzun gider/)) pr.push('battery');
    if (has(/wi-?fi|uygulama|akıllı|telefondan|\bapp\b/)) pr.push('smart');
    if (has(/enerji|tasarruf|fatura|inverter|az yakan|elektrik/)) pr.push('energy');
    if (has(/sessiz|gürültüsüz|gece/)) pr.push('quiet');
    if (has(/no ?frost|karlanma|buzlanma/)) pr.push('nofrost');
    if (has(/buhar|ütü/)) pr.push('steam');
    if (has(/iyi kurut|kurutması|kurutmalı|kapı açma|otomatik kapı/) && cat === 'dishwasher') pr.push('dry');
    if (has(/paspas|ıslak|silme/)) pr.push('mop');
    if (has(/kedi|köpek|\btüy|evcil/)) pr.push('pet');
    if (has(/\bsüt|latte|cappuccino/)) pr.push('milk');
    if (has(/saç sağlığı|yıpratma|iyonik|saçı koru|saçımı koru/)) pr.push('care');
    if (pr.length) a.priorities = [...new Set(pr)].sort().join(',');

    const gb = t.match(/(128|256|512) ?gb|(1) ?tb/);
    if (gb) a.gb = gb[2] ? 'g512' : 'g' + gb[1];
    if (has(/\boyun|gaming|valorant|cs2/)) a.use = 'gaming';
    else if (has(/tasarım|video kurgu|montaj|photoshop|grafik|render/)) a.use = 'creative';
    else if (has(/okul|ders|ofis|öğrenci|günlük|iş için|internet/)) a.use = 'daily';
    const inch = parseFloat(((t.match(/(\d{2}(?:[.,]\d)?) ?(?:inç|inch|"|”|ekran)/) || [])[1] || '').replace(',', '.'));
    if (inch) {
      a.lapsize = inch < 15 ? 's13' : inch < 17 ? 's15' : 's17';
      a.tabsize = inch <= 11 ? 'small' : 'large';
      a.tvsize = inch <= 43 ? 't43' : inch <= 55 ? 't55' : inch <= 65 ? 't65' : 't75';
    }
    if (has(/\boled/)) a.panel = 'oled'; else if (has(/mini ?led|\bqned/)) a.panel = 'miniled'; else if (has(/\bqled/)) a.panel = 'qled';
    if (has(/kulak üstü|kafa bantlı|over ?ear/)) a.hpstyle = 'overear'; else if (has(/kulak içi|\btws|earbuds/)) a.hpstyle = 'inear';
    if (has(/çocuğum için|çocuk saati|çocuğuma/)) a.wfor = 'kids'; else if (has(/\bspor|koşu|fitness|nabız|adım/)) a.wfor = 'sport'; else if (has(/bildirim|günlük/)) a.wfor = 'daily';
    if (has(/alttan/)) a.fstyle = 'bottom'; else if (has(/üstten/)) a.fstyle = 'top'; else if (has(/mini buzdolab|küçük buzdolab|ofis için|yurt/)) a.fstyle = 'mini';
    if (has(/\bbeyaz/)) a.wcolor = 'white'; else if (has(/inox|\bgri|gümüş/)) a.wcolor = 'inox'; else if (has(/siyah|antrasit/)) a.wcolor = 'dark';
    if (has(/robot/)) a.vtype = 'robot'; else if (has(/dikey|şarjlı|kablosuz/)) a.vtype = 'stick'; else if (has(/toz torbas|toz torbalı|kablolu|süpürge makinesi/)) a.vtype = 'canister';
    if (has(/çift hazne/)) a.aftype = 'dual'; else if (has(/fırın|multicooker|combi/)) a.aftype = 'combi'; else if (has(/tek hazne/)) a.aftype = 'single';
    if (has(/türk kahve/)) a.ctype = 'turk'; else if (has(/filtre kahve/)) a.ctype = 'filter'; else if (has(/espresso|latte|cappuccino|tam otomatik/)) a.ctype = 'espresso'; else if (has(/\bçay/)) a.ctype = 'tea';
    const m2 = +(t.match(/(\d{1,3}) ?(?:m2|m²|metrekare)/) || [])[1];
    const btu = +(t.match(/(\d{1,2})[.]?000 ?btu/) || [])[1];
    if (m2) a.room = m2 <= 15 ? 'r9' : m2 <= 25 ? 'r12' : m2 <= 35 ? 'r18' : 'r24';
    else if (btu) a.room = btu <= 9 ? 'r9' : btu <= 12 ? 'r12' : btu <= 18 ? 'r18' : 'r24';
    if (has(/\bfön|saç kurutma/)) a.htype = 'dryer'; else if (has(/düzleştirici/)) a.htype = 'straight'; else if (has(/\bmaşa|bukle/)) a.htype = 'curl'; else if (has(/şekillendirici|airwrap|styler/)) a.htype = 'multi';

    // Whole words only: suffixes on a brand are written after an apostrophe ("Samsung'dan"), which reading turns into a space.
    brand = C().BRANDS.find(b => t.includes(' ' + b.toLocaleLowerCase('tr') + ' ')) || null;
    // Words only one product family has decide the category; budgets and "quiet" alone do not.
    if (!cat && pr.includes('nofrost')) cat = 'fridge';
    if (!cat && a.room) cat = 'aircon';
    if (!cat && a.vtype === 'robot') cat = 'vacuum';
    return { a: clean(a, cat), cat, amount, brand };
  }
  /* Keep only what the category can use; without a category keep the store-wide answers. */
  function clean(a, cat) {
    const keys = cat ? root.Match.keysFor(cat) : ['household', 'eco', 'budget', 'priorities'];
    const out = {};
    for (const k in a) if (keys.includes(k)) out[k] = a[k];
    if (out.priorities && cat) { const pr = root.Match.relevant({ category: cat }, out.priorities.split(',')); if (pr.length) out.priorities = pr.join(','); else delete out.priorities; }
    // "Oyun" on a laptop is its use; saving it as a must-have too would say the same thing twice.
    if (out.use === 'gaming' && out.priorities) { const pr = out.priorities.split(',').filter(v => v !== 'gaming'); if (pr.length) out.priorities = pr.join(','); else delete out.priorities; }
    return out;
  }
  const bandFor = (cat, amount) => { const R = C().RANGE[cat]; return amount <= R.t1 ? 'eco' : amount <= R.t2 ? 'mid' : 'any'; };

  /* ---------- Panel ---------- */
  let el, thread, S;
  const fresh = () => ({ cat: null, budget: null, brand: null, asked: 0, skipped: [], current: null, told: false, said: [], n: null, pending: null });
  const MAX_Q = 4; // guided, but never an interrogation

  function build() {
    el = document.createElement('div');
    el.className = 'ak';
    el.hidden = true;
    el.innerHTML = `<div class="ak__backdrop" data-ak-close></div>
      <section class="ak__panel" role="dialog" aria-modal="true" aria-labelledby="ak-title">
        <header class="ak__head">${MARK}<div><b id="ak-title">Teknosa’ya Sor</b><small>Poltio yapay zekâ araması</small></div>
          <button type="button" class="ak__classic" data-ak-classic>Klasik arama</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="Kapat">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>Anladım</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">Teknosa’ya ne aradığını yaz</label>
            <input id="ak-input" placeholder="Bir detay ekle… “30 bin altı”, “sessiz”, “iPhone kullanıyorum”"><button aria-label="Gönder">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">Öneriler Teknosa ürünleri arasından yapay zekâ ile seçilir. Satın almadan önce detayları kontrol et. Poltio konsept demosu.</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'phone'); }
      const chip = e.target.closest('[data-ak-chip]');
      if (chip) removeChip(chip.dataset.akChip);
      const qr = e.target.closest('[data-ak-qr]');
      if (qr) handle(qr.dataset.akQr);
    });
    $('.ak__form', el).addEventListener('submit', e => {
      e.preventDefault();
      const i = $('#ak-input', el); const v = i.value.trim();
      if (v) { i.value = ''; handle(v); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) close(); });
  }

  /* mode 'drop': centred dropdown under the header search bar; 'side': drawer from the right. */
  function open(query, mode = 'side', catHint) {
    if (!el) build();
    if (el.hidden) { S = fresh(); thread.innerHTML = ''; renderChips(); setQR([]); }
    if (catHint && !S.cat) { S.cat = catHint; renderChips(); }
    el.classList.toggle('ak--drop', mode === 'drop');
    el.classList.toggle('ak--side', mode !== 'drop');
    const bar = document.querySelector('[data-ak-form]');
    if (mode === 'drop' && bar) el.style.setProperty('--ak-top', Math.max(8, bar.getBoundingClientRect().bottom + 8) + 'px');
    el.hidden = false; fit();
    document.documentElement.classList.add('ak-open');
    if (query) handle(query);
    else if (!thread.children.length) greet();
    setTimeout(() => $('#ak-input', el).focus(), 50);
  }
  function close() { el.hidden = true; document.documentElement.classList.remove('ak-open'); }
  // Track the visible viewport (it shrinks when the phone keyboard opens) so the sheet's input stays on screen.
  const vv = root.visualViewport;
  const fit = () => { if (el && vv) { el.style.setProperty('--ak-vh', vv.height + 'px'); el.style.transform = `translateY(${vv.offsetTop}px)`; } };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }

  const scroll = () => { const t = $('.ak__thread', el); t.scrollTop = t.scrollHeight; };
  function me(text) { const d = document.createElement('div'); d.className = 'ak__me'; d.textContent = text; thread.append(d); scroll(); }
  async function bot(fill) {
    const row = document.createElement('div'); row.className = 'ak__bot';
    row.innerHTML = MARK + '<div class="ak__bb"><div class="ak__typing"><i></i><i></i><i></i></div></div>';
    thread.append(row); scroll();
    await sleep(reduce ? 0 : 450);
    const bb = row.querySelector('.ak__bb'); bb.innerHTML = '';
    await fill(bb); scroll();
  }
  async function say(bb, text) {
    const p = document.createElement('p'); p.className = 'ak__say'; bb.append(p);
    if (reduce) { p.textContent = text; return; }
    for (let i = 0; i <= text.length; i += 3) { p.textContent = text.slice(0, i); await sleep(12); }
    p.textContent = text;
  }
  function setQR(list) { $('.ak__qr', el).innerHTML = list.map(q => `<button type="button" data-ak-qr="${esc(q)}">${esc(q)}</button>`).join(''); }

  const under = v => `${root.Ui.short(v)} altı`;
  const label = (k, v) => k === 'budget' && typeof v === 'number' ? under(v)
    : String(v).split(',').map(x => (Q(k).answers.find(y => y.key === x) || {}).title).join(' + ') + (k === 'household' ? ' evde' : '');
  const lc = s => root.Ui.lc(s);

  function relevantKeys() { return S.cat ? root.Match.keysFor(S.cat) : ['household', 'eco', 'budget', 'priorities']; }
  /* Only the must-haves this category can offer count here: a laptop's "Oyun" is not shown on a dishwasher search. */
  const forCat = (k, v) => k === 'priorities' && S.cat ? root.Match.relevant({ category: S.cat }, String(v).split(',')).join(',') : v;
  function renderChips() {
    const a = State.getAnswers(S.cat || null);
    // A typed amount ("30 bin altı") replaces the profile's budget band in the chips.
    const keys = relevantKeys().filter(k => a[k] && a[k] !== 'any' && forCat(k, a[k]) && !(k === 'budget' && S.budget));
    const list = [...(S.cat ? [{ k: 'cat', l: C().categories.find(c => c.key === S.cat).title }] : []), ...(S.brand ? [{ k: 'brand$', l: S.brand }] : []), ...keys.map(k => ({ k, l: label(k, forCat(k, a[k])) })), ...(S.budget ? [{ k: 'budget$', l: label('budget', S.budget) }] : [])];
    const bar = $('.ak__understood', el);
    bar.hidden = !list.length;
    $('.ak__chips', el).innerHTML = list.map(c => c.k === 'cat' ? `<span class="ak__chip ak__chip--cat">${esc(c.l)}</span>` : `<button type="button" class="ak__chip" data-ak-chip="${c.k}" aria-label="Kaldır: ${esc(c.l)}">${esc(c.l)} <span aria-hidden="true">×</span></button>`).join('');
  }

  function removeChip(k) {
    if (k === 'budget$') { S.budget = null; State.clearAnswer('budget', S.cat || null); } else if (k === 'brand$') S.brand = null; else State.clearAnswer(k, S.cat || null);
    if (k === 'budget') S.budget = null;
    renderChips();
    queue(async () => { await bot(bb => say(bb, 'Kaldırdım. Şimdi uygun olanlar bunlar.')); await results(); });
  }

  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };

  function greet() {
    if (S.cat) return queue(() => next()); // opened from a list page: start guiding right away
    queue(() => bot(async bb => {
      await say(bb, 'Ne aradığını kendi kelimelerinle anlat: ne için kullanacağını, evde kaç kişi olduğunu, kullandığın telefonu, bütçeni. Teknosa ürünleri arasından seçip nedenini de söyleyeceğim.');
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  /* Save what was read to the profile; a typed amount becomes this category's budget band. */
  function learn(r) {
    const learned = Object.entries(r.a).filter(([k]) => Q(k));
    learned.forEach(([k, v]) => { State.setAnswer(k, MULTI(k) ? [State.getAnswers(S.cat || null)[k], v].filter(Boolean).join(',') : v, 'search', S.cat || null); S.said.push(k); });
    return learned;
  }
  function applyAmount() {
    if (S.budget && S.cat && !S.said.includes('budget')) { State.setAnswer('budget', bandFor(S.cat, S.budget), 'search', S.cat || null); S.said.push('budget'); }
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const lower = text.trim().toLocaleLowerCase('tr');
      // Quick replies are matched case-insensitively, so typing "baştan başla" works like clicking the button.
      const is = l => lower === l.toLocaleLowerCase('tr');
      const narrow = QR.narrow.toLocaleLowerCase('tr');
      const refine = lower.startsWith(narrow) && lower.slice(narrow.length).trim();
      const rq = refine && S.cat && missing().map(Q).find(x => x && x.short && x.short.toLocaleLowerCase('tr') === refine);
      if (rq) return nextFor(rq);
      if (is(QR.similar)) return results();
      if (is(QR.skip)) { if (S.current) S.skipped.push(S.current); return next(); }
      if (/^(baştan başla|sıfırla|yeni arama)/.test(lower)) { S = fresh(); renderChips(); return bot(bb => say(bb, 'Sıfırdan başlıyoruz. Ne arıyorsun?')); }
      if (/^sonuçları (hemen )?göster|^atla/.test(lower)) return results();
      if (/daha (uygun|ucuz)|daha az para/.test(lower) && S.cat && !/\d/.test(lower)) { const top = topList(); S.budget = Math.max(500, Math.floor((top[0] ? top[0].price : 10000) - 1)); renderChips(); return results(); }
      const r = read(text);
      if (r.cat && r.cat !== S.cat) { S.cat = r.cat; S.asked = 0; S.skipped = []; S.told = false; }
      if (r.amount) { S.budget = r.amount; S.said = S.said.filter(k => k !== 'budget'); }
      if (r.brand) S.brand = r.brand;
      if (!S.cat) S.pending = { ...(S.pending || {}), ...r.a };
      const learned = learn({ a: S.cat ? r.a : clean(r.a, null) });
      applyAmount();
      renderChips();

      if (!S.cat) {
        await bot(async bb => {
          await say(bb, learned.length || S.budget ? `Anladım: ${[...learned.map(([k, v]) => lc(label(k, v))), ...(S.budget ? [under(S.budget)] : [])].join(', ')}. Hangi ürün için bakıyoruz?` : 'Memnuniyetle yardım ederim. Hangi ürünü arıyorsun?');
          bb.append(catCard());
        });
        setQR([QR.over]);
        return;
      }
      const got = learned.filter(([k]) => k !== 'budget').map(([k, v]) => lc(label(k, v))).concat(S.brand && r.brand ? [S.brand] : []).concat(r.amount ? [under(r.amount)] : []);
      if (got.length) await bot(bb => say(bb, `Anladım: ${CAT_WORD(S.cat)}, ${got.join(', ')}.`));
      await next();
    });
  }

  function catCard() {
    const d = document.createElement('div'); d.className = 'ak__card';
    d.innerHTML = `<div class="ak__ans">${C().categories.map(c => `<button type="button" data-cat="${c.key}">${esc(c.title)}</button>`).join('')}</div>`;
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      S.cat = b.dataset.cat;
      if (S.pending) { learn({ a: clean(S.pending, S.cat) }); S.pending = null; }
      applyAmount(); renderChips();
      queue(async () => { me(b.textContent); await next(); });
    });
    return d;
  }

  // The category's own questions first (they split the list most), then household / ecosystem, budget and must-haves.
  const asks = () => { const c = C().categories.find(x => x.key === S.cat); return [...c.questions, ...c.applies.filter(k => k === 'household' || k === 'eco'), 'budget', 'priorities']; };
  const missing = () => { const a = State.getAnswers(S.cat || null); return asks().filter(k => !a[k] && !S.skipped.includes(k) && !(k === 'budget' && S.budget)); };
  const fitCount = () => { const a = State.getAnswers(S.cat || null); return topList().filter(p => root.Match.tier(p, a) === 'great').length; };
  // Only offer answers that mean something here: no No Frost for phones, no kulak üstü watches.
  const answersFor = q => {
    if (q.key === 'priorities') return q.answers.filter(x => C().PRIORITY_FOR[S.cat].includes(x.key));
    if (q.key === 'budget') { const R = C().RANGE[S.cat]; const hint = { eco: `${root.Ui.short(R.t1)} ve altı`, mid: `${root.Ui.short(R.t2)} ve altı`, top: `${root.Ui.short(R.t2)} üzeri` }; return q.answers.map(x => ({ ...x, title: hint[x.key] ? `${x.title} (${hint[x.key]})` : x.title })); }
    if (q.scope === 'store') return q.answers;
    const pool = C().products.filter(p => p.category === S.cat);
    return q.answers.filter(x => pool.some(p => (p.tags[q.key] || []).includes(x.key)));
  };

  /* Guided: walk the shopper through what's still unknown for this category (up to MAX_Q),
     one question at a time, showing how the shortlist narrows. Profile answers are never re-asked. */
  async function next() {
    const gap = missing().filter(k => answersFor(Q(k)).length > 1);
    if (!gap.length || S.asked >= MAX_Q) { S.current = null; return results(); }
    const q = Q(gap[0]);
    const total = Math.min(S.asked + gap.length, MAX_Q);
    S.asked++; S.current = q.key;
    const a = State.getAnswers(S.cat || null);
    const fromProfile = !S.told && root.Match.keysFor(S.cat).filter(k => a[k] && a[k] !== 'any' && forCat(k, a[k]) && !S.said.includes(k)).map(k => lc(label(k, forCat(k, a[k]))));
    S.told = true;
    const n = fitCount(), all = topList().length, prev = S.n; S.n = n;
    await bot(async bb => {
      if (fromProfile && fromProfile.length) await say(bb, `Profilinden biliyorum: ${fromProfile.join(', ')}. Tekrar sormayacağım.`);
      const lead = S.asked === 1 ? (n ? `${all} ürün arasından ${n} tanesi şimdiden uygun.` : `${all} ürün arasından seçeceğim.`) + ' ' + (total > 1 ? `Seçimi daraltmak için ${total} kısa soru:` : 'Seçimi daraltmak için tek bir kısa soru:')
        : n && n < prev ? `${n} ürüne indi. Sıradaki:` : 'Tamam. Sıradaki:';
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>Soru ${S.asked} / ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b>${q.multi ? '<small class="ak__multi">İstediğin kadar seç, sonra Tamam’a bas</small>' : ''}<div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}"${q.multi ? ' aria-pressed="false"' : ''}>${esc(x.title)}</button>`).join('')}${q.multi ? '<button type="button" class="ak__done" data-done>Tamam</button>' : ''}</div><small>ya da cevabını aşağıya yaz</small>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'), done = e.target.closest('[data-done]');
        if (q.multi && b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); return; }
        if (!b && !done) return;
        const picked = q.multi ? [...d.querySelectorAll('[data-v][aria-pressed="true"]')] : [b];
        d.querySelectorAll('button').forEach(x => x.disabled = true);
        if (picked.length) { State.setAnswer(q.key, picked.map(x => x.dataset.v).join(','), 'search', S.cat || null); S.said.push(q.key); } else S.skipped.push(q.key);
        renderChips();
        queue(async () => { me(picked.length ? picked.map(x => x.textContent.trim()).join(', ') : 'Hiçbiri'); await next(); });
      });
      bb.append(d);
    });
    setQR([QR.skip, QR.now, QR.over]);
  }

  function topList() {
    const a = State.getAnswers(S.cat || null);
    let pool = Profile.visibleIn(S.cat).products;
    if (!pool.length) pool = C().products.filter(p => p.category === S.cat);
    if (S.brand) { const b = pool.filter(p => p.brand === S.brand); if (b.length) pool = b; }
    if (S.budget) { const fit = pool.filter(p => p.price <= S.budget); if (fit.length) pool = fit; }
    return root.Match.rank(pool, a, S.cat);
  }

  function whyText(p) {
    const a = State.getAnswers(S.cat || null);
    const ok = root.Match.reasons(p, a).filter(r => r.ok && r.key !== 'budget').map(r => lc(r.label));
    if (S.budget && p.price <= S.budget) ok.push(`${root.Ui.short(S.budget)} bütçenin içinde`);
    else if (a.budget && a.budget !== 'any' && root.Match.fits(p, 'budget', a.budget)) ok.push('bütçene uygun');
    return ok.length ? 'Uygun: ' + ok.slice(0, 5).join(', ') + '.' : p.facts.slice(0, 3).join(' · ');
  }

  function rows(list) {
    const d = document.createElement('div'); d.className = 'ak__prods';
    d.innerHTML = list.map((p, i) => `<a class="ak__pr" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="ak__img">${root.Ui.art(p)}<span class="ak__rank">${i + 1}</span></span>
        <span class="ak__name">${esc(p.name)}</span>
        <span class="ak__why">${esc(whyText(p))}</span>
        <span class="ak__price">${p.was ? `<s>${price(p.was)}</s> ` : ''}${price(p.price)}</span></a>`).join('');
    return d;
  }

  async function results() {
    if (!S.cat) return;
    const list = topList();
    const a = State.getAnswers(S.cat || null);
    const keys = root.Match.keysFor(S.cat).filter(k => a[k]);
    const preset = new URLSearchParams({ cat: S.cat, ...Object.fromEntries(keys.map(k => [k, a[k]])) });
    await bot(async bb => {
      await say(bb, list.length ? `${list.length} ${S.brand ? S.brand + ' ' : ''}${CAT_WORD(S.cat)} içinden${S.budget ? ' (' + under(S.budget) + ')' : ''} ilk ${Math.min(3, list.length)} önerim:` : 'Hepsini karşılayan yok; en yakınlar bunlar:');
      bb.append(rows(list.slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = `Tüm ${CAT_WORD(S.cat)}, sana göre sıralı`;
      bb.append(more);
    });
    const gap = missing().map(Q).filter(q => answersFor(q).length > 1);
    setQR([gap[0] ? QR.narrow + gap[0].short.toLocaleLowerCase('tr') : QR.cheaper, QR.cheaper, QR.over].filter((v, i, arr) => arr.indexOf(v) === i));
  }

  async function nextFor(q) {
    await bot(async bb => {
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<b>${esc(q.title)}</b><div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}">${esc(x.title)}</button>`).join('')}</div>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
        State.setAnswer(q.key, MULTI(q.key) ? [State.getAnswers(S.cat || null)[q.key], b.dataset.v].filter(Boolean).join(',') : b.dataset.v, 'search', S.cat || null); S.said.push(q.key); renderChips();
        queue(async () => { me(b.textContent.trim()); await results(); });
      });
      bb.append(d);
    });
  }

  root.AskTkn = { open, read };
})(window);
