/* Category listing and the classic search's results page. A failed classic search offers the AI search. */
(function () {
  const C = CATALOG, { esc, ICON } = Ui;
  const params = new URLSearchParams(location.search);
  const q = params.get('q'), cat = C.CATS.find(c => c.key === params.get('cat'));
  Shell.mount({ cat: cat && cat.key });
  const $ = s => document.querySelector(s);
  const all = q ? C.classic(q) : cat ? C.products.filter(p => p.cat === cat.key) : C.products;
  const title = q ? `“${q}” için sonuçlar` : cat ? cat.title : 'Tüm ürünler';
  document.title = `${title} · Yves Rocher · Poltio konsept demosu`;
  $('[data-crumb]').textContent = title;
  $('[data-headline]').textContent = title;
  $('[data-count]').textContent = `${all.length} ürün`;
  $('[data-plp-ai]').innerHTML = q
    ? `<button type="button" class="plp__ask" data-ak-ask="${esc(q)}">${ICON.spark}<span><b>${all.length ? 'Daha iyi bir sonuç mu istiyorsunuz?' : 'Aradığınızı bulamadınız mı?'}</b> “${esc(q)}” aramasını yapay zekâya sorun; eksik bilgiyi sorup size uygun olanı seçsin.</span></button>`
    : cat && ['cilt', 'parfum'].includes(cat.key) ? `<button type="button" class="plp__ask" data-finder="${cat.key === 'cilt' ? 'a6bf82ae-d16d-4e2f-bc99-780a55cdf384' : '1e4f0949-51af-4512-b7f5-bc2217f91028'}">${ICON.spark}<span><b>${cat.key === 'cilt' ? 'Cildinize uygun rutini bulun' : 'Size uygun kokuyu bulun'}</b> 1 dakikalık testi çözün; ürün sayfalarında Echo neden size uygun olduğunu anlatsın.</span></button>` : '';
  function render() {
    const s = $('[data-sort]').value;
    const list = s === 'asc' ? all.slice().sort((a, b) => a.sale - b.sale) : s === 'desc' ? all.slice().sort((a, b) => b.sale - a.sale) : all;
    $('[data-grid]').innerHTML = list.map(p => Ui.card(p)).join('') || '<p class="plp__none">Sonuç bulunamadı.</p>';
  }
  $('[data-sort]').addEventListener('change', render);
  Memory.onChange(render);
  render();
})();
