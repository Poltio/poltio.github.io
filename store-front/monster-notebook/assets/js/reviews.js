/* "Senin gibi kullananlar": simulated owner feedback, filtered to buyers who use it the way this shopper will. */
(function (root) {
  const MIN = 10; // fewer alike than this and we show every buyer instead

  function stats(p, a) {
    const all = (root.CATALOG.reviews || {})[p.id] || [];
    let rs = all, like = false;
    if (a && a.use) {
      const next = all.filter(r => r.use === a.use);
      if (next.length >= MIN) { rs = next; like = true; }
    }
    const n = f => rs.filter(f).length;
    return { rs, like, perf: n(r => r.perf), noise: n(r => r.noise), carry: p.category === 'laptop' ? n(r => r.carry) : null };
  }

  function render(el, p, a) {
    const s = stats(p, a);
    if (!s.rs.length) { el.innerHTML = ''; return; }
    const esc = root.Ui.esc;
    const useTitle = a.use && (root.CATALOG.questions.find(q => q.key === 'use').answers.find(x => x.key === a.use) || {}).title;
    const pct = x => Math.round((100 * x) / s.rs.length);
    const bar = (label, x, cls) => `<div class="fit__row"><span>${label}</span><span class="fit__bar"><i class="${cls}" style="width:${pct(x)}%"></i></span><b>%${pct(x)}</b></div>`;
    const tip = p.category === 'desktop'
      ? 'Masaüstünde ekran kartını, RAM\'i ve depolamayı sonradan yükseltebilirsin; bugün bütçeni aşma, yarın büyüt.'
      : p.spec.weight >= 2.5 ? 'Bu kasa masada parlar; her gün taşıyacaksan 2 kg altı bir model daha rahat eder.'
      : p.spec.tier === 'integrated' ? 'Harici ekran kartı olmadığı için pil uzun, fan sessiz; ağır oyunlar için uygun değil.'
      : 'Ağır oyunlarda fanlar duyulur; günlük işlerde güç modunu sessize almak sesi belirgin azaltır.';
    el.innerHTML = `<section class="pdp-sec fit" aria-labelledby="fit-t">
      <div class="pdp-sec__head"><h2 id="fit-t">Senin gibi kullananlar ne diyor?</h2><span class="sim">Simüle</span></div>
      <p class="fit__lede">${s.rs.length} kullanıcı ${s.like ? `bu modeli <b>${esc(useTitle.toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up))}</b> için kullanıyor` : 'bu modeli farklı işler için kullanıyor'}. Deneyimleri:</p>
      ${bar('Performans beklentimi karşıladı', s.perf, 'ok')}${bar('Fan sesi rahatsız etti', s.noise, 'warn')}${s.carry !== null ? bar('Taşıması zor geldi', s.carry, 'bad') : ''}
      <p class="fit__tip">${esc(tip)}</p>
    </section>`;
  }

  const Reviews = { stats, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = Reviews;
  else root.Reviews = Reviews;
})(typeof window !== 'undefined' ? window : globalThis);
