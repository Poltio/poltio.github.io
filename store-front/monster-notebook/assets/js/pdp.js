(function () {
  const id = new URLSearchParams(location.search).get('id');
  const p = id && CATALOG.products.find(x => x.id === id);
  if (!p) { location.replace('plp.html'); return; }

  const cat = CATALOG.categories.find(c => c.key === p.category);
  Shell.mount({ page: 'pdp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: p.category, id: p.id });
  const $ = s => document.querySelector(s);
  const { esc } = Ui;

  document.title = p.name + ' | Monster Notebook | Poltio konsept demosu';
  $('[data-crumb]').textContent = p.name;
  $('[data-crumb-cat]').textContent = cat.plural; $('[data-crumb-cat]').href = 'plp.html?cat=' + cat.key;
  $('[data-type]').textContent = Profile.typeTitle(p.type);
  $('[data-name]').textContent = p.name;
  $('[data-sub]').textContent = p.sub;
  document.querySelectorAll('[data-price]').forEach(el => { el.textContent = Ui.price(p.price); });
  $('[data-inst]').textContent = `${Ui.monthly(p.price)} x 12 aya varan taksit`;
  $('[data-badges]').innerHTML = p.badges.map(b => `<span class="pdp__badge">${esc(b)}</span>`).join('');
  $('[data-hero]').innerHTML = Ui.art(p, { w: 800, eager: true });
  $('[data-keyspecs]').innerHTML = Ui.keySpecs(p).map(x => `<li>${esc(x)}</li>`).join('');
  $('[data-specs]').innerHTML = p.specs.map(x => `<li>${esc(x)}</li>`).join('') +
    `<li class="specs__src"><a href="${esc(p.url)}" target="_blank" rel="noopener">Ürünü monsternotebook.com.tr'de gör ↗</a></li>`;

  function renderPairs(a) {
    const pool = Profile.visibleIn(p.category, a, State.getShowAll()).products.filter(x => x.type !== p.type);
    const ranked = Match.rank(pool, a, p.category);
    const picks = ranked.filter((x, i) => ranked.findIndex(y => y.blurb === x.blurb && y.price === x.price) === i).slice(0, 4);
    $('[data-pairs-wrap]').hidden = !picks.length;
    $('[data-pairs-sub]').textContent = a.use ? `Başka serilerden, ${(CATALOG.questions[1].answers.find(x => x.key === a.use) || {}).title.toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up)} için` : 'Başka serilerden, karşılaştırmak için';
    $('[data-pairs]').innerHTML = picks.map(x => Ui.card(x, a)).join('');
  }

  function renderCart() {
    const line = State.getCart().find(l => l.id === p.id);
    document.querySelectorAll('[data-add]').forEach(b => {
      b.innerHTML = line ? `${Ui.ICON.check} Sepette (${line.qty})` : 'Sepete ekle';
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
      Ui.toast(`Sepete eklendi: ${esc(p.name)} <a href="cart.html">Sepete git</a>`);
    }
  });
  State.onChange(renderAll);
  renderAll();
})();
