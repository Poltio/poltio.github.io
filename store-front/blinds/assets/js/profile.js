/* What the profile does to the store: visibility, nav, engagement, and what the hero shows. Pure. */
(function (root) {
  const C = () => root.CATALOG;
  const M = () => root.Match;
  const CATS = ['blinds', 'shutters', 'curtains', 'outdoor'];
  /* The one category the profile narrows to, or null (help / unset / showAll). A patio with no type means outdoor. */
  function only(a, showAll) {
    if (showAll || !a) return null;
    if (CATS.includes(a.type)) return a.type;
    return !a.type && a.room === 'outdoor' ? 'outdoor' : null;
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
    return o ? C().categories.find(c => c.key === o).title.toLowerCase() : 'everything';
  }

  const own = catKey => (C().categories.find(c => c.key === catKey) || { questions: [] }).questions;

  function engaged(catKey, a, log) {
    return own(catKey).some(k => a && a[k]) || (log || []).some(e => e.type === 'visit' && e.cat === catKey);
  }

  function best(catKey, a, showAll) {
    return M().rank(visibleIn(catKey, a, showAll).products, a, catKey)[0] || null;
  }

  const boost = (p, a) => (a && a.room && p.tags.rooms.includes(a.room) ? 1 : 0);
  const better = a => (x, y) => M().score(y, a) - M().score(x, a) || boost(y, a) - boost(x, a);

  /* Lead slide: best product in a visible category the shopper hasn't engaged with yet. */
  function discover(a, log, showAll) {
    const nav = navCategories(a, showAll);
    const fresh = nav.filter(c => !engaged(c.key, a, log));
    if (fresh.length) {
      const byStyle = (x, y) => boost(y, a) - boost(x, a) || better(a)(x, y);
      const tops = fresh.map(c => best(c.key, a, showAll)).filter(Boolean).sort(byStyle);
      return tops[0] ? { cat: tops[0].category, product: tops[0] } : null;
    }
    const viewed = new Set((log || []).filter(e => e.type === 'visit' && e.id).map(e => e.id));
    const pool = nav.flatMap(c => visibleIn(c.key, a, showAll).products).filter(p => !viewed.has(p.id)).sort(better(a));
    return pool[0] ? { cat: pool[0].category, product: pool[0] } : null;
  }

  /* Top match in every visible category, engaged categories first. */
  function picks(a, log, showAll) {
    const nav = navCategories(a, showAll);
    const ordered = [...nav.filter(c => engaged(c.key, a, log)), ...nav.filter(c => !engaged(c.key, a, log))];
    return ordered.map(c => best(c.key, a, showAll)).filter(Boolean);
  }

  function onboardingQuestions(a) {
    return C().questions.filter(q => q.scope === 'store');
  }

  const TYPE = { roller: 'Roller blind', double: 'Double roller', roman: 'Roman blind', honeycomb: 'Honeycomb blind', venetian: 'Venetian',
    timber: 'Timber venetian', vertical: 'Vertical blind', zebra: 'Zebra blind', shutter: 'Shutters', curtain: 'Curtains', outdoor: 'Outdoor blind', flyscreen: 'Fly screen' };
  const PR = { sleep: 'better sleep', privacy: 'daytime privacy', thermal: 'thermal insulation', glare: 'less glare', smart: 'smart control', safe: 'child and pet safety' };
  const ROOM = { living: 'living room', bedroom: 'bedroom', kitchen: 'kitchen', bathroom: 'bathroom', kids: "kids' room", office: 'home office', outdoor: 'patio' };

  function why(type, p, a) {
    const pr = M().values(a, 'priorities').filter(v => p.tags.priorities.includes(v)).map(v => PR[v]);
    const bits = [];
    if (pr.length) bits.push('for ' + pr.join(' and '));
    if (a.room && p.tags.rooms.includes(a.room)) bits.push('in your ' + ROOM[a.room]);
    let s = TYPE[type] + (bits.length ? ' ' + bits.join(' ') : '');
    if (a.install === 'nodrill' && p.tags.install.includes('nodrill')) s += ', no drilling';
    if (a.fitting === 'recess' && p.tags.fitting.includes('recess')) s += ', fits inside the recess';
    const miss = M().values(a, 'priorities').filter(v => !p.tags.priorities.includes(v)).map(v => PR[v]);
    if (miss.length) s += `, though not ${miss.join(' or ')}`;
    return s + '.';
  }

  /* Window plan: up to three product types, best visible product of each. Picks meet every answered store key
     (fitting, install, priorities), ordered by room. If nothing meets them all, the closest matches stand in:
     ones that still hang on the window (fitting, install) first, then by how many priorities they meet. */
  function plan(a) {
    a = a || {};
    const store = ['fitting', 'install', 'priorities'].filter(k => a[k]);
    const shown = C().products.filter(p => visible(p, a, false));
    const exact = shown.filter(p => store.every(k => M().fits(p, k, a[k])));
    const hangs = p => ['fitting', 'install'].filter(k => a[k] && M().fits(p, k, a[k])).length;
    const overlap = p => M().values(a, 'priorities').filter(v => p.tags.priorities.includes(v)).length;
    const room = p => (a.room && p.tags.rooms.includes(a.room) ? 1 : 0);
    const pool = exact.length ? exact : shown;
    const sorted = pool.map((p, i) => ({ p, i }))
      .sort((x, y) => hangs(y.p) - hangs(x.p) || overlap(y.p) - overlap(x.p) || room(y.p) - room(x.p) || x.i - y.i).map(x => x.p);
    const out = [], seen = new Set();
    for (const p of sorted) {
      const k = p.category + ':' + p.type;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ cat: p.category, type: p.type, why: why(p.type, p, a), pick: p });
      if (out.length === 3) break;
    }
    return out;
  }

  /* Next most useful unanswered question: onboarding first, then the hinted category, then the rest of the nav. */
  function nextQuestion(a, catHint) {
    const order = [...onboardingQuestions(a).map(q => q.key), ...own(catHint), ...navCategories(a, false).flatMap(c => own(c.key))];
    const key = order.find(k => !(a && a[k]));
    return key ? C().questions.find(q => q.key === key) : null;
  }

  const bestVisible = (a, catKey, showAll) => best(catKey, a, showAll);
  const typeTitle = t => TYPE[t];
  const Profile = { plan, typeTitle, visible, navCategories, visibleIn, label, engaged, discover, picks, bestVisible, onboardingQuestions, nextQuestion };
  if (typeof module !== 'undefined' && module.exports) module.exports = Profile;
  else root.Profile = Profile;
})(typeof window !== 'undefined' ? window : globalThis);
