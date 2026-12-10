/* Monster'a Sor: Poltio AI search, the storefront's search box turned into a short conversation.
   In this demo a rule-based reader stands in for the LLM intent-mapping layer, and Match/Profile do the
   recommending, exactly as the production flow keeps the LLM away from choosing products. */
(function (root) {
  const { esc, price } = root.Ui;
  const C = () => root.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MULTI = k => !!(Q(k) && Q(k).multi);
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';

  const EXAMPLES = [
    'Okul için hafif bir laptop, 60 bin altı',
    'Valorant ve CS2 için yüksek FPS',
    'Premiere ile video kurgu yapacağım',
    'Yazılım geliştirme, 32 GB RAM, sessiz olsun',
    'Beyaz kasa oyun masaüstü',
  ];
  const CAT_WORD = { laptop: 'laptop', desktop: 'masaüstü bilgisayar' };
  const BUDGET_KEYS = ['b60', 'b100', 'b150', 'b250'];

  /* ---------- Reading the shopper's words (stands in for the LLM) ---------- */
  function read(raw) {
    const t = ' ' + raw.toLocaleLowerCase('tr-TR').replace(/[’'`]/g, '') + ' ';
    const a = {}; let cat = null, budget = null, exact = null;
    const has = rx => rx.test(t);

    if (has(/laptop|dizüstü|notebook/)) cat = 'laptop';
    if (has(/masaüstü|masa üstü|desktop|\bkasa|\bpc\b|oyun bilgisayarı kasası/)) cat = 'desktop';

    if (has(/3d|blender|autocad|solidworks|\bcad\b|yapay zeka|\bai\b|makine öğren|deep learning|model eğit|render|mühendis|unreal|maya|revit|3ds/)) a.use = 'pro';
    else if (has(/video|kurgu|montaj|premiere|davinci|after effects|photoshop|tasarım|grafik|illustrator|youtube|yayın|stream|twitch|içerik/)) a.use = 'creator';
    else if (has(/yazılım|kod|developer|programla|docker|sanal makine|android studio|visual studio|python|\bjava\b|frontend|backend/)) a.use = 'dev';
    else if (has(/oyun|game|gaming|valorant|cs2|cs ?go|counter|\blol\b|league|fortnite|pubg|gta|cyberpunk|warzone|call of duty|\bcod\b|fifa|\bfc ?2\d|minecraft|elden|steam|\bfps\b/)) a.use = 'gaming';
    else if (has(/okul|öğrenci|üniversite|\bders|ödev|lise|kampüs|not al/)) a.use = 'school';
    else if (has(/ofis|iş için|excel|\bword\b|toplantı|zoom|teams|muhasebe|e-?posta|mail/)) a.use = 'office';

    const pr = [];
    if (has(/yüksek fps|\bfps|rekabetçi|ultra ayar|en güçlü|canavar gibi|rtx ?50[789]0/)) pr.push('fps');
    if (has(/hafif|taşınabilir|\bince\b|çantada|yanımda|seyahat|kampüs/)) pr.push('light');
    if (has(/165|180|240 ?hz|yüksek hz|akıcı ekran|yenileme hızı/)) pr.push('screen');
    if (has(/büyük ekran|geniş ekran|17 ?(inç|")|18 ?(inç|")|17,3/)) pr.push('big');
    if (has(/32 ?gb|64 ?gb|bol ram|çok ram|yüksek ram|sanal makine/)) pr.push('ram');
    if (has(/sessiz|\bpil|şarj|batarya|uzun süre/)) pr.push('quiet');
    if (has(/sıvı soğutma|su soğutma/)) pr.push('cooling');
    if (pr.length) a.priorities = [...new Set(pr)].sort().join(',');

    if (has(/rtx ?50[89]0/)) a.gpu = 'ultra';
    else if (has(/rtx ?5070|rx ?9070/)) a.gpu = 'high';
    else if (has(/rtx ?50[56]0|rx ?9060/)) a.gpu = 'mid';
    else if (has(/rtx ?3050/)) a.gpu = 'entry';
    else if (has(/dahili grafik|entegre/)) a.gpu = 'integrated';
    if (has(/\b14 ?(inç|")/)) a.size = '14';
    else if (has(/15[,.]6|\b15 ?(inç|")/)) a.size = '15';
    else if (has(/\b16 ?(inç|")/)) a.size = '16';
    else if (has(/17[,.]3|\b17 ?(inç|")/)) a.size = '17';
    else if (has(/\b18 ?(inç|")/)) a.size = '18';
    if (has(/64 ?gb/)) a.ram = '64'; else if (has(/32 ?gb/)) a.ram = '32';
    if (has(/2 ?tb/)) a.storage = '2tb'; else if (has(/1 ?tb/)) a.storage = '1tb';
    if (has(/freedos|işletim sistemsiz|işletim sistemi olmadan/)) a.os = 'freedos';
    else if (has(/windows 11 pro|windows pro/)) a.os = 'pro';
    const series = ['abra', 'tulpar', 'semruk', 'huma', 'markut'].find(s => t.includes(s));
    if (series) a.series = series;
    if (has(/beyaz/)) a.colour = 'white'; else if (has(/siyah kasa/)) a.colour = 'black';

    // "60 bin altı", "80k", "75.000 TL", "bütçem 100 bin"
    const m = t.match(/(\d{2,3})\s?(bin|k\b)/) || t.match(/(\d{2,3})[.\s](\d{3})\s?(tl|₺)?/);
    if (m) budget = m[2] && /^\d{3}$/.test(m[2]) ? +(m[1] + m[2]) : +m[1] * 1000;
    if (budget) a.budget = BUDGET_KEYS.find(k => C().BUDGET[k] >= budget) || 'any';

    const norm = s => ' ' + s.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9ğüşöçı. ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    const words = norm(t);
    exact = [...C().products].sort((x, y) => y.name.length - x.name.length).find(p => words.includes(norm(p.name))) || null;
    if (exact) cat = exact.category;
    if (!cat && a.colour) cat = 'desktop'; // only desktops come in colours
    // No product word: most of the range is laptops, so a need on its own is a laptop request.
    if (!cat && (a.use || a.priorities || a.budget || a.gpu || a.size)) cat = 'laptop';
    if (cat === 'desktop') delete a.size;
    return { a, cat, budget, exact };
  }

  /* ---------- Panel ---------- */
  let el, thread, S;
  const fresh = () => ({ cat: null, budget: null, asked: 0, skipped: [], current: null, told: false, said: [], n: null });
  const MAX_Q = 4; // guided, but never an interrogation

  function build() {
    el = document.createElement('div');
    el.className = 'ak';
    el.hidden = true;
    el.innerHTML = `<div class="ak__backdrop" data-ak-close></div>
      <section class="ak__panel" role="dialog" aria-modal="true" aria-labelledby="ak-title">
        <header class="ak__head">${MARK}<div><b id="ak-title">Monster'a Sor</b><small>AI arama, Poltio ile</small></div>
          <button type="button" class="ak__classic" data-ak-classic>Klasik arama</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="Kapat">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>Anladım</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">Monster'a ihtiyacını anlat</label>
            <input id="ak-input" placeholder="Bir detay ekle… “80 bin altı”, “hafif olsun”, “RTX 5070”"><button aria-label="Gönder">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">Öneriler Monster Notebook ürünlerinden, yapay zeka desteğiyle seçilir. Satın almadan önce özellikleri kontrol et. Poltio konsept demosu.</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'laptop'); }
      const chip = e.target.closest('[data-ak-chip]');
      if (chip) removeChip(chip.dataset.akChip);
      const qr = e.target.closest('[data-ak-qr]');
      if (qr) handle(qr.dataset.akQr);
    });
    $('.ak__form', el).addEventListener('submit', e => {
      e.preventDefault();
      const i = $('#ak-input', el); const v = i.value.trim();
      if (v) { i.value = ''; handle(v); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) close(); });
  }

  /* mode 'drop': centred dropdown under the header search bar; 'side': drawer from the right. */
  function open(query, mode = 'side', catHint) {
    if (!el) build();
    if (el.hidden) { S = fresh(); thread.innerHTML = ''; renderChips(); setQR([]); }
    if (catHint && !S.cat) { S.cat = catHint; renderChips(); }
    el.classList.toggle('ak--drop', mode === 'drop');
    el.classList.toggle('ak--side', mode !== 'drop');
    const bar = document.querySelector('[data-ak-form]');
    if (mode === 'drop' && bar) el.style.setProperty('--ak-top', Math.max(8, bar.getBoundingClientRect().bottom + 8) + 'px');
    el.hidden = false; fit();
    document.documentElement.classList.add('ak-open');
    if (query) handle(query);
    else if (!thread.children.length) greet();
    setTimeout(() => $('#ak-input', el).focus(), 50);
  }
  function close() { el.hidden = true; document.documentElement.classList.remove('ak-open'); }
  // Track the visible viewport (it shrinks when the phone keyboard opens) so the sheet's input stays on screen.
  const vv = root.visualViewport;
  const fit = () => { if (el && vv) { el.style.setProperty('--ak-vh', vv.height + 'px'); el.style.transform = `translateY(${vv.offsetTop}px)`; } };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }

  const scroll = () => { const t = $('.ak__thread', el); t.scrollTop = t.scrollHeight; };
  function me(text) { const d = document.createElement('div'); d.className = 'ak__me'; d.textContent = text; thread.append(d); scroll(); }
  async function bot(fill) {
    const row = document.createElement('div'); row.className = 'ak__bot';
    row.innerHTML = MARK + '<div class="ak__bb"><div class="ak__typing"><i></i><i></i><i></i></div></div>';
    thread.append(row); scroll();
    await sleep(reduce ? 0 : 450);
    const bb = row.querySelector('.ak__bb'); bb.innerHTML = '';
    await fill(bb); scroll();
  }
  async function say(bb, text) {
    const p = document.createElement('p'); p.className = 'ak__say'; bb.append(p);
    if (reduce) { p.textContent = text; return; }
    for (let i = 0; i <= text.length; i += 3) { p.textContent = text.slice(0, i); await sleep(12); }
    p.textContent = text;
  }
  function setQR(list) { $('.ak__qr', el).innerHTML = list.map(q => `<button type="button" data-ak-qr="${esc(q)}">${esc(q)}</button>`).join(''); }

  const Q = k => C().questions.find(q => q.key === k);
  const label = (k, v) => k === 'budget' && typeof v === 'number' ? `${price(v)} altı` : String(v).split(',').map(x => (Q(k).answers.find(y => y.key === x) || {}).title).join(' + ') + (k === 'colour' ? ' kasa' : k === 'use' ? ' için' : '');

  function relevantKeys() { return S.cat ? root.Match.keysFor(S.cat) : ['use', 'budget', 'priorities']; }
  function renderChips() {
    const a = State.getAnswers();
    // A typed amount ("60 bin altı") replaces the profile's budget band in the chips.
    const keys = relevantKeys().filter(k => a[k] && !(k === 'budget' && S.budget));
    const list = [...(S.cat ? [{ k: 'cat', l: C().categories.find(c => c.key === S.cat).title }] : []), ...keys.map(k => ({ k, l: label(k, a[k]) })), ...(S.budget ? [{ k: 'budget$', l: label('budget', S.budget) }] : [])];
    const bar = $('.ak__understood', el);
    bar.hidden = !list.length;
    $('.ak__chips', el).innerHTML = list.map(c => c.k === 'cat' ? `<span class="ak__chip ak__chip--cat">${esc(c.l)}</span>` : `<button type="button" class="ak__chip" data-ak-chip="${c.k}" aria-label="${esc(c.l)} kaldır">${esc(c.l)} <span aria-hidden="true">×</span></button>`).join('');
  }

  function removeChip(k) {
    if (k === 'budget$') { S.budget = null; State.clearAnswer('budget'); } else State.clearAnswer(k);
    if (k === 'budget') S.budget = null;
    renderChips();
    queue(async () => { await bot(bb => say(bb, 'Kaldırdım. Şimdi uyanlar bunlar.')); await results(); });
  }

  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };

  function greet() {
    if (S.cat) return queue(() => next()); // opened from a list page: start guiding right away
    queue(() => bot(async bb => {
      await say(bb, 'Ne arıyorsun, kendi kelimelerinle anlat: ne için kullanacaksın, oyunların, bütçen, taşıyıp taşımayacağın. Monster serisinden sana uygun olanı seçeyim.');
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const lower = text.toLocaleLowerCase('tr-TR');
      const refine = /^Daralt: (.+)$/.exec(text);
      // Quick-reply labels keep acronyms upper case ("Daralt: RAM"), so compare case-insensitively.
      const rq = refine && S.cat && missing().map(Q).find(x => x && x.short && x.short.toLocaleLowerCase('tr-TR') === refine[1].toLocaleLowerCase('tr-TR'));
      if (rq) return nextFor(rq);
      if (text === 'Benzerlerini göster') return results();
      if (text === 'Bu soruyu geç') { if (S.current) S.skipped.push(S.current); return next(); }
      if (/^(baştan başla|sıfırla|yeni arama)/.test(lower)) { S = fresh(); renderChips(); return bot(bb => say(bb, 'Temiz bir sayfa. Ne arıyorsun?')); }
      if (/^sonuçları (şimdi )?göster|^geç/.test(lower)) return results();
      if (/daha uygun|daha ucuz|ucuz/.test(lower) && S.cat && !/\d/.test(lower)) { const top = topList(); S.budget = Math.max(30000, Math.floor((top[0] ? top[0].price : 60000) - 1)); renderChips(); return results(); }
      const r = read(text);
      if (r.cat) S.cat = r.cat;
      if (r.budget) S.budget = r.budget;
      const learned = Object.entries(r.a).filter(([k]) => Q(k));
      // every search adds to the profile; new priorities join the ones already saved
      learned.forEach(([k, v]) => { State.setAnswer(k, MULTI(k) ? [State.getAnswers()[k], v].filter(Boolean).join(',') : v, 'search'); S.said.push(k); });
      renderChips();

      if (r.exact) {
        await bot(async bb => {
          await say(bb, `İşte ${r.exact.name}. ${learned.length ? 'Söylediklerini profiline de kaydettim.' : ''}`);
          bb.append(rows([r.exact], true));
        });
        setQR(['Benzerlerini göster', 'Baştan başla']);
        if (!S.cat) S.cat = r.exact.category;
        return;
      }
      if (!S.cat) {
        await bot(async bb => {
          await say(bb, learned.length ? `Anladım: ${learned.map(([k, v]) => label(k, v).toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up)).join(', ')}. Laptop mu, masaüstü mü?` : 'Seve seve yardım ederim. Laptop mu arıyorsun, masaüstü mü?');
          bb.append(catCard());
        });
        setQR(['Baştan başla']);
        return;
      }
      const got = learned.filter(([k]) => k !== 'budget').map(([k, v]) => label(k, v).toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up)).concat(r.budget ? [`${price(r.budget)} altı`] : []);
      if (got.length) await bot(bb => say(bb, `Anladım: ${CAT_WORD[S.cat]}, ${got.join(', ')}.`));
      await next();
    });
  }

  function catCard() {
    const d = document.createElement('div'); d.className = 'ak__card';
    d.innerHTML = `<div class="ak__ans">${C().categories.map(c => `<button type="button" data-cat="${c.key}">${esc(c.title)}</button>`).join('')}</div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; S.cat = b.dataset.cat; renderChips(); queue(async () => { me(b.textContent); await next(); }); });
    return d;
  }

  // Use first (it steers everything), then budget and priorities, then the category's hardware keys.
  const asks = () => [...new Set(['use', ...root.Match.keysFor(S.cat)])];
  const missing = () => { const a = State.getAnswers(); return asks().filter(k => !a[k] && !S.skipped.includes(k)); };
  const fitCount = () => { const a = State.getAnswers(); return topList().filter(p => root.Match.tier(p, a) === 'great').length; };
  // A desktop shopper is never offered laptop-only priorities.
  const answersFor = q => q.key === 'priorities' ? q.answers.filter(x => C().PRIORITY_FOR[S.cat].includes(x.key)) : q.answers;

  /* Guided: walk the shopper through what's still unknown for this category (up to MAX_Q),
     one question at a time, showing how the shortlist narrows. Profile answers are never re-asked. */
  async function next() {
    const gap = missing();
    if (!gap.length || S.asked >= MAX_Q) { S.current = null; return results(); }
    const q = Q(gap[0]);
    const total = Math.min(S.asked + gap.length, MAX_Q);
    S.asked++; S.current = q.key;
    const a = State.getAnswers();
    const fromProfile = !S.told && root.Match.keysFor(S.cat).filter(k => a[k] && !S.said.includes(k)).map(k => label(k, a[k]).toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up));
    S.told = true;
    const n = fitCount(), all = topList().length, prev = S.n; S.n = n;
    await bot(async bb => {
      if (fromProfile && fromProfile.length) await say(bb, `Profilinden biliyorum: ${fromProfile.join(', ')}. Bunları tekrar sormayacağım.`);
      const lead = S.asked === 1 ? (n ? `${all} Monster ${CAT_WORD[S.cat]} içinden ${n} tanesi şimdiden uyuyor.` : `${all} Monster ${CAT_WORD[S.cat]} içinden seçeceğim.`) + ` ${total > 1 ? `${total} kısa soru` : 'Tek bir kısa soru'} ve listeyi daraltayım:`
        : n && n < prev ? `${n} modele indi. Sıradaki:` : 'Tamam. Sıradaki:';
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>Soru ${S.asked} / ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b>${q.multi ? '<small class="ak__multi">Uyanların hepsini seç, sonra Tamam</small>' : ''}<div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}"${q.multi ? ' aria-pressed="false"' : ''}>${x.visual && q.type !== 'chips' && q.key === 'colour' ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}${q.multi ? '<button type="button" class="ak__done" data-done>Tamam</button>' : ''}</div><small>ya da cevabını aşağıya yaz</small>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'), done = e.target.closest('[data-done]');
        if (q.multi && b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); return; }
        if (!b && !done) return;
        const picked = q.multi ? [...d.querySelectorAll('[data-v][aria-pressed="true"]')] : [b];
        d.querySelectorAll('button').forEach(x => x.disabled = true);
        if (picked.length) { State.setAnswer(q.key, picked.map(x => x.dataset.v).join(','), 'search'); S.said.push(q.key); } else S.skipped.push(q.key);
        renderChips();
        queue(async () => { me(picked.length ? picked.map(x => x.textContent.trim()).join(', ') : 'Hiçbiri'); await next(); });
      });
      bb.append(d);
    });
    setQR(['Bu soruyu geç', 'Sonuçları şimdi göster', 'Baştan başla']);
  }

  // Monster lists the same machine several times (colour, OS, SSD); show three different machines.
  const distinct = list => list.filter((p, i) => list.findIndex(q => q.blurb === p.blurb && q.price === p.price) === i);

  function topList() {
    const a = State.getAnswers();
    let pool = Profile.visibleIn(S.cat, a, State.getShowAll()).products;
    if (!pool.length) pool = C().products.filter(p => p.category === S.cat);
    if (S.budget) { const fit = pool.filter(p => p.price <= S.budget); if (fit.length) pool = fit; }
    return root.Match.rank(pool, a, S.cat);
  }

  function whyText(p) {
    const a = State.getAnswers();
    const ok = root.Match.reasons(p, a).filter(r => r.ok && r.key !== 'budget').map(r => r.label.toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up));
    if (S.budget && p.price <= S.budget) ok.push(`${price(S.budget)} bütçene uyuyor`);
    else if (a.budget && a.budget !== 'any' && root.Match.fits(p, 'budget', a.budget)) ok.push('bütçene uyuyor');
    return ok.length ? 'Uyuyor: ' + ok.slice(0, 5).join(', ') + '.' : p.blurb;
  }

  function rows(list, exact) {
    const d = document.createElement('div'); d.className = 'ak__prods';
    d.innerHTML = list.map((p, i) => `<a class="ak__pr" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="ak__img">${root.Ui.art(p, { w: 200 })}${exact ? '' : `<span class="ak__rank">${i + 1}</span>`}</span>
        <span class="ak__name">${esc(p.name)}</span>
        <span class="ak__why">${esc(exact ? p.blurb : whyText(p))}</span>
        <span class="ak__price">${price(p.price)}, ${root.Ui.monthly(p.price)} x 12 ay</span></a>`).join('');
    return d;
  }

  async function results() {
    if (!S.cat) return;
    const list = topList();
    const a = State.getAnswers();
    const keys = root.Match.keysFor(S.cat).filter(k => a[k]);
    const preset = new URLSearchParams({ cat: S.cat, ...Object.fromEntries(keys.map(k => [k, a[k]])) });
    await bot(async bb => {
      await say(bb, list.length ? `${list.length} Monster ${CAT_WORD[S.cat]} içinden${S.budget ? `, ${price(S.budget)} altında,` : ''} ilk ${Math.min(3, list.length)} seçimim:` : 'Hepsine birden uyan yok, en yakınları bunlar:');
      bb.append(rows(distinct(list).slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = `Tüm ${S.cat === 'laptop' ? 'laptopları' : 'masaüstüleri'} sana göre sıralı gör`;
      bb.append(more);
    });
    const gap = missing().map(Q);
    setQR([gap[0] ? `Daralt: ${gap[0].short.toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up)}` : 'Daha uygun fiyatlı', 'Daha uygun fiyatlı', 'Baştan başla'].filter((v, i, arr) => arr.indexOf(v) === i));
  }

  async function nextFor(q) {
    await bot(async bb => {
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<b>${esc(q.title)}</b><div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}">${esc(x.title)}</button>`).join('')}</div>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
        State.setAnswer(q.key, MULTI(q.key) ? [State.getAnswers()[q.key], b.dataset.v].filter(Boolean).join(',') : b.dataset.v, 'search'); renderChips();
        queue(async () => { me(b.textContent.trim()); await results(); });
      });
      bb.append(d);
    });
  }

  root.AskMonster = { open, read };
})(window);
