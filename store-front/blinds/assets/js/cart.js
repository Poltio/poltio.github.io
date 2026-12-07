(function () {
  Shell.mount({ page: 'cart' });
  const root = document.querySelector('[data-cart]');
  const { esc, price, byId } = Ui;
  const Q = CATALOG.questions;
  const FREE = CATALOG.freeShippingThreshold;
  const SHIPPING = 39.95; // demo figure for orders under the free-delivery threshold
  const WHERE = { onboarding: 'home page', home: 'home page', plp: 'product lists', pdp: 'product pages', search: 'Ask Tuiss', profile: 'your profile' };
  let ended = false;
  const title = (k, v) => (Q.find(q => q.key === k).answers.find(x => x.key === v) || {}).title;

  function line(l) {
    const p = byId(l.id); if (!p) return '';
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    return `<div class="line">
      <a class="line__img" href="${href}">${Ui.art(p)}</a>
      <div class="line__info">
        <a href="${href}" class="line__name">${esc(p.name)}</a>
        <div class="line__shade">${l.kind === 'sample' ? 'Free fabric sample' : `${l.w} × ${l.d} mm · ${esc(title('fitting', l.fitting) || '')}`}</div>
        <div class="line__row"><span class="line__kind">${l.kind === 'sample' ? 'Sample' : 'Made to measure'}</span><b>${l.kind === 'sample' ? 'Free' : price(l.price)}</b></div>
        <button class="link-btn line__rm" data-rm="${esc(l.key)}">Remove</button>
      </div>
    </div>`;
  }

  /* Samples in the bag nudge toward measuring: one tap from a sample to its instant price. */
  function nextStep(cart) {
    const sampled = cart.filter(l => l.kind === 'sample').map(l => byId(l.id)).filter(Boolean);
    if (!sampled.length) return '';
    return `<section class="routine"><p class="eyebrow">When your samples arrive</p>
      <h2>Measure up and get an instant price</h2>
      <div class="routine__list">${sampled.slice(0, 3).map(p => `<div class="rt">
        <span class="rt__img">${Ui.art(p)}</span><span class="rt__tx"><b>${esc(p.name)}</b><small>from ${price(p.price)} · ${esc(p.ship)}</small></span>
        <a class="btn btn--ghost rt__add" href="pdp.html?id=${encodeURIComponent(p.id)}#price">Instant price</a></div>`).join('')}</div></section>`;
  }

  function summary(cart) {
    const sub = cart.reduce((s, l) => s + (l.kind === 'blind' ? l.price : 0), 0);
    const blinds = cart.some(l => l.kind === 'blind');
    const ship = !blinds || sub >= FREE ? 0 : SHIPPING; // samples always post free
    const left = Math.max(0, FREE - sub);
    return `<aside class="sum">
      <div class="ship"><p>${!blinds ? '<b>Samples post free</b>' : left ? `You're <b>${price(left)}</b> away from free delivery` : '<b>You\'ve got free delivery</b>'}</p>
        <div class="ship__bar"><i style="width:${Math.min(100, (sub / FREE) * 100)}%"></i></div></div>
      <div class="sum__row"><span>Subtotal</span><span>${price(sub)}</span></div>
      <div class="sum__row"><span>Delivery</span><span>${ship ? price(ship) : 'Free'}</span></div>
      <div class="sum__row sum__total"><span>Total</span><span>${price(sub + ship)}</span></div>
      <button class="btn btn--accent btn--block" data-checkout>Checkout</button>
      <p class="sum__note">Prices are demo estimates from Tuiss "from" prices, not a Tuiss quote. Checkout is turned off in this concept demo.</p>
    </aside>`;
  }

  function render() {
    if (ended) return renderEnd();
    const cart = State.getCart();
    if (!cart.length) {
      root.innerHTML = `<div class="empty"><h1>Your bag is empty</h1><p>Start with free samples, or get an instant price.</p><a class="btn btn--accent" href="index.html">Back to your store</a></div>`;
      return;
    }
    const blinds = cart.filter(l => l.kind === 'blind'), samples = cart.filter(l => l.kind === 'sample');
    root.innerHTML = `<h1 class="cart__title">Your bag <span>(${cart.length})</span></h1>
      <div class="cart__layout"><div>
        ${blinds.length ? `<h2 class="cart__group">Made to measure</h2><div class="lines">${blinds.map(line).join('')}</div>` : ''}
        ${samples.length ? `<h2 class="cart__group">Free samples <small>${samples.length} of 10</small></h2><div class="lines">${samples.map(line).join('')}</div>` : ''}
        ${nextStep(cart)}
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
    const samples = bag.filter(x => x.l.kind === 'sample').length;
    const quotes = log.filter(e => e.type === 'quote' && e.ok).length;
    const searches = answers.filter(e => e.where === 'search').length;
    const items = [
      [`Onboarding: ${Math.min(onboarding, onboardingTotal)} of ${onboardingTotal} questions in the hero`, 'The home page got to know your window on the first visit. No popup, no quiz page.'],
      [`${learned} thing${learned === 1 ? '' : 's'} your profile learned`, places.length ? `Learned on the ${places.join(', ')}. Every question, filter and search added to it.` : 'Every question was optional, and the store still worked without answers.'],
      [`${searches} answer${searches === 1 ? '' : 's'} from Ask Tuiss`, 'Plain words like "renting" or "kids room" became profile answers, not just a search.'],
      [`${plpFilters} filter${plpFilters === 1 ? '' : 's'} set by answering questions`, 'On the product list, the questions were the filters, pre-set from your profile.'],
      [`${great} great match${great === 1 ? '' : 'es'} in the bag`, 'Echo checked fitting, drilling and your priorities before you added each one.'],
      [`${samples} free sample${samples === 1 ? '' : 's'} and ${quotes} instant price${quotes === 1 ? '' : 's'}`, 'The two real next steps for a made-to-measure blind, front and centre on every product.'],
    ];
    root.innerHTML = `<div class="end">
      <p class="eyebrow">Demo ends here</p>
      <h1>That was guided selling, start to finish.</h1>
      <p class="end__lede">Here's what Poltio did on this visit. Every page used the same growing profile of your window, instead of a popup most shoppers never open.</p>
      <ol class="end__list">${items.map(([h, p]) => `<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join('')}</ol>
      <div class="end__cta"><button class="btn btn--accent" data-restart>Start over as a new shopper</button><a class="btn btn--ghost" href="index.html">Back to the store</a></div>
      <p class="end__foot">Concept demo by Poltio, built with Tuiss Blinds Online products and "from" prices. Product art is drawn, fit reviews are simulated and instant prices are estimates; checkout is off.</p>
    </div>`;
  }

  root.addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]');
    if (rm) State.removeLine(rm.dataset.rm);
    if (e.target.closest('[data-checkout]')) { ended = true; render(); scrollTo(0, 0); }
    if (e.target.closest('[data-restart]')) { State.resetAll(); location.href = 'index.html'; }
  });
  State.onChange(render);
  render();
})();
