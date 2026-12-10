(function () {
  Shell.mount({ page: 'cart' });
  const root = document.querySelector('[data-cart]');
  const { esc, price, byId } = Ui;
  const WHERE = { onboarding: 'on the home page', home: 'on the home page', plp: 'in product lists', pdp: 'on product pages', search: 'in Ask Hirsch’s', profile: 'in your profile' };
  let ended = false;

  function line(l) {
    const p = byId(l.id); if (!p) return '';
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const tier = Match.tier(p, State.getAnswers());
    return `<div class="line">
      <a class="line__img" href="${href}">${Ui.art(p)}</a>
      <div class="line__info">
        <a href="${href}" class="line__name">${esc(p.name)}</a>
        <div class="line__shade">${esc(p.model)} · ${esc(Ui.keySpecs(p).slice(0, 2).join(', '))}</div>
        ${tier === 'great' ? '<div class="line__fit">✓ Echo: a great fit for you</div>' : ''}
        <div class="line__row"><span class="qty"><button data-qty="${esc(l.key)}:-1" aria-label="Fewer">−</button><span>${l.qty}</span><button data-qty="${esc(l.key)}:1" aria-label="More">+</button></span><b>${price(p.price * l.qty)}</b></div>
        <button class="link-btn line__rm" data-rm="${esc(l.key)}">Remove</button>
      </div>
    </div>`;
  }

  /* Hirsch's services, offered once an appliance is in the cart. */
  function extras() {
    return `<section class="routine"><p class="eyebrow">Complete your purchase</p>
      <h2>Delivery, installation and cover</h2>
      <div class="routine__list">${[[Ui.ICON.truck, 'Delivery and installation', 'Booked with your nearest store'], [Ui.ICON.shield, 'Extended maintenance plan', 'Offered on many appliances'], [Ui.ICON.wrench, 'Own-agent repairs', 'Hirsch’s technicians, not third parties']].map(([i, b, s]) => `<div class="rt">
        <span class="rt__img">${i}</span><span class="rt__tx"><b>${b}</b><small>${s}</small></span>
        <span class="nav-off rt__add" title="Not in this demo">Soon</span></div>`).join('')}</div></section>`;
  }

  function summary(cart) {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    return `<aside class="sum">
      <div class="ship"><p><b>Delivery</b> is quoted for your area at checkout</p></div>
      <div class="sum__row"><span>Subtotal</span><span>${price(sub)}</span></div>
      <div class="sum__row"><span>Delivery</span><span>At checkout</span></div>
      <div class="sum__row sum__total"><span>Total</span><span>${price(sub)}</span></div>
      <p class="sum__inst">or ${Ui.monthly(sub)} pm x 12 months on Hirsch’s credit</p>
      <button class="btn btn--accent btn--block" data-checkout>Proceed to checkout</button>
      <p class="sum__note">Prices are from hirschs.co.za. Checkout is off in this concept demo.</p>
    </aside>`;
  }

  function render() {
    if (ended) return renderEnd();
    const cart = State.getCart();
    if (!cart.length) {
      root.innerHTML = `<div class="empty"><h1>Your cart is empty</h1><p>Your picks are waiting on your home page.</p><a class="btn btn--accent" href="index.html">Back to my store</a></div>`;
      return;
    }
    const n = cart.reduce((s, l) => s + l.qty, 0);
    root.innerHTML = `<h1 class="cart__title">Your cart <span>(${n})</span></h1>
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
      [`Welcome: ${Math.min(onboarding, onboardingTotal)} of the ${onboardingTotal} hero questions`, 'The home page got to know you on your first visit. No pop-up, no separate quiz page.'],
      [`Your profile learned ${learned} things`, places.length ? `Learned ${places.join(', ')}. Every question, filter and search added to it.` : 'Every question was optional; the store worked without answers too.'],
      [`${searches} answers from Ask Hirsch’s`, 'Plain sentences like “family of 5” or “load-shedding” became profile answers, not just search terms.'],
      [`${plpFilters} filters set by answering questions`, 'On product lists the questions were the filters, pre-selected from your profile.'],
      [`${great} great-fit appliances in your cart`, 'Echo checked household size, budget and your must-haves before you added anything.'],
      [`${views} product pages, each judged for you`, 'Every product page gave its own verdict based on your answers.'],
    ];
    root.innerHTML = `<div class="end">
      <p class="eyebrow">This is where the demo ends</p>
      <h1>That was guided selling, start to finish.</h1>
      <p class="end__lede">Here’s what Poltio did on this visit. Instead of a pop-up most shoppers never open, every page used the same growing profile of what you need.</p>
      <ol class="end__list">${items.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
      <div class="end__cta"><button class="btn btn--accent" data-restart>Start again as a new customer</button><a class="btn btn--ghost" href="index.html">Back to the store</a></div>
      <p class="end__foot">Poltio concept demo built with Hirsch’s product names, model codes, capacities and prices. Product pictures are illustrations; owner data is simulated; checkout is off.</p>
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
