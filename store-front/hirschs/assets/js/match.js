/* Match scoring: how well an appliance fits the shopper's answers, per category. */
(function (root) {
  const cat = () => root.CATALOG || {};
  const LABEL = {
    household: t => 'For ' + t.replace(/^1 to 2/, '1–2').replace(/^3 to 4/, '3–4').replace(/^5 or more/, '5+'),
    budget: t => ({ 'No set budget': 'Any budget' }[t] || t),
    priorities: t => t,
    style: t => t,
    loader: t => t,
    colour: t => t + ' finish',
    brand: t => t,
  };

  /* Filter/score keys for a category: store-wide keys it applies, then its own. */
  function keysFor(catKey) {
    const c = (cat().categories || []).find(x => x.key === catKey);
    return c ? [...c.applies, ...c.questions] : [];
  }

  /* Answer values for a key; multi answers ("frost,water") split into a list. */
  const values = (a, key) => (a && a[key] ? String(a[key]).split(',') : []);

  /* Must-haves that apply to this kind of appliance (a dishwasher never has a water dispenser). */
  const relevant = (p, vs) => vs.filter(v => ((cat().PRIORITY_FOR || {})[p.category] || []).includes(v));

  /* Keys the shopper answered that say something about this product. */
  const answered = (p, a) => keysFor(p.category).filter(k => a && a[k] && (k !== 'priorities' || relevant(p, values(a, k)).length));

  function fits(p, key, value) {
    if (key === 'budget') return p.price <= (cat().BUDGET || {})[value];
    if (key === 'priorities') return relevant(p, values({ v: value }, 'v')).every(v => p.tags.priorities.includes(v));
    const have = (p.tags || {})[key] || [];
    if (key === 'brand') return values({ v: value }, 'v').some(v => have.includes(v)); // any of the picked brands
    return values({ v: value }, 'v').every(v => have.includes(v));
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

  // Ties: inside the budget first, then more of the shopper's must-haves, then Hirsch's own listing order.
  const prOverlap = (p, a) => values(a, 'priorities').filter(v => p.tags.priorities.includes(v)).length;
  const inBudget = (p, a) => (a && a.budget && fits(p, 'budget', a.budget) ? 1 : 0);
  const sized = (p, a) => (a && a.household && p.tags.household.includes(a.household) ? 1 : 0);
  function rank(products, a, catKey = 'fridge') {
    return products
      .map((p, i) => ({ p, i }))
      .filter(x => x.p.category === catKey)
      .map(x => ({ ...x, s: score(x.p, a), b: inBudget(x.p, a), h: sized(x.p, a), o: prOverlap(x.p, a) }))
      .sort((x, y) => y.s - x.s || y.b - x.b || y.h - x.h || y.o - x.o || x.i - y.i)
      .map(x => x.p);
  }

  function summary(products, a, catKey = 'fridge') {
    const c = (cat().categories || []).find(x => x.key === catKey);
    const title = c ? c.plural : 'Fridges';
    const ranked = rank(products, a, catKey);
    const any = keysFor(catKey).some(k => a && a[k]);
    const matched = any ? ranked.filter(p => tier(p, a) !== 'other') : [];
    const others = ranked.filter(p => !matched.includes(p));
    // Count only great matches so the number shrinks with every answer; good ones are still listed.
    const count = any ? matched.filter(p => tier(p, a) === 'great').length : 0;
    let headline = title;
    if (any) headline = count ? `Your ${title.toLowerCase()}` : 'Closest matches for you';
    return { matched, others, headline, count, total: ranked.length, title };
  }

  function reasons(p, a, questions) {
    questions = questions || cat().questions || [];
    return answered(p, a).map(k => {
      const q = questions.find(x => x.key === k);
      let vs = values(a, k);
      if (k === 'priorities') vs = relevant(p, vs);
      const title = vs.map(v => (q && q.answers.find(x => x.key === v) || { title: v }).title).join(k === 'brand' ? ' or ' : ' + ');
      const label = (LABEL[k] || (t => t))(title);
      return { key: k, label, ok: fits(p, k, a[k]) };
    });
  }

  const Match = { keysFor, values, relevant, fits, score, tier, rank, summary, reasons };
  if (typeof module !== 'undefined' && module.exports) module.exports = Match;
  else root.Match = Match;
})(typeof window !== 'undefined' ? window : globalThis);
