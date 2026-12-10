// Poltio AI Search on Rebul's "Tüm Ürünler" listing. Everything runs in the browser: read() stands in for the LLM intent layer,
// rank() for the recommendation algorithm, and the chat lines for LLM explanations. Search opens "Rebul'e Sor", a chat in a
// dropdown that works like Ask Atasun / Ask Desigual: it asks what is still missing (up to four questions, flow.js), then
// shows its top picks while the listing re-ranks.
(() => {
  const P = window.PRODUCTS;
  const FLOW = window.FLOW;
  const MARK = '../assets/poltio-mark.png';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tl = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' TL';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = (p) => window.IMG_BASE + p.img;
  const url = (p) => 'https://www.rebul.com/' + p.slug;
  const low = (s) => s.toLocaleLowerCase('tr-TR');

  // ---------- Vocabulary ----------
  const G = { w: 'Kadın', m: 'Erkek', u: 'Unisex' };
  const TYPE = { kolonya: 'Kolonya', parfum: 'Parfüm', deo: 'Deodorant', bath: 'Duş jeli & sabun', oda: 'Oda kokusu', set: 'Hediye seti' };
  const TYPE1 = { kolonya: 'Kolonya', parfum: 'Parfüm', deo: 'Deodorant', dus: 'Duş jeli', sabun: 'Sıvı sabun', oda: 'Oda kokusu', set: 'Set' };
  const FAM = { citrus: 'Narenciye', aquatic: 'Deniz & su', floral: 'Çiçeksi', fruity: 'Meyveli', green: 'Doğa & yeşil', woody: 'Baharatlı & odunsu' };
  const TYPE_RX = { set: /hediye|\bset/, parfum: /parfüm|\bedp\b|\bedt\b/, deo: /deodorant|\bdeo\b/, bath: /duş|sabun|banyo/, oda: /oda koku|ev koku|çubuklu|odam/, kolonya: /kolonya|\bedc\b/ };
  const FAM_RX = {
    citrus: /narenciye|turunç|limon|mandalin|bergamot|portakal|citrus|greyfurt/, aquatic: /deniz|okyanus|\bsu notal|serin|buz gibi|aqua|marin/,
    floral: /çiçek|\bgül\b|yasemin|manolya|şakayık|müge|zambak/, fruity: /meyve|tatlı|çilek|vanilya|ananas|şeker/,
    green: /\bçam|orman|doğa|yeşil çay|lavanta|bitkisel/, woody: /baharat|odunsu|sandal|\bmisk|sert bir|karizmatik|maskülen|ağır bir|kışlık/,
  };
  const LINES = [...new Set(P.map((p) => low(p.line)))].filter((l) => !/^kolonya |^karma$/.test(l)).sort((a, b) => b.length - a.length);
  const NOT = /^[a-zçğıöşü]*\s*(olmasın|olmayan|değil|hariç|dışında|istemiyorum|istemem|sevmem|sevmiyorum)/;

  function read(raw) {
    const t = ' ' + low(raw).replace(/[’']/g, '') + ' ';
    const s = { type: null, g: null, fams: [], exclFams: [], line: null, size: null, budget: null, skip: [] };
    const bin = t.match(/(?<![a-z\d])(\d+(?:[.,]\d)?)\s*bin/);
    const num = t.match(/(?<![a-z\d.])(\d{1,3}(?:\.\d{3})+|\d{2,5})(?![\d.])\s*(?:tl|₺|lira)?\s*(?:[a-zı]{0,4}\s*)?(altı|altında|kadar|tl|₺|lira)/);
    if (bin) s.budget = Math.round(parseFloat(bin[1].replace(',', '.')) * 1000);
    else if (num) s.budget = +num[1].replace(/\./g, '');
    else if (/ucuz|uygun fiyat|ekonomik|bütçe dostu|hesaplı/.test(t)) s.budget = 150;
    // "hediye" means a gift set only when no product type is named ("babama hediye kolonya" is a cologne).
    s.type = Object.keys(TYPE_RX).find((k) => k !== 'set' && TYPE_RX[k].test(t)) || (TYPE_RX.set.test(t) ? 'set' : null);
    if (/unisex|ikimiz|herkes/.test(t)) s.g = 'u';
    else if (/erkek|babam|abim|beyefendi|\bbay\b/.test(t)) s.g = 'm';
    else if (/kadın|bayan|annem|hanım|ablam|kız arkadaş/.test(t)) s.g = 'w';
    const sz = t.match(/(\d{2,3})\s*ml/);
    if (sz) s.size = +sz[1];
    else if (/çanta|küçük|taşına|cep|seyahat/.test(t)) s.size = 50;
    else if (/büyük|ekonomik boy|ev için/.test(t)) s.size = 250;
    if (/ferah/.test(t) && !Object.values(FAM_RX).some((rx) => rx.test(t))) s.fams.push('citrus', 'aquatic');
    Object.entries(FAM_RX).forEach(([k, rx]) => {
      const m = rx.exec(t);
      if (!m) return;
      (NOT.test(t.slice(m.index + m[0].length).trimStart()) ? s.exclFams : s.fams).push(k);
    });
    s.line = LINES.find((l) => new RegExp(`(^|[^a-zçğöşü])${l}([^a-zçğöşü]|$)`).test(t)) || null;
    return s;
  }

  // ---------- Ranking (stands in for the recommendation algorithm) ----------
  const ofType = (p, k) => FLOW.types[k].includes(p.type);
  function rank(s, relax = false) {
    return P.map((p, i) => {
      let sc = 1; const why = [];
      const hard = (ok) => { if (!ok && !relax) return true; if (!ok) sc -= 4; return false; };
      if (s.exclFams.some((f) => p.fam.includes(f))) return null;
      if (s.budget && p.price > s.budget) return null;
      if (s.g && !(p.g === s.g || p.g === 'u' || (s.g === 'u' && relax))) return null;
      if (s.type) { if (hard(ofType(p, s.type))) return null; if (ofType(p, s.type)) sc += 4; }
      if (s.line) { if (hard(low(p.line) === s.line)) return null; if (low(p.line) === s.line) { sc += 6; why.push(p.line); } }
      if (s.fams.length) { const f = s.fams.find((x) => p.fam.includes(x)); if (hard(f)) return null; if (f) { sc += 4; why.push(FAM[f] + ' koku'); } }
      if (s.g && p.g === s.g) { sc += 1; why.push(G[s.g]); }
      if (s.size && p.ml) { if (p.ml === s.size) { sc += 3; why.push(p.ml + ' ml'); } else sc -= Math.min(2, Math.abs(Math.log(p.ml / s.size))); }
      if (s.budget) why.push(tl(s.budget) + ' altı');
      if (p.was) { sc += 0.5; why.push(`%${Math.round((1 - p.price / p.was) * 100)} indirim`); }
      if (!s.type && p.type === 'set' && p.price > 1500) sc -= 1; // the 54-bottle display stand is for shops
      return { p, sc, why, i };
    }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.i - b.i);
  }

  // The next unanswered question, in the flow's order. A room scent is for no one in particular, and a named scent line
  // answers the scent question (but not the product type: Magnolia is a cologne, a deodorant and a soap).
  const answered = {
    type: (s) => s.type, g: (s) => s.g || s.type === 'oda', fam: (s) => s.fams.length || s.exclFams.length || s.line, budget: (s) => s.budget,
  };
  const pending = (s) => FLOW.questions.filter((q) => !answered[q.key](s) && !s.skip.includes(q.key));
  const nextQuestion = (s) => pending(s)[0] || null;

  function chips(s) {
    const c = [];
    if (s.type) c.push(['type', TYPE[s.type]]);
    if (s.g) c.push(['g', G[s.g]]);
    if (s.line) c.push(['line', P.find((p) => low(p.line) === s.line).line]);
    s.fams.forEach((k) => c.push(['fam:' + k, FAM[k]]));
    s.exclFams.forEach((k) => c.push(['excl:' + k, FAM[k] + ' olmasın']));
    if (s.size) c.push(['size', s.size + ' ml']);
    if (s.budget) c.push(['budget', '≤ ' + tl(s.budget)]);
    return c;
  }
  function apply(s, key, on) {
    const [k, v] = key.split(':');
    if (k === 'fam' || k === 'excl' || k === 'skip') {
      const arr = { fam: 'fams', excl: 'exclFams', skip: 'skip' }[k];
      s[arr] = on ? [...new Set([...s[arr], v])] : s[arr].filter((x) => x !== v);
      if (k === 'excl' && on) s.fams = s.fams.filter((x) => x !== v);
    } else s[k] = on ? (k === 'budget' ? +v : v) : null;
  }

  // ---------- Page ----------
  const SPARK = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/><path d="M19 15l.9 2.4 2.4.9-2.4.9L19 21.6l-.9-2.4-2.4-.9 2.4-.9z"/></svg>';
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="7"/><path d="M20 20l-4.5-4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 7h14l-1 14H6z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>',
  };
  const EXAMPLES = ['Babama hediye, ferah bir kolonya, 300 TL altı', 'Çiçeksi bir kadın parfümü', 'Deniz kokulu erkek deodorantı', 'Çanta boy lavanta kolonya', 'Salona rahatlatıcı bir oda kokusu'];
  const MAX_Q = 4; // guided, but never an interrogation
  const FILTERS = ['Kategori', 'Cinsiyet', 'Koku', 'Hacim', 'Fiyat Aralığı'];

  document.body.innerHTML = `
    <div class="demo-bar"><img src="${MARK}" alt=""> Poltio AI Search demosu · <b>Rebul</b> tüm ürünler listesi · <a href="../">Tüm demolar</a></div>
    <div class="rb-promo">1895'TEN BERİ KOLONYA GELENEĞİ</div>
    <header class="rb-head">
      <a class="rb-logo" href="./">REBUL</a>
      <nav class="rb-nav"><a>KOLONYALAR</a><a>PARFÜMLER</a><a>DEODORANT</a><a class="l">DUŞ JELLERİ</a><a class="l">SIVI SABUN</a><a class="l">ODA KOKUSU</a><a>HEDİYE SETLERİ</a><a class="on">TÜM ÜRÜNLER</a></nav>
      <button type="button" class="rb-search" id="open-search"><b>Ara</b>${ICON.search}</button>
      <div class="rb-icons">${ICON.user}${ICON.heart}${ICON.bag}</div>
    </header>
    <div class="sp-sheet" id="sheet" hidden>
      <div class="sp-in">
        <form class="sp-form" id="sp-form" autocomplete="off" role="search">
          <button type="button" class="ai-pill on" id="ai-pill" aria-pressed="true">${SPARK}AI</button>
          <input id="sp-q" type="search" enterkeyhint="search" aria-label="Ara">
          <button type="button" class="sp-close" id="sp-close" aria-label="Kapat">×</button>
        </form>
        <p class="sp-h" id="classic" hidden>Listede aramak için Enter'a bas</p>
        <section class="ak" id="ak" aria-labelledby="ak-title">
          <header class="ak-head"><img src="${MARK}" alt=""><div><b id="ak-title">Rebul'e Sor</b><small>Yapay zekâ ile arama · Poltio</small></div>
            <button type="button" class="ak-classic" data-classic>Klasik arama</button></header>
          <div class="ak-und" id="ak-und" hidden><span class="ai-l">Anladığım</span><div class="chips" id="ak-chips"></div></div>
          <div class="ak-thread" id="ak-thread" aria-live="polite"></div>
          <footer class="ak-foot"><div class="ak-qr" id="ak-qr"></div>
            <form class="ak-form" id="ak-form" autocomplete="off"><input id="ak-input" aria-label="Rebul'e ne aradığını yaz" placeholder="Bir detay ekle… “300 TL altı”, “çiçeksi olmasın”, “250 ml”"><button aria-label="Gönder">${ICON.search}</button></form>
            <p class="ak-legal">Rebul ürünlerinden yapay zekâ destekli öneriler. Satın almadan önce ürün detaylarını kontrol et. Poltio konsept demosu.</p></footer>
        </section>
      </div>
    </div>
    <div class="sp-dim" id="dim" hidden></div>
    <main class="rb-main">
      <p class="rb-crumb">Anasayfa / <b>Tüm Ürünler</b></p>
      <div class="rb-title"><h1>Tüm Ürünler</h1><span id="count"></span></div>
      <button type="button" class="ask" id="ask">${SPARK}<span>Yapay zekâya sor: “${EXAMPLES[0]}”</span><b>Dene</b></button>
      <div class="rb-bar">${FILTERS.map((f) => `<span>${f}</span>`).join('')}<span class="sort">Önerilen</span></div>
      <div class="ai-bar" id="ai" hidden></div>
      <div class="grid" id="grid"></div>
    </main>
    <footer class="rb-foot">Bu sayfa bir Poltio demosudur. Ürünler, fiyatlar, koku notaları ve görseller rebul.com'dan alındı (10 Aralık 2026, stokta olan ${P.length} ürün). Koku aileleri Rebul'ün ürün açıklamalarından çıkarıldı. Arama tarayıcında çalışan basit kurallarla yapılıyor.</footer>`;

  const grid = $('#grid'), ai = $('#ai'), sheet = $('#sheet'), dim = $('#dim'), input = $('#sp-q'), thread = $('#ak-thread');
  const fresh = () => ({ s: read(''), asked: 0, current: null, n: null, last: '' });
  let AI = true, S = fresh(), chain = Promise.resolve();
  const queue = (fn) => { chain = chain.then(fn).catch((e) => console.error(e)); return chain; };
  const div = (cls, html) => Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
  const scroll = () => { thread.scrollTop = thread.scrollHeight; };
  const lower = ([k, l]) => (k === 'line' ? l : l.charAt(0).toLocaleLowerCase('tr-TR') + l.slice(1));

  const price = (p) => (p.was ? `<s>${tl(p.was)}</s> ${tl(p.price)}` : tl(p.price));
  const tile = (x, i, best) => `
    <a class="tile" href="${url(x.p)}" target="_blank" rel="noopener" style="--d:${Math.min(i, 12) * 35}ms">
      <div class="t-img"><img src="${img(x.p)}" alt="" loading="lazy">${best ? `<span class="best">${SPARK}En iyi eşleşme</span>` : ''}</div>
      <div class="t-row"><span class="t-name"><b>${esc(TYPE1[x.p.type].toLocaleUpperCase('tr-TR'))}</b>${esc(x.p.name)}</span><span class="t-price">${price(x.p)}</span></div>
      ${x.why && x.why.length ? `<p class="t-why">${SPARK}${esc(x.why.slice(0, 3).join(' · '))}</p>` : ''}
    </a>`;

  function renderAll() {
    ai.hidden = true; $('#ask').hidden = false;
    $('#count').textContent = `${P.length} ürün`;
    grid.innerHTML = P.map((p, i) => tile({ p }, i)).join('');
  }

  // Strict matches first; with fewer than three, the closest products instead.
  function matches(s) {
    const res = rank(s);
    if (res.length < 3) { const r2 = rank(s, true); if (r2.length > res.length) return { res: r2, relaxed: true }; }
    return { res, relaxed: false };
  }

  // The listing behind the dropdown follows the chat.
  function renderGrid() {
    const { res, relaxed } = matches(S.s);
    ai.hidden = false; $('#ask').hidden = true;
    ai.innerHTML = `${SPARK}<b>Yapay zekâ ile arama</b><span class="ai-q">${esc(chips(S.s).map(([, l]) => l).join(' · ') || 'Tüm ürünler')}</span>
      <button type="button" id="ai-open">Sohbeti aç</button><button type="button" class="ai-x" id="ai-x">Temizle ×</button>`;
    $('#count').textContent = `${res.length} / ${P.length} ürün`;
    grid.innerHTML = res.slice(0, 40).map((x, i) => tile(x, i, i === 0 && !relaxed)).join('') || '<p class="empty">Uyan ürün yok. Sohbetten bir detayı kaldır.</p>';
    $('#ai-x').onclick = () => { S = fresh(); renderChips(); thread.innerHTML = ''; setQR([]); renderAll(); };
    $('#ai-open').onclick = () => open();
    return { res, relaxed };
  }

  function renderClassic(q) {
    ai.hidden = true;
    const w = low(q).split(/\s+/).filter(Boolean);
    const res = P.filter((p) => w.every((x) => low([p.name, p.notes, TYPE1[p.type]].join(' ')).includes(x)));
    $('#count').textContent = `“${q}” için ${res.length} sonuç`;
    grid.innerHTML = res.map((p, i) => tile({ p }, i)).join('') || '<p class="empty">Sonuç yok. AI\'yi açıp ne aradığını kendi cümlelerinle anlat.</p>';
  }

  // A follow-up adds to what is already known; a family named again overrides its exclusion and the other way round.
  function merge(s, m) {
    ['fams', 'exclFams', 'skip'].forEach((k) => { s[k] = [...new Set([...s[k], ...m[k]])]; });
    s.fams = s.fams.filter((c) => !m.exclFams.includes(c));
    s.exclFams = s.exclFams.filter((c) => !m.fams.includes(c));
    ['type', 'g', 'line', 'size', 'budget'].forEach((k) => { if (m[k]) s[k] = m[k]; });
  }

  // ---------- Rebul'e Sor: the search box turned into a short conversation ----------
  function me(text) { thread.append(div('me', esc(text))); scroll(); }
  async function bot(fill) {
    const bb = div('bb', '<span class="dots"><i></i><i></i><i></i></span>');
    const row = div('bot', `<img src="${MARK}" alt="">`);
    row.append(bb); thread.append(row); scroll();
    await sleep(reduce ? 0 : 450);
    bb.innerHTML = '';
    await fill(bb);
    scroll();
  }
  async function say(bb, text) {
    const p = div('say', ''); bb.append(p);
    if (reduce) { p.textContent = text; return; }
    for (let i = 0; i <= text.length; i += 3) { p.textContent = text.slice(0, i); await sleep(12); }
    p.textContent = text;
  }
  const setQR = (list) => { $('#ak-qr').innerHTML = list.map((q) => `<button type="button" data-qr="${esc(q)}">${esc(q)}</button>`).join(''); };

  function renderChips() {
    const c = chips(S.s);
    $('#ak-und').hidden = !c.length;
    $('#ak-chips').innerHTML = c.map(([k, l]) => `<button type="button" class="chip" data-off="${k}" aria-label="${esc(l)} kaldır">${esc(l)}<span aria-hidden="true">×</span></button>`).join('');
  }
  function removeChip(k, l) {
    apply(S.s, k, false);
    renderChips();
    queue(async () => { await bot((bb) => say(bb, `“${l}” kaldırıldı. Şimdi uyanlar:`)); await results(); });
  }

  function greet() {
    queue(() => bot(async (bb) => {
      await say(bb, 'Ne aradığını kendi cümlelerinle anlat: kolonya mı parfüm mü, kimin için, nasıl bir koku, bütçe. Rebul ürünlerinden senin için seçeyim.');
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const t = low(text);
      const refine = /^Daralt: (.+)$/.exec(text);
      const rq = refine && pending(S.s).find((q) => q.short === refine[1]);
      if (rq) return askOne(rq);
      if (text === 'Bu soruyu atla') { if (S.current) S.s.skip.push(S.current); return next(); }
      if (/^(baştan|sıfırla|yeni arama)/.test(t)) { S = fresh(); renderChips(); renderAll(); await bot((bb) => say(bb, 'Baştan başlayalım. Ne arıyorsun?')); return setQR(EXAMPLES.slice(0, 4)); }
      if (/^sonuçları göster|^atla/.test(t)) return results();
      if (/daha (uygun|ucuz|hesaplı)/.test(t) && !/\d/.test(t)) {
        const top = matches(S.s).res[0];
        S.s.budget = Math.max(50, Math.floor((top ? top.p.price : 150) - 1));
        renderChips();
        return results();
      }
      const m = read(text);
      const before = chips(S.s).map(([, l]) => l);
      merge(S.s, m);
      const got = chips(S.s).filter(([, l]) => !before.includes(l));
      S.last = text;
      renderChips();
      if (!got.length && !m.skip.length && thread.querySelector('.qcard')) {
        await bot((bb) => say(bb, 'Bunu anlayamadım. Ürün türü, kimin için olduğu, bir koku ya da bütçe yazabilirsin; örneğin “300 TL altı”.'));
        return;
      }
      if (got.length) await bot((bb) => say(bb, `Anladım: ${got.map(lower).join(', ')}.`));
      await next();
    });
  }

  /* Guided: walk the shopper through what's still unknown (up to MAX_Q), one question at a time,
     in the flow's order, showing how the shortlist narrows. */
  async function next() {
    closeCards();
    const gap = pending(S.s);
    const n = rank(S.s).length;
    if (!gap.length || S.asked >= MAX_Q || n <= 3) { S.current = null; return results(); }
    const q = gap[0], total = Math.min(S.asked + gap.length, MAX_Q), prev = S.n;
    S.asked++; S.current = q.key; S.n = n;
    renderGrid();
    await bot(async (bb) => {
      await say(bb, S.asked === 1 ? `${P.length} üründen ${n} tanesi uygun. ${total > 1 ? `${total} kısa soruyla` : 'Tek bir soruyla'} daraltayım:`
        : n < prev ? `${n} ürüne indi. Sıradaki:` : 'Tamam. Sıradaki:');
      bb.append(card(q, total));
    });
    setQR(['Bu soruyu atla', 'Sonuçları göster', 'Baştan başla']);
  }

  async function askOne(q) {
    closeCards();
    await bot(async (bb) => bb.append(card(q, 0)));
  }

  function card(q, total) {
    const c = div('qcard', `${total ? `<div class="q-prog"><span>Soru ${S.asked} / ${total}</span><span class="q-dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>` : ''}
      <h3>${esc(q.title)}</h3>
      <div class="q-ans${q.answers[0][3] ? ' pics' : ''}">${q.answers.map(([, l, k, pic]) => `<button type="button" data-on="${k}">${pic ? `<img src="${FLOW.img}${pic}" alt="">` : ''}<span>${esc(l)}</span></button>`).join('')}</div>
      <small>ya da aşağıya kendi cevabını yaz · ${FLOW.title}</small>`);
    c.addEventListener('click', (e) => {
      const b = e.target.closest('[data-on]');
      if (!b) return;
      c.querySelectorAll('[data-on]').forEach((x) => { x.disabled = true; });
      b.classList.add('on');
      apply(S.s, b.dataset.on, true);
      renderChips();
      queue(async () => { me(b.querySelector('span').textContent); await (total ? next() : results()); });
    });
    return c;
  }

  const whyText = (x) => (x.why.length ? 'Uygun: ' + x.why.slice(0, 4).map((w) => lower(['', w])).join(', ') + '.' : x.p.notes);
  const rows = (list) => `<div class="ak-prods">${list.map((x, i) => `
    <a class="ak-pr" href="${url(x.p)}" target="_blank" rel="noopener">
      <span class="ak-img"><img src="${img(x.p)}" alt=""><span class="ak-rank">${i + 1}</span></span>
      <span class="ak-name">${esc(x.p.name)}</span>
      <span class="ak-why">${esc(whyText(x))}</span>
      ${x.p.notes && x.why.length ? `<span class="ak-notes">${esc(x.p.notes)}</span>` : ''}
      <span class="ak-price">${price(x.p)}</span></a>`).join('')}</div>`;

  const closeCards = () => thread.querySelectorAll('.qcard [data-on]').forEach((x) => { x.disabled = true; });
  async function results() {
    closeCards();
    const { res, relaxed } = renderGrid();
    await bot(async (bb) => {
      await say(bb, !res.length ? 'Bunların hepsine uyan bir ürün yok. Yukarıdan bir detayı kaldır, tekrar bakayım.'
        : relaxed ? 'Hepsine tam uyan ürün yok; en yakınları şunlar:'
        : `${res.length} ürün arasından en iyi ${Math.min(3, res.length)} önerim${S.s.budget ? ` (${tl(S.s.budget)} altı)` : ''}:`);
      if (res.length) bb.insertAdjacentHTML('beforeend', rows(res.slice(0, 3)) + '<button type="button" class="ak-all" data-all>Hepsini gör, sana göre sıralı</button>');
    });
    const gap = pending(S.s);
    setQR([gap[0] ? `Daralt: ${gap[0].short}` : 'Daha uygun fiyatlı', 'Daha uygun fiyatlı', 'Baştan başla'].filter((v, i, a) => a.indexOf(v) === i));
  }

  // ---------- Search sheet ----------
  function view() {
    $('#ak').hidden = !AI;
    $('#classic').hidden = AI;
    input.placeholder = AI ? 'Rebul\'e sor: “annem için çiçeksi bir kolonya”' : 'Ara';
  }
  function open(q) {
    sheet.hidden = dim.hidden = false;
    view();
    if (!AI) return input.focus();
    if (q) handle(q);
    else if (!thread.children.length) greet();
    setTimeout(() => $('#ak-input').focus({ preventScroll: true }), 50);
  }
  const close = () => { sheet.hidden = dim.hidden = true; };

  $('#open-search').onclick = () => open();
  $('#ask').onclick = () => open(EXAMPLES[0]);
  $('#sp-close').onclick = close;
  dim.onclick = close;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $('#sp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    input.value = '';
    if (!AI) { close(); return q ? renderClassic(q) : renderAll(); }
    if (q) open(q);
  });
  $('#ak-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const i = $('#ak-input'), v = i.value.trim();
    if (v) { i.value = ''; handle(v); }
  });
  $('#ai-pill').onclick = (e) => {
    AI = !AI;
    e.currentTarget.classList.toggle('on', AI);
    e.currentTarget.setAttribute('aria-pressed', AI);
    open();
  };
  $('#ak').addEventListener('click', (e) => {
    const off = e.target.closest('[data-off]');
    if (off) return removeChip(off.dataset.off, off.firstChild.textContent);
    const qr = e.target.closest('[data-qr]');
    if (qr) return handle(qr.dataset.qr);
    if (e.target.closest('[data-all]')) { close(); return $('.rb-title').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    if (e.target.closest('[data-classic]')) { close(); return S.last ? renderClassic(S.last) : renderAll(); }
  });

  window.__as = { read, rank, nextQuestion, merge };
  renderAll();
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) open(q0);
})();
