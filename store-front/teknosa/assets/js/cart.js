(function () {
  Shell.mount({ page: 'cart' });
  const root = document.querySelector('[data-cart]');
  const { esc, price, byId } = Ui;
  const WHERE = { onboarding: 'ana sayfada', home: 'ana sayfada', plp: 'ürün listelerinde', pdp: 'ürün sayfalarında', search: 'Teknosa’ya Sor’da', profile: 'profilinde' };
  const BIG = ['tv', 'fridge', 'washer', 'dryer', 'dishwasher', 'aircon'];
  let ended = false;
  document.title = 'Sepetim | Teknosa | Poltio konsept demosu';

  function line(l) {
    const p = byId(l.id); if (!p) return '';
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const tier = Match.tier(p, State.getAnswers());
    return `<div class="line">
      <a class="line__img" href="${href}">${Ui.art(p)}</a>
      <div class="line__info">
        <a href="${href}" class="line__name"><b>${esc(p.brand)}</b> ${esc(p.model)}</a>
        <div class="line__shade">${esc(Ui.keySpecs(p).slice(0, 2).join(' · '))}</div>
        <div class="line__ship">${Ui.ICON.truck} Tahmini teslimat: 1–3 iş günü · ${Ui.ICON.store} Mağazadan teslim alınabilir</div>
        ${tier === 'great' ? '<div class="line__fit">✓ Echo: tam sana göre</div>' : ''}
        <div class="line__row"><span class="qty"><button data-qty="${esc(l.key)}:-1" aria-label="Azalt">−</button><span>${l.qty}</span><button data-qty="${esc(l.key)}:1" aria-label="Artır">+</button></span><b>${price(p.price * l.qty)}</b></div>
        <button class="link-btn line__rm" data-rm="${esc(l.key)}">Sil</button>
      </div>
    </div>`;
  }

  /* teknosa.com's services, offered once a product is in the cart. */
  function extras(cart) {
    const big = cart.some(l => { const p = byId(l.id); return p && BIG.includes(p.category); });
    const items = [
      [Ui.ICON.shield, 'Ek Garanti', '+1 / +2 yıl ek garanti seçenekleri'],
      big ? [Ui.ICON.tool, 'TeknoHizmet kurulum', 'Kurulum ve eski ürün teslimi'] : [Ui.ICON.box, 'Ekran ve kırılma koruması', 'Beklenmedik hasarlara karşı güvence'],
      [Ui.ICON.store, 'Mağazadan Teslim', 'Siparişini en yakın Teknosa’dan al'],
    ];
    return `<section class="routine"><p class="eyebrow">Alışverişini tamamla</p>
      <h2>Garanti, kurulum ve teslimat</h2>
      <div class="routine__list">${items.map(([i, b, s]) => `<div class="rt">
        <span class="rt__img">${i}</span><span class="rt__tx"><b>${b}</b><small>${s}</small></span>
        <span class="nav-off rt__add" title="Bu demoda yok">Yakında</span></div>`).join('')}</div></section>`;
  }

  function summary(cart) {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    const save = cart.reduce((s, l) => { const p = byId(l.id); return s + (p && p.was ? (p.was - p.price) * l.qty : 0); }, 0);
    return `<aside class="sum">
      <h2 class="sum__t">Sipariş Özeti</h2>
      <div class="sum__row"><span>Ürünler toplamı</span><span>${price(sub + save)}</span></div>
      ${save ? `<div class="sum__row sum__save"><span>İndirimler</span><span>−${price(save)}</span></div>` : ''}
      <div class="sum__row"><span>Kargo</span><span class="ok">Ücretsiz</span></div>
      <div class="sum__row sum__total"><span>Toplam</span><span>${price(sub)}</span></div>
      <p class="sum__inst">Peşin fiyatına 3 x ${Ui.monthly(sub)}</p>
      <button class="btn btn--accent btn--block" data-checkout>Sepeti Onayla</button>
      <p class="sum__note">Fiyatlar teknosa.com’dan alınmıştır. Bu konsept demoda ödeme kapalıdır.</p>
    </aside>`;
  }

  function render() {
    if (ended) return renderEnd();
    const cart = State.getCart();
    if (!cart.length) {
      root.innerHTML = '<div class="empty"><h1>Sepetin boş</h1><p>Sana özel önerilerin ana sayfada seni bekliyor.</p><a class="btn btn--accent" href="index.html">Alışverişe devam et</a></div>';
      return;
    }
    const n = cart.reduce((s, l) => s + l.qty, 0);
    root.innerHTML = `<h1 class="cart__title">Sepetim <span>(${n} ürün)</span></h1>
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
      [`Karşılama: ana sayfadaki ${onboardingTotal} sorudan ${Math.min(onboarding, onboardingTotal)} tanesi`, 'Ana sayfa seni ilk ziyaretinde tanıdı. Pop-up yok, ayrı bir test sayfası yok.'],
      [`Profilin ${learned} şey öğrendi`, places.length ? `${cap(places.join(', '))} öğrenildi. Her soru, filtre ve arama profile eklendi.` : 'Her soru isteğe bağlıydı; mağaza cevapsız da çalıştı.'],
      [`Teknosa’ya Sor’dan ${searches} cevap`, '“4 kişilik aile” ya da “iPhone kullanıyorum” gibi cümleler arama kelimesi değil, profil cevabı oldu.'],
      [`Soru yanıtlayarak ${plpFilters} filtre`, `${cats} kategoride ürün listelerindeki sorular filtrenin ta kendisiydi ve profilinden önceden seçiliydi.`],
      [`Sepetinde tam sana göre ${great} ürün`, 'Echo, sen sepete eklemeden önce hane, ekosistem, bütçe ve önceliklerini kontrol etti.'],
      [`Senin için değerlendirilen ${views} ürün sayfası`, 'Her ürün sayfası cevaplarına göre kendi yorumunu verdi.'],
    ];
    root.innerHTML = `<div class="end">
      <p class="eyebrow">Demo burada bitiyor</p>
      <h1>Baştan sona rehberli satış böyle görünüyor.</h1>
      <p class="end__lede">Bu ziyarette Poltio’nun yaptıkları. Çoğu müşterinin hiç açmadığı bir pop-up yerine her sayfa, ihtiyaçlarını giderek daha iyi tanıyan aynı profili kullandı.</p>
      <ol class="end__list">${items.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol>
      <div class="end__cta"><button class="btn btn--accent" data-restart>Yeni müşteri olarak baştan başla</button><a class="btn btn--ghost" href="index.html">Mağazaya dön</a></div>
      <p class="end__foot">Poltio konsept demosu; ürün adları, fotoğraflar, fiyatlar ve puanlar teknosa.com’dan alınmıştır. Kullanıcı verileri simülasyondur; ödeme kapalıdır.</p>
    </div>`;
  }
  const cap = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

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
