/* The Yves Rocher store, from the feed snapshot (data/feed.js) and the enriched moisturiser sheet.
   The 11 mapped moisturisers keep the live mapping (feed fields); the 3 new SKUs take the sheet's proposal, flagged `proposed`. */
(function (root) {
  const low = s => String(s == null ? '' : s).toLocaleLowerCase('tr-TR');
  const CATS = [
    { key: 'cilt', title: 'Cilt Bakımı', top: ['CİLT BAKIMI'] },
    { key: 'makyaj', title: 'Makyaj', top: ['MAKYAJ'] },
    { key: 'parfum', title: 'Parfüm', top: ['PARFÜM', 'PLEINES NATURES', 'BOIS DE SAUGE'] },
    { key: 'vucut', title: 'Vücut & Banyo', top: ['VÜCUT & BANYO', 'ERKEK'] },
    { key: 'sac', title: 'Saç', top: ['SAÇ'] },
    { key: 'gunes', title: 'Güneş & Monoi', top: ['GÜNEŞ & MONOI'] },
    { key: 'hediye', title: 'Yılbaşı & Setler', top: ['YILBAŞI ÖZEL KOLEKSİYONU', 'SETLER', 'İNTERNET HEDİYESİ'] },
  ];
  // The sheet gives no routine code for the new SKUs; these follow its concern tags (sıkılık → R07, hassasiyet → R04).
  const PROPOSED_CODE = { '40183': 'R07', '64310': 'R07', '02984': 'R04' };

  const products = root.FEED.map(raw => {
    const p = { ...raw, cat: (CATS.find(c => c.top.includes(raw.custom_label_0)) || CATS[3]).key, off: raw.sale < raw.price ? Math.round((1 - raw.sale / raw.price) * 100) : 0 };
    const e = root.ENRICH[p.id];
    if (e) {
      p.enr = e;
      if (!p.concern_tags) {
        p.proposed = true;
        p.skin_type_fit = e.skin; p.concern_tags = e.concern;
        if (!/teyit/i.test(e.timing)) p.recommended_timing = e.timing;
        p.primary_routine_code = PROPOSED_CODE[p.id];
      }
    }
    return p;
  });
  const byId = id => products.find(p => p.id === String(id));
  const isMoist = p => /Nemlendirici G(ü|e)/.test(p.google_product_category || '');
  const isPerfume = p => !!p.ana_nota && !/şampuan|duş jeli/i.test(p.name);
  // Face serums the Guided Selling mapping covers; two new SKUs have no mapping yet and stay out of the AI picks.
  const isSerum = p => p.custom_label_2 === 'Cilt Bakım Serumu' && !!p.concern_tags;

  /* The routine names the feed gives each code (R01…R10). */
  const ROUTINES = {};
  products.forEach(p => { if (p.primary_routine_code && p.primary_routine_type) ROUTINES[p.primary_routine_code] = p.primary_routine_type; });

  /* Classic instant search: every word must appear in the name, brand or category (folded). */
  const fold = s => low(s).replace(/[çğıöşü]/g, c => 'cgiosu'['çğıöşü'.indexOf(c)]);
  const hay = p => fold([p.name, p.brand, p.google_product_category, p.custom_label_1, p.custom_label_2].join(' '));
  function classic(q) {
    const ws = fold(q).split(/\s+/).filter(w => w.length > 1);
    return ws.length ? products.filter(p => ws.every(w => hay(p).includes(w))) : [];
  }

  root.CATALOG = { products, byId, CATS, isMoist, isPerfume, isSerum, ROUTINES, classic, low, fold, moist: products.filter(isMoist), serums: products.filter(isSerum), perfumes: products.filter(isPerfume) };
})(typeof window !== 'undefined' ? window : globalThis);
