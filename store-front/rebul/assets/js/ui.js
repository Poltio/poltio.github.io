/* Small shared render helpers: prices, product photos, product cards, toast. */
(function (root) {
  const fmt = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const price = n => fmt.format(n) + ' TL'; // Atelier Rebul writes "4.740,00 ₺"; TL reads the same in the demo
  const byId = id => root.CATALOG.products.find(p => p.id === String(id));

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="8" width="18" height="13"/><path d="M3 12h18M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8Zm0 0c2-4 6-4 6-1.5S14 8 12 8Z"/></svg>',
    mask: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-3px"><path d="M3 10c0-1.7 1.3-3 3-3h12c1.7 0 3 1.3 3 3v1.5c0 2.5-2 4.5-4.5 4.5-1.6 0-2.9-.9-3.6-2.2L12 12.5l-.9 1.3c-.7 1.3-2 2.2-3.6 2.2C5 16 3 14 3 11.5V10Zm4.5 1.2a1.6 1.6 0 1 0 0 .1Zm9 0a1.6 1.6 0 1 0 0 .1Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
  };

  /* Atelier Rebul product photography, from their CDN. */
  function packshot(p) {
    return `<img class="ps" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`;
  }
  const stars = () => '';
  const swatches = () => '';
  const priceHtml = p => `${p.was ? `<s>${price(p.was)}</s> ` : ''}<span${p.was ? ' class="is-sale"' : ''}>${price(p.price)}</span>`;

  /* Product card, Atelier Rebul layout: photo on white, name in Garamond, price (sale struck through), dark "Sepete Ekle".
     The Poltio layer is one badge and one "why" line. opts.why overrides the reason line (the AI search passes its own). */
  function card(p, answers, opts = {}) {
    const M = root.Match;
    const a = answers || {};
    const tier = M.tier(p, a);
    const ok = M.reasons(p, a).filter(r => r.ok && !/^(Her |Kadın ve)/.test(r.label)).map(r => r.label.toLocaleLowerCase('tr-TR'));
    const why = opts.why || (ok.length ? 'Size uygun: ' + ok.slice(0, 3).join(', ') : '');
    const match = opts.badge || (tier === 'great' ? 'Size özel' : tier === 'good' ? 'Size yakın' : '');
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
    return `<div class="card">
      <a class="card__media" href="${href}" tabindex="-1" aria-hidden="true">
        <span class="card__badges">${match ? `<span class="kbadge kbadge--match${tier === 'great' || opts.badge ? '' : ' kbadge--soft'}">${esc(match)}</span>` : ''}${off ? `<span class="kbadge kbadge--sale">%${off}</span>` : ''}</span>
        ${packshot(p)}</a>
      <div class="card__body">
        <a class="card__name" href="${href}">${esc(p.name)}</a>
        ${why ? `<p class="card__why">${esc(why)}</p>` : ''}
        <div class="card__foot"><p class="card__price">${priceHtml(p)}</p>
        <button type="button" class="btn card__add" data-card-add="${esc(p.id)}" data-shade="U">Sepete Ekle</button></div>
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

  /* Days until the next yearly return of a "YYYY-MM-DD" date (0 = today), or null. */
  function daysTo(iso) {
    const m = /^\d{4}-(\d\d)-(\d\d)$/.exec(iso || ''); if (!m) return null;
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const d = new Date(t.getFullYear(), m[1] - 1, +m[2]); if (d < t) d.setFullYear(d.getFullYear() + 1);
    return Math.round((d - t) / 864e5);
  }
  const dayMonth = iso => new Date(iso + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  root.Ui = { daysTo, dayMonth, esc, price, priceHtml, byId, ICON, packshot, stars, swatches, card, toast };
})(window);
