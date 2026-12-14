(function () {
  const CATS = CATALOG.categories;
  const params = new URLSearchParams(location.search);
  const cat = CATS.find(c => c.key === params.get('cat')) || CATS[0]; // no/invalid cat: washing machines
  const navKey = ['loader', 'install', 'style'].find(k => params.has(k));
  const navQ = navKey && [...params.keys()].length === 2 ? navKey + '=' + params.get(navKey) : '';
  Shell.mount({ page: 'plp', cat: cat.key, q: navQ });
  State.logEvent({ type: 'visit', cat: cat.key });

  const P = CATALOG.products.filter(p => p.category === cat.key);
  const KEYS = Match.keysFor(cat.key);
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const INLINE_AFTER = [3, 9];
  const WHERE = 'plp:' + cat.key;
  let sort = 'best';

  // Only offer answers some product in this category can meet (no "built-in" among tumble dryers).
  const offered = q => q.answers.filter(x => q.key === 'budget' || q.key === 'household'
    || (q.key === 'priorities' ? CATALOG.PRIORITY_FOR[cat.key].includes(x.key) && P.some(p => p.tags.priorities.includes(x.key)) : P.some(p => (p.tags[q.key] || []).includes(x.key))));
  const Q = KEYS.map(k => CATALOG.questions.find(q => q.key === k)).map(q => ({ ...q, answers: offered(q) })).filter(q => q.answers.length > 1);

  document.title = `${cat.plural} | Electrolux | ${T('Poltio concept demo', 'Demo concettuale Poltio')}`;
  $('[data-crumb]').textContent = cat.plural;
  $('[data-crumb-group]').textContent = ['washer', 'washerdryer', 'dryer'].includes(cat.key) ? T('Laundry', 'Lavaggio') : cat.key === 'fridge' ? T('Cooling', 'Freddo') : T('Dishwashing', 'Lavastoviglie');

  const Tq = (k, v) => (CATALOG.questions.find(q => q.key === k).answers.find(x => x.key === v) || { title: v }).title;
  const label = (k, v) => ({ household: t => t + T(' at home', ' in casa') }[k] || (t => t))(Tq(k, v));
  const has = (a, k, v) => Match.values(a, k).includes(v);
  const STORE = ['household', 'budget', 'priorities'];
  // An answer this PLP didn't set came from the shopper's profile (onboarding, home, Ask Electrolux...): say so.
  const fromProfile = k => { const e = State.getLog().filter(x => x.type === 'answer' && x.key === k).pop(); return !!e && e.where !== WHERE; };
  /* Toggle one value: multi keys add/remove within the list; single keys set or clear. */
  function toggle(k, v) {
    const a = State.getAnswers();
    const q = Q.find(x => x.key === k);
    if (q && q.multi) {
      const vs = Match.values(a, k);
      return State.setAnswer(k, (vs.includes(v) ? vs.filter(x => x !== v) : [...vs, v]).join(','), WHERE);
    }
    if (a[k] === v) State.clearAnswer(k); else State.setAnswer(k, v, WHERE);
  }
  const answeredHere = a => KEYS.some(k => a[k]);

  function renderHead(a, s) {
    $('[data-headline]').textContent = s.headline;
    const close = s.matched.length - s.count; // "good" matches shown above the divider
    $('[data-count]').innerHTML = !answeredHere(a) ? T(`${s.total} results. Answer a question to make this list yours.`, `${s.total} risultati. Rispondi a una domanda per rendere tua questa lista.`)
      : s.count ? T(`<b>${s.count}</b> great match${s.count === 1 ? '' : 'es'}${close ? `, ${close} close` : ''}, of ${s.total}`, `<b>${s.count}</b> perfett${s.count === 1 ? 'a' : 'e'} per te${close ? `, ${close} vicin${close === 1 ? 'a' : 'e'}` : ''}, su ${s.total}`)
      : close ? T(`No exact match, <b>${close}</b> close`, `Nessuna corrispondenza esatta, <b>${close}</b> vicin${close === 1 ? 'a' : 'e'}`) : T('No exact match. The closest are here.', 'Nessuna corrispondenza esatta. Ecco le più vicine.');
  }

  function renderChips(a) {
    $('[data-chips]').innerHTML = Q.map(q => a[q.key]
      ? Match.values(a, q.key).filter(v => q.answers.some(x => x.key === v)).map(v => `<button class="fchip fchip--on" data-set="${q.key}:${v}" aria-label="${T('Remove', 'Rimuovi')} ${esc(label(q.key, v))}">${esc(label(q.key, v))} ×</button>`).join('')
      : `<button class="fchip fchip--add" data-ask="${q.key}"><b>+</b> ${esc(q.short)}</button>`).join('');
  }

  function renderRail(a) {
    const groups = Q.map(q => `<div class="rail-q__group">
      <h3><span>${esc(q.short)}${a[q.key] && STORE.includes(q.key) && fromProfile(q.key) ? `<span class="rail-q__from">${T('from your profile', 'dal tuo profilo')}</span>` : ''}</span>${a[q.key] ? `<button class="link-btn" data-clear="${q.key}">${T('Clear', 'Cancella')}</button>` : ''}</h3>
      <div class="rail-q__opts">${q.answers.map(x => `<button data-set="${q.key}:${x.key}" aria-pressed="${has(a, q.key, x.key)}">${esc(x.title)}</button>`).join('')}</div>
    </div>`).join('');
    $('[data-rail]').innerHTML = `<div class="rail-q__top">${Ui.ICON.cmp}<b>${T('Filter', 'Filtra')}</b><span>${T('by your answers', 'con le tue risposte')}</span></div>` + groups +
      `<p class="rail-q__note">${T('These aren’t filters to solve; they’re the questions an <b>Electrolux</b> expert would ask you in the showroom. Answers from your profile are already picked, and every change is saved to it.', 'Non sono filtri da decifrare: sono le domande che ti farebbe un esperto <b>Electrolux</b> in showroom. Le risposte del tuo profilo sono già selezionate e ogni modifica viene salvata.')}</p>`;
  }

  /* Profile hides products: say so, with a way to see everything. */
  function renderShowAll(a, vis) {
    const el = $('[data-showall]');
    const show = State.getShowAll();
    el.hidden = !(vis.hiddenByProfile || show);
    if (el.hidden) return;
    el.innerHTML = show
      ? `<span>${T('Showing <b>everything</b>', 'Stai vedendo <b>tutto</b>')}</span><button class="btn btn--ghost" data-showall-set="0">${T('Back to my picks', 'Torna ai miei consigli')}</button>`
      : `<span>${T(`Showing <b>${esc(Profile.label(a))}</b> from your profile`, `Stai vedendo <b>${esc(Profile.label(a))}</b> dal tuo profilo`)}</span><button class="btn btn--ghost" data-showall-set="1">${T('Show everything', 'Mostra tutto')}</button>`;
  }

  function sorted(list) {
    const by = { 'price-asc': (x, y) => x.price - y.price, 'price-desc': (x, y) => y.price - x.price };
    return by[sort] ? list.slice().sort(by[sort]) : list;
  }

  function renderGrid(a, s, vis) {
    const grid = $('[data-grid]');
    if (!vis.products.length) { // the whole category is hidden by the profile: never an empty grid
      grid.innerHTML = `<div class="hidden-cat"><h2>${T(`${esc(cat.plural)} are hidden in your store`, `${esc(cat.plural)}: nascoste nel tuo store`)}</h2>
        <p>${T(`You told us you’re shopping for ${esc(Profile.label(a))}. You can still browse ${esc(cat.plural.toLowerCase())}.`, `Ci hai detto che cerchi ${esc(Profile.label(a))}. Puoi comunque sfogliare ${esc(cat.plural.toLowerCase())}.`)}</p>
        <button class="btn btn--accent" data-showall-set="1">${T('Show everything', 'Mostra tutto')}</button></div>`;
      return;
    }
    const open = Q.filter(q => !a[q.key]).slice(0, INLINE_AFTER.length);
    let items;
    if (sort === 'best') {
      items = s.matched.map(p => ({ p }));
      if (s.matched.length && s.others.length) items.push({ divider: T(`Other ${cat.plural.toLowerCase()}`, `Altre proposte: ${cat.plural.toLowerCase()}`) });
      items = items.concat(s.others.map(p => ({ p })));
    } else {
      items = sorted(s.matched.concat(s.others)).map(p => ({ p }));
    }
    // Inline question cards after the 3rd and 9th product (or at the end of a short list).
    let n = 0; const out = [];
    for (const it of items) {
      out.push(it);
      if (it.p) { n++; const at = INLINE_AFTER.indexOf(n); if (at !== -1 && open[at]) out.push({ q: open[at] }); }
    }
    if (n < INLINE_AFTER[0] && open[0]) out.push({ q: open[0] });
    grid.innerHTML = out.map(it => {
      if (it.divider) return `<div class="grid__divider" role="separator">${esc(it.divider)}</div>`;
      if (it.q) return `<div class="qcard" data-inline="${it.q.key}"></div>`;
      return Ui.card(it.p, a);
    }).join('');
    grid.querySelectorAll('[data-inline]').forEach(el => {
      const q = Q.find(x => x.key === el.dataset.inline);
      Question.render(el, q, null, v => v && State.setAnswer(q.key, v, WHERE), { variant: 'card', step: T('Let’s narrow it down', 'Restringiamo la scelta') });
    });
  }

  function render() {
    const a = State.getAnswers();
    const vis = Profile.visibleIn(cat.key, a, State.getShowAll());
    const s = Match.summary(vis.products, a, cat.key);
    renderHead(a, s); renderChips(a);
    $('[data-room]').innerHTML = a.household ? T(`Sized for <b>${esc(Tq('household', a.household).toLowerCase())}</b> at home`, `Dimensionate per <b>${esc(Tq('household', a.household).toLowerCase())}</b> in casa`) : '';
    renderRail(a); renderShowAll(a, vis); renderGrid(a, s, vis);
    const empty = !vis.products.length; // hidden category: the grid message says it all
    $('[data-chips]').hidden = empty; $('[data-rail]').hidden = empty; $('[data-count]').hidden = empty;
    $('.sort').hidden = empty;
    if (empty) { $('[data-showall]').hidden = true; $('[data-headline]').textContent = cat.plural; }
  }

  document.addEventListener('click', e => {
    const clear = e.target.closest('[data-grid] [data-clear], [data-chips] [data-clear], [data-rail] [data-clear]');
    if (clear) State.clearAnswer(clear.dataset.clear);
    const set = e.target.closest('[data-set]');
    if (set) { const [k, v] = set.dataset.set.split(':'); toggle(k, v); }
    if (e.target.closest('[data-assist]')) AskElx.open('', 'side', cat.key);
    const all = e.target.closest('[data-showall-set]');
    if (all) State.setShowAll(all.dataset.showallSet === '1');
    const ask = e.target.closest('[data-ask]');
    if (ask) {
      const q = Q.find(x => x.key === ask.dataset.ask);
      const dlg = document.getElementById('dlg-q');
      Question.render(dlg.querySelector('[data-q-slot]'), q, null, v => { if (v) State.setAnswer(q.key, v, WHERE); dlg.close(); }, { variant: 'inline' });
      dlg.showModal();
    }
  });
  $('[data-sort]').addEventListener('change', e => { sort = e.target.value; render(); });
  State.onChange(render);
  render();
})();
