/* What the profile does to the store: visibility, nav, engagement, and what the hero shows. Pure. */
(function (root) {
  const C = () => root.CATALOG;
  const M = () => root.Match;
  const dept = a => (a && a.type ? C().DEPTS.find(d => d.key === a.type) : null);

  /* The department's categories (null for help / unset). The profile only ORDERS the store by them: every category
     stays one click away, so a shopper who came for skis can still browse jackets without going incognito. */
  function focus(a) {
    const d = dept(a);
    return d && d.key !== 'help' ? d.cats : null;
  }
  /* The sub-category picked on the home page, if it belongs to the chosen department. */
  const subOf = a => { const f = focus(a); return a && a.sub && f && f.includes(a.sub) ? a.sub : f && f.length === 1 ? f[0] : null; };
  const only = () => null; // nothing is ever hidden
  const visible = () => true;

  function navCategories(a) {
    const f = focus(a) || [], s = subOf(a);
    const rank = c => (c.key === s ? 0 : f.includes(c.key) ? 1 : 2);
    return C().categories.map((c, i) => ({ c, i })).sort((x, y) => rank(x.c) - rank(y.c) || x.i - y.i).map(x => x.c);
  }

  function visibleIn(catKey) {
    return { products: C().products.filter(p => p.category === catKey), hiddenByProfile: false };
  }

  function label(a) {
    const d = dept(a);
    return d && d.key !== 'help' ? d.title : T('all categories', 'tutte le categorie');
  }

  const own = catKey => (C().categories.find(c => c.key === catKey) || { questions: [] }).questions;

  function engaged(catKey, a, log) {
    return (log || []).some(e => e.type === 'visit' && e.cat === catKey);
  }

  function best(catKey, a) {
    return M().rank(visibleIn(catKey).products, a, catKey)[0] || null;
  }

  const better = a => (x, y) => M().score(y, a) - M().score(x, a);

  /* Lead slide: best product in a visible category the shopper hasn't looked at yet. */
  function discover(a, log) {
    const fresh = navCategories(a).filter(c => !engaged(c.key, a, log));
    const tops = fresh.map(c => best(c.key, a)).filter(Boolean).sort(better(a));
    return tops[0] ? { cat: tops[0].category, product: tops[0] } : null;
  }

  /* The home page's questions, in order: department, then its sub-category ("Sci o scarponi?"), then that product's own
     kind question ("In pista o fuoripista?"), then only the store questions that matter for it: nobody buying a ski bag
     is asked about their skiing level. */
  function catsFor(a) { const s = subOf(a); return s ? [s] : focus(a) || C().categories.map(c => c.key); }
  const Qk = k => C().questions.find(q => q.key === k);
  // A kind answer is offered only if rossignol.com has products of that kind.
  const withStock = (q, cat) => ({ ...q, answers: q.answers.filter(x => C().products.some(p => p.category === cat && (p.tags[q.key] || []).includes(x.key))) });
  function onboardingQuestions(a) {
    a = a || {};
    const f = focus(a), s = subOf(a), cats = catsFor(a);
    const uses = k => C().categories.some(c => cats.includes(c.key) && c.applies.includes(k));
    const helping = !f;
    const out = [Qk('type')];
    if (f && f.length > 1) { const q = Qk('sub'); out.push({ ...q, answers: q.answers.filter(x => f.includes(x.key)) }); }
    const kind = s && (C().categories.find(c => c.key === s) || {}).kind;
    if (kind) { const q = withStock(Qk(kind), s); if (q.answers.length > 1) out.push(q); }
    if (!helping && uses('who')) out.push(Qk('who'));
    if (!helping && uses('level')) out.push(Qk('level'));
    out.push(Qk('budget'));
    const keep = helping ? C().PRIORITY_HELP : [...new Set(cats.flatMap(c => C().PRIORITY_FOR[c]))];
    const pq = Qk('priorities');
    out.push({ ...pq, answers: pq.answers.filter(x => keep.includes(x.key)) });
    return out;
  }

  const PR = {
    deal: T('a sale price', 'un prezzo in promozione'), new: T('the new FW26/27 collection', 'la nuova collezione FW26/27'), rated: T('top reviews', 'ottime recensioni'),
    collab: T('a special edition', 'un\'edizione speciale'), handling: T('easy handling', 'facilità di conduzione'), grip: T('edge grip and stability', 'presa di spigolo e stabilità'),
    versatile: T('versatility across the mountain', 'versatilità su tutta la montagna'), comfort: T('a comfortable fit', 'una calzata comoda'), walk: T('a walk mode', 'la modalità camminata'),
    safety: T('extra protection', 'protezione extra'), nowax: T('no waxing', 'niente sciolina'), waterproof: T('waterproofing', 'impermeabilità'), warm: T('warmth', 'calore'),
    light: T('a light build', 'leggerezza'), boa: T('BOA closure', 'chiusura BOA'), wide: T('a wide version', 'versione wide'),
  };
  const WHO = { men: T('for him', 'per lui'), women: T('for her', 'per lei'), kids: T('for kids', 'per bambini') };
  const LEVEL = { beg: T('made for beginners', 'pensato per principianti'), int: T('right for your level', 'giusto per il tuo livello'), exp: T('built for experts', 'costruito per esperti') };

  function why(type, p, a) {
    const rel = M().relevant(p, M().values(a, 'priorities'));
    const pr = rel.filter(v => p.tags.priorities.includes(v)).map(v => PR[v]);
    const parts = [];
    if (a.who && (p.tags.who || []).includes(a.who)) parts.push(WHO[a.who]);
    if (a.level && (p.tags.level || []).includes(a.level)) parts.push(LEVEL[a.level]);
    if (pr.length) parts.push(pr.join(T(' and ', ' e ')));
    if (a.budget && a.budget !== 'any' && M().fits(p, 'budget', a.budget)) parts.push(T('within your budget', 'nel tuo budget'));
    let s = typeTitle(type) + (parts.length ? ': ' + parts.join(', ') : '');
    const miss = rel.filter(v => !p.tags.priorities.includes(v)).map(v => PR[v]);
    if (miss.length) s += T(`; but no ${miss.join(' or ')}`, `; ma senza ${miss.join(' né ')}`);
    return s + '.';
  }

  /* Your shortlist: up to three picks, one per category first (then per type). Picks meet every answered store key.
     A must-have a category cannot offer counts as a miss (a beanie is no answer to "waterproof"), and rare must-haves
     weigh more than common ones. */
  function plan(a) {
    a = a || {};
    const cats = catsFor(a); // shortlist from the chosen product (or department), even though nothing is hidden
    const shown = C().products.filter(p => cats.includes(p.category));
    const want = M().values(a, 'priorities');
    // Every answered key the product's category uses (who, level, budget, and its kind: "powder" rules out a race ski)
    const coreMiss = p => { const ap = M().forCat(a, p.category); return M().answered(p, ap).filter(k => k !== 'priorities' && !M().fits(p, k, ap[k])).length; };
    const met = p => want.filter(v => p.tags.priorities.includes(v));
    const freq = {};
    want.forEach(v => { freq[v] = shown.filter(p => p.tags.priorities.includes(v)).length || 1; });
    const weight = p => met(p).reduce((s, v) => s + 1 / freq[v], 0);
    const quality = p => (p.rating >= 4.5 ? 1 : 0) + (p.was ? 1 : 0);
    const sorted = shown.map((p, i) => ({ p, i, c: coreMiss(p), m: want.length - met(p).length, w: weight(p) }))
      .sort((x, y) => x.c - y.c || x.m - y.m || M().native(y.p, a) - M().native(x.p, a) || y.w - x.w || quality(y.p) - quality(x.p) || x.i - y.i)
      .map(x => x.p);
    const out = [];
    const take = key => { for (const p of sorted) { if (out.length === 3) return; if (out.some(o => key(o.pick) === key(p))) continue; out.push({ cat: p.category, type: p.type, why: why(p.type, p, a), pick: p }); } };
    // Variety (one per category, then per type) only while the shopper has not said which kind they want.
    const s = subOf(a), kind = s && (C().categories.find(c => c.key === s) || {}).kind;
    const chosen = kind && a[kind] && a[kind] !== 'any';
    if (!chosen) take(p => p.category);
    if (!chosen && out.length < 3) take(p => p.type);
    if (out.length < 3) take(p => p.id);
    return out;
  }

  /* A category's own questions, in the order a Rossignol expert would ask them: what kind, then budget, then must-haves.
     Only answers rossignol.com can meet in that category are offered. catKey null: the store-wide budget and must-haves. */
  function catQuestions(catKey) {
    const pq = Qk('priorities');
    if (!catKey || catKey === '*') return [Qk('budget'), { ...pq, answers: pq.answers.filter(x => C().PRIORITY_HELP.includes(x.key)) }];
    const c = C().categories.find(x => x.key === catKey);
    const kinds = c.questions.map(k => withStock(Qk(k), catKey)).filter(q => q.answers.length > 1);
    const pr = { ...pq, answers: pq.answers.filter(x => C().PRIORITY_FOR[catKey].includes(x.key) && C().products.some(p => p.category === catKey && p.tags.priorities.includes(x.key))) };
    return [...kinds, Qk('budget'), pr];
  }

  /* Next most useful unanswered question: onboarding first, then the hinted category's own. */
  function nextQuestion(a, catHint) {
    const ob = onboardingQuestions(a); // keeps the narrowed answers (this department's sub-categories, kinds in stock)
    const order = [...ob, ...own(catHint).map(Qk)];
    return order.find(q => q && !(a && a[q.key])) || null;
  }

  const bestVisible = (a, catKey) => best(catKey, a);
  const typeTitle = t => (C().TYPE_WORD || {})[t] || t;
  const Profile = { catQuestions, plan, why, typeTitle, visible, only, focus, subOf, catsFor, navCategories, visibleIn, label, engaged, discover, bestVisible, onboardingQuestions, nextQuestion, PR, WHO, dept };
  if (typeof module !== 'undefined' && module.exports) module.exports = Profile;
  else root.Profile = Profile;
})(typeof window !== 'undefined' ? window : globalThis);
