// Each group refers to actual product types in the local Özdilek catalogue.
const guides = {
  12: [
    'Evinin hangi köşesini yeniliyorsun?',
    'Oda',
    'Yatak odası:0123',
    'Banyo:456',
    'Mutfak:7',
  ],
  61: [
    'Bugün nasıl bir kombin düşünüyorsun?',
    'Tarz',
    'Günlük rahatlık:014',
    'Dışarıda sıcak:27',
    'Davet şıklığı:36',
    'Evde rahatlık:5',
  ],
  100: [
    'Çantanı nerede kullanacaksın?',
    'Kullanım',
    'Günlük:03',
    'Spor salonu:1',
    'Seyahat:24',
  ],
  117: [
    'Nerede giymeyi düşünüyorsun?',
    'Tarz',
    'Günlük:014',
    'Ofiste:34',
    'Açık havada:2',
    'Evde:5',
    'Aksesuar arıyorum:6',
  ],
  165: [
    'Kimin için alışveriş yapıyorsun?',
    'Yaş grubu',
    'Bebek:0',
    'Kız çocuk:13',
    'Erkek çocuk:24',
  ],
  229: [
    'Hangi dünyayı keşfetmek istersin?',
    'Koleksiyon',
    'Disney:0',
    'Diğer lisanslar:1',
  ],
  233: [
    'Seni en çok hangi aktivite heyecanlandırıyor?',
    'Aktivite',
    'Şehir yürüyüşü:0',
    'Doğa yürüyüşü:12',
    'Fitness:3',
    'Kamp:4',
    'Bisiklet:5',
  ],
  256: [
    'Ayakkabıyı kim giyecek?',
    'Kim için',
    'Kadın:012',
    'Erkek:34',
    'Çocuk:5',
  ],
  276: [
    'Evin için nasıl bir değişiklik istiyorsun?',
    'İhtiyaç',
    'Mutfakta pratiklik:024',
    'Dekorasyon:189a',
    'Temizlik:3',
    'Bahçe ve araç:56',
    'Teknoloji:7',
  ],
  334: [
    'Bugün ne yapmak istersin?',
    'Etkinlik',
    'Okula hazırlanmak:12',
    'Resim yapmak:0',
    'Birlikte oynamak:35',
    'Oyuncak seçmek:46',
  ],
  356: [
    'Güzellik rutininde neye yer açalım?',
    'Bakım',
    'İmza kokum:34',
    'Makyaj:0',
    'Cilt bakımı:1',
    'Saç bakımı:2',
  ],
  375: [
    'Lokumu nasıl sunacaksın?',
    'Sunum',
    'Hediye kutusunda:4',
    'Kahve yanında:13',
    'Tatlı bir ikram:02',
  ],
  388: [
    'Cottons & Clouds ile nereyi yenileyelim?',
    'Oda',
    'Yatak odası:0',
    'Banyo:12',
    'Mutfak:3',
    'Salon:4',
  ],
  416: [
    'Hangi dostun için alışveriş yapıyorsun?',
    'Dostun',
    'Kedi:01',
    'Köpek:23',
    'Kuş:4',
  ],
  500: [
    'Bugün mutfakta ne hazırlıyorsun?',
    'Öğün',
    'Meyve tabağı:0',
    'Taze salata:1',
    'Sebze yemeği:2',
  ],
  501: [
    'Hangi öğün için alışveriş yapıyorsun?',
    'Öğün',
    'Kahvaltı:0257',
    'Hızlı öğle yemeği:36',
    'Akşam yemeği:14',
  ],
  502: [
    'Sofranda hangisine yer var?',
    'Sofra',
    'Hamur işi:01',
    'Tatlı ikram:235',
    'Kutlama pastası:4',
  ],
  503: [
    'Kahvaltıda neyi eksik etmiyorsun?',
    'Kahvaltı',
    'Peynir:45689b',
    'Süt ve yoğurt:3cd',
    'Tatlı seçenekler:07a',
    'Krema ve tereyağı:12',
  ],
  504: [
    'Nasıl bir içecek istersin?',
    'İçecek',
    'Kahve:48',
    'Serinletici:03567',
    'Su ve maden suyu:12',
  ],
  505: [
    'Canın nasıl bir atıştırmalık çekiyor?',
    'Lezzet',
    'Çikolata:025b',
    'Gofret:19',
    'Bisküvi ve kek:3467a',
    'Dondurma:8',
  ],
  506: [
    'Kilerde neyi tamamlayalım?',
    'Mutfak',
    'Yemeklik malzemeler:12456',
    'Hamur işleri:03',
    'Tatlı:7',
  ],
  507: [
    'Hangi bakım rutinine odaklanalım?',
    'Rutin',
    'Saç bakımı:12',
    'Ağız bakımı:57',
    'Günlük temizlik:346',
    'Tıraş:0',
    'Güneş bakımı:8',
  ],
  508: [
    'Nerede temizlik yapacaksın?',
    'Alan',
    'Çamaşır:02d',
    'Mutfak:4ac',
    'Banyo ve yüzeyler:368b',
    'Ev ihtiyaçları:1579',
  ],
  509: [
    'Bebeğin için hangi ihtiyacı karşılayalım?',
    'İhtiyaç',
    'Beslenme:01',
    'Cilt bakımı:237',
    'Banyo ve temizlik:456',
  ],
  510: [
    'Evde neye ihtiyacın var?',
    'Alan',
    'Mutfak:123',
    'Ev kokusu:0',
    'Fotoğraf:4',
  ],
  511: [
    'Hangi etkinlik için hazırlık yapıyorsun?',
    'Etkinlik',
    'Çizim ve boyama:124',
    'Okul:05',
    'Oyun:3',
  ],
};
const groupsFor = (c) =>
  (guides[c] ?? []).slice(2).map((line) => {
    const [label, ids] = line.split(':');
    return { label, types: [...ids].map((n) => types(c)[parseInt(n, 16)]) };
  });
