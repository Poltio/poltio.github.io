/* Match scoring: how well a product fits the shopper's answers, per category. */
(function (root) {
  const cat = () => root.CATALOG || {};
  const LABEL = { install: t => ({ 'Yes, I can drill': 'Drill-fit', 'Either is fine': 'Any install' }[t] || t), fitting: t => ({ 'Not sure yet': 'Any fitting' }[t] || t), priorities: t => t, light: t => t, colour: t => t + ' tones', pattern: t => t, operation: t => t };

  /* Filter/score keys for a category: store-wide keys it applies, then its own. */
  function keysFor(catKey) {
    const c = (cat().categories || []).find(x => x.key === catKey);
    return c ? [...c.applies, ...c.questions] : [];
  }
  const answered = (p, a) => keysFor(p.category).filter(k => a && a[k]);

  /* Answer values for a key; multi answers ("sleep,thermal") split into a list. */
  const values = (a, key) => (a && a[key] ? String(a[key]).split(',') : []);

  function fits(p, key, value) {
    if ((key === 'fitting' && value === 'unsure') || (key === 'install' && value !== 'nodrill')) return true; // happy to drill: no-drill fits too
    const have = (p.tags || {})[key] || [];
    return values({ v: value }, 'v').every(v => have.includes(v)); // multi: every selected priority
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


  // Ties: shopper's room first, then partial priority overlap, then catalog order.
  const roomBoost = (p, a) => (a && a.room && p.tags.rooms.includes(a.room) ? 1 : 0);
  const prOverlap = (p, a) => values(a, 'priorities').filter(v => p.tags.priorities.includes(v)).length;
  function rank(products, a, catKey = 'blinds') {
    return products
      .map((p, i) => ({ p, i }))
      .filter(x => x.p.category === catKey)
      .map(x => ({ ...x, s: score(x.p, a), r: roomBoost(x.p, a), o: prOverlap(x.p, a) }))
      .sort((x, y) => y.s - x.s || y.o - x.o || y.r - x.r || x.i - y.i)
      .map(x => x.p);
  }

  function summary(products, a, catKey = 'blinds') {
    const c = (cat().categories || []).find(x => x.key === catKey);
    const title = c ? c.plural : 'Blinds';
    const ranked = rank(products, a, catKey);
    const any = keysFor(catKey).some(k => a && a[k]);
    const matched = any ? ranked.filter(p => tier(p, a) !== 'other') : [];
    const others = ranked.filter(p => !matched.includes(p));
    // Count only great matches so the number shrinks with every answer; good ones are still listed.
    const count = any ? matched.filter(p => tier(p, a) === 'great').length : 0;
    let headline = title;
    if (any) headline = count ? 'Your matches' : 'Closest matches for you';
    return { matched, others, headline, count, total: ranked.length, title };
  }

  function reasons(p, a, questions) {
    questions = questions || cat().questions || [];
    return answered(p, a).map(k => {
      const q = questions.find(x => x.key === k);
      const title = values(a, k).map(v => (q && q.answers.find(x => x.key === v) || { title: v }).title).join(' + ');
      const label = (LABEL[k] || (t => t))(title);
      return { key: k, label, ok: fits(p, k, a[k]) };
    });
  }

  const Match = { keysFor, values, fits, score, tier, rank, summary, reasons };
  if (typeof module !== 'undefined' && module.exports) module.exports = Match;
  else root.Match = Match;
})(typeof window !== 'undefined' ? window : globalThis);
