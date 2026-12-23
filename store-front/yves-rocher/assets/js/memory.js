/* What the store remembers. One profile for the shopper ("self") and one per person they shop for: a search for "annem"
   writes to Annem's profile and never touches the shopper's own. Every fact keeps where and when it was learned.
   Consent decides where it lives: "remember" (this device, `days` long), "session" (until the tab closes) or "off".
   The query log (for Search Analytics) keeps only the text, intent, result count and the products shown, plus product page
   views and cart adds; no profile, no identity. */
(function (root) {
  const P = 'yr.';
  const DAY = 864e5, STALE = 30; // a fact older than this is used, but confirmed first
  let consent, days, data, cart, account, subs = [];
  const mem = {};
  const area = c => { try { return c === 'remember' ? root.localStorage : c === 'session' ? root.sessionStorage : null; } catch (e) { return null; } };
  const get = (s, k) => { try { return s ? JSON.parse(s.getItem(P + k)) : mem[k]; } catch (e) { return null; } };
  const put = (s, k, v) => { if (!s) { mem[k] = v; return; } try { s.setItem(P + k, JSON.stringify(v)); } catch (e) { mem[k] = v; } };
  const local = () => area('remember');
  const fresh = () => ({ self: { facts: {}, like: [], dislike: [] }, people: {}, flows: {} });

  function load() {
    const settings = get(local(), 'settings') || {};
    consent = ['remember', 'session', 'off'].includes(settings.consent) ? settings.consent : 'remember';
    days = [30, 90, 365].includes(settings.days) ? settings.days : 90;
    data = get(area(consent), 'memory') || fresh();
    data.people = data.people || {}; data.flows = data.flows || {};
    // Retention: anything older than the chosen period is gone.
    const cut = Date.now() - days * DAY;
    for (const prof of [data.self, ...Object.values(data.people)]) {
      for (const k in prof.facts) if (prof.facts[k].at < cut) delete prof.facts[k];
      prof.like = (prof.like || []).filter(n => n.at >= cut);
      prof.dislike = (prof.dislike || []).filter(n => n.at >= cut);
    }
    cart = get(local(), 'cart') || [];
    account = get(local(), 'account');
  }
  function save() {
    put(local(), 'settings', { consent, days });
    put(area(consent), 'memory', data);
    put(local(), 'cart', cart);
    put(local(), 'account', account);
    subs.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  }
  const prof = who => {
    if (!who || who === 'self') return data.self;
    return data.people[who] || (data.people[who] = { facts: {}, like: [], dislike: [] });
  };

  const Memory = {
    init() { load(); },
    onChange(fn) { subs.push(fn); },
    consent: () => consent, days: () => days,
    setConsent(c) {
      if (c === consent) return;
      const keep = data;
      try { area(consent) && area(consent).removeItem(P + 'memory'); } catch (e) {}
      consent = c;
      data = c === 'off' ? fresh() : keep; // "Hatırlama": forget now, and from here on
      save();
    },
    setDays(d) { days = d; save(); },
    /* A profile as the AI search uses it: slot → value, plus note likes/dislikes with their source. */
    profile(who) { const p = prof(who); return { facts: { ...p.facts }, like: p.like.slice(), dislike: p.dislike.slice() }; },
    people: () => Object.keys(data.people).filter(n => { const p = data.people[n]; return Object.keys(p.facts).length || p.like.length || p.dislike.length; }),
    slots(who) { const p = prof(who); return Object.fromEntries(Object.entries(p.facts).map(([k, f]) => [k, f.v])); },
    set(who, key, v, src) { prof(who).facts[key] = { v, src, at: Date.now() }; save(); },
    note(who, kind, n, src) {
      const p = prof(who), other = kind === 'like' ? 'dislike' : 'like';
      p[other] = p[other].filter(x => x.n !== n);
      p[kind] = p[kind].filter(x => x.n !== n).concat({ n, src, at: Date.now() });
      save();
    },
    clear(who, key) { const p = prof(who); if (key.startsWith('note:')) { const n = key.slice(5); p.like = p.like.filter(x => x.n !== n); p.dislike = p.dislike.filter(x => x.n !== n); } else delete p.facts[key]; save(); },
    confirm(who, key) { const p = prof(who); if (key.startsWith('note:')) [...p.like, ...p.dislike].filter(x => x.n === key.slice(5)).forEach(x => { x.at = Date.now(); }); else if (p.facts[key]) p.facts[key].at = Date.now(); save(); },
    stale: f => f && Date.now() - f.at > STALE * DAY,
    forget(who) { if (who === 'self') data.self = fresh().self; else delete data.people[who]; save(); },
    forgetAll() { data = fresh(); save(); },
    /* Answers given in a Poltio content (product finder, İndirim Bulucu…), per content. */
    flowAnswer(flowId, qid, aid) { (data.flows[flowId] = data.flows[flowId] || {})[qid] = aid; save(); },
    flows: () => JSON.parse(JSON.stringify(data.flows)),
    /* Presenter preset: a returning shopper with a few remembered facts, some of them old enough to confirm. */
    seed(preset) {
      const ago = d => Date.now() - d * DAY;
      data = fresh();
      if (preset === 'donen') {
        data.self.facts = { skin: { v: 'kuru', src: 'Cilt Bakım Rutini testi', at: ago(41) }, age: { v: 28, src: 'Cilt Bakım Rutini testi', at: ago(41) }, gender: { v: 'kadin', src: 'aramada', at: ago(12) } };
        data.self.dislike = [{ n: 'ciceksi', src: 'aramada: “çiçeksi kokuları sevmiyorum”', at: ago(12) }];
        data.people.Annem = { facts: { gender: { v: 'kadin', src: 'aramada', at: ago(20) } }, like: [{ n: 'ciceksi', src: 'aramada: “annem çiçeksi sever”', at: ago(20) }], dislike: [] };
      }
      save();
    },
    getCart: () => cart.map(x => ({ ...x })),
    add(id) { const l = cart.find(x => x.id === id); if (l) l.qty++; else cart.push({ id, qty: 1 }); Memory.track({ ev: 'cart', id }); save(); },
    setQty(id, q) { cart = cart.map(x => x.id === id ? { ...x, qty: q } : x).filter(x => x.qty > 0); save(); },
    account: () => account && { ...account },
    login(name, bmonth) { account = { name: String(name).slice(0, 40), bmonth: +bmonth || null }; save(); },
    logout() { account = null; save(); },
    /* Search Analytics: every query the shopper types, anonymous. */
    log(e) { const l = get(local(), 'queries') || []; l.push({ ...e, at: Date.now() }); put(local(), 'queries', l.slice(-500)); },
    queries: () => get(local(), 'queries') || [],
    /* What the shopper did after a search (product page, cart), so Search Analytics can show the journey. */
    track(e) { const l = get(local(), 'events') || []; l.push({ ...e, at: Date.now() }); put(local(), 'events', l.slice(-500)); },
    events: () => get(local(), 'events') || [],
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Memory;
  else root.Memory = Memory;
})(typeof window !== 'undefined' ? window : globalThis);
