/* Match scoring: how well a piece fits the shopper's answers, per category. */
(function (root) {
  const cat = () => root.CATALOG || {};
  const LABEL = {
    metal: t => t, occasion: t => t, style: t => t, budget: t => t, length: t => 'Zincir: ' + t.toLowerCase(),
    size: t => (t === 'Bilmiyorum' ? 'Ölçü: bilinmiyor' : 'Ölçü ' + t), kidGender: t => t,
  };
  const ANY = new Set(['style']); // multi answers where any one selected value is enough

  /* Filter/score keys for a category: store-wide keys it applies, then its own. */
  function keysFor(catKey) {
    const c = (cat().categories || []).find(x => x.key === catKey);
    return c ? [...c.applies, ...c.questions] : [];
  }
  const answered = (p, a) => keysFor(p.category).filter(k => a && a[k]);

  /* Answer values for a key; multi answers ("sade,pirlanta") split into a list. */
  const values = (a, key) => (a && a[key] ? String(a[key]).split(',') : []);

  /* Ring size answers are bands: "11" means 11 to 12, "16" means 16 to 17, "18" 18 and up, "10" 10 and down. */
  const BAND = { 10: [1, 10], 11: [11, 12], 13: [13, 13], 14: [14, 14], 15: [15, 15], 16: [16, 17], 18: [18, 30] };
  const sizeOk = (p, v) => v === 'unknown' || !p.sizes || !p.sizes.length || (!!BAND[v] && p.sizes.some(s => s >= BAND[v][0] && s <= BAND[v][1]));

  function fits(p, key, value) {
    if (key === 'size') return sizeOk(p, value);
    const have = (p.tags || {})[key] || [];
    const vs = values({ v: value }, 'v');
    return ANY.has(key) ? vs.some(v => have.includes(v)) : vs.every(v => have.includes(v));
  }

  function score(p, a) {
    return answered(p, a).filter(k => fits(p, k, a[k])).length;
  }

  function tier(p, a) {
    const n = answered(p, a).length;
    if (!n) return 'other';
    const s = score(p, a);
    if (s === n) return 'great';
    if (n >= 2 && s === n - 1) return 'good'; // with 1 answer, "all but one" would be everything
    return 'other';
  }

  // Ties: the recipient first, then style overlap, then catalog order.
  const whoBoost = (p, a) => (a && a.recipient && p.tags.recipients.includes(a.recipient) ? 1 : 0);
  const styleOverlap = (p, a) => values(a, 'style').filter(v => p.tags.style.includes(v)).length;
  function rank(products, a, catKey = 'kolye') {
    return products
      .map((p, i) => ({ p, i }))
      .filter(x => x.p.category === catKey)
      .map(x => ({ ...x, s: score(x.p, a), r: whoBoost(x.p, a), o: styleOverlap(x.p, a) }))
      .sort((x, y) => y.s - x.s || y.o - x.o || y.r - x.r || x.i - y.i)
      .map(x => x.p);
  }

  function summary(products, a, catKey = 'kolye') {
    const c = (cat().categories || []).find(x => x.key === catKey);
    const title = c ? c.plural : 'Takılar';
    const ranked = rank(products, a, catKey);
    const any = keysFor(catKey).some(k => a && a[k]);
    const matched = any ? ranked.filter(p => tier(p, a) !== 'other') : [];
    const others = ranked.filter(p => !matched.includes(p));
    // Count only great matches so the number shrinks with every answer; good ones are still listed.
    const count = any ? matched.filter(p => tier(p, a) === 'great').length : 0;
    let headline = title;
    if (any) headline = count ? 'Size uygun olanlar' : 'Size en yakın olanlar';
    return { matched, others, headline, count, total: ranked.length, title };
  }

  function reasons(p, a, questions) {
    questions = questions || cat().questions || [];
    return answered(p, a).map(k => {
      const q = questions.find(x => x.key === k);
      const title = values(a, k).map(v => (q && q.answers.find(x => x.key === v) || { title: v }).title).join(' + ');
      const label = (LABEL[k] || (t => t))(title);
      // For "any" keys, name only the values this piece has.
      const okVals = ANY.has(k) ? values(a, k).filter(v => p.tags[k].includes(v)).map(v => (q.answers.find(x => x.key === v) || {}).title) : null;
      return { key: k, label: okVals && okVals.length ? okVals.join(' + ') : label, ok: fits(p, k, a[k]) };
    });
  }

  const Match = { keysFor, values, fits, score, tier, rank, summary, reasons, sizeOk, BAND };
  if (typeof module !== 'undefined' && module.exports) module.exports = Match;
  else root.Match = Match;
})(typeof window !== 'undefined' ? window : globalThis);
