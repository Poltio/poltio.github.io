/* Small shared render helpers: prices, product photos, product cards, toast. Prices follow rossignol.com per language. */
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LOC = I18n.IT ? 'it-IT' : 'en-IE';
  const n2 = new Intl.NumberFormat(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' });
  const n0 = new Intl.NumberFormat(LOC, { maximumFractionDigits: 0, useGrouping: 'always' });
  /* rossignol.com writes "€ 775,00" (it-it) and "€775.00" (ie-en). */
  const price = n => (I18n.IT ? '€ ' : '€') + n2.format(n);
  const short = n => (I18n.IT ? '€ ' : '€') + n0.format(Math.round(n));
  const monthly = n => price(Math.round((n / 3) * 100) / 100);
  const byId = id => root.CATALOG.products.find(p => p.id === id);
  const off = p => (p.was ? Math.round((100 * (p.was - p.price)) / p.was) : 0);

  const svg = (d, w = 1.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    menu: svg('<path d="M3 6h18M3 12h18M3 18h18"/>', 2),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', 2),
    bag: svg('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    cart: svg('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    heart: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>'),
    pin: svg('<path d="M12 21s-6-5.4-6-11a6 6 0 0 1 12 0c0 5.6-6 11-6 11Z"/><circle cx="12" cy="10" r="2.2"/>'),
    check: svg('<path d="m5 12 5 5 9-10"/>', 2.2),
    mask: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-3px"><path d="M3 10c0-1.7 1.3-3 3-3h12c1.7 0 3 1.3 3 3v1.5c0 2.5-2 4.5-4.5 4.5-1.6 0-2.9-.9-3.6-2.2L12 12.5l-.9 1.3c-.7 1.3-2 2.2-3.6 2.2C5 16 3 14 3 11.5V10Zm4.5 1.2a1.6 1.6 0 1 0 0 .1Zm9 0a1.6 1.6 0 1 0 0 .1Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    truck: svg('<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'),
    shield: svg('<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
    tool: svg('<path d="M14.5 6.5a4 4 0 0 0 5 5L13 18a2.1 2.1 0 0 1-3-3l6.5-6.5a4 4 0 0 0-2-2Z"/><path d="m4 20 5-5"/>'),
    card: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'),
    cmp: svg('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
    store: svg('<path d="M4 9h16l-1-4H5zM5 9v11h14V9M9 20v-6h6v6"/>'),
    return: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
    box: svg('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>'),
    chev: svg('<path d="m9 6 6 6-6 6"/>', 2),
    filter: svg('<path d="M4 5h16l-6 7v6l-4 2v-8z"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>'),
    gift: svg('<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M3 12h18M12 8v13M12 8S10.5 3 7.5 4.5 9.5 8 12 8Zm0 0s1.5-5 4.5-3.5S14.5 8 12 8Z"/>'),
    mountain: svg('<path d="m2 20 7-12 4 6 3-4 6 10z"/><path d="m7.5 10.5 1.5 1.5 1.5-1.5"/>'),
  };

  /* rossignol.com product photo, on the site's light grey tile. */
  function art(p) {
    return `<span class="art art--photo"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" decoding="async"></span>`;
  }
  const fullName = p => p.name;
  /* The lines shoppers compare first, read from the listing name. */
  const keySpecs = p => p.facts.slice(0, 4);

  const save = p => (p.was ? `<span class="save">-${off(p)}%</span>` : '');
  const stars = p => (p.reviews ? `<span class="stars" aria-label="${esc(p.rating.toFixed(1))}/5"><i style="--r:${(p.rating / 5) * 100}%"></i></span><span class="stars__n">(${p.reviews})</span>` : '');
  const badge = p => (p.badges[0] ? `<span class="card__badge">${esc(p.badges[0])}</span>` : '');

  /* Product card: rossignol.com's listing tile (grey photo, badge line, upper-case name, price) plus the match badge
     and the reasons it matches. */
  function card(p, answers) {
    const M = root.Match;
    const tier = M.tier(p, answers);
    const ok = M.reasons(p, answers).filter(r => r.ok).map(r => r.label);
    const tierLabel = tier === 'great' ? T('Perfect for you', 'Perfetto per te') : tier === 'good' ? T('A good fit', 'Adatto a te') : '';
    return `<a class="card" href="pdp.html?id=${encodeURIComponent(p.id)}">
      <div class="card__box">
        <div class="card__media">
          <span class="card__tags">${tierLabel ? `<span class="card__tier card__tier--${tier}">${tierLabel}</span>` : ''}${p.was ? `<span class="card__tier card__tier--sale">-${off(p)}%</span>` : ''}</span>
          <span class="card__heart" aria-hidden="true">${ICON.heart}</span>${art(p)}</div>
        <div class="card__body">
          ${badge(p)}
          <div class="card__name">${esc(p.name)}</div>
          <div class="card__sub">${esc(p.sub)}</div>
          ${p.reviews ? `<div class="card__rate">${stars(p)}</div>` : ''}
          ${ok.length ? `<div class="card__why">${ICON.check}<span>${esc(ok.slice(0, 3).join(', '))}</span></div>` : ''}
        </div>
        <div class="card__meta">
          <div class="card__pricebox">${p.was ? `<span class="card__was"><s>${price(p.was)}</s></span>` : ''}<span class="card__price${p.was ? ' is-sale' : ''}">${price(p.price)}</span></div>
        </div>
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

  /* Lower case for mid-sentence use, keeping brand and technology names. */
  const KEEP = /\b(Rossignol|Moschino|AC Milan|JCC|MIPS|BOA|GW|LV|MV|HV|FIS|R-Shell|Konect|Xpress|Impacts|FW26\/27|E-bike|E-MTB|II|III)\b/g;
  const lc = s => { const keep = []; const t = String(s).replace(KEEP, m => { keep.push(m); return `\u0000${keep.length - 1}\u0000`; }); return t.toLocaleLowerCase(LOC).replace(/\u0000(\d+)\u0000/g, (m, i) => keep[i]); };
  const Ui = { esc, price, short, monthly, off, byId, ICON, art, fullName, keySpecs, card, save, stars, badge, toast, lc, LOC };
  root.Ui = Ui;
})(window);
