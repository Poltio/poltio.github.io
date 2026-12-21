/* The live guided-selling contents, run as Poltio runs them: which question shows next (answer conditions), and which
   products an answer's search_filter keeps. Filter syntax as written in the contents:
     field: value · field:[a,`b c`] · field: != value · field:!:[a,b] · clause && clause
   A value matches when the product's field contains it (Turkish case-folded); a list matches any of its values. */
(function (root) {
  // Turkish lowercasing turns the feed's upper-case "PLEINES" into "pleınes"; fold ı to i on both sides so Latin names still match.
  const low = s => String(s == null ? '' : s).toLocaleLowerCase('tr-TR').replace(/ı/g, 'i');
  const ALIAS = { title: 'name' };

  function parse(filter) {
    return String(filter || '').split('&&').map(c => c.trim()).filter(Boolean).map(c => {
      const m = /^([a-z0-9_]+)\s*:\s*(!=|!:)?\s*(.*)$/i.exec(c);
      if (!m) return null;
      let body = m[3].trim();
      if (body.startsWith('[') && body.endsWith(']')) body = body.slice(1, -1);
      const values = body.split(',').map(v => low(v.replace(/`/g, '').trim())).filter(Boolean);
      return { field: ALIAS[m[1]] || m[1], neg: !!m[2], values };
    }).filter(Boolean);
  }

  const cache = new Map();
  function test(p, filter) {
    if (!filter) return true;
    if (!cache.has(filter)) cache.set(filter, parse(filter));
    return cache.get(filter).every(c => {
      const v = low(p[c.field]);
      const hit = c.values.some(x => v.includes(x));
      return c.neg ? !hit : hit;
    });
  }

  /* A question shows when it has no condition, or when one of its listed answers was picked (`not`: when none was). */
  function shows(q, picked) {
    if (!q.if.length) return true;
    const any = q.if.some(id => picked.has(id));
    return q.not ? !any : any;
  }
  const pickedSet = answers => new Set(Object.values(answers || {}).map(Number));
  const next = (flow, answers) => { const s = pickedSet(answers); return flow.questions.find(q => !(q.id in answers) && shows(q, s)) || null; };
  const path = (flow, answers) => { const s = pickedSet(answers); return flow.questions.filter(q => shows(q, s)); };

  /* Products an answered flow keeps: every chosen answer's filter must hold. */
  function products(list, flow, answers) {
    const filters = flow.questions.filter(q => q.id in answers).map(q => (q.answers.find(a => a.id === answers[q.id]) || {}).filter).filter(Boolean);
    return list.filter(p => filters.every(f => test(p, f)));
  }

  const byId = id => (root.FLOWS || []).find(f => f.id === id);
  const answer = (flow, qid, aid) => { const q = flow.questions.find(x => x.id === qid); return q && q.answers.find(a => a.id === aid); };

  const Flow = { parse, test, shows, next, path, products, byId, answer, low };
  if (typeof module !== 'undefined' && module.exports) module.exports = Flow;
  else root.Flow = Flow;
})(typeof window !== 'undefined' ? window : globalThis);
