/* Poltio Echo: a personal verdict on this product, written from the shopper's answers.
   In the demo the "LLM" text is templated and streamed in. */
(function (root) {
  const esc = s => root.Ui.esc(s);
  const HIDE_KEY = 'tkn.echoHidden';
  const VERDICT = { great: ['ok', 'Tam sana göre'], good: ['warn', 'Uygun, bir eksiğiyle'], other: ['bad', 'Muhtemelen sana göre değil'] };
  const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' ve ' + arr[arr.length - 1];
  const Q = k => root.CATALOG.questions.find(x => x.key === k);
  const title = (key, value) => ((Q(key) || { answers: [] }).answers.find(x => x.key === value) || { title: value }).title;
  const lc = s => root.Ui.lc(s);
  const cap = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

  function hidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return false; } }
  function setHidden(v) { try { v ? sessionStorage.setItem(HIDE_KEY, '1') : sessionStorage.removeItem(HIDE_KEY); } catch (e) {} }

  const WHO = { 1: '1–2 kişilik bir ev', 3: '3–4 kişilik bir aile', 5: '5 kişi ve üzeri bir aile' };
  const HOUSE = 'Hane', ECO = 'Ekosistem', BUDGET = 'Bütçe';
  function houseRow(p, h) {
    const size = p.facts[0];
    if (p.tags.household.includes(h)) return ['ok', HOUSE, `${size}: ${WHO[h]} için doğru boyut`];
    const small = Math.max(0, ...p.tags.household.map(Number)) < +h;
    return ['bad', HOUSE, `${size}: ${WHO[h]} için ${small ? 'küçük kalır' : 'gereğinden büyük'}`];
  }
  function ecoRow(p, e) {
    const apple = p.brand === 'Apple';
    if (e === 'apple') return apple ? ['ok', ECO, 'Apple cihazlarınla tam uyumlu'] : p.tags.eco.includes('apple') ? ['ok', ECO, 'iPhone ile de çalışır'] : ['bad', ECO, `${p.facts.includes('Android') ? 'Android' : 'Windows'} cihaz: Apple ekosisteminin dışında`];
    return !apple ? ['ok', ECO, 'Android / Windows dünyanla uyumlu'] : p.tags.eco.includes('other') ? ['ok', ECO, 'Android ile de çalışır'] : ['bad', ECO, 'Apple cihazı: Android / Windows ile tam uyumlu değil'];
  }
  function budgetRow(p, b) {
    const R = root.CATALOG.RANGE[p.category];
    const ok = root.Match.fits(p, 'budget', b);
    const S = root.Ui.short;
    if (b === 'eco') return ok ? ['ok', BUDGET, `${S(R.t1)} altı uygun fiyatlı segmentte`] : ['bad', BUDGET, `Uygun fiyat bandının ${S(p.price - R.t1)} üzerinde`];
    if (b === 'mid') return ok ? ['ok', BUDGET, `${S(R.t2)} altında, orta segment`] : ['bad', BUDGET, `Orta segmentin ${S(p.price - R.t2)} üzerinde`];
    return ok ? ['ok', BUDGET, 'Kategorisinin üst segmentinde'] : ['bad', BUDGET, 'Üst segment değil: daha iddialı modeller var'];
  }
  const gbFact = p => p.facts.find(f => /GB|TB/.test(f)) || 'Depolama';
  // What each must-have means on this product, met or not.
  const PR = {
    deal: [p => `%${root.Ui.off(p)} indirimli: ${root.Ui.short(p.was - p.price)} kazancın var`, () => 'Şu an kampanyada değil'],
    rated: [p => `${p.reviews} değerlendirmede ${p.rating.toFixed(1)} puan`, p => p.reviews ? `${p.rating.toFixed(1)} puan, ${p.reviews} değerlendirme: daha çok beğenilenler var` : 'Henüz yeterli değerlendirme yok'],
    performance: [() => 'Güçlü işlemci, akıcı kullanım', () => 'Giriş / orta seviye performans'],
    camera: [() => 'Sınıfının üst seviye kamera sistemi', () => 'Kamerası sınıfının en iyisi değil'],
    storage: [p => `${gbFact(p)}: fotoğraf ve uygulamalara bol alan`, p => `${gbFact(p)}: alan kısa sürede dolabilir`],
    gaming: [p => p.category === 'tv' ? 'Oyun için yüksek yenileme hızı / OLED panel' : 'Ekran kartlı, oyun için tasarlanmış', p => p.category === 'tv' ? 'Oyun odaklı bir panel değil' : 'Ekran kartı yok: oyun için zayıf'],
    portable: [() => 'Hafif ve kolay taşınır', () => 'Taşınabilirlikten çok ekran boyutuna odaklı'],
    anc: [() => 'Aktif gürültü engelleme var', () => 'Aktif gürültü engelleme yok'],
    battery: [() => 'Tek şarjla günlerce kullanım', () => 'Pil genelde 1–2 gün dayanır'],
    smart: [() => 'Uygulama / Wi-Fi ile kontrol', () => 'Akıllı bağlantı özelliği yok'],
    energy: [() => 'Enerji verimli (inverter / üst enerji sınıfı)', () => 'Daha verimli modeller var'],
    quiet: [() => 'Sessiz çalışma teknolojisi', () => 'Sessizlikte öne çıkan bir model değil'],
    nofrost: [() => 'No Frost: karlanma yapmaz, buz çözmek gerekmez', () => 'No Frost değil: zaman zaman buz çözmek gerekir'],
    steam: [() => 'Buhar programı: daha az ütü', () => 'Buhar programı yok'],
    dry: [() => 'Kapak otomatik açılır, bulaşıklar daha iyi kurur', () => 'Otomatik kapak açma yok'],
    mop: [() => 'Islak temizlik de yapar', () => 'Islak temizlik yok'],
    pet: [() => 'Evcil hayvan tüyüne karşı güçlü emiş', () => 'Tüy için özel başlık / güç yok'],
    milk: [() => 'Latte ve cappuccino’yu tek tuşla yapar', () => 'Süt köpürtme sistemi yok'],
    care: [() => 'Saç dostu teknoloji (iyonik / ısı kontrolü)', () => 'Saç koruma teknolojisi öne çıkmıyor'],
  };

  /* Check rows [state, label, value]: household, ecosystem, budget, each must-have, then the category's own answers. */
  function checks(p, a) {
    const M = root.Match, rows = [];
    a = M.forCat(a, p.category); // only what was said for this kind of product (plus household and ecosystem)
    const keys = M.keysFor(p.category);
    if (keys.includes('household') && a.household) rows.push(houseRow(p, a.household));
    if (keys.includes('eco') && a.eco && a.eco !== 'any') rows.push(ecoRow(p, a.eco));
    if (a.budget && a.budget !== 'any') rows.push(budgetRow(p, a.budget));
    for (const v of M.relevant(p, M.values(a, 'priorities'))) {
      const ok = p.tags.priorities.includes(v);
      rows.push([ok ? 'ok' : 'bad', title('priorities', v), PR[v][ok ? 0 : 1](p)]);
    }
    for (const k of keys.filter(k => !['household', 'eco', 'budget', 'priorities'].includes(k) && a[k])) {
      const ok = M.fits(p, k, a[k]);
      const have = (p.tags[k] || []).map(v => title(k, v));
      rows.push([ok ? 'ok' : 'bad', Q(k).short, ok ? title(k, a[k]) : `${title(k, a[k])} istedin; bu model ${lc(have.join(' / '))}`]);
    }
    return rows;
  }

  /* Verdict label plus a plain sentence naming what matched and what didn't. */
  function verdict(p, a) {
    a = root.Match.forCat(a, p.category);
    const rows = checks(p, a);
    // A product that misses the household size, the ecosystem or the budget never "fits with a trade-off".
    const hard = rows.some(r => r[0] === 'bad' && [BUDGET, HOUSE, ECO].includes(r[1]));
    const ok = rows.filter(r => r[0] === 'ok').map(r => lc(r[2]));
    const bad = rows.filter(r => r[0] === 'bad').map(r => lc(r[2]));
    const tier = hard || bad.length > 1 || !ok.length ? 'other' : bad.length ? 'good' : 'great';
    const [cls, label] = VERDICT[tier];
    const text = tier === 'great' ? `Bu ürün tam sana göre. Bize söylediğin her şeyi karşılıyor: ${list(ok)}.`
      : tier === 'good' ? `Uygun, ama bir eksiği var. ${cap(list(ok))}; ancak: ${bad[0]}.`
      : `Bu model muhtemelen sana göre değil: ${list(bad.slice(0, 2))}.`;
    return { tier, cls, label, text };
  }

  let timer;
  function stream(el, html) {
    clearInterval(timer);
    const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.innerHTML = html; return; }
    const plain = html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    let i = 0;
    el.classList.add('typing');
    timer = setInterval(() => {
      i += 3;
      if (i >= plain.length) { clearInterval(timer); el.innerHTML = html; el.classList.remove('typing'); return; }
      el.textContent = plain.slice(0, i);
    }, 16);
  }

  const MARK = '<span class="echo-mark"><span class="echo-dot" aria-hidden="true"></span>Echo <small>by Poltio</small></span>';

  /* This category's questions still open: its kind questions, then household / ecosystem if they matter, budget, must-haves. */
  function open(p, a) {
    const keys = root.Match.keysFor(p.category);
    const own = root.Profile.catQuestions(p.category);
    const order = [...own.filter(q => !['budget', 'priorities'].includes(q.key)), ...['household', 'eco'].filter(k => keys.includes(k)).map(Q), ...own.filter(q => ['budget', 'priorities'].includes(q.key))];
    return { own, missing: order.filter(q => !a[q.key]) };
  }
  // Answers go to this product's category: a budget given here is a laptop budget, not a fridge one.
  const ask = (slot, p, q) => root.Question.render(slot, q, null, v => v && root.State.setAnswer(q.key, v, 'pdp', p.category), { variant: 'inline' });

  /* render(container, product, answers) */
  function render(el, p, a) {
    a = root.Match.forCat(a, p.category);
    if (hidden()) {
      el.innerHTML = '<button class="link-btn echo-restore" type="button">Echo’nun yorumunu göster</button>';
      el.querySelector('button').addEventListener('click', () => { setHidden(false); render(el, p, a); });
      return;
    }
    const c = root.CATALOG.categories.find(x => x.key === p.category);
    const { own, missing } = open(p, a);
    // A new kind of product starts a new profile: no verdict until the shopper said something about this category.
    if (!own.some(q => a[q.key]) && missing.length) {
      const known = ['household', 'eco'].filter(k => a[k] && root.Match.keysFor(p.category).includes(k)).map(k => k === 'household' ? `${title(k, a[k])} evde` : `${title(k, a[k])} ekosistemi`);
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}<span class="verdict v-warn">${missing.length} kısa soru</span></div>
        <div class="echo__bd"><p class="echo__msg"><strong>${esc(c.plural)} için seni henüz tanımıyoruz.</strong> Birkaç kısa soruyu yanıtla, Echo bu ürünün sana uygun olup olmadığını söylesin.${known.length ? ` ${esc(cap(list(known)))} cevabını hatırlıyoruz.` : ''}</p><div data-echo-q></div></div></div>`;
      ask(el.querySelector('[data-echo-q]'), p, missing[0]);
      return;
    }
    const v = verdict(p, a);
    const top = root.Profile.bestVisible(a, p.category);
    const alt = top && top.id !== p.id && root.Match.score(top, a) > root.Match.score(p, a) ? top : null;
    const icon = { ok: '✓', bad: '✕', warn: '!' };
    const aria = { ok: 'Uygun', bad: 'Uygun değil', warn: 'Kontrol et' };
    el.innerHTML = `<div class="echo">
      <div class="echo__hd">${MARK}<span class="verdict v-${v.cls}">${v.label}</span></div>
      <div class="echo__bd">
        <p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${checks(p, a).map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${aria[c[0]]}">${icon[c[0]]}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${missing.length ? `<div class="echo__more"><p>${esc(c.plural)} için bir soru daha: Echo daha isabetli olsun</p><div data-echo-q></div></div>` : ''}
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.art(alt)}</span><span class="echo__alt-tx"><small>Senin için önerimiz</small><b>${esc(alt.name)}</b><span>${root.Ui.price(alt.price)}, ${root.Match.tier(alt, a) === 'great' ? 'her şeyi karşılıyor' : 'sana daha uygun'}</span></span><span class="echo__alt-go">İncele →</span></a>` : ''}
      </div>
      <div class="echo__ft"><button class="link-btn" type="button" data-open="profile">Cevaplarımı düzenle</button><button class="link-btn muted" type="button" data-hide>Bu ziyarette gizle</button></div>
    </div>`;
    if (missing.length) ask(el.querySelector('[data-echo-q]'), p, missing[0]);
    const [first, ...rest] = v.text.split(/(?<=[.:;]) /);
    stream(el.querySelector('[data-msg]'), `<strong>${esc(first)}</strong> ${esc(rest.join(' '))}${alt && v.tier !== 'great' ? ' Aşağıdaki önerimiz sana daha uygun.' : ''}`);
    el.querySelector('[data-hide]').addEventListener('click', () => { setHidden(true); render(el, p, a); });
  }

  const Echo = { render, checks, verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = Echo;
  else root.Echo = Echo;
})(typeof window !== 'undefined' ? window : globalThis);
