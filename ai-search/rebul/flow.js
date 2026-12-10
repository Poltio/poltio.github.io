// Rebul has no live Poltio content yet, so these are the questions a "Koku Asistanı" content would ask, written for the demo
// from Rebul's own categories and scent descriptions. Answer images are Rebul product photos (catalog.js IMG_BASE).
window.FLOW = {
  url: 'https://www.poltio.com',
  title: 'Rebul Koku Asistanı',
  img: window.IMG_BASE,
  // [answer id, label, state key, image]; a "skip:" key is the no-preference answer.
  questions: [
    { key: 'type', short: 'ürün', title: 'Ne arıyorsunuz?', answers: [
      [0, 'Kolonya', 'type:kolonya', null],
      [1, 'Parfüm', 'type:parfum', null],
      [2, 'Deodorant', 'type:deo', null],
      [3, 'Duş jeli & sıvı sabun', 'type:bath', null],
      [4, 'Oda kokusu', 'type:oda', null],
      [5, 'Hediye seti', 'type:set', null],
    ] },
    { key: 'g', short: 'kimin için', title: 'Kimin için?', answers: [
      [0, 'Kadın', 'g:w'], [1, 'Erkek', 'g:m'], [2, 'Unisex', 'g:u'], [3, 'Fark etmez', 'skip:g'],
    ] },
    { key: 'fam', short: 'koku', title: 'Hangi koku sizi anlatıyor?', answers: [
      [0, 'Ferah narenciye', 'fam:citrus'], [1, 'Deniz & su', 'fam:aquatic'], [2, 'Çiçeksi', 'fam:floral'],
      [3, 'Meyveli & tatlı', 'fam:fruity'], [4, 'Doğa & yeşil', 'fam:green'], [5, 'Baharatlı & odunsu', 'fam:woody'],
    ] },
    { key: 'budget', short: 'bütçe', title: 'Bütçeniz ne kadar?', answers: [
      [0, '150 TL altı', 'budget:150'], [1, '300 TL altı', 'budget:300'], [2, '500 TL altı', 'budget:500'], [3, 'Fark etmez', 'skip:budget'],
    ] },
  ],
  types: { kolonya: ['kolonya'], parfum: ['parfum'], deo: ['deo'], bath: ['dus', 'sabun'], oda: ['oda'], set: ['set'] },
};
// Each type and scent-family answer shows the photo of a product it finds.
FLOW.questions.forEach((q) => q.answers.forEach((a) => {
  const [k, v] = a[2].split(':');
  if (a[3] !== null || !['type', 'fam'].includes(k)) return;
  const p = window.PRODUCTS.find((x) => (k === 'type' ? FLOW.types[v].includes(x.type) : x.fam[0] === v && x.type !== 'set'));
  a[3] = p && p.img;
}));
