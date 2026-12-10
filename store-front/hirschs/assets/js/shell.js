/* Demo bar, Hirsch's header, nav, profile sheet, menu, footer. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const C = () => root.CATALOG;

  const WHERE = { onboarding: 'from the home page questions', home: 'from the home page', search: 'from Ask Hirsch’s', pdp: 'from a product page', profile: 'from your profile' };
  let currentCat = null, currentQ = '', lastCount = null;

  function answeredCount() { return Object.keys(State.getAnswers()).length; }
  const catOf = k => C().categories.find(c => c.key === k);

  /* "from the Fridges filters", "from the home page questions"... the latest place this answer was learned. */
  function source(key) {
    const e = State.getLog().filter(x => x.type === 'answer' && x.key === key).pop();
    if (!e) return '';
    const [where, cat] = String(e.where).split(':');
    if (where === 'plp') return `from the ${catOf(cat || 'fridge') ? catOf(cat || 'fridge').plural : ''} filters`;
    return WHERE[where] || '';
  }

  // Hirsch's icon menu. Entries with demo lists open them (with a blue drop-down like the real site); the rest are shown for fidelity.
  const NI = {
    deals: '<circle cx="12" cy="12" r="9"/><path d="M9 15l6-6"/><circle cx="9.2" cy="9.2" r="1"/><circle cx="14.8" cy="14.8" r="1"/>',
    fridge: '<rect x="7" y="2.5" width="10" height="19" rx="1.2"/><path d="M7 9h10M9.5 5v2M9.5 11.5v3"/>',
    dish: '<rect x="3.5" y="3" width="17" height="18" rx="1.2"/><path d="M3.5 7.5h17M7 5.2h.01M10 5.2h.01"/><path d="M9 11l-2 7M13 11l-2 7M17 11l-2 7"/>',
    tv: '<rect x="2.5" y="4" width="19" height="13" rx="1.2"/><path d="M8 21h8M12 17v4"/><path d="M10.5 8.5v5l4-2.5z"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    cook: '<rect x="3.5" y="3" width="17" height="18" rx="1.2"/><path d="M3.5 7.5h17"/><rect x="7" y="10.5" width="10" height="7.5" rx=".8"/><path d="M8 13l2-1.5M8 16l5-3.5"/>',
    laundry: '<rect x="4" y="2.5" width="16" height="19" rx="1.2"/><path d="M4 7h16M7 4.8h.01M10 4.8h.01"/><circle cx="12" cy="14" r="4.5"/><circle cx="12" cy="14" r="2"/>',
    small: '<path d="M6 20h10M8 20l1-8h6l1 8M9 12c0-4 1.5-7 5-8"/><path d="M14 4c2 0 4 1.5 4 4"/><circle cx="12" cy="16" r="1.4"/>',
    cool: '<rect x="2.5" y="5" width="19" height="7" rx="1.2"/><path d="M5 9.5h14M7 15v3M12 15v4M17 15v3"/>',
    bed: '<path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  };
  const navIcon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NI[k]}</svg>`;
  const NAV = [
    { label: 'Specials & Promotions', icon: 'deals', sale: true },
    { label: 'Fridges & Freezers', icon: 'fridge', cat: 'fridge', subs: [['Fridges', 'fridge'], ['Side By Side Fridges', 'fridge', 'style=sbs'], ['French Door Fridges', 'fridge', 'style=french'], ['Combi Fridges', 'fridge', 'style=combi'], ['Bar Fridges', 'fridge', 'style=bar'], ['Chest Freezers', 'freezer']] },
    { label: 'Dishwashers', icon: 'dish', cat: 'dishwasher' },
    { label: 'TV & Home Audio', icon: 'tv' },
    { label: 'Tech, Mobile & Accessories', icon: 'phone' },
    { label: 'Cooking Appliances', icon: 'cook' },
    { label: 'Laundry & Cleaning', icon: 'laundry', cat: 'washer', subs: [['Washing Machines', 'washer'], ['Front Loaders', 'washer', 'loader=front'], ['Top Loaders', 'washer', 'loader=top'], ['Tumble Dryers', 'dryer']] },
    { label: 'Small Appliances', icon: 'small' },
    { label: 'Cooling & Heating', icon: 'cool' },
    { label: 'Beds & Furniture', icon: 'bed' },
  ];
  function navCtx() {
    const a = State.getAnswers();
    return { live: Profile.navCategories(a, State.getShowAll()).map(c => c.key), d: State.isOnboarded() ? Profile.discover(a, State.getLog(), State.getShowAll()) : null };
  }
  const href = (cat, q) => `plp.html?cat=${cat}${q ? '&' + q : ''}`;
  const forYou = (d, cat, q) => d && d.cat === cat && !q ? ' <span class="for-you">For you</span>' : '';
  /* Desktop: the icon bar with drop-downs. */
  function navBar() {
    const { live, d } = navCtx();
    return NAV.map(n => {
      const subs = (n.subs || []).filter(([, c]) => live.includes(c));
      const main = n.cat && live.includes(n.cat) ? n.cat : subs.length ? subs[0][1] : null;
      const inner = `${navIcon(n.icon)}<span>${esc(n.label)}</span>`;
      if (!main) return `<span class="hz-nav__item nav-off${n.sale ? ' is-sale' : ''}" title="Not in this demo">${inner}</span>`;
      const cur = [n.cat, ...subs.map(s => s[1])].includes(currentCat);
      return `<div class="hz-nav__item has-drop${cur ? ' is-current' : ''}"><a href="${href(main)}"${cur ? ' aria-current="page"' : ''}>${inner}${d && subs.concat([[0, n.cat]]).some(s => s[1] === d.cat) ? '<i class="hz-nav__dot" aria-hidden="true"></i>' : ''}</a>
        ${subs.length ? `<div class="hz-drop">${subs.map(([l, c, q]) => `<a href="${href(c, q)}"${c === currentCat && (q || '') === currentQ ? ' aria-current="page"' : ''}>${esc(l)}${forYou(d, c, q)}</a>`).join('')}</div>` : ''}</div>`;
    }).join('');
  }
  /* Phone menu: the same entries as a list. */
  function navList() {
    const { live, d } = navCtx();
    return NAV.map(n => {
      const subs = (n.subs || (n.cat ? [[n.label, n.cat]] : [])).filter(([, c]) => live.includes(c));
      if (!subs.length) return `<span class="nav-off menu-link">${esc(n.label)}</span>`;
      return `<div class="menu-group"><b>${esc(n.label)}</b>${subs.map(([l, c, q]) => `<a class="menu-link" href="${href(c, q)}">${esc(l)}${forYou(d, c, q)}</a>`).join('')}</div>`;
    }).join('');
  }

  const LOGO_SRC = 'https://www.hirschs.co.za/media/logo/websites/1/Logo_2.png';
  const LOGO = `<img class="hz-logo" src="${LOGO_SRC}" alt="Hirsch’s: TV’s, appliances &amp; much more" width="131" height="48">`;
  function header() {
    const mobile = root.matchMedia('(max-width: 759px)').matches;
    const off = (i, small, big) => `<span class="hz-link nav-off" title="Not in this demo">${i}<span>${small ? `<small>${small}</small>` : ''}${big}</span></span>`;
    return `<div class="demo-bar">Poltio concept demo built with Hirsch’s listings. Not the official store; checkout is off.</div>
    <div class="hz-top hide-mobile"><div class="wrap">Need assistance? Give us a call: <span class="hz-top__tel">031 582 4401</span>, or <b>visit one of our amazing <span>Hirsch’s Stores</span>!</b></div></div>
    <header class="site-header hz-header">
      <div class="wrap site-header__bar">
        <div class="site-header__left">
          <button class="icon-btn hide-desktop" data-open="menu" aria-label="Menu">${ICON.menu}</button>
          <a class="logo" href="index.html" aria-label="Hirsch’s, demo home">${LOGO}</a>
        </div>
        <form class="ak-bar" data-ak-form role="search" autocomplete="off">
          <span class="ak-bar__badge">${ICON.spark}AI</span>
          <label class="visually-hidden" for="ak-bar-input">Ask Hirsch’s: what are you looking for?</label>
          <input id="ak-bar-input" placeholder="${mobile ? 'Search or ask Hirsch’s…' : 'Search or ask: “a fridge for a family of 5”'}">
          <button class="ak-bar__go" aria-label="Ask">${ICON.search}</button>
        </form>
        <div class="site-header__right">
          <span class="hide-mobile hz-links">${off(ICON.pin, 'Browsing at:', 'Select a Branch')}${off(ICON.truck, '', 'Track Order')}</span>
          <button class="profile-pill" data-open="profile" aria-label="What we know about you">
            ${ICON.user}<span class="label-long">Your profile</span><span class="pill-count" data-pill-count></span>
          </button>
          <span class="hide-mobile hz-links">${off(ICON.user, '', 'Login / Register')}</span>
          <a class="hz-cart" href="cart.html" aria-label="Cart">${ICON.bag}<i class="hz-cart__dot" data-bag-dot hidden></i><span class="hz-cart__n"><span data-bag-n>0</span> Items</span></a>
        </div>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} Incognito: new-customer view</span><button class="link-btn" data-incog="off">Turn off</button></div>
      <nav class="hz-nav" aria-label="Main menu"><div class="wrap hz-nav__row" data-nav></div></nav>
    </header>
    <dialog class="sheet" id="dlg-profile" aria-labelledby="dlg-profile-t">
      <div class="sheet__head"><h2 id="dlg-profile-t">What we know about you</h2><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <div class="sheet__body" data-profile-body></div>
    </dialog>
    <dialog class="sheet sheet--left" id="dlg-menu" aria-label="Menu">
      <div class="sheet__head"><h2>Menu</h2><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <div class="sheet__body"><div class="menu-list" data-menu></div></div>
    </dialog>`;
  }

  function footer() {
    const col = (t, items) => `<div><h3>${t}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    const pay = ['Mastercard', 'VISA', 'Hirsch’s Credit', 'Discovery Miles', 'Zapper', 'uCount', 'Mobicred', 'Ozow', 'Payflex'];
    return `<section class="hz-pay"><div class="wrap hz-pay__row">${pay.map(x => `<span>${esc(x)}</span>`).join('')}</div></section>
    <footer class="site-footer hz-footer"><div class="wrap hz-footer__grid">
      <div class="hz-footer__contact">
        <h4>Address</h4><p>1211 Umgeni Road, KZN</p>
        <h4>Phone</h4><p><span>Online Enquiries</span>031 582 4401</p>
        <h4>Email</h4><p><span>Online Enquiries</span>orders@hirschs.co.za</p><p><span>Store Enquiries</span>hello@hirschs.co.za</p>
      </div>
      ${col('Account', ['My Account', 'Order History', 'My Wish Lists', 'Secure Payment Methods', 'Our Stores', 'Apply for Hirsch Credit', 'Login to Hirsch Credit'])}
      ${col('More Information', ['About Hirsch’s', 'Hirsch’s Blog', 'Privacy Policy', 'Terms & Conditions', 'FAQ’s', 'Hirsch’s Career Portal'])}
      <div class="hz-footer__news"><h3>Be the first to know</h3><p>Get all the latest information on Events, Sales and Offers. Sign up for our newsletter Today!</p><span class="hz-sub nav-off" title="Not in this demo">Subscribe</span>
        <ul class="hz-footer__svc"><li>${ICON.store} Shop Online 24/7</li><li>${ICON.wrench} <b>Click here</b> to book a service call</li></ul></div>
      <div class="hz-footer__base">Poltio concept demo. Logo, product names, photos, model codes and prices from Hirsch’s (hirschs.co.za), December 2026. “Owners like you” data is simulated; checkout is off.</div>
    </div></footer>`;
  }

  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const a = State.getAnswers();
    const inc = State.isIncognito();
    body.innerHTML = `<label class="incog-toggle">
        <span><b>${ICON.mask} Incognito</b><small>${inc ? 'On. This is a throwaway profile; turn it off to get yours back.' : 'See the store as a brand-new customer. Your profile is kept.'}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <p class="q__sub" style="margin:0 0 6px">Every question, filter and Ask Hirsch’s search lands here; menus, picks, filters and matches all follow it. Change anything, any time.</p>` +
      groups().map(([title, qs]) => `<h3 class="profile-group">${esc(title)}</h3>` + qs.map(q => {
        const titles = Match.values(a, q.key).map(v => (q.answers.find(x => x.key === v) || {}).title).filter(Boolean);
        const ans = titles.length ? { title: titles.join(', ') } : null;
        const src = ans ? source(q.key) : '';
        return `<div class="profile-row" data-row="${q.key}">
          <div class="profile-row__top">
            <div><div class="eyebrow">${esc(q.short)}</div><div class="profile-row__value${ans ? '' : ' is-empty'}">${ans ? esc(ans.title) : 'Not answered'}${src ? ` <small class="profile-row__src">${esc(src)}</small>` : ''}</div></div>
            <div class="profile-row__actions"><button class="link-btn" data-edit="${q.key}">${ans ? 'Change' : 'Answer'}</button>${ans ? `<button class="link-btn" data-clear="${q.key}">Clear</button>` : ''}</div>
          </div><div data-edit-slot></div></div>`;
      }).join('')).join('') +
      `<div style="margin-top:20px;display:grid;gap:10px"><a class="btn btn--accent btn--block" href="index.html">See my store</a><button class="btn btn--ghost btn--block" data-reset>Start over</button></div>`;
    body.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
      const q = C().questions.find(x => x.key === b.dataset.edit);
      const slot = b.closest('.profile-row').querySelector('[data-edit-slot]');
      Question.render(slot, q, a[q.key], v => State.setAnswer(q.key, v, 'profile'), { variant: 'inline' });
    }));
    body.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => State.clearAnswer(b.dataset.clear)));
    body.querySelector('[data-reset]').addEventListener('click', () => { State.resetAll(); location.href = 'index.html'; });
    body.querySelector('[data-incog-switch]').addEventListener('change', e => setIncognito(e.target.checked));
  }

  /* "Your home" (store-wide) then the appliance preferences. */
  function groups() {
    const byKey = k => C().questions.find(q => q.key === k);
    return [['Your home', C().questions.filter(q => q.scope === 'store')], ['Your preferences', ['style', 'loader', 'colour', 'brand'].map(byKey)]];
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? 'Incognito is on: you’re a new customer now' : 'Welcome back, your profile is restored');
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
    // The search box is the AI search: free text opens the Ask Hirsch's conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); const i = bar.querySelector('input'); root.AskHirschs.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskHirschs.open('', 'drop'); });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (ex) root.AskHirschs.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
