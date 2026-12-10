(function () {
  Shell.mount({ page: 'home' });
  const P = CATALOG.products;
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => P.find(p => p.id === id);
  const Q = k => CATALOG.questions.find(q => q.key === k);

  const TILES = [
    { cat: 'fridge', title: 'Fridges', line: 'Combi, side by side, French door and bar fridges.' },
    { cat: 'freezer', title: 'Chest freezers', line: 'Deep freezes from 146 L to 537 L, for bulk buys.' },
    { cat: 'washer', title: 'Washing machines', line: 'Front and top loaders, 6 kg to 25 kg.' },
    { cat: 'dryer', title: 'Tumble dryers', line: 'Heat pump dryers that go easy on electricity.' },
    { cat: 'dishwasher', title: 'Dishwashers', line: '14-place freestanding dishwashers.' },
  ];
  const STYLES = [
    { key: 'combi', title: 'Bottom freezer combi', line: 'Fresh food at eye level, freezer drawers below.' },
    { key: 'sbs', title: 'Side by side', line: 'Two full-height doors and room for a big family.' },
    { key: 'french', title: 'French door', line: 'Wide shelves for platters, freezer drawer below.' },
    { key: 'top', title: 'Top freezer', line: 'Classic, compact and kind on a budget.' },
    { key: 'bar', title: 'Bar and under-counter', line: 'Cold drinks by the braai or in the entertainment area.' },
  ];

  let idx = null, advanceKey = null, finishing = false, finishTimer = null, wentBack = false;
  const profileId = () => State.isIncognito() + '|' + State.isOnboarded();
  let lastProfile = profileId();
  const ctx = () => ({ a: State.getAnswers(), log: State.getLog(), show: State.getShowAll() });
  const whyOf = (p, a) => Match.reasons(p, a).filter(r => r.ok).map(r => r.label);
  const shot = p => `<span class="shot">${Ui.art(p)}</span>`;
  const priceLine = p => `<span class="step__price">${Ui.price(p.price)}</span>${p.was ? `<s class="step__was">${Ui.price(p.was)}</s>` : ''}`;

  /* ---------- hero ---------- */
  // Hero banner: a line-up of Hirsch's own product photos, like its promo banners.
  const LINEUP = ['defy-dmf456', 'samsung-rb50dg632eb1', 'smeg-rfd50xza', 'hisense-h680sit', 'samsung-ww90dg5u'];
  let sceneSet = false;
  function setHeroPhoto() {
    $('.h-hero').classList.toggle('is-personal', State.isOnboarded());
    if (sceneSet) return;
    sceneSet = true;
    const ps = LINEUP.map(byId).filter(p => p && p.img);
    const el = $('[data-hero-img]');
    if (ps.length < 3) { el.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(Art.scene())}")`; return; }
    el.innerHTML = `<div class="hz-banner__copy"><span class="hz-stars">★★★★★</span><b>Appliance Finder</b><small>The whole store, lined up for your home</small>
      <span class="hz-banner__usp"><span>${Ui.ICON.store} 22 stores, trusted since 1979</span><span>${Ui.ICON.card} Hirsch’s Credit</span><span>${Ui.ICON.shield} Extended maintenance plans</span></span></div>
      <div class="hz-lineup">${ps.map((p, i) => `<img class="hz-lineup__${i}" src="${esc(p.img)}" alt="">`).join('')}</div>`;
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
      // After Back, step through in order so earlier answers can be reviewed; otherwise jump to the next open question.
      idx = wentBack ? (from + 1 < qs.length ? from + 1 : -1) : qs.findIndex((q, i) => i > from && !a[q.key]);
      advanceKey = null;
      if (idx === -1) return finish();
    }
    if (idx === null) { idx = qs.findIndex(q => !a[q.key]); if (idx === -1) return finish(); }
    if (idx >= qs.length) return finish();
    const q = qs[idx];
    swap(`<p class="panel__eyebrow">Appliance finder</p>
      <h1 class="display panel__title"><span>Find the right</span> <b>product for your home</b></h1>
      <p class="panel__lede">Fridges, freezers, washers, dryers or dishwashers: four quick questions and the whole store lines up behind your answers.</p>
      <div class="panel__progress" role="list">${qs.map((x, i) => `<button type="button" role="listitem" class="${a[x.key] ? 'is-done' : ''}" data-go="${i}" aria-label="Question ${i + 1}: ${esc(x.short)}${a[x.key] ? ', answered' : ''}"${i === idx ? ' aria-current="step"' : ''}></button>`).join('')}</div>
      <div data-q></div>`, panel => {
      panel.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { idx = +b.dataset.go; renderOnboarding(); }));
      Question.render(panel.querySelector('[data-q]'), q, a[q.key], v => {
        // Same answer again (after going back): nothing changes in the profile, so just move on.
        if (v && String(v) === String(a[q.key] || '')) { if (idx + 1 >= qs.length) finish(); else { idx++; renderOnboarding(); } return; }
        advanceKey = q.key;
        if (q.multi && !v) { State.clearAnswer(q.key); return renderOnboarding(); } // "Done" with nothing picked = skip
        State.setAnswer(q.key, v, 'onboarding');
      }, { variant: 'panel', onSkip: () => {
        const next = wentBack ? (idx + 1 < qs.length ? idx + 1 : -1) : qs.findIndex((x, i) => i > idx && !a[x.key]);
        if (next === -1) finish(); else { idx = next; renderOnboarding(); }
      }, onBack: idx > 0 ? () => { wentBack = true; idx--; renderOnboarding(); } : null });
    });
  }

  function finish() {
    if (finishing) return;
    finishing = true;
    swap(`<div class="panel__ready" role="status"><h1 class="display panel__title"><span>Your store is</span> <b>ready.</b></h1>
      <p class="panel__lede">Menus, filters and the picks below now follow your answers.</p></div>`);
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
    swap(`<p class="panel__eyebrow">Picked for you</p>
      <h1 class="display panel__title"><span>Your</span> <b>best match</b></h1>
      ${top ? `<a class="pick" href="pdp.html?id=${encodeURIComponent(top.pick.id)}">
        <span class="pick__art">${Ui.art(top.pick)}</span>
        <span class="pick__tx"><b>${esc(top.pick.name)}</b><span class="pick__why">${esc(top.why)}</span>
        <span class="pick__price">${Ui.price(top.pick.price)} <small>or ${Ui.monthly(top.pick.price)} pm x 12</small></span></span></a>` : ''}
      <div class="panel__next" data-q></div>
      <button class="link-btn panel__edit" data-open="profile">What we know about you</button>`, panel => {
      const slot = panel.querySelector('[data-q]');
      if (next) Question.render(slot, next, a[next.key], v => v ? State.setAnswer(next.key, v, 'home') : null, { variant: 'panel', sub: 'Help us pick even better' });
      else slot.innerHTML = `<p class="panel__lede">That’s everything we need to ask. We keep learning as you browse.</p>`;
    });
  }

  /* ---------- your shortlist ---------- */
  const said = a => {
    const t = (k, v) => (Q(k).answers.find(x => x.key === v) || {}).title;
    const bits = [a.household && t('household', a.household).toLowerCase() + ' at home', ...Match.values(a, 'priorities').map(v => Ui.lc(t('priorities', v))),
      a.budget && a.budget !== 'any' && Ui.lc(t('budget', a.budget))].filter(Boolean);
    return bits.length > 1 ? bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1] : bits[0];
  };

  function renderPlan() {
    const { a } = ctx();
    const plan = Profile.plan(a);
    const s = said(a);
    $('[data-plan-sub]').innerHTML = s
      ? `Picked for <b>${esc(s)}</b>. Every answer re-picks this shortlist.`
      : 'Three styles from Hirsch’s range. Answer the questions above and the shortlist becomes yours.';
    $('[data-plan]').innerHTML = plan.map(({ type, pick, cat }, i) => {
      const alts = Match.rank(Profile.visibleIn(cat, a, false).products.filter(p => p.type === type && p.id !== pick.id), a, cat).slice(0, 2);
      const reasons = whyOf(pick, a);
      return `<li class="step${i % 2 ? ' step--flip' : ''}">
        <figure class="step__photo">
          <a href="pdp.html?id=${encodeURIComponent(pick.id)}" tabindex="-1" aria-hidden="true">${shot(pick)}</a>
          <figcaption class="step__name"><span class="step__n">${i + 1}</span>${esc(Profile.typeTitle(type))}</figcaption>
          ${pick.was ? `<span class="step__save">Save ${Ui.short(pick.was - pick.price)}</span>` : ''}
        </figure>
        <div class="step__body">
          <p class="step__line">${i === 0 ? 'Your best match' : i === 1 ? 'Also a great fit' : 'Worth a look'}</p>
          <h3 class="step__title"><a href="pdp.html?id=${encodeURIComponent(pick.id)}">${esc(pick.name)}</a></h3>
          <ul class="step__specs">${Ui.keySpecs(pick).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="step__why">${reasons.length ? `<b>Why it suits you:</b> ${esc(Ui.lc(reasons.join(', ')))}.` : esc(pick.blurb)}</p>
          <p class="step__meta">${priceLine(pick)}<span class="card__inst">or ${Ui.monthly(pick.price)} pm x 12 months</span></p>
          <div class="step__cta">
            <button class="pill pill--dark" data-add="${esc(pick.id)}">Add to cart</button>
            <a class="pill" href="pdp.html?id=${encodeURIComponent(pick.id)}">View details</a>
          </div>
          ${alts.length ? `<div class="step__alts"><span>Same style, also right for you</span><div class="alts">${alts.map(x => `<a class="alt" href="pdp.html?id=${encodeURIComponent(x.id)}"><span class="alt__art">${Ui.art(x)}</span><span class="alt__name">${esc(x.name)}</span><span class="alt__price">${Ui.price(x.price)}</span></a>`).join('')}</div></div>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- categories: Hirsch's order before onboarding, re-ranked after ---------- */
  function renderHelp() {
    const { a, show } = ctx();
    const live = Profile.navCategories(a, show).map(c => c.key);
    let tiles = TILES.filter(t => live.includes(t.cat)).map(t => {
      const s = Match.summary(Profile.visibleIn(t.cat, a, show).products, a, t.cat);
      return { ...t, s, top: s.matched[0] || s.others[0] };
    }).filter(t => t.top);
    if (State.isOnboarded()) tiles = tiles.slice().sort((x, y) => y.s.count - x.s.count);
    $('[data-help]').innerHTML = tiles.map(t => {
      const href = `plp.html?cat=${t.cat}`;
      const any = Match.keysFor(t.cat).some(k => a[k]);
      const from = Math.min(...t.s.others.concat(t.s.matched).map(p => p.price));
      return `<article class="tile">
        <a class="tile__photo" href="${href}" tabindex="-1" aria-hidden="true">${shot(t.top)}</a>
        <h3 class="tile__title">${esc(t.title)}</h3>
        <p class="tile__line">${esc(t.line)}</p>
        <p class="tile__status">${any && t.s.count ? `<b>${t.s.count} great match${t.s.count === 1 ? "" : "es"} for you</b> of ${t.s.total}` : any ? `None ticks every box yet, ${t.s.total} models` : `${t.s.total} models from ${Ui.price(from)}`}</p>
        <a class="pill pill--block" href="${href}">${any ? 'See your matches' : 'Shop ' + esc(t.title.toLowerCase())}</a>
      </article>`;
    }).join('');
  }

  /* ---------- fridge styles: the shopper's own style first ---------- */
  function renderRooms() {
    const { a, show } = ctx();
    const sec = $('.rooms');
    const live = Profile.navCategories(a, show).some(c => c.key === 'fridge');
    sec.hidden = !live;
    if (!live) return;
    const styles = STYLES.slice().sort((x, y) => (y.key === a.style) - (x.key === a.style));
    const pool = Profile.visibleIn('fridge', a, show).products;
    $('[data-rooms]').innerHTML = styles.map(u => {
      const ranked = Match.rank(pool.filter(p => p.type === u.key), a, 'fridge');
      const best = ranked[0];
      if (!best) return '';
      return `<a class="room${u.key === a.style ? ' room--yours' : ''}" href="plp.html?cat=fridge&style=${u.key}">
        ${shot(best)}
        <span class="room__tx">${u.key === a.style ? '<span class="for-you">Your style</span>' : ''}<b>${esc(u.title)}</b><small>${esc(u.line)}</small>
        <small class="room__ideas">${ranked.length} models from ${Ui.short(Math.min(...ranked.map(p => p.price)))}</small></span>
      </a>`;
    }).join('');
  }

  function renderShowAll() {
    const el = $('[data-home-showall]');
    const { a, show } = ctx();
    el.hidden = !(show && Profile.label(a) !== 'everything');
    if (!el.hidden) el.innerHTML = `<span>Showing <b>everything</b>; your profile is set to ${esc(Profile.label(a))}</span><button class="pill" data-showall-off>Back to my picks</button>`;
  }

  document.querySelector('[data-ak-home]').addEventListener('submit', e => {
    e.preventDefault(); const i = e.target.querySelector('input'); const v = i.value.trim(); if (v) { AskHirschs.open(v); i.value = ''; }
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
      Ui.toast(`Added to cart: ${esc(p.name)} <a href="cart.html">View cart</a>`);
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
