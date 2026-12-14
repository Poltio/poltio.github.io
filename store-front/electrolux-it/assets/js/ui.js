/* Small shared render helpers: prices, product art, product cards, toast. */
(function (root) {
  const T = root.T;
  const IT = root.I18n.IT;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n2 = new Intl.NumberFormat(IT ? 'it-IT' : 'en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const n0 = new Intl.NumberFormat(IT ? 'it-IT' : 'en-IE', { maximumFractionDigits: 0 });
  /* electrolux.it writes "€ 474,99"; English uses "€474.99". */
  const price = n => (IT ? '€ ' : '€') + n2.format(n);
  const short = n => (IT ? n0.format(n) + ' €' : '€' + n0.format(n));
  /* Klarna on electrolux.it: 3 interest-free instalments. */
  const monthly = n => price(Math.round((n / 3) * 100) / 100);
  const byId = id => root.CATALOG.products.find(p => p.id === id);

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s-6-5.4-6-11a6 6 0 0 1 12 0c0 5.6-6 11-6 11Z"/><circle cx="12" cy="10" r="2.2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    mask: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-3px"><path d="M3 10c0-1.7 1.3-3 3-3h12c1.7 0 3 1.3 3 3v1.5c0 2.5-2 4.5-4.5 4.5-1.6 0-2.9-.9-3.6-2.2L12 12.5l-.9 1.3c-.7 1.3-2 2.2-3.6 2.2C5 16 3 14 3 11.5V10Zm4.5 1.2a1.6 1.6 0 1 0 0 .1Zm9 0a1.6 1.6 0 1 0 0 .1Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0 5 5L13 18a2.1 2.1 0 0 1-3-3l6.5-6.5a4 4 0 0 0-2-2Z"/><path d="m4 20 5-5"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
    cmp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 9h16l-1-4H5zM5 9v11h14V9M9 20v-6h6v6"/></svg>',
    return: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    tool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 20 14 10M14.5 3.5l6 6-3 3-6-6z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/></svg>',
  };

  /* electrolux.it product photo; a drawing as a fallback. */
  function art(p) {
    if (p.img) return `<span class="art art--photo"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" decoding="async"></span>`;
    return `<span class="art" role="img" aria-label="${esc(p.name)}">${root.Art.svg(p.kind, 'white', { title: '' })}</span>`;
  }
  const fullName = p => p.name;

  const cap = p => root.CATALOG.sizeTxt(p.category, p.spec.cap);
  /* The rows electrolux.it shows on every listing card. */
  function rows(p) {
    const s = p.spec;
    const r = [];
    if (p.category === 'washer' || p.category === 'dryer') r.push([T('Capacity (kg)', 'Capacità (Kg)'), s.cap]);
    if (p.category === 'washerdryer') r.push([T('Wash / dry (kg)', 'Lavaggio / asciugatura (Kg)'), `${s.cap[0]} / ${s.cap[1]}`]);
    if (p.category === 'dishwasher') r.push([T('Place settings', 'N° coperti'), s.cap]);
    if (p.category === 'fridge' && s.cap) r.push([T('Total capacity (L)', 'Capacità totale (L)'), s.cap]);
    if (s.spin) r.push([T('Max spin (rpm)', 'Centrifuga Max (giri/min)'), s.spin]);
    if (s.db) r.push([T('Noise dB(A)', 'Rumorosità dB(A)'), s.db]);
    if (p.category === 'dishwasher' && s.size) r.push([T('Width (cm)', 'Larghezza (cm)'), s.size]);
    else if (s.size && /x/.test(s.size)) r.push([T('Height (cm)', 'Altezza (cm)'), (+s.size.split('x')[0] / 10).toLocaleString(IT ? 'it-IT' : 'en-IE')]);
    else if (s.size) r.push([T('Depth (mm)', 'Profondità (mm)'), s.size]);
    return r.slice(0, 3);
  }
  const FEAT_SHORT = { steam: 'SteamCare', dose: 'AutoDose', ultra: 'UltraCare', wifi: 'Wi-Fi', inverter: 'Inverter', hygiene: 'Hygiene', airdry: 'AirDry', lift: 'ComfortLift', nofrost: 'No Frost', lowfrost: 'LowFrost', glass: 'GlassCare', heatpump: T('Heat pump', 'Pompa di calore'), sensicare: 'SensiCare' };
  /* The lines shoppers compare first. */
  function keySpecs(p) {
    const feats = p.spec.feat.filter(f => FEAT_SHORT[f] && f !== 'hygiene').map(f => FEAT_SHORT[f]);
    return [
      [cap(p), p.sub].filter(Boolean).join(' · '),
      p.spec.energy ? `${T('Energy class', 'Classe energetica')} ${p.spec.energy}` : null,
      feats.length ? feats.slice(0, 3).join(', ') : null,
      p.spec.spin ? `${p.spec.spin} ${T('rpm', 'giri/min')}` : p.spec.db ? `${p.spec.db} dB(A)` : null,
    ].filter(Boolean);
  }

  const save = p => p.was ? `<span class="save">${T('Save', 'Risparmio')} ${short(p.was - p.price)}</span>` : '';
  /* EU energy label arrow, coloured by class. */
  const ECOL = { A: '#00a651', B: '#50b848', C: '#bed630', D: '#fff200', E: '#fdb913', F: '#f37021', G: '#ed1c24' };
  const energy = p => p.spec.energy ? `<span class="elabel" style="--c:${ECOL[p.spec.energy[0]] || '#ccc'}" title="${esc(T('Energy class', 'Classe energetica') + ' ' + p.spec.energy)}"><b>${esc(p.spec.energy[0])}</b></span>` : '';
  const stars = p => p.reviews ? `<span class="stars" aria-label="${esc(p.rating.toFixed(1))}/5"><i style="--r:${(p.rating / 5) * 100}%"></i></span><span class="stars__n">${p.rating.toFixed(1)} (${p.reviews})</span>` : '';

  /* Product card: electrolux.it's listing card plus the match badge and the reasons it matches. */
  function card(p, answers) {
    const M = root.Match;
    const tier = M.tier(p, answers);
    const ok = M.reasons(p, answers).filter(r => r.ok).map(r => r.label);
    const tierLabel = tier === 'great' ? T('Great match', 'Perfetta per te') : tier === 'good' ? T('Good match', 'Buona scelta') : '';
    return `<a class="card" href="pdp.html?id=${encodeURIComponent(p.id)}">
      <div class="card__box">
        <div class="card__media">
          <span class="card__tags">${p.was ? `<span class="card__tier card__tier--sale">${T('Special price', 'Prezzo speciale')}</span>` : ''}${tierLabel ? `<span class="card__tier card__tier--${tier}">${tierLabel}</span>` : ''}</span>
          <span class="card__heart" aria-hidden="true">${ICON.heart}</span>${art(p)}</div>
        <div class="card__body">
          <div class="card__code">${esc(p.model)} ${stars(p)}</div>
          <div class="card__name">${esc(fullName(p))}</div>
          ${ok.length ? `<div class="card__why">${ICON.check}<span>${esc(ok.slice(0, 3).join(', '))}</span></div>` : ''}
          <dl class="card__rows">${rows(p).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </div>
        <div class="card__meta">
          <div class="card__pricebox"><span class="card__price">${price(p.price)}</span>${p.was ? `<span class="card__was"><s>${price(p.was)}</s> <span class="card__save">${T('Save', 'Risparmio')}</span></span>` : ''}
            <span class="card__inst">${T('incl. VAT', 'IVA inclusa')}</span><span class="card__avail">● ${T('Available', 'Disponibile')}</span></div>
          <span class="card__buy" aria-hidden="true">${ICON.bag}</span>
        </div>
        <div class="card__foot">${energy(p)}<span class="card__doc">${T('Product sheet', 'Documentazione tecnica')}</span><span class="card__cmp" aria-hidden="true">${ICON.cmp}</span></div>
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

  /* Lower-case a label for mid-sentence use, keeping brand and technology names. */
  const lc = s => String(s).toLowerCase().replace(/\bwi-fi\b/g, 'Wi-Fi').replace(/\b(classe energetica|classe|energy class|class) ([a-g])\b/g, (m, w, c) => w + ' ' + c.toUpperCase())
    .replace(/\b(electrolux|sensicare|steamcare|ultracare|autodose|universaldose|delicatecare|gentlecare|airdry|glasscare|comfortlift|hygiene|woolmark|purewash|no frost|total no frost)\b/g, m => m.replace(/(^|\s)\w/g, c => c.toUpperCase()));
  const Ui = { esc, price, short, monthly, byId, ICON, art, fullName, cap, keySpecs, rows, card, save, energy, stars, toast, lc };
  root.Ui = Ui;
})(window);
