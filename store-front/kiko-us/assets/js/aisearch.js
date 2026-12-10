/* Ask KIKO: Poltio AI search, the storefront's search box turned into a short conversation.
   In this demo a rule-based reader stands in for the LLM intent-mapping layer, and Match/Profile do the
   recommending, exactly as the production flow keeps the LLM away from choosing products. */
(function (root) {
  const { esc, price } = root.Ui;
  const C = () => root.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const usd = n => '$' + n;
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';

  const EXAMPLES = [
    'Matte foundation for oily skin under $25',
    'A red lipstick that lasts all night',
    'Something for dull, tired skin',
    'Light coverage, dewy, for dry skin',
    '3D Hydra Lip Stylo',
  ];
  const CAT_WORD = { foundation: 'foundation', lips: 'lip color', skincare: 'skincare' };

  /* ---------- Reading the shopper's words (stands in for the LLM) ---------- */
  function read(raw) {
    const t = ' ' + raw.toLowerCase().replace(/[’']/g, '') + ' ';
    const a = {}; let cat = null, budget = null, exact = null;
    const has = rx => rx.test(t);

    if (has(/foundation|coverage|concealer|tint\b|bb cream|base makeup|complexion/)) cat = 'foundation';
    if (has(/lip|gloss|stylo/)) cat = 'lips';
    if (has(/serum|moistu?ri[sz]er|cream|mask|toner|skin ?care|cleanser/)) cat = 'skincare';

    if (has(/\boily|shiny|greasy/)) a.skinType = 'oily';
    else if (has(/\bdry\b|flaky|tight skin|dehydrated/)) a.skinType = 'dry';
    else if (has(/combination|combo skin|t-?zone/)) a.skinType = 'combination';
    else if (has(/normal skin/)) a.skinType = 'normal';

    if (has(/shine|oil control|shiny|greasy/)) a.concern = 'shine';
    else if (has(/acne|breakout|blemish|spots|pimple/)) a.concern = 'blemishes';
    else if (has(/dull|tired|glow\b|radiance|lackluster|wrinkle|aging|ageing/)) a.concern = 'dullness';
    else if (has(/sensitive|redness|irritat/)) a.concern = 'sensitivity';
    else if (has(/flaky|dehydrated|hydrat/)) a.concern = 'dryness';

    if (cat !== 'lips') {
      if (has(/\bmatte?\b|shine[- ]free|velvet/)) a.finish = 'matte';
      else if (has(/dewy|radiant|glow|luminous/)) a.finish = 'radiant';
      else if (has(/natural finish|skin[- ]like|satin finish/)) a.finish = 'natural';
      if (has(/full coverage|heavy coverage|high coverage|covers everything/)) a.coverage = 'full';
      else if (has(/medium coverage/)) a.coverage = 'medium';
      else if (has(/light coverage|sheer|barely there|no[- ]makeup/)) a.coverage = 'light';
      if (has(/\bfair\b|very light|porcelain/)) a.depth = 'fair';
      else if (has(/\blight skin|light skin tone|\blight\b(?! coverage)/)) a.depth = 'light';
      else if (has(/\bmedium skin|medium tone|olive/)) a.depth = 'medium';
      else if (has(/\btan\b|tanned/)) a.depth = 'tan';
      else if (has(/\bdeep\b|dark skin|rich skin/)) a.depth = 'deep';
      if (has(/warm undertone|\bwarm\b|golden/)) a.undertone = 'warm';
      else if (has(/cool undertone|\bcool\b|pink undertone/)) a.undertone = 'cool';
      else if (has(/neutral/)) a.undertone = 'neutral';
    }
    if (cat === 'lips' || has(/lip/)) {
      if (has(/\bmatte?\b|velvet/)) a.lipFinish = 'matte';
      else if (has(/gloss|shiny|wet look|juicy/)) a.lipFinish = 'gloss';
      else if (has(/satin|creamy|comfortable/)) a.lipFinish = 'satin';
      if (has(/\bred\b|scarlet|cherry/)) a.shadeFamily = 'red';
      else if (has(/berry|plum|wine|dark lip|vampy/)) a.shadeFamily = 'berry';
      else if (has(/pink|rose|fuchsia|coral/)) a.shadeFamily = 'pink';
      else if (has(/nude|natural lip|brown|beige/)) a.shadeFamily = 'nude';
    }
    if (has(/serum/)) a.step = 'serum';
    else if (has(/moistu?ri[sz]er|cream/)) a.step = 'moisturiser';
    else if (has(/mask/)) a.step = 'mask';
    else if (has(/toner|cleanser/)) a.step = 'cleanser';

    if (has(/bold|glam|statement|party|night out|all night/)) a.style = 'bold';
    else if (has(/everyday|office|work|polished/)) a.style = 'polished';
    else if (has(/natural look|no[- ]makeup|minimal/)) a.style = 'natural';

    const m = t.match(/(?:under|below|less than|max|up to|<)\s*\$?\s?(\d{1,3})/) || t.match(/\$\s?(\d{1,3})\b/);
    if (m) budget = +m[1];

    const words = t.replace(/[^a-z0-9 ]/g, ' ');
    exact = [...C().products].sort((x, y) => y.name.length - x.name.length).find(p => p.category !== 'primer' && p.category !== 'spray' && words.includes(' ' + p.name.toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ')) || null;
    if (exact) cat = exact.category;
    if (!cat && (a.finish || a.coverage || a.depth || a.undertone)) cat = 'foundation';
    if (!cat && (a.lipFinish || a.shadeFamily)) cat = 'lips';
    if (!cat && (a.concern || a.step) && !a.finish) cat = 'skincare';
    return { a, cat, budget, exact };
  }

  /* ---------- Panel ---------- */
  let el, thread, S;
  const fresh = () => ({ cat: null, budget: null, asked: 0, skipped: [], current: null, told: false, said: [], n: null, acct: false });
  const MAX_Q = 4; // guided, but never an interrogation

  function build() {
    el = document.createElement('div');
    el.className = 'ak';
    el.hidden = true;
    el.innerHTML = `<div class="ak__backdrop" data-ak-close></div>
      <section class="ak__panel" role="dialog" aria-modal="true" aria-labelledby="ak-title">
        <header class="ak__head">${MARK}<div><b id="ak-title">Ask KIKO</b><small>AI Mode · powered by Poltio</small></div>
          <button type="button" class="ak__classic" data-ak-classic>Classic search</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="Close">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>Understood</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">Tell KIKO what you're looking for</label>
            <input id="ak-input" placeholder="Add a detail or ask anything… “under $20”, “more matte”"><button aria-label="Send">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">AI-assisted suggestions from KIKO US products. Check product details before buying. Concept demo by Poltio.</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'foundation'); }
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

  /* mode 'drop': centred dropdown under the header search bar; 'side': drawer from the right. */
  function open(query, mode = 'side') {
    if (!el) build();
    if (el.hidden) { S = fresh(); thread.innerHTML = ''; renderChips(); setQR([]); }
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
  const label = (k, v) => k === 'budget' ? `Under ${usd(v)}` : (Q(k).answers.find(x => x.key === v) || {}).title + (k === 'skinType' ? ' skin' : k === 'undertone' ? ' undertone' : k === 'depth' ? ' skin tone' : k === 'coverage' ? ' coverage' : k === 'finish' || k === 'lipFinish' ? ' finish' : '');

  function relevantKeys() { return S.cat ? root.Match.keysFor(S.cat).concat(['style']) : ['skinType', 'concern', 'style']; }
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
    queue(() => bot(async bb => {
      await say(bb, "Tell me what you're looking for in your own words: your skin, the finish you like, a budget, an occasion. I'll pick from the KIKO range.");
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
      learned.forEach(([k, v]) => { State.setAnswer(k, v, 'search'); S.said.push(k); }); // every search adds to the profile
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

  // lips have only two product keys, so make-up style (a ranking boost) joins the guided questions there
  const asks = () => root.Match.keysFor(S.cat).concat(S.cat === 'lips' ? ['style'] : []);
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
      const lead = S.asked === 1 ? (n ? `${n} of ${all} KIKO ${CAT_WORD[S.cat]} products fit so far.` : `I'll pick from ${all} KIKO ${CAT_WORD[S.cat]} products.`) + ` ${total > 1 ? `${total} quick questions` : 'One quick question'} and I'll narrow it down:`
        : n && n < prev ? `Down to ${n}. Next:` : 'Got it. Next:';
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>Question ${S.asked} of ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b><div class="ak__ans">${q.answers.map(x => `<button type="button" data-v="${x.key}">${x.visual && q.type !== 'chips' ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}</div><small>or type your own answer below</small>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
        State.setAnswer(q.key, b.dataset.v, 'search'); S.said.push(q.key); renderChips();
        queue(async () => { me(b.textContent.trim()); await next(); });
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
    if (a.style && (p.tags.style || []).includes(a.style)) ok.push(`suits a ${Q('style').answers.find(x => x.key === a.style).title.toLowerCase()} look`);
    if (S.budget && p.price <= S.budget) ok.push(`within your ${usd(S.budget)} budget`);
    return ok.length ? 'For you: ' + ok.slice(0, 4).join(', ') : '';
  }

  /* Picks render as the store's own product cards, so AI Mode looks like KIKO, not a chat widget. */
  function rows(list, exact) {
    const d = document.createElement('div'); d.className = 'ak__prods';
    const a = State.getAnswers();
    d.innerHTML = list.map((p, i) => root.Ui.card(p, a, exact ? {} : { why: whyText(p), badge: i ? `Pick ${i + 1}` : 'Top pick' })).join('');
    return d;
  }

  /* After the first picks: ask the shopper to keep them. Signed in → a quiet confirmation instead. */
  function acctCard() {
    const acc = State.getAccount();
    const d = document.createElement('div'); d.className = 'ak__acct' + (acc ? ' is-saved' : '');
    d.innerHTML = acc
      ? `<p>${root.Ui.ICON.check}<span>Saved to your KIKO account, ${esc(acc.name)}. These picks will be here next time.</span></p>`
      : `<div><b>Save these picks and your beauty profile</b><p>Create a KIKO account and your answers, shade and picks follow you to any device, and to our stores.</p></div>
        <button type="button" class="btn" data-open="account">Create account</button>`;
    return d;
  }

  async function results() {
    if (!S.cat) return;
    const list = topList();
    const a = State.getAnswers();
    const keys = root.Match.keysFor(S.cat).filter(k => a[k]);
    const preset = new URLSearchParams({ cat: S.cat, ...Object.fromEntries(keys.map(k => [k, a[k]])) });
    await bot(async bb => {
      await say(bb, list.length ? `My top ${Math.min(3, list.length)} from ${list.length} KIKO ${CAT_WORD[S.cat]} options${S.budget ? ` under ${usd(S.budget)}` : ''}:` : 'Nothing fits all of that, so here are the closest:');
      bb.append(rows(list.slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = `See all ${CAT_WORD[S.cat]} options, sorted for you`;
      bb.append(more);
      if (!S.acct) { S.acct = true; bb.append(acctCard()); }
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
        State.setAnswer(q.key, b.dataset.v, 'search'); renderChips();
        queue(async () => { me(b.textContent.trim()); await results(); });
      });
      bb.append(d);
    });
  }

  root.AskKiko = { open, read };
})(window);
