(function () {
  const id = new URLSearchParams(location.search).get('id');
  const p = id && CATALOG.products.find(x => x.id === id);
  if (!p) { location.replace('plp.html'); return; }

  const cat = CATALOG.categories.find(c => c.key === p.category);
  Shell.mount({ page: 'pdp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: p.category, id: p.id });
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const P = CATALOG.products;
  const lc = s => s.toLocaleLowerCase('tr-TR');

  document.title = p.name + ' · Atelier Rebul · Poltio konsept demosu';
  $('[data-crumb]').textContent = p.name;
  const crumb = $('[data-crumb-cat]');
  crumb.textContent = cat.title; crumb.href = 'plp.html?cat=' + cat.key;
  $('[data-eyebrow]').textContent = [p.form, cat.key === 'hediye' ? '' : cat.title].filter((x, i, a) => x && a.indexOf(x) === i)[0] || cat.title;
  $('[data-name]').textContent = p.name;
  $('[data-hero]').innerHTML = Ui.packshot(p);
  $('[data-price]').innerHTML = Ui.priceHtml(p);
  $('[data-buy-price]').innerHTML = Ui.price(p.price);

  /* Sizes and editions of the same scent and form, like the variant thumbnails on the real product page. */
  const sameLine = P.filter(x => x.line === p.line);
  const variants = sameLine.filter(x => x.category === p.category && (p.set || x.form === p.form || /Parfum/.test(x.form + p.form)));
  $('[data-variants]').innerHTML = variants.length > 1 ? `<span class="variants__l">Seçenekler</span><div class="variants__row">${variants
    .sort((x, y) => y.price - x.price).map(v => `<a href="pdp.html?id=${encodeURIComponent(v.id)}" class="variant"${v.id === p.id ? ' aria-current="true"' : ''}>${Ui.packshot(v)}<span>${esc(v.set ? 'Set' : /Extrait/.test(v.name) ? 'Extrait' : v.size || v.form)}</span></a>`).join('')}</div>` : '';

  /* Description tabs, in the site's order: Açıklama, Koku notaları, Koku profili. */
  const facts = [['Koku ailesi', p.fam.join(', ')], ['Karakter', p.char.join(', ')], ['Yayılım', p.yay], ['Kalıcılık', p.kal], ['Kime uygun', p.kime], ['Kullanım', p.use]].filter(f => f[1]);
  const tabs = [['Açıklama', p.about || p.notes], ['Koku notaları', p.notes], ['Koku profili', facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '']].filter(t => t[1]);
  $('[data-tabs]').innerHTML = `<div class="tabs__bar" role="tablist">${tabs.map((t, i) => `<button role="tab" aria-selected="${!i}" data-tab="${i}">${esc(t[0])}</button>`).join('')}</div>
    ${tabs.map((t, i) => `<div class="tabs__panel" role="tabpanel" data-panel="${i}"${i ? ' hidden' : ''}>${t[0] === 'Koku profili' ? t[1] : `<p>${esc(t[1])}</p>`}</div>`).join('')}`;
  $('[data-tabs]').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b));
    document.querySelectorAll('[data-panel]').forEach(x => { x.hidden = x.dataset.panel !== b.dataset.tab; });
  });

  function renderEcho(a) { Echo.render($('[data-echo]'), p, a); }

  /* "İstanbul, her yerde": the same scent as a perfume, a candle, a diffuser and a gift set. Atelier Rebul builds
     whole collections around one scent; the profile picks which form to show first. */
  function renderForms(a) {
    const others = sameLine.filter(x => !variants.includes(x) && (x.form !== p.form || x.category !== p.category)).filter(x => Profile.visible(x, a, State.getShowAll()));
    const byForm = new Map();
    others.sort((x, y) => x.mini - y.mini || y.pop - x.pop).forEach(x => { const k = x.set ? 'set' : x.form; if (!byForm.has(k)) byForm.set(k, x); });
    const list = [...byForm.values()].sort((x, y) => (a.who === 'gift' ? y.set - x.set : x.set - y.set) || y.pop - x.pop).slice(0, 4);
    $('[data-forms-wrap]').hidden = !list.length;
    if (!list.length) return;
    $('[data-forms-title]').textContent = `${p.line} kokusu, her yerde`;
    $('[data-forms-sub]').textContent = a.who === 'gift' ? 'Hediyeyi tamamlayın: aynı koku, mum, oda kokusu ya da set olarak.' : 'Aynı kokuyu teninizden evinize taşıyın.';
    $('[data-forms]').innerHTML = list.map(x => Ui.card(x, {}, { why: x.form ? `${p.line} · ${lc(x.set ? 'hediye seti' : x.form)}` : '' })).join('');
  }

  /* Similar products, ranked for this shopper; the scent's own line is already shown above. */
  function renderPairs(a) {
    const ranked = Match.rank(Profile.visibleIn(p.category, a, State.getShowAll()).products.filter(x => x.line !== p.line && !x.mini), a, p.category);
    const personal = Match.keysFor(p.category).some(k => a[k]);
    $('[data-pairs-sub]').textContent = personal ? 'Koku profilinize göre sıralandı' : 'En çok tercih edilenler';
    $('[data-pairs]').innerHTML = ranked.slice(0, 4).map(x => Ui.card(x, a)).join('');
  }

  function renderAll() {
    const a = State.getAnswers();
    renderEcho(a); renderForms(a); renderPairs(a);
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-add]')) {
      const a = State.getAnswers();
      State.logEvent({ type: 'add', id: p.id, shade: 'U', suggested: false, tier: Match.tier(p, a), from: 'pdp' });
      State.addToCart(p.id, 'U');
      Ui.toast(`Sepete eklendi · ${esc(p.name)} <a href="cart.html">Sepete git</a>`);
    }
  });
  State.onChange(renderAll);
  renderAll();
})();
