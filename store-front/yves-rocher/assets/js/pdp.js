/* Product page: Echo, and the product assistant box by the price (its own entry point, not the main search). */
(function () {
  const C = CATALOG, B = Brain, M = Memory, { esc, ICON } = Ui;
  const p = C.byId(new URLSearchParams(location.search).get('id'));
  if (!p) { location.replace('plp.html'); return; }
  const cat = C.CATS.find(c => c.key === p.cat);
  Shell.mount({ cat: p.cat });
  M.track({ ev: 'view', id: p.id });
  const $ = s => document.querySelector(s);
  const lc = s => String(s).toLocaleLowerCase('tr-TR');

  document.title = `${p.name} · Yves Rocher · Poltio konsept demosu`;
  $('[data-crumb]').textContent = p.name;
  Object.assign($('[data-crumb-cat]'), { textContent: cat.title, href: 'plp.html?cat=' + cat.key });
  $('[data-eyebrow]').textContent = p.brand || cat.title;
  $('[data-name]').textContent = p.name;
  $('[data-hero]').innerHTML = Ui.shot(p);
  $('[data-price]').innerHTML = Ui.priceHtml(p) + (p.ml ? ` <small>· ${esc(p.ml)} ml</small>` : '');
  $('[data-camps]').innerHTML = Ui.campaigns(p).map(c => `<li class="${c.personal ? 'is-personal' : ''}">${ICON.tag}${esc(c.title)}</li>`).join('');

  /* The site's description, in its own sections ("Kim İçin?", "İçeriği Nedir?"…). */
  const HEADS = ['Kim İçin?', 'Nedir?', 'İçeriği Nedir?', 'Ne İşe Yarar?', 'Ne Zaman ve Nasıl Kullanılır?', 'Rutin Önerisi', 'Menşei:'];
  const sections = {};
  (p.desc || '').split(new RegExp(`(${HEADS.map(h => h.replace('?', '\\?')).join('|')})`)).reduce((h, part) => { if (HEADS.includes(part)) return part; sections[h || 'Açıklama'] = ((sections[h || 'Açıklama'] || '') + part).replace(/●/g, '').trim(); return h; }, '');
  const facts = [['Cilt tipi', p.skin_type_fit], ['İhtiyaç', p.concern_tags], ['Kullanım', p.recommended_timing], ['Doku', p.enr && p.enr.texture], ['Öne çıkan içerik', p.enr && p.enr.ingredients],
    ['Koku ailesi', p.ana_nota], ['Koku', p.koku_detay], ['Bitkisel içerik', p.bitkisel_icerik], ['Yoğunluk', p.yogunluk && `${p.yogunluk}/4`], ['Parfümör', p.yaratici]].filter(f => f[1]);
  $('[data-tabs]').innerHTML = `<div class="pdp-desc">${Object.entries(sections).filter(([, v]) => v).map(([h, v]) => `<h3>${esc(h)}</h3><p>${esc(v)}</p>`).join('')}</div>
    ${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
    ${p.proposed ? '<p class="pdp-note">Yeni ürün: cilt tipi ve ihtiyaç eşlemesi Poltio önerisidir, Yves Rocher onayı bekliyor.</p>' : ''}`;

  /* ---------- Product assistant ---------- */
  const skin = C.isMoist(p) || !!p.concern_tags, perf = C.isPerfume(p);
  const CHIPS = perf ? ['Bana uygun mu?', 'Benzer kokular', 'Benzerleriyle karşılaştır', 'Yanında ne alınır?', 'Kampanyaya dahil mi?', 'Kalıcı mı?']
    : ['Cildime uygun mu?', 'Alternatifleri neler?', 'Benzerleriyle karşılaştır', 'Yanında ne kullanmalıyım?', 'Kampanyaya dahil mi?', 'Nasıl kullanılır?'];
  const box = $('[data-assist]');
  box.innerHTML = `<div class="pa__head">${ICON.spark}<b>Bu ürün hakkında sorun</b><small>Yapay zekâ · Poltio</small></div>
    <div class="pa__thread" data-pa-thread aria-live="polite"></div>
    <div class="pa__chips">${CHIPS.map(c => `<button type="button" data-pa="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <form class="pa__form" data-pa-form autocomplete="off"><label class="visually-hidden" for="pa-in">Bu ürün hakkında sorunuzu yazın</label>
      <input id="pa-in" placeholder="Örn. “Hassas ciltte kullanılır mı?”"><button class="btn">Sor</button></form>`;
  const thread = box.querySelector('[data-pa-thread]');
  box.addEventListener('click', e => { const b = e.target.closest('[data-pa]'); if (b) ask(b.dataset.pa); });
  box.querySelector('[data-pa-form]').addEventListener('submit', e => { e.preventDefault(); const i = e.target.querySelector('input'); if (i.value.trim()) { ask(i.value.trim()); i.value = ''; } });

  function similar() {
    const s = M.slots('self'), pr = M.profile('self');
    if (C.isMoist(p)) return B.moist(s, '').list.map(x => x.p).filter(x => x.id !== p.id);
    if (perf) {
      const fam = lc(p.ana_nota).split(/[ ,]/)[0];
      return B.perfume(s, { like: [], dislike: pr.dislike.map(x => x.n) }).list.map(x => x.p).filter(x => x.id !== p.id && lc(x.ana_nota).includes(fam));
    }
    return C.products.filter(x => x.id !== p.id && x.google_product_category === p.google_product_category);
  }
  function complements() {
    if (p.primary_routine_code) {
      const codes = [p.primary_routine_code, ...String(p.secondary_routine_codes || '').split(/,\s*/)].filter(Boolean);
      return C.products.filter(x => x.id !== p.id && x.google_product_category !== p.google_product_category && codes.includes(x.primary_routine_code))
        .sort((a, b) => (a.kullanimi || '').localeCompare(b.kullanimi || ''));
    }
    const line = p.name.split(/ EDP| EDT|-| Set/)[0].trim();
    return C.products.filter(x => x.id !== p.id && x.name.startsWith(line));
  }
  const cards = list => `<div class="pa__prods">${list.slice(0, 3).map(x => Ui.card(x, { camp: true })).join('')}</div>`;

  function answer(q) {
    const t = lc(q);
    const r = B.read(q);
    // "Kuru cildim var, uygun mu?": learn it first, then answer with it.
    Object.entries(r.slots).forEach(([k, v]) => M.set('self', k, v, `ürün sayfasında: “${q}”`));
    r.like.forEach(n => M.note('self', 'like', n, `ürün sayfasında: “${q}”`)); r.dislike.forEach(n => M.note('self', 'dislike', n, `ürün sayfasında: “${q}”`));
    if (/kampanya|indirim|fırsat/.test(t)) {
      const cs = Ui.campaigns(p);
      return cs.length ? `Evet. ${cs.map(c => `“${c.title}”${c.personal ? ' (size özel)' : c.source === 'demo' ? ' (demo)' : ''}`).join(', ')}.${cs.some(c => c.id === 'cilt2') ? ' Yanına bir cilt bakım ürünü daha eklerseniz %25 ek indirim sepette uygulanır.' : ''}${M.account() ? '' : ' Giriş yaparsanız size özel kampanyaları da gösteririm.'}`
        : 'Bu ürün şu an bir kampanyada değil.';
    }
    if (/karşılaştır|fark/.test(t)) {
      const alts = similar().slice(0, 2), rows = skin ? [['Fiyat', x => Ui.price(x.sale)], ['Cilt tipi', x => x.skin_type_fit], ['İhtiyaç', x => x.concern_tags], ['Doku', x => x.enr && x.enr.texture], ['Kullanım', x => x.recommended_timing]]
        : [['Fiyat', x => Ui.price(x.sale)], ['Koku', x => x.koku_detay], ['Nota', x => x.ana_nota], ['Yoğunluk', x => x.yogunluk && x.yogunluk + '/4'], ['Hacim', x => x.ml && x.ml + ' ml']];
      if (!alts.length) return 'Karşılaştırabileceğim benzer bir ürün bulamadım.';
      return { html: `<table class="pa__cmp"><tr><th></th>${[p, ...alts].map(x => `<th><a href="pdp.html?id=${x.id}">${esc(x.name)}</a></th>`).join('')}</tr>${rows.map(([k, f]) => `<tr><th>${k}</th>${[p, ...alts].map(x => `<td>${esc(f(x) || '—')}</td>`).join('')}</tr>`).join('')}</table>` };
    }
    if (/alternatif|benzer|yerine|başka/.test(t)) { const s = similar(); return s.length ? { text: `${M.slots('self').skin || M.profile('self').dislike.length ? 'Tercihlerinize göre' : 'Benzer'} seçenekler:`, html: cards(s) } : 'Benzer bir ürün bulamadım.'; }
    if (/yanında|birlikte|tamamla|rutin|ne kullan|ne alın/.test(t)) {
      const c = complements();
      return c.length ? { text: p.primary_routine_type ? `Bu ürün “${p.primary_routine_type}” rutininde. Rutini tamamlayan ürünler:` : 'Aynı kokunun diğer ürünleri:', html: cards(c) }
        : sections['Rutin Önerisi'] || 'Bu ürün için bir rutin önerisi yok.';
    }
    if (/uygun mu|uyar mı|bana göre|cildime|kullanabilir|kullanılır mı/.test(t) && !/nasıl/.test(t)) {
      const cs = Echo.checks(p);
      if (/hassas/.test(t) && skin) return /hassas/i.test(p.skin_type_fit + p.concern_tags) ? 'Evet, hassas ciltler için de uygun olarak eşlenmiş.' : `Hassas ciltler için özel olarak eşlenmemiş (${p.skin_type_fit}). Hassas cilt için Yatıştırıcı Krem - Bisabolol daha uygun olabilir.`;
      if (!cs.length) return { text: `Size uygun olup olmadığını söyleyebilmem için ${skin ? 'cilt tipinizi' : 'tercihlerinizi'} bilmem gerekiyor. Yazabilir (örn. “cildim kuru”) ya da 1 dakikalık testi çözebilirsiniz.`, html: `<button type="button" class="btn btn--ghost" data-finder="${Echo.finderFor(p)}">${esc(Finder.NAME[Echo.finderFor(p)])}</button>` };
      const bad = cs.filter(c => c[0] === 'bad');
      return bad.length ? `Tam uymayabilir: ${bad.map(c => `${lc(c[1])} (${c[3]}); bu ürün ${lc(c[2])}`).join('; ')}.` : `Evet: ${cs.map(c => lc(c[1])).join(', ')} için uygun. ${Ui.campaignLine(p) ? `Ayrıca “${Ui.campaignLine(p).short}” kampanyasında.` : ''}`;
    }
    if (/nasıl kullan|ne zaman|sabah|gece|akşam|uygula/.test(t)) return [sections['Ne Zaman ve Nasıl Kullanılır?'], p.recommended_timing && `Önerilen kullanım: ${p.recommended_timing}.`].filter(Boolean).join(' ') || 'Kullanım bilgisi bulunmuyor.';
    if (/kalıcı|yoğun|baskın|uzun süre/.test(t) && perf) return p.yogunluk ? `Yoğunluğu 4 üzerinden ${p.yogunluk}: ${['', 'hafif, tazeleyici', 'hafif-orta', 'orta, gün boyu fark edilir', 'yoğun ve kalıcı'][+p.yogunluk]}. ${p.koku_detay || ''}` : 'Yoğunluk bilgisi yok.';
    if (/içerik|içinde|içer|var mı|vitamin|hyaluron|asit|parfüm|alkol|vegan/.test(t)) {
      const ing = sections['İçeriği Nedir?'] || (p.enr && p.enr.ingredients) || p.bitkisel_icerik;
      const w = (t.match(/([a-zçğıöşü]{4,}) (var mı|içeriyor mu|içerir mi)/) || [])[1];
      if (w) return lc(p.desc + ' ' + p.name).includes(w.slice(0, 5)) ? `Evet, açıklamada “${w}” geçiyor. ${ing || ''}` : `Ürün açıklamasında “${w}” geçmiyor. ${ing ? 'İçeriği: ' + ing : ''}`;
      return ing || 'İçerik bilgisi bulunmuyor.';
    }
    // Anything else: the description sentence that shares most words with the question.
    const ws = t.split(/\s+/).filter(w => w.length > 3).map(w => w.slice(0, 5));
    const best = (p.desc || '').split(/(?<=[.!?])\s+|●/).map(s => ({ s, n: ws.filter(w => lc(s).includes(w)).length })).sort((a, b) => b.n - a.n)[0];
    return best && best.n ? best.s.trim() : null;
  }

  function ask(q) {
    const a = answer(q);
    M.log({ q, mode: 'pdp', intent: 'pdp', n: a ? 1 : 0, product: p.id });
    const d = document.createElement('div'); d.className = 'pa__turn';
    const text = a == null ? 'Bu soruya ürün bilgilerinde bir yanıt bulamadım; sorunuzu Yves Rocher ekibine iletmek üzere kaydettim.' : typeof a === 'string' ? a : a.text || '';
    d.innerHTML = `<p class="pa__q">${esc(q)}</p>${text ? `<p class="pa__a">${esc(text)}</p>` : ''}${a && a.html ? a.html : ''}`;
    thread.prepend(d);
  }

  function renderAll() {
    Echo.render($('[data-echo]'), p);
    const c = complements(), s = similar();
    $('[data-pairs-title]').textContent = p.primary_routine_type ? 'Rutininizi tamamlayın' : 'Benzer ürünler';
    $('[data-pairs]').innerHTML = (p.primary_routine_type ? c : s).slice(0, 4).map(x => Ui.card(x)).join('');
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-add]')) { M.add(p.id); Ui.toast(`Sepete eklendi · ${esc(p.name)} <a href="cart.html">Sepete git</a>`); } });
  M.onChange(renderAll);
  renderAll();
})();
