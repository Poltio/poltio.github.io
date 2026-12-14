/* Ask Electrolux (Chiedi a Electrolux): Poltio AI search, the storefront's search box turned into a short conversation.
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

  const T = root.T;
  const EXAMPLES = [
    T('A 9 kg washing machine for a family of 4 with steam', 'Lavatrice 9 kg per una famiglia di 4 con vapore'),
    T('Slim washer for a small bathroom under €500', 'Lavatrice slim per un bagno piccolo sotto i 500 €'),
    T('Quiet built-in dishwasher with Wi-Fi', 'Lavastoviglie da incasso silenziosa con Wi-Fi'),
    T('Dryer for a big family that’s cheap to run', 'Asciugatrice per famiglia numerosa che consumi poco'),
    T('No Frost fridge for two people', 'Frigorifero No Frost per due persone'),
  ];
  const CAT_WORD = { washer: T('washing machines', 'lavatrici'), washerdryer: T('washer-dryers', 'lavasciuga'), dryer: T('tumble dryers', 'asciugatrici'), dishwasher: T('dishwashers', 'lavastoviglie'), fridge: T('fridges', 'frigoriferi') };
  const BUDGET_KEYS = ['b400', 'b600', 'b800', 'b1000'];
  const NUM = { due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
  const N = '(\\d{1,2}|due|tre|quattro|cinque|sei|sette|two|three|four|five|six|seven)';
  // Quick replies are matched back when clicked, so they are defined once.
  const QR = {
    similar: T('Show similar', 'Mostra simili'), skip: T('Skip this question', 'Salta questa domanda'), now: T('Show results now', 'Mostra subito i risultati'),
    over: T('Start over', 'Ricomincia'), cheaper: T('Cheaper options', 'Opzioni più economiche'), narrow: T('Narrow by: ', 'Restringi per: '),
  };

  /* ---------- Reading the shopper's words, in Italian or English (stands in for the LLM) ---------- */
  function read(raw) {
    const t = ' ' + raw.toLowerCase().replace(/[’'`]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ') + ' ';
    const a = {}; let cat = null, budget = null, exact = null;
    const has = rx => rx.test(t);

    if (has(/lavastoviglie|dish ?washer/)) cat = 'dishwasher';
    else if (has(/lavasciuga|washer ?dryer|wash and dry|lava e asciuga/)) cat = 'washerdryer';
    else if (has(/asciugatric|tumble|\bdryer/)) cat = 'dryer';
    else if (has(/lavatric|washing machine|\bwasher\b|front ?load|top ?load|carica (frontale|dall ?alto)|\bbucato\b|laundry/)) cat = 'washer';
    else if (has(/frigo|refrigerat|fridge|side by side|congelator|freezer/)) cat = 'fridge';

    if (has(/side by side|\bsbs\b|americano/)) a.style = 'sbs';
    else if (has(/frigocongelator|combinat|fridge freezer|\bcombi\b/)) a.style = 'combi';
    else if (has(/solo frigo|fridge only|monoporta|larder|senza (freezer|congelatore)/)) a.style = 'fridge';

    if (has(/\bslim\b|stretta|poco profond|bagno piccolo|small bathroom|narrow|shallow|tight space|spazio ridotto|poco spazio/)) a.loader = 'slim';
    else if (has(/carica dall ?alto|top ?load|dall alto/)) a.loader = 'top';
    else if (has(/carica frontale|front ?load|oblò/)) a.loader = 'front';
    if (has(/incasso|built ?in|integrat|a scomparsa/)) a.install = 'builtin';
    else if (has(/libera installazione|freestanding|free standing|a libera/)) a.install = 'free';

    // Household: "famiglia di 4", "siamo in 5", "family of 4", "two people", "single", "famiglia numerosa"
    const m = t.match(new RegExp(`famiglia di ${N}|siamo (?:in )?${N}|${N} (?:persone|person[ae]|people|persons|of us|figli|kids|bambini)|family of ${N}`));
    if (m) {
      const w = m.slice(1).find(Boolean); let k = NUM[w] || +w;
      if (/figli|kids|bambini/.test(m[0])) k += 2;
      a.household = k <= 2 ? '1' : k <= 4 ? '3' : '5';
    } else if (has(/famiglia numerosa|famiglia grande|big family|large family|tanto bucato|lots of laundry|tanti bambini/)) a.household = '5';
    else if (has(/\bsingle\b|coppia|monolocale|bilocale|student|da sol[oa]|just me|couple|small flat|piccolo appartamento|\bflat\b/)) a.household = '1';
    else if (has(/famiglia|family|bambini|figli|kids|children/)) a.household = '3';
    // A size instead of a household: "9 kg", "300 litri", "14 coperti".
    const kg = parseFloat(((t.match(/(\d{1,2}(?:[.,]5)?) ?kg\b/) || [])[1] || '').replace(',', '.'));
    const lt = +(t.match(/(\d{2,3}) ?(l|lt|litri|litres?|liters?)\b/) || [])[1];
    const pl = +(t.match(/(\d{1,2}) ?(coperti|place settings)/) || [])[1];
    if (!a.household && kg) a.household = kg <= 8 ? '1' : kg <= 10.5 ? '3' : '5';
    if (!a.household && lt) a.household = lt < 280 ? '1' : lt < 400 ? '3' : '5';
    if (!a.household && pl) a.household = pl < 10 ? '1' : pl < 14 ? '3' : '5';
    if (!cat && kg) cat = 'washer';
    if (!cat && pl) cat = 'dishwasher';

    const pr = [];
    if (has(/consum|bollett|risparmi|classe a\b|efficien|energ|\bbills?\b|cheap to run|running cost|pompa di calore|heat pump/)) pr.push('energy');
    if (has(/vapore|\bstir|steam|ironing|pieghe|crease/)) pr.push('steam');
    if (has(/\blana\b|delicat|seta|cashmere|\bwool|\bsilk/)) pr.push('care');
    if (has(/allergi|igien|hygien|neonat|\bbaby|batteri|bacteri/)) pr.push('hygiene');
    if (has(/autodose|universaldose|dosaggio|dosa (il|da)|auto ?dos|dosing/)) pr.push('dose');
    if (has(/wi ?fi|\bapp\b|smart|connes|connect|smartphone|da remoto|remote/)) pr.push('smart');
    if (has(/silenzios|quiet|rumor|silent|di notte|at night|open space|open plan|noise/)) pr.push('quiet');
    if (has(/no ?frost|sbrina|defrost|frost ?free/)) pr.push('nofrost');
    if (pr.length) a.priorities = [...new Set(pr)].sort().join(',');

    const series = [...t.matchAll(/(?:serie|series) ?([5-9]00)|([5-9]00) series/g)].map(x => x[1] || x[2]);
    if (series.length) a.series = [...new Set(series)].sort().join(',');

    // "sotto i 500 €", "max 600 euro", "€ 1.000", "under €800", "budget 700"
    const bm = t.match(/€ ?(\d{1,2}[.,]\d{3}|\d{3,4})\b/) || t.match(/\b(\d{1,2}[.,]\d{3}|\d{3,4}) ?(?:€|euro|eur\b)/)
      || t.match(/(?:sotto|under|max|massimo|budget|meno di|entro|fino a|below|less than|spendere)(?: i| a| the| di)? (\d{1,2}[.,]\d{3}|\d{3,4})\b/)
      || t.match(/\b(\d) ?k\b/);
    if (bm) {
      budget = /k\b/.test(bm[0]) ? +bm[1] * 1000 : +bm[1].replace(/\D/g, '');
      if (budget < 150) budget = null;
    }
    if (budget) a.budget = BUDGET_KEYS.find(x => C().BUDGET[x] >= budget) || 'any';

    exact = C().products.find(p => t.includes(' ' + p.model.toLowerCase())) || null;
    if (exact) cat = exact.category;
    // Words only one appliance has decide the category; budgets and "quiet" alone do not.
    if (!cat && (a.style || /nofrost/.test(a.priorities || ''))) cat = 'fridge';
    if (!cat && a.loader) cat = 'washer';
    if (cat && cat !== 'fridge') delete a.style;
    if (cat === 'washer' && a.install === 'builtin') { a.loader = 'builtin'; delete a.install; }
    if (cat && cat !== 'washer') delete a.loader;
    if (cat === 'washer' || cat === 'dryer') delete a.install;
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
        <header class="ak__head">${MARK}<div><b id="ak-title">${T('Ask Electrolux', 'Chiedi a Electrolux')}</b><small>${T('AI search by Poltio', 'Ricerca AI di Poltio')}</small></div>
          <button type="button" class="ak__classic" data-ak-classic>${T('Classic search', 'Ricerca classica')}</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="${T('Close', 'Chiudi')}">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>${T('Got it', 'Ho capito')}</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">${T('Tell Electrolux what you need', 'Di’ a Electrolux cosa ti serve')}</label>
            <input id="ak-input" placeholder="${T('Add a detail… “under €600”, “steam”, “quiet”', 'Aggiungi un dettaglio… “sotto 600 €”, “vapore”, “silenziosa”')}"><button aria-label="${T('Send', 'Invia')}">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">${T('Picks come from the Electrolux range, chosen with AI. Check the details before you buy. Poltio concept demo.', 'Le proposte arrivano dalla gamma Electrolux, scelte con l’AI. Verifica i dettagli prima dell’acquisto. Demo concettuale Poltio.')}</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'washer'); }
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
  const under = v => T(`under ${root.Ui.short(v)}`, `sotto ${root.Ui.short(v)}`);
  const label = (k, v) => k === 'budget' && typeof v === 'number' ? under(v)
    : String(v).split(',').map(x => (Q(k).answers.find(y => y.key === x) || {}).title).join(k === 'series' ? T(' or ', ' o ') : ' + ') + (k === 'household' ? T(' at home', ' in casa') : '');
  const lc = s => root.Ui.lc(s);

  function relevantKeys() { return S.cat ? root.Match.keysFor(S.cat) : ['household', 'budget', 'priorities']; }
  function renderChips() {
    const a = State.getAnswers();
    // A typed amount ("under €600") replaces the profile's budget band in the chips.
    const keys = relevantKeys().filter(k => a[k] && !(k === 'budget' && S.budget));
    const list = [...(S.cat ? [{ k: 'cat', l: C().categories.find(c => c.key === S.cat).title }] : []), ...keys.map(k => ({ k, l: label(k, a[k]) })), ...(S.budget ? [{ k: 'budget$', l: label('budget', S.budget) }] : [])];
    const bar = $('.ak__understood', el);
    bar.hidden = !list.length;
    $('.ak__chips', el).innerHTML = list.map(c => c.k === 'cat' ? `<span class="ak__chip ak__chip--cat">${esc(c.l)}</span>` : `<button type="button" class="ak__chip" data-ak-chip="${c.k}" aria-label="${T('Remove', 'Rimuovi')} ${esc(c.l)}">${esc(c.l)} <span aria-hidden="true">×</span></button>`).join('');
  }

  function removeChip(k) {
    if (k === 'budget$') { S.budget = null; State.clearAnswer('budget'); } else State.clearAnswer(k);
    if (k === 'budget') S.budget = null;
    renderChips();
    queue(async () => { await bot(bb => say(bb, T('Removed. Here’s what fits now.', 'Rimosso. Ecco cosa va bene adesso.'))); await results(); });
  }

  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };

  function greet() {
    if (S.cat) return queue(() => next()); // opened from a list page: start guiding right away
    queue(() => bot(async bb => {
      await say(bb, T('Tell me what you need in your own words: who’s at home, the space you have, delicate clothes, energy bills, a budget. I’ll pick from the Electrolux range and say why.', 'Dimmi cosa ti serve con parole tue: quante persone in casa, lo spazio che hai, i capi delicati, le bollette, un budget. Sceglierò dalla gamma Electrolux spiegandoti il perché.'));
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const lower = text.trim().toLowerCase();
      // Quick replies are matched case-insensitively, so typing "mostra simili" works like clicking the button.
      const is = label => lower === label.toLowerCase();
      const narrow = QR.narrow.toLowerCase();
      const refine = lower.startsWith(narrow) && lower.slice(narrow.length).trim();
      const rq = refine && S.cat && missing().map(Q).find(x => x && x.short && x.short.toLowerCase() === refine);
      if (rq) return nextFor(rq);
      if (is(QR.similar)) return results();
      if (is(QR.skip)) { if (S.current) S.skipped.push(S.current); return next(); }
      if (/^(start over|reset|new search|ricomincia|nuova ricerca)/.test(lower)) { S = fresh(); renderChips(); return bot(bb => say(bb, T('Clean slate. What are you looking for?', 'Si riparte da zero. Cosa stai cercando?'))); }
      if (/^show (the )?results|^skip|^mostra (subito )?(i )?risultati|^salta/.test(lower)) return results();
      if (/cheaper|less expensive|lower price|economic|meno car|spendere meno/.test(lower) && S.cat && !/\d/.test(lower)) { const top = topList(); S.budget = Math.max(250, Math.floor((top[0] ? top[0].price : 600) - 1)); renderChips(); return results(); }
      const r = read(text);
      if (r.cat) S.cat = r.cat;
      if (r.budget) S.budget = r.budget;
      const learned = Object.entries(r.a).filter(([k]) => Q(k));
      // every search adds to the profile; new must-haves join the ones already saved
      learned.forEach(([k, v]) => { State.setAnswer(k, MULTI(k) ? [State.getAnswers()[k], v].filter(Boolean).join(',') : v, 'search'); S.said.push(k); });
      renderChips();

      if (r.exact) {
        await bot(async bb => {
          await say(bb, T(`Here’s the ${r.exact.name}. ${learned.length ? 'I’ve saved what you told me to your profile too.' : ''}`, `Ecco ${r.exact.name}. ${learned.length ? 'Ho salvato anche quello che mi hai detto nel tuo profilo.' : ''}`));
          bb.append(rows([r.exact], true));
        });
        setQR([QR.similar, QR.over]);
        if (!S.cat) S.cat = r.exact.category;
        return;
      }
      if (!S.cat) {
        await bot(async bb => {
          await say(bb, learned.length ? T(`Got it: ${learned.map(([k, v]) => lc(label(k, v))).join(', ')}. Which appliance is it for?`, `Ho capito: ${learned.map(([k, v]) => lc(label(k, v))).join(', ')}. Per quale elettrodomestico?`) : T('Happy to help. Which appliance are you shopping for?', 'Volentieri. Quale elettrodomestico stai cercando?'));
          bb.append(catCard());
        });
        setQR([QR.over]);
        return;
      }
      const got = learned.filter(([k]) => k !== 'budget').map(([k, v]) => lc(label(k, v))).concat(r.budget ? [under(r.budget)] : []);
      if (got.length) await bot(bb => say(bb, `${T('Got it', 'Ho capito')}: ${CAT_WORD[S.cat]}, ${got.join(', ')}.`));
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
  const asks = () => [...new Set(['household', ...root.Match.keysFor(S.cat)])];
  const missing = () => { const a = State.getAnswers(); return asks().filter(k => !a[k] && !S.skipped.includes(k)); };
  const fitCount = () => { const a = State.getAnswers(); return topList().filter(p => root.Match.tier(p, a) === 'great').length; };
  // Only offer answers that mean something here: no steam for fridges, no slim dishwashers.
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
      if (fromProfile && fromProfile.length) await say(bb, T(`From your profile I already know: ${fromProfile.join(', ')}. I won’t ask again.`, `Dal tuo profilo so già: ${fromProfile.join(', ')}. Non te lo chiederò di nuovo.`));
      const lead = S.asked === 1 ? (n ? T(`${n} of ${all} Electrolux ${CAT_WORD[S.cat]} already fit.`, `${n} ${CAT_WORD[S.cat]} Electrolux su ${all} vanno già bene.`) : T(`I’ll pick from ${all} Electrolux ${CAT_WORD[S.cat]}.`, `Sceglierò tra ${all} ${CAT_WORD[S.cat]} Electrolux.`)) + ' ' + (total > 1 ? T(`${total} quick questions to narrow it down:`, `${total} domande veloci per restringere la scelta:`) : T('One quick question to narrow it down:', 'Una domanda veloce per restringere la scelta:'))
        : n && n < prev ? T(`Down to ${n}. Next:`, `Siamo a ${n}. Prossima:`) : T('Okay. Next:', 'Bene. Prossima:');
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>${T('Question', 'Domanda')} ${S.asked} ${T('of', 'di')} ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b>${q.multi ? `<small class="ak__multi">${T('Pick all that apply, then Done', 'Scegli tutte quelle che vuoi, poi Fatto')}</small>` : ''}<div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}"${q.multi ? ' aria-pressed="false"' : ''}>${esc(x.title)}</button>`).join('')}${q.multi ? `<button type="button" class="ak__done" data-done>${T('Done', 'Fatto')}</button>` : ''}</div><small>${T('or type your answer below', 'oppure scrivi la tua risposta qui sotto')}</small>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'), done = e.target.closest('[data-done]');
        if (q.multi && b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); return; }
        if (!b && !done) return;
        const picked = q.multi ? [...d.querySelectorAll('[data-v][aria-pressed="true"]')] : [b];
        d.querySelectorAll('button').forEach(x => x.disabled = true);
        if (picked.length) { State.setAnswer(q.key, picked.map(x => x.dataset.v).join(','), 'search'); S.said.push(q.key); } else S.skipped.push(q.key);
        renderChips();
        queue(async () => { me(picked.length ? picked.map(x => x.textContent.trim()).join(', ') : T('None of these', 'Nessuna di queste')); await next(); });
      });
      bb.append(d);
    });
    setQR([QR.skip, QR.now, QR.over]);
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
    if (S.budget && p.price <= S.budget) ok.push(T(`inside your ${root.Ui.short(S.budget)} budget`, `nel tuo budget di ${root.Ui.short(S.budget)}`));
    else if (a.budget && a.budget !== 'any' && root.Match.fits(p, 'budget', a.budget)) ok.push(T('inside your budget', 'nel tuo budget'));
    return ok.length ? T('Fits: ', 'Adatta: ') + ok.slice(0, 5).join(', ') + '.' : p.blurb;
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
      await say(bb, list.length ? T(`From ${list.length} Electrolux ${CAT_WORD[S.cat]}${S.budget ? ' ' + under(S.budget) : ''}, my top ${Math.min(3, list.length)}:`, `Tra ${list.length} ${CAT_WORD[S.cat]} Electrolux${S.budget ? ' ' + under(S.budget) : ''}, le mie ${Math.min(3, list.length)} preferite:`) : T('Nothing fits everything; these are the closest:', 'Nessuna soddisfa tutto; ecco le più vicine:'));
      bb.append(rows(list.slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = T(`See all ${CAT_WORD[S.cat]}, ranked for you`, `Vedi tutti i modelli (${CAT_WORD[S.cat]}), ordinati per te`);
      bb.append(more);
    });
    const gap = missing().map(Q);
    setQR([gap[0] ? QR.narrow + gap[0].short.toLowerCase() : QR.cheaper, QR.cheaper, QR.over].filter((v, i, arr) => arr.indexOf(v) === i));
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

  root.AskElx = { open, read };
})(window);
