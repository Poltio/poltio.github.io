// Poltio Guided Search demo (Voltra store): everything lives in the search dropdown. Two lanes:
//  fast lane = "Poltio Search" (Typesense; simulated here: lexical match, typo tolerance, drop_tokens, filter_by, sort by Poltio score)
//  slow lane = "Poltio AI", one LLM call per query (simulated: intent, extracted filters, rewrite, which questions to ask)
// Answering a question is only a Typesense filter_by, no extra LLM call.
(() => {
  const CATW = { laptop: 'laptop laptops notebook computer', mouse: 'mouse mice', headset: 'headset headphones audio', bag: 'backpack bag sleeve', monitor: 'monitor display screen' };
  const USEW = { gaming: 'gaming gamer games', creator: 'creator editing video photo design', student: 'student school college university everyday', work: 'work business office' };
  const USEL = { gaming: 'Gaming', creator: 'Creative work', student: 'Work & school', work: 'Work' };
  const TIER = ['Integrated', 'RTX 5050', 'RTX 5060', 'RTX 5070', 'RTX 5080'];
  const STOP = new Set('a an the for with and or of to in on my i me im want need looking show some new best good under below less than max around about up'.split(' '));

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n) => '$' + n.toLocaleString('en-US');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const enc = encodeURIComponent;
  const tokens = (s) => String(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const store = {
    get: (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  const P = window.CATALOG;
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const SERIES = new Set(P.map((p) => p.series?.toLowerCase()).filter(Boolean));
  P.forEach((p) => {
    if (p.cat === 'laptop') {
      p.name = `${p.brand} ${p.line} (${p.year})`;
      p.config = `${p.size}" ${p.panel} ${p.hz}Hz · ${p.gpu} · ${p.ram}GB`;
      p.short = `${p.line}${p.panel === 'OLED' && p.series !== 'Zephyr' && p.series !== 'Studio' ? ' OLED' : ''} (${p.year})`;
    } else p.short = p.name;
    p._title = tokens(`${p.brand} ${p.line || ''} ${p.name} ${p.year || ''} ${p.size || ''}`);
    p._body = tokens(`${p.panel || ''} ${p.gpu || ''} ${p.cpu || ''} ${CATW[p.cat]} ${p.use.map((u) => USEW[u]).join(' ')} ${p.kg <= 1.6 ? 'lightweight thin portable travel' : ''}`);
  });

  // ---------- Fast lane: Typesense stand-in ----------
  const FILTER = {
    priceMax: (p, v) => p.price <= v, priceMin: (p, v) => p.price >= v, panel: (p, v) => p.panel === v,
    kgMax: (p, v) => p.kg <= v, tierMin: (p, v) => p.tier >= v, hzMin: (p, v) => p.hz >= v,
    use: (p, v) => p.use.includes(v), sizeMin: (p, v) => p.size >= v, size: (p, v) => p.size === v,
  };
  const FIELD = { priceMax: 'price:<=', priceMin: 'price:>=', panel: 'panel:=', kgMax: 'weight_kg:<=', tierMin: 'gpu_tier:>=', hzMin: 'refresh_hz:>=', use: 'use:=', sizeMin: 'screen_in:>=', size: 'screen_in:=' };
  const FL = {
    priceMax: (v) => `Under ${money(v)}`, priceMin: (v) => `${money(v)}+`, panel: (v) => v, kgMax: (v) => `≤ ${v} kg`,
    tierMin: (v) => `${TIER[v]}+`, hzMin: (v) => `${v}Hz+`, use: (v) => USEL[v], sizeMin: (v) => `${v}"+`, size: (v) => `${v}"`,
  };
  const filterBy = (f) => Object.entries(f).map(([k, o]) => FIELD[k] + o.v).join(' && ');

  function lev1(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++e > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return e + (a.length - i) + (b.length - j) <= 1;
  }
  function tokScore(t, words, w) {
    const num = /^\d+$/.test(t);
    let best = 0;
    for (const x of words) {
      if (x === t) return w;
      if (num) continue; // numbers match exactly only (2025 is not a typo of 2026)
      if (t.length >= 2 && x.startsWith(t)) best = Math.max(best, w * 0.7);
      else if (t.length >= 4 && lev1(t, x)) best = Math.max(best, w * 0.5);
    }
    return best;
  }

  function tsSearch(q, filters = {}, boost = null) {
    const toks = tokens(q).filter((t) => !STOP.has(t));
    let rows = P.map((p) => {
      let m = 0, c = 0;
      for (const t of toks) {
        const s = Math.max(tokScore(t, p._title, 3), tokScore(t, p._body, 1));
        if (s) { c++; m += s; }
      }
      return { p, m, c };
    });
    const maxC = Math.max(0, ...rows.map((r) => r.c));
    if (toks.length) rows = rows.filter((r) => maxC > 0 && r.c === maxC); // drop_tokens fallback
    rows = rows.filter((r) => Object.entries(filters).every(([k, o]) => FILTER[k](r.p, o.v)));
    if (boost) rows.forEach((r) => {
      if (r.p.cat !== 'laptop' && boost.use.some((u) => r.p.use.includes(u))) r.m += 0.5;
      if (r.p.cat === 'bag' && r.p.size >= boost.size && r.p.size - boost.size < 2) r.m += 1;
    });
    rows.sort((a, b) => b.m - a.m || b.p.score - a.p.score);
    const ms = Math.round(14 + Math.random() * 22);
    return {
      hits: rows, toks, dropped: toks.length - maxC, ms,
      request: { q, query_by: 'title,specs,category,use', filter_by: filterBy(filters) || undefined, sort_by: '_text_match:desc,poltio_score:desc', drop_tokens_threshold: 1, ...(boost && { boost: `context(${boost.name})` }) },
    };
  }

  // ---------- Slow lane: LLM stand-in ----------
  const QBANK = {
    use: { keys: ['use'], text: "What's it mainly for?", opts: () => [['Gaming', { use: 'gaming' }], ['Creative work', { use: 'creator' }], ['Work & school', { use: 'student' }]] },
    play: { keys: ['tierMin', 'hzMin'], text: 'What do you mostly play?', opts: () => [['Competitive (Valorant, CS2)', { hzMin: 240 }], ['Big AAA games, max settings', { tierMin: 3 }], ['A bit of everything', { tierMin: 2 }]] },
    carry: { keys: ['kgMax', 'sizeMin', 'size'], text: 'Will you carry it around?', opts: () => [['Every day, keep it light', { kgMax: 1.8 }], ['Now and then', { kgMax: 2.3 }], ['It lives on my desk', { sizeMin: 16 }]] },
    screen: { keys: ['panel', 'hzMin'], text: 'Picky about the screen?', opts: () => [['OLED colors', { panel: 'OLED' }], ['Ultra-smooth 240Hz', { hzMin: 240 }], ["Don't mind", {}]] },
    budget: {
      keys: ['priceMax', 'priceMin'], text: "What's your budget?",
      opts: (hits) => {
        const pr = hits.map((h) => h.p.price).sort((a, b) => a - b), r = (x) => Math.round(x / 100) * 100;
        const a = r(pr[Math.floor(pr.length * 0.34)]), b = r(pr[Math.floor(pr.length * 0.67)]);
        return [[`Under ${money(a)}`, { priceMax: a }], [`${money(a)}–${money(b)}`, { priceMin: a, priceMax: b }], [`${money(b)}+`, { priceMin: b }]];
      },
    },
  };

  function extract(q) {
    const f = {}, rm = [], add = [];
    let m;
    if ((m = q.match(/\b(?:under|below|less than|max|up to|<)\s*\$?\s*(\d+(?:[.,]\d+)?)\s*(k)?\b/i))) { f.priceMax = parseFloat(m[1].replace(',', '')) * (m[2] ? 1000 : 1); rm.push(m[0]); }
    if ((m = q.match(/\b(cheap|budget|affordable|inexpensive)\b/i))) { f.priceMax ??= 1200; rm.push(m[0]); }
    if (/\boled\b/i.test(q)) f.panel = 'OLED';
    if ((m = q.match(/\b(1[3-8])(?:\.\d)?\s*(?:"|''|-?inch|in\b)/i))) { f.size = +m[1]; rm.push(m[0]); }
    if ((m = q.match(/\b(light|lightweight|portable|thin|travel)\b/i))) { f.kgMax = 1.8; rm.push(m[0]); }
    if ((m = q.match(/\b(cyberpunk|aaa|elden ring|gta|max settings)\b/i))) { f.tierMin = 3; rm.push(m[0]); add.push('gaming'); }
    if ((m = q.match(/\b(valorant|cs2|esports|competitive|fortnite)\b/i))) { f.hzMin = 240; rm.push(m[0]); add.push('gaming'); }
    let rewrite = rm.reduce((s, x) => s.replace(x, ' '), q);
    if (add.length && !/gam/i.test(rewrite)) rewrite += ' ' + add.join(' ');
    rewrite = rewrite.replace(/\s+/g, ' ').trim() || 'laptop';
    return { f, rewrite };
  }

  async function llm(q) {
    const key = 'ps_llm_' + q.toLowerCase().trim();
    const cached = store.get(key);
    if (cached) return { ...cached, ms: 0, cached: true };
    const ms = Math.round(520 + Math.random() * 380);
    await sleep(ms);
    const { f, rewrite } = extract(q);
    const filters = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, { v, label: FL[k](v), src: 'ai' }]));
    const res = tsSearch(rewrite, filters);
    const hits = res.hits, toks = tokens(rewrite);
    const out = { intent: 'exploratory', rewrite, filters, questions: [], configs: [], noun: 'results' };

    if (toks.some((t) => SERIES.has(t)) && hits.length && hits.length <= 3) {
      // Navigational: the shopper named a model. Pick the newest/base config as the hero, offer siblings.
      out.intent = 'navigational';
      const h = [...hits].sort((a, b) => b.m - a.m || b.p.year - a.p.year || a.p.price - b.p.price)[0].p;
      out.hero = h.id;
      out.configs = P.filter((p) => p.series === h.series && p.line === h.line && p.year === h.year).map((p) => p.id);
    } else if (hits.length >= 5) {
      const laps = hits.filter((h) => h.p.cat === 'laptop');
      const dom = ['gaming', 'creator', 'student', 'work'].find((u) => laps.filter((h) => h.p.use.includes(u)).length >= laps.length * 0.8);
      const use = filters.use?.v || (/gam/i.test(rewrite) ? 'gaming' : dom);
      out.noun = laps.length === hits.length ? (use === 'gaming' ? 'gaming laptops' : 'laptops') : 'products';
      out.questions = !use ? ['use', 'budget', 'carry'] : use === 'gaming' ? ['play', 'carry', 'budget'] : use === 'creator' ? ['screen', 'carry', 'budget'] : ['budget', 'carry', 'screen'];
      out.inferredUse = use;
    } else out.intent = 'specific';
    out.ms = ms;
    store.set(key, out);
    return out;
  }


  // ---------- Debug drawer ----------
  const LOG = [];
  function log(kind, cls, ms, body) {
    LOG.unshift({ kind, cls, ms, body, t: new Date().toLocaleTimeString() });
    LOG.length = Math.min(LOG.length, 12);
    renderDbg();
  }
  function renderDbg() {
    const d = $('#dbg');
    if (!d || d.hidden) return;
    d.innerHTML = `<h3>Under the hood</h3>` + LOG.map((e) => `<div class="le"><b class="k k-${e.cls}">${e.kind}</b>${e.ms != null ? `<span>${e.ms}ms</span>` : ''}<i>${e.t}</i><pre>${esc(JSON.stringify(e.body, null, 1))}</pre></div>`).join('');
  }

  // ---------- Shared rendering ----------
  function art(p) {
    const id = 'g' + p.id.replace(/\W/g, ''), a = `hsl(${p.hue} 75% 58%)`, b = `hsl(${(p.hue + 50) % 360} 70% 26%)`;
    const shapes = {
      laptop: `<rect x="38" y="16" width="124" height="82" rx="6" fill="#1b1f2a"/><rect x="44" y="22" width="112" height="70" rx="2" fill="url(#${id})"/><path d="M22 102h156l-10 12H32z" fill="#c9ced8"/><rect x="88" y="102" width="24" height="3" rx="1.5" fill="#9aa1ad"/>`,
      mouse: `<rect x="72" y="20" width="56" height="94" rx="28" fill="url(#${id})"/><path d="M100 20v38" stroke="#0004" stroke-width="2"/><rect x="97" y="34" width="6" height="14" rx="3" fill="#0005"/>`,
      headset: `<path d="M52 90V68a48 48 0 0 1 96 0v22" fill="none" stroke="#1b1f2a" stroke-width="9"/><rect x="40" y="76" width="28" height="40" rx="10" fill="url(#${id})"/><rect x="132" y="76" width="28" height="40" rx="10" fill="url(#${id})"/>`,
      bag: `<rect x="58" y="28" width="84" height="88" rx="18" fill="url(#${id})"/><rect x="74" y="62" width="52" height="34" rx="8" fill="#0002"/><path d="M82 28v-8a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v8" fill="none" stroke="#1b1f2a" stroke-width="5"/>`,
      monitor: `<rect x="26" y="16" width="148" height="86" rx="5" fill="#1b1f2a"/><rect x="31" y="21" width="138" height="76" rx="2" fill="url(#${id})"/><path d="M92 102h16l6 12H86z" fill="#9aa1ad"/>`,
    };
    return `<svg viewBox="0 0 200 128" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${shapes[p.cat]}</svg>`;
  }
  const WAS = { 'fs-g16': 1999, 'az-14': 1799, 'nv-5': 1399, 'la-13': 1149, 'kv-mouse': 159, 'aw-mon27': 549, 'le-15': 999, 'fd-headset': 179 };
  const stars = (p) => `<span class="rt">★ ${p.rating} <small>(${p.reviews.toLocaleString('en-US')})</small></span>`;
  const price = (p) => `<div class="pr">${money(p.price)}${WAS[p.id] ? ` <s>${money(WAS[p.id])}</s>` : ''}</div>`;
  const card = (p, rank = 0) => `<a class="card" href="product.html?id=${p.id}" data-id="${p.id}" data-rank="${rank}">
      ${WAS[p.id] ? `<span class="tag">-${Math.round((1 - p.price / WAS[p.id]) * 100)}%</span>` : ''}<div class="art">${art(p)}</div>
      <div class="ci"><div class="nm">${esc(p.name)}</div>${p.config ? `<div class="cfg">${p.config}</div>` : ''}<div class="meta">${stars(p)}<span class="ps" title="Poltio product score">Poltio ${p.score}</span></div>${price(p)}<div class="ship">✓ Free delivery tomorrow</div></div></a>`;
  // Compact card used inside the search dropdown.
  const dcard = (p, rank) => `<a class="dcard" href="product.html?id=${p.id}" data-id="${p.id}" data-rank="${rank}"><div class="art">${art(p)}</div><div class="nm">${esc(p.cat === 'laptop' ? p.brand + ' ' + p.line : p.name)}</div>${p.config ? `<div class="cfg">${p.config}</div>` : ''}<div class="dm"><b>${money(p.price)}</b><span class="ps">Poltio ${p.score}</span></div></a>`;

  const getCtx = () => { const c = store.get('ps_ctx'); return c && Date.now() - c.at < 30 * 60e3 ? c : null; };
  const setCtx = (c) => store.set('ps_ctx', c && { ...c, at: Date.now() });

  const SPECS = [
    ['Price', (p) => money(p.price), 'min', 'price'], ['Screen', (p) => `${p.size}" ${p.panel}, ${p.hz}Hz`],
    ['Graphics', (p) => p.gpu, 'max', 'tier'], ['Processor', (p) => p.cpu], ['Memory', (p) => `${p.ram} GB`, 'max', 'ram'],
    ['Storage', (p) => (p.ssd >= 1 ? `${p.ssd} TB` : `${p.ssd * 1000} GB`), 'max', 'ssd'], ['Weight', (p) => `${p.kg} kg`, 'min', 'kg'],
    ['Battery', (p) => `up to ${p.batt} h`, 'max', 'batt'], ['Poltio score', (p) => p.score, 'max', 'score'],
  ];

  const MARK = '<img class="pm" src="assets/poltio-mark.png" alt="">';
  const BY = '<span class="pby">Powered by <img src="assets/poltio-mark.png" alt=""><b>Poltio</b> Guided Search &amp; Magic ✨</span>';
  const ICON = {
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    cart: '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h11L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>',
    mag: '<svg viewBox="0 0 24 24" class="mag"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  };
  function renderShell() {
    $('#hdr').innerHTML = `<div class="demo-bar"><b>Poltio Guided Search</b> demo · fictional store and products · Poltio Search (~30ms) and Poltio AI (~700ms) are simulated in the browser</div>
      <div class="util"><div class="in"><span>🚚 Free next-day delivery on orders over $49</span><span class="hide-m">30-day returns · Price match promise</span><span class="hide-m">Stores · Help · Track order</span></div></div>
      <header class="top"><div class="in hin">
        <a class="logo" href="index.html">voltra<i>.</i></a>
        <div class="sbox" id="sbox"><div class="srow">${ICON.mag}<input id="q" autocomplete="off" spellcheck="false" placeholder="Search laptops, gear, or describe what you need"><kbd id="tabHint" hidden>Tab</kbd><span class="pbadge" title="Poltio Guided Search"><img src="assets/poltio-mark.png" alt="">Guided Search</span><button class="sbtn" tabindex="-1">Search</button></div></div>
        <div class="hic"><a>${ICON.user}<span>Sign in</span></a><a>${ICON.heart}<span>Wishlist</span></a><a class="cart">${ICON.cart}<span>Cart</span><b>2</b></a></div>
        <div class="drop" id="drop" hidden></div>
      </div>
      <nav class="cats"><div class="in"><a href="search.html?q=laptop">Laptops</a><a href="search.html?q=gaming">Gaming</a><a href="search.html?q=monitor">Monitors</a><a href="search.html?q=headset">Audio</a><a href="search.html?q=mouse">Accessories</a><a>Components</a><a>Smart home</a><a class="deal">Black Friday deals</a></div></nav></header>
      <div class="scrim" id="scrim" hidden></div>`;
    $('#ftr').innerHTML = `<div class="in fcols"><div><a class="logo" href="index.html">voltra<i>.</i></a><p>Tech for work, play and everything in between.</p></div>
      <div><b>Shop</b><a>Laptops</a><a>Gaming</a><a>Monitors</a><a>Accessories</a></div><div><b>Help</b><a>Delivery</a><a>Returns</a><a>Warranty</a><a>Contact us</a></div>
      <div><b>Voltra</b><a>About</a><a>Stores</a><a>Careers</a><a>Business</a></div></div><div class="in fbot">© 2026 Voltra (fictional) · Poltio Guided Search</div>`;
    const b = $('#dbgBtn'), d = $('#dbg');
    b.onclick = () => { d.hidden = !d.hidden; b.classList.toggle('on', !d.hidden); renderDbg(); };
  }

  // ======================================================================
  // The search dropdown: searching, AI questions, filters and PDP follow-ups all live here.
  // ======================================================================
  const TRIES = ['gaming laptop', 'Kestrel Blade 14 2026', 'laptop for valorant under $2500', 'OLED laptop for video editing', 'light laptop for college'];
  const S = { q: '', filters: {}, ai: null, loading: false, done: new Set(), hero: null, seq: 0, boost: null, last: null, rewrite: null, qn: null };
  const PG = { page: 'home', p: null, ctx: null, fu: [], cur: 0 };
  const PER = 20;
  const resultsUrl = () => `search.html?q=${enc(S.q.trim())}` + (Object.values(S.filters).some((f) => f.src === 'you') ? '&f=' + enc(Object.entries(S.filters).filter(([, f]) => f.src === 'you').map(([k, f]) => `${k}:${f.v}`).join(',')) : '');
  let llmT;

  function initSearch() {
    const inp = $('#q'), drop = $('#drop');
    const open = () => { drop.hidden = false; $('#scrim').hidden = false; document.body.classList.add('sopen'); renderDrop(); };
    const close = () => { drop.hidden = true; $('#scrim').hidden = true; document.body.classList.remove('sopen'); };
    inp.addEventListener('focus', open);
    inp.addEventListener('input', () => { drop.hidden && open(); startQuery(inp.value); if (!inp.value) tick(); });
    $('#scrim').onclick = close;
    inp.addEventListener('keydown', (e) => {
      const v = inp.value.trim();
      if (e.key === 'Escape') { close(); inp.blur(); }
      else if ((e.key === 'Tab' || e.key === 'Enter') && !v && PG.fu.length) { e.preventDefault(); act(PG.fu[PG.cur]); }
      else if (e.key === 'Enter' && v) submit();
    });
    const submit = () => {
      if (!inp.value.trim() || answerFor(inp.value.trim())) return;
      if (S.hero) { saveSearchCtx(S.hero, 0); location.href = `product.html?id=${S.hero}`; }
      else if (PG.page === 'search') { close(); inp.blur(); } // the page already follows the box live
      else location.href = resultsUrl();
    };
    $('.sbtn').onclick = submit;
    drop.addEventListener('mousedown', (e) => { if (!e.target.closest('a')) e.preventDefault(); }); // keep focus in the box
    drop.addEventListener('click', onDropClick);
    // composedPath, not closest: answering re-renders the dropdown, so the clicked button is already detached.
    document.addEventListener('click', (e) => { const path = e.composedPath(); if (!path.includes(drop) && !path.includes($('#sbox'))) close(); });

    // Placeholder: example queries on home, generated follow-ups on PDP.
    let i = 0;
    const tick = () => {
      if (inp.value) return;
      if (PG.fu.length) { inp.placeholder = `✦ ${PG.fu[PG.cur].text}`; $('#tabHint').hidden = false; $('#sbox').classList.add('ready'); drop.querySelectorAll('.fu').forEach((r, j) => r.classList.toggle('cur', j === PG.cur)); }
      else inp.placeholder = `Try “${TRIES[i++ % TRIES.length]}”`;
    };
    setTimeout(() => { tick(); setInterval(() => { if (inp.value) return; if (PG.fu.length) PG.cur = (PG.cur + 1) % Math.min(PG.fu.length, 4); tick(); }, 3500); }, PG.fu.length ? 380 : 2500);
  }

  function startQuery(q, preset) {
    S.cmp = null; S.pg = 0;
    S.q = q; S.done = new Set(); S.hero = null; S.ai = null; S.rewrite = null;
    S.filters = Object.fromEntries(Object.entries(preset || {}).map(([k, v]) => [k, { v, label: FL[k](v), src: 'you' }]));
    clearTimeout(llmT);
    if (!q.trim() || answerFor(q)) { S.loading = false; return renderDrop(); }
    runFast();
    S.loading = true; renderDrop();
    llmT = setTimeout(runLLM, 380); // wait for a typing pause before spending a Poltio AI call
  }

  async function runLLM() {
    const seq = ++S.seq;
    const out = await llm(S.q);
    if (seq !== S.seq) return;
    S.loading = false; S.ai = out; S.rewrite = out.rewrite;
    for (const [k, v] of Object.entries(out.filters)) if (!S.filters[k]) S.filters[k] = v;
    S.hero = out.hero || null;
    log('Poltio AI', 'ai', out.ms, { cached: !!out.cached, input: { query: S.q, facets: 'from Poltio Search facet_counts' }, output: { intent: out.intent, rewrite: out.rewrite, filters: Object.fromEntries(Object.entries(out.filters).map(([k, o]) => [k, o.v])), questions: out.questions, configs: out.configs } });
    runFast(); renderDrop();
  }

  function runFast() {
    const res = (S.last = tsSearch(S.rewrite ?? S.q, S.filters, S.boost));
    log('Poltio Search', 'ps', res.ms, { ...res.request, found: res.hits.length, ...(res.dropped && { dropped_tokens: res.dropped }) });
  }

  function nextQuestion() {
    const a = S.ai;
    if (!a || a.intent !== 'exploratory') return null;
    const base = S.last.hits, total = base.length;
    if (total < 3) return null;
    for (const id of a.questions.filter((id) => !S.done.has(id))) {
      const qd = QBANK[id];
      if (qd.keys.some((k) => S.filters[k])) continue;
      const opts = qd.opts(base).map(([l, f]) => {
        const patch = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, { v, label: FL[k](v), src: 'you' }]));
        return { l, patch, n: Object.keys(f).length ? tsSearch(S.rewrite, { ...S.filters, ...patch }, S.boost).hits.length : total };
      }).filter((o) => o.n > 0);
      if (opts.length >= 2 && opts.some((o) => o.n < total)) return { id, text: qd.text, opts, step: a.questions.indexOf(id) + 1, of: a.questions.length };
    }
    return null;
  }

  const answerFor = (v) => PG.p && isQuestion(v) && ask(PG.p, v);

  function renderDrop() {
    if (PG.page === 'search') renderResults();
    const drop = $('#drop');
    if (drop.hidden) return;
    const v = S.q.trim();
    if (S.cmp && !v) return (drop.innerHTML = compareView(PG.p, byId[S.cmp]));
    if (!v) return (drop.innerHTML = PG.page === 'pdp' ? fuView() : homeView());
    const ans = answerFor(v);
    if (ans) return (drop.innerHTML = `<div class="dcol"><div class="dai"><div class="dh">${MARK}Poltio AI · from this product's specs</div><p class="ans">${esc(ans)}</p></div><div class="dres">${dcard(PG.p, 0)}</div></div><div class="dfoot">${BY}<span>Asked on ${esc(PG.p.short)}</span><span>Ask about battery, weight, games, screen, memory…</span></div>`);
    drop.innerHTML = `<div class="dcol"><div class="dai">${aiPanel()}</div><div class="dres">${resultsPanel()}</div></div>
      <div class="dfoot">${BY}<span class="lat"><span class="l-ps">Poltio Search ${S.last.ms}ms</span>${S.ai ? `<span class="l-ai">Poltio AI ${S.ai.cached ? 'cached' : S.ai.ms + 'ms'}</span>` : S.loading ? '<span class="l-ai">Poltio AI …</span>' : ''}</span>${S.boost ? `<span>✦ Ranked with context: ${esc(S.boost.name)}</span>` : ''}<span>${S.last.hits.length} result${S.last.hits.length === 1 ? '' : 's'}</span></div>`;
  }

  function aiPanel() {
    const a = S.ai, hits = S.last.hits;
    const pills = Object.keys(S.filters).length ? `<div class="pills">${Object.entries(S.filters).map(([k, f]) => `<button class="pill ${f.src}" data-k="${k}" title="${f.src === 'ai' ? 'Understood from your query' : 'Your answer'}">${f.src === 'ai' ? '✦ ' : ''}${esc(f.label)}<span>×</span></button>`).join('')}</div>` : '';
    if (!a) return `<div class="ai-line think">${MARK} Poltio AI is reading “${esc(S.q)}”…</div>` + pills;
    if (a.intent === 'navigational') {
      const h = byId[S.hero];
      return `<div class="ai-line">${MARK} Found it: <b>${esc(h.name)}</b>.${a.configs.length > 1 ? ` It comes in ${a.configs.length} configurations:` : ''}</div>` + pills +
        (a.configs.length > 1 ? `<div class="aq"><div class="aq-o">${a.configs.map((id) => { const p = byId[id]; return `<button data-pick="${id}" class="${id === S.hero ? 'sel' : ''}"><span>${p.panel} ${p.hz}Hz · ${p.gpu}</span><small>${money(p.price)}</small></button>`; }).join('')}</div></div>` : '');
    }
    const qn = (S.qn = nextQuestion());
    let line;
    if (!hits.length) line = 'No matches with these filters. Remove one to widen the search.';
    else if (qn) line = `${hits.length} ${a.noun} match. Let's narrow it down:`;
    else {
      const t = hits[0].p;
      const why = t.cat === 'laptop' ? `${t.gpu}, ${t.kg} kg, ${t.size}" ${t.panel}` : `${t.rating}★ from ${t.reviews.toLocaleString('en-US')} reviews`;
      line = `${hits.length === 1 ? '1 match' : `${hits.length} matches`}. Top pick: <b>${esc(t.short)}</b> (${why}).`;
    }
    return `<div class="ai-line">${MARK} ${line}</div>` + pills + (qn ? `<div class="aq">
      <div class="aq-t">${qn.text}<span class="aq-n">${qn.step}/${qn.of}</span></div>
      <div class="aq-o">${qn.opts.map((o, i) => `<button data-i="${i}"><span>${esc(o.l)}</span><small>${o.n}</small></button>`).join('')}<button class="skip" data-skip>Skip question</button></div></div>` : '');
  }

  function resultsPanel() {
    const hits = S.last.hits;
    if (!hits.length) return `<p class="empty">Nothing matches yet.</p>`;
    if (S.ai?.intent === 'navigational' && S.hero) {
      const h = byId[S.hero], fam = P.filter((p) => p.series === h.series && p.id !== h.id).slice(0, 3);
      return heroCard(h) + `<div class="dsub">More in the ${esc(h.brand)} ${esc(h.series)} line</div><div class="dgrid three">${fam.map((p, i) => dcard(p, i + 1)).join('')}</div>`;
    }
    return `<div class="dgrid">${hits.slice(0, 8).map((h, i) => dcard(h.p, i)).join('')}</div>` + (hits.length > 8 ? `<a class="seeall" href="${resultsUrl()}">See all ${hits.length} results →</a>` : '');
  }

  const heroCard = (h) => `<a class="dhero" href="product.html?id=${h.id}" data-id="${h.id}" data-rank="0"><span class="ribbon">✦ Exact match</span><div class="art">${art(h)}</div><div><div class="brand">${h.brand}</div><div class="nm">${esc(h.name)}</div><div class="cfg">${h.config}</div><div class="meta">${stars(h)}<span class="ps">Poltio ${h.score}</span></div>${price(h)}<span class="btn">View product</span></div></a>`;

  function homeView() {
    const trend = ['kb14-26-oled', 'az-14', 'fs-g16', 'la-13'].map((id) => byId[id]);
    return `<div class="dcol"><div class="dai"><div class="dh">Popular searches</div>${TRIES.map((t) => `<button class="tryrow" data-try="${esc(t)}">${ICON.mag}${esc(t)}</button>`).join('')}
      <p class="hint">✦ Search for a model, or describe what you need in your own words. Poltio AI asks a few quick questions when your search is broad.</p></div>
      <div class="dres"><div class="dsub first">Trending now</div><div class="dgrid">${trend.map((p, i) => dcard(p, i)).join('')}</div></div></div><div class="dfoot">${BY}<span>Search a model, or just describe what you need</span></div>`;
  }

  function fuView() {
    const { ctx, fu, p } = PG;
    const seen = ctx?.seen?.map((id) => byId[id]).filter((o) => o && o.id !== p.id).slice(0, 3) || [];
    const right = seen.length ? `<div class="dsub first">Also in your results for “${esc(ctx.q)}”</div><div class="dgrid three">${seen.map((o, i) => dcard(o, i)).join('')}</div>`
      : `<div class="dsub first">Others also viewed</div><div class="dgrid three">${P.filter((o) => o.cat === p.cat && o.id !== p.id && o.use.some((u) => p.use.includes(u))).sort((a, b) => b.score - a.score).slice(0, 3).map((o, i) => dcard(o, i)).join('')}</div>`;
    return `<div class="dcol"><div class="dai"><div class="dh">${ctx ? `${MARK}Picked up from your search for <b>“${esc(ctx.q)}”</b>${ctx.answers?.length ? ` · ${ctx.answers.map(esc).join(', ')}` : ''}` : `${MARK}Suggested for this product`}</div>
      ${fu.map((f, i) => `<button class="fu${i === PG.cur ? ' cur' : ''}" data-f="${i}"><b>${esc(f.text)}</b><span>${esc(f.sub)}</span></button>`).join('')}</div>
      <div class="dres">${right}</div></div><div class="dfoot">${BY}<span><kbd>Tab</kbd> accepts the highlighted suggestion</span><span>Or ask anything about this ${p.cat === 'laptop' ? 'laptop' : 'product'}</span></div>`;
  }

  function saveSearchCtx(id, rank) {
    setCtx({ q: S.q, intent: S.ai?.intent || 'unknown', answers: Object.values(S.filters).map((f) => f.label), filters: S.filters, seen: S.last.hits.slice(0, 6).map((h) => h.p.id), product: id, rank: rank + 1, trail: [id] });
  }

  function onDropClick(e) {
    const a = e.target.closest('a[data-id]');
    if (a) {
      if (S.q.trim()) saveSearchCtx(a.dataset.id, +a.dataset.rank);
      else if (PG.ctx) setCtx({ ...PG.ctx, product: a.dataset.id, trail: [...(PG.ctx.trail || []), a.dataset.id] });
      else setCtx(null);
      return;
    }
    const b = e.target.closest('button');
    if (!b) return;
    const inp = $('#q');
    if (b.dataset.back != null) { S.cmp = null; return renderDrop(); }
    if (b.dataset.keep != null) { S.cmp = null; return $('#scrim').click(); }
    if (b.dataset.cmp) { S.cmp = b.dataset.cmp; return renderDrop(); }
    if (b.dataset.try) { inp.value = b.dataset.try; return startQuery(inp.value); }
    if (b.dataset.f) return act(PG.fu[+b.dataset.f]);
    if (b.dataset.pick) { S.hero = b.dataset.pick; return renderDrop(); }
    if (b.dataset.k) { delete S.filters[b.dataset.k]; S.pg = 0; runFast(); return renderDrop(); }
    const qn = S.qn;
    if (!qn) return;
    if (b.dataset.skip != null || b.dataset.i != null) {
      S.done.add(qn.id);
      if (b.dataset.i != null) Object.assign(S.filters, qn.opts[+b.dataset.i].patch);
      S.pg = 0; runFast(); renderDrop();
    }
  }

  // Follow-up actions on the PDP. Searches run right here in the dropdown.
  function act(f) {
    const inp = $('#q'), { ctx } = PG;
    if (f.go) { if (ctx) setCtx({ ...ctx, product: f.go, trail: [...(ctx.trail || []), f.go] }); location.href = `product.html?id=${f.go}`; }
    else if (f.compare) { S.cmp = f.compare; log('Compare', 'ctx', null, { a: PG.p.id, b: f.compare, source: 'session: seen in results' }); renderDrop(); }
    else if (f.ask) { inp.value = f.text; S.q = f.text; inp.focus(); renderDrop(); }
    else if (f.search) { inp.value = f.search; inp.focus(); startQuery(f.search, f.filters); }
  }

  // ======================================================================
  // Pages
  // ======================================================================
  function initHome() {
    const deals = Object.keys(WAS).map((id) => byId[id]).slice(0, 5);
    const gaming = P.filter((p) => p.cat === 'laptop' && p.use.includes('gaming')).sort((a, b) => b.score - a.score).slice(0, 5);
    const hero = byId['kb14-26-oled'];
    const cats = [['Laptops', 'az-16'], ['Gaming', 'fs-g16'], ['Monitors', 'aw-mon27'], ['Audio', 'fd-headset'], ['Mice', 'kv-mouse'], ['Bags', 'lt-bp14']];
    $('#page').innerHTML = `
      <section class="banners">
        <div class="bmain"><div class="btxt"><span class="eyebrow">New · Kestrel Blade 14 (2026)</span><h1>OLED. RTX 5070.<br>1.65 kg.</h1><p>The 14-inch gaming laptop that fits in any bag. From ${money(byId['kb14-26'].price)}.</p><a class="btn light" href="product.html?id=${hero.id}">Shop now</a></div><div class="bart">${art(hero)}</div></div>
        <a class="bside b1" href="product.html?id=la-13"><span class="eyebrow">Back to school</span><b>Laptops for class from ${money(549)}</b><span class="go">Shop student deals →</span>${art(byId['la-13'])}</a>
        <a class="bside b2" href="product.html?id=kv-mouse"><span class="eyebrow">Black Friday</span><b>Gaming gear up to 30% off</b><span class="go">See the deals →</span>${art(byId['kv-mouse'])}</a>
      </section>
      <section class="usps"><div>🚚<b>Free next-day delivery</b><span>On orders over $49</span></div><div>↩︎<b>30-day returns</b><span>No questions asked</span></div><div>💳<b>0% financing</b><span>Up to 24 months</span></div><div>🏷️<b>Price match</b><span>Seen it cheaper? We'll match it</span></div></section>
      <h2 class="sec">Shop by category</h2>
      <section class="cattiles">${cats.map(([n, id]) => `<a class="ctile" href="product.html?id=${id}">${art(byId[id])}<b>${n}</b></a>`).join('')}</section>
      <h2 class="sec">Black Friday deals <a class="more">See all deals →</a></h2><section class="row">${deals.map((p, i) => card(p, i)).join('')}</section>
      <section class="promo"><div><span class="eyebrow">Voltra Trade-in</span><h3>Get up to $400 for your old laptop</h3><p>Instant quote, free pickup, credit on your new machine.</p></div><a class="btn">Get a quote</a></section>
      <h2 class="sec">Best-rated gaming laptops <a class="more">See all →</a></h2><section class="row">${gaming.map((p, i) => card(p, i)).join('')}</section>
      <section class="brands">${['Kestrel', 'Fenrir', 'Arcwave', 'Nimbus', 'Lumo'].map((b) => `<span>${b}</span>`).join('')}</section>`;
    // Browsing (not searching) clears the arrival context.
    $('#page').addEventListener('click', (e) => { if (e.target.closest('a[href^="product.html"]')) setCtx(null); });
  }

  const isQuestion = (q) => /\?\s*$|^(does|do|is|are|can|will|how|what|which|should|would|has)\b/i.test(q.trim());

  function ask(p, q) {
    if (p.cat !== 'laptop') return null;
    const oled = P.find((s) => s.series === p.series && s.size === p.size && s.year === p.year && s.panel === 'OLED' && s.id !== p.id);
    const game = ['No dedicated graphics, so light games only. Cloud gaming works great though.', 'Esports titles run easily at high fps; AAA games at 1080p medium.', 'Yes for most: AAA games at 1080p high, esports titles at 165+ fps.', 'Yes. The RTX 5070 handles AAA games at 1440p high settings, around 60–90 fps.', 'Absolutely. The RTX 5080 runs AAA games at 1440p max settings, often 100+ fps.'][p.tier];
    const R = [
      [/batter|unplug|charge|hours/, () => `Up to ${p.batt} hours of browsing and video. ${p.tier ? `Gaming on battery is closer to ${p.tier >= 3 ? '1 hour' : '1.5 hours'}, so plug in for full GPU power.` : ''}`],
      [/weigh|heavy|light|carry|backpack|portable/, () => `${p.kg} kg. ${p.kg <= 1.7 ? 'Easy to carry every day.' : p.kg <= 2.2 ? 'Fine to carry now and then.' : 'On the heavy side, best kept on a desk.'}`],
      [/aaa|cyberpunk|game|gaming|fps|play|run|1440|valorant|cs2/, () => game],
      [/oled|screen|display|hz|refresh|bright/, () => `${p.size}" ${p.panel} panel at ${p.hz}Hz.${oled ? ` There's an OLED version for ${money(oled.price - p.price)} more.` : ''}`],
      [/ram|memory|upgrad/, () => `${p.ram} GB. ${p.ram < 32 ? 'Two SO-DIMM slots, upgradable to 64 GB.' : 'Plenty for gaming and creative work for years.'}`],
      [/storage|ssd|space|\btb\b/, () => `${p.ssd >= 1 ? p.ssd + ' TB' : p.ssd * 1000 + ' GB'} NVMe SSD, with a free second M.2 slot.`],
      [/cpu|processor/, () => `${p.cpu}.`],
    ];
    const r = R.find(([re]) => re.test(q.toLowerCase()));
    return r ? r[1]() : null;
  }

  function followups(p, ctx) {
    const V = [], C = [], A = [], X = [];
    const diff = (d) => (d > 0 ? `+${money(d)}` : `${money(-d)} less`);
    for (const s of P.filter((s) => s.series && s.series === p.series && s.id !== p.id)) {
      if (s.size === p.size && s.year === p.year && s.panel !== p.panel) V.push({ text: s.panel === 'OLED' ? 'Want the OLED version?' : `Want the ${s.panel} version?`, sub: `${s.config} · ${diff(s.price - p.price)}`, go: s.id });
      else if (s.size !== p.size && s.year === p.year) V.push({ text: `Prefer the ${s.size}" ${s.line}?`, sub: `${s.config} · ${diff(s.price - p.price)}`, go: s.id });
      else if (s.year < p.year && s.size === p.size) V.push({ text: `Last year's ${s.line} is ${money(p.price - s.price)} less`, sub: `${s.config} · ${s.reviews.toLocaleString('en-US')} reviews`, go: s.id });
    }
    if (ctx?.seen) {
      const o = ctx.seen.map((id) => byId[id]).find((o) => o && o.id !== p.id && o.cat === p.cat && !ctx.trail?.includes(o.id));
      if (o) C.push({ text: `Compare with ${o.short}?`, sub: `It was #${ctx.seen.indexOf(o.id) + 1} in your results for “${ctx.q}”`, compare: o.id });
    }
    if (p.cat === 'laptop') {
      const f = { tierMin: p.tier, priceMax: p.price - 100 };
      const cheaper = tsSearch('laptop', Object.fromEntries(Object.entries(f).map(([k, v]) => [k, { v }]))).hits;
      if (p.tier && cheaper.length) A.push({ text: `Same ${TIER[p.tier]}-class power for less?`, sub: `${cheaper.length} options from ${money(Math.min(...cheaper.map((h) => h.p.price)))}`, search: 'laptop', filters: f });
      const lf = { tierMin: p.tier, kgMax: +(p.kg - 0.2).toFixed(1) };
      const lighter = tsSearch('laptop', Object.fromEntries(Object.entries(lf).map(([k, v]) => [k, { v }]))).hits;
      if (lighter.length && (ctx?.filters?.kgMax || p.kg > 2)) A.push({ text: `Something lighter with the same power?`, sub: `${lighter.length} under ${lf.kgMax} kg`, search: 'laptop', filters: lf });
      const gaming = p.use.includes('gaming');
      X.push({ text: gaming ? 'Will it run AAA games at max settings?' : ctx?.filters?.kgMax ? 'How heavy is it, really?' : 'How long does the battery last?', sub: 'Answered from this product\'s specs', ask: true });
      if (gaming) A.push({ text: 'Add a gaming mouse to go with it?', sub: 'Top rated by Poltio score', search: 'gaming mouse' });
      A.push({ text: `A backpack that fits a ${p.size}" laptop?`, sub: 'Sized for this model', search: 'backpack' });
    }
    // Arrival decides the order: named a model → variants first; browsed → compare & alternatives first.
    const order = !ctx || ctx.intent === 'navigational' ? [V.slice(0, 3), X, C, A, V.slice(3)] : [C, V.slice(0, 2), X, A, V.slice(2)];
    return order.flat();
  }

  function initPdp() {
    const p = byId[new URLSearchParams(location.search).get('id')] || P[0];
    let ctx = getCtx();
    if (ctx && ctx.product !== p.id) ctx = null;
    Object.assign(PG, { page: 'pdp', p, ctx, fu: followups(p, ctx) });
    S.boost = { use: p.use, size: p.size, name: p.short };
    document.title = `${p.name} · Voltra`;

    log('Context', 'ctx', null, ctx ? { arrived_from: `search “${ctx.q}”`, intent: ctx.intent, answers: ctx.answers, clicked_rank: ctx.rank, seen: ctx.seen, trail: ctx.trail } : { arrived_from: 'direct / browsing' });
    log('Poltio AI', 'ai', 380, { task: 'follow-ups', candidates: 'catalog graph (same series ± one attribute) + session + Poltio Search counts', note: 'phrasing only, cacheable per product × intent', out: PG.fu.map((f) => f.text) });

    const crumbs = ctx ? `<a href="index.html">Home</a> › <a class="fromq" data-q="${esc(ctx.q)}">Search: “${esc(ctx.q)}”</a>` + (ctx.trail || []).slice(0, -1).map((id) => ` › <a href="product.html?id=${id}">${esc(byId[id].short)}</a>`).join('') + ' › '
      : `<a href="index.html">Home</a> › ${p.cat === 'laptop' ? `<a>Laptops</a> › ${p.use.includes('gaming') ? '<a>Gaming laptops</a> › ' : ''}` : '<a>Accessories</a> › '}`;
    const fam = p.series ? P.filter((s) => s.series === p.series) : [];
    const feats = p.cat === 'laptop' ? [`${p.size}" ${p.panel} display at ${p.hz}Hz`, `${p.gpu} graphics${p.tier ? ' with DLSS 4' : ''}`, `${p.cpu}, ${p.ram} GB memory`, `Up to ${p.batt} hours battery, ${p.kg} kg`] : ['Free next-day delivery', '2-year Voltra warranty', '30-day returns'];
    const also = P.filter((o) => o.id !== p.id && o.cat === p.cat && o.use.some((u) => p.use.includes(u))).sort((a, b) => b.score - a.score).slice(0, 5);
    $('#page').innerHTML = `<nav class="crumb">${crumbs}<span>${esc(p.short)}</span></nav>
      <div class="pdp"><div class="gal"><div class="art big">${art(p)}</div><div class="thumbs">${[0, 1, 2, 3].map((i) => `<span class="${i ? '' : 'sel'}" style="filter:hue-rotate(${i * 8}deg) brightness(${1 - i * 0.04})">${art(p)}</span>`).join('')}</div></div>
      <div class="info">
        <div class="brand">${p.brand}</div><h1>${esc(p.name)}</h1>${p.config ? `<div class="cfg">${p.config}</div>` : ''}
        <div class="meta">${stars(p)}<span class="ps" title="Poltio product score">Poltio score ${p.score}</span><span class="sku">SKU ${p.id.toUpperCase()}</span></div>
        <div class="pbox">${price(p)}<div class="fin">or ${money(Math.ceil(p.price / 24))}/mo for 24 months at 0% APR</div>
          ${fam.length > 1 ? `<div class="fam"><div class="lbl">Configuration</div>${fam.map((s) => `<a href="product.html?id=${s.id}" class="${s.id === p.id ? 'sel' : ''}"><b>${s.size}" ${s.panel}</b><span>${s.gpu} · ${s.year}</span><span>${money(s.price)}</span></a>`).join('')}</div>` : ''}
          <div class="stock">● In stock · Order in the next 4h 12m for delivery tomorrow</div>
          <div class="buyrow"><button class="btn buy">Add to cart</button><button class="btn ghost">${ICON.heart}</button></div>
          <ul class="trust"><li>2-year Voltra warranty included</li><li>Free returns within 30 days</li><li>Pick up today at 3 stores near you</li></ul></div>
        <h3>Key features</h3><ul class="feats">${feats.map((f) => `<li>${f}</li>`).join('')}</ul>
        ${p.cat === 'laptop' ? `<h3>Specifications</h3><table class="specs">${SPECS.slice(1, 8).map(([l, f]) => `<tr><th>${l}</th><td>${f(p)}</td></tr>`).join('')}</table>` : ''}
      </div></div>
      <h2 class="sec">Customers also viewed</h2><section class="row">${also.map((o, i) => card(o, i)).join('')}</section>`;

    // Moving between PDPs keeps the arrival context; the crumb reopens the search in the dropdown.
    $('#page').addEventListener('click', (e) => {
      const q = e.target.closest('.fromq');
      if (q) { e.preventDefault(); const inp = $('#q'); inp.value = q.dataset.q; inp.focus(); startQuery(inp.value, Object.fromEntries(Object.entries(ctx.filters || {}).filter(([, f]) => f.src === 'you').map(([k, f]) => [k, f.v]))); return; }
      const a = e.target.closest('a[href^="product.html"]');
      if (!a) return;
      const id = new URL(a.href).searchParams.get('id');
      setCtx(ctx ? { ...ctx, product: id, trail: [...(ctx.trail || []), id] } : null);
    });
  }

  // ======================================================================
  // Full results page: the same experience as the dropdown (AI panel + Poltio Search), 20 per page.
  // ======================================================================
  const SORTS = { rel: ['Best match'], price: ['Price: low to high', (a, b) => a.p.price - b.p.price], '-price': ['Price: high to low', (a, b) => b.p.price - a.p.price], score: ['Poltio score', (a, b) => b.p.score - a.p.score], rating: ['Customer rating', (a, b) => b.p.rating - a.p.rating] };

  function initResults() {
    const u = new URLSearchParams(location.search), q = u.get('q') || '';
    const preset = Object.fromEntries((u.get('f') || '').split(',').filter(Boolean).map((kv) => kv.split(':')).filter(([k]) => FL[k]).map(([k, v]) => [k, isNaN(v) ? v : +v]));
    PG.page = 'search'; S.sort = SORTS[u.get('sort')] ? u.get('sort') : 'rel';
    $('#q').value = q;
    startQuery(q, preset);
    S.pg = Math.max(0, (+u.get('pg') || 1) - 1); renderResults();
    if (!q.trim()) $('#page').innerHTML = `<p class="empty" style="padding:40px 0">Type in the search box to see results.</p>`;
    $('#page').addEventListener('click', (e) => {
      const b = e.target.closest('[data-pg]');
      if (b) { S.pg = +b.dataset.pg; renderResults(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
      onDropClick(e); // questions, filter pills, config chips and card clicks behave exactly like in the dropdown
    });
    $('#page').addEventListener('change', (e) => { if (e.target.id === 'sort') { S.sort = e.target.value; S.pg = 0; renderResults(); } });
  }

  function renderResults() {
    const v = S.q.trim();
    if (!v || !S.last) return;
    const cmp = SORTS[S.sort][1], hits = cmp ? [...S.last.hits].sort(cmp) : S.last.hits;
    const pages = Math.max(1, Math.ceil(hits.length / PER)), pg = (S.pg = Math.min(S.pg, pages - 1)), off = pg * PER;
    const hero = !pg && !cmp && S.ai?.intent === 'navigational' && S.hero ? byId[S.hero] : null;
    const list = hits.filter((h) => h.p !== hero).slice(off, off + PER);
    document.title = `“${v}” · Voltra`;
    history.replaceState(null, '', resultsUrl() + (S.sort !== 'rel' ? `&sort=${S.sort}` : '') + (pg ? `&pg=${pg + 1}` : ''));
    const nums = [...Array(pages).keys()].filter((i) => pages <= 7 || i < 1 || i >= pages - 1 || Math.abs(i - pg) <= 1);
    const pager = pages < 2 ? '' : `<nav class="pager"><button data-pg="${pg - 1}" ${pg ? '' : 'disabled'}>‹ Prev</button>${nums.map((i, j) => (j && i - nums[j - 1] > 1 ? '<span>…</span>' : '') + `<button data-pg="${i}" class="${i === pg ? 'cur' : ''}">${i + 1}</button>`).join('')}<button data-pg="${pg + 1}" ${pg < pages - 1 ? '' : 'disabled'}>Next ›</button></nav>`;
    $('#page').innerHTML = `<nav class="crumb"><a href="index.html">Home</a> › <span>Search: “${esc(v)}”</span></nav>
      <div class="srp"><aside class="dai sai">${aiPanel()}<div class="slat">${BY}</div></aside><section>
        <div class="sbar"><h1>${hits.length} result${hits.length === 1 ? '' : 's'} for “${esc(v)}”<small>${hits.length ? `Showing ${off + 1}–${Math.min(off + PER, hits.length)}` : ''}</small></h1>
          <label>Sort by <select id="sort">${Object.entries(SORTS).map(([k, [l]]) => `<option value="${k}" ${k === S.sort ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
        ${hero ? heroCard(hero) : ''}
        ${hits.length ? `<div class="sgrid">${list.map((h, i) => card(h.p, off + i)).join('')}</div>` : '<p class="empty">No products match. Remove a filter on the left to widen the search.</p>'}
        ${pager}</section></div>`;
  }

  // Compare lives in the dropdown: a Poltio AI verdict on the left, the spec table on the right.
  function compareView(a, b) {
    const better = (p, o, w, k) => w && p[k] !== o[k] && (w === 'min' ? p[k] < o[k] : p[k] > o[k]);
    const cell = (p, o, [, f, w, k]) => `<td class="${better(p, o, w, k) ? 'win' : ''}">${f(p)}</td>`;
    const wins = (p, o) => SPECS.filter(([l, , w, k]) => l !== 'Poltio score' && better(p, o, w, k)).map(([l, f, , k]) =>
      k === 'price' ? `${money(o.price - p.price)} cheaper` : k === 'kg' ? `${(o.kg - p.kg).toFixed(2).replace(/0$/, '')} kg lighter` : `more ${l.toLowerCase()} (${f(p)})`);
    const wa = wins(a, b), wb = wins(b, a);
    const others = (PG.ctx?.seen || []).map((id) => byId[id]).filter((o) => o && o.cat === a.cat && o.id !== a.id && o.id !== b.id).slice(0, 3);
    return `<div class="dcol"><div class="dai"><button class="back" data-back>← Back to suggestions</button>
        <div class="dh">${MARK}Poltio AI · side by side</div>
        <p class="verdict"><b>${esc(a.short)}</b> (this one): ${wa.length ? wa.join(', ') : 'no clear spec advantage'}.</p>
        <p class="verdict"><b>${esc(b.short)}</b>: ${wb.length ? wb.join(', ') : 'no clear spec advantage'}.</p>
        <p class="verdict sum">${a.tier !== b.tier ? `Pick ${esc((a.tier > b.tier ? a : b).short)} for max game performance, ${esc((a.tier > b.tier ? b : a).short)} to save ${money(Math.abs(a.price - b.price))}.` : `Same graphics class, so it comes down to ${a.kg !== b.kg ? 'weight and ' : ''}price.`}</p>
        ${others.length ? `<div class="dsub">Compare with another from your search</div>${others.map((o) => `<button class="tryrow" data-cmp="${o.id}">⇄ ${esc(o.short)}<small>${money(o.price)}</small></button>`).join('')}` : ''}</div>
      <div class="dres"><table class="specs cmp"><tr><th></th>${[a, b].map((p) => `<th><div class="art">${art(p)}</div>${esc(p.short)}</th>`).join('')}</tr>
        ${SPECS.map((s) => `<tr><th>${s[0]}</th>${cell(a, b, s)}${cell(b, a, s)}</tr>`).join('')}
        <tr><th></th><td><button class="btn" data-keep>Keep this one</button></td><td><a class="btn ghost" href="product.html?id=${b.id}" data-id="${b.id}" data-rank="0">Go to ${esc(b.short)}</a></td></tr></table></div></div><div class="dfoot">${BY}<span>Green = better on that spec</span></div>`;
  }

  renderShell();
  const pg = document.body.dataset.page;
  if (pg === 'pdp') initPdp(); else if (pg === 'search') initResults(); else initHome();
  initSearch();
})();
