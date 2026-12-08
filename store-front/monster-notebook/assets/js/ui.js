/* Small shared render helpers: prices, product photos, product cards, toast. */
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tl = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
  const tl2 = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const price = n => tl.format(n) + ' TL';
  const monthly = n => tl2.format(n / 12) + ' TL';
  const byId = id => root.CATALOG.products.find(p => p.id === id);

  const ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    mask: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" style="display:inline-block;vertical-align:-3px"><path d="M3 10c0-1.7 1.3-3 3-3h12c1.7 0 3 1.3 3 3v1.5c0 2.5-2 4.5-4.5 4.5-1.6 0-2.9-.9-3.6-2.2L12 12.5l-.9 1.3c-.7 1.3-2 2.2-3.6 2.2C5 16 3 14 3 11.5V10Zm4.5 1.2a1.6 1.6 0 1 0 0 .1Zm9 0a1.6 1.6 0 1 0 0 .1Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  };

  /* Product photo from Monster's own CDN at a size that suits the slot. */
  const src = (p, w = 400) => String(p.img || '').replace('/mnresize/800/', `/mnresize/${w}/`);
  function art(p, opts = {}) {
    return `<img class="art" src="${esc(src(p, opts.w || 400))}" alt="${esc(p.name)}" loading="${opts.eager ? 'eager' : 'lazy'}" decoding="async">`;
  }

  /* The four lines shoppers compare first. */
  function keySpecs(p) {
    const s = p.spec;
    return [
      s.gpu + (s.vram ? ` ${s.vram} GB` : ''),
      s.cpu.replace(/^Intel /, '').replace(/^AMD /, ''),
      s.size ? `${String(s.size).replace('.', ',')}" ${s.res} ${s.hz} Hz` : null,
      [s.ram && s.ram + ' GB RAM', s.ssd && (s.ssd >= 1000 ? s.ssd / 1000 + ' TB' : s.ssd + ' GB') + ' SSD'].filter(Boolean).join(', '),
    ].filter(Boolean);
  }

  /* Product card with match badge and the reasons it matches. */
  function card(p, answers) {
    const M = root.Match;
    const tier = M.tier(p, answers);
    const ok = M.reasons(p, answers).filter(r => r.ok).map(r => r.label);
    const tierLabel = tier === 'great' ? 'Sana çok uygun' : tier === 'good' ? 'Sana uygun' : '';
    return `<a class="card" href="pdp.html?id=${encodeURIComponent(p.id)}">
      <div class="card__media">${tierLabel ? `<span class="card__tier card__tier--${tier}">${tierLabel}</span>` : (p.badges.includes('Yeni') ? '<span class="card__tier card__tier--new">Yeni</span>' : '')}${art(p)}</div>
      <div class="card__body">
        <div class="card__name">${esc(p.name)}<small>${esc(p.sub)}</small></div>
        <ul class="card__specs">${keySpecs(p).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        ${ok.length ? `<div class="card__why">${Ui.ICON.check}<span>${esc(ok.slice(0, 3).join(', '))}</span></div>` : ''}
        <div class="card__meta"><span class="card__price">${price(p.price)}</span><span class="card__inst">${monthly(p.price)} x 12 ay</span></div>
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

  // Lower-casing a label for mid-sentence use must keep units and acronyms: TL, FPS, RAM, Hz.
  const ACR = /(^|[^a-zçğıöşü])(tl|fps|ram|ssd|rtx|rx|gb|tb|hz|oled|ai|cpu|gpu|qhd|fhd|pc|3d|ips)(?![a-zçğıöşü])/g;
  const up = (m, pre, w) => pre + (w === 'hz' ? 'Hz' : w.toUpperCase());
  const Ui = { esc, price, monthly, byId, ICON, src, art, keySpecs, card, toast, ACR, up };
  root.Ui = Ui;
})(window);
