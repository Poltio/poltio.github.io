/* What the profile does to the store: visibility, nav, engagement, and what the hero shows. Pure. */
(function (root) {
  const C = () => root.CATALOG;
  const M = () => root.Match;
  const CATS = ['laptop', 'desktop'];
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
    return o ? { laptop: 'laptoplar', desktop: 'masaüstü bilgisayarlar' }[o] : 'her şey';
  }

  const own = catKey => (C().categories.find(c => c.key === catKey) || { questions: [] }).questions;

  function engaged(catKey, a, log) {
    return own(catKey).some(k => a && a[k]) || (log || []).some(e => e.type === 'visit' && e.cat === catKey);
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

  /* Onboarding questions; a desktop shopper is never asked about weight or battery. */
  function onboardingQuestions(a) {
    return C().questions.filter(q => q.scope === 'store').map(q => {
      if (q.key !== 'priorities' || !a || !CATS.includes(a.type)) return q;
      const keep = C().PRIORITY_FOR[a.type];
      return { ...q, answers: q.answers.filter(x => keep.includes(x.key)) };
    });
  }

  const TYPE = { abra: 'Abra oyun laptopu', tulpar: 'Tulpar oyun laptopu', semruk: 'Semruk amiral gemisi', huma: 'Huma iş ve okul laptopu',
    markut: 'Markut iş istasyonu', 'abra-pc': 'Abra masaüstü', 'tulpar-pc': 'Tulpar masaüstü' };
  const PR = { fps: 'yüksek FPS', light: 'hafiflik', screen: 'akıcı ekran', big: 'büyük ekran', ram: 'bol RAM', quiet: 'sessizlik ve pil', cooling: 'sıvı soğutma' };
  const USE = { gaming: 'oyun', school: 'okul', office: 'iş ve ofis', creator: 'video ve tasarım', dev: 'yazılım', pro: '3D ve yapay zeka' };

  function why(type, p, a) {
    const pr = M().relevant(p, M().values(a, 'priorities')).filter(v => p.tags.priorities.includes(v)).map(v => PR[v]);
    let s = TYPE[type];
    if (a.use && p.tags.use.includes(a.use)) s += `, ${USE[a.use]} için güçlü`;
    if (pr.length) s += `, ${pr.join(' ve ')} sunuyor`;
    if (a.budget && a.budget !== 'any' && M().fits(p, 'budget', a.budget)) s += ', bütçene uyuyor';
    const miss = M().relevant(p, M().values(a, 'priorities')).filter(v => !p.tags.priorities.includes(v)).map(v => PR[v]);
    if (miss.length) s += `, ama ${miss.join(' ya da ')} tarafında zayıf`;
    return s + '.';
  }

  /* Monster plan: up to three series, best visible product of each. Picks meet every answered store key
     (use, budget, priorities). If nothing meets them all, the closest stand in: ones that fit the use and
     the budget first, then by how many priorities they meet. */
  function plan(a) {
    a = a || {};
    const store = ['use', 'budget', 'priorities'].filter(k => a[k]);
    const shown = C().products.filter(p => visible(p, a, false));
    const exact = shown.filter(p => store.every(k => M().fits(p, k, a[k])));
    const core = p => ['use', 'budget'].filter(k => a[k] && M().fits(p, k, a[k])).length;
    const overlap = p => M().values(a, 'priorities').filter(v => p.tags.priorities.includes(v)).length;
    const pool = exact.length ? exact : shown;
    const sorted = pool.map((p, i) => ({ p, i }))
      .sort((x, y) => core(y.p) - core(x.p) || overlap(y.p) - overlap(x.p) || x.i - y.i).map(x => x.p);
    const out = [], seen = new Set();
    for (const p of sorted) {
      if (seen.has(p.type)) continue;
      seen.add(p.type);
      out.push({ cat: p.category, type: p.type, why: why(p.type, p, a), pick: p });
      if (out.length === 3) break;
    }
    return out;
  }

  /* Next most useful unanswered question: onboarding first, then the hinted category, then the rest of the nav. */
  function nextQuestion(a, catHint) {
    const order = [...onboardingQuestions(a).map(q => q.key), ...own(catHint), ...navCategories(a, false).flatMap(c => own(c.key))];
    const key = order.find(k => !(a && a[k]) && !(k === 'colour' && catHint !== 'desktop') && !(k === 'size' && catHint === 'desktop'));
    return key ? C().questions.find(q => q.key === key) : null;
  }

  const bestVisible = (a, catKey, showAll) => best(catKey, a, showAll);
  const typeTitle = t => TYPE[t];
  const Profile = { plan, why, typeTitle, visible, navCategories, visibleIn, label, engaged, discover, picks, bestVisible, onboardingQuestions, nextQuestion, USE, PR };
  if (typeof module !== 'undefined' && module.exports) module.exports = Profile;
  else root.Profile = Profile;
})(typeof window !== 'undefined' ? window : globalThis);
