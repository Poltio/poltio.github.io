/* What the profile does to the store: visibility, nav, engagement, and what the hero shows. Pure. */
(function (root) {
  const C = () => root.CATALOG;
  const M = () => root.Match;
  const CATS = ['kolye', 'kupe', 'yuzuk', 'bilezik', 'halhal', 'erkek', 'cocuk'];
  /* The one category the profile narrows to, or null (help / unset / showAll).
     No category but shopping for a man or a child means Erkekler İçin or Yeis Kids. */
  function only(a, showAll) {
    if (showAll || !a) return null;
    if (CATS.includes(a.type)) return a.type;
    if (!a.type && a.recipient === 'erkek') return 'erkek';
    if (!a.type && a.recipient === 'cocuk') return 'cocuk';
    return null;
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
    return o ? C().categories.find(c => c.key === o).plural.toLocaleLowerCase('tr') : 'her şey';
  }

  const own = catKey => (C().categories.find(c => c.key === catKey) || { questions: [] }).questions;

  function engaged(catKey, a, log) {
    return own(catKey).some(k => a && a[k] && k !== 'budget') || (log || []).some(e => e.type === 'visit' && e.cat === catKey);
  }

  function best(catKey, a, showAll) {
    return M().rank(visibleIn(catKey, a, showAll).products, a, catKey)[0] || null;
  }

  const boost = (p, a) => (a && a.recipient && p.tags.recipients.includes(a.recipient) ? 1 : 0);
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

  function onboardingQuestions() {
    return C().questions.filter(q => q.scope === 'store');
  }

  const TYPE = {
    kolye: { sade: 'Sade kolye', pirlanta: 'Pırlanta kolye', zincir: 'İtalyan zincir', harf: 'Harf kolye', kalp: 'Kalp kolye', goz: 'Göz kolye', madalyon: 'Madalyon kolye', inci: 'İnci kolye', renkli: 'Renkli taşlı kolye', choker: 'Choker' },
    kupe: { pimli: 'Pimli küpe', halka: 'Halka küpe', sallantili: 'Sallantılı küpe', tragus: 'Tragus küpe', earcuff: 'Earcuff' },
    yuzuk: { tektas: 'Tektaş yüzük', baget: 'Baget yüzük', pirlanta: 'Pırlanta yüzük', sade: 'Sade yüzük', burgu: 'Burgu yüzük', kemer: 'Kemer yüzük', sovalye: 'Şövalye yüzük', renkli: 'Renkli taşlı yüzük' },
    bilezik: { tenis: 'Tenis bilezik', pirlanta: 'Pırlanta bilezik', kelepce: 'Kelepçe bilezik', zincir: 'Zincir bilezik', hasir: 'Hasır bilezik', tel: 'Tel bilezik', ipli: 'İpli bilezik', nazar: 'Nazar boncuklu bilezik', sahmeran: 'Şahmeran bilezik' },
    halhal: { halhal: 'Hal hal' },
    erkek: { bileklik: 'Erkek bileklik', kolye: 'Erkek kolye', yuzuk: 'Erkek yüzük', kupe: 'Erkek küpe' },
    cocuk: { kolye: 'Çocuk kolye', kupe: 'Çocuk küpe', bileklik: 'Çocuk bileklik', yuzuk: 'Çocuk yüzük' },
  };
  const ST = { sade: 'sade ve minimal', pirlanta: 'pırlanta ışıltısı', renkli: 'renkli taş', inci: 'inci', mine: 'mine', sembol: 'anlamlı bir sembol' };
  const OCC = { gunluk: 'her gün takmak', hediye: 'özel gün hediyesi', nisan: 'söz ve nişan', dogum: 'yeni bir başlangıç', odul: 'kendinize bir ödül' };
  const MET = { rose: 'rose altın', sari: 'sarı altın', beyaz: 'beyaz altın', gumus: 'gümüş' };
  const typeTitle = (cat, t) => (TYPE[cat] || {})[t] || t;

  function why(p, a) {
    const st = M().values(a, 'style').filter(v => p.tags.style.includes(v)).map(v => ST[v]);
    const bits = [];
    if (a.occasion && p.tags.occasion.includes(a.occasion)) bits.push(OCC[a.occasion] + ' için');
    if (st.length) bits.push(st.join(' ve ') + ' sevenlere');
    let s = typeTitle(p.category, p.type) + (bits.length ? ', ' + bits.join(', ') : '');
    if (a.metal && p.tags.metal.includes(a.metal)) s += `, ${MET[a.metal]} seçeneğiyle`;
    else if (a.metal) s += `, ancak ${MET[a.metal]} seçeneği yok`;
    return s + '.';
  }

  /* Kombin: up to three pieces from different categories. The first is the best visible fit; the others prefer the
     same collection, so the set reads as one look ("Kombini satın al" on the Reis home page). */
  function plan(a) {
    a = a || {};
    const store = ['occasion', 'metal', 'style'].filter(k => a[k]);
    const shown = C().products.filter(p => visible(p, a, false));
    const exact = shown.filter(p => store.every(k => M().fits(p, k, a[k])));
    const pool = exact.length >= 3 ? exact : shown;
    const fit = p => store.filter(k => M().fits(p, k, a[k])).length;
    const who = p => (a.recipient && p.tags.recipients.includes(a.recipient) ? 1 : 0);
    const sorted = pool.map((p, i) => ({ p, i })).sort((x, y) => fit(y.p) - fit(x.p) || who(y.p) - who(x.p) || x.i - y.i).map(x => x.p);
    const out = [];
    const first = sorted[0];
    if (!first) return out;
    out.push({ cat: first.category, type: first.type, why: why(first, a), pick: first });
    const single = only(a, false);
    const seen = new Set(single ? [first.id] : [first.category]);
    const sameCol = p => (first.collection && p.collection === first.collection ? 1 : 0);
    const rest = sorted.slice(1).map((p, i) => ({ p, i })).sort((x, y) => fit(y.p) - fit(x.p) || sameCol(y.p) - sameCol(x.p) || x.i - y.i).map(x => x.p);
    for (const p of rest) {
      const k = single ? p.id : p.category;
      if (seen.has(k) || (single && out.some(o => o.type === p.type))) continue;
      seen.add(k);
      out.push({ cat: p.category, type: p.type, why: why(p, a), pick: p });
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
  const Profile = { plan, typeTitle, visible, navCategories, visibleIn, label, engaged, discover, picks, bestVisible, onboardingQuestions, nextQuestion, only, MET, OCC, ST };
  if (typeof module !== 'undefined' && module.exports) module.exports = Profile;
  else root.Profile = Profile;
})(typeof window !== 'undefined' ? window : globalThis);
