(function () {
  Shell.mount({ page: 'home' });
  const P = CATALOG.products;
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const lc = s => String(s).toLocaleLowerCase('tr-TR');
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => P.find(p => p.id === id);
  const Q = k => CATALOG.questions.find(q => q.key === k);

  /* Atelier Rebul's own campaign photography (their CDN). */
  const CMS = f => 'https://d3b8d9-atelier.akinoncloudcdn.com/cms/' + f;
  const PHOTO = {
    perfume: [CMS('2024/11/22/39585e6c-2903-420a-b7c1-032e43724f31.jpg'), 'İstanbul Eau de Parfum'],
    gift: [CMS('2026/11/05/84aba6a9-dd4a-4d76-a1af-d937a52b338f.jpg'), 'Hediye Sanatı'],
    home: [CMS('2024/11/22/42742d34-2fd5-4be2-872c-c10c5fa75879.png'), 'Kokulu Mumlar'],
    mist: [CMS('2026/11/05/d0304799-bb11-4ade-bb46-1f3faad17aa0.jpg'), 'Saç & Vücut Misti'],
    candle: [CMS('2026/11/05/2127a511-c918-41cb-b128-3d2169c6e2ad.jpg')],
    wish: [CMS('2026/11/05/e0690adc-ca9a-492a-9ad6-38c61f1cbbc3.jpg')],
    artisanal: [CMS('2026/10/06/3baaa84b-a38b-4cbe-a0fd-ce48d7b3cb23.jpg')],
    cologne: [CMS('2025/02/24/8439808d-a50c-4b9a-a959-b644d3a65b1f.jpg')],
  };

  const TILES = {
    parfum: { title: 'İmza kokunuzu bulun', line: 'Koku ailesi, karakter, yayılım. Parfümünüzü birlikte seçelim.', photo: 'artisanal' },
    ev: { title: 'Evinizin kokusu', line: 'Mum ya da çubuklu oda kokusu; sevdiğiniz notalarla.', photo: 'home' },
    mist: { title: 'Gün boyu tazelik', line: 'Saç ve vücut mistleri: hafif, ferah, yaz kokuları.', photo: 'cologne' },
    hediye: { title: 'Hediye bulucu', line: 'Kime aldığınızı söyleyin, seti biz seçelim.', photo: 'gift' },
  };

  let idx = null, advanceKey = null, finishing = false, finishTimer = null;
  const profileId = () => State.isIncognito() + '|' + State.isOnboarded();
  let lastProfile = profileId();
  const ctx = () => ({ a: State.getAnswers(), log: State.getLog(), show: State.getShowAll() });
  const whyOf = (p, a) => Match.reasons(p, a).filter(r => r.ok && a[r.key] !== 'any').map(r => r.label);
  const gift = a => a.who === 'gift';

  /* ---------- hero: Atelier Rebul's dark campaign band, split: the Poltio panel left, a photo picked for the profile right ---------- */
  function setHeroPhoto(a) {
    const d = State.isOnboarded() ? Profile.discover(a, State.getLog(), State.getShowAll()) : null;
    const key = gift(a) ? 'gift' : d && d.cat === 'ev' ? 'home' : d && d.cat === 'mist' ? 'mist' : 'perfume';
    const img = $('[data-hero-img]');
    $('.h-hero').classList.toggle('is-personal', State.isOnboarded());
    $('[data-hero-cap]').textContent = PHOTO[key][1];
    if (img.dataset.key === key) return;
    img.dataset.key = key;
    img.classList.remove('is-in'); void img.offsetWidth; img.classList.add('is-in');
    img.src = PHOTO[key][0];
  }

  function swap(html, after) {
    const panel = $('[data-panel]');
    panel.classList.remove('is-in'); void panel.offsetWidth;
    panel.innerHTML = html;
    panel.classList.add('is-in');
    if (after) after(panel);
  }

  function renderOnboarding() {
    const { a } = ctx();
    const qs = Profile.onboardingQuestions(a);
    if (advanceKey !== null) {
      const from = qs.findIndex(q => q.key === advanceKey);
      idx = qs.findIndex((q, i) => i > from && !a[q.key]);
      advanceKey = null;
      if (idx === -1) return finish();
    }
    if (idx === null) { idx = qs.findIndex(q => !a[q.key]); if (idx === -1) return finish(); }
    if (idx >= qs.length) return finish();
    const q = qs[idx];
    swap(`<p class="panel__eyebrow">İmza Kokunu Bul</p>
      <h1 class="display panel__title">${gift(a) ? 'Ona özel <b>kokuyu</b> birlikte bulalım' : "'O' özel <b>kokuyu</b> birlikte keşfedelim"}</h1>
      <p class="panel__lede">Dört kısa soru; tüm mağaza size göre yeniden dizilsin.</p>
      <div class="panel__progress" role="list">${qs.map((x, i) => `<button type="button" role="listitem" class="${a[x.key] ? 'is-done' : ''}" data-go="${i}" aria-label="Soru ${i + 1}: ${esc(x.short)}${a[x.key] ? ', yanıtlandı' : ''}"${i === idx ? ' aria-current="step"' : ''}></button>`).join('')}</div>
      <div data-q></div>`, panel => {
      panel.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { idx = +b.dataset.go; renderOnboarding(); }));
      Question.render(panel.querySelector('[data-q]'), q, a[q.key], v => { advanceKey = q.key; State.setAnswer(q.key, v, 'onboarding'); },
        { variant: 'panel', onSkip: () => {
          const next = qs.findIndex((x, i) => i > idx && !a[x.key]);
          if (next === -1) finish(); else { idx = next; renderOnboarding(); }
        } });
    });
  }

  function finish() {
    if (finishing) return;
    finishing = true;
    const { a } = ctx();
    swap(`<div class="panel__ready" role="status"><p class="panel__eyebrow">Hazır</p><h1 class="display panel__title">${gift(a) ? 'Hediye mağazanız <b>hazır.</b>' : 'Mağazanız <b>hazır.</b>'}</h1>
      <p class="panel__lede">Aşağıdaki her şey artık ${gift(a) ? 'onun için' : 'sizin için'} seçildi.</p></div>`);
    const forProfile = profileId();
    finishTimer = setTimeout(() => {
      finishing = false; idx = null;
      if (profileId() === forProfile) State.setOnboarded(true);
    }, reduce ? 0 : 1400);
  }

  function renderPersonal() {
    const { a, log, show } = ctx();
    const d = Profile.discover(a, log, show);
    const next = Profile.nextQuestion(a, d && d.cat);
    const p = d && d.product;
    const why = p ? whyOf(p, a) : [];
    const acc = State.getAccount();
    swap(`<p class="panel__eyebrow">${acc ? `Merhaba ${esc(acc.name)}` : gift(a) ? 'Hediye modu' : 'Koku profiliniz'}</p>
      <h1 class="display panel__title">${gift(a) ? 'Onun için <b>seçtik</b>' : 'Sizin için <b>seçtik</b>'}</h1>
      ${p ? `<a class="pick" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="pick__art">${Ui.packshot(p)}</span>
        <span class="pick__tx"><b>${esc(p.name)}</b>
        ${why.length ? `<span class="pick__why">Çünkü: ${esc(why.slice(0, 3).join(', ').toLocaleLowerCase('tr-TR'))}</span>` : ''}
        <span class="pick__price">${Ui.priceHtml(p)}</span></span></a>` : ''}
      <div class="panel__next" data-q></div>
      <button class="link-btn panel__edit" data-open="profile">Koku profilim</button>`, panel => {
      const slot = panel.querySelector('[data-q]');
      if (next) Question.render(slot, next, null, v => State.setAnswer(next.key, v, 'home'), { variant: 'panel', sub: 'Daha iyi seçelim' });
      else slot.innerHTML = `<p class="panel__lede">Sormamız gerekenler bu kadar. Siz gezdikçe öğrenmeye devam edeceğiz.</p>`;
    });
  }

  /* ---------- shelf: the store's product-card row ---------- */
  function renderShelf() {
    const { a, show } = ctx();
    const ranked = Profile.navCategories(a).map(c => Match.rank(Profile.visibleIn(c.key, a, show).products, a, c.key).filter(p => !p.mini));
    const list = [];
    for (let i = 0; list.length < 4 && ranked.some(r => r[i]); i++) ranked.forEach(r => { if (r[i] && list.length < 4) list.push(r[i]); }); // best of each department, then the next best
    const personal = Object.keys(a).some(k => a[k] !== 'any' && k !== 'who');
    $('[data-shelf-title]').innerHTML = personal ? (gift(a) ? 'Onun için <b>seçtiklerimiz</b>' : 'Sizin için <b>seçtiklerimiz</b>') : 'Çok <b>sevilenler</b>';
    $('[data-shelf-sub]').textContent = personal ? 'Her bölümden profilinize en uygun olan.' : 'Bir soruyu yanıtlayın, bu sıra sizin olsun.';
    $('[data-shelf]').innerHTML = list.map(p => Ui.card(p, a)).join('');
  }

  /* ---------- the ritual: one scent, from the skin to the home to a gift ---------- */
  // Atelier Rebul builds collections around a scent (İstanbul as perfume, candle, diffuser, set); the ritual follows
  // the shopper's best perfume (or gift set) through its own line, and falls back to the best match elsewhere.
  function ritual(a, show) {
    const best = (cat, line, extra = () => true) => {
      const ranked = Match.rank(Profile.visibleIn(cat, a, show).products, a, cat).filter(extra);
      return (line && ranked.find(p => p.line === line && !p.mini)) || ranked.find(p => !p.mini) || ranked[0];
    };
    if (gift(a)) {
      const set = best('hediye');
      return [
        { title: 'Hediye', line: 'Özenle paketlenmiş, hazır bir set', photo: 'gift', pick: set },
        { title: 'Eşlik eden', line: 'Aynı koku, evinde de yaşasın', photo: 'candle', pick: best('ev', set && set.line) },
        { title: 'Küçük dokunuş', line: 'Çantaya sığan bir koku', photo: 'mist', pick: (set && P.find(p => p.line === set.line && p.mini && Profile.visible(p, a, show))) || best('mist') },
      ];
    }
    const perfume = best('parfum');
    return [
      { title: 'Tende', line: 'İmza kokunuz', photo: 'perfume', pick: perfume },
      { title: 'Evinizde', line: 'Aynı koku, evinizin havasında', photo: 'candle', pick: best('ev', perfume && perfume.line) },
      { title: 'Sevdiklerinize', line: 'Kokunuzu hediye edin', photo: 'wish', pick: best('hediye', perfume && perfume.line) },
    ];
  }

  function renderRoutine() {
    const { a, show } = ctx();
    const steps = ritual(a, show).filter(s => s.pick);
    const anchor = steps[0] && steps[0].pick;
    const same = steps.filter(s => anchor && s.pick.line === anchor.line).length;
    const said = ['fam', 'char', 'g'].filter(k => a[k] && a[k] !== 'any').map(k => lc(Match.label(k, a[k])));
    $('[data-routine-title]').innerHTML = gift(a) ? 'Hediyenin <b>ritüeli</b>' : 'Kokunuzun <b>ritüeli</b>';
    $('[data-routine-sub]').innerHTML = said.length
      ? `<b>${esc(said.join(', '))}</b> için seçildi${same > 1 ? `; ${esc(anchor.line)} kokusu tenden eve ${same} formda` : ''}. Verdiğiniz her yanıt bu seçimleri yeniler.`
      : 'Tek bir koku, tenden evinize ve sevdiklerinize. Yukarıdaki soruları yanıtlayın, ritüel sizin olsun.';

    $('[data-routine]').innerHTML = steps.map(({ title, line, photo, pick }, i) => {
      const why = whyOf(pick, a);
      const alts = Match.rank(Profile.visibleIn(pick.category, a, show).products, a, pick.category).filter(x => x.id !== pick.id && !x.mini).slice(0, 2);
      return `<li class="step${i % 2 ? ' step--flip' : ''}">
        <figure class="step__photo">
          <img src="${PHOTO[photo][0]}" alt="" loading="lazy">
          <figcaption class="step__name"><span class="step__n">${i + 1}</span>${esc(title)}</figcaption>
          <a class="step__pack" href="pdp.html?id=${encodeURIComponent(pick.id)}" aria-label="${esc(pick.name)}">${Ui.packshot(pick)}</a>
        </figure>
        <div class="step__body">
          <p class="step__line">${esc(line)}</p>
          <h3 class="step__title"><a href="pdp.html?id=${encodeURIComponent(pick.id)}">${esc(pick.name)}</a></h3>
          <p class="step__why">${why.length
            ? `<b>Neden sizin:</b> ${esc(lc(why.join(', ')))}.${i && anchor && pick.line === anchor.line ? ` ${esc(anchor.line)} kokusunun ${esc(lc(pick.set ? 'hediye seti' : pick.form))} hali.` : ''}`
            : `${esc(pick.blurb || pick.notes || pick.form)}`}</p>
          <p class="step__meta"><span class="step__price">${Ui.priceHtml(pick)}</span></p>
          <div class="step__cta">
            <button class="btn" data-add="${esc(pick.id)}">Sepete Ekle</button>
            <a class="btn btn--ghost" href="pdp.html?id=${encodeURIComponent(pick.id)}">İncele</a>
          </div>
          ${alts.length ? `<div class="step__alts"><span>Bunlar da size uyuyor</span><div class="alts">${alts.map(x => `<a class="alt" href="pdp.html?id=${encodeURIComponent(x.id)}"><span class="alt__art">${Ui.packshot(x)}</span><span class="alt__name">${esc(x.name)}</span><span class="alt__price">${Ui.price(x.price)}</span></a>`).join('')}</div></div>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- how can we help: one guided path per department ---------- */
  function renderHelp() {
    const { a, show } = ctx();
    const cats = Profile.navCategories(a);
    $('[data-help]').style.setProperty('--n', cats.length);
    $('[data-help]').innerHTML = cats.map(c => {
      const t = TILES[c.key];
      const keys = Match.keysFor(c.key);
      const done = keys.filter(k => a[k]).length;
      const s = Match.summary(Profile.visibleIn(c.key, a, show).products, a, c.key);
      const status = done ? `${keys.length} sorudan ${done} yanıtlandı · <b>${s.count} tam uyum</b>` : `${keys.length} kısa soru`;
      return `<article class="tile">
        <a class="tile__photo" href="plp.html?cat=${c.key}" tabindex="-1" aria-hidden="true"><img src="${PHOTO[t.photo][0]}" alt="" loading="lazy"></a>
        <h3 class="tile__title">${esc(t.title)}</h3>
        <p class="tile__line">${esc(t.line)}</p>
        <p class="tile__status">${status}</p>
        <a class="btn btn--ghost btn--block" href="plp.html?cat=${c.key}">${done ? 'Size uyanları gör' : 'Başla'}</a>
      </article>`;
    }).join('');
  }

  function renderShowAll() {
    const el = $('[data-home-showall]');
    const { a, show } = ctx();
    el.hidden = !(show && a.g && a.g !== 'any');
    if (!el.hidden) el.innerHTML = `<span><b>Tüm kokular</b> gösteriliyor · profiliniz ${esc(Profile.label(a))} olarak ayarlı</span><button class="btn btn--ghost" data-showall-off>Bana özel olanlara dön</button>`;
  }

  document.querySelector('[data-ak-home]').addEventListener('submit', e => {
    e.preventDefault(); const i = e.target.querySelector('input'); const v = i.value.trim(); if (v) { AskRebul.open(v); i.value = ''; }
  });

  function renderAll() {
    const { a } = ctx();
    setHeroPhoto(a);
    renderShowAll();
    if (State.isOnboarded()) renderPersonal(); else renderOnboarding();
    renderShelf(); renderRoutine(); renderHelp();
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-showall-off]')) State.setShowAll(false);
    const add = e.target.closest('[data-add]');
    if (add) {
      const p = byId(add.dataset.add);
      State.logEvent({ type: 'add', id: p.id, shade: 'U', suggested: false, tier: Match.tier(p, State.getAnswers()), from: 'home' });
      State.addToCart(p.id, 'U');
      Ui.toast(`Sepete eklendi · ${esc(p.name)} <a href="cart.html">Sepete git</a>`);
    }
  });
  State.onChange(() => {
    if (profileId() !== lastProfile) {
      lastProfile = profileId();
      clearTimeout(finishTimer); finishing = false; idx = null; advanceKey = null;
    }
    if (!Object.keys(State.getAnswers()).length) idx = null;
    if (!finishing) renderAll();
  });
  renderAll();
})();
