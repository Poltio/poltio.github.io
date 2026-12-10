/* Small shared render helpers: prices, product art, product cards, toast. */
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const r2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const r0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  /* Hirsch's shows rand as "R 15,999.99". */
  const price = n => 'R ' + r2.format(n);
  const short = n => 'R' + r0.format(n);
  /* Hirsch's credit: 12 monthly payments, shown on its listings (about 12% over the cash price). Demo estimate. */
  const monthly = n => 'R' + r0.format(Math.round((n * 1.12) / 12));
  const byId = id => root.CATALOG.products.find(p => p.id === id);

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-6-5.4-6-11a6 6 0 0 1 12 0c0 5.6-6 11-6 11Z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h3l2 5-2 1.5a11 11 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    mask: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-3px"><path d="M3 10c0-1.7 1.3-3 3-3h12c1.7 0 3 1.3 3 3v1.5c0 2.5-2 4.5-4.5 4.5-1.6 0-2.9-.9-3.6-2.2L12 12.5l-.9 1.3c-.7 1.3-2 2.2-3.6 2.2C5 16 3 14 3 11.5V10Zm4.5 1.2a1.6 1.6 0 1 0 0 .1Zm9 0a1.6 1.6 0 1 0 0 .1Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0 5 5L13 18a2.1 2.1 0 0 1-3-3l6.5-6.5a4 4 0 0 0-2-2Z"/><path d="m4 20 5-5"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
    cmp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 20v-6M10 20V9M15 20v-9M20 20V5"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9h16l-1-4H5zM5 9v11h14V9M9 20v-6h6v6"/></svg>',
  };

  /* Hirsch's product photo; a drawing in the product's finish when there is no photo. */
  function art(p, opts = {}) {
    if (p.img) return `<span class="art art--photo"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" decoding="async"></span>`;
    return `<span class="art" role="img" aria-label="${esc(p.name)}">${root.Art.svg(p.kind, p.spec.colour, { ...p.art, title: '' })}</span>`;
  }
  /* Listing name the way Hirsch's writes it: "Defy 559L Side By Side Fridge - DFF636". */
  const fullName = p => p.name.toLowerCase().includes(p.model.toLowerCase()) ? p.name : `${p.name} - ${p.model}`;

  const cap = p => !p.spec.cap ? null : p.category === 'dishwasher' ? `${p.spec.cap} place settings` : `${p.spec.cap}${p.spec.unit === 'L' ? 'L' : 'kg'}`;
  const FEAT_SHORT = { water: 'Water dispenser', nofrost: 'Frost free', inverter: 'Inverter', heatpump: 'Heat pump', multimode: 'MultiMode', eco: 'Eco', dit: 'Digital Inverter', mood: 'MoodUp LED', glass: 'Glass doors', ai: 'AI wash', manual: 'Manual defrost' };
  /* The lines shoppers compare first. */
  function keySpecs(p) {
    const C = root.CATALOG;
    const feats = p.spec.feat.filter(f => f !== 'manual').map(f => FEAT_SHORT[f]).filter(Boolean);
    return [
      [cap(p), p.sub].filter(Boolean).join(' '),
      p.spec.colour ? C.COLOUR_WORD[p.spec.colour] : null,
      feats.length ? feats.slice(0, 2).join(', ') : null,
      p.spec.energy ? `Energy ${p.spec.energy}` : null,
    ].filter(Boolean);
  }

  const save = p => p.was ? `<span class="save">Save ${short(p.was - p.price)}</span>` : '';

  /* Product card with match badge and the reasons it matches. */
  function card(p, answers) {
    const M = root.Match;
    const tier = M.tier(p, answers);
    const ok = M.reasons(p, answers).filter(r => r.ok).map(r => r.label);
    const tierLabel = tier === 'great' ? 'Great match' : tier === 'good' ? 'Good match' : '';
    return `<a class="card" href="pdp.html?id=${encodeURIComponent(p.id)}">
      <div class="card__box">
        <div class="card__media">
          <span class="card__tags">${p.was ? '<span class="card__tier card__tier--sale">Sale</span>' : ''}${tierLabel ? `<span class="card__tier card__tier--${tier}">${tierLabel}</span>` : ''}</span>
          <span class="card__heart" aria-hidden="true">${ICON.heart}</span>${art(p)}</div>
        <div class="card__body">
          <div class="card__name">${esc(fullName(p))}</div>
          <div class="card__avail">Availability: <b>In Stock</b></div>
          ${ok.length ? `<div class="card__why">${ICON.check}<span>${esc(ok.slice(0, 3).join(', '))}</span></div>` : ''}
        </div>
        <div class="card__meta">${p.was ? `<span class="card__was">was <s>${price(p.was)}</s></span>` : ''}<span class="card__price">${price(p.price)}</span><span class="card__inst">or ${monthly(p.price)} pm x 12 months</span></div>
      </div>
      <div class="card__actions"><span class="card__cmp" aria-hidden="true">${ICON.cmp}</span><span class="card__buy">Buy Now</span></div>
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

  /* Lower-case a label for mid-sentence use, keeping acronyms and brand names. */
  const lc = s => String(s).toLowerCase().replace(/\br(\d)/g, 'R$1').replace(/(\d)l\b/g, '$1L').replace(/\b(lg|aeg|kic|led|ai|dit|a\+*)\b/g, m => m.toUpperCase())
    .replace(/\b(samsung|defy|hisense|bosch|smeg|midea|beko|haier|grundig|liebherr|mora|swiss|moodup|ecobubble)\b/g, m => m[0].toUpperCase() + m.slice(1));
  const Ui = { esc, price, short, monthly, byId, ICON, art, fullName, cap, keySpecs, card, save, toast, lc };
  root.Ui = Ui;
})(window);
