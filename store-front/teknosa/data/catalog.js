/* Teknosa catalog for the Poltio concept demo. Product names, brands, prices, list prices, ratings, review counts,
   photos and product pages are teknosa.com's own listings (December 2026, best sellers per category). Specs and tags
   are read from the listing names; "owners like you" data is simulated. */
(function (root) {
  const IMG = 'https://reimg-teknosa-cloud-prod.mncdn.com/mnresize/600/600/productimage/';
  const SITE = 'https://www.teknosa.com/';

  /* ---------- Departments: the first onboarding question narrows the store to one ---------- */
  const DEPTS = [
    { key: 'mobile', title: 'Telefon & Giyilebilir', hint: 'Telefon, kulaklık, akıllı saat', cats: ['phone', 'headphone', 'watch'], pic: '100000058783' },
    { key: 'computer', title: 'Bilgisayar & Tablet', hint: 'Laptop, oyun bilgisayarı, tablet', cats: ['laptop', 'tablet'], pic: '100000061737' },
    { key: 'tv', title: 'TV & Görüntü', hint: '4K, QLED, Mini LED, OLED', cats: ['tv'], pic: '100000063216' },
    { key: 'white', title: 'Beyaz Eşya', hint: 'Buzdolabı, çamaşır, kurutma, bulaşık', cats: ['fridge', 'washer', 'dryer', 'dishwasher'], pic: '115080213' },
    { key: 'home', title: 'Ev Aletleri', hint: 'Süpürge, airfryer, kahve', cats: ['vacuum', 'airfryer', 'coffee'], pic: '100000063635' },
    { key: 'climate', title: 'İklimlendirme', hint: 'Klima', cats: ['aircon'], pic: '100000056752' },
    { key: 'care', title: 'Kişisel Bakım', hint: 'Saç kurutma ve şekillendirme', cats: ['hair'], pic: '100000057756' },
    { key: 'help', title: 'Henüz karar vermedim', hint: 'Hepsini göster', cats: null },
  ];

  const PRIORITIES = [
    { key: 'deal', title: 'Kampanyalı ürünler', hint: 'İndirimdeki modeller' },
    { key: 'rated', title: 'Çok beğenilenler', hint: 'Yüksek puanlı, bol yorumlu' },
    { key: 'performance', title: 'Yüksek performans', hint: 'Güçlü işlemci, akıcı kullanım' },
    { key: 'camera', title: 'İyi kamera', hint: 'Fotoğraf ve video için' },
    { key: 'storage', title: 'Bol depolama', hint: 'Fotoğraf, oyun, dosya için alan' },
    { key: 'gaming', title: 'Oyun', hint: 'Yüksek FPS, yüksek yenileme hızı' },
    { key: 'portable', title: 'Hafif ve taşınabilir', hint: 'Çantada, seyahatte' },
    { key: 'anc', title: 'Gürültü engelleme', hint: 'Aktif gürültü engelleme (ANC)' },
    { key: 'battery', title: 'Uzun pil ömrü', hint: 'Günlerce şarj istemesin' },
    { key: 'smart', title: 'Akıllı kontrol', hint: 'Wi-Fi, uygulama, akıllı özellikler' },
    { key: 'energy', title: 'Enerji tasarrufu', hint: 'Düşük fatura, inverter, A sınıfı' },
    { key: 'quiet', title: 'Sessiz çalışma', hint: 'Gece bile rahatsız etmesin' },
    { key: 'nofrost', title: 'No Frost', hint: 'Karlanma yapmayan buzdolabı' },
    { key: 'steam', title: 'Buhar, daha az ütü', hint: 'Buharlı programlar' },
    { key: 'dry', title: 'Daha iyi kurutma', hint: 'Kapağı otomatik açılan bulaşık makinesi' },
    { key: 'mop', title: 'Islak temizlik', hint: 'Paspaslı ya da ıslak-kuru süpürge' },
    { key: 'pet', title: 'Evcil hayvan tüyü', hint: 'Güçlü emiş, tüy başlığı' },
    { key: 'milk', title: 'Sütlü kahveler', hint: 'Latte, cappuccino' },
    { key: 'care', title: 'Saç sağlığı', hint: 'İyonik, ısı kontrollü' },
  ];
  // Must-haves that mean something for each category (no "No Frost" on a phone).
  const PRIORITY_FOR = {
    phone: ['performance', 'camera', 'storage', 'rated', 'deal'],
    laptop: ['performance', 'gaming', 'portable', 'storage', 'rated', 'deal'],
    tablet: ['performance', 'portable', 'storage', 'rated', 'deal'],
    tv: ['gaming', 'rated', 'deal'],
    headphone: ['anc', 'rated', 'deal'],
    watch: ['battery', 'rated', 'deal'],
    fridge: ['nofrost', 'rated', 'deal'],
    washer: ['energy', 'steam', 'smart', 'rated', 'deal'],
    dryer: ['energy', 'steam', 'rated', 'deal'],
    dishwasher: ['energy', 'dry', 'rated', 'deal'],
    vacuum: ['mop', 'pet', 'smart', 'rated', 'deal'],
    airfryer: ['smart', 'rated', 'deal'],
    coffee: ['milk', 'rated', 'deal'],
    aircon: ['energy', 'quiet', 'smart', 'rated', 'deal'],
    hair: ['care', 'portable', 'rated', 'deal'],
  };
  // "Henüz karar vermedim": the must-haves that make sense across the whole store.
  const PRIORITY_HELP = ['deal', 'rated', 'performance', 'energy', 'smart', 'portable', 'quiet', 'battery'];

  const questions = [
    {
      key: 'type', scope: 'store', short: 'Aradığın', title: 'Bugün ne arıyorsun?', type: 'image',
      answers: DEPTS.map(d => ({ key: d.key, title: d.title, hint: d.hint, visual: d.key })),
    },
    // Sub-category: answers are the chosen department's categories (Profile.onboardingQuestions narrows them).
    { key: 'sub', scope: 'store', short: 'Ürün', title: 'Hangi ürüne bakıyorsun?', type: 'image', answers: [] },
    {
      key: 'household', scope: 'store', short: 'Hane', title: 'Evde kaç kişi yaşıyorsunuz?', type: 'chips', sub: 'Buzdolabı, çamaşır ve kurutma makinesi, airfryer boyutu buna göre seçilir',
      answers: [
        { key: '1', title: '1–2 kişi', hint: 'Tek başına ya da çift' },
        { key: '3', title: '3–4 kişi', hint: 'Çekirdek aile' },
        { key: '5', title: '5 kişi ve üzeri', hint: 'Kalabalık aile' },
      ],
    },
    {
      key: 'eco', scope: 'store', short: 'Ekosistem', title: 'Hangi ekosistemi kullanıyorsun?', type: 'chips', sub: 'Telefon, saat, kulaklık ve bilgisayar birbiriyle uyumlu olsun',
      answers: [
        { key: 'apple', title: 'Apple', hint: 'iPhone, Mac, iPad' },
        { key: 'other', title: 'Android / Windows', hint: 'Samsung, Xiaomi, Huawei, Windows' },
        { key: 'any', title: 'Fark etmez', hint: 'İkisine de açığım' },
      ],
    },
    {
      key: 'budget', scope: 'store', short: 'Bütçe', title: 'Bütçen nasıl?', type: 'chips', sub: 'Her kategoride kendi fiyat aralığına göre uygulanır',
      answers: [
        { key: 'eco', title: 'Uygun fiyatlı olsun', hint: 'Fiyat/performans odaklı' },
        { key: 'mid', title: 'Orta segment', hint: 'Dengeli fiyat, iyi özellikler' },
        { key: 'top', title: 'En iyisi olsun', hint: 'Üst segment, amiral gemisi' },
        { key: 'any', title: 'Fark etmez', hint: 'Önce ihtiyacım' },
      ],
    },
    { key: 'priorities', scope: 'store', short: 'Öncelikler', title: 'Senin için en önemli ne?', sub: 'İstediğin kadar seç', type: 'chips', multi: true, answers: PRIORITIES },
    // Category questions: asked on list pages, in Teknosa'ya Sor and on the home page once the category is known.
    { key: 'gb', scope: 'search', short: 'Depolama', title: 'Ne kadar depolama alanı lazım?', type: 'chips', answers: [
      { key: 'g128', title: '128 GB', hint: 'Mesajlaşma, sosyal medya' }, { key: 'g256', title: '256 GB', hint: 'Bol fotoğraf ve video' }, { key: 'g512', title: '512 GB ve üzeri', hint: '4K video, oyun, arşiv' }] },
    { key: 'use', scope: 'search', short: 'Kullanım', title: 'Bilgisayarı en çok ne için kullanacaksın?', type: 'chips', answers: [
      { key: 'daily', title: 'Günlük, ofis, okul', hint: 'İnternet, Office, ders' }, { key: 'gaming', title: 'Oyun', hint: 'Ekran kartlı oyun bilgisayarı' }, { key: 'creative', title: 'Tasarım ve video kurgu', hint: 'Güçlü işlemci, iyi ekran' }] },
    { key: 'lapsize', scope: 'search', short: 'Ekran', title: 'Hangi ekran boyutu?', type: 'chips', answers: [
      { key: 's13', title: '13–14 inç', hint: 'Hafif, taşıması kolay' }, { key: 's15', title: '15–16 inç', hint: 'En yaygın boyut' }, { key: 's17', title: '17 inç ve üzeri', hint: 'Masaüstü yerine' }] },
    { key: 'tabsize', scope: 'search', short: 'Ekran', title: 'Tablet ekranı ne büyüklükte olsun?', type: 'chips', answers: [
      { key: 'small', title: '11 inç ve altı', hint: 'Tek elle, yolda' }, { key: 'large', title: '12 inç ve üzeri', hint: 'Film, çizim, çoklu görev' }] },
    { key: 'tvsize', scope: 'search', short: 'Ekran boyutu', title: 'Hangi ekran boyutu?', type: 'chips', answers: [
      { key: 't43', title: '43 inç ve altı', hint: 'Yatak odası, mutfak' }, { key: 't55', title: '50–55 inç', hint: 'Orta boy salon' }, { key: 't65', title: '65 inç', hint: 'Geniş salon' }, { key: 't75', title: '75 inç ve üzeri', hint: 'Ev sineması' }] },
    { key: 'panel', scope: 'search', short: 'Panel', title: 'Hangi panel teknolojisi?', type: 'chips', answers: [
      { key: 'led', title: 'LED', hint: 'Uygun fiyatlı 4K' }, { key: 'qled', title: 'QLED', hint: 'Canlı renkler' }, { key: 'miniled', title: 'Mini LED', hint: 'Yüksek parlaklık, derin siyah' }, { key: 'oled', title: 'OLED', hint: 'Mükemmel siyah, oyun' }] },
    { key: 'hpstyle', scope: 'search', short: 'Kulaklık tipi', title: 'Nasıl bir kulaklık?', type: 'chips', answers: [
      { key: 'inear', title: 'Kulak içi (TWS)', hint: 'Cepte taşınır' }, { key: 'overear', title: 'Kulak üstü', hint: 'Uzun dinleme, güçlü ses' }] },
    { key: 'wfor', scope: 'search', short: 'Kullanım', title: 'Saati ne için kullanacaksın?', type: 'chips', answers: [
      { key: 'daily', title: 'Günlük kullanım, bildirim', hint: 'Arama, mesaj, ödeme' }, { key: 'sport', title: 'Spor ve sağlık takibi', hint: 'Adım, nabız, uyku' }, { key: 'kids', title: 'Çocuğum için', hint: 'Konum takibi, arama' }] },
    { key: 'fstyle', scope: 'search', short: 'Buzdolabı tipi', title: 'Nasıl bir buzdolabı?', type: 'chips', answers: [
      { key: 'bottom', title: 'Alttan donduruculu', hint: 'Taze gıda göz hizasında' }, { key: 'top', title: 'Üstten donduruculu', hint: 'Klasik düzen' }, { key: 'mini', title: 'Mini buzdolabı', hint: 'Ofis, yurt, yazlık' }] },
    { key: 'wcolor', scope: 'search', short: 'Renk', title: 'Hangi renk evine uyar?', type: 'chips', answers: [
      { key: 'white', title: 'Beyaz' }, { key: 'inox', title: 'Inox / gri' }, { key: 'dark', title: 'Siyah / antrasit' }] },
    { key: 'vtype', scope: 'search', short: 'Süpürge tipi', title: 'Nasıl bir süpürge?', type: 'chips', answers: [
      { key: 'robot', title: 'Robot süpürge', hint: 'Sen yokken temizlesin' }, { key: 'stick', title: 'Dikey şarjlı', hint: 'Kablosuz, hafif' }, { key: 'canister', title: 'Kablolu süpürge', hint: 'Toz torbalı ya da torbasız, güçlü emiş' }] },
    { key: 'aftype', scope: 'search', short: 'Airfryer tipi', title: 'Nasıl bir airfryer?', type: 'chips', answers: [
      { key: 'single', title: 'Tek hazneli', hint: 'Klasik çekmece' }, { key: 'dual', title: 'Çift hazneli', hint: 'İki yemek birden' }, { key: 'combi', title: 'Fırın / multicooker', hint: 'Pişirir, kızartır, ızgara yapar' }] },
    { key: 'ctype', scope: 'search', short: 'Makine tipi', title: 'Ne demlemek istiyorsun?', type: 'chips', answers: [
      { key: 'turk', title: 'Türk kahvesi', hint: 'Köpüklü, taşırmadan' }, { key: 'filter', title: 'Filtre kahve', hint: 'Sürahi ile' }, { key: 'espresso', title: 'Espresso', hint: 'Tam otomatik, öğütücülü' }, { key: 'tea', title: 'Çay', hint: 'Demlikli çay makinesi' }] },
    { key: 'room', scope: 'search', short: 'Oda büyüklüğü', title: 'Klima hangi büyüklükte bir odaya?', type: 'chips', answers: [
      { key: 'r9', title: '15 m²’ye kadar', hint: '9.000 BTU' }, { key: 'r12', title: '15–25 m²', hint: '12.000 BTU' }, { key: 'r18', title: '25–35 m²', hint: '18.000 BTU' }, { key: 'r24', title: '35 m² üzeri', hint: '24.000 BTU' }] },
    { key: 'htype', scope: 'search', short: 'Ürün tipi', title: 'Saçın için ne arıyorsun?', type: 'chips', answers: [
      { key: 'dryer', title: 'Saç kurutma makinesi', hint: 'Fön' }, { key: 'straight', title: 'Düzleştirici', hint: 'Pürüzsüz, düz saç' }, { key: 'curl', title: 'Maşa', hint: 'Bukle ve dalga' }, { key: 'multi', title: 'Çok amaçlı şekillendirici', hint: 'Kurutur, şekillendirir' }] },
  ];

  const MOB = ['eco', 'budget', 'priorities'];
  const HOME = ['household', 'budget', 'priorities'];
  const ANY = ['budget', 'priorities'];
  /* kind: the question asked on the home page right after the shopper picks this sub-category ("Robot mu, dikey mi?").
     pic: the best seller shown on its answer tile. */
  const categories = [
    { key: 'phone', dept: 'mobile', title: 'Cep telefonu', plural: 'Cep Telefonları', applies: MOB, questions: ['gb'], kind: 'gb', pic: '100000058783', path: 'cep-telefonu-c-100001', line: 'iPhone, Samsung Galaxy ve Xiaomi, 128 GB’tan 1 TB’a.' },
    { key: 'headphone', dept: 'mobile', title: 'Kulaklık', plural: 'Bluetooth Kulaklıklar', applies: MOB, questions: ['hpstyle'], kind: 'hpstyle', pic: '100000058886', path: 'bluetooth-kulaklik-c-10000601', line: 'AirPods, JBL, Huawei, Marshall; kulak içi ve kulak üstü.' },
    { key: 'watch', dept: 'mobile', title: 'Akıllı saat', plural: 'Akıllı Saatler', applies: MOB, questions: ['wfor'], kind: 'wfor', pic: '100000058937', path: 'akilli-saat-c-100004001', line: 'Apple Watch, Huawei Watch, çocuk saatleri.' },
    { key: 'laptop', dept: 'computer', title: 'Laptop', plural: 'Laptoplar', applies: MOB, questions: ['use', 'lapsize'], kind: 'use', pic: '100000061737', path: 'laptop-notebook-c-116004', line: 'MacBook, ofis laptopları ve RTX’li oyun bilgisayarları.' },
    { key: 'tablet', dept: 'computer', title: 'Tablet', plural: 'Tabletler', applies: MOB, questions: ['tabsize'], kind: 'tabsize', pic: '125047702', path: 'tablet-c-116012', line: 'iPad, Galaxy Tab, Xiaomi ve Lenovo tabletler.' },
    { key: 'tv', dept: 'tv', title: 'Televizyon', plural: 'Televizyonlar', applies: ANY, questions: ['tvsize', 'panel'], kind: 'tvsize', pic: '100000063216', path: 'televizyon-c-101001', line: '43’ten 85 inçe; QLED, Mini LED ve OLED.' },
    { key: 'fridge', dept: 'white', title: 'Buzdolabı', plural: 'Buzdolapları', applies: HOME, questions: ['fstyle', 'wcolor'], kind: 'fstyle', pic: '115080213', path: 'buzdolabi-c-10301', line: 'No Frost, alttan ve üstten donduruculu, mini.' },
    { key: 'washer', dept: 'white', title: 'Çamaşır makinesi', plural: 'Çamaşır Makineleri', applies: HOME, questions: ['wcolor'], kind: null, pic: '115026169', path: 'camasir-makinesi-c-1030202', line: '9’dan 11 kg’a; buharlı, Wi-Fi’lı ve A enerji sınıfı modeller.' },
    { key: 'dryer', dept: 'white', title: 'Kurutma makinesi', plural: 'Kurutma Makineleri', applies: HOME, questions: ['wcolor'], kind: null, pic: '100000064332', path: 'kurutma-makinesi-c-1030201', line: 'Isı pompalı, 8’den 11 kg’a; Grundig, Electrolux, LG, Bosch.' },
    { key: 'dishwasher', dept: 'white', title: 'Bulaşık makinesi', plural: 'Bulaşık Makineleri', applies: HOME, questions: ['wcolor'], kind: 'wcolor', pic: '115037807', path: 'bulasik-makinesi-c-10303', line: '14 kişilik solo modeller, beyaz, inox ve gri.' },
    { key: 'vacuum', dept: 'home', title: 'Süpürge', plural: 'Elektrikli Süpürgeler', applies: ANY, questions: ['vtype'], kind: 'vtype', pic: '100000063635', path: 'elektrikli-supurge-c-117005', line: 'Robot, dikey şarjlı ve kablolu; Dyson, Roborock, Dreame, Philips.' },
    { key: 'airfryer', dept: 'home', title: 'Airfryer', plural: 'Airfryer’lar', applies: HOME, questions: ['aftype'], kind: 'aftype', pic: '120412509', path: 'fritoz-airfryer-c-117003012', line: 'Tek ve çift hazneli, XXL ve multicooker.' },
    { key: 'coffee', dept: 'home', title: 'Çay ve kahve makinesi', plural: 'Çay ve Kahve Makineleri', applies: ANY, questions: ['ctype'], kind: 'ctype', pic: '120460570', path: 'cay-kahve-makinesi-c-117004', line: 'Türk kahvesi, filtre kahve, espresso ve çay.' },
    { key: 'aircon', dept: 'climate', title: 'Klima', plural: 'Klimalar', applies: ANY, questions: ['room'], kind: 'room', pic: '100000056752', path: 'klima-c-117007002', line: '9.000’den 24.000 BTU’ya inverter klimalar.' },
    { key: 'hair', dept: 'care', title: 'Saç bakım ürünü', plural: 'Saç Bakım Ürünleri', applies: ANY, questions: ['htype'], kind: 'htype', pic: '100000057756', path: 'kisisel-bakim-c-118', line: 'Saç kurutma, düzleştirici, maşa, Airwrap.' },
  ];
  const DEPT_ALL = categories.map(c => c.key);
  DEPTS.forEach(d => { if (!d.cats) d.cats = DEPT_ALL; });

  /* teknosa.com, December 2026: category|product id|brand|price|list price|rating|reviews|photo|page|name */
  const ROWS = `
phone|100000058776|Apple|118999||4.2|58|117159602|apple-iphone-17-pro-max-256gb-kozmik-turuncu-akilli-telefon|Apple iPhone 17 Pro Max 256GB Kozmik Turuncu Akıllı Telefon
phone|125079200|Apple|57999||4.7|88|81112405|apple-iphone-15-128gb-mavi-akilli-telefon|Apple iPhone 15 128GB Mavi Akıllı Telefon
phone|125079710|Apple|78999||4.8|33|95297116|apple-iphone-16-128gb-beyaz-akilli-telefon|Apple iPhone 16 128GB Beyaz Akıllı Telefon
phone|100000062355|Samsung|26999||4.8|4|100000062355/100000062355_3_MC/139885621.jpg|samsung-galaxy-a37-5g-8256gb-antrasit-akilli-telefon|Samsung Galaxy A37 5G 8/256GB Antrasit Akıllı Telefon
phone|100000064148|Xiaomi|12999||5|2|160701397|xiaomi-redmi-a7-pro-4128gb-siyah-akilli-telefon|Xiaomi Redmi A7 Pro 4/128GB Siyah Akıllı Telefon
phone|100000062358|Samsung|32999||3.7|3|139885653|samsung-galaxy-a57-5g-8256gb-buz-mavi-akilli-telefon|Samsung Galaxy A57 5G 8/256GB Buz Mavi Akıllı Telefon
phone|100000058134|Samsung|21999||5|3|117502795|samsung-galaxy-a17-5g-8256gb-mavi-akilli-telefon|Samsung Galaxy A17 5G 8/256GB Mavi Akıllı Telefon
phone|125076212|Apple|49999||4.8|22|101652866|apple-iphone-16e-128gb-beyaz-akilli-telefon|Apple iPhone 16E 128GB Beyaz Akıllı Telefon
phone|100000058783|Apple|89999||4.3|21|117174034|apple-iphone-17-256gb-beyaz-akilli-telefon|Apple iPhone 17 256GB Beyaz Akıllı Telefon
phone|100000065179|Apple|137999||4.3|6|157360361|apple-iphone-18-pro-256gb-burgonya-akilli-telefon|Apple iPhone 18 Pro 256GB Burgonya Akıllı Telefon
phone|100000058766|Apple|139999||3.5|8|117159928|apple-iphone-17-pro-max-512gb-gumus-akilli-telefon|Apple iPhone 17 Pro Max 512GB Gümüş Akıllı Telefon
phone|100000065177|Apple|166999||4.7|13|157361492|apple-iphone-18-pro-max-512gb-burgonya-akilli-telefon|Apple iPhone 18 Pro Max 512GB Burgonya Akıllı Telefon
phone|100000065169|Apple|149999||3.7|6|157361144|apple-iphone-18-pro-max-256gb-buzul-rengi-akilli-telefon|Apple iPhone 18 Pro Max 256GB Buzul Rengi Akıllı Telefon
phone|100000065022|Samsung|46999||0|0|158229914|samsung-galaxy-s26-fe-5g-8256gb-grafit-gri-akilli-telefon|Samsung Galaxy S26 FE 5G 8/256GB Grafit Gri Akıllı Telefon
phone|100000058767|Apple|132999||5|5|117159783|apple-iphone-17-pro-max-1tb-kozmik-turuncu-akilli-telefon|Apple iPhone 17 Pro Max 1TB Kozmik Turuncu Akıllı Telefon
phone|100000062965|Xiaomi|59999||3.7|3|143975913|xiaomi-17t-12g256gb-opal-beyazi-akilli-telefon|Xiaomi 17T 12G+256GB Opal Beyazı Akıllı Telefon
phone|100000064810|Xiaomi|24999||5|2|161329112|xiaomi-redmi-note-17-4g-6256g-siyah-akilli-telefon|Xiaomi Redmi Note 17 4G 6/256G Siyah Akıllı Telefon
laptop|100000061309|Asus|33999||3.3|3|153429525|asus-vivobook-go-15-e1504fa-bq4462w-amd-r5-8gb-512gb-ssd-156-fhd-w11-notebook|Asus Vivobook Go 15 E1504FA-BQ4462W AMD R5 8GB 512GB SSD 15.6'' FHD W11 Notebook
laptop|100000061737|Apple|84999||0|0|136141953|apple-13-inch-macbook-air-m5-chip-10-core-cpu-8-core-gpu-16gb-512gb-ssd-silver-mdh74tua|Apple 13-inch MacBook Air M5 Chip 10-Core CPU 8-Core GPU 16GB 512GB SSD Silver MDH74TU/A
laptop|100000066509|Apple|84999||0|0|100000066509/100000066509_0_MC/050546c1.png|apple-153-inch-macbook-air-m5-chip-with-10-core-cpu-and-10-core-gpu-16gb-ram-512gb-ssd-70watt-midnight-z1lw000zy|Apple 15.3-INCH Macbook Air M5 Chip With 10-Core CPU AND 10-CORE GPU 16GB Ram 512GB SSD 70Watt Midnight Z1LW000ZY
laptop|100000063075|Acer|17999||0|0|153449842|acer-aspire-lite-al15-32-n4500-fhd-uma-4gb-ram-128-ssd-156-w11h-notebook|Acer Aspire Lite Al15-32 N4500 FHD UMA 4GB Ram 128 SSD 15.6'' W11H Notebook
laptop|100000061748|Apple|199999||3.7|3|136123726|apple-16-inch-macbook-pro-m5-pro-chip-18-core-cpu-20-core-gpu-24gb-1tb-ssd-silver-mge44tua|Apple 16-inch MacBook Pro M5 Pro Chip 18-Core CPU 20-Core GPU 24GB 1TB SSD Silver MGE44TU/A
laptop|100000061858|Apple|45999||5|1|136200835|apple-13-inch-macbook-neo-a18-pro-chip-6-core-cpu-5-core-gpu-8gb-256gb-ssd-blush-mhfh4tua|Apple 13-inch MacBook Neo A18 Pro Chip 6-Core CPU 5-Core GPU 8GB 256GB SSD Blush MHFH4TU/A
laptop|100000063418|Asus|27999||0|0|100000063418/100000063418_0_MC/2f9e2855.jpg|asus-vivobook-go-15-e1504ta-bq265w-156-intel-n150-8gb-256gb-ssd-fhd-windows-11-dizustu-bilgisayar|Asus Vivobook Go 15 E1504TA-BQ265W 15.6" Intel N150 8GB 256GB SSD FHD Windows 11 Dizüstü Bilgisayar
laptop|786378592|Acer|35999||5|1|786378592/786378592_0_MC/cf4195f867e84b96ba52cf26ad6b6da8.jpg|acer-aspire-lite-nxdlmey001-amd-ryzen-7-5825u-156-16-gb-ram-512-gb-ssd-60hz-fhd-w11h-tasinabilir-bilgisayar|Acer Aspire Lite NX.DLMEY.001 AMD Ryzen 7 5825U 15.6" 16 GB RAM 512 GB SSD 60Hz FHD W11H Taşınabilir Bilgisayar
laptop|100000065849|Asus|39999||0|0|162027843|asus-vivobook-15-x1504ma-bq1256w-intel-core-5-320-16gb-ram-512gb-ssd-fhd-windows-11-notebook|Asus Vivobook 15 X1504MA-BQ1256W Intel Core 5 320 16GB RAM 512GB SSD FHD Windows 11 Notebook
laptop|125035436|Asus|89999||5|2|100478809|asus-vivobook-s-14-s5406sa-qd146w-intel-ultra-7-32gb-ram-1tb-ssd-intel-arc-graphics-14-oled-w11-siyah-notebook|Asus Vivobook S 14 S5406SA-QD146W Intel Ultra-7 32GB Ram 1TB SSD Intel ARC Graphics 14" OLED W11 Siyah Notebook
laptop|100000061774|Apple|99999||5|1|136142028|apple-15-inch-macbook-air-m5-chip-10-core-cpu-10-core-gpu-16gb-512gb-ssd-midnight-mdvh4tua|Apple 15-inch MacBook Air M5 Chip 10-Core CPU 10-Core GPU 16GB 512GB SSD Midnight MDVH4TU/A
laptop|125034510|Casper|33999||4.3|3|101072661|casper-nirvana-x6007430-8e00t-g-f-amd-ryzen-5-7430u-8gb-ram-480gb-ssd-w11-gri-notebook|Casper Nirvana X600.7430-8E00T-G-F AMD RYZEN 5 7430U 8GB RAM 480GB SSD W11 Gri Notebook
laptop|100000061289|Asus|123999||0|0|100000061289/100000061289_0_MC/8229c814.jpg|asus-zenbook-s-14-ux5406aa-sw214w-ultra-9-386h-32gb-ram-1tb-ssd-14-3k-oled|ASUS Zenbook S 14 UX5406AA-SW214W - Ultra 9 386H / 32GB RAM / 1TB SSD / 14" 3K OLED
laptop|100000065439|HP|39999||1|1|157009516|hp-omnibook-3-dz7m6ea-core-5-315-16gb-ram-512gb-ssd-16-intel-graphics-gumus-windows-11-home-notebook|HP OmniBook 3 DZ7M6EA Core 5-315 16GB RAM 512GB SSD 16" Intel Graphics Gümüş Windows 11 Home Notebook
laptop|100000060539|Asus|35999||5|2|133196081|asus-x1504va-bq5382w-intel-core-5-120u-8gb-ram-512gb-ssd-156-fhd-w11-notebook|Asus X1504VA-BQ5382W Intel Core 5-120U 8GB RAM 512GB SSD 15.6'' FHD W11 Notebook
laptop|125037857|Casper|46999|48999|0|0|102808330|casper-nirvana-s1001342-bq00p-g-f-intel-core-i5-13420h-16gb-ram-1tb-ssd-16-fhd-w11-gri-notebook|Casper Nirvana S100.1342-BQ00P-G-F Intel Core i5-13420H 16GB RAM 1TB SSD 16" FHD W11 Gri Notebook
laptop|100000064610|Asus|55999||0|0|100000064610/100000064610_0_MC/26cc85ba.jpg|asus-vivobook-s14-s5452ma-tm214w-intel-core-7-350-16gb-ram-512gb-ssd-14-windows-11-home-notebook|Asus Vivobook S14 S5452MA-TM214W Intel Core 7-350 16GB RAM 512GB SSD 14" Windows 11 Home Notebook
laptop|100000061738|Apple|119999||0|0|136125702|apple-13-inch-macbook-air-m5-chip-10-core-cpu-10-core-gpu-24gb-1tb-ssd-silver-mdh94tua|Apple 13-inch MacBook Air M5 Chip 10-Core CPU 10-Core GPU 24GB 1TB SSD Silver MDH94TU/A
laptop|100000065880|Asus|84999||0|0|100000065880/100000065880_0_MC/3d391357.jpg|asus-tuf-gaming-a16-fa608uhi-tu183w-ryzen-7-260-16gb-ram-512gb-ssd-geforce-rtx-5050-8gb-16-windows-11-gaming-notebook|Asus TUF Gaming A16 FA608UHI-TU183W Ryzen 7 260 16GB RAM 512GB SSD GeForce RTX 5050 8GB 16" Windows 11 Gaming Notebook
laptop|100000063977|Lenovo|99999||0|0|143475207|lenovo-loq-15irx10-i7-13645hx-16gb-ram-1tb-ssd-rtx5060-8gb-156fhd-w11-83je01bdtr-gaming-notebook|Lenovo LOQ 15IRX10 I7-13645HX 16GB RAM 1TB SSD RTX5060 8GB 15.6''FHD W11 83JE01BDTR Gaming Notebook
laptop|100000065980|Acer|74999||0|0|126988633|acer-nitro-v-15-anv15-52-core-i7-13620h-16gb-ram-512gb-ssd-rtx-5060-8gb-156-165hz-freedos-gaming-notebook|Acer Nitro V 15 ANV15-52 Core i7-13620H 16GB RAM 512GB SSD RTX 5060 8GB 15,6" 165Hz FreeDOS Gaming Notebook
laptop|100000064261|Acer|49999||0|0|100000064261/100000064261_0_MC/067c1082.jpg|acer-nitro-lite-nl16-71g-i5-13420h-8gb-ram-512gb-ssd-rtx3050-156-165hz-w11h-gaming-notebook|Acer Nitro Lite NL16-71G I5-13420H 8GB RAM 512GB SSD RTX3050 15.6'' 165HZ W11H Gaming Notebook
laptop|100000061003|Casper|73999|75999|0|0|133013854|casper-excalibur-g8701362-bea0a-i7-13620h-16gb-ddr5-480gb-ssd-rtx4050-156-full-hd-gaming-notebook|Casper Excalibur G870.1362-BEA0A-C i7-13620H 16GB DDR5 480GB SSD RTX4050 15.6" Full HD Gaming Notebook
laptop|785409733|Monster|99999||0|0|785409733/785409733_0_MC/41efe89da52248f685f842e489421280.png|monster-tulpar-t7-v2641-intel-core-ultra-9-185h-16gb-ram-1tb-ssd-8gb-rtx-5060-windows-11-home-173-fhd-144hz-oyun-bilgisayari|Monster Tulpar T7 V26.4.1 Intel Core Ultra 9 185H 16GB RAM 1TB SSD 8GB RTX 5060 Windows 11 Home 17,3" FHD 144Hz Oyun Bilgisayarı
laptop|100000061321|Lenovo|137999||0|0|127483177|lenovo-legion-5-15irx10-i7-13650hx-32gb-ram-1tb-ssd-rtx5070-8gb-oled-151-w11-83ly009ltr-gaming-notebook|Lenovo Legion 5 15IRX10 i7-13650HX 32GB RAM 1TB SSD RTX5070 8GB OLED 15.1'' W11 83LY009LTR Gaming Notebook
laptop|100000065904|HP|89999||0|0|100000065904/100000065904_0_MC/b37d9b9d.jpg|hp-hyperx-omen-r7-260-16gb-ram-512gb-ssd-rtx5060-153-2k-w11h-d62c7ea-siyah-gaming-notebook|HP HyperX OMEN R7-260 16GB RAM 512GB SSD RTX5060 15,3'' 2K W11H D62C7EA Siyah Gaming Notebook
tablet|125047702|Apple|31999||4.3|29|102797440|apple-ipad-a16-11-inch-wi-fi-128gb-blue-md4a4tua|Apple iPad A16 11-Inch Wi-Fi 128GB - Blue MD4A4TU/A
tablet|100000053803|Samsung|24999||4.6|10|104115746|samsung-galaxy-tab-s10-fe-8128-gb-gray-tablet-sm-x520|Samsung Galaxy Tab S10 FE 8/128 GB Gray Tablet - SM-X520
tablet|125047705|Apple|36999||4.5|11|102797476|apple-ipad-a16-11-inch-wi-fi-256gb-silver-md4g4tua|Apple iPad A16 11-Inch Wi-Fi 256GB - Silver MD4G4TU/A
tablet|100000060309|Samsung|13999||5|5|126001855|samsung-galaxy-tab-a118gb256gb-gumus|Samsung Galaxy Tab A11+_8GB+256GB Gümüş
tablet|100000059195|Xiaomi|10999||5|1|100000059195/100000059195_0_MC/96f465c0.png|xiaomi-redmi-pad-2-4128gb-gri|Xiaomi Redmi Pad 2 4+128GB Gri
tablet|100000062443|TCL|11999||5|1|139950354|tcl-tab-a1-plus-6-gb-ram-6-gb-genisletilebilir-ram-128-gb-24k-122-tablet|TCL Tab A1 Plus 6 GB RAM 6 GB Genişletilebilir Ram 128 GB 2.4K 12.2" Tablet
tablet|100000059068|Lenovo|14999||4.2|5|119888977|lenovo-idea-tab-8128-gb-11-25k-500nits-90hz-tablet-zafr0025tr|Lenovo Idea Tab 8/128 GB 11" 2.5K 500nits 90Hz Tablet ZAFR0025TR
tablet|100000059469|Samsung|8999||4.4|7|119745267|samsung-galaxy-tab-a118gb128gb-gb-silver|Samsung Galaxy Tab A11_8GB+128GB GB Silver
tablet|100000061671|Apple|47499||3.4|5|136106606|apple-ipad-air-m4-11-inch-wi-fi-128gb-space-grey|Apple iPad Air M4 11 inch Wi Fi 128GB Space Grey
tablet|100000054426|Lenovo|26999||4.8|4|100000054426/100000054426_1_MC/113398204.jpg|lenovo-idea-tab-pro-22ghz-8gb-256gb-127inch-3k-android-tablet-zae40185tr|Lenovo Idea Tab Pro 2.2Ghz 8Gb 256Gb 12.7inch' 3K- Android Tablet ZAE40185TR
tablet|125047610|Lenovo|8999||3|2|102982164|lenovo-tab-101-wuxga-tft-lcd-mediatek-helio-g85-4gb128gb-android-14-or-later-luna-grey-tablet-zaeh0039tr|Lenovo Tab 10.1" Wuxga Tft LCD Mediatek Helio G85 4GB/128GB Android 14 Or Later Luna Grey Tablet ZAEH0039TR
tablet|100000059480|Samsung|6499||4.7|12|119745509|samsung-galaxy-tab-a114gb64gb-gb-silver|Samsung Galaxy Tab A11_4GB+64GB GB Silver
tablet|100000062987|Xiaomi|11199||4.2|5|153587303|xiaomi-redmi-pad-2-97-4g128-grafit-grisi-tablet|Xiaomi Redmi Pad 2 9.7 4G+128 Grafit Grisi Tablet
tablet|100000060696|Samsung|18499||4.8|4|135885666|samsung-galaxy-tab-s10-lite-sm-x400-6gb-ram-128gb-gumus-tablet|Samsung Galaxy Tab S10 Lite SM-X400 6GB RAM 128GB Gümüş Tablet
tv|100000062309|Preo|39999||4.1|8|142948837|preo-65pq38000-65-165-cm-ekran-4k-uhd-qled-google-tv|Preo 65PQ38000 65" 165 cm Ekran 4K UHD QLED Google TV
tv|100000064652|TCL|37999||3|3|156311702|tcl-50c6kgtv-50-127-ekran-4k-uhd-google-qd-miniled-tv|TCL 50C6KGTV 50" 127 Ekran 4K UHD Google QD-MiniLED TV
tv|100000062934|LG|65699||3.3|3|100000062934/100000062934_0_MC/270b7342.jpg|lg-75qned7eb3aapez-75-190-ekran-4k-uhd-webos-smart-miniled-tv|LG 75QNED7EB3A.APEZ 75" 190 Ekran 4K UHD WebOS Smart Miniled TV
tv|100000063216|LG|92299||3.7|3|161244822|lg-oled55c64laapdz-55-139-ekran-4k-uhd-webos-smart-oled-tv|LG OLED55C64LA.APDZ 55" 139 Ekran 4K UHD WebOS Smart OLED TV
tv|100000059834|Grundig|46999||4.2|5|122897476|grundig-65-gq-950a-65-165-ekran-4k-uhd-google-smart-qled-tv|Grundig 65 GQ 950A 65" 165 Ekran 4K UHD Google Smart QLED TV
tv|100000055023|TCL|69999||3.3|4|100000055023/100000055023_0_MC/aa61905a.jpg|tcl-65-c6k-premium-qd-mini-led-tv|TCL 65'' C6K Premium QD-Mini Led TV
tv|100000054884|Samsung|60999||5|3|100000054884/100000054884_2_MC/107243530.jpg|samsung-55qn70f-55-139-ekran-4k-uhd-neo-qled-tv|Samsung 55QN70F 55" 139 Ekran 4K UHD NEO QLED TV
tv|100000055054|Philips|79999|89999|0|0|105329153|philips-ambilight-tv-65oled76012-4k-uhd-oled-164cm-65-smart-tv-dolby-vision-dolby-atmos-titan-os|Philips Ambilight TV 65OLED760/12 4K UHD OLED 164cm 65" Smart TV Dolby Vision Dolby Atmos Titan OS
tv|100000065930|LG|76999||0|0|164779753|lg-75qned8mb6aapez-75-190-ekran-4k-uhd-webos-smart-qned-tv|LG 75QNED8MB6A.APEZ 75" 190 Ekran 4K UHD WebOS Smart QNED TV
tv|100000063230|Samsung|47999||0|0|149188056|samsung-65m70h-65-165-ekran-4k-uhd-mini-led-tv|Samsung 65M70H 65" 165 Ekran 4K UHD Mini Led TV
tv|100000065425|Grundig|20999||0|0|162146480|grundig-43-gqf-6600-43-108-ekran-fhd-google-smart-qled-tv|Grundig 43 GQF 6600 43" 108 Ekran FHD Google Smart QLED TV
tv|100000063196|Samsung|62999||0|0|149184299|samsung-65m80h-65-165-ekran-4k-uhd-mini-led-tv|Samsung 65M80H 65" 165 Ekran 4K UHD Mini Led TV
tv|100000055025|TCL|55999||3.7|6|105088410|tcl-65-p8k-4k-uhd-google-tv|TCL 65'' P8K 4K UHD Google TV
tv|100000062917|LG|103999||0|0|150614546|lg-oled65b65laapdz-65-165-ekran-4k-uhd-webos-smart-oled-tv|LG OLED65B65LA.APDZ 65" 165 Ekran 4K UHD WebOS Smart OLED TV
tv|100000063199|Samsung|40999||1|2|149189053|samsung-55m70h-55-139-ekran-4k-uhd-mini-led-tv|Samsung 55M70H 55" 139 Ekran 4K UHD Mini Led TV
tv|100000063198|Samsung|57999||5|1|149187578|samsung-75m70h-75-190-ekran-4k-uhd-mini-led-tv|Samsung 75M70H 75" 190 Ekran 4K UHD Mini Led TV
tv|100000063375|TCL|127799||5|1|145096346|tcl-85p8lgtv-85-214-ekran-4k-144hz-qled-google-qled-tv|TCL 85P8LGTV 85" 214 EKRAN 4K 144HZ QLED GOOGLE QLED TV
tv|100000063260|Samsung|105599||5|1|149179437|samsung-75qn80h-75-190-ekran-4k-uhd-neo-qled-tv|Samsung 75QN80H 75" 190 Ekran 4K UHD Neo QLED TV
headphone|145079498|Apple|6999||4.1|23|95663697|apple-airpods-mxp63tua-4-nesil-bluetooth-kulak-ici-kulaklik-sarj-kutusu|Apple Airpods MXP63TU/A 4. Nesil Bluetooth Kulak İçi Kulaklık Ve Şarj Kutusu
headphone|100000058886|Apple|14499||4.4|57|117190635|apple-airpods-pro-3-nesil-mfhp4tua-bluetooth-kulak-ici-kulaklik|Apple Airpods Pro 3. Nesil MFHP4TU/A Bluetooth Kulak İçi Kulaklık
headphone|145079499|Apple|8499||4.3|48|95663715|apple-airpods-mxp93tua-4-nesil-aktif-gurultu-engelleme-ozellikli-bluetooth-kulak-ici-kulaklik-sarj-kutusu|Apple Airpods MXP93TU/A 4. Nesil Aktif Gürültü Engelleme Özellikli Bluetooth Kulak İçi Kulaklık Ve Şarj Kutusu
headphone|125432658|Huawei|1999||5|11|99981651|huawei-freebuds-se-3-seramik-bej|Huawei Freebuds SE 3 Seramik Bej
headphone|125349018|JBL|2299||4.5|21|125349018/125349018_0_MC/75056658.png|jbl-tune-520bt-multi-connect-wireless-mor-kulaklik|JBL Tune 520bt Multi Connect Wireless Mor Kulaklık
headphone|100000061407|JBL|2890||3|2|119258874|jbl-tune-530bt-multi-connect-wireless-kulaklik-mavi|JBL Tune 530BT Multi Connect Wireless Kulaklık Mavi
headphone|100000061439|JBL|3299||5|3|122108958|jbl-tune-730bt-wireless-ct-oe-siyah-kulaklik|JBL Tune 730BT Wireless CT OE Siyah Kulaklık
headphone|145079759|JBL|3290||4.3|6|96829947|jbl-wave-buds2-ie-kablosuz-siyah-kulak-ici-kulaklik|JBL Wave Buds2 IE Kablosuz Siyah Kulak İçi Kulaklık
headphone|100000065356|Apple|11499||5|2|157354027|apple-airpods-5-nesil-mkft4tua-bluetooth-kulak-ici-kulaklik-kablosuz-sarj-kutusu|Apple Airpods 5. Nesil MKFT4TU/A Bluetooth Kulak İçi Kulaklık ve Kablosuz Şarj Kutusu
headphone|100000065339|Apple|9999||5|1|157354025|apple-airpods-5-nesil-mkfw4tua-bluetooth-kulak-ici-kulaklik|Apple Airpods 5. Nesil MKFW4TU/A Bluetooth Kulak İçi Kulaklık
headphone|125431839|Marshall|4829||4.2|5|90866997|marshall-major-v-bluetooth-oe-siyah-kulaklik|Marshall Major V Bluetooth OE Siyah Kulaklık
headphone|100000060761|Baseus|5999||3.4|5|125618393|baseus-inspire-sound-by-bose-xh1-anc-beyaz-kablosuz-kulak-ustu-kulaklik|Baseus Inspire Sound by Bose XH1 ANC Beyaz Kablosuz Kulak Üstü Kulaklık
headphone|100000060074|Huawei|4499|4999|5|1|122012908|huawei-freebuds-7i-beyaz|Huawei FreeBuds 7i Beyaz
headphone|145079756|JBL|4689||5|5|97120275|jbl-tune-buds2-siyah-kulak-ici-tws-kulaklik|JBL Tune Buds2 Siyah Kulak İçi TWS Kulaklık
watch|100000058937|Apple|16999||4.9|9|117154395|apple-watch-se-3-gps-40mm-yildiz-isigi-aluminyum-kasa-yildiz-isigi-spor-kordon-sm|Apple Watch SE 3 GPS 40mm Yıldız Işığı Alüminyum Kasa ve Yıldız Işığı Spor Kordon - S/M
watch|100000059014|Huawei|13999||5|3|117577933|huawei-watch-gt6-41-mm-akilli-saat-altin|Huawei Watch GT6 41 mm Akıllı Saat Altın
watch|100000062770|Huawei|8999||0|0|100000062770/100000062770_0_MC/86e1cff5.jpg|huawei-watch-fit-5-siyah-akilli-saat|Huawei Watch Fit 5 Siyah Akıllı Saat
watch|100000065075|Huawei|21799||0|0|156361772|huawei-watch-gt7-pro-46-mm-akilli-saat-siyah|Huawei Watch GT7 Pro 46 mm Akıllı Saat Siyah
watch|100000062772|Huawei|12999||4|1|100000062772/100000062772_0_MC/6d4db07a.jpg|huawei-watch-fit-5-pro-siyah-akilli-saat|Huawei Watch Fit 5 Pro Siyah Akıllı Saat
watch|100000065289|Apple|16999||5|3|158054759|apple-watch-se-3-gps-40mm-yildiz-isigi-aluminyum-kasa-kum-beji-spor-kordon-sm|Apple Watch SE 3 GPS 40mm Yıldız Işığı Alüminyum Kasa ve Kum Beji Spor Kordon - S/M
watch|100000058919|Apple|21999||4.9|9|117155031|apple-watch-series-11-gps-42mm-gumus-aluminyum-kasa-sis-moru-spor-kordon-sm|Apple Watch Series 11 GPS 42mm Gümüş Alüminyum Kasa ve Sis Moru Spor Kordon - S/M
watch|100000058928|Apple|14999||5|4|117154425|apple-watch-se-3-gps-44mm-gece-yarisi-aluminyum-kasa-gece-yarisi-spor-kordon-ml|Apple Watch SE 3 GPS 44mm Gece Yarısı Alüminyum Kasa ve Gece Yarısı Spor Kordon - M/L
watch|100000060328|Honor|1999||4.9|10|126814393|honor-choice-watch-2i-siyah-akilli-saat|Honor Choice Watch 2i Siyah Akıllı Saat
watch|100000058938|Apple|16999||5|3|117154386|apple-watch-se-3-gps-40mm-gece-yarisi-aluminyum-kasa-gece-yarisi-spor-kordon-sm|Apple Watch SE 3 GPS 40mm Gece Yarısı Alüminyum Kasa ve Gece Yarısı Spor Kordon - S/M
watch|145061426|TCL|9999||3.7|12|58172733|tcl-mt42x-movetime-family-akilli-saat-pembe|TCL MT42X Movetime Family Akıllı Saat Pembe
watch|100000062092|Honor|2599||4.7|3|100000062092/100000062092_0_MC/d2f7c391.jpg|honor-watch-x5i-siyah-akilli-saat|Honor Watch X5i Siyah Akıllı Saat
watch|100000065063|Huawei|21799||0|0|157322055|huawei-watch-gt7-pro-46-mm-akilli-saat-sari|Huawei Watch GT7 Pro 46 mm Akıllı Saat Sarı
watch|100000065312|Apple|27999||5|1|157855718|apple-watch-series-12-gps-42mm-ucuk-altin-aluminyum-kasa-kum-beji-spor-kordon-sm|Apple Watch Series 12 GPS 42mm Uçuk Altın Alüminyum Kasa ve Kum Beji Spor Kordon - S/M
fridge|100000055412|Dijitsu|16499||2.5|2|113270790|dijitsu-dbd250k-buzdolabi|Dijitsu DBD250K Buzdolabı
fridge|115081000|Dijitsu|6299||4.6|10|46383566|dijitsu-db55-45-lt-mini-buzdolabi|Dijitsu DB55 45 LT Mini Buzdolabı
fridge|115019085|Dijitsu|6299||4.7|35|33341657|dijitsu-db50-45-lt-mini-buzdolabi|Dijitsu DB50 45 LT Mini Buzdolabı
fridge|115088612|Grundig|42999||5|3|94705833|grundig-gpknd-477-mg-duo-alttan-donduruculu-antrasit-buzdolabi|Grundig GPKND 477 MG DUO Alttan Donduruculu Antrasit Buzdolabı
fridge|115088610|Grundig|40999||3.7|3|109102959|grundig-gpkne-477-duo-alttan-donduruculu-beyaz-buzdolabi|Grundig GPKNE 477 Duo Alttan Donduruculu Beyaz Buzdolabı
fridge|115088614|Grundig|43999||4.8|4|94705845|grundig-gpknd-490-duo-alttan-donduruculu-beyaz-buzdolabi|Grundig GPKND 490 Duo Alttan Donduruculu Beyaz Buzdolabı
fridge|115080213|LG|59599||4.8|44|67022187|lg-gn-h702hlhu-506-l-e-enerji-sinifi-no-frost-ustten-donduruculu-inox-buzdolabi|LG GN-H702HLHU 506 L E Enerji Sınıfı No Frost Üstten Donduruculu Inox Buzdolabı
fridge|115088611|Grundig|42999||4.5|2|94705841|grundig-gpknd-477-duo-alttan-donduruculu-beyaz-buzdolabi|Grundig GPKND 477 Duo Alttan Donduruculu Beyaz Buzdolabı
fridge|115083104|Bosch|83999||0|0|115083104/115083104_0_MC/05a8e9de.png|bosch-serie-kgn76vwe0n-4-alttan-donduruculu-beyaz-xl-buzdolabi|Bosch Serie KGN76VWE0N 4 Alttan Donduruculu Beyaz Xl Buzdolabı
fridge|115080124|Electrolux|42899||5|2|80255458|electrolux-lnt5me32u1-buzdolabi|Electrolux Lnt5me32u1 Buzdolabı
fridge|115088604|Grundig|44999||0|0|115088604/115088604_3_MC/66883103.png|grundig-gprnd-47731-i-inox-duo-no-frost-buzdolabi|Grundig GPRND 47731 I Inox Duo-No Frost Buzdolabı
fridge|115088603|Grundig|38999||5|1|115088603/115088603_3_MC/66883075.png|grundig-gprnd-47731-477lt-beyaz-duo-no-frost-buzdolabi|Grundig GPRND 47731 477LT Beyaz Duo-No Frost Buzdolabı
fridge|115088609|Grundig|36999||3|3|98247332|grundig-gprne-477-duo-ustten-donduruculu-beyaz-buzdolabi|Grundig GPRNE 477 Duo Üstten Donduruculu Beyaz Buzdolabı
fridge|115081240|Electrolux|46999||5|1|91003437|electrolux-lnt6me46w3-no-frost-buzdolabi-beyaz|Electrolux LNT6ME46W3 No Frost Buzdolabı Beyaz
fridge|115081353|LG|55599||4.9|12|69414899|lg-gn-h702hqhu-506-l-e-enerji-sinifi-no-frost-ustten-donduruculu-beyaz-buzdolabi|LG GN-H702HQHU 506 L E Enerji Sınıfı No Frost Üstten Donduruculu Beyaz Buzdolabı
fridge|100000056872|Electrolux|62799||0|0|107252140|lnt7md58w-twintech-no-frost-beyaz-buzdolabi|LNT7MD58W TwinTech No-Frost Beyaz Buzdolabı
washer|100000066312|Grundig|22999||0|0|165339303|grundig-gpwm-91624-rs-9-kg-camasir-makinesi-1000-devir|Grundig GPWM 91624 RS 9 KG Çamaşır Makinesi 1000 Devir
washer|115026167|Samsung|33999||5|2|101053720|samsung-ww11dg6b25leah-11kg-camasir-makinesi|Samsung WW11DG6B25LEAH 11KG Çamaşır Makinesi
washer|100000055772|Grundig|25499||5|1|121382557|grundig-gpwm-91624-9-kg-camasir-makinesi|Grundig GPWM 91624 9 KG Çamaşır Makinesi
washer|115026102|LG|45599||3|2|115026102/115026102_0_MC/51a137bb.jpg|lg-f4y7eywp-11-kg-1400-devir-camasir-makinesi|LG F4Y7EYWP 11 KG 1400 Devir Çamaşır Makinesi
washer|100000061976|Electrolux|33999||1|1|140096132|electrolux-ew6f9452t-600-serisi-ai-washassist-fullwash45-105-kg-1400-devir-a-enerji-sinifi-camasir-makinesi|Electrolux EW6F9452T 600 Serisi AI WashAssist FullWash45' 10,5 kg 1400 devir A Enerji Sınıfı Çamaşır Makinesi
washer|115026169|Samsung|30999||4.8|9|101059342|samsung-ww90dg6u25leah-9kg-camasir-makinesi|Samsung WW90DG6U25LEAH 9KG Çamaşır Makinesi
washer|100000055791|Grundig|28999||0|0|122984661|grundig-gpwm-102644-mg-camasir-makinesi|Grundig Gpwm 102644 Mg Çamaşir Makinesi
washer|100000058072|Bosch|41109||4.7|3|114192108|bosch-wga242x3tr-serie-4-9-kg-1200-devir-camasir-makinesi-beyaz|Bosch WGA242X3TR Serıe 4 9 KG 1200 Devir Çamaşir Makinesi Beyaz
washer|100000058019|Bosch|59399||5|1|114164056|bosch-wgk264z0tr-serie-6-camasir-makinesi-11-kg-maks-1400-devdak-beyaz|Bosch Wgk264z0tr Serie 6 Çamaşir Makinesi 11 Kg Maks 1400 Dev/Dak Beyaz
washer|115029327|Electrolux|37999||5|1|95116405|electrolux-ew6f3411act-600-serisi-sensicare-10-kg-1400-devir-autodose-wi-fi-camasir-makinesi|Electrolux EW6F3411ACT 600 Serisi Sensicare 10 KG 1400 Devir Autodose Wi-Fi Çamaşır Makinesi
washer|100000061975|Electrolux|30999||3|2|140091086|electrolux-ew6f8492t-600-serisi-ai-washassist-fullwash45-9-kg-1400-devir-a-enerji-sinifi-camasir-makinesi|Electrolux EW6F8492T 600 Serisi AI WashAssist FullWash45' 9 kg 1400 devir A Enerji Sınıfı Çamaşır Makinesi
washer|100000063644|Electrolux|29499||0|0|156992593|electrolux-ewzf549wt-500-serisi-autosense-9-kg-camasir-makinesi|Electrolux EWZF549WT 500 Serisi Autosense 9 KG Çamaşır Makinesi
washer|115029331|Electrolux|44999||3|2|95118129|electrolux-ew7w4492t-700-serisi-steamcare-95kg-1400-devir-buharli-kurutmali-camasir-makinesi|Electrolux EW7W4492T 700 Serisi Steamcare 9/5KG 1400 Devir Buharlı Kurutmalı Çamaşır Makinesi
washer|100000063621|Electrolux|32599||0|0|156993270|electrolux-ewzf541bt-500-serisi-autosense-10kg-camasir-makinesi|Electrolux EWZF541BT 500 Serisi Autosense 10KG Çamaşır Makinesi
washer|115027883|LG|31999||5|1|87805491|lg-9-kg-1400-devir-camasir-makinesi-f4v3vyw3weabwpltk|LG 9 KG 1400 Devir Çamaşır Makinesi F4V3VYW3WE.ABWPLTK
washer|115020335|LG|38499||3|2|87805617|lg-f4y5eywowabwpltk-11-kg-1400-devir-camasir-makinesi|LG F4Y5EYWOW.ABWPLTK 11 KG 1400 Devir Çamaşır Makinesi
dryer|100000055773|Grundig|22999||5|2|100000055773/100000055773_0_MC/122782782.jpg|grundig-gpdh-9635-kurutma-makinesi|Grundig GPDH 9635 Kurutma Makinesi
dryer|100000055782|Grundig|29999||5|1|100000055782/100000055782_0_MC/122818883.jpg|grundig-gpdh-10864-kurutma-makinesi|Grundig GPDH 10864 Kurutma Makinesi
dryer|100000055790|Grundig|27999||0|0|100000055790/100000055790_0_MC/122986176.jpg|grundig-gpdh-10855-kurutma-makinesi|Grundig GPDH 10855 Kurutma Makinesi
dryer|115027837|Electrolux|51099||0|0|115027837/115027837_0_MC/99632531.jpg|electrolux-ew8d394mt-800-serisi-ultracare-steam-3dsense-9-kg-buharli-inverter-kurutma-makinesi|Electrolux EW8D394MT 800 Serisi Ultracare Steam 3DSense 9 KG Buharlı Inverter Kurutma Makinesi
dryer|100000055781|Grundig|27999||0|0|100000055781/100000055781_0_MC/122816075.jpg|grundig-gpdh-11854-kurutma-makinesi|Grundig GPDH 11854 Kurutma Makinesi
dryer|100000064332|Electrolux|31999||0|0|100000064332/100000064332_0_MC/156746054.jpg|electrolux-ew6d39cbt-600-serisi-gentlecare-118-litre-xxl-tamburlu-9-kg-d-enerji-sinifi-isi-pompali-inverter-kurutma-makinesi|Electrolux EW6D39CBT 600 Serisi GentleCare 118 Litre XXL Tamburlu 9 Kg D Enerji Sınıfı Isı Pompalı Inverter Kurutma Makinesi
dryer|782930082|Bosch|48999||5|1|782930082/782930082_0_MC/114402007.jpg|bosch-wqa24201tr-9-kg-beyaz-kurutma-makinesi|Bosch WQA24201TR 9 KG Beyaz Kurutma Makinesi
dryer|100000055774|Grundig|26999||0|0|100000055774/100000055774_0_MC/122984225.jpg|grundig-gpdh-9645-kurutma-makinesi|Grundig GPDH 9645 Kurutma Makinesi
dryer|100000063290|Electrolux|37599||0|0|100000063290/100000063290_0_MC/148631771.jpg|electrolux-ew6d99bgt-600-serisi-gentlecare-kurutma-makinesi|Electrolux EW6D99BGT 600 Serisi GentleCare Kurutma Makinesi
dryer|100000063615|Electrolux|33999||0|0|100000063615/100000063615_0_MC/156612869.jpg|electrolux-ew6d69cbt-600-serisi-gentlecare-118-lt-xxl-kurutma-makinesi|Electrolux EW6D69CBT 600 Serisi GentleCare 118 LT XXL Kurutma Makinesi
dryer|100000055771|Grundig|23999||0|0|100000055771/100000055771_0_MC/122983273.jpg|grundig-gpdh-8635-kurutma-makinesi|Grundig GPDH 8635 Kurutma Makinesi
dryer|100000065418|LG|48999||0|0|100000065418/100000065418_0_MC/161110133.jpg|lg-rh10x5tvenpaespltk-10-kg-gri-kurutma-makinesi|LG RH10X5TVENP.AESPLTK 10 kg Gri Kurutma Makinesi
dryer|100000064270|LG|47999||0|0|100000064270/100000064270_0_MC/896addeb.jpg|lg-rh10x56v2npaebpltk-a-enerji-sinifi-10-kg-siyah-kurutma-makinesi|LG RH10X56V2NP.AEBPLTK A Enerji Sınıfı 10 KG Siyah Kurutma Makinesi
dishwasher|115037801|Grundig|19999||5|6|72509247|grundig-gpdf-5711-5-prg-e-enerji-14-kisilik-beyaz-bulasik-makinesi|Grundig GPDF 5711 5 Prg E Enerji 14 Kişilik Beyaz Bulaşık Makinesi
dishwasher|115037807|Grundig|29999||3.8|4|72640933|grundig-gpdf-11853-i-11-prg-door-matic-enerji-inox-bulasik-makinesi|Grundig GPDF 11853 I 11 PRG Door Matic C Enerji Inox Bulaşık Makinesi
dishwasher|115031120|Bosch|34699||4.1|7|154833997|bosch-sms26dw00t-serie-2-6-programli-bulasik-makinesi-beyaz|Bosch SMS26DW00T Serie 2 6 Programlı Bulaşık Makinesi Beyaz
dishwasher|115037804|Grundig|22999||5|1|72824529|grundig-gpdf-6732-mg-6-prg-door-matic-d-enerji-14-kisilik-gri-bulasik-makinesi|Grundig GPDF 6732 MG 6 PRG Door Matic D Enerji 14 Kişilik Gri Bulaşık Makinesi
dishwasher|115037803|Grundig|21999|22499.1|5|1|89463315|grundig-gpdf-6732-6-prg-door-matic-d-enerji-14-kisilik-beyaz-bulasik-makinesi|Grundig GPDF 6732 6 Prg Door Matic D Enerji 14 Kişilik Beyaz Bulaşık Makinesi
dishwasher|115033330|Samsung|24499|24999|0|0|91963255|samsung-dw60dg540fsrtr-4-programli-gumus-bulasik-makinesi|Samsung DW60DG540FSRTR 4 Programlı Gümüş Bulaşık Makinesi
dishwasher|115037805|Grundig|24999|25499|5|4|72509275|grundig-gpdf-6742-i-6-prg-door-matic-d-enerji-14-kisilik-inox-bulasik-makinesi|Grundig GPDF 6742 I 6 Prg Door Matic D Enerji 14 Kişilik Inox Bulaşık Makinesi
dishwasher|782030153|Bosch|36199||5|1|99451811|bosch-sms26di00t-serie-2-6-programli-inox-bulasik-makinesi|Bosch SMS26DI00T Serie 2 6 Programlı Inox Bulaşık Makinesi
dishwasher|115033331|Samsung|22499||0|0|93125923|samsung-dw60dg540fwqtr-4-programli-beyaz-bulasik-makinesi|Samsung DW60DG540FWQTR 4 Programlı Beyaz Bulaşık Makinesi
dishwasher|115033332|Samsung|24999||4|1|93126127|samsung-dw60dg550fsrtr-5-programli-gumus-bulasik-makinesi|Samsung DW60DG550FSRTR 5 Programlı Gümüş Bulaşık Makinesi
dishwasher|115032300|Electrolux|68699||5|1|63792769|electrolux-esc87300sx-9-programli-inox-bulasik-makinesi|Electrolux ESC87300SX 9 Programlı Inox Bulaşık Makinesi
dishwasher|115030449|Electrolux|35999||3.7|3|164599039|electrolux-esm48310sx-bulasik-makinesi|Electrolux Esm48310sx Bulaşık Makinesi
dishwasher|115037702|Electrolux|39997||0|0|67915611|electrolux-esm89300sx-bulasik-makinesi|Electrolux ESM89300SX Bulaşık Makinesi
dishwasher|100000057786|LG|48999||0|0|119662507|lg-dfc237hmsabmpltk-quadwash-bulasik-makinesi|LG DFC237HMS.ABMPLTK Quadwash Bulaşık Makinesi
vacuum|115040868|Philips|8799||4.8|79|115040868/115040868_0_MC/e2d25305.jpg|philips-powerpro-city-fc933107-toz-torbasiz-elektrikli-supurge|Philips PowerPro City FC9331/07 Toz Torbasız Elektrikli Süpürge
vacuum|100000063635|Dyson|27999||4.9|7|153645631|dyson-v12-detect-slim-absolute-kablosuz-supurge|Dyson V12 Detect Slim Absolute Kablosuz Süpürge
vacuum|100000060812|Dyson|19999||4.3|4|130768374|dyson-v10-cyclone-submarine-islak-kuru-kablosuz-supurge|Dyson V10 Cyclone Submarine Islak Kuru Kablosuz Süpürge
vacuum|100000059037|Dreame|42999||4.5|8|147240469|dreame-l40-ultra-ae-robot-supurge|Dreame L40 Ultra AE Robot Süpürge
vacuum|100000062322|Dyson|13999||0|0|100000062322/100000062322_0_MC/213e4c85.jpg|dyson-v8-cyclone-yeni-model-kablosuz-supurge|Dyson V8 Cyclone Yeni Model Kablosuz Süpürge
vacuum|100000063342|Dyson|31999||4.3|8|147282306|dyson-v15s-detect-submarine-islakkuru-kablosuz-supurge|Dyson V15S Detect Submarine Islak/Kuru Kablosuz Süpürge
vacuum|100000059565|Dyson|43999||4.6|19|113645927|dyson-v16-piston-animal-kablosuz-supurge-mat-siyahbakir|Dyson V16 Piston Animal Kablosuz Süpürge Mat Siyah/Bakır
vacuum|100000057805|Dreame|34999||4.9|9|147240954|dreame-l40-ultra-ce-cop-istasyonlu-robot-supurge-beyaz|Dreame L40 Ultra CE Çöp İstasyonlu Robot Süpürge - Beyaz
vacuum|100000060455|Dyson|17997||5|2|100000060455/100000060455_0_MC/2322b0c9.png|dyson-cinetic-big-ball-multifloor-2-toz-torbasiz-supurge|Dyson Cinetic Big Ball Multifloor 2 Toz Torbasız Süpürge
vacuum|115042004|Dreame|13999||5|1|147042527|dreame-r20-sarjli-supurge|Dreame R20 Şarjlı Süpürge
vacuum|100000062301|Dyson|17999||3.3|7|100000062301/100000062301_1_MC/143572352.jpg|dyson-v10-cyclone-konical-kablosuz-supurge|Dyson V10 Cyclone Konical Kablosuz Süpürge
vacuum|100000062316|Roborock|37999||3|2|100000062316/100000062316_5_MC/140099874.jpg|roborock-qrevo-l-pro-akilli-robot-supurge|Roborock Qrevo L Pro Akıllı Robot Süpürge
vacuum|100000064830|Roborock|59999||4.5|4|158080739|roborock-qrevo-edge-2-flow-cop-istasyonlu-robot-supurge-beyaz|Roborock Qrevo Edge 2 FLOW Çöp İstasyonlu Robot Süpürge Beyaz
vacuum|100000063127|Roborock|17999||0|0|144664902|roborock-s9-beyaz-robot-supurge|Roborock S9 Beyaz Robot Süpürge
vacuum|115049340|Philips|29999||4.5|13|146072094|philips-xw946311-aqua-trio-9000-sarjli-supurge|Philips XW9463/11 Aqua Trio 9000 Şarjlı Süpürge
vacuum|100000064066|Roborock|44999||4|5|159302486|roborock-qrevo-2-pro-cop-istasyonlu-robot-supurge-beyaz|Roborock Qrevo 2 Pro Çöp İstasyonlu Robot Süpürge-Beyaz
vacuum|787110351|Philips|6499||4|19|787110351/787110351_0_MC/f7ac54d77f2e4a738873872a17298993.jpg|philips-xb212309-2000-serisi-850w-torbasiz-elektrikli-supurge|Philips XB2123/09 2000 Serisi 850W Torbasız Elektrikli Süpürge
vacuum|100000058341|Karcher|10999||0|0|100000058341/100000058341_0_MC/119834575.jpg|karcher-vcc-6-cyclonex-dualcontrol-pet-toz-torbasiz-supurge|Karcher VCC 6 Cyclonex Dualcontrol Pet+ Toz Torbasız Süpürge
vacuum|100000064924|Dyson|16999||0|0|100000064924/100000064924_0_MC/160713308.jpg|dyson-big-ball-konical-kablolu-supurge|Dyson Big Ball Konical Kablolu Süpürge
vacuum|115049452|Philips|18999||4.7|47|115049452/115049452_0_MC/146061192.jpg|philips-xb915507-marathon-ultimate-toz-torbasiz-supurge|Philips XB9155/07 Marathon Ultimate Toz Torbasız Süpürge
vacuum|115041218|Electrolux|12999||4.7|3|115041218/115041218_0_MC/51794070.jpg|electrolux-euoc94db-toz-torbali-supurge|Electrolux EUOC94DB Toz Torbalı Süpürge
vacuum|115040966|Electrolux|14999||5|8|115040966/115040966_0_MC/37601348.jpg|electrolux-pd82-alrgt-57-db-toz-torbali-elektrikli-supurge|Electrolux PD82-ALRGT 57 dB Toz Torbalı Elektrikli Süpürge
airfryer|120414701|Philips|8999||4.5|11|146022005|philips-hd928596-xxl-airfryer|Philips Hd9285/96 Xxl Airfryer
airfryer|786690390|Luxell|4299||5|5|786690390/786690390_0_MC/d4a6ff7b1cdc4147ba7cb79a44c22c75.jpg|luxell-lxaf-01-fast-aifryer-yagsiz-hava-fritozu|Luxell LXAF-01 Fast Aifryer Yağsız Hava Fritözü
airfryer|786690528|Philips|9999||5|3|786690528/786690528_0_MC/3e268bd4b6b64840836d41da56022b0b.jpg|philips-airfryer-hd925290-essential-1400-w-fritoz|Philips Airfryer HD9252/90 Essential 1400 W Fritöz
airfryer|120414501|Arzum|11334.96||5|1|70080479|arzum-ar2074-b-airtasty-xl-airfryer-sicak-hava-fritozu|Arzum AR2074-B Airtasty XL Airfryer Sıcak Hava Fritözü
airfryer|120416177|Ninja|19999||1|1|91019276|ninja-combi-all-in-one-125l-multicooker-firin-az-yagli-pisirici|Ninja Combi All-İn-One 12,5L Multicooker Fırın ve Az Yağlı Pişirici
airfryer|786692312|Tefal|14499||0|0|786692312/786692312_0_MC/bccfb4c8f02a4642b01cac127aea16f9.jpg|tefal-easy-fry-grill-ey8018-xxl-siyah-az-yagli-fritoz|Tefal Easy Fry & Grill EY8018 XXL Siyah Az Yağlı Fritöz
airfryer|120414710|Philips|12062.96||3.7|3|146070321|philips-na35000-3000-serisi-cift-hazneli-airfryer|Philips NA350/00 3000 Serisi Çift Hazneli Airfryer
airfryer|120412509|Xiaomi|10809.73||4.6|39|120412509/120412509_0_MC/56452563.png|xiaomi-mi-smart-air-fryer-35-lt-yagsiz-fritoz|Xiaomi Mi Smart Air Fryer 3.5 LT Yağsız Fritöz
airfryer|120414303|Philips|38993.75|40548.29|4.7|12|120414303/120414303_1_MC/146025124.jpg|philips-hd988090-airfryer-combi-xxl-connected|Philips HD9880/90 Airfryer Combi Xxl Connected
airfryer|120414405|Kenwood|5990||5|1|120414405/120414405_0_MC/9b3f51e1f2b742c4a1d5212c50a78f12.jpg|kenwood-hfp50000wh-air-fryer-xxl|Kenwood HFP50.000WH Air Fryer XXL
airfryer|786690916|Karaca|7499||0|0|786690916/786690916_0_MC/20d88dddc0c74d9b9f02bbb1a03b5d3f.png|karaca-air-pro-cook-xl-2-in-1-4-l-konusan-space-gray-airfryer|Karaca Air Pro Cook XL 2 in 1 4 L Konuşan Space Gray Airfryer
airfryer|786690146|Philips|11679.73|12156.56|4.3|6|786690146/786690146_0_MC/5303cf1b030b4bf4b6d946c51cba9335.jpg|philips-hd965090-2225-w-avance-collection-airfryer-siyah-fritoz|Philips HD9650/90 2225 W Avance Collection Airfryer Siyah Fritöz
coffee|100000062678|Kiwi|1299||5|5|143287122|kiwi-ktm-2919-cay-makinesi|Kiwi KTM-2919 Çay Makinesi
coffee|120071209|Philips|29999||4.5|39|146004317|philips-ep544790-tam-otomatik-espresso-makinesi|Philips EP5447/90 Tam Otomatik Espresso Makinesi
coffee|120461021|Grundig|9499||5|6|84342891|grundig-tcm-7061-d-turk-kahve-makinesi|Grundig Tcm 7061 D Türk Kahve Makinesi
coffee|100000059418|Grundig|2499||4.2|13|100000059418/100000059418_0_MC/e4d8a195.jpg|grundig-tm-2522-ic-inox-cam-celik-suzgecli-cay-makinesi|Grundig TM 2522 IC Inox Cam Çelik Süzgeçli Çay Makinesi
coffee|120132140|Arnica|4499||5|2|57613500|arnica-ih31050-demli-cay-makinesi-inox|Arnica IH31050 Demli Çay Makinesi Inox
coffee|100000061534|Grundig|8999||4|1|138539763|grundig-tcm-7065-k-ikili-celik-turk-kahve-makinesi|Grundig TCM 7065 K İkili Çelik Türk Kahve Makinesi
coffee|120460570|Arzum|1869||4.7|102|120460570/120460570_0_MC/049c4de1901649bfa5fc4aa7db386a42.jpg|arzum-ok004-okka-minio-turk-kahve-makinesi-bakir|Arzum OK004 Okka Minio Türk Kahve Makinesi Bakır
coffee|100000060907|Grundig|1899||1|1|139392856|grundig-tkm-1551-s-tekli-turk-kahve-makinesi-siyah|Grundig TKM 1551 S Tekli Türk Kahve Makinesi Siyah
coffee|120130478|Philips|4199||4.8|82|120130478/120130478_0_MC/6b949c6b.jpg|philips-hd746120-daily-collection-filtre-kahve-makinesi|Philips HD7461/20 Daily Collection Filtre Kahve Makinesi
coffee|100000060672|Philips|5299||5|1|146034992|philips-hd735000-cay-makinesi-5000-serisi-celikcam|Philips HD7350/00 Çay Makinesi 5000 Serisi Çelik/Cam
coffee|120136209|Grundig|2599||3.5|11|86447813|grundig-tkm-1342-g-turk-kahve-makinesi|Grundig TKM 1342 G Türk Kahve Makinesi
coffee|120130479|Philips|4499||4.7|88|146047336|philips-hd746220-daily-collection-kahve-makinesi|Philips HD7462/20 Daily Collection Kahve Makinesi
coffee|120072368|Philips|32999||3.3|15|153704914|philips-ep233110-tam-otomatik-espresso-makinesi|Philips Ep2331/10 Tam Otomatik Espresso Makinesi
coffee|120075661|Philips|4199||2|4|146041067|philips-hda15060-5000-serisi-siyahbronz-turk-kahvesi-makinesi|Philips HDA150/60 5000 Serisi Siyah/Bronz Türk Kahvesi Makinesi
coffee|100000060690|Philips|6699||0|0|146038285|philips-hd736000-cay-makinesi-5000-serisi-camcam|Philips HD7360/00 Çay Makinesi 5000 Serisi Cam/Cam
coffee|120130578|Preo|1099||2.5|8|67854084|preo-home-pfk02-filtre-kahve-makinesi|Preo Home PFK02 Filtre Kahve Makinesi
aircon|100000063266|Dijitsu|42499||1.8|5|147878944|dijitsu-berlin-18000-btu-klima|Dijitsu Berlin 18000 BTU Klima
aircon|100000054211|LG|34999||4.8|4|100000054211/100000054211_2_MC/81289677.jpg|lg-dualcool-pc12sqnsj-12000-btu-klima-beyaz|LG DualCool+ PC12SQ.NSJ 12.000 BTU Klima Beyaz
aircon|100000061933|Samsung|42399||5|4|143551179|samsung-ar40f12c0amsk-ar40-dijital-inverter-12000-btu-klima|Samsung AR40F12C0AM/SK AR40 Dijital Inverter 12.000 BTU Klima
aircon|100000062144|Baymak|37999||0|0|100000062144/100000062144_0_MC/e626876e.jpg|baymak-elegant-eco-12-a-btu-klima|Baymak Elegant Eco 12 A++ BTU Klima
aircon|100000061922|Samsung|58749||5|1|143561725|samsung-ar40f18c0amsk-ar40-dijital-inverter-18000-btu-klima|Samsung AR40F18C0AM/SK AR40 Dijital Inverter 18.000 BTU Klima
aircon|100000063272|Dijitsu|29799||0|0|147878900|dijitsu-berlin-12000-btu-klima|Dijitsu Berlin 12000 BTU Klima
aircon|100000056752|Samsung|42399||0|0|143567466|samsung-ar60f12c1kwsk-windfree-premium-12000-btu-klima|Samsung AR60F12C1KW/SK WindFree™ Premium 12.000 BTU Klima
aircon|100000063256|Dijitsu|47999||0|0|147897031|dijitsu-berlin-24000-btu-klima|Dijitsu Berlin 24000 BTU Klima
aircon|100000054315|Preo|9999||0|0|105462428|preo-pr-09-mc-mobil-klima-9000-btu|Preo PR-09 MC Mobil Klima 9.000 BTU
aircon|100000063271|Dijitsu|27799||0|0|147878765|dijitsu-berlin-9000-btu-klima|Dijitsu Berlin 9000 BTU Klima
aircon|100000056746|Samsung|70649||0|0|143568450|samsung-ar60f18c1kwsk-windfree-premium-18000-btu-klima|Samsung AR60F18C1KW/SK WindFree™ Premium 18.000 BTU Klima
aircon|100000054349|Gree|57299||1|1|105542400|gree-aphro-gwh18ald-k6-a-18000-btu-duvar-tipi-inverter-klima|Gree Aphro GWH18ALD-K6 A++ 18000 BTU Duvar Tipi Inverter Klima
aircon|100000061918|Samsung|68649||0|0|143563958|samsung-ar40f24c0amsk-ar40-dijital-inverter-24000-btu-klima|Samsung AR40F24C0AM/SK AR40 Dijital Inverter 24.000 BTU Klima
aircon|100000054380|Gree|68799||0|0|105542773|gree-aphro-gwh24ald-k6-a-24000-btu-inverter-klima|Gree Aphro GWH24ALD-K6 A++ 24.000 BTU Inverter Klima
hair|100000062761|Grundig|1199||3|1|141608890|grundig-hd-3361-sac-kurutma-makinesi|Grundig HD 3361 Saç Kurutma Makinesi
hair|120202250|Philips|3999||4.5|11|163719210|philips-5000-series-bhd51000-thermoshield-2300w-sac-kurutma-makinesi|Philips 5000 Series BHD510/00 ThermoShield 2300W Saç Kurutma Makinesi
hair|120203252|Philips|3499||5|4|163730736|philips-bhd50000-sac-kurutma-makinesi|Philips BHD500/00 Saç Kurutma Makinesi
hair|120203513|Babyliss|2899||5|1|53914629|babyliss-6709e-smooth-pro-2100-sac-kurutma-makinesi|Babyliss 6709E Smooth Pro 2100 Şaç Kurutma Makinesi
hair|787870738|Philips|2499||2.8|4|787870738/787870738_0_MC/34ca38dca56d4ce09e273d8b96c12b59.jpg|philips-bhd35006-thermoprotect-sac-kurutma-makinesi-2100w-gelismis-iyonik-bakim-6-isi-hiz-ayari|Philips BHD350/06 Thermoprotect Saç Kurutma Makinesi 2100W Gelişmiş İyonik Bakım 6 Isı ve Hız Ayarı
hair|120203497|Babyliss|2999||4.6|28|37535361|babyliss-6704e-speed-pro-2000w-sac-kurutma-makinesi|Babyliss 6704E Speed Pro 2000W Saç Kurutma Makinesi
hair|100000054109|Revlon|1699||0|0|54101845|revlon-rvdr5305-katlanabilir-tipi-sac-kurutma-makinesi|Revlon RVDR5305 Katlanabilir Tipi Saç Kurutma Makinesi
hair|120203291|Braun|6799||0|0|86073791|braun-brhd425e-hd42-iontec-2-baslikli-2100w-difuzorlu-sac-kurutma-makinesi|Braun BRHD425E HD4.2 Iontec 2 Başlıklı 2100W Difüzörlü Saç Kurutma Makinesi
hair|100000059243|Dreame|5999||5|1|119363875|dreame-glory-mix-gold-sac-kurutma-makinesi|Dreame Glory Mix Gold Saç Kurutma Makinesi
hair|100000059487|Rowenta|3997||5|1|102798401|rowenta-maestria-hair-dryer|Rowenta Maestria Hair Dryer
hair|120200243|Revlon|5699||5|1|82141261|revlon-rvdr5333e-one-step-blow-dry-3u-1-arada-sac-kurutma-makinesi-sekillendirici|Revlon Rvdr5333e One Step Blow Dry 3’ü 1 Arada Saç Kurutma Makinesi Ve Şekillendirici
hair|120203518|Babyliss|9999||0|0|106289342|babyliss-as6550ce-airwand-1600w-sac-kurutma-sekillendirme-seti|Babyliss AS6550CE Airwand 1600W Saç Kurutma ve Şekillendirme Seti
hair|787870892|Braun|6099||0|0|787870892/787870892_0_MC/ef57d4ca6d744edd8ec8ef078539958b.jpg|braun-bras220e-air-styler-as22-iontec-sac-kurutma-makinesi-sekillendirici-2-baslikli|Braun BRAS220E Air Styler AS2.2 IONTEC Saç Kurutma Makinesi ve Şekillendirici - 2 Başlıklı
hair|120200207|Remington|2399||4.7|63|120200207/120200207_1_MC/136120651.jpg|remington-s6500-sleek-curl-seramik|Remington S6500 Sleek Curl Seramik
hair|100000057756|Dyson|26999||5|7|100000057756/100000057756_0_MC/07e2dc2b.jpg|dyson-airwrap-id-sac-sekillendirme-kurutma-seti-ceramic-pink-rose-gold|Dyson Airwrap i.d.™ Saç Şekillendirme ve Kurutma Seti (Ceramic Pink ve Rose Gold)
hair|100000053863|Dreame|14999||4|6|100000053863/100000053863_6_MC/105819065.jpg|dreame-airstyle-pro-coklu-sac-sekillendirici|Dreame AirStyle Pro Çoklu Saç Şekillendirici
hair|120203483|Babyliss|4499||4.6|46|53914681|babyliss-as126e-perfect-finish-hot-air-styler-hava-uflemeli-sac-sekillendirici-seti-4-aksesuar|Babyliss AS126E Perfect Finish Hot Air Styler Hava Üflemeli Saç Şekillendirici Seti (4 Aksesuar)
hair|120201250|Grundig|1299||5|2|86447750|grundig-hs-7031-botanika-biberiye-yagi-kapli-plakali-iyonik-sac-duzlestirici|Grundig HS 7031 Botanika Biberiye Yağı Kaplı Plakalı İyonik Saç Düzleştirici"
hair|100000059371|Remington|2799||3|1|121373194|remington-s5505-pro-ceramic-ultra-sac-duzlestirici|Remington S5505 Pro-Ceramic Ultra Saç Düzleştirici
hair|120203478|Babyliss|2999||4.8|20|53914813|babyliss-c451e-rose-quarts-25mm-sac-masasi|Babyliss C451E Rose Quartz 25 mm Saç Maşası
hair|120203479|Babyliss|3599||4|1|120203479/120203479_0_MC/53914820.jpg|babyliss-c452e-rose-quartz-32mm-tong-sac-masasi|Babyliss C452E Rose Quartz 32mm Tong Saç Maşası
`.trim().split('\n');

  /* ---------- Reading a listing name ---------- */
  const has = (s, rx) => rx.test(s);
  const inch = n => { const m = n.match(/(\d{1,2}(?:[.,]\d)?)\s?(?:-?inch|-INCH|inç|''|"|”|’’)/i) || n.match(/(\d{1,2}[.,]\d)\b/); return m ? parseFloat(m[1].replace(',', '.')) : null; };
  const gbOf = n => { const tb = n.match(/(\d)\s?TB/i); if (tb) return +tb[1] * 1024; const all = [...n.matchAll(/(\d{2,4})\s?G(?:B)?\b/gi)].map(m => +m[1]).filter(x => x >= 64); return all.length ? Math.max(...all) : null; };
  const LAP_INCH = { 'Vivobook 15 X1504MA': 15.6, 'Nirvana X600': 15.6 };
  const TAB_INCH = { 'Tab S10 FE': 10.9, 'Tab S10 Lite': 10.9, 'Tab A11+': 11, 'Tab A11_': 8.7, 'Redmi Pad 2 4+128': 11, 'Air M4 11': 11, 'iPad A16': 11 };
  const FRIDGE_L = { DBD250: 250, KGN76: 435, RB50: 385, LNT5ME32: 320, LNT6ME46: 461, LNT7MD58: 588 };
  const lookup = (n, map) => { const u = n.toUpperCase(); for (const k in map) if (u.includes(k.toUpperCase())) return map[k]; return null; };
  const roomOf = n => { const m = n.match(/(\d{1,2})[.,]?000\s?BTU/i) || n.match(/Eco (\d{2}) A/); const btu = m ? +m[1] : 12; return btu <= 9 ? 'r9' : btu <= 12 ? 'r12' : btu <= 18 ? 'r18' : 'r24'; };

  const COLOR = n => /antrasit|siyah|koyu|\bMG\b|LBAH/i.test(n) ? 'dark' : /inox|gri\b|gümüş|SX\b|\bI\b|metalik/i.test(n) ? 'inox' : 'white';

  function read(cat, n, brand) {
    const t = { priorities: [], household: [], eco: ['any'] };
    const pr = k => t.priorities.push(k);
    const facts = [];
    const apple = brand === 'Apple';
    if (['phone', 'laptop', 'tablet', 'watch', 'headphone'].includes(cat)) {
      t.eco.push(apple ? 'apple' : 'other');
      if ((cat === 'watch' && !apple) || (cat === 'headphone' && !apple)) t.eco.push('apple'); // works with an iPhone too
    }
    if (cat === 'phone') {
      const gb = gbOf(n);
      t.gb = [gb >= 512 ? 'g512' : gb >= 256 ? 'g256' : 'g128'];
      facts.push(`${gb >= 1024 ? gb / 1024 + ' TB' : gb + ' GB'} depolama`, apple ? 'iOS' : 'Android');
      const pro = /pro|17t|s2\d/i.test(n) && !/redmi a7/i.test(n);
      if (pro || /iPhone 1[6-8](?!E)/i.test(n)) pr('performance');
      if (pro || /iPhone 17 /i.test(n)) pr('camera');
      if (gb >= 256) pr('storage');
      if (/5G/.test(n) || apple) facts.push('5G');
    }
    if (cat === 'laptop') {
      const game = /RTX|Gaming|Oyun|Tulpar/i.test(n);
      const size = lookup(n, LAP_INCH) || inch(n) || 15.6;
      t.use = game ? ['gaming'] : ['daily'];
      if (/MacBook Pro|M5 Pro|OLED|Ultra[ -]?[79]|32GB|24GB|MacBook Air M5 Chip 10-Core CPU 10-Core/i.test(n)) t.use.push('creative');
      t.lapsize = [size < 15 ? 's13' : size < 17 ? 's15' : 's17'];
      if (game || /Ultra[ -]?[79]|i7|i9|Ryzen 7|R7|Ryzen 9|M5|M6|32GB/i.test(n)) pr('performance');
      if (game) pr('gaming');
      if (size < 15 && !game) pr('portable');
      if (/1\s?TB/i.test(n)) pr('storage');
      const gpu = (n.match(/RTX\s?\d{4}/i) || [])[0];
      const ram = (n.match(/(\d{1,2})\s?GB(?:\s?(?:RAM|Ram|DDR5|LPDDR5))?/) || [])[1];
      facts.push(`${String(size).replace('.', ',')} inç`, ram ? `${ram} GB RAM` : null, /1\s?TB/i.test(n) ? '1 TB SSD' : (n.match(/(\d{3})\s?GB? SSD/i) || [])[1] ? (n.match(/(\d{3})\s?GB? SSD/i)[1] + ' GB SSD') : null, gpu ? gpu.replace(/RTX\s?/, 'RTX ') : apple ? 'macOS' : 'Windows');
    }
    if (cat === 'tablet') {
      const size = lookup(n, TAB_INCH) || inch(n) || 11;
      const gb = gbOf(n) || 128;
      t.tabsize = [size <= 11 ? 'small' : 'large'];
      if (/iPad Air|M4|S10 FE|Idea Tab Pro|Tab S11/i.test(n)) pr('performance');
      if (size <= 11) pr('portable');
      if (gb >= 256) pr('storage');
      facts.push(`${String(size).replace('.', ',')} inç`, `${gb} GB`, apple ? 'iPadOS' : 'Android');
    }
    if (cat === 'tv') {
      const size = +(n.match(/(\d{2})\s?(?:"|''|”)/) || n.match(/^\S+ (\d{2})/) || [0, 55])[1];
      t.tvsize = [size <= 43 ? 't43' : size <= 55 ? 't55' : size <= 65 ? 't65' : 't75'];
      t.panel = [/oled/i.test(n) ? 'oled' : /mini ?led|qned|neo qled|qd-?mini|C6K|P8K/i.test(n) ? 'miniled' : /qled/i.test(n) ? 'qled' : 'led'];
      if (/oled|144 ?hz|neo qled|QN\d|C6K|C7L|P8K|QNED8/i.test(n)) pr('gaming');
      facts.push(`${size} inç (${Math.round(size * 2.54)} cm)`, { led: 'LED', qled: 'QLED', miniled: 'Mini LED', oled: 'OLED' }[t.panel[0]], /FHD/.test(n) ? 'Full HD' : /\bHD\b/.test(n) ? 'HD' : '4K UHD', /google/i.test(n) ? 'Google TV' : /webos/i.test(n) ? 'webOS' : /titan/i.test(n) ? 'Titan OS' : brand === 'Samsung' ? 'Tizen' : 'Smart TV');
    }
    if (cat === 'headphone') {
      t.hpstyle = [/kulak üstü|\bOE\b|Tune [57]\d0|Major/i.test(n) ? 'overear' : 'inear'];
      const anc = /ANC|\bNC\b|Gürültü Engelleme|AirPods Pro|Buds4 Pro|FreeBuds 7i|Tune Buds2|Wave Buds2/i.test(n);
      if (anc) pr('anc');
      facts.push(t.hpstyle[0] === 'overear' ? 'Kulak üstü' : 'Kulak içi (TWS)', 'Bluetooth', anc ? 'Aktif gürültü engelleme' : null);
    }
    if (cat === 'watch') {
      t.wfor = /movetime|family/i.test(n) ? ['kids'] : /Fit 5(?! Pro)|Band/i.test(n) ? ['sport'] : ['daily', 'sport'];
      if (!apple && !/movetime/i.test(n)) pr('battery');
      facts.push(apple ? 'iPhone ile' : /movetime/i.test(n) ? 'SIM kartlı çocuk saati' : 'iPhone ve Android ile', (n.match(/(\d{2}) ?mm/) || [])[1] ? n.match(/(\d{2}) ?mm/)[1] + ' mm kasa' : null, !apple && !/movetime/i.test(n) ? 'Günlerce pil' : null);
    }
    if (cat === 'fridge') {
      const mini = /mini|45 LT/i.test(n);
      const l = mini ? 45 : +(n.match(/(\d{3})\s?(?:L|LT|Litre)\b/i) || [])[1] || lookup(n, FRIDGE_L) || +(n.match(/GP[RK]N[DE] (\d{3})/) || [])[1] || 450;
      t.fstyle = [mini ? 'mini' : /üstten|GPRN|GN-H|DBD/i.test(n) ? 'top' : 'bottom'];
      t.household = mini ? ['1'] : [l <= 340 && '1', l >= 300 && l <= 520 && '3', l >= 450 && '5'].filter(Boolean);
      t.wcolor = [COLOR(n)];
      if (!mini && !/dijitsu/i.test(n)) pr('nofrost');
      facts.push(`${l} litre`, { bottom: 'Alttan donduruculu', top: 'Üstten donduruculu', mini: 'Mini buzdolabı' }[t.fstyle[0]], t.priorities.includes('nofrost') ? 'No Frost' : null, (n.match(/([A-G]) Enerji/) || [])[1] ? `${n.match(/([A-G]) Enerji/)[1]} enerji sınıfı` : null);
    }
    if (cat === 'washer') {
      const kg = parseFloat(((n.match(/(\d{1,2}(?:[.,]5)?)\s?(?:\/\d\s?)?kg/i) || n.match(/GPWM (\d{1,2})\d{4}\b/i) || [])[1] || '9').replace(',', '.'));
      const dry = /kurutmalı/i.test(n);
      t.household = [kg <= 9 && '1', kg >= 9 && kg <= 11 && '3', kg >= 10 && '5'].filter(Boolean);
      t.wcolor = [COLOR(n)];
      if (/A Enerji/i.test(n)) pr('energy');
      if (/steam|buhar/i.test(n)) pr('steam');
      if (/wi-?fi|AI WashAssist/i.test(n)) pr('smart');
      const rpm = (n.match(/(\d{4})\s?Devir/i) || [])[1];
      facts.push(`${String(kg).replace('.', ',')} kg${dry ? ' yıkama / ' + n.match(/\/(\d)/)[1] + ' kg kurutma' : ''}`, rpm ? `${rpm} devir` : null, /A Enerji/i.test(n) ? 'A enerji sınıfı' : null, /steam|buhar/i.test(n) ? 'Buhar programı' : null, /wi-?fi/i.test(n) ? 'Wi-Fi' : null);
    }
    if (cat === 'dryer') {
      const kg = +((n.match(/(\d{1,2})\s?kg/i) || n.match(/GPDH (\d{1,2})\d{3}\b/) || [])[1] || 9);
      t.household = [kg <= 9 && '1', kg >= 9 && '3', kg >= 10 && '5'].filter(Boolean);
      t.wcolor = [COLOR(n)];
      const e = (n.match(/([A-G]) Enerji/) || [])[1];
      if (e === 'A' || /GPDH/.test(n)) pr('energy'); // GPDH: Grundig's A+++ heat pump line
      if (/steam|buhar/i.test(n)) pr('steam');
      facts.push(`${kg} kg kurutma`, 'Isı pompalı', /inverter/i.test(n) ? 'Inverter motor' : null, e ? `${e} enerji sınıfı` : /GPDH/.test(n) ? 'A+++ enerji sınıfı' : null, /steam|buhar/i.test(n) ? 'Buharlı program' : null);
    }
    if (cat === 'dishwasher') {
      t.household = ['1', '3', '5'];
      t.wcolor = [COLOR(n)];
      const e = (n.match(/([A-G]) Enerji/) || [])[1];
      if (e && e <= 'C') pr('energy');
      if (/door matic|airdry/i.test(n)) pr('dry');
      const prog = (n.match(/(\d{1,2})\s?(?:Prg|Programlı|Program)/i) || [])[1];
      facts.push('14 kişilik, 60 cm solo', prog ? `${prog} program` : null, e ? `${e} enerji sınıfı` : null, /door matic/i.test(n) ? 'Door Matic otomatik kapı' : /quadwash/i.test(n) ? 'QuadWash' : null);
    }
    if (cat === 'vacuum') {
      t.vtype = [/robot/i.test(n) ? 'robot' : /kablosuz|şarjlı|dikey/i.test(n) ? 'stick' : 'canister'];
      if (/ıslak|aqua|submarine|ultra|qrevo|saros/i.test(n)) pr('mop');
      if (/animal|absolute|detect|v16|big ball|pet\b|pet\+/i.test(n)) pr('pet');
      if (t.vtype[0] === 'robot' || /detect/i.test(n)) pr('smart');
      facts.push({ robot: 'Robot süpürge', stick: 'Dikey şarjlı', canister: /torbalı/i.test(n) ? 'Kablolu, toz torbalı' : 'Kablolu, toz torbasız' }[t.vtype[0]], t.priorities.includes('mop') ? 'Islak temizlik' : null, /çöp istasyon|ultra/i.test(n) ? 'Otomatik boşaltma istasyonu' : null, /detect/i.test(n) ? 'Lazerle toz algılama' : null);
    }
    if (cat === 'airfryer') {
      const l = parseFloat(((n.match(/(\d{1,2}(?:[.,]\d)?)\s?(?:L|LT)\b/i) || [])[1] || (/xxl/i.test(n) ? '7.2' : /çift/i.test(n) ? '9' : /\bxl\b/i.test(n) ? '5.6' : '5')).replace(',', '.'));
      t.aftype = [/çift hazne/i.test(n) ? 'dual' : /combi|multicooker|fırın/i.test(n) ? 'combi' : 'single'];
      t.household = [l <= 5.6 && '1', l >= 4 && l <= 9 && '3', l >= 7 && '5'].filter(Boolean);
      if (/smart|connected|konuşan/i.test(n)) pr('smart');
      facts.push(`${String(l).replace('.', ',')} litre`, { single: 'Tek hazne', dual: 'Çift hazne', combi: 'Fırın / multicooker' }[t.aftype[0]], /smart|connected/i.test(n) ? 'Uygulama ile kontrol' : /konuşan/i.test(n) ? 'Sesli yönlendirme' : null);
    }
    if (cat === 'coffee') {
      t.ctype = [/türk/i.test(n) ? 'turk' : /çay/i.test(n) ? 'tea' : /filtre|daily collection/i.test(n) ? 'filter' : 'espresso'];
      if (/lattego|süt/i.test(n)) pr('milk');
      facts.push({ turk: 'Türk kahvesi', tea: 'Çay makinesi', filter: 'Filtre kahve', espresso: 'Tam otomatik espresso' }[t.ctype[0]], /ikili/i.test(n) ? 'Tek seferde 2 fincan' : null, t.priorities.includes('milk') ? 'Sütlü içecekler' : null);
    }
    if (cat === 'aircon') {
      t.room = [roomOf(n)];
      if (/inverter|a\+\+|windfree|dualcool/i.test(n)) pr('energy');
      if (/windfree|dualcool/i.test(n)) pr('quiet');
      if (/windfree|dualcool|wi-?fi/i.test(n)) pr('smart');
      facts.push(`${{ r9: '9.000', r12: '12.000', r18: '18.000', r24: '24.000' }[t.room[0]]} BTU`, /mobil/i.test(n) ? 'Mobil klima' : 'Duvar tipi split', /inverter|a\+\+/i.test(n) ? 'Inverter' : null, /windfree/i.test(n) ? 'WindFree esintisiz soğutma' : null);
    }
    if (cat === 'hair') {
      t.htype = [/düzleştir|sleek/i.test(n) ? 'straight' : /maşa/i.test(n) ? 'curl' : /şekillendir|airwrap|airwand|styler|airstyle|3’ü 1/i.test(n) ? 'multi' : 'dryer'];
      if (/iyon|ion|thermo|keratin|dyson|dreame|airwrap|seramik|ceramic|botanika/i.test(n)) pr('care');
      if (/mini|pocket|katlanabilir/i.test(n)) pr('portable');
      const w = (n.match(/(\d{4})\s?W/i) || [])[1];
      facts.push({ dryer: 'Saç kurutma makinesi', straight: 'Düzleştirici', curl: 'Maşa', multi: 'Çok amaçlı şekillendirici' }[t.htype[0]], w ? `${w} W` : null, t.priorities.includes('care') ? 'Saç dostu teknoloji' : null);
    }
    return { t, facts: facts.filter(Boolean) };
  }

  const CAT_KIND = { phone: 'eco', laptop: 'use', tablet: 'eco', tv: 'panel', headphone: 'hpstyle', watch: 'wfor', fridge: 'fstyle', washer: null, dryer: null, dishwasher: null, vacuum: 'vtype', airfryer: 'aftype', coffee: 'ctype', aircon: null, hair: 'htype' };
  function item(line) {
    const [cat, id, brand, price, rrp, rating, reviews, img, slug, name] = line.split('|');
    const { t, facts } = read(cat, name, brand);
    const was = +rrp > +price + 0.5 ? +rrp : null;
    if (was) t.priorities.push('deal');
    if (+rating >= 4.5 && +reviews >= 5) t.priorities.push('rated');
    const kindKey = CAT_KIND[cat];
    const kind = !kindKey ? 'all' : kindKey === 'eco' ? (brand === 'Apple' ? 'apple' : 'other') : t[kindKey][0];
    const src = img.includes('/') ? IMG + img : `${IMG}${id}/${id}_0_MC/${img}.jpg`;
    return {
      id, url: `${SITE}${slug}-p-${id}`, img: src, name, brand, model: name.replace(new RegExp('^' + brand + ' ', 'i'), ''),
      category: cat, type: `${cat}-${kind}`, price: +price, was, rating: +rating, reviews: +reviews,
      facts, tags: t, badges: was ? ['İndirimli'] : [],
    };
  }
  const products = ROWS.map(item);

  /* ---------- Budget tiers: each category's own price thirds, rounded to round numbers ---------- */
  const nice = v => { const step = v < 5000 ? 250 : v < 20000 ? 500 : v < 100000 ? 2500 : 5000; return Math.ceil(v / step) * step; };
  const RANGE = {};
  for (const c of categories) {
    const ps = products.filter(p => p.category === c.key).map(p => p.price).sort((a, b) => a - b);
    const q = f => ps[Math.min(ps.length - 1, Math.floor(ps.length * f))];
    RANGE[c.key] = { t1: nice(q(1 / 3)), t2: nice(q(2 / 3)), min: ps[0], max: ps[ps.length - 1] };
  }
  for (const p of products) { const r = RANGE[p.category]; p.tier = p.price <= r.t1 ? 'eco' : p.price <= r.t2 ? 'mid' : 'top'; }
  const BUDGET_OK = { eco: ['eco'], mid: ['eco', 'mid'], top: ['top'], any: ['eco', 'mid', 'top'] };

  /* ---------- Simulated "owners like you" (seeded, so every load is the same) ---------- */
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261214);
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const reviews = {};
  for (const p of products) {
    const n = 24 + Math.floor(rnd() * 90);
    const list = [];
    for (let i = 0; i < n; i++) {
      const household = rnd() < 0.78 && p.tags.household.length ? pick(p.tags.household) : pick(['1', '3', '5']);
      const seg = rnd() < 0.7 ? p.tier : pick(['eco', 'mid', 'top']);
      const sized = !p.tags.household.length || p.tags.household.includes(household);
      const fits = (sized && seg === p.tier ? rnd() < 0.9 : rnd() < 0.55) && (p.rating === 0 || p.rating >= 3.5 || rnd() < 0.7);
      const value = p.was ? rnd() < 0.88 : p.tier === 'top' ? rnd() < 0.62 : rnd() < 0.8;
      const issue = rnd() < (p.tags.priorities.includes('quiet') || p.tags.priorities.includes('rated') ? 0.06 : 0.16);
      list.push({ household, seg, fits, value, issue });
    }
    reviews[p.id] = list;
  }

  const KIND_WORD = {
    'phone-apple': 'iPhone', 'phone-other': 'Android telefon',
    'laptop-daily': 'Günlük kullanım laptop', 'laptop-gaming': 'Oyun bilgisayarı',
    'tablet-apple': 'iPad', 'tablet-other': 'Android tablet',
    'tv-led': 'LED televizyon', 'tv-qled': 'QLED televizyon', 'tv-miniled': 'Mini LED televizyon', 'tv-oled': 'OLED televizyon',
    'headphone-inear': 'Kulak içi kulaklık', 'headphone-overear': 'Kulak üstü kulaklık',
    'watch-daily': 'Akıllı saat', 'watch-sport': 'Akıllı bileklik / spor saati', 'watch-kids': 'Çocuk akıllı saati',
    'fridge-bottom': 'Alttan donduruculu buzdolabı', 'fridge-top': 'Üstten donduruculu buzdolabı', 'fridge-mini': 'Mini buzdolabı',
    'washer-all': 'Çamaşır makinesi', 'dryer-all': 'Kurutma makinesi', 'dishwasher-all': 'Bulaşık makinesi',
    'vacuum-robot': 'Robot süpürge', 'vacuum-stick': 'Dikey şarjlı süpürge', 'vacuum-canister': 'Kablolu süpürge',
    'airfryer-single': 'Airfryer', 'airfryer-dual': 'Çift hazneli airfryer', 'airfryer-combi': 'Airfryer fırın',
    'coffee-turk': 'Türk kahve makinesi', 'coffee-filter': 'Filtre kahve makinesi', 'coffee-espresso': 'Espresso makinesi', 'coffee-tea': 'Çay makinesi',
    'aircon-all': 'Klima', 'hair-dryer': 'Saç kurutma makinesi', 'hair-straight': 'Saç düzleştirici', 'hair-curl': 'Saç maşası', 'hair-multi': 'Saç şekillendirici',
  };
  // Department and sub-category tiles show one of their own best sellers; "Henüz karar vermedim" a mix of three.
  const imgOf = id => (products.find(x => x.id === id) || {}).img;
  const tile = id => `url("${imgOf(id)}") center / 74% auto no-repeat, #fff`;
  for (const ans of questions[0].answers) {
    const d = DEPTS.find(x => x.key === ans.key);
    ans.visual = d.pic ? tile(d.pic) : `url("${imgOf('100000058783')}") 14% 60% / 30% auto no-repeat, url("${imgOf('100000063216')}") 50% 38% / 44% auto no-repeat, url("${imgOf('100000063635')}") 88% 55% / 26% auto no-repeat, #fff`;
  }
  const SUB_HINT = { phone: 'iPhone, Galaxy, Xiaomi', headphone: 'AirPods, JBL, Marshall', watch: 'Apple Watch, Huawei', laptop: 'Günlük, oyun, MacBook', tablet: 'iPad, Galaxy Tab', tv: 'QLED, Mini LED, OLED',
    fridge: 'No Frost, alttan / üstten', washer: '9–11 kg, buharlı', dryer: 'Isı pompalı, 8–11 kg', dishwasher: '14 kişilik, solo', vacuum: 'Robot, dikey, kablolu', airfryer: 'Tek, çift hazne, fırın',
    coffee: 'Türk kahvesi, filtre, çay', aircon: '9.000–24.000 BTU', hair: 'Fön, düzleştirici, maşa' };
  questions[1].answers = categories.map(c => ({ key: c.key, title: c.plural, hint: SUB_HINT[c.key], visual: tile(c.pic) }));
  const BRANDS = [...new Set(products.map(p => p.brand))];
  const CATALOG = { questions, categories, products, reviews, DEPTS, PRIORITY_FOR, PRIORITY_HELP, RANGE, BUDGET_OK, TYPE_WORD: KIND_WORD, BRANDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = CATALOG;
  else root.CATALOG = CATALOG;
})(typeof window !== 'undefined' ? window : globalThis);
