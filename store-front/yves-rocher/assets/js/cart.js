/* Bag: lines, the campaigns that apply (public; personal after login), totals. Checkout is off in the demo. */
(function () {
  const C = CATALOG, M = Memory, { esc, price, ICON } = Ui;
  Shell.mount({});
  const el = document.querySelector('[data-cart]');

  function render() {
    const lines = M.getCart().map(x => ({ ...x, p: C.byId(x.id) })).filter(x => x.p);
    if (!lines.length) { el.innerHTML = `<h1 class="display">Sepetim</h1><p>Sepetiniz boş. <a href="index.html">Alışverişe başlayın</a>.</p>`; return; }
    const sub = lines.reduce((s, l) => s + l.p.sale * l.qty, 0), was = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
    const disc = [];
    const n = f => lines.filter(l => f(l.p)).reduce((s, l) => s + l.qty, 0);
    if (n(p => p.cat === 'cilt') >= 2) disc.push(['Cilt bakımında 2+ alıma %25 (demo)', lines.filter(l => l.p.cat === 'cilt').reduce((s, l) => s + l.p.sale * l.qty, 0) * 0.25]);
    if (n(p => p.cat === 'parfum') >= 2) { const ps = lines.filter(l => l.p.cat === 'parfum').flatMap(l => Array(l.qty).fill(l.p.sale)).sort((a, b) => a - b); disc.push(['Parfümde 2. ürüne %50 (demo)', ps[0] * 0.5]); }
    const acc = M.account(), month = new Date().getMonth() + 1;
    if (acc && acc.bmonth === month) disc.push(['Doğum günü indirimi %30 (size özel, demo)', (sub - disc.reduce((s, d) => s + d[1], 0)) * 0.3]);
    if (acc) { const h = lines.filter(l => /HYDRA WATER/i.test(l.p.brand || '')).reduce((s, l) => s + l.p.sale * l.qty, 0); if (h) disc.push(['Size özel: Hydra Water Plump %35 (demo)', h * 0.35]); }
    const total = Math.max(0, sub - disc.reduce((s, d) => s + d[1], 0));
    // Nudge: one more skin-care product unlocks the 2+ campaign.
    const nudge = n(p => p.cat === 'cilt') === 1 ? 'Bir cilt bakım ürünü daha ekleyin, sepette %25 ek indirim kazanın.' : '';
    el.innerHTML = `<h1 class="display">Sepetim</h1>
      <div class="cart__grid"><div>${lines.map(l => `<div class="cart__line">${Ui.shot(l.p)}<div><a href="pdp.html?id=${l.p.id}">${esc(l.p.name)}</a><small>${esc(l.p.brand || '')}</small>
        <label>Adet <input type="number" min="0" max="9" value="${l.qty}" data-qty="${l.p.id}"></label></div><b>${price(l.p.sale * l.qty)}</b></div>`).join('')}
        ${nudge ? `<p class="cart__nudge">${ICON.tag}${esc(nudge)}</p>` : ''}</div>
        <aside class="cart__sum"><h2>Özet</h2>
          <p><span>Ürünler</span><s>${price(was)}</s></p><p><span>Yılbaşı indirimi (feed)</span><span>-${price(was - sub)}</span></p>
          ${disc.map(d => `<p class="is-camp"><span>${esc(d[0])}</span><span>-${price(d[1])}</span></p>`).join('')}
          <p class="cart__total"><span>Toplam</span><b>${price(total)}</b></p>
          ${acc ? `<p class="cart__note">Merhaba ${esc(acc.name)} · Yeşil Kart puanınız: 240 TL (demo)</p>` : `<button class="btn btn--ghost btn--block" data-open="login">Giriş yapın, size özel kampanyaları görün</button>`}
          <button class="btn btn--accent btn--block" disabled>Ödeme bu demoda kapalı</button></aside></div>`;
    el.querySelectorAll('[data-qty]').forEach(i => i.addEventListener('change', () => M.setQty(i.dataset.qty, Math.max(0, Math.min(9, +i.value || 0)))));
  }
  M.onChange(render);
  render();
})();
