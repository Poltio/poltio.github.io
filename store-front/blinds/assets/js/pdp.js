(function () {
  const id = new URLSearchParams(location.search).get('id');
  const p = id && CATALOG.products.find(x => x.id === id);
  if (!p) { location.replace('plp.html'); return; }

  const cat = CATALOG.categories.find(c => c.key === p.category);
  Shell.mount({ page: 'pdp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: p.category, id: p.id });
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const T = (k, v) => (CATALOG.questions.find(q => q.key === k).answers.find(x => x.key === v) || { title: v }).title;
  const list = vs => vs.join(', ');

  document.title = p.name + ' · Tuiss Blinds Online · Poltio concept demo';
  $('[data-crumb]').textContent = p.name;
  $('[data-crumb-cat]').textContent = cat.plural; $('[data-crumb-cat]').href = 'plp.html?cat=' + cat.key;
  $('[data-type]').textContent = Profile.typeTitle(p.type);
  $('[data-name]').textContent = p.name;
  $('[data-price]').textContent = Ui.price(p.price);
  $('[data-ship]').textContent = p.ship;
  $('[data-blurb]').textContent = p.blurb;
  $('[data-hero]').innerHTML = `<span class="scene">${Ui.art(p)}</span>`;
  const form = $('[data-quote]');
  form.w.placeholder = `${p.minW} to ${p.maxW}`; form.d.placeholder = `${p.minD} to ${p.maxD}`;
  $('[data-specs]').innerHTML = [
    ['Light', list(p.tags.light.map(v => T('light', v)))], ['Operation', list(p.tags.operation.map(v => T('operation', v)))],
    ['Fitting', list(p.tags.fitting.map(v => T('fitting', v)))], ['Installation', p.tags.install.includes('nodrill') ? 'No drilling' : 'Screw-fixed brackets'],
    ['Size range', `${p.minW} to ${p.maxW} mm wide, ${p.minD} to ${p.maxD} mm drop`], ['Good for', list(p.tags.rooms.map(v => T('room', v)))],
  ].filter(r => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('') +
    `<div><dt>On Tuiss</dt><dd><a href="${esc(p.url)}" target="_blank" rel="noopener">View the real product page ↗</a></dd></div>`;

  let quote = null; // last good estimate {w, d, fitting, price}

  function renderFit(a) {
    const want = p.tags.fitting.includes(a.fitting) ? a.fitting : p.tags.fitting[0];
    const cur = form.querySelector('input[name=fit]:checked');
    const chosen = cur ? cur.value : want;
    $('[data-fit]').innerHTML = p.tags.fitting.map(f => `<label class="chip-radio"><input type="radio" name="fit" value="${f}"${f === chosen ? ' checked' : ''}>${esc(T('fitting', f))}${f === a.fitting ? ' <small>your window</small>' : ''}</label>`).join('');
  }

  function renderSample() {
    const has = State.getCart().some(l => l.kind === 'sample' && l.id === p.id);
    document.querySelectorAll('[data-sample]').forEach(b => {
      b.innerHTML = has ? `${Ui.ICON.check} Sample in your bag` : b.closest('.buybar') ? 'Free sample' : `${Ui.ICON.swatch} Order your free sample`;
      b.classList.toggle('is-done', has);
    });
  }

  function renderPairs(a) {
    const pool = Profile.visibleIn(p.category, a, State.getShowAll()).products.filter(x => x.type !== p.type);
    const picks = Match.rank(pool, a, p.category).slice(0, 3);
    $('[data-pairs-wrap]').hidden = !picks.length;
    $('[data-pairs-sub]').textContent = a.room ? `Also suits your ${T('room', a.room).toLowerCase()}` : 'Layer it, or try another style';
    $('[data-pairs]').innerHTML = picks.map(x => Ui.card(x, a)).join('');
  }

  function renderAll() {
    const a = State.getAnswers();
    Echo.render($('[data-echo]'), p, a);
    renderFit(a); renderSample(); renderPairs(a);
    FitReviews.render($('[data-fit-reviews]'), p, a);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const r = Price.estimate(p, form.w.value, form.d.value);
    const fitting = (form.querySelector('input[name=fit]:checked') || {}).value;
    quote = r.ok ? { w: Number(form.w.value), d: Number(form.d.value), fitting, price: r.price } : null;
    $('[data-quote-out]').innerHTML = r.ok
      ? `<b>${Ui.price(r.price)}</b> for ${quote.w} × ${quote.d} mm, ${esc(T('fitting', fitting).toLowerCase())}`
      : `<span class="quote__err">${esc(r.reason)}</span>`;
    $('[data-add]').hidden = !r.ok;
    State.logEvent({ type: 'quote', id: p.id, ok: r.ok });
  });
  form.addEventListener('input', () => { $('[data-add]').hidden = true; }); // a changed size needs a new price

  document.addEventListener('click', e => {
    if (e.target.closest('[data-sample]')) {
      const ok = State.addSample(p.id);
      Ui.toast(ok ? `Free sample added · ${esc(p.name)} <a href="cart.html">View bag</a>` : 'Up to 10 free samples per order');
    }
    if (e.target.closest('[data-add]') && quote) {
      State.addBlind(p.id, quote);
      State.logEvent({ type: 'add', id: p.id, tier: Match.tier(p, State.getAnswers()), from: 'pdp' });
      Ui.toast(`Added · ${esc(p.name)}, ${quote.w} × ${quote.d} mm <a href="cart.html">View bag</a>`);
    }
  });
  State.onChange(renderAll);
  renderAll();
  if (location.hash === '#price') setTimeout(() => form.w.focus({ preventScroll: false }), 300);
})();
