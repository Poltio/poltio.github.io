(function () {
  const id = new URLSearchParams(location.search).get('id');
  const p = id && CATALOG.products.find(x => x.id === id);
  if (!p) { location.replace('plp.html'); return; }

  const cat = CATALOG.categories.find(c => c.key === p.category);
  Shell.mount({ page: 'pdp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: p.category, id: p.id });
  const $ = s => document.querySelector(s);
  const { esc } = Ui;

  document.title = `${p.name} | Teknosa | Poltio konsept demosu`;
  $('[data-crumb]').textContent = p.model;
  $('[data-crumb-cat]').textContent = cat.plural; $('[data-crumb-cat]').href = 'plp.html?cat=' + cat.key;
  $('[data-crumb-dept]').textContent = CATALOG.DEPTS.find(d => d.key === cat.dept).title;
  $('[data-type]').textContent = Profile.typeTitle(p.type);
  $('[data-brand]').textContent = p.brand;
  $('[data-name]').textContent = p.name;
  $('[data-sub]').textContent = `Ürün kodu: ${p.id}`;
  $('[data-rating]').innerHTML = p.reviews ? `<span class="pdp__rnum">${p.rating.toFixed(1)}</span> ${Ui.stars(p).replace(/<span class="stars__n">.*<\/span>$/, "")} <span>${p.reviews} değerlendirme</span>` : '<span class="pdp__rnum muted">Henüz değerlendirilmedi</span>';
  document.querySelectorAll('[data-price]').forEach(el => { el.textContent = Ui.price(p.price); });
  $('[data-was]').innerHTML = p.was ? `<span class="card__off">%${Ui.off(p)}</span><s>${Ui.price(p.was)}</s>` : '';
  $('[data-inst]').innerHTML = `Peşin fiyatına <b>3 x ${Ui.monthly(p.price)}</b>`;
  $('[data-badges]').innerHTML = [...p.badges, ...(p.rating >= 4.5 && p.reviews >= 10 ? ['Çok Satanlar'] : [])].map(b => `<span class="pdp__badge">${esc(b)}</span>`).join('');
  $('[data-hero]').innerHTML = Ui.art(p);
  $('[data-keyspecs]').innerHTML = Ui.keySpecs(p).map(x => `<li>${esc(x)}</li>`).join('');
  $('[data-specs]').innerHTML = [['Marka', p.brand], ['Model', p.model], ...p.facts.map((f, i) => [i ? 'Özellik' : 'Öne çıkan', f])].map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('') +
    `<li class="specs__src"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">teknosa.com’da gör ↗</a></li>`;

  function renderPairs(a) {
    const pool = Profile.visibleIn(p.category).products.filter(x => x.id !== p.id);
    const picks = Match.rank(pool, a, p.category).slice(0, 4);
    $('[data-pairs-wrap]').hidden = !picks.length;
    const any = Match.keysFor(p.category).some(k => a[k] && a[k] !== 'any');
    $('[data-pairs-sub]').textContent = any ? `Cevaplarına göre sıralanmış diğer ${cat.plural.toLocaleLowerCase('tr')}` : `Karşılaştırmak için diğer ${cat.plural.toLocaleLowerCase('tr')}`;
    $('[data-pairs]').innerHTML = picks.map(x => Ui.card(x, a)).join('');
  }

  function renderCart() {
    const line = State.getCart().find(l => l.id === p.id);
    document.querySelectorAll('[data-add]').forEach(b => {
      b.innerHTML = line ? `${Ui.ICON.check} Sepette (${line.qty})` : 'Sepete Ekle';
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