const inGroup = (p, label) =>
  !label ||
  groupsFor(p.c).some((g) => g.label === label && g.types.includes(p.t));
const compatible = (p, a) =>
  inGroup(p, a.use) &&
  (!a.t || a.t == p.t) &&
  (!a.color || a.color == p.props.color) &&
  (!a.brand || a.brand == p.b) &&
  (!a.max || p.p <= a.max) &&
  (a.mode !== 2 || p.d > 0);
const swatches = {
  SİYAH: '#292829',
  LACİVERT: '#203454',
  KIRMIZI: '#c43234',
  YEŞİL: '#508159',
  MAVİ: '#4485c5',
  GRİ: '#999',
  BEJ: '#dbcaac',
  EKRU: '#f2ebd8',
  KREM: '#fff1d5',
  BEYAZ: 'white',
  SARI: '#fbc233',
  PEMBE: '#ed93ae',
  BORDO: '#722135',
  KAHVERENGİ: '#79482f',
  MOR: '#8e5099',
  TURUNCU: '#ef8021',
  HAKİ: '#71734b',
};
function questions(c, a) {
  if (!Array.isArray(guides[c])) return [];
  const [first, label] = guides[c],
    allRows = by(c),
    rows = allRows.filter((p) => inGroup(p, a.use)),
    selected = rows.filter((p) => !a.t || p.t === a.t);
  const items = selected.length ? selected : rows;
  const group = groupsFor(c);
  const qs = [
    {
      k: 'use',
      label,
      q: first,
      options: group.map((g) => ({ v: g.label, p: rowsFor(g) })),
    },
  ];
  function rowsFor(g) {
    return allRows.find((p) => g.types.includes(p.t));
  }
  const ts = unique(rows.map((p) => p.t));
  if (ts.length > 1 || a.t)
    qs.push({
      k: 't',
      q:
        {
          12: 'Hangi tekstil ürününe ihtiyacın var?',
          256: 'Nasıl bir ayakkabı arıyorsun?',
          416: 'Dostun için ne seçelim?',
          356: 'Hangi ürüne bakalım?',
          375: 'Hangi seriyi denemek istersin?',
          61: 'Kombinini hangi parçayla tamamlayalım?',
          117: 'Hangi parçayı arıyorsun?',
        }[c] || 'Hangi ürüne bakalım?',
      label: 'Ürün türü',
      options: ts.map((v) => ({ v, p: rows.find((p) => p.t == v) })),
    });
  for (const [k, q, n, get] of [
    ['color', 'Hangi renk sana daha yakın?', 'Renk', (p) => p.props.color],
    ['brand', 'Marka tercihin var mı?', 'Marka', (p) => p.b],
  ]) {
    const options =
      k === 'brand' && a.color
        ? items.filter((p) => p.props.color === a.color)
        : items;
    const values = unique(options.map(get).filter(Boolean));
    if (values.length > 1 || a[k])
      qs.push({
        k,
        q,
        label: n,
        options: values.map((v) => ({ v, p: items.find((p) => get(p) == v) })),
      });
  }
  const prices = items
    .filter(
      (p) =>
        (!a.color || a.color === p.props.color) && (!a.brand || a.brand === p.b)
    )
    .map((p) => p.p)
    .sort((a, b) => a - b);
  const limits = unique(
    [0.33, 0.67, 1].map((r) => {
      let n = prices[Math.ceil(prices.length * r) - 1],
        step = n >= 1000 ? 250 : n >= 200 ? 50 : 10;
      return Math.ceil(n / step) * step;
    })
  ).filter(Boolean);
  qs.push({
    k: 'max',
    label: 'Bütçe',
    q: 'Ürün başına bütçen ne kadar?',
    options: [...limits, 0].map((v) => ({ v })),
  });
  return qs;
}
const labelFor = (k, v) =>
  k == 'max' ? (v ? tl(v) + ' ve altı' : 'Sınır yok') : v || 'Fark etmez';
