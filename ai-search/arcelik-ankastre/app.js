// Poltio AI Search on Arçelik's built-in (ankastre) range. "Arçelik'e Sor" builds a whole set the way a store clerk does:
// it learns the colour, the gas supply and the total budget, then picks a fırın, an ocak and a davlumbaz one after another,
// each ranked against what is already in the set (same colour, a hood wide enough for the hob, what's left of the budget).
// The set sits in a cart panel next to the chat; "toplam çok fazla" offers cheaper in-stock swaps, the fırın first.
// Everything runs in the browser: read() stands in for the LLM intent layer, rank() for the recommendation algorithm.
(() => {
  const SITE = 'https://www.arcelik.com.tr', MARK = '../assets/poltio-mark.png', LOGO = '../../arcelik/Arcelik_files/logo.png';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tl = (n) => Math.round(n).toLocaleString('tr-TR') + ' TL';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const low = (s) => s.toLocaleLowerCase('tr-TR');
  const img = (p) => `${SITE}/media/resize/${(window.PHOTO || {})[p.id] || `${p.id}_MDM2_LOW_1.png`}/265Wx265H/image.webp`;

  // ---------- Catalog ----------
  const COLS = { siyah: 'Siyah', beyaz: 'Beyaz', gri: 'Gri cam', inoks: 'İnoks' };
  // The site's colour, or for hoods with a décor value ("Alt Alüminyum dekor") the model's suffix: B beyaz, S siyah, G gri, I inoks.
  function colorOf(c, model) {
    if (c && !/dekor|transparan/i.test(c)) {
      if (/siyah/i.test(c)) return 'siyah';
      if (/beyaz/i.test(c)) return 'beyaz';
      if (/gri|grion/i.test(c)) return 'gri';
      if (/[iİ]noks|inox|gümüş/i.test(c)) return 'inoks';
    }
    const t = model.split(' ').pop().replace(/\d/g, '');
    return /^H?B/.test(t) ? 'beyaz' : /^S/.test(t) ? 'siyah' : /^G/.test(t) ? 'gri' : /I$/.test(t) ? 'inoks' : null;
  }
  const P = window.ROWS.trim().split('\n').map((line) => {
    const [cat, id, model, type, url, price, was, stock, color, , spec] = line.split('¦');
    const s = spec.split('|');
    const slot = cat === 'davlumbaz' || cat === 'aspirator' ? 'hava' : cat === 'mikrodalga' ? 'mikro' : cat;
    const p = { cat, slot, id, model, type, url: SITE + url, price: +price, was: +was || 0, stock: stock === '1', col: colorOf(color, model) };
    if (slot === 'firin') Object.assign(p, { vol: s[0], fn: +s[1] || 0, steam: s[2] && !/Mevcut/.test(s[2]) ? s[2].replace(/ (Otomatik )?Buhar.*$/, '') : '',
      wifi: !!s[3], probe: !!s[4], afry: !!s[5], catal: !!s[8], energy: s[7], cam: /Kameralı/.test(type), compact: /45 cm/.test(type) });
    if (slot === 'ocak') Object.assign(p, { fuel: /İndüksiyon/.test(s[0]) ? 'ind' : /Vitro/.test(s[0]) ? 'vitro' : /Elektrikli ve/.test(s[0]) ? 'karma' : 'gaz',
      zones: s[1], wok: /WOK/.test(s[1]), surface: s[2], width: parseInt(s[3], 10), frame: s[4], hood: /Entegre/.test(type), domino: /Domino/.test(type) });
    if (slot === 'hava') Object.assign(p, { kind: s[0], width: parseInt(s[1], 10), air: parseInt(s[2], 10), db: parseInt(s[3], 10), energy: s[4],
      touch: /Dokunmatik|Touch/.test(s[5]), asp: cat === 'aspirator', ada: /Ada/.test(s[0]) });
    if (slot === 'mikro') Object.assign(p, { L: +s[1] || 0, W: s[2], grill: !!s[3] });
    return p;
  });

  const SLOTS = ['firin', 'ocak', 'hava', 'mikro'];
  const NAME = { firin: 'Fırın', ocak: 'Ocak', hava: 'Davlumbaz', mikro: 'Mikrodalga' };
  const ABL = { firin: 'Fırından', ocak: 'Ocaktan', hava: 'Davlumbazdan', mikro: 'Mikrodalgadan' };
  const ACC = { firin: 'fırını', ocak: 'ocağı', hava: 'davlumbazı', mikro: 'mikrodalgayı' };
  const SHARE = { firin: 0.45, ocak: 0.33, hava: 0.22, mikro: 0.2 }; // how a clerk splits the budget across the set
  const STEAM = { SteamGood: 0.4, SteamWell: 0.7, 'SteamWell Plus': 1 };

  // What a product brings, in the words the chat and the cards use (also what a swap gains or loses).
  function tags(p) {
    const t = {
      firin: () => [p.steam && `${p.steam} buhar`, p.cam && 'Kamera + yapay zekâ', p.wifi && 'Wi-Fi', p.afry && 'A Fry', p.probe && 'Et probu',
        p.fn && `${p.fn} fonksiyon`, p.catal && 'Katalitik duvar', p.energy && `${p.energy} enerji`, p.vol || (p.compact && '45 cm kompakt')],
      ocak: () => [p.hood && 'Davlumbaz entegre', p.zones, `${p.width} cm`, p.surface === 'Cam' ? 'Cam tabla' : p.surface, p.frame === 'Çerçevesiz' && 'Çerçevesiz'],
      hava: () => [p.kind, `${p.width} cm`, `${p.air} m³/h`, `${p.db} dBA`, p.touch ? 'Dokunmatik' : 'Tuşlu', p.energy && `${p.energy} enerji`],
      mikro: () => [`${p.L} L`, p.W, p.grill && 'Izgara'],
    }[p.slot]();
    return t.filter(Boolean);
  }
  // How much a product offers within its kind; ranks the picks and decides which cheaper swap loses the least.
  function q(p) {
    if (p.slot === 'firin') return p.fn / 15 + (STEAM[p.steam] || 0) + p.wifi * 0.3 + p.probe * 0.2 + p.afry * 0.2 + p.catal * 0.1 + p.cam * 0.5;
    if (p.slot === 'ocak') return { ind: 1, vitro: 0.6, karma: 0.3, gaz: 0 }[p.fuel] + p.wok * 0.3 + (p.width >= 75) * 0.3 + p.hood + (p.surface === 'Cam') * 0.2;
    if (p.slot === 'hava') return p.air / 600 + (60 - p.db) / 20 + p.touch * 0.3 + (p.energy === 'A') * 0.3 - p.asp * 0.3;
    return p.L / 25 + p.grill * 0.3;
  }

  // ---------- Reading the shopper (stands in for the LLM) ----------
  const FEAT = {
    buhar: { slot: 'firin', l: 'Buharlı fırın', rx: /buhar/, ok: (p) => !!p.steam },
    wifi: { slot: 'firin', l: 'Wi-Fi', rx: /wi-?fi|akıllı|uygulama|homewhiz|telefondan/, ok: (p) => p.wifi },
    kamera: { slot: 'firin', l: 'Kameralı fırın', rx: /kamera|yapay zek/, ok: (p) => p.cam },
    afry: { slot: 'firin', l: 'A Fry', rx: /a ?fry|air ?fry|yağsız/, ok: (p) => p.afry },
    probe: { slot: 'firin', l: 'Et probu', rx: /et probu|termometre/, ok: (p) => p.probe },
    wok: { slot: 'ocak', l: 'Wok gözü', rx: /wok/, ok: (p) => p.wok },
    genis: { slot: 'ocak', l: 'Geniş ocak', rx: /geniş ocak|büyük ocak|5 göz|beş göz|7[05] ?cm|90 ?cm/, ok: (p) => p.width >= 75 },
    sessiz: { slot: 'hava', l: 'Sessiz davlumbaz', rx: /sessiz|gürültü/, ok: (p) => p.db <= 45 },
    guclu: { slot: 'hava', l: 'Güçlü çekiş', rx: /güçlü çek|çok kızartma|koku kalmasın|kokuyu iyi/, ok: (p) => p.air >= 500 },
    ada: { slot: 'hava', l: 'Ada tipi davlumbaz', rx: /\bada\b|ada tipi|adalı/, ok: (p) => p.ada },
    asp: { slot: 'hava', l: 'Aspiratör', rx: /aspiratör|sürgülü/, ok: (p) => p.asp },
  };
  function read(raw) {
    const t = ` ${low(raw)} `;
    const m = { col: null, fuel: null, budget: null, feat: Object.keys(FEAT).filter((k) => FEAT[k].rx.test(t)), need: {} };
    m.col = /siyah|black/.test(t) ? 'siyah' : /beyaz/.test(t) ? 'beyaz' : /gri|grion|antrasit/.test(t) ? 'gri' : /inoks|inox|paslanmaz|gümüş/.test(t) ? 'inoks' : null;
    if (/renk (fark etmez|önemli değil)/.test(t)) m.col = 'any';
    m.fuel = /doğal ?gaz(ım)? yok|gaz yok/.test(t) ? 'ind' : /indüksiyon/.test(t) ? 'ind' : /vitro|seramik|elektrikli ocak/.test(t) ? 'vitro'
      : /doğal ?gaz|gazlı|tüp ?gaz|\bgaz\b/.test(t) ? 'gaz' : null;
    const bin = t.match(/(\d+(?:[.,]\d+)?)\s*bin/), k = t.match(/(\d+)\s*k\b/), num = t.match(/(\d{1,3}(?:\.\d{3})+|\d{5,7})(?![\d.])/);
    m.budget = bin ? Math.round(parseFloat(bin[1].replace(',', '.')) * 1000) : k ? +k[1] * 1000 : num ? +num[1].replace(/\./g, '') : null;
    if (/mikrodalga/.test(t)) m.need.mikro = !/mikrodalga (istemiyorum|gerek yok)/.test(t);
    if (/davlumbaz(a)? (istemiyorum|gerek yok)|davlumbazım var/.test(t)) m.need.hava = false;
    if (/fırın(a)? (istemiyorum|gerek yok)|fırınım var/.test(t)) m.need.firin = false;
    if (/ocağ?a? (istemiyorum|gerek yok)|ocağım var/.test(t)) m.need.ocak = false;
    return m;
  }
  const slotIn = (t) => (/mikrodalga/.test(t) ? 'mikro' : /fırın/.test(t) ? 'firin' : /ocak|ocağ/.test(t) ? 'ocak' : /davlumbaz|aspiratör/.test(t) ? 'hava' : null);

  // ---------- State ----------
  const fresh = () => ({ col: null, fuel: null, budget: null, feat: [], need: { firin: true, ocak: true, hava: true, mikro: false }, skip: [], asked: 0, current: null, step: null, cart: {}, plan: null });
  let S = fresh();
  const needed = (slot) => S.need[slot] && !(slot === 'hava' && S.cart.ocak && S.cart.ocak.hood);
  const total = (c = S.cart) => Object.values(c).reduce((a, p) => a + p.price, 0);
  const without = (slot) => Object.fromEntries(Object.entries(S.cart).filter(([k]) => k !== slot));
  const hoodMin = (o) => (o && o.width >= 75 ? 90 : 60); // a 65 cm hob mounts in a 60 cm space; 75–90 cm hobs need a 90 cm hood

  // ---------- Ranking (stands in for the recommendation algorithm) ----------
  function fits(p, slot, col = S.col) {
    if (p.slot !== slot || !p.stock) return false; // only what can be bought today
    if (slot === 'firin' && p.compact) return false;
    if (slot === 'mikro' && !p.L) return false;
    if (col && p.col !== col) return false;
    if (slot === 'ocak') {
      if (p.domino) return false;
      if (S.fuel && !(p.fuel === S.fuel || (S.fuel === 'gaz' && p.fuel === 'karma'))) return false;
      if (S.cart.hava && (p.hood || hoodMin(p) > S.cart.hava.width)) return false;
    }
    if (slot === 'hava') {
      if (p.width < hoodMin(S.cart.ocak)) return false;
      if (S.feat.includes('ada') !== p.ada) return false;
    }
    return true;
  }
  const cheapest = (slot, col) => { const l = P.filter((p) => fits(p, slot, col)).map((p) => p.price); return l.length ? Math.min(...l) : 0; };

  function rank(slot) {
    let list = P.filter((p) => fits(p, slot));
    const relaxed = !list.length && !!S.col;
    if (relaxed) list = P.filter((p) => fits(p, slot, null));
    const others = SLOTS.filter((s) => s !== slot && needed(s) && !S.cart[s]);
    const rest = S.budget ? S.budget - total(without(slot)) : null;
    const max = rest == null ? Infinity : rest - others.reduce((a, s) => a + cheapest(s, S.col), 0);
    const share = rest == null ? null : (rest * SHARE[slot]) / [slot, ...others].reduce((a, s) => a + SHARE[s], 0);
    const wants = S.feat.filter((k) => FEAT[k].slot === slot);
    let out = list.map((p) => {
      let sc = q(p);
      const why = [];
      wants.forEach((k) => { if (FEAT[k].ok(p)) { sc += 2; why.push(FEAT[k].l); } else sc -= 3; });
      if (S.col && p.col === S.col) why.push(COLS[p.col]);
      if (slot === 'hava' && S.cart.ocak) why.push(`${S.cart.ocak.width} cm ocağa uygun`);
      if (share && p.price > share) sc -= ((p.price - share) / share) * 4;
      return { p, sc, why };
    });
    const fit = out.filter((x) => x.p.price <= max);
    const tight = !!S.budget && !fit.length;
    out = tight ? out.sort((a, b) => a.p.price - b.p.price) : fit.sort((a, b) => b.sc - a.sc || a.p.price - b.p.price);
    return { list: out, relaxed, tight, share, rest };
  }

  // Three picks like a clerk shows them: the recommendation, a cheaper one and a step up.
  function choose(list) {
    if (!list.length) return [];
    const [best, ...pool] = list;
    const cheap = pool.filter((x) => x.p.price < best.p.price).sort((a, b) => a.p.price - b.p.price)[0];
    const prem = pool.filter((x) => x !== cheap && q(x.p) > q(best.p)).sort((a, b) => q(b.p) - q(a.p))[0];
    const out = [[best, 'Önerim'], cheap && [cheap, 'Daha uygun'], prem && [prem, 'Üst seviye']].filter(Boolean);
    pool.filter((x) => x !== cheap && x !== prem).slice(0, 3 - out.length).forEach((x) => out.push([x, 'Alternatif']));
    return out;
  }

  // Cheaper in-stock products for a slot in the set's colour that still fit the rest of the set, the one that loses least first.
  // A swap must save at least MIN_SAVE; a few hundred lira isn't worth losing a feature over.
  const MIN_SAVE = 2000;
  function cheaper(slot) {
    const cur = S.cart[slot];
    if (!cur) return [];
    const all = P.filter((p) => p !== cur && cur.price - p.price >= MIN_SAVE && !!p.hood === !!cur.hood && fits(p, slot, S.col || cur.col));
    const wants = S.feat.filter((k) => FEAT[k].slot === slot);
    const keep = all.filter((p) => wants.every((k) => FEAT[k].ok(p)));
    return (keep.length ? keep : all).sort((a, b) => q(b) - q(a) || b.price - a.price);
  }
  const soldOut = (slot) => { const cur = S.cart[slot]; return P.filter((p) => p.slot === slot && !p.stock && !p.compact && p.col === cur.col && p.price < cur.price).sort((a, b) => b.price - a.price)[0]; };
  const diff = (a, b) => {
    const ta = tags(a), tb = tags(b), lost = ta.filter((t) => !tb.includes(t)), got = tb.filter((t) => !ta.includes(t));
    return [lost.length && `Eksilen: ${lost.join(', ')}`, got.length && `Gelen: ${got.join(', ')}`].filter(Boolean).join(' · ') || 'Özellikler aynı';
  };

  // A swap plan that brings the set under a target: one step down where it saves most, then the cheapest if still over.
  // ponytail: greedy over 3–4 parts, not an optimal search; fine at this size.
  function planFor(target) {
    const order = SLOTS.filter((s) => S.cart[s]);
    const sv = (s, p) => S.cart[s].price - p.price;
    const plan = {};
    let t = total();
    const step = (pick) => order.map((s) => [s, pick(cheaper(s))]).filter(([s, p]) => p && (!plan[s] || p.price < plan[s].price))
      .sort((a, b) => sv(...b) - sv(...a)).forEach(([s, p]) => { if (t > target) { t += (plan[s] ? sv(s, plan[s]) : 0) - sv(s, p); plan[s] = p; } });
    step((a) => a[0]);
    if (t > target) step((a) => [...a].sort((x, y) => x.price - y.price)[0]);
    const o = plan.ocak || S.cart.ocak, h = plan.hava || S.cart.hava;
    if (plan.hava && o && h.width < hoodMin(o)) { t += sv('hava', plan.hava); delete plan.hava; }
    return { plan, t };
  }

  // ---------- Page ----------
  const SPARK = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/><path d="M19 15l.9 2.4 2.4.9-2.4.9L19 21.6l-.9-2.4-2.4-.9 2.4-.9z"/></svg>';
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="7"/><path d="M20 20l-4.5-4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4h2l2.4 11h11L21 7H6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
  };
  const EXAMPLES = ['Yeni evime siyah bir ankastre set, doğalgaz var, 90 bin altı', 'Beyaz set; buharlı fırın ve sessiz bir davlumbaz olsun',
    'Gri cam set, Wi-Fi’lı fırın istiyorum', 'Bütçem 60 bin, en uygun beyaz set', 'Siyah, indüksiyon ocaklı bir set'];
  const TABS = [['all', 'Tümü'], ['firin', 'Fırın'], ['ocak', 'Ocak'], ['davlumbaz', 'Davlumbaz'], ['aspirator', 'Aspiratör'], ['mikrodalga', 'Mikrodalga']];
  const QS = [
    { key: 'col', title: 'Mutfağında hangi renk olsun? Seti aynı renkte kurayım.', answers: [['Siyah', 'col:siyah'], ['Beyaz', 'col:beyaz'], ['Gri cam', 'col:gri'], ['İnoks', 'col:inoks'], ['Fark etmez', 'skip:col']] },
    { key: 'fuel', on: () => S.need.ocak, title: 'Evinde doğalgaz var mı? Ocağı buna göre seçelim.', answers: [['Var, gazlı ocak', 'fuel:gaz'], ['İndüksiyon', 'fuel:ind'], ['Vitroseramik', 'fuel:vitro'], ['Fark etmez', 'skip:fuel']] },
    { key: 'budget', title: 'Set için toplam bütçen ne kadar?', answers: [['60.000 TL’ye kadar', 'budget:60000'], ['90.000 TL’ye kadar', 'budget:90000'], ['130.000 TL’ye kadar', 'budget:130000'], ['Esnek', 'skip:budget']] },
  ];

  document.body.innerHTML = `
    <div class="ar-top">Seçili Ankastre Set alımlarında ücretsiz montaj · 0850 210 0 888</div>
    <header class="ar-head">
      <a class="ar-logo" href="./"><img src="${LOGO}" alt="Arçelik"></a>
      <nav class="ar-nav"><a>Beyaz Eşya</a><a class="on">Ankastre</a><a>Elektrikli Ev Aletleri</a><a class="l">Televizyon</a><a class="l">Klima</a><a class="l">Kampanyalar</a></nav>
      <button type="button" class="ar-search" id="open-search">${ICON.search}<span>Ürün, kategori ya da ihtiyacını yaz</span></button>
      <div class="ar-icons">${ICON.user}${ICON.heart}<button type="button" class="ar-cart" id="cart-btn" aria-label="Ankastre setim">${ICON.cart}<b id="badge" hidden>0</b></button></div>
    </header>
    <div class="sp-sheet" id="sheet" hidden>
      <div class="sp-in">
        <form class="sp-form" id="sp-form" autocomplete="off" role="search">
          <button type="button" class="ai-pill on" id="ai-pill" aria-pressed="true">${SPARK}AI</button>
          <input id="sp-q" type="search" enterkeyhint="search" aria-label="Ara">
          <button type="button" class="sp-close" id="sp-close" aria-label="Kapat">×</button>
        </form>
        <p class="sp-h" id="classic" hidden>Listede aramak için Enter'a bas</p>
        <section class="ak" id="ak" aria-labelledby="ak-title">
          <header class="ak-head"><img src="${MARK}" alt=""><div><b id="ak-title">Arçelik'e Sor · Ankastre set</b><small>Yapay zekâ ile set kurma · Poltio</small></div>
            <button type="button" class="ak-classic" data-classic>Klasik arama</button></header>
          <div class="ak-body">
            <div class="ak-chat">
              <div class="ak-und" id="ak-und" hidden><span class="ai-l">Anladığım</span><div class="chips" id="ak-chips"></div></div>
              <div class="ak-thread" id="ak-thread" aria-live="polite"></div>
              <footer class="ak-foot"><div class="ak-qr" id="ak-qr"></div>
                <form class="ak-form" id="ak-form" autocomplete="off"><input id="ak-input" aria-label="Arçelik'e yaz" placeholder="Bir şey ekle… “toplam çok fazla”, “fırın Wi-Fi’lı olsun”, “beyaz olsun”"><button aria-label="Gönder">${ICON.search}</button></form>
                <p class="ak-legal">Arçelik ürünlerinden yapay zekâ destekli öneriler; yalnızca stokta olanlar. Poltio konsept demosu.</p></footer>
            </div>
            <aside class="set" id="set" aria-label="Ankastre setim"></aside>
          </div>
        </section>
      </div>
    </div>
    <div class="sp-dim" id="dim" hidden></div>
    <main class="ar-main">
      <p class="ar-crumb">Anasayfa / <b>Ankastre</b></p>
      <div class="ar-title"><h1>Ankastre</h1><span id="count"></span></div>
      <button type="button" class="ask" id="ask">${SPARK}<span><b>Ankastre setini birlikte kuralım.</b> Mutfağını anlat; fırın, ocak ve davlumbazı birbirine uygun seçeyim.</span><b class="go">Seti kur</b></button>
      <div class="ar-tabs" id="tabs">${TABS.map(([k, l]) => `<button type="button" data-tab="${k}"${k === 'all' ? ' class="on"' : ''}>${l}</button>`).join('')}</div>
      <div class="grid" id="grid"></div>
    </main>
    <footer class="ar-foot">Bu sayfa bir Poltio demosudur. Ürünler, fiyatlar, stok durumu, özellikler ve görseller arcelik.com.tr'den alındı (17 Aralık 2026; ${P.length} ankastre fırın, ocak, davlumbaz, aspiratör ve mikrodalga). Hazır setler, bulaşık makineleri ve buzdolapları dahil değil. Öneriler tarayıcında çalışan basit kurallarla yapılıyor.</footer>`;

  const grid = $('#grid'), sheet = $('#sheet'), dim = $('#dim'), input = $('#sp-q'), thread = $('#ak-thread');
  let AI = true, chain = Promise.resolve();
  const queue = (fn) => { chain = chain.then(fn).catch((e) => console.error(e)); return chain; };
  const div = (cls, html) => Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
  const scroll = () => { thread.scrollTop = thread.scrollHeight; };
  const price = (p) => (p.was ? `<s>${tl(p.was)}</s>${tl(p.price)}` : tl(p.price));

  function renderGrid(tab = 'all') {
    const list = P.filter((p) => tab === 'all' || p.cat === tab).sort((a, b) => b.stock - a.stock);
    $('#count').textContent = `${list.length} ürün`;
    grid.innerHTML = list.map((p, i) => `
      <a class="tile${p.stock ? '' : ' out'}" href="${p.url}" target="_blank" rel="noopener" style="--d:${Math.min(i, 12) * 30}ms">
        <div class="t-img"><img src="${img(p)}" alt="" loading="lazy">${p.stock ? '' : '<span class="t-out">Tükendi</span>'}</div>
        <small>${esc(p.type)}</small><b class="t-name">${esc(p.model)}</b>
        <span class="t-tags">${esc(tags(p).slice(0, 3).join(' · '))}</span>
        <span class="t-price">${price(p)}</span></a>`).join('');
  }

  // ---------- The set panel ----------
  function renderSet() {
    const slots = SLOTS.filter((s) => S.need[s] || S.cart[s]);
    const n = Object.keys(S.cart).length, sum = total(), list = Object.values(S.cart).reduce((a, p) => a + (p.was || p.price), 0);
    const row = (s) => {
      const p = S.cart[s];
      if (s === 'hava' && !needed('hava') && S.need.hava) return `<li class="slot done"><span class="s-img s-ok">✓</span><div><small>Davlumbaz</small><b>Ocakta entegre</b></div></li>`;
      if (!p) return `<li class="slot empty${S.step === s ? ' now' : ''}"><span class="s-img">+</span><div><small>${NAME[s]}</small><b>${S.step === s ? 'Şimdi seçiyoruz' : 'Henüz seçilmedi'}</b></div><button type="button" data-pick="${s}">Seç</button></li>`;
      return `<li class="slot"><a class="s-img" href="${p.url}" target="_blank" rel="noopener"><img src="${img(p)}" alt=""></a>
        <div><small>${NAME[s]} · ${COLS[p.col] || ''}</small><b>${esc(p.model)}</b><span>${price(p)}</span></div>
        <span class="s-act"><button type="button" data-pick="${s}">Değiştir</button><button type="button" data-del="${s}" aria-label="${NAME[s]} çıkar">×</button></span></li>`;
    };
    const over = S.budget && sum > S.budget;
    $('#set').innerHTML = `
      <h3>Ankastre setim <small>${n} / ${slots.filter((s) => s !== 'hava' || needed('hava')).length} parça</small></h3>
      <ol>${slots.map(row).join('')}</ol>
      ${!S.need.mikro ? '<button type="button" class="s-add" data-addslot="mikro">+ Mikrodalga ekle</button>' : ''}
      <div class="s-sum"><span>Toplam</span><b>${tl(sum)}</b></div>
      ${list > sum ? `<div class="s-row"><span>Liste fiyatına göre</span><span class="save">−${tl(list - sum)}</span></div>` : ''}
      ${S.budget ? `<div class="s-bud${over ? ' over' : ''}"><i style="width:${Math.min(100, (sum / S.budget) * 100)}%"></i></div>
        <div class="s-row"><span>Bütçe ${tl(S.budget)}</span><span class="${over ? 'bad' : 'save'}">${over ? `${tl(sum - S.budget)} fazla` : `${tl(S.budget - sum)} kaldı`}</span></div>` : ''}
      <button type="button" class="s-buy" data-buy ${n ? '' : 'disabled'}>Seti sepete ekle</button>
      <p class="s-note" id="s-note" hidden>Demo: ürünler Arçelik sepetine eklenmedi.</p>`;
    $('#badge').hidden = !n;
    $('#badge').textContent = n;
  }

  // ---------- Chat ----------
  function me(text) { thread.append(div('me', esc(text))); scroll(); }
  async function bot(fill) {
    const bb = div('bb', '<span class="dots"><i></i><i></i><i></i></span>');
    const row = div('bot', `<img src="${MARK}" alt="">`);
    row.append(bb); thread.append(row); scroll();
    await sleep(reduce ? 0 : 450);
    bb.innerHTML = '';
    await fill(bb);
    scroll();
  }
  async function say(bb, text) {
    const p = div('say', ''); bb.append(p);
    if (reduce) { p.textContent = text; return; }
    for (let i = 0; i <= text.length; i += 3) { p.textContent = text.slice(0, i); await sleep(10); }
    p.textContent = text;
  }
  const setQR = (list) => { $('#ak-qr').innerHTML = list.map((x) => `<button type="button" data-qr="${esc(x)}">${esc(x)}</button>`).join(''); };
  const closeCards = () => thread.querySelectorAll('.qcard [data-on], .pk [data-add], .sw [data-swap], [data-plan]').forEach((x) => { x.disabled = true; });

  function chips() {
    const c = [];
    if (S.col) c.push(['col', COLS[S.col]]);
    if (S.fuel) c.push(['fuel', { gaz: 'Gazlı ocak', ind: 'İndüksiyon', vitro: 'Vitroseramik' }[S.fuel]]);
    if (S.budget) c.push(['budget', `Toplam ≤ ${tl(S.budget)}`]);
    S.feat.forEach((k) => c.push(['feat:' + k, FEAT[k].l]));
    if (S.need.mikro) c.push(['mikro', '+ Mikrodalga']);
    return c;
  }
  function renderChips() {
    const c = chips();
    $('#ak-und').hidden = !c.length;
    $('#ak-chips').innerHTML = c.map(([k, l]) => `<button type="button" class="chip" data-off="${k}" aria-label="${esc(l)} kaldır">${esc(l)}<span aria-hidden="true">×</span></button>`).join('');
  }
  function removeChip(k) {
    if (k.startsWith('feat:')) S.feat = S.feat.filter((f) => f !== k.slice(5));
    else if (k === 'mikro') { S.need.mikro = false; delete S.cart.mikro; } else S[k] = null;
    renderChips(); renderSet();
  }

  function merge(m) {
    if (m.col) S.col = m.col === 'any' ? null : m.col;
    if (m.col === 'any') S.skip.push('col');
    if (m.fuel) S.fuel = m.fuel;
    if (m.budget) S.budget = m.budget;
    S.feat = [...new Set([...S.feat, ...m.feat])];
    Object.assign(S.need, m.need);
  }

  function reset() { S = fresh(); thread.innerHTML = ''; setQR([]); renderChips(); renderSet(); history.replaceState(null, '', location.pathname); }

  function greet() {
    queue(() => bot(async (bb) => {
      await say(bb, 'Merhaba! Ankastre setini birlikte kuralım: fırın, ocak ve davlumbazı birbirine ve bütçene uygun seçeceğim. Mutfağını ve aklındakini anlat ya da bir örnek seç.');
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const t = low(text), slot = slotIn(t), n = Object.keys(S.cart).length;
      if (/^(baştan|sıfırla|yeni set)/.test(t)) { reset(); await bot((bb) => say(bb, 'Baştan başlayalım. Nasıl bir set düşünüyorsun?')); return setQR(EXAMPLES.slice(0, 4)); }
      if (/^setin? özeti|^özet/.test(t)) return done();
      if (slot && /çıkar|kaldır|sil\b|istemiyorum/.test(t) && S.cart[slot]) {
        delete S.cart[slot]; S.need[slot] = false; renderSet();
        await bot((bb) => say(bb, `${NAME[slot]} setten çıktı. Yeni toplam ${tl(total())}.`));
        return next();
      }
      const m = read(text);
      const before = chips().map(([, l]) => l);
      const colChanged = m.col && m.col !== 'any' && m.col !== S.col;
      const fuelChanged = m.fuel && m.fuel !== S.fuel;
      merge(m);
      renderChips(); renderSet();
      const cheap = /pahalı|ucuz|uygun fiyat|daha uygun|indir|düşür|fazla|aşıyor|aştı|tasarruf|hesaplı|azalt|yüksek/.test(t);
      if (cheap && slot && !S.cart[slot]) return showPicks(slot, null, true);
      if (n && (cheap || (m.budget && total() > S.budget) || m.col === 'any')) return cut(m.budget || (S.budget && total() > S.budget ? S.budget : null), slot);
      if (!n && cheap && !m.budget) {
        S.budget = Math.round((S.budget || 90000) * 0.8 / 1000) * 1000;
        renderChips(); renderSet();
        await bot((bb) => say(bb, `Tamam, toplamı ${tl(S.budget)} civarında tutayım.`));
        return next();
      }
      if (slot && /değiştir|başka|farklı|diğer|göster/.test(t)) return showPicks(slot);
      if (m.need.mikro && !S.cart.mikro) return showPicks('mikro');
      if (n && colChanged && Object.values(S.cart).some((p) => p.col !== S.col)) return recolor();
      if (n && fuelChanged && S.cart.ocak && S.cart.ocak.fuel !== S.fuel) return showPicks('ocak', `Sepetteki ocak ${S.fuel === 'gaz' ? 'gazlı değil' : 'bu tipte değil'}; uygun olanlar:`);
      const miss = m.feat.map((k) => FEAT[k]).find((f) => S.cart[f.slot] && !f.ok(S.cart[f.slot]));
      if (miss) return showPicks(miss.slot, `Setteki ${NAME[miss.slot].toLocaleLowerCase('tr-TR')} için “${miss.l}” yok. Buna uyanlar:`);
      const got = chips().filter(([, l]) => !before.includes(l)).map(([, l]) => l);
      if (got.length && S.current && !S.skip.includes(S.current)) S.skip.push(S.current);
      if (got.length) await bot((bb) => say(bb, `Anladım: ${got.join(', ')}.`));
      else if (thread.querySelector('.qcard') && !n) {
        await bot((bb) => say(bb, 'Bunu tam anlayamadım. Renk (siyah, beyaz, gri cam, inoks), doğalgaz olup olmadığı ya da toplam bütçe yazabilirsin; örneğin “90 bin altı”.'));
        return;
      }
      await next();
    });
  }

  // What's still unknown first (at most three short questions), then the set one part at a time.
  async function next() {
    closeCards();
    const q = QS.find((x) => (!x.on || x.on()) && !S.skip.includes(x.key) && S[x.key] == null);
    if (q && S.asked < 3 && !Object.keys(S.cart).length) { S.asked++; S.current = q.key; return ask(q); }
    S.current = null;
    const slot = SLOTS.find((s) => needed(s) && !S.cart[s]);
    return slot ? showPicks(slot) : done();
  }

  async function ask(q) {
    await bot(async (bb) => {
      if (S.asked === 1) await say(bb, 'Birbirine uyan bir set için önce birkaç şey soracağım:');
      const c = div('qcard', `<div class="q-prog">Soru ${S.asked}</div><h3>${esc(q.title)}</h3>
        <div class="q-ans">${q.answers.map(([l, k]) => `<button type="button" data-on="${k}">${esc(l)}</button>`).join('')}</div>
        <small>ya da aşağıya kendi cevabını yaz</small>`);
      bb.append(c);
    });
    setQR(['Bu soruyu atla', 'Direkt önerileri göster', 'Baştan başla']);
  }
  function answer(b) {
    const [k, v] = b.dataset.on.split(':');
    b.closest('.qcard').querySelectorAll('[data-on]').forEach((x) => { x.disabled = true; });
    b.classList.add('on');
    if (k === 'skip') S.skip.push(v); else S[k] = k === 'budget' ? +v : v;
    renderChips(); renderSet();
    queue(async () => { me(b.textContent); await next(); });
  }

  function stepText(slot, r) {
    const idx = SLOTS.filter(needed).indexOf(slot) + 1, of = SLOTS.filter(needed).length;
    const parts = [];
    if (S.col) parts.push(COLS[S.col].toLocaleLowerCase('tr-TR'));
    if (slot === 'ocak' && S.fuel) parts.push({ gaz: 'gazlı', ind: 'indüksiyonlu', vitro: 'vitroseramik' }[S.fuel]);
    S.feat.filter((k) => FEAT[k].slot === slot).forEach((k) => parts.push(FEAT[k].l.toLocaleLowerCase('tr-TR')));
    let s = `${idx}/${of} · ${NAME[slot]}${parts.length ? ` (${parts.join(', ')})` : ''}.`;
    if (slot === 'hava' && S.cart.ocak) s += ` Ocağın ${S.cart.ocak.width} cm, bu yüzden ${hoodMin(S.cart.ocak)} cm ve üstü davlumbazlara baktım.`;
    if (slot === 'ocak' && S.cart.hava) s += ` ${S.cart.hava.width} cm davlumbazına uyanlar.`;
    if (r.relaxed) s += ` Bu renkte stokta ${NAME[slot].toLocaleLowerCase('tr-TR')} yok; en yakınları:`;
    else if (r.tight) s += ` Kalan bütçe (${tl(Math.max(0, r.rest))}) bunun için dar; en uygunları:`;
    else if (r.share) s += ` Kalan ${tl(r.rest)} bütçeden buna yaklaşık ${tl(Math.round(r.share / 500) * 500)} ayırdım.`;
    return s;
  }

  async function showPicks(slot, intro, cheapFirst) {
    closeCards();
    S.step = slot; S.need[slot] = true; renderSet();
    const r = rank(slot), swap = !!S.cart[slot];
    const picks = cheapFirst ? [...r.list].sort((a, b) => a.p.price - b.p.price).slice(0, 3).map((x) => [x, 'Daha uygun']) : choose(r.list);
    await bot(async (bb) => {
      await say(bb, intro || (cheapFirst ? `Stokta, setine uyan en uygun ${NAME[slot].toLocaleLowerCase('tr-TR')} seçenekleri:` : stepText(slot, r)));
      if (!picks.length) return say(bb, `Şu an buna uyan, stokta ${NAME[slot].toLocaleLowerCase('tr-TR')} bulamadım. Bir tercihi kaldırırsan tekrar bakarım.`);
      bb.insertAdjacentHTML('beforeend', `<div class="pks">${picks.map(([x, role]) => {
        const d = swap && S.cart[slot].id !== x.p.id ? x.p.price - S.cart[slot].price : null;
        return `<div class="pk"><span class="pk-role${role === 'Önerim' ? ' best' : ''}">${role === 'Önerim' ? SPARK : ''}${role}</span>
          <a class="pk-img" href="${x.p.url}" target="_blank" rel="noopener"><img src="${img(x.p)}" alt=""></a>
          <small>${esc(x.p.type)}</small><b>${esc(x.p.model)}</b>
          <span class="pk-tags">${esc(tags(x.p).slice(0, 4).join(' · '))}</span>
          ${x.why.length ? `<span class="pk-why">${SPARK}${esc(x.why.slice(0, 3).join(' · '))}</span>` : ''}
          <span class="pk-price">${price(x.p)}${d != null ? ` <em class="${d < 0 ? 'save' : 'bad'}">${d < 0 ? '−' : '+'}${tl(Math.abs(d))}</em>` : ''}</span>
          <button type="button" data-add="${slot}:${x.p.id}" ${swap && S.cart[slot].id === x.p.id ? 'disabled' : ''}>${swap ? (S.cart[slot].id === x.p.id ? 'Sette' : 'Bununla değiştir') : 'Sete ekle'}</button></div>`;
      }).join('')}</div>`);
    });
    setQR([`Daha uygun ${NAME[slot].toLocaleLowerCase('tr-TR')}`, `Başka ${NAME[slot].toLocaleLowerCase('tr-TR')} göster`, 'Baştan başla']);
  }

  async function add(slot, id, btn) {
    const p = P.find((x) => x.id === id), old = S.cart[slot];
    closeCards();
    btn.classList.add('on');
    me(old ? `${old.model} yerine ${p.model}` : `${p.model} sete eklensin`);
    S.cart[slot] = p; S.step = null;
    let note = '';
    if (slot === 'ocak' && p.hood) note = ' Bu ocağın davlumbazı içinde; ayrıca davlumbaz gerekmiyor.';
    if (slot === 'ocak' && S.cart.hava && S.cart.hava.width < hoodMin(p)) { note = ` ${p.width} cm ocak ${hoodMin(p)} cm davlumbaz ister; davlumbazı yeniden seçelim.`; delete S.cart.hava; }
    if (slot === 'ocak' && p.hood && S.cart.hava) delete S.cart.hava;
    renderSet();
    await bot((bb) => say(bb, `${old ? `Değiştirdim; fark ${p.price < old.price ? '−' : '+'}${tl(Math.abs(p.price - old.price))}.` : `${p.model} setinde.`} Toplam ${tl(total())}.${note}`));
    await next();
  }

  async function done() {
    closeCards();
    S.step = null; renderSet();
    const sum = total(), list = Object.values(S.cart).reduce((a, p) => a + (p.was || p.price), 0);
    await bot((bb) => say(bb, `Setin hazır: ${Object.values(S.cart).map((p) => p.model).join(' + ')}. Toplam ${tl(sum)}${list > sum ? `; liste fiyatına göre ${tl(list - sum)} indirimli` : ''}.`
      + (S.budget && sum > S.budget ? ` Bütçeni ${tl(sum - S.budget)} aşıyor; istersen ucuzlatayım.` : ' Değiştirmek istediğin bir parça olursa söyle.')));
    setQR(['Toplam çok fazla, ucuzlatalım', S.need.mikro ? 'Fırını değiştir' : 'Mikrodalga da ekle', 'Davlumbaz sessiz olsun', 'Baştan başla']);
  }

  // ---------- Cheaper: swaps that keep the set together ----------
  const swapRow = (slot, to) => {
    const from = S.cart[slot];
    return `<div class="sw"><img src="${img(to)}" alt=""><div><small>${NAME[slot]}: ${esc(from.model)} → </small><b>${esc(to.model)}</b><span>${esc(diff(from, to))}</span></div>
      <em class="save">−${tl(from.price - to.price)}</em><button type="button" data-swap="${slot}:${to.id}">Değiştir</button></div>`;
  };
  const planBox = (plan, t, note) => `<div class="plan"><div><b>${Object.entries(plan).map(([s, p]) => `${NAME[s]} → ${esc(p.model)}`).join(', ')}</b>
    <span>Yeni toplam ${tl(t)}${note ? ` · ${note}` : ''}</span></div><button type="button" data-plan>${Object.keys(plan).length > 1 ? 'Hepsini uygula' : 'Uygula'}</button></div>`;

  async function cut(target, focus) {
    closeCards();
    const now = total();
    const order = [focus, 'firin', 'ocak', 'hava', 'mikro'].filter((s, i, a) => s && a.indexOf(s) === i && S.cart[s]);
    const first = order[0], alts = cheaper(first);
    const firstPicks = [alts[0], [...alts].sort((a, b) => a.price - b.price)[0]].filter((p, i, a) => p && a.indexOf(p) === i);
    const rest = order.slice(1).map((s) => [s, cheaper(s)[0]]).filter(([, p]) => p).sort((a, b) => (S.cart[b[0]].price - b[1].price) - (S.cart[a[0]].price - a[1].price));
    const { plan, t } = target && now > target ? planFor(target) : { plan: null };
    S.plan = plan;
    await bot(async (bb) => {
      await say(bb, target ? (now <= target ? `Setin ${tl(now)}; zaten ${tl(target)} bütçenin içinde. Yine de tasarruf seçenekleri:` : `Setin ${tl(now)}, hedefin ${tl(target)}: ${tl(now - target)} indirmemiz lazım.`)
        : `Setin şu an ${tl(now)}. ${ABL[first]} başlayalım:`);
      if (firstPicks.length) {
        if (target) await say(bb, `${ABL[first]} başlayalım:`);
        bb.insertAdjacentHTML('beforeend', firstPicks.map((p) => swapRow(first, p)).join(''));
      } else {
        const oos = soldOut(first);
        await say(bb, `${target ? '' : 'Ama '}aynı renkte, stokta ${tl(S.cart[first].price)}'den daha uygun ${NAME[first].toLocaleLowerCase('tr-TR')} yok; ${S.cart[first].model} zaten en uygunu.${oos ? ` (${oos.model} ${tl(oos.price)} ama şu an stokta değil.)` : ''}`);
      }
      if (rest.length) {
        await say(bb, firstPicks.length ? 'Diğer parçalarda da tasarruf var:' : 'Tasarrufu diğer parçalardan yapabiliriz:');
        bb.insertAdjacentHTML('beforeend', rest.map(([s, p]) => swapRow(s, p)).join(''));
      }
      if (plan && Object.keys(plan).length) {
        await say(bb, t <= target ? `${tl(target)} altına inmek için önerim:` : `Stokta, aynı renkte en uygun kombinasyon bile ${tl(t)}; bütçeye en yakın hâli:`);
        bb.insertAdjacentHTML('beforeend', planBox(plan, t, t <= target ? 'bütçende' : `${tl(t - target)} fazla`));
      }
      if (!firstPicks.length && !rest.length) await say(bb, 'Bu renkte stokta daha uygun parça kalmadı. Renk tercihini kaldırırsan daha uygun seçenekler açılır.');
    });
    setQR(['Renk fark etmez', 'Setin özeti', 'Baştan başla']);
  }

  async function swap(slot, id) {
    const p = P.find((x) => x.id === id), old = S.cart[slot];
    closeCards();
    me(`${NAME[slot]}: ${p.model} olsun`);
    S.cart[slot] = p; renderSet();
    await bot((bb) => say(bb, `${NAME[slot]} artık ${p.model}. Yeni toplam ${tl(total())} (${tl(Math.abs(old.price - p.price))} ${p.price <= old.price ? 'daha az' : 'daha fazla'}).${S.budget && total() > S.budget ? ` Bütçeye ${tl(total() - S.budget)} kaldı; daha indirelim mi?` : ''}`));
    setQR(S.budget && total() > S.budget ? ['Daha da ucuzlat', 'Setin özeti', 'Baştan başla'] : ['Daha da ucuzlat', 'Setin özeti', 'Mikrodalga da ekle']);
  }
  async function applyPlan() {
    const plan = S.plan; if (!plan) return;
    closeCards();
    me('Planı uygula');
    const old = total();
    Object.assign(S.cart, plan); S.plan = null; renderSet();
    await bot((bb) => say(bb, `Uyguladım: ${Object.entries(plan).map(([s, p]) => `${NAME[s].toLocaleLowerCase('tr-TR')} ${p.model}`).join(', ')}. Yeni toplam ${tl(total())} (${tl(Math.abs(old - total()))} ${total() <= old ? 'daha az' : 'daha fazla'}).`));
    setQR(['Setin özeti', 'Mikrodalga da ekle', 'Baştan başla']);
  }

  // A new colour with a set already started: the best match in that colour for each part, one click each or all at once.
  async function recolor() {
    closeCards();
    const plan = {};
    SLOTS.filter((s) => S.cart[s] && S.cart[s].col !== S.col).forEach((s) => {
      const keep = S.cart[s]; delete S.cart[s];
      const best = rank(s).list.find((x) => x.p.col === S.col);
      S.cart[s] = keep;
      if (best) plan[s] = best.p;
    });
    S.plan = plan;
    const t = total() + Object.entries(plan).reduce((a, [s, p]) => a + p.price - S.cart[s].price, 0);
    await bot(async (bb) => {
      if (!Object.keys(plan).length) return say(bb, `Setteki parçaların ${COLS[S.col].toLocaleLowerCase('tr-TR')} karşılığı stokta yok.`);
      await say(bb, `Seti ${COLS[S.col].toLocaleLowerCase('tr-TR')} yapalım. Her parçanın bu renkteki en yakın karşılığı:`);
      bb.insertAdjacentHTML('beforeend', Object.entries(plan).map(([s, p]) => {
        const from = S.cart[s], d = p.price - from.price;
        return `<div class="sw"><img src="${img(p)}" alt=""><div><small>${NAME[s]}: ${esc(from.model)} → </small><b>${esc(p.model)}</b><span>${esc(diff(from, p))}</span></div>
          <em class="${d <= 0 ? 'save' : 'bad'}">${d <= 0 ? '−' : '+'}${tl(Math.abs(d))}</em><button type="button" data-swap="${s}:${p.id}">Değiştir</button></div>`;
      }).join('') + planBox(plan, t));
    });
  }

  // ---------- Search sheet ----------
  function view() {
    $('#ak').hidden = !AI;
    $('#classic').hidden = AI;
    input.placeholder = AI ? 'Arçelik\'e sor: “siyah bir ankastre set, doğalgaz var, 90 bin altı”' : 'Ara';
  }
  function open(q) {
    sheet.hidden = dim.hidden = false;
    view();
    if (!AI) return input.focus();
    if (q) handle(q);
    else if (!thread.children.length) greet();
    setTimeout(() => $('#ak-input').focus({ preventScroll: true }), 50);
  }
  const close = () => { sheet.hidden = dim.hidden = true; };

  $('#open-search').onclick = () => open();
  $('#ask').onclick = () => open();
  $('#cart-btn').onclick = () => open();
  $('#sp-close').onclick = close;
  dim.onclick = close;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $('#sp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim(); input.value = '';
    if (!AI) {
      close();
      const w = low(v).split(/\s+/).filter(Boolean), res = P.filter((p) => w.every((x) => low(`${p.model} ${p.type} ${COLS[p.col] || ''}`).includes(x)));
      $('#count').textContent = `“${v}” için ${res.length} sonuç`;
      grid.innerHTML = res.length ? '' : '<p class="empty">Sonuç yok. AI\'yi açıp ne aradığını kendi cümlelerinle anlat.</p>';
      if (res.length) { renderGrid('all'); grid.querySelectorAll('.tile').forEach((a) => { if (!res.some((p) => p.url === a.href)) a.remove(); }); }
      return;
    }
    if (v) open(v);
  });
  $('#ak-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const i = $('#ak-input'), v = i.value.trim();
    if (v) { i.value = ''; handle(v); }
  });
  $('#ai-pill').onclick = (e) => {
    AI = !AI;
    e.currentTarget.classList.toggle('on', AI);
    e.currentTarget.setAttribute('aria-pressed', AI);
    open();
  };
  $('#tabs').onclick = (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    $('#tabs .on').classList.remove('on'); b.classList.add('on');
    renderGrid(b.dataset.tab);
  };
  $('#ak').addEventListener('click', (e) => {
    const t = (s) => e.target.closest(s);
    let b;
    if ((b = t('[data-off]'))) return removeChip(b.dataset.off);
    if ((b = t('[data-on]'))) return answer(b);
    if ((b = t('[data-add]'))) { const [s, id] = b.dataset.add.split(':'); return queue(() => add(s, id, b)); }
    if ((b = t('[data-swap]'))) { const [s, id] = b.dataset.swap.split(':'); return queue(() => swap(s, id)); }
    if (t('[data-plan]')) return queue(applyPlan);
    if ((b = t('[data-pick]'))) { const s = b.dataset.pick; return queue(async () => { me(S.cart[s] ? `${NAME[s]} değişsin` : `${NAME[s]} seçelim`); await showPicks(s); }); }
    if ((b = t('[data-addslot]'))) return handle('Mikrodalga da ekle');
    if ((b = t('[data-del]'))) {
      const s = b.dataset.del; delete S.cart[s]; renderSet();
      return queue(() => bot((bb) => say(bb, `${NAME[s]} setten çıktı. Yeni toplam ${tl(total())}. İstersen başka bir ${NAME[s].toLocaleLowerCase('tr-TR')} seçelim.`)));
    }
    if (t('[data-buy]')) { $('#s-note').hidden = false; return; }
    if ((b = t('[data-qr]'))) {
      const v = b.dataset.qr;
      if (v === 'Bu soruyu atla') { if (S.current) S.skip.push(S.current); return queue(async () => { me(v); await next(); }); }
      if (v === 'Direkt önerileri göster') { S.asked = 3; return queue(async () => { me(v); await next(); }); }
      return handle(v);
    }
    if (t('[data-classic]')) { close(); renderGrid(); }
  });

  window.__as = { P, read, rank, choose, cheaper, planFor, fits, needed, hoodMin, state: () => S, setState: (x) => { S = Object.assign(fresh(), x); } };
  renderGrid();
  renderSet();
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) { open(q0); history.replaceState(null, '', location.pathname); }
})();
