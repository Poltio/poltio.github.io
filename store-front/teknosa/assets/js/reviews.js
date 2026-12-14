/* "Senin gibi kullanıcılar": simulated owner feedback, filtered to buyers like this shopper
   (same household size where size matters, otherwise the same budget segment). */
(function (root) {
  const MIN = 10; // fewer alike than this and we show every buyer instead

  function stats(p, a) {
    a = root.Match.forCat(a, p.category);
    const all = (root.CATALOG.reviews || {})[p.id] || [];
    const keys = root.Match.keysFor(p.category);
    let rs = all, like = null;
    if (a && a.household && keys.includes('household')) {
      const next = all.filter(r => r.household === a.household);
      if (next.length >= MIN) { rs = next; like = 'household'; }
    } else if (a && a.budget && a.budget !== 'any') {
      const want = a.budget === 'mid' ? 'mid' : a.budget;
      const next = all.filter(r => r.seg === want);
      if (next.length >= MIN) { rs = next; like = 'budget'; }
    }
    const n = f => rs.filter(f).length;
    return { rs, like, fits: n(r => r.fits), value: n(r => r.value), issue: n(r => r.issue) };
  }

  const WHO = { 1: '1–2 kişilik evlerden', 3: '3–4 kişilik ailelerden', 5: '5 kişi ve üzeri ailelerden' };
  const SEG = { eco: 'uygun fiyat arayanlardan', mid: 'orta segmentte alışveriş yapanlardan', top: 'en iyisini isteyenlerden' };
  const ISSUE = {
    phone: 'Pil ömrü beklentimin altında kaldı', laptop: 'Fan sesi rahatsız etti', tablet: 'Şarj süresi uzun geldi', tv: 'Hoparlör sesi yetersiz kaldı',
    headphone: 'Uzun kullanımda kulağımı yordu', watch: 'Kordon rahatsız etti', fridge: 'Çalışma sesi rahatsız etti', washer: 'Sıkmada titreşim yaptı', dryer: 'Kurutma süresi uzun sürdü',
    dishwasher: 'Kurutma beklentimin altında kaldı', vacuum: 'Şarj / çalışma süresi kısa geldi', airfryer: 'Sepetini temizlemek zor', coffee: 'Temizliği zahmetli',
    aircon: 'Dış ünite sesi rahatsız etti', hair: 'Isınması uzun sürdü',
  };
  const TIP = {
    phone: 'Depolamayı bugüne göre değil iki yıl sonrasına göre seç: 4K video ve fotoğraflar 128 GB’ı hızla doldurur.',
    laptop: 'Ders ve ofis için 16 GB RAM yeterli; oyun ve video kurgu için ekran kartı (RTX) olan modellere bak.',
    tablet: 'Not almak ve çizim için kalem desteğini, film izlemek için ekran boyutunu öncele.',
    tv: 'Koltuk ile ekran arası mesafe 2,5 metreyse 55–65 inç ideal; oyun için 120 Hz ve üzerini seç.',
    headphone: 'Toplu taşımada ve uçakta aktif gürültü engelleme fark yaratır; spor için kulak içi modeller daha sabit durur.',
    watch: 'Uyku takibi istiyorsan pil ömrü uzun modelleri seç; her gece şarj eden saat bileğinde kalmaz.',
    fridge: 'Arkada ve yanlarda birkaç santimetre boşluk bırak; kapı açılma yönünü ve giriş kapısı genişliğini ölç.',
    washer: 'Kazanı ortalama yıkamana değil en büyük yıkamana göre seç: nevresim ve yorgan belirleyicidir.',
    dryer: 'Çamaşır makinenin üstüne koyacaksan bağlantı kitini de al; ısı pompalı modeller daha yavaş ama çok daha az elektrik harcar.',
    dishwasher: 'Tam dolu ve Eco programda çalıştır: aynı bulaşığı elde yıkamaktan daha az su harcar.',
    vacuum: 'Halı ağırlıklı evlerde güçlü emiş, parke ağırlıklı evlerde ıslak temizlik özelliği daha çok işe yarar.',
    airfryer: 'Hazneyi en fazla yarıya kadar doldur; sıcak hava dolaşırsa daha çıtır olur.',
    coffee: 'Türk kahvesi için soğuk su ve taze çekilmiş kahve kullan; espresso makinesinin kirecini düzenli temizle.',
    aircon: 'Kabaca her 10 m² için 4.000–5.000 BTU hesapla; güneş alan odalarda bir üst kapasiteyi seç.',
    hair: 'Isı koruyucu sprey kullan ve en yüksek ısıyı yalnızca kalın saçlarda seç.',
  };
  function render(el, p, a) {
    a = root.Match.forCat(a, p.category);
    const s = stats(p, a);
    if (!s.rs.length) { el.innerHTML = ''; return; }
    const pct = x => Math.round((100 * x) / s.rs.length);
    const bar = (label, x, cls) => `<div class="fit__row"><span>${label}</span><span class="fit__bar"><i class="${cls}" style="width:${pct(x)}%"></i></span><b>%${pct(x)}</b></div>`;
    const who = s.like === 'household' ? WHO[a.household] : s.like === 'budget' ? SEG[a.budget] : '';
    el.innerHTML = `<section class="pdp-sec fit" aria-labelledby="fit-t">
      <div class="pdp-sec__head"><h2 id="fit-t">Senin gibi kullanıcılar ne diyor?</h2><span class="sim">Simülasyon</span></div>
      <p class="fit__lede">${who ? `<b>${who}</b> ` : ''}${s.rs.length} kullanıcı deneyimini paylaştı:</p>
      ${bar('Beklentimi karşıladı', s.fits, 'ok')}${bar('Fiyatına değdi', s.value, 'ok')}${bar(ISSUE[p.category], s.issue, 'warn')}
      <p class="fit__tip"><b>Teknosa ipucu:</b> ${root.Ui.esc(TIP[p.category])}</p>
    </section>`;
  }

  const Reviews = { stats, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = Reviews;
  else root.Reviews = Reviews;
})(typeof window !== 'undefined' ? window : globalThis);
