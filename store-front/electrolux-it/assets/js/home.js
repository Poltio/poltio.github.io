(function () {
  Shell.mount({ page: 'home' });
  const P = CATALOG.products;
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => P.find(p => p.id === id);
  const Q = k => CATALOG.questions.find(q => q.key === k);

  const TILES = [
    { cat: 'washer', title: T('Washing machines', 'Lavatrici'), line: T('Front loading, slim, top loading and built-in, 6 to 12 kg.', 'Carica frontale, slim, dall’alto e da incasso, da 6 a 12 kg.') },
    { cat: 'washerdryer', title: T('Washer-dryers', 'Lavasciuga'), line: T('Wash and dry in one machine, up to 10.5 kg.', 'Lava e asciuga in un solo apparecchio, fino a 10,5 kg.') },
    { cat: 'dryer', title: T('Tumble dryers', 'Asciugatrici'), line: T('Heat pump dryers that are gentle on clothes and bills.', 'A pompa di calore, delicate con i capi e con la bolletta.') },
    { cat: 'dishwasher', title: T('Dishwashers', 'Lavastoviglie'), line: T('Built-in and freestanding, 45 and 60 cm.', 'Da incasso e a libera installazione, 45 e 60 cm.') },
    { cat: 'fridge', title: T('Fridges', 'Frigoriferi'), line: T('Fridge freezers, fridges and side by side.', 'Frigocongelatori, frigoriferi e side by side.') },
  ];
  const STYLES = [
    { key: 'front', title: T('Front loading', 'Carica frontale'), line: T('The classic 60 cm, up to 12 kg.', 'La classica da 60 cm, fino a 12 kg.') },
    { key: 'slim', title: T('Slim', 'Slim'), line: T('From 41 cm deep, for tight bathrooms.', 'Da 41 cm di profondità, per bagni stretti.') },
    { key: 'top', title: T('Top loading', 'Carica dall’alto'), line: T('Only 40 cm wide, load it standing up.', 'Larga solo 40 cm, si carica in piedi.') },
    { key: 'builtin', title: T('Built-in', 'Da incasso'), line: T('Hidden in the kitchen behind a door.', 'Nascosta in cucina dietro un’anta.') },
  ];

  let idx = null, advanceKey = null, finishing = false, finishTimer = null, wentBack = false;
  const profileId = () => State.isIncognito() + '|' + State.isOnboarded();
  let lastProfile = profileId();
  const ctx = () => ({ a: State.getAnswers(), log: State.getLog(), show: State.getShowAll() });
  const whyOf = (p, a) => Match.reasons(p, a).filter(r => r.ok).map(r => r.label);
  const shot = p => `<span class="shot">${Ui.art(p)}</span>`;
  const priceLine = p => `<span class="step__price">${Ui.price(p.price)}</span>${p.was ? `<s class="step__was">${Ui.price(p.was)}</s> <span class="card__save">${T('Save', 'Risparmio')}</span>` : ''}`;

  /* ---------- hero ---------- */
  // Hero banner: electrolux.it's own laundry-room photography, like its home carousel.
  const HERO = 'https://electrolux.bynder.com/transform/WS_ZOD/23fddfca-ef0e-4a5a-9e2f-149cf611ad76/260415TKCD-tif';
  let sceneSet = false;
  function setHeroPhoto() {
    $('.h-hero').classList.toggle('is-personal', State.isOnboarded());
    if (sceneSet) return;
    sceneSet = true;
    $('[data-hero-img]').innerHTML = `<img class="ex-hero__photo" src="${HERO}" alt="">
      <div class="ex-banner__copy"><small>${T('Electrolux appliance finder', 'Trova il tuo elettrodomestico Electrolux')}</small><b>${T('The right washing machine for your home', 'La lavatrice giusta per la tua casa')}</b>
      <span class="ex-banner__usp"><span>${Ui.ICON.truck} ${T('Free delivery', 'Consegna gratuita')}</span><span>${Ui.ICON.tool} ${T('Guaranteed installation', 'Installazione garantita')}</span><span>${Ui.ICON.return} ${T('Free returns in 20 days', 'Reso gratuito in 20 giorni')}</span></span></div>`;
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
    swap(`<p class="panel__eyebrow">${T('Appliance finder', 'Trova il tuo elettrodomestico')}</p>
      <h1 class="display panel__title"><span>${T('Find the right', 'Trova quello giusto')}</span> <b>${T('appliance for your home', 'per la tua casa')}</b></h1>
      <p class="panel__lede">${T('Washing machines, washer-dryers, dryers, dishwashers or fridges: four quick questions and the whole Electrolux range lines up behind your answers.', 'Lavatrici, lavasciuga, asciugatrici, lavastoviglie o frigoriferi: quattro domande veloci e tutta la gamma Electrolux si ordina in base alle tue risposte.')}</p>
      <div class="panel__progress" role="list">${qs.map((x, i) => `<button type="button" role="listitem" class="${a[x.key] ? 'is-done' : ''}" data-go="${i}" aria-label="${T('Question', 'Domanda')} ${i + 1}: ${esc(x.short)}${a[x.key] ? T(', answered', ', risposta data') : ''}"${i === idx ? ' aria-current="step"' : ''}></button>`).join('')}</div>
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
    swap(`<div class="panel__ready" role="status"><h1 class="display panel__title"><span>${T('Your store is', 'Il tuo store è')}</span> <b>${T('ready.', 'pronto.')}</b></h1>
      <p class="panel__lede">${T('Menus, filters and the picks below now follow your answers.', 'Menu, filtri e consigli qui sotto ora seguono le tue risposte.')}</p></div>`);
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
    swap(`<p class="panel__eyebrow">${T('Picked for you', 'Scelto per te')}</p>
      <h1 class="display panel__title"><span>${T('Your', 'La tua')}</span> <b>${T('best match', 'scelta migliore')}</b></h1>
      ${top ? `<a class="pick" href="pdp.html?id=${encodeURIComponent(top.pick.id)}">
        <span class="pick__art">${Ui.art(top.pick)}</span>
        <span class="pick__tx"><b>${esc(top.pick.name)}</b><span class="pick__why">${esc(top.why)}</span>
        <span class="pick__price">${Ui.price(top.pick.price)} ${top.pick.was ? `<s>${Ui.price(top.pick.was)}</s>` : ''}<small>${T(`or 3 × ${Ui.monthly(top.pick.price)} with Klarna`, `o 3 rate da ${Ui.monthly(top.pick.price)} con Klarna`)}</small></span></span></a>` : ''}
      <div class="panel__next" data-q></div>
      <button class="link-btn panel__edit" data-open="profile">${T('What we know about you', 'Cosa sappiamo di te')}</button>`, panel => {
      const slot = panel.querySelector('[data-q]');
      if (next) Question.render(slot, next, a[next.key], v => v ? State.setAnswer(next.key, v, 'home') : null, { variant: 'panel', sub: T('Help us pick even better', 'Aiutaci a scegliere ancora meglio') });
      else slot.innerHTML = `<p class="panel__lede">${T('That’s everything we need to ask. We keep learning as you browse.', 'Non serve chiederti altro. Continuiamo a imparare mentre navighi.')}</p>`;
    });
  }

  /* ---------- your shortlist ---------- */
  const said = a => {
    const t = (k, v) => (Q(k).answers.find(x => x.key === v) || {}).title;
    const bits = [a.household && t('household', a.household).toLowerCase() + T(' at home', ' in casa'), ...Match.values(a, 'priorities').map(v => Ui.lc(t('priorities', v))),
      a.budget && a.budget !== 'any' && Ui.lc(t('budget', a.budget))].filter(Boolean);
    return bits.length > 1 ? bits.slice(0, -1).join(', ') + T(' and ', ' e ') + bits[bits.length - 1] : bits[0];
  };

  function renderPlan() {
    const { a } = ctx();
    const plan = Profile.plan(a);
    const s = said(a);
    $('[data-plan-sub]').innerHTML = s
      ? T(`Picked for <b>${esc(s)}</b>. Every answer re-picks this shortlist.`, `Scelti per <b>${esc(s)}</b>. Ogni risposta aggiorna questa selezione.`)
      : T('Three picks from the Electrolux range. Answer the questions above and the shortlist becomes yours.', 'Tre proposte dalla gamma Electrolux. Rispondi alle domande qui sopra e la selezione diventa tua.');
    $('[data-plan]').innerHTML = plan.map(({ type, pick, cat }, i) => {
      const alts = Match.rank(Profile.visibleIn(cat, a, false).products.filter(p => p.type === type && p.id !== pick.id), a, cat).slice(0, 2);
      const reasons = whyOf(pick, a);
      return `<li class="step${i % 2 ? ' step--flip' : ''}">
        <figure class="step__photo">
          <a href="pdp.html?id=${encodeURIComponent(pick.id)}" tabindex="-1" aria-hidden="true">${shot(pick)}</a>
          <figcaption class="step__name"><span class="step__n">${i + 1}</span>${esc(Profile.typeTitle(type))}</figcaption>
          ${pick.was ? `<span class="step__save">${T('Save', 'Risparmi')} ${Ui.short(pick.was - pick.price)}</span>` : ''}
        </figure>
        <div class="step__body">
          <p class="step__line">${i === 0 ? T('Your best match', 'La tua scelta migliore') : i === 1 ? T('Also a great fit', 'Ottima anche questa') : T('Worth a look', 'Da considerare')}</p>
          <h3 class="step__title"><a href="pdp.html?id=${encodeURIComponent(pick.id)}">${esc(pick.name)}</a></h3>
          <p class="step__code">${esc(pick.model)} ${Ui.stars(pick)}</p>
          <ul class="step__specs">${Ui.keySpecs(pick).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="step__why">${reasons.length ? `<b>${T('Why it suits you:', 'Perché fa per te:')}</b> ${esc(Ui.lc(reasons.join(', ')))}.` : esc(pick.blurb)}</p>
          <p class="step__meta">${priceLine(pick)}<span class="card__inst">${T(`or 3 interest-free payments of ${Ui.monthly(pick.price)} with Klarna`, `o 3 rate senza interessi da ${Ui.monthly(pick.price)} con Klarna`)}</span></p>
          <div class="step__cta">
            <button class="pill pill--dark" data-add="${esc(pick.id)}">${T('Add to cart', 'Aggiungi al carrello')}</button>
            <a class="pill" href="pdp.html?id=${encodeURIComponent(pick.id)}">${T('View details', 'Dettagli prodotto')}</a>
          </div>
          ${alts.length ? `<div class="step__alts"><span>${T('Same type, also right for you', 'Stesso tipo, adatti anche a te')}</span><div class="alts">${alts.map(x => `<a class="alt" href="pdp.html?id=${encodeURIComponent(x.id)}"><span class="alt__art">${Ui.art(x)}</span><span class="alt__name">${esc(x.name)}</span><span class="alt__price">${Ui.price(x.price)}</span></a>`).join('')}</div></div>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- categories: electrolux.it's order before onboarding, re-ranked after ---------- */
  function renderHelp() {
    const { a, show } = ctx();
    const live = Profile.navCategories(a, show).map(c => c.key);
    let tiles = TILES.filter(t => live.includes(t.cat)).map(t => {
      const s = Match.summary(Profile.visibleIn(t.cat, a, show).products, a, t.cat);
      return { ...t, s, top: s.matched[0] || s.others[0] };
    }).filter(t => t.top);
    if (State.isOnboarded()) tiles = tiles.slice().sort((x, y) => y.s.count - x.s.count);
    $('[data-help]').style.setProperty('--n', Math.max(1, tiles.length));
    $('[data-help]').innerHTML = tiles.map(t => {
      const href = `plp.html?cat=${t.cat}`;
      const any = Match.keysFor(t.cat).some(k => a[k]);
      const from = Math.min(...t.s.others.concat(t.s.matched).map(p => p.price));
      return `<article class="tile">
        <a class="tile__photo" href="${href}" tabindex="-1" aria-hidden="true">${shot(t.top)}</a>
        <h3 class="tile__title">${esc(t.title)}</h3>
        <p class="tile__line">${esc(t.line)}</p>
        <p class="tile__status">${any && t.s.count ? T(`<b>${t.s.count} great match${t.s.count === 1 ? '' : 'es'} for you</b> of ${t.s.total}`, `<b>${t.s.count} perfett${t.s.count === 1 ? 'a' : 'e'} per te</b> su ${t.s.total}`) : any ? T(`None ticks every box yet, ${t.s.total} models`, `Nessuna soddisfa ancora tutto, ${t.s.total} modelli`) : T(`${t.s.total} models from ${Ui.price(from)}`, `${t.s.total} modelli da ${Ui.price(from)}`)}</p>
        <a class="pill pill--block" href="${href}">${any ? T('See your matches', 'Vedi le tue proposte') : T('Shop ', 'Scopri ') + esc(t.title.toLowerCase())}</a>
      </article>`;
    }).join('');
  }

  /* ---------- washing machine types: the shopper's own type first ---------- */
  function renderRooms() {
    const { a, show } = ctx();
    const sec = $('.rooms');
    const live = Profile.navCategories(a, show).some(c => c.key === 'washer');
    sec.hidden = !live;
    if (!live) return;
    const styles = STYLES.slice().sort((x, y) => (y.key === a.loader) - (x.key === a.loader));
    const pool = Profile.visibleIn('washer', a, show).products;
    $('[data-rooms]').innerHTML = styles.map(u => {
      const ranked = Match.rank(pool.filter(p => p.type === 'washer-' + u.key), a, 'washer');
      const best = ranked[0];
      if (!best) return '';
      return `<a class="room${u.key === a.loader ? ' room--yours' : ''}" href="plp.html?cat=washer&loader=${u.key}">
        ${shot(best)}
        <span class="room__tx">${u.key === a.loader ? `<span class="for-you">${T('Your type', 'Il tuo tipo')}</span>` : ''}<b>${esc(u.title)}</b><small>${esc(u.line)}</small>
        <small class="room__ideas">${T(`${ranked.length} models from ${Ui.price(Math.min(...ranked.map(p => p.price)))}`, `${ranked.length} modelli da ${Ui.price(Math.min(...ranked.map(p => p.price)))}`)}</small></span>
      </a>`;
    }).join('');
  }

  function renderShowAll() {
    const el = $('[data-home-showall]');
    const { a, show } = ctx();
    el.hidden = !(show && Profile.label(a) !== T('everything', 'tutto'));
    if (!el.hidden) el.innerHTML = `<span>${T(`Showing <b>everything</b>; your profile is set to ${esc(Profile.label(a))}`, `Stai vedendo <b>tutto</b>; il tuo profilo è impostato su ${esc(Profile.label(a))}`)}</span><button class="pill" data-showall-off>${T('Back to my picks', 'Torna ai miei consigli')}</button>`;
  }

  document.querySelector('[data-ak-home]').addEventListener('submit', e => {
    e.preventDefault(); const i = e.target.querySelector('input'); const v = i.value.trim(); if (v) { AskElx.open(v); i.value = ''; }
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
      Ui.toast(`${T('Added to cart:', 'Aggiunto al carrello:')} ${esc(p.name)} <a href="cart.html">${T('View cart', 'Vai al carrello')}</a>`);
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
