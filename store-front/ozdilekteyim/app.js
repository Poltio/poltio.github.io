const $ = (s) => document.querySelector(s),
  dlg = $('dialog'),
  money = (n) =>
    n.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' }),
  esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('"', '&quot;');
const paths = {
  bag: 'M4 7h16l1 14H3L4 7M8 9V6a4 4 0 018 0v3',
  heart: 'M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z',
  user: 'M3 21a9 7 0 0118 0M16 7a4 4 0 11-8 0 4 4 0 018 0',
  search: 'M18 10a8 8 0 11-16 0 8 8 0 0116 0M16 16l6 6',
  spark: 'M10 3Q10 12 1 12Q10 12 10 22Q10 12 19 12Q10 12 10 3M19 1v6M16 4h6',
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';
const btn = (label, fn, cls = '', title = '') =>
  '<button class="' +
  cls +
  '" onclick="' +
  esc(fn) +
  '" ' +
  (title ? 'aria-label="' + esc(title) + '"' : '') +
  '>' +
  label +
  '</button>';
const unique = (a) => [...new Set(a)],
  all = Object.keys(cats).map(Number),
  by = (c) => products.filter((p) => p.c == c),
  types = (c) => unique(by(c).map((p) => p.t));
products.forEach((p, i) => (p.id = i));
function readState() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem('ozdemo'));
  } catch {
    // A corrupt entry or blocked storage should not prevent rendering.
  }
  const ids = (values) =>
    Array.isArray(values)
      ? values.filter((id) => Number.isInteger(id) && products[id])
      : [];
  const prefs = {};
  for (const c of all) {
    const answers = saved?.prefs?.[c];
    if (answers && typeof answers === 'object' && !Array.isArray(answers))
      prefs[c] = answers;
  }
  return {
    fav: ids(saved?.fav),
    bag: ids(saved?.bag),
    prefs,
    last: all.includes(saved?.last) ? saved.last : undefined,
  };
}
let state = readState(),
  market = false,
  cat = 0,
  mode = 0,
  draft = {},
  query = '',
  sort = 0,
  filter = '',
  limit = 20;
const save = () => {
    try {
      localStorage.setItem('ozdemo', JSON.stringify(state));
    } catch {
      // Keep the current page usable when storage is unavailable.
    }
  },
  pref = (c) => state.prefs[c] || {},
  list = () => all.filter((c) => c >= 500 == market),
  modes = ['Ürün Bulucu', 'Yılbaşı Hediyesi', 'Outlet'];
