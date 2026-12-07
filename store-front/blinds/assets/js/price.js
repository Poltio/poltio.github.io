/* Instant price: a demo estimate from the "from" price, scaled by the square root of area. Not a Tuiss quote. */
(function (root) {
  function estimate(p, w, d) {
    const W = Number(w), D = Number(d);
    if (w === '' || w == null || !Number.isFinite(W)) return { ok: false, reason: 'Enter a width in mm' };
    if (d === '' || d == null || !Number.isFinite(D)) return { ok: false, reason: 'Enter a drop in mm' };
    if (W < p.minW || W > p.maxW) return { ok: false, reason: `Width must be ${p.minW} to ${p.maxW} mm` };
    if (D < p.minD || D > p.maxD) return { ok: false, reason: `Drop must be ${p.minD} to ${p.maxD} mm` };
    // ponytail: sqrt(area) curve, a stand-in for real price grids; swap in Tuiss price tables if they share them
    const price = Math.round(p.price * Math.sqrt(Math.max(1, (W * D) / (p.minW * p.minD))) * 100) / 100;
    return { ok: true, price };
  }
  const Price = { estimate };
  if (typeof module !== 'undefined' && module.exports) module.exports = Price;
  else root.Price = Price;
})(typeof window !== 'undefined' ? window : globalThis);
