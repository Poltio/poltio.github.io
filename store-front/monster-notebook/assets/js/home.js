(function () {
  Shell.mount({ page: 'home' });
  const P = CATALOG.products;
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => P.find(p => p.id === id);
  const Q = k => CATALOG.questions.find(q => q.key === k);

  const SERIES = [
    { key: 'abra', cat: 'laptop', title: 'Abra', line: 'Fiyat performans oyun laptopu. İlk canavarın için ideal.' },
    { key: 'tulpar', cat: 'laptop', title: 'Tulpar', line: 'RTX 50 serisiyle yüksek performanslı oyun laptopu.' },
    { key: 'huma', cat: 'laptop', title: 'Huma', line: 'İnce, hafif ve sessiz. İş ve okul için.' },
    { key: 'semruk', cat: 'laptop', title: 'Semruk', line: 'Amiral gemisi: 18 inç ekran, RTX 5080 gücü.' },
    { key: 'markut', cat: 'laptop', title: 'Markut', line: 'Profesyoneller için mobil iş istasyonu.' },
    { key: null, cat: 'desktop', title: 'Masaüstü', line: 'Abra ve Tulpar masaüstü: kasada en yüksek güç.' },
  ];
  const USES = [
    { key: 'gaming', title: 'Oyun', line: 'Rekabetçi oyunlarda yüksek FPS.' },
    { key: 'school', title: 'Okul ve ders', line: 'Hafif, uygun fiyatlı, her yere taşınır.' },
    { key: 'office', title: 'İş ve ofis', line: 'Sessiz, uzun pil, verimli.' },
    { key: 'creator', title: 'Video ve tasarım', line: 'Kurgu ve render için güç ve RAM.' },
    { key: 'dev', title: 'Yazılım geliştirme', line: 'Bol RAM, Docker ve sanal makineler.' },
    { key: 'pro', title: '3D ve yapay zeka', line: 'Render, CAD ve model eğitimi.' },
  ];

  let idx = null, advanceKey = null, finishing = false, finishTimer = null;
  const profileId = () => State.isIncognito() + '|' + State.isOnboarded();
  let lastProfile = profileId();
  const ctx = () => ({ a: State.getAnswers(), log: State.getLog(), show: State.getShowAll() });
  const whyOf = (p, a) => Match.reasons(p, a).filter(r => r.ok).map(r => r.label);
  const shot = (p, w = 800) => `<span class="shot">${Ui.art(p, { w })}</span>`;

  /* ---------- hero ---------- */
  function setHeroPhoto() { $('.h-hero').classList.toggle('is-personal', State.isOnboarded()); }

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
    swap(`<p class="panel__eyebrow">Canavarını seç</p>
      <h1 class="display panel__title"><span>Sana uygun</span> <b>canavarı bulalım</b></h1>
      <p class="panel__lede">Dört kısa soru, tüm mağaza senin ihtiyacına göre yeniden dizilsin.</p>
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
    swap(`<div class="panel__ready" role="status"><h1 class="display panel__title"><span>Canavarların</span> <b>hazır.</b></h1>
      <p class="panel__lede">Menüler, filtreler ve aşağıdaki öneriler artık senin ihtiyacına göre.</p></div>`);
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
    swap(`<p class="panel__eyebrow">Sana özel</p>
      <h1 class="display panel__title"><span>Senin</span> <b>canavarın</b></h1>
      ${top ? `<a class="pick" href="pdp.html?id=${encodeURIComponent(top.pick.id)}">
        <span class="pick__art">${Ui.art(top.pick, { w: 200, eager: true })}</span>
        <span class="pick__tx"><b>${esc(top.pick.name)}</b><span class="pick__why">${esc(top.why)}</span>
        <span class="pick__price">${Ui.price(top.pick.price)} <small>${Ui.monthly(top.pick.price)} x 12 ay</small></span></span></a>` : ''}
      <div class="panel__next" data-q></div>
      <button class="link-btn panel__edit" data-open="profile">Senin hakkında bildiklerimiz</button>`, panel => {
      const slot = panel.querySelector('[data-q]');
      if (next) Question.render(slot, next, a[next.key], v => v ? State.setAnswer(next.key, v, 'home') : null, { variant: 'panel', sub: 'Daha iyi seçelim' });
      else slot.innerHTML = `<p class="panel__lede">Sormamız gereken her şey bu kadar. Sen gezdikçe öğrenmeye devam ederiz.</p>`;
    });
  }

  /* ---------- your monster plan ---------- */
  const said = a => {
    const t = (k, v) => (Q(k).answers.find(x => x.key === v) || {}).title;
    const bits = [a.use && t('use', a.use).toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up), ...Match.values(a, 'priorities').map(v => t('priorities', v).toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up)),
      a.budget && a.budget !== 'any' && t('budget', a.budget)].filter(Boolean);
    return bits.length > 1 ? bits.slice(0, -1).join(', ') + ' ve ' + bits[bits.length - 1] : bits[0];
  };

  function renderPlan() {
    const { a } = ctx();
    const plan = Profile.plan(a);
    const s = said(a);
    $('[data-plan-sub]').innerHTML = s
      ? `<b>${esc(s)}</b> için seçtik. Her cevabında bu öneriler yeniden seçilir.`
      : 'Monster serisinden üç farklı canavar. Yukarıdaki sorulara cevap ver, öneriler senin olsun.';
    $('[data-plan]').innerHTML = plan.map(({ type, pick, cat }, i) => {
      const alts = Match.rank(Profile.visibleIn(cat, a, false).products.filter(p => p.type === type && p.id !== pick.id), a, cat).slice(0, 2);
      const reasons = whyOf(pick, a);
      return `<li class="step${i % 2 ? ' step--flip' : ''}">
        <figure class="step__photo">
          <a href="pdp.html?id=${encodeURIComponent(pick.id)}" tabindex="-1" aria-hidden="true">${shot(pick)}</a>
          <figcaption class="step__name"><span class="step__n">${i + 1}</span>${esc(Profile.typeTitle(type))}</figcaption>
        </figure>
        <div class="step__body">
          <p class="step__line">${i === 0 ? 'Sana en uygun' : i === 1 ? 'Bu da çok iyi' : 'Bir de buna bak'}</p>
          <h3 class="step__title"><a href="pdp.html?id=${encodeURIComponent(pick.id)}">${esc(pick.name)}</a></h3>
          <ul class="step__specs">${Ui.keySpecs(pick).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="step__why">${reasons.length ? `<b>Neden sana uygun:</b> ${esc(reasons.join(', ').toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up))}.` : esc(pick.sub)}</p>
          <p class="step__meta"><span class="step__price">${Ui.price(pick.price)}</span><span class="card__inst">${Ui.monthly(pick.price)} x 12 ay</span></p>
          <div class="step__cta">
            <button class="pill pill--dark" data-add="${esc(pick.id)}">Sepete ekle</button>
            <a class="pill" href="pdp.html?id=${encodeURIComponent(pick.id)}">İncele</a>
          </div>
          ${alts.length ? `<div class="step__alts"><span>Aynı seriden, sana uygun</span><div class="alts">${alts.map(x => `<a class="alt" href="pdp.html?id=${encodeURIComponent(x.id)}"><span class="alt__art">${Ui.art(x, { w: 200 })}</span><span class="alt__name">${esc(x.name)}</span><span class="alt__price">${Ui.price(x.price)}</span></a>`).join('')}</div></div>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- series: Monster order before onboarding, re-ranked after ---------- */
  function renderHelp() {
    const { a, show } = ctx();
    const live = Profile.navCategories(a, show).map(c => c.key);
    let tiles = SERIES.filter(t => live.includes(t.cat)).map(t => {
      const pool = Profile.visibleIn(t.cat, a, show).products.filter(p => !t.key || p.series === t.key);
      const s = Match.summary(pool, a, t.cat);
      return { ...t, s, top: s.matched[0] || s.others[0] };
    }).filter(t => t.top);
    if (State.isOnboarded()) tiles = tiles.slice().sort((x, y) => y.s.count - x.s.count);
    $('[data-help]').innerHTML = tiles.map(t => {
      const href = `plp.html?cat=${t.cat}${t.key ? '&series=' + t.key : ''}`;
      const any = Match.keysFor(t.cat).some(k => a[k]);
      return `<article class="tile">
        <a class="tile__photo" href="${href}" tabindex="-1" aria-hidden="true">${shot(t.top, 400)}</a>
        <h3 class="tile__title">${esc(t.title)}</h3>
        <p class="tile__line">${esc(t.line)}</p>
        <p class="tile__status">${any && t.s.count ? `<b>${t.s.count} model sana çok uygun</b>, toplam ${t.s.total}` : any ? `Seçimlerine tam uyan yok, toplam ${t.s.total}` : `${t.s.total} model, ${Ui.price(Math.min(...t.s.others.concat(t.s.matched).map(p => p.price)))} başlayan fiyatlarla`}</p>
        <a class="pill pill--block" href="${href}">${any ? 'Sana uygunları gör' : esc(t.title) + ' modellerini gör'}</a>
      </article>`;
    }).join('');
  }

  /* ---------- by use: the shopper's own use first ---------- */
  function renderRooms() {
    const { a } = ctx();
    const uses = USES.slice().sort((x, y) => (y.key === a.use) - (x.key === a.use));
    $('[data-rooms]').innerHTML = uses.map(u => {
      const plan = Profile.plan({ ...a, use: u.key, type: a.type === 'help' ? undefined : a.type });
      const cat = (plan[0] || {}).cat || 'laptop';
      return `<a class="room${u.key === a.use ? ' room--yours' : ''}" href="plp.html?cat=${cat}&use=${u.key}">
        ${plan[0] ? shot(plan[0].pick, 400) : ''}
        <span class="room__tx">${u.key === a.use ? '<span class="for-you">Senin kullanımın</span>' : ''}<b>${esc(u.title)}</b><small>${esc(u.line)}</small>
        ${plan.length ? `<small class="room__ideas">${esc(plan.map(x => x.pick.name.split(' ').slice(0, 2).join(' ')).join(', '))}</small>` : ''}</span>
      </a>`;
    }).join('');
  }

  function renderShowAll() {
    const el = $('[data-home-showall]');
    const { a, show } = ctx();
    el.hidden = !(show && Profile.label(a) !== 'her şey');
    if (!el.hidden) el.innerHTML = `<span><b>Her şeyi</b> gösteriyoruz, profilin ${esc(Profile.label(a))} olarak ayarlı</span><button class="pill" data-showall-off>Önerilerime dön</button>`;
  }

  document.querySelector('[data-ak-home]').addEventListener('submit', e => {
    e.preventDefault(); const i = e.target.querySelector('input'); const v = i.value.trim(); if (v) { AskMonster.open(v); i.value = ''; }
  });

  function renderAll() {
    setHeroPhoto();
    renderShowAll();
    if (State.isOnboarded()) renderPersonal(); else renderOnboarding();
    renderPlan(); renderHelp(); renderRooms();
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-showall-off]')) State.setShowAll(false);
    const b = e.target.closest('[data-add]');
    if (b) {
      const p = byId(b.dataset.add);
      if (!p) return;
      State.addItem(p.id, p.price);
      State.logEvent({ type: 'add', id: p.id, tier: Match.tier(p, State.getAnswers()), from: 'home' });
      Ui.toast(`Sepete eklendi: ${esc(p.name)} <a href="cart.html">Sepete git</a>`);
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
