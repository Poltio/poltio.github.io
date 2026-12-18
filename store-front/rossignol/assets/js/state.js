/* Shopper state shared across pages: answers, cart, and a small journey log. */
(function (root) {
  // Incognito keeps a separate, throwaway profile under its own keys; the real one is untouched.
  const MODE = 'ros.incognito';
  const keys = inc => {
    const p = inc ? 'ros.incog.' : 'ros.';
    return { answers: p + 'answers', cart: p + 'cart', log: p + 'log', onboarded: p + 'onboarded' };
  };
  let K = keys(false);
  let page = null; // the category this page is about (a list or product page); null on the home page
  let store, session, onboarded = false, valid = {}, multi = new Set(), known = null, incognito = false, answers = {}, cart = [], log = [], subs = [];

  function safeStorage(s) {
    const mem = {};
    return {
      get(k) { try { const v = s && s.getItem(k); if (v != null) return v; } catch (e) {} return k in mem ? mem[k] : null; },
      set(k, v) { mem[k] = v; try { s && s.setItem(k, v); } catch (e) {} },
    };
  }
  function read(k, fallback) {
    try { const v = JSON.parse(store.get(k)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function load() {
    const raw = read(K.answers, {});
    answers = {};
    if (raw && typeof raw === 'object') for (const k in raw) {
      // Older builds kept one shared budget / must-haves: those were given without a category, so they become "@*".
      const key = k.includes('@') || SHARED().includes(k) ? k : k + '@' + (onlyCat(k) || '*');
      if (isValid(key, raw[k])) answers[key] = raw[k];
    }
    const c = read(K.cart, []);
    // Drop lines from older builds (unknown product) and coerce qty, so the cart page never breaks.
    cart = (Array.isArray(c) ? c : [])
      .filter(x => x && x.id && x.kind === 'item' && (!known || known.has(x.id)) && x.key)
      .map(x => ({ ...x, qty: Math.max(1, Math.min(5, Number(x.qty) || 1)) }));
    const l = read(K.log, []);
    log = Array.isArray(l) ? l : [];
    onboarded = store.get(K.onboarded) === '1';
  }
  const SHARED = () => (root.Match ? root.Match.SHARED : ['type', 'sub', 'who', 'level']);
  const base = k => k.split('@')[0];
  // A category's own question ("terrain" is only ever a ski's) is kept under that category.
  const onlyCat = k => { const cs = root.CATALOG ? root.CATALOG.categories.filter(c => c.questions.includes(k)) : []; return cs.length === 1 ? cs[0].key : null; };
  const isValid = (k, v) => {
    const b = base(k);
    if (k.includes('@') === SHARED().includes(b)) return false; // shared keys are never scoped, the rest always are
    return !!(valid[b] && valid[b].includes(v)) || (multi.has(b) && typeof v === 'string' && v === norm(b, v) && v !== '');
  };
  // Multi answers are stored as a sorted comma list of valid keys ("grip,new").
  const norm = (k, v) => [...new Set(String(v).split(',').filter(x => valid[base(k)].includes(x)))].sort().join(',');
  /* The category in view: the page's own, or on the home page the product picked there ("Sci"). */
  function inView() {
    if (page) return page;
    const C = root.CATALOG, d = C && C.DEPTS && C.DEPTS.find(x => x.key === answers.type);
    if (!d || d.key === 'help') return null;
    return answers.sub && d.cats && d.cats.includes(answers.sub) ? answers.sub : d.cats && d.cats.length === 1 ? d.cats[0] : null;
  }
  // cat: a category key, null for "no category" (*), undefined for the category in view.
  const slot = (k, cat) => (SHARED().includes(k) ? k : k + '@' + ((cat === undefined ? inView() : cat) || '*'));
  function emit() { subs.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); }
  function save() {
    store.set(K.answers, JSON.stringify(answers));
    store.set(K.cart, JSON.stringify(cart));
    store.set(K.log, JSON.stringify(log));
    store.set(K.onboarded, onboarded ? '1' : '0');
    emit();
  }

  const State = {
    init({ storage, session: sess, questions, productIds }) {
      let s = storage;
      if (s === undefined) { try { s = root.localStorage; } catch (e) { s = null; } }
      if (sess === undefined) { try { sess = root.sessionStorage; } catch (e) { sess = null; } }
      store = safeStorage(s);
      session = safeStorage(sess);
      valid = Object.fromEntries((questions || []).map(q => [q.key, q.answers.map(a => a.key)]));
      multi = new Set((questions || []).filter(q => q.multi).map(q => q.key));
      known = productIds ? new Set(productIds) : null;
      incognito = store.get(MODE) === '1';
      K = keys(incognito);
      load();
      subs = [];
    },
    isIncognito: () => incognito,
    setIncognito(on) {
      on = !!on;
      if (on === incognito) return;
      const inc = keys(true);
      [inc.answers, inc.cart, inc.log, inc.onboarded].forEach(k => store.set(k, 'null')); // every incognito session starts fresh
      incognito = on;
      store.set(MODE, on ? '1' : '0');
      K = keys(on);
      load();
      emit();
    },
    /* What the shopper told us that applies here: shared answers plus this category's own (see Match.viewFor). */
    getAnswers: cat => root.Match.viewFor({ ...answers }, cat === undefined ? inView() : cat),
    answerCount: () => Object.keys(answers).length,
    // Every category the shopper has answered something for, most recent first.
    answeredCats: () => [...new Set(Object.keys(answers).reverse().map(k => k.split('@')[1]).filter(Boolean))],
    setPage(cat) { page = cat || null; },
    inView,
    setAnswer(k, v, where, cat) {
      if (multi.has(k)) { v = norm(k, v); if (!v) return State.clearAnswer(k, cat); }
      const key = slot(k, cat);
      if (!isValid(key, v)) return;
      delete answers[key]; answers[key] = v; // re-insert: answeredCats() reads insertion order
      // A new department drops a sub-category that is not in it (Sci alpino → Bici forgets "Sci").
      if (k === 'type' && answers.sub && root.CATALOG) { const d = root.CATALOG.DEPTS.find(x => x.key === v); if (!d || v === 'help' || !d.cats.includes(answers.sub)) delete answers.sub; }
      log.push({ type: 'answer', key: k, value: v, where: where || 'unknown', cat: key.split('@')[1] || null });
      save();
    },
    clearAnswer(k, cat) { const key = slot(k, cat); if (key in answers) { delete answers[key]; save(); } },
    resetAll() { answers = {}; cart = []; log = []; onboarded = false; save(); },
    isOnboarded: () => onboarded,
    setOnboarded(v) { onboarded = !!v; save(); },
    applyUrlPreset(search) {
      const p = new URLSearchParams(search || '');
      let changed = false;
      for (let [k, v] of p) {
        if (!valid[k]) continue;
        const key = slot(k);
        if (multi.has(k) && (v = norm(k, v)) || isValid(key, v)) { answers[key] = v; log.push({ type: 'answer', key: k, value: v, where: 'link', cat: key.split('@')[1] || null }); changed = true; }
      }
      if (changed) save();
    },
    getCart: () => cart.map(x => ({ ...x })),
    /* One line per product; adding again raises the quantity (up to 5). */
    addItem(id, price) {
      const line = cart.find(x => x.id === id);
      if (line) line.qty = Math.min(5, line.qty + 1);
      else cart.unshift({ key: 'i:' + id, id, kind: 'item', price, qty: 1 });
      save();
    },
    setQty(key, qty) { const l = cart.find(x => x.key === key); const q = Number(qty); if (!l || !Number.isFinite(q)) return; if (q < 1) return State.removeLine(key); l.qty = Math.min(5, Math.floor(q)); save(); },
    removeLine(key) { cart = cart.filter(x => x.key !== key); save(); },
    logEvent(e) { log.push(e); save(); },
    getLog: () => log.slice(),
    onChange(fn) { subs.push(fn); },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = State;
  else root.State = State;
})(typeof window !== 'undefined' ? window : globalThis);
