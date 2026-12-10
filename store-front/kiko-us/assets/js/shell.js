/* Promo bar, header, nav, profile sheet, search overlay, menu, footer. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const C = () => root.CATALOG;

  const WHERE = { onboarding: 'from onboarding', home: 'from the home page', search: 'from search', pdp: 'from a product page', profile: 'from your profile' };
  let currentCat = null, lastCount = null;

  function answeredCount() { return Object.keys(State.getAnswers()).length; }
  const catOf = k => C().categories.find(c => c.key === k);

  /* "from Lips filters", "from onboarding", ... — the latest place this answer was learned. */
  function source(key) {
    const e = State.getLog().filter(x => x.type === 'answer' && x.key === key).pop();
    if (!e) return '';
    const [where, cat] = String(e.where).split(':');
    if (where === 'plp') return `from ${catOf(cat || 'foundation') ? catOf(cat || 'foundation').plural : ''} filters`;
    return WHERE[where] || '';
  }

  // KIKO US top nav. Lips, Face (foundation) and Skin are live in this demo; the rest are shown for fidelity.
  const US_NAV = [['Gifts'], ['Best sellers'], ['New'], ['Lips', 'lips'], ['Eyes'], ['Face', 'foundation'], ['Skin', 'skincare'], ['Accessories'], ['Stores'], ['Meet KIKO']];
  function navLinks(cls) {
    const a = State.getAnswers();
    const d = State.isOnboarded() ? Profile.discover(a, State.getLog(), State.getShowAll()) : null;
    return US_NAV.map(([label, cat]) => cat
      ? `<a href="plp.html?cat=${cat}"${cat === currentCat ? ' aria-current="page"' : ''}${cls ? ` class="${cls}"` : ''}>${esc(label)}${d && d.cat === cat ? ' <span class="for-you">For you</span>' : ''}</a>`
      : `<span class="nav-off${cls ? ' ' + cls : ''}" title="Not part of this demo">${esc(label)}</span>`).join('');
  }

  function header(page) {
    const promos = ['MERRY GIFTING: BUY 2 GET 1 FREE', 'FREE SHIPPING ON ALL ORDERS +$29', 'SHOP ALLURE BEST OF BEAUTY WINNER: 3D HYDRA LIPGLOSS', 'MAKE IT IN TIME FOR THE HOLIDAYS - ORDER BY DECEMBER 11'];
    return `<div class="demo-bar">Poltio concept demo · built with KIKO US products · not the KIKO store, checkout is off</div>
    <div class="ticker" aria-label="Promotions"><div class="ticker__track">${[...promos, ...promos].map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
    <header class="site-header us-header">
      <div class="wrap site-header__bar">
        <div class="site-header__left">
          <button class="icon-btn hide-desktop" data-open="menu" aria-label="Menu">${ICON.menu}</button>
          <span class="find-store hide-mobile">Find a KIKO store</span>
        </div>
        <a class="logo logo--img" href="index.html" aria-label="KIKO MILANO, demo home"><img src="https://us.kikocosmetics.com/cdn/shop/files/Logo.png?v=1780326107&width=324" alt="KIKO MILANO" width="120" height="40"></a>
        <div class="site-header__right">
          <form class="ak-bar" data-ak-form role="search" autocomplete="off">
            <span class="ak-bar__icon" aria-hidden="true">${ICON.search}</span>
            <label class="visually-hidden" for="ak-bar-input">Search, or ask KIKO in your own words</label>
            <input id="ak-bar-input" placeholder="${root.matchMedia('(max-width: 1023px)').matches ? 'Search or ask KIKO anything' : 'Search or ask KIKO…'}">
            <span class="ak-bar__badge" aria-hidden="true">${ICON.spark}AI</span>
          </form>
          <span class="hdr-icons">
            <button class="profile-pill" data-open="profile" aria-label="Your beauty profile">
              <span class="label-long" data-pill-label>Your profile</span><span class="profile-pill__n" data-pill-count></span>
            </button>
            <button class="icon-btn" data-open="account" data-account-btn aria-label="Account">${ICON.user}</button>
            <a class="icon-btn" href="cart.html" aria-label="Cart">${ICON.bag}<span class="badge-count" data-bag-count hidden></span></a>
          </span>
        </div>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} Incognito · new shopper view</span><button class="link-btn" data-incog="off">Turn off</button></div>
      <nav class="nav us-nav" aria-label="Main" data-nav></nav>
    </header>
    <dialog class="sheet" id="dlg-account" aria-labelledby="dlg-account-t">
      <div class="sheet__head"><h2 id="dlg-account-t">Create your KIKO account</h2><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <div class="sheet__body" data-account-body></div>
    </dialog>
    <dialog class="sheet" id="dlg-profile" aria-labelledby="dlg-profile-t">
      <div class="sheet__head"><h2 id="dlg-profile-t">Your profile</h2><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <div class="sheet__body" data-profile-body></div>
    </dialog>
    <dialog class="sheet sheet--left" id="dlg-menu" aria-label="Menu">
      <div class="sheet__head"><h2>Menu</h2><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <div class="sheet__body"><div class="menu-list" data-menu></div></div>
    </dialog>`;
  }

  function footer() {
    return `<footer class="site-footer us-footer"><div class="wrap us-footer__grid">
      <div class="us-footer__news">
        <h3 class="us-footer__title"><b>Be the first to</b> get updates on news, events and promotions!</h3>
        <div class="us-footer__email" aria-disabled="true"><span>Email</span><span class="us-footer__go" aria-hidden="true">${ICON.spark}</span></div>
        <p class="us-footer__note">Newsletter sign-up is turned off in this demo.</p>
      </div>
      <div><h3>About</h3><ul><li>Our Brand</li><li>KIKO Respects Animals</li><li>Governance</li><li>Join KIKO</li><li>Ingredients Glossary</li><li>Tutorial Library</li></ul></div>
      <div><h3>Help</h3><ul><li>Support &amp; FAQ</li><li>Track your order</li><li>Request a return</li><li>Privacy Policy</li><li>Terms and Conditions</li><li>Find the nearest KIKO Store</li></ul></div>
      <div class="us-footer__base"><span>Product names, images and prices: KIKO MILANO (us.kikocosmetics.com). Concept demo by Poltio; shade-match reviews are simulated.</span>
        <img src="https://us.kikocosmetics.com/cdn/shop/files/Logo.png?v=1780326107&width=324" alt="KIKO MILANO" width="140" height="46"></div>
    </div></footer>`;
  }

  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const a = State.getAnswers();
    const inc = State.isIncognito();
    const acc = State.getAccount();
    body.innerHTML = (acc
      ? `<p class="acct-row"><b>Hi, ${esc(acc.name)}.</b> Your profile is saved to your KIKO account.</p>`
      : `<div class="acct-row acct-row--cta"><span><b>Save this profile</b><small>Create a KIKO account and it follows you to any device and store.</small></span><button class="btn" data-open="account">Create account</button></div>`) +
      `<label class="incog-toggle">
        <span><b>${ICON.mask} Incognito</b><small>${inc ? 'On. This is a throwaway profile. Turn it off to get yours back.' : 'See the store as a brand-new shopper. Your profile is kept.'}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <p class="q__sub" style="margin:0 0 6px">Every question, filter and search adds to your profile, and the whole store adapts. Change anything, any time.</p>` +
      groups(a).map(([title, qs]) => `<h3 class="profile-group">${esc(title)}</h3>` + qs.map(q => {
        const ans = q.answers.find(x => x.key === a[q.key]);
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

  /* Account: the profile, picks and bag are what the shopper keeps by signing up. */
  function renderAccount() {
    const body = document.querySelector('[data-account-body]');
    const a = State.getAnswers();
    const n = Object.keys(a).length;
    const bag = State.getCart().reduce((s, x) => s + x.qty, 0);
    const keep = [
      n ? `Your beauty profile: <b>${n} answer${n === 1 ? '' : 's'}</b>` : 'Your beauty profile, as it grows',
      a.depth ? `Your shade matches for <b>${esc(C().questions.find(q => q.key === 'depth').answers.find(x => x.key === a.depth).title.toLowerCase())}</b> skin` : 'Your shade, once we know your tone',
      bag ? `<b>${bag} item${bag === 1 ? '' : 's'}</b> in your cart` : 'Your picks and your cart',
    ];
    body.innerHTML = `<p class="acct__lede">Keep everything KIKO has picked for you. Your profile follows you to any device and to our stores, and every visit starts where you left off.</p>
      <ul class="acct__keep">${keep.map(k => `<li>${ICON.check}<span>${k}</span></li>`).join('')}</ul>
      <form class="acct__form" data-account-form>
        <label>First name<input name="first" autocomplete="given-name" required maxlength="40"></label>
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <button class="btn btn--block">Create account</button>
        <p class="acct__note">Concept demo: nothing is sent. Only your first name is kept, on this device, so the store can greet you.</p>
      </form>`;
    body.querySelector('[data-account-form]').addEventListener('submit', e => {
      e.preventDefault();
      const name = e.target.first.value;
      if (!State.createAccount(name)) return;
      document.getElementById('dlg-account').close();
      Ui.toast(`Welcome, ${esc(State.getAccount().name)}. Your picks and profile are saved.`);
    });
  }

  /* "About you" (store-wide) then one group per visible category. */
  function groups(a) {
    const byKey = k => C().questions.find(q => q.key === k);
    // Show every group the pill counts: visible categories plus any hidden category or question that holds an answer.
    const about = C().questions.filter(q => q.scope === 'store' && (Profile.onboardingQuestions(a).includes(q) || a[q.key]));
    const nav = Profile.navCategories(a, State.getShowAll());
    const cats = C().categories.filter(c => nav.includes(c) || c.questions.some(k => a[k]));
    return [['About you', about], ...cats.map(c => [c.plural, c.questions.map(byKey)])];
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? 'Incognito on · you’re a new shopper' : 'Welcome back · your profile is restored');
  }

  function update() {
    const inc = State.isIncognito();
    const n0 = answeredCount();
    document.querySelectorAll('[data-pill-count]').forEach(el => { el.textContent = n0; });
    const acc = State.getAccount();
    document.querySelectorAll('[data-pill-label]').forEach(el => { el.textContent = acc ? `Hi, ${acc.name}` : 'Your profile'; });
    document.querySelectorAll('[data-account-btn]').forEach(el => { el.dataset.open = acc ? 'profile' : 'account'; el.setAttribute('aria-label', acc ? `Account: ${acc.name}` : 'Create account'); });
    if (lastCount !== null && n0 > lastCount) document.querySelectorAll('.profile-pill').forEach(el => {
      el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
    });
    lastCount = n0;
    document.querySelectorAll('[data-nav]').forEach(el => { el.innerHTML = navLinks(); });
    document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = navLinks() .replace(/<a /g, '<a class="menu-link" '); });
    document.querySelectorAll('.profile-pill').forEach(el => el.classList.toggle('is-incog', inc));
    document.querySelectorAll('[data-incog-bar]').forEach(el => { el.hidden = !inc; });
    const n = State.getCart().reduce((s, x) => s + x.qty, 0);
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
        if (open.dataset.open === 'account') { renderAccount(); const pd = document.getElementById('dlg-profile'); if (pd.open) pd.close(); }
        d.showModal();
      }
      if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
      if (e.target.closest('[data-incog="off"]')) setIncognito(false);
      if (e.target.tagName === 'DIALOG') e.target.close(); // backdrop click
    });
    // The search box is the AI search: free text opens the Ask KIKO conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); if (!bar.querySelector('input').value.trim()) return; const i = bar.querySelector('input'); root.AskKiko.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskKiko.open('', 'drop'); });
    // Every product card's ADD TO CART, wherever the card is rendered (PLP, PDP pairs, home, Ask KIKO).
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-card-add]');
      if (!b) return;
      const p = Ui.byId(b.dataset.cardAdd), a = State.getAnswers(), sugg = Match.suggestShade(p, a);
      State.logEvent({ type: 'add', id: p.id, shade: b.dataset.shade, suggested: !!(sugg && sugg.code === b.dataset.shade), tier: Match.tier(p, a), from: page });
      State.addToCart(p.id, b.dataset.shade);
      Ui.toast(`Added · ${esc(p.name)} <a href="cart.html">View cart</a>`);
    });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (ex) root.AskKiko.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
