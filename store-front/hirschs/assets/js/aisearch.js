/* Ask Hirsch's: Poltio AI search, the storefront's search box turned into a short conversation.
   In this demo a rule-based reader stands in for the LLM intent-mapping layer, and Match/Profile do the
   recommending, exactly as the production flow keeps the LLM away from choosing products. */
(function (root) {
  const { esc, price } = root.Ui;
  const C = () => root.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MULTI = k => !!(Q(k) && Q(k).multi);
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';

  const EXAMPLES = [
    'A fridge for a family of 5 that copes with load-shedding',
    'Black side by side with a water dispenser under R20k',
    'Deep freeze for bulk buying',
    'Small fridge for a student flat',
    '10kg front loader that’s cheap to run',
  ];
  const CAT_WORD = { fridge: 'fridges', freezer: 'chest freezers', washer: 'washing machines', dryer: 'tumble dryers', dishwasher: 'dishwashers' };
  const BUDGET_KEYS = ['b5', 'b10', 'b15', 'b25'];
  const BRANDS = ['defy', 'samsung', 'lg', 'hisense', 'bosch', 'kic', 'smeg', 'midea', 'beko', 'aeg', 'haier', 'grundig', 'liebherr', 'mora', 'swiss'];

  /* ---------- Reading the shopper's words (stands in for the LLM) ---------- */
  function read(raw) {
    const t = ' ' + raw.toLowerCase().replace(/[’'`]/g, '').replace(/-/g, ' ') + ' ';
    const a = {}; let cat = null, budget = null, exact = null;
    const has = rx => rx.test(t);

    if (has(/fridge|refrigerator|side by side|french door|\bcombi\b|bar fridge|under ?counter|beverage cooler/)) cat = 'fridge';
    else if (has(/chest|deep ?freez|freezer/)) cat = 'freezer';
    if (has(/dish ?washer/)) cat = 'dishwasher';
    else if (has(/washing machine|\bwasher\b|front ?loader|top ?loader|laundry/)) cat = 'washer';
    else if (has(/dryer|tumble/)) cat = 'dryer';

    if (has(/side by side|\bsbs\b/)) a.style = 'sbs';
    else if (has(/french door|\bfrench\b/)) a.style = 'french';
    else if (has(/bar fridge|under ?counter|beverage|drinks fridge|\bbar\b|braai|entertainment area|man cave|pub/)) a.style = 'bar';
    else if (has(/top freezer/)) a.style = 'top';
    else if (has(/bottom freezer|\bcombi\b/)) a.style = 'combi';
    if (a.style) cat = 'fridge';
    if (has(/front ?loader/)) a.loader = 'front'; else if (has(/top ?loader/)) a.loader = 'top';

    // Household: "family of 5", "4 people", "student flat", "big family"
    const n = (t.match(/family of (\d+)|(\d+) (people|persons|of us|kids)/) || []).slice(1, 3).find(Boolean);
    if (n) { const k = +n + (/(\d+) kids/.test(t) ? 2 : 0); a.household = k <= 2 ? '1' : k <= 4 ? '3' : '5'; }
    else if (has(/big family|large family|extended family|lots of people|entertain a lot/)) a.household = '5';
    else if (has(/student|\bflat\b|bachelor|just me|single|couple|granny flat|cottage|small kitchen|digs/)) a.household = '1';
    else if (has(/family|kids|children/)) a.household = '3';
    // A size instead of a household: "10kg front loader", "500 litre fridge".
    const kg = +(t.match(/(\d{1,2}) ?kg\b/) || [])[1], lt = +(t.match(/(\d{2,3}) ?(l|lt|litres?|liters?)\b/) || [])[1];
    if (!a.household && kg) a.household = kg <= 8 ? '1' : kg <= 11 ? '3' : '5';
    if (!a.household && lt) a.household = lt < 300 ? '1' : lt < 450 ? '3' : '5';

    const pr = [];
    if (has(/load ?shed|power cut|outage|eskom|\binverter|solar|stage \d|no power|blackout/)) pr.push('power');
    if (has(/frost ?free|no ?frost|defrost/)) pr.push('frost');
    if (has(/water dispenser|cold water|dispenser/)) pr.push('water');
    if (has(/energy|electricity bill|running cost|cheap to run|efficien|a\+|heat pump|save power|low power/)) pr.push('energy');
    if (has(/\bbig\b(?! family)|large(?! family)|huge|lots of space|plenty of space|bulk|extra space|spacious/)) pr.push('big');
    if (has(/statement|sleek|stylish|stainless|black|inox/)) pr.push('look');
    if (pr.length) a.priorities = [...new Set(pr)].sort().join(',');

    if (has(/stainless|\bsteel\b|inox/)) a.colour = 'steel';
    else if (has(/\bblack\b/)) a.colour = 'black';
    else if (has(/silver|metallic/)) a.colour = 'silver';
    else if (has(/\bwhite\b/)) a.colour = 'white';
    else if (has(/\bgr[ae]y\b/)) a.colour = 'grey';
    else if (has(/cream|retro|50s/)) a.colour = 'cream';
    const brands = BRANDS.filter(b => new RegExp(`\\b${b}\\b`).test(t)); // "Samsung or LG" keeps both
    if (brands.length) a.brand = [...new Set(brands)].sort().join(',');

    // "under R10k", "R12 000", "R8,000", "budget 15000", "20k"
    const m = t.match(/\br ?(\d{1,3}(?:[ ,.]\d{3})+|\d+) ?(k\b)?/) || t.match(/\b(\d{1,3}(?:[ ,]\d{3})+|\d{4,6})\b|\b(\d{1,3}) ?k\b/);
    if (m) {
      const num = +(m[1] || m[2] || '').replace(/\D/g, '');
      const k = /k\b/.test(m[0]);
      budget = k ? num * 1000 : num;
      if (budget < 500) budget = null; // "5 people", not R5
    }
    if (budget) a.budget = BUDGET_KEYS.find(x => C().BUDGET[x] >= budget) || 'any';

    exact = C().products.find(p => t.includes(' ' + p.model.toLowerCase().replace(/-/g, ' ').replace(/\/.*$/, ''))) || null;
    if (exact) cat = exact.category;
    // Fridge-only words decide the category; "big", "black" and budgets alone do not.
    if (!cat && (a.style || /frost|water/.test(a.priorities || ''))) cat = 'fridge';
    if (cat && cat !== 'fridge') delete a.style;
    if (cat && cat !== 'washer') delete a.loader;
    return { a, cat, budget, exact };
  }

  /* ---------- Panel ---------- */
  let el, thread, S;
  const fresh = () => ({ cat: null, budget: null, asked: 0, skipped: [], current: null, told: false, said: [], n: null });
  const MAX_Q = 4; // guided, but never an interrogation

  function build() {
    el = document.createElement('div');
    el.className = 'ak';
    el.hidden = true;
    el.innerHTML = `<div class="ak__backdrop" data-ak-close></div>
      <section class="ak__panel" role="dialog" aria-modal="true" aria-labelledby="ak-title">
        <header class="ak__head">${MARK}<div><b id="ak-title">Ask Hirsch’s</b><small>AI search by Poltio</small></div>
          <button type="button" class="ak__classic" data-ak-classic>Classic search</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="Close">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>Got it</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">Tell Hirsch’s what you need</label>
            <input id="ak-input" placeholder="Add a detail… “under R10k”, “frost free”, “black”"><button aria-label="Send">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">Picks come from Hirsch’s range, chosen with AI. Check the details before you buy. Poltio concept demo.</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'fridge'); }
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

  const Q = k => C().questions.find(q => q.key === k);
  const label = (k, v) => k === 'budget' && typeof v === 'number' ? `under ${root.Ui.short(v)}`
    : String(v).split(',').map(x => (Q(k).answers.find(y => y.key === x) || {}).title).join(k === 'brand' ? ' or ' : ' + ') + (k === 'colour' ? ' finish' : k === 'household' ? ' at home' : '');
  const lc = s => root.Ui.lc(s);

  function relevantKeys() { return S.cat ? root.Match.keysFor(S.cat) : ['household', 'budget', 'priorities']; }
  function renderChips() {
    const a = State.getAnswers();
    // A typed amount ("under R10k") replaces the profile's budget band in the chips.
    const keys = relevantKeys().filter(k => a[k] && !(k === 'budget' && S.budget));
    const list = [...(S.cat ? [{ k: 'cat', l: C().categories.find(c => c.key === S.cat).title }] : []), ...keys.map(k => ({ k, l: label(k, a[k]) })), ...(S.budget ? [{ k: 'budget$', l: label('budget', S.budget) }] : [])];
    const bar = $('.ak__understood', el);
    bar.hidden = !list.length;
    $('.ak__chips', el).innerHTML = list.map(c => c.k === 'cat' ? `<span class="ak__chip ak__chip--cat">${esc(c.l)}</span>` : `<button type="button" class="ak__chip" data-ak-chip="${c.k}" aria-label="Remove ${esc(c.l)}">${esc(c.l)} <span aria-hidden="true">×</span></button>`).join('');
  }

  function removeChip(k) {
    if (k === 'budget$') { S.budget = null; State.clearAnswer('budget'); } else State.clearAnswer(k);
    if (k === 'budget') S.budget = null;
    renderChips();
    queue(async () => { await bot(bb => say(bb, 'Removed. Here’s what fits now.')); await results(); });
  }

  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };

  function greet() {
    if (S.cat) return queue(() => next()); // opened from a list page: start guiding right away
    queue(() => bot(async bb => {
      await say(bb, 'Tell me what you need in your own words: who it’s for, the space you have, load-shedding worries, a budget. I’ll pick from Hirsch’s range and say why.');
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const lower = text.toLowerCase();
      const refine = /^Narrow by: (.+)$/i.exec(text);
      const rq = refine && S.cat && missing().map(Q).find(x => x && x.short && x.short.toLowerCase() === refine[1].toLowerCase());
      if (rq) return nextFor(rq);
      if (text === 'Show similar') return results();
      if (text === 'Skip this question') { if (S.current) S.skipped.push(S.current); return next(); }
      if (/^(start over|reset|new search)/.test(lower)) { S = fresh(); renderChips(); return bot(bb => say(bb, 'Clean slate. What are you looking for?')); }
      if (/^show (the )?results|^skip/.test(lower)) return results();
      if (/cheaper|less expensive|lower price/.test(lower) && S.cat && !/\d/.test(lower)) { const top = topList(); S.budget = Math.max(1500, Math.floor((top[0] ? top[0].price : 6000) - 1)); renderChips(); return results(); }
      const r = read(text);
      if (r.cat) S.cat = r.cat;
      if (r.budget) S.budget = r.budget;
      const learned = Object.entries(r.a).filter(([k]) => Q(k));
      // every search adds to the profile; new must-haves join the ones already saved
      learned.forEach(([k, v]) => { State.setAnswer(k, MULTI(k) ? [State.getAnswers()[k], v].filter(Boolean).join(',') : v, 'search'); S.said.push(k); });
      renderChips();

      if (r.exact) {
        await bot(async bb => {
          await say(bb, `Here’s the ${r.exact.name}. ${learned.length ? 'I’ve saved what you told me to your profile too.' : ''}`);
          bb.append(rows([r.exact], true));
        });
        setQR(['Show similar', 'Start over']);
        if (!S.cat) S.cat = r.exact.category;
        return;
      }
      if (!S.cat) {
        await bot(async bb => {
          await say(bb, learned.length ? `Got it: ${learned.map(([k, v]) => lc(label(k, v))).join(', ')}. Which appliance is it for?` : 'Happy to help. Which appliance are you shopping for?');
          bb.append(catCard());
        });
        setQR(['Start over']);
        return;
      }
      const got = learned.filter(([k]) => k !== 'budget').map(([k, v]) => lc(label(k, v))).concat(r.budget ? [`under ${root.Ui.short(r.budget)}`] : []);
      if (got.length) await bot(bb => say(bb, `Got it: ${CAT_WORD[S.cat]}, ${got.join(', ')}.`));
      await next();
    });
  }

  function catCard() {
    const d = document.createElement('div'); d.className = 'ak__card';
    d.innerHTML = `<div class="ak__ans">${C().categories.map(c => `<button type="button" data-cat="${c.key}">${esc(c.title)}</button>`).join('')}</div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; S.cat = b.dataset.cat; renderChips(); queue(async () => { me(b.textContent); await next(); }); });
    return d;
  }

  // Household first (it sizes everything), then budget and must-haves, then the category's own keys.
  const asks = () => [...new Set(['household', ...root.Match.keysFor(S.cat)])].filter(k => k !== 'brand');
  const missing = () => { const a = State.getAnswers(); return asks().filter(k => !a[k] && !S.skipped.includes(k)); };
  const fitCount = () => { const a = State.getAnswers(); return topList().filter(p => root.Match.tier(p, a) === 'great').length; };
  // Only offer answers that mean something here: no water dispenser for dishwashers, no cream washing machines.
  const answersFor = q => {
    if (q.key === 'priorities') return q.answers.filter(x => C().PRIORITY_FOR[S.cat].includes(x.key));
    if (q.scope === 'store') return q.answers;
    const pool = C().products.filter(p => p.category === S.cat);
    return q.answers.filter(x => pool.some(p => (p.tags[q.key] || []).includes(x.key)));
  };

  /* Guided: walk the shopper through what's still unknown for this category (up to MAX_Q),
     one question at a time, showing how the shortlist narrows. Profile answers are never re-asked. */
  async function next() {
    const gap = missing();
    if (!gap.length || S.asked >= MAX_Q) { S.current = null; return results(); }
    const q = Q(gap[0]);
    const total = Math.min(S.asked + gap.length, MAX_Q);
    S.asked++; S.current = q.key;
    const a = State.getAnswers();
    const fromProfile = !S.told && root.Match.keysFor(S.cat).filter(k => a[k] && !S.said.includes(k)).map(k => lc(label(k, a[k])));
    S.told = true;
    const n = fitCount(), all = topList().length, prev = S.n; S.n = n;
    await bot(async bb => {
      if (fromProfile && fromProfile.length) await say(bb, `From your profile I already know: ${fromProfile.join(', ')}. I won’t ask again.`);
      const lead = S.asked === 1 ? (n ? `${n} of ${all} Hirsch’s ${CAT_WORD[S.cat]} already fit.` : `I’ll pick from ${all} Hirsch’s ${CAT_WORD[S.cat]}.`) + ` ${total > 1 ? `${total} quick questions` : 'One quick question'} to narrow it down:`
        : n && n < prev ? `Down to ${n}. Next:` : 'Okay. Next:';
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>Question ${S.asked} of ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b>${q.multi ? '<small class="ak__multi">Pick all that apply, then Done</small>' : ''}<div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}"${q.multi ? ' aria-pressed="false"' : ''}>${q.key === 'colour' ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}${q.multi ? '<button type="button" class="ak__done" data-done>Done</button>' : ''}</div><small>or type your answer below</small>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'), done = e.target.closest('[data-done]');
        if (q.multi && b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); return; }
        if (!b && !done) return;
        const picked = q.multi ? [...d.querySelectorAll('[data-v][aria-pressed="true"]')] : [b];
        d.querySelectorAll('button').forEach(x => x.disabled = true);
        if (picked.length) { State.setAnswer(q.key, picked.map(x => x.dataset.v).join(','), 'search'); S.said.push(q.key); } else S.skipped.push(q.key);
        renderChips();
        queue(async () => { me(picked.length ? picked.map(x => x.textContent.trim()).join(', ') : 'None of these'); await next(); });
      });
      bb.append(d);
    });
    setQR(['Skip this question', 'Show results now', 'Start over']);
  }

  function topList() {
    const a = State.getAnswers();
    let pool = Profile.visibleIn(S.cat, a, State.getShowAll()).products;
    if (!pool.length) pool = C().products.filter(p => p.category === S.cat);
    if (S.budget) { const fit = pool.filter(p => p.price <= S.budget); if (fit.length) pool = fit; }
    return root.Match.rank(pool, a, S.cat);
  }

  function whyText(p) {
    const a = State.getAnswers();
    const ok = root.Match.reasons(p, a).filter(r => r.ok && r.key !== 'budget').map(r => lc(r.label));
    if (S.budget && p.price <= S.budget) ok.push(`inside your ${root.Ui.short(S.budget)} budget`);
    else if (a.budget && a.budget !== 'any' && root.Match.fits(p, 'budget', a.budget)) ok.push('inside your budget');
    return ok.length ? 'Fits: ' + ok.slice(0, 5).join(', ') + '.' : p.blurb;
  }

  function rows(list, exact) {
    const d = document.createElement('div'); d.className = 'ak__prods';
    d.innerHTML = list.map((p, i) => `<a class="ak__pr" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="ak__img">${root.Ui.art(p)}${exact ? '' : `<span class="ak__rank">${i + 1}</span>`}</span>
        <span class="ak__name">${esc(p.name)}</span>
        <span class="ak__why">${esc(exact ? p.blurb : whyText(p))}</span>
        <span class="ak__price">${price(p.price)}${p.was ? ` <s>${price(p.was)}</s>` : ''}</span></a>`).join('');
    return d;
  }

  async function results() {
    if (!S.cat) return;
    const list = topList();
    const a = State.getAnswers();
    const keys = root.Match.keysFor(S.cat).filter(k => a[k]);
    const preset = new URLSearchParams({ cat: S.cat, ...Object.fromEntries(keys.map(k => [k, a[k]])) });
    await bot(async bb => {
      await say(bb, list.length ? `From ${list.length} Hirsch’s ${CAT_WORD[S.cat]}${S.budget ? ` under ${root.Ui.short(S.budget)}` : ''}, my top ${Math.min(3, list.length)}:` : 'Nothing fits everything; these are the closest:');
      bb.append(rows(list.slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = `See all ${CAT_WORD[S.cat]}, ranked for you`;
      bb.append(more);
    });
    const gap = missing().map(Q);
    setQR([gap[0] ? `Narrow by: ${gap[0].short.toLowerCase()}` : 'Cheaper options', 'Cheaper options', 'Start over'].filter((v, i, arr) => arr.indexOf(v) === i));
  }

  async function nextFor(q) {
    await bot(async bb => {
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<b>${esc(q.title)}</b><div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}">${esc(x.title)}</button>`).join('')}</div>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
        State.setAnswer(q.key, MULTI(q.key) ? [State.getAnswers()[q.key], b.dataset.v].filter(Boolean).join(',') : b.dataset.v, 'search'); renderChips();
        queue(async () => { me(b.textContent.trim()); await results(); });
      });
      bb.append(d);
    });
  }

  root.AskHirschs = { open, read };
})(window);
