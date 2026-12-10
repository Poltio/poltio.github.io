// The live Poltio "Güneş Gözlüğü Dijital Asistanı" content for Atasun (poltio.com/widget/8f125f9d-73a4-45a8-a20c-5bdd32a9c748),
// read on 2026-12-08: its questions, answers, images and product filters. The content asks the face shape separately for
// women and men, then one frame-shape question per gender and face shape (same answers); the chat keeps that order.
window.FLOW = {
  url: 'https://www.poltio.com/widget/8f125f9d-73a4-45a8-a20c-5bdd32a9c748',
  title: 'Güneş Gözlüğü Dijital Asistanı',
  img: 'https://cdn.poltio.com/400x400/content/gcp/',
  // [answer id, label, state key, image]
  questions: [
    { id: 256530, key: 'g', short: 'kimin için', title: 'Kimin için güneş gözlüğü arıyorsunuz?', answers: [
      [1210880, 'Kadın', 'g:w', '1773654070.1953.png'], [1210881, 'Erkek', 'g:m', '1773654081.9229.png'], [1210882, 'Çocuk', 'g:k', '1773654094.9676.png'],
    ] },
    { id: { w: 256531, m: 256532 }, key: 'face', short: 'yüz şekli', title: 'Aşağıdaki seçeneklerden hangisi sizin yüz yapınızı ifade ediyor?', answers: [
      [{ w: 1210883, m: 1210887 }, 'Kalp', 'face:heart', { w: '1760954092.7974.png', m: '1760954160.2225.png' }],
      [{ w: 1210884, m: 1210888 }, 'Kare', 'face:square', { w: '1760954107.5432.png', m: '1760954181.3334.png' }],
      [{ w: 1210885, m: 1210889 }, 'Oval', 'face:oval', { w: '1760954120.7787.png', m: '1760954195.9382.png' }],
      [{ w: 1210886, m: 1210890 }, 'Yuvarlak', 'face:round', { w: '1760954132.0221.png', m: '1760954206.421.png' }],
    ] },
    { id: { 'w:round': 256533, 'w:square': 256534, 'w:heart': 256535, 'w:oval': 256536, 'm:round': 256537, 'm:square': 256538, 'm:heart': 256539, 'm:oval': 256540 },
      key: 'shape', short: 'çerçeve', title: 'Tercih ettiğiniz çerçeve modelini öğrenebilir miyiz?', answers: [
      [0, 'Yuvarlak', 'shape:round', '1753990651.9699.png'], [1, 'Geometrik', 'shape:geometric', '1753990662.8934.png'],
      [2, 'Köşeli', 'shape:square', '1753990676.2126.png'], [3, 'Çekik (Cat Eye)', 'shape:cateye', '1753990688.8679.png'],
      [4, 'Damla', 'shape:drop', '1753990699.3214.png'],
    ] },
    { id: 256541, key: 'color', short: 'renk', title: 'Gözlük çerçevesinde hangi renkleri tercih edersiniz?', answers: [
      [1210931, 'Siyah', 'color:black', '1754408959.7004.png'], [1210932, 'Kahverengi', 'color:brown', '1754408971.7015.png'],
      [1210933, 'Gold (metal)', 'color:gold', '1754408992.3453.png'], [1210934, 'Gümüş (metal)', 'color:silver', '1754409019.396.png'],
      [1210935, 'Beyaz', 'color:white', '1754409035.9913.png'], [1210936, 'Şeffaf', 'color:clear', '1754409069.4966.png'],
      [1210937, 'Renkli', 'color:colorful', '1754409089.0547.png'],
    ] },
    { id: 256543, key: 'pol', short: 'polarize', title: 'Son olarak gözlüğünüzde polarize cam özelliği olmasını tercih eder misiniz?', answers: [
      [1210945, 'Evet', 'pol:yes'], [1210946, 'Hayır', 'skip:pol'], [1210947, 'Fark Etmez', 'skip:pol'],
    ] },
  ],
  // The content's product filters: its "Yuvarlak" answer also takes oval frames (not for a woman with a round face, app.js), and each colour answer a set of frame colours.
  shapes: { round: ['round', 'oval'], geometric: ['geometric'], square: ['square'], cateye: ['cateye'], drop: ['drop'] },
  colors: {
    black: ['Siyah', 'Havana'], brown: ['Kahverengi', 'Bej', 'Havana'], gold: ['Altın', 'Sarı'], silver: ['Gümüş', 'Gri'],
    white: ['Beyaz'], clear: ['Şeffaf'], colorful: ['Bordo', 'Füme', 'Kırmızı', 'Lacivert', 'Mavi', 'Pembe', 'Turuncu', 'Yeşil'],
  },
  // Frames Atasun's own face-shape guide (atasunoptik.com.tr/yuz-sekillerine-uygun-gunes-gozlugu-onerileri) suggests.
  face: { round: ['square', 'cateye', 'drop'], square: ['round', 'oval', 'drop'], heart: ['oval', 'round', 'drop', 'cateye'], oval: ['cateye', 'square', 'oval', 'round'] },
};
