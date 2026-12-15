(function () {
  const CATS = CATALOG.categories;
  const params = new URLSearchParams(location.search);
  const cat = CATS.find(c => c.key === params.get('cat')) || CATS[0]; // no/invalid cat → kolye
  const col = params.get('col'); // optional collection filter from the home page
  Shell.mount({ page: 'plp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: cat.key });

  const KEYS = Match.keysFor(cat.key);
  const Q = KEYS.map(k => CATALOG.questions.find(q => q.key === k)).filter(Boolean);
  const MODEL = Q.find(q => q.short === 'Model' || q.short === 'Ürün'); // the category's "which model" question
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const INLINE_AFTER = [4, 10];
  const WHERE = 'plp:' + cat.key;
  let sort = 'best';

  document.title = `${cat.plural} · Reis Kuyumculuk · Poltio konsept demosu`;
  $('[data-crumb]').textContent = cat.plural;

  const label = (k, v) => {
    const res = Match.reasons({ category: cat.key, tags: { style: [], metal: [], occasion: [] } }, { [k]: v });
    return res[0] ? res[0].label : '';
  };
  const has = (a, k, v) => Match.values(a, k).includes(v);
  const STORE = ['occasion', 'metal', 'style'];
  // An answer this PLP didn't set came from the shopper's profile (onboarding, home, Reis'e Sor...): say so.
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
    $('[data-headline]').textContent = col ? `${col} · ${cat.plural}` : s.headline === cat.plural ? cat.plural : s.headline;
    const close = s.matched.length - s.count; // "good" matches shown above the divider
    $('[data-count]').innerHTML = !answeredHere(a) ? `${s.total} model · kişiselleştirmek için bir soruya cevap verin`
      : s.count ? `<b>${s.count}</b> model size çok uygun${close ? ` · ${close} yakın` : ''} · toplam ${s.total}`
      : close ? `Tam eşleşme yok · <b>${close}</b> yakın model`
      : 'Henüz tam eşleşme yok. İşte en yakınları.';
  }

  /* Reis's outlined sub-category buttons, wired to the category's "model" question. */
  function renderSubcats(a) {
    if (!MODEL) { $('[data-subcats]').innerHTML = ''; return; }
    $('[data-subcats]').innerHTML = MODEL.answers.map(x => `<button data-set="${MODEL.key}:${x.key}" aria-pressed="${has(a, MODEL.key, x.key)}">${esc(x.title)}</button>`).join('')
      + (col ? `<button class="subcats__col" data-col-off aria-pressed="true">${esc(col)} ×</button>` : '');
  }

  function renderChips(a) {
    $('[data-chips]').innerHTML = Q.filter(q => q !== MODEL).map(q => a[q.key]
      ? Match.values(a, q.key).map(v => `<button class="fchip fchip--on" data-set="${q.key}:${v}" aria-label="${esc(label(q.key, v))} kaldır">${esc(label(q.key, v))} ×</button>`).join('')
      : `<button class="fchip fchip--add" data-ask="${q.key}"><b>+</b> ${esc(q.short)}</button>`).join('');
  }

  function renderRail(a) {
    const swatch = (q, x) => (q.key === 'metal' ? `<i style="background:${x.visual}"></i>` : '');
    const groups = Q.filter(q => q !== MODEL).map(q => `<div class="rail-q__group">
      <h3>${esc(q.short)}${a[q.key] && STORE.includes(q.key) && fromProfile(q.key) ? '<span class="rail-q__from">profilinizden</span>' : ''}${a[q.key] ? `<button class="link-btn" data-clear="${q.key}">Temizle</button>` : ''}</h3>
      <div class="rail-q__opts">${q.answers.map(x => `<button data-set="${q.key}:${x.key}" aria-pressed="${has(a, q.key, x.key)}">${swatch(q, x)}${esc(x.title)}</button>`).join('')}</div>
    </div>`).join('');
    $('[data-rail]').innerHTML = groups + `<p class="rail-q__note">Bunlar çözmeniz gereken filtreler değil; bir <b>Reis</b> mağaza danışmanının size soracağı sorular. Profilinizdeki cevaplar hazır işaretli ve her değişiklik profilinize kaydedilir.</p>`;
  }

  /* Profile hides products → say so, with a way to see everything. */
  function renderShowAll(a, vis) {
    const el = $('[data-showall]');
    const show = State.getShowAll();
    el.hidden = !(vis.hiddenByProfile || show);
    if (el.hidden) return;
    el.innerHTML = show
      ? `<span><b>Her şey</b> gösteriliyor</span><button class="btn btn--ghost" data-showall-set="0">Seçimlerime dön</button>`
      : `<span>Profilinize göre <b>${esc(Profile.label(a))}</b> gösteriliyor</span><button class="btn btn--ghost" data-showall-set="1">Her şeyi göster</button>`;
  }

  function sorted(list) {
    const by = { 'price-asc': (x, y) => x.price - y.price, 'price-desc': (x, y) => y.price - x.price };
    return by[sort] ? list.slice().sort(by[sort]) : list;
  }

  function renderGrid(a, s, vis) {
    const grid = $('[data-grid]');
    if (!vis.products.length) { // the whole category is hidden by the profile: never an empty grid
      grid.innerHTML = `<div class="hidden-cat"><h2>${esc(cat.plural)} mağazanızda gizli</h2>
        <p>${esc(Profile.label(a))} aradığınızı söylediniz. Yine de ${esc(cat.plural.toLocaleLowerCase('tr'))} kategorisine göz atabilirsiniz.</p>
        <button class="btn btn--accent" data-showall-set="1">Her şeyi göster</button></div>`;
      return;
    }
    const open = Q.filter(q => !a[q.key] && q !== MODEL).slice(0, INLINE_AFTER.length);
    let items;
    if (sort === 'best') {
      items = s.matched.map(p => ({ p }));
      if (s.matched.length && s.others.length) items.push({ divider: `Diğer ${cat.plural.toLocaleLowerCase('tr')}` });
      items = items.concat(s.others.map(p => ({ p })));
    } else {
      items = sorted(s.matched.concat(s.others)).map(p => ({ p }));
    }
    // Inline question cards after the 4th and 10th product (or at the end of a short list).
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
      Question.render(el, q, null, v => v && State.setAnswer(q.key, v, WHERE), { variant: 'card', step: 'Listeyi daraltmamıza yardım edin' });
    });
  }

  function render() {
    const a = State.getAnswers();
    const vis = Profile.visibleIn(cat.key, a, State.getShowAll());
    if (col) vis.products = vis.products.filter(p => p.collection === col);
    const s = Match.summary(vis.products, a, cat.key);
    renderHead(a, s); renderSubcats(a); renderChips(a);
    const who = a.recipient && CATALOG.questions.find(q => q.key === 'recipient').answers.find(x => x.key === a.recipient);
    $('[data-room]').innerHTML = who && !['erkek', 'cocuk'].includes(cat.key) ? `<b>${esc(who.title.toLocaleLowerCase('tr'))}</b> için sıralandı` : '';
    renderRail(a); renderShowAll(a, vis); renderGrid(a, s, vis);
    const empty = !vis.products.length; // hidden category: the grid message says it all
    $('[data-chips]').hidden = empty; $('[data-rail]').hidden = empty; $('[data-count]').hidden = empty; $('[data-subcats]').hidden = empty;
    $('.sort').hidden = empty;
    if (empty) { $('[data-showall]').hidden = true; $('[data-headline]').textContent = cat.plural; }
  }

  document.addEventListener('click', e => {
    const clear = e.target.closest('[data-grid] [data-clear], [data-chips] [data-clear], [data-rail] [data-clear]');
    if (clear) State.clearAnswer(clear.dataset.clear);
    const set = e.target.closest('[data-set]');
    if (set) { const [k, v] = set.dataset.set.split(':'); toggle(k, v); }
    if (e.target.closest('[data-col-off]')) { params.delete('col'); location.search = params.toString(); }
    if (e.target.closest('[data-assist]')) AskReis.open('', 'side', cat.key);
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
