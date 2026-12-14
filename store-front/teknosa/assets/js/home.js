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
  const priceLine = p => `${p.was ? `<span class="card__off">%${Ui.off(p)}</span><s class="step__was">${Ui.price(p.was)}</s> ` : ''}<span class="step__price">${Ui.price(p.price)}</span>`;

  /* ---------- hero banner: a Teknosa-style campaign showcase that follows the answers ----------
     Copy on top, then a 2×2 shelf of products that fills the banner whatever the panel's height. Before any answer it
     shows one best seller from four departments; after, the best four for the chosen product (or department). */
  const HERO_START = ['100000058783', '100000063216', '100000061737', '100000063635'];
  const HERO_LINE = {
    help: ['Teknosa’da akıllı alışveriş', 'Aradığın ürünü birkaç soruda bul'],
    mobile: ['Telefon, kulaklık ve saat', 'Birbiriyle uyumlu cihazları birlikte seçelim'], computer: ['MacBook’tan oyun bilgisayarına', 'İhtiyacına uygun bilgisayarı birkaç soruda bul'],
    tv: ['OLED, Mini LED ve QLED televizyonlar', 'Salonuna en uygun ekranı bul'], white: ['Beyaz eşyada evine uygun seçim', 'Hane büyüklüğüne göre doğru kapasite'],
    home: ['Süpürge, airfryer, kahve', 'Evini kolaylaştıran ürünleri bul'], climate: ['Inverter klimalarla serin bir yaz', 'Odana uygun BTU’yu birlikte bulalım'], care: ['Dyson, Philips, Babyliss', 'Saçına uygun şekillendiriciyi bul'],
    phone: ['iPhone, Galaxy ve Xiaomi', 'Sana uygun telefonu birkaç soruda bul'], headphone: ['AirPods, JBL, Marshall', 'Kulağına ve telefonuna uygun kulaklık'], watch: ['Apple Watch ve Huawei Watch', 'Telefonunla uyumlu akıllı saat'],
    laptop: ['MacBook’tan oyun bilgisayarına', 'İhtiyacına uygun laptopu birkaç soruda bul'], tablet: ['iPad, Galaxy Tab, Xiaomi Pad', 'Ders, film ya da çizim için doğru tablet'],
    fridge: ['No Frost buzdolapları', 'Ailene uygun hacim ve donduruculu tip'], washer: ['9’dan 11 kg’a çamaşır makineleri', 'Hane büyüklüğüne göre doğru kazan'], dryer: ['Isı pompalı kurutma makineleri', 'Çamaşırların ütüye hazır, faturan düşük'],
    dishwasher: ['14 kişilik bulaşık makineleri', 'Mutfağına ve ailene uygun model'], vacuum: ['Robot, dikey ve kablolu süpürgeler', 'Evine uygun süpürge tipini bulalım'], airfryer: ['Tek ve çift hazneli airfryer’lar', 'Ailene uygun hazne boyutu'], coffee: ['Türk kahvesinden espressoya', 'Fincanına uygun makineyi bul'],
    aircon: ['Inverter klimalarla serin bir yaz', 'Odana uygun BTU’yu birlikte bulalım'], hair: ['Dyson, Philips, Babyliss', 'Saçına uygun şekillendiriciyi bul'],
  };
  const popular = p => (p.rating || 4) * Math.log(2 + p.reviews);
  function heroPicks(a) {
    const cats = Profile.focus(a) ? Profile.catsFor(a) : null;
    if (!cats) return HERO_START.map(byId).filter(Boolean);
    const fit = p => { const t = Match.tier(p, a); return t === 'great' ? 2 : t === 'good' ? 1 : 0; };
    let ranked = P.filter(p => cats.includes(p.category)).sort((x, y) => fit(y) - fit(x) || popular(y) - popular(x));
    const sub = Profile.subOf(a), kind = sub && (CATALOG.categories.find(c => c.key === sub) || {}).kind;
    const chosen = kind && a[kind] && a[kind] !== 'any';
    if (chosen) ranked = ranked.filter(p => Match.fits(p, kind, a[kind]));
    // Take turns between categories (a department) or kinds (one product, kind not chosen yet: robot, dikey, kablolu),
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
    const [line1, line2] = HERO_LINE[sub] || HERO_LINE[d ? d.key : 'help'] || HERO_LINE.help;
    const answered = Object.keys(a).length > 1;
    $('[data-hero-img]').innerHTML = `<div class="tk-banner">
      <div class="tk-banner__copy"><small>${Ui.ICON.spark} Akıllı alışveriş asistanı</small><b>${esc(line1)}</b><span>${esc(line2)}</span>
        <span class="tk-banner__usp"><span>${Ui.ICON.card} Peşin fiyatına 3 taksit</span><span>${Ui.ICON.truck} Hızlı teslimat</span><span>${Ui.ICON.store} Mağazadan teslim</span></span></div>
      <p class="tk-banner__label">${answered ? 'Cevaplarına göre öne çıkanlar' : 'Teknosa’da çok satanlar'}</p>
      <div class="tk-banner__grid">${picks.map(p => `<a class="tk-bcard" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="tk-bcard__img"><img src="${esc(p.img)}" alt="" loading="lazy"></span>
        ${p.was ? `<span class="tk-bcard__off">%${Ui.off(p)}</span>` : ''}
        <span class="tk-bcard__tx"><span class="tk-bcard__name"><b>${esc(p.brand)}</b> ${esc(p.model)}</span>
          <span class="tk-bcard__price">${Ui.price(p.price)}</span><span class="tk-bcard__inst">3 x ${Ui.monthly(p.price)}</span></span>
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
    swap(`<p class="panel__eyebrow">${Ui.ICON.spark} Akıllı Seçim Asistanı</p>
      <h1 class="display panel__title"><span>Sana uygun ürünü</span> <b>birlikte bulalım</b></h1>
      <p class="panel__lede">Telefon, laptop, televizyon, beyaz eşya ya da küçük ev aleti: birkaç kısa soru, tüm Teknosa ürünleri cevaplarına göre sıralansın.</p>
      <div class="panel__progress" role="list">${qs.map((x, i) => `<button type="button" role="listitem" class="${a[x.key] ? 'is-done' : ''}" data-go="${i}" aria-label="Soru ${i + 1}: ${esc(x.short)}${a[x.key] ? ', yanıtlandı' : ''}"${i === idx ? ' aria-current="step"' : ''}></button>`).join('')}</div>
      <div data-q></div>`, panel => {
      panel.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { idx = +b.dataset.go; renderOnboarding(); }));
      Question.render(panel.querySelector('[data-q]'), q, a[q.key], v => {
        // Same answer again (after going back): nothing changes in the profile, so just move on.
        if (v && String(v) === String(a[q.key] || '')) { if (idx + 1 >= qs.length) finish(); else { idx++; renderOnboarding(); } return; }
        advanceKey = q.key;
        if (q.multi && !v) { // "Tamam" with nothing picked = skip to the next question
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
    swap(`<div class="panel__ready" role="status"><h1 class="display panel__title"><span>Mağazan</span> <b>hazır.</b></h1>
      <p class="panel__lede">Menüler, filtreler ve aşağıdaki öneriler artık cevaplarına göre şekilleniyor.</p></div>`);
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
    swap(`<p class="panel__eyebrow">${Ui.ICON.spark} Senin için seçtik</p>
      <h1 class="display panel__title"><span>Sana en uygun</span> <b>seçim</b></h1>
      ${top ? `<a class="pick" href="pdp.html?id=${encodeURIComponent(top.pick.id)}">
        <span class="pick__art">${Ui.art(top.pick)}</span>
        <span class="pick__tx"><b>${esc(top.pick.name)}</b><span class="pick__why">${esc(top.why)}</span>
        <span class="pick__price">${top.pick.was ? `<s>${Ui.price(top.pick.was)}</s> ` : ''}${Ui.price(top.pick.price)}<small>Peşin fiyatına 3 x ${Ui.monthly(top.pick.price)}</small></span></span></a>` : ''}
      <div class="panel__next" data-q></div>
      <button class="link-btn panel__edit" data-open="profile">Hakkında bildiklerimiz</button>`, panel => {
      const slot = panel.querySelector('[data-q]');
      if (next) Question.render(slot, next, a[next.key], v => v ? State.setAnswer(next.key, v, 'home') : null, { variant: 'panel', sub: 'Daha iyi seçmemize yardım et' });
      else slot.innerHTML = '<p class="panel__lede">Şimdilik sormamız gereken bu kadar. Sen gezindikçe öğrenmeye devam ediyoruz.</p>';
    });
  }

  /* ---------- your shortlist ---------- */
  const said = a => {
    const t = (k, v) => (Q(k).answers.find(x => x.key === v) || {}).title;
    const bits = [
      a.household && `${t('household', a.household)} bir ev`,
      a.eco && a.eco !== 'any' && `${t('eco', a.eco)} ekosistemi`,
      ...Match.values(a, 'priorities').map(v => Ui.lc(t('priorities', v))),
      a.budget && a.budget !== 'any' && Ui.lc(t('budget', a.budget)),
    ].filter(Boolean);
    return bits.length > 1 ? bits.slice(0, -1).join(', ') + ' ve ' + bits[bits.length - 1] : bits[0];
  };

  function renderPlan() {
    const { a } = ctx();
    const plan = Profile.plan(a);
    const s = said(a);
    $('[data-plan-sub]').innerHTML = s
      ? `<b>${esc(s)}</b> için seçildi. Her cevap bu listeyi yeniden seçer.`
      : 'Teknosa’nın çok satanlarından üç öneri. Yukarıdaki soruları yanıtla, liste sana özel olsun.';
    $('[data-plan]').innerHTML = plan.map(({ type, pick, cat }, i) => {
      const alts = Match.rank(Profile.visibleIn(cat, a, false).products.filter(p => p.type === type && p.id !== pick.id), a, cat).slice(0, 2);
      const reasons = whyOf(pick, a);
      return `<li class="step${i % 2 ? ' step--flip' : ''}">
        <figure class="step__photo">
          <a href="pdp.html?id=${encodeURIComponent(pick.id)}" tabindex="-1" aria-hidden="true">${shot(pick)}</a>
          <figcaption class="step__name"><span class="step__n">${i + 1}</span>${esc(Profile.typeTitle(type))}</figcaption>
          ${pick.was ? `<span class="step__save">${Ui.short(pick.was - pick.price)} indirim</span>` : ''}
        </figure>
        <div class="step__body">
          <p class="step__line">${i === 0 ? 'Sana en uygun seçim' : i === 1 ? 'Bu da sana çok uygun' : 'Göz atmaya değer'}</p>
          <h3 class="step__title"><a href="pdp.html?id=${encodeURIComponent(pick.id)}">${esc(pick.name)}</a></h3>
          <p class="step__code">${Ui.stars(pick)}</p>
          <ul class="step__specs">${Ui.keySpecs(pick).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="step__why">${reasons.length ? `<b>Neden sana uygun:</b> ${esc(Ui.lc(reasons.join(', ')))}.` : `<b>Neden öneriyoruz:</b> ${pick.rating >= 4.5 ? `${pick.reviews} değerlendirmede ${pick.rating.toFixed(1)} puan.` : 'teknosa.com’da kategorisinin çok satanlarından.'}`}</p>
          <p class="step__meta">${priceLine(pick)}<span class="card__inst">Peşin fiyatına 3 x ${Ui.monthly(pick.price)}</span></p>
          <div class="step__cta">
            <button class="pill pill--dark" data-add="${esc(pick.id)}">Sepete Ekle</button>
            <a class="pill" href="pdp.html?id=${encodeURIComponent(pick.id)}">Ürünü incele</a>
          </div>
          ${alts.length ? `<div class="step__alts"><span>Aynı türde, sana uygun diğerleri</span><div class="alts">${alts.map(x => `<a class="alt" href="pdp.html?id=${encodeURIComponent(x.id)}"><span class="alt__art">${Ui.art(x)}</span><span class="alt__name">${esc(x.name)}</span><span class="alt__price">${Ui.price(x.price)}</span></a>`).join('')}</div></div>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- categories: teknosa.com's order before onboarding, re-ranked after ---------- */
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
        <p class="tile__status">${any && s.count ? `<b>${s.count} ürün tam sana göre</b>, ${s.total} ürün içinden` : any ? `Henüz hepsini karşılayan yok, ${s.total} ürün` : `${s.total} ürün, ${Ui.price(from)}’den başlayan fiyatlarla`}</p>
        <a class="pill pill--block" href="${href}">${any ? 'Sana uygunları gör' : esc(c.plural) + ' ›'}</a>
      </article>`;
    }).join('');
  }

  /* ---------- deals: discounted and best-rated products that fit the shopper ---------- */
  function renderDeals() {
    const { a, show } = ctx();
    const pool = P.filter(p => Profile.visible(p, a, show) && (p.was || (p.rating >= 4.5 && p.reviews >= 10)));
    const fit = p => { const t = Match.tier(p, a); return t === 'great' ? 2 : t === 'good' ? 1 : 0; };
    const mine = Profile.catsFor(a), dept = Profile.focus(a) || [];
    const near = p => (mine.includes(p.category) ? 2 : dept.includes(p.category) ? 1 : 0);
    const list = pool.map((p, i) => ({ p, i })).sort((x, y) => near(y.p) - near(x.p) || fit(y.p) - fit(x.p) || !!y.p.was - !!x.p.was || y.p.reviews - x.p.reviews || x.i - y.i).map(x => x.p).slice(0, 12);
    $('.deals').hidden = !list.length;
    $('[data-deals-sub]').textContent = Object.keys(a).length ? 'İndirimdeki ve en çok beğenilen ürünler; sana en uygun olanlar önde.' : 'İndirimdeki ve kullanıcıların en çok beğendiği ürünler.';
    $('[data-deals]').innerHTML = list.map(p => Ui.card(p, a)).join('');
  }

  document.querySelector('[data-ak-home]').addEventListener('submit', e => {
    e.preventDefault(); const i = e.target.querySelector('input'); const v = i.value.trim(); if (v) { AskTkn.open(v); i.value = ''; }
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
