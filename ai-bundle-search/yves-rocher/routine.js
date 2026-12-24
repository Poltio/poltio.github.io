/* The routine builder's reasoning, kept pure so tools/check.js can run it in Node.
   Three routines (cilt, saç, koku) share one cart. Each routine is a list of steps (slots); every step is ranked against
   what the shopper said and what is already in the routine, the way a store adviser builds it:
   cilt: the feed's routine codes (R01…R10), skin-type fit and the same series; saç: the feed's need labels and the same line;
   koku: note family and intensity, then body products that layer with the perfume.
   read() stands in for the LLM intent layer, rank() for the recommendation algorithm. */
(function (root) {
  const C = root.CATALOG, B = root.Brain;
  const low = C.low, fold = C.fold;
  const nm = p => low(p.name);

  // One card per product: sizes and shades of the same product (same brand and name) collapse to the cheapest.
  // The cheaper size keeps the other's enrichment (the 50 ml rows often lack ana_nota and the routine fields).
  const uniq = list => {
    const m = new Map();
    list.forEach(p => {
      const k = low(p.name).replace(/\s*-\s*/g, '-').replace(/\s+/g, ' '), o = m.get(k);
      m.set(k, !o ? p : p.sale < o.sale ? { ...o, ...p } : { ...p, ...o });
    });
    return [...m.values()];
  };
  const ALL = uniq(C.products.filter(p => !/refill|yedek|seyahat|set\b|seti\b|kutusu|askısı/.test(nm(p))));
  // Skin care the routine mapping covers; unmapped SKUs (no concern tags) stay out, as in the store-front AI picks.
  const SKIN = ALL.filter(p => p.custom_label_0 === 'CİLT BAKIMI' && p.concern_tags);
  const HAIR = ALL.filter(p => p.custom_label_0 === 'SAÇ' && !/saç ve vücut|kuru şampuan/.test(nm(p)));
  const MALE = p => /erkek/.test(nm(p)) || /ERKEK/.test(p.custom_label_1 || '') || /HOGGAR|AMBRE NOIR|BOIS DE SAUGE/.test(p.brand || '') || /granit bleu/.test(nm(p));
  const PERF = ALL.filter(p => p.ana_nota && /\bedp\b|\bedt\b|\bef\b/.test(nm(p)) && !/şampuan|duş/.test(nm(p)));

  /* ---------- Steps ---------- */
  const has = rx => p => rx.test(nm(p));
  const SLOTS = {
    temiz: { track: 'cilt', n: 'Temizleyici', pool: SKIN.filter(has(/yüz yıkama|temizle|micellar/)) },
    tonik: { track: 'cilt', n: 'Tonik', pool: SKIN.filter(has(/tonik|losyon/)) },
    serum: { track: 'cilt', n: 'Serum', pool: SKIN.filter(p => /serum|bakım yağı/.test(nm(p)) && !/spf/.test(nm(p))) },
    goz: { track: 'cilt', n: 'Göz kremi', pool: SKIN.filter(has(/göz kremi/)) },
    nem: { track: 'cilt', n: 'Nemlendirici', pool: SKIN.filter(p => /krem/.test(nm(p)) && !/göz|bb krem|spf|güneş|maske/.test(nm(p))) },
    spf: { track: 'cilt', n: 'Güneş koruma', pool: SKIN.filter(p => /spf|güneş/.test(nm(p)) && !/bb krem/.test(nm(p))) }, // BB shades need a colour pick
    maske: { track: 'cilt', n: 'Maske', pool: SKIN.filter(p => /maske|peeling/.test(nm(p)) && !/yüz yıkama|temizleyici/.test(nm(p))) },
    sampuan: { track: 'sac', n: 'Şampuan', pool: HAIR.filter(has(/şampuan/)) },
    krem: { track: 'sac', n: 'Saç kremi', pool: HAIR.filter(has(/saç kremi/)) },
    smaske: { track: 'sac', n: 'Saç maskesi', pool: HAIR.filter(has(/maske/)) },
    bakim: { track: 'sac', n: 'Saç bakımı', pool: HAIR.filter(p => /serum|yağı|losyon|kür|likit|bakım kremi|sprey|sirke/.test(nm(p)) && !/maske|şampuan|saç kremi/.test(nm(p))) },
    parfum: { track: 'koku', n: 'Parfüm', pool: PERF },
    dus: { track: 'koku', n: 'Duş jeli', pool: ALL.filter(has(/duş jeli|saç ve vücut şampuanı/)) },
    losyon: { track: 'koku', n: 'Vücut losyonu', pool: ALL.filter(p => /vücut losyonu|vücut sütü/.test(nm(p)) && !/güneş|spf|centella/.test(nm(p)) && p.main_fragrance !== 'Kokusuz') },
    sprey: { track: 'koku', n: 'Saç ve vücut spreyi', pool: ALL.filter(has(/saç ve vücut spreyi/)) },
    parfum2: { track: 'koku', n: 'Katman parfümü', pool: PERF },
  };

  /* pick: the order steps are chosen in (the anchor first); use: the order they are applied in (the panel). */
  const TRACKS = {
    cilt: { n: 'Cilt bakımı', title: 'Cilt bakım rutini', pick: ['temiz', 'nem', 'serum', 'maske', 'tonik', 'goz', 'spf'], use: ['temiz', 'tonik', 'serum', 'goz', 'nem', 'spf', 'maske'],
      level: { pratik: ['temiz', 'nem'], tam: ['temiz', 'nem', 'serum'], haftalik: ['temiz', 'nem', 'serum', 'maske'] }, def: 'haftalik', extras: ['tonik', 'goz', 'spf'] },
    sac: { n: 'Saç bakımı', title: 'Saç bakım rutini', pick: ['sampuan', 'krem', 'smaske', 'bakim'], use: ['sampuan', 'krem', 'smaske', 'bakim'],
      level: { basic: ['sampuan', 'krem'], medium: ['sampuan', 'krem', 'smaske'], advanced: ['sampuan', 'krem', 'smaske', 'bakim'] }, def: 'medium', extras: ['smaske', 'bakim'] },
    koku: { n: 'Koku', title: 'Koku katmanlama', pick: ['parfum', 'dus', 'losyon', 'parfum2', 'sprey'], use: ['dus', 'losyon', 'parfum', 'parfum2', 'sprey'],
      level: { kadin: ['parfum', 'dus', 'losyon'], erkek: ['parfum', 'dus'] }, def: 'kadin', extras: ['parfum2', 'sprey', 'losyon'] },
  };

  /* ---------- What the shopper says, in each routine's terms ---------- */
  const SKIN_R = { kuru: ['R03'], yagli: ['R01'], karma: ['R01', 'R02'], normal: ['R03', 'R10'], hassas: ['R04'] };
  const CONCERN_R = { yag: ['R01', 'R02'], nem: ['R03'], hassas: ['R04'], isilti: ['R06'], leke: ['R05'], yas: ['R08', 'R07'], temel: ['R10'] };
  const SKIN_FIT = { kuru: /kuru/, yagli: /yağlı|akne/, karma: /karma|yağlı/, normal: /normal|tüm ciltler/, hassas: /hassas/ };
  const SKIN_L = { kuru: 'Kuru', yagli: 'Yağlı', karma: 'Karma', normal: 'Normal', hassas: 'Hassas' };
  const HAIR_T = { yagli: ['arındırma'], kuru: ['onarım', 'parlaklık'], boyali: ['renk koruma'], ince: ['hacim'], kalin: ['onarım', 'kolay tarama'], kivircik: ['bukle belirginleştirici'], normal: ['kolay tarama', 'parlaklık'] };
  const HAIR_C = { dokulme: ['dökülme karşıtı'], yipranma: ['onarım', 'bakım'], kepek: ['kepek önleyici'], yaglanma: ['arındırma'], cansiz: ['parlaklık'], kuruluk: ['onarım'] };
  const HAIR_L = { yagli: 'Yağlı saç', kuru: 'Kuru saç', boyali: 'Boyalı saç', ince: 'İnce telli', kalin: 'Kalın telli', kivircik: 'Kıvırcık / dalgalı', normal: 'Normal saç',
    dokulme: 'Dökülme', yipranma: 'Yıpranma', kepek: 'Kepek', yaglanma: 'Yağlanma', cansiz: 'Cansız saç', kuruluk: 'Kuruluk' };
  // A line is a product family that is meant to be used together (shampoo + conditioner + mask of the same range).
  const LINES = [/keratin/, /güçlendirici|dökülme/, /renk koruyucu|turunculaşma|couleur/, /arındırıcı/, /besleyici prebiyotik|kamelina|besleyici\/şekillendirici/, /hacim|kinoa/, /bukle/, /kolay (saç )?tarama/, /yatıştırıcı|kepe/, /katı şampuan/, /frambuaz/, /monoi/];
  const lineOf = p => LINES.findIndex(rx => rx.test(nm(p)));
  const FAM_L = { ciceksi: 'Çiçeksi', oryantal: 'Oryantal', odunsu: 'Odunsu', ferah: 'Ferah' };
  const INT = { hafif: [1, 2], orta: [2, 3], yogun: [3, 4] };
  const INT_L = { hafif: 'Hafif koku', orta: 'Fark edilsin', yogun: 'Yoğun koku' };

  /* Layering. Yves Rocher has a layering rule set that we have not received yet; until then a body product layers with a
     perfume of the same series first, then by note family (weights below), and a second perfume goes on top when it is
     lighter and its family suits the first. Swap these two tables for theirs. */
  const BODY_FAM = [['ciceksi', /çiçek|gül|papatya|evidence|ylang/], ['egzotik', /vanilya|egzotik|monoi/], ['tropikal', /mango|hindistan|tropik/], ['meyvemsi', /frambuaz|mersini|meyve|armut/],
    ['tatli', /tatlı|ballı/], ['ferah', /okyanus|zeytin|turunç|ferah|fresh/], ['odunsu', /kahve|kestane|odun|hoggar|ambre noir|bois de sauge/]];
  const BODY_L = { ciceksi: 'çiçeksi', egzotik: 'vanilyalı', tropikal: 'tropikal', meyvemsi: 'meyvemsi', tatli: 'tatlı', ferah: 'ferah', odunsu: 'odunsu' };
  const LAYER = { ciceksi: { ciceksi: 3, meyvemsi: 2, tatli: 2, egzotik: 1 }, ferah: { ferah: 3, tropikal: 2, ciceksi: 1 }, odunsu: { odunsu: 3, egzotik: 2, ferah: 1 }, oryantal: { egzotik: 3, tatli: 2, odunsu: 2 } };
  const ON_TOP = { ciceksi: ['ferah', 'ciceksi'], ferah: ['ciceksi', 'odunsu'], odunsu: ['ferah', 'oryantal'], oryantal: ['ciceksi', 'odunsu'] };
  const pfam = p => { const f = fold(String(p.ana_nota || '').split(/[ ,]/)[0]); return FAM_L[f] ? f : null; };
  const bfams = p => { const t = low([p.name, p.brand, p.main_fragrance, p.fragrance, p.koku_detay].join(' ')); return BODY_FAM.filter(([, rx]) => rx.test(t)).map(([k]) => k); };
  // Eaux Fraîches are named after a mood ("Enerjik"), not a range: no series of their own.
  const series = p => (/EAUX FRAICHES/.test(p.brand || '') ? '' : p.brand && !/PLEINES NATURES|null/.test(p.brand) ? p.brand : p.name.replace(/\s*(EDP|EDT|EF)\b.*$/i, ''));
  const sameSeries = (perf, p) => { const s = low(series(perf)); return s.length > 3 && low(`${p.name} ${p.brand || ''}`).includes(s); };
  const level = p => +p.yogunluk || (/\bef\b/.test(nm(p)) ? 1 : 3);

  /* ---------- State ---------- */
  const fresh = () => ({ track: null, prof: { cilt: {}, sac: {}, koku: {} }, cart: {}, extra: [], drop: [], budget: null, asked: { cilt: 0, sac: 0, koku: 0 }, skip: [], done: [] });
  const total = (cart, but) => Object.entries(cart).reduce((a, [s, p]) => a + (s === but ? 0 : p.sale), 0);
  function needed(S, t) {
    const T = TRACKS[t], pr = S.prof[t];
    const base = T.level[t === 'koku' ? pr.gender || T.def : pr.level || T.def];
    return T.pick.filter(s => (base.includes(s) || S.extra.includes(s) || S.cart[s]) && !S.drop.includes(s));
  }
  const open = (S, t) => needed(S, t).filter(s => !S.cart[s]);
  // A budget belongs to the routine it was said for ("siyah noktalar için rutin, 2.500 TL altı"); it doesn't squeeze the others.
  const spend = (S, cart = S.cart, but) => Object.entries(cart).reduce((a, [s, p]) => a + (s === but || (S.budgetFor && SLOTS[s].track !== S.budgetFor) ? 0 : p.sale), 0);

  /* ---------- Ranking ---------- */
  function codeW(pr) {
    const w = {};
    const put = (cs, v) => (cs || []).forEach(c => { w[c] = Math.max(w[c] || 0, v); });
    put(SKIN_R[pr.skin], 2);
    put(CONCERN_R[pr.concern], 3);
    if (pr.pore) put(['R02'], 3.5);
    if (pr.age >= 45) put(['R09', 'R08'], pr.concern === 'yas' ? 3 : 1.5);
    else if (pr.age >= 35) put(['R05', 'R07'], 1);
    else if (pr.age && pr.age < 25 && !pr.concern) put(['R10', 'R03'], 1);
    return w;
  }
  function scoreCilt(p, S) {
    const pr = S.prof.cilt, w = codeW(pr), why = [];
    let sc = 0;
    const pc = p.primary_routine_code, sec = String(p.secondary_routine_codes || '').split(/,\s*/).filter(Boolean);
    if (w[pc]) { sc += w[pc]; why.push(C.ROUTINES[pc]); } else {
      const s2 = sec.filter(c => w[c]).sort((a, b) => w[b] - w[a]);
      if (s2.length) { sc += w[s2[0]] * 0.5; why.push(`${C.ROUTINES[s2[0]]} ile uyumlu`); }
    }
    const fit = low(p.skin_type_fit || '');
    if (pr.skin && SKIN_FIT[pr.skin].test(fit)) { sc += 1; why.push(`${SKIN_L[pr.skin]} ciltlere uygun`); }
    if (pr.skin === 'kuru' && /yağlı/.test(fit)) sc -= 2;
    if ((pr.skin === 'yagli' || pr.skin === 'karma') && /kuru/.test(fit)) sc -= 2;
    if (pr.skin === 'hassas' && /aha|asit|peeling/.test(nm(p))) sc -= 1.5;
    const brands = Object.entries(S.cart).filter(([s, x]) => SLOTS[s].track === 'cilt' && x !== p).map(([, x]) => x.brand);
    if (p.brand && brands.includes(p.brand)) { sc += 1.5; why.push(`Rutindeki ${p.brand} serisinden`); }
    return { sc, why, match: !!w[pc] };
  }
  function scoreSac(p, S) {
    const pr = S.prof.sac, why = [];
    let sc = 0;
    const tg = String(p.label3_product_target || '').split(/,\s*/).map(low);
    const hit = (list, v, l) => { if ((list || []).some(x => tg.includes(x))) { sc += v; why.push(l); return true; } return false; };
    const m1 = hit(HAIR_C[pr.concern], 3, `${HAIR_L[pr.concern]} için`);
    // Coloured, curly and fine hair each have their own line; that outranks the concern.
    const m2 = hit(HAIR_T[pr.type], /boyali|kivircik|ince/.test(pr.type) ? 3.5 : 2, `${HAIR_L[pr.type]} için`);
    const ln = lineOf(p);
    const lines = Object.entries(S.cart).filter(([s, x]) => SLOTS[s].track === 'sac' && x !== p).map(([, x]) => lineOf(x));
    if (ln >= 0 && lines.includes(ln)) { sc += 2.5; why.push('Rutindeki şampuanla aynı seri'); }
    if (pr.level === 'basic' && p.label4_product_step === 'Advanced') sc -= 0.5;
    return { sc, why, match: m1 || m2 };
  }
  function scoreKoku(p, S, slot) {
    const pr = S.prof.koku, why = [], base = S.cart.parfum;
    let sc = 0, match = false;
    if (slot === 'parfum') {
      const f = pfam(p);
      if (pr.fam && f === pr.fam) { sc += 4; why.push(`${FAM_L[f]} nota`); match = true; }
      if (pr.intensity) { const [a, b] = INT[pr.intensity], l = level(p); if (l >= a && l <= b) { sc += 2; why.push(INT_L[pr.intensity]); } else sc -= 1; }
      // A perfume with its own shower gel, lotion or spray layers best; YR sells these as layering sets.
      const kin = ['dus', 'losyon', 'sprey'].filter(s => SLOTS[s].pool.some(x => sameSeries(p, x)));
      if (kin.length) { sc += kin.length * 0.6; why.push(`${kin.map(s => SLOTS[s].n.toLocaleLowerCase('tr-TR')).join(', ')} ile katmanlanır`); }
      if (p.koku_detay) why.push(p.koku_detay.split(',')[0].trim());
      return { sc, why, match: match || !pr.fam };
    }
    if (slot === 'parfum2') {
      if (!base) return { sc: -9, why, match };
      const ok = (ON_TOP[pfam(base)] || []).includes(pfam(p)), lighter = level(p) < level(base);
      if (ok) { sc += 3; why.push(`${FAM_L[pfam(base)]} + ${low(FAM_L[pfam(p)])}: uyumlu ikili`); match = true; }
      if (lighter) { sc += 2; why.push('Daha hafif: üstüne sıkılır'); } else sc -= 2;
      return { sc, why, match };
    }
    const fam = base ? pfam(base) : pr.fam;
    if (base && sameSeries(base, p)) { sc += 5; why.push(`${series(base)} ile aynı koku serisi`); match = true; }
    const fs = bfams(p), wt = LAYER[fam] || {};
    const best = fs.filter(f => wt[f]).sort((a, b) => wt[b] - wt[a])[0];
    if (best) { sc += wt[best]; why.push(`${FAM_L[fam]} parfümle ${BODY_L[best]} katman`); match = true; }
    if (MALE(p) && !(base && sameSeries(base, p))) sc -= 1;
    return { sc, why, match };
  }
  const score = (p, S, slot) => ({ cilt: scoreCilt, sac: scoreSac, koku: scoreKoku }[SLOTS[slot].track](p, S, slot));

  function fits(p, slot, S) {
    if (!SLOTS[slot].pool.includes(p)) return false;
    if (Object.entries(S.cart).some(([s, x]) => s !== slot && x.id === p.id)) return false;
    if (SLOTS[slot].track === 'koku') {
      const g = S.prof.koku.gender, unisex = /PLEINES NATURES|EAUX FRAICHES/.test(p.brand || '');
      if (g === 'erkek' && (slot === 'parfum' || slot === 'parfum2') && !MALE(p) && !unisex) return false;
      if (g !== 'erkek' && MALE(p)) return false;
    }
    return true;
  }
  const cheapest = (slot, S) => Math.min(...SLOTS[slot].pool.filter(p => fits(p, slot, S)).map(p => p.sale), Infinity);

  function rank(slot, S) {
    const t = SLOTS[slot].track;
    const others = open(S, t).filter(s => s !== slot);
    const budget = S.budget && (!S.budgetFor || S.budgetFor === t) ? S.budget : null;
    const rest = budget ? budget - spend(S, S.cart, slot) : null;
    const max = rest == null ? Infinity : rest - others.reduce((a, s) => a + (isFinite(cheapest(s, S)) ? cheapest(s, S) : 0), 0);
    const share = rest == null ? null : rest / (others.length + 1);
    let out = SLOTS[slot].pool.filter(p => fits(p, slot, S)).map(p => {
      const r = score(p, S, slot);
      if (share && p.sale > share) r.sc -= ((p.sale - share) / share) * 2;
      return { p, ...r };
    });
    const fit = out.filter(x => x.p.sale <= max);
    const tight = !!budget && !fit.length;
    out = tight ? out.sort((a, b) => a.p.sale - b.p.sale) : fit.sort((a, b) => b.sc - a.sc || a.p.sale - b.p.sale);
    return { list: out, tight, rest, share, exact: !!out.length && out[0].match };
  }

  // Three picks as an adviser shows them: the recommendation, a cheaper one and an alternative.
  function choose(list) {
    if (!list.length) return [];
    const [best, ...pool] = list;
    const cheap = pool.filter(x => x.p.sale < best.p.sale - 1 && x.sc >= best.sc - 3).sort((a, b) => a.p.sale - b.p.sale)[0];
    const out = [[best, 'Önerim'], cheap && [cheap, 'Daha uygun']].filter(Boolean);
    pool.filter(x => x !== cheap).slice(0, 3 - out.length).forEach(x => out.push([x, 'Alternatif']));
    return out;
  }

  // Cheaper products for a step that still fit the routine, the one that keeps the most first.
  function cheaper(slot, S) {
    const cur = S.cart[slot];
    if (!cur) return [];
    return rank(slot, S).list.filter(x => x.p.id !== cur.id && x.p.sale <= cur.sale - 60).sort((a, b) => b.sc - a.sc || a.p.sale - b.p.sale);
  }

  /* ---------- Totals and campaigns (the two "2+" offers are demo data in campaigns.js) ---------- */
  function totals(cart) {
    const items = Object.values(cart), camp = id => root.CAMPAIGNS.public.find(c => c.id === id);
    const sum = items.reduce((a, p) => a + p.sale, 0), list = items.reduce((a, p) => a + p.price, 0), disc = [], hint = [];
    const cilt = items.filter(p => p.cat === 'cilt'), parf = items.filter(p => p.cat === 'parfum');
    const c2 = camp('cilt2'), p2 = camp('parfum2');
    if (cilt.length >= 2) disc.push({ t: c2.short, v: cilt.reduce((a, p) => a + p.sale, 0) * c2.pct / 100 });
    else if (cilt.length === 1) hint.push(`Bir cilt bakım ürünü daha: ${c2.short}`);
    if (parf.length >= 2) disc.push({ t: p2.short, v: Math.min(...parf.map(p => p.sale)) * p2.second / 100 });
    else if (parf.length === 1) hint.push(`İkinci parfüm ürünü: ${p2.short}`);
    const off = disc.reduce((a, d) => a + d.v, 0);
    return { n: items.length, sum, list, disc, hint, pay: sum - off, saved: list - sum + off };
  }

  /* ---------- How to use it: the routine as a schedule ---------- */
  function plan(t, S) {
    const use = TRACKS[t].use.filter(s => S.cart[s]), P = s => S.cart[s];
    if (t === 'cilt') {
      const tm = s => String(P(s).recommended_timing || 'Sabah-Akşam');
      return [['Sabah', use.filter(s => s !== 'maske' && /Sabah/.test(tm(s)))], ['Akşam', use.filter(s => s !== 'maske' && s !== 'spf' && /Akşam/.test(tm(s)))], ['Haftada 1–2 akşam', use.filter(s => s === 'maske')]]
        .filter(([, l]) => l.length);
    }
    if (t === 'sac') return [['Her yıkamada', use.filter(s => s === 'sampuan' || s === 'krem')], ['Haftada 1, kremin yerine', use.filter(s => s === 'smaske')], ['Durulamadan sonra', use.filter(s => s === 'bakim')]].filter(([, l]) => l.length);
    return [['Duşta', use.filter(s => s === 'dus')], ['Duştan sonra', use.filter(s => s === 'losyon' || s === 'parfum' || s === 'parfum2')], ['Gün içinde tazelemek için', use.filter(s => s === 'sprey')]].filter(([, l]) => l.length);
  }

  /* ---------- Reading free text (stands in for the LLM) ---------- */
  function read(raw) {
    const t = ` ${low(raw).replace(/[’']/g, ' ')} `, r = B.read(raw);
    const m = { track: null, cilt: {}, sac: {}, koku: {}, budget: r.budget, add: [] };
    const bin = t.match(/(\d+(?:[.,]\d+)?)\s*bin/);
    if (bin) m.budget = Math.round(parseFloat(bin[1].replace(',', '.')) * 1000);
    if (/saç|şampuan|kepek|dökül/.test(t)) m.track = 'sac';
    else if (/parfüm|parfum|koku|layering|katman|duş jeli|\bedp\b|\bedt\b/.test(t) || r.intent === 'perfume') m.track = 'koku';
    else if (/cilt|cild|yüz|serum|nemlendir|temizle|maske|tonik|akne|sivilce|leke|kırışık|gözenek|siyah nokta|göz kremi|spf|güneş/.test(t) || r.slots.skin || r.slots.concern) m.track = 'cilt';
    if (m.track !== 'sac') {
      if (r.slots.skin) m.cilt.skin = r.slots.skin;
      if (r.slots.concern) m.cilt.concern = r.slots.concern;
      if (/siyah nokta|gözenek/.test(t)) { m.cilt.concern = m.cilt.concern || 'yag'; m.cilt.pore = true; }
      if (/sıkılık|sarkma|dolgun/.test(t)) m.cilt.concern = 'yas';
      if (r.slots.age) m.cilt.age = r.slots.age;
      if (/pratik|kısa|basit|2 adım|iki adım/.test(t)) m.cilt.level = 'pratik';
      else if (/3 adım|üç adım/.test(t)) m.cilt.level = 'tam';
      else if (/4 adım|dört adım|haftalık|tam rutin|eksiksiz|maske/.test(t)) m.cilt.level = 'haftalik';
    }
    if (m.track === 'sac') {
      const ty = [['boyali', /boya|röfle|işlem gör|renk/], ['ince', /ince telli|hacim/], ['kalin', /kalın telli/], ['kivircik', /kıvırcık|dalgalı|bukle/], ['yagli', /yağlı/], ['kuru', /kuru\b|kuru saç/], ['normal', /normal/]].find(([, rx]) => rx.test(t));
      if (ty) m.sac.type = ty[0];
      const co = [['dokulme', /dökül|güçlendir/], ['yipranma', /kırık|yıpran|elektriklen|ısı|onar/], ['kepek', /kepek|kaşıntı/], ['yaglanma', /yağlan/], ['cansiz', /cansız|parlak|mat/], ['kuruluk', /kuruluk|kurumuş/]].find(([, rx]) => rx.test(t));
      if (co) m.sac.concern = co[0];
      if (/çok vaktim yok|pratik|sadece duş/.test(t)) m.sac.level = 'basic';
      else if (/düzenli|tam bakım/.test(t)) m.sac.level = 'advanced';
    }
    if (m.track === 'koku' || r.intent === 'perfume') {
      const g = r.slots.gender || (/kocam|babam|erkek arkadaş/.test(t) ? 'erkek' : null);
      if (g) m.koku.gender = g;
      const f = r.like.find(k => k !== 'meyvemsi') || (r.like.includes('meyvemsi') ? 'ciceksi' : null);
      if (f) m.koku.fam = f;
      if (r.slots.intensity) m.koku.intensity = r.slots.intensity;
    }
    [['goz', /göz kremi|göz çevre/], ['tonik', /tonik/], ['spf', /güneş|spf/], ['smaske', /saç maskesi/], ['bakim', /saç serumu|saç yağı|bakım yağı/], ['sprey', /sprey/], ['parfum2', /ikinci parfüm|iki parfüm|katman|layering|üstüne/], ['losyon', /losyon|vücut sütü/]]
      .forEach(([s, rx]) => { if (rx.test(t) && (s !== 'losyon' || m.track === 'koku')) m.add.push(s); });
    return m;
  }

  const Routine = { SLOTS, TRACKS, SKIN_L, HAIR_L, FAM_L, INT_L, fresh, needed, open, total, spend, rank, choose, cheaper, totals, plan, read, score, fits, pfam, series, level, MALE, uniq };
  root.Routine = Routine;
})(typeof window !== 'undefined' ? window : globalThis);
