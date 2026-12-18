(function () {
  const id = new URLSearchParams(location.search).get('id');
  const p = id && CATALOG.products.find(x => x.id === id);
  if (!p) { location.replace('plp.html'); return; }

  const cat = CATALOG.categories.find(c => c.key === p.category);
  Shell.mount({ page: 'pdp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: p.category, id: p.id });
  const $ = s => document.querySelector(s);
  const { esc } = Ui;

  document.title = `${p.name} | Rossignol | ${T('Poltio concept demo', 'Demo concettuale Poltio')}`;
  $('[data-crumb]').textContent = p.name;
  $('[data-crumb-cat]').textContent = cat.plural; $('[data-crumb-cat]').href = 'plp.html?cat=' + cat.key;
  $('[data-crumb-dept]').textContent = CATALOG.DEPTS.find(d => d.key === cat.dept).title;
  $('[data-type]').textContent = Profile.typeTitle(p.type);
  $('[data-brand]').innerHTML = p.badges.length ? esc(p.badges[0]) : '&nbsp;';
  $('[data-name]').textContent = p.name;
  $('[data-sub]').textContent = `${p.sub} · ${T('Product code', 'Codice prodotto')}: ${p.id}`;
  $('[data-rating]').innerHTML = p.reviews ? `<span class="pdp__rnum">${p.rating.toFixed(1)}</span> ${Ui.stars(p).replace(/<span class="stars__n">.*<\/span>$/, "")} <span>${p.reviews} ${T('reviews', 'recensioni')}</span>` : '';
  document.querySelectorAll('[data-price]').forEach(el => { el.textContent = Ui.price(p.price); });
  $('[data-was]').innerHTML = p.was ? `<s>${Ui.price(p.was)}</s><span class="card__off">-${Ui.off(p)}%</span>` : '';
  $('.pdp__price').classList.toggle('is-sale', !!p.was);
  $('[data-inst]').innerHTML = T('VAT included', 'IVA inclusa');
  $('[data-badges]').innerHTML = p.was ? `<span class="pdp__badge pdp__badge--sale">-${Ui.off(p)}%</span>` : '';
  $('[data-hero]').innerHTML = Ui.art(p);
  $('[data-keyspecs]').innerHTML = Ui.keySpecs(p).map(x => `<li>${esc(x)}</li>`).join('');
  const kv = f => { const i = f.indexOf(': '); return i > 0 ? [f.slice(0, i), f.slice(i + 2)] : [T('Technology', 'Tecnologia'), f]; };
  $('[data-specs]').innerHTML = [[T('Category', 'Categoria'), cat.plural], [T('For', 'Per'), p.tags.who.map(w => CATALOG.WHO_WORD[w]).join(', ') || '—'], ...p.facts.map(kv)].map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('') +
    `<li class="specs__src"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${T('See it on rossignol.com', 'Vedi su rossignol.com')} ↗</a></li>`;

  function renderPairs(a) {
    const pool = Profile.visibleIn(p.category).products.filter(x => x.id !== p.id);
    const picks = Match.rank(pool, a, p.category).slice(0, 4);
    $('[data-pairs-wrap]').hidden = !picks.length;
    const any = Match.keysFor(p.category).some(k => a[k] && a[k] !== 'any');
    $('[data-pairs-sub]').textContent = any ? T(`Other ${cat.plural.toLocaleLowerCase('en')}, sorted by your answers`, `Altri prodotti della categoria ${cat.plural.toLocaleLowerCase('it')}, ordinati in base alle tue risposte`) : T(`Other ${cat.plural.toLocaleLowerCase('en')} to compare`, `Altri prodotti della categoria ${cat.plural.toLocaleLowerCase('it')} da confrontare`);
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
      Ui.toast(T(`Added to cart: ${esc(p.name)} <a href="cart.html">Go to cart</a>`, `Aggiunto al carrello: ${esc(p.name)} <a href="cart.html">Vai al carrello</a>`));
    }
  });
  State.onChange(renderAll);
  renderAll();
})();
