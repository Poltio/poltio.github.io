/* "Sizin gibi alanlar ne dedi": simulated post-purchase notes, filtered to buyers like this shopper. */
(function (root) {
  const MIN = 10; // fewer alike than this and we show every buyer instead

  function stats(p, a) {
    const all = (root.CATALOG.buyerReviews || {})[p.id] || [];
    const keys = ['occasion', 'recipient'].filter(k => a && a[k]);
    let rs = all, used = [];
    // Narrow by occasion, then recipient; drop a key if that leaves too few.
    for (const k of keys) {
      const next = rs.filter(r => r[k] === a[k]);
      if (next.length >= MIN) { rs = next; used.push(k); }
    }
    const n = f => rs.filter(r => r.out === f).length;
    return { rs, like: used.length > 0, keys: used, loved: n('loved'), daily: n('daily'), changed: n('resized') + n('exchanged'), ring: p.category === 'yuzuk' };
  }

  const OCC = { gunluk: 'her gün takmak için', hediye: 'hediye olarak', nisan: 'söz ve nişan için', dogum: 'doğum hediyesi olarak', odul: 'kendine ödül olarak' };
  const WHO = { kendim: 'kendisi için', partner: 'sevgilisi ya da eşi için', anne: 'annesi ya da bir yakını için', erkek: 'bir erkek için', cocuk: 'bir çocuk için' };

  function render(el, p, a) {
    const s = stats(p, a);
    if (!s.rs.length) { el.innerHTML = ''; return; }
    const esc = root.Ui.esc;
    const who = s.like ? s.keys.map(k => (k === 'occasion' ? OCC[a.occasion] : WHO[a.recipient])).join(', ') : 'her durumda';
    const pct = x => Math.round((100 * x) / s.rs.length);
    const bar = (label, x, cls) => `<div class="fit__row"><span>${label}</span><span class="fit__bar"><i class="${cls}" style="width:${pct(x)}%"></i></span><b>%${pct(x)}</b></div>`;
    el.innerHTML = `<section class="pdp-sec fit" aria-labelledby="fit-t">
      <div class="pdp-sec__head"><h2 id="fit-t">Sizin gibi alanlar ne dedi</h2><span class="sim">Simüle</span></div>
      <p class="fit__lede">Bu parçayı ${esc(who)} alan ${s.rs.length} kişi deneyimini paylaştı.</p>
      ${bar('Bayıldı, tam beklediği gibi', s.loved, 'ok')}${bar('Her gün takıyor', s.daily, 'warn')}${bar(s.ring ? 'Ölçü değişimi yaptı' : 'Değişim yaptı', s.changed, 'bad')}
      <p class="fit__tip">${s.ring ? 'Hediye yüzüklerde en sık sorun ölçü. Emin değilseniz 13–15 arası standart ölçüleri seçin: iade ve değişim hakkı devam eder.' : 'Tüm siparişler sigortalı teslim edilir; standart ürünlerde kolay iade hakkınız vardır.'}</p>
    </section>`;
  }

  const Reviews = { stats, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = Reviews;
  else root.Reviews = Reviews;
})(typeof window !== 'undefined' ? window : globalThis);
