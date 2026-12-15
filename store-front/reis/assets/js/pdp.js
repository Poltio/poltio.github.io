(function () {
  const id = new URLSearchParams(location.search).get('id');
  const p = id && CATALOG.products.find(x => x.id === id);
  if (!p) { location.replace('plp.html'); return; }

  const cat = CATALOG.categories.find(c => c.key === p.category);
  Shell.mount({ page: 'pdp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: p.category, id: p.id });
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const MET = { rose: 'Pembe Altın - Rose Gold', sari: 'Sarı Altın', beyaz: 'Beyaz Altın', gumus: 'Gümüş' };
  const T = (k, v) => (CATALOG.questions.find(q => q.key === k).answers.find(x => x.key === v) || { title: v }).title;

  document.title = p.name + ' · Reis Kuyumculuk · Poltio konsept demosu';
  $('[data-crumb]').textContent = p.name;
  $('[data-crumb-cat]').textContent = cat.plural; $('[data-crumb-cat]').href = 'plp.html?cat=' + cat.key;
  $('[data-type]').textContent = Profile.typeTitle(p.category, p.type) + (p.collection ? ' · ' + p.collection : '');
  $('[data-name]').textContent = p.name;
  const priceHtml = (p.compare ? `<s>${Ui.price(p.compare)}</s> ` : '') + Ui.price(p.price);
  $('[data-price]').innerHTML = priceHtml; $('[data-buybar-price]').innerHTML = priceHtml;
  $('[data-blurb]').textContent = p.blurb;

  let shot = 0;
  function renderGallery() {
    $('[data-hero]').innerHTML = Ui.art(p, { big: true, index: shot, eager: true });
    $('[data-thumbs]').innerHTML = p.images.length > 1 ? p.images.map((src, i) => `<button type="button" data-shot="${i}" aria-pressed="${i === shot}" aria-label="Görsel ${i + 1}"><img src="${esc(src.replace('width=1000', 'width=200'))}" alt="" loading="lazy"></button>`).join('') : '';
  }
  renderGallery();

  $('[data-specs]').innerHTML = [
    ['Ayar', p.karat ? (p.karat === '925' ? '925 ayar gümüş' : p.karat + ' ayar altın') : ''], ['Taş', p.stone || 'Taşsız'], ['Taş özelliği', p.spec],
    ['Zincir uzunluğu', p.chain], ['Renk seçenekleri', p.tags.metal.map(m => MET[m]).join(', ')], ['Satış', p.pair ? '1 çift olarak' : ''],
    ['Yüzük boyutları', p.sizes.length ? `${p.sizes[0]} – ${p.sizes[p.sizes.length - 1]} stokta · 13, 14, 15 standart` : ''], ['Koleksiyon', p.collection],
  ].filter(r => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('') +
    `<div><dt>Reis'te</dt><dd><a href="${esc(p.url)}" target="_blank" rel="noopener">Gerçek ürün sayfasını gör ↗</a></dd></div>`;

  // Chosen options: colour defaults to the shopper's metal when the piece comes in it.
  const a0 = State.getAnswers();
  let metal = p.tags.metal.includes(a0.metal) ? a0.metal : p.tags.metal[0];
  let size = null, letter = null;
  const band = a => (a.size && a.size !== 'unknown' ? Match.BAND[a.size] : null);

  function renderOpts(a) {
    $('[data-metal-name]').textContent = MET[metal] || '';
    $('[data-metal-note]').textContent = a.metal && p.tags.metal.includes(a.metal) ? (metal === a.metal ? 'sizin renginiz' : '') : a.metal ? `${T('metal', a.metal)} seçeneği yok` : '';
    $('[data-metals]').innerHTML = p.tags.metal.map(m => `<button type="button" class="mt" data-metal="${m}" aria-pressed="${m === metal}"><i style="background:${Ui.MET[m][1]}"></i>${esc(MET[m])}${m === a.metal ? ' <small>sizin</small>' : ''}</button>`).join('');
    $('[data-opt-size]').hidden = !p.sizes.length;
    if (p.sizes.length) {
      const b = band(a);
      if (!size && b) { const hit = p.sizes.find(s => s >= b[0] && s <= b[1]); if (hit) size = hit; }
      $('[data-size-name]').textContent = size || 'Seçin';
      $('[data-size-note]').textContent = size ? (size >= 13 && size <= 15 ? 'standart ölçü · iade ve değişim hakkı var' : 'kişiye özel ölçü · iade kapsamı dışında') : 'Ölçünüzü bilmiyor musunuz? Yüzük Rehberi';
      $('[data-sizes]').innerHTML = p.sizes.map(s => `<button type="button" data-size="${s}" aria-pressed="${s === size}" class="${s >= 13 && s <= 15 ? 'is-std' : ''}${b && s >= b[0] && s <= b[1] ? ' is-yours' : ''}">${s}</button>`).join('');
    }
    $('[data-opt-letter]').hidden = !p.letters.length;
    if (p.letters.length) {
      $('[data-letter-name]').textContent = letter || 'Seçin';
      $('[data-letters]').innerHTML = p.letters.map(l => `<button type="button" data-letter="${esc(l)}" aria-pressed="${l === letter}">${esc(l)}</button>`).join('');
    }
  }

  function renderSet(a) {
    // Same collection, other categories first: "Setini tamamla". Falls back to the shopper's best picks in other categories.
    let pool = p.collection ? CATALOG.products.filter(x => x.collection === p.collection && x.id !== p.id) : []; // a set crosses categories on purpose
    pool = pool.sort((x, y) => (y.category !== p.category) - (x.category !== p.category) || Match.score(y, a) - Match.score(x, a));
    const picks = pool.slice(0, 4);
    $('[data-set-wrap]').hidden = !picks.length;
    $('[data-set-title]').textContent = 'Setini tamamla';
    $('[data-set-sub]').textContent = p.collection ? `${p.collection} koleksiyonundan, size uygun olanlar önde` : '';
    $('[data-set]').innerHTML = picks.map(x => Ui.card(x, a)).join('');
  }

  function renderPairs(a) {
    const pool = Profile.visibleIn(p.category, a, State.getShowAll()).products.filter(x => x.id !== p.id && x.collection !== p.collection);
    const picks = Match.rank(pool, a, p.category).slice(0, 4);
    $('[data-pairs-wrap]').hidden = !picks.length;
    $('[data-pairs-sub]').textContent = Object.keys(a).length ? 'Cevaplarınıza göre seçildi' : 'Aynı kategoriden';
    $('[data-pairs]').innerHTML = picks.map(x => Ui.card(x, a)).join('');
  }

  function renderAll() {
    const a = State.getAnswers();
    Echo.render($('[data-echo]'), p, a);
    renderOpts(a); renderSet(a); renderPairs(a);
    Reviews.render($('[data-reviews]'), p, a);
  }

  document.addEventListener('click', e => {
    const s = e.target.closest('[data-shot]');
    if (s) { shot = +s.dataset.shot; renderGallery(); }
    const m = e.target.closest('[data-metal]');
    if (m) { metal = m.dataset.metal; renderOpts(State.getAnswers()); }
    const z = e.target.closest('[data-size]');
    if (z) { size = +z.dataset.size; renderOpts(State.getAnswers()); }
    const l = e.target.closest('[data-letter]');
    if (l) { letter = l.dataset.letter; renderOpts(State.getAnswers()); }
    if (e.target.closest('[data-add]')) {
      if (p.sizes.length && !size) { Ui.toast('Önce yüzük boyutunu seçin'); document.querySelector('[data-opt-size]').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (p.letters.length && !letter) { Ui.toast('Önce harfi seçin'); document.querySelector('[data-opt-letter]').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      State.addItem(p.id, { metal, size, letter, price: p.price });
      State.logEvent({ type: 'add', id: p.id, tier: Match.tier(p, State.getAnswers()), from: 'pdp' });
      Ui.toast(`Sepete eklendi · ${esc(p.name)}${size ? `, ${size} numara` : ''} <a href="cart.html">Sepete git</a>`);
    }
  });
  State.onChange(renderAll);
  renderAll();
  if (location.hash === '#opts') setTimeout(() => document.querySelector('.opts').scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
})();
