/* Reis'e Sor: Poltio AI search, the storefront's search box turned into a short conversation.
   In this demo a rule-based reader stands in for the LLM intent-mapping layer, and Match/Profile do the
   recommending, exactly as the production flow keeps the LLM away from choosing products. */
(function (root) {
  const { esc, price } = root.Ui;
  const C = () => root.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tl = n => new Intl.NumberFormat('tr-TR').format(n) + ' TL';
  const MULTI = k => !!(Q(k) && Q(k).multi);
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';

  const EXAMPLES = [
    'Annem için 30 bin altı rose altın kolye',
    'Nişan için tektaş yüzük, 14 numara',
    'Her gün takabileceğim sade halka küpe',
    'Babama doğum gününde bileklik',
    'Yeni doğan kızım için harf kolye',
  ];
  const CAT_WORD = { kolye: 'kolye', kupe: 'küpe', yuzuk: 'yüzük', bilezik: 'bilezik', halhal: 'hal hal', erkek: 'erkek takısı', cocuk: 'Yeis Kids takısı' };

  /* ---------- Reading the shopper's words (stands in for the LLM) ---------- */
  const fold = s => String(s).toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '');
  function read(raw) {
    const t = ' ' + fold(raw) + ' ';
    const a = {}; let cat = null, budget = null, exact = null;
    const has = rx => rx.test(t);

    // Who it's for (a man or a child also picks the category, like "patio" means outdoor in the blinds demo)
    if (has(/kizim|oglum|cocug|cocuk|bebek|yegen|torun|kids/)) a.recipient = 'cocuk';
    else if (has(/babam|babama|erkek arkadas|kocam|kocama|abim|abime|agabey|erkek kardes|esime erkek|nisanlim(a)? erkek|\berkek\b|erkekler/)) a.recipient = 'erkek';
    else if (has(/annem|anneme|kayinvalide|teyze|hala|ablam|ablama|anneanne|babaanne/)) a.recipient = 'anne';
    else if (has(/sevgilim|sevgilime|esim|esime|kiz arkadas|nisanlim|nisanlima|karim|karima/)) a.recipient = 'partner';
    else if (has(/kendim|kendime|benim icin/)) a.recipient = 'kendim';

    if (has(/kolye|zincir|choker|gerdanlik|kolye ucu/)) cat = 'kolye';
    if (has(/kupe|tragus|piercing|helix|earcuff|kulak/)) cat = 'kupe';
    if (has(/yuzuk|tektas|alyans|baget yuzuk|sovalye|tek tas/)) cat = 'yuzuk';
    if (has(/bilezik|bileklik|kelepce|tenis|su yolu|hasir/) && a.recipient !== 'erkek' && a.recipient !== 'cocuk') cat = 'bilezik';
    if (has(/hal ?hal|halhal|ayak bilegi/)) cat = 'halhal';
    if (a.recipient === 'erkek' && !has(/esim|esime/) || has(/erkek (bileklik|kolye|yuzuk|kupe)/)) cat = 'erkek';
    if (a.recipient === 'cocuk') cat = 'cocuk';
    if (has(/yeis/)) { cat = 'cocuk'; a.recipient = 'cocuk'; }

    if (has(/her ?gun|gunluk|ofis|is yerinde|spor|rahat/)) a.occasion = 'gunluk';
    else if (has(/nisan|soz|evlilik|evlenme|teklif|tektas|alyans/)) a.occasion = 'nisan';
    else if (has(/dogum gunu|yildonum|sevgililer|hediye|anneler gunu|babalar gunu|mezuniyet|yilbasi/)) a.occasion = 'hediye';
    else if (has(/yeni dogan|yenidogan|dogum hediye|bebek|lohusa|yeni anne|baby/)) a.occasion = 'dogum';
    else if (has(/kendime (bir )?odul|odul/)) a.occasion = 'odul';

    if (has(/\brose|pembe altin|pembe\b/)) a.metal = 'rose';
    else if (has(/sari altin|\bsari\b/)) a.metal = 'sari';
    else if (has(/beyaz altin|\bbeyaz\b/)) a.metal = 'beyaz';
    else if (has(/gumus|925/)) a.metal = 'gumus';

    const st = [];
    if (has(/\bsade|minimal|tassiz|ince\b|zarif/)) st.push('sade');
    if (has(/pirlanta|elmas|tasli|isilti|parlak/)) st.push('pirlanta');
    if (has(/zumrut|yakut|safir|renkli|turmalin|topaz|firuze|mercan|ametist/)) st.push('renkli');
    if (has(/\binci/)) st.push('inci');
    if (has(/mineli|\bmine\b|emaye/)) st.push('mine');
    if (has(/kalp|goz\b|nazar|harf|isim|dua|sembol|yildiz|\bay\b|madalyon/)) st.push('sembol');
    if (st.length) a.style = [...new Set(st)].sort().join(',');

    // Category details
    if (cat === 'kolye' || (!cat && has(/harf|choker|zincir/))) {
      if (has(/harf|isim|bas harf/)) a.necklace = 'harf';
      else if (has(/kalp/)) a.necklace = 'kalp';
      else if (has(/goz|nazar/)) a.necklace = 'goz';
      else if (has(/choker/)) a.necklace = 'choker';
      else if (has(/italyan|zincir/)) a.necklace = 'zincir';
      else if (has(/madalyon|dua|kolye ucu/)) a.necklace = 'madalyon';
      if (has(/kisa|boyna yakin|choker/)) a.length = 'kisa'; else if (has(/uzun|katman/)) a.length = 'uzun';
    }
    if (cat === 'kupe') {
      if (has(/tragus|piercing|helix/)) a.earring = 'tragus';
      else if (has(/earcuff|ear cuff/)) a.earring = 'earcuff';
      else if (has(/sallanti/)) a.earring = 'sallantili';
      else if (has(/halka/)) a.earring = 'halka';
      else if (has(/pimli|kulaga yakin|stud|tektas kupe/)) a.earring = 'pimli';
    }
    if (cat === 'yuzuk') {
      if (has(/tektas|tek tas/)) a.ring = 'tektas';
      else if (has(/baget/)) a.ring = 'baget';
      else if (has(/sovalye|imza/)) a.ring = 'sovalye';
      else if (has(/burgu/)) a.ring = 'burgu';
      else if (has(/kemer/)) a.ring = 'kemer';
      const n = t.match(/(\d{1,2})\s*(numara|no\b|olcu|beden)/) || t.match(/(numara|olcu)\s*(\d{1,2})/);
      const num = n ? +(n[1].match(/\d/) ? n[1] : n[2]) : null;
      if (num) a.size = num <= 10 ? '10' : num <= 12 ? '11' : num <= 15 ? String(num) : num <= 17 ? '16' : '18';
      else if (has(/olcu(sunu|mu)? bilmiyorum|olcusunu bilmi/)) a.size = 'unknown';
    }
    if (cat === 'bilezik') {
      if (has(/tenis|su yolu/)) a.bracelet = 'tenis';
      else if (has(/kelepce/)) a.bracelet = 'kelepce';
      else if (has(/hasir/)) a.bracelet = 'hasir';
      else if (has(/ipli/)) a.bracelet = 'ipli';
      else if (has(/nazar/)) a.bracelet = 'nazar';
      else if (has(/sahmeran/)) a.bracelet = 'sahmeran';
    }
    if (cat === 'erkek') {
      if (has(/kolye|zincir/)) a.menType = 'kolye'; else if (has(/yuzuk/)) a.menType = 'yuzuk'; else if (has(/kupe/)) a.menType = 'kupe'; else if (has(/bileklik|bilezik/)) a.menType = 'bileklik';
    }
    if (cat === 'cocuk') {
      if (has(/kolye/)) a.kidType = 'kolye'; else if (has(/kupe/)) a.kidType = 'kupe'; else if (has(/yuzuk/)) a.kidType = 'yuzuk'; else if (has(/bileklik|bilezik/)) a.kidType = 'bileklik';
      if (has(/kizim|kiz cocu|kizima|kiz\b/)) a.kidGender = 'kiz'; else if (has(/oglum|ogluma|erkek cocu/)) a.kidGender = 'erkek';
    }
    if (cat && !['kolye', 'kupe', 'yuzuk', 'bilezik', 'halhal', 'erkek', 'cocuk'].includes(cat)) cat = null;

    // Budget: "30 bin altı", "30.000 TL", "max 15000", "20k"
    const m = t.match(/(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(bin|k\b)?\s*(tl|lira)?\s*(alti|altinda|kadar|civari|max|en fazla)?/g);
    if (m) {
      for (const chunk of m) {
        const mm = chunk.match(/(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(bin|k\b)?/);
        let n = +mm[1].replace(/[.,]/g, '');
        if (mm[2]) n *= 1000;
        if (n >= 1000 && n <= 2000000 && /bin|k\b|tl|lira|alti|kadar|civari|max|fazla|\d{4,}/.test(chunk) && !/numara|olcu/.test(chunk)) { budget = n; break; }
      }
    }
    if (budget) a.budget = budget < 15000 ? 'b1' : budget <= 35000 ? 'b2' : budget <= 75000 ? 'b3' : 'b4';

    const words = t.replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ');
    const norm = s => ' ' + fold(s).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    exact = [...C().products].sort((x, y) => y.name.length - x.name.length).find(p => p.name.length > 6 && words.includes(norm(p.name))) || null;
    if (exact) cat = exact.category;
    // Keep only keys this category asks about (plus store keys and the recipient).
    if (cat) for (const k of Object.keys(a)) if (!['recipient', 'occasion', 'metal', 'style', 'type'].includes(k) && !root.Match.keysFor(cat).includes(k)) delete a[k];
    // Asking for a category is the clearest signal of what they're shopping for now: the store follows it.
    if (cat) a.type = cat;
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
        <header class="ak__head">${MARK}<div><b id="ak-title">Reis'e Sor</b><small>AI arama · Poltio ile</small></div>
          <button type="button" class="ak__classic" data-ak-classic>Klasik arama</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="Kapat">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>Anladım</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">Reis'e aradığınızı anlatın</label>
            <input id="ak-input" placeholder="Bir detay ekleyin… “20 bin altı”, “sarı altın”, “daha sade”"><button aria-label="Gönder">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">Reis ürünlerinden AI destekli öneriler. Satın almadan önce ölçü ve detayları kontrol edin. Poltio konsept demosu.</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'kolye'); }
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
  const label = (k, v) => k === 'budget$' ? `${tl(v)} altı` : String(v).split(',').map(x => (Q(k).answers.find(y => y.key === x) || {}).title).join(' + ') + (k === 'size' && v !== 'unknown' ? ' numara' : '');

  function relevantKeys() { return ['recipient'].concat(S.cat ? root.Match.keysFor(S.cat) : ['occasion', 'metal', 'style']); }
  function renderChips() {
    const a = State.getAnswers();
    const keys = relevantKeys().filter(k => a[k] && !(k === 'budget' && S.budget));
    const list = [...(S.cat ? [{ k: 'cat', l: C().categories.find(c => c.key === S.cat).plural }] : []), ...keys.map(k => ({ k, l: label(k, a[k]) })), ...(S.budget ? [{ k: 'budget$', l: label('budget$', S.budget) }] : [])];
    const bar = $('.ak__understood', el);
    bar.hidden = !list.length;
    $('.ak__chips', el).innerHTML = list.map(c => c.k === 'cat' ? `<span class="ak__chip ak__chip--cat">${esc(c.l)}</span>` : `<button type="button" class="ak__chip" data-ak-chip="${c.k}" aria-label="${esc(c.l)} kaldır">${esc(c.l)} <span aria-hidden="true">×</span></button>`).join('');
  }

  function removeChip(k) {
    if (k === 'budget$') S.budget = null; else State.clearAnswer(k);
    renderChips();
    queue(async () => { await bot(bb => say(bb, 'Kaldırdım. Şimdi uyanlar şunlar.')); await results(); });
  }

  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };

  function greet() {
    if (S.cat) return queue(() => next()); // opened from a category page: start guiding right away
    queue(() => bot(async bb => {
      await say(bb, 'Aradığınızı kendi cümlelerinizle anlatın: kimin için, hangi an için, altın rengi, bütçe. Reis koleksiyonundan sizin için seçeyim.');
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const f = fold(text);
      const refine = /^Daralt: (.+)$/.exec(text);
      const rq = refine && S.cat && missing().map(Q).find(x => x.short.toLocaleLowerCase('tr').trim() === refine[1].toLocaleLowerCase('tr').trim());
      if (rq) return nextFor(rq);
      if (text === 'Benzerlerini göster') return results();
      if (text === 'Bu soruyu geç') { if (S.current) S.skipped.push(S.current); return next(); }
      if (/^(bastan basla|sifirla|yeni arama)/.test(f)) { S = fresh(); renderChips(); return bot(bb => say(bb, 'Temiz bir sayfa. Ne arıyorsunuz?')); }
      if (/^sonuclari (simdi )?goster|^gec/.test(f)) return results();
      if (/daha uygun|daha ucuz|ucuz/.test(f) && S.cat && !/\d/.test(f)) { const top = topList(); S.budget = Math.max(3000, Math.floor((top[0] ? top[0].price : 20000) - 1)); renderChips(); return results(); }
      const r = read(text);
      if (r.cat) S.cat = r.cat;
      if (r.budget) S.budget = r.budget;
      const learned = Object.entries(r.a).filter(([k]) => Q(k));
      // every search adds to the profile; new styles join the ones already saved
      learned.forEach(([k, v]) => { State.setAnswer(k, MULTI(k) ? [State.getAnswers()[k], v].filter(Boolean).join(',') : v, 'search'); S.said.push(k); });
      renderChips();

      if (r.exact) {
        await bot(async bb => {
          await say(bb, `${r.exact.name}, işte burada. ${learned.length ? 'Söylediklerinizi profilinize de kaydettim.' : ''}`);
          bb.append(rows([r.exact], true));
        });
        setQR(['Benzerlerini göster', 'Baştan başla']);
        if (!S.cat) S.cat = r.exact.category;
        return;
      }
      if (!S.cat) {
        await bot(async bb => {
          await say(bb, learned.length ? `Anladım: ${learned.map(([k, v]) => label(k, v).toLocaleLowerCase('tr').replace(/\btl\b/g, 'TL')).join(' · ')}. Ne bakıyorsunuz?` : 'Memnuniyetle yardımcı olurum. Ne bakıyorsunuz?');
          bb.append(catCard());
        });
        setQR(['Baştan başla']);
        return;
      }
      const got = learned.filter(([k]) => k !== 'type' && !(k === 'budget' && S.budget && r.budget)).map(([k, v]) => label(k, v).toLocaleLowerCase('tr').replace(/\btl\b/g, 'TL')).concat(S.budget && r.budget ? [`${tl(S.budget)} altı`] : []);
      if (got.length) await bot(bb => say(bb, `Anladım: ${CAT_WORD[S.cat]} · ${got.join(' · ')}.`));
      await next();
    });
  }

  function catCard() {
    const d = document.createElement('div'); d.className = 'ak__card';
    d.innerHTML = `<div class="ak__ans">${C().categories.map(c => `<button type="button" data-cat="${c.key}">${esc(c.plural)}</button>`).join('')}</div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; S.cat = b.dataset.cat; renderChips(); queue(async () => { me(b.textContent); await next(); }); });
    return d;
  }

  // Recipient first (it steers the ranking), then the category's keys: occasion, metal, style, then details.
  const asks = () => ['recipient', ...root.Match.keysFor(S.cat)].filter(k => !(k === 'recipient' && ['erkek', 'cocuk'].includes(S.cat)) && !(k === 'budget' && S.budget));
  const missing = () => { const a = State.getAnswers(); return asks().filter(k => !a[k] && !S.skipped.includes(k)); };
  const fitCount = () => { const a = State.getAnswers(); return topList().filter(p => root.Match.tier(p, a) === 'great').length; };

  /* Guided: walk the shopper through what's still unknown for this category (up to MAX_Q),
     one question at a time, showing how the shortlist narrows. Profile answers are never re-asked. */
  async function next() {
    const gap = missing();
    if (!gap.length || S.asked >= MAX_Q) { S.current = null; return results(); }
    const q = Q(gap[0]);
    const total = Math.min(S.asked + gap.length, MAX_Q);
    S.asked++; S.current = q.key;
    const a = State.getAnswers();
    const fromProfile = !S.told && root.Match.keysFor(S.cat).filter(k => a[k] && !S.said.includes(k)).map(k => label(k, a[k]).toLocaleLowerCase('tr'));
    S.told = true;
    const n = fitCount(), all = topList().length, prev = S.n; S.n = n;
    await bot(async bb => {
      if (fromProfile && fromProfile.length) await say(bb, `Profilinizden biliyorum: ${fromProfile.join(', ')}. Tekrar sormayacağım.`);
      const lead = S.asked === 1 ? (n ? `${all} Reis ${CAT_WORD[S.cat]} modelinden ${n} tanesi şimdiden uyuyor.` : `${all} Reis ${CAT_WORD[S.cat]} modeli arasından seçeceğim.`) + ` ${total > 1 ? `${total} kısa soru` : 'Tek bir kısa soru'} ve listeyi daraltayım:`
        : n && n < prev ? `${n} modele indi. Sıradaki:` : 'Anladım. Sıradaki:';
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>Soru ${S.asked} / ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b>${q.multi ? '<small class="ak__multi">Uyanların hepsini seçin, sonra Tamam</small>' : ''}<div class="ak__ans">${q.answers.map(x => `<button type="button" data-v="${x.key}"${q.multi ? ' aria-pressed="false"' : ''}>${x.visual && q.type !== 'chips' && !/url\(/.test(x.visual) ? `<i style="background:${esc(x.visual)}"></i>` : ''}${esc(x.title)}</button>`).join('')}${q.multi ? '<button type="button" class="ak__done" data-done>Tamam</button>' : ''}</div><small>ya da aşağıya kendi cevabınızı yazın</small>`;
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

  function topList() {
    const a = State.getAnswers();
    let pool = Profile.visibleIn(S.cat, a, State.getShowAll()).products;
    if (S.budget) { const fit = pool.filter(p => p.price <= S.budget); if (fit.length) pool = fit; }
    return root.Match.rank(pool, a, S.cat);
  }

  function whyText(p) {
    const a = State.getAnswers();
    const ok = root.Match.reasons(p, a).filter(r => r.ok).map(r => r.label.toLocaleLowerCase('tr'));
    if (S.budget && p.price <= S.budget) ok.push(`${tl(S.budget)} bütçenizin içinde`);
    return ok.length ? 'Uyuyor: ' + ok.slice(0, 5).join(', ') + '.' : p.blurb;
  }

  function rows(list, exact) {
    const d = document.createElement('div'); d.className = 'ak__prods';
    d.innerHTML = list.map((p, i) => `<a class="ak__pr" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="ak__img">${root.Ui.art(p)}${exact ? '' : `<span class="ak__rank">${i + 1}</span>`}</span>
        <span class="ak__name">${esc(p.name)}</span>
        <span class="ak__why">${esc(exact ? p.blurb : whyText(p))}</span>
        <span class="ak__price">${price(p.price)}${p.collection ? ' · ' + esc(p.collection) : ''} · sigortalı teslimat</span></a>`).join('');
    return d;
  }

  async function results() {
    if (!S.cat) return;
    const list = topList();
    const a = State.getAnswers();
    const keys = ['recipient', ...root.Match.keysFor(S.cat)].filter(k => a[k]);
    const preset = new URLSearchParams({ cat: S.cat, ...Object.fromEntries(keys.map(k => [k, a[k]])) });
    await bot(async bb => {
      await say(bb, list.length ? `${list.length} Reis ${CAT_WORD[S.cat]} modeli${S.budget ? ` (${tl(S.budget)} altı)` : ''} arasından ilk ${Math.min(3, list.length)} seçimim:` : 'Hepsine uyan bir model yok, en yakınları şunlar:');
      bb.append(rows(list.slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = `Tüm ${C().categories.find(c => c.key === S.cat).plural.toLocaleLowerCase('tr')}, size göre sıralı`;
      bb.append(more);
    });
    const gap = missing().map(Q);
    setQR([gap[0] ? `Daralt: ${gap[0].short.toLocaleLowerCase('tr')}` : 'Daha uygun fiyatlı', 'Daha uygun fiyatlı', 'Baştan başla'].filter((v, i, arr) => arr.indexOf(v) === i));
  }

  async function nextFor(q) {
    await bot(async bb => {
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<b>${esc(q.title)}</b><div class="ak__ans">${q.answers.map(x => `<button type="button" data-v="${x.key}">${esc(x.title)}</button>`).join('')}</div>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
        State.setAnswer(q.key, MULTI(q.key) ? [State.getAnswers()[q.key], b.dataset.v].filter(Boolean).join(',') : b.dataset.v, 'search'); renderChips();
        queue(async () => { me(b.textContent.trim()); await results(); });
      });
      bb.append(d);
    });
  }

  root.AskReis = { open, read };
})(window);
