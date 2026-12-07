/* Ask Tuiss: Poltio AI search, the storefront's search box turned into a short conversation.
   In this demo a rule-based reader stands in for the LLM intent-mapping layer, and Match/Profile do the
   recommending, exactly as the production flow keeps the LLM away from choosing products. */
(function (root) {
  const { esc, price } = root.Ui;
  const C = () => root.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const usd = n => '$' + n;
  const MULTI = k => !!(Q(k) && Q(k).multi);
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';

  const EXAMPLES = [
    'Blockout for a kids bedroom, no drilling',
    'Plantation shutters for the bathroom',
    'Stop glare on my screen in the home office',
    'Keep the living room warm in winter under $150',
    "I'm renting and need privacy in the bathroom",
  ];
  const CAT_WORD = { blinds: 'blinds', shutters: 'shutters', curtains: 'curtains', outdoor: 'outdoor blinds and screens' };

  /* ---------- Reading the shopper's words (stands in for the LLM) ---------- */
  function read(raw) {
    const t = ' ' + raw.toLowerCase().replace(/[’']/g, '') + ' ';
    const a = {}; let cat = null, budget = null, exact = null;
    const has = rx => rx.test(t);

    if (has(/blind|roller|roman|honeycomb|cellular|venetian|vertical|zebra|skylight|pleated/)) cat = 'blinds';
    if (has(/shutter/)) cat = 'shutters';
    if (has(/curtain|drape|eyelet|pencil pleat|s-?fold/)) cat = 'curtains';
    if (has(/outdoor|patio|balcony|deck|alfresco|pergola|fly ?screen|insect|bugs|mozzie|mosquito/)) cat = 'outdoor';

    if (has(/kids|child|children|nursery|baby/)) a.room = 'kids';
    else if (has(/bedroom|sleep in/)) a.room = 'bedroom';
    else if (has(/living|lounge|family room/)) a.room = 'living';
    else if (has(/kitchen/)) a.room = 'kitchen';
    else if (has(/bathroom|ensuite|shower|toilet/)) a.room = 'bathroom';
    else if (has(/office|study|work from home|desk/)) a.room = 'office';
    else if (has(/patio|balcony|deck|alfresco|outdoor|pergola/)) a.room = 'outdoor';

    if (has(/inside the (window )?recess|recess fit|in the recess|inside the frame/)) a.fitting = 'recess';
    else if (has(/face fit|outside the recess|on the wall|over the frame/)) a.fitting = 'face';
    if (has(/no[- ]?drill|without drilling|renting|rental|renter|tenant|stick[- ]on|landlord/)) a.install = 'nodrill';
    else if (has(/can drill|happy to drill|screw/)) a.install = 'drill';

    const pr = [];
    if (has(/blockout|blackout|darkness|pitch[- ]dark|(room|it|bedroom) dark|dark (room|bedroom)|sleep|shift work|\bnaps?\b/)) pr.push('sleep');
    if (has(/privacy|private|neighbou?rs|see in|overlooked/)) pr.push('privacy');
    if (has(/thermal|insulat|keep (it |us |the room )?warm|warmer|\bcold|\bheat|energy|winter|summer|draught|draft/)) pr.push('thermal');
    if (has(/glare|\btv\b|computer|monitor|harsh sun|afternoon sun|\buv\b/)) pr.push('glare');
    if (has(/motori[sz]ed|electric|smart|\bapp\b|alexa|google home|automat|remote/)) pr.push('smart');
    if (has(/cordless|child[- ]safe|kid safe|\bpets?\b|\bdogs?\b|\bcats?\b|no cords|safety/)) pr.push('safe');
    if (pr.length) a.priorities = [...new Set(pr)].sort().join(',');

    if (has(/\bwhite|snow|chalk|ivory/)) a.colour = 'white';
    else if (has(/\bgr[ae]y|charcoal|silver/)) a.colour = 'grey';
    else if (has(/\bblue|navy/)) a.colour = 'blue';
    else if (has(/\bgreen|sage|olive/)) a.colour = 'green';
    else if (has(/\bblack|dark colou?r|midnight/)) a.colour = 'dark';
    else if (has(/wood|timber|oak/)) a.colour = 'wood';
    else if (has(/neutral|beige|cream|linen|oatmeal|natural/)) a.colour = 'neutral';
    if (has(/pattern|stripe|floral|print/)) a.pattern = 'patterned';
    else if (has(/\bplain\b/)) a.pattern = 'plain';
    if (has(/\bsheer|voile/)) a.light = 'sheer';
    else if (has(/sunscreen|see out/)) a.light = 'sunscreen';
    else if (has(/light filter|filtering|soft light/)) a.light = 'filtering';
    if (has(/motori[sz]ed|electric/)) a.operation = 'motorised';
    else if (has(/cordless/)) a.operation = 'cordless';

    const m = t.match(/(?:under|below|less than|max|up to|<)\s*\$?\s?(\d{1,4})/) || t.match(/\$\s?(\d{1,4})\b/);
    if (m) budget = +m[1];

    const words = t.replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ');
    const norm = s => ' ' + s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    exact = [...C().products].sort((x, y) => y.name.length - x.name.length).find(p => words.includes(norm(p.name))) || null;
    if (exact) cat = exact.category;
    // No product word: a light/priority request is a blinds request (most of the range), a patio is outdoor.
    if (!cat && a.room === 'outdoor') cat = 'outdoor';
    if (!cat && (a.priorities || a.light || a.install || a.fitting) ) cat = 'blinds';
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
        <header class="ak__head">${MARK}<div><b id="ak-title">Ask Tuiss</b><small>AI search · powered by Poltio</small></div>
          <button type="button" class="ak__classic" data-ak-classic>Classic search</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="Close">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>Understood</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">Tell Tuiss about your window</label>
            <input id="ak-input" placeholder="Add a detail… “under $200”, “no drilling”, “in grey”"><button aria-label="Send">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">AI-assisted suggestions from Tuiss products. Check sizes and details before buying. Concept demo by Poltio.</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'blinds'); }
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
  const label = (k, v) => k === 'budget' ? `Under ${usd(v)}` : String(v).split(',').map(x => (Q(k).answers.find(y => y.key === x) || {}).title).join(' + ') + (k === 'colour' ? ' tones' : '');

  function relevantKeys() { return ['room'].concat(S.cat ? root.Match.keysFor(S.cat) : ['fitting', 'install', 'priorities']); }
  function renderChips() {
    const a = State.getAnswers();
    const keys = relevantKeys().filter(k => a[k]);
    const list = [...(S.cat ? [{ k: 'cat', l: C().categories.find(c => c.key === S.cat).title }] : []), ...keys.map(k => ({ k, l: label(k, a[k]) })), ...(S.budget ? [{ k: 'budget', l: label('budget', S.budget) }] : [])];
    const bar = $('.ak__understood', el);
    bar.hidden = !list.length;
    $('.ak__chips', el).innerHTML = list.map(c => c.k === 'cat' ? `<span class="ak__chip ak__chip--cat">${esc(c.l)}</span>` : `<button type="button" class="ak__chip" data-ak-chip="${c.k}" aria-label="Remove ${esc(c.l)}">${esc(c.l)} <span aria-hidden="true">×</span></button>`).join('');
  }

  function removeChip(k) {
    if (k === 'budget') S.budget = null; else State.clearAnswer(k);
    renderChips();
    queue(async () => { await bot(bb => say(bb, 'Removed. Here is what fits now.')); await results(); });
  }

  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };

  function greet() {
    if (S.cat) return queue(() => next()); // opened from a category page: start guiding right away
    queue(() => bot(async bb => {
      await say(bb, "Tell me about your window in your own words: the room, how much light you want, renting or not, a budget. I'll pick from the Tuiss range.");
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const lower = text.toLowerCase();
      const refine = /^Refine: (.+)$/.exec(text);
      const rq = refine && S.cat && missing().map(Q).find(x => x.short.toLowerCase() === refine[1]);
      if (rq) return nextFor(rq);
      if (text === 'Show similar options') return results();
      if (text === 'Skip this question') { if (S.current) S.skipped.push(S.current); return next(); }
      if (/^(start over|reset|new search)/.test(lower)) { S = fresh(); renderChips(); return bot(bb => say(bb, 'Fresh start. What are you looking for?')); }
      if (/^show (me )?(the )?results|^skip/.test(lower)) return results();
      if (/cheaper|less expensive|budget/.test(lower) && S.cat && !/\$?\d/.test(lower)) { const top = topList(); S.budget = Math.max(5, Math.floor((top[0] ? top[0].price : 20) - 1)); renderChips(); return results(); }
      const r = read(text);
      if (r.cat) S.cat = r.cat;
      if (r.budget) S.budget = r.budget;
      const learned = Object.entries(r.a).filter(([k]) => Q(k));
      // every search adds to the profile; new priorities join the ones already saved
      learned.forEach(([k, v]) => { State.setAnswer(k, MULTI(k) ? [State.getAnswers()[k], v].filter(Boolean).join(',') : v, 'search'); S.said.push(k); });
      renderChips();

      if (r.exact) {
        await bot(async bb => {
          await say(bb, `${r.exact.name} — here it is. ${learned.length ? 'I also saved what you told me to your profile.' : ''}`);
          bb.append(rows([r.exact], true));
        });
        setQR(['Show similar options', 'Start over']);
        if (!S.cat) S.cat = r.exact.category;
        return;
      }
      if (!S.cat) {
        await bot(async bb => {
          await say(bb, learned.length ? `Got it: ${learned.map(([k, v]) => label(k, v).toLowerCase()).join(', ')}. What are you shopping for?` : 'Happy to help. What are you shopping for?');
          bb.append(catCard());
        });
        setQR(['Start over']);
        return;
      }
      const got = learned.map(([k, v]) => label(k, v).toLowerCase()).concat(S.budget && r.budget ? [`under ${usd(S.budget)}`] : []);
      if (got.length) await bot(bb => say(bb, `Got it: ${CAT_WORD[S.cat]}${got.length ? ', ' + got.join(', ') : ''}.`));
      await next();
    });
  }

  function catCard() {
    const d = document.createElement('div'); d.className = 'ak__card';
    d.innerHTML = `<div class="ak__ans">${C().categories.map(c => `<button type="button" data-cat="${c.key}">${esc(c.title)}</button>`).join('')}</div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; S.cat = b.dataset.cat; renderChips(); queue(async () => { me(b.textContent); await next(); }); });
    return d;
  }

  // Room first (it steers the ranking), then the category's keys: fitting, install, priorities, then style.
  const asks = () => ['room', ...root.Match.keysFor(S.cat)];
  const missing = () => { const a = State.getAnswers(); return asks().filter(k => !a[k] && !S.skipped.includes(k)); };
  const fitCount = () => { const a = State.getAnswers(); return topList().filter(p => root.Match.tier(p, a) === 'great').length; };

  /* Guided: walk the shopper through what's still unknown for this category (up to MAX_Q),
     one question at a time, showing how the shortlist narrows. Profile answers are never re-asked. */
  async function next() {
    const gap = missing();
    if (!gap.length || S.asked >= MAX_Q) { S.current = null; return results(); }
    const q = Q(gap[0]);
    const total = Math.min(S.asked + gap.length, MAX_Q);
    S.asked++; S.current = q.key;
    const a = State.getAnswers();
    const fromProfile = !S.told && root.Match.keysFor(S.cat).filter(k => a[k] && !S.said.includes(k)).map(k => label(k, a[k]).toLowerCase());
    S.told = true;
    const n = fitCount(), all = topList().length, prev = S.n; S.n = n;
    await bot(async bb => {
      if (fromProfile && fromProfile.length) await say(bb, `From your profile I already know: ${fromProfile.join(', ')}. I won't ask again.`);
      const lead = S.asked === 1 ? (n ? `${n} of ${all} Tuiss ${CAT_WORD[S.cat]} fit so far.` : `I'll pick from ${all} Tuiss ${CAT_WORD[S.cat]}.`) + ` ${total > 1 ? `${total} quick questions` : 'One quick question'} and I'll narrow it down:`
        : n && n < prev ? `Down to ${n}. Next:` : 'Got it. Next:';
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>Question ${S.asked} of ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b>${q.multi ? '<small class="ak__multi">Pick all that apply, then Done</small>' : ''}<div class="ak__ans">${q.answers.map(x => `<button type="button" data-v="${x.key}"${q.multi ? ' aria-pressed="false"' : ''}>${x.visual && q.type !== 'chips' ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}${q.multi ? '<button type="button" class="ak__done" data-done>Done</button>' : ''}</div><small>or type your own answer below</small>`;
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
    if (S.budget) { const fit = pool.filter(p => p.price <= S.budget); if (fit.length) pool = fit; }
    return root.Match.rank(pool, a, S.cat);
  }

  function whyText(p) {
    const a = State.getAnswers();
    const ok = root.Match.reasons(p, a).filter(r => r.ok).map(r => r.label.toLowerCase());
    if (a.room && p.tags.rooms.includes(a.room)) ok.push(`suits a ${Q('room').answers.find(x => x.key === a.room).title.toLowerCase()}`);
    if (S.budget && p.price <= S.budget) ok.push(`within your ${usd(S.budget)} budget`);
    return ok.length ? 'Fits: ' + ok.slice(0, 5).join(', ') + '.' : p.blurb;
  }

  function rows(list, exact) {
    const d = document.createElement('div'); d.className = 'ak__prods';
    const a = State.getAnswers();
    d.innerHTML = list.map((p, i) => {
      void a;
      return `<a class="ak__pr" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="ak__img">${root.Ui.art(p)}${exact ? '' : `<span class="ak__rank">${i + 1}</span>`}</span>
        <span class="ak__name">${esc(p.name)}</span>
        <span class="ak__why">${esc(exact ? p.blurb : whyText(p))}</span>
        <span class="ak__price">from ${price(p.price)} · ${esc(p.ship)} · free sample</span></a>`;
    }).join('');
    return d;
  }

  async function results() {
    if (!S.cat) return;
    const list = topList();
    const a = State.getAnswers();
    const keys = ['room', ...root.Match.keysFor(S.cat)].filter(k => a[k]);
    const preset = new URLSearchParams({ cat: S.cat, ...Object.fromEntries(keys.map(k => [k, a[k]])) });
    await bot(async bb => {
      await say(bb, list.length ? `My top ${Math.min(3, list.length)} from ${list.length} Tuiss ${CAT_WORD[S.cat]}${S.budget ? ` from under ${usd(S.budget)}` : ''}:` : 'Nothing fits all of that, so here are the closest:');
      bb.append(rows(list.slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = `See all ${CAT_WORD[S.cat]}, sorted for you`;
      bb.append(more);
    });
    const gap = missing().map(Q);
    setQR([gap[0] ? `Refine: ${gap[0].short.toLowerCase()}` : 'Something cheaper', 'Something cheaper', 'Start over'].filter((v, i, arr) => arr.indexOf(v) === i));
  }

  async function nextFor(q) {
    await bot(async bb => {
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<b>${esc(q.title)}</b><div class="ak__ans">${q.answers.map(x => `<button type="button" data-v="${x.key}">${x.visual && q.type !== 'chips' ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}</div>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
        State.setAnswer(q.key, MULTI(q.key) ? [State.getAnswers()[q.key], b.dataset.v].filter(Boolean).join(',') : b.dataset.v, 'search'); renderChips();
        queue(async () => { me(b.textContent.trim()); await results(); });
      });
      bb.append(d);
    });
  }

  root.AskTuiss = { open, read };
})(window);
