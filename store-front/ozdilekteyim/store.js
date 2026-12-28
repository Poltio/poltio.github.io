const params = new URLSearchParams(location.search),
  main = $('main'),
  current = products[Number(params.get('id') ?? -1)],
  finder = $('#finder');
cat =
  current?.c ||
  (all.includes(Number(params.get('cat'))) ? Number(params.get('cat')) : 0);
market = cat >= 500 || params.has('market');
query = params.get('q') || '';
const home = (m = false) =>
  (location.href = 'index.html' + (m ? '?market=1' : ''));
const go = (c, t = '') =>
  (location.href =
    'plp.html?cat=' + c + (t ? '&type=' + encodeURIComponent(t) : ''));
const detail = (id) => (location.href = 'pdp.html?id=' + id);
const classic = (q) => (location.href = 'plp.html?q=' + encodeURIComponent(q));
const tl = (n) =>
  n.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' TL';
const photo = (src, alt = '') =>
  '<img src="img/' + src + '" alt="' + esc(alt) + '">';
const promo = () =>
  btn(photo(market ? 'm8.jpg' : '16.webp', 'Kampanyalar'), 'start(2)', 'promo');
const heart = (p) =>
  '<button data-fav="' +
  p.id +
  '" class="heart" aria-label="Favorilerime ekle" onclick="fav(' +
  p.id +
  ')">' +
  icon('heart') +
  '</button>';
