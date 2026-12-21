(function () {
  Shell.mount({ page: 'cart' });
  const root = document.querySelector('[data-cart]');
  const { esc, price, byId } = Ui;
  const FREE = CATALOG.freeShippingThreshold;
  const WHERE = { onboarding: 'ana sayfada', home: 'ana sayfada', plp: 'ürün listelerinde', pdp: 'ürün sayfalarında', search: 'aramada', profile: 'profilinizde' };
  const lc = s => s.toLocaleLowerCase('tr-TR');
  let ended = false;

  function lines(cart) {
    return cart.map(l => {
      const p = byId(l.id); if (!p) return '';
      return `<div class="line">
        <a class="line__img" href="pdp.html?id=${encodeURIComponent(p.id)}">${Ui.packshot(p)}</a>
        <div class="line__info">
          <a href="pdp.html?id=${encodeURIComponent(p.id)}" class="line__name">${esc(p.name)}</a>
          ${p.form ? `<div class="line__shade">${esc(p.form)}</div>` : ''}
          <div class="line__row">
            <div class="qty" role="group" aria-label="Adet">
              <button data-qty="${l.id}|${l.shade}|${l.qty - 1}" aria-label="Azalt">−</button><span>${l.qty}</span><button data-qty="${l.id}|${l.shade}|${l.qty + 1}" aria-label="Artır">+</button>
            </div>
            <b>${price(p.price * l.qty)}</b>
          </div>
          <button class="link-btn line__rm" data-qty="${l.id}|${l.shade}|0">Kaldır</button>
        </div>
      </div>`;
    }).join('');
  }

  /* "Kokunuzu evinize taşıyın": the same scent lines as the cart, as a candle or diffuser; else the best home scent for the profile. */
  function complete(cart, a) {
    const have = new Set(cart.map(l => l.id));
    const inCart = cart.map(l => byId(l.id)).filter(Boolean);
    const lines = new Set(inCart.map(p => p.line));
    const vis = p => !have.has(p.id) && Profile.visible(p, a, State.getShowAll());
    let list = CATALOG.products.filter(p => lines.has(p.line) && p.category === 'ev' && !p.set && vis(p)).sort((x, y) => x.price - y.price); // the everyday sizes first
    const sameScent = list.length > 0;
    list = [...new Map(list.map(p => [p.line + p.form, p])).values()]; // one candle, one diffuser per scent
    if (!list.length) list = Match.rank(Profile.visibleIn('ev', a, State.getShowAll()).products, a, 'ev').filter(vis);
    list = list.slice(0, 3);
    if (!list.length) return '';
    const line = sameScent ? [...lines].find(l => list.some(p => p.line === l)) : '';
    return `<section class="routine"><p class="eyebrow">${sameScent ? 'Aynı koku, evinizde' : 'Sepetinizi tamamlayın'}</p>
      <h2>${sameScent ? `${esc(line)} kokusunu evinize taşıyın` : 'Koku profilinize uyan ev kokuları'}</h2>
      <div class="routine__list">${list.map(p => `<div class="rt">
        <span class="rt__img">${Ui.packshot(p)}</span><span class="rt__tx"><b>${esc(p.name)}</b><small>${esc(p.form)}</small></span>
        <button class="btn btn--ghost rt__add" data-add="${p.id}">+ ${price(p.price)}</button></div>`).join('')}</div></section>`;
  }

  function summary(cart) {
    const sub = cart.reduce((s, l) => s + byId(l.id).price * l.qty, 0);
    const saved = cart.reduce((s, l) => s + ((byId(l.id).was || byId(l.id).price) - byId(l.id).price) * l.qty, 0);
    const left = Math.max(0, FREE - sub);
    return `<aside class="sum">
      <div class="ship"><p>${left ? `Ücretsiz kargo için <b>${price(left)}</b> kaldı` : '<b>Kargonuz ücretsiz</b>'}</p>
        <div class="ship__bar"><i style="width:${Math.min(100, (sub / FREE) * 100)}%"></i></div></div>
      <div class="sum__row"><span>Ara toplam</span><span>${price(sub + saved)}</span></div>
      ${saved ? `<div class="sum__row sum__save"><span>İndirim</span><span>−${price(saved)}</span></div>` : ''}
      <div class="sum__row"><span>Kargo</span><span>${left ? 'Ödeme adımında' : 'Ücretsiz'}</span></div>
      <div class="sum__row"><span>Hediye paketi</span><span>Ücretsiz</span></div>
      <div class="sum__row sum__total"><span>Toplam</span><span>${price(sub)}</span></div>
      <button class="btn btn--accent btn--block" data-checkout>Alışverişi Tamamla</button>
      <p class="sum__note">Atelier Rebul liste fiyatları (10 Ara 2026). Bu konsept demoda ödeme kapalıdır.</p>
    </aside>`;
  }

  function render() {
    if (ended) return renderEnd();
    const cart = State.getCart();
    const a = State.getAnswers();
    if (!cart.length) {
      root.innerHTML = `<div class="empty"><h1>Sepetiniz boş</h1><p>Size uyan kokuyu birlikte bulalım.</p><a class="btn btn--accent" href="index.html">Mağazama dön</a></div>`;
      return;
    }
    const n = cart.reduce((s, l) => s + l.qty, 0);
    root.innerHTML = `<h1 class="cart__title">Sepetim <span>(${n})</span></h1>
      <div class="cart__layout"><div><div class="lines">${lines(cart)}</div>${complete(cart, a)}</div>${summary(cart)}</div>`;
  }

  /* What Poltio did during this visit, built from the journey log. */
  function renderEnd() {
    const log = State.getLog();
    const a = State.getAnswers();
    const answers = log.filter(e => e.type === 'answer');
    const places = [...new Set(answers.map(e => WHERE[String(e.where).split(':')[0]]).filter(Boolean))];
    const plpFilters = answers.filter(e => String(e.where).startsWith('plp')).length;
    const searched = new Set(answers.filter(e => e.where === 'search').map(e => e.key)).size;
    const onboarding = answers.filter(e => e.where === 'onboarding').length;
    const onboardingTotal = Profile.onboardingQuestions(a).length;
    const learned = Object.keys(a).length;
    const bag = State.getCart().map(l => ({ l, p: byId(l.id) })).filter(x => x.p);
    const great = bag.filter(x => Match.tier(x.p, a) === 'great').length;
    const homeAdds = bag.filter(x => x.p.category === 'ev').length;
    const items = [
      [`Karşılama: ana sayfada ${Math.min(onboarding, onboardingTotal)} / ${onboardingTotal} soru`, 'İlk ziyarette ana sayfanın kendisi sizi tanıdı. Açılır pencere yok, ayrı bir test sayfası yok.'],
      [`Profiliniz ${learned} şey öğrendi`, places.length ? `${places.join(', ').replace(/^./, c => c.toLocaleUpperCase('tr-TR'))} öğrenildi. Her soru, filtre ve arama profile eklendi.` : 'Her soru isteğe bağlıydı; mağaza yanıtsız da çalıştı.'],
      [a.who === 'gift' ? 'Mağaza hediye moduna geçti' : 'Mağaza imza kokunuza göre dizildi', a.who === 'gift' ? 'Menü, vitrin ve öneriler hediye setlerini öne aldı; sorular "kime?" diye soruldu.' : 'Menü, vitrin, listeler ve ürün sayfaları aynı profile göre yeniden şekillendi.'],
      searched && [`${searched} yanıt aramadan geldi`, "Atelier Rebul'e Sor, kendi cümlelerinizi okudu ve yalnızca eksik olanı sordu."],
      plpFilters && [`${plpFilters} filtre soruyla seçildi`, 'Ürün listesinde sorular filtrenin ta kendisiydi; her yanıt profilinizi de büyüttü.'],
      great && [`Sepette ${great} tam uyum`, 'Echo, her ürünü sepete eklemeden önce yanıtlarınıza göre açıkladı.'],
      homeAdds && [`${homeAdds} ev kokusu eklendi`, 'Aynı kokunun mum ve oda kokusu hali, ürün sayfasında ve sepette önerildi.'],
    ].filter(Boolean); // only what actually happened in this visit
    root.innerHTML = `<div class="end">
      <p class="eyebrow">Demo burada bitiyor</p>
      <h1>Baştan sona rehberli satış.</h1>
      <p class="end__lede">Bu ziyarette Poltio'nun yaptıkları. Her sayfa, büyüyen aynı profili kullandı; müşterilerin onda birinin bile açmadığı bir açılır pencere yerine.</p>
      <ol class="end__list">${items.map(([h, p]) => `<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join('')}</ol>
      <div class="end__cta"><button class="btn btn--accent" data-restart>Yeni bir müşteri olarak baştan başla</button><a class="btn btn--ghost" href="index.html">Mağazaya dön</a></div>
      <p class="end__foot">Poltio konsept demosu, Atelier Rebul ürün ve fiyatlarıyla hazırlandı. Ödeme kapalıdır.</p>
    </div>`;
  }

  root.addEventListener('click', e => {
    const q = e.target.closest('[data-qty]');
    if (q) { const [id, shade, n] = q.dataset.qty.split('|'); State.setQty(id, shade, Math.max(0, +n)); }
    const add = e.target.closest('[data-add]');
    if (add) {
      const p = byId(add.dataset.add);
      State.logEvent({ type: 'add', id: p.id, shade: 'U', suggested: false, tier: 'other', from: 'cart' });
      State.addToCart(p.id, 'U');
      Ui.toast(`Sepete eklendi · ${esc(p.name)}`);
    }
    if (e.target.closest('[data-checkout]')) { ended = true; render(); scrollTo(0, 0); }
    if (e.target.closest('[data-restart]')) { State.resetAll(); location.href = 'index.html'; }
  });
  State.onChange(render);
  render();
})();
