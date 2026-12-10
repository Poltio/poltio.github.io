/* "Owners like you": simulated owner feedback, filtered to buyers with this shopper's household size. */
(function (root) {
  const MIN = 10; // fewer alike than this and we show every buyer instead

  function stats(p, a) {
    const all = (root.CATALOG.reviews || {})[p.id] || [];
    let rs = all, like = false;
    if (a && a.household) {
      const next = all.filter(r => r.household === a.household);
      if (next.length >= MIN) { rs = next; like = true; }
    }
    const n = f => rs.filter(f).length;
    return { rs, like, fits: n(r => r.fits), power: n(r => r.power), noise: n(r => r.noise) };
  }

  const WHO = { 1: 'homes of one or two', 3: 'families of three or four', 5: 'households of five or more' };
  function render(el, p, a) {
    const s = stats(p, a);
    if (!s.rs.length) { el.innerHTML = ''; return; }
    const pct = x => Math.round((100 * x) / s.rs.length);
    const bar = (label, x, cls) => `<div class="fit__row"><span>${label}</span><span class="fit__bar"><i class="${cls}" style="width:${pct(x)}%"></i></span><b>${pct(x)}%</b></div>`;
    const cold = p.category === 'fridge' || p.category === 'freezer';
    const tip = p.category === 'freezer' ? 'During load-shedding, keep the lid shut: a full chest freezer stays frozen far longer than a half-empty one.'
      : p.type === 'bar' ? 'Bar fridges need breathing room; in a hot braai area or garage, leave a gap at the back and sides.'
      : cold ? 'Leave about 5 cm at the back and sides and check the door swing before delivery day; measure the doorway too.'
      : p.category === 'dryer' ? 'Heat pump dryers take a little longer per load but use far less electricity; clean the lint filter every cycle.'
      : p.category === 'washer' ? 'Size the drum to your biggest wash, not your average one: duvets and school uniforms decide it.'
      : 'Run it full and on eco: a full 14-place load uses less water than washing the same dishes by hand.';
    el.innerHTML = `<section class="pdp-sec fit" aria-labelledby="fit-t">
      <div class="pdp-sec__head"><h2 id="fit-t">What owners like you say</h2><span class="sim">Simulated</span></div>
      <p class="fit__lede">${s.rs.length} owners${s.like ? ` from <b>${WHO[a.household]}</b>` : ''} shared how it went:</p>
      ${bar('The size was right for us', s.fits, 'ok')}${cold ? bar('Coped well with load-shedding', s.power, 'ok') : ''}${bar('The noise bothered us', s.noise, 'warn')}
      <p class="fit__tip">${root.Ui.esc(tip)}</p>
    </section>`;
  }

  const Reviews = { stats, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = Reviews;
  else root.Reviews = Reviews;
})(typeof window !== 'undefined' ? window : globalThis);
