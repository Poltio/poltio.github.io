/* Small shared render helpers: prices, packshots, product cards, toast. */
(function (root) {
  const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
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
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
  };

  /* Drawn packshot so the demo needs no photos. Liquid/pan takes the shade colour. */
  function packshot(p, shade) {
    // KIKO US product photography (their CDN); the drawn bottles below stay as a fallback.
    if (p.image) return `<img class="ps" src="${esc(p.image)}&width=600" alt="${esc(p.name)}${shade && shade.code !== 'U' ? ', ' + esc(shade.name) : ''}" loading="lazy">`;
    const hex = (shade && shade.hex) || (p.shades[Math.floor(p.shades.length / 2)] || {}).hex || '#e8c09c';
    const label = '<text x="50" y="__Y__" text-anchor="middle" font-family="Helvetica Neue, Arial" font-weight="800" font-size="9" letter-spacing="1.6" fill="#111">KIKO</text>';
    const kind = p.kind || p.category;
    const nm = esc(p.name);
    if (kind === 'lipstick') {
      return `<svg viewBox="0 0 100 140" role="img" aria-label="${nm}${shade ? ', shade ' + esc(shade.name) : ''}"><ellipse cx="50" cy="133" rx="20" ry="4" fill="rgba(0,0,0,.08)"/>
        <path d="M40 34 L40 18 Q40 8 50 6 Q60 10 60 22 L60 34 Z" fill="${hex}"/><rect x="38" y="34" width="24" height="16" rx="1" fill="#c9a24a"/>
        <rect x="35" y="50" width="30" height="80" rx="3" fill="#111"/><rect x="38" y="52" width="4" height="74" rx="2" fill="rgba(255,255,255,.15)"/>${label.replace('__Y__', '95').replace('fill="#111"', 'fill="#fff"')}</svg>`;
    }
    if (kind === 'dropper') {
      return `<svg viewBox="0 0 100 140" role="img" aria-label="${nm}"><ellipse cx="50" cy="133" rx="24" ry="4" fill="rgba(0,0,0,.08)"/>
        <rect x="44" y="6" width="12" height="22" rx="6" fill="#111"/><rect x="40" y="28" width="20" height="10" rx="2" fill="#222"/>
        <rect x="27" y="38" width="46" height="92" rx="10" fill="#f3d9c4" stroke="#e2c0a6"/><rect x="31" y="44" width="6" height="78" rx="3" fill="rgba(255,255,255,.45)"/>${label.replace('__Y__', '88')}</svg>`;
    }
    if (kind === 'jar') {
      return `<svg viewBox="0 0 100 100" role="img" aria-label="${nm}"><ellipse cx="50" cy="90" rx="34" ry="5" fill="rgba(0,0,0,.08)"/>
        <rect x="16" y="22" width="68" height="18" rx="4" fill="#111"/><rect x="18" y="40" width="64" height="48" rx="8" fill="#fbeef2" stroke="#efd3dd"/>${label.replace('__Y__', '68')}</svg>`;
    }
    if (kind === 'mtube') {
      return `<svg viewBox="0 0 100 140" role="img" aria-label="${nm}"><ellipse cx="50" cy="132" rx="22" ry="4" fill="rgba(0,0,0,.08)"/><rect x="38" y="104" width="24" height="26" rx="3" fill="#6b6b6b"/><path d="M30 12h40l-4 92H34z" fill="#222"/><rect x="30" y="8" width="40" height="6" rx="1" fill="#6b6b6b"/>${label.replace('__Y__', '58').replace('fill="#111"', 'fill="#fff"')}<text x="50" y="70" text-anchor="middle" font-family="Helvetica Neue, Arial" font-size="6" letter-spacing="1.4" fill="#aaa">MEN</text></svg>`;
    }
    if (kind === 'tube' && p.category !== 'primer') {
      return `<svg viewBox="0 0 100 140" role="img" aria-label="${nm}"><ellipse cx="50" cy="132" rx="22" ry="4" fill="rgba(0,0,0,.08)"/><rect x="38" y="104" width="24" height="26" rx="3" fill="#111"/><path d="M30 12h40l-4 92H34z" fill="#eef5f3" stroke="#d6e4e0"/><rect x="30" y="8" width="40" height="6" rx="1" fill="#7cc4b0"/>${label.replace('__Y__', '62')}</svg>`;
    }
    if (p.category === 'powder') {
      return `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(p.name)}"><ellipse cx="50" cy="82" rx="34" ry="5" fill="rgba(0,0,0,.08)"/><circle cx="50" cy="52" r="32" fill="#111"/><circle cx="50" cy="52" r="25" fill="${hex}"/><circle cx="42" cy="44" r="8" fill="rgba(255,255,255,.35)"/>${label.replace('__Y__', '91')}</svg>`;
    }
    if (p.category === 'primer') {
      return `<svg viewBox="0 0 100 140" role="img" aria-label="${esc(p.name)}"><ellipse cx="50" cy="132" rx="22" ry="4" fill="rgba(0,0,0,.08)"/><rect x="38" y="104" width="24" height="26" rx="3" fill="#111"/><path d="M30 12h40l-4 92H34z" fill="#f7f1ee" stroke="#ddd"/><rect x="30" y="8" width="40" height="6" rx="1" fill="#e6007e"/>${label.replace('__Y__', '62')}</svg>`;
    }
    if (p.category === 'spray') {
      return `<svg viewBox="0 0 100 140" role="img" aria-label="${esc(p.name)}"><ellipse cx="50" cy="132" rx="22" ry="4" fill="rgba(0,0,0,.08)"/><rect x="42" y="6" width="16" height="18" rx="3" fill="#111"/><rect x="32" y="24" width="36" height="106" rx="8" fill="#fbe9f2" stroke="#efc9dc"/>${label.replace('__Y__', '82')}</svg>`;
    }
    return `<svg viewBox="0 0 100 140" role="img" aria-label="${esc(p.name)}${shade ? ', shade ' + esc(shade.code) : ''}">
      <ellipse cx="50" cy="133" rx="28" ry="4" fill="rgba(0,0,0,.08)"/>
      <rect x="38" y="6" width="24" height="30" rx="2" fill="#111"/>
      <rect x="44" y="36" width="12" height="8" fill="#222"/>
      <rect x="24" y="44" width="52" height="86" rx="6" fill="rgba(255,255,255,.75)" stroke="#d9d4d2"/>
      <rect x="28" y="62" width="44" height="64" rx="4" fill="${hex}"/>
      <rect x="30" y="64" width="8" height="58" rx="3" fill="rgba(255,255,255,.35)"/>
      ${label.replace('__Y__', '57')}
    </svg>`;
  }

  function stars(p) {
    return p.reviews ? `<span class="stars">${p.reviews.toLocaleString('en-US')} reviews</span>` : '';
  }

  function swatches(p, max = 6) {
    if (!p.shades[0] || p.shades[0].code === 'U') return '';
    const total = p.shades.length + (p.more || 0);
    return `<span class="swatches" aria-label="${total} shades">${p.shades.slice(0, max).map(s => `<i style="background:${s.hex}"></i>`).join('')}<span>${total} shades</span></span>`;
  }

  /* Product card, KIKO US layout: grey tile, square photo, name, one-line description, price,
     shade + "+N Shades", swatch, outlined ADD TO CART. The Poltio layer is one badge and one "why" line.
     opts.why overrides the reason line (Ask KIKO passes its own). */
  function card(p, answers, opts = {}) {
    const M = root.Match;
    const a = answers || {};
    const tier = M.tier(p, a);
    const shade = M.suggestShade(p, a) || p.shades[0];
    const ok = M.reasons(p, a).filter(r => r.ok).map(r => r.label.toLowerCase());
    const why = opts.why || (ok.length ? 'For you: ' + ok.slice(0, 3).join(', ') : '');
    const match = opts.badge || (tier === 'great' ? 'Picked for you' : tier === 'good' ? 'Good match' : '');
    const href = `pdp.html?id=${encodeURIComponent(p.id)}`;
    const total = p.shades.length + (p.more || 0);
    const hasShades = shade && shade.code !== 'U';
    return `<div class="card">
      <a class="card__media" href="${href}" tabindex="-1" aria-hidden="true">
        <span class="card__badges">${match ? `<span class="kbadge kbadge--match${tier === 'great' || opts.badge ? '' : ' kbadge--soft'}">${esc(match)}</span>` : ''}${p.badge ? `<span class="kbadge">${esc(p.badge)}</span>` : ''}</span>
        ${packshot(p, shade)}</a>
      <div class="card__body">
        <a class="card__name" href="${href}">${esc(p.name)}</a>
        ${p.blurb ? `<p class="card__desc">${esc(p.blurb)}</p>` : ''}
        <p class="card__price">${price(p.price)}</p>
        ${why ? `<p class="card__why">${esc(why)}</p>` : ''}
        ${hasShades ? `<div class="card__shade"><span>${esc(shade.code + ' ' + shade.name)}</span>${total > 1 ? `<b>+${total - 1} Shades</b>` : ''}</div>
        <div class="card__sw"><i style="background:${shade.hex}" title="${esc(shade.code)}"></i></div>` : ''}
        <button type="button" class="btn btn--ghost btn--block card__add" data-card-add="${esc(p.id)}" data-shade="${esc((shade || {}).code || 'U')}">Add to cart</button>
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

  root.Ui = { esc, price, byId, ICON, packshot, stars, swatches, card, toast };
})(window);
