// Poltio AI routine builder on the Yves Rocher store template. "Rutinimi kur" builds a routine the way an adviser does:
// at most three questions (lifted from YR's live Poltio contents), then one step at a time, each ranked against what is
// already in the routine. The routine sits in a panel next to the chat; after the first pick the assistant asks whether to
// complete it, at the end it gives the morning / evening / weekly order and offers the next routine (cilt → saç → koku).
// Everything runs in the browser: routine.js holds the reasoning.
(() => {
  const R = window.Routine, U = window.Ui;
  const { esc, ICON } = U;
  const $ = (s, r = document) => r.querySelector(s);
  const tl = U.price, low = s => String(s).toLocaleLowerCase('tr-TR');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PDP = p => `../../store-front/yves-rocher/pdp.html?id=${encodeURIComponent(p.id)}`;
  const CART_PAGE = '../../store-front/yves-rocher/cart.html';
  const N = s => R.SLOTS[s].n, n = s => low(N(s));
  document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', ICON[el.dataset.icon]));

  /* ---------- Questions: the wording and answers of YR's live Poltio contents ---------- */
  const QS = {
    cilt: [
      { key: 'skin', title: 'Cildini gün içinde en çok nasıl hissediyorsun?', answers: [['Kuru ve gergin', 'kuru'], ['Yağlı ve parlak', 'yagli'], ['T bölgem yağlı, yanaklarım daha kuru', 'karma'], ['Normal ve dengeli', 'normal'], ['Kolay kızaran / hassas', 'hassas'], ['Emin değilim', '']] },
      { key: 'concern', title: 'Cildin için en önemli bakım hedefin hangisi?', answers: [['💧 Yağlanma & Akne', 'yag'], ['🌿 Kuruluk & Nemsizlik', 'nem'], ['🤍 Hassasiyet & Kızarıklık', 'hassas'], ['✨ Mat & Yorgun Görünüm', 'isilti'], ['☀️ Leke & Ton Eşitsizliği', 'leke'], ['🌸 Yaşlanma Belirtileri', 'yas']] },
      { key: 'level', title: 'Sana nasıl bir rutin önerelim?', answers: [['Kısa ve pratik bir rutin istiyorum', 'pratik'], ['Günlük tam bakım rutini istiyorum', 'tam'], ['Günlük bakıma ek haftalık bakım da isterim', 'haftalik']] },
    ],
    sac: [
      { key: 'type', title: 'Saçlarınızı nasıl tanımlarsınız?', answers: [['Yağlı', 'yagli'], ['Kuru', 'kuru'], ['Boyalı / işlem görmüş', 'boyali'], ['İnce telli', 'ince'], ['Kalın telli', 'kalin'], ['Kıvırcık / dalgalı', 'kivircik'], ['Normal', 'normal']] },
      { key: 'concern', title: 'Saçınızla ilgili ana kaygınızı paylaşır mısınız?', answers: [['Dökülme, saç kaybı', 'dokulme'], ['Kırıklar, yıpranma ve elektriklenme', 'yipranma'], ['Kepek, kaşıntı', 'kepek'], ['Yağlanma', 'yaglanma'], ['Zayıf, cansız saç', 'cansiz'], ['Kuruluk', 'kuruluk']] },
      { key: 'level', title: 'Saç bakımınıza ne kadar vakit ayırabilirsiniz?', answers: [['Sadece duştayken, çok vaktim yok', 'basic'], ['Her gün değil ama arada sırada yapabilirim', 'medium'], ['Düzenli bakım yapmaya vakit ayırabilirim', 'advanced']] },
    ],
    koku: [
      { key: 'gender', title: 'Hangi parfümleri incelemek istersiniz?', answers: [['Kadın', 'kadin'], ['Erkek', 'erkek']] },
      { key: 'fam', title: 'Genelde hangi kokular ilginizi çeker?', answers: [['Çiçeksi', 'ciceksi'], ['Oryantal', 'oryantal'], ['Odunsu', 'odunsu'], ['Ferah', 'ferah']] },
      { key: 'intensity', title: 'Seçeceğiniz kokunun ne kadar baskın olmasını istersiniz?', answers: [['Yoğun olsun, kendini göstersin', 'yogun'], ['Baskın olmasın ama fark edilsin', 'orta'], ['Hafif ve ferah olsun, yoğun kokuları sevmiyorum', 'hafif']] },
    ],
  };
  const SRC = { cilt: 'cilt_bakim_rutini', sac: 'sac_bakim', koku: 'parfum_chatbot' };
  const LEVEL_L = { pratik: 'Pratik rutin', tam: 'Günlük tam bakım', haftalik: 'Günlük + haftalık', basic: 'Sadece duşta', medium: 'Arada maske', advanced: 'Düzenli bakım' };
  const CONCERN_L = { yag: 'Yağlanma & akne', nem: 'Kuruluk & nemsizlik', hassas: 'Hassasiyet', isilti: 'Mat & yorgun görünüm', leke: 'Leke & ton', yas: 'Yaşlanma belirtileri', temel: 'Temel rutin' };
  const START = { cilt: 'Cilt bakım rutinimi kuralım', sac: 'Saç bakım rutinimi kuralım', koku: 'Parfümümü ve katmanlarını seçelim' };
  const NEXT_Q = { cilt: 'Cilt bakım rutini de kuralım', sac: 'Saç rutini de kuralım', koku: 'Parfüm ve katmanlama ekle' };
  const EXAMPLES = ['Kuru cildim var, 4 adımlı bir rutin istiyorum', 'Karma cildim var, siyah noktalar için rutin, 2.500 TL altı', 'Boyalı saçlarım için şampuan, krem ve maske',
    'Çiçeksi bir parfüm ve onunla katmanlanacak duş jeli', '48 yaşındayım, kırışıklık için tam bakım'];

  /* ---------- Landing ---------- */
  function sample(t, prof) {
    const S = R.fresh(); S.prof[t] = prof;
    R.needed(S, t).forEach(s => { const x = R.rank(s, S).list[0]; if (x) S.cart[s] = x.p; });
    return S.cart;
  }
  const heroCart = sample('cilt', { skin: 'karma', concern: 'yag', level: 'haftalik' });
  const stepChain = t => R.TRACKS[t].use.slice(0, 4).map(N).join(' → ');
  const heroSteps = R.TRACKS.cilt.use.filter(s => heroCart[s]).slice(0, 4);
  $('[data-hero-art]').innerHTML = ['koku', 'sac'].map(t => `<div class="art__c"><b>${esc(R.TRACKS[t].title)}</b><small>${esc(stepChain(t))}</small></div>`).join('')
    + `<div class="art__c"><small>${ICON.leaf}Örnek: karma cilt, siyah noktalar</small><b>${esc(R.TRACKS.cilt.title)}</b>
      <ol class="art__row">${heroSteps.map((s, i) => `<li><span class="art__p"><img src="${esc(heroCart[s].img)}" alt="" onerror="this.remove()"></span><small>${i + 1}. ${esc(N(s))}</small></li>`).join('')}</ol>
      <p class="art__sum"><span>${heroSteps.length} adım · birbirine uyumlu</span><b>${tl(R.totals(Object.fromEntries(heroSteps.map(s => [s, heroCart[s]]))).pay)}</b></p></div>`;
  const TILES = [['cilt', { skin: 'karma', concern: 'yag', level: 'haftalik' }, 'Temizleyiciden maskeye, cilt tipinize ve derdinize göre; aynı rutin kodundan ve seriden.'],
    ['sac', { type: 'boyali', concern: 'yipranma', level: 'medium' }, 'Şampuan, saç kremi ve maske aynı seriden; saç tipinize ve kaygınıza göre.'],
    ['koku', { gender: 'kadin', fam: 'ciceksi', intensity: 'orta' }, 'Parfümünüz ve onunla katmanlanan duş jeli, losyon, sprey. Üstüne ikinci bir parfüm de.']];
  $('[data-tracks]').innerHTML = TILES.map(([t, prof, txt]) => {
    const c = sample(t, prof), steps = R.TRACKS[t].use.filter(s => c[s]);
    return `<button type="button" class="track" data-start="${t}"><span class="track__imgs">${steps.slice(0, 4).map(s => U.shot(c[s])).join('')}</span>
      <b>${esc(R.TRACKS[t].title)}</b><span>${esc(txt)}</span><small>${steps.map(N).join(' → ')}</small><i>Rutinimi kur →</i></button>`;
  }).join('');

  /* ---------- State ---------- */
  let S = R.fresh(), chain = Promise.resolve();
  S.offered = {};
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };
  const thread = $('[data-thread]');
  const div = (cls, html) => Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
  const scroll = () => { thread.scrollTop = thread.scrollHeight; };
  const inTrack = t => R.TRACKS[t].pick.filter(s => S.cart[s]);
  const started = t => S.track === t || inTrack(t).length || S.done.includes(t);

  /* ---------- The routine panel ---------- */
  function renderPanel() {
    const T = R.totals(S.cart);
    const sec = t => {
      const need = R.needed(S, t), use = R.TRACKS[t].use.filter(s => need.includes(s));
      const row = (s, i) => {
        const p = S.cart[s];
        if (!p) return `<li class="rs empty${S.step === s ? ' now' : ''}"><span class="rs__n">${i + 1}</span><span class="rs__img">+</span><div><small>${esc(N(s))}</small><b>${S.step === s ? 'Şimdi seçiyoruz' : 'Henüz seçilmedi'}</b></div><button type="button" data-pick="${s}">Seç</button></li>`;
        return `<li class="rs"><span class="rs__n">${i + 1}</span><a class="rs__img" href="${PDP(p)}" target="_blank" rel="noopener">${U.shot(p)}</a>
          <div><small>${esc(N(s))}${p.recommended_timing && t === 'cilt' ? ` · ${esc(p.recommended_timing)}` : ''}</small><b>${esc(p.name)}</b><span>${U.priceHtml(p)}</span></div>
          <span class="rs__act"><button type="button" data-pick="${s}">Değiştir</button><button type="button" data-del="${s}" aria-label="${esc(N(s))} çıkar">×</button></span></li>`;
      };
      const extra = R.TRACKS[t].extras.filter(s => !need.includes(s) && R.SLOTS[s].pool.length);
      const pl = S.done.includes(t) ? R.plan(t, S) : [];
      return `<section class="rp__sec${S.track === t ? ' on' : ''}"><h4>${esc(R.TRACKS[t].title)} <small>${inTrack(t).length} / ${need.length} adım</small></h4>
        <ol>${use.map(row).join('')}</ol>
        ${extra.length ? `<div class="rp__extra">${extra.map(s => `<button type="button" data-extra="${s}">+ ${esc(N(s))}</button>`).join('')}</div>` : ''}
        ${pl.length ? `<details class="rp__plan"><summary>Nasıl kullanılır?</summary>${planHtml(pl)}</details>` : ''}</section>`;
    };
    const tracks = Object.keys(R.TRACKS), on = tracks.filter(started), off = tracks.filter(t => !started(t));
    const sp = R.spend(S), over = S.budget && sp > S.budget, bl = S.budgetFor ? `${R.TRACKS[S.budgetFor].n} bütçesi` : 'Bütçe';
    $('[data-panel]').innerHTML = `<h3>Rutinim <small>${T.n} ürün</small></h3>
      ${on.length ? on.map(sec).join('') : '<p class="rp__empty">Rutininiz burada adım adım oluşacak. Soldan bir rutin seçin ya da ihtiyacınızı yazın.</p>'}
      ${off.length ? `<div class="rp__more">${off.map(t => `<button type="button" data-start="${t}">+ ${esc(R.TRACKS[t].title)}</button>`).join('')}</div>` : ''}
      <div class="rp__sum">
        <div class="rp__row"><span>Ara toplam</span><span>${tl(T.sum)}</span></div>
        ${T.list > T.sum ? `<div class="rp__row"><span>Yılbaşı indirimi (liste fiyatına göre)</span><span class="save">−${tl(T.list - T.sum)}</span></div>` : ''}
        ${T.disc.map(d => `<div class="rp__row"><span>${esc(d.t)} <em>demo kampanya</em></span><span class="save">−${tl(d.v)}</span></div>`).join('')}
        ${T.hint.map(h => `<p class="rp__hint">${ICON.tag}${esc(h)}</p>`).join('')}
        <div class="rp__row rp__pay"><span>Ödenecek</span><b>${tl(T.pay)}</b></div>
        ${S.budget ? `<div class="rp__bud${over ? ' over' : ''}"><i style="width:${Math.min(100, (sp / S.budget) * 100)}%"></i></div>
          <div class="rp__row"><span>${bl} ${tl(S.budget)}</span><span class="${over ? 'bad' : 'save'}">${over ? `${tl(sp - S.budget)} fazla` : `${tl(S.budget - sp)} kaldı`}</span></div>` : ''}
        <button type="button" class="btn btn--accent btn--block" data-buy ${T.n ? '' : 'disabled'}>Rutini sepete ekle</button>
        <p class="rp__note" data-buy-note hidden></p></div>`;
    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = T.n; el.hidden = !T.n; });
  }
  const planHtml = pl => `<div class="plan">${pl.map(([when, slots]) => `<div><b>${esc(when)}</b><ol>${slots.map(s => `<li>${esc(N(s))}<small>${esc(S.cart[s].name)}</small></li>`).join('')}</ol></div>`).join('')}</div>`;

  /* ---------- Chat ---------- */
  function me(text) { thread.append(div('me', esc(text))); scroll(); }
  async function bot(fill) {
    const bb = div('bb', '<span class="dots"><i></i><i></i><i></i></span>');
    const row = div('bot', '<span class="ak-mark" aria-hidden="true"></span>');
    row.append(bb); thread.append(row); scroll();
    await sleep(reduce ? 0 : 420);
    bb.innerHTML = '';
    await fill(bb);
    scroll();
  }
  async function say(bb, text) {
    const p = div('say', ''); bb.append(p);
    if (reduce) { p.textContent = text; return; }
    for (let i = 0; i <= text.length; i += 3) { p.textContent = text.slice(0, i); await sleep(9); }
    p.textContent = text;
  }
  const setQR = list => { $('[data-qr]').innerHTML = list.filter(Boolean).map(x => `<button type="button" data-qr="${esc(x)}">${esc(x)}</button>`).join(''); };
  const closeCards = () => thread.querySelectorAll('.qcard button, .pk [data-add], .sw [data-swap], [data-plan], [data-offer]').forEach(x => { x.disabled = true; });

  function chips() {
    const c = [], t = S.track;
    if (t === 'cilt') {
      const pr = S.prof.cilt;
      if (pr.skin) c.push(['skin', `${R.SKIN_L[pr.skin]} cilt`]);
      if (pr.concern) c.push(['concern', CONCERN_L[pr.concern] + (pr.pore ? ' · siyah nokta' : '')]);
      if (pr.age) c.push(['age', `${pr.age} yaş`]);
      if (pr.level) c.push(['level', LEVEL_L[pr.level]]);
    }
    if (t === 'sac') { const pr = S.prof.sac; if (pr.type) c.push(['type', R.HAIR_L[pr.type]]); if (pr.concern) c.push(['concern', R.HAIR_L[pr.concern]]); if (pr.level) c.push(['level', LEVEL_L[pr.level]]); }
    if (t === 'koku') { const pr = S.prof.koku; if (pr.gender) c.push(['gender', pr.gender === 'erkek' ? 'Erkek parfüm' : 'Kadın parfüm']); if (pr.fam) c.push(['fam', R.FAM_L[pr.fam]]); if (pr.intensity) c.push(['intensity', R.INT_L[pr.intensity]]); }
    if (S.budget) c.push(['budget', `${S.budgetFor ? R.TRACKS[S.budgetFor].n : 'Toplam'} ≤ ${tl(S.budget)}`]);
    return c;
  }
  function renderChips() {
    const c = chips();
    $('[data-und]').hidden = !c.length;
    $('[data-chips]').innerHTML = c.map(([k, l]) => `<button type="button" class="chip" data-off="${k}" aria-label="${esc(l)} kaldır">${esc(l)}<span aria-hidden="true">×</span></button>`).join('');
  }
  function removeChip(k) {
    if (k === 'budget') S.budget = null; else { delete S.prof[S.track][k]; if (k === 'concern') delete S.prof.cilt.pore; }
    renderChips(); renderPanel();
  }
  const refresh = () => { renderChips(); renderPanel(); };

  function merge(m, t) {
    Object.assign(S.prof[t], m[t]);
    if (m.budget) { S.budget = m.budget; S.budgetFor = t; }
    m.add.filter(s => R.SLOTS[s].track === t).forEach(s => { if (!S.extra.includes(s)) S.extra.push(s); S.drop = S.drop.filter(x => x !== s); });
  }

  function reset() {
    S = R.fresh(); S.offered = {};
    thread.innerHTML = ''; setQR([]); refresh();
  }
  function greet() {
    queue(() => bot(async bb => {
      await say(bb, 'Merhaba! Rutininizi adım adım birlikte kuralım. Her adımı bir öncekine uyumlu seçeceğim: aynı bakım rutini, aynı seri, toplam bütçe. Hangi rutinle başlayalım? İhtiyacınızı da yazabilirsiniz.');
      setQR([START.cilt, START.sac, START.koku, EXAMPLES[1]]);
    }));
  }

  // Which step a message is about, in the words shoppers use; the active routine decides "maske", "serum" and "krem".
  function slotIn(t) {
    const sac = S.track === 'sac' || /saç/.test(t);
    const L = [['parfum2', /ikinci parfüm|katman parfüm/], ['smaske', /saç maske/], ['krem', /saç krem/], ['bakim', /saç serum|bakım yağı/], ['goz', /göz krem/], ['temiz', /temizleyici|temizleme|yüz yıkama/],
      ['tonik', /tonik/], ['spf', /güneş|spf/], ['sampuan', /şampuan/], ['dus', /duş jel/], ['losyon', /losyon|vücut süt/], ['sprey', /sprey/], ['parfum', /parfüm/],
      [sac ? 'smaske' : 'maske', /maske|peeling/], [sac ? 'bakim' : 'serum', /serum/], [sac ? 'krem' : 'nem', /nemlendirici|krem/]];
    const hit = L.find(([, rx]) => rx.test(t));
    return hit ? hit[0] : null;
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const t = low(text), slot = slotIn(t);
      if (/^(baştan|sıfırla|yeni rutin)/.test(t)) { reset(); await bot(bb => say(bb, 'Baştan başlayalım. Hangi rutini kuralım?')); return setQR([START.cilt, START.sac, START.koku]); }
      if (/^(özet|rutinin özeti|bitir)/.test(t) && S.track) return done(S.track);
      if (slot && /çıkar|kaldır|sil\b|istemiyorum|gerek yok/.test(t)) {
        delete S.cart[slot]; if (!S.drop.includes(slot)) S.drop.push(slot); S.extra = S.extra.filter(x => x !== slot); refresh();
        await bot(bb => say(bb, `${N(slot)} rutinden çıktı. Yeni toplam ${tl(R.totals(S.cart).pay)}.`));
        return next();
      }
      const m = R.read(text);
      const cheap = /pahalı|ucuz|uygun fiyat|daha uygun|indir|düşür|fazla|aşıyor|aştı|tasarruf|hesaplı|azalt/.test(t);
      if (cheap && slot && (S.cart[slot] || S.step === slot)) return showPicks(slot, null, true);
      if (cheap && Object.keys(S.cart).length) { if (m.budget) { S.budget = m.budget; S.budgetFor = null; } refresh(); return cut(S.budget && R.spend(S) > S.budget ? S.budget : null); }
      const nt = m.track || (slot && R.SLOTS[slot].track) || S.track;
      if (!nt) { await bot(bb => say(bb, 'Hangi rutini kuralım: cilt bakımı, saç bakımı ya da parfüm ve katmanları? Cildinizi, saçınızı ya da sevdiğiniz kokuyu anlatabilirsiniz.')); return setQR([START.cilt, START.sac, START.koku]); }
      const switched = nt !== S.track;
      const before = switched ? [] : chips().map(([, l]) => l);
      S.track = nt;
      merge(m, nt);
      if (slot && R.SLOTS[slot].track === nt && !R.needed(S, nt).includes(slot)) { S.extra.push(slot); S.drop = S.drop.filter(x => x !== slot); }
      refresh();
      if (slot && /değiş|başka|farklı|göster|diğer/.test(t)) return showPicks(slot, null, false, !S.cart[slot] && S.step === slot ? (S.page = (S.page || 0) + 3) : 0);
      // A typed answer to the question on screen: the answer sharing a word with it.
      const q = S.current && QS[S.track].find(x => x.key === S.current);
      const a = q && !chips().some(([k]) => k === q.key) && q.answers.find(([l, v]) => v && low(l).split(/[\s/,&]+/).some(w => w.length > 2 && t.includes(w)));
      if (a) { S.prof[S.track][q.key] = a[1]; refresh(); }
      const fresh = m.add.find(s => R.SLOTS[s].track === nt && !S.cart[s] && inTrack(nt).length);
      if (fresh) return showPicks(fresh);
      const got = chips().map(([, l]) => l).filter(l => !before.includes(l));
      if (switched && !got.length && (inTrack(nt).length === 0)) await bot(bb => say(bb, `${R.TRACKS[nt].title}: önce birkaç kısa soru soracağım, sonra adım adım seçeceğiz.`));
      else if (got.length) await bot(bb => say(bb, `Anladım: ${got.join(', ')}.`));
      else if (thread.querySelector('.qcard button:not(:disabled)')) { await bot(bb => say(bb, 'Bunu tam anlayamadım. Yukarıdaki seçeneklerden birini seçebilir ya da kendi cümlenizle yazabilirsiniz.')); return; }
      await next();
    });
  }

  // What's still unknown first (at most three short questions), then the routine one step at a time.
  async function next() {
    closeCards();
    const t = S.track;
    const q = QS[t].find(x => !S.skip.includes(`${t}:${x.key}`) && S.prof[t][x.key] == null);
    if (q && S.asked[t] < 3 && !inTrack(t).length) { S.asked[t]++; S.current = q.key; return ask(q); }
    S.current = null;
    const slot = R.open(S, t)[0];
    if (slot && inTrack(t).length === 1 && !S.offered[t]) { S.offered[t] = true; return offer(t); }
    return slot ? showPicks(slot) : done(t);
  }

  async function ask(q) {
    const t = S.track;
    await bot(async bb => {
      if (S.asked[t] === 1) await say(bb, t === 'koku' ? 'Size uygun parfümü ve onunla katmanlanacak ürünleri seçmek için önce birkaç şey soracağım:' : 'Size uygun bir rutin için önce birkaç şey soracağım:');
      bb.append(div('qcard', `<div class="q-prog">Soru ${S.asked[t]} / 3 <span>Poltio içeriği: ${SRC[t]}</span></div><h3>${esc(q.title)}</h3>
        <div class="q-ans">${q.answers.map(([l, v]) => `<button type="button" data-on="${q.key}:${v}">${esc(l)}</button>`).join('')}</div>
        <small>ya da aşağıya kendi cevabınızı yazın</small>`));
    });
    setQR(['Bu soruyu atla', 'Direkt önerileri göster', 'Baştan başla']);
  }
  function answer(b) {
    const [k, v] = b.dataset.on.split(':'), t = S.track;
    b.closest('.qcard').querySelectorAll('button').forEach(x => { x.disabled = true; });
    b.classList.add('on');
    if (v) S.prof[t][k] = v; else S.skip.push(`${t}:${k}`);
    refresh();
    queue(async () => { me(b.textContent); await next(); });
  }

  // Vildan's follow-up: after the first product, offer the rest of the routine instead of assuming it.
  async function offer(t) {
    const first = S.cart[inTrack(t)[0]], rest = R.open(S, t);
    await bot(async bb => {
      await say(bb, `${first.name} rutininizde. Bununla uyumlu diğer önerilerimi görmek ister misiniz? Sırada: ${rest.map(N).join(', ')}.`);
      bb.append(div('offer', `<button type="button" class="btn btn--accent" data-offer="yes">Evet, devam edelim</button><button type="button" class="btn btn--ghost" data-offer="no">Şimdilik bu kadar</button>`));
    });
    setQR([]);
  }

  function stepText(slot, r) {
    const t = S.track, need = R.needed(S, t), idx = need.indexOf(slot) + 1;
    let s = `${idx}/${need.length} · ${N(slot)}.`;
    const pr = S.prof[t];
    if (t === 'cilt' && idx === 1 && r.list[0] && r.list[0].p.primary_routine_code && r.exact) s += ` ${window.CATALOG.ROUTINES[r.list[0].p.primary_routine_code]} için baktım.`;
    if (t === 'cilt' && idx > 1) { const b = [...new Set(inTrack('cilt').map(x => S.cart[x].brand).filter(Boolean))]; if (b.length) s += ` Rutininizdeki ${b.join(', ')} serisini öne aldım.`; }
    if (t === 'sac' && idx > 1) s += ' Şampuanınızla aynı seriden olanları öne aldım.';
    if (t === 'koku' && slot === 'parfum' && pr.fam) s += ` ${R.FAM_L[pr.fam]} notalı${pr.intensity ? `, ${low(R.INT_L[pr.intensity])}` : ''}.`;
    if (t === 'koku' && slot !== 'parfum' && S.cart.parfum) s += slot === 'parfum2' ? ` ${S.cart.parfum.name} ile katmanlama: önce o, üstüne daha hafif bu koku.` : ` ${S.cart.parfum.name} ile katmanlananları öne aldım.`;
    if (!r.exact && r.list.length) s += ' Tam eşleşen yok; en yakınları:';
    else if (r.tight) s += ` Kalan bütçe (${tl(Math.max(0, r.rest))}) bu adım için dar; en uygunları:`;
    else if (r.share && idx > 1) s += ` Kalan bütçeden buna yaklaşık ${tl(Math.round(r.share / 50) * 50)} ayırdım.`;
    return s;
  }

  async function showPicks(slot, intro, cheapFirst, from = 0) {
    closeCards();
    const t = R.SLOTS[slot].track;
    if (S.step !== slot) S.page = 0;
    S.track = t; S.step = slot;
    S.drop = S.drop.filter(x => x !== slot);
    if (!R.needed(S, t).includes(slot)) S.extra.push(slot);
    refresh();
    const r = R.rank(slot, S), cur = S.cart[slot];
    if (from >= r.list.length) from = S.page = 0;
    const picks = cheapFirst ? (cur ? R.cheaper(slot, S) : [...r.list].sort((a, b) => a.p.sale - b.p.sale)).slice(0, 3).map(x => [x, 'Daha uygun'])
      : from ? r.list.slice(from, from + 3).map(x => [x, 'Alternatif']) : R.choose(r.list);
    await bot(async bb => {
      await say(bb, intro || (cheapFirst ? (picks.length ? `Rutininize uyan, daha uygun ${n(slot)} seçenekleri:` : `${cur.name} bu adımın zaten en uygunlarından.`)
        : from ? `Diğer ${n(slot)} seçenekleri, uyuma göre sıralı:` : stepText(slot, r)));
      if (!picks.length) { if (!cheapFirst) await say(bb, `Şu an buna uyan bir ${n(slot)} bulamadım.`); return; }
      bb.insertAdjacentHTML('beforeend', `<div class="pks">${picks.map(([x, role]) => {
        const d = cur && cur.id !== x.p.id ? x.p.sale - cur.sale : null, inCart = cur && cur.id === x.p.id;
        return `<div class="pk"><span class="pk-role${role === 'Önerim' ? ' best' : ''}">${role === 'Önerim' ? ICON.spark : ''}${role}</span>
          <a class="pk-img" href="${PDP(x.p)}" target="_blank" rel="noopener">${U.shot(x.p)}</a>
          <small>${esc(x.p.brand || '')}</small><b>${esc(x.p.name)}</b>
          ${x.why.length ? `<span class="pk-why">${ICON.check}<span>${esc(x.why.slice(0, 3).join(' · '))}</span></span>` : ''}
          <span class="pk-price">${U.priceHtml(x.p)}${d != null ? ` <em class="${d < 0 ? 'save' : 'bad'}">${d < 0 ? '−' : '+'}${tl(Math.abs(d))}</em>` : ''}</span>
          <button type="button" class="btn" data-add="${slot}:${x.p.id}" ${inCart ? 'disabled' : ''}>${cur ? (inCart ? 'Rutinde' : 'Bununla değiştir') : 'Rutine ekle'}</button></div>`;
      }).join('')}</div>`);
    });
    setQR([`Daha uygun ${n(slot)}`, `Başka ${n(slot)} göster`, R.open(S, t).length > 1 ? 'Bu adımı atla' : null, 'Baştan başla']);
  }

  async function add(slot, id, btn) {
    const p = R.SLOTS[slot].pool.find(x => x.id === id), old = S.cart[slot], t = R.SLOTS[slot].track;
    const before = R.totals(S.cart).disc.length;
    closeCards();
    btn.classList.add('on');
    me(old ? `${old.name} yerine ${p.name}` : `${p.name} rutine eklensin`);
    S.cart[slot] = p; S.step = null;
    refresh();
    const T = R.totals(S.cart), unlocked = T.disc.length > before ? ` ${T.disc[T.disc.length - 1].t} açıldı (sepette −${tl(T.disc[T.disc.length - 1].v)}).` : '';
    if (old) { await bot(bb => say(bb, `Değiştirdim; fark ${p.sale < old.sale ? '−' : '+'}${tl(Math.abs(p.sale - old.sale))}. Ödenecek ${tl(T.pay)}.${unlocked}`)); return afterSwap(t); }
    if (inTrack(t).length > 1) await bot(bb => say(bb, `${N(slot)} tamam. Ödenecek ${tl(T.pay)}.${unlocked}`));
    await next();
  }

  async function done(t) {
    closeCards();
    S.step = null;
    if (!S.done.includes(t)) S.done.push(t);
    refresh();
    const items = inTrack(t), T = R.totals(S.cart);
    if (!items.length) { await bot(bb => say(bb, 'Bu rutinde henüz ürün yok.')); return setQR([START.cilt, START.sac, START.koku]); }
    const pl = R.plan(t, S);
    await bot(async bb => {
      await say(bb, `${R.TRACKS[t].title} hazır: ${items.length} adım. Rutininizdeki her şey için ödenecek ${tl(T.pay)}${T.saved > 1 ? `; liste fiyatına göre ${tl(T.saved)} avantajlı` : ''}.`
        + (S.budget && R.spend(S) > S.budget ? ` Bütçenizi ${tl(R.spend(S) - S.budget)} aşıyor; isterseniz daha uygun eşlerini bulayım. Kullanım sırası:` : ' Kullanım sırası:'));
      bb.insertAdjacentHTML('beforeend', planHtml(pl));
      const nx = Object.keys(R.TRACKS).filter(x => !started(x))[0];
      if (nx) await say(bb, { sac: 'Saçınız için de bir rutin kuralım mı? Şampuan, saç kremi ve maske, aynı seriden.', koku: 'Rutininizi bir kokuyla tamamlayalım mı? Parfümünüzü ve onunla katmanlanan duş jeli, losyonu seçerim.', cilt: 'Cilt bakım rutininizi de kuralım mı?' }[nx]);
    });
    const ex = R.TRACKS[t].extras.find(s => !R.needed(S, t).includes(s) && R.SLOTS[s].pool.length);
    const nx = Object.keys(R.TRACKS).filter(x => !started(x));
    setQR([...nx.map(x => NEXT_Q[x]), ex && `${N(ex)} de ekle`, 'Toplam çok fazla, ucuzlatalım', 'Baştan başla']);
  }

  /* ---------- Cheaper: swaps that keep the routine together ---------- */
  const swapRow = (slot, x) => {
    const from = S.cart[slot], to = x.p;
    return `<div class="sw">${U.shot(to)}<div><small>${esc(N(slot))}: ${esc(from.name)} →</small><b>${esc(to.name)}</b>${x.why.length ? `<span>${esc(x.why.slice(0, 2).join(' · '))}</span>` : ''}</div>
      <em class="save">−${tl(from.sale - to.sale)}</em><button type="button" class="btn btn--ghost" data-swap="${slot}:${to.id}">Değiştir</button></div>`;
  };
  async function cut(target) {
    closeCards();
    const T = R.totals(S.cart);
    const rows = Object.keys(S.cart).map(s => [s, R.cheaper(s, S)[0]]).filter(([, x]) => x).sort((a, b) => (S.cart[b[0]].sale - b[1].p.sale) - (S.cart[a[0]].sale - a[1].p.sale));
    // ponytail: greedy, biggest saving first; a routine has at most ~10 steps.
    // Against a budget only that routine's steps are swapped; the saving is on what the budget counts.
    const scope = rows.filter(([s]) => !target || !S.budgetFor || R.SLOTS[s].track === S.budgetFor);
    let plan = null, after = R.spend(S);
    if (target && after > target) {
      const cart = { ...S.cart }; plan = {};
      for (const [s, x] of scope) { if (R.spend(S, cart) <= target) break; cart[s] = x.p; plan[s] = x.p; }
      after = R.spend(S, cart);
    }
    S.plan = plan;
    await bot(async bb => {
      await say(bb, target ? `${S.budgetFor ? R.TRACKS[S.budgetFor].title : 'Rutin'} ${tl(R.spend(S))}, bütçeniz ${tl(target)}: ${tl(R.spend(S) - target)} indirmemiz lazım. Rutini bozmadan şu adımlarda tasarruf var:` : `Ödenecek şu an ${tl(T.pay)}. Rutini bozmadan şu adımlarda tasarruf var:`);
      if (!rows.length) return say(bb, 'Her adım zaten uyumlu seçeneklerin en uygunu. Bir adımı çıkarmak isterseniz “maske çıkar” gibi yazabilirsiniz.');
      bb.insertAdjacentHTML('beforeend', rows.map(([s, x]) => swapRow(s, x)).join(''));
      if (plan && Object.keys(plan).length) {
        await say(bb, after <= target ? `${tl(target)} altına inmek için önerim:` : `Uyumlu en uygun hâli bile ${tl(after)}; bütçeye en yakın plan:`);
        bb.insertAdjacentHTML('beforeend', `<div class="planbox"><div><b>${Object.entries(plan).map(([s, p]) => `${esc(N(s))} → ${esc(p.name)}`).join('<br>')}</b><span>Yeni tutar ${tl(after)}${after <= target ? ' · bütçenizde' : ''}</span></div><button type="button" class="btn btn--accent" data-plan>${Object.keys(plan).length > 1 ? 'Hepsini uygula' : 'Uygula'}</button></div>`);
      }
    });
    setQR(['Rutinin özeti', 'Baştan başla']);
  }
  async function afterSwap(t) {
    const T = R.totals(S.cart);
    setQR([S.budget && R.spend(S) > S.budget ? 'Daha da ucuzlat' : null, R.open(S, t).length ? null : 'Rutinin özeti', ...Object.keys(R.TRACKS).filter(x => !started(x)).map(x => NEXT_Q[x])]);
    if (R.open(S, t).length) await next();
  }
  async function swap(slot, id) {
    const p = R.SLOTS[slot].pool.find(x => x.id === id), old = S.cart[slot];
    closeCards();
    me(`${N(slot)}: ${p.name} olsun`);
    S.cart[slot] = p; refresh();
    const T = R.totals(S.cart);
    await bot(bb => say(bb, `${N(slot)} artık ${p.name}. Ödenecek ${tl(T.pay)} (${tl(old.sale - p.sale)} daha az).${S.budget && R.spend(S) > S.budget ? ` Bütçeye ${tl(R.spend(S) - S.budget)} kaldı; daha indirelim mi?` : ''}`));
    setQR(['Daha da ucuzlat', 'Rutinin özeti', 'Baştan başla']);
  }
  async function applyPlan() {
    const plan = S.plan; if (!plan) return;
    closeCards();
    me('Planı uygula');
    const old = R.totals(S.cart).pay;
    Object.assign(S.cart, plan); S.plan = null; refresh();
    const now = R.totals(S.cart).pay;
    await bot(bb => say(bb, `Uyguladım: ${Object.entries(plan).map(([s, p]) => `${n(s)} ${p.name}`).join(', ')}. Ödenecek ${tl(now)} (${tl(old - now)} daha az).`));
    setQR(['Rutinin özeti', 'Baştan başla']);
  }

  // The routine goes into the store-front demo's cart (same origin, its own storage key), so its cart page shows it.
  function buy() {
    const KEY = 'yr.cart', note = $('[data-buy-note]');
    let cart = [];
    try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
    Object.values(S.cart).forEach(p => { if (!cart.some(x => x.id === p.id)) cart.push({ id: p.id, qty: 1 }); });
    try { localStorage.setItem(KEY, JSON.stringify(cart)); note.innerHTML = `${Object.keys(S.cart).length} ürün mağaza demosunun sepetine eklendi. <a href="${CART_PAGE}">Sepete git</a>`; }
    catch (e) { note.textContent = 'Demo: tarayıcı depolaması kapalı, sepete eklenemedi.'; }
    note.hidden = false;
  }

  /* ---------- Opening the builder ---------- */
  const rb = $('#rb');
  function open(q, track) {
    if (rb.hidden) { rb.hidden = false; document.body.classList.add('rb-open'); }
    if (q) handle(q);
    else if (track) start(track);
    else if (!thread.children.length) greet();
    setTimeout(() => $('[data-form] input').focus({ preventScroll: true }), 60);
  }
  function start(t) {
    queue(async () => {
      if (!S.track && !thread.children.length) await bot(bb => say(bb, 'Merhaba! Rutininizi adım adım birlikte kuralım.'));
      me(START[t]); S.track = t; refresh();
      if (inTrack(t).length) return R.open(S, t).length ? showPicks(R.open(S, t)[0]) : done(t);
      await next();
    });
  }
  const close = () => { rb.hidden = true; document.body.classList.remove('rb-open'); };

  document.querySelectorAll('[data-ask]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const i = f.querySelector('input'), v = i.value.trim(); i.value = ''; open(v); }));
  $('[data-form]').addEventListener('submit', e => { e.preventDefault(); const i = e.currentTarget.querySelector('input'), v = i.value.trim(); if (v) { i.value = ''; handle(v); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !rb.hidden) close(); });
  document.addEventListener('click', e => {
    const t = s => e.target.closest(s);
    let b;
    if ((b = t('[data-start]'))) return open(null, b.dataset.start);
    if ((b = t('[data-ex]'))) return open(b.dataset.ex);
    if (t('[data-open-panel]')) return open();
    if (t('[data-close]')) return close();
    if (!t('#rb')) return;
    if ((b = t('[data-off]'))) return removeChip(b.dataset.off);
    if ((b = t('[data-on]'))) return answer(b);
    if ((b = t('[data-add]'))) { const [s, id] = b.dataset.add.split(':'); return queue(() => add(s, id, b)); }
    if ((b = t('[data-swap]'))) { const [s, id] = b.dataset.swap.split(':'); return queue(() => swap(s, id)); }
    if (t('[data-plan]')) return queue(applyPlan);
    if ((b = t('[data-offer]'))) {
      const yes = b.dataset.offer === 'yes', tr = S.track;
      closeCards(); b.classList.add('on');
      return queue(async () => {
        me(b.textContent);
        if (yes) return next();
        S.drop.push(...R.open(S, tr)); refresh();
        return done(tr);
      });
    }
    if ((b = t('[data-pick]'))) { const s = b.dataset.pick; return queue(async () => { me(S.cart[s] ? `${N(s)} değişsin` : `${N(s)} seçelim`); await showPicks(s); }); }
    if ((b = t('[data-extra]'))) { const s = b.dataset.extra; return queue(async () => { me(`${N(s)} de ekleyelim`); S.extra.push(s); S.drop = S.drop.filter(x => x !== s); await showPicks(s); }); }
    if ((b = t('[data-del]'))) {
      const s = b.dataset.del; delete S.cart[s]; if (!S.drop.includes(s)) S.drop.push(s); refresh();
      return queue(() => bot(bb => say(bb, `${N(s)} rutinden çıktı. Ödenecek ${tl(R.totals(S.cart).pay)}. İsterseniz panelden yeniden ekleyebilirsiniz.`)));
    }
    if (t('[data-buy]')) return buy();
    if ((b = t('[data-qr]'))) {
      const v = b.dataset.qr, tr = S.track;
      if (v === 'Bu soruyu atla') { if (S.current) S.skip.push(`${tr}:${S.current}`); return queue(async () => { me(v); await next(); }); }
      if (v === 'Direkt önerileri göster') { S.asked[tr] = 3; return queue(async () => { me(v); await next(); }); }
      if (v === 'Bu adımı atla') { const s = S.step; return queue(async () => { me(v); if (s && !S.drop.includes(s)) S.drop.push(s); S.step = null; refresh(); await next(); }); }
      if (v === 'Rutinin özeti') return queue(async () => { me(v); await done(tr); });
      const st = Object.keys(START).find(k => START[k] === v || NEXT_Q[k] === v);
      if (st) return start(st);
      const ex = v.match(/^(.+) de ekle$/);
      if (ex) { const s = Object.keys(R.SLOTS).find(k => N(k) === ex[1]); if (s) return queue(async () => { me(v); S.extra.push(s); S.drop = S.drop.filter(x => x !== s); await showPicks(s); }); }
      return handle(v);
    }
  });

  window.__rb = { R, state: () => S, setState: x => { S = Object.assign(R.fresh(), { offered: {} }, x); refresh(); } };
  renderPanel();
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) { open(q0); history.replaceState(null, '', location.pathname); }
})();
