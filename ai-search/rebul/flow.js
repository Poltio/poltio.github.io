// The live Poltio "'O' Özel Kokuyu Birlikte Keşfedelim" content for Atelier Rebul (poltio.com/widget/2f72e2b0-fa0d-4cd4-8eae-b34c21f110a1),
// read on 2026-12-10: its questions, answers, images, the answers each question depends on (`if`), and the product filter
// of each answer, mapped onto the site attributes in catalog.js. It branches on "for me" or "a gift"; the chat keeps its order.
// Left out: "Atelier Rebul parfümlerini daha önce kullandınız mı?", which filters nothing.
window.FLOW = {
  url: 'https://www.poltio.com/widget/2f72e2b0-fa0d-4cd4-8eae-b34c21f110a1',
  title: "'O' Özel Kokuyu Birlikte Keşfedelim",
  img: 'https://cdn.poltio.com/400x400/content/gcp/',
  // [answer id, label, state key, image]; a "skip:" key is the no-preference answer. `if`: shown when any of these hold
  // (each one a "&"-joined list of state keys).
  questions: [
    { id: 257583, key: 'who', short: 'kimin için', title: 'Kimin için koku seçiyorsunuz?', answers: [
      [1215918, 'Kendime', 'who:self', '1778243783.6459.jpeg'], [1215919, 'Başkasına', 'who:gift', '1778243807.2587.png'],
    ] },
    { id: 257584, key: 'type', short: 'ürün', if: ['who:self'], title: 'Hangisini arıyorsunuz?', answers: [
      [1215920, 'Parfüm', 'type:parfum', '1778243991.3238.jpeg'], [1215921, 'Ev kokusu', 'type:ev', '1778243872.4887.jpeg'],
      [1254837, 'Saç ve vücut misti', 'type:mist', '1786014227.285.jpg'],
    ] },
    { id: 260285, key: 'g', short: 'kadın / erkek', if: ['who:self&type:parfum'], title: 'Bu koku kimin için?', answers: [
      [1233175, 'Bir kadın', 'g:w'], [1233176, 'Bir erkek', 'g:m'],
    ] },
    { id: 257585, key: 'fam', short: 'koku ailesi', if: ['who:self&type:parfum', 'who:self&type:ev'], title: 'Sevdiğiniz kokular genelde hangi aileye aittir?', answers: [
      [1215922, 'Odunsu', 'fam:woody', '1770294160.5228.jpeg'], [1215923, 'Çiçeksi', 'fam:floral', '1770294172.2834.jpeg'],
      [1215924, 'Baharatlı', 'fam:spicy', '1770294193.398.jpeg'], [1215925, 'Meyveli', 'fam:fruity', '1770294203.1425.jpeg'],
      [1215926, 'Turunçgil', 'fam:citrus', '1770294218.6336.jpeg'], [1215927, 'Emin değilim', 'skip:fam', '1770294234.3755.jpeg'],
    ] },
    { id: 257586, key: 'char', short: 'karakter', if: ['who:self&type:parfum', 'who:self&type:ev'], title: 'Bu koku hangi karakterde olmalı?', answers: [
      [1215928, 'Nazik, pudramsı', 'char:soft'], [1215929, 'Sabunsu, ferah, risksiz', 'char:clean'], [1215930, 'Sıcak, baharatlı, sarıcı', 'char:warm'],
      [1215931, 'Derin, karakterli, sofistike', 'char:deep'], [1215932, 'Güçlü, iddialı, fark edilen', 'char:bold'],
    ] },
    { id: 257587, key: 'yay', short: 'yayılım', if: ['who:self&type:parfum'], title: 'Üstünüzde nasıl durmasını istersiniz?', answers: [
      [1215933, 'Tenime yakın olsun, yaklaşan fark etsin', 'yay:skin'], [1215934, 'Fark edilsin ama çok öne çıkmasın', 'yay:mid'],
      [1215935, 'Girdiğim ortamda fark edileyim', 'yay:loud'],
    ] },
    // The content also shows this one on the gift path; the chat asks it only about the shopper's own perfume.
    { id: 257588, key: 'kal', short: 'kalıcılık', if: ['who:self&type:parfum'], title: 'Parfümünüz size ne kadar uzun süre eşlik etsin?', answers: [
      [1215936, 'Gün içinde tazelemek sorun değil', 'kal:light'], [1215937, 'Gün içinde üstümde hissedilebilsin', 'kal:day'],
      [1215938, 'Tek fısta bile çok uzun süre hissedilsin', 'kal:long'],
    ] },
    { id: 264947, key: 'summer', short: 'yaz kokusu', if: ['who:self&type:mist'], title: 'Yaza nasıl kokuları yakıştırırsınız?', answers: [
      [1254839, 'Çiçeksi', 'summer:floral'], [1254840, 'Meyveli, Narenciye', 'summer:fruity'], [1254841, 'Tropikal, Gurme', 'summer:tropical'],
    ] },
    { id: 257590, key: 'type', short: 'hediye türü', if: ['who:gift'], title: 'Aklınızda bir hediye türü var mı?', answers: [
      [1215941, 'Parfüm', 'type:parfum', '1778244222.0173.jpeg'], [1215942, 'Ev kokusu', 'type:ev', '1778244255.272.jpeg'],
      [1215943, 'Emin değilim, birlikte keşfedelim', 'type:any', '1778244273.4817.jpeg'], [1215944, 'Hediye seti', 'type:set', '1778244344.6637.jpeg'],
      [1254838, 'Saç ve vücut misti', 'type:mist', '1786014659.2829.jpg'],
    ] },
    { id: 260286, key: 'g', short: 'kadın / erkek', if: ['who:gift&type:parfum', 'who:gift&type:any'], title: 'Bu koku kimin için?', answers: [
      [1233177, 'Bir kadın', 'g:w'], [1233178, 'Bir erkek', 'g:m'],
    ] },
    { id: 257591, key: 'style', short: 'hediye tarzı', if: ['who:gift&type:parfum', 'who:gift&type:ev', 'who:gift&type:any', 'who:gift&type:set'], title: 'Nasıl bir koku hediye etmek istersiniz?', answers: [
      [1215945, 'Klasik, risksiz', 'style:classic', '1778244408.9077.jpeg'], [1215946, 'Dengeli, net', 'style:balanced', '1778244426.3359.jpeg'],
      [1215947, 'Güçlü, iddialı, etkileyici', 'style:bold', '1778244458.1882.jpeg'],
    ] },
    { id: 264948, key: 'summer', short: 'yaz kokusu', if: ['who:gift&type:mist'], title: 'Yaza nasıl kokuları yakıştırırsınız?', answers: [
      [1254842, 'Çiçeksi', 'summer:floral'], [1254843, 'Meyveli, Narenciye', 'summer:fruity'], [1254844, 'Tropikal, Gurme', 'summer:tropical'],
    ] },
    { id: 257592, key: 'char', short: 'sevdiği kokular', if: ['who:gift&type:parfum', 'who:gift&type:ev', 'who:gift&type:any', 'who:gift&type:set'], title: 'Hediye vereceğiniz kişinin nasıl kokulardan hoşlandığını biliyor musunuz?', answers: [
      [1215948, 'Çiçeksi, pudramsı', 'char:soft'], [1215949, 'Temiz, sabunsu', 'char:clean'], [1215950, 'Sıcak, baharatlı', 'char:warm'],
      [1215951, 'Odunsu, derin', 'char:deep'], [1215952, 'Yoğun, iddialı', 'char:bold'], [1215953, 'Bilmiyorum / Emin değilim', 'skip:char'],
    ] },
    { id: 257593, key: 'use', short: 'kullanım', if: ['who:gift&type:parfum', 'who:gift&type:set'], title: 'Bu koku hangi anlara eşlik edecek?', answers: [
      [1215954, 'Günlük hayat, ofis, ev', 'use:day'], [1215955, 'Akşam, davet, özel zamanlar', 'use:night'], [1215956, 'Hem gündüz hem gece', 'use:both'],
    ] },
  ],
  // Each answer's product filter from the content, on catalog.js fields: any listed value matches, as a substring.
  // Where the site has no attribute value the content names (Rose, Fougère…) the nearest site values stand in; for Tropikal, Gurme
  // the mists' names (Coco, Guava, Pistachio Macaron).
  filters: {
    type: { parfum: { grp: ['parfum'] }, ev: { grp: ['ev'] }, mist: { grp: ['mist'] }, set: { set: [true] }, any: null },
    g: { w: { g: ['w', 'u'] }, m: { g: ['m', 'u'] } },
    fam: { woody: { fam: ['Odunsu'] }, floral: { fam: ['Çiçeksi'] }, spicy: { fam: ['Baharatlı'] }, fruity: { fam: ['Meyve'] }, citrus: { fam: ['Turunçgil'], char: ['Citrus'] } },
    char: {
      soft: { char: ['Çiçeksi', 'Floral', 'Rose', 'Dengeli'] }, clean: { char: ['Dengeli', 'Citrus', 'Aromatik', 'Akuatik', 'Green'] },
      warm: { char: ['Baharatlı', 'Spicy', 'Oryantal'] }, deep: { char: ['Odunsu', 'Oud'] }, bold: { char: ['Amber'], kime: ['İddialı'] },
    },
    yay: { skin: { yay: ['Ten uyumlu', 'Dengeli'] }, mid: { yay: ['Orta', 'Yumuşak'] }, loud: { yay: ['Güçlü'] } },
    // The content filters only the first answer; the demo ranks the other two by the site's kalicilik_seviyesi.
    kal: { light: { kal: ['Hafif'] }, day: { kal: ['Orta'] }, long: { kal: ['Yüksek'] } },
    summer: { floral: { fam: ['Çiçeksi'] }, fruity: { fam: ['Meyve', 'Turunçgil'] }, tropical: { name: ['Coco', 'Guava', 'Pistachio', 'Macaron'], char: ['Gourmand'] } },
    style: { classic: { kime: ['Klasik', 'Risksiz'] }, balanced: { kime: ['Klasik', 'Risksiz'] }, bold: { kime: ['İddialı'] } },
    use: { day: { use: ['Günlük', 'All-day'] }, night: { use: ['Gece', 'Özel Gün'] }, both: { use: ['Günlük kullanım / Gece'] } },
  },
};
