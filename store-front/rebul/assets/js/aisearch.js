/* Atelier Rebul'e Sor: Poltio AI search, the store's search box turned into a short conversation.
   A rule-based Turkish reader (from the ai-search/rebul demo) stands in for the LLM intent layer, and Match/Profile do the
   recommending, as in production, where the LLM never chooses the products. */
(function (root) {
  const { esc, price } = root.Ui;
  const C = () => root.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';
  const low = s => String(s).toLocaleLowerCase('tr-TR');

  const EXAMPLES = [
    'Otel lobisi gibi kokan, iz bırakan bir parfüm',
    'Anneme doğum günü hediyesi, çiçeksi bir parfüm',
    'Evim için sıcak, baharatlı bir koku',
    'Denizden yeni çıkmış gibi ferah bir koku',
    'Babama 5.000 TL altı hediye seti',
    'Yaz için tropikal bir saç ve vücut misti',
  ];
  const CAT_WORD = { parfum: 'parfüm', ev: 'ev kokusu', mist: 'saç ve vücut misti', hediye: 'hediye seti' };

  /* ---------- Reading the shopper's words (stands in for the LLM) ---------- */
  // Patterns from the ai-search demo, keyed to the profile's questions; "type" picks the department.
  const RX = {
    'type:hediye': /hediye seti|\bset\b|\bseti\b/, 'type:mist': /mist|saç|vücut sprey/, 'type:ev': /ev koku|ev için|evim|oda koku|\bmum|çubuklu|ortam koku|ev parfüm|salon|yatak odası/,
    'type:parfum': /parfüm|parfum|\bedp\b|\bedt\b|extrait/,
    'who:gift': /hediye|başkası|annem|babam|eşim|eşime|kocam|karım|sevgilim|arkadaşım|doğum gün|abim|ablam|kardeşim|yıldönüm|yılbaşı/, 'who:self': /kendim|kendime|bana\b/,
    'g:m': /erkek|babam|abim|kocam|beyefendi|\bbay\b/, 'g:w': /kadın|annem|ablam|karım|kız arkadaş|hanım|bayan/,
    'fam:woody': /odunsu|sedir|\boud|ağaç/, 'fam:floral': /çiçek|\bgül\b|yasemin|zambak|nergis/, 'fam:spicy': /baharat|tarçın|biber|karanfil/,
    'fam:fruity': /meyve|armut|şeftali|elma|çilek|kiraz|erik/, 'fam:citrus': /turunç|narenciye|limon|mandalin|bergamot|portakal|greyfurt/,
    'char:soft': /pudra|nazik|yumuşak|\bsoft|romantik/, 'char:clean': /sabun|temiz|ferah|fresh|risksiz|deniz/, 'char:warm': /sıcak|sarıcı|vanilya/,
    'char:deep': /derin|sofistike|karakterli|gizemli/, 'char:bold': /güçlü|iddialı|etkileyici|yoğun/,
    'yay:skin': /tenime yakın|ten uyumlu|tende kalsın|belli belirsiz|hafif/, 'yay:mid': /çok öne çıkmasın|abartılı olmasın|(?:güçlü|ağır|yoğun|keskin|baskın) (?:olmayan|olmasın|değil)/, 'yay:loud': /ortamda fark|herkes fark|iz bırak/,
    'kal:long': /kalıcı|uzun süre|bütün gün|tüm gün/, 'kal:light': /tazele/,
    'summer:tropical': /tropikal|gurme|hindistan|coco|fıstık|guava/, 'summer:fruity': /yaz.{0,20}meyve/,
    'style:classic': /klasik|risksiz/, 'style:bold': /iddialı hediye|etkileyici hediye/,
    'use:both': /gündüz.{0,12}gece|her zaman/, 'use:night': /akşam|gece|davet|düğün|özel gün/, 'use:day': /günlük|ofis|iş için|her gün/,
  };
  const NOT = /^[a-zçğıöşü]*\s*(olmasın|olmayan|değil|hariç|dışında|istemiyorum|istemem|sevmem|sevmiyor)/;

  // Atelier Rebul's free-text profiles (phrases.js): a query that reads like one of a scent's phrases picks that scent.
  const fold = s => low(s).replace(/[’']/g, '').replace(/[çğıöşü]/g, c => 'cgiosu'['çğıöşü'.indexOf(c)]).replace(/[^a-z0-9]+/g, ' ').trim();
  const NEG = /^(olmasin|olmayan|degil|istemiyorum|istemem|sevmem|sevmiyorum|haric|disinda)$/;
  const clean = raw => low(raw).split(/[,.;!?]/).flatMap(c => fold(c).split(/ (?:ama|ve|fakat) /)).filter(c => !c.split(' ').some(w => NEG.test(w))).join(' ');
  const STOP = new Set('bir gibi olsun ama ve icin ile cok biraz daha en bu o koku kokusu kokulu koksun parfum parfumu edp eau de ariyorum istiyorum olan bana beni benim hediye hediyesi seti set ml erkek kadin'.split(' '));
  const words = f => f.split(' ').filter(w => w.length > 1 && !/^\d+$/.test(w) && !STOP.has(w));
  const same = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));
  const item = t => { const f = clean(t); return { t, f, w: words(f) }; };
  const PROF = (root.PROFILES || []).map(pr => ({ ...pr, list: [...pr.phrases, ...(pr.extra || [])].map(item) }));
  // ponytail: word overlap with light stemming, not embeddings; the live product puts a semantic match here.
  function vibe(raw) {
    const fq = ` ${clean(raw)} `, q = words(fq.trim());
    if (!q.length) return null;
    const sc = PROF.map(pr => {
      const hits = pr.list.map(x => {
        if (!x.w.length) return null;
        const m = x.w.filter(w => q.some(v => same(w, v))).length;
        const exact = fq.includes(` ${x.f} `), full = exact || m === x.w.length;
        const s = full ? x.w.length + 1 : x.w.length > 1 ? m * 0.6 : 0;
        return s ? { s, t: x.t, full, exact: exact ? x.f.length : 0 } : null;
      }).filter(Boolean).sort((a, b) => b.s - a.s);
      return { pr, hits, s: hits.reduce((a, h) => a + h.s, 0), full: hits.some(h => h.full), exact: Math.max(0, ...hits.map(h => h.exact)) };
    });
    // A phrase typed as written decides, the longest one; otherwise a clear lead with at least one whole phrase behind it.
    const [x1, x2] = [...sc].sort((a, b) => b.exact - a.exact), [a, b] = [...sc].sort((a, b) => b.s - a.s);
    const win = x1 && x1.exact > (x2 ? x2.exact : 0) ? x1 : a && a.full && a.s >= 2 * (b ? b.s : 0) ? a : null;
    // Quote the phrase only if the shopper actually typed it (cleaning can reduce "ferah ama kolonya gibi olmasın" to "ferah").
    const typed = win && win.hits.find(h => ` ${fold(raw)} `.includes(` ${fold(h.t)} `));
    return win ? { name: win.pr.name, blurb: win.pr.blurb, rx: win.pr.line, hit: typed && typed.t } : null;
  }

  // A scent line named outright ("Bisous", "Oud Royal"); note words that are also line names don't count.
  const NOTE_WORDS = new Set(['amber', 'wood', 'mandalina']);
  function namedLine(raw) {
    const q = ` ${fold(raw)} `;
    const lines = [...new Set(C().products.map(p => p.line))].filter(l => fold(l).length >= 4 && !NOTE_WORDS.has(fold(l)));
    return lines.filter(l => q.includes(` ${fold(l)} `)).sort((x, y) => y.length - x.length)[0] || null;
  }

  function read(raw) {
    const t = ' ' + low(raw).replace(/[’']/g, '') + ' ';
    const a = {}; let cat = null, budget = null, exclFam = null;
    Object.entries(RX).forEach(([key, rx]) => {
      const [k, v] = key.split(':'), m = rx.exec(t);
      if (!m) return;
      if (k === 'type') { if (!cat) cat = v; return; }
      // "güçlü olmayan", "çiçeksi olmasın": a negated word never counts as asked for; for a family it excludes it.
      if (NOT.test(t.slice(m.index + m[0].length).trimStart())) { if (k === 'fam') exclFam = v; return; }
      if (!a[k]) a[k] = v;
    });
    const bin = t.match(/(?<![a-z\d])(\d+(?:[.,]\d)?)\s*bin/);
    const num = t.match(/(?<![a-z\d.])(\d{1,3}(?:\.\d{3})+|\d{3,6})(?![\d.])\s*(?:tl|₺|lira)?\s*(?:[a-zı]{0,4}\s*)?(altı|altında|kadar|tl|₺|lira)/);
    if (bin) budget = Math.round(parseFloat(bin[1].replace(',', '.')) * 1000);
    else if (num) budget = +num[1].replace(/\./g, '');
    else if (/ucuz|uygun fiyat|ekonomik|bütçe dostu|hesaplı/.test(t)) budget = 2500;
    const size = (t.match(/(?<!\d)(10|12|50|100|125)\s*ml/) || [])[1] || null;
    if (cat === 'hediye') a.who = 'gift';
    const form = /extrait|artisanal/.test(fold(raw)) ? 'Extrait de Parfum' : null;
    return { a, cat, budget, exclFam, size, vibe: vibe(raw), line: namedLine(raw), form };
  }

  /* ---------- Panel ---------- */
  let el, thread, S;
  const fresh = () => ({ cat: null, budget: null, exclFam: null, size: null, asked: 0, skipped: [], current: null, told: false, said: [], n: null, acct: false });
  const MAX_Q = 4; // guided, but never an interrogation

  function build() {
    el = document.createElement('div');
    el.className = 'ak';
    el.hidden = true;
    el.innerHTML = `<div class="ak__backdrop" data-ak-close></div>
      <section class="ak__panel" role="dialog" aria-modal="true" aria-labelledby="ak-title">
        <header class="ak__head">${MARK}<div><b id="ak-title">Atelier Rebul'e Sor</b><small>Yapay zekâ ile arama · Poltio</small></div>
          <button type="button" class="ak__classic" data-ak-classic>Klasik arama</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="Kapat">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>Anladığım</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">Atelier Rebul'e ne aradığınızı yazın</label>
            <input id="ak-input" placeholder="Bir detay ekleyin… “5.000 TL altı”, “çiçeksi olmasın”, “kalıcı olsun”"><button aria-label="Gönder">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">Atelier Rebul ürünlerinden yapay zekâ destekli öneriler. Satın almadan önce ürün bilgilerini kontrol edin. Konsept demo: Poltio.</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'parfum'); }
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
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden && !document.querySelector('dialog[open]')) close(); });
    State.onChange(() => el.querySelectorAll('.ak__acct').forEach(x => x.replaceWith(acctCard()))); // flips to "saved" after sign-up
  }

  /* mode 'drop': under the header search field; 'side': drawer from the right. */
  function open(query, mode = 'side') {
    if (!el) build();
    if (el.hidden) { S = fresh(); thread.innerHTML = ''; renderChips(); setQR([]); }
    el.classList.toggle('ak--drop', mode === 'drop');
    el.classList.toggle('ak--side', mode !== 'drop');
    const bar = document.querySelector('[data-ak-form]');
    if (mode === 'drop' && bar) el.style.setProperty('--ak-top', Math.max(8, bar.closest('header').getBoundingClientRect().bottom + 8) + 'px');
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

  const Q = k => C().questions.find(q => q.key === k);
  const famTitle = v => Q('fam').answers.find(x => x.key === v).title;
  const label = (k, v) => k === 'budget' ? `${price(v).replace(',00', '')} altı` : k === 'excl' ? `${famTitle(v)} olmasın` : k === 'size' ? `${v} ml` : k === 'who' ? (v === 'gift' ? 'Hediye' : 'Kendime') : root.Match.label(k, v);

  // keysFor follows the gift / self path (data/catalog.js sync), so a gift shopper isn't asked about their own skin.
  const relevantKeys = () => S.cat ? ['who', ...root.Match.keysFor(S.cat)] : ['who', 'g', 'fam', 'char'];
  function renderChips() {
    const a = State.getAnswers();
    const keys = relevantKeys().filter(k => a[k] && a[k] !== 'any');
    const list = [...(S.cat ? [{ k: 'cat', l: C().categories.find(c => c.key === S.cat).title }] : []), ...keys.map(k => ({ k, l: label(k, a[k]) })),
      ...(S.exclFam ? [{ k: 'excl', l: label('excl', S.exclFam) }] : []), ...(S.size ? [{ k: 'size', l: label('size', S.size) }] : []), ...(S.budget ? [{ k: 'budget', l: label('budget', S.budget) }] : [])];
    const bar = $('.ak__understood', el);
    bar.hidden = !list.length;
    $('.ak__chips', el).innerHTML = list.map(c => c.k === 'cat' ? `<span class="ak__chip ak__chip--cat">${esc(c.l)}</span>` : `<button type="button" class="ak__chip" data-ak-chip="${c.k}" aria-label="${esc(c.l)} kaldır">${esc(c.l)} <span aria-hidden="true">×</span></button>`).join('');
  }

  function removeChip(k) {
    if (k === 'budget') S.budget = null; else if (k === 'excl') S.exclFam = null; else if (k === 'size') S.size = null; else State.clearAnswer(k);
    renderChips();
    queue(async () => { await bot(bb => say(bb, 'Kaldırdım. Şimdi size uyanlar:')); await results(); });
  }

  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };

  function greet() {
    queue(() => bot(async bb => {
      await say(bb, 'Aradığınızı kendi cümlelerinizle anlatın: kimin için, sevdiğiniz notalar, bir an, bir yer ya da bütçe. Atelier Rebul kokuları arasından sizin için seçeyim.');
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const lower = low(text);
      const refine = /^Netleştir: (.+)$/.exec(text);
      const rq = refine && S.cat && missing().map(Q).find(x => low(x.short) === refine[1]);
      if (rq) return nextFor(rq);
      if (text === 'Benzer seçenekler') return results();
      if (text === 'Soruyu atla') { if (S.current) S.skipped.push(S.current); return next(); }
      if (/^(baştan başla|sıfırla|yeni arama)/.test(lower)) { S = fresh(); renderChips(); return bot(bb => say(bb, 'Baştan başlayalım. Ne arıyorsunuz?')); }
      if (/^(sonuçları göster|hemen göster)/.test(lower)) return results();
      if (/daha uygun|daha ucuz/.test(lower) && S.cat && !/\d/.test(lower)) { const top = topList(); S.budget = Math.max(500, Math.floor(((top[0] ? top[0].price : 3000) - 1) / 100) * 100); renderChips(); return results(); }
      const r = read(text);
      if (r.cat) S.cat = r.cat;
      if (r.budget) S.budget = r.budget;
      if (r.exclFam) S.exclFam = r.exclFam;
      if (r.size) S.size = r.size;
      const learned = Object.entries(r.a).map(([k, v]) => [S.cat === 'ev' && { fam: 'efam', char: 'echar' }[k] || k, v]).filter(([k]) => Q(k)); // the home has its own profile
      learned.forEach(([k, v]) => { State.setAnswer(k, v, 'search'); S.said.push(k); }); // every search adds to the profile
      renderChips();

      // A described or named scent leads: show that line, the form the shopper asked for first.
      const line = r.vibe || (r.line && { name: r.line }) || (r.form && { name: r.form });
      if (line) {
        const all = C().products.filter(p => r.vibe ? r.vibe.rx.test(p.name) : r.line ? p.line === r.line : p.form === r.form);
        const pool = (S.cat && all.some(p => p.category === S.cat) ? all.filter(p => p.category === S.cat) : all).filter(p => !S.budget || p.price <= S.budget);
        const sized = S.size ? pool.filter(p => new RegExp(`(?<!\\d)${S.size} ?ml`, 'i').test(p.name)) : [];
        const list = (sized.length ? sized : pool).slice().sort((x, y) => x.mini - y.mini || (y.form === 'Eau de Parfum') - (x.form === 'Eau de Parfum') || y.pop - x.pop);
        if (list.length) {
          if (!S.cat) S.cat = list[0].category;
          renderChips();
          await bot(async bb => {
            await say(bb, r.vibe ? `${r.vibe.hit ? `“${r.vibe.hit}” dediniz: bu` : 'Tarif ettiğiniz koku'}, ${r.vibe.name} kokusu. ${r.vibe.blurb}` : `${line.name}: işte burada.${learned.length ? ' Söylediklerinizi profilinize de ekledim.' : ''}`);
            bb.append(rows(list.slice(0, 3), true));
            const forms = [...new Set(all.map(p => p.form).filter(Boolean))];
            if (forms.length > 1) { const s = document.createElement('p'); s.className = 'ak__say ak__say--note'; s.textContent = `${line.name} kokusu ${forms.length} formda: ${forms.join(', ').toLocaleLowerCase('tr-TR')}. Ürün sayfasında hepsini görebilirsiniz.`; bb.append(s); }
          });
          setQR(['Benzer seçenekler', 'Daha uygun bir şey', 'Baştan başla']);
          return;
        }
      }
      if (!S.cat) {
        await bot(async bb => {
          await say(bb, learned.length ? `Anladım: ${learned.map(([k, v]) => label(k, v).toLocaleLowerCase('tr-TR')).join(', ')}. Ne arıyorsunuz?` : 'Memnuniyetle. Ne arıyorsunuz?');
          bb.append(catCard());
        });
        setQR(['Baştan başla']);
        return;
      }
      const got = learned.filter(([k, v]) => relevantKeys().includes(k) && v !== 'any').map(([k, v]) => label(k, v).toLocaleLowerCase('tr-TR'))
        .concat(r.budget ? [label('budget', S.budget)] : [], r.exclFam ? [label('excl', r.exclFam).toLocaleLowerCase('tr-TR')] : []);
      if (got.length) await bot(bb => say(bb, `Anladım: ${CAT_WORD[S.cat]}, ${got.join(', ')}.`));
      await next();
    });
  }

  function catCard() {
    const d = document.createElement('div'); d.className = 'ak__card';
    d.innerHTML = `<div class="ak__ans">${Profile.navCategories(State.getAnswers()).map(c => `<button type="button" data-cat="${c.key}">${esc(c.title)}</button>`).join('')}</div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; S.cat = b.dataset.cat; renderChips(); queue(async () => { me(b.textContent); await next(); }); });
    return d;
  }

  const missing = () => { const a = State.getAnswers(); return relevantKeys().filter(k => !a[k] && !S.skipped.includes(k)); };
  const fitCount = () => { const a = State.getAnswers(); return topList().filter(p => root.Match.tier(p, a) === 'great').length; };

  /* Guided: ask what's still unknown for this department (up to MAX_Q), one question at a time, showing how the shortlist
     narrows. Profile answers are never asked again. */
  async function next() {
    const gap = missing();
    if (!gap.length || S.asked >= MAX_Q) { S.current = null; return results(); }
    const q = Q(gap[0]);
    const total = Math.min(S.asked + gap.length, MAX_Q);
    S.asked++; S.current = q.key;
    const a = State.getAnswers();
    const fromProfile = !S.told && relevantKeys().filter(k => a[k] && a[k] !== 'any' && !S.said.includes(k)).map(k => label(k, a[k]).toLocaleLowerCase('tr-TR'));
    S.told = true;
    const n = fitCount(), all = topList().length, prev = S.n; S.n = n;
    await bot(async bb => {
      if (fromProfile && fromProfile.length) await say(bb, `Profilinizden biliyorum: ${fromProfile.join(', ')}. Tekrar sormayacağım.`);
      const lead = S.asked === 1 ? (n ? `${all} ${CAT_WORD[S.cat]} arasından ${n} tanesi şimdiden size uyuyor.` : `${all} ${CAT_WORD[S.cat]} arasından seçeceğim.`) + ` ${total > 1 ? `${total} kısa soruyla` : 'Tek bir soruyla'} daraltalım:`
        : n && n < prev ? `${n} seçeneğe indi. Sıradaki:` : 'Anladım. Sıradaki:';
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>Soru ${S.asked} / ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b><div class="ak__ans">${q.answers.map(x => `<button type="button" data-v="${x.key}">${x.visual ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}</div><small>ya da aşağıya kendi cevabınızı yazın</small>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => { x.disabled = true; });
        State.setAnswer(q.key, b.dataset.v, 'search'); S.said.push(q.key); renderChips();
        queue(async () => { me(b.textContent.trim()); await next(); });
      });
      bb.append(d);
    });
    setQR(['Soruyu atla', 'Sonuçları göster', 'Baştan başla']);
  }

  function topList() {
    const a = State.getAnswers();
    let pool = Profile.visibleIn(S.cat, a, State.getShowAll()).products;
    if (S.exclFam) pool = pool.filter(p => !p.tags.fam.includes(S.exclFam));
    if (S.size) { const fit = pool.filter(p => new RegExp(`(?<!\\d)${S.size} ?ml`, 'i').test(p.name)); if (fit.length) pool = fit; }
    if (S.budget) { const fit = pool.filter(p => p.price <= S.budget); if (fit.length) pool = fit; }
    return root.Match.rank(pool, a, S.cat);
  }

  function whyText(p) {
    const a = State.getAnswers();
    const ok = root.Match.reasons(p, a).filter(r => r.ok && a[r.key] !== 'any').map(r => r.label.toLocaleLowerCase('tr-TR'));
    if (S.budget && p.price <= S.budget) ok.push(label('budget', S.budget));
    if (p.was) ok.push(`%${Math.round((1 - p.price / p.was) * 100)} indirimli`);
    return ok.length ? 'Size uygun: ' + ok.slice(0, 4).join(', ') : '';
  }

  /* Picks render as the store's own product cards, so the AI search looks like Atelier Rebul, not a chat widget. */
  function rows(list, exact) {
    const d = document.createElement('div'); d.className = 'ak__prods';
    const a = State.getAnswers();
    d.innerHTML = list.map((p, i) => root.Ui.card(p, a, exact ? { badge: i ? '' : 'Tam aradığınız' } : { why: whyText(p), badge: i ? `Seçim ${i + 1}` : 'İlk seçimim' })).join('');
    return d;
  }

  /* After the first picks: ask the shopper to keep them. Signed in → a quiet confirmation instead. */
  function acctCard() {
    const acc = State.getAccount();
    const d = document.createElement('div'); d.className = 'ak__acct' + (acc ? ' is-saved' : '');
    d.innerHTML = acc
      ? `<p>${root.Ui.ICON.check}<span>Atelier Rebul hesabınıza kaydedildi, ${esc(acc.name)}. Bu seçimler bir dahaki ziyaretinizde de burada.</span></p>`
      : `<div><b>Bu seçimleri ve koku profilinizi saklayın</b><p>Üye olun; yanıtlarınız ve seçimleriniz her cihazda ve mağazalarımızda sizinle olsun.</p></div>
        <button type="button" class="btn" data-open="account">Üye ol</button>`;
    return d;
  }

  async function results() {
    if (!S.cat) return;
    const list = topList();
    const a = State.getAnswers();
    const keys = root.Match.keysFor(S.cat).filter(k => a[k]);
    const preset = new URLSearchParams({ cat: S.cat, ...Object.fromEntries(keys.map(k => [k, a[k]])) });
    await bot(async bb => {
      await say(bb, list.length ? `${list.length} ${CAT_WORD[S.cat]} seçeneği arasından ilk ${Math.min(3, list.length)} seçimim${S.budget ? ` (${label('budget', S.budget)})` : ''}:` : 'Hepsine uyan bir ürün yok; en yakınları şunlar:');
      bb.append(rows(list.slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = `Tüm ${C().categories.find(c => c.key === S.cat).plural.toLocaleLowerCase('tr-TR')}, size göre sıralı`;
      bb.append(more);
      if (!S.acct) { S.acct = true; bb.append(acctCard()); }
    });
    const gap = missing().map(Q);
    setQR([gap[0] ? `Netleştir: ${low(gap[0].short)}` : 'Daha uygun bir şey', 'Daha uygun bir şey', 'Baştan başla'].filter((v, i, arr) => arr.indexOf(v) === i));
  }

  async function nextFor(q) {
    await bot(async bb => {
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<b>${esc(q.title)}</b><div class="ak__ans">${q.answers.map(x => `<button type="button" data-v="${x.key}">${x.visual ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}</div>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => { x.disabled = true; });
        State.setAnswer(q.key, b.dataset.v, 'search'); renderChips();
        queue(async () => { me(b.textContent.trim()); await results(); });
      });
      bb.append(d);
    });
  }

  root.AskRebul = { open, read };
})(window);
