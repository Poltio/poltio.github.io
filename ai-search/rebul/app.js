// Poltio AI Search on Atelier Rebul's perfumes, home scents, mists and gift sets. Everything runs in the browser: read() stands
// in for the LLM intent layer, rank() for the recommendation algorithm, and the chat lines for LLM explanations. Search opens
// "Atelier Rebul'e Sor", a chat in a dropdown that works like Atasun'a Sor / Ask Desigual: it asks what is still missing (up to
// four questions) with the live "'O' Özel Kokuyu Birlikte Keşfedelim" questions (flow.js), then shows its top picks.
(() => {
  const P = window.PRODUCTS;
  const FLOW = window.FLOW;
  const MARK = '../assets/poltio-mark.png';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tl = (n) => n.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' TL';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const url = (p) => 'https://www.atelierrebul.com.tr' + p.url;
  const low = (s) => s.toLocaleLowerCase('tr-TR');

  // ---------- Vocabulary ----------
  const MULTI = ['fam', 'char'], SINGLE = ['who', 'type', 'g', 'yay', 'kal', 'summer', 'style', 'use'];
  // Chip labels: the content's answer labels, a few shortened.
  const LABEL = {};
  FLOW.questions.forEach((q) => q.answers.forEach(([, l, k]) => { if (!LABEL[k]) LABEL[k] = l; }));
  Object.assign(LABEL, { 'who:self': 'Kendime', 'who:gift': 'Hediye', 'g:w': 'Kadın', 'g:m': 'Erkek', 'type:any': 'Her tür', 'style:bold': 'İddialı hediye',
    'yay:skin': 'Tene yakın', 'yay:mid': 'Orta yayılım', 'yay:loud': 'Güçlü yayılım', 'kal:light': 'Hafif kalıcılık', 'kal:day': 'Gün boyu', 'kal:long': 'Çok kalıcı',
    'use:day': 'Günlük', 'use:night': 'Akşam, özel gün', 'use:both': 'Gündüz ve gece' });
  const GRP = { parfum: 'Parfüm', ev: 'Ev kokusu', mist: 'Saç & vücut misti' };
  const RX = {
    'type:set': /hediye seti|\bset\b|\bseti\b/, 'type:mist': /mist|saç|vücut sprey/, 'type:ev': /ev koku|ev için|evim|oda koku|\bmum|çubuklu|ortam koku|ev parfüm/,
    'type:parfum': /parfüm|parfum|\bedp\b|\bedt\b|extrait/,
    'who:gift': /hediye|başkası|annem|babam|eşim|eşime|kocam|karım|sevgilim|arkadaşım|doğum gün|abim|ablam|kardeşim|yıldönüm/, 'who:self': /kendim|kendime|bana\b/,
    'g:m': /erkek|babam|abim|kocam|beyefendi|\bbay\b/, 'g:w': /kadın|annem|ablam|karım|kız arkadaş|hanım|bayan/,
    'fam:woody': /odunsu|sedir|\boud|ağaç/, 'fam:floral': /çiçek|\bgül\b|yasemin|zambak|nergis|pudra/, 'fam:spicy': /baharat|tarçın|biber|karanfil/,
    'fam:fruity': /meyve|armut|şeftali|elma|çilek|kiraz|erik/, 'fam:citrus': /turunç|narenciye|limon|mandalin|bergamot|portakal|greyfurt/,
    'char:soft': /pudra|nazik|yumuşak|\bsoft|romantik/, 'char:clean': /sabun|temiz|ferah|fresh|risksiz/, 'char:warm': /sıcak|sarıcı|vanilya/,
    'char:deep': /derin|sofistike|karakterli|gizemli/, 'char:bold': /güçlü|iddialı|etkileyici|yoğun/,
    'yay:skin': /tenime yakın|ten uyumlu|tende kalsın|belli belirsiz/, 'yay:mid': /çok öne çıkmasın|abartılı olmasın/, 'yay:loud': /ortamda fark|herkes fark|iz bıraks/,
    'kal:long': /kalıcı|uzun süre|bütün gün|tüm gün/, 'kal:light': /tazele/,
    'summer:tropical': /tropikal|gurme|hindistan|coco|fıstık|guava/,
    'style:classic': /klasik|risksiz/,
    'use:both': /gündüz.{0,12}gece|her zaman/, 'use:night': /akşam|gece|davet|düğün|özel gün/, 'use:day': /günlük|ofis|iş için|her gün/,
  };
  const NOT = /^[a-zçğıöşü]*\s*(olmasın|olmayan|değil|hariç|dışında|istemiyorum|istemem|sevmem|sevmiyor)/;

  // ---------- Free text: Atelier Rebul's expression profiles (phrases.js) ----------
  // A query that reads like one of a profile's phrases ("otel kokusu gibi güçlü bir koku" ~ "tarihi bir otel") picks that scent.
  const fold = (s) => low(s).replace(/[’']/g, '').replace(/[çğıöşü]/g, (c) => 'cgiosu'['çğıöşü'.indexOf(c)]).replace(/[^a-z0-9]+/g, ' ').trim();
  const NEG = /^(olmasin|olmayan|degil|istemiyorum|istemem|sevmem|sevmiyorum|haric|disinda)$/;
  // Turkish negates at the end of a clause ("ağır bir koku istemiyorum"), so a clause with a negating word is dropped whole.
  const clean = (raw) => low(raw).split(/[,.;!?]/).flatMap((c) => fold(c).split(/ (?:ama|ve|fakat) /)).filter((c) => !c.split(' ').some((w) => NEG.test(w))).join(' ');
  const STOP = new Set('bir gibi olsun ama ve icin ile cok biraz daha en bu o koku kokusu kokulu koksun parfum parfumu edp eau de ariyorum istiyorum olan bana beni benim hediye hediyesi seti set ml erkek kadin'.split(' '));
  const words = (f) => f.split(' ').filter((w) => w.length > 1 && !/^\d+$/.test(w) && !STOP.has(w)); // scent words only
  // A word and a longer form of it ("otel", "otelde") count as one; words under four letters must match whole.
  const same = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));
  const item = (gen) => (t) => { const f = clean(t); return { t, f, w: words(f), gen }; };
  const PROF = (window.PROFILES || []).map((pr) => ({ ...pr, list: [...pr.phrases.map(item(false)), ...pr.extra.map(item(false)), ...pr.general.map(item(true))] }));
  // A phrase that boils down to a general row's words ("gül olsun ama ağır olmasın" → "gül", "tarçınlı ama tatlı değil") is general too.
  const GEN = PROF.flatMap((pr) => pr.list.filter((x) => x.gen).map((x) => x.w));
  PROF.forEach((pr) => pr.list.forEach((x) => { if (GEN.some((g) => g.length === x.w.length && g.every((w, i) => same(w, x.w[i])))) x.gen = true; }));
  // ponytail: word overlap with light stemming, not embeddings; the live product would put a semantic match here.
  function vibe(raw) {
    const fq = ` ${clean(raw)} `, q = words(fq.trim());
    if (!q.length) return null;
    const hitsOf = (pr) => pr.list.map((x) => {
      if (!x.w.length) return null;
      const m = x.w.filter((w) => q.some((v) => same(w, v))).length;
      const exact = fq.includes(` ${x.f} `), full = exact || m === x.w.length, sc = full ? x.w.length + 1 : x.w.length > 1 ? m * 0.6 : 0;
      return sc ? { sc, t: x.t, full, exact: exact ? x.f.length : 0, gen: x.gen } : null;
    }).filter(Boolean).sort((a, b) => b.sc - a.sc);
    // A phrase typed as written decides, the longest one ("İstanbul Bosphorus" over "İstanbul", "serin odunsu" over "odunsu");
    // otherwise a clear lead with at least one whole phrase behind it, since partial overlaps alone never decide.
    const decide = (hits) => {
      const sc = PROF.map((pr, i) => ({ pr, hits: hits[i], sc: hits[i].reduce((a, h) => a + h.sc, 0), full: hits[i].some((h) => h.full), exact: Math.max(0, ...hits[i].map((h) => h.exact)) }));
      const [x1, x2] = [...sc].sort((a, b) => b.exact - a.exact), [a, b] = [...sc].sort((a, b) => b.sc - a.sc);
      return x1 && x1.exact > (x2 ? x2.exact : 0) ? x1 : a && a.full && a.sc >= 2 * (b ? b.sc : 0) ? a : null;
    };
    const all = PROF.map(hitsOf);
    // The sheet's "Genel arama" rows ("gül", "amber") only lean towards a scent: soft, so the quiz and other scents stay in play.
    const strong = decide(all.map((h) => h.filter((x) => !x.gen))), win = strong || decide(all);
    return win ? { id: win.pr.id, name: win.pr.name, blurb: win.pr.blurb, line: win.pr.line, soft: !strong, hits: win.hits.slice(0, 3).map((h) => h.t) } : null;
  }

  const led = (s) => s.vibe && !s.vibe.soft; // a described scent leads the results and skips the quiz

  function read(raw) {
    const t = ' ' + low(raw).replace(/[’']/g, '') + ' ';
    const size = t.match(/(?<!\d)(12|50|125)\s*ml/);
    const s = { fam: [], exclFam: [], char: [], budget: null, skip: [], vibe: vibe(raw), size: size && size[1], extrait: /extrait/.test(t) };
    SINGLE.forEach((k) => { s[k] = null; });
    const bin = t.match(/(?<![a-z\d])(\d+(?:[.,]\d)?)\s*bin/);
    const num = t.match(/(?<![a-z\d.])(\d{1,3}(?:\.\d{3})+|\d{3,6})(?![\d.])\s*(?:tl|₺|lira)?\s*(?:[a-zı]{0,4}\s*)?(altı|altında|kadar|tl|₺|lira)/);
    if (bin) s.budget = Math.round(parseFloat(bin[1].replace(',', '.')) * 1000);
    else if (num) s.budget = +num[1].replace(/\./g, '');
    else if (/ucuz|uygun fiyat|ekonomik|bütçe dostu|hesaplı/.test(t)) s.budget = 2500;
    Object.entries(RX).forEach(([key, rx]) => {
      const [k, v] = key.split(':'), m = rx.exec(t);
      if (!m) return;
      if (k === 'fam') (NOT.test(t.slice(m.index + m[0].length).trimStart()) ? s.exclFam : s.fam).push(v);
      else if (MULTI.includes(k)) s[k].push(v);
      else if (!s[k]) s[k] = v;
    });
    if (s.type === 'set') s.who = 'gift'; // gift sets are only offered on the content's gift path
    return s;
  }

  // ---------- Ranking (stands in for the recommendation algorithm) ----------
  const F = (key) => { const [k, v] = key.split(':'); return FLOW.filters[k] && FLOW.filters[k][v]; };
  const match = (p, f) => !f || Object.entries(f).some(([field, vals]) => vals.some((v) => [].concat(p[field]).some((x) => (typeof x === 'string' ? low(x).includes(low(v)) : x === v))));
  function rank(s, relax = false) {
    return P.map((p, i) => {
      let sc = 1; const why = [];
      if (s.budget && p.price > s.budget) return null;
      if (s.exclFam.some((v) => match(p, F('fam:' + v)))) return null;
      for (const k of ['type', 'g']) if (s[k] && !match(p, F(k + ':' + s[k]))) return null;
      // The profile's scent first, its 50 and 125 ml Eau de Parfums ahead (the sheet's SKUs); a size or Extrait asked for wins.
      const v = s.vibe && s.vibe.line.test(p.name), mini = /\b12 ?ml/i.test(p.name);
      if (v) why.push(`“${s.vibe.hits[0]}” → ${s.vibe.name}`);
      if (v && s.vibe.soft) sc += 2;
      else if (v) {
        sc += 10;
        if (/Eau de Parfum/.test(p.name) && !mini) sc += 3;
        if (mini && !s.size) sc -= 2;
        if (/extrait/i.test(p.name) && !s.extrait) sc -= 1;
      }
      if (s.size && new RegExp(`(?<!\\d)${s.size} ?ml`, 'i').test(p.name)) sc += 4;
      if (s.extrait && /extrait/i.test(p.name)) sc += 4;
      for (const k of MULTI) {
        if (!s[k].length) continue;
        const hit = s[k].find((v) => match(p, F(k + ':' + v)));
        if (hit) { sc += 4; why.push(LABEL[k + ':' + hit]); } else if (relax) sc -= 4; else return null;
      }
      ['yay', 'kal', 'summer', 'style', 'use'].forEach((k) => { if (s[k] && match(p, F(k + ':' + s[k]))) { sc += 2; why.push(LABEL[k + ':' + s[k]]); } });
      if (s.g && p.g === s.g) sc += 1;
      if (s.who === 'gift' && p.set) sc += 1;
      if (s.budget) why.push(tl(s.budget) + ' altı');
      if (p.was) { sc += 0.5; why.push(`%${Math.round((1 - p.price / p.was) * 100)} indirim`); }
      return { p, sc, why, i };
    }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.i - b.i);
  }

  // The next unanswered question of the content, in its order, among those its earlier answers open.
  const has = (s, kv) => { const [k, v] = kv.split(':'); return MULTI.includes(k) ? s[k].includes(v) : s[k] === v; };
  const shown = (q, s) => !q.if || q.if.some((c) => c.split('&').every((kv) => has(s, kv)));
  const done = (q, s) => s.skip.includes(q.key) || (MULTI.includes(q.key) ? s[q.key].length || (q.key === 'fam' && s.exclFam.length) : s[q.key]);
  const pending = (s) => FLOW.questions.filter((q) => shown(q, s) && !done(q, s));
  const nextQuestion = (s) => pending(s)[0] || null;

  function chips(s) {
    const c = [];
    SINGLE.forEach((k) => { if (s[k]) c.push([k, LABEL[k + ':' + s[k]]]); });
    MULTI.forEach((k) => s[k].forEach((v) => c.push([k + ':' + v, LABEL[k + ':' + v]])));
    s.exclFam.forEach((v) => c.push(['excl:' + v, LABEL['fam:' + v] + ' olmasın']));
    if (s.vibe) c.push(['vibe', `${s.vibe.name} · ${s.vibe.hits[0]}`]);
    if (s.size) c.push(['size', s.size + ' ml']);
    if (s.budget) c.push(['budget', '≤ ' + tl(s.budget)]);
    return c;
  }
  function apply(s, key, on) {
    const [k, v] = key.split(':');
    if (MULTI.includes(k) || k === 'excl' || k === 'skip') {
      const arr = k === 'excl' ? 'exclFam' : k;
      s[arr] = on ? [...new Set([...s[arr], v])] : s[arr].filter((x) => x !== v);
      if (k === 'excl' && on) s.fam = s.fam.filter((x) => x !== v);
    } else s[k] = on ? v : null;
  }

  // ---------- Page ----------
  const SPARK = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/><path d="M19 15l.9 2.4 2.4.9-2.4.9L19 21.6l-.9-2.4-2.4-.9 2.4-.9z"/></svg>';
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="7"/><path d="M20 20l-4.5-4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 7h14l-1 14H6z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>',
  };
  const EXAMPLES = ['Otel kokusu gibi güçlü bir koku', 'Denizden yeni çıkmış gibi ferah bir parfüm', 'Şömine başında bir kış akşamı', 'Anneme doğum günü hediyesi, çiçeksi bir parfüm',
    'Kendime odunsu, kalıcı bir erkek parfümü', 'Evim için sıcak, baharatlı bir koku', 'Yaz için tropikal bir saç ve vücut misti', 'Babama 5.000 TL altı hediye seti'];
  const MAX_Q = 4; // guided, but never an interrogation
  const FILTERS = ['Kategori', 'Koleksiyon', 'Koku Ailesi', 'Cinsiyet', 'Fiyat Aralığı'];

  document.body.innerHTML = `
    <div class="rb-promo">İSTANBUL · 1895</div>
    <header class="rb-head">
      <a class="rb-logo" href="./">ATELIER REBUL</a>
      <nav class="rb-nav"><a class="on">PARFÜM</a><a>EV İÇİN</a><a class="l">BANYO VE VÜCUT</a><a class="l">KOLONYALAR</a><a>HEDİYE SETLERİ</a><a class="l">KOLEKSİYONLAR</a></nav>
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
          <header class="ak-head"><img src="${MARK}" alt=""><div><b id="ak-title">Atelier Rebul'e Sor</b><small>Yapay zekâ ile arama · Poltio</small></div>
            <button type="button" class="ak-classic" data-classic>Klasik arama</button></header>
          <div class="ak-und" id="ak-und" hidden><span class="ai-l">Anladığım</span><div class="chips" id="ak-chips"></div></div>
          <div class="ak-thread" id="ak-thread" aria-live="polite"></div>
          <footer class="ak-foot"><div class="ak-qr" id="ak-qr"></div>
            <form class="ak-form" id="ak-form" autocomplete="off"><input id="ak-input" aria-label="Atelier Rebul'e ne aradığını yaz" placeholder="Bir detay ekle… “5.000 TL altı”, “çiçeksi olmasın”, “kalıcı olsun”"><button aria-label="Gönder">${ICON.search}</button></form>
            <p class="ak-legal">Atelier Rebul ürünlerinden yapay zekâ destekli öneriler. Satın almadan önce ürün detaylarını kontrol et. Poltio konsept demosu.</p></footer>
        </section>
      </div>
    </div>
    <div class="sp-dim" id="dim" hidden></div>
    <main class="rb-main">
      <p class="rb-crumb">Anasayfa / <b>Parfüm ve Ev Kokuları</b></p>
      <div class="rb-title"><h1>Parfüm ve Ev Kokuları</h1><span id="count"></span></div>
      <button type="button" class="ask" id="ask">${SPARK}<span>Yapay zekâya sor: ne aradığını kendi cümlelerinle anlat</span><b>Sor</b></button>
      <div class="rb-bar">${FILTERS.map((f) => `<span>${f}</span>`).join('')}<span class="sort">Önerilen</span></div>
      <div class="ai-bar" id="ai" hidden></div>
      <div class="grid" id="grid"></div>
    </main>
    <footer class="rb-foot">Bu sayfa bir Poltio demosudur. Ürünler, fiyatlar, koku özellikleri ve görseller atelierrebul.com.tr'den alındı (10 Aralık 2026, stokta olan ${P.length} parfüm, ev kokusu, saç ve vücut misti ve hediye seti). Arama tarayıcında çalışan basit kurallarla yapılıyor.</footer>`;

  const grid = $('#grid'), ai = $('#ai'), sheet = $('#sheet'), dim = $('#dim'), input = $('#sp-q'), thread = $('#ak-thread');
  const fresh = () => ({ s: read(''), asked: 0, current: null, n: null, last: '' });
  let AI = true, S = fresh(), chain = Promise.resolve();
  const queue = (fn) => { chain = chain.then(fn).catch((e) => console.error(e)); return chain; };
  const div = (cls, html) => Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
  const scroll = () => { thread.scrollTop = thread.scrollHeight; };
  const lower = ([, l]) => l.charAt(0).toLocaleLowerCase('tr-TR') + l.slice(1);
  const kind = (p) => (p.set ? 'Hediye seti' : GRP[p.grp]);

  const price = (p) => (p.was ? `<s>${tl(p.was)}</s> ${tl(p.price)}` : tl(p.price));
  const tile = (x, i, best) => `
    <a class="tile" href="${url(x.p)}" target="_blank" rel="noopener" style="--d:${Math.min(i, 12) * 35}ms">
      <div class="t-img"><img src="${esc(x.p.img)}" alt="" loading="lazy">${best ? `<span class="best">${SPARK}En iyi eşleşme</span>` : ''}</div>
      <div class="t-row"><span class="t-name"><b>${esc(kind(x.p).toLocaleUpperCase('tr-TR'))}</b>${esc(x.p.name)}</span><span class="t-price">${price(x.p)}</span></div>
      ${x.why && x.why.length ? `<p class="t-why">${SPARK}${esc(x.why.slice(0, 3).join(' · '))}</p>` : ''}
    </a>`;

  function renderAll() {
    ai.hidden = true; $('#ask').hidden = false;
    $('#count').textContent = `${P.length} ürün`;
    grid.innerHTML = P.map((p, i) => tile({ p }, i)).join('');
  }

  // Strict matches first; with fewer than three, the closest products instead.
  function matches(s) {
    if (led(s)) return { res: rank(s, true), relaxed: false }; // the profile leads; the other details only reorder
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
    $('#ai-x').onclick = reset;
    $('#ai-open').onclick = () => open();
    return { res, relaxed };
  }

  function renderClassic(q) {
    ai.hidden = true;
    const w = low(q).split(/\s+/).filter(Boolean);
    const res = P.filter((p) => w.every((x) => low([p.name, p.notes, kind(p)].join(' ')).includes(x)));
    $('#count').textContent = `“${q}” için ${res.length} sonuç`;
    grid.innerHTML = res.map((p, i) => tile({ p }, i)).join('') || '<p class="empty">Sonuç yok. AI\'yi açıp ne aradığını kendi cümlelerinle anlat.</p>';
  }

  // A follow-up adds to what is already known; a family named again overrides its exclusion and the other way round.
  function merge(s, m) {
    ['fam', 'exclFam', 'char', 'skip'].forEach((k) => { s[k] = [...new Set([...s[k], ...m[k]])]; });
    s.fam = s.fam.filter((c) => !m.exclFam.includes(c));
    s.exclFam = s.exclFam.filter((c) => !m.fam.includes(c));
    [...SINGLE, 'budget', 'size', 'extrait'].forEach((k) => { if (m[k]) s[k] = m[k]; });
    if (m.vibe && !(led(s) && m.vibe.soft)) s.vibe = m.vibe; // a passing "gül" doesn't undo a described scent
  }

  // ---------- Atelier Rebul'e Sor: the search box turned into a short conversation ----------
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

  // Start over: an empty chat and the full listing, with no ?q= left to replay on reload.
  function reset() { S = fresh(); renderChips(); thread.innerHTML = ''; setQR([]); renderAll(); history.replaceState(null, '', location.pathname); }

  function greet() {
    queue(() => bot(async (bb) => {
      await say(bb, 'Nasıl bir koku arıyorsun? Kendi cümlelerinle anlat ya da bir örnek seç.');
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
      if (/^(baştan|sıfırla|yeni arama)/.test(t)) { reset(); await bot((bb) => say(bb, 'Baştan başlayalım. Ne arıyorsun?')); return setQR(EXAMPLES.slice(0, 4)); }
      if (/^sonuçları göster|^atla/.test(t)) return results();
      if (/daha (uygun|ucuz|hesaplı)/.test(t) && !/\d/.test(t)) {
        const top = matches(S.s).res[0];
        S.s.budget = Math.max(500, Math.floor((top ? top.p.price : 2500) - 1));
        renderChips();
        return results();
      }
      const m = read(text);
      const before = chips(S.s).map(([, l]) => l);
      merge(S.s, m);
      const got = chips(S.s).filter(([, l]) => !before.includes(l));
      S.last = text;
      // A typed reply answers the open question, even when it lands on another field ("odunsu kokuları sever" → koku ailesi).
      if (got.length && S.current && !S.s.skip.includes(S.current)) S.s.skip.push(S.current);
      renderChips();
      if (!got.length && !m.skip.length && thread.querySelector('.qcard')) {
        await bot((bb) => say(bb, 'Bunu anlayamadım. Kimin için olduğunu, bir ürün türü, sevdiğin kokuları ya da bütçeni yazabilirsin; örneğin “5.000 TL altı”.'));
        return;
      }
      if (led(m)) await bot((bb) => say(bb, `Aramanı ${m.vibe.hits.map((h) => `“${h}”`).join(', ')} ifadelerine yakın buldum; bunlar ${m.vibe.name} kokusunu anlatıyor. ${m.vibe.blurb}`));
      const rest = got.filter(([k]) => k !== 'vibe' || !led(m));
      if (rest.length) await bot((bb) => say(bb, `${led(m) ? 'Ayrıca' : 'Anladım'}: ${rest.map(lower).join(', ')}.`));
      await next();
    });
  }

  /* Guided: walk the shopper through what's still unknown (up to MAX_Q), one question at a time,
     in the order and branches of the Poltio content, showing how the shortlist narrows. */
  async function next() {
    closeCards();
    const gap = pending(S.s);
    const list = rank(S.s), n = list.length;
    if (led(S.s) || !gap.length || S.asked >= MAX_Q || n <= 3) { S.current = null; return results(); } // a described scent needs no quiz
    const q = gap[0], total = Math.min(S.asked + gap.length, MAX_Q), prev = S.n;
    S.asked++; S.current = q.key; S.n = n;
    renderGrid();
    await bot(async (bb) => {
      await say(bb, S.asked === 1 ? `${P.length} üründen ${n} tanesi uygun. Birkaç kısa soruyla daraltayım:`
        : n < prev ? `${n} ürüne indi. Sıradaki:` : 'Tamam. Sıradaki:');
      bb.insertAdjacentHTML('beforeend', strip(list, n));
      bb.append(card(q, total));
    });
    setQR(['Bu soruyu atla', 'Sonuçları göster', 'Baştan başla']);
  }

  async function askOne(q) {
    closeCards();
    await bot(async (bb) => bb.append(card(q, 0)));
  }

  // The total can grow as answers open the content's branches, so the card shows only the step it is on.
  // Smaller than the shortlist above it, with text answers only: the content's answer photos show products too.
  function card(q, total) {
    const c = div('qcard', `${total ? `<div class="q-prog"><span>Soru ${S.asked}</span></div>` : ''}
      <h3>${esc(q.title)}</h3>
      <div class="q-ans">${q.answers.map(([, l, k]) => `<button type="button" data-on="${k}"><span>${esc(l)}</span></button>`).join('')}</div>
      <small>ya da aşağıya kendi cevabını yaz · <a href="${FLOW.url}" target="_blank" rel="noopener">${esc(FLOW.title)} Poltio'da ↗</a></small>`);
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

  const whyText = (x) => (x.why.length ? 'Uygun: ' + x.why.slice(0, 4).map((w) => lower(['', w])).join(', ') + '.' : x.p.about);
  const rows = (list) => `<div class="ak-prods">${list.map((x, i) => `
    <a class="ak-pr" href="${url(x.p)}" target="_blank" rel="noopener">
      <span class="ak-img"><img src="${esc(x.p.img)}" alt=""><span class="ak-rank">${i + 1}</span></span>
      <span class="ak-name">${esc(x.p.name)}</span>
      <span class="ak-why">${esc(whyText(x))}</span>
      ${x.p.notes ? `<span class="ak-notes">${esc(x.p.notes)}</span>` : ''}
      <span class="ak-price">${price(x.p)}</span></a>`).join('')}</div>`;

  // The shortlist so far, small, between the questions: the shopper sees the products narrow, not just a count.
  const strip = (list, n) => `<div class="ak-strip">${list.slice(0, 6).map((x) => `
    <a class="ak-mini" href="${url(x.p)}" target="_blank" rel="noopener" title="${esc(x.p.name)}"><img src="${esc(x.p.img)}" alt=""><span>${esc(x.p.name)}</span><b>${tl(x.p.price)}</b></a>`).join('')}
    ${n > 6 ? `<span class="ak-more">+${n - 6}</span>` : ''}</div>`;

  const closeCards = () => thread.querySelectorAll('.qcard [data-on]').forEach((x) => { x.disabled = true; });
  async function results() {
    closeCards();
    const { res, relaxed } = renderGrid();
    const vib = led(S.s) && res[0] && S.s.vibe.line.test(res[0].p.name);
    await bot(async (bb) => {
      await say(bb, !res.length ? 'Bunların hepsine uyan bir ürün yok. Yukarıdan bir detayı kaldır, tekrar bakayım.'
        : vib ? `${S.s.vibe.name} kokusundan en iyi ${Math.min(3, res.length)} önerim:`
        : led(S.s) ? `${S.s.vibe.name} kokusu bu seçimde yok; en yakınları şunlar:`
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
    input.placeholder = AI ? 'Atelier Rebul\'e sor: “otel kokusu gibi güçlü bir koku”' : 'Ara';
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
  $('#ask').onclick = () => open(); // an empty chat; the examples are chips the shopper may pick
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

  window.__as = { read, rank, nextQuestion, merge, vibe, matches };
  renderAll();
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) { open(q0); history.replaceState(null, '', location.pathname); } // a reload starts fresh
})();