function header() {
  document.body.classList.toggle('green', market);
  $('header').innerHTML =
    '<div class="top"><div class="wrap">' +
    ['Mağaza', 'Gusto<br>Market']
      .map((n, i) =>
        btn(
          photo(i ? 'market.svg' : 'shop.svg') + n,
          'home(' + !!i + ')',
          market == i ? '' : 'off'
        )
      )
      .join('') +
    '<span>Poltio Demo</span>' +
    btn('Sipariş Takip', 'orders()', 'track') +
    '</div></div><div class="middle wrap">' +
    btn(photo('logo.svg', 'Özdilekteyim'), 'home(market)', 'logo') +
    '<form onsubmit="event.preventDefault();searchBar(this.q.value)">' +
    icon('search') +
    '<input name="q" autocomplete="off" placeholder="Ürün ara veya Özdilek’e sor…" aria-label="Ürün ara">' +
    btn(
      icon('spark') + ' AI Search',
      'event.preventDefault();openDrop(this.form.q.value)',
      'askbtn'
    ) +
    btn(
      'ARA',
      'event.preventDefault();this.form.q.value?classic(this.form.q.value):this.form.q.focus()',
      'regular'
    ) +
    '</form><div class="tools">' +
    ['Profilim', 'Favorilerim', 'Sepetim']
      .map((n, i) =>
        btn(
          icon(['user', 'heart', 'bag'][i]) +
            '<span>' +
            n +
            '</span><sup></sup>',
          ['profile()', 'basket(false)', 'basket(true)'][i],
          '',
          n
        )
      )
      .join('') +
    '</div></div><nav class="wrap">' +
    list()
      .filter((c) => ![100, 388, 416].includes(c))
      .map((c) => btn(cats[c], 'go(' + c + ')', cat == c ? 'accent' : ''))
      .join('') +
    (!market
      ? btn('Kampanyalar', 'start(2)') +
        btn(photo('8.png', 'Cottons & Clouds'), 'go(388)') +
        btn(photo('10.svg', 'Crony Pet'), 'go(416)')
      : '') +
    '</nav>';
  counters();
}
function orders() {
  modal(
    'Sipariş Takip',
    'Bu demoda gerçek sipariş alınmaz. ' +
      btn('Sepetimi gör', 'basket(true)', 'accent')
  );
}
function counters() {
  document
    .querySelectorAll('.tools sup')
    .forEach(
      (s, i) =>
        (s.textContent =
          [Object.keys(state.prefs).length, state.fav.length, state.bag.length][
            i
          ] || '')
    );
}
function refreshFav() {
  counters();
  document
    .querySelectorAll('[data-fav]')
    .forEach((x) =>
      x.classList.toggle('on', state.fav.includes(+x.dataset.fav))
    );
}
function pick(c) {
  dlg.close();
  if (!finder.open) finder.showModal();
  draft = { c };
  quiz();
}
function start(i = 0) {
  if (cat && i === 0 && !finder.open) return openGuide(cat);
  mode = i;
  pick(cat);
}
function remember(c, a) {
  state.prefs[c] = a;
  state.last = c;
  save();
  counters();
}
function finish(max) {
  remember(draft.c, { t: draft.t, max, mode });
  go(draft.c);
}
function card(p) {
  const r = checks(p),
    href = 'pdp.html?id=' + p.id;
  return (
    '<article class="card"><a href="' +
    href +
    '">' +
    image(p) +
    '<div class="badges">' +
    p.tags.map((t) => '<span>' + esc(t) + '</span>').join('') +
    '</div></a>' +
    heart(p) +
    '<a class="name" href="' +
    href +
    '">' +
    esc(p.n) +
    '</a><del>' +
    (p.old > p.p ? tl(p.old) : '&nbsp;') +
    '</del><div class="row"><b>' +
    (p.d ? '<em>%' + p.d + '</em> ' : '') +
    tl(p.p) +
    '</b>' +
    btn(icon('bag'), 'add(' + p.id + ')', 'primary', 'Sepete ekle') +
    '</div><a class="echo" href="' +
    href +
    '#echo">✦ ' +
    (!r.length
      ? 'Bana uygun mu?'
      : r.every((x) => x[0])
        ? 'Tam sana göre'
        : 'Uyumu incele') +
    '</a></article>'
  );
}
const grid = (a) => '<div class="grid">' + a.map(card).join('') + '</div>';
const best = (c) => by(c).sort((p, q) => score(q) - score(p));
let slide = 0;
let guideHidden = false;
try {
  guideHidden = !!sessionStorage.hideGuide;
} catch {
  // Storage is optional.
}
function carousel() {
  const items = market ? ['m9.jpg', 'm10.jpg'] : ['hero.jpg', 'home.jpg'];
  $('.slider').innerHTML =
    btn(
      photo(items[slide], 'Kampanyayı keşfet'),
      market ? 'start(2)' : slide ? 'go(12)' : 'start(1)',
      'cover'
    ) +
    ['‹', '›']
      .map((n, i) =>
        btn(
          n,
          'slide=1-slide;carousel()',
          'arrow a' + i,
          i ? 'Sonraki' : 'Önceki'
        )
      )
      .join('') +
    '<div class="steps">0' +
    (slide + 1) +
    ' <i style="--pos:' +
    slide +
    '"></i> 02</div>';
  if (!slide && !market && !guideHidden) mountHomeGuide();
}
function mountHomeGuide() {
  $('.slider').insertAdjacentHTML('beforeend', '<div id="homeguide"></div>');
  homeChoices();
}
function homeChoices(c) {
  const box = $('#homeguide');
  box.innerHTML =
    '<div class="row"><b class="accent">✦ POLTIO · ÜRÜN BULUCU</b>' +
    btn('×', 'hideGuide()', 'close', 'Kapat') +
    '</div><h2>' +
    (guides[c]?.[0] ?? 'Bugün ne arıyorsun?') +
    '</h2><div class="homeoptions">' +
    (c
      ? groupsFor(c)
          .map((g, i) => btn(g.label, 'homeAnswer(' + c + ',' + i + ')'))
          .join('')
      : [12, 61, 117, 165, 256, 356]
          .map((k) => btn(cats[k], 'homeChoices(' + k + ')'))
          .join('')) +
    '</div><div class="row">' +
    (c
      ? btn('← Geri', 'homeChoices()')
      : btn('Tüm kategoriler →', 'mode=0;choose(true)')) +
    btn('Atla', 'hideGuide()') +
    '</div>';
}
function homeAnswer(c, i) {
  remember(c, { use: groupsFor(c)[i].label });
  go(c);
}
function hideGuide() {
  guideHidden = true;
  try {
    sessionStorage.hideGuide = 1;
  } catch {
    // The guide stays closed for this page.
  }
  $('#homeguide').remove();
}
function story(i) {
  if (i == 7) return start(2);
  go(
    [12, 276, 334, 61, 233, 100, 256][i],
    [
      '',
      'Yılbaşı Süsleri',
      'Grup - Aile Oyunları',
      'Elbise & Tulum',
      '',
      '',
      'Kadın spor',
    ][i]
  );
}
function landing() {
  let ids = list()
    .filter((c) => by(c).length)
    .sort((a, b) => (b == state.last) - (a == state.last));
  let stories = market
    ? list()
        .slice(0, 8)
        .map((c, i) =>
          btn(
            photo('m' + (11 + i) + '.jpg', cats[c]),
            'go(' + [506, 503, 509, 506, 500, 508, 504, 505][i] + ')'
          )
        )
    : [
        'Ev Tekstili',
        'Yılbaşı Süsleri',
        'Yılbaşı Eğlencesi',
        'Davet Şıklığı',
        'Kayak Stili',
        'Çanta & Aksesuar',
        'Sneaker',
        'Alışverişe Başla',
      ].map((n, i) => btn(photo(19 + i + '.webp') + n, 'story(' + i + ')'));
  main.innerHTML =
    promo() +
    '<div class="slider"></div><div class="stories">' +
    stories.join('') +
    '</div><section class="askhome"><div><b class="accent">✦ POLTIO AI SEARCH</b><h2>Özdilek’e sor</h2><p>Ne aradığını anlat, sana uygun ürünleri birlikte bulalım.</p></div><div><form onsubmit="event.preventDefault();ask(this.q.value)"><input name="q" placeholder="Nasıl bir ürün arıyorsun?"><button class="primary">Sor →</button></form><div id="samples"></div></div></section><div class="row section"><h2>' +
    (state.prefs[ids[0]] ? 'Sana Özel Öneriler' : 'Öne Çıkan Ürünler') +
    '</h2>' +
    btn('Tüm Kategoriler →', 'choose()', 'accent') +
    '</div>' +
    grid(ids.slice(0, 5).map((c) => best(c)[0])) +
    (!market
      ? '<h2 class="section">Sevdiklerinize Özel Yeni Yıl Hediyeleri</h2><div class="gifts">' +
        [12, 276, 61, 100, 256, 276]
          .map((c, i) => btn(photo(27 + i + '.webp'), 'go(' + c + ')'))
          .join('') +
        '</div>'
      : '') +
    '<div class="section row"><h2>Kategorilere Göre Keşfet</h2>' +
    btn('Ürün Bulucu', 'start()', 'primary') +
    '</div>' +
    grid(ids.slice(5).map((c) => best(c)[0]));
  carousel();
}
let filters = {
    t: params.get('type') ? [params.get('type')] : [],
    b: [],
    color: [],
  },
  page = 1,
  columns = 4;
