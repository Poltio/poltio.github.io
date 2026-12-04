// Poltio AI search prototype, English version of app.js (same flow, English copy and an English mapper).
// Everything runs in the browser: the rule-based mapper stands in for the LLM intent-mapping layer,
// and recommend() stands in for the api1 algorithm.
(() => {
  const MODE = document.body.dataset.mode === 'dropdown' ? 'dropdown' : 'overlay';
  const { products: P, flow: FLOW } = window.CATALOG;
  const MARK = '../assets/poltio-mark.png';

  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n) => '$' + n.toLocaleString('en-US');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'");

  // ---------- Art (simple line icons, no external images) ----------
  const ICON = {
    robot: '<circle cx="32" cy="34" r="20"/><circle cx="32" cy="34" r="7"/><path d="M20 22l-4-4"/>',
    stick: '<path d="M38 8l-10 40"/><rect x="18" y="46" width="22" height="8" rx="4"/><rect x="33" y="8" width="10" height="14" rx="3"/>',
    canister: '<rect x="10" y="32" width="26" height="18" rx="9"/><path d="M36 38c10 0 12-8 12-16V10"/><path d="M42 10h12"/>',
    q: '<path d="M24 22a8 8 0 1 1 11 7c-3 1-3 3-3 6"/><circle cx="32" cy="44" r="1.5"/>',
    rug: '<rect x="14" y="16" width="36" height="32" rx="2"/><path d="M14 24h36M14 40h36M10 18v28M54 18v28"/>',
    planks: '<path d="M10 16h44M10 28h44M10 40h44M10 52h44M24 16v12M40 28v12M18 40v12M46 40v12"/>',
    tiles: '<rect x="12" y="12" width="40" height="40" rx="2"/><path d="M32 12v40M12 32h40"/>',
    mix: '<rect x="12" y="12" width="40" height="40" rx="2"/><path d="M12 32h20M32 12v40M38 20h14M38 28h14M38 36h14M38 44h14"/>',
    paw: '<ellipse cx="32" cy="40" rx="10" ry="8"/><circle cx="20" cy="26" r="4"/><circle cx="28" cy="18" r="4"/><circle cx="38" cy="18" r="4"/><circle cx="45" cy="26" r="4"/>',
    nopaw: '<ellipse cx="32" cy="40" rx="10" ry="8"/><circle cx="20" cy="26" r="4"/><circle cx="28" cy="18" r="4"/><circle cx="38" cy="18" r="4"/><circle cx="45" cy="26" r="4"/><path d="M12 52L52 12"/>',
    ustu: '<path d="M14 38v-6a18 18 0 0 1 36 0v6"/><rect x="10" y="36" width="10" height="16" rx="4"/><rect x="44" y="36" width="10" height="16" rx="4"/>',
    ici: '<path d="M22 20a8 8 0 0 1 8 8v4a6 6 0 0 1-12 0v-4"/><path d="M24 38v12"/><path d="M42 20a8 8 0 0 1 8 8v4a6 6 0 0 1-12 0v-4"/><path d="M44 38v12"/>',
  };
  const svg = (name, stroke = '#17293a') =>
    `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ''}</svg>`;
  const art = (p) => {
    const icon = p.cat === 'kulaklik' ? p.form : p.type === 'sarjli' ? 'stick' : p.type === 'kablolu' ? 'canister' : 'robot';
    return `<div class="art" style="--tint:${p.color}">${svg(icon)}</div>`;
  };

  // ---------- Store page ----------
  function renderStore() {
    const other = MODE === 'overlay' ? 'dropdown' : 'overlay';
    document.body.insertAdjacentHTML('afterbegin', `
      <div class="demo-bar"><img src="${MARK}" alt=""> Poltio AI Search demo · <b>${MODE === 'overlay' ? 'Overlay' : 'Dropdown'}</b> mode
        · <a href="../${other}-en/">Switch to ${other === 'overlay' ? 'Overlay' : 'Dropdown'}</a> · <a href="../${MODE}/">Türkçe</a> · <a href="../">All demos</a></div>
      <header class="st-head">
        <a class="st-logo" href="./">VOLTAJ<small>electronics</small></a>
        <div class="st-search-wrap"><form class="st-search" id="st-search" autocomplete="off" role="search">
          <button type="button" class="ai-pill on" id="ai-pill" aria-pressed="true" title="AI mode"><img src="${MARK}" alt="">AI Mode</button>
          <input id="st-q" type="search" enterkeyhint="search" aria-label="Search">
          <button class="st-go" aria-label="Search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>
        </form></div>
        <nav class="st-icons"><span>Sign in</span><span>Cart <b>0</b></span></nav>
      </header>
      <nav class="st-cats"><span>Phones</span><span>Computers</span><span>TV &amp; Audio</span><span>Appliances</span><span class="on">Home Appliances</span><span>Headphones</span><span>Deals</span></nav>
      <main class="st-main" id="st-main"></main>`);
    renderHome();
  }

  const grid = (list) => `<div class="st-grid">${list.map((p) => `
    <article class="st-card">${art(p)}<div class="st-brand">${esc(p.brand)}</div><h3>${esc(p.name)}</h3>
      <div class="st-rate">★ ${p.rating.toFixed(1)}</div><div class="st-price">${fmt(p.price)}</div><button class="st-add" type="button">Add to cart</button></article>`).join('')}</div>`;

  function renderHome() {
    $('#st-main').innerHTML = `
      <section class="st-hero"><div><small>November deals</small><h1>Refresh your home with smart appliances</h1>
        <p>Not sure what you need? Describe it in your own words in the search box.</p></div><div class="st-hero-art">${svg('robot', '#fff')}</div></section>
      <h2 class="st-h2">Best sellers</h2>${grid(P)}`;
  }

  function renderClassic(q) {
    const t = norm(q).split(/\s+/).filter(Boolean);
    const list = P.filter((p) => t.some((w) => norm(p.name + ' ' + p.brand + ' ' + (p.tags || '')).includes(w)));
    $('#st-main').innerHTML = `<p class="st-crumb">Home / Search</p><h2 class="st-h2">${list.length} results for “${esc(q)}”</h2>
      ${list.length ? grid(list) : '<p class="st-empty">No results. Try AI Mode and describe what you need in your own words.</p>'}`;
  }

  // ---------- Chat shell (one component, two containers) ----------
  const root = h('div', `ps-root is-${MODE}`);
  root.hidden = true;
  root.innerHTML = `
    <div class="ps-backdrop"></div>
    <section class="ps-panel" role="dialog" aria-label="Smart Assistant">
      <header class="ps-head"><img src="${MARK}" alt=""><div><b>Smart Assistant</b><small>Let's find it together</small></div><span class="sp"></span>
        <button type="button" class="ps-classic">Back to classic search</button>
        <button type="button" class="ps-expand" aria-label="Open full screen" title="Open full screen">⤢</button>
        <button type="button" class="ps-close" aria-label="Close">×</button></header>
      <div class="ps-state" hidden><span class="l">Understood</span><div class="chips"></div></div>
      <div class="ps-thread"><div class="ps-col"></div></div>
      <footer class="ps-foot"><div class="ps-col">
        <div class="ps-qr"></div>
        <form class="ps-inp" autocomplete="off"><input aria-label="Message" placeholder="Add something or ask… “make it quiet”"><button aria-label="Send">↑</button></form>
        <div class="ps-legal">AI-assisted, please check product details. · Powered by <b>Poltio</b></div>
      </div></footer>
    </section>`;
  const col = $('.ps-thread .ps-col', root);
  const thread = $('.ps-thread', root);
  const scroll = () => { thread.scrollTop = thread.scrollHeight; };

  const EXAMPLES = ['I have a cat, need a vacuum under $500', 'Quiet robot vacuum for a 3-bedroom home', 'Wireless earbuds for running', 'Aurix R20'];

  // ---------- State: the chips ARE the state ----------
  let S;
  const fresh = () => ({ flow: null, a: {}, p: {}, hp: { feats: [], budget: null }, top: [], shown: false, skip: false, exact: null, last: '' });
  S = fresh();

  const LABEL = {
    type: { robot: 'Robot vacuum', sarjli: 'Cordless stick', kablolu: 'Corded', any: 'Any type' },
    floor: { hali: 'Carpet', parke: 'Hardwood', seramik: 'Tile', karisik: 'Mixed floors' },
    feats: { anc: 'Noise cancelling', spor: 'Sport', cocuk: 'For kids', ici: 'In-ear', ustu: 'Over-ear' },
  };
  const budgetLabel = (b) => (b === 'any' ? 'Flexible budget' : '≤ ' + fmt(b));

  function chips() {
    const out = [];
    if (S.flow === 'supurge') {
      out.push({ k: 'flow', l: 'Vacuum' });
      const { a, p } = S;
      if (a.type) out.push({ k: 'a.type', l: LABEL.type[a.type] });
      if (a.floor) out.push({ k: 'a.floor', l: LABEL.floor[a.floor] });
      if (a.pet != null) out.push({ k: 'a.pet', l: a.pet ? cap(p.petWord || 'pet') + ' hair' : 'No pets' });
      if (a.budget != null) out.push({ k: 'a.budget', l: budgetLabel(a.budget) });
      if (p.quiet) out.push({ k: 'p.quiet', l: 'Quiet' });
      if (p.big != null) out.push({ k: 'p.big', l: p.big ? 'Large home' : 'Small home' });
    } else if (S.flow === 'kulaklik') {
      out.push({ k: 'flow', l: 'Headphones' });
      S.hp.feats.forEach((f) => out.push({ k: 'f.' + f, l: LABEL.feats[f] }));
      if (S.hp.budget) out.push({ k: 'hp.budget', l: budgetLabel(S.hp.budget) });
    }
    return out;
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function renderChips() {
    const list = chips();
    const bar = $('.ps-state', root);
    bar.hidden = !list.length;
    $('.chips', bar).innerHTML = list.map((c, i) =>
      `<button type="button" class="chip c${i % 4}" data-k="${c.k}" title="Remove">${esc(c.l)}${c.k === 'flow' ? '' : '<span aria-hidden="true">×</span>'}</button>`).join('');
  }

  function removeChip(k) {
    if (k === 'flow') return;
    const [ns, key] = k.split('.');
    let label = (chips().find((c) => c.k === k) || {}).l || '';
    if (ns === 'a') delete S.a[key];
    if (ns === 'p') delete S.p[key];
    if (ns === 'f') S.hp.feats = S.hp.feats.filter((f) => f !== key);
    if (ns === 'hp') S.hp.budget = null;
    S.skip = false;
    renderChips();
    enqueue(async () => {
      await bot((bb) => say(bb, `OK, I removed “${label}”.`));
      if (S.flow === 'kulaklik') return hybridResults();
      return ns === 'p' && S.shown ? showResults() : nextStep();
    });
  }

  // ---------- Intent mapping (stand-in for the LLM layer) ----------
  function mapText(raw) {
    const t = ' ' + norm(raw) + ' ';
    const r = { a: {}, p: {}, feats: [], intents: [] };

    if (/vacuum|hoover|robot|\bmop|dust/.test(t)) r.flow = 'supurge';
    if (/headphone|earbud|earphone|airpods|\bbuds\b|\banc\b|noise[- ]cancel/.test(t)) r.flow = 'kulaklik';

    const explain = /robot or|or (a )?stick|which (one|is better|should)|difference|\bvs\.?\b|versus/.test(t);
    if (explain) r.intents.push('explain');
    if (!explain) {
      if (/robot/.test(t)) r.a.type = 'robot';
      else if (/cordless|\bstick\b|handheld|battery|wireless vacuum/.test(t)) r.a.type = 'sarjli';
      else if (/\bcorded|bagged|canister/.test(t)) r.a.type = 'kablolu';
    }

    const fl = [];
    if (/carpet|\brugs?\b/.test(t)) fl.push('hali');
    if (/hardwood|\bwood|parquet|laminate/.test(t)) fl.push('parke');
    if (/\btiles?\b|tiled|ceramic|marble|stone floor/.test(t)) fl.push('seramik');
    if (/mixed|all (kinds of )?floors|every floor/.test(t)) fl.push('karisik');
    if (fl.length) r.a.floor = fl.length > 1 ? 'karisik' : fl[0];

    if (/\b(no|don't have( a| any)?|without( a)?) (pets?|cats?|dogs?)\b/.test(t)) r.a.pet = false;
    else if (/\bcats?\b|kitten|\bdogs?\b|pupp|\bpets?\b|\bfur|shed|pet hair/.test(t)) {
      r.a.pet = true;
      r.p.petWord = /\bcats?\b|kitten/.test(t) ? 'cat' : /\bdogs?\b|pupp/.test(t) ? 'dog' : 'pet';
    }

    // Budget only counts with a money cue ($, dollars, under…), so "3-bedroom" or "R20" never becomes a price
    const num = '(\\d{1,3}(?:,\\d{3})+|\\d+(?:\\.\\d+)?)\\s*(k\\b)?';
    const re = new RegExp(`\\$\\s*${num}|(?:under|below|less than|max|up to|budget(?: is| of)?|around)\\s*\\$?\\s*${num}|${num}\\s*(?:dollars|bucks|usd)\\b`, 'g');
    let m;
    while ((m = re.exec(t))) {
      const [v, k] = m[1] ? [m[1], m[2]] : m[3] ? [m[3], m[4]] : [m[5], m[6]];
      let n = +v.replace(/,/g, '');
      if (k) n *= 1000;
      if (n >= 20) r.a.budget = Math.round(n);
    }
    if (/budget (doesn't matter|is flexible|is no issue)|price (doesn't matter|is not important)|any budget/.test(t)) r.a.budget = 'any';

    if (/quiet|silent|low noise|not (too )?loud|baby|at night|sleep/.test(t)) r.p.quiet = true;
    if (/\b[3-6][ -]?(bed|br)|large (home|house|apartment|flat)|big (home|house)|spacious|two[- ]stor|multi[- ]stor|villa/.test(t)) r.p.big = true;
    else if (/\b[12][ -]?(bed|br)|studio apartment|small (home|house|apartment|flat)/.test(t)) r.p.big = false;

    if (/noise[- ]cancel|\banc\b|plane|flight|travel|commut|subway|train/.test(t)) r.feats.push('anc');
    if (/sport|running|\brun\b|gym|workout|sweat|jog/.test(t)) r.feats.push('spor');
    if (/\bkids?\b|child/.test(t)) r.feats.push('cocuk');
    if (/in[- ]ear|earbud/.test(t)) r.feats.push('ici');
    if (/over[- ]ear|on[- ]ear/.test(t)) r.feats.push('ustu');

    if (/cheaper|\bcheap|less expensive|lower price|too expensive|affordable/.test(t)) r.intents.push('cheaper');
    if (/compare|side by side/.test(t)) r.intents.push('compare');
    if (/start over|\breset|new search/.test(t)) r.intents.push('reset');
    if (/show (me )?(the )?results|show now|\bskip\b/.test(t)) r.intents.push('show');
    if (/similar|alternatives/.test(t)) r.intents.push('similar');
    if (/classic search/.test(t)) r.intents.push('classic');

    // No category named, but floor / shedding / cleaning words point to vacuums (the LLM would infer this)
    if (!r.flow && (r.a.floor || /shed|clean|dust|\bfur|pet hair/.test(t))) r.flow = 'supurge';

    r.exact = P.find((p) => p.exact.test(t)) || null;
    return r;
  }

  // ---------- Bot helpers ----------
  let queue = Promise.resolve();
  const enqueue = (fn) => { queue = queue.then(fn).catch((e) => console.error(e)); return queue; };

  function me(text, pick) { col.append(h('div', 'me' + (pick ? ' pick' : ''), esc(text))); scroll(); }

  async function bot(build) {
    const row = h('div', 'bot', `<img src="${MARK}" alt="">`);
    const bb = h('div', 'bb');
    row.append(bb);
    const dots = h('div', 'typing', '<i></i><i></i><i></i>');
    bb.append(dots);
    col.append(row);
    scroll();
    await sleep(500);
    dots.remove();
    await build(bb);
    scroll();
    return bb;
  }

  async function stream(el, text) {
    for (let i = 0; i < text.length; i += 3) {
      el.textContent = text.slice(0, i + 3);
      if (i % 30 === 0) scroll();
      await sleep(14);
    }
    el.textContent = text;
  }
  async function say(bb, text) { const s = h('div', 'say'); bb.append(s); await stream(s, text); }

  function setQR(list) {
    $('.ps-qr', root).innerHTML = list.map((q) => `<button type="button">${esc(q)}</button>`).join('');
  }

  // ---------- Guided flow ----------
  async function nextStep() {
    const q = FLOW.questions.find((x) => !(x.key in S.a));
    if (!q || S.skip) return showResults();
    const known = FLOW.questions.filter((x) => x.key in S.a).length;
    const left = FLOW.questions.length - known;
    setQR(['Show results now', 'Start over']);
    await bot(async (bb) => {
      const card = h('div', 'qcard');
      const bigs = q.answers.some((x) => x.big);
      card.innerHTML = `<div class="qn">${left} question${left > 1 ? 's' : ''} left</div><h4>${esc(q.text)}</h4>
        <div class="ans ans-${q.answers.length}">${q.answers.map((x, i) => `
          <button type="button" class="an" data-i="${i}"><i style="--tint:${['#d46fde', '#ff6a4e', '#ffc000', '#039fee'][i % 4]}">${bigs ? `<em>${x.big}</em>` : svg(x.icon)}</i><span>${esc(x.l)}</span></button>`).join('')}</div>
        <div class="prog">${FLOW.questions.map((x) => `<b class="${x.key in S.a ? 'd' : ''}"></b>`).join('')}</div>
        <div class="q-or">or type your own answer below</div>`;
      card.addEventListener('click', (e) => {
        const b = e.target.closest('.an');
        if (!b) return;
        const x = q.answers[+b.dataset.i];
        card.querySelectorAll('.an').forEach((n) => n.classList.toggle('on', n === b));
        enqueue(async () => {
          me(x.l, true);
          S.a[q.key] = x.v;
          if (q.key === 'pet' && x.v && !S.p.petWord) S.p.petWord = 'pet';
          renderChips();
          await nextStep();
        });
      });
      bb.append(card);
    });
  }

  function recommend() {
    const { a, p } = S;
    let c = P.filter((x) => x.cat === 'supurge');
    if (a.type && a.type !== 'any') c = c.filter((x) => x.type === a.type);
    let relaxed = false;
    if (typeof a.budget === 'number') {
      const inBudget = c.filter((x) => x.price <= a.budget);
      if (inBudget.length) c = inBudget; else relaxed = true;
    }
    const score = (x) => {
      let s = x.rating / 10;
      if (a.floor === 'karisik') s += x.floors.length - 1;
      else if (a.floor) s += x.floors.includes(a.floor) ? 2 : -2;
      if (a.pet === true) s += x.pet ? 3 : -2;
      if (p.quiet) s += x.quiet ? 2 : -1;
      if (p.big === true) s += x.big ? 1 : -1;
      if (p.big === false) s += x.big ? 0 : 1;
      if (relaxed) s -= x.price / 17;
      return s;
    };
    c = [...c].sort((x, y) => score(y) - score(x));
    return { list: c.slice(0, 3), total: c.length, relaxed };
  }

  const FLOOR_NOTE = { hali: 'Boosts suction automatically on carpet.', parke: 'Comes with a soft head that won’t scratch hardwood.', seramik: 'Can also wet-mop your tiles.' };
  function why(x) {
    const { a, p } = S;
    const r = [];
    if (a.pet && x.pet) r.push(`Its tangle-free brush is ideal for ${p.petWord || 'pet'} hair.`);
    if (a.floor && a.floor !== 'karisik' && x.floors.includes(a.floor)) r.push(FLOOR_NOTE[a.floor]);
    if (a.floor === 'karisik' && x.floors.length > 1) r.push('Detects floor changes and adjusts power by itself.');
    if (p.quiet && x.quiet) r.push(`At ${x.db} dB it’s one of the quietest in its class.`);
    if (p.big && x.big) r.push(x.type === 'robot' ? 'Its dock lets it run on its own for weeks in a large home.' : `${x.power}, plenty for a large home.`);
    if (typeof a.budget === 'number' && x.price <= a.budget * 0.8) r.push('Comfortably under your budget.');
    if (!r.length) r.push(x.blurb);
    return r.slice(0, 2).join(' ');
  }

  async function productRow(bb, list, whyFn) {
    const row = h('div', 'prods');
    bb.append(row);
    const cards = list.map((x, i) => {
      const c = h('article', 'pr', `${art(x)}<span class="rk">${i + 1}</span><b>${esc(x.name)}</b>
        <div class="meta">★ ${x.rating.toFixed(1)}</div><div class="p">${fmt(x.price)}</div><div class="why"></div>
        <button type="button" class="cta">View product</button>`);
      row.append(c);
      return c;
    });
    scroll();
    for (let i = 0; i < list.length; i++) await stream($('.why', cards[i]), whyFn(list[i]));
  }

  async function showResults() {
    const { list, total, relaxed } = recommend();
    S.top = list;
    S.shown = true;
    await bot(async (bb) => {
      const { a, p } = S;
      const bits = [a.floor && a.floor !== 'karisik' ? LABEL.floor[a.floor].toLowerCase() : '', a.pet ? `${p.petWord || 'pet'} hair` : '', p.quiet ? 'quiet' : ''].filter(Boolean);
      const intro = relaxed
        ? `I couldn't find a model that fits these needs under your budget. These are the closest:`
        : `${total > list.length ? `The best ${list.length} of ${total} matches` : list.length > 1 ? `${list.length} good matches` : 'The best match'}${bits.length ? ' for ' + bits.join(', ') : ''}:`;
      await say(bb, intro);
      await productRow(bb, list, why);
    });
    setQR(['Show cheaper', 'Make it quiet', 'Compare 1 and 2', 'Robot or stick?', 'Start over']);
  }

  async function compare() {
    if (S.top.length < 2) return bot((bb) => say(bb, "Let's find a few products to compare first. What are you looking for?"));
    const [x, y] = S.top;
    await bot(async (bb) => {
      const cheaper = x.price <= y.price ? x : y;
      const lines = [`The ${cheaper.brand} is ${fmt(Math.abs(x.price - y.price))} cheaper.`];
      if (x.db != null) { const q = x.db <= y.db ? x : y; lines.push(`The ${q.name.split(' ').slice(0, 2).join(' ')} is quieter (${q.db} dB).`); }
      await say(bb, 'In short: ' + lines.join(' '));
      const rows = [['Price', fmt(x.price), fmt(y.price)], ['Rating', '★ ' + x.rating, '★ ' + y.rating]];
      if (x.cat === 'supurge') {
        rows.push(['Type', LABEL.type[x.type], LABEL.type[y.type]], ['Floors', x.floors.map((f) => LABEL.floor[f]).join(', '), y.floors.map((f) => LABEL.floor[f]).join(', ')],
          ['Pets', x.pet ? '✓' : '–', y.pet ? '✓' : '–'], ['Noise', x.db + ' dB', y.db + ' dB']);
      }
      rows.push(['Power / battery', x.power, y.power]);
      bb.append(h('table', 'cmp', `<thead><tr><th></th><th>${esc(x.name)}</th><th>${esc(y.name)}</th></tr></thead><tbody>${rows.map((r) => `<tr><th>${r[0]}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody>`));
    });
  }

  async function explain() {
    const { a, p } = S;
    let t = 'A robot vacuum does the daily cleaning while you’re out, but it can’t handle sofas and corners. A cordless stick reaches everywhere, but you do the vacuuming.';
    if (a.pet) t += ` If ${p.petWord || 'pet'} hair piles up every day, a robot is a big help.`;
    if (p.big) t += ' In a large home, a robot with a dock makes more sense.';
    await bot((bb) => say(bb, t));
    setQR(['Make it a robot', 'Make it a cordless stick', 'Show results now']);
  }

  // ---------- Hybrid catalog search (categories without a flow) ----------
  async function hybridResults() {
    const { feats, budget } = S.hp;
    let c = P.filter((x) => x.cat === 'kulaklik');
    let relaxed = false;
    if (typeof budget === 'number') { const b = c.filter((x) => x.price <= budget); if (b.length) c = b; else relaxed = true; }
    const score = (x) => feats.reduce((s, f) => s + (x.feats.includes(f) ? 2 : 0), x.rating / 10);
    const list = [...c].sort((x, y) => score(y) - score(x)).slice(0, 3);
    S.top = list;
    S.shown = true;
    const FEAT_NOTE = { anc: 'Active noise cancelling for quiet on the subway and on flights.', spor: 'Sweat and water resistant, stays put while you run.', cocuk: 'A volume limiter protects young ears.', ici: 'Small charging case that fits in a pocket.', ustu: 'Cushions that stay comfortable for hours.' };
    await bot(async (bb) => {
      const featText = feats.map((f) => LABEL.feats[f].toLowerCase()).join(', ');
      const anyMatch = !feats.length || list.some((x) => feats.some((f) => x.feats.includes(f)));
      await say(bb, relaxed ? "I couldn't find a model in this budget. These are the closest:"
        : !anyMatch ? `Nothing with ${featText} fits this budget. The best options within your budget:`
        : `I searched the catalog${featText ? ' for ' + featText : ''}. The best ${list.length} headphones:`);
      await productRow(bb, list, (x) => {
        const r = feats.filter((f) => x.feats.includes(f)).map((f) => FEAT_NOTE[f]);
        r.push(`${x.power} of battery life.`);
        return r.slice(0, 2).join(' ');
      });
      bb.append(h('div', 'src-note', 'ⓘ This category has no question flow: results come from hybrid catalog search.'));
    });
    setQR(['Noise cancelling', 'For sports', 'Under $70', 'Compare 1 and 2', 'Start over']);
  }

  // ---------- Router ----------
  async function handle(text) {
    const m = mapText(text);
    S.last = text;

    if (m.intents.includes('classic')) { closeChat(); renderClassic(S.query || text); return; }
    if (m.intents.includes('reset')) {
      S = fresh();
      renderChips();
      await bot((bb) => say(bb, "Let's start over. What are you looking for? Describe it in your own words."));
      setQR(EXAMPLES);
      return;
    }
    if (m.intents.includes('compare')) return compare();
    if (m.intents.includes('similar') && S.exact) return similar();

    if (m.exact && !m.flow) {
      S.exact = m.exact;
      await bot(async (bb) => {
        await say(bb, 'I found the product you’re looking for:');
        await productRow(bb, [m.exact], (x) => x.blurb);
      });
      setQR(['Show similar', 'Show in classic search', 'Start over']);
      return;
    }

    const flow = m.flow || S.flow;
    if (flow === 'supurge') return vacuumTurn(m);
    if (flow === 'kulaklik') return headphoneTurn(m);

    await bot((bb) => say(bb, "I couldn't match that to anything in the store. Were you looking for one of these?"));
    setQR(['Robot vacuum', 'Cordless vacuum', 'Wireless headphones', 'Show in classic search']);
  }

  async function vacuumTurn(m) {
    const starting = S.flow !== 'supurge';
    if (starting) { S = { ...fresh(), query: S.query }; S.flow = 'supurge'; }
    const before = chips().map((c) => c.l);
    Object.assign(S.a, m.a);
    Object.assign(S.p, m.p);
    if (m.intents.includes('cheaper')) {
      if (S.top.length) S.a.budget = Math.floor((S.top[0].price - 1) / 50) * 50;
      else if (S.a.budget == null) S.a.budget = 250;
    }
    if (m.intents.includes('show')) S.skip = true;
    renderChips();
    const added = chips().map((c) => c.l).filter((l) => !before.includes(l));

    if (m.intents.includes('explain')) return explain();

    if (starting) {
      const known = chips().length - 1;
      const left = FLOW.questions.filter((x) => !(x.key in S.a)).length;
      let t = S.a.pet ? `There are great options for anyone dealing with ${S.p.petWord || 'pet'} hair.` : "Let's find the right vacuum for you together.";
      if (known) t += ` I already got ${known} thing${known > 1 ? 's' : ''}${left ? `, just ${left} short question${left > 1 ? 's' : ''} left.` : '.'}`;
      await bot((bb) => say(bb, t));
      return nextStep();
    }
    if (added.length || m.intents.includes('show')) {
      if (added.length) await bot((bb) => say(bb, `Updated: ${added.join(', ')}.`));
      return S.shown || S.skip || FLOW.questions.every((x) => x.key in S.a) ? showResults() : nextStep();
    }
    if (S.shown) {
      await bot((bb) => say(bb, 'I didn’t quite get that. Could you put it another way? For example a budget, your floors, or “make it quiet”.'));
      return;
    }
    await bot((bb) => say(bb, 'I couldn’t match that to an option. Let’s continue with a quick question:'));
    return nextStep();
  }

  async function headphoneTurn(m) {
    if (S.flow !== 'kulaklik') { S = { ...fresh(), query: S.query }; S.flow = 'kulaklik'; }
    m.feats.forEach((f) => { if (!S.hp.feats.includes(f)) S.hp.feats.push(f); });
    if (typeof m.a.budget === 'number') S.hp.budget = m.a.budget;
    if (m.intents.includes('cheaper') && S.top.length) S.hp.budget = Math.floor((S.top[0].price - 1) / 10) * 10;
    renderChips();
    return hybridResults();
  }

  async function similar() {
    const x = S.exact;
    S.exact = null;
    if (x.cat === 'kulaklik') {
      S = { ...fresh(), query: S.query, flow: 'kulaklik' };
      S.hp.feats = x.feats.slice();
      renderChips();
      return hybridResults();
    }
    S = { ...fresh(), query: S.query, flow: 'supurge' };
    S.a = { type: x.type, budget: x.price, pet: x.pet, floor: x.floors.length > 1 ? 'karisik' : x.floors[0] };
    if (x.pet) S.p.petWord = 'pet';
    renderChips();
    await bot((bb) => say(bb, `Alternatives like the ${x.brand} ${x.name.split(' ')[1]}, in the same price range:`));
    return showResults();
  }

  function send(text) {
    text = text.trim();
    if (!text) return;
    $('.ps-welcome', root)?.remove();
    if (!S.query) S.query = text;
    me(text);
    enqueue(() => handle(text));
  }

  // ---------- Open / close ----------
  function welcome() {
    if (col.children.length) return;
    col.append(h('div', 'ps-welcome', `<img src="${MARK}" alt=""><h3>Tell us what you're looking for</h3>
      <p>Write it in your own words; a few short questions and we'll find the right product.</p>`));
    setQR(EXAMPLES);
  }

  function openChat() {
    root.hidden = false;
    document.body.classList.toggle('ps-lock', root.classList.contains('is-overlay'));
    welcome();
  }
  function closeChat() {
    root.hidden = true;
    root.className = `ps-root is-${MODE}`;
    document.body.classList.remove('ps-lock');
  }
  function expand() {
    root.className = 'ps-root is-overlay';
    document.body.classList.add('ps-lock');
    scroll();
  }

  // ---------- Wire up ----------
  renderStore();
  const form = $('#st-search');
  const input = $('#st-q');
  const pill = $('#ai-pill');
  const wrap = $('.st-search-wrap');
  wrap.append(root);

  const aiOn = () => pill.classList.contains('on');
  const placeholder = () => { input.placeholder = aiOn() ? 'Describe what you need… “I have a cat, a quiet vacuum”' : 'Search products, brands or categories'; };
  placeholder();

  pill.addEventListener('click', () => {
    pill.classList.toggle('on');
    pill.setAttribute('aria-pressed', aiOn());
    placeholder();
    if (!aiOn()) closeChat();
    input.focus();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!aiOn()) { if (q) renderClassic(q); return; }
    openChat();
    if (q) { send(q); input.value = ''; input.blur(); $('.ps-inp input', root).focus({ preventScroll: true }); }
  });

  if (MODE === 'dropdown') {
    input.addEventListener('focus', () => { if (aiOn()) openChat(); });
    document.addEventListener('pointerdown', (e) => {
      if (!root.hidden && root.classList.contains('is-dropdown') && !wrap.contains(e.target)) closeChat();
    });
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('.ps-close') || e.target.classList.contains('ps-backdrop')) return closeChat();
    if (e.target.closest('.ps-expand')) return expand();
    if (e.target.closest('.ps-classic')) { closeChat(); return renderClassic(S.query || 'vacuum'); }
    const chip = e.target.closest('.chip');
    if (chip) return removeChip(chip.dataset.k);
    const qr = e.target.closest('.ps-qr button');
    if (qr) return send(qr.textContent);
    if (e.target.closest('.cta')) {
      const t = h('div', 'toast', 'Demo: the product page would open here.');
      document.body.append(t);
      setTimeout(() => t.remove(), 1800);
    }
  });

  $('.ps-inp', root).addEventListener('submit', (e) => {
    e.preventDefault();
    const i = $('input', e.currentTarget);
    send(i.value);
    i.value = '';
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden) closeChat(); });

  const q = new URLSearchParams(location.search).get('q');
  if (q) { openChat(); send(q); }

  // Exposed for the self-check in ../test-en.html
  window.__ps = { mapText, norm };
})();
