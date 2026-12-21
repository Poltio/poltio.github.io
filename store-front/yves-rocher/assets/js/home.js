/* Home: the AI search invitation, a shelf that follows memory, the live finders, categories and the presenter's scenarios. */
(function () {
  const C = CATALOG, B = Brain, M = Memory, { esc, ICON } = Ui;
  Shell.mount({});
  const $ = s => document.querySelector(s);
  const EX = ['Nemlendirici arıyorum', 'Yağlı his bırakmayan hafif bir krem', 'Çiçeksi kokuları sevmiyorum, kendime parfüm', 'Şu an hangi kampanyalar var?'];
  $('[data-home-ex]').innerHTML = EX.map(x => `<button type="button" data-ak-ask="${esc(x)}">${esc(x)}</button>`).join('');
  $('[data-home-ask]').addEventListener('submit', e => { e.preventDefault(); const i = e.target.querySelector('input'); if (i.value.trim()) { Ask.open(i.value.trim()); i.value = ''; } });
  $('[data-home-img]').src = C.byId('38184').img;

  const F = [['a6bf82ae-d16d-4e2f-bc99-780a55cdf384', 'Cildinize uygun rutini 1 dakikada bulun'], ['1e4f0949-51af-4512-b7f5-bc2217f91028', 'Size uygun kokuyu bulun'],
    ['f28743f3-3728-436e-ab06-813ff1724422', 'Kampanyada size uygun ürünleri bulun'], ['c46cfcd4-f09d-42bb-beaf-a606345940c4', 'Sevdikleriniz için hediye bulun']];
  $('[data-finders]').innerHTML = F.map(([id, t]) => `<button type="button" class="finder-tile" data-finder="${id}"><b>${esc(Finder.NAME[id])}</b><span>${esc(t)}</span><i>Başla →</i></button>`).join('');
  $('[data-cats]').innerHTML = C.CATS.map(c => { const p = C.products.find(x => x.cat === c.key && x.off); return `<a class="cat-tile" href="plp.html?cat=${c.key}">${p ? Ui.shot(p) : ''}<b>${esc(c.title)}</b></a>`; }).join('');

  const SCEN = [
    ['Hibrit arama', 'Tek kutu, tek açılır pencere: “hydra” yazın, klasik anlık sonuçlar sağda; “kuru cildim için nemlendirici” yazıp Enter’a basın, yapay zekâ solda devralır.', null, 'Arama kutusuna git', 'focus'],
    ['Follow-up soruları', 'Doğrudan ürün önermez; cilt tipi, ihtiyaç, ihtiyaca özel soru ve yaşı canlı Guided Selling sorularıyla sorar.', 'Nemlendirici arıyorum'],
    ['Guided Selling kuralları', '20 yaşındaki kullanıcıya Anti-Age Global ve Riche Creme önerilmez; elenenler gerekçesiyle gösterilir.', '20 yaşındayım, cildim kuru, kırışıklık kremi arıyorum'],
    ['Serbest metin & veri zenginleştirme', 'Zenginleştirilmiş etiketler (“yağlı his bırakmayan”, “gerginlik hissi”) serbest metinle eşleşir.', 'Cildim karma, yağlı his bırakmayan hafif bir krem'],
    ['Kampanyalar', 'Kampanyaları açıklar, ilgili ürünleri getirir; önerilen ürünün kampanyası ayrıca vurgulanır.', 'Şu an hangi kampanyalar var?'],
    ['Kişisel kampanyalar', 'Giriş yapılmamışsa girişe yönlendirir; giriş sonrası doğum günü ve size özel kampanyalar gelir.', 'Doğum günü kampanyam var mı?'],
    ['Hafıza', '“Çiçeksi sevmiyorum” bir kez söylenir; sonraki parfüm aramasında hatırlanır ve gerekçesiyle eler.', 'Çiçeksi kokuları sevmiyorum, kendime parfüm'],
    ['Başkası için', 'Annem için verilen bilgiler “Annem” profiline yazılır; kendi profiliniz değişmez. Tercihlerim’den kontrol edin.', 'Anneme parfüm, çiçeksi sever, hafif olsun'],
    ['Ürün sayfası asistanı', 'Fiyatın hemen altında, ana aramadan bağımsız: uygunluk, alternatif, karşılaştırma, tamamlayıcı ve kampanya.', null, 'Hydra Water Plump Jel Krem', 'pdp.html?id=38184'],
    ['Poltio Echoes', 'Cilt Bakım Rutini Bulucu ya da İndirim Bulucu yanıtlarıyla ürün sayfasında “neden size uygun”. Yapay zekâ araması olmadan da çalışır.', null, 'Cilt Bakım Rutini Bulucu', 'finder:a6bf82ae-d16d-4e2f-bc99-780a55cdf384'],
    ['Arama analitiği', 'Yazılan her prompt, sonuçsuz aramalar ve kampanya aramaları.', null, 'Analitiği aç', 'analytics.html'],
  ];
  $('[data-scen]').innerHTML = SCEN.map(([t, d, ask, label, go]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span>${ask ? `<button type="button" class="link-btn" data-ak-ask="${esc(ask)}">“${esc(ask)}”</button>`
    : go === 'focus' ? `<button type="button" class="link-btn" data-focus>${esc(label)}</button>` : go.startsWith('finder:') ? `<button type="button" class="link-btn" data-finder="${go.slice(7)}">${esc(label)}</button>` : `<a class="link-btn" href="${go}">${esc(label)}</a>`}</li>`).join('');
  document.addEventListener('click', e => { if (e.target.closest('[data-focus]')) { Ask.open(''); } });

  /* The shelf follows memory: picks for the shopper's skin once known, otherwise the moisturisers on sale. */
  function shelf() {
    const s = M.slots('self');
    const known = s.skin || s.concern || s.age;
    const list = known ? B.moist(s, '').list.map(x => ({ p: x.p, why: x.why.slice(0, 2).join(' · ') })) : C.moist.map(p => ({ p }));
    $('[data-shelf-title]').textContent = known ? 'Cildiniz için seçtiklerimiz' : 'Nemlendiriciler';
    $('[data-shelf-sub]').textContent = known ? `Hatırladıklarıma göre: ${Object.entries(s).filter(([k]) => B.SLOTS[k] && ['skin', 'concern', 'age'].includes(k)).map(([k, v]) => B.label(k, v).toLocaleLowerCase('tr-TR')).join(', ')}` : 'Gündüz ve gece kremleri, cilt tipinize göre';
    $('[data-shelf]').innerHTML = list.slice(0, 4).map(x => Ui.card(x.p, { why: x.why })).join('');
  }
  M.onChange(shelf);
  shelf();
})();