function modal(title, body, wide = false) {
  dlg.className = wide ? '' : 'narrow';
  dlg.innerHTML =
    '<div class="row" style="margin-bottom:15px"><h3>' +
    title +
    '</h3>' +
    btn('×', 'dlg.close()', 'close', 'Kapat') +
    '</div>' +
    body;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
dlg.onclick = (e) => {
  const r = dlg.getBoundingClientRect();
  if (
    e.target === dlg &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    dlg.close();
};
function choose(quiz = false) {
  if (quiz) $('#finder').close();
  modal(
    quiz ? 'Hangi kategoride arayalım?' : 'Tüm Kategoriler',
    '<div class="stack">' +
      [false, true]
        .map(
          (m) =>
            '<h3 class="accent">' +
            (m ? 'Gusto Market' : 'Mağaza') +
            '</h3><div class="opts" style="max-height:none">' +
            all
              .filter((c) => c >= 500 == m)
              .map((c) =>
                btn(cats[c], quiz ? 'pick(' + c + ')' : 'go(' + c + ')')
              )
              .join('') +
            '</div>'
        )
        .join('') +
      '</div>'
  );
}
function budgets(c, t) {
  const a = by(c)
    .filter((p) => !t || p.t == t)
    .map((p) => p.p)
    .sort((a, b) => a - b);
  return unique(
    [0.33, 0.67, 1].map((v) => {
      let n = a[Math.ceil(v * a.length) - 1],
        r = n > 1000 ? 250 : n > 200 ? 50 : 10;
      return Math.ceil(n / r) * r;
    })
  );
}
function quiz() {
  let { c, t } = draft,
    q,
    options,
    back = 'start(mode)',
    more = '';
  if (!c) {
    q =
      mode == 1
        ? 'Kime hediye arıyorsun?'
        : mode == 2
          ? 'Hangi fırsatları keşfetmek istersin?'
          : 'Bugün ne arıyorsun?';
    let top = market
      ? list().slice(0, 6)
      : mode == 1
        ? [61, 117, 165, 416, 12, 375]
        : [12, 61, 117, 165, 256, 276];
    options = top.map((k, i) =>
      btn(
        mode == 1
          ? [
              'Kadın',
              'Erkek',
              'Çocuk',
              'Patili dostum',
              'Ev hediyesi',
              'Tatlı sevenlere',
            ][i]
          : cats[k],
        'pick(' + k + ')'
      )
    );
    more = btn('Tüm kategorileri gör →', 'choose(true)');
  } else if (t === undefined) {
    q =
      {
        12: 'Hangi ev tekstili ürününü arıyorsun?',
        356: 'Hangi bakım ürününe bakalım?',
        375: 'Hangi lokumu tercih edersin?',
        416: 'Dostun için ne arıyorsun?',
        276: 'Evin için ne arıyorsun?',
      }[c] || cats[c] + ' kategorisinde ne arıyorsun?';
    options = types(c).map((x, i) =>
      btn(x, 'draft.t=types(' + c + ')[' + i + '];quiz()')
    );
    more = btn('Fark etmez →', 'draft.t="";quiz()');
  } else {
    q = 'Bütçen ne kadar?';
    options = budgets(c, t).map((n) =>
      btn(money(n) + ' ve altı', 'finish(' + n + ')')
    );
    options.push(btn('Sınır yok', 'finish(0)'));
    back = 'pick(' + c + ')';
  }
  $('#finder .quiz').innerHTML =
    '<div class="tabs">' +
    modes
      .map((n, i) =>
        market && i == 1
          ? ''
          : btn(n, 'start(' + i + ')', mode == i ? 'on' : '')
      )
      .join('') +
    '</div><h1>' +
    q +
    '</h1><div class="opts">' +
    options.join('') +
    '</div><div class="row under"><div class="flex">' +
    (c ? btn('← Geri', t === undefined ? 'pick(0)' : back) : '') +
    more +
    '</div><span class="pol">powered by <b>poltio</b></span></div>';
}
function desc(c) {
  let a = pref(c);
  return [
    cats[c],
    a.use,
    a.t,
    a.color,
    a.brand,
    a.max ? money(a.max) + ' ve altı' : 'Bütçe serbest',
    a.mode == 2 ? 'İndirimli' : a.mode == 1 ? 'Hediye' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
function checks(p) {
  if (!p) return [];
  let a = pref(p.c),
    r = [];
  if (a.use && guides[p.c])
    r.push([inGroup(p, a.use), guides[p.c][1] + ': ' + a.use]);
  if (a.t) r.push([p.t == a.t, 'Ürün tercihin: ' + a.t]);
  if (a.max) r.push([p.p <= a.max, 'Bütçen: ' + money(a.max)]);
  if (a.color) r.push([p.props.color === a.color, 'Renk tercihin: ' + a.color]);
  if (a.brand) r.push([p.b === a.brand, 'Marka tercihin: ' + a.brand]);
  if (a.mode == 1) r.push([true, 'Hediye kategorin: ' + cats[p.c]]);
  if (a.mode == 2) r.push([p.d > 0, 'İndirimli ürün']);
  return r;
}
function score(p) {
  if (!p) return 0;
  let a = pref(p.c);
  return (
    (a.use && inGroup(p, a.use) ? 140 : 0) +
    (a.color && a.color == p.props.color ? 35 : 0) +
    (a.brand && a.brand == p.b ? 25 : 0) +
    (a.t == p.t ? 100 : 0) +
    (a.max && p.p <= a.max ? 20 : 0) +
    (a.mode == 2 ? p.d || 0 : 0) / 5
  );
}
const image = (p) =>
  '<img loading="lazy" class="pic" src="img/' +
  p.im +
  '" alt="' +
  esc(p.n) +
  '">';
const norm = (s) =>
  String(s ?? '')
    .toLocaleLowerCase('tr')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
function find() {
  let q = norm(query.replace(/(\d)\.(?=\d{3})/g, '$1')),
    max = Number(q.match(/(\d+)\s*(?:tl|lira|alti|kadar)/)?.[1] || 0);
  let words = q
    .split(' ')
    .filter(
      (w) =>
        w.length > 1 &&
        !/^\d+$/.test(w) &&
        !'bir icin istiyorum ariyorum altinda kadar tl alti lira uygun bana hediye oner ucuz butce butcem olsun ve en almak'
          .split(' ')
          .includes(w)
    );
  if (!words.length && !max) return [];
  let arr = products
    .map((p) => {
      let hay = norm([p.n, p.t, cats[p.c], p.b].join(' '));
      let hits = words.filter(
        (w) => hay.includes(w) || (w.length > 5 && hay.includes(w.slice(0, -2)))
      );
      return { p, r: hits.length, exact: norm(p.n).includes(words.join(' ')) };
    })
    .filter((x) => (!words.length || x.r) && (!max || x.p.p <= max))
    .sort((a, b) => b.r - a.r || b.exact - a.exact || score(b.p) - score(a.p));
  return arr.filter((x) => x.r === arr[0].r).map((x) => x.p);
}
function line(p) {
  return btn(
    image(p) + '<span>' + esc(p.n) + '</span>' + money(p.p),
    'detail(' + p.id + ')',
    'line'
  );
}
function fav(id) {
  state.fav = state.fav.includes(id)
    ? state.fav.filter((x) => x != id)
    : state.fav.concat(id);
  save();
  refreshFav();
}
let timer;
function add(id) {
  state.bag.push(id);
  save();
  counters();
  $('aside').textContent = 'Ürün sepete eklendi';
  clearTimeout(timer);
  timer = setTimeout(() => ($('aside').textContent = ''), 1800);
}
function basket(b) {
  let a = b ? state.bag : state.fav;
  modal(
    b ? 'Sepetim' : 'Favorilerim',
    a.length
      ? a
          .map(
            (id, i) =>
              '<div class="row">' +
              line(products[id]) +
              btn('×', 'removeItem(' + b + ',' + i + ')', 'close', 'Kaldır') +
              '</div>'
          )
          .join('') +
          (b
            ? '<br><h3>Toplam ' +
              money(a.reduce((n, i) => n + products[i].p, 0)) +
              '</h3><p>Demo sepetinde sipariş alınmaz.</p>'
            : '')
      : 'Henüz ürün eklemedin.'
  );
}
function removeItem(b, i) {
  (b ? state.bag : state.fav).splice(i, 1);
  save();
  refreshFav();
  basket(b);
}
function profile() {
  modal(
    'Poltio · Tercihlerim',
    '<div class="stack">' +
      (Object.keys(state.prefs)
        .map((c) => btn(desc(c) + ' ›', 'go(' + c + ')', 'box'))
        .join('') || 'Ürün bulucudaki yanıtların burada görünecek.') +
      btn('Yeni kategori seç', 'choose()', 'primary') +
      btn(
        'Tercihleri sıfırla',
        'state.prefs={};delete state.last;save();home(market)'
      ) +
      '</div>'
  );
}
