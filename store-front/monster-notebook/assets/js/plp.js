(function () {
  const CATS = CATALOG.categories;
  const params = new URLSearchParams(location.search);
  const cat = CATS.find(c => c.key === params.get('cat')) || CATS[0]; // no/invalid cat: laptops
  const navQ = params.has('use') && !params.get('use').includes(',') && [...params.keys()].length === 2 ? 'use=' + params.get('use') : '';
  Shell.mount({ page: 'plp', cat: cat.key, q: navQ });
  State.logEvent({ type: 'visit', cat: cat.key });

  const P = CATALOG.products.filter(p => p.category === cat.key);
  const KEYS = Match.keysFor(cat.key);
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const INLINE_AFTER = [4, 10];
  const WHERE = 'plp:' + cat.key;
  let sort = 'best';

  // Only offer answers some product in this category can meet (no "Semruk" among desktops).
  const offered = q => q.answers.filter(x => q.key === 'budget' || P.some(p => (p.tags[q.key] || []).includes(x.key)));
  const Q = KEYS.map(k => CATALOG.questions.find(q => q.key === k)).map(q => ({ ...q, answers: offered(q) })).filter(q => q.answers.length > 1);

  document.title = `${cat.plural} | Monster Notebook | Poltio konsept demosu`;
  $('[data-crumb]').textContent = cat.plural;

  const T = (k, v) => (CATALOG.questions.find(q => q.key === k).answers.find(x => x.key === v) || { title: v }).title;
  const label = (k, v) => ({ use: t => t + ' için', gpu: t => t + ' ekran kartı', size: t => t + ' ekran', ram: t => t + ' RAM', storage: t => t + ' SSD', series: t => t + ' serisi', colour: t => t + ' kasa' }[k] || (t => t))(T(k, v));
  const has = (a, k, v) => Match.values(a, k).includes(v);
  const STORE = ['use', 'budget', 'priorities'];
  // An answer this PLP didn't set came from the shopper's profile (onboarding, home, Monster'a Sor...): say so.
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
    $('[data-count]').innerHTML = !answeredHere(a) ? `${s.total} model, kişiselleştirmek için bir soruya cevap ver`
      : s.count ? `<b>${s.count}</b> model sana çok uygun${close ? `, ${close} model yakın` : ''}, toplam ${s.total}`
      : close ? `Tam eşleşme yok, <b>${close}</b> model yakın`
      : 'Tam eşleşme yok. En yakınları burada.';
  }

  function renderChips(a) {
    $('[data-chips]').innerHTML = Q.map(q => a[q.key]
      ? Match.values(a, q.key).filter(v => q.answers.some(x => x.key === v)).map(v => `<button class="fchip fchip--on" data-set="${q.key}:${v}" aria-label="${esc(label(q.key, v))} kaldır">${esc(label(q.key, v))} ×</button>`).join('')
      : `<button class="fchip fchip--add" data-ask="${q.key}"><b>+</b> ${esc(q.short)}</button>`).join('');
  }

  function renderRail(a) {
    const groups = Q.map(q => `<div class="rail-q__group">
      <h3><span>${esc(q.short)}${a[q.key] && STORE.includes(q.key) && fromProfile(q.key) ? '<span class="rail-q__from">profilinden</span>' : ''}</span>${a[q.key] ? `<button class="link-btn" data-clear="${q.key}">Temizle</button>` : ''}</h3>
      <div class="rail-q__opts">${q.answers.map(x => `<button data-set="${q.key}:${x.key}" aria-pressed="${has(a, q.key, x.key)}">${q.key === 'colour' ? `<i style="background:${x.visual}"></i>` : ''}${esc(x.title)}</button>`).join('')}</div>
    </div>`).join('');
    $('[data-rail]').innerHTML = groups + `<p class="rail-q__note">Bunlar çözmen gereken filtreler değil; bir <b>Monster</b> uzmanının sana soracağı sorular. Profilindeki cevaplar zaten seçili, her değişiklik profiline kaydedilir.</p>`;
  }

  /* Profile hides products: say so, with a way to see everything. */
  function renderShowAll(a, vis) {
    const el = $('[data-showall]');
    const show = State.getShowAll();
    el.hidden = !(vis.hiddenByProfile || show);
    if (el.hidden) return;
    el.innerHTML = show
      ? `<span><b>Her şeyi</b> gösteriyoruz</span><button class="btn btn--ghost" data-showall-set="0">Önerilerime dön</button>`
      : `<span>Profilinden <b>${esc(Profile.label(a))}</b> gösteriliyor</span><button class="btn btn--ghost" data-showall-set="1">Her şeyi göster</button>`;
  }

  function sorted(list) {
    const by = { 'price-asc': (x, y) => x.price - y.price, 'price-desc': (x, y) => y.price - x.price };
    return by[sort] ? list.slice().sort(by[sort]) : list;
  }

  function renderGrid(a, s, vis) {
    const grid = $('[data-grid]');
    if (!vis.products.length) { // the whole category is hidden by the profile: never an empty grid
      grid.innerHTML = `<div class="hidden-cat"><h2>${esc(cat.plural)} mağazanda gizli</h2>
        <p>${esc(Profile.label(a))} aradığını söylemiştin. Yine de ${esc(cat.plural.toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up))} sayfasına göz atabilirsin.</p>
        <button class="btn btn--accent" data-showall-set="1">Her şeyi göster</button></div>`;
      return;
    }
    const open = Q.filter(q => !a[q.key]).slice(0, INLINE_AFTER.length);
    let items;
    if (sort === 'best') {
      items = s.matched.map(p => ({ p }));
      if (s.matched.length && s.others.length) items.push({ divider: `Diğer ${cat.plural.toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up)}` });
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
      Question.render(el, q, null, v => v && State.setAnswer(q.key, v, WHERE), { variant: 'card', step: 'Listeyi daraltalım' });
    });
  }

  function render() {
    const a = State.getAnswers();
    const vis = Profile.visibleIn(cat.key, a, State.getShowAll());
    const s = Match.summary(vis.products, a, cat.key);
    renderHead(a, s); renderChips(a);
    $('[data-room]').innerHTML = a.use ? `<b>${esc(T('use', a.use).toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up))}</b> için sıralandı` : '';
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
    if (e.target.closest('[data-assist]')) AskMonster.open('', 'side', cat.key);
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
