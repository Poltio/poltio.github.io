/* "How it fitted for buyers like you": simulated post-purchase fit reviews, filtered to shoppers like this one. */
(function (root) {
  const MIN = 10; // fewer alike than this and we show every buyer instead

  function stats(p, a) {
    const all = (root.CATALOG.fitReviews || {})[p.id] || [];
    const keys = ['fitting', 'room'].filter(k => a && a[k] && !(k === 'fitting' && a[k] === 'unsure'));
    let rs = all, used = [];
    // Narrow by fitting, then room; drop the room if that leaves too few.
    for (const k of keys) {
      const next = rs.filter(r => r[k] === a[k]);
      if (next.length >= MIN) { rs = next; used.push(k); }
    }
    const n = f => rs.filter(r => r.fit === f).length;
    return { rs, like: used.length > 0, keys: used, perfect: n('perfect'), gap: n('light_gap'), remeasured: n('remeasured') };
  }

  function render(el, p, a) {
    const s = stats(p, a);
    if (!s.rs.length) { el.innerHTML = ''; return; }
    const esc = root.Ui.esc;
    const T = (k, v) => (root.CATALOG.questions.find(q => q.key === k).answers.find(x => x.key === v) || {}).title.toLowerCase();
    const who = s.like ? s.keys.map(k => (k === 'fitting' ? T('fitting', a.fitting) : 'a ' + T('room', a.room))).join(', in ') : 'every fitting and room';
    const pct = x => Math.round((100 * x) / s.rs.length);
    const bar = (label, x, cls) => `<div class="fit__row"><span>${label}</span><span class="fit__bar"><i class="${cls}" style="width:${pct(x)}%"></i></span><b>${pct(x)}%</b></div>`;
    el.innerHTML = `<section class="pdp-sec fit" aria-labelledby="fit-t">
      <div class="pdp-sec__head"><h2 id="fit-t">How it fitted for buyers like you</h2><span class="sim">Simulated</span></div>
      <p class="fit__lede">${s.rs.length} buyers who fitted it ${esc(who)} told us how it went.</p>
      ${bar('Perfect fit', s.perfect, 'ok')}${bar('Small light gap at the sides', s.gap, 'warn')}${bar('Had to re-measure', s.remeasured, 'bad')}
      <p class="fit__tip">${a.fitting === 'recess' ? 'Recess fits leave a small gap at each side. Measure the recess in three places and use the smallest width.' : 'Face fits cover the frame: add 50 to 100 mm each side to stop light at the edges.'} Covered by the SureSize Measuring Guarantee.</p>
    </section>`;
  }

  const FitReviews = { stats, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = FitReviews;
  else root.FitReviews = FitReviews;
})(typeof window !== 'undefined' ? window : globalThis);
