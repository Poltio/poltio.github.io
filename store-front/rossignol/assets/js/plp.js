(function () {
  const CATS = CATALOG.categories;
  const params = new URLSearchParams(location.search);
  const cat = CATS.find(c => c.key === params.get('cat')) || CATS[0]; // no/invalid cat: skis
  const NAV_KEYS = ['who', 'terrain', 'activity', 'btype', 'sbtype'];
  const navKey = NAV_KEYS.find(k => params.has(k));
  const navQ = navKey && [...params.keys()].length === 2 ? navKey + '=' + params.get(navKey) : '';
  Shell.mount({ page: 'plp', cat: cat.key, q: navQ });
  State.logEvent({ type: 'visit', cat: cat.key });

  const P = CATALOG.products.filter(p => p.category === cat.key);
  const KEYS = Match.keysFor(cat.key);
  const R = CATALOG.RANGE[cat.key];
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  /* Inline questions sit after the first full row and after the third, so the grid has no holes (4, 3 or 2 across). */
  const COLS = matchMedia('(min-width: 1180px)').matches ? 4 : matchMedia('(min-width: 768px)').matches ? 3 : 2;
  const INLINE_AFTER = [COLS, COLS * 3];
  const WHERE = 'plp:' + cat.key;
  let sort = 'best';

  // Budget answers carry this category's own price bands, as a price filter would.
  const BAND = { eco: T(`up to ${Ui.short(R.t1)}`, `fino a ${Ui.short(R.t1)}`), mid: T(`up to ${Ui.short(R.t2)}`, `fino a ${Ui.short(R.t2)}`), top: T(`over ${Ui.short(R.t2)}`, `oltre ${Ui.short(R.t2)}`), any: T('All prices', 'Tutti i prezzi') };
  const withBand = q => q.key !== 'budget' ? q : { ...q, answers: q.answers.map(x => ({ ...x, hint: BAND[x.key] })) };
  // Only offer answers some product in this category can meet (no "powder" among race skis).
  const offered = q => q.answers.filter(x => ['budget'].includes(q.key)
    || (q.key === 'priorities' ? CATALOG.PRIORITY_FOR[cat.key].includes(x.key) && P.some(p => p.tags.priorities.includes(x.key)) : P.some(p => (p.tags[q.key] || []).includes(x.key))));
  const Q = KEYS.map(k => CATALOG.questions.find(q => q.key === k)).filter(Boolean).map(q => withBand({ ...q, answers: offered(q) })).filter(q => q.answers && q.answers.length > 1);

  document.title = `${cat.plural} | Rossignol | ${T('Poltio concept demo', 'Demo concettuale Poltio')}`;
  $('[data-crumb]').textContent = cat.plural;
  $('[data-crumb-group]').textContent = CATALOG.DEPTS.find(d => d.key === cat.dept).title;

  const Tq = (k, v) => (Q.find(q => q.key === k) || CATALOG.questions.find(q => q.key === k)).answers.find(x => x.key === v) || { title: v };
  const label = (k, v) => k === 'budget' && v !== 'any' ? `${Tq(k, v).title} (${BAND[v]})` : Tq(k, v).title;
  const has = (a, k, v) => Match.values(a, k).includes(v);
  const STORE = ['who', 'level', 'budget', 'priorities'];
  // An answer this PLP didn't set came from the shopper's profile (onboarding, home, Ask Rossignol...): say so.
  const fromProfile = k => { const e = State.getLog().filter(x => x.type === 'answer' && x.key === k && (Match.SHARED.includes(k) || x.cat === cat.key)).pop(); return !!e && e.where !== WHERE; };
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
  const answeredHere = a => KEYS.some(k => a[k] && a[k] !== 'any');

  function renderHead(a, s) {
    $('[data-headline]').textContent = s.headline;
    const close = s.matched.length - s.count; // "good" matches shown above the divider
    $('[data-count]').innerHTML = !answeredHere(a) ? T(`<b>${s.total}</b> products. Answer a question to make the list yours.`, `<b>${s.total}</b> prodotti. Rispondi a una domanda per rendere la lista tua.`)
      : s.count ? T(`<b>${s.count}</b> perfect for you${close ? `, ${close} very close` : ''} (out of ${s.total})`, `<b>${s.count}</b> perfetti per te${close ? `, ${close} molto vicini` : ''} (su ${s.total})`)
      : close ? T(`No exact match, <b>${close}</b> very close`, `Nessuna corrispondenza esatta, <b>${close}</b> molto vicini`) : T('No exact match. Here are the closest options.', 'Nessuna corrispondenza esatta. Ecco le opzioni più vicine.');
  }

  function renderChips(a) {
    $('[data-chips]').innerHTML = Q.map(q => a[q.key]
      ? Match.values(a, q.key).filter(v => q.answers.some(x => x.key === v)).map(v => `<button class="fchip fchip--on" data-set="${q.key}:${v}" aria-label="${T('Remove', 'Rimuovi')}: ${esc(label(q.key, v))}">${esc(label(q.key, v))} ×</button>`).join('')
      : `<button class="fchip fchip--add" data-ask="${q.key}"><b>+</b> ${esc(q.short)}</button>`).join('');
  }

  function renderRail(a) {
    const groups = Q.map(q => `<div class="rail-q__group">
      <h3><span>${esc(q.title)}${a[q.key] && STORE.includes(q.key) && fromProfile(q.key) ? `<span class="rail-q__from">${T('from your profile', 'dal tuo profilo')}</span>` : ''}</span>${a[q.key] ? `<button class="link-btn" data-clear="${q.key}">${T('Clear', 'Cancella')}</button>` : ''}</h3>
      <div class="rail-q__opts">${q.answers.map(x => `<button data-set="${q.key}:${x.key}" aria-pressed="${has(a, q.key, x.key)}">${esc(x.title)}${q.key === 'budget' && x.hint ? `<small>${esc(x.hint)}</small>` : ''}</button>`).join('')}</div>
    </div>`).join('');
    $('[data-rail]').innerHTML = `<div class="rail-q__top">${Ui.ICON.filter}<b>${T('Filter', 'Filtra')}</b><span>${T('by answering', 'rispondendo')}</span></div>` + groups +
      `<p class="rail-q__note">${T(`These are not filters to work out; they are the questions a <b>Rossignol</b> expert would ask in store. Who it is for and your level come from your profile; budget and the other answers are kept for ${esc(cat.plural.toLocaleLowerCase('en'))} only.`, `Non sono filtri da decifrare: sono le domande che ti farebbe un esperto <b>Rossignol</b> in negozio. Per chi e livello vengono dal tuo profilo; budget e le altre risposte valgono solo per ${esc(cat.plural.toLocaleLowerCase('it'))}.`)}</p>`;
  }

  function sorted(list) {
    const by = { 'price-asc': (x, y) => x.price - y.price, 'price-desc': (x, y) => y.price - x.price, rating: (x, y) => (y.rating || 0) * Math.min(1, (y.reviews || 0) / 5) - (x.rating || 0) * Math.min(1, (x.reviews || 0) / 5) };
    return by[sort] ? list.slice().sort(by[sort]) : list;
  }

  function renderGrid(a, s, vis) {
    const grid = $('[data-grid]');
    const open = Q.filter(q => !a[q.key]).slice(0, INLINE_AFTER.length);
    let items;
    if (sort === 'best') {
      items = s.matched.map(p => ({ p }));
      if (s.matched.length && s.others.length) items.push({ divider: T(`Other ${cat.plural.toLocaleLowerCase('en')}`, `Altri prodotti: ${cat.plural.toLocaleLowerCase('it')}`) });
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
    const vis = Profile.visibleIn(cat.key);
    const s = Match.summary(vis.products, a, cat.key);
    renderHead(a, s); renderChips(a);
    const prof = ['who', 'level'].filter(k => a[k] && KEYS.includes(k)).map(k => Tq(k, a[k]).title);
    $('[data-room]').innerHTML = prof.length ? T(`Sorted for you: <b>${esc(prof.join(' · '))}</b>`, `Ordinati per te: <b>${esc(prof.join(' · '))}</b>`) : '';
    renderRail(a); renderGrid(a, s, vis);
    const empty = !vis.products.length; // hidden category: the grid message says it all
    $('[data-chips]').hidden = empty; $('[data-rail]').hidden = empty; $('[data-count]').hidden = empty;
    $('.sort').hidden = empty;
    if (empty) { $('[data-headline]').textContent = cat.plural; }
  }

  $('[data-assist-title]').textContent = T(`FIND YOUR ${cat.title.toLocaleUpperCase('en')}`, `TROVA ${cat.title.toLocaleUpperCase('it')}`);
  document.addEventListener('click', e => {
    const clear = e.target.closest('[data-grid] [data-clear], [data-chips] [data-clear], [data-rail] [data-clear]');
    if (clear) State.clearAnswer(clear.dataset.clear);
    const set = e.target.closest('[data-set]');
    if (set) { const [k, v] = set.dataset.set.split(':'); toggle(k, v); }
    if (e.target.closest('[data-assist]')) AskRos.open('', 'side', cat.key);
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
  // From the menu's Personal Shopper: open the guided finder for this category right away.
  if (params.has('ask')) { history.replaceState(null, '', location.pathname + '?cat=' + cat.key); AskRos.open('', 'side', cat.key); }
})();
