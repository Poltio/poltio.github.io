/* Small shared render helpers: prices, drawn blind art, product cards, toast. */
(function (root) {
  const fmt = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const price = n => fmt.format(n);
  const byId = id => root.CATALOG.products.find(p => p.id === id);

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
    mask: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-3px"><path d="M3 10c0-1.7 1.3-3 3-3h12c1.7 0 3 1.3 3 3v1.5c0 2.5-2 4.5-4.5 4.5-1.6 0-2.9-.9-3.6-2.2L12 12.5l-.9 1.3c-.7 1.3-2 2.2-3.6 2.2C5 16 3 14 3 11.5V10Zm4.5 1.2a1.6 1.6 0 1 0 0 .1Zm9 0a1.6 1.6 0 1 0 0 .1Z"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2m1-5 2 2m1-5 2 2"/></svg>',
    swatch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="3" width="10" height="18" rx="1"/><path d="M14 7l6 2-4 12"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
  };

  /* Drawn window with the product in its colour, per type, so the demo needs no product photos. */
  function shade(hex, f) { // f > 0 lighter, < 0 darker
    const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255];
    return '#' + ch.map(c => Math.round(f > 0 ? c + (255 - c) * f : c * (1 + f)).toString(16).padStart(2, '0')).join('');
  }
  function art(p, opts = {}) {
    const c = p.hex || '#ddd', d = shade(c, -0.18), l = shade(c, 0.25), dark = shade(c, -0.35);
    const patterned = (p.tags.pattern || []).includes('patterned');
    const X = 18, Y = 16, W = 84, H = 108; // glass area
    const sky = `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="url(#sky-${esc(p.id)})"/>`;
    let g = '';
    const rows = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
    switch (p.type) {
      case 'roller': case 'outdoor':
        g = `<rect x="${X}" y="${Y}" width="${W}" height="${H * 0.78}" fill="${c}"/><rect x="${X - 2}" y="${Y - 4}" width="${W + 4}" height="7" rx="3" fill="${d}"/><rect x="${X}" y="${Y + H * 0.78 - 3}" width="${W}" height="4" fill="${dark}"/>`;
        if (p.type === 'outdoor') g += rows(5, i => `<line x1="${X}" y1="${Y + 14 + i * 15}" x2="${X + W}" y2="${Y + 14 + i * 15}" stroke="${l}" stroke-width=".6" opacity=".6"/>`);
        if (p.tags.light.includes('sunscreen')) g += `<rect x="${X}" y="${Y}" width="${W}" height="${H * 0.78}" fill="url(#mesh-${esc(p.id)})"/>`;
        break;
      case 'double':
        g = `<rect x="${X}" y="${Y}" width="${W}" height="${H * 0.45}" fill="${c}"/><rect x="${X}" y="${Y}" width="${W}" height="${H * 0.82}" fill="${l}" opacity=".55"/><rect x="${X}" y="${Y}" width="${W}" height="${H * 0.82}" fill="url(#mesh-${esc(p.id)})"/><rect x="${X - 2}" y="${Y - 4}" width="${W + 4}" height="7" rx="3" fill="${d}"/><rect x="${X - 2}" y="${Y + 3}" width="${W + 4}" height="5" rx="2" fill="${dark}"/>`;
        break;
      case 'zebra':
        g = rows(7, i => `<rect x="${X}" y="${Y + i * 12}" width="${W}" height="${i % 2 ? 7 : 5}" fill="${c}" opacity="${i % 2 ? 1 : 0.45}"/>`) + `<rect x="${X - 2}" y="${Y - 4}" width="${W + 4}" height="7" rx="3" fill="${d}"/>`;
        break;
      case 'roman':
        g = rows(4, i => `<path d="M${X} ${Y + i * 15} h${W} v15 h-${W}z" fill="${c}"/><path d="M${X} ${Y + i * 15 + 12} q${W / 2} 8 ${W} 0 v3 h-${W}z" fill="${d}"/>`) + `<rect x="${X - 2}" y="${Y - 3}" width="${W + 4}" height="5" fill="${dark}"/>`;
        break;
      case 'honeycomb':
        g = `<rect x="${X}" y="${Y}" width="${W}" height="${H * 0.7}" fill="${c}"/>` + rows(13, i => `<path d="M${X} ${Y + 4 + i * 6} l${W / 2} 2 l${W / 2} -2" stroke="${d}" stroke-width=".8" fill="none"/>`) + `<rect x="${X - 1}" y="${Y - 3}" width="${W + 2}" height="5" fill="${dark}"/><rect x="${X - 1}" y="${Y + H * 0.7}" width="${W + 2}" height="4" fill="${dark}"/>`;
        break;
      case 'venetian': case 'timber':
        g = rows(16, i => `<rect x="${X}" y="${Y + 2 + i * 6.6}" width="${W}" height="4" rx="1" fill="${i % 2 ? c : l}"/>`) + `<rect x="${X - 2}" y="${Y - 3}" width="${W + 4}" height="5" fill="${d}"/>` + [X + 18, X + W - 18].map(x => `<line x1="${x}" y1="${Y}" x2="${x}" y2="${Y + H}" stroke="${dark}" stroke-width=".6"/>`).join('');
        break;
      case 'vertical':
        g = rows(9, i => `<rect x="${X + 1 + i * 9.3}" y="${Y + 2}" width="7.5" height="${H - 4}" rx="1" fill="${i % 2 ? c : l}"/>`) + `<rect x="${X - 2}" y="${Y - 3}" width="${W + 4}" height="5" fill="${d}"/>`;
        break;
      case 'shutter':
        g = [0, 1].map(k => `<rect x="${X + k * W / 2 + 1}" y="${Y}" width="${W / 2 - 2}" height="${H}" fill="${l}" stroke="${d}"/>` + rows(14, i => `<rect x="${X + k * W / 2 + 4}" y="${Y + 5 + i * 7.3}" width="${W / 2 - 8}" height="4" rx="2" fill="${c}" stroke="${d}" stroke-width=".4"/>`)).join('') + `<line x1="${X + W / 4}" y1="${Y + 4}" x2="${X + W / 4}" y2="${Y + H - 4}" stroke="${d}"/><line x1="${X + 3 * W / 4}" y1="${Y + 4}" x2="${X + 3 * W / 4}" y2="${Y + H - 4}" stroke="${d}"/>`;
        break;
      case 'curtain':
        g = [0, 1].map(k => { const x0 = k ? X + W - 28 : X - 8; return rows(5, i => `<rect x="${x0 + i * 7.2}" y="${Y - 6}" width="7.2" height="${H + 14}" fill="${i % 2 ? c : d}" opacity="${p.tags.light.includes('sheer') ? 0.6 : 1}"/>`); }).join('') + `<rect x="${X - 12}" y="${Y - 9}" width="${W + 24}" height="3" rx="1.5" fill="#6b5a4e"/>`;
        break;
      case 'flyscreen':
        g = `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="url(#mesh-${esc(p.id)})"/><rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${c}" opacity=".25"/>`;
        break;
    }
    if (patterned) g += p.type === 'curtain' // motif on the fabric panels only, never over the glass
      ? [X - 8, X + W - 28].map(x0 => `<rect x="${x0}" y="${Y - 6}" width="36" height="${H + 14}" fill="url(#pat-${esc(p.id)})" opacity=".5"/>`).join('')
      : `<rect x="${X}" y="${Y}" width="${W}" height="${H * 0.78}" fill="url(#pat-${esc(p.id)})" opacity=".5"/>`;
    const id = esc(p.id);
    return `<svg class="art" viewBox="0 0 120 140" role="img" aria-label="${esc(p.name)}"${opts.size ? ` width="${opts.size}"` : ''}>
      <defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe3ef"/><stop offset="1" stop-color="#eef3ea"/></linearGradient>
      <pattern id="mesh-${id}" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0h3M0 0v3" stroke="${dark}" stroke-width=".35" opacity=".5"/></pattern>
      <pattern id="pat-${id}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2" fill="${dark}"/><path d="M8 10h6" stroke="${dark}"/></pattern></defs>
      <rect x="${X - 8}" y="${Y - 8}" width="${W + 16}" height="${H + 16}" fill="#fff" stroke="#e5ddd4"/>${sky}
      <line x1="${X + W / 2}" y1="${Y}" x2="${X + W / 2}" y2="${Y + H}" stroke="#fff" stroke-width="2"/>${g}
      <rect x="${X - 10}" y="${Y + H + 6}" width="${W + 20}" height="5" fill="#efe8df"/></svg>`;
  }

  const ship = p => `<span class="card__ship">${esc(p.ship)}</span>`;

  /* Product card with match badge and the reasons it matches. */
  function card(p, answers) {
    const M = root.Match;
    const tier = M.tier(p, answers);
    const ok = M.reasons(p, answers).filter(r => r.ok).map(r => r.label);
    const tierLabel = tier === 'great' ? 'Great match' : tier === 'good' ? 'Good match' : '';
    return `<a class="card" href="pdp.html?id=${encodeURIComponent(p.id)}">
      <div class="card__media">${tierLabel ? `<span class="card__tier card__tier--${tier}">${tierLabel}</span>` : ''}${art(p)}</div>
      <div class="card__body">
        <div class="card__name">${esc(p.name)}</div>
        ${ok.length ? `<div class="card__why">${esc(ok.slice(0, 3).join(' · '))}</div>` : ''}
        <div class="card__meta"><span class="card__price"><small>from</small> ${price(p.price)}</span>${ship(p)}</div>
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

  root.Ui = { esc, price, byId, ICON, art, card, toast };
})(window);
