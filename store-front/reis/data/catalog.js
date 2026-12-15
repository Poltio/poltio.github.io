/* Reis Kuyumculuk: questions, categories and simulated buyer reviews for the Poltio concept demo.
   Products come from data/products.js (Reis's own names, prices, photos); this file adds the guided-selling layer. */
(function (root) {
  const products = root.REIS_PRODUCTS || [];
  const CDN = 'https://reiskuyumculuk.com/cdn/shop/files/';
  const photo = (file, w = 500) => `url("${CDN}${file}&width=${w}") center/cover no-repeat`;

  const questions = [
    {
      key: 'type', scope: 'store', short: 'Aradığınız', title: 'Bugün ne arıyorsunuz?', type: 'image',
      answers: [
        { key: 'kolye', title: 'Kolye', visual: photo('kolyeler_menu_v02.jpg?v=1769089784') },
        { key: 'kupe', title: 'Küpe', visual: photo('kupeler_menu_b8fda220-b79e-4f9e-b2da-fbd3f04b13df.jpg?v=1769673038') },
        { key: 'yuzuk', title: 'Yüzük', visual: photo('yuzukler_kategori_0326.jpg?v=1772433912') },
        { key: 'bilezik', title: 'Bilezik', visual: photo('bilezik_menu.jpg?v=1768998938') },
        { key: 'halhal', title: 'Hal Hal', visual: '#f1efec' },
        { key: 'erkek', title: 'Erkekler İçin', visual: photo('erkekler_menu_c5c88c12-eed1-4685-a7a3-082f8132ab6c.jpg?v=1769673063') },
        { key: 'cocuk', title: 'Çocuk · Yeis Kids', visual: photo('cocuk_kategori.jpg?v=1776783946') },
        { key: 'help', title: 'Emin değilim', hint: 'Bana fikir verin', visual: 'linear-gradient(135deg, #e9efe9, #c9d6cc)' },
      ],
    },
    {
      key: 'recipient', scope: 'store', short: 'Kimin için', title: 'Kimin için bakıyorsunuz?', type: 'chips',
      answers: [
        { key: 'kendim', title: 'Kendim için' },
        { key: 'partner', title: 'Sevgilim / eşim', hint: 'Kadın' },
        { key: 'anne', title: 'Annem / bir yakınım', hint: 'Kadın' },
        { key: 'erkek', title: 'Babam / bir erkek', hint: 'Eşim, kardeşim, arkadaşım' },
        { key: 'cocuk', title: 'Bir çocuk', hint: 'Kızım, oğlum, yeğenim' },
      ],
    },
    {
      key: 'occasion', scope: 'store', short: 'An', title: 'Hangi an için?', type: 'chips',
      answers: [
        { key: 'gunluk', title: 'Her gün takmak için', hint: 'Hafif, sade, rahat' },
        { key: 'hediye', title: 'Özel gün hediyesi', hint: 'Doğum günü, yıldönümü' },
        { key: 'nisan', title: 'Söz, nişan, evlilik', hint: 'Tektaş, baget, tenis' },
        { key: 'dogum', title: 'Doğum, yeni anne', hint: 'Harf, kalp, nazar, çocuk' },
        { key: 'odul', title: 'Kendime bir ödül', hint: 'Pırlanta, renkli taş' },
      ],
    },
    {
      key: 'metal', scope: 'store', short: 'Altın rengi', title: 'Hangi altın rengi size yakın?', type: 'image',
      answers: [
        { key: 'rose', title: 'Rose altın', hint: 'Pembe altın', visual: 'linear-gradient(135deg, #f6d7c8, #d9a08b 55%, #b9785f)' },
        { key: 'sari', title: 'Sarı altın', hint: 'Klasik', visual: 'linear-gradient(135deg, #fbe7a7, #e2bd5c 55%, #b98f2f)' },
        { key: 'beyaz', title: 'Beyaz altın', visual: 'linear-gradient(135deg, #fbfbfa, #d9dadb 55%, #aeb0b3)' },
        { key: 'gumus', title: 'Gümüş', hint: '925 ayar', visual: 'linear-gradient(135deg, #f1f2f3, #c3c6ca 55%, #8d9196)' },
      ],
    },
    {
      key: 'style', scope: 'store', short: 'Tarz', title: 'Tarzınızı hangisi anlatıyor?', type: 'chips', multi: true,
      sub: 'Birden fazla seçebilirsiniz',
      answers: [
        { key: 'sade', title: 'Sade & minimal', hint: 'Taşsız, zamansız' },
        { key: 'pirlanta', title: 'Pırlanta ışıltısı', hint: 'G renk, VS1' },
        { key: 'renkli', title: 'Renkli taşlar', hint: 'Zümrüt, yakut, safir' },
        { key: 'inci', title: 'İnci', hint: 'Klasik zarafet' },
        { key: 'mine', title: 'Mineli', hint: 'Renkli emaye' },
        { key: 'sembol', title: 'Anlamlı semboller', hint: 'Kalp, göz, nazar, harf' },
      ],
    },
    {
      key: 'budget', scope: 'search', short: 'Bütçe', title: 'Bütçeniz ne kadar?', type: 'chips',
      answers: [
        { key: 'b1', title: '15.000 TL altı' }, { key: 'b2', title: '15.000 – 35.000 TL' },
        { key: 'b3', title: '35.000 – 75.000 TL' }, { key: 'b4', title: '75.000 TL ve üzeri' },
      ],
    },
    {
      key: 'necklace', scope: 'search', short: 'Model', title: 'Nasıl bir kolye?', type: 'chips',
      answers: [
        { key: 'sade', title: 'Sade kolye' }, { key: 'pirlanta', title: 'Pırlanta kolye' }, { key: 'zincir', title: 'İtalyan zincir' },
        { key: 'harf', title: 'Harf kolye' }, { key: 'kalp', title: 'Kalp' }, { key: 'goz', title: 'Göz, nazar' },
        { key: 'madalyon', title: 'Madalyon, kolye ucu' }, { key: 'inci', title: 'İnci taşlı' }, { key: 'renkli', title: 'Renkli taşlı' },
        { key: 'choker', title: 'Choker' },
      ],
    },
    {
      key: 'length', scope: 'search', short: 'Zincir', title: 'Zincir boyu?', type: 'chips',
      answers: [
        { key: 'kisa', title: 'Kısa', hint: '40 cm ve altı, boyna yakın' },
        { key: 'orta', title: 'Orta', hint: '41 – 46 cm, köprücük kemiği' },
        { key: 'uzun', title: 'Uzun', hint: '47 cm ve üzeri, katmanlı' },
      ],
    },
    {
      key: 'earring', scope: 'search', short: 'Model', title: 'Nasıl bir küpe?', type: 'chips',
      answers: [
        { key: 'pimli', title: 'Pimli, kulağa yakın' }, { key: 'halka', title: 'Halka' }, { key: 'sallantili', title: 'Sallantılı' },
        { key: 'tragus', title: 'Tragus, piercing' }, { key: 'earcuff', title: 'Earcuff' },
      ],
    },
    {
      key: 'ring', scope: 'search', short: 'Model', title: 'Nasıl bir yüzük?', type: 'chips',
      answers: [
        { key: 'tektas', title: 'Tektaş' }, { key: 'baget', title: 'Baget' }, { key: 'pirlanta', title: 'Pırlanta' },
        { key: 'sade', title: 'Sade' }, { key: 'burgu', title: 'Burgu' }, { key: 'kemer', title: 'Kemer' },
        { key: 'sovalye', title: 'Şövalye' }, { key: 'renkli', title: 'Renkli taşlı' },
      ],
    },
    {
      key: 'size', scope: 'search', short: 'Yüzük ölçüsü', title: 'Yüzük ölçünüz kaç?', type: 'chips',
      answers: [
        { key: '10', title: '10 ve altı' }, { key: '11', title: '11 – 12' }, { key: '13', title: '13' }, { key: '14', title: '14' },
        { key: '15', title: '15' }, { key: '16', title: '16 – 17' }, { key: '18', title: '18 ve üzeri' },
        { key: 'unknown', title: 'Bilmiyorum', hint: 'Hediye ya da ölçmedim' },
      ],
    },
    {
      key: 'bracelet', scope: 'search', short: 'Model', title: 'Nasıl bir bilezik?', type: 'chips',
      answers: [
        { key: 'tenis', title: 'Tenis, su yolu' }, { key: 'pirlanta', title: 'Pırlanta' }, { key: 'kelepce', title: 'Kelepçe' },
        { key: 'zincir', title: 'Zincir' }, { key: 'hasir', title: 'Hasır' }, { key: 'tel', title: 'Tel' },
        { key: 'ipli', title: 'İpli' }, { key: 'nazar', title: 'Nazar boncuklu' }, { key: 'sahmeran', title: 'Şahmeran' },
      ],
    },
    {
      key: 'menType', scope: 'search', short: 'Ürün', title: 'Ne bakıyorsunuz?', type: 'chips',
      answers: [{ key: 'bileklik', title: 'Bileklik' }, { key: 'kolye', title: 'Kolye, zincir' }, { key: 'yuzuk', title: 'Yüzük' }, { key: 'kupe', title: 'Küpe' }],
    },
    {
      key: 'kidType', scope: 'search', short: 'Ürün', title: 'Ne bakıyorsunuz?', type: 'chips',
      answers: [{ key: 'kolye', title: 'Kolye' }, { key: 'kupe', title: 'Küpe' }, { key: 'bileklik', title: 'Bileklik' }, { key: 'yuzuk', title: 'Yüzük' }],
    },
    {
      key: 'kidGender', scope: 'search', short: 'Çocuk', title: 'Kız mı, erkek mi?', type: 'chips',
      answers: [{ key: 'kiz', title: 'Kız çocuk' }, { key: 'erkek', title: 'Erkek çocuk' }],
    },
  ];

  const STORE = ['occasion', 'metal', 'style'];
  const categories = [
    { key: 'kolye', title: 'Kolye', plural: 'Kolyeler', applies: STORE, questions: ['necklace', 'length', 'budget'], handle: 'kolyeler',
      line: 'Sade zincirden pırlantaya, harf ve kalp kolyeler.', img: CDN + 'kolyeler_menu_v02.jpg?v=1769089784' },
    { key: 'kupe', title: 'Küpe', plural: 'Küpeler', applies: STORE, questions: ['earring', 'budget'], handle: 'kupeler',
      line: 'Pimli, halka, sallantılı ve piercing.', img: CDN + 'kupeler_menu_b8fda220-b79e-4f9e-b2da-fbd3f04b13df.jpg?v=1769673038' },
    { key: 'yuzuk', title: 'Yüzük', plural: 'Yüzükler', applies: STORE, questions: ['ring', 'size', 'budget'], handle: 'yuzukler',
      line: 'Tektaş, baget, şövalye ve günlük yüzükler.', img: CDN + 'yuzukler_kategori_0326.jpg?v=1772433912' },
    { key: 'bilezik', title: 'Bilezik', plural: 'Bilezikler', applies: STORE, questions: ['bracelet', 'budget'], handle: 'bilezikler',
      line: 'Tenis, kelepçe, hasır ve ipli bilezikler.', img: CDN + 'bilezik_menu.jpg?v=1768998938' },
    { key: 'halhal', title: 'Hal Hal', plural: 'Hal Hal', applies: STORE, questions: ['budget'], handle: 'hal-hal',
      line: 'Yazın vazgeçilmezi, ince ve ışıltılı.', img: '' },
    { key: 'erkek', title: 'Erkekler İçin', plural: 'Erkekler İçin', applies: STORE, questions: ['menType', 'budget'], handle: 'erkekler-icin',
      line: 'Bileklik, zincir ve yüzük. Piri Reis koleksiyonu.', img: CDN + 'erkekler_menu_c5c88c12-eed1-4685-a7a3-082f8132ab6c.jpg?v=1769673063' },
    { key: 'cocuk', title: 'Yeis Kids', plural: 'Yeis Kids', applies: STORE, questions: ['kidType', 'kidGender', 'budget'], handle: 'yeis-kids',
      line: 'Ölçüsü küçük, sorumluluğu büyük. 14 ayar çocuk takıları.', img: CDN + 'cocuk_kategori.jpg?v=1776783946' },
  ];
  // The halhal tile photo: the first anklet's own photo is the most faithful stand-in.
  const firstAnklet = products.find(p => p.category === 'halhal');
  if (firstAnklet) { categories.find(c => c.key === 'halhal').img = firstAnklet.image; questions[0].answers.find(a => a.key === 'halhal').visual = `url("${firstAnklet.image}") center/cover no-repeat, #f1efec`; }

  // Simulated buyer notes (seeded, so every load is the same): who bought it, for what, and how it went.
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261215);
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const buyerReviews = {};
  for (const p of products) {
    const n = 22 + Math.floor(rnd() * 70);
    const list = [];
    for (let i = 0; i < n; i++) {
      const occasion = pick(p.tags.occasion);
      const recipient = pick(p.tags.recipients);
      const r = rnd();
      // ring gifts bought without knowing the size are the ones that come back for a resize
      const ringGift = p.category === 'yuzuk' && recipient !== 'kendim';
      const out = r < (ringGift ? 0.78 : 0.9) ? 'loved' : r < (ringGift ? 0.9 : 0.97) ? 'daily' : ringGift ? 'resized' : 'exchanged';
      list.push({ occasion, recipient, out });
    }
    buyerReviews[p.id] = list;
  }

  const CATALOG = { questions, categories, products, buyerReviews };
  if (typeof module !== 'undefined' && module.exports) module.exports = CATALOG;
  else root.CATALOG = CATALOG;
})(typeof window !== 'undefined' ? window : globalThis);
