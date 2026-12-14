(function () {
  const id = new URLSearchParams(location.search).get('id');
  const p = id && CATALOG.products.find(x => x.id === id);
  if (!p) { location.replace('plp.html'); return; }

  const cat = CATALOG.categories.find(c => c.key === p.category);
  Shell.mount({ page: 'pdp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: p.category, id: p.id });
  const $ = s => document.querySelector(s);
  const { esc } = Ui;

  document.title = `${p.model} ${p.name} | Electrolux | ${T('Poltio concept demo', 'Demo concettuale Poltio')}`;
  $('[data-crumb]').textContent = p.model;
  $('[data-crumb-cat]').textContent = cat.plural; $('[data-crumb-cat]').href = 'plp.html?cat=' + cat.key;
  $('[data-type]').textContent = Profile.typeTitle(p.type) + (p.series ? ' · ' + T(`${p.series} series`, `Serie ${p.series}`) : '');
  $('[data-name]').textContent = p.name;
  $('[data-sub]').textContent = p.model;
  $('[data-rating]').innerHTML = `${Ui.stars(p)}${Ui.energy(p)}`;
  $('[data-desc]').textContent = p.name;
  document.querySelectorAll('[data-price]').forEach(el => { el.textContent = Ui.price(p.price); });
  $('[data-was]').innerHTML = p.was ? `<s>${Ui.price(p.was)}</s> ${Ui.save(p)}` : '';
  $('[data-inst]').innerHTML = T(`3 interest-free payments of <b>${Ui.monthly(p.price)}</b>. Pay later, no fees. <small>(demo estimate)</small>`, `3 pagamenti da <b>${Ui.monthly(p.price)}</b> senza interessi. Paga dopo, senza costi. <small>(stima demo)</small>`);
  $('[data-badges]').innerHTML = p.badges.map(b => `<span class="pdp__badge">${esc(b)}</span>`).join('');
  $('[data-hero]').innerHTML = Ui.art(p);
  $('[data-keyspecs]').innerHTML = Ui.keySpecs(p).map(x => `<li>${esc(x)}</li>`).join('');
  $('[data-specs]').innerHTML = p.specs.map(x => `<li>${esc(x)}</li>`).join('') +
    `<li class="specs__src"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${T('See it on electrolux.it ↗', 'Vedi su electrolux.it ↗')}</a></li>`;

  function renderPairs(a) {
    const pool = Profile.visibleIn(p.category, a, State.getShowAll()).products.filter(x => x.id !== p.id);
    const picks = Match.rank(pool, a, p.category).slice(0, 4);
    $('[data-pairs-wrap]').hidden = !picks.length;
    const hh = a.household && (CATALOG.questions.find(q => q.key === 'household').answers.find(x => x.key === a.household) || {}).title;
    $('[data-pairs-sub]').textContent = hh ? T(`More ${cat.plural.toLowerCase()} sized for ${hh.toLowerCase()}`, `Altre proposte (${cat.plural.toLowerCase()}) della misura giusta per ${hh.toLowerCase()}`) : T(`More ${cat.plural.toLowerCase()} to compare`, `Altre proposte da confrontare: ${cat.plural.toLowerCase()}`);
    $('[data-pairs]').innerHTML = picks.map(x => Ui.card(x, a)).join('');
  }

  function renderCart() {
    const line = State.getCart().find(l => l.id === p.id);
    document.querySelectorAll('[data-add]').forEach(b => {
      b.innerHTML = line ? `${Ui.ICON.check} ${T('In your cart', 'Nel carrello')} (${line.qty})` : T('Add to cart', 'Aggiungi al carrello');
      b.classList.toggle('is-done', !!line);
    });
  }

  function renderAll() {
    const a = State.getAnswers();
    Echo.render($('[data-echo]'), p, a);
    renderCart(); renderPairs(a);
    Reviews.render($('[data-reviews]'), p, a);
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-add]')) {
      State.addItem(p.id, p.price);
      State.logEvent({ type: 'add', id: p.id, tier: Match.tier(p, State.getAnswers()), from: 'pdp' });
      Ui.toast(`${T('Added to cart:', 'Aggiunto al carrello:')} ${esc(p.name)} <a href="cart.html">${T('View cart', 'Vai al carrello')}</a>`);
    }
  });
  State.onChange(renderAll);
  renderAll();
})();
