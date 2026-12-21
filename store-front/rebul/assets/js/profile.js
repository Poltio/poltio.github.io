/* What the profile does to the store: visibility, nav, engagement, and what the hero shows. Pure. */
(function (root) {
  const C = () => root.CATALOG;
  const M = () => root.Match;
  const NAV = { self: ['parfum', 'ev', 'mist', 'hediye'], gift: ['hediye', 'parfum', 'ev', 'mist'] };

  /* Kadın hides men's scents and Erkek hides women's; unisex always shows. "Hepsini göster" undoes it. */
  function visible(p, a, showAll) {
    if (showAll || !a || !a.g || a.g === 'any') return true;
    return p.g === 'u' || p.g === a.g;
  }

  /* "Ev kokusu, mum, banyo" puts the home and bath departments first (after gift sets, for a gift). */
  function navCategories(a) {
    const lead = a && a.type === 'ev' ? ['ev', 'mist'] : [];
    const order = [...new Set([...(a && a.who === 'gift' ? ['hediye'] : []), ...lead, ...NAV[(a && a.who) || 'self']])];
    return order.map(k => C().categories.find(c => c.key === k));
  }

  function visibleIn(catKey, a, showAll) {
    const all = C().products.filter(p => p.category === catKey);
    const products = all.filter(p => visible(p, a, showAll));
    return { products, hiddenByProfile: !showAll && products.length < all.length };
  }

  function label(a) {
    return a && a.g === 'm' ? 'erkek ve unisex kokular' : a && a.g === 'w' ? 'kadın ve unisex kokular' : 'tüm kokular';
  }

  const own = catKey => (C().categories.find(c => c.key === catKey) || { questions: [] }).questions;

  function engaged(catKey, a, log) {
    return own(catKey).some(k => a && a[k]) || (log || []).some(e => e.type === 'visit' && e.cat === catKey);
  }

  function best(catKey, a, showAll) {
    return M().rank(visibleIn(catKey, a, showAll).products, a, catKey)[0] || null;
  }
  const better = a => (x, y) => M().score(y, a) - M().score(x, a) || x.mini - y.mini || y.pop - x.pop;

  /* Lead pick: the first department in the shopper's nav order they haven't explored yet, then anything not yet viewed. */
  function discover(a, log, showAll) {
    const nav = navCategories(a);
    const fresh = nav.filter(c => !engaged(c.key, a, log));
    const top = fresh.map(c => best(c.key, a, showAll)).find(Boolean);
    if (top) return { cat: top.category, product: top };
    const viewed = new Set((log || []).filter(e => e.type === 'visit' && e.id).map(e => e.id));
    const pool = nav.flatMap(c => visibleIn(c.key, a, showAll).products).filter(p => !viewed.has(p.id)).sort(better(a));
    return pool[0] ? { cat: pool[0].category, product: pool[0] } : null;
  }

  function picks(a, log, showAll) {
    const nav = navCategories(a);
    const ordered = [...nav.filter(c => engaged(c.key, a, log)), ...nav.filter(c => !engaged(c.key, a, log))];
    return ordered.map(c => best(c.key, a, showAll)).filter(Boolean);
  }

  /* Who and what first (one step on the home), then the taste questions of that profile. */
  const TASTE = { parfum: ['g', 'fam', 'char'], ev: ['efam', 'echar'] };
  const onboardingQuestions = a => ['who', 'type', ...TASTE[(a && a.type) || 'parfum']].map(k => C().questions.find(q => q.key === k));

  /* Next most useful unanswered question: onboarding first, then the hinted department, then the rest of the nav. */
  function nextQuestion(a, catHint) {
    const order = [...onboardingQuestions(a).map(q => q.key), ...own(catHint), ...navCategories(a).flatMap(c => own(c.key))];
    const key = order.find(k => !(a && a[k]));
    return key ? C().questions.find(q => q.key === key) : null;
  }

  const bestVisible = (a, catKey, showAll) => best(catKey, a, showAll);
  const Profile = { visible, navCategories, visibleIn, label, engaged, discover, picks, bestVisible, onboardingQuestions, nextQuestion };
  if (typeof module !== 'undefined' && module.exports) module.exports = Profile;
  else root.Profile = Profile;
})(typeof window !== 'undefined' ? window : globalThis);
