(function () {
  Shell.mount({ page: 'cart' });
  const root = document.querySelector('[data-cart]');
  const { esc, price, byId } = Ui;
  const WHERE = { onboarding: T('on the home page', 'in home page'), home: T('on the home page', 'in home page'), plp: T('on product lists', 'nelle liste prodotti'), pdp: T('on product pages', 'nelle pagine prodotto'), search: T('in Ask Rossignol', 'in Chiedi a Rossignol'), profile: T('in your profile', 'nel tuo profilo'), link: T('from the menu', 'dal menu') };
  const GEAR = ['ski', 'skiboot', 'snowboard', 'sbgear', 'nordic', 'nordicboot'];
  let ended = false;
  document.title = `${T('Cart', 'Carrello')} | Rossignol | ${T('Poltio concept demo', 'Demo concettuale Poltio')}`;

  function line(l) {
    const p = byId(l.id); if (!p) return '';
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const tier = Match.tier(p, State.getAnswers());
    return `<div class="line">
      <a class="line__img" href="${href}">${Ui.art(p)}</a>
      <div class="line__info">
        ${Ui.badge(p)}<a href="${href}" class="line__name">${esc(p.name)}</a>
        <div class="line__shade">${esc(Ui.keySpecs(p).slice(0, 2).join(' · '))}</div>
        <div class="line__ship">${Ui.ICON.truck} ${T('Express shipping available', 'Spedizione express disponibile')}</div>
        ${tier === 'great' ? `<div class="line__fit">✓ Echo: ${T('perfect for you', 'perfetto per te')}</div>` : ''}
        <div class="line__row"><span class="qty"><button data-qty="${esc(l.key)}:-1" aria-label="${T('Decrease', 'Diminuisci')}">−</button><span>${l.qty}</span><button data-qty="${esc(l.key)}:1" aria-label="${T('Increase', 'Aumenta')}">+</button></span><b>${price(p.price * l.qty)}</b></div>
        <button class="link-btn line__rm" data-rm="${esc(l.key)}">${T('Remove', 'Rimuovi')}</button>
      </div>
    </div>`;
  }

  /* rossignol.com's services, offered once a product is in the cart. */
  function extras(cart) {
    const gear = cart.some(l => { const p = byId(l.id); return p && GEAR.includes(p.category); });
    const items = [
      gear ? [Ui.ICON.tool, T('Binding adjustment', 'Regolazione degli attacchi'), T('Have your bindings set at a Rossignol retailer', 'Falli regolare presso un rivenditore Rossignol')] : [Ui.ICON.box, T('Size guide', 'Guida taglie'), T('Check your size before you order', 'Verifica la taglia prima di ordinare')],
      [Ui.ICON.gift, 'Gift Card', T('The gift that always fits', 'Il regalo sempre giusto')],
      [Ui.ICON.shield, T('Care and maintenance', 'Cura e manutenzione'), T('Keep your gear like new', 'Mantieni la tua attrezzatura come nuova')],
    ];
    return `<section class="routine"><p class="eyebrow">${T('Complete your order', 'Completa il tuo ordine')}</p>
      <h2>${T('Services and guides', 'Servizi e guide')}</h2>
      <div class="routine__list">${items.map(([i, b, s]) => `<div class="rt">
        <span class="rt__img">${i}</span><span class="rt__tx"><b>${b}</b><small>${s}</small></span>
        <span class="nav-off rt__add" title="${T('Not in this demo', 'Non presente in questa demo')}">${T('Soon', 'Presto')}</span></div>`).join('')}</div></section>`;
  }

  function summary(cart) {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    const save = cart.reduce((s, l) => { const p = byId(l.id); return s + (p && p.was ? (p.was - p.price) * l.qty : 0); }, 0);
    return `<aside class="sum">
      <h2 class="sum__t">${T('Order summary', 'Riepilogo ordine')}</h2>
      <div class="sum__row"><span>${T('Subtotal', 'Subtotale')}</span><span>${price(sub + save)}</span></div>
      ${save ? `<div class="sum__row sum__save"><span>${T('Discounts', 'Sconti')}</span><span>−${price(save)}</span></div>` : ''}
      <div class="sum__row"><span>${T('Shipping', 'Spedizione')}</span><span>${T('Calculated at checkout', 'Calcolata al checkout')}</span></div>
      <div class="sum__row sum__total"><span>${T('Total', 'Totale')}</span><span>${price(sub)}</span></div>
      <p class="sum__inst">${T('VAT included', 'IVA inclusa')}</p>
      <button class="btn btn--accent btn--block" data-checkout>${T('Checkout', 'Procedi all’acquisto')}</button>
      <p class="sum__note">${T('Prices come from rossignol.com. Checkout is off in this concept demo.', 'I prezzi provengono da rossignol.com. In questa demo concettuale il pagamento è disattivato.')}</p>
    </aside>`;
  }

  function render() {
    if (ended) return renderEnd();
    const cart = State.getCart();
    if (!cart.length) {
      root.innerHTML = `<div class="empty"><h1>${T('Your cart is empty', 'Il tuo carrello è vuoto')}</h1><p>${T('Your personal picks are waiting on the home page.', 'I tuoi suggerimenti personali ti aspettano in home page.')}</p><a class="btn btn--accent" href="index.html">${T('Continue shopping', 'Continua lo shopping')}</a></div>`;
      return;
    }
    const n = cart.reduce((s, l) => s + l.qty, 0);
    root.innerHTML = `<h1 class="cart__title">${T('Cart', 'Carrello')} <span>(${n} ${n === 1 ? T('item', 'articolo') : T('items', 'articoli')})</span></h1>
      <div class="cart__layout"><div>
        <div class="lines">${cart.map(line).join('')}</div>
        ${extras(cart)}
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
    const cats = new Set(log.filter(e => e.type === 'visit').map(e => e.cat)).size;
    const searches = answers.filter(e => e.where === 'search').length;
    const items = [
      [T(`Welcome: ${Math.min(onboarding, onboardingTotal)} of the ${onboardingTotal} home page questions`, `Benvenuto: ${Math.min(onboarding, onboardingTotal)} delle ${onboardingTotal} domande in home page`), T('The home page got to know you on your first visit. No pop-up, no separate quiz page.', 'La home page ti ha conosciuto alla prima visita. Nessun pop-up, nessuna pagina quiz separata.')],
      [T(`Your profile learned ${learned} things`, `Il tuo profilo ha imparato ${learned} cose`), places.length ? T(`Learned ${places.join(', ')}. Every question, filter and search added to it.`, `Imparate ${places.join(', ')}. Ogni domanda, filtro e ricerca lo ha arricchito.`) : T('Every question was optional; the store worked without answers too.', 'Ogni domanda era facoltativa; il negozio funzionava anche senza risposte.')],
      [T(`${searches} answers from Ask Rossignol`, `${searches} risposte da Chiedi a Rossignol`), T('Phrases like “I’m a beginner” or “for my daughter” became profile answers, not search keywords.', 'Frasi come “sono principiante” o “per mia figlia” sono diventate risposte del profilo, non parole chiave.')],
      [T(`${plpFilters} filters set by answering`, `${plpFilters} filtri impostati rispondendo`), T(`On product lists in ${cats} categories, the questions were the filters, pre-selected from your profile.`, `Nelle liste di ${cats} categorie le domande erano i filtri, già preselezionati dal tuo profilo.`)],
      [T(`${great} products in your cart are perfect for you`, `${great} prodotti nel carrello sono perfetti per te`), T('Before you added them, Echo checked who they are for, your level, budget and must-haves.', 'Prima che li aggiungessi, Echo ha verificato per chi sono, il tuo livello, il budget e le priorità.')],
      [T(`${views} product pages reviewed for you`, `${views} pagine prodotto valutate per te`), T('Every product page gave its own verdict based on your answers.', 'Ogni pagina prodotto ha dato il suo parere in base alle tue risposte.')],
    ];
    root.innerHTML = `<div class="end">
      <p class="eyebrow">${T('The demo ends here', 'La demo finisce qui')}</p>
      <h1>${T('This is guided selling from start to finish.', 'Ecco la vendita guidata dall’inizio alla fine.')}</h1>
      <p class="end__lede">${T('What Poltio did during this visit. Instead of a pop-up most customers never open, every page used the same profile, which got to know your needs better and better.', 'Cosa ha fatto Poltio in questa visita. Invece di un pop-up che la maggior parte dei clienti non apre mai, ogni pagina ha usato lo stesso profilo, che ha imparato a conoscere sempre meglio le tue esigenze.')}</p>
      <ol class="end__list">${items.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
      <div class="end__cta"><button class="btn btn--accent" data-restart>${T('Start again as a new customer', 'Ricomincia come nuovo cliente')}</button><a class="btn btn--ghost" href="index.html">${T('Back to the store', 'Torna al negozio')}</a></div>
      <p class="end__foot">${T('Poltio concept demo; product names, photos, prices and ratings come from rossignol.com. Customer data is simulated; checkout is off.', 'Demo concettuale Poltio; nomi dei prodotti, foto, prezzi e valutazioni provengono da rossignol.com. I dati dei clienti sono simulati; il pagamento è disattivato.')}</p>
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
