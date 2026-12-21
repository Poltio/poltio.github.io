(function () {
  const CATS = CATALOG.categories;
  const want = new URLSearchParams(location.search).get('cat');
  const cat = CATS.find(c => c.key === want) || CATS[0]; // no/invalid cat → perfume
  Shell.mount({ page: 'plp', cat: cat.key });
  State.logEvent({ type: 'visit', cat: cat.key });

  const Q = () => Match.keysFor(cat.key).map(k => CATALOG.questions.find(q => q.key === k)); // follows the gift / self path
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const lc = s => s.toLocaleLowerCase('tr-TR');
  const INLINE_AFTER = [3, 9];
  const WHERE = 'plp:' + cat.key;
  let sort = new URLSearchParams(location.search).get('sort') || 'best'; // the menu's "İndirimli" link opens sale-first

  document.title = `${cat.plural} · Atelier Rebul · Poltio konsept demosu`;
  $('[data-crumb]').textContent = cat.nav;
  // Atelier Rebul's own category and campaign photography (their CDN).
  const CMS = 'https://d3b8d9-atelier.akinoncloudcdn.com/cms/';
  const HERO = {
    parfum: ['2024/11/22/39585e6c-2903-420a-b7c1-032e43724f31.jpg', "1895'ten bu yana İstanbul'un gizli kalmış kokuları. Birkaç soruyu yanıtlayın; size uyan parfümü, yayılımını ve kalıcılığını birlikte bulalım."],
    ev: ['2024/11/22/42742d34-2fd5-4be2-872c-c10c5fa75879.png', 'Mumlar, çubuklu oda kokuları ve ev parfümleri. Sevdiğiniz koku ailesini söyleyin, evinize uyanı seçelim.'],
    mist: ['2026/11/05/d0304799-bb11-4ade-bb46-1f3faad17aa0.jpg', 'Saç ve vücut mistleri: gün içinde tazelemek için hafif, ferah kokular. Yaz kokunuzu söyleyin, seçelim.'],
    hediye: ['2026/11/05/84aba6a9-dd4a-4d76-a1af-d937a52b338f.jpg', "Atelier Rebul'de hediye bir sanattır. Kime aldığınızı ve nasıl kokuları sevdiğini söyleyin; seti biz seçelim."],
  }[cat.key];
  $('[data-cat-img]').src = CMS + HERO[0];
  $('[data-cat-desc]').textContent = HERO[1];

  const answeredHere = a => Match.keysFor(cat.key).some(k => a[k]);
  const headline = (s, a) => !answeredHere(a) ? esc(cat.nav) : s.count ? `Size özel ${esc(lc(cat.plural))}` : 'Size en yakınlar';

  function renderHead(a, s) {
    $('[data-headline]').innerHTML = headline(s, a);
    const close = s.matched.length - s.count; // "good" matches shown above the divider
    $('[data-count]').innerHTML = !answeredHere(a) ? `${s.total} ürün · kişiselleştirmek için bir soruyu yanıtlayın`
      : s.count ? `${s.total} ürün içinde <b>${s.count}</b> tam uyum${close ? ` · ${close} yakın` : ''}`
      : close ? `Henüz tam uyum yok · <b>${close}</b> yakın seçenek`
      : 'Henüz tam uyum yok. En yakınları şunlar.';
  }

  function renderChips(a) {
    $('[data-chips]').innerHTML = Q().map(q => a[q.key]
      ? `<button class="fchip fchip--on" data-clear="${q.key}" aria-label="${esc(Match.label(q.key, a[q.key]))} kaldır">${esc(Match.label(q.key, a[q.key]))} ×</button>`
      : `<button class="fchip fchip--add" data-ask="${q.key}"><b>+</b> ${esc(q.short)}</button>`).join('');
  }

  function renderRail(a) {
    const groups = Q().map(q => `<div class="rail-q__group">
      <h3>${esc(q.short)}${a[q.key] ? `<button class="link-btn" data-clear="${q.key}">Temizle</button>` : ''}</h3>
      <div class="rail-q__opts">${q.answers.map(x => `<button data-set="${q.key}:${x.key}" aria-pressed="${a[q.key] === x.key}">${x.visual ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}</div>
    </div>`).join('');
    $('[data-rail]').innerHTML = `<p class="rail-q__lede">Filtrele</p>` + groups + `<p class="rail-q__note">Bunlar çözmeniz gereken filtreler değil; bir <b>Atelier Rebul</b> koku danışmanının soracağı sorular. Her yanıt profilinize kaydedilir.</p>`;
  }

  /* Profile hides products → say so, with a way to see everything. */
  function renderShowAll(a, vis) {
    const el = $('[data-showall]');
    const show = State.getShowAll();
    el.hidden = !(vis.hiddenByProfile || show);
    if (el.hidden) return;
    el.innerHTML = show
      ? `<span><b>Tüm kokular</b> gösteriliyor</span><button class="btn btn--ghost" data-showall-set="0">Bana özel olanlara dön</button>`
      : `<span>Profilinize göre <b>${esc(Profile.label(a))}</b> gösteriliyor</span><button class="btn btn--ghost" data-showall-set="1">Tümünü göster</button>`;
  }

  function sorted(list) {
    const by = { 'price-asc': (x, y) => x.price - y.price, 'price-desc': (x, y) => y.price - x.price, sale: (x, y) => !!y.was - !!x.was || y.pop - x.pop };
    return by[sort] ? list.slice().sort(by[sort]) : list;
  }

  function renderGrid(a, s) {
    const grid = $('[data-grid]');
    const open = Q().filter(q => !a[q.key]).slice(0, INLINE_AFTER.length);
    let items;
    if (sort === 'best') {
      items = s.matched.map(p => ({ p }));
      if (s.matched.length && s.others.length) items.push({ divider: `Diğer ${lc(cat.plural)}` });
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
      const q = Q().find(x => x.key === el.dataset.inline);
      Question.render(el, q, null, v => State.setAnswer(q.key, v, WHERE), { variant: 'card', step: 'Birlikte daraltalım' });
    });
  }

  function render() {
    const a = State.getAnswers();
    const vis = Profile.visibleIn(cat.key, a, State.getShowAll());
    const s = Match.summary(vis.products, a, cat.key);
    renderHead(a, s); renderChips(a); renderRail(a); renderShowAll(a, vis); renderGrid(a, s);
  }

  document.addEventListener('click', e => {
    const clear = e.target.closest('[data-grid] [data-clear], [data-chips] [data-clear], [data-rail] [data-clear]');
    if (clear) State.clearAnswer(clear.dataset.clear);
    const set = e.target.closest('[data-set]');
    if (set) {
      const [k, v] = set.dataset.set.split(':');
      if (State.getAnswers()[k] === v) State.clearAnswer(k); else State.setAnswer(k, v, WHERE);
    }
    const all = e.target.closest('[data-showall-set]');
    if (all) State.setShowAll(all.dataset.showallSet === '1');
    const ask = e.target.closest('[data-ask]');
    if (ask) {
      const q = Q().find(x => x.key === ask.dataset.ask);
      const dlg = document.getElementById('dlg-q');
      Question.render(dlg.querySelector('[data-q-slot]'), q, null, v => { State.setAnswer(q.key, v, WHERE); dlg.close(); }, { variant: 'inline' });
      dlg.showModal();
    }
  });
  $('[data-sort]').value = sort;
  $('[data-sort]').addEventListener('change', e => { sort = e.target.value; render(); });
  State.onChange(render);
  render();
})();
