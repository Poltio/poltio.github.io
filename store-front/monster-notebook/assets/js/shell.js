/* Demo bar, Monster header, nav, profile sheet, menu, footer. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const C = () => root.CATALOG;

  const WHERE = { onboarding: 'ana sayfadaki sorulardan', home: 'ana sayfadan', search: "Monster'a Sor'dan", pdp: 'bir ürün sayfasından', profile: 'profilinden' };
  let currentCat = null, currentQ = '', lastCount = null;

  function answeredCount() { return Object.keys(State.getAnswers()).length; }
  const catOf = k => C().categories.find(c => c.key === k);

  /* "Laptoplar filtrelerinden", "ana sayfadaki sorulardan"... the latest place this answer was learned. */
  function source(key) {
    const e = State.getLog().filter(x => x.type === 'answer' && x.key === key).pop();
    if (!e) return '';
    const [where, cat] = String(e.where).split(':');
    if (where === 'plp') return `${catOf(cat || 'laptop') ? catOf(cat || 'laptop').plural : ''} filtrelerinden`;
    return WHERE[where] || '';
  }

  // Monster's main menu: live entries open demo lists; the rest is shown for fidelity.
  const NAV = [['Tüm laptoplar', 'laptop'], ['Oyun bilgisayarları', 'laptop', 'use=gaming'], ['Masaüstü bilgisayarlar', 'desktop'],
    ['İş bilgisayarları', 'laptop', 'use=office'], ['Öğrenci bilgisayarı', 'laptop', 'use=school'], ['Aksesuarlar'], ['Oyuncu monitörü'], ['CPU ve GPU']];
  function navLinks(cls) {
    const a = State.getAnswers();
    const live = Profile.navCategories(a, State.getShowAll()).map(c => c.key);
    const d = State.isOnboarded() ? Profile.discover(a, State.getLog(), State.getShowAll()) : null;
    return NAV.filter(([, cat]) => !cat || live.includes(cat)).map(([label, cat, q]) => cat
      ? `<a href="plp.html?cat=${cat}${q ? '&' + q : ''}"${cat === currentCat && (q || '') === currentQ ? ' aria-current="page"' : ''}${cls ? ` class="${cls}"` : ''}>${esc(label)}${d && d.cat === cat && !q ? ' <span class="for-you">Sana özel</span>' : ''}</a>`
      : `<span class="nav-off${cls ? ' ' + cls : ''}" title="Bu demoda yok">${esc(label)}</span>`).join('');
  }

  const LOGO_SRC = 'https://cdn.monsternotebook.com.tr/monsternotebook-tr/frontend/images/monster-logo.svg';
  const LOGO = `<img class="m-logo" src="${LOGO_SRC}" alt="Monster Notebook" width="200" height="53">`;
  function header() {
    const top = ['Canavarını seç', 'Benzersiz garanti ve bakım', 'İletişim ve mağazalar', 'Destek'];
    return `<div class="demo-bar">Poltio konsept demosu. Monster Notebook ürünleriyle hazırlandı, resmi mağaza değildir ve ödeme kapalıdır.</div>
    <div class="m-top hide-mobile"><div class="wrap m-top__row">${top.map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
    <header class="site-header m-header">
      <div class="wrap site-header__bar">
        <div class="site-header__left">
          <button class="icon-btn hide-desktop" data-open="menu" aria-label="Menü">${ICON.menu}</button>
          <a class="logo" href="index.html" aria-label="Monster Notebook, demo ana sayfa">${LOGO}</a>
        </div>
        <form class="ak-bar" data-ak-form role="search" autocomplete="off">
          <span class="ak-bar__badge">${ICON.spark}AI</span>
          <label class="visually-hidden" for="ak-bar-input">Monster'a sor: ne arıyorsun?</label>
          <input id="ak-bar-input" placeholder="${root.matchMedia('(max-width: 759px)').matches ? "Monster'a sor…" : 'Monster’a sor: “okul için hafif bir laptop, 60 bin altı”'}">
          <button class="ak-bar__go" aria-label="Sor">${ICON.search}</button>
        </form>
        <div class="site-header__right">
          <button class="profile-pill" data-open="profile" aria-label="Senin hakkında bildiklerimiz">
            <span class="dot"></span><span class="label-long">Profilin</span><span data-pill-count></span>
          </button>
          <a class="m-cart" href="cart.html" aria-label="Sepetim">${ICON.bag}<span class="hide-mobile">Sepetim</span><span class="badge-count" data-bag-count hidden></span></a>
        </div>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} Gizli mod: yeni müşteri görünümü</span><button class="link-btn" data-incog="off">Kapat</button></div>
      <nav class="nav m-nav" aria-label="Ana menü" data-nav></nav>
    </header>
    <dialog class="sheet" id="dlg-profile" aria-labelledby="dlg-profile-t">
      <div class="sheet__head"><h2 id="dlg-profile-t">Senin hakkında bildiklerimiz</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body" data-profile-body></div>
    </dialog>
    <dialog class="sheet sheet--left" id="dlg-menu" aria-label="Menü">
      <div class="sheet__head"><h2>Menü</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body"><div class="menu-list" data-menu></div></div>
    </dialog>`;
  }

  function footer() {
    const col = (t, items) => `<div><h3>${t}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    const usp = [[ICON.truck, 'Ücretsiz kargo', 'Tüm siparişlerde'], [ICON.shield, 'Benzersiz garanti', 'Monster bakım hizmetleri'], [ICON.check, '12 aya varan taksit', 'Anlaşmalı kartlarla']];
    return `<section class="m-usp"><div class="wrap m-usp__row">${usp.map(([i, b, s]) => `<div>${i}<span><b>${b}</b><small>${s}</small></span></div>`).join('')}</div></section>
    <footer class="site-footer m-footer"><div class="wrap m-footer__grid">
      <div class="m-footer__brand">${LOGO}<p>Performans tutkunlarına özel notebooklar.</p></div>
      ${col('Ürünler', ['Tüm laptoplar', 'Oyun bilgisayarları', 'Masaüstü bilgisayarlar', 'İş bilgisayarları', 'Aksesuarlar'])}
      ${col('Destek', ['Canavarını seç', 'Garanti ve bakım', 'Randevu al', 'Sipariş takibi', 'İade ve değişim'])}
      ${col('Kurumsal', ['Hakkımızda', 'Mağazalar', 'Kariyer', 'İletişim'])}
      <div class="m-footer__base"><span>Ürün adları, fotoğraflar, fiyatlar ve özellikler: Monster Notebook (monsternotebook.com.tr), Aralık 2026. Poltio konsept demosu; kullanıcı deneyimi verileri simüledir, ödeme kapalıdır.</span></div>
    </div></footer>`;
  }

  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const a = State.getAnswers();
    const inc = State.isIncognito();
    body.innerHTML = `<label class="incog-toggle">
        <span><b>${ICON.mask} Gizli mod</b><small>${inc ? 'Açık. Bu geçici bir profil, kapatınca kendi profiline dönersin.' : 'Mağazayı yeni bir müşteri gibi gör. Profilin saklanır.'}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <p class="q__sub" style="margin:0 0 6px">Her soru, filtre ve Monster'a Sor araması buraya eklenir; menüler, önerilerin, filtreler ve eşleşmeler hep buna göre şekillenir. İstediğin an değiştirebilirsin.</p>` +
      groups().map(([title, qs]) => `<h3 class="profile-group">${esc(title)}</h3>` + qs.map(q => {
        const titles = Match.values(a, q.key).map(v => (q.answers.find(x => x.key === v) || {}).title).filter(Boolean);
        const ans = titles.length ? { title: titles.join(', ') } : null;
        const src = ans ? source(q.key) : '';
        return `<div class="profile-row" data-row="${q.key}">
          <div class="profile-row__top">
            <div><div class="eyebrow">${esc(q.short)}</div><div class="profile-row__value${ans ? '' : ' is-empty'}">${ans ? esc(ans.title) : 'Cevaplanmadı'}${src ? ` <small class="profile-row__src">${esc(src)}</small>` : ''}</div></div>
            <div class="profile-row__actions"><button class="link-btn" data-edit="${q.key}">${ans ? 'Değiştir' : 'Cevapla'}</button>${ans ? `<button class="link-btn" data-clear="${q.key}">Temizle</button>` : ''}</div>
          </div><div data-edit-slot></div></div>`;
      }).join('')).join('') +
      `<div style="margin-top:20px;display:grid;gap:10px"><a class="btn btn--accent btn--block" href="index.html">Mağazamı gör</a><button class="btn btn--ghost btn--block" data-reset>Baştan başla</button></div>`;
    body.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
      const q = C().questions.find(x => x.key === b.dataset.edit);
      const slot = b.closest('.profile-row').querySelector('[data-edit-slot]');
      Question.render(slot, q, a[q.key], v => State.setAnswer(q.key, v, 'profile'), { variant: 'inline' });
    }));
    body.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => State.clearAnswer(b.dataset.clear)));
    body.querySelector('[data-reset]').addEventListener('click', () => { State.resetAll(); location.href = 'index.html'; });
    body.querySelector('[data-incog-switch]').addEventListener('change', e => setIncognito(e.target.checked));
  }

  /* "Senin ihtiyacın" (store-wide) then the hardware preferences. */
  function groups() {
    const byKey = k => C().questions.find(q => q.key === k);
    return [['Senin ihtiyacın', C().questions.filter(q => q.scope === 'store')], ['Donanım tercihlerin', ['gpu', 'size', 'ram', 'storage', 'os', 'series', 'colour'].map(byKey)]];
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? 'Gizli mod açık, artık yeni bir müşterisin' : 'Tekrar hoş geldin, profilin geri geldi');
  }

  function update() {
    const inc = State.isIncognito();
    const n0 = answeredCount();
    document.querySelectorAll('[data-pill-count]').forEach(el => { el.textContent = n0; });
    if (lastCount !== null && n0 > lastCount) document.querySelectorAll('.profile-pill').forEach(el => {
      el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
    });
    lastCount = n0;
    document.querySelectorAll('[data-nav]').forEach(el => { el.innerHTML = `<div class="wrap m-nav__row">${navLinks()}</div>`; });
    document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = navLinks().replace(/<a /g, '<a class="menu-link" '); });
    document.querySelectorAll('.profile-pill').forEach(el => el.classList.toggle('is-incog', inc));
    document.querySelectorAll('[data-incog-bar]').forEach(el => { el.hidden = !inc; });
    const n = State.getCart().reduce((s, l) => s + l.qty, 0);
    document.querySelectorAll('[data-bag-count]').forEach(el => { el.textContent = n; el.hidden = !n; });
    if (document.getElementById('dlg-profile').open) renderProfile();
  }

  function mount({ page, cat, q }) {
    currentCat = cat || null; currentQ = q || '';
    State.init({ questions: C().questions, productIds: C().products.map(p => p.id) });
    const params = new URLSearchParams(location.search);
    if (params.has('onboarding')) { // presenter reset: fresh profile, onboarding again
      State.resetAll();
      params.delete('onboarding');
      history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : ''));
    }
    State.applyUrlPreset(location.search);
    document.getElementById('shell-top').innerHTML = header(page);
    document.getElementById('shell-bottom').innerHTML = footer();
    document.addEventListener('click', e => {
      const open = e.target.closest('[data-open]');
      if (open) {
        const d = document.getElementById('dlg-' + open.dataset.open);
        if (open.dataset.open === 'profile') renderProfile();
        d.showModal();
      }
      if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
      if (e.target.closest('[data-incog="off"]')) setIncognito(false);
      if (e.target.tagName === 'DIALOG') e.target.close(); // backdrop click
    });
    // The search box is the AI search: free text opens the Monster'a Sor conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); const i = bar.querySelector('input'); root.AskMonster.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskMonster.open('', 'drop'); });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (ex) root.AskMonster.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
