// Poltio AI Search on a Desigual dresses listing page. Everything runs in the browser: read() stands in for the
// LLM intent layer, rank() for the recommendation algorithm, and the summary/"why" lines for LLM explanations.
// Search opens a Poltio chat in a dropdown; it asks what is still missing with the live "Find Your Dress" questions (flow.js).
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
        <div class="sp-body" id="sp-body"></div>
        <section class="chat" id="chat" aria-label="Poltio assistant" hidden>
          <div class="c-state" id="c-state" hidden><span class="ai-l">Understood</span><div class="chips" id="c-chips"></div></div>
          <div class="c-thread" id="c-thread" aria-live="polite"></div>
          <div class="c-qr" id="c-qr"></div>
          <p class="c-legal">AI-assisted, please check product details · Powered by <b>Poltio</b></p>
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

  const grid = $('#grid'), ai = $('#ai'), sheet = $('#sheet'), dim = $('#dim'), input = $('#sp-q'), body = $('#sp-body'), chat = $('#chat'), thread = $('#c-thread');
  let AI = true, S = null, done = false, queue = Promise.resolve();
  const enqueue = (fn) => { queue = queue.then(fn).catch((e) => console.error(e)); };
  const div = (cls, html) => Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
  const scroll = () => { thread.scrollTop = thread.scrollHeight; };
  const active = () => thread.children.length > 0;
  const dress = (n) => `${n} dress${n === 1 ? '' : 'es'}`;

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

  // Questions only help while there is something to narrow down.
  const asking = ({ res, relaxed }) => !done && !relaxed && res.length > 4;
  function results(s) {
    const res = rank(s);
    if (res.length < 3) { const r2 = rank(s, true); if (r2.length > res.length) return { res: r2, relaxed: true }; }
    return { res, relaxed: false };
  }

  // The listing behind the dropdown follows the chat.
  function renderGrid(s) {
    const { res, relaxed } = results(s);
    ai.hidden = false; $('#ask').hidden = true;
    ai.innerHTML = `${SPARK}<b>AI search</b><span class="ai-q">${esc(chips(s).map(([, l]) => l).join(' · ') || 'All dresses')}</span>
      <button type="button" id="ai-open">Open chat</button><button type="button" class="ai-x" id="ai-x">Clear ×</button>`;
    $('#count').textContent = `${res.length} of ${P.length} items`;
    grid.innerHTML = res.slice(0, 40).map((x, i) => tile(x, i, i === 0 && !relaxed)).join('') || '<p class="empty">No dresses match. Remove a detail in the chat.</p>';
    $('#ai-x').onclick = reset;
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

  async function stream(el, text) {
    if (reduce) { el.textContent = text; return; }
    const w = text.split(' ');
    for (let i = 0; i < w.length; i++) { el.textContent += (i ? ' ' : '') + w[i]; if (i % 8 === 0) scroll(); await sleep(20); }
  }

  // ---------- Chat ----------
  function me(text) { thread.append(div('me', esc(text))); scroll(); }
  async function bot(build) {
    const bb = div('bb', '<span class="dots"><i></i><i></i><i></i></span>');
    const row = div('bot', `<img src="${MARK}" alt="">`);
    row.append(bb); thread.append(row); scroll();
    await sleep(reduce ? 0 : 450);
    bb.innerHTML = '';
    await build(bb);
    scroll();
  }
  async function say(bb, text) { const p = div('say', ''); bb.append(p); await stream(p, text); }
  const replies = (list) => { $('#c-qr').innerHTML = list.map(([k, l]) => `<button type="button" data-k="${k}">${esc(l)}</button>`).join(''); };
  function renderChips() {
    const c = chips(S);
    $('#c-state').hidden = !c.length;
    $('#c-chips').innerHTML = c.map(([k, l]) => `<button type="button" class="chip" data-off="${k}" title="Remove">${esc(l)}<span aria-hidden="true">×</span></button>`).join('');
  }
  const prods = (res) => `<div class="c-prods">${res.slice(0, 4).map((x) => `
    <a href="https://www.desigual.com/en_ES/${x.p.id}.html" target="_blank" rel="noopener"><img src="${img(x.p.img, 240)}" alt=""><b>${esc(x.p.name)}</b><span>${eur(x.p.price)}</span>
      ${x.why && x.why.length ? `<em>${SPARK}${esc(x.why.slice(0, 2).join(' · '))}</em>` : ''}</a>`).join('')}</div>`;

  function card(q) {
    const left = pending(S).length;
    const c = div('qcard', `<div class="q-brand"><img src="${MARK}" alt="">${FLOW.title} · ${left} question${left > 1 ? 's' : ''} left</div><h3>${esc(q.title)}</h3>
      <div class="q-ans${q.answers[0][3] ? ' pics' : ''}">${q.answers.map(([, l, k, pic]) => `<button type="button" data-on="${k}">${pic ? `<img src="${FLOW.img}${pic}" alt="">` : k.startsWith('color:') ? `<i class="sw sw-${k.slice(6)}"></i>` : ''}<span>${esc(l)}</span></button>`).join('')}</div>
      <small>or type your own answer above · <a href="${FLOW.url}" target="_blank" rel="noopener">Open the ${FLOW.title} widget ↗</a></small>`);
    c.addEventListener('click', (e) => {
      const b = e.target.closest('[data-on]');
      if (!b || c.classList.contains('done')) return;
      c.classList.add('done'); b.classList.add('on');
      me(b.textContent.trim());
      enqueue(() => { apply(S, b.dataset.on, true); return step(); });
    });
    return c;
  }

  // One turn: the grid updates, then the next unanswered question, or the results once nothing is left to ask.
  async function step(intro) {
    thread.querySelectorAll('.qcard').forEach((c) => c.classList.add('done'));
    renderChips();
    const { res, relaxed } = renderGrid(S);
    const q = asking({ res, relaxed }) ? nextQuestion(S) : null;
    await bot(async (bb) => {
      if (intro) await say(bb, intro);
      if (q) { await say(bb, `${dress(res.length)} match so far.`); bb.append(card(q)); return; }
      await say(bb, summary(S, res, relaxed));
      if (!res.length) return;
      bb.insertAdjacentHTML('beforeend', prods(res) + `<button type="button" class="c-all" data-k="all">${relaxed ? 'See the closest dresses' : `See all ${dress(res.length)}`} ↓</button>`);
    });
    replies(q ? [['show', 'Show results now'], ['reset', 'Start over']] : [...refinements(S).map(([k, l]) => [k, '+ ' + l]), ['reset', 'Start over']]);
  }

  function merge(s, m) {
    ['colors', 'exclColors', 'fabric', 'occ'].forEach((k) => { s[k] = [...new Set([...s[k], ...m[k]])]; });
    s.colors = s.colors.filter((c) => !m.exclColors.includes(c));
    s.exclColors = s.exclColors.filter((c) => !m.colors.includes(c));
    ['length', 'sleeve', 'pattern', 'season', 'budget', 'collab', 'fit'].forEach((k) => { if (m[k]) s[k] = m[k]; });
    if (m.sale) s.sale = true;
    if (m.shine) s.shine = true;
    s.exact = m.exact;
  }

  async function handle(text) {
    const t = text.toLowerCase();
    if (/start over|\breset\b|new search/.test(t)) return reset();
    if (S && /show (me )?(the )?(results|dresses)|show all|\bskip\b/.test(t)) { done = true; return step(); }
    const m = read(text);
    if (!S) {
      S = m; done = false;
      const got = chips(S).map(([, l]) => l), left = pending(S).length;
      const more = left && asking(results(S)) ? `${left} quick question${left > 1 ? 's' : ''} from ${FLOW.title} will narrow it down.` : '';
      return step(got.length ? `Got it: ${list(got)}. ${more}` : `Let's find your dress together. ${more}`);
    }
    const before = chips(S).map(([, l]) => l);
    merge(S, m);
    const added = chips(S).map(([, l]) => l).filter((l) => !before.includes(l));
    if (!added.length) return bot((bb) => say(bb, 'I couldn’t match that to a dress detail. Try a colour, a length, an occasion or a budget, like “under 100 €”.'));
    return step(`Updated: ${list(added)}.`);
  }

  function reset() {
    S = null; done = false;
    thread.innerHTML = ''; $('#c-qr').innerHTML = '';
    renderAll(); view();
  }

  // ---------- Search box and dropdown ----------
  function suggestions() {
    const q = input.value.trim();
    if (!q) {
      body.innerHTML = `<p class="sp-h">${AI ? 'Try asking' : 'Popular searches'}</p><div class="sp-try">${(AI ? EXAMPLES : ['midi dress', 'floral', 'knit', 'denim']).map((e) => `<button type="button" data-q="${esc(e)}">${esc(e)}</button>`).join('')}</div>`;
      return;
    }
    if (!AI) { body.innerHTML = `<p class="sp-h">Press enter to search “${esc(q)}”</p>`; return; }
    const s = read(q);
    let res = rank(s); if (res.length < 3) res = rank(s, true);
    const c = chips(s);
    body.innerHTML = `
      ${c.length ? `<div class="sp-und">${SPARK}<span>Understood:</span>${c.map(([, l]) => `<em>${esc(l)}</em>`).join('')}</div>` : ''}
      <div class="sp-prods">${res.slice(0, 5).map((x) => `<a href="https://www.desigual.com/en_ES/${x.p.id}.html" target="_blank" rel="noopener"><img src="${img(x.p.img, 240)}" alt=""><b>${esc(x.p.name)}</b><span>${eur(x.p.price)}</span></a>`).join('')}</div>
      <button type="submit" form="sp-form" class="sp-all">${SPARK}Ask Poltio to narrow down ${dress(res.length)} ↵</button>`;
  }
  function view() {
    const c = AI && active();
    chat.hidden = !c; body.hidden = c;
    input.placeholder = !AI ? 'Search' : c ? 'Add a detail… “make it red”, “under 100 €”' : 'Describe the dress you’re looking for…';
    if (!c) suggestions();
  }
  let st;
  input.addEventListener('input', () => { if (AI && active()) return; clearTimeout(st); st = setTimeout(suggestions, 160); });
  const open = (q) => { sheet.hidden = dim.hidden = false; if (q != null) input.value = q; view(); scroll(); input.focus({ preventScroll: true }); };
  const close = () => { sheet.hidden = dim.hidden = true; };
  function send(q) {
    q = q.trim();
    if (!AI) { close(); return q ? renderClassic(q) : renderAll(); }
    if (!q) return;
    input.value = '';
    open(); me(q); view();
    enqueue(() => handle(q));
  }
  $('#open-search').onclick = () => open();
  $('#ask').onclick = () => open('A dress for a summer wedding, not black, under 120 €');
  $('#sp-close').onclick = close;
  dim.onclick = close;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $('#sp-form').addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
  body.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) send(b.dataset.q); });
  $('#ai-pill').onclick = (e) => {
    AI = !AI;
    e.currentTarget.classList.toggle('on', AI);
    e.currentTarget.setAttribute('aria-pressed', AI);
    view(); input.focus();
  };
  chat.addEventListener('click', (e) => {
    const b = e.target.closest('[data-off],[data-k]');
    if (!b || !S) return;
    if (b.dataset.off) {
      const l = b.textContent.replace('×', '').trim();
      apply(S, b.dataset.off, false);
      return enqueue(() => step(`OK, I removed “${l}”.`));
    }
    const k = b.dataset.k;
    if (k === 'reset') return enqueue(reset);
    if (k === 'all') { close(); return $('.ds-title').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    me(b.textContent.replace(/^\+ /, ''));
    if (k === 'show') done = true; else apply(S, k, true);
    enqueue(() => step());
  });

  window.__ds = { read, rank, nextQuestion, merge };
  renderAll();
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) send(q0);
})();
