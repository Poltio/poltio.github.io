(function () {
  Shell.mount({ page: 'home' });
  const P = CATALOG.products;
  const $ = s => document.querySelector(s);
  const { esc } = Ui;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => P.find(p => p.id === id);
  const Q = k => CATALOG.questions.find(q => q.key === k);

  let idx = null, advanceKey = null, finishing = false, finishTimer = null, wentBack = false;
  const profileId = () => State.isIncognito() + '|' + State.isOnboarded();
  let lastProfile = profileId();
  const ctx = () => ({ a: State.getAnswers(), log: State.getLog() });
  const whyOf = (p, a) => Match.reasons(p, a).filter(r => r.ok).map(r => r.label);
  const shot = p => `<span class="shot">${Ui.art(p)}</span>`;
  const priceLine = p => `${p.was ? `<s class="step__was">${Ui.price(p.was)}</s> ` : ''}<span class="step__price${p.was ? ' is-sale' : ''}">${Ui.price(p.price)}</span>${p.was ? ` <span class="card__off">-${Ui.off(p)}%</span>` : ''}`;

  /* ---------- hero: a rossignol.com campaign picture that follows the answers ----------
     Copy on top, then a 2×2 shelf of products. Before any answer it shows the gift guide and one product from four
     departments; after, the department's own picture and the best four for the chosen product (or department). */
  const LS = (id, w = 1400) => `https://mediastorage.livestory.io/rossignol/posts/orig/${id}.jpg?width=${w}&format=pjpg&auto=webp&quality=85`;
  const HERO_PIC = {
    help: LS('6b119489cac8fb69f75707d3'), alpine: LS('6a85b58aa7019ea4ee4fae61'), snowboard: LS('6a85b58a355d3621c070840f'), nordic: LS('6b119489b938647975faeb97'),
    apparel: LS('6b11948927c9c32023481669'), shoes: LS('6a85b58bbc6b7f4dd40c8a4c'), bike: LS('6a85b58a1decc5ec052af134'), acc: LS('6a85b58bbc6b7f4dd40c8a6e'),
    ski: LS('6b119489ee8e9b60629bff06'),
  };
  const HERO_LINE = {
    help: [T('Gift guide', 'Guida ai regali'), T('Find the right Rossignol in a few questions', 'Trova il Rossignol giusto in poche domande')],
    alpine: [T('Your terrain. Your turns.', 'Il tuo terreno. Le tue curve.'), T('Skis, boots, helmets and goggles that suit how you ski', 'Sci, scarponi, caschi e maschere adatti al tuo modo di sciare')],
    snowboard: [T('Ride your way', 'Scegli il tuo stile'), T('Boards, boots and bindings for park, piste and powder', 'Tavole, scarponi e attacchi per park, pista e neve fresca')],
    nordic: [T('Cross-country, classic or skating', 'Sci di fondo, classico o skating'), T('X-IUM, Delta and R-Skin for your technique', 'X-IUM, Delta e R-Skin per la tua tecnica')],
    apparel: [T('Dressed for the mountain', 'Vestiti per la montagna'), T('Layers that keep you warm and dry', 'Strati che ti tengono caldo e asciutto')],
    shoes: [T('From trail to après-ski', 'Dal trail al doposci'), T('Shoes for every step of the season', 'Scarpe per ogni momento della stagione')],
    bike: [T('Rossignol bikes', 'Bici Rossignol'), T('E-MTB, trail and enduro, built in the Alps', 'E-MTB, trail ed enduro, nate sulle Alpi')],
    acc: [T('The details that matter', 'I dettagli che contano'), T('Gloves, beanies and bags', 'Guanti, berretti e borse')],
    ski: [T('The mountain is calling', 'La montagna chiama'), T('Your terrain. Your turns. Discover your next pair of skis.', 'Il tuo terreno. Le tue curve. Scopri i tuoi prossimi sci.')],
  };
  const popular = p => (p.rating || 4) * Math.log(2 + (p.reviews || 0)) + (p.badge === 'new' ? 0.5 : 0);
  function heroStart() {
    const want = ['ski', 'jacket', 'skiboot', 'helmet'];
    return want.map(c => P.filter(p => p.category === c).sort((x, y) => popular(y) - popular(x))[0]).filter(Boolean);
  }
  function heroPicks(a) {
    const cats = Profile.focus(a) ? Profile.catsFor(a) : null;
    if (!cats) return heroStart();
    const fit = p => { const t = Match.tier(p, a); return t === 'great' ? 2 : t === 'good' ? 1 : 0; };
    let ranked = P.filter(p => cats.includes(p.category)).sort((x, y) => fit(y) - fit(x) || popular(y) - popular(x));
    const sub = Profile.subOf(a), kind = sub && (CATALOG.categories.find(c => c.key === sub) || {}).kind;
    const chosen = kind && a[kind] && a[kind] !== 'any';
    if (chosen) ranked = ranked.filter(p => Match.fits(p, kind, a[kind]));
    // Take turns between categories (a department) or kinds (one product, kind not chosen yet: piste, all-mountain...),
    // so the shelf shows the range rather than four of the same; once a kind is chosen, its best four.
    const group = p => (chosen ? p.id : cats.length > 1 ? p.category : p.type);
    const keys = [...new Set(ranked.map(group))];
    const out = [];
    for (let round = 0; out.length < 4 && round < 4; round++) for (const k of keys) { const p = ranked.filter(x => group(x) === k)[round]; if (p && out.length < 4) out.push(p); }
    return out;
  }
  let heroKey = null;
  function setHero() {
    $('.h-hero').classList.toggle('is-personal', State.isOnboarded());
    const a = State.getAnswers();
    const d = Profile.dept(a), sub = Profile.subOf(a);
    const picks = heroPicks(a);
    const key = (sub || (d ? d.key : 'help')) + '|' + picks.map(p => p.id).join();
    if (key === heroKey) return;
    heroKey = key;
    const dk = d ? d.key : 'help';
    const [line1, line2] = HERO_LINE[sub] || HERO_LINE[dk] || HERO_LINE.help;
    const pic = HERO_PIC[sub] || HERO_PIC[dk] || HERO_PIC.help;
    const answered = Object.keys(a).length > 1;
    $('[data-hero-img]').innerHTML = `<div class="ros-banner" style="--pic:url('${pic}')">
      <div class="ros-banner__copy"><small>${Ui.ICON.spark} Personal Shopper · Poltio</small><b>${esc(line1)}</b><span>${esc(line2)}</span></div>
      <p class="ros-banner__label">${answered ? T('Picked from your answers', 'Scelti in base alle tue risposte') : T('Rossignol favourites', 'I preferiti Rossignol')}</p>
      <div class="ros-banner__grid">${picks.map(p => `<a class="ros-bcard" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="ros-bcard__img"><img src="${esc(p.img)}" alt="" loading="lazy"></span>
        <span class="ros-bcard__tx">${Ui.badge(p)}<span class="ros-bcard__name">${esc(p.name)}</span>
          <span class="ros-bcard__price">${p.was ? `<s>${Ui.price(p.was)}</s> ` : ''}${Ui.price(p.price)}</span></span>
      </a>`).join('')}</div>
    </div>`;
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
    swap(`<p class="panel__eyebrow">${Ui.ICON.spark} Personal Shopper</p>
      <h1 class="display panel__title"><span>${T('The mountain is calling.', 'La montagna chiama.')}</span> <b>${T('Let’s find your gear', 'Troviamo la tua attrezzatura')}</b></h1>
      <p class="panel__lede">${T('Skis, boots, snowboards, clothing or bikes: a few short questions and the whole Rossignol store is sorted for you.', 'Sci, scarponi, snowboard, abbigliamento o bici: poche domande e tutto il negozio Rossignol si ordina per te.')}</p>
      <div class="panel__progress" role="list">${qs.map((x, i) => `<button type="button" role="listitem" class="${a[x.key] ? 'is-done' : ''}" data-go="${i}" aria-label="${T('Question', 'Domanda')} ${i + 1}: ${esc(x.short)}${a[x.key] ? T(', answered', ', risposta data') : ''}"${i === idx ? ' aria-current="step"' : ''}></button>`).join('')}</div>
      <div data-q></div>`, panel => {
      panel.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { idx = +b.dataset.go; renderOnboarding(); }));
      Question.render(panel.querySelector('[data-q]'), q, a[q.key], v => {
        // Same answer again (after going back): nothing changes in the profile, so just move on.
        if (v && String(v) === String(a[q.key] || '')) { if (idx + 1 >= qs.length) finish(); else { idx++; renderOnboarding(); } return; }
        advanceKey = q.key;
        if (q.multi && !v) { // "Done" with nothing picked = skip to the next question
          State.clearAnswer(q.key); // re-renders (and moves on) only if there was an answer to clear
          if (advanceKey !== null) renderOnboarding();
          return;
        }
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
    swap(`<div class="panel__ready" role="status"><h1 class="display panel__title"><span>${T('Your store', 'Il tuo negozio')}</span> <b>${T('is ready.', 'è pronto.')}</b></h1>
      <p class="panel__lede">${T('The menu, the filters and the picks below now follow your answers.', 'Il menu, i filtri e i suggerimenti qui sotto ora seguono le tue risposte.')}</p></div>`);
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
    const next = Profile.nextQuestion(a, Profile.subOf(a)); // stored under the product picked here
    swap(`<p class="panel__eyebrow">${Ui.ICON.spark} ${T('Picked for you', 'Scelto per te')}</p>
      <h1 class="display panel__title"><span>${T('Your best', 'La scelta')}</span> <b>${T('match', 'migliore per te')}</b></h1>
      ${top ? `<a class="pick" href="pdp.html?id=${encodeURIComponent(top.pick.id)}">
        <span class="pick__art">${Ui.art(top.pick)}</span>
        <span class="pick__tx">${Ui.badge(top.pick)}<b>${esc(top.pick.name)}</b><span class="pick__why">${esc(top.why)}</span>
        <span class="pick__price">${top.pick.was ? `<s>${Ui.price(top.pick.was)}</s> ` : ''}${Ui.price(top.pick.price)}</span></span></a>` : ''}
      <div class="panel__next" data-q></div>
      <button class="link-btn panel__edit" data-open="profile">${T('What we know about you', 'Cosa sappiamo di te')}</button>`, panel => {
      const slot = panel.querySelector('[data-q]');
      if (next) Question.render(slot, next, a[next.key], v => v ? State.setAnswer(next.key, v, 'home') : null, { variant: 'panel', sub: T('Help us choose better', 'Aiutaci a scegliere meglio') });
      else slot.innerHTML = `<p class="panel__lede">${T('That’s all we need for now. We keep learning as you browse.', 'Per ora è tutto. Continuiamo a imparare mentre navighi.')}</p>`;
    });
  }

  /* ---------- your shortlist ---------- */
  const said = a => {
    const t = (k, v) => (Q(k).answers.find(x => x.key === v) || {}).title;
    const bits = [
      a.who && Ui.lc(t('who', a.who)),
      a.level && Ui.lc(t('level', a.level)),
      ...Match.values(a, 'priorities').map(v => Ui.lc(t('priorities', v))),
      a.budget && a.budget !== 'any' && Ui.lc(t('budget', a.budget)),
    ].filter(Boolean);
    return bits.length > 1 ? bits.slice(0, -1).join(', ') + T(' and ', ' e ') + bits[bits.length - 1] : bits[0];
  };

  function renderPlan() {
    const { a } = ctx();
    const plan = Profile.plan(a);
    const s = said(a);
    $('[data-plan-sub]').innerHTML = s
      ? T(`Chosen for <b>${esc(s)}</b>. Every answer picks this list again.`, `Scelti per <b>${esc(s)}</b>. Ogni risposta aggiorna questa lista.`)
      : T('Three Rossignol favourites. Answer the questions above to make the list yours.', 'Tre preferiti Rossignol. Rispondi alle domande qui sopra per renderli tuoi.');
    $('[data-plan]').innerHTML = plan.map(({ type, pick, cat }, i) => {
      const alts = Match.rank(Profile.visibleIn(cat, a, false).products.filter(p => p.type === type && p.id !== pick.id), a, cat).slice(0, 2);
      const reasons = whyOf(pick, a);
      return `<li class="step${i % 2 ? ' step--flip' : ''}">
        <figure class="step__photo">
          <a href="pdp.html?id=${encodeURIComponent(pick.id)}" tabindex="-1" aria-hidden="true">${shot(pick)}</a>
          <figcaption class="step__name"><span class="step__n">${i + 1}</span>${esc(Profile.typeTitle(type))}</figcaption>
          ${pick.was ? `<span class="step__save">-${Ui.off(pick)}%</span>` : ''}
        </figure>
        <div class="step__body">
          <p class="step__line">${i === 0 ? T('Your best match', 'La scelta migliore per te') : i === 1 ? T('Also a great fit', 'Anche questo fa per te') : T('Worth a look', 'Da non perdere')}</p>
          ${Ui.badge(pick)}
          <h3 class="step__title"><a href="pdp.html?id=${encodeURIComponent(pick.id)}">${esc(pick.name)}</a></h3>
          <p class="step__code">${Ui.stars(pick)}</p>
          <ul class="step__specs">${Ui.keySpecs(pick).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="step__why">${reasons.length ? `<b>${T('Why it suits you', 'Perché fa per te')}:</b> ${esc(Ui.lc(reasons.join(', ')))}.` : `<b>${T('Why we suggest it', 'Perché lo consigliamo')}:</b> ${pick.reviews ? T(`${pick.rating.toFixed(1)} out of 5 from ${pick.reviews} reviews.`, `${pick.rating.toFixed(1)} su 5 da ${pick.reviews} recensioni.`) : T('one of the most popular in its category on rossignol.com.', 'tra i più scelti della sua categoria su rossignol.com.')}`}</p>
          <p class="step__meta">${priceLine(pick)}</p>
          <div class="step__cta">
            <button class="pill pill--dark" data-add="${esc(pick.id)}">${T('Add to cart', 'Aggiungi al carrello')}</button>
            <a class="pill" href="pdp.html?id=${encodeURIComponent(pick.id)}">${T('View product', 'Vedi prodotto')}</a>
          </div>
          ${alts.length ? `<div class="step__alts"><span>${T('Same kind, also right for you', 'Dello stesso tipo, adatti a te')}</span><div class="alts">${alts.map(x => `<a class="alt" href="pdp.html?id=${encodeURIComponent(x.id)}"><span class="alt__art">${Ui.art(x)}</span><span class="alt__name">${esc(x.name)}</span><span class="alt__price">${Ui.price(x.price)}</span></a>`).join('')}</div></div>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- categories: rossignol.com's order before onboarding, re-ranked after ---------- */
  function renderHelp() {
    const { a, show } = ctx();
    const live = Profile.navCategories(a, show);
    let tiles = live.map(c => {
      const s = Match.summary(Profile.visibleIn(c.key, a, show).products, a, c.key);
      return { c, s, top: s.matched[0] || s.others[0] };
    }).filter(t => t.top);
    // Order comes from the profile: the chosen product first, then its department, then the rest of the store.
    $('[data-help]').innerHTML = tiles.map(({ c, s, top }) => {
      const href = `plp.html?cat=${c.key}`;
      const any = Match.keysFor(c.key).some(k => a[k] && a[k] !== 'any');
      const from = Math.min(...s.others.concat(s.matched).map(p => p.price));
      return `<article class="tile">
        <a class="tile__photo" href="${href}" tabindex="-1" aria-hidden="true">${shot(top)}</a>
        <h3 class="tile__title">${esc(c.plural)}</h3>
        <p class="tile__line">${esc(c.line)}</p>
        <p class="tile__status">${any && s.count ? T(`<b>${s.count} perfect for you</b>, out of ${s.total}`, `<b>${s.count} perfetti per te</b>, su ${s.total}`) : any ? T(`None meets everything yet, ${s.total} products`, `Nessuno soddisfa ancora tutto, ${s.total} prodotti`) : T(`${s.total} products from ${Ui.price(from)}`, `${s.total} prodotti a partire da ${Ui.price(from)}`)}</p>
        <a class="pill pill--block" href="${href}">${any ? T('See your matches', 'Vedi i più adatti') : esc(c.plural) + ' ›'}</a>
      </article>`;
    }).join('');
  }

  /* ---------- deals: discounted and best-rated products that fit the shopper ---------- */
  function renderDeals() {
    const { a, show } = ctx();
    const pool = P.filter(p => Profile.visible(p, a, show) && (p.was || p.badge === 'new' || p.badge === 'moschino' || (p.rating >= 4.5 && p.reviews >= 3)));
    const fit = p => { const t = Match.tier(p, a); return t === 'great' ? 2 : t === 'good' ? 1 : 0; };
    const mine = Profile.catsFor(a), dept = Profile.focus(a) || [];
    const near = p => (mine.includes(p.category) ? 2 : dept.includes(p.category) ? 1 : 0);
    const list = pool.map((p, i) => ({ p, i })).sort((x, y) => near(y.p) - near(x.p) || fit(y.p) - fit(x.p) || !!y.p.was - !!x.p.was || y.p.reviews - x.p.reviews || x.i - y.i).map(x => x.p).filter((p, i, arr) => arr.slice(0, i).filter(q => q.category === p.category).length < 3).slice(0, 12);
    $('.deals').hidden = !list.length;
    $('[data-deals-sub]').textContent = Object.keys(a).length ? T('New arrivals, special editions and sale prices; the best for you first.', 'Novità, edizioni speciali e promozioni; prima i più adatti a te.') : T('New arrivals, special editions and sale prices.', 'Novità, edizioni speciali e promozioni.');
    $('[data-deals]').innerHTML = list.map(p => Ui.card(p, a)).join('');
  }

  document.querySelector('[data-ak-home]').addEventListener('submit', e => {
    e.preventDefault(); const i = e.target.querySelector('input'); const v = i.value.trim(); if (v) { AskRos.open(v); i.value = ''; }
  });

  function renderAll() {
    setHero();
    if (State.isOnboarded()) renderPersonal(); else renderOnboarding();
    renderPlan(); renderHelp(); renderDeals();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) {
      const p = byId(b.dataset.add);
      if (!p) return;
      State.addItem(p.id, p.price);
      State.logEvent({ type: 'add', id: p.id, tier: Match.tier(p, State.getAnswers()), from: 'home' });
      Ui.toast(T(`Added to cart: ${esc(p.name)} <a href="cart.html">Go to cart</a>`, `Aggiunto al carrello: ${esc(p.name)} <a href="cart.html">Vai al carrello</a>`));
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
