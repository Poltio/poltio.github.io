/* Atelier Rebul catalog for the Poltio store-front demo, built from the AI search demo's data (one source of truth):
   ai-search/rebul/catalog.js (products, prices, photos and scent attributes read from atelierrebul.com.tr on 10 Dec 2026),
   flow.js (the live "'O' Özel Kokuyu Birlikte Keşfedelim" Poltio content: its questions, answer images and product filters)
   and phrases.js (Atelier Rebul's free-text profiles). Load those three first. */
(function (root) {
  const RAW = root.PRODUCTS, FLOW = root.FLOW;
  const low = s => String(s).toLocaleLowerCase('tr-TR');
  const IMG = f => `url(${FLOW.img}${f}) center / cover`;
  const flowQ = id => FLOW.questions.find(q => q.id === id);
  const img = (qid, key) => { const a = flowQ(qid).answers.find(x => x[2] === key); return a && a[3] ? IMG(a[3]) : ''; };

  /* One question per key. The content asks some twice, once on the "Kendime" path and once on the "Başkasına" path,
     with its own title each: `gift` holds the gift path's title, swapped in by sync(). `any` is the content's
     "Emin değilim" answer: no preference, so every product fits it. */
  const questions = [
    { key: 'who', short: 'Kimin için', title: 'Kimin için koku seçiyorsunuz?', type: 'image', answers: [
      { key: 'self', title: 'Kendime', hint: 'İmza kokumu arıyorum', visual: img(257583, 'who:self') },
      { key: 'gift', title: 'Hediye için', hint: 'Sevdiğim birine', visual: img(257583, 'who:gift') },
    ] },
    { key: 'type', short: 'Ne arıyorsunuz', title: 'Ne arıyorsunuz?', type: 'image', answers: [
      { key: 'parfum', title: 'Parfüm', visual: img(257584, 'type:parfum') },
      { key: 'ev', title: 'Ev kokusu, mum, banyo', visual: img(257584, 'type:ev') },
    ] },
    { key: 'g', short: 'Kadın / erkek', title: 'Hangi kokuları tercih edersiniz?', gift: 'Hediye kime?', type: 'chips', answers: [
      { key: 'w', title: 'Kadın', hint: 'Kadın ve unisex kokular' },
      { key: 'm', title: 'Erkek', hint: 'Erkek ve unisex kokular' },
      { key: 'any', title: 'Fark etmez', hint: 'Hepsini göster' },
    ] },
    { key: 'fam', short: 'Koku ailesi', title: 'Sevdiğiniz kokular genelde hangi aileye aittir?', gift: 'Sevdiği kokular hangi aileye yakın?', type: 'image', answers: [
      { key: 'woody', title: 'Odunsu', visual: img(257585, 'fam:woody') },
      { key: 'floral', title: 'Çiçeksi', visual: img(257585, 'fam:floral') },
      { key: 'spicy', title: 'Baharatlı', visual: img(257585, 'fam:spicy') },
      { key: 'fruity', title: 'Meyveli', visual: img(257585, 'fam:fruity') },
      { key: 'citrus', title: 'Turunçgil', visual: img(257585, 'fam:citrus') },
      { key: 'any', title: 'Emin değilim', visual: img(257585, 'skip:fam') },
    ] },
    { key: 'char', short: 'Karakter', title: 'Bu koku hangi karakterde olmalı?', gift: flowQ(257592).title, type: 'chips', answers: [
      { key: 'soft', title: 'Nazik, pudramsı' }, { key: 'clean', title: 'Sabunsu, ferah' }, { key: 'warm', title: 'Sıcak, baharatlı' },
      { key: 'deep', title: 'Derin, sofistike' }, { key: 'bold', title: 'Güçlü, iddialı' }, { key: 'any', title: 'Emin değilim' },
    ] },
    { key: 'yay', short: 'Yayılım', title: flowQ(257587).title, type: 'chips', answers: [
      { key: 'skin', title: 'Tenime yakın', hint: 'Yaklaşan fark etsin' }, { key: 'mid', title: 'Dengeli', hint: 'Fark edilsin, öne çıkmasın' },
      { key: 'loud', title: 'Güçlü', hint: 'Girdiğim ortamda fark edileyim' },
    ] },
    { key: 'kal', short: 'Kalıcılık', title: flowQ(257588).title, type: 'chips', answers: [
      { key: 'light', title: 'Hafif', hint: 'Gün içinde tazelerim' }, { key: 'day', title: 'Gün boyu', hint: 'Akşama kadar hissedilsin' },
      { key: 'long', title: 'Çok kalıcı', hint: 'Tek fısta uzun süre' },
    ] },
    { key: 'use', short: 'Kullanım', title: flowQ(257593).title, type: 'chips', answers: [
      { key: 'day', title: 'Günlük', hint: 'Ofis, ev, gündüz' }, { key: 'night', title: 'Akşam, özel gün', hint: 'Davet, gece' },
      { key: 'both', title: 'Gündüz ve gece', hint: 'Her an' },
    ] },
    { key: 'style', short: 'Hediye tarzı', title: flowQ(257591).title, type: 'image', answers: [
      { key: 'classic', title: 'Klasik, risksiz', visual: img(257591, 'style:classic') },
      { key: 'balanced', title: 'Dengeli, net', visual: img(257591, 'style:balanced') },
      { key: 'bold', title: 'Güçlü, iddialı', visual: img(257591, 'style:bold') },
    ] },
    { key: 'summer', short: 'Yaz kokusu', title: flowQ(264947).title, type: 'chips', answers: [
      { key: 'floral', title: 'Çiçeksi' }, { key: 'fruity', title: 'Meyveli, narenciye' }, { key: 'tropical', title: 'Tropikal, gurme' },
    ] },
  ];
  /* The home's own profile: same answers and filters as the perfume's, asked separately (the live content asks them on both paths). */
  const copy = (k, key, title, gift) => ({ ...questions.find(q => q.key === k), key, title, gift });
  questions.push(copy('fam', 'efam', 'Evinizde hangi kokular olsun?', 'Evinde hangi kokuları sever?'),
    copy('char', 'echar', 'Ev kokunuz hangi karakterde olmalı?', 'Evindeki koku hangi karakterde olmalı?'));
  questions.forEach(q => { q.self = q.title; });

  /* The real nav's four shopping departments, each a list page. `applies`: profile questions that also filter it. */
  const categories = [
    { key: 'parfum', title: 'Parfüm', plural: 'Parfümler', nav: 'Parfüm', applies: ['g', 'fam', 'char'], questions: ['yay', 'kal', 'use'] },
    { key: 'ev', title: 'Ev kokusu', plural: 'Ev kokuları', nav: 'Ev Dekorasyonu', applies: [], questions: ['efam', 'echar'] },
    { key: 'mist', title: 'Saç & vücut misti', plural: 'Saç & vücut mistleri', nav: 'Banyo ve Vücut', applies: ['g'], questions: ['summer'] },
    { key: 'hediye', title: 'Hediye seti', plural: 'Hediye setleri', nav: 'Hediyeler', applies: ['g', 'fam', 'char'], questions: ['style', 'use'] },
  ];

  /* Tags: each answer's product filter from the live content (flow.js), run once against the product.
     A filter matches when any listed field holds any listed value, as a substring. */
  // Two of the content's filters barely split the range (every perfume is "Yüksek" on kalıcılık, one is "Orta" on yayılım),
  // so they read as thresholds here: "gün boyu" takes Orta and up, "dengeli" takes the site's Dengeli too.
  const FILTERS = { ...FLOW.filters, efam: FLOW.filters.fam, echar: FLOW.filters.char, kal: { light: { kal: ['Hafif', 'Orta', 'Yüksek'] }, day: { kal: ['Orta', 'Yüksek'] }, long: { kal: ['Yüksek'] } },
    yay: { ...FLOW.filters.yay, skin: { yay: ['Ten uyumlu'] }, mid: { yay: ['Orta', 'Yumuşak', 'Dengeli'] } } };
  const matches = (p, f) => Object.entries(f).some(([field, vals]) => vals.some(v => [].concat(p[field]).some(x => typeof x === 'string' ? low(x).includes(low(v)) : x === v)));
  const tagsOf = p => Object.fromEntries(questions.filter(q => FILTERS[q.key]).map(q => [q.key,
    q.answers.filter(a => a.key !== 'any' && FILTERS[q.key][a.key] && matches(p, FILTERS[q.key][a.key])).map(a => a.key)]));

  /* Scent line ("İstanbul", "Bisous", "Wild Berries"): what the sizes, the candle, the diffuser and the gift set share. */
  const LINE_END = /\s+(?:Eau de Parfum|Extrait|Elixir|Parfüm|Parfum Hediye|Mum|Çubuklu|Ev |Lüks|Saç|XX?L|Medium|Detoks|Canlandırıcı|İkili|Işıltılı|Duş|Hydrolat|50 ML|\d).*$/i;
  const lineOf = name => name.replace(/\s+-\s+Sınırlı Sayıda$/, '').replace(/^Parfum Artisanal Elixir Extrait de Parfum 10ml (No:\d)$/, 'Parfum Artisanal $1').replace(LINE_END, '').replace(/^J\.C\.R$/i, 'J.C.R.').replace(/^L'atelier$/i, "L'Atelier").trim();
  const FORM = [[/Extrait/, 'Extrait de Parfum'], [/Eau de Parfum|Cologne/, 'Eau de Parfum'], [/Hediye Seti|Set/i, 'Hediye seti'], [/Mum/, 'Mum'], [/Çubuklu/, 'Çubuklu oda kokusu'],
    [/Ev Parfümü/, 'Ev parfümü'], [/Mist/, 'Saç & vücut misti'], [/Duş/, 'Duş köpüğü']];
  const formOf = name => (FORM.find(([rx]) => rx.test(name)) || [0, ''])[1];
  const sizeOf = name => (name.match(/(\d+)\s*(ml|gr)\b/i) || [])[0] || '';

  const products = RAW.map((r, i) => {
    const category = r.set ? 'hediye' : r.grp;
    return {
      id: String(r.id), name: r.name.replace(/\s{2,}/g, ' ').replace(/mll$/, 'ml'), category, grp: r.grp, set: r.set, g: r.g,
      price: r.price, was: r.was, image: r.img, url: 'https://www.atelierrebul.com.tr' + r.url,
      blurb: r.about || r.notes || '', notes: r.notes, about: r.about, fam: r.fam, char: r.char, yay: r.yay, kal: r.kal, kime: r.kime, use: (r.use || '').replace(/All-day signature/i, 'Gün boyu, imza koku').replace(/\s*\/\s*(All-day|Signature)/gi, ''),
      line: lineOf(r.name), form: formOf(r.name), size: sizeOf(r.name.replace(/mll$/, 'ml')),
      mini: /\b1[02] ?ml/i.test(r.name), pop: RAW.length - i, // the site's own list order stands in for best sellers
      shades: [{ code: 'U', name: '' }], tags: tagsOf(r),
    };
  });

  /* Follow the path the shopper is on: the gift path's titles, and no "how does it sit on you" questions for a gift
     (the live content asks yayılım and kalıcılık only on the "Kendime" path). */
  function sync(a) {
    const gift = a && a.who === 'gift';
    questions.forEach(q => { q.title = gift && q.gift ? q.gift : q.self; });
    categories.find(c => c.key === 'parfum').questions = gift ? ['use'] : ['yay', 'kal', 'use'];
  }

  const CATALOG = { questions, categories, products, sync, freeShippingThreshold: 3000 };
  if (typeof module !== 'undefined' && module.exports) module.exports = CATALOG;
  root.CATALOG = CATALOG;
})(typeof window !== 'undefined' ? window : globalThis);
