/* Demo bar, rossignol.com header, the left menu drawer (with Poltio's Personal Shopper entry), profile sheet, footer,
   language switch. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const C = () => root.CATALOG;

  const WHERE = {
    onboarding: T('from the home page questions', 'dalle domande in home page'), home: T('from the home page', 'dalla home page'),
    search: T('from Ask Rossignol', 'da Chiedi a Rossignol'), pdp: T('from a product page', 'da una pagina prodotto'),
    profile: T('from your profile', 'dal tuo profilo'), link: T('from the menu', 'dal menu'),
  };
  let currentCat = null, currentQ = '', lastCount = null, menuSec = 'shopper';

  function answeredCount() { return State.answerCount(); }
  const catOf = k => C().categories.find(c => c.key === k);

  /* "from the Skis filters", "from the home page questions"... the latest place this answer was learned. */
  function source(key, cat) {
    const e = State.getLog().filter(x => x.type === 'answer' && x.key === key && (Match.SHARED.includes(key) || (x.cat || '*') === (cat || '*'))).pop();
    if (!e) return '';
    const [where, fromCat] = String(e.where).split(':');
    if (where === 'plp') return catOf(fromCat) ? T(`from the ${catOf(fromCat).plural} filters`, `dai filtri ${catOf(fromCat).plural}`) : T('from the filters', 'dai filtri');
    return WHERE[where] || '';
  }

  /* rossignol.com's menu drawer, column by column. Sub-links: [label, category, preset]. Entries with demo lists open
     them; the rest are shown for fidelity. "Personal Shopper" is Poltio's own entry, first and highlighted. */
  const IMG = 'https://www.rossignol.com/on/demandware.static/-/Library-Sites-ross-shared-library/default/';
  const LS = id => `https://mediastorage.livestory.io/rossignol/posts/orig/${id}.jpg?width=750&format=pjpg&auto=webp&quality=85`;
  const FEAT = {
    moschino: [IMG + 'dw5b75ed78/MOSCHINO_X_ROSSIGNOL_gift_guide_mobile.png', T('Rossignol x Moschino collection', 'Collezione Rossignol X Moschino'), 'plp.html?cat=ski'],
    milan: [IMG + 'dwfff15686/flyout_gift_ideas_1_mobile.png', T('Rossignol x AC Milan collection', 'Collezione Rossignol x AC Milan'), 'plp.html?cat=jacket&who=kids'],
    hero: [LS('6b119489ee8e9b60629bff06'), T('The Hero collection', 'La collezione Hero'), 'plp.html?cat=ski&terrain=race'],
    nordic: [LS('6b119489b938647975faeb97'), T('Nordic: the new X-IUM', 'Sci di fondo: i nuovi X-IUM'), 'plp.html?cat=nordic'],
  };
  const g = (title, subs) => ({ title, subs });
  const ADULT = who => [
    g(T('Clothing', 'Abbigliamento'), [[T('All jackets', 'Tutte le giacche'), 'jacket', 'who=' + who], [T('All pants', 'Tutti i pantaloni'), 'pants', 'who=' + who], [T('Base and mid layers', 'Strati base e strati intermedi'), 'midlayer', 'who=' + who]]),
    g(T('Shoes', 'Scarpe'), [['Trail Running', 'shoes', `who=${who}&activity=trail`], ['Trekking', 'shoes', `who=${who}&activity=hike`], [T('Sneakers', 'Sneaker'), 'shoes', `who=${who}&activity=sneaker`], [T('Après-ski', 'Doposci'), 'shoes', `who=${who}&activity=apres`], [T('Boots', 'Stivaletti e scarponcini'), 'shoes', `who=${who}&activity=boots`]]),
    g(T('Accessories', 'Accessori'), [[T('Gloves', 'Guanti'), 'gloves', 'who=' + who], [T('Hats and beanies', 'Cappelli e berretti'), 'hats', 'who=' + who], [T('Bags and backpacks', 'Borse, zaini e borse da viaggio'), 'bags']]),
    g(T('Equipment', 'Attrezzatura'), [[T('Alpine skis', 'Sci alpino'), 'ski', 'who=' + who], [T('Ski boots', 'Scarponi da sci'), 'skiboot', 'who=' + who], [T('Cross-country skiing', 'Sci di fondo'), 'nordic'], ['Snowboard', 'snowboard', 'who=' + who], [T('Helmets and protection', 'Caschi e protezioni'), 'helmet'], [T('Goggles and lenses', 'Maschere e lenti'), 'goggle'], [T('Bikes', 'Bici'), 'bike']]),
  ];
  const NAV = [
    { key: 'shopper', poltio: true, label: 'Personal Shopper', feat: 'poltio', groups: [
      g(T('Equipment, in a few questions', 'Attrezzatura, in poche domande'), [[T('Find your skis', 'Trova i tuoi sci'), 'ski', 'ask'], [T('Find your ski boots', 'Trova i tuoi scarponi'), 'skiboot', 'ask'], [T('Find your helmet', 'Trova il tuo casco'), 'helmet', 'ask'], [T('Find your goggles', 'Trova la tua maschera'), 'goggle', 'ask'], [T('Find your snowboard', 'Trova la tua tavola'), 'snowboard', 'ask'], [T('Find your cross-country skis', 'Trova i tuoi sci di fondo'), 'nordic', 'ask']]),
      g(T('Clothing, shoes and bikes', 'Abbigliamento, scarpe e bici'), [[T('Find your jacket', 'Trova la tua giacca'), 'jacket', 'ask'], [T('Find your ski pants', 'Trova i tuoi pantaloni'), 'pants', 'ask'], [T('Find your shoes', 'Trova le tue scarpe'), 'shoes', 'ask'], [T('Find your bike', 'Trova la tua bici'), 'bike', 'ask']]),
    ] },
    { key: 'gift', label: T('Gift ideas', 'Idee regalo'), feat: ['moschino', 'milan'], groups: [g('', [[T('For him', 'Per lui'), 'jacket', 'who=men'], [T('For her', 'Per lei'), 'midlayer', 'who=women'], [T('For kids', 'Per bambini'), 'jacket', 'who=kids'], [T('Equipment', 'Attrezzatura'), 'goggle'], [T('Shop all', 'Acquista tutto'), 'hats']])] },
    { key: 'men', label: T('Men', 'Uomo'), feat: ['hero', 'moschino'], groups: ADULT('men') },
    { key: 'women', label: T('Women', 'Donna'), feat: ['moschino', 'nordic'], groups: ADULT('women') },
    { key: 'kids', label: T('Kids', 'Bambini'), feat: ['milan', 'hero'], groups: [
      g(T('Clothing', 'Abbigliamento'), [[T('Ski jackets', 'Giacche da sci'), 'jacket', 'who=kids'], [T('Ski pants', 'Pantaloni da sci'), 'pants', 'who=kids']]),
      g(T('Accessories', 'Accessori'), [[T('Gloves', 'Guanti'), 'gloves', 'who=kids'], [T('Hats and beanies', 'Cappelli e berretti'), 'hats', 'who=kids']]),
      g(T('Equipment', 'Attrezzatura'), [[T('Skis', 'Sci'), 'ski', 'who=kids'], [T('Ski boots', 'Scarponi'), 'skiboot', 'who=kids'], [T('Cross-country skis', 'Sci di fondo'), 'nordic', 'who=kids'], ['Snowboard', 'snowboard', 'who=kids'], [T('Helmets', 'Caschi'), 'helmet', 'who=kids'], [T('Goggles', 'Maschere'), 'goggle', 'who=kids'], [T('Bikes', 'Bici'), 'bike', 'btype=kids']]),
    ] },
    { key: 'sport', label: 'Sport', feat: ['hero', 'nordic'], groups: [
      g(T('Alpine skiing', 'Sci alpino'), [[T('Skis', 'Sci'), 'ski'], [T('Ski boots', 'Scarponi da sci'), 'skiboot'], [T('Helmets and protection', 'Caschi e protezioni'), 'helmet'], [T('Goggles and lenses', 'Maschere e lenti'), 'goggle'], [T('Bags and luggage', 'Zaini e valigie'), 'bags']]),
      g(T('Cross-country skiing', 'Sci di fondo'), [[T('Skis', 'Sci'), 'nordic'], [T('Boots', 'Scarponi'), 'nordicboot']]),
      g('Snowboard', [[T('Boards', 'Tavole'), 'snowboard'], [T('Bindings', 'Attacchi'), 'sbgear', 'sbtype=bind'], [T('Boots', 'Scarponi'), 'sbgear', 'sbtype=boots']]),
      g(T('Outdoor', 'Outdoor'), [['Trail running', 'shoes', 'activity=trail'], ['Trekking', 'shoes', 'activity=hike']]),
      g(T('Bikes', 'Bici'), [['E-bike', 'bike', 'btype=ebike'], ['All Mountain', 'bike', 'btype=trail'], ['Enduro & Downhill', 'bike', 'btype=enduro'], [T('Kids bikes', 'Bici per bambini'), 'bike', 'btype=kids']]),
    ] },
    { key: 'outlet', label: 'Outlet' },
    { key: 'about', label: 'About Rossignol' },
  ];
  const MORE = [T('Rental and second choice', 'Noleggio e Seconda Scelta'), T('Return request', 'Richiesta di reso'), 'Gift Card', 'Account', 'News'];

  function navCtx() {
    const a = State.getAnswers();
    return { live: Profile.navCategories(a).map(c => c.key), d: State.isOnboarded() ? Profile.discover(a, State.getLog()) : null };
  }
  const href = (cat, q) => (q === 'ask' ? `plp.html?cat=${cat}&ask=1` : `plp.html?cat=${cat}${q ? '&' + q : ''}`);
  const forYou = (d, cat, q) => (d && d.cat === cat && !q ? ` <span class="for-you">${T('For you', 'Per te')}</span>` : '');

  /* Column 3 of the Personal Shopper entry: the Poltio quiz (the widget's own cover) and, once known, the top pick. */
  function poltioFeat() {
    const a = State.getAnswers();
    const top = State.isOnboarded() ? (Profile.plan(a)[0] || {}).pick : null;
    const quiz = `<a class="ros-feat ros-feat--quiz" href="index.html?type=alpine&sub=ski">
      <span class="ros-feat__img"><img src="https://cdn.poltio.com/960x1280/content/gcp/1797205774.0127.jpg" alt="" loading="lazy"></span>
      <span class="ros-feat__tx"><small>${ICON.spark} Poltio</small><b>${T('The mountain is calling', 'La montagna chiama')}</b><span>${T('Your terrain. Your turns. Find your next pair of skis in 4 questions.', 'Il tuo terreno. Le tue curve. Trova i tuoi prossimi sci in 4 domande.')}</span></span></a>`;
    const pick = top ? `<a class="ros-feat ros-feat--pick" href="pdp.html?id=${encodeURIComponent(top.id)}">
      <span class="ros-feat__img ros-feat__img--prod">${Ui.art(top)}</span>
      <span class="ros-feat__tx"><small>${T('Picked for you', 'Scelto per te')}</small><b>${esc(top.name)}</b><span>${Ui.price(top.price)}</span></span></a>`
      : `<button type="button" class="ros-feat ros-feat--ask" data-ask-open>
      <span class="ros-feat__img"><img src="https://cdn.poltio.com/960x1280/content/gcp/1797205849.5106.jpg" alt="" loading="lazy"></span>
      <span class="ros-feat__tx"><small>${ICON.spark} ${T('New', 'Novità')}</small><b>${T('Ask Rossignol', 'Chiedi a Rossignol')}</b><span>${T('Describe what you need in your own words.', 'Descrivi ciò che cerchi con parole tue.')}</span></span></button>`;
    return quiz + pick;
  }

  function drawer() {
    const { live, d } = navCtx();
    const sec = NAV.find(n => n.key === menuSec) || NAV[0];
    const col1 = NAV.map(n => {
      const on = n.key === sec.key;
      if (!n.groups) return `<span class="ros-m1 nav-off" title="${T('Not in this demo', 'Non presente in questa demo')}">${esc(n.label)}</span>`;
      return `<button type="button" class="ros-m1${on ? ' is-on' : ''}${n.poltio ? ' ros-m1--poltio' : ''}" data-msec="${n.key}" aria-expanded="${on}">${n.poltio ? ICON.spark : ''}<span>${esc(n.label)}</span>${n.poltio ? `<i class="ros-m1__new">${T('New', 'Nuovo')}</i>` : ''}${ICON.chev}</button>`;
    }).join('') + `<div class="ros-m1-more">${MORE.map(x => `<span class="nav-off">${esc(x)}</span>`).join('')}${langSwitch()}</div>`;
    const col2 = (sec.poltio ? `<p class="ros-m2__lede">${T('Answer a few questions: every list, filter and product page in the store adapts to you. By Poltio.', 'Rispondi a poche domande: liste, filtri e pagine prodotto si adattano a te. Con Poltio.')}</p>` : '') +
      sec.groups.map(gr => {
        const subs = gr.subs.filter(([, c]) => live.includes(c));
        return `<div class="ros-m2__g">${gr.title ? `<b>${esc(gr.title)}</b>` : ''}${subs.map(([l, c, q]) => `<a href="${href(c, q)}"${c === currentCat && (q || '') === currentQ ? ' aria-current="page"' : ''}>${esc(l)}${forYou(d, c, q)}</a>`).join('')}</div>`;
      }).join('') +
      (sec.poltio ? `<div class="ros-m2__g ros-m2__acts"><button type="button" data-ask-open>${ICON.spark} ${T('Ask Rossignol', 'Chiedi a Rossignol')}</button><button type="button" data-open="profile">${ICON.user} ${T('What we know about you', 'Cosa sappiamo di te')}</button><a href="index.html?onboarding">${T('Start again as a new customer', 'Ricomincia come nuovo cliente')}</a></div>` : '');
    const col3 = sec.feat === 'poltio' ? poltioFeat() : (sec.feat || []).map(k => FEAT[k]).map(([img, t, h]) => `<a class="ros-feat" href="${h}"><span class="ros-feat__img"><img src="${img}" alt="" loading="lazy"></span><span class="ros-feat__tx"><b>${esc(t)}</b></span></a>`).join('');
    return `<nav class="ros-m1-col" aria-label="${T('Menu', 'Menu')}">${col1}</nav>
      <div class="ros-m2-col">${col2}</div>
      <div class="ros-m3-col"><p class="ros-m3__t">${sec.poltio ? T('For you', 'Per te') : T('Featured', 'In evidenza')}</p>${col3}</div>`;
  }

  function langSwitch() {
    const L = root.I18n.lang;
    return `<span class="ros-lang" role="group" aria-label="${T('Language', 'Lingua')}">${ICON.globe}<button type="button" data-lang="it" aria-pressed="${L === 'it'}">Italia | italiano</button><button type="button" data-lang="en" aria-pressed="${L === 'en'}">English</button></span>`;
  }
  const langMini = () => `<span class="ros-lang ros-lang--mini" role="group" aria-label="${T('Language', 'Lingua')}"><button type="button" data-lang="it" aria-pressed="${root.I18n.IT}">IT</button><button type="button" data-lang="en" aria-pressed="${!root.I18n.IT}">EN</button></span>`;

  const LOGO = '<img class="ros-logo" src="https://www.rossignol.com/on/demandware.static/Sites-ross-eu-Site/-/default/dw95813b82/images/logo.svg" alt="Rossignol" width="170" height="24">';

  function header() {
    const mobile = root.matchMedia('(max-width: 759px)').matches;
    return `<div class="demo-bar">${T('Poltio concept demo built with rossignol.com products. Not the official store; checkout is off.', 'Demo concettuale Poltio realizzata con i prodotti di rossignol.com. Non è il negozio ufficiale; pagamento disattivato.')}</div>
    <div class="ros-promo">${T('For your <b>GIFTS</b> order by 21/12, 11am, with express shipping!', 'Per i tuoi <b>REGALI</b> ordina entro il 21/12 ore 11 con express!')}</div>
    <header class="site-header ros-header">
      <div class="wrap ros-header__bar">
        <div class="ros-header__left">
          <button class="ros-menu-btn" data-open="menu" aria-label="${T('Open the menu', 'Apri il menu')}">${ICON.menu}<span>Menu</span><i class="ros-menu-btn__dot" data-menu-dot hidden></i></button>
          <form class="ak-bar" data-ak-form role="search" autocomplete="off">
            <span class="ak-bar__icon">${ICON.search}</span>
            <label class="visually-hidden" for="ak-bar-input">${T('Search or ask Rossignol', 'Cerca o chiedi a Rossignol')}</label>
            <input id="ak-bar-input" placeholder="${mobile ? T('Search or ask…', 'Cerca o chiedi…') : T('Search or ask: “easy skis for a beginner”', 'Cerca o chiedi: “sci facili per principiante”')}">
            <span class="ak-bar__badge">${ICON.spark}AI</span>
          </form>
        </div>
        <a class="logo" href="index.html" aria-label="${T('Rossignol, demo home page', 'Rossignol, home page della demo')}">${LOGO}</a>
        <div class="ros-header__right">
          <span class="ros-hlink nav-off hide-mobile" title="${T('Not in this demo', 'Non presente in questa demo')}">${ICON.pin}<span>${T('Find a store', 'Trova un negozio')}</span></span>
          <span class="ros-hlink nav-off hide-mobile" title="${T('Not in this demo', 'Non presente in questa demo')}">${ICON.gift}<span>Gift Card</span></span>
          <span class="hide-mobile">${langMini()}</span>
          <button class="profile-pill" data-open="profile" aria-label="${T('What we know about you', 'Cosa sappiamo di te')}">
            ${ICON.user}<span class="label-long">${T('My profile', 'Il mio profilo')}</span><span class="pill-count" data-pill-count></span>
          </button>
          <span class="ros-icon nav-off hide-mobile" aria-hidden="true">${ICON.heart}</span>
          <a class="ros-cart" href="cart.html" aria-label="${T('Cart', 'Carrello')}">${ICON.bag}<i class="ros-cart__n" data-bag-dot hidden><span data-bag-n>0</span></i></a>
        </div>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} ${T('Incognito: new customer view', 'Modalità in incognito: vista nuovo cliente')}</span><button class="link-btn" data-incog="off">${T('Turn off', 'Disattiva')}</button></div>
    </header>
    <dialog class="sheet" id="dlg-profile" aria-labelledby="dlg-profile-t">
      <div class="sheet__head"><h2 id="dlg-profile-t">${T('What we know about you', 'Cosa sappiamo di te')}</h2><button class="icon-btn" data-close aria-label="${T('Close', 'Chiudi')}">${ICON.close}</button></div>
      <div class="sheet__body" data-profile-body></div>
    </dialog>
    <dialog class="ros-drawer" id="dlg-menu" aria-label="Menu">
      <div class="ros-drawer__head"><button class="ros-menu-btn" data-close aria-label="${T('Close the menu', 'Chiudi il menu')}">${ICON.close}<span>Menu</span></button></div>
      <div class="ros-drawer__cols" data-menu></div>
    </dialog>`;
  }

  function footer() {
    const col = (t, items) => `<div><h3>${t}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    return `<footer class="site-footer ros-footer">
      <div class="ros-footer__usp"><div class="wrap">${[[ICON.truck, T('Express shipping', 'Spedizione express'), T('Order gifts by 21/12', 'Ordina i regali entro il 21/12')], [ICON.return, T('Returns and refunds', 'Resi e rimborsi'), T('Online return request', 'Richiesta di reso online')], [ICON.tool, T('Binding adjustment', 'Regolazione degli attacchi'), T('At Rossignol retailers', 'Presso i rivenditori Rossignol')], [ICON.gift, 'Gift Card', T('The gift that always fits', 'Il regalo sempre giusto')]].map(([i, b, s]) => `<span>${i}<span><b>${b}</b><small>${s}</small></span></span>`).join('')}</div></div>
      <div class="wrap ros-footer__grid">
      ${col(T('Customer service', 'Servizio clienti'), [T('Find a store', 'Trova un Negozio'), 'Gift Card', 'Feedback', T('Order tracking', 'Tracciamento Ordine'), T('Return request', 'Richiesta di Reso')])}
      ${col(T('Help', 'Aiuto'), [T('Orders and shipping', 'Ordini e Spedizioni'), T('Returns and refunds', 'Resi e Rimborsi'), T('Contact us', 'Contattaci'), T('Warranty request', 'Richiesta di Garanzia'), 'FAQ'])}
      ${col(T('Guides', 'Guide'), [T('Size guide', 'Guida Taglie'), T('Care and maintenance', 'Cura e Manutenzione'), T('Equipment guide', 'Guida alle Attrezzature'), T('Binding adjustment', 'Regolazione degli attacchi')])}
      ${col('Rossignol', [T('Rossignol Group', 'Gruppo Rossignol'), T('Sustainability - Respect program', 'Sostenibilità - Respect program'), T('Careers', 'Lavora con Noi')])}
      <div class="ros-footer__base">${LOGO}<p>${T('Poltio concept demo. Logo, product names, photos, prices and ratings come from rossignol.com (December 2026). “Skiers like you” data is simulated; checkout is off.', 'Demo concettuale Poltio. Logo, nomi dei prodotti, foto, prezzi e valutazioni provengono da rossignol.com (dicembre 2026). I dati “Sciatori come te” sono simulati; il pagamento è disattivato.')}</p>${langSwitch()}</div>
    </div></footer>`;
  }

  /* The profile, as the shopper would explain it: who they are (shared by every category), then what they want from
     each product they looked at. A ski budget is never a jacket budget. */
  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const inc = State.isIncognito();
    const gs = groups();
    const find = (key, cat) => gs.find(g => g.cat === cat).qs.find(q => q.key === key);
    body.innerHTML = `<label class="incog-toggle">
        <span><b>${ICON.mask} ${T('Incognito', 'Modalità in incognito')}</b><small>${inc ? T('On. This is a throwaway profile; turn it off to get yours back.', 'Attiva. È un profilo temporaneo: disattivala per tornare al tuo.') : T('See the store as a brand-new customer. Your profile is kept.', 'Guarda il negozio come un cliente nuovo. Il tuo profilo resta salvato.')}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <p class="q__sub" style="margin:0 0 6px">${T('Who you shop for and your level apply everywhere. Budget, must-haves and product preferences are kept per category: what you said about skis never changes jackets.', 'Per chi acquisti e il tuo livello valgono ovunque. Budget, priorità e preferenze di prodotto restano separati per categoria: ciò che hai detto sugli sci non cambia le giacche.')}</p>` +
      gs.map(g => `<h3 class="profile-group">${esc(g.title)}</h3>` + g.qs.map(q => {
        const a = g.a;
        const titles = Match.values(a, q.key).map(v => (q.answers.find(x => x.key === v) || {}).title).filter(Boolean);
        const ans = titles.length ? { title: titles.join(', ') } : null;
        const src = ans ? source(q.key, g.cat) : '';
        const id = `${q.key}|${g.cat}`;
        return `<div class="profile-row" data-row="${esc(id)}">
          <div class="profile-row__top">
            <div><div class="eyebrow">${esc(q.short)}</div><div class="profile-row__value${ans ? '' : ' is-empty'}">${ans ? esc(ans.title) : T('Not answered', 'Nessuna risposta')}${src ? ` <small class="profile-row__src">${esc(src)}</small>` : ''}</div></div>
            <div class="profile-row__actions"><button class="link-btn" data-edit="${esc(id)}">${ans ? T('Change', 'Modifica') : T('Answer', 'Rispondi')}</button>${ans ? `<button class="link-btn" data-clear="${esc(id)}">${T('Clear', 'Cancella')}</button>` : ''}</div>
          </div><div data-edit-slot></div></div>`;
      }).join('')).join('') +
      `<div style="margin-top:20px;display:grid;gap:10px"><a class="btn btn--accent btn--block" href="index.html">${T('See my store', 'Vedi il mio negozio')}</a><button class="btn btn--ghost btn--block" data-reset>${T('Start again', 'Ricomincia')}</button></div>`;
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

  /* "About you" (shared), then one group per category: the one on screen first, then the others answered. */
  function groups() {
    const a = State.getAnswers();
    const shared = Profile.onboardingQuestions(a).filter(q => Match.SHARED.includes(q.key));
    ['who', 'level'].forEach(k => { if (a[k] && !shared.some(q => q.key === k)) shared.push(C().questions.find(q => q.key === k)); });
    const out = [{ cat: 'shared', title: T('About you', 'Su di te'), a, qs: shared }];
    const cats = [...new Set([State.inView(), ...State.answeredCats()].filter(Boolean))];
    for (const c of cats) {
      const ac = State.getAnswers(c === '*' ? null : c);
      const qs = Profile.catQuestions(c);
      if (c === '*' && !qs.some(q => ac[q.key])) continue;
      out.push({ cat: c, title: c === '*' ? T('Your general preferences', 'Le tue preferenze generali') : T(`For ${catOf(c).plural.toLocaleLowerCase('en')}`, `Per ${catOf(c).plural.toLocaleLowerCase('it')}`), a: ac, qs });
    }
    return out;
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? T('Incognito on: you are a new customer now', 'Incognito attivo: ora sei un nuovo cliente') : T('Welcome back, your profile is restored', 'Bentornato, il tuo profilo è stato ripristinato'));
  }

  function update() {
    const inc = State.isIncognito();
    const n0 = answeredCount();
    document.querySelectorAll('[data-pill-count]').forEach(el => { el.textContent = n0; });
    if (lastCount !== null && n0 > lastCount) document.querySelectorAll('.profile-pill').forEach(el => {
      el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
    });
    lastCount = n0;
    document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = drawer(); });
    const { d } = navCtx();
    document.querySelectorAll('[data-menu-dot]').forEach(el => { el.hidden = !d; });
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
        if (open.dataset.open === 'profile') { renderProfile(); document.getElementById('dlg-menu').close(); }
        if (open.dataset.open === 'menu') { menuSec = 'shopper'; update(); }
        d.showModal();
      }
      const sec = e.target.closest('[data-msec]');
      if (sec) { menuSec = sec.dataset.msec; document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = drawer(); }); }
      if (e.target.closest('[data-ask-open]')) { document.getElementById('dlg-menu').close(); root.AskRos.open('', 'side'); }
      if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
      if (e.target.closest('[data-incog="off"]')) setIncognito(false);
      const lang = e.target.closest('[data-lang]');
      if (lang && lang.dataset.lang !== root.I18n.lang) root.I18n.set(lang.dataset.lang);
      if (e.target.tagName === 'DIALOG') e.target.close(); // backdrop click
    });
    // The search box is the AI search: free text opens the Ask Rossignol conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); const i = bar.querySelector('input'); root.AskRos.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskRos.open('', 'drop'); });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (ex) root.AskRos.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
