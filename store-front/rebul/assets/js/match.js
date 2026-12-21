/* Match scoring: how well a product fits the shopper's answers, per category. */
(function (root) {
  const cat = () => root.CATALOG || {};
  const Q = k => (cat().questions || []).find(q => q.key === k);
  const title = (k, v) => ((Q(k) || { answers: [] }).answers.find(a => a.key === v) || {}).title || v;
  const LABEL = {
    g: v => ({ w: 'Kadın kokusu', m: 'Erkek kokusu', any: 'Kadın ve erkek' }[v]),
    fam: v => v === 'any' ? 'Her koku ailesi' : title('fam', v),
    char: v => v === 'any' ? 'Her karakter' : title('char', v),
    efam: v => v === 'any' ? 'Her koku ailesi' : title('fam', v),
    echar: v => v === 'any' ? 'Her karakter' : title('char', v),
    yay: v => title('yay', v) + ' yayılım',
    kal: v => title('kal', v) + ' kalıcılık',
    use: v => title('use', v),
    style: v => title('style', v),
    summer: v => title('summer', v),
  };

  /* Filter/score keys for a category: store-wide keys it applies, then its own. */
  function keysFor(catKey) {
    const c = (cat().categories || []).find(x => x.key === catKey);
    return c ? [...c.applies, ...c.questions] : [];
  }
  const answered = (p, a) => keysFor(p.category).filter(k => a && a[k]);
  const fits = (p, key, value) => value === 'any' || ((p.tags || {})[key] || []).includes(value);
  const score = (p, a) => answered(p, a).filter(k => fits(p, k, a[k])).length;

  function tier(p, a) {
    const n = answered(p, a).length;
    if (!n) return 'other';
    const s = score(p, a);
    if (s === n) return 'great';
    if (n >= 2 && s === n - 1) return 'good'; // with 1 answer, "all but one" would be everything
    return 'other';
  }

  // A gift shopper sees sets first; minis (10–12 ml) never lead unless nothing else fits.
  const boost = (p, a) => (a && a.who === 'gift' && p.set ? 1 : 0);
  const order = a => (x, y) => score(y, a) - score(x, a) || boost(y, a) - boost(x, a) || x.mini - y.mini || y.pop - x.pop;

  function rank(products, a, catKey) {
    return products.filter(p => !catKey || p.category === catKey).slice().sort(order(a));
  }

  function summary(products, a, catKey) {
    const c = (cat().categories || []).find(x => x.key === catKey);
    const ranked = rank(products, a, catKey);
    const any = keysFor(catKey).some(k => a && a[k]);
    const matched = any ? ranked.filter(p => tier(p, a) !== 'other') : [];
    const others = ranked.filter(p => !matched.includes(p));
    const count = any ? matched.filter(p => tier(p, a) === 'great').length : 0; // shrinks with every answer
    return { matched, others, count, total: ranked.length, title: c ? c.plural : '' };
  }

  // The demo has no shades; the cart and logs keep the field, always "U" (one size per product id).
  const suggestShade = () => null;

  function reasons(p, a) {
    return answered(p, a).map(k => ({ key: k, label: (LABEL[k] || (v => title(k, v)))(a[k]), ok: fits(p, k, a[k]) }));
  }

  const Match = { keysFor, fits, score, tier, rank, summary, suggestShade, reasons, label: (k, v) => (LABEL[k] || (x => title(k, x)))(v) };
  if (typeof module !== 'undefined' && module.exports) module.exports = Match;
  else root.Match = Match;
})(typeof window !== 'undefined' ? window : globalThis);
