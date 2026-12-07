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
    if (where === 'plp') return `from ${catOf(cat || 'blinds') ? catOf(cat || 'blinds').plural : ''} filters`;
    return WHERE[where] || '';
  }

  // Tuiss top nav: live categories link to demo PLPs; the rest of their menu is shown for fidelity.
  const NAV = [['Blinds', 'blinds'], ['Shutters', 'shutters'], ['Curtains', 'curtains'], ['Outdoor', 'outdoor'], ['No Drill Blinds', 'blinds', 'install=nodrill'], ['Samples'], ['Measuring'], ['Help']];
  function navLinks(cls) {
    const a = State.getAnswers();
    const live = Profile.navCategories(a, State.getShowAll()).map(c => c.key);
    const d = State.isOnboarded() ? Profile.discover(a, State.getLog(), State.getShowAll()) : null;
    return NAV.filter(([, cat]) => !cat || live.includes(cat)).map(([label, cat, q]) => cat
      ? `<a href="plp.html?cat=${cat}${q ? '&' + q : ''}"${cat === currentCat && !q ? ' aria-current="page"' : ''}${cls ? ` class="${cls}"` : ''}>${esc(label)}${d && d.cat === cat && !q ? ' <span class="for-you">For you</span>' : ''}</a>`
      : `<span class="nav-off${cls ? ' ' + cls : ''}" title="Not part of this demo">${esc(label)}</span>`).join('');
  }

  const LOGO = `<span class="t-logo"><b>Tuiss</b><sup>™</sup><small>Blinds Online, Beautifully Simple.</small></span>`;
  function header(page) {
    const trust = ['SureSize Measuring Guarantee', '20 years selling blinds online', 'Award Winning Service', 'Free delivery over $499'];
    return `<div class="demo-bar">Poltio concept demo · built with Tuiss Blinds Online products · not the Tuiss store, checkout is off</div>
    <div class="trust" aria-label="Why Tuiss"><div class="wrap trust__row">${trust.map(t => `<span>${ICON.check}${esc(t)}</span>`).join('')}</div></div>
    <header class="site-header t-header">
      <div class="wrap site-header__bar">
        <div class="site-header__left">
          <button class="icon-btn hide-desktop" data-open="menu" aria-label="Menu">${ICON.menu}</button>
          <a class="logo" href="index.html" aria-label="Tuiss, demo home">${LOGO}</a>
        </div>
        <form class="ak-bar" data-ak-form role="search" autocomplete="off">
          <span class="ak-bar__badge">${ICON.spark}AI</span>
          <label class="visually-hidden" for="ak-bar-input">Ask Tuiss: describe your window</label>
          <input id="ak-bar-input" placeholder="${root.matchMedia('(max-width: 759px)').matches ? 'Ask Tuiss anything…' : 'Ask Tuiss: “blockout for a kids room, no drilling”'}">
          <button class="ak-bar__go" aria-label="Ask">${ICON.search}</button>
        </form>
        <div class="site-header__right">
          <span class="t-phone hide-mobile">1300 761 179</span>
          <button class="profile-pill" data-open="profile" aria-label="What we know about you">
            <span class="dot"></span><span class="label-long">About you ·</span><span data-pill-count></span>
          </button>
          <a class="icon-btn" href="cart.html" aria-label="Bag">${ICON.bag}<span class="badge-count" data-bag-count hidden></span></a>
        </div>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} Incognito · new shopper view</span><button class="link-btn" data-incog="off">Turn off</button></div>
      <nav class="nav t-nav" aria-label="Main" data-nav></nav>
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
    return `<footer class="site-footer t-footer"><div class="wrap t-footer__grid">
      <div class="t-footer__cs"><h3>Customer Service</h3><p class="t-footer__phone">1300 761 179</p><p>Mon to Fri, 8:00am to 4:00pm</p></div>
      ${col('All About Us', ['About Tuiss', 'Reviews', 'Showroom', 'Careers'])}
      ${col('Useful Info', ['Delivery', 'Returns', 'SureSize Guarantee', 'Order Tracking', 'Measuring Guides', 'Fitting Guides'])}
      ${col('Helpful Guides', ['Bathroom', 'Bedroom', "Children's", 'Kitchen', 'Living Room', 'Home Office', 'Energy Saving'])}
      <div class="t-footer__base"><span>Product names, links and prices: Tuiss Blinds Online (blindsonline.com.au). Concept demo by Poltio; product art is drawn, fit reviews are simulated, instant prices are demo estimates.</span>${LOGO}</div>
    </div></footer>`;
  }

  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const a = State.getAnswers();
    const inc = State.isIncognito();
    body.innerHTML = `<label class="incog-toggle">
        <span><b>${ICON.mask} Incognito</b><small>${inc ? 'On. This is a throwaway profile. Turn it off to get yours back.' : 'See the store as a brand-new shopper. Your profile is kept.'}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <p class="q__sub" style="margin:0 0 6px">Every question, filter and Ask Tuiss search adds to this, and the whole store adapts: menus, your window plan, filters and matches. Change anything, any time.</p>` +
      groups(a).map(([title, qs]) => `<h3 class="profile-group">${esc(title)}</h3>` + qs.map(q => {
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

  /* "About you" (store-wide) then one group per visible category. */
  function groups(a) {
    const byKey = k => C().questions.find(q => q.key === k);
    const about = C().questions.filter(q => q.scope === 'store');
    const style = ['colour', 'pattern', 'light', 'operation'].map(byKey);
    return [['Your windows', about], ['Style you like', style]];
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? 'Incognito on · you’re a new shopper' : 'Welcome back · your profile is restored');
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
    document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = navLinks() .replace(/<a /g, '<a class="menu-link" '); });
    document.querySelectorAll('.profile-pill').forEach(el => el.classList.toggle('is-incog', inc));
    document.querySelectorAll('[data-incog-bar]').forEach(el => { el.hidden = !inc; });
    const n = State.getCart().length;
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
    // The search box is the AI search: free text opens the Ask Tuiss conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); const i = bar.querySelector('input'); root.AskTuiss.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskTuiss.open('', 'drop'); });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (ex) root.AskTuiss.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
