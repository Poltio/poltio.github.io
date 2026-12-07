(function () {
  Shell.mount({ page: 'home' });
  const P = CATALOG.products;
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => P.find(p => p.id === id);
  const Q = k => CATALOG.questions.find(q => q.key === k);

  // Tuiss's image CDN refuses cross-origin embedding, so every visual is a drawn window scene (Ui.art) on a wall colour.
  const WALL = { living: '#efe6dc', bedroom: '#e7e1ea', kids: '#e4ece6', kitchen: '#eef0ea', bathroom: '#e3ecef', office: '#ece8e1', outdoor: '#e2eadf' };
  const scene = (p, wall) => `<span class="scene" style="--wall:${wall || '#efe6dc'}">${Ui.art(p)}</span>`;
  const TILES = {
    blinds: { title: 'Blinds', line: 'Roller, Roman, honeycomb, venetian and more, made to measure.' },
    shutters: { title: 'Shutters', line: 'Plantation shutters, including no-drill Click2Fit.' },
    curtains: { title: 'Curtains', line: 'Pencil pleat, eyelet and S-fold, with blockout and thermal linings.' },
    outdoor: { title: 'Outdoor', line: 'Outdoor blinds, outdoor shutters and fly screens.' },
  };
  const ROOMS = [
    { key: 'living', title: 'Living room', line: 'Soft light by day, privacy at night.' },
    { key: 'bedroom', title: 'Bedroom', line: 'Total darkness for better sleep.' },
    { key: 'kids', title: "Kids' room", line: 'Blockout with no loose cords.' },
    { key: 'kitchen', title: 'Kitchen', line: 'Wipe-clean, glare-cutting, easy to tilt.' },
    { key: 'bathroom', title: 'Bathroom', line: 'Moisture-friendly privacy.' },
    { key: 'office', title: 'Home office', line: 'Screens without the glare.' },
    { key: 'outdoor', title: 'Patio', line: 'Shade and shelter outside.' },
  ];

  let idx = null, advanceKey = null, finishing = false, finishTimer = null;
  const profileId = () => State.isIncognito() + '|' + State.isOnboarded();
  let lastProfile = profileId();
  const ctx = () => ({ a: State.getAnswers(), log: State.getLog(), show: State.getShowAll() });
  const whyOf = (p, a) => Match.reasons(p, a).filter(r => r.ok).map(r => r.label);

  /* ---------- hero ---------- */
  function setHeroPhoto(a) {
    const el = $('[data-hero-img]');
    const p = (Object.keys(a).length && Profile.plan(a)[0] || {}).pick || P.find(x => x.type === 'curtain' && x.tags.colour[0] === 'blue');
    $('.h-hero').classList.toggle('is-personal', State.isOnboarded());
    if (el.dataset.id === p.id + a.room) return;
    el.dataset.id = p.id + a.room;
    el.innerHTML = scene(p, WALL[a.room]);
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
    swap(`<h1 class="display panel__title"><span>Let's dress</span> <b>your windows</b></h1>
      <p class="panel__lede">Five quick taps and the whole store rearranges around your window.</p>
      <div class="panel__progress" role="list">${qs.map((x, i) => `<button type="button" role="listitem" class="${a[x.key] ? 'is-done' : ''}" data-go="${i}" aria-label="Question ${i + 1}: ${esc(x.short)}${a[x.key] ? ', answered' : ''}"${i === idx ? ' aria-current="step"' : ''}></button>`).join('')}</div>
      <div data-q></div>`, panel => {
      panel.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { idx = +b.dataset.go; renderOnboarding(); }));
      Question.render(panel.querySelector('[data-q]'), q, a[q.key], v => {
        advanceKey = q.key;
        if (q.multi && !v) { State.clearAnswer(q.key); return renderOnboarding(); } // "Done" with nothing picked = skip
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
    swap(`<div class="panel__ready" role="status"><h1 class="display panel__title"><span>Your window plan</span> <b>is ready.</b></h1>
      <p class="panel__lede">Menus, filters and picks below are set to your window now.</p></div>`);
    const forProfile = profileId();
    finishTimer = setTimeout(() => {
      finishing = false; idx = null;
      if (profileId() === forProfile) State.setOnboarded(true);
    }, reduce ? 0 : 1400);
  }

  function renderPersonal() {
    const { a, log, show } = ctx();
    const plan = Profile.plan(a);
    const top = plan[0];
    const next = Profile.nextQuestion(a, top && top.cat);
    swap(`<h1 class="display panel__title"><span>Picked for</span> <b>your window</b></h1>
      ${top ? `<a class="pick" href="pdp.html?id=${encodeURIComponent(top.pick.id)}">
        <span class="pick__art">${Ui.art(top.pick)}</span>
        <span class="pick__tx"><b>${esc(top.pick.name)}</b><span class="pick__why">${esc(top.why)}</span>
        <span class="pick__price"><small>from</small> ${Ui.price(top.pick.price)} · free sample</span></span></a>` : ''}
      <div class="panel__next" data-q></div>
      <button class="link-btn panel__edit" data-open="profile">What we know about you</button>`, panel => {
      const slot = panel.querySelector('[data-q]');
      if (next) Question.render(slot, next, a[next.key], v => v ? State.setAnswer(next.key, v, 'home') : null, { variant: 'panel', sub: 'Help us pick better' });
      else slot.innerHTML = `<p class="panel__lede">That's all we need to ask. We'll keep learning as you shop.</p>`;
    });
    void log; void show;
  }

  /* ---------- your window plan ---------- */
  const said = a => {
    const t = (k, v) => (Q(k).answers.find(x => x.key === v) || {}).title;
    const bits = [a.room && t('room', a.room).toLowerCase(), ...Match.values(a, 'priorities').map(v => t('priorities', v).toLowerCase()),
      a.install === 'nodrill' && 'no drilling', a.fitting && a.fitting !== 'unsure' && t('fitting', a.fitting).toLowerCase()].filter(Boolean);
    return bits.length > 1 ? bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1] : bits[0];
  };

  function renderPlan() {
    const { a } = ctx();
    const plan = Profile.plan(a);
    const s = said(a);
    $('[data-plan-sub]').innerHTML = s
      ? `For <b>${esc(s)}</b>. Every answer re-picks these, and each comes with a free sample.`
      : 'Three ways to dress a window, from Tuiss bestsellers. Answer a question above and the plan becomes yours.';
    $('[data-plan]').innerHTML = plan.map(({ type, why, pick, cat }, i) => {
      const alts = Match.rank(Profile.visibleIn(cat, a, false).products.filter(p => p.type === type && p.id !== pick.id), a, cat).slice(0, 2);
      const reasons = whyOf(pick, a);
      return `<li class="step${i % 2 ? ' step--flip' : ''}">
        <figure class="step__photo">
          <a href="pdp.html?id=${encodeURIComponent(pick.id)}" tabindex="-1" aria-hidden="true">${scene(pick, WALL[a.room])}</a>
          <figcaption class="step__name"><span class="step__n">${i + 1}</span>${esc(Profile.typeTitle(type))}</figcaption>
        </figure>
        <div class="step__body">
          <p class="step__line">${i === 0 ? 'Best fit for you' : i === 1 ? 'Also great' : 'Worth a look'}</p>
          <h3 class="step__title"><a href="pdp.html?id=${encodeURIComponent(pick.id)}">${esc(pick.name)}</a></h3>
          <p class="step__why">${reasons.length ? `<b>Why it suits you:</b> ${esc(reasons.join(', ').toLowerCase())}.` : esc(pick.blurb)}</p>
          <p class="step__meta"><span class="step__price"><small>from</small> ${Ui.price(pick.price)}</span><span class="card__ship">${esc(pick.ship)}</span></p>
          <div class="step__cta">
            <button class="pill pill--dark" data-sample="${esc(pick.id)}">Order a free sample</button>
            <a class="pill" href="pdp.html?id=${encodeURIComponent(pick.id)}#price">Get an instant price</a>
          </div>
          ${alts.length ? `<div class="step__alts"><span>Also suits you</span><div class="alts">${alts.map(x => `<a class="alt" href="pdp.html?id=${encodeURIComponent(x.id)}"><span class="alt__art">${Ui.art(x)}</span><span class="alt__name">${esc(x.name)}</span><span class="alt__price">${Ui.price(x.price)}</span></a>`).join('')}</div></div>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- categories: Tuiss order before onboarding, re-ranked after ---------- */
  function renderHelp() {
    const { a, show } = ctx();
    let cats = Profile.navCategories(a, show);
    if (State.isOnboarded()) {
      const great = c => Match.summary(Profile.visibleIn(c.key, a, show).products, a, c.key).count;
      cats = cats.slice().sort((x, y) => great(y) - great(x));
    }
    $('[data-help]').style.setProperty('--n', cats.length);
    $('[data-help]').innerHTML = cats.map(c => {
      const t = TILES[c.key];
      const s = Match.summary(Profile.visibleIn(c.key, a, show).products, a, c.key);
      const any = Match.keysFor(c.key).some(k => a[k]);
      const top = s.matched[0] || s.others[0];
      return `<article class="tile">
        <a class="tile__photo" href="plp.html?cat=${c.key}" tabindex="-1" aria-hidden="true">${top ? scene(top, WALL[a.room]) : ''}</a>
        <h3 class="tile__title">${esc(t.title)}</h3>
        <p class="tile__line">${esc(t.line)}</p>
        <p class="tile__status">${any ? `<b>${s.count} great match${s.count === 1 ? '' : 'es'}</b> of ${s.total}` : `${s.total} styles`}</p>
        <a class="pill pill--block" href="plp.html?cat=${c.key}">${any ? 'See your matches' : 'Shop ' + esc(t.title.toLowerCase())}</a>
      </article>`;
    }).join('');
  }

  /* ---------- inspiration: room guides, the shopper's room first ---------- */
  function renderRooms() {
    const { a } = ctx();
    const rooms = ROOMS.slice().sort((x, y) => (y.key === a.room) - (x.key === a.room));
    $('[data-rooms]').innerHTML = rooms.map(r => {
      const plan = Profile.plan({ ...a, room: r.key, type: a.type === 'help' ? undefined : a.type });
      const cat = (plan[0] || {}).cat || (r.key === 'outdoor' ? 'outdoor' : 'blinds');
      return `<a class="room${r.key === a.room ? ' room--yours' : ''}" href="plp.html?cat=${cat}&room=${r.key}">
        ${plan[0] ? scene(plan[0].pick, WALL[r.key]) : ''}
        <span class="room__tx">${r.key === a.room ? '<span class="for-you">Your room</span>' : ''}<b>${esc(r.title)}</b><small>${esc(r.line)}</small>
        ${plan.length ? `<small class="room__ideas">${esc(plan.map(x => Profile.typeTitle(x.type)).join(' · '))}</small>` : ''}</span>
      </a>`;
    }).join('');
  }

  function renderShowAll() {
    const el = $('[data-home-showall]');
    const { a, show } = ctx();
    el.hidden = !(show && Profile.label(a) !== 'everything');
    if (!el.hidden) el.innerHTML = `<span>Showing <b>everything</b> · your profile is set to ${esc(Profile.label(a))}</span><button class="pill" data-showall-off>Back to my picks</button>`;
  }

  document.querySelector('[data-ak-home]').addEventListener('submit', e => {
    e.preventDefault(); const i = e.target.querySelector('input'); const v = i.value.trim(); if (v) { AskTuiss.open(v); i.value = ''; }
  });

  function renderAll() {
    const { a } = ctx();
    setHeroPhoto(a);
    renderShowAll();
    if (State.isOnboarded()) renderPersonal(); else renderOnboarding();
    renderPlan(); renderHelp(); renderRooms();
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-showall-off]')) State.setShowAll(false);
    const s = e.target.closest('[data-sample]');
    if (s) {
      const p = byId(s.dataset.sample);
      const ok = State.addSample(p.id);
      Ui.toast(ok ? `Free sample added · ${esc(p.name)} <a href="cart.html">View bag</a>` : 'Up to 10 free samples per order');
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
