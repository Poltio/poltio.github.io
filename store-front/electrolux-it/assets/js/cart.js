(function () {
  Shell.mount({ page: 'cart' });
  const root = document.querySelector('[data-cart]');
  const { esc, price, byId } = Ui;
  const WHERE = { onboarding: T('on the home page', 'in home page'), home: T('on the home page', 'in home page'), plp: T('in product lists', 'negli elenchi prodotti'), pdp: T('on product pages', 'nelle schede prodotto'), search: T('in Ask Electrolux', 'in Chiedi a Electrolux'), profile: T('in your profile', 'nel tuo profilo') };
  let ended = false;
  document.title = `${T('Your cart', 'Il tuo carrello')} | Electrolux | ${T('Poltio concept demo', 'Demo concettuale Poltio')}`;

  function line(l) {
    const p = byId(l.id); if (!p) return '';
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const tier = Match.tier(p, State.getAnswers());
    return `<div class="line">
      <a class="line__img" href="${href}">${Ui.art(p)}</a>
      <div class="line__info">
        <a href="${href}" class="line__name">${esc(p.name)}</a>
        <div class="line__shade">${esc(p.model)} · ${esc(Ui.keySpecs(p).slice(0, 2).join(', '))}</div>
        ${tier === 'great' ? `<div class="line__fit">✓ ${T('Echo: a great fit for you', 'Echo: perfetta per te')}</div>` : ''}
        <div class="line__row"><span class="qty"><button data-qty="${esc(l.key)}:-1" aria-label="${T('Fewer', 'Meno')}">−</button><span>${l.qty}</span><button data-qty="${esc(l.key)}:1" aria-label="${T('More', 'Più')}">+</button></span><b>${price(p.price * l.qty)}</b></div>
        <button class="link-btn line__rm" data-rm="${esc(l.key)}">${T('Remove', 'Rimuovi')}</button>
      </div>
    </div>`;
  }

  /* electrolux.it's services, offered once an appliance is in the cart. */
  function extras() {
    return `<section class="routine"><p class="eyebrow">${T('Complete your purchase', 'Completa il tuo acquisto')}</p>
      <h2>${T('Delivery, installation and cover', 'Consegna, installazione e protezione')}</h2>
      <div class="routine__list">${[[Ui.ICON.truck, T('Delivery to your floor', 'Consegna al piano'), T('Free on electrolux.it', 'Gratuita su electrolux.it')], [Ui.ICON.tool, T('Installation and old appliance collection', 'Installazione e ritiro dell’usato'), T('Booked at checkout', 'Da prenotare al checkout')], [Ui.ICON.shield, T('Protection + THREE', 'Protezione + TRE'), T('Cover up to 5 years', 'Copertura fino a 5 anni')]].map(([i, b, s]) => `<div class="rt">
        <span class="rt__img">${i}</span><span class="rt__tx"><b>${b}</b><small>${s}</small></span>
        <span class="nav-off rt__add" title="${T('Not in this demo', 'Non incluso nella demo')}">${T('Soon', 'Presto')}</span></div>`).join('')}</div></section>`;
  }

  function summary(cart) {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    return `<aside class="sum">
      <div class="ship"><p><b>${T('Delivery', 'Consegna')}</b> ${T('is free on electrolux.it', 'gratuita su electrolux.it')}</p></div>
      <div class="sum__row"><span>${T('Subtotal', 'Subtotale')}</span><span>${price(sub)}</span></div>
      <div class="sum__row"><span>${T('Delivery', 'Consegna')}</span><span>${T('Free', 'Gratuita')}</span></div>
      <div class="sum__row sum__total"><span>${T('Total (incl. VAT)', 'Totale (IVA inclusa)')}</span><span>${price(sub)}</span></div>
      <p class="sum__inst">${T(`or 3 × ${Ui.monthly(sub)} interest-free with Klarna`, `o 3 rate da ${Ui.monthly(sub)} senza interessi con Klarna`)}</p>
      <button class="btn btn--accent btn--block" data-checkout>${T('Go to checkout', 'Procedi al checkout')}</button>
      <p class="sum__note">${T('Prices are from electrolux.it. Checkout is off in this concept demo.', 'Prezzi da electrolux.it. Il checkout è disattivato in questa demo.')}</p>
    </aside>`;
  }

  function render() {
    if (ended) return renderEnd();
    const cart = State.getCart();
    if (!cart.length) {
      root.innerHTML = `<div class="empty"><h1>${T('Your cart is empty', 'Il tuo carrello è vuoto')}</h1><p>${T('Your picks are waiting on your home page.', 'I tuoi consigli ti aspettano in home page.')}</p><a class="btn btn--accent" href="index.html">${T('Back to my store', 'Torna al mio store')}</a></div>`;
      return;
    }
    const n = cart.reduce((s, l) => s + l.qty, 0);
    root.innerHTML = `<h1 class="cart__title">${T('Your cart', 'Il tuo carrello')} <span>(${n})</span></h1>
      <div class="cart__layout"><div>
        <div class="lines">${cart.map(line).join('')}</div>
        ${extras()}
      </div>${summary(cart)}</div>`;
  }

  /* What Poltio did during this visit, built from the journey log. */
  function renderEnd() {
    const log = State.getLog();
    const a = State.getAnswers();
    const answers = log.filter(e => e.type === 'answer');
    const places = [...new Set(answers.map(e => WHERE[String(e.where).split(':')[0]]).filter(Boolean))];
    const plpFilters = answers.filter(e => String(e.where).startsWith('plp')).length;
    const onboarding = new Set(answers.filter(e => e.where === 'onboarding').map(e => e.key)).size;
    const onboardingTotal = Profile.onboardingQuestions(a).length;
    const learned = Object.keys(a).length;
    const bag = State.getCart().map(l => ({ l, p: byId(l.id) })).filter(x => x.p);
    const great = bag.filter(x => Match.tier(x.p, a) === 'great').length;
    const views = new Set(log.filter(e => e.type === 'visit' && e.id).map(e => e.id)).size;
    const searches = answers.filter(e => e.where === 'search').length;
    const items = [
      [T(`Welcome: ${Math.min(onboarding, onboardingTotal)} of the ${onboardingTotal} hero questions`, `Benvenuto: ${Math.min(onboarding, onboardingTotal)} delle ${onboardingTotal} domande in home`), T('The home page got to know you on your first visit. No pop-up, no separate quiz page.', 'La home page ti ha conosciuto alla prima visita. Nessun pop-up, nessun quiz a parte.')],
      [T(`Your profile learned ${learned} things`, `Il tuo profilo ha imparato ${learned} cose`), places.length ? T(`Learned ${places.join(', ')}. Every question, filter and search added to it.`, `Imparate ${places.join(', ')}. Ogni domanda, filtro e ricerca lo ha arricchito.`) : T('Every question was optional; the store worked without answers too.', 'Ogni domanda era facoltativa; lo store funzionava anche senza risposte.')],
      [T(`${searches} answers from Ask Electrolux`, `${searches} risposte da Chiedi a Electrolux`), T('Plain sentences like “family of 4” or “small bathroom” became profile answers, not just search terms.', 'Frasi come “famiglia di 4” o “bagno piccolo” sono diventate risposte del profilo, non solo parole di ricerca.')],
      [T(`${plpFilters} filters set by answering questions`, `${plpFilters} filtri impostati rispondendo a domande`), T('On product lists the questions were the filters, pre-selected from your profile.', 'Negli elenchi prodotti le domande erano i filtri, già selezionati dal tuo profilo.')],
      [T(`${great} great-fit appliances in your cart`, `Perfetti per te nel carrello: ${great}`), T('Echo checked household size, budget and your must-haves before you added anything.', 'Echo ha verificato famiglia, budget e priorità prima che aggiungessi qualcosa.')],
      [T(`${views} product pages, each judged for you`, `Schede prodotto valutate per te: ${views}`), T('Every product page gave its own verdict based on your answers.', 'Ogni scheda prodotto ha dato il suo giudizio in base alle tue risposte.')],
    ];
    root.innerHTML = `<div class="end">
      <p class="eyebrow">${T('This is where the demo ends', 'Qui finisce la demo')}</p>
      <h1>${T('That was guided selling, start to finish.', 'Questa era la vendita guidata, dall’inizio alla fine.')}</h1>
      <p class="end__lede">${T('Here’s what Poltio did on this visit. Instead of a pop-up most shoppers never open, every page used the same growing profile of what you need.', 'Ecco cosa ha fatto Poltio in questa visita. Invece di un pop-up che quasi nessuno apre, ogni pagina ha usato lo stesso profilo, sempre più ricco, di ciò che ti serve.')}</p>
      <ol class="end__list">${items.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
      <div class="end__cta"><button class="btn btn--accent" data-restart>${T('Start again as a new customer', 'Ricomincia come nuovo cliente')}</button><a class="btn btn--ghost" href="index.html">${T('Back to the store', 'Torna allo store')}</a></div>
      <p class="end__foot">${T('Poltio concept demo built with electrolux.it product names, model codes, photos, ratings and prices. Owner data is simulated; checkout is off.', 'Demo concettuale Poltio realizzata con nomi, codici, foto, valutazioni e prezzi di electrolux.it. I dati dei proprietari sono simulati; il checkout è disattivato.')}</p>
    </div>`;
  }

  root.addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]');
    if (rm) State.removeLine(rm.dataset.rm);
    const q = e.target.closest('[data-qty]');
    if (q) { const [key, d] = q.dataset.qty.split(/:(?=-?\d+$)/); const l = State.getCart().find(x => x.key === key); if (l) State.setQty(key, l.qty + Number(d)); }
    if (e.target.closest('[data-checkout]')) { ended = true; render(); scrollTo(0, 0); }
    if (e.target.closest('[data-restart]')) { State.resetAll(); location.href = 'index.html'; }
  });
  State.onChange(render);
  render();
})();
