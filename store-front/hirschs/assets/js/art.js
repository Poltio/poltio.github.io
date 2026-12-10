/* Appliance illustrations: one flat SVG per product kind and finish. The demo draws its own art instead of
   hot-linking store photos, so every card, hero and question tile renders offline and in the same style. */
(function (root) {
  const FIN = {
    white: { a: '#ffffff', b: '#e9edf2', edge: '#c9d1db', handle: '#9aa5b4', line: '#d3dae3' },
    silver: { a: '#eef1f4', b: '#bfc6ce', edge: '#9aa3ad', handle: '#6f7984', line: '#a9b1ba' },
    steel: { a: '#f1f3f5', b: '#aab2bb', edge: '#8b949e', handle: '#5f6874', line: '#9ea6b0', brushed: true },
    black: { a: '#45484f', b: '#1c1d21', edge: '#0f1012', handle: '#9aa0aa', line: '#2c2e33' },
    grey: { a: '#b9bec5', b: '#858b93', edge: '#6c727a', handle: '#4b5159', line: '#767c84' },
    cream: { a: '#fbf3dc', b: '#eadcb5', edge: '#cdbd92', handle: '#b9a77a', line: '#d9c99f' },
  };
  const fin = c => FIN[c] || FIN.white;

  function defs(c) {
    const f = fin(c), id = 'hz-' + (FIN[c] ? c : 'white');
    return { id, svg: `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f.a}"/><stop offset="1" stop-color="${f.b}"/></linearGradient>${f.brushed ? `<pattern id="${id}-br" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1h4" stroke="#fff" stroke-opacity=".18" stroke-width=".6"/></pattern>` : ''}<linearGradient id="hz-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b4f7d"/><stop offset="1" stop-color="#0d1b2e"/></linearGradient></defs>` };
  }

  const box = (x, y, w, h, d, f, rx = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${d.id})" stroke="${f.edge}" stroke-width="1.2"/>` +
    (f.brushed ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${d.id}-br)"/>` : '');
  const vh = (x, y, h, f) => `<rect x="${x}" y="${y}" width="3.2" height="${h}" rx="1.6" fill="${f.handle}"/>`;
  const hh = (x, y, w, f) => `<rect x="${x}" y="${y}" width="${w}" height="3.2" rx="1.6" fill="${f.handle}"/>`;
  const line = (x1, y1, x2, y2, f) => `<path d="M${x1} ${y1}H${x2}V${y2}" fill="none" stroke="${f.line}" stroke-width="1.4"/>`;
  const hl = (x1, x2, y, f) => `<path d="M${x1} ${y}H${x2}" stroke="${f.line}" stroke-width="1.6"/>`;
  const vl = (x, y1, y2, f) => `<path d="M${x} ${y1}V${y2}" stroke="${f.line}" stroke-width="1.6"/>`;
  const water = (x, y, w = 16, h = 22) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#20242b" opacity=".85"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="5" rx="1.5" fill="#5fa8ff" opacity=".8"/>`;
  const shadow = (cx, w) => `<ellipse cx="${cx}" cy="188" rx="${w}" ry="5" fill="#0b2a5b" opacity=".12"/>`;
  const shine = (x, y, h) => `<rect x="${x}" y="${y}" width="5" height="${h}" rx="2.5" fill="#fff" opacity=".22"/>`;

  const KIND = {
    top(f, d, o) { return shadow(100, 46) + box(62, 22, 76, 164, d, f) + hl(62, 138, 70, f) + vh(126, 32, 26, f) + vh(126, 82, 46, f) + shine(68, 28, 150) + (o.water ? water(76, 92) : ''); },
    combi(f, d, o) { return shadow(100, 46) + box(62, 18, 76, 168, d, f) + hl(62, 138, 128, f) + vh(126, 30, 58, f) + vh(126, 138, 26, f) + shine(68, 24, 156) + (o.water ? water(74, 56) : ''); },
    single(f, d) { return shadow(100, 46) + box(62, 18, 76, 168, d, f) + vh(126, 40, 74, f) + shine(68, 24, 156); },
    sbs(f, d, o) { return shadow(100, 66) + box(40, 18, 120, 168, d, f) + vl(100, 18, 186, f) + vh(92, 52, 70, f) + vh(104.8, 52, 70, f) + shine(46, 24, 156) + (o.water ? water(58, 60, 20, 28) : ''); },
    french(f, d, o) { return shadow(100, 64) + box(42, 18, 116, 168, d, f) + hl(42, 158, 122, f) + vl(100, 18, 122, f) + vh(92, 44, 60, f) + vh(104.8, 44, 60, f) + hh(78, 132, 44, f) + shine(48, 24, 92) + (o.water ? water(56, 54, 20, 28) : ''); },
    bar(f, d, o) {
      const glass = o.glass;
      return shadow(100, 44) + box(60, 92, 80, 94, d, f) + (glass ? `<rect x="67" y="99" width="60" height="80" rx="3" fill="url(#hz-glass)" opacity=".92"/>${[118, 138, 158].map(y => `<path d="M70 ${y}H124" stroke="#9cc2ff" stroke-opacity=".35"/>`).join('')}` : '') + vh(129, 104, 32, f) + shine(64, 98, 80);
    },
    bar2(f, d) {
      return shadow(100, 66) + box(38, 100, 124, 86, d, f) + [44, 102].map(x => `<rect x="${x}" y="106" width="54" height="74" rx="3" fill="url(#hz-glass)" opacity=".92"/>${[126, 146, 164].map(y => `<path d="M${x + 3} ${y}H${x + 51}" stroke="#9cc2ff" stroke-opacity=".35"/>`).join('')}`).join('') + vh(94, 116, 28, f) + vh(103, 116, 28, f);
    },
    chest(f, d) { return shadow(100, 72) + box(30, 96, 140, 90, d, f, 7) + hl(30, 170, 114, f) + `<rect x="86" y="114" width="28" height="7" rx="3" fill="${f.handle}"/>` + `<rect x="148" y="170" width="12" height="5" rx="2" fill="#7bd389"/>` + shine(36, 102, 6); },
    front(f, d) {
      return shadow(100, 54) + box(48, 44, 104, 142, d, f) + hl(48, 152, 68, f) + `<rect x="58" y="52" width="34" height="9" rx="3" fill="#20242b" opacity=".8"/><circle cx="134" cy="56" r="6.5" fill="${f.handle}"/>` +
        `<circle cx="100" cy="124" r="38" fill="${f.edge}"/><circle cx="100" cy="124" r="33" fill="#cfd6df"/><circle cx="100" cy="124" r="27" fill="url(#hz-glass)"/><path d="M84 112a22 22 0 0 1 18-10" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    },
    toploader(f, d) {
      return shadow(100, 54) + box(48, 58, 104, 128, d, f) + `<rect x="48" y="36" width="104" height="26" rx="6" fill="url(#${d.id})" stroke="${f.edge}" stroke-width="1.2"/><rect x="62" y="44" width="40" height="9" rx="3" fill="#20242b" opacity=".8"/><circle cx="134" cy="49" r="6.5" fill="${f.handle}"/>` +
        hl(48, 152, 78, f) + `<rect x="64" y="64" width="72" height="12" rx="4" fill="url(#hz-glass)" opacity=".85"/>` + hh(84, 92, 32, f) + shine(54, 84, 94);
    },
    dryer(f, d) {
      return shadow(100, 54) + box(48, 44, 104, 142, d, f) + hl(48, 152, 68, f) + `<rect x="58" y="52" width="34" height="9" rx="3" fill="#20242b" opacity=".8"/><circle cx="134" cy="56" r="6.5" fill="${f.handle}"/>` +
        `<circle cx="100" cy="122" r="36" fill="${f.edge}"/><circle cx="100" cy="122" r="31" fill="${f.b === '#1c1d21' ? '#2c2f35' : '#dfe4ea'}"/><circle cx="100" cy="122" r="22" fill="url(#hz-glass)" opacity=".75"/>` +
        [62, 70, 78].map(x => `<path d="M${x} 174h10" stroke="${f.line}" stroke-width="2" stroke-linecap="round"/>`).join('');
    },
    dish(f, d) { return shadow(100, 52) + box(52, 50, 96, 136, d, f) + hl(52, 148, 74, f) + `<rect x="60" y="58" width="44" height="8" rx="3" fill="#20242b" opacity=".8"/>${[116, 126, 136].map(x => `<circle cx="${x}" cy="62" r="2.6" fill="${f.handle}"/>`).join('')}` + hh(72, 84, 56, f) + shine(58, 90, 88); },
  };

  /* svg(kind, colour, opts): the drawing as a string. opts: { water, glass, title } */
  function svg(kind, colour, opts = {}) {
    const f = fin(colour), d = defs(colour);
    const body = (KIND[kind] || KIND.combi)(f, d, opts);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img"${opts.title ? ` aria-label="${String(opts.title).replace(/"/g, '&quot;')}"` : ' aria-hidden="true"'}>${d.svg}${body}</svg>`;
  }
  /* The same drawing as a CSS url(), for backgrounds (question tiles, hero). */
  const uri = (kind, colour, opts) => `url("data:image/svg+xml,${encodeURIComponent(svg(kind, colour, { ...opts, title: '' }))}")`;

  /* Hero scene: a line-up of Hirsch's-style appliances on a blue showroom floor. */
  function scene() {
    const put = (kind, colour, x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})">${svg(kind, colour, o).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 900" preserveAspectRatio="xMidYMax slice">
      <defs><linearGradient id="hz-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf2ff"/><stop offset="1" stop-color="#cfe0fb"/></linearGradient>
      <linearGradient id="hz-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8cff3"/><stop offset="1" stop-color="#9dbbec"/></linearGradient>
      <radialGradient id="hz-spot" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect width="1000" height="900" fill="url(#hz-wall)"/><ellipse cx="500" cy="380" rx="460" ry="300" fill="url(#hz-spot)"/>
      <rect y="740" width="1000" height="160" fill="url(#hz-floor)"/><path d="M0 740H1000" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
      ${put('chest', 'white', 0, 567, 1)}${put('combi', 'black', 56, 379, 2, { water: true })}${put('french', 'steel', 253, 341, 2.2, { water: true })}${put('sbs', 'silver', 534, 379, 2)}${put('front', 'white', 812, 548, 1.1)}
    </svg>`;
  }

  root.Art = { svg, uri, scene, FIN };
})(window);