const facet = (p, k) => (k == 'color' ? p.props.color : p[k]);
function toggleFilter(k, v) {
  let a = filters[k];
  filters[k] = a.includes(v) ? a.filter((x) => x != v) : a.concat(v);
  page = 1;
  listing();
}
function listing() {
  let source = cat ? best(cat) : find();
  if (cat)
    source.sort(
      (p, q) =>
        Number(compatible(q, pref(cat))) - Number(compatible(p, pref(cat)))
    );
  source = source.filter((x, i) => source.findIndex((p) => p.u == x.u) == i);
  let a = source.filter((p) =>
    Object.keys(filters).every(
      (k) => !filters[k].length || filters[k].includes(facet(p, k))
    )
  );
  let pr = pref(cat);
  if (pr.mode == 2 && a.some((p) => p.d)) a = a.filter((p) => p.d);
  if (sort)
    a.sort((p, q) =>
      sort == 3 ? q.d - p.d : (p.p - q.p) * (sort == 1 ? 1 : -1)
    );
  let title = esc(cats[cat] || query),
    pages = Math.ceil(a.length / 16);
  document.title = title + ' | Özdilekteyim';
  let side = Object.entries({ t: 'Kategori', b: 'Markalar', color: 'Renk' })
    .map(([k, n]) => {
      let vs = unique(source.map((p) => facet(p, k)).filter(Boolean));
      return vs.length
        ? '<details open><summary>' +
            n +
            '</summary>' +
            vs
              .map(
                (v) =>
                  '<label><input type="checkbox" ' +
                  (filters[k].includes(v) ? 'checked' : '') +
                  ' onchange="toggleFilter(\'' +
                  k +
                  '\',this.value)" value="' +
                  esc(v) +
                  '">' +
                  esc(v) +
                  ' <small>' +
                  source.filter((p) => facet(p, k) == v).length +
                  '</small></label>'
              )
              .join('') +
            '</details>'
        : '';
    })
    .join('');
  const matches = a.filter((p) => compatible(p, pr));
  let count =
    cat && checks(by(cat)[0]).length
      ? matches.length + ' tam eşleşme · ' + a.length + ' ürün'
      : a.length + ' ürün';
  let batch = a.slice((page - 1) * 16, page * 16);
  let rows = cat ? inlineCards(batch) : batch.map(card).join('');
  main.innerHTML =
    '<div class="listing"><div class="facets">' +
    btn('☰ Tüm Kategoriler', 'choose()') +
    (cat ? rail() : '') +
    side +
    btn(
      'Filtreleri temizle',
      'filters={t:[],b:[],color:[]};page=1;listing()',
      'accent'
    ) +
    '</div><div class="listingbody">' +
    (cat
      ? '<div class="crumb">' +
        btn('Ana Sayfa', 'home(market)') +
        ' › ' +
        title +
        '</div>' +
        wizard(source)
      : promo()) +
    '<div class="row listhead"><h3>' +
    title +
    '</h3><span>' +
    count +
    '</span></div>' +
    '<div class="bar row"><div>' +
    btn('▥', 'columns=3;listing()') +
    btn('▦', 'columns=4;listing()') +
    btn('Filtreler', 'main.classList.toggle("filtersOpen")', 'filterMobile') +
    '</div><div>' +
    Array.from({ length: pages }, (_, i) =>
      btn(
        i + 1,
        'page=' + (i + 1) + ';listing();scrollTo(0,0)',
        page == i + 1 ? 'active' : ''
      )
    ).join('') +
    '</div><select onchange="sort=this.selectedIndex;page=1;listing()">' +
    ['Sırala: Akıllı Sıralama', 'Fiyat artan', 'Fiyat azalan', 'En çok indirim']
      .map(
        (n, i) =>
          '<option ' + (sort == i ? 'selected' : '') + '>' + n + '</option>'
      )
      .join('') +
    '</select></div><div class="grid" style="--cols:' +
    columns +
    '">' +
    rows +
    '</div>' +
    (!rows.length
      ? btn('Sonuç bulunamadı. Özdilek’e sor →', 'ask(query)', 'primary')
      : '') +
    '</div></div>';
  refreshFav();
}
function productPage(p) {
  document.title = p.n + ' | Özdilekteyim';
  const images = [p.im, p.gallery].filter(Boolean),
    color = p.props.color,
    props = Object.entries(p.props).filter(([k]) => k !== 'color');
  const similar = by(p.c)
    .filter((x) => x.id != p.id)
    .sort((x, y) => (y.t == p.t) - (x.t == p.t) || score(y) - score(x));
  const name = esc(p.n),
    brand = esc(p.b);
  main.innerHTML =
    '<div class="crumb">' +
    btn('Ana Sayfa', 'home(market)') +
    ' › ' +
    btn(cats[p.c], 'go(cat)') +
    ' › ' +
    btn(p.t, 'go(cat,current.t)') +
    ' › <b>' +
    name +
    '</b></div><div class="pdp"><div class="gallery"><div class="thumbs">' +
    images
      .map((x, i) =>
        btn(photo(x, name), 'swap(' + i + ')', i ? '' : 'selected')
      )
      .join('') +
    '</div><div class="large">' +
    btn(photo(p.im, name), 'zoomPhoto()', 'zoom', 'Büyüt') +
    '<div class="badges">' +
    p.tags.map((t) => '<span>◆ ' + esc(t) + '</span>').join('') +
    '</div></div></div><section class="info">' +
    (p.tags.length
      ? '<div class="offer">● &nbsp; ' + esc(p.tags.join(' · ')) + '</div>'
      : '') +
    '<h1>' +
    (brand && name.startsWith(brand)
      ? '<b>' + brand + '</b>' + name.slice(brand.length)
      : name) +
    '</h1><div class="properties">' +
    props
      .map(
        ([k, v]) => '<div><small>' + esc(k) + '</small><br>' + esc(v) + '</div>'
      )
      .join('') +
    '</div><div class="cost"><strong>' +
    tl(p.p) +
    '</strong> ' +
    (p.old > p.p ? '<del>' + tl(p.old) + '</del> ' : '') +
    (p.d ? ' <b>%' + p.d + ' İndirim</b>' : '') +
    '</div>' +
    (color
      ? '<div class="variant">Renk: <span>' +
        esc(color) +
        '</span>' +
        btn(photo(p.im, name), 'swap(0)') +
        '</div>'
      : '') +
    '<div>Teslimat Yöntemi</div><div class="delivery">' +
    ['Eve teslim', 'Mağazadan Teslim Al']
      .map((s, i) =>
        btn(
          (i ? '▣' : '◉') + ' &nbsp;' + s,
          'delivery(' + i + ')',
          i ? '' : 'selected'
        )
      )
      .join('') +
    '</div><div class="buy">' +
    btn('Sepete Ekle', 'add(current.id)', 'primary') +
    heart(p) +
    '</div><section id="echo"></section><details class="spec" open><summary>Ürün Özellikleri</summary><p>' +
    [...p.group, brand, color].filter(Boolean).map(esc).join(' · ') +
    '</p><a href="https://www.ozdilekteyim.com/' +
    esc(p.u) +
    '" target="_blank" rel="noopener">Özdilekteyim’de incele ↗</a></details></section></div><h2 class="section">Benzer Ürünler</h2>' +
    grid(similar.slice(0, 5)) +
    '<h2 class="section">Bunları da Beğenebilirsiniz</h2>' +
    grid(
      similar
        .filter((x) => x.t != p.t && !similar.slice(0, 5).includes(x))
        .slice(0, 5)
    );
  echo();
}
function delivery(i) {
  document
    .querySelectorAll('.delivery button')
    .forEach((b, j) => b.classList.toggle('selected', i == j));
}
function swap(i) {
  document.querySelectorAll('.thumbs button').forEach((b, j) => {
    b.classList.toggle('selected', i == j);
    if (i == j) $('.zoom img').src = b.firstChild.src;
  });
}
function zoomPhoto() {
  modal(
    'Ürün Görseli',
    '<img style="margin:auto" src="' + $('.zoom img').src + '">',
    true
  );
}
function updateEcho(k, v) {
  let a = { mode: 0, ...pref(cat), [k]: v };
  if (k == 't') {
    delete a.color;
    delete a.brand;
    if (!by(cat).some((x) => x.t === v && inGroup(x, a.use))) delete a.use;
  }
  remember(cat, a);
  echo();
}
function echo() {
  const p = current,
    a = pref(cat),
    r = checks(p),
    yes = r.every(([ok]) => ok),
    alt = best(cat).find((x) => score(x) > score(p) && x.id != p.id);
  let same = by(cat).filter((x) => x.t === (a.t || p.t)),
    colors = unique(same.map((x) => x.props.color).filter(Boolean)),
    brands = unique(same.map((x) => x.b).filter(Boolean));
  let k, q, opts;
  if (a.t === undefined) {
    k = 't';
    q = 'Hangi ürünü arıyorsun?';
    opts = unique(
      [p, ...by(cat)].filter((x) => inGroup(x, a.use)).map((x) => x.t)
    );
  } else if (a.max === undefined) {
    k = 'max';
    q = 'Bütçen ne kadar?';
    opts = [...budgets(cat, a.t), 0];
  } else if (colors.length > 1 && a.color === undefined) {
    k = 'color';
    q = 'Bir renk tercihin var mı?';
    opts = [...colors, ''];
  } else if (brands.length > 1 && a.brand === undefined) {
    k = 'brand';
    q = 'Hangi markayı tercih edersin?';
    opts = [...brands, ''];
  }
  $('#echo').innerHTML =
    '<div class="row"><b class="accent">✦ Poltio Echo</b>' +
    btn('Yeniden başla', 'remember(cat,{mode:0});echo()', 'reset') +
    '</div><h3>' +
    (!r.length
      ? 'Bu ürün sana uygun mu?'
      : yes
        ? 'Tam sana göre'
        : alt
          ? 'Sana daha uygun bir seçenek var'
          : 'Bazı tercihlerine uymuyor') +
    '</h3>' +
    r
      .map(
        ([ok, n]) =>
          '<div class="check ' +
          (ok ? 'yes' : 'no') +
          '">' +
          (ok ? '✓' : '✕') +
          ' &nbsp;' +
          esc(n) +
          '</div>'
      )
      .join('') +
    (alt ? '<div class="alternative">' + line(alt) + '</div>' : '') +
    (q
      ? '<p>' +
        q +
        '</p><div class="quick">' +
        opts
          .map((v) =>
            btn(
              k == 'max'
                ? v
                  ? tl(v) + ' altı'
                  : 'Sınır yok'
                : esc(v || 'Fark etmez'),
              'updateEcho("' + k + '",' + JSON.stringify(v) + ')',
              'pill'
            )
          )
          .join('') +
        '</div>'
      : '') +
    btn('Özdilek’e sor →', 'ask("",cat)', 'accent');
}
header();
$('footer').innerHTML =
  '<div class="wrap"><div>' +
  photo('logo.svg', 'Özdilekteyim') +
  '<p>Poltio konsept demosu</p></div><div><b>Alışveriş</b>' +
  btn('Mağaza', 'home()') +
  btn('Gusto Market', 'home(true)') +
  btn('Tüm Kategoriler', 'choose()') +
  '</div><div><b>Keşfet</b>' +
  btn('Ürün Bulucu', 'start()') +
  btn('AI Search', 'ask()') +
  btn('Outlet', 'start(2)') +
  '</div><div><b>Hesabım</b>' +
  btn('Profilim', 'profile()') +
  btn('Favorilerim', 'basket(false)') +
  btn('Sepetim', 'basket(true)') +
  '</div></div><p>Poltio demo · Fiyatlar ve kampanyalar örnektir. Gerçek sipariş alınmaz.</p>';
