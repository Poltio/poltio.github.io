/* Demo bar, Reis top bar, header, nav, profile sheet, menu, footer. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const C = () => root.CATALOG;

  const WHERE = { onboarding: 'ana sayfadan', home: 'ana sayfadan', search: "Reis'e Sor'dan", pdp: 'bir ürün sayfasından', profile: 'profilinizden' };
  let currentCat = null, lastCount = null;

  function answeredCount() { return Object.keys(State.getAnswers()).length; }
  const catOf = k => C().categories.find(c => c.key === k);

  /* "Kolyeler filtrelerinden", "ana sayfadan", ... — the latest place this answer was learned. */
  function source(key) {
    const e = State.getLog().filter(x => x.type === 'answer' && x.key === key).pop();
    if (!e) return '';
    const [where, cat] = String(e.where).split(':');
    if (where === 'plp') return `${catOf(cat || 'kolye') ? catOf(cat || 'kolye').plural : ''} filtrelerinden`;
    return WHERE[where] || '';
  }

  // Reis "Kategoriler" menu: every category links to a demo PLP; the rest of the menu is shown for fidelity.
  const NAV = [['Yeni'], ['Kolyeler', 'kolye'], ['Küpeler', 'kupe'], ['Yüzükler', 'yuzuk'], ['Bilezikler', 'bilezik'], ['Hal Hal', 'halhal'],
    ['Erkekler İçin', 'erkek'], ['Yeis Kids', 'cocuk'], ['Piercing Studio', 'kupe', 'earring=tragus'], ['Must Have'], ['Özel Fiyatlar'], ['Koleksiyonlar']];
  function navLinks(cls) {
    const a = State.getAnswers();
    const live = Profile.navCategories(a, State.getShowAll()).map(c => c.key);
    const d = State.isOnboarded() ? Profile.discover(a, State.getLog(), State.getShowAll()) : null;
    return NAV.filter(([, cat]) => !cat || live.includes(cat)).map(([label, cat, q]) => cat
      ? `<a href="plp.html?cat=${cat}${q ? '&' + q : ''}"${cat === currentCat && !q ? ' aria-current="page"' : ''}${cls ? ` class="${cls}"` : ''}>${esc(label)}${d && d.cat === cat && !q ? ' <span class="for-you">Size özel</span>' : ''}</a>`
      : `<span class="nav-off${cls ? ' ' + cls : ''}" title="Bu demoya dahil değil">${esc(label)}</span>`).join('');
  }

  const LOGO_SRC = 'https://reiskuyumculuk.com/cdn/shop/files/reis_ust_logo.png?v=1765801686&width=200';
  const LOGO = `<img class="r-logo" src="${LOGO_SRC}" alt="Reis Kuyumculuk" width="70" height="28">`;
  function header() {
    return `<div class="demo-bar">Poltio konsept demosu · Reis Kuyumculuk ürünleriyle hazırlandı · Reis'in resmi mağazası değildir, ödeme kapalı</div>
    <div class="r-top" aria-label="Duyuru"><div class="wrap r-top__row">
      <span class="r-top__links"><span>Sipariş Takip</span><span>İletişim Formu</span><span>Piercing Studio</span><span>Reis Club</span></span>
      <span class="r-top__claim">Dünyanı <b>Sadeleştir</b></span>
      <span class="r-top__right"><span>Keşfet</span></span>
    </div></div>
    <header class="site-header r-header">
      <div class="wrap site-header__bar">
        <div class="site-header__left">
          <button class="icon-btn" data-open="menu" aria-label="Menü">${ICON.menu}</button>
          <a class="logo" href="index.html" aria-label="Reis Kuyumculuk, demo ana sayfa">${LOGO}</a>
        </div>
        <form class="ak-bar" data-ak-form role="search" autocomplete="off">
          <span class="ak-bar__badge">${ICON.spark}AI</span>
          <label class="visually-hidden" for="ak-bar-input">Reis'e sorun: aradığınızı anlatın</label>
          <input id="ak-bar-input" placeholder="${root.matchMedia('(max-width: 759px)').matches ? "Reis'e sorun…" : 'Reis’e sorun: “annem için 30 bin altı rose altın kolye”'}">
          <button class="ak-bar__go" aria-label="Sor">${ICON.search}</button>
        </form>
        <div class="site-header__right">
          <button class="profile-pill" data-open="profile" aria-label="Hakkınızda bildiklerimiz">
            <span class="dot"></span><span class="label-long">Hakkınızda ·</span><span data-pill-count></span>
          </button>
          <span class="icon-btn hide-mobile nav-off" title="Bu demoya dahil değil" aria-hidden="true">${ICON.heart}</span>
          <a class="icon-btn" href="cart.html" aria-label="Sepet">${ICON.bag}<span class="badge-count" data-bag-count hidden></span></a>
        </div>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} Gizli mod · yeni müşteri görünümü</span><button class="link-btn" data-incog="off">Kapat</button></div>
      <nav class="nav r-nav" aria-label="Kategoriler" data-nav></nav>
    </header>
    <dialog class="sheet" id="dlg-profile" aria-labelledby="dlg-profile-t">
      <div class="sheet__head"><h2 id="dlg-profile-t">Hakkınızda bildiklerimiz</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body" data-profile-body></div>
    </dialog>
    <dialog class="sheet sheet--left" id="dlg-menu" aria-label="Menü">
      <div class="sheet__head"><h2>Kategoriler</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body"><div class="menu-list" data-menu></div></div>
    </dialog>`;
  }

  function footer() {
    const col = (t, items) => `<div><h3>${t}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    return `<section class="r-promise wrap" aria-label="Siparişinizden sonra">
      <div><span>${ICON.ring}</span><b>Yüzük Rehberi</b><small>Ölçünüzü evde bulun</small></div>
      <div><span>${ICON.shield}</span><b>Sigortalı Teslimat</b><small>Kapınıza kadar Reis güvencesi</small></div>
      <div><span>${ICON.gift}</span><b>Hediye Rehberi</b><small>Kime, ne zaman, ne alınır</small></div>
      <div><span>${ICON.check}</span><b>Kolay İade</b><small>Standart ölçülerde iade ve değişim</small></div>
    </section>
    <footer class="site-footer r-footer"><div class="wrap r-footer__grid">
      <div class="r-footer__brand">${LOGO.replace('r-logo', 'r-logo r-logo--inv')}<p>Sade Ol, Kendin Ol. Altından kolyeler, yüzükler, bilezikler ve küpeler; sade, zarif ve zamansız tasarımlar.</p></div>
      ${col('Kategoriler', ['Kolyeler', 'Küpeler', 'Yüzükler', 'Bilezikler', 'Hal Hal', 'Erkekler İçin', 'Yeis Kids'])}
      ${col('Yardım', ['Sipariş Takip', 'Kolay İade', 'Sigortalı Teslimat', 'Yüzük Rehberi', 'Hediye Rehberi', 'İletişim Formu'])}
      ${col('Reis', ['Hakkımızda', 'Mağazalar', 'Reis Club', 'Piercing Studio', 'Koleksiyonlar'])}
      <div class="r-footer__base"><span>Ürün adları, bağlantılar, fiyatlar ve fotoğraflar: Reis Kuyumculuk (reiskuyumculuk.com). Poltio konsept demosu; alıcı yorumları simüle edilmiştir, ödeme kapalıdır.</span><span>© Poltio</span></div>
    </div></footer>`;
  }

  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const a = State.getAnswers();
    const inc = State.isIncognito();
    body.innerHTML = `<label class="incog-toggle">
        <span><b>${ICON.mask} Gizli mod</b><small>${inc ? 'Açık. Bu geçici bir profil. Kendi profilinize dönmek için kapatın.' : 'Mağazayı yepyeni bir müşteri gibi görün. Profiliniz saklanır.'}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <p class="q__sub" style="margin:0 0 6px">Her soru, filtre ve Reis'e Sor araması buraya eklenir ve tüm mağaza uyum sağlar: menüler, kombininiz, filtreler ve eşleşmeler. İstediğiniz zaman değiştirebilirsiniz.</p>` +
      groups(a).map(([title, qs]) => `<h3 class="profile-group">${esc(title)}</h3>` + qs.map(q => {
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

  /* "Siz" (store-wide), then the details: budget plus the category questions the shopper has met. */
  function groups(a) {
    const byKey = k => C().questions.find(q => q.key === k);
    const about = C().questions.filter(q => q.scope === 'store');
    const o = Profile.only(a, false);
    const cats = o ? [o] : C().categories.map(c => c.key);
    const detail = ['budget', ...new Set(cats.flatMap(k => C().categories.find(c => c.key === k)?.questions || []).filter(k => k !== 'budget'))]
      .filter(k => o || a[k] || k === 'budget' || k === 'size').map(byKey).filter(Boolean);
    return [['Siz ve aradığınız', about], ['Detaylar', detail]];
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? 'Gizli mod açık · yeni bir müşterisiniz' : 'Tekrar hoş geldiniz · profiliniz geri yüklendi');
  }

  function update() {
    const inc = State.isIncognito();
    const n0 = answeredCount();
    document.querySelectorAll('[data-pill-count]').forEach(el => { el.textContent = n0; });
    if (lastCount !== null && n0 > lastCount) document.querySelectorAll('.profile-pill').forEach(el => {
      el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
    });
    lastCount = n0;
    document.querySelectorAll('[data-nav]').forEach(el => { el.innerHTML = navLinks(); });
    document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = navLinks().replace(/<a /g, '<a class="menu-link" '); });
    document.querySelectorAll('.profile-pill').forEach(el => el.classList.toggle('is-incog', inc));
    document.querySelectorAll('[data-incog-bar]').forEach(el => { el.hidden = !inc; });
    const n = State.getCart().reduce((s, l) => s + l.qty, 0);
    document.querySelectorAll('[data-bag-count]').forEach(el => { el.textContent = n; el.hidden = !n; });
    if (document.getElementById('dlg-profile').open) renderProfile();
  }

  function mount({ page, cat }) {
    currentCat = cat || null;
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
    // The search box is the AI search: free text opens the Reis'e Sor conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); const i = bar.querySelector('input'); root.AskReis.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskReis.open('', 'drop'); });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (ex) root.AskReis.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
