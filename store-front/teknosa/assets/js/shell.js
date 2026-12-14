/* Demo bar, teknosa.com header, category nav, profile sheet, menu, footer. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const C = () => root.CATALOG;

  const WHERE = {
    onboarding: 'ana sayfa sorularından', home: 'ana sayfadan', search: 'Teknosa’ya Sor’dan', pdp: 'bir ürün sayfasından', profile: 'profilinden',
  };
  let currentCat = null, currentQ = '', lastCount = null;

  function answeredCount() { return State.answerCount(); }
  const catOf = k => C().categories.find(c => c.key === k);

  /* "Laptoplar filtrelerinden", "ana sayfa sorularından"... the latest place this answer was learned. */
  function source(key, cat) {
    const e = State.getLog().filter(x => x.type === 'answer' && x.key === key && (Match.SHARED.includes(key) || (x.cat || '*') === (cat || '*'))).pop();
    if (!e) return '';
    const [where, fromCat] = String(e.where).split(':');
    if (where === 'plp') return catOf(fromCat) ? `${catOf(fromCat).plural} filtrelerinden` : 'filtrelerden';
    return WHERE[where] || '';
  }

  // teknosa.com's top menu. Entries with demo lists open them; the rest are shown for fidelity.
  const NAV = [
    { label: 'Telefon & Aksesuar', subs: [['Cep Telefonları', 'phone'], ['iPhone', 'phone', 'eco=apple'], ['Android Telefonlar', 'phone', 'eco=other'], ['Bluetooth Kulaklıklar', 'headphone'], ['Akıllı Saatler', 'watch']] },
    { label: 'İklimlendirme', subs: [['Klimalar', 'aircon'], ['Küçük Odalar İçin (9.000 BTU)', 'aircon', 'room=r9'], ['Salon İçin (18.000 BTU)', 'aircon', 'room=r18']] },
    { label: 'Bilgisayar & Tablet', subs: [['Laptoplar', 'laptop'], ['Oyun Bilgisayarları', 'laptop', 'use=gaming'], ['MacBook', 'laptop', 'eco=apple'], ['Tabletler', 'tablet'], ['iPad', 'tablet', 'eco=apple']] },
    { label: 'TV, Ses ve Görüntü', subs: [['Televizyonlar', 'tv'], ['OLED TV', 'tv', 'panel=oled'], ['Mini LED TV', 'tv', 'panel=miniled'], ['QLED TV', 'tv', 'panel=qled'], ['75" ve Üzeri TV', 'tv', 'tvsize=t75']] },
    { label: 'Beyaz Eşya', subs: [['Buzdolapları', 'fridge'], ['Alttan Donduruculu', 'fridge', 'fstyle=bottom'], ['Çamaşır Makineleri', 'washer'], ['Kurutma Makineleri', 'dryer'], ['Bulaşık Makineleri', 'dishwasher']] },
    { label: 'Elektrikli Ev Aletleri', subs: [['Elektrikli Süpürgeler', 'vacuum'], ['Robot Süpürgeler', 'vacuum', 'vtype=robot'], ['Dikey Şarjlı Süpürgeler', 'vacuum', 'vtype=stick'], ['Kablolu Süpürgeler', 'vacuum', 'vtype=canister'], ['Airfryer', 'airfryer'], ['Çay ve Kahve Makineleri', 'coffee'], ['Türk Kahve Makineleri', 'coffee', 'ctype=turk'], ['Saç Kurutma Makineleri', 'hair', 'htype=dryer'], ['Saç Şekillendiriciler', 'hair', 'htype=multi']] },
    { label: 'Yenilenmiş Ürünler' },
    { label: 'Kampanyalar', sale: true },
    { label: 'Outlet' },
    { label: 'TeknoHizmet' },
  ];
  function navCtx() {
    const a = State.getAnswers();
    return { live: Profile.navCategories(a).map(c => c.key), d: State.isOnboarded() ? Profile.discover(a, State.getLog()) : null };
  }
  const href = (cat, q) => `plp.html?cat=${cat}${q ? '&' + q : ''}`;
  const forYou = (d, cat, q) => (d && d.cat === cat && !q ? ' <span class="for-you">Sana özel</span>' : '');
  /* Desktop: the category bar with drop-downs. */
  function navBar() {
    const { live, d } = navCtx();
    const all = `<button class="tk-nav__all" data-open="menu">${ICON.menu}<span>Tüm Ürünler</span></button>`;
    return all + NAV.map(n => {
      const subs = (n.subs || []).filter(([, c]) => live.includes(c));
      if (!subs.length) return `<span class="tk-nav__item nav-off${n.sale ? ' is-sale' : ''}" title="Bu demoda yok"><span>${esc(n.label)}</span></span>`;
      const main = subs[0];
      const cur = (n.subs || []).some(([, c]) => c === currentCat);
      const dot = d && subs.some(([, c]) => c === d.cat);
      return `<div class="tk-nav__item has-drop${cur ? ' is-current' : ''}"><a href="${href(main[1], main[2])}"${cur ? ' aria-current="page"' : ''}><span>${esc(n.label)}</span>${dot ? '<i class="tk-nav__dot" aria-hidden="true"></i>' : ''}</a>
        <div class="tk-drop">${subs.map(([l, c, q]) => `<a href="${href(c, q)}"${c === currentCat && (q || '') === currentQ ? ' aria-current="page"' : ''}>${esc(l)}${forYou(d, c, q)}</a>`).join('')}</div></div>`;
    }).join('');
  }
  /* Menu sheet: the same entries as a list. */
  function navList() {
    const { live, d } = navCtx();
    return NAV.map(n => {
      const subs = (n.subs || []).filter(([, c]) => live.includes(c));
      if (!subs.length) return `<span class="nav-off menu-link">${esc(n.label)}</span>`;
      return `<div class="menu-group"><b>${esc(n.label)}</b>${subs.map(([l, c, q]) => `<a class="menu-link" href="${href(c, q)}">${esc(l)}${forYou(d, c, q)}</a>`).join('')}</div>`;
    }).join('');
  }

  const LOGO = '<img class="tk-logo" src="https://img-teknosa-sap.mncdn.com/_ui/responsive/theme-teknosa/assets/images/logo.svg" alt="Teknosa" width="150" height="34">';
  const TOP = ['Sipariş Takibi', 'Alışveriş Kredisi', 'Mağazalarımız', 'Yardım Merkezi', 'Kurumsal Satış', 'Teknosa Blog'];

  function header() {
    const mobile = root.matchMedia('(max-width: 759px)').matches;
    return `<div class="demo-bar">Poltio konsept demosu, teknosa.com ürünleriyle hazırlandı. Resmi mağaza değildir; ödeme kapalı.</div>
    <div class="tk-top hide-mobile"><div class="wrap tk-top__row">${TOP.map(t => `<span class="nav-off">${esc(t)}</span>`).join('')}<span class="nav-off tk-top__seller">Pazaryeri Satıcı Ol</span></div></div>
    <header class="site-header tk-header">
      <div class="wrap tk-header__bar">
        <button class="icon-btn hide-desktop" data-open="menu" aria-label="Menü">${ICON.menu}</button>
        <a class="logo" href="index.html" aria-label="Teknosa, demo ana sayfa">${LOGO}</a>
        <form class="ak-bar" data-ak-form role="search" autocomplete="off">
          <span class="ak-bar__badge">${ICON.spark}AI</span>
          <label class="visually-hidden" for="ak-bar-input">Teknosa’ya sor: ne arıyorsun?</label>
          <input id="ak-bar-input" placeholder="${mobile ? 'Ara ya da Teknosa’ya sor…' : 'Ürün, kategori, marka ara ya da sor: “4 kişilik aileye No Frost buzdolabı”'}">
          <button class="ak-bar__go" aria-label="Ara">${ICON.search}</button>
        </form>
        <div class="tk-header__right">
          <button class="profile-pill" data-open="profile" aria-label="Hakkında bildiklerimiz">
            ${ICON.user}<span class="label-long">Profilim</span><span class="pill-count" data-pill-count></span>
          </button>
          <span class="tk-hlink nav-off hide-mobile" title="Bu demoda yok">${ICON.user}<span><small>Giriş Yap</small><b>Üye Ol</b></span></span>
          <a class="tk-cart" href="cart.html" aria-label="Sepetim">${ICON.cart}<span class="hide-mobile">Sepetim</span><i class="tk-cart__n" data-bag-dot hidden><span data-bag-n>0</span></i></a>
        </div>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} Gizli mod: yeni müşteri görünümü</span><button class="link-btn" data-incog="off">Kapat</button></div>
      <nav class="tk-nav" aria-label="Kategoriler"><div class="wrap tk-nav__row" data-nav></div></nav>
    </header>
    <dialog class="sheet" id="dlg-profile" aria-labelledby="dlg-profile-t">
      <div class="sheet__head"><h2 id="dlg-profile-t">Hakkında bildiklerimiz</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body" data-profile-body></div>
    </dialog>
    <dialog class="sheet sheet--left" id="dlg-menu" aria-label="Menü">
      <div class="sheet__head"><h2>Tüm Ürünler</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body"><div class="menu-list" data-menu></div></div>
    </dialog>`;
  }

  function footer() {
    const col = (t, items) => `<div><h3>${t}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    return `<footer class="site-footer tk-footer">
      <div class="tk-footer__usp"><div class="wrap">${[[ICON.truck, 'Ücretsiz Kargo', 'Seçili ürünlerde'], [ICON.store, 'Mağazadan Teslim', 'Siparişini mağazadan al'], [ICON.card, 'Peşin Fiyatına Taksit', 'Kredi kartına 3 taksit'], [ICON.tool, 'TeknoHizmet', 'Kurulum ve teknik destek']].map(([i, b, s]) => `<span>${i}<span><b>${b}</b><small>${s}</small></span></span>`).join('')}</div></div>
      <div class="wrap tk-footer__grid">
      ${col('Kurumsal', ['Hakkımızda', 'Yatırımcı İlişkileri', 'Kariyer', 'Teknosa Blog', 'Kurumsal Satış'])}
      ${col('Müşteri Hizmetleri', ['Yardım Merkezi', 'Sipariş Takibi', 'İade ve Değişim', 'Mağazalarımız', 'İletişim'])}
      ${col('Teknosa Avantajları', ['TeknoClub', 'Alışveriş Kredisi', 'TeknoHizmet', 'Yenilenmiş Ürünler', 'Outlet'])}
      ${col('Popüler Kategoriler', C().categories.slice(0, 7).map(c => c.plural))}
      <div class="tk-footer__base">${LOGO}<p>Poltio konsept demosu. Logo, ürün adları, fotoğraflar, fiyatlar, puanlar ve yorum sayıları teknosa.com’dan alınmıştır (Aralık 2026). “Senin gibi kullanıcılar” verileri simülasyondur; ödeme kapalıdır.</p></div>
    </div></footer>`;
  }

  /* The profile, as the shopper would explain it: who they are (shared by every category), then what they want from
     each product they looked at. A laptop budget is never a fridge budget. */
  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const inc = State.isIncognito();
    const gs = groups();
    const find = (key, cat) => gs.find(g => g.cat === cat).qs.find(q => q.key === key);
    body.innerHTML = `<label class="incog-toggle">
        <span><b>${ICON.mask} Gizli mod</b><small>${inc ? 'Açık. Bu geçici bir profil; kapatınca kendi profiline dönersin.' : 'Mağazayı yepyeni bir müşteri gibi gör. Profilin saklanır.'}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <p class="q__sub" style="margin:0 0 6px">Hane ve ekosistem cevapların her kategoride geçerli. Bütçe, öncelikler ve ürün tercihleri ise her kategori için ayrı saklanır: laptop için söylediğin, buzdolabını etkilemez.</p>` +
      gs.map(g => `<h3 class="profile-group">${esc(g.title)}</h3>` + g.qs.map(q => {
        const a = g.a;
        const titles = Match.values(a, q.key).map(v => (q.answers.find(x => x.key === v) || {}).title).filter(Boolean);
        const ans = titles.length ? { title: titles.join(', ') } : null;
        const src = ans ? source(q.key, g.cat) : '';
        const id = `${q.key}|${g.cat}`;
        return `<div class="profile-row" data-row="${esc(id)}">
          <div class="profile-row__top">
            <div><div class="eyebrow">${esc(q.short)}</div><div class="profile-row__value${ans ? '' : ' is-empty'}">${ans ? esc(ans.title) : 'Yanıtlanmadı'}${src ? ` <small class="profile-row__src">${esc(src)}</small>` : ''}</div></div>
            <div class="profile-row__actions"><button class="link-btn" data-edit="${esc(id)}">${ans ? 'Değiştir' : 'Yanıtla'}</button>${ans ? `<button class="link-btn" data-clear="${esc(id)}">Temizle</button>` : ''}</div>
          </div><div data-edit-slot></div></div>`;
      }).join('')).join('') +
      `<div style="margin-top:20px;display:grid;gap:10px"><a class="btn btn--accent btn--block" href="index.html">Mağazamı gör</a><button class="btn btn--ghost btn--block" data-reset>Baştan başla</button></div>`;
    const scope = cat => (cat === 'shared' ? undefined : cat === '*' ? null : cat);
    body.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
      const [key, cat] = b.dataset.edit.split('|');
      const q = find(key, cat), g = gs.find(x => x.cat === cat);
      const slot = b.closest('.profile-row').querySelector('[data-edit-slot]');
      Question.render(slot, q, g.a[q.key], v => State.setAnswer(q.key, v, 'profile', scope(cat)), { variant: 'inline' });
    }));
    body.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => { const [key, cat] = b.dataset.clear.split('|'); State.clearAnswer(key, scope(cat)); }));
    body.querySelector('[data-reset]').addEventListener('click', () => { State.resetAll(); location.href = 'index.html'; });
    body.querySelector('[data-incog-switch]').addEventListener('change', e => setIncognito(e.target.checked));
  }

  /* "Sen ve evin" (shared), then one group per category: the one on screen first, then the others answered. */
  function groups() {
    const a = State.getAnswers();
    const shared = Profile.onboardingQuestions(a).filter(q => Match.SHARED.includes(q.key));
    ['household', 'eco'].forEach(k => { if (a[k] && !shared.some(q => q.key === k)) shared.push(C().questions.find(q => q.key === k)); });
    const out = [{ cat: 'shared', title: 'Sen ve evin', a, qs: shared }];
    const cats = [...new Set([State.inView(), ...State.answeredCats()].filter(Boolean))];
    for (const c of cats) {
      const ac = State.getAnswers(c === '*' ? null : c);
      const qs = Profile.catQuestions(c);
      if (c === '*' && !qs.some(q => ac[q.key])) continue;
      out.push({ cat: c, title: c === '*' ? 'Genel tercihlerin' : `${catOf(c).plural} için`, a: ac, qs });
    }
    return out;
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? 'Gizli mod açık: artık yeni bir müşterisin' : 'Tekrar hoş geldin, profilin geri yüklendi');
  }

  function update() {
    const inc = State.isIncognito();
    const n0 = answeredCount();
    document.querySelectorAll('[data-pill-count]').forEach(el => { el.textContent = n0; });
    if (lastCount !== null && n0 > lastCount) document.querySelectorAll('.profile-pill').forEach(el => {
      el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
    });
    lastCount = n0;
    document.querySelectorAll('[data-nav]').forEach(el => { el.innerHTML = navBar(); });
    document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = navList(); });
    document.querySelectorAll('.profile-pill').forEach(el => el.classList.toggle('is-incog', inc));
    document.querySelectorAll('[data-incog-bar]').forEach(el => { el.hidden = !inc; });
    const n = State.getCart().reduce((s, l) => s + l.qty, 0);
    document.querySelectorAll('[data-bag-n]').forEach(el => { el.textContent = n; });
    document.querySelectorAll('[data-bag-dot]').forEach(el => { el.hidden = !n; });
    if (document.getElementById('dlg-profile').open) renderProfile();
  }

  function mount({ page, cat, q }) {
    currentCat = cat || null; currentQ = q || '';
    State.init({ questions: C().questions, productIds: C().products.map(p => p.id) });
    State.setPage(page === 'plp' || page === 'pdp' ? currentCat : null); // a list or product page shows its own category's answers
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
    // The search box is the AI search: free text opens the Teknosa'ya Sor conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); const i = bar.querySelector('input'); root.AskTkn.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskTkn.open('', 'drop'); });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (ex) root.AskTkn.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