const menu = document.createElement('div');
menu.className = 'mega';
$('header').append(menu);
let menuTimer;
const dismiss = () => {
  clearTimeout(menuTimer);
  menu.innerHTML = '';
};
if (matchMedia('(hover:hover)').matches) {
  document.querySelectorAll('nav button').forEach((b) => {
    const id = Number(b.getAttribute('onclick').match(/go\((\d+)/)?.[1]);
    if (!id) return;
    b.onmouseenter = () => {
      clearTimeout(menuTimer);
      menuTimer = setTimeout(() => {
        const item = best(id)[0];
        menu.innerHTML =
          '<div class="wrap"><div><h3>' +
          cats[id] +
          '</h3><div class="subnav">' +
          types(id)
            .map((v, i) =>
              btn(v, 'go(' + id + ',types(' + id + ')[' + i + '])')
            )
            .join('') +
          '</div>' +
          btn('Tümünü gör →', 'go(' + id + ')', 'accent') +
          '</div>' +
          (item ? btn(image(item), 'go(' + id + ')') : '') +
          '<div class="stack">' +
          btn('✦ Ürün Bulucu', 'dismiss();mode=0;pick(' + id + ')', 'primary') +
          btn('Özdilek’e sor →', "dismiss();ask(''," + id + ')', 'accent') +
          '</div></div>';
      }, 220);
    };
    b.onmouseleave = () => clearTimeout(menuTimer);
  });
  $('header').onmouseleave = dismiss;
  $('.middle').onmouseenter = dismiss;
  document.addEventListener('keydown', (e) => {
    if (e.key == 'Escape') dismiss();
  });
}
if (current) productPage(current);
else if (cat || query) listing();
else landing();
refreshFav();
document.body.insertAdjacentHTML(
  'beforeend',
  '<div class="fixedtools">' +
    btn('✦ Ürün Bulucu', 'start()') +
    btn('✦ AI Search', 'ask()') +
    '</div>'
);
if (cat) {
  const el = document.createElement('button');
  el.className = 'launch';
  el.innerHTML =
    '<i>✦</i><span><b>' +
    cats[cat] +
    ' Asistanı</b><small>Doğru ürünü birlikte bulalım →</small></span>';
  el.onclick = () => openGuide(cat);
  document.body.append(el);
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    state = readState();
    if (current) echo();
    else if (cat || query) listing();
    else {
      landing();
      samples();
    }
    refreshFav();
  }
});
