/* Shared render helpers: prices, product cards, campaigns, toast. */
(function (root) {
  const fmt = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const price = n => fmt.format(n) + ' TL';
  const lc = s => String(s).toLocaleLowerCase('tr-TR');

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14Zm0 0 7-7"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
  };

  /* Campaigns a product is in: the public ones, plus the shopper's own once they are logged in. */
  function campaigns(p) {
    const C = root.CAMPAIGNS, acc = root.Memory && root.Memory.account();
    return [...C.public.filter(c => c.applies(p)), ...(acc ? C.personal.filter(c => c.applies(p) && (!c.birthday || acc.bmonth === new Date().getMonth() + 1)).map(c => ({ ...c, personal: true })) : [])];
  }
  // The campaign line under a pick: the first campaign that isn't just the price already shown.
  // One line per card: a personal offer beats a public one; the feed's own sale is already in the price.
  const campaignLine = p => { const cs = campaigns(p).filter(x => x.id !== 'yilbasi'); return cs.find(x => x.personal) || cs[0] || null; };

  const priceHtml = p => `${p.off ? `<s>${price(p.price)}</s> ` : ''}<span${p.off ? ' class="is-sale"' : ''}>${price(p.sale)}</span>`;
  // Some feed image links are broken (no file name); fall back to the site's standard product image path once.
  const shot = p => `<img class="ps" src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='https://www.yvesrocher.com.tr/image/product/${esc(p.id)}.jpg'">`;

  /* Product card. opts: why (reasons, a list or one line), badge, out (ruled-out reason, shown greyed), camp (show campaign line). */
  function card(p, opts = {}) {
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const why = [].concat(opts.why || []).filter(Boolean);
    const c = opts.camp !== false && campaignLine(p);
    return `<div class="card${opts.out ? ' card--out' : ''}">
      <a class="card__media" href="${href}" tabindex="-1" aria-hidden="true">
        <span class="card__badges">${opts.badge ? `<span class="kbadge kbadge--match">${esc(opts.badge)}</span>` : ''}${p.off ? `<span class="kbadge kbadge--sale">-%${p.off}</span>` : ''}</span>
        ${shot(p)}</a>
      <div class="card__body">
        <span class="card__brand">${esc(p.brand || '')}</span>
        <a class="card__name" href="${href}">${esc(p.name)}</a>
        ${why.length ? `<div class="card__why"><b>Neden öneriyorum?</b><ul>${why.map(w => `<li>${ICON.check}<span>${esc(w)}</span></li>`).join('')}</ul></div>` : ''}
        ${opts.out ? `<p class="card__out">${esc(opts.out)}</p>` : ''}
        ${c ? `<p class="card__camp${c.personal ? ' is-personal' : ''}">${ICON.tag}<span>${esc(c.short)}</span></p>` : ''}
        <div class="card__foot"><p class="card__price">${priceHtml(p)}</p>
        ${opts.out ? '' : `<button type="button" class="btn card__add" data-card-add="${esc(p.id)}">Sepete Ekle</button>`}</div>
      </div>
    </div>`;
  }

  let toastTimer;
  function toast(html) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = html;
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 3500);
  }
  const when = at => new Date(at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

  root.Ui = { esc, price, priceHtml, shot, ICON, card, toast, campaigns, campaignLine, lc, when };
})(window);
