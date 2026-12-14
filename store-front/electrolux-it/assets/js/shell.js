/* Demo bar, electrolux.it header, category nav, profile sheet, menu, footer, language switch. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const T = root.T;
  const C = () => root.CATALOG;

  const WHERE = {
    onboarding: T('from the home page questions', 'dalle domande in home page'), home: T('from the home page', 'dalla home page'),
    search: T('from Ask Electrolux', 'da Chiedi a Electrolux'), pdp: T('from a product page', 'da una scheda prodotto'), profile: T('from your profile', 'dal tuo profilo'),
  };
  let currentCat = null, currentQ = '', lastCount = null;

  function answeredCount() { return Object.keys(State.getAnswers()).length; }
  const catOf = k => C().categories.find(c => c.key === k);

  /* "from the Washing machines filters", "from the home page questions"... the latest place this answer was learned. */
  function source(key) {
    const e = State.getLog().filter(x => x.type === 'answer' && x.key === key).pop();
    if (!e) return '';
    const [where, cat] = String(e.where).split(':');
    if (where === 'plp') return T(`from the ${catOf(cat || 'washer') ? catOf(cat || 'washer').plural : ''} filters`, `dai filtri ${catOf(cat || 'washer') ? catOf(cat || 'washer').plural : ''}`);
    return WHERE[where] || '';
  }

  // electrolux.it's appliance menu. Entries with demo lists open them; the rest are shown for fidelity.
  const NAV = [
    { label: T('Washing machines', 'Lavatrici'), cat: 'washer', subs: [[T('All washing machines', 'Tutte le lavatrici'), 'washer'], [T('Front loading', 'Carica frontale'), 'washer', 'loader=front'], [T('Slim', 'Lavatrici slim'), 'washer', 'loader=slim'], [T('Top loading', 'Carica dall’alto'), 'washer', 'loader=top'], [T('Built-in', 'Da incasso'), 'washer', 'loader=builtin']] },
    { label: T('Washer-dryers', 'Lavasciuga'), cat: 'washerdryer' },
    { label: T('Tumble dryers', 'Asciugatrici'), cat: 'dryer' },
    { label: T('Dishwashers', 'Lavastoviglie'), cat: 'dishwasher', subs: [[T('All dishwashers', 'Tutte le lavastoviglie'), 'dishwasher'], [T('Built-in', 'Da incasso'), 'dishwasher', 'install=builtin'], [T('Freestanding', 'Libera installazione'), 'dishwasher', 'install=free']] },
    { label: T('Fridges', 'Freddo'), cat: 'fridge', subs: [[T('All fridges', 'Tutti i frigoriferi'), 'fridge'], [T('Fridge freezers', 'Frigocongelatori'), 'fridge', 'style=combi'], [T('Fridges', 'Frigoriferi'), 'fridge', 'style=fridge'], [T('Side by side', 'Side by side'), 'fridge', 'style=sbs']] },
    { label: T('Cooking', 'Cottura') },
    { label: T('Vacuum cleaners', 'Linea pulizia') },
    { label: T('Small appliances', 'Piccoli elettrodomestici') },
    { label: T('Air care', 'Trattamento aria') },
    { label: T('Offers of the month', 'Offerte del mese'), sale: true },
  ];
  function navCtx() {
    const a = State.getAnswers();
    return { live: Profile.navCategories(a, State.getShowAll()).map(c => c.key), d: State.isOnboarded() ? Profile.discover(a, State.getLog(), State.getShowAll()) : null };
  }
  const href = (cat, q) => `plp.html?cat=${cat}${q ? '&' + q : ''}`;
  const forYou = (d, cat, q) => d && d.cat === cat && !q ? ` <span class="for-you">${T('For you', 'Per te')}</span>` : '';
  /* Desktop: the category bar with drop-downs. */
  function navBar() {
    const { live, d } = navCtx();
    return NAV.map(n => {
      const subs = (n.subs || []).filter(([, c]) => live.includes(c));
      const main = n.cat && live.includes(n.cat) ? n.cat : null;
      if (!main) return `<span class="ex-nav__item nav-off${n.sale ? ' is-sale' : ''}" title="${T('Not in this demo', 'Non incluso nella demo')}"><span>${esc(n.label)}</span></span>`;
      const cur = n.cat === currentCat;
      return `<div class="ex-nav__item has-drop${cur ? ' is-current' : ''}"><a href="${href(main)}"${cur ? ' aria-current="page"' : ''}><span>${esc(n.label)}</span>${d && d.cat === n.cat ? '<i class="ex-nav__dot" aria-hidden="true"></i>' : ''}</a>
        ${subs.length ? `<div class="ex-drop">${subs.map(([l, c, q]) => `<a href="${href(c, q)}"${c === currentCat && (q || '') === currentQ ? ' aria-current="page"' : ''}>${esc(l)}${forYou(d, c, q)}</a>`).join('')}</div>` : ''}</div>`;
    }).join('');
  }
  /* Menu sheet: the same entries as a list. */
  function navList() {
    const { live, d } = navCtx();
    return NAV.map(n => {
      const subs = (n.subs || (n.cat ? [[n.label, n.cat]] : [])).filter(([, c]) => live.includes(c));
      if (!subs.length) return `<span class="nav-off menu-link">${esc(n.label)}</span>`;
      return `<div class="menu-group"><b>${esc(n.label)}</b>${subs.map(([l, c, q]) => `<a class="menu-link" href="${href(c, q)}">${esc(l)}${forYou(d, c, q)}</a>`).join('')}</div>`;
    }).join('');
  }

  /* The Electrolux wordmark, as electrolux.it draws it. */
  const LOGO = `<svg class="ex-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 218 50" role="img" aria-label="Electrolux"><path fill="currentColor" d="M0 49.993h49.98V0H0v49.993zM32.035 3.818c8.834 2.896 15.218 11.273 15.242 21.169.024 9.735-6.231 18.092-15.242 21.18V3.818zm-7.053-1.133c1.596 0 3.296.213 4.712.495 0 11.326-10.952 20.647-22.255 20.647l-4.726-.007c.775-11.61 10.38-21.135 22.269-21.135zm-17.539 23.5c11.301 0 22.249 9.311 22.249 20.626-1.414.289-3.199.504-4.71.504-11.893-.016-21.823-9.57-22.272-21.13h4.733zm59.268 3.204v-3.151h10.4v-4.017H66.709v-5.849h11.065v-4.008H62.452v16.843c0 4.258 1.813 7.17 6.069 7.768.085.021.169.037.247.039h.077c.436.049.881.081 1.348.081h7.876v-4.003h-7.841c-1.353 0-3.517-.668-3.517-3.703zm14.383 7.712h4.259V12.358h-4.259v24.743zm16.762-18.457c-5.383 0-9.412 3.709-9.412 9.484v.143c0 5.634 3.886 9.271 9.519 9.271 2.709 0 5.24-.748 7.557-3.21l-2.567-2.495c-1.355 1.355-2.674 2.068-4.848 2.068-3.173 0-5.276-1.854-5.419-4.707h13.974c.071-.713.071-1.497.071-1.497.002-5.028-3.528-9.057-8.875-9.057zm-5.062 7.559c.178-2.176 2.389-3.923 5.062-3.923 2.495 0 4.527 1.783 4.527 3.923h-9.589zm25.906-3.744c1.925 0 3.352.714 4.563 1.961l2.638-2.746c-2.068-2.211-4.527-3.102-7.201-3.102-5.419 0-9.768 4.029-9.768 9.52s4.349 9.521 9.768 9.521c2.674 0 5.134-.891 7.201-3.102l-2.638-2.746c-1.211 1.248-2.638 1.961-4.563 1.961-3.138 0-5.526-2.39-5.526-5.634s2.388-5.633 5.526-5.633zm14.111 6.937h-.005v-6.317h3.873v-3.87h-3.868v-6.85h-4.259v17.288l.012-.001c.122 4.02 1.948 6.758 6.057 7.335.085.021.169.037.247.038h.077c.436.049.881.082 1.348.082h.451l.015-4.003h-.431c-1.353 0-3.517-.667-3.517-3.702zm11.676-7.526v-2.66h-4.224v17.891h4.224v-9.408c0-2.946 1.881-4.793 4.826-4.793.674 0 1.278.07 1.775.178v-4.117a9.118 9.118 0 0 0-1.277-.107c-2.556.001-4.472 1.173-5.324 3.016zm17.015-3.193c-5.431 0-9.762 4.116-9.762 9.478 0 5.359 4.331 9.478 9.762 9.478 5.393 0 9.76-4.119 9.76-9.478-.001-5.361-4.367-9.478-9.76-9.478zm0 15.087c-3.159 0-5.536-2.451-5.536-5.609 0-3.16 2.377-5.609 5.536-5.609 3.124 0 5.536 2.449 5.536 5.609-.001 3.159-2.412 5.609-5.536 5.609zm12.378 3.337h4.261V12.358h-4.261v24.743zm19.622-7.491c0 2.839-1.668 4.048-3.905 4.048-2.236 0-3.903-1.209-3.903-4.01V19.21h-4.295v10.792c0 5.112 3.726 7.561 8.163 7.561 4.472 0 8.233-2.485 8.233-7.668V19.21h-4.293v10.4zm20.408 1.77l-2.686-3.757 3.326-4.532 2.848-3.881h-4.649l-3.87 5.36-3.904-5.36h-4.613l2.645 3.619 3.53 4.829-3.7 5.153-3.079 4.29h4.578l4.542-6.319 4.544 6.319h4.579l-4.091-5.721z"/></svg>`;

  const USP = [T('Peace of mind included', 'Tranquillità inclusa nel prezzo'), T('Guaranteed installation', 'Installazione garantita'), T('Free delivery', 'Consegna gratuita'), T('Free returns within 20 days', 'Reso gratuito entro 20 giorni')];
  const USP_ICON = [ICON.shield, ICON.tool, ICON.truck, ICON.return];
  function langSwitch() {
    const L = root.I18n.lang;
    return `<span class="ex-lang" role="group" aria-label="${T('Language', 'Lingua')}">${ICON.globe}<button type="button" data-lang="it" aria-pressed="${L === 'it'}">IT</button><button type="button" data-lang="en" aria-pressed="${L === 'en'}">EN</button></span>`;
  }
  function header() {
    const mobile = root.matchMedia('(max-width: 759px)').matches;
    return `<div class="demo-bar">${T('Poltio concept demo built with electrolux.it listings. Not the official store; checkout is off.', 'Demo concettuale Poltio realizzata con i prodotti di electrolux.it. Non è lo store ufficiale; il checkout è disattivato.')}</div>
    <div class="ex-promo">${T('Find the perfect Christmas gift and make the most of our offers.', 'Trova il regalo perfetto per Natale e approfitta delle nostre offerte.')} <u class="nav-off">${T('Discover them', 'Scoprile qui')}</u></div>
    <div class="ex-usp"><div class="wrap ex-usp__row">
      <ul>${USP.map((u, i) => `<li>${USP_ICON[i]}<span>${esc(u)}</span></li>`).join('')}</ul>
      <span class="ex-usp__right">${langSwitch()}<span class="nav-off hide-mobile">${ICON.pin} ${T('Find a retailer', 'Trova un rivenditore')}</span><span class="nav-off hide-mobile">${ICON.user} ${T('Log in', 'Accedi')}</span></span>
    </div></div>
    <header class="site-header ex-header">
      <div class="wrap site-header__bar">
        <div class="site-header__left">
          <button class="icon-btn" data-open="menu" aria-label="${T('Menu', 'Menu')}">${ICON.menu}</button>
          <button class="ex-link hide-mobile" data-open="menu">${T('Appliances', 'Elettrodomestici')}</button>
          <span class="ex-link nav-off hide-mobile" title="${T('Not in this demo', 'Non incluso nella demo')}">${T('Spare parts & accessories', 'Shop Ricambi e accessori')}</span>
          <span class="ex-link nav-off hide-mobile is-wide" title="${T('Not in this demo', 'Non incluso nella demo')}">${T('Promotions', 'Promozioni')}</span>
        </div>
        <a class="logo" href="index.html" aria-label="${T('Electrolux, demo home', 'Electrolux, home della demo')}">${LOGO}</a>
        <div class="site-header__right">
          <span class="ex-link nav-off hide-mobile is-wide" title="${T('Not in this demo', 'Non incluso nella demo')}">${T('Explore', 'Esplora')}</span>
          <span class="ex-link nav-off hide-mobile is-wide" title="${T('Not in this demo', 'Non incluso nella demo')}">${T('Electrolux support', 'Supporto Electrolux')}</span>
          <button class="profile-pill" data-open="profile" aria-label="${T('What we know about you', 'Cosa sappiamo di te')}">
            ${ICON.user}<span class="label-long">${T('Your profile', 'Il tuo profilo')}</span><span class="pill-count" data-pill-count></span>
          </button>
          <a class="ex-cart" href="cart.html" aria-label="${T('Cart', 'Carrello')}">${ICON.bag}<i class="ex-cart__n" data-bag-dot hidden><span data-bag-n>0</span></i></a>
        </div>
      </div>
      <div class="wrap ex-searchrow">
        <form class="ak-bar" data-ak-form role="search" autocomplete="off">
          <span class="ak-bar__badge">${ICON.spark}AI</span>
          <label class="visually-hidden" for="ak-bar-input">${T('Ask Electrolux: what are you looking for?', 'Chiedi a Electrolux: cosa stai cercando?')}</label>
          <input id="ak-bar-input" placeholder="${mobile ? T('Search or ask Electrolux…', 'Cerca o chiedi a Electrolux…') : T('Search or ask: “a quiet 9 kg washer for a family of 4”', 'Cerca o chiedi: “lavatrice 9 kg silenziosa per una famiglia di 4”')}">
          <button class="ak-bar__go" aria-label="${T('Ask', 'Chiedi')}">${ICON.search}</button>
        </form>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} ${T('Incognito: new-customer view', 'Incognito: vista nuovo cliente')}</span><button class="link-btn" data-incog="off">${T('Turn off', 'Disattiva')}</button></div>
      <nav class="ex-nav" aria-label="${T('Appliances', 'Elettrodomestici')}"><div class="wrap ex-nav__row" data-nav></div></nav>
    </header>
    <dialog class="sheet" id="dlg-profile" aria-labelledby="dlg-profile-t">
      <div class="sheet__head"><h2 id="dlg-profile-t">${T('What we know about you', 'Cosa sappiamo di te')}</h2><button class="icon-btn" data-close aria-label="${T('Close', 'Chiudi')}">${ICON.close}</button></div>
      <div class="sheet__body" data-profile-body></div>
    </dialog>
    <dialog class="sheet sheet--left" id="dlg-menu" aria-label="${T('Menu', 'Menu')}">
      <div class="sheet__head"><h2>${T('Appliances', 'Elettrodomestici')}</h2><button class="icon-btn" data-close aria-label="${T('Close', 'Chiudi')}">${ICON.close}</button></div>
      <div class="sheet__body"><div class="menu-list" data-menu></div><div class="menu-lang">${langSwitch()}</div></div>
    </dialog>`;
  }

  function footer() {
    const col = (t, items) => `<div><h3>${t}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    return `<footer class="site-footer ex-footer"><div class="wrap ex-footer__grid">
      <div class="ex-footer__contact"><h3>${T('Contact and support', 'Contatti e Supporto')}</h3><ul><li>${T('Contact us', 'Contattaci')}</li><li>${T('Sign up for our newsletter', 'Iscriviti alla nostra newsletter')}</li><li>Facebook · Instagram · YouTube</li></ul></div>
      ${col(T('Service and repairs', 'Assistenza e Riparazioni'), [T('Register your product', 'Registra il tuo prodotto'), T('Download catalogues', 'Scarica i cataloghi'), T('Warranty and protection plans', 'Garanzia e Programmi di Protezione'), T('Spare parts and accessories', 'Ricambi e accessori'), T('FAQ', 'Domande più frequenti'), T('Find a service centre', 'Trova un Centro Assistenza')])}
      ${col('About Electrolux', ['Electrolux Group', T('Press and news', 'Stampa e notizie'), T('Investor information', 'Informazioni finanziarie'), T('Careers', 'Opportunità di carriera'), 'Better Living Program'])}
      ${col(T('Discover', 'Scopri'), [T('PerfectCare dryers', 'Asciugatrici PerfectCare'), T('Steam ovens', 'Forni a Vapore'), 'Twintech® Total No Frost', T('Connectivity', 'Connettività'), T('Built to last', 'Dura nel tempo'), T('Electrolux showroom, Assago', 'Showroom Electrolux Assago')])}
      <div class="ex-footer__base">${LOGO}<p>${T('Poltio concept demo. Logo, product names, photos, model codes, ratings and prices from electrolux.it, December 2026. “Owners like you” data is simulated; checkout is off.', 'Demo concettuale Poltio. Logo, nomi dei prodotti, foto, codici, valutazioni e prezzi da electrolux.it, dicembre 2026. I dati “Proprietari come te” sono simulati; il checkout è disattivato.')}</p></div>
    </div></footer>`;
  }

  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const a = State.getAnswers();
    const inc = State.isIncognito();
    body.innerHTML = `<label class="incog-toggle">
        <span><b>${ICON.mask} Incognito</b><small>${inc ? T('On. This is a throwaway profile; turn it off to get yours back.', 'Attivo. È un profilo temporaneo; disattivalo per ritrovare il tuo.') : T('See the store as a brand-new customer. Your profile is kept.', 'Guarda lo store come un nuovo cliente. Il tuo profilo resta salvato.')}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <p class="q__sub" style="margin:0 0 6px">${T('Every question, filter and Ask Electrolux search lands here; menus, picks, filters and matches all follow it. Change anything, any time.', 'Ogni domanda, filtro e ricerca in Chiedi a Electrolux finisce qui; menu, consigli, filtri e corrispondenze lo seguono. Puoi cambiare tutto, quando vuoi.')}</p>` +
      groups().map(([title, qs]) => `<h3 class="profile-group">${esc(title)}</h3>` + qs.map(q => {
        const titles = Match.values(a, q.key).map(v => (q.answers.find(x => x.key === v) || {}).title).filter(Boolean);
        const ans = titles.length ? { title: titles.join(', ') } : null;
        const src = ans ? source(q.key) : '';
        return `<div class="profile-row" data-row="${q.key}">
          <div class="profile-row__top">
            <div><div class="eyebrow">${esc(q.short)}</div><div class="profile-row__value${ans ? '' : ' is-empty'}">${ans ? esc(ans.title) : T('Not answered', 'Nessuna risposta')}${src ? ` <small class="profile-row__src">${esc(src)}</small>` : ''}</div></div>
            <div class="profile-row__actions"><button class="link-btn" data-edit="${q.key}">${ans ? T('Change', 'Modifica') : T('Answer', 'Rispondi')}</button>${ans ? `<button class="link-btn" data-clear="${q.key}">${T('Clear', 'Cancella')}</button>` : ''}</div>
          </div><div data-edit-slot></div></div>`;
      }).join('')).join('') +
      `<div style="margin-top:20px;display:grid;gap:10px"><a class="btn btn--accent btn--block" href="index.html">${T('See my store', 'Vedi il mio store')}</a><button class="btn btn--ghost btn--block" data-reset>${T('Start over', 'Ricomincia')}</button></div>`;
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
    return [[T('Your home', 'La tua casa'), C().questions.filter(q => q.scope === 'store')], [T('Your preferences', 'Le tue preferenze'), ['loader', 'install', 'style', 'series'].map(byKey)]];
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? T('Incognito is on: you’re a new customer now', 'Incognito attivo: ora sei un nuovo cliente') : T('Welcome back, your profile is restored', 'Bentornato, il tuo profilo è ripristinato'));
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
      const lang = e.target.closest('[data-lang]');
      if (lang && lang.dataset.lang !== root.I18n.lang) root.I18n.set(lang.dataset.lang);
      if (e.target.tagName === 'DIALOG') e.target.close(); // backdrop click
    });
    // The search box is the AI search: free text opens the Ask Electrolux conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); const i = bar.querySelector('input'); root.AskElx.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskElx.open('', 'drop'); });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (ex) root.AskElx.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
