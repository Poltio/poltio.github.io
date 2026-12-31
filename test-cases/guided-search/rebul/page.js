(function () {
  const { ICON, card, esc } = Ui;
  const LOGO = 'https://d3b8d9.cdn.akinoncloud.com/products/2025/09/10/34/8ef59f42-6198-4f00-a2b3-8da6eb694958.jpg';
  const NAV = ['Hediyeler', 'Parfüm', 'Mum', 'Ev Dekorasyonu', 'Banyo ve Vücut'];
  const params = new URLSearchParams(location.search);
  const $ = (s) => document.querySelector(s);

  const search = $('.t-search');
  // The live site's own markup for the two search icons: same handler, no class or id worth selecting.
  $('#top').outerHTML = `<div class="demo-bar">Poltio konsept demosu · Atelier Rebul mağazası değildir, ödeme kapalıdır</div>
    <header class="site-header rb-header">
      <div class="wrap site-header__bar">
        <div class="site-header__left">
          <form id="SearchForm" class="hide-mobile" onsubmit="return false">
            <button type="button" class="icon-btn t-icon" aria-label="Ara" onclick="pcToggleSearchBox(event || window.event)">${ICON.search}</button>
          </form>
          <i class="icon-btn t-icon hide-desktop" onclick="pcToggleSearchBox(event || window.event)">${ICON.search}</i>
        </div>
        <a class="logo logo--img" href="index.html" aria-label="Atelier Rebul, test ana sayfası"><img src="${LOGO}" alt="" width="120" height="21"></a>
        <div class="site-header__right"><span class="hdr-icons" aria-hidden="true">
          <span class="icon-btn">${ICON.user}</span><span class="icon-btn">${ICON.bag}</span>
        </span></div>
      </div>
      <nav class="nav rb-nav hide-mobile" aria-label="Ana menü">${NAV.map((n) => `<a href="list.html?search_text=${encodeURIComponent(n)}">${n}</a>`).join('')}</nav>
    </header>`;

  if (search) {
    $('.site-header__left').replaceChildren();
    $('.site-header__bar').after(search);
    search.insertAdjacentHTML('afterbegin', ICON.search);
    for (const name of ['sdk', 'poltio_widget', 'poltio_search_preview']) {
      if (!params.has(name)) continue;
      const hidden = document.createElement('input');
      hidden.type = 'hidden';
      hidden.name = name;
      hidden.value = params.get(name);
      search.append(hidden);
    }
  }

  // Both demos use the same signed [onclick^="pcToggleSearchBox"] preview selector.
  window.pcToggleSearchBox = (trigger) => {
    if (trigger instanceof HTMLInputElement) return trigger.focus();
    const shown = $('#pc_instant_search_box');
    if (shown) return shown.remove();
    document.body.insertAdjacentHTML(
      'beforeend',
      `<div id="pc_instant_search_box" role="dialog" aria-label="Mağazanın kendi araması">
        <form action="list.html"><input type="search" name="search_text" aria-label="Ürün ara" placeholder="Mağazanın kendi araması" autocomplete="off">
          ${['sdk', 'poltio_widget'].filter((n) => params.has(n)).map((n) => `<input type="hidden" name="${n}" value="${esc(params.get(n))}">`).join('')}
          <button class="btn">Ara</button></form>
      </div>`
    );
    const box = $('#pc_instant_search_box');
    box.addEventListener('click', (e) => e.target === box && box.remove());
    box.addEventListener('keydown', (e) => e.key === 'Escape' && box.remove());
    box.querySelector('input').focus();
  };

  // The cards link to the demo store's product pages.
  const cards = (list) =>
    list.map((p) => card(p).replaceAll('href="pdp.html', 'href="../../../store-front/rebul/pdp.html')).join('');
  const products = [...CATALOG.products].sort((a, b) => a.pop - b.pop);

  if ($('[data-shelf]')) $('[data-shelf]').innerHTML = cards(products.slice(0, 8));
  if ($('[data-grid]')) {
    const text = (params.get('search_text') || '').trim();
    const low = (s) => s.toLocaleLowerCase('tr-TR');
    const words = low(text).split(/\s+/).filter((w) => !['bir', 've'].includes(w));
    const about = (p) => low([p.name, p.form, p.notes, ...p.fam, CATALOG.categories.find((c) => c.key === p.category)?.nav].join(' '));
    const found = products.filter((p) => words.every((w) => about(p).includes(w)));
    $('[data-headline]').textContent = text ? `“${text}” için sonuçlar` : 'Tüm ürünler';
    $('[data-count]').textContent = `${found.length} ürün`;
    $('[data-grid]').innerHTML = cards(found);
  }
})();
