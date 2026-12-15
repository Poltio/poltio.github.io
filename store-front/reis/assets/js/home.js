(function () {
  Shell.mount({ page: 'home' });
  const P = CATALOG.products;
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => P.find(p => p.id === id);
  const Q = k => CATALOG.questions.find(q => q.key === k);
  const lc = s => String(s).toLocaleLowerCase('tr');

  let idx = null, advanceKey = null, finishing = false, finishTimer = null;
  const profileId = () => State.isIncognito() + '|' + State.isOnboarded();
  let lastProfile = profileId();
  const ctx = () => ({ a: State.getAnswers(), log: State.getLog(), show: State.getShowAll() });
  const whyOf = (p, a) => Match.reasons(p, a).filter(r => r.ok).map(r => r.label);

  /* ---------- hero ---------- */
  function setHeroPhoto() {
    $('.h-hero').classList.toggle('is-personal', State.isOnboarded());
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
    swap(`<h1 class="display panel__title"><span>Size özel</span> <b>REİS</b></h1>
      <p class="panel__lede">Beş kısa dokunuş, tüm mağaza size göre yeniden düzenlensin.</p>
      <div class="panel__progress" role="list">${qs.map((x, i) => `<button type="button" role="listitem" class="${a[x.key] ? 'is-done' : ''}" data-go="${i}" aria-label="Soru ${i + 1}: ${esc(x.short)}${a[x.key] ? ', cevaplandı' : ''}"${i === idx ? ' aria-current="step"' : ''}></button>`).join('')}</div>
      <div data-q></div>`, panel => {
      panel.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { idx = +b.dataset.go; renderOnboarding(); }));
      Question.render(panel.querySelector('[data-q]'), q, a[q.key], v => {
        advanceKey = q.key;
        if (q.multi && !v) { State.clearAnswer(q.key); return renderOnboarding(); } // "Tamam" with nothing picked = skip
        State.setAnswer(q.key, v, 'onboarding');
      }, { variant: 'panel', onSkip: () => {
        const next = qs.findIndex((x, i) => i > idx && !a[x.key]);
        if (next === -1) finish(); else { idx = next; renderOnboarding(); }
      } });
    });
  }

  function finish() {
    if (finishing) return;
    finishing = true;
    swap(`<div class="panel__ready" role="status"><h1 class="display panel__title"><span>Mağazanız</span> <b>hazır.</b></h1>
      <p class="panel__lede">Menüler, filtreler ve aşağıdaki seçimler artık size göre.</p></div>`);
    const forProfile = profileId();
    finishTimer = setTimeout(() => {
      finishing = false; idx = null;
      if (profileId() === forProfile) State.setOnboarded(true);
    }, reduce ? 0 : 1400);
  }

  function renderPersonal() {
    const { a } = ctx();
    const plan = Profile.plan(a);
    const top = plan[0];
    const next = Profile.nextQuestion(a, top && top.cat);
    swap(`<h1 class="display panel__title"><span>Sizin için</span> <b>seçtik</b></h1>
      ${top ? `<a class="pick" href="pdp.html?id=${encodeURIComponent(top.pick.id)}">
        <span class="pick__art">${Ui.art(top.pick)}</span>
        <span class="pick__tx"><b>${esc(top.pick.name)}</b><span class="pick__why">${esc(top.why)}</span>
        <span class="pick__price">${Ui.price(top.pick.price)} · sigortalı teslimat</span></span></a>` : ''}
      <div class="panel__next" data-q></div>
      <button class="link-btn panel__edit" data-open="profile">Hakkınızda bildiklerimiz</button>`, panel => {
      const slot = panel.querySelector('[data-q]');
      if (next) Question.render(slot, next, a[next.key], v => v ? State.setAnswer(next.key, v, 'home') : null, { variant: 'panel', sub: 'Daha iyi seçmemize yardım edin' });
      else slot.innerHTML = `<p class="panel__lede">Sormamız gerekenler bu kadar. Siz alışveriş yaptıkça öğrenmeye devam edeceğiz.</p>`;
    });
  }

  /* ---------- shelf: newest pieces, or the best matches across visible categories ---------- */
  function renderShelf() {
    const { a, log, show } = ctx();
    const personal = State.isOnboarded() && Object.keys(a).length;
    let list;
    if (personal) {
      const cats = Profile.navCategories(a, show);
      const per = cats.length === 1 ? 8 : 2;
      list = cats.flatMap(c => Match.rank(Profile.visibleIn(c.key, a, show).products, a, c.key).slice(0, per)).sort((x, y) => Match.score(y, a) - Match.score(x, a)).slice(0, 8);
    } else {
      // Reis's own "New in" order stands in for best sellers: two per category, in menu order.
      list = CATALOG.categories.flatMap(c => P.filter(p => p.category === c.key && p.images.length > 1).slice(0, 2)).slice(0, 8);
    }
    $('[data-shelf-title]').innerHTML = personal ? '<span>Sizin için</span> <b>seçtiklerimiz</b>' : '<span>Yeni</span> <b>gelenler</b>';
    $('[data-shelf-sub]').textContent = personal ? 'Cevaplarınıza en uygun parçalar; her cevapla yeniden seçilir.' : 'Her kategoriden yeni parçalar. Yukarıdaki sorulara cevap verin, bu raf size özel olsun.';
    $('[data-shelf]').innerHTML = list.map(p => Ui.card(p, a)).join('');
    void log;
  }

  /* ---------- your set ---------- */
  const said = a => {
    const t = (k, v) => (Q(k).answers.find(x => x.key === v) || {}).title;
    const bits = [a.recipient && lc(t('recipient', a.recipient)), a.occasion && lc(t('occasion', a.occasion)), a.metal && lc(t('metal', a.metal)),
      ...Match.values(a, 'style').map(v => lc(t('style', v)))].filter(Boolean);
    return bits.length > 1 ? bits.slice(0, -1).join(', ') + ' ve ' + bits[bits.length - 1] : bits[0];
  };

  function renderPlan() {
    const { a } = ctx();
    const plan = Profile.plan(a);
    const s = said(a);
    const single = Profile.only(a, false);
    const cat1 = single && CATALOG.categories.find(c => c.key === single);
    $('#plan-title').innerHTML = cat1 ? `<span>Size özel</span> <b>${esc({ kolye: "kolye", kupe: "küpe", yuzuk: "yüzük", bilezik: "bilezik", halhal: "hal hal", erkek: "erkek takı", cocuk: "Yeis Kids" }[cat1.key])} seçkisi</b>` : '<span>Sizin</span> <b>kombininiz</b>';
    const sameCol = plan.length > 1 && plan[0].pick.collection && plan.every(x => x.pick.collection === plan[0].pick.collection);
    $('[data-plan-sub]').innerHTML = s
      ? `<b>${esc(s)}</b> için. Her cevap bu kombini yeniden seçer${sameCol ? `; hepsi <b>${esc(plan[0].pick.collection)}</b> koleksiyonundan` : ''}.`
      : 'Farklı kategorilerden birbirine yakışan üç parça. Yukarıdaki sorulara cevap verin, kombin sizin olsun.';
    if (s && cat1) $('[data-plan-sub]').innerHTML = `<b>${esc(s)}</b> için üç farklı model. Her cevap bu seçkiyi yeniden yapar.`;
    $('[data-plan]').innerHTML = plan.map(({ type, pick, cat }, i) => {
      const alts = Match.rank(Profile.visibleIn(cat, a, false).products.filter(p => p.type === type && p.id !== pick.id), a, cat).slice(0, 2);
      const reasons = whyOf(pick, a);
      return `<li class="step${i % 2 ? ' step--flip' : ''}">
        <figure class="step__photo">
          <a href="pdp.html?id=${encodeURIComponent(pick.id)}" tabindex="-1" aria-hidden="true"><span class="scene">${Ui.art(pick, { big: true, index: pick.images.length > 1 ? 1 : 0 })}</span></a>
          <figcaption class="step__name"><span class="step__n">${i + 1}</span>${esc(Profile.typeTitle(cat, type))}</figcaption>
        </figure>
        <div class="step__body">
          <p class="step__line">${i === 0 ? 'Size en uygun' : cat1 ? (i === 1 ? 'Farklı bir model' : 'Bir başka seçenek') : i === 1 ? 'Yanına çok yakışır' : 'Kombini tamamlar'}${pick.collection ? ` · ${esc(pick.collection)}` : ''}</p>
          <h3 class="step__title"><a href="pdp.html?id=${encodeURIComponent(pick.id)}">${esc(pick.name)}</a></h3>
          <p class="step__why">${reasons.length ? `<b>Neden size uygun:</b> ${esc(lc(reasons.join(', ')))}.` : esc(pick.blurb)}</p>
          <p class="step__meta"><span class="step__price">${Ui.price(pick.price)}</span><span class="card__ship">${esc(pick.blurb.split(' · ').slice(0, 2).join(' · '))}</span></p>
          <div class="step__cta">
            <button class="pill pill--dark" data-quick-add="${esc(pick.id)}">Sepete ekle</button>
            <a class="pill" href="pdp.html?id=${encodeURIComponent(pick.id)}">Ürünü incele</a>
          </div>
          ${alts.length ? `<div class="step__alts"><span>Bunlar da size uygun</span><div class="alts">${alts.map(x => `<a class="alt" href="pdp.html?id=${encodeURIComponent(x.id)}"><span class="alt__art">${Ui.art(x)}</span><span class="alt__name">${esc(x.name)}</span><span class="alt__price">${Ui.price(x.price)}</span></a>`).join('')}</div></div>` : ''}
        </div>
      </li>`;
    }).join('') + (plan.length > 1 && !cat1 ? `<li class="step-all"><button class="btn btn--accent" data-add-set>Kombini sepete ekle · ${Ui.price(plan.reduce((s, x) => s + x.pick.price, 0))}</button></li>` : '');
  }

  /* ---------- categories: Reis menu order before onboarding, re-ranked after ---------- */
  function renderHelp() {
    const { a, show } = ctx();
    let cats = Profile.navCategories(a, show);
    if (State.isOnboarded()) {
      const great = c => Match.summary(Profile.visibleIn(c.key, a, show).products, a, c.key).count;
      cats = cats.slice().sort((x, y) => great(y) - great(x));
    }
    $('[data-help]').style.setProperty('--n', cats.length);
    $('[data-help]').innerHTML = cats.map(c => {
      const s = Match.summary(Profile.visibleIn(c.key, a, show).products, a, c.key);
      const any = Match.keysFor(c.key).some(k => a[k]);
      return `<article class="tile">
        <a class="tile__photo" href="plp.html?cat=${c.key}" tabindex="-1" aria-hidden="true"><img src="${esc(c.img.includes('width=') ? c.img : c.img + '&width=700')}" alt="" loading="lazy"></a>
        <h3 class="tile__title">${esc(c.plural)}</h3>
        <p class="tile__line">${esc(c.line)}</p>
        <p class="tile__status">${any ? `<b>${s.count} model size çok uygun</b> · ${s.total} model` : `${s.total} model`}</p>
        <a class="pill pill--block" href="plp.html?cat=${c.key}">${any ? 'Size uygun olanları gör' : esc(c.plural) + ' alışverişi'}</a>
      </article>`;
    }).join('');
  }

  /* ---------- collections: the ones with the most matches first ---------- */
  function renderRooms() {
    const { a, show } = ctx();
    const cols = {};
    for (const p of P) if (p.collection && Profile.visible(p, a, show)) (cols[p.collection] = cols[p.collection] || []).push(p);
    const ranked = Object.entries(cols).filter(([, l]) => l.length >= 3).map(([name, l]) => {
      const great = l.filter(p => Match.tier(p, a) === 'great').length;
      const cats = [...new Set(l.map(p => p.category))];
      const lead = l.slice().sort((x, y) => Match.score(y, a) - Match.score(x, a))[0];
      return { name, l, great, cats, lead };
    }).sort((x, y) => y.great - x.great || y.l.length - x.l.length).slice(0, 6);
    const any = Object.keys(a).length;
    $('[data-rooms]').innerHTML = ranked.map((c, i) => {
      const cat = c.lead.category;
      return `<a class="room${any && i === 0 && c.great ? ' room--yours' : ''}" href="plp.html?cat=${cat}&col=${encodeURIComponent(c.name)}">
        <span class="scene">${Ui.art(c.lead, { big: true, index: c.lead.images.length > 1 ? 1 : 0 })}</span>
        <span class="room__tx">${any && i === 0 && c.great ? '<span class="for-you">Size en uygun</span>' : ''}<b>${esc(c.name)}</b><small>${c.l.length} parça · ${esc(c.cats.map(k => CATALOG.categories.find(x => x.key === k).plural).join(', '))}</small>
        ${any && c.great ? `<small class="room__ideas">${c.great} parça size çok uygun</small>` : ''}</span>
      </a>`;
    }).join('');
  }

  function renderShowAll() {
    const el = $('[data-home-showall]');
    const { a, show } = ctx();
    el.hidden = !(show && Profile.label(a) !== 'her şey');
    if (!el.hidden) el.innerHTML = `<span><b>Her şey</b> gösteriliyor · profiliniz ${esc(Profile.label(a))} olarak ayarlı</span><button class="pill" data-showall-off>Seçimlerime dön</button>`;
  }

  document.querySelector('[data-ak-home]').addEventListener('submit', e => {
    e.preventDefault(); const i = e.target.querySelector('input'); const v = i.value.trim(); if (v) { AskReis.open(v); i.value = ''; }
  });

  function renderAll() {
    const { a } = ctx();
    setHeroPhoto(a);
    renderShowAll();
    if (State.isOnboarded()) renderPersonal(); else renderOnboarding();
    renderShelf(); renderPlan(); renderHelp(); renderRooms();
  }

  const firstOf = (p, a) => ({ metal: p.tags.metal.includes(a.metal) ? a.metal : p.tags.metal[0], price: p.price });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-showall-off]')) State.setShowAll(false);
    const q = e.target.closest('[data-quick-add]');
    if (q) {
      const p = byId(q.dataset.quickAdd);
      if (p.sizes.length || p.letters.length) { location.href = 'pdp.html?id=' + encodeURIComponent(p.id) + '#opts'; return; } // needs a size or letter first
      State.addItem(p.id, firstOf(p, State.getAnswers()));
      State.logEvent({ type: 'add', id: p.id, tier: Match.tier(p, State.getAnswers()), from: 'home' });
      Ui.toast(`Sepete eklendi · ${esc(p.name)} <a href="cart.html">Sepete git</a>`);
    }
    if (e.target.closest('[data-add-set]')) {
      const a = State.getAnswers();
      const plan = Profile.plan(a);
      const need = plan.filter(x => x.pick.sizes.length || x.pick.letters.length);
      plan.filter(x => !need.includes(x)).forEach(x => { State.addItem(x.pick.id, firstOf(x.pick, a)); State.logEvent({ type: 'add', id: x.pick.id, tier: Match.tier(x.pick, a), from: 'set' }); });
      Ui.toast(need.length ? `Kombin sepete eklendi · ${esc(need[0].pick.name)} için ölçü seçin <a href="pdp.html?id=${encodeURIComponent(need[0].pick.id)}#opts">Ölçü seç</a>` : 'Kombin sepete eklendi <a href="cart.html">Sepete git</a>');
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
