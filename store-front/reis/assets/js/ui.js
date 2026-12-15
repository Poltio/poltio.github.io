/* Small shared render helpers: prices, product photos, product cards, toast. */
(function (root) {
  const fmt = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const price = n => fmt.format(n) + ' TL';
  const byId = id => root.CATALOG.products.find(p => p.id === id);

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    mask: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-3px"><path d="M3 10c0-1.7 1.3-3 3-3h12c1.7 0 3 1.3 3 3v1.5c0 2.5-2 4.5-4.5 4.5-1.6 0-2.9-.9-3.6-2.2L12 12.5l-.9 1.3c-.7 1.3-2 2.2-3.6 2.2C5 16 3 14 3 11.5V10Zm4.5 1.2a1.6 1.6 0 1 0 0 .1Zm9 0a1.6 1.6 0 1 0 0 .1Z"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3 8 4s0 4 4 4Zm0 0s1.5-5 4-4 0 4-4 4Z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    ring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="14" r="6"/><path d="m9 5 3-2 3 2-3 3z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
  };

  /* Reis's own product photo (their Shopify CDN). The "art" name is kept from the other demos' shared markup. */
  function art(p, opts = {}) {
    const src = opts.big ? (p.images && p.images[opts.index || 0]) || p.image : p.image;
    return `<img class="art" src="${esc(src)}" alt="${esc(p.name)}" loading="${opts.eager ? 'eager' : 'lazy'}" decoding="async">`;
  }

  const MET = { rose: ['Rose', '#d9a08b'], sari: ['Sarı', '#e2bd5c'], beyaz: ['Beyaz', '#d9dadb'], gumus: ['Gümüş', '#c3c6ca'] };
  const metals = p => `<span class="card__metals">${p.tags.metal.map(m => `<i title="${MET[m][0]} ${m === 'gumus' ? '' : 'altın'}" style="background:${MET[m][1]}"></i>`).join('')}${p.tags.metal.length > 1 ? `<small>${p.tags.metal.length} Renk</small>` : ''}</span>`;
  const priceTag = p => `<span class="card__price">${p.compare ? `<s>${price(p.compare)}</s> ` : ''}${price(p.price)}</span>`;

  /* Product card with match badge and the reasons it matches. */
  function card(p, answers) {
    const M = root.Match;
    const tier = M.tier(p, answers);
    const ok = M.reasons(p, answers).filter(r => r.ok).map(r => r.label);
    const tierLabel = tier === 'great' ? 'Size çok uygun' : tier === 'good' ? 'Size uygun' : '';
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    return `<a class="card" href="${href}">
      <div class="card__media">${tierLabel ? `<span class="card__tier card__tier--${tier}">${tierLabel}</span>` : ''}${p.collection ? `<span class="card__col">${esc(p.collection)}</span>` : ''}${art(p)}${p.images && p.images[1] ? `<img class="art art--alt" src="${esc(p.images[1].replace('width=1000', 'width=700'))}" alt="" loading="lazy" decoding="async">` : ''}</div>
      <div class="card__body">
        <div class="card__name">${esc(p.name)}</div>
        <div class="card__meta">${priceTag(p)}${metals(p)}</div>
        ${ok.length ? `<div class="card__why">${esc(ok.slice(0, 3).join(' · '))}</div>` : ''}
      </div>
    </a>`;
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

  root.Ui = { esc, price, byId, ICON, art, card, toast, MET };
})(window);
