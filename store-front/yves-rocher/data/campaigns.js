/* Campaigns. Yves Rocher has given us none yet, so apart from the feed's own sale prices (`feed`) these are DEMO DATA,
   shaped like the site's campaigns (the brief's "2 ve üzeri alımda %25" example). `applies` reads catalog fields. */
window.CAMPAIGNS = {
  public: [
    { id: 'yilbasi', source: 'feed', title: 'Yılbaşı fırsatı: seçili ürünlerde %40 indirim', short: '%40 Yılbaşı indirimi',
      detail: 'İndirimli fiyatlar ürün feed’inden geliyor; sepette ek işlem gerekmez.', applies: p => p.off > 0 },
    { id: 'cilt2', source: 'demo', title: 'Cilt bakımında 2 ve üzeri alımda sepette %25 ek indirim', short: '2+ cilt bakımına %25',
      detail: 'Aynı siparişte 2 ya da daha fazla cilt bakım ürünü aldığınızda sepette %25 ek indirim uygulanır.', applies: p => p.cat === 'cilt', min: 2, pct: 25 },
    { id: 'parfum2', source: 'demo', title: 'Parfümde ikinci ürüne %50 indirim', short: '2. parfüme %50',
      detail: 'İki parfüm aldığınızda daha düşük fiyatlı olana %50 indirim uygulanır.', applies: p => p.cat === 'parfum', min: 2, second: 50 },
    { id: 'kargo', source: 'demo', title: '750 TL ve üzeri siparişlerde ücretsiz kargo', short: 'Ücretsiz kargo', detail: '750 TL ve üzeri tüm siparişlerde kargo ücretsiz.', applies: () => false },
  ],
  // Shown only after login. In production they would come from the cart's existing personal-campaign response (see brief §5).
  personal: [
    { id: 'dogumgunu', title: 'Doğum gününüz bu ay: tüm sepete %30 + hediye Mini Parfüm', short: 'Doğum günü: %30 + hediye',
      detail: 'Doğum ayınız boyunca bir siparişte geçerli. Kod gerekmez, sepette otomatik uygulanır.', applies: () => true, birthday: true },
    { id: 'hydra', title: 'Size özel: Hydra Water Plump serisinde %35', short: 'Size özel: Hydra %35',
      detail: 'Önceki alışverişlerinize göre size tanımlandı. 31 Aralık’a kadar geçerli.', applies: p => /HYDRA WATER/i.test(p.brand || '') },
    { id: 'puan', title: 'Yeşil Kart puanınız: 240 TL', short: '240 TL puan', detail: 'Sepette dilediğiniz kadarını kullanabilirsiniz.', applies: () => false },
  ],
};
