// Poltio AI Search on Atasun Optik's sunglasses listing. Everything runs in the browser: read() stands in for the LLM intent
// layer, rank() for the recommendation algorithm, and the chat lines for LLM explanations. Search opens "Atasun'a Sor", a chat
// in a dropdown that works like Ask Tuiss / Ask KIKO in store-front/ and Ask Desigual: it asks what is still missing (up to four
// questions) with the live "Güneş Gözlüğü Dijital Asistanı" questions (flow.js), then shows its top picks.
(() => {
  const P = window.PRODUCTS;
  const FLOW = window.FLOW;
  const MARK = '../assets/poltio-mark.png';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tl = (n) => n.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' TL';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = (p) => window.IMG_BASE + p.img;
  const flat = (s) => s.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9ğüşıöç]/g, '');
  const url = (p) => 'https://www.atasunoptik.com.tr/' + p.slug;

  // ---------- Vocabulary ----------
  const G = { w: 'Kadın', m: 'Erkek', k: 'Çocuk' };
  const FACE = { heart: 'Kalp', square: 'Kare', oval: 'Oval', round: 'Yuvarlak' };
  const SHAPE = { round: 'Yuvarlak', geometric: 'Geometrik', square: 'Köşeli', cateye: 'Çekik (cat eye)', drop: 'Damla (aviator)' };
  const COLOR = { black: 'Siyah', brown: 'Kahverengi', gold: 'Gold', silver: 'Gümüş', white: 'Beyaz', clear: 'Şeffaf', colorful: 'Renkli' };
  const COLOR_RX = {
    black: /siyah|\bkara\b/, brown: /kahve|havana|\bbej|kaplumbağa|tortoise/, gold: /altın|\bgold|\bsarı/, silver: /gümüş|silver|\bgri\b/,
    white: /beyaz/, clear: /şeffaf|transparan/, colorful: /renkli|kırmızı|\bmavi|pembe|yeşil|lacivert|bordo|turuncu|\bmor\b|füme/,
  };
  // Style words rank (never filter) the frames whose shape or material fits them.
  const STYLE = {
    modern: { l: 'Modern', rx: /modern|trend|şık|moda|cesur|iddialı|farklı/, shapes: ['geometric', 'cateye'] },
    retro: { l: 'Retro', rx: /retro|vintage|nostaljik|eski tarz|[78]0 ?ler/, shapes: ['round', 'oval'] },
    classic: { l: 'Klasik', rx: /klasik|zamansız|ikonik|wayfarer/, shapes: ['square', 'drop'] },
    sport: { l: 'Sportif', rx: /spor|koşu|bisiklet|outdoor|doğa yürüyüş/, pol: true, shapes: ['square'] },
    minimal: { l: 'Minimal', rx: /minimal|sade|ince|hafif|zarif/, mat: 'metal', shapes: ['round', 'oval'] },
  };
  const SHAPE_RX = { round: /yuvarlak|\boval|round|lennon/, geometric: /geometrik|altıgen|hexagon|çokgen/, square: /köşeli|\bkare\b|dikdörtgen/, cateye: /çekik|cat ?eye|kedi gözü/, drop: /damla|aviator|pilot/ };
  const MAT = { metal: ['Metal', 'Çelik', 'Titanyum'], acetate: ['Asetat'] };
  const bkey = (b) => b.toLowerCase().replace(/ı/g, 'i');
  const BRANDS = [...new Set(P.map((p) => bkey(p.brand)).concat(['armani', 'inesta']))].sort((a, b) => b.length - a.length);
  const ALIAS = { rayban: 'ray-ban', 'ray ban': 'ray-ban', 'd&g': 'dolce & gabbana', dolce: 'dolce & gabbana', 'tom ford': 'tom ford' };
  const NOT = /^[a-zçğıöşü]*\s*(olmasın|olmayan|değil|hariç|dışında|istemiyorum|istemem|başka)/;

  function read(raw) {
    let t = ' ' + raw.toLocaleLowerCase('tr-TR').replace(/[’']/g, '') + ' ';
    const s = { g: null, face: null, shape: null, colors: [], exclColors: [], pol: false, brand: null, mat: null, mir: false, size: null, style: null, budget: null, sale: false, model: null, skip: [] };
    const bin = t.match(/(?<![a-z\d])(\d+(?:[.,]\d)?)\s*bin/);
    const num = t.match(/(?<![a-z\d.])(\d{1,3}(?:\.\d{3})+|\d{3,6})(?![\d.])\s*(?:tl|₺|lira)?\s*(?:[a-zı]{0,4}\s*)?(altı|altında|kadar|tl|₺|lira)/);
    if (bin) s.budget = Math.round(parseFloat(bin[1].replace(',', '.')) * 1000);
    else if (num) s.budget = +num[1].replace(/\./g, '');
    else if (/ucuz|uygun fiyat|ekonomik|bütçe dostu|hesaplı/.test(t)) s.budget = 3000;
    if (/indirim|kampanya/.test(t)) s.sale = true;
    if (/çocu[kğ]|oğlum|kızım|bebek|\bkids?\b/.test(t)) s.g = 'k';
    else if (/erkek|babam|beyefendi|\bbay\b|\bmen\b/.test(t)) s.g = 'm';
    else if (/kadın|bayan|annem|hanım|kız arkadaş|women/.test(t)) s.g = 'w';
    const f = t.match(/(kalp|üçgen|kare|oval|yuvarlak)\s*(?:bir\s*)?(?:yüz|surat)/);
    if (f) { s.face = { kalp: 'heart', üçgen: 'heart', kare: 'square', oval: 'oval', yuvarlak: 'round' }[f[1]]; t = t.replace(f[0], ' '); }
    Object.entries(SHAPE_RX).forEach(([k, rx]) => { if (!s.shape && rx.test(t)) s.shape = k; });
    if (/polarize\w*\s*(olmasın|değil|istemiyorum|istemem|şart değil)/.test(t)) s.skip.push('pol');
    else if (/polar|yansıma|parlama|araba|sürüş|araç kullan|direksiyon|deniz|plaj|tekne|balık|kayak/.test(t)) s.pol = true;
    if (/aynalı/.test(t)) s.mir = true;
    if (/titanyum|metal|çelik/.test(t)) s.mat = 'metal';
    else if (/asetat|kemik/.test(t)) s.mat = 'acetate';
    if (/büyük|oversize|geniş|\biri\b/.test(t)) s.size = 'big';
    else if (/küçük|ufak|dar yüz|\bmini\b/.test(t)) s.size = 'small';
    s.style = Object.keys(STYLE).find((k) => STYLE[k].rx.test(t)) || null;
    Object.entries(COLOR_RX).forEach(([k, rx]) => {
      const m = rx.exec(t);
      if (!m) return;
      (NOT.test(t.slice(m.index + m[0].length).trimStart()) ? s.exclColors : s.colors).push(k);
    });
    const bt = bkey(t), al = Object.keys(ALIAS).find((a) => bt.includes(a));
    s.brand = al ? ALIAS[al] : BRANDS.find((b) => new RegExp(`(^|[^a-zçğöşü])${b.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&')}`).test(bt)) || null;
    const code = t.match(/\b([a-z]{1,3})\s?(\d{3,4})\b/);
    if (code && P.some((p) => flat(p.model + p.name).includes(code[1] + code[2]))) s.model = (code[1] + code[2]).toUpperCase();
    return s;
  }

  // ---------- Ranking (stands in for the recommendation algorithm) ----------
  const inColor = (p, k) => p.fc.some((c) => FLOW.colors[k].some((v) => c.startsWith(v)));
  // The live content's "Yuvarlak" takes oval frames too, except for a woman with a round face.
  const inShape = (p, k, s) => (k === 'round' && s.g === 'w' && s.face === 'round' ? ['round'] : FLOW.shapes[k]).some((x) => p.shapes.includes(x));
  const forFace = (p, f) => p.shapes.some((x) => FLOW.face[f].includes(x));
  function rank(s, relax = false) {
    return P.map((p, i) => {
      let sc = 1; const why = [];
      const hard = (ok) => { if (!ok && !relax) return true; if (!ok) sc -= 4; return false; };
      if (s.exclColors.some((c) => inColor(p, c))) return null;
      if (s.budget && p.price > s.budget) return null;
      if (s.sale && !p.was) return null;
      if (s.g && !(s.g === 'k' ? p.g === 'k' : p.g === s.g || p.g === 'u')) return null;
      if (s.brand) { if (hard(bkey(p.brand).includes(s.brand))) return null; if (bkey(p.brand).includes(s.brand)) sc += 4; }
      if (s.model) { if (!flat(p.model + p.name).includes(flat(s.model))) return null; sc += 6; }
      if (s.shape) { if (hard(inShape(p, s.shape, s))) return null; if (inShape(p, s.shape, s)) { sc += 4; why.push(SHAPE[s.shape] + ' çerçeve'); } }
      else if (s.face && forFace(p, s.face)) { sc += 3; why.push(FACE[s.face] + ' yüze uygun çerçeve'); }
      if (s.colors.length) { const c = s.colors.find((x) => inColor(p, x)); if (hard(c)) return null; if (c) { sc += 4; why.push(COLOR[c] + ' çerçeve'); } }
      if (s.pol) { if (hard(p.pol)) return null; if (p.pol) { sc += 3; why.push('Polarize cam'); } }
      if (s.mir) { if (hard(p.mir)) return null; if (p.mir) { sc += 2; why.push('Aynalı cam'); } }
      if (s.mat) { if (hard(MAT[s.mat].includes(p.mat))) return null; if (MAT[s.mat].includes(p.mat)) { sc += 2; why.push(p.mat + ' çerçeve'); } }
      const st = STYLE[s.style];
      if (st && (st.shapes.some((x) => p.shapes.includes(x)) || (st.pol && p.pol) || (st.mat && MAT[st.mat].includes(p.mat)))) { sc += 2; why.push(st.l + ' tarz'); }
      if (s.size && p.lens) { const ok = s.size === 'big' ? p.lens >= 56 : p.lens <= 51; if (ok) { sc += 3; why.push(`${p.lens} mm cam`); } else sc -= 2; }
      if (s.budget) why.push(tl(s.budget) + ' altı');
      if (p.was) { sc += s.sale ? 2 : 0.5; why.push(`%${Math.round((1 - p.price / p.was) * 100)} indirim`); }
      return { p, sc, why, i };
    }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.i - b.i);
  }

  // The next unanswered question of the content, in its order. Kids get no face or frame question there, and a named frame
  // shape makes the face question moot.
  const answered = {
    g: (s) => s.g, face: (s) => s.face || s.shape || s.g === 'k' || s.model, shape: (s) => s.shape || s.g === 'k' || s.model,
    color: (s) => s.colors.length || s.exclColors.length || s.model, pol: (s) => s.pol || s.model,
  };
  const pending = (s) => FLOW.questions.filter((q) => !answered[q.key](s) && !s.skip.includes(q.key));
  const nextQuestion = (s) => pending(s)[0] || null;

  function chips(s) {
    const c = [];
    if (s.g) c.push(['g', G[s.g]]);
    if (s.face) c.push(['face', FACE[s.face] + ' yüz']);
    if (s.shape) c.push(['shape', SHAPE[s.shape]]);
    s.colors.forEach((k) => c.push(['color:' + k, COLOR[k]]));
    s.exclColors.forEach((k) => c.push(['excl:' + k, COLOR[k] + ' olmasın']));
    if (s.pol) c.push(['pol', 'Polarize']);
    if (s.mir) c.push(['mir', 'Aynalı']);
    if (s.mat) c.push(['mat', s.mat === 'metal' ? 'Metal' : 'Asetat']);
    if (s.size) c.push(['size', s.size === 'big' ? 'Büyük camlar' : 'Küçük camlar']);
    if (s.brand) c.push(['brand', { armani: 'Armani', inesta: 'Inesta' }[s.brand] || (P.find((p) => bkey(p.brand) === s.brand) || { brand: s.brand }).brand]);
    if (s.model) c.push(['model', s.model]);
    if (s.style) c.push(['style', STYLE[s.style].l + ' tarz']);
    if (s.budget) c.push(['budget', '≤ ' + tl(s.budget)]);
    if (s.sale) c.push(['sale', 'İndirimde']);
    return c;
  }
  function apply(s, key, on) {
    const [k, v] = key.split(':');
    if (k === 'color' || k === 'excl' || k === 'skip') {
      const arr = { color: 'colors', excl: 'exclColors', skip: 'skip' }[k];
      s[arr] = on ? [...new Set([...s[arr], v])] : s[arr].filter((x) => x !== v);
      if (k === 'excl' && on) s.colors = s.colors.filter((x) => x !== v);
    } else if (k === 'pol' || k === 'mir' || k === 'sale') s[k] = on;
    else s[k] = on ? v : null;
  }

  // ---------- Page ----------
  const SPARK = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/><path d="M19 15l.9 2.4 2.4.9-2.4.9L19 21.6l-.9-2.4-2.4-.9 2.4-.9z"/></svg>';
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="7"/><path d="M20 20l-4.5-4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 7h14l-1 14H6z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>',
  };
  const EXAMPLES = ['Kadın, yuvarlak yüzüm var, siyah olmasın, 6.000 TL altı', 'Araba kullanırken takacağım erkek gözlüğü', 'Ray-Ban damla model', 'Çocuğum için renkli bir gözlük', 'Büyük camlı çekik bir model'];
  const MAX_Q = 4; // guided, but never an interrogation
  const FILTERS = ['Marka', 'Cinsiyet', 'Çerçeve Şekli', 'Çerçeve Rengi', 'Cam Rengi', 'Cam Özelliği', 'Cam Ölçüsü', 'Fiyat Aralığı'];

  document.body.innerHTML = `
    <div class="at-promo">PEŞİN FİYATINA 5'E VARAN TAKSİT SEÇENEĞİ</div>
    <header class="at-head">
      <a class="at-logo" href="./">Atasun Optik</a>
      <nav class="at-nav"><a class="on">GÜNEŞ GÖZLÜĞÜ</a><a>KADIN</a><a>ERKEK</a><a>ÇOCUK</a><a class="l">MARKALAR</a><a class="l">AKSESUAR</a><a class="l">MAVİ IŞIK KORUMA</a><a class="l">OUTLET</a></nav>
      <button type="button" class="at-search" id="open-search"><b>Ara</b>${ICON.search}</button>
      <div class="at-icons">${ICON.user}${ICON.pin}${ICON.bag}</div>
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
          <header class="ak-head"><img src="${MARK}" alt=""><div><b id="ak-title">Atasun'a Sor</b><small>Yapay zekâ ile arama · Poltio</small></div>
            <button type="button" class="ak-classic" data-classic>Klasik arama</button></header>
          <div class="ak-und" id="ak-und" hidden><span class="ai-l">Anladığım</span><div class="chips" id="ak-chips"></div></div>
          <div class="ak-thread" id="ak-thread" aria-live="polite"></div>
          <footer class="ak-foot"><div class="ak-qr" id="ak-qr"></div>
            <form class="ak-form" id="ak-form" autocomplete="off"><input id="ak-input" aria-label="Atasun'a ne aradığını yaz" placeholder="Bir detay ekle… “5.000 TL altı”, “siyah olmasın”, “polarize”"><button aria-label="Gönder">${ICON.search}</button></form>
            <p class="ak-legal">Atasun güneş gözlüklerinden yapay zekâ destekli öneriler. Satın almadan önce ürün detaylarını kontrol et. Poltio konsept demosu.</p></footer>
        </section>
      </div>
    </div>
    <div class="sp-dim" id="dim" hidden></div>
    <main class="at-main">
      <p class="at-crumb">Anasayfa / <b>Güneş Gözlüğü</b></p>
      <div class="at-title"><h1>Güneş Gözlüğü</h1><span id="count"></span></div>
      <button type="button" class="ask" id="ask">${SPARK}<span>Yapay zekâya sor: “${EXAMPLES[0]}”</span><b>Dene</b></button>
      <div class="at-bar">${FILTERS.map((f) => `<span>${f}</span>`).join('')}<span class="sort">Önerilen</span></div>
      <div class="ai-bar" id="ai" hidden></div>
      <div class="grid" id="grid"></div>
    </main>
    <footer class="at-foot">Bu sayfa bir Poltio demosudur. Ürünler, fiyatlar, çerçeve şekilleri, renkler ve görseller atasunoptik.com.tr'den alındı (8 Aralık 2026, ürün sayfalarından 10 Aralık'ta güncellendi; stokta olan ve çerçeve şekli girilmiş ${P.length} model). Arama tarayıcında çalışan basit kurallarla yapılıyor.</footer>`;

  const grid = $('#grid'), ai = $('#ai'), sheet = $('#sheet'), dim = $('#dim'), input = $('#sp-q'), thread = $('#ak-thread');
  const fresh = () => ({ s: read(''), asked: 0, current: null, n: null, last: '', latest: [] });
  let AI = true, S = fresh(), chain = Promise.resolve();
  const queue = (fn) => { chain = chain.then(fn).catch((e) => console.error(e)); return chain; };
  const div = (cls, html) => Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
  const scroll = () => { thread.scrollTop = thread.scrollHeight; };
  const lower = ([k, l]) => (k === 'brand' || k === 'model' ? l : l.charAt(0).toLocaleLowerCase('tr-TR') + l.slice(1));

  const price = (p) => (p.was ? `<s>${tl(p.was)}</s> ${tl(p.price)}` : tl(p.price));
  const tile = (x, i, best) => `
    <a class="tile" href="${url(x.p)}" target="_blank" rel="noopener" style="--d:${Math.min(i, 12) * 35}ms">
      <div class="t-img">${x.p.new ? '<span class="new">YENİ</span>' : ''}<img src="${img(x.p)}" alt="" loading="lazy">${best ? `<span class="best">${SPARK}En iyi eşleşme</span>` : ''}</div>
      <div class="t-row"><span class="t-name"><b>${esc(x.p.brand.toLocaleUpperCase('tr-TR'))}</b>${esc(x.p.name)}${x.p.fc[0] ? ` · ${esc(x.p.fc[0])}` : ''}</span><span class="t-price">${price(x.p)}</span></div>
      ${x.why && x.why.length ? `<p class="t-why">${SPARK}${esc(x.why.slice(0, 3).join(' · '))}</p>` : ''}
    </a>`;

  function renderAll() {
    ai.hidden = true; $('#ask').hidden = false;
    $('#count').textContent = `${P.length} ürün`;
    grid.innerHTML = P.map((p, i) => tile({ p }, i)).join('');
  }

  // Strict matches first; with fewer than three, the closest frames instead.
  function matches(s, strict) {
    const res = rank(s);
    if (res.length < 3 && !strict) { const r2 = rank(s, true); if (r2.length > res.length) return { res: r2, relaxed: true }; }
    return { res, relaxed: false };
  }

  // The listing behind the dropdown follows the chat.
  function renderGrid(strict) {
    const { res, relaxed } = matches(S.s, strict);
    ai.hidden = false; $('#ask').hidden = true;
    ai.innerHTML = `${SPARK}<b>Yapay zekâ ile arama</b><span class="ai-q">${esc(chips(S.s).map(([, l]) => l).join(' · ') || 'Tüm güneş gözlükleri')}</span>
      <button type="button" id="ai-open">Sohbeti aç</button><button type="button" class="ai-x" id="ai-x">Temizle ×</button>`;
    $('#count').textContent = `${res.length} / ${P.length} ürün`;
    grid.innerHTML = res.slice(0, 40).map((x, i) => tile(x, i, i === 0 && !relaxed)).join('') || '<p class="empty">Uyan model yok. Sohbetten bir detayı kaldır.</p>';
    $('#ai-x').onclick = () => { S = fresh(); renderChips(); thread.innerHTML = ''; setQR([]); renderAll(); };
    $('#ai-open').onclick = () => open();
    return { res, relaxed };
  }

  function renderClassic(q) {
    ai.hidden = true;
    const w = q.toLocaleLowerCase('tr-TR').split(/\s+/).filter(Boolean);
    const res = P.filter((p) => w.every((x) => [p.brand, p.name, p.model, ...p.fc].join(' ').toLocaleLowerCase('tr-TR').includes(x)));
    $('#count').textContent = `“${q}” için ${res.length} sonuç`;
    grid.innerHTML = res.map((p, i) => tile({ p }, i)).join('') || '<p class="empty">Sonuç yok. AI\'yi açıp ne aradığını kendi cümlelerinle anlat.</p>';
  }

  // A follow-up adds to what is already known; a colour named again overrides its exclusion and the other way round.
  function merge(s, m) {
    ['colors', 'exclColors', 'skip'].forEach((k) => { s[k] = [...new Set([...s[k], ...m[k]])]; });
    s.colors = s.colors.filter((c) => !m.exclColors.includes(c));
    s.exclColors = s.exclColors.filter((c) => !m.colors.includes(c));
    ['g', 'face', 'shape', 'brand', 'mat', 'size', 'budget', 'model', 'style'].forEach((k) => { if (m[k]) s[k] = m[k]; });
    ['pol', 'mir', 'sale'].forEach((k) => { if (m[k]) s[k] = true; });
  }

  // ---------- Atasun'a Sor: the search box turned into a short conversation ----------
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
    $('#ak-chips').innerHTML = (c.length ? '<span class="chip cat">Güneş gözlüğü</span>' : '') + c.map(([k, l]) => `<button type="button" class="chip" data-off="${k}" aria-label="${esc(l)} kaldır">${esc(l)}<span aria-hidden="true">×</span></button>`).join('');
  }
  function removeChip(k, l) {
    apply(S.s, k, false);
    renderChips();
    queue(async () => { await bot((bb) => say(bb, `“${l}” kaldırıldı. Şimdi uyanlar:`)); await results(); });
  }

  function greet() {
    queue(() => bot(async (bb) => {
      await say(bb, 'Nasıl bir güneş gözlüğü aradığını kendi cümlelerinle anlat: kimin için, yüz ya da çerçeve şekli, renk, bütçe. Atasun\'un güneş gözlüklerinden senin için seçeyim.');
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const t = text.toLocaleLowerCase('tr-TR');
      const refine = /^Daralt: (.+)$/.exec(text);
      const rq = refine && pending(S.s).find((q) => q.short === refine[1]);
      if (rq) return askOne(rq);
      if (text === 'Bu soruyu atla') { if (S.current) S.s.skip.push(S.current); return next(); }
      if (/^(baştan|sıfırla|yeni arama)/.test(t)) { S = fresh(); renderChips(); renderAll(); await bot((bb) => say(bb, 'Baştan başlayalım. Nasıl bir gözlük arıyorsun?')); return setQR(EXAMPLES.slice(0, 4)); }
      if (/^sonuçları göster|^atla/.test(t)) return results();
      if (/daha (uygun|ucuz|hesaplı)/.test(t) && !/\d/.test(t)) {
        const top = matches(S.s).res[0];
        S.s.budget = Math.max(500, Math.floor((top ? top.p.price : 3000) - 1));
        renderChips();
        return results();
      }
      const m = read(text);
      const before = chips(S.s).map(([, l]) => l);
      merge(S.s, m);
      const got = chips(S.s).filter(([, l]) => !before.includes(l));
      S.last = text;
      if (got.length) S.latest = got.map(([k]) => k);
      renderChips();
      if (!got.length && !m.skip.length && thread.querySelector('.qcard')) {
        await bot((bb) => say(bb, 'Bunu bir gözlük detayı olarak anlayamadım. Kimin için olduğunu, bir çerçeve şekli, renk ya da bütçe yazabilirsin; örneğin “5.000 TL altı”.'));
        return;
      }
      if (got.length) await bot((bb) => say(bb, `Anladım: güneş gözlüğü, ${got.map(lower).join(', ')}.`));
      await next();
    });
  }

  /* Guided: walk the shopper through what's still unknown (up to MAX_Q), one question at a time,
     in the order of the Poltio content, showing how the shortlist narrows. */
  async function next() {
    closeCards();
    const gap = pending(S.s);
    const n = rank(S.s).length;
    if (!gap.length || S.asked >= MAX_Q || n <= 3) { S.current = null; return results(); }
    const q = gap[0], total = Math.min(S.asked + gap.length, MAX_Q), prev = S.n;
    S.asked++; S.current = q.key; S.n = n;
    renderGrid();
    await bot(async (bb) => {
      await say(bb, S.asked === 1 ? `${P.length} güneş gözlüğünden ${n} tanesi uygun. ${total > 1 ? `${total} kısa soruyla` : 'Tek bir soruyla'} daraltayım:`
        : n < prev ? `${n} modele indi. Sıradaki:` : 'Tamam. Sıradaki:');
      bb.append(card(q, total));
    });
    setQR(['Bu soruyu atla', 'Sonuçları göster', 'Baştan başla']);
  }

  async function askOne(q) {
    closeCards();
    await bot(async (bb) => bb.append(card(q, 0)));
  }

  // A face shape marks the frames Atasun's guide suggests for it.
  function card(q, total) {
    const who = S.s.g === 'm' ? 'm' : 'w';
    const fits = (k) => S.s.face && k.startsWith('shape:') && FLOW.shapes[k.slice(6)].some((x) => FLOW.face[S.s.face].includes(x));
    const c = div('qcard', `${total ? `<div class="q-prog"><span>Soru ${S.asked} / ${total}</span><span class="q-dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>` : ''}
      <h3>${esc(q.title)}</h3>
      <div class="q-ans${q.answers[0][3] ? ' pics' : ''}">${q.answers.map(([, l, k, pic]) => `<button type="button" data-on="${k}">${pic ? `<img src="${FLOW.img}${typeof pic === 'object' ? pic[who] : pic}" alt="">` : ''}${fits(k) ? `<em>${SPARK}Yüzüne uygun</em>` : ''}<span>${esc(l)}</span></button>`).join('')}</div>
      <small>ya da aşağıya kendi cevabını yaz · <a href="${FLOW.url}" target="_blank" rel="noopener">${FLOW.title} Poltio'da ↗</a></small>`);
    c.addEventListener('click', (e) => {
      const b = e.target.closest('[data-on]');
      if (!b) return;
      c.querySelectorAll('[data-on]').forEach((x) => { x.disabled = true; });
      b.classList.add('on');
      const had = chips(S.s).map(([k]) => k);
      apply(S.s, b.dataset.on, true);
      S.latest = chips(S.s).map(([k]) => k).filter((k) => !had.includes(k));
      renderChips();
      queue(async () => { me(b.querySelector('span').textContent); await (total ? next() : results()); });
    });
    return c;
  }

  const whyText = (x) => (x.why.length ? 'Uygun: ' + x.why.slice(0, 4).map((w) => lower(['', w])).join(', ') + '.' : [x.p.mat, x.p.lens && x.p.lens + ' mm cam', x.p.pol && 'polarize'].filter(Boolean).join(' · '));
  const rows = (list) => `<div class="ak-prods">${list.map((x, i) => `
    <a class="ak-pr" href="${url(x.p)}" target="_blank" rel="noopener">
      <span class="ak-img"><img src="${img(x.p)}" alt=""><span class="ak-rank">${i + 1}</span></span>
      <span class="ak-name"><b>${esc(x.p.brand)}</b> ${esc(x.p.name)}${x.p.fc[0] ? ` · ${esc(x.p.fc[0])}` : ''}</span>
      <span class="ak-why">${esc(whyText(x))}</span>
      <span class="ak-price">${price(x.p)}</span></a>`).join('')}</div>`;

  const closeCards = () => thread.querySelectorAll('.qcard [data-on]').forEach((x) => { x.disabled = true; });
  // When nothing fits, what the shopper just asked for wins: drop the older details (one, else two) that clash with it, and say so.
  const DROP = ['budget', 'excl:', 'color:', 'style', 'face', 'shape', 'size', 'mat', 'mir', 'pol', 'sale', 'g', 'brand', 'model'];
  function resolve() {
    if (rank(S.s).length) return null;
    const prio = ([k]) => DROP.findIndex((d) => k === d || (d.endsWith(':') && k.startsWith(d)));
    const old = chips(S.s).filter(([k]) => !S.latest.includes(k)).sort((a, b) => prio(a) - prio(b));
    const sets = [...old.map((x) => [x]), ...old.flatMap((x, i) => old.slice(i + 1).map((y) => [x, y]))];
    for (const set of sets) {
      const t = structuredClone(S.s);
      set.forEach(([k]) => apply(t, k, false));
      const r = rank(t);
      if (!r.length) continue;
      const ls = set.map(([, l]) => `“${l}”`).join(' ve ');
      const low = set.some(([k]) => k === 'budget') ? ` Bu isteğe uyan en uygun model ${tl(Math.min(...r.map((x) => x.p.price)))}.` : '';
      S.s = t;
      renderChips();
      const now = chips(S.s).filter(([c]) => S.latest.includes(c)).map(([, x]) => `“${x}”`).join(', ');
      return `${now || 'Son isteğin'} ile ${ls} birlikte olmuyor.${low} ${ls} ${set.length > 1 ? "koşullarını" : "koşulunu"} kaldırdım; istersen geri ekleyebilirsin.`;
    }
    return null;
  }
  async function results() {
    closeCards();
    const note = resolve();
    if (note) await bot((bb) => say(bb, note));
    const { res, relaxed } = renderGrid(!!note);
    await bot(async (bb) => {
      await say(bb, !res.length ? 'Bunların hepsine uyan bir model yok. Yukarıdan bir detayı kaldır, tekrar bakayım.'
        : relaxed ? 'Hepsine tam uyan model yok; en yakınları şunlar:'
        : `${res.length} model arasından en iyi ${Math.min(3, res.length)} önerim${S.s.budget ? ` (${tl(S.s.budget)} altı)` : ''}:`);
      if (res.length) bb.insertAdjacentHTML('beforeend', rows(res.slice(0, 3)) + '<button type="button" class="ak-all" data-all>Hepsini gör, sana göre sıralı</button>');
    });
    const gap = pending(S.s);
    setQR([gap[0] ? `Daralt: ${gap[0].short}` : 'Daha uygun fiyatlı', 'Daha uygun fiyatlı', 'Baştan başla'].filter((v, i, a) => a.indexOf(v) === i));
  }

  // ---------- Search sheet ----------
  function view() {
    $('#ak').hidden = !AI;
    $('#classic').hidden = AI;
    input.placeholder = AI ? 'Atasun\'a sor: “yuvarlak yüzüme uygun, polarize”' : 'Ara';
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
    if (e.target.closest('[data-all]')) { close(); return $('.at-title').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    if (e.target.closest('[data-classic]')) { close(); return S.last ? renderClassic(S.last) : renderAll(); }
  });

  window.__as = { read, rank, nextQuestion, merge, handle, get S() { return S; }, get chain() { return chain; } };
  renderAll();
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) open(q0);
})();
