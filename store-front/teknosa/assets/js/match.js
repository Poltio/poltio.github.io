/* Match scoring: how well a product fits the shopper's answers, per category. */
(function (root) {
  const cat = () => root.CATALOG || {};
  const HH = { 1: '1–2 kişi için', 3: '3–4 kişi için', 5: '5+ kişi için' };
  const LABEL = {
    household: (t, v) => HH[v] || t,
    eco: (t, v) => ({ apple: 'Apple ile uyumlu', other: 'Android / Windows', any: 'Her ekosistem' }[v] || t),
    budget: (t, v) => ({ eco: 'Uygun fiyatlı', mid: 'Orta segment', top: 'Üst segment', any: 'Her bütçe' }[v] || t),
  };

  /* Answers are kept per category. Only who the shopper is (department, product, household, ecosystem) is shared; a
     budget, must-haves or "robot süpürge" belong to the category they were given for ("budget@laptop"). Answers given
     with no category in view (the "Henüz karar vermedim" path) are stored as "budget@*" and used only where no category
     is in view. A view is { shared..., this category's... } with the full set kept out of sight in _all, so any product
     can be judged by its own category's answers: forCat(view, p.category). */
  const SHARED = ['type', 'sub', 'household', 'eco'];
  const scopeOf = k => { const i = k.indexOf('@'); return i < 0 ? [k, null] : [k.slice(0, i), k.slice(i + 1)]; };
  function viewFor(all, catKey) {
    const want = catKey || '*', out = {};
    for (const k in all) { const [b, c] = scopeOf(k); if (c === null ? SHARED.includes(b) : c === want) out[b] = all[k]; }
    Object.defineProperty(out, '_all', { value: all });
    Object.defineProperty(out, '_cat', { value: want });
    return out;
  }
  // A view with no category in view ("*") speaks for every product; otherwise each product answers to its own category.
  const forCat = (a, catKey) => (a && a._all && a._cat !== '*' && a._cat !== catKey ? viewFor(a._all, catKey) : a);

  /* Filter/score keys for a category: store-wide keys it applies, then its own. */
  function keysFor(catKey) {
    const c = (cat().categories || []).find(x => x.key === catKey);
    return c ? [...c.applies, ...c.questions] : [];
  }

  /* Answer values for a key; multi answers ("anc,deal") split into a list. */
  const values = (a, key) => (a && a[key] ? String(a[key]).split(',') : []);

  /* Must-haves that apply to this kind of product (a phone never has No Frost). */
  const relevant = (p, vs) => vs.filter(v => ((cat().PRIORITY_FOR || {})[p.category] || []).includes(v));

  /* Keys the shopper answered that say something about this product. "Fark etmez" answers say nothing. */
  const answered = (p, a) => (a = forCat(a, p.category), keysFor(p.category)).filter(k => a && a[k] && a[k] !== 'any' && (k !== 'priorities' || relevant(p, values(a, k)).length));

  function fits(p, key, value) {
    if (key === 'budget') return ((cat().BUDGET_OK || {})[value] || []).includes(p.tier);
    if (key === 'priorities') return relevant(p, values({ v: value }, 'v')).every(v => p.tags.priorities.includes(v));
    const have = (p.tags || {})[key] || [];
    if (!have.length) return true; // a dishwasher has no "type" to miss
    return values({ v: value }, 'v').some(v => have.includes(v));
  }

  const score = (p, a) => { a = forCat(a, p.category); return answered(p, a).filter(k => fits(p, k, a[k])).length; };

  function tier(p, a) {
    const n = answered(p, a).length;
    if (!n) return 'other';
    const s = score(p, a);
    if (s === n) return 'great';
    if (n >= 2 && s === n - 1) return 'good'; // with 1 answer, "all but one" would be everything
    return 'other';
  }

  // Ties: inside the budget first, then more of the shopper's must-haves, then teknosa.com's own listing order.
  const prOverlap = (p, a) => values(forCat(a, p.category), 'priorities').filter(v => p.tags.priorities.includes(v)).length;
  const inBudget = (p, a) => (a = forCat(a, p.category), a && a.budget && a.budget !== 'any' && fits(p, 'budget', a.budget) ? 1 : 0);
  // An iPhone owner asking for earbuds sees AirPods before Android-first ones, even though both work.
  const native = (p, a) => (!a || !a.eco || a.eco === 'any' || p.tags.eco.length < 2 ? 0 : (a.eco === 'apple') === (p.brand === 'Apple') ? 1 : 0);
  const sized = (p, a) => (a && a.household && p.tags.household.includes(a.household) ? 1 : 0);
  function rank(products, a, catKey) {
    return products
      .map((p, i) => ({ p, i }))
      .filter(x => !catKey || x.p.category === catKey)
      .map(x => ({ ...x, s: score(x.p, a), n: native(x.p, a), b: inBudget(x.p, a), h: sized(x.p, a), o: prOverlap(x.p, a) }))
      .sort((x, y) => y.s - x.s || y.n - x.n || y.b - x.b || y.h - x.h || y.o - x.o || x.i - y.i)
      .map(x => x.p);
  }

  function summary(products, a, catKey) {
    const c = (cat().categories || []).find(x => x.key === catKey);
    const title = c ? c.plural : 'Ürünler';
    const ranked = rank(products, a, catKey);
    a = forCat(a, catKey);
    const any = keysFor(catKey).some(k => a && a[k] && a[k] !== 'any');
    const matched = any ? ranked.filter(p => tier(p, a) !== 'other') : [];
    const others = ranked.filter(p => !matched.includes(p));
    // Count only great matches so the number shrinks with every answer; good ones are still listed.
    const count = any ? matched.filter(p => tier(p, a) === 'great').length : 0;
    let headline = title;
    if (any) headline = count ? `Sana uygun ${title.toLocaleLowerCase('tr')}` : 'Sana en yakın seçenekler';
    return { matched, others, headline, count, total: ranked.length, title };
  }

  function reasons(p, a, questions) {
    questions = questions || cat().questions || [];
    a = forCat(a, p.category);
    return answered(p, a).flatMap(k => {
      const q = questions.find(x => x.key === k);
      let vs = values(a, k);
      if (k === 'priorities') {
        /* one reason per must-have, so a gaming laptop still says "oyun" when it is not also light */
        return relevant(p, vs).map(v => ({ key: k, label: (q && q.answers.find(x => x.key === v) || { title: v }).title, ok: p.tags.priorities.includes(v) }));
      }
      const title = vs.map(v => (q && q.answers.find(x => x.key === v) || { title: v }).title).join(' + ');
      const label = LABEL[k] ? LABEL[k](title, a[k]) : title;
      return { key: k, label, ok: fits(p, k, a[k]) };
    });
  }

  const Match = { SHARED, scopeOf, viewFor, forCat, native, keysFor, values, relevant, answered, fits, score, tier, rank, summary, reasons };
  if (typeof module !== 'undefined' && module.exports) module.exports = Match;
  else root.Match = Match;
})(typeof window !== 'undefined' ? window : globalThis);
