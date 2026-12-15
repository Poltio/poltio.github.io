(function () {
  Shell.mount({ page: 'cart' });
  const root = document.querySelector('[data-cart]');
  const { esc, price, byId } = Ui;
  const MET = { rose: 'Pembe Altın - Rose Gold', sari: 'Sarı Altın', beyaz: 'Beyaz Altın', gumus: 'Gümüş' };
  const WHERE = { onboarding: 'ana sayfada', home: 'ana sayfada', plp: 'ürün listelerinde', pdp: 'ürün sayfalarında', search: "Reis'e Sor'da", profile: 'profilinizde' };
  let ended = false;

  function line(l) {
    const p = byId(l.id); if (!p) return '';
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const opts = [MET[l.metal], l.size && `${l.size} numara${l.size >= 13 && l.size <= 15 ? ' (standart)' : ' (kişiye özel)'}`, l.letter && `Harf ${l.letter}`].filter(Boolean).join(' · ');
    return `<div class="line">
      <a class="line__img" href="${href}">${Ui.art(p)}</a>
      <div class="line__info">
        <a href="${href}" class="line__name">${esc(p.name)}</a>
        <div class="line__shade">${esc(opts)}</div>
        <div class="line__row"><span class="qty"><button data-qty="${esc(l.key)}:-1" aria-label="Azalt">−</button><b>${l.qty}</b><button data-qty="${esc(l.key)}:1" aria-label="Artır">+</button></span><b>${price(l.price * l.qty)}</b></div>
        <button class="link-btn line__rm" data-rm="${esc(l.key)}">Kaldır</button>
      </div>
    </div>`;
  }

  /* What goes with the bag: the set pieces from the same collections, best match first. */
  function nextStep(cart) {
    const a = State.getAnswers();
    const inBag = new Set(cart.map(l => l.id));
    const cols = [...new Set(cart.map(l => (byId(l.id) || {}).collection).filter(Boolean))];
    const pool = CATALOG.products.filter(p => cols.includes(p.collection) && !inBag.has(p.id)) // a set crosses categories on purpose
      .sort((x, y) => Match.score(y, a) - Match.score(x, a)).slice(0, 3);
    if (!pool.length) return '';
    return `<section class="routine"><p class="eyebrow">Setini tamamla</p>
      <h2>${esc(cols[0])} koleksiyonundan, yanına yakışanlar</h2>
      <div class="routine__list">${pool.map(p => `<div class="rt">
        <span class="rt__img">${Ui.art(p)}</span><span class="rt__tx"><b>${esc(p.name)}</b><small>${price(p.price)} · ${esc(Profile.typeTitle(p.category, p.type))}</small></span>
        <a class="btn btn--ghost rt__add" href="pdp.html?id=${encodeURIComponent(p.id)}">İncele</a></div>`).join('')}</div></section>`;
  }

  function summary(cart) {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    return `<aside class="sum">
      <div class="ship"><p><b>Sigortalı teslimat ücretsiz</b> · Reis kutusunda, kapınıza kadar Reis güvencesinde</p></div>
      <div class="sum__row"><span>Ara toplam</span><span>${price(sub)}</span></div>
      <div class="sum__row"><span>Sigortalı teslimat</span><span>Ücretsiz</span></div>
      <div class="sum__row sum__total"><span>Toplam</span><span>${price(sub)}</span></div>
      <button class="btn btn--accent btn--block" data-checkout>Ödemeye geç</button>
      <p class="sum__note">Fiyatlar reiskuyumculuk.com'dan alınmıştır; kampanya ve havale indirimleri dahil değildir. Bu konsept demoda ödeme kapalıdır.</p>
    </aside>`;
  }

  function render() {
    if (ended) return renderEnd();
    const cart = State.getCart();
    if (!cart.length) {
      root.innerHTML = `<div class="empty"><h1>Sepetiniz boş</h1><p>Size özel seçimlerle başlayın.</p><a class="btn btn--accent" href="index.html">Mağazanıza dönün</a></div>`;
      return;
    }
    const n = cart.reduce((s, l) => s + l.qty, 0);
    root.innerHTML = `<h1 class="cart__title">Sepetiniz <span>(${n})</span></h1>
      <div class="cart__layout"><div>
        <div class="lines">${cart.map(line).join('')}</div>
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
    const sized = bag.filter(x => x.l.size).length;
    const searches = answers.filter(e => e.where === 'search').length;
    const items = [
      [`Karşılama: ana sayfada ${Math.min(onboarding, onboardingTotal)} / ${onboardingTotal} soru`, 'Mağaza sizi ilk ziyarette tanıdı. Açılır pencere yok, ayrı bir test sayfası yok.'],
      [`Profiliniz ${learned} şey öğrendi`, places.length ? `${(l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' ve ' + l[l.length - 1] : l[0]))(places).replace(/^./, c => c.toLocaleUpperCase('tr'))} öğrendi. Her soru, filtre ve arama profilinize eklendi.` : 'Her soru isteğe bağlıydı; mağaza cevapsız da çalıştı.'],
      [`Reis'e Sor'dan ${searches} cevap`, '"Annem için", "nişan", "30 bin altı" gibi sözler sadece arama değil, profil cevabı oldu.'],
      [`Soruları cevaplayarak ${plpFilters} filtre`, 'Ürün listesinde sorular filtrenin kendisiydi ve profilinizden hazır işaretliydi.'],
      [`Sepette ${great} "size çok uygun" parça`, 'Echo, her parçayı eklemeden önce altın rengi, tarz, an, bütçe ve yüzük ölçüsüne göre kontrol etti.'],
      [`${sized} yüzük, ölçüsüyle birlikte`, 'Ölçü cevabınız ürün sayfasında hazır seçildi; standart ve kişiye özel ölçü farkı satın almadan önce söylendi.'],
    ];
    root.innerHTML = `<div class="end">
      <p class="eyebrow">Demo burada bitiyor</p>
      <h1>Baştan sona rehberli satış buydu.</h1>
      <p class="end__lede">Bu ziyarette Poltio'nun yaptıkları. Her sayfa, çoğu müşterinin hiç açmadığı bir açılır pencere yerine, sizi her adımda biraz daha tanıyan aynı profili kullandı.</p>
      <ol class="end__list">${items.map(([h, p]) => `<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join('')}</ol>
      <div class="end__cta"><button class="btn btn--accent" data-restart>Yeni bir müşteri olarak baştan başla</button><a class="btn btn--ghost" href="index.html">Mağazaya dön</a></div>
      <p class="end__foot">Poltio konsept demosu, Reis Kuyumculuk ürünleri, fiyatları ve fotoğraflarıyla hazırlandı. Alıcı yorumları simüle edilmiştir; ödeme kapalıdır.</p>
    </div>`;
  }

  root.addEventListener('click', e => {
    const rm = e.target.closest('[data-rm]');
    if (rm) State.removeLine(rm.dataset.rm);
    const q = e.target.closest('[data-qty]');
    if (q) { const i = q.dataset.qty.lastIndexOf(':'); const key = q.dataset.qty.slice(0, i), d = +q.dataset.qty.slice(i + 1); const l = State.getCart().find(x => x.key === key); if (l) State.setQty(key, l.qty + d); }
    if (e.target.closest('[data-checkout]')) { ended = true; render(); scrollTo(0, 0); }
    if (e.target.closest('[data-restart]')) { State.resetAll(); location.href = 'index.html'; }
  });
  State.onChange(render);
  render();
})();