function applyChoice(a, k, v) {
  let next = { ...a, [k]: v };
  if (k == 'use') {
    delete next.t;
    delete next.color;
    delete next.brand;
  }
  if (k == 't') {
    delete next.color;
    delete next.brand;
  }
  if (k == 'color') delete next.brand;
  if (v === undefined) delete next[k];
  return next;
}
let editing = '',
  expanded = false,
  compact = false;
function questionButtons(q, fn, style = '') {
  return (
    '<div class="answers ' +
    style +
    '">' +
    q.options
      .map(({ v, p }) =>
        btn(
          (p && style !== 'rail' && ['use', 't'].includes(q.k)
            ? photo(p.im)
            : '') +
            (q.k === 'color'
              ? '<i class="swatch" style="background:' +
                (swatches[v] ||
                  'linear-gradient(135deg,#e69786,#d3cfaf,#87a3ab)') +
                '"></i>'
              : '') +
            '<span>' +
            esc(labelFor(q.k, v)) +
            '</span>',
          fn + '("' + q.k + '",' + JSON.stringify(v) + ')',
          style === 'rail' && pref(cat)[q.k] === v ? 'chosen' : ''
        )
      )
      .join('') +
    '</div>'
  );
}
function answerGuide(k, v) {
  let a = applyChoice(pref(cat), k, v);
  if (k === 'use' || k === 't') filters.t = [];
  if (k === 'color' || k === 'use' || k === 't') filters.color = [];
  if (k === 'brand' || k === 'use' || k === 't' || k === 'color')
    filters.b = [];
  remember(cat, a);
  editing = '';
  sort = 0;
  page = 1;
  expanded = false;
  compact = false;
  listing();
}
function resetGuide() {
  delete state.prefs[cat];
  if (state.last === cat) delete state.last;
  save();
  counters();
  editing = '';
  page = 1;
  sort = 0;
  expanded = false;
  compact = false;
  filters = { t: [], color: [], b: [] };
  listing();
}
function editGuide(k) {
  editing = k;
  compact = false;
  listing();
  $('.wizard').scrollIntoView({ block: 'nearest' });
}
function asRail(k, v) {
  answerGuide(k, pref(cat)[k] === v ? undefined : v);
}
function rail() {
  const a = pref(cat);
  return (
    '<div class="rail"><strong>✦ Sana göre seç</strong>' +
    questions(cat, a)
      .map(
        (q) =>
          '<details ' +
          (['use', 'color', 'max'].includes(q.k) ? 'open' : '') +
          '><summary>' +
          q.label +
          '</summary>' +
          questionButtons(q, 'asRail', 'rail') +
          '</details>'
      )
      .join('') +
    '</div>'
  );
}
function wizard(source) {
  const a = pref(cat),
    qs = questions(cat, a),
    active =
      qs.find((q) => q.k === editing) || qs.find((q) => a[q.k] === undefined),
    at = qs.indexOf(active);
  const picked = qs.filter((q) => a[q.k] !== undefined),
    matches = source.filter((p) => compatible(p, a));
  const title = cats[cat] + ' Ürün Bulucu';
  let controls =
    '<div class="guidechips">' +
    qs
      .map((q) =>
        a[q.k] === undefined
          ? btn('+ ' + q.label, 'editGuide("' + q.k + '")')
          : btn(
              esc(labelFor(q.k, a[q.k])) + ' ×',
              'answerGuide("' + q.k + '",undefined)',
              'chosen'
            )
      )
      .join('') +
    '</div>';
  let top =
    '<div class="row wizardhead"><b><span>✦</span> ' +
    title +
    '</b><div>' +
    btn('Baştan başla', 'resetGuide()') +
    btn(compact ? 'Aç ＋' : 'Küçült −', 'compact=!compact;listing()') +
    '</div></div>';
  let content = compact
    ? ''
    : active
      ? '<div class="wizardstep"><div><small>ADIM ' +
        (at + 1) +
        ' / ' +
        qs.length +
        '</small><h2>' +
        active.q +
        '</h2><div class="trackline">' +
        qs
          .map(
            (q) =>
              '<i class="' +
              (a[q.k] !== undefined || q === active ? 'filled' : '') +
              '"></i>'
          )
          .join('') +
        '</div></div>' +
        questionButtons(active, 'answerGuide', 'visual') +
        '</div>'
      : '<div class="done"><div><h2>' +
        (matches.length
          ? matches.length + ' ürün tercihlerine uyuyor'
          : 'En yakın seçenekleri sıraladık') +
        '</h2><p>' +
        esc(desc(cat)) +
        '</p></div>' +
        btn('Ürünlere git ↓', 'showPicks()', 'primary') +
        '</div>';
  return (
    '<section class="wizard cat' +
    cat +
    '">' +
    top +
    content +
    '<div class="row wizardfoot">' +
    controls +
    '<div class="flex">' +
    (active && !compact
      ? (at > 0 ? btn('← Geri', 'editGuide("' + qs[at - 1].k + '")') : '') +
        btn(
          'Atla →',
          'answerGuide("' +
            active.k +
            '",' +
            (active.k == 'max' ? '0' : '""') +
            ')'
        )
      : '') +
    '<small>powered by <b>poltio</b></small></div></div></section>'
  );
}
function showPicks() {
  $('.listingbody .bar').scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function inlineCards(rows) {
  const a = pref(cat),
    qs = questions(cat, a).filter((q) => a[q.k] === undefined),
    blocks = [];
  let separated = false;
  rows.forEach((p, i) => {
    if (
      !sort &&
      i > 0 &&
      !separated &&
      compatible(rows[0], a) &&
      !compatible(p, a)
    ) {
      blocks.push(
        '<div class="divider">Diğer ' + cats[cat] + ' ürünleri</div>'
      );
      separated = true;
    }
    blocks.push(card(p));
    let ix =
      i === 3
        ? 0
        : i === 9
          ? 1
          : rows.length < 4 && i === rows.length - 1
            ? 0
            : -1;
    if (qs[ix])
      blocks.push(
        '<div class="inquestion"><small>✦ POLTIO · ' +
          cats[cat] +
          '</small><h3>' +
          qs[ix].q +
          '</h3>' +
          questionButtons(qs[ix], 'answerInline', 'inline') +
          '</div>'
      );
  });
  return blocks.join('');
}
function answerInline(k, v) {
  answerGuide(k, v);
  $('.wizard').scrollIntoView({ block: 'start' });
}
