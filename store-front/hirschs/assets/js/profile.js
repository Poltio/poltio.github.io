/* What the profile does to the store: visibility, nav, engagement, and what the hero shows. Pure. */
(function (root) {
  const C = () => root.CATALOG;
  const M = () => root.Match;
  const CATS = ['fridge', 'freezer', 'washer', 'dryer', 'dishwasher'];
  /* The one category the profile narrows to, or null (help / unset / showAll). */
  function only(a, showAll) {
    if (showAll || !a) return null;
    return CATS.includes(a.type) ? a.type : null;
  }
  const visible = (p, a, showAll) => { const o = only(a, showAll); return !o || p.category === o; };

  function navCategories(a, showAll) {
    const o = only(a, showAll);
    return C().categories.filter(c => !o || c.key === o);
  }

  function visibleIn(catKey, a, showAll) {
    const all = C().products.filter(p => p.category === catKey);
    const products = all.filter(p => visible(p, a, showAll));
    return { products, hiddenByProfile: !showAll && products.length < all.length };
  }

  function label(a) {
    const o = only(a, false);
    return o ? C().categories.find(c => c.key === o).plural.toLowerCase() : 'everything';
  }

  const own = catKey => (C().categories.find(c => c.key === catKey) || { questions: [] }).questions;

  function engaged(catKey, a, log) {
    return (log || []).some(e => e.type === 'visit' && e.cat === catKey) || (a && a.type === catKey);
  }

  function best(catKey, a, showAll) {
    return M().rank(visibleIn(catKey, a, showAll).products, a, catKey)[0] || null;
  }

  const better = a => (x, y) => M().score(y, a) - M().score(x, a);

  /* Lead slide: best product in a visible category the shopper hasn't engaged with yet. */
  function discover(a, log, showAll) {
    const nav = navCategories(a, showAll);
    const fresh = nav.filter(c => !engaged(c.key, a, log));
    if (fresh.length) {
      const tops = fresh.map(c => best(c.key, a, showAll)).filter(Boolean).sort(better(a));
      return tops[0] ? { cat: tops[0].category, product: tops[0] } : null;
    }
    return null;
  }

  /* Onboarding questions; a dishwasher shopper is never asked about water dispensers. */
  function onboardingQuestions(a) {
    return C().questions.filter(q => q.scope === 'store').map(q => {
      if (q.key !== 'priorities' || !a || !CATS.includes(a.type)) return q;
      const keep = C().PRIORITY_FOR[a.type];
      return { ...q, answers: q.answers.filter(x => keep.includes(x.key)) };
    });
  }

  const TYPE = { combi: 'Bottom freezer combi', top: 'Top freezer fridge', sbs: 'Side by side fridge', french: 'French door fridge', bar: 'Bar fridge',
    chest: 'Chest freezer', front: 'Front loader', toploader: 'Top loader', dryer: 'Heat pump dryer', dish: 'Dishwasher' };
  const PR = { power: 'load-shedding resilience', frost: 'frost-free cooling', water: 'cold water on tap', energy: 'a low running cost', big: 'plenty of space', look: 'a statement finish' };
  const HH = { 1: 'a couple', 3: 'a family of four', 5: 'a big family' };

  function why(type, p, a) {
    const pr = M().relevant(p, M().values(a, 'priorities')).filter(v => p.tags.priorities.includes(v)).map(v => PR[v]);
    let s = TYPE[type];
    if (a.household && p.tags.household.includes(a.household)) s += `, the right size for ${HH[a.household]}`;
    if (pr.length) s += `, with ${pr.join(' and ')}`;
    if (a.budget && a.budget !== 'any' && M().fits(p, 'budget', a.budget)) s += ', inside your budget';
    const miss = M().relevant(p, M().values(a, 'priorities')).filter(v => !p.tags.priorities.includes(v)).map(v => PR[v]);
    if (miss.length) s += `, but not ${miss.join(' or ')}`;
    return s + '.';
  }

  /* Your shortlist: up to three styles, best visible product of each. Picks meet every answered store key
     (household, budget, must-haves). If nothing meets them all, the closest stand in: ones that fit the household
     and the budget first, then by how many must-haves they meet. */
  function plan(a) {
    a = a || {};
    const store = ['household', 'budget', 'priorities'].filter(k => a[k]);
    const shown = C().products.filter(p => visible(p, a, false));
    const exact = shown.filter(p => store.every(k => M().fits(p, k, a[k])));
    const core = p => ['household', 'budget'].filter(k => a[k] && M().fits(p, k, a[k])).length;
    const overlap = p => M().values(a, 'priorities').filter(v => p.tags.priorities.includes(v)).length;
    const order = list => list.map((p, i) => ({ p, i }))
      .sort((x, y) => core(y.p) - core(x.p) || overlap(y.p) - overlap(x.p) || x.i - y.i).map(x => x.p);
    // Exact fits lead; when they cover fewer than three styles, the closest of the rest fill the shortlist.
    const sorted = [...order(exact), ...order(shown.filter(p => !exact.includes(p)))];
    const out = [], seen = new Set();
    for (const p of sorted) {
      if (seen.has(p.type)) continue;
      seen.add(p.type);
      out.push({ cat: p.category, type: p.type, why: why(p.type, p, a), pick: p });
      if (out.length === 3) break;
    }
    return out;
  }

  /* Next most useful unanswered question: onboarding first, then the hinted category's own. */
  function nextQuestion(a, catHint) {
    const order = [...onboardingQuestions(a).map(q => q.key), ...own(catHint)];
    const key = order.find(k => !(a && a[k]));
    return key ? C().questions.find(q => q.key === key) : null;
  }

  const bestVisible = (a, catKey, showAll) => best(catKey, a, showAll);
  const typeTitle = t => TYPE[t];
  const Profile = { plan, why, typeTitle, visible, navCategories, visibleIn, label, engaged, discover, bestVisible, onboardingQuestions, nextQuestion, PR, HH, CATS };
  if (typeof module !== 'undefined' && module.exports) module.exports = Profile;
  else root.Profile = Profile;
})(typeof window !== 'undefined' ? window : globalThis);
