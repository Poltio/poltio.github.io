(function () {
  Shell.mount({ page: 'cart' });
  const root = document.querySelector('[data-cart]');
  const { esc, price, byId } = Ui;
  const WHERE = { onboarding: 'ana sayfada', home: 'ana sayfada', plp: 'ürün listelerinde', pdp: 'ürün sayfalarında', search: "Monster'a Sor'da", profile: 'profilinde' };
  let ended = false;

  function line(l) {
    const p = byId(l.id); if (!p) return '';
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const tier = Match.tier(p, State.getAnswers());
    return `<div class="line">
      <a class="line__img" href="${href}">${Ui.art(p, { w: 200 })}</a>
      <div class="line__info">
        <a href="${href}" class="line__name">${esc(p.name)}</a>
        <div class="line__shade">${esc(Ui.keySpecs(p).slice(0, 2).join(', '))}</div>
        ${tier === 'great' ? '<div class="line__fit">✓ Echo: sana çok uygun</div>' : ''}
        <div class="line__row"><span class="qty"><button data-qty="${esc(l.key)}:-1" aria-label="Azalt">−</button><span>${l.qty}</span><button data-qty="${esc(l.key)}:1" aria-label="Artır">+</button></span><b>${price(p.price * l.qty)}</b></div>
        <button class="link-btn line__rm" data-rm="${esc(l.key)}">Kaldır</button>
      </div>
    </div>`;
  }

  /* Monster's real add-ons, offered once a computer is in the cart. */
  function extras() {
    return `<section class="routine"><p class="eyebrow">Canavarını tamamla</p>
      <h2>Monster aksesuarları ve garanti</h2>
      <div class="routine__list">${[['Monster sırt çantası', 'Pek çok modelde hediye'], ['Uzatılmış garanti ve bakım', 'Monster benzersiz garanti hizmetleri'], ['Oyuncu mouse ve kulaklık', 'Pusat serisi']].map(([b, s]) => `<div class="rt">
        <span class="rt__img">${Ui.ICON.shield}</span><span class="rt__tx"><b>${b}</b><small>${s}</small></span>
        <span class="nav-off rt__add" title="Bu demoda yok">Yakında</span></div>`).join('')}</div></section>`;
  }

  function summary(cart) {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    return `<aside class="sum">
      <div class="ship"><p><b>Kargo ücretsiz</b>, tüm siparişlerde</p></div>
      <div class="sum__row"><span>Ara toplam</span><span>${price(sub)}</span></div>
      <div class="sum__row"><span>Kargo</span><span>Ücretsiz</span></div>
      <div class="sum__row sum__total"><span>Toplam</span><span>${price(sub)}</span></div>
      <p class="sum__inst">${Ui.monthly(sub)} x 12 aya varan taksit</p>
      <button class="btn btn--accent btn--block" data-checkout>Alışverişi tamamla</button>
      <p class="sum__note">Fiyatlar Monster Notebook sitesinden alınmıştır. Bu konsept demoda ödeme kapalıdır.</p>
    </aside>`;
  }

  function render() {
    if (ended) return renderEnd();
    const cart = State.getCart();
    if (!cart.length) {
      root.innerHTML = `<div class="empty"><h1>Sepetin boş</h1><p>Sana uygun canavarlar ana sayfanda seni bekliyor.</p><a class="btn btn--accent" href="index.html">Mağazama dön</a></div>`;
      return;
    }
    const n = cart.reduce((s, l) => s + l.qty, 0);
    root.innerHTML = `<h1 class="cart__title">Sepetim <span>(${n})</span></h1>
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
      [`Karşılama: hero'daki ${onboardingTotal} sorudan ${Math.min(onboarding, onboardingTotal)} tanesi`, 'Ana sayfa seni ilk ziyarette tanıdı. Açılır pencere yok, ayrı bir test sayfası yok.'],
      [`Profilin ${learned} şey öğrendi`, places.length ? `${places.join(', ')} öğrenildi. Her soru, filtre ve arama profiline eklendi.` : 'Her soru isteğe bağlıydı; cevap vermeden de mağaza çalıştı.'],
      [`Monster'a Sor'dan ${searches} cevap`, '"Okul için", "hafif olsun" gibi düz cümleler arama değil, profil cevabı oldu.'],
      [`Soru cevaplayarak ${plpFilters} filtre`, 'Ürün listesinde sorular filtreydi ve profilinden önceden seçiliydi.'],
      [`Sepette ${great} tam uyumlu canavar`, 'Echo, sepete eklemeden önce kullanımını, bütçeni ve önceliklerini kontrol etti.'],
      [`${views} ürün sayfası, hepsi sana göre yorumlandı`, 'Her ürün sayfası kendi kararını senin cevaplarına göre verdi.'],
    ];
    root.innerHTML = `<div class="end">
      <p class="eyebrow">Demo burada bitiyor</p>
      <h1>Baştan sona yönlendirmeli satış buydu.</h1>
      <p class="end__lede">Bu ziyarette Poltio'nun yaptıkları burada. Her sayfa, çoğu müşterinin hiç açmadığı bir açılır pencere yerine, ihtiyacına dair büyüyen aynı profili kullandı.</p>
      <ol class="end__list">${items.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
      <div class="end__cta"><button class="btn btn--accent" data-restart>Yeni müşteri olarak baştan başla</button><a class="btn btn--ghost" href="index.html">Mağazaya dön</a></div>
      <p class="end__foot">Poltio konsept demosu; Monster Notebook ürün adları, fotoğrafları, fiyatları ve özellikleriyle hazırlandı. Kullanıcı deneyimi verileri simüledir, ödeme kapalıdır.</p>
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
