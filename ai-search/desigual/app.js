// Poltio AI Search on a Desigual dresses listing page. Everything runs in the browser: read() stands in for the
// LLM intent layer, rank() for the recommendation algorithm, and the summary/"why" lines for LLM explanations.
// Search opens "Ask Desigual", a Poltio chat in a dropdown that works like Ask Tuiss / Ask KIKO in store-front/: it asks
// what is still missing (up to four questions) with the live "Find Your Dress" questions (flow.js), then shows its top picks.
(() => {
  const P = window.PRODUCTS;
  const FLOW = window.FLOW;
  const MARK = '../assets/poltio-mark.png';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const eur = (n) => n.toFixed(2).replace('.', ',') + ' €';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const img = (p, w = 480) => window.IMG_BASE + p + `?sw=${w}&sfrm=jpg`;
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  // Season is derived: sleeves and fabric say more than the copy does.
  P.forEach((p) => {
    const warm = p.fabric.some((f) => ['velvet', 'wool', 'knit'].includes(f));
    p.season = p.sleeve === 'long' || p.sleeve === '3/4' || p.fabric.includes('velvet') || p.fabric.includes('wool') ? 'winter'
      : (p.sleeve === 'none' || p.sleeve === 'short') && !warm ? 'summer' : '';
    p.shine = /velvet|shimmer|metallic|rhinestone|iridescent|sequin|satin/i.test(p.name + ' ' + p.blurb);
    p.occ = p.occ.filter((o) => o !== 'winter' && o !== 'summer');
    p.colors = [p.color, ...['navy', 'burgundy', 'beige'].filter((c) => new RegExp(`\\b${c}\\b`, 'i').test(p.name + ' ' + p.blurb))];
    p.sils = p.fit === 'fitted' || p.fit === 'slim' ? ['fitted'] : p.fit === 'straight' || p.fit === 'regular' ? ['straight'] : [];
    if (/flared|a-line|skater/i.test(p.blurb)) p.sils.push('flared');
  });
  // Where the Find Your Dress content tagged a product, its answer wins.
  const tagged = (group, fn) => Object.entries(FLOW.tags[group]).forEach(([v, ids]) => ids.split(',').forEach((id) => { const p = P.find((x) => x.id === id); if (p) fn(p, v); }));
  const clear = new Set();
  tagged('color', (p, v) => { if (!p.colors.includes(v)) p.colors.push(v); });
  tagged('sleeve', (p, v) => { p.sleeve = v; });
  tagged('fit', (p, v) => { if (!clear.has(p)) { clear.add(p); p.sils = []; } p.sils.push(v); });

  // ---------- Vocabulary ----------
  const COLORS = { black: /black/, white: /white|ivory|cream/, navy: /navy/, blue: /blue|denim/, green: /green|khaki|olive/, red: /\bred\b/, burgundy: /burgundy|wine|bordeaux|maroon/, beige: /beige|nude|sand|camel/, pink: /pink|fuchsia/, purple: /purple|lilac|violet/, yellow: /yellow|mustard/, orange: /orange/, brown: /brown|chocolate/, grey: /gr[ae]y/, multicolor: /colou?rful|multicolou?r|vibrant|bright colou?rs|rainbow/ };
  const OCC = {
    wedding: { rx: /wedding|guest|ceremony|christening|baptism|special occasion/, label: 'Special occasion', why: 'Elegant enough for a ceremony' },
    party: { rx: /party|night out|evening|cocktail|new year|nye|gala|date night|dinner|celebration|going out/, label: 'Night out', why: 'Made for special nights' },
    work: { rx: /office|work|meeting|business|interview/, label: 'Work', why: 'Polished enough for work' },
    casual: { rx: /everyday|casual|weekend|brunch|daytime|relaxed|comfortable|comfy/, label: 'Everyday', why: 'Easy to wear every day' },
  };
  const SEASON = { summer: /summer|holiday|vacation|beach|\bhot\b|warm weather|sunny|festival/, winter: /winter|cold|autumn|\bfall\b|cos[yz]|chilly/ };
  const SIL = { fitted: 'Fitted silhouette', straight: 'Straight cut', loose: 'Loose fit', flared: 'A-line, flared skirt' };
  const FABRIC = { velvet: /velvet/, knit: /knit/, denim: /denim|jean/, tulle: /tulle/, chiffon: /chiffon/, cotton: /cotton/, lyocell: /lyocell/ };

  function read(raw) {
    let t = ' ' + raw.toLowerCase().replace(/[’']/g, '') + ' ';
    const s = { colors: [], exclColors: [], length: null, sleeve: null, pattern: null, fabric: [], occ: [], season: null, budget: null, sale: false, collab: null, shine: false, fit: null, skip: [], exact: null };
    const m = t.match(/(?:under|below|less than|max(?:imum)?|up to|no more than|cheaper than|<)\s*€?\s*(\d{2,4})|€\s*(\d{2,4})|(\d{2,4})\s*(?:€|eur|euros?)\b/);
    if (m) s.budget = +(m[1] || m[2] || m[3]);
    else if (/cheap|affordable|budget|inexpensive/.test(t)) s.budget = 80;
    if (/on sale|sale|discount|deal|reduced/.test(t)) s.sale = true;
    if (/lacroix/.test(t)) s.collab = 'M. C. Lacroix';
    if (/ottolinger/.test(t)) s.collab = 'Ottolinger';
    if (/long[ -]?sleeve|with sleeves|covered arms|cover (my )?arms/.test(t)) s.sleeve = 'long';
    else if (/sleeveless|strappy|straps|halter|bare shoulders|no sleeves|without sleeves|spaghetti/.test(t)) s.sleeve = 'none';
    else if (/short[ -]?sleeve/.test(t)) s.sleeve = 'short';
    t = t.replace(/(long|short)[ -]?sleeves?/g, ' ');
    if (/\bmidi\b|knee/.test(t)) s.length = 'midi';
    else if (/\blong\b|maxi|floor|ankle/.test(t)) s.length = 'long';
    else if (/\bshort\b|\bmini\b|above the knee/.test(t)) s.length = 'short';
    if (/floral|flower/.test(t)) s.pattern = 'floral';
    else if (/stripe/.test(t)) s.pattern = 'stripe';
    else if (/\bplain\b|solid|simple|minimal|basic|understated|no print/.test(t)) s.pattern = 'plain';
    else if (/print|pattern|bold|statement|graphic|desigual style|eye-catching/.test(t)) s.pattern = 'print';
    if (/sparkl|shimmer|shine|shiny|glitter|sequin|metallic|glam/.test(t)) s.shine = true;
    if (/fitted|bodycon|tight|figure|slim/.test(t)) s.fit = 'fitted';
    else if (/a-line|flared|skater|twirl/.test(t)) s.fit = 'flared';
    else if (/loose|flowy|flowing|oversize|relaxed fit/.test(t)) s.fit = 'loose';
    else if (/straight|shift|column/.test(t)) s.fit = 'straight';
    Object.entries(FABRIC).forEach(([k, rx]) => { if (rx.test(t)) s.fabric.push(k); });
    Object.entries(OCC).forEach(([k, o]) => { if (o.rx.test(t)) s.occ.push(k); });
    Object.entries(SEASON).forEach(([k, rx]) => { if (!s.season && rx.test(t)) s.season = k; });
    Object.entries(COLORS).forEach(([k, rx]) => {
      const at = t.search(rx);
      if (at < 0) return;
      const before = t.slice(Math.max(0, at - 18), at);
      (/(not|no|except|without|but|avoid|hate|anything but|nothing)\s+(in\s+)?$/.test(before) ? s.exclColors : s.colors).push(k);
    });
    if (s.colors.includes('blue') && /denim/.test(t) && !/blue/.test(t)) s.colors = s.colors.filter((c) => c !== 'blue');
    const q = t.trim();
    s.exact = q.length > 6 ? P.find((p) => p.name.toLowerCase() === q) || null : null;
    return s;
  }

  // ---------- Ranking (stands in for the recommendation algorithm) ----------
  const isParty = (p) => p.occ.includes('party') || p.shine;
  function rank(s, relax = false) {
    const strict = s.colors.length || s.exclColors.length || s.length || s.sleeve || s.occ.length || s.fabric.length || s.collab || s.budget || s.sale;
    const min = !relax && hasIntent(s) && !strict ? 4 : 0;
    return P.map((p, i) => {
      let sc = 1; const why = [];
      const hard = (ok) => { if (!ok && !relax) return true; if (!ok) sc -= 4; return false; };
      if (s.exclColors.some((c) => p.colors.includes(c))) return null;
      if (s.budget && p.price > s.budget) return null;
      if (s.sale && !p.was) return null;
      if (s.colors.length) { const c = s.colors.find((x) => p.colors.includes(x)); if (hard(c)) return null; if (c) { sc += 5; why.push(c === 'multicolor' ? 'Colourful print' : cap(c)); } }
      if (s.length && p.length) { if (hard(p.length === s.length)) return null; if (p.length === s.length) { sc += 4; why.push(cap(s.length) + ' length'); } }
      if (s.sleeve && p.sleeve) { if (hard(p.sleeve === s.sleeve)) return null; if (p.sleeve === s.sleeve) { sc += 3; why.push(s.sleeve === 'long' ? 'Long sleeves' : s.sleeve === 'none' ? 'Sleeveless' : 'Short sleeves'); } }
      if (s.pattern) { if (p.pattern === s.pattern || (s.pattern === 'print' && p.pattern === 'floral')) { sc += 3; why.push(s.pattern === 'plain' ? 'Clean, solid look' : p.pattern === 'floral' ? 'Floral print' : 'Bold Desigual print'); } else sc -= 3; }
      if (s.fabric.length && hard(s.fabric.some((f) => p.fabric.includes(f)))) return null;
      s.fabric.forEach((f) => { if (p.fabric.includes(f)) { sc += 4; why.push(cap(f)); } });
      if (s.shine) { if (p.shine) { sc += 4; why.push('A touch of shine'); } else sc -= 2; }
      const occOk = (o) => (o === 'party' ? isParty(p) : p.occ.includes(o) || (o === 'wedding' && isParty(p) && p.length !== 'short'));
      if (s.occ.length && hard(s.occ.some(occOk))) return null;
      s.occ.forEach((o) => { if (occOk(o)) { sc += 5; why.push(OCC[o].why); } });
      if (s.occ.includes('wedding') && p.color === 'white') sc -= 6;
      if (s.season) { if (p.season === s.season) { sc += 3; why.push(s.season === 'summer' ? 'Light for warm days' : 'Warm for cooler days'); } else if (p.season) sc -= 3; }
      if (s.fit) { if (p.sils.includes(s.fit)) { sc += 3; why.push(SIL[s.fit]); } else if (p.sils.length) sc -= 1; }
      if (s.collab) { if (p.collab === s.collab) { sc += 8; why.push(s.collab + ' collaboration'); } else return null; }
      if (s.budget) why.push(`Under ${s.budget} €`);
      if (p.was) { sc += s.sale ? 2 : 0.5; why.push(`−${Math.round((1 - p.price / p.was) * 100)}% now`); }
      if (s.exact === p) sc += 50;
      sc += (p.rating || 4) / 5;
      return { p, sc, why, i };
    }).filter((x) => x && x.sc >= min).sort((a, b) => b.sc - a.sc || a.i - b.i);
  }
  const hasIntent = (s) => s.colors.length || s.exclColors.length || s.length || s.sleeve || s.pattern || s.fabric.length || s.occ.length || s.season || s.budget || s.sale || s.collab || s.shine || s.fit || s.exact;

  // ---------- Words the "LLM" writes ----------
  function describe(s) {
    const bits = [];
    if (s.occ.length) bits.push('for ' + list(s.occ.map((o) => ({ wedding: 'a special occasion', party: 'a night out', work: 'the office', casual: 'every day' }[o]))));
    if (s.season) bits.push(s.season === 'summer' ? 'for warm days' : 'for colder days');
    return bits.join(' ');
  }
  function summary(s, res, relaxed) {
    if (!res.length) return 'Nothing in this collection matches all of that. Remove one of the filters below and I will look again.';
    const top = res[0].p;
    if (s.exact && top === s.exact) return `Here is the ${top.name} (${eur(top.price)}). Below it are dresses with a similar feel.`;
    const n = res.length;
    const adj = [s.length && s.length, s.sleeve === 'long' && 'long-sleeved', s.sleeve === 'none' && 'sleeveless', s.pattern === 'floral' && 'floral', s.pattern === 'plain' && 'solid-colour', s.colors.length && list(s.colors)].filter(Boolean).join(', ');
    const limits = [s.exclColors.length && 'none in ' + list(s.exclColors), s.budget && `all under ${s.budget} €`, s.sale && 'all on sale'].filter(Boolean);
    const out = [relaxed
      ? `No dress ticks every box, so here are the ${Math.min(n, 12)} closest${describe(s) ? ' ' + describe(s) : ''}.`
      : `I found ${n} ${adj ? adj + ' ' : ''}dress${n === 1 ? '' : 'es'}${describe(s) ? ' ' + describe(s) : ''}${limits.length ? ', ' + list(limits) : ''}.`];
    out.push(`Top pick: the ${top.name} at ${eur(top.price)}${top.rating ? `, rated ${top.rating.toFixed(1)}★` : ''}. ${top.blurb.split('. ')[0].replace(/\.$/, '')}.`);
    return out.join(' ');
  }

  // The next unanswered question of the Find Your Dress content, in its own order.
  const answered = {
    occ: (s) => s.occ.length || s.season, length: (s) => s.length, colour: (s) => s.colors.length || s.exclColors.length,
    sleeve: (s) => s.sleeve, fit: (s) => s.fit,
  };
  const pending = (s) => FLOW.questions.filter((q) => !answered[q.key](s) && !s.skip.includes(q.key));
  const nextQuestion = (s) => pending(s)[0] || null;

  function chips(s) {
    const c = [];
    s.occ.forEach((o) => c.push(['occ:' + o, OCC[o].label]));
    if (s.season) c.push(['season', s.season === 'summer' ? 'Warm weather' : 'Cold weather']);
    if (s.length) c.push(['length', cap(s.length)]);
    if (s.sleeve) c.push(['sleeve', { long: 'Long sleeves', none: 'Sleeveless', short: 'Short sleeves' }[s.sleeve]]);
    s.colors.forEach((k) => c.push(['color:' + k, cap(k)]));
    s.exclColors.forEach((k) => c.push(['excl:' + k, 'No ' + k]));
    if (s.pattern) c.push(['pattern', { floral: 'Floral', plain: 'Solid colour', print: 'Printed', stripe: 'Stripes' }[s.pattern]]);
    s.fabric.forEach((f) => c.push(['fabric:' + f, cap(f)]));
    if (s.shine) c.push(['shine', 'Shine']);
    if (s.fit) c.push(['fit', SIL[s.fit]]);
    if (s.collab) c.push(['collab', s.collab]);
    if (s.budget) c.push(['budget', `≤ ${s.budget} €`]);
    if (s.sale) c.push(['sale', 'On sale']);
    return c;
  }
  function refinements(s) {
    const r = [];
    if (s.sleeve !== 'long') r.push(['sleeve:long', 'With sleeves']);
    if (s.pattern !== 'floral') r.push(['pattern:floral', 'Floral']);
    if (!s.exclColors.includes('black') && !s.colors.includes('black')) r.push(['excl:black', 'Not black']);
    if (!s.shine) r.push(['shine', 'Add some shine']);
    if (!s.budget || s.budget > 90) r.push(['budget:90', 'Under 90 €']);
    if (!s.sale) r.push(['sale', 'On sale']);
    return r.slice(0, 5);
  }
  function apply(s, key, on) {
    const [k, v] = key.split(':');
    if (k === 'occ' || k === 'color' || k === 'excl' || k === 'fabric' || k === 'skip') {
      const arr = { occ: 'occ', color: 'colors', excl: 'exclColors', fabric: 'fabric', skip: 'skip' }[k];
      s[arr] = on ? [...new Set([...s[arr], v])] : s[arr].filter((x) => x !== v);
      if (k === 'excl' && on) s.colors = s.colors.filter((x) => x !== v);
    } else if (k === 'budget') s.budget = on ? +v : null;
    else if (k === 'shine' || k === 'sale') s[k] = on;
    else s[k] = on ? v : null;
    s.exact = null;
  }

  // ---------- Page ----------
  const SPARK = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/><path d="M19 15l.9 2.4 2.4.9-2.4.9L19 21.6l-.9-2.4-2.4-.9 2.4-.9z"/></svg>';
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10.5" cy="10.5" r="7"/><path d="M20 20l-4.5-4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  };
  const EXAMPLES = ['A dress for a summer wedding, not black, under 120 €', 'Something cosy with long sleeves for the office', 'Short party dress with some shine', 'Floral midi dress', 'M. C. Lacroix dresses'];
  const MAX_Q = 4; // guided, but never an interrogation

  document.body.innerHTML = `
    <div class="demo-bar"><img src="${MARK}" alt=""> Poltio AI Search demo · <b>Desigual</b> dresses listing · <a href="../">All demos</a></div>
    <div class="ds-promo">DISCOVER THE NEW COLLECTION. | <u>BUY</u></div>
    <header class="ds-head">
      <a class="ds-logo" href="./">Desigual.</a>
      <div class="ds-navs"><nav class="ds-gender"><a class="on">WOMEN</a> | <a>MEN</a> | <a>KIDS</a></nav>
        <nav class="ds-cats"><a>NEW</a><a>WOMEN'S CLOTHING</a><a class="on">DRESSES</a><a>BAGS</a><a>ACCESSORIES</a><a>GIFTS</a><a>COLLABORATIONS</a><a class="sp">SPECIAL PRICES</a></nav></div>
      <div class="ds-icons"><button type="button" id="open-search" aria-label="Search">${ICON.search}</button>${ICON.user}${ICON.heart}${ICON.bag}</div>
    </header>
    <div class="sp-sheet" id="sheet" hidden>
      <div class="sp-in">
        <form class="sp-form" id="sp-form" autocomplete="off" role="search">
          <button type="button" class="ai-pill on" id="ai-pill" aria-pressed="true">${SPARK}AI</button>
          <input id="sp-q" type="search" enterkeyhint="search" aria-label="Search">
          <button type="button" class="sp-close" id="sp-close" aria-label="Close">×</button>
        </form>
        <p class="sp-h" id="classic" hidden>Press enter to search the listing</p>
        <section class="ak" id="ak" aria-labelledby="ak-title">
          <header class="ak-head"><img src="${MARK}" alt=""><div><b id="ak-title">Ask Desigual</b><small>AI search · powered by Poltio</small></div>
            <button type="button" class="ak-classic" data-classic>Classic search</button></header>
          <div class="ak-und" id="ak-und" hidden><span class="ai-l">Understood</span><div class="chips" id="ak-chips"></div></div>
          <div class="ak-thread" id="ak-thread" aria-live="polite"></div>
          <footer class="ak-foot"><div class="ak-qr" id="ak-qr"></div>
            <form class="ak-form" id="ak-form" autocomplete="off"><input id="ak-input" aria-label="Tell Desigual what you are looking for" placeholder="Add a detail… “under 100 €”, “not black”, “long sleeves”"><button aria-label="Send">${ICON.search}</button></form>
            <p class="ak-legal">AI-assisted suggestions from Desigual dresses. Check details before buying. Concept demo by Poltio.</p></footer>
        </section>
      </div>
    </div>
    <div class="sp-dim" id="dim" hidden></div>
    <main class="ds-main">
      <p class="ds-crumb">Women / Clothing / <b>Dresses</b></p>
      <div class="ds-title"><h1>DRESSES</h1><span id="count"></span></div>
      <button type="button" class="ask" id="ask">${SPARK}<span>Ask AI: “a dress for a summer wedding, not black, under 120 €”</span><b>Try it</b></button>
      <div class="ds-bar"><span>FILTER</span><span>SORT BY</span></div>
      <div class="ai-bar" id="ai" hidden></div>
      <div class="grid" id="grid"></div>
    </main>
    <footer class="ds-foot">This page is a Poltio demo. Products, prices, ratings and photos come from desigual.com (Spain, 8 Dec 2026); the search runs on simple rules in your browser.</footer>`;

  const grid = $('#grid'), ai = $('#ai'), sheet = $('#sheet'), dim = $('#dim'), input = $('#sp-q'), thread = $('#ak-thread');
  const fresh = () => ({ s: read(''), asked: 0, current: null, n: null, last: '' });
  let AI = true, S = fresh(), chain = Promise.resolve();
  const queue = (fn) => { chain = chain.then(fn).catch((e) => console.error(e)); return chain; };
  const div = (cls, html) => Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
  const scroll = () => { thread.scrollTop = thread.scrollHeight; };
  const dress = (n) => `${n} dress${n === 1 ? '' : 'es'}`;
  const lower = (w) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);

  const tile = (x, i, best) => `
    <a class="tile" href="https://www.desigual.com/en_ES/${x.p.id}.html" target="_blank" rel="noopener" style="--d:${Math.min(i, 12) * 35}ms">
      <div class="t-img"><img src="${img(x.p.img)}" alt="" loading="lazy">${x.p.img2 ? `<img class="alt" src="${img(x.p.img2)}" alt="" loading="lazy">` : ''}${best ? `<span class="best">${SPARK}Best match</span>` : ''}</div>
      <div class="t-row"><span class="t-name">${esc(x.p.name.toUpperCase())}</span>${ICON.heart}</div>
      <div class="t-price">${x.p.was ? `<s>${eur(x.p.was)}</s> <em>${eur(x.p.price)} −${Math.round((1 - x.p.price / x.p.was) * 100)}%</em>` : eur(x.p.price)}</div>
      ${x.why && x.why.length ? `<p class="t-why">${SPARK}${esc(x.why.slice(0, 3).join(' · '))}</p>` : ''}
    </a>`;

  function renderAll() {
    ai.hidden = true; $('#ask').hidden = false;
    $('#count').textContent = `${P.length} items`;
    grid.innerHTML = P.map((p, i) => tile({ p }, i)).join('');
  }

  // Strict matches first; with fewer than three, the closest dresses instead.
  function matches(s) {
    const res = rank(s);
    if (res.length < 3) { const r2 = rank(s, true); if (r2.length > res.length) return { res: r2, relaxed: true }; }
    return { res, relaxed: false };
  }

  // The listing behind the dropdown follows the chat.
  function renderGrid() {
    const { res, relaxed } = matches(S.s);
    ai.hidden = false; $('#ask').hidden = true;
    ai.innerHTML = `${SPARK}<b>AI search</b><span class="ai-q">${esc(chips(S.s).map(([, l]) => l).join(' · ') || 'All dresses')}</span>
      <button type="button" id="ai-open">Open chat</button><button type="button" class="ai-x" id="ai-x">Clear ×</button>`;
    $('#count').textContent = `${res.length} of ${P.length} items`;
    grid.innerHTML = res.slice(0, 40).map((x, i) => tile(x, i, i === 0 && !relaxed)).join('') || '<p class="empty">No dresses match. Remove a detail in the chat.</p>';
    $('#ai-x').onclick = () => { S = fresh(); renderChips(); thread.innerHTML = ''; setQR([]); renderAll(); };
    $('#ai-open').onclick = () => open();
    return { res, relaxed };
  }

  function renderClassic(q) {
    ai.hidden = true;
    const w = q.toLowerCase().split(/\s+/).filter(Boolean);
    const res = P.filter((p) => w.every((x) => (p.name + ' ' + p.color).toLowerCase().includes(x)));
    $('#count').textContent = `${res.length} results for “${q}”`;
    grid.innerHTML = res.map((p, i) => tile({ p }, i)).join('') || '<p class="empty">No results. Switch on AI and describe what you want in your own words.</p>';
  }

  // A follow-up adds to what is already known; a colour named again overrides its exclusion and the other way round.
  function merge(s, m) {
    ['colors', 'exclColors', 'fabric', 'occ'].forEach((k) => { s[k] = [...new Set([...s[k], ...m[k]])]; });
    s.colors = s.colors.filter((c) => !m.exclColors.includes(c));
    s.exclColors = s.exclColors.filter((c) => !m.colors.includes(c));
    ['length', 'sleeve', 'pattern', 'season', 'budget', 'collab', 'fit'].forEach((k) => { if (m[k]) s[k] = m[k]; });
    if (m.sale) s.sale = true;
    if (m.shine) s.shine = true;
    s.exact = m.exact;
  }

  // ---------- Ask Desigual: the search box turned into a short conversation ----------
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
    $('#ak-chips').innerHTML = (c.length ? '<span class="chip cat">Dresses</span>' : '') + c.map(([k, l]) => `<button type="button" class="chip" data-off="${k}" aria-label="Remove ${esc(l)}">${esc(l)}<span aria-hidden="true">×</span></button>`).join('');
  }
  function removeChip(k, l) {
    apply(S.s, k, false);
    renderChips();
    queue(async () => { await bot((bb) => say(bb, `Removed “${l}”. Here is what fits now.`)); await results(); });
  }

  function greet() {
    queue(() => bot(async (bb) => {
      await say(bb, "Tell me what you're looking for in your own words: the occasion, a length or colour, a budget. I'll pick from the Desigual dresses.");
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const t = text.toLowerCase();
      const refine = /^Refine: (.+)$/.exec(text);
      const rq = refine && pending(S.s).find((q) => q.short === refine[1]);
      if (rq) return askOne(rq);
      if (text === 'Show similar options') { const p = S.s.exact; S.s.exact = null; if (p) { S.s.length = p.length; S.s.pattern = p.pattern; } renderChips(); return results(); }
      if (text === 'Skip this question') { if (S.current) S.s.skip.push(S.current); return next(); }
      if (/^(start over|reset|new search)/.test(t)) { S = fresh(); renderChips(); renderAll(); await bot((bb) => say(bb, 'Fresh start. What are you looking for?')); return setQR(EXAMPLES.slice(0, 4)); }
      if (/^show (me )?(the )?results|^skip/.test(t)) return results();
      if (/cheaper|less expensive/.test(t) && !/\d/.test(t)) {
        const top = matches(S.s).res[0];
        S.s.budget = Math.max(20, Math.floor((top ? top.p.price : 60) - 1));
        renderChips();
        return results();
      }
      const m = read(text);
      const before = chips(S.s).map(([, l]) => l);
      merge(S.s, m);
      const got = chips(S.s).map(([, l]) => l).filter((l) => !before.includes(l));
      S.last = text;
      renderChips();
      if (m.exact) {
        renderGrid();
        await bot(async (bb) => { await say(bb, `${m.exact.name}, here it is.`); bb.insertAdjacentHTML('beforeend', rows([{ p: m.exact, why: [] }], true)); });
        return setQR(['Show similar options', 'Start over']);
      }
      if (!got.length && thread.querySelector('.qcard')) {
        await bot((bb) => say(bb, 'I didn’t catch a dress detail there. Try a colour, a length, an occasion or a budget, like “under 100 €”.'));
        return;
      }
      if (got.length) await bot((bb) => say(bb, `Got it: dresses, ${got.map(lower).join(', ')}.`));
      await next();
    });
  }

  /* Guided: walk the shopper through what's still unknown (up to MAX_Q), one question at a time,
     in the order of the Find Your Dress content, showing how the shortlist narrows. */
  async function next() {
    closeCards();
    const gap = pending(S.s);
    const n = rank(S.s).length;
    if (!gap.length || S.asked >= MAX_Q || n <= 3) { S.current = null; return results(); }
    const q = gap[0], total = Math.min(S.asked + gap.length, MAX_Q), prev = S.n;
    S.asked++; S.current = q.key; S.n = n;
    renderGrid();
    await bot(async (bb) => {
      await say(bb, S.asked === 1 ? `${n} of ${P.length} Desigual dresses fit so far. ${total > 1 ? `${total} quick questions` : 'One quick question'} and I'll narrow it down:`
        : n < prev ? `Down to ${n}. Next:` : 'Got it. Next:');
      bb.append(card(q, total));
    });
    setQR(['Skip this question', 'Show results now', 'Start over']);
  }

  async function askOne(q) {
    await bot(async (bb) => bb.append(card(q, 0)));
  }

  function card(q, total) {
    const c = div('qcard', `${total ? `<div class="q-prog"><span>Question ${S.asked} of ${total}</span><span class="q-dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>` : ''}
      <h3>${esc(q.title)}</h3>
      <div class="q-ans${q.answers[0][3] ? ' pics' : ''}">${q.answers.map(([, l, k, pic]) => `<button type="button" data-on="${k}">${pic ? `<img src="${FLOW.img}${pic}" alt="">` : k.startsWith('color:') ? `<i class="sw sw-${k.slice(6)}"></i>` : ''}<span>${esc(l)}</span></button>`).join('')}</div>
      <small>or type your own answer below · <a href="${FLOW.url}" target="_blank" rel="noopener">${FLOW.title} on Poltio ↗</a></small>`);
    c.addEventListener('click', (e) => {
      const b = e.target.closest('[data-on]');
      if (!b) return;
      c.querySelectorAll('[data-on]').forEach((x) => { x.disabled = true; });
      b.classList.add('on');
      apply(S.s, b.dataset.on, true);
      renderChips();
      queue(async () => { me(b.textContent.trim()); await (total ? next() : results()); });
    });
    return c;
  }

  const whyText = (x) => (x.why.length ? 'Fits: ' + x.why.slice(0, 4).map(lower).join(', ') + '.' : x.p.blurb);
  const rows = (list, exact) => `<div class="ak-prods">${list.map((x, i) => `
    <a class="ak-pr" href="https://www.desigual.com/en_ES/${x.p.id}.html" target="_blank" rel="noopener">
      <span class="ak-img"><img src="${img(x.p.img, 240)}" alt="">${exact ? '' : `<span class="ak-rank">${i + 1}</span>`}</span>
      <span class="ak-name">${esc(x.p.name)}</span>
      <span class="ak-why">${esc(exact ? x.p.blurb : whyText(x))}</span>
      <span class="ak-price">${eur(x.p.price)}${x.p.rating ? ` · ★ ${x.p.rating.toFixed(1)}` : ''}</span></a>`).join('')}</div>`;

  const closeCards = () => thread.querySelectorAll('.qcard [data-on]').forEach((x) => { x.disabled = true; });
  async function results() {
    closeCards();
    const { res, relaxed } = renderGrid();
    await bot(async (bb) => {
      await say(bb, !res.length ? 'Nothing fits all of that. Remove a detail above and I’ll look again.'
        : relaxed ? 'Nothing fits all of that, so here are the closest:'
        : `My top ${Math.min(3, res.length)} from ${dress(res.length)}${S.s.budget ? ` under ${S.s.budget} €` : ''}:`);
      if (res.length) bb.insertAdjacentHTML('beforeend', rows(res.slice(0, 3)) + '<button type="button" class="ak-all" data-all>See all dresses, sorted for you</button>');
    });
    const gap = pending(S.s);
    setQR([gap[0] ? `Refine: ${gap[0].short}` : 'Something cheaper', 'Something cheaper', 'Start over'].filter((v, i, a) => a.indexOf(v) === i));
  }

  // ---------- Search sheet ----------
  function view() {
    $('#ak').hidden = !AI;
    $('#classic').hidden = AI;
    input.placeholder = AI ? 'Ask Desigual: “a dress for a summer wedding, not black”' : 'Search';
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
    if (e.target.closest('[data-all]')) { close(); return $('.ds-title').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    if (e.target.closest('[data-classic]')) { close(); return S.last ? renderClassic(S.last) : renderAll(); }
  });

  window.__ds = { read, rank, nextQuestion, merge };
  renderAll();
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) open(q0);
})();
