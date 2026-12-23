/* The header search, one dropdown with two lanes (as in /guided-search):
   - right: products. While typing, the classic instant results; once the AI lane runs, its candidates, narrowing with each answer.
   - left: the AI lane. It reads the query, asks only what is missing with the live Guided Selling questions (chips or the
     shopper's own words, typed into the same box), remembers answers per person, explains each pick and what it left out,
     and answers campaign questions.
   Enter runs the AI lane for anything that reads like a request ("nemlendirici", a sentence); a plain keyword goes to the
   classic results page. Brain does the reading and picking; this file is the state and its rendering. */
(function (root) {
  const { esc, ICON, when } = root.Ui;
  const C = () => root.CATALOG, B = () => root.Brain, M = () => root.Memory;
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';
  const MAX_Q = 5; // guided, never an interrogation
  const EXAMPLES = ['Nemlendirici arıyorum', 'Yağlı his bırakmayan hafif bir krem', '20 yaşındayım, kırışıklık kremi arıyorum', 'Çiçeksi kokuları sevmiyorum, kendime parfüm', 'Anneme parfüm, çiçeksi sever', 'Şu an hangi kampanyalar var?', 'Doğum günü kampanyam var mı?'];
  const TOPIC = { moist: 'nemlendirici', perfume: 'parfüm' };
  // "Babam" → "Babanız", genitive "Babanızın": the vowel follows the word's last vowel (Turkish vowel harmony).
  const HARM = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' };
  const yours = w => { const v = HARM[(w.slice(0, -1).match(/[aıeioöuü](?=[^aıeioöuü]*$)/) || ['i'])[0]]; return w.slice(0, -1) + 'n' + v + 'z'; };
  const yoursOf = w => yours(w) + HARM[yours(w).slice(-2, -1)] + 'n';
  const WHO = w => w === 'self' ? 'sizin için' : w === 'Hediye' ? 'hediye için' : `${yours(w)} için`;
  // The feed writes some series in capitals ("RICHE CREME"); in a sentence they read as names. Latin, not Turkish, casing.
  const brand = b => b.toLowerCase().replace(/(^|[\s\/-])(\p{L})/gu, (m, a, c) => a + c.toUpperCase());
  const lcList = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ve ' + xs[xs.length - 1];
  const lc = s => s.toLocaleLowerCase('tr-TR');

  let box, inp, drop, scrim, S;
  /* view: idle | confirm | question | results | out | why | campaigns | personal | keyword. lines: what the lane says this turn. */
  const fresh = () => ({ view: 'idle', q: '', lines: [], prods: [], prodTitle: '', topic: null, who: 'self', session: {}, skip: new Set(), asked: 0,
    text: '', told: new Set(), said: new Set(), pendingPersonal: false, gap: null, stale: null, res: null, busy: false, extra: '', kind: 'moist' });
  const noun = () => S.topic === 'moist' ? B().KIND[S.kind] : TOPIC[S.topic];
  const say = (t, cls) => S.lines.push({ t, cls });

  /* ---------- Box and dropdown ---------- */
  function wire() {
    box = $('[data-hs]'); if (!box) return;
    inp = $('[data-hs-input]'); drop = $('[data-hs-drop]');
    scrim = document.createElement('div'); scrim.className = 'hs-scrim'; scrim.hidden = true; document.body.append(scrim);
    S = fresh();
    inp.placeholder = 'Ürün arayın ya da ne aradığınızı anlatın: “kuru cildim için nemlendirici”';
    let t;
    inp.addEventListener('focus', show);
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 100); show(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Escape') { hide(); inp.blur(); } });
    $('[data-hs-form]').addEventListener('submit', e => { e.preventDefault(); submit(inp.value.trim()); });
    drop.addEventListener('mousedown', e => { if (!e.target.closest('a, input, select')) e.preventDefault(); }); // keep focus in the box
    drop.addEventListener('click', onClick);
    // The lane's own input, for shoppers who want a classic chat box: always the AI lane, never the classic results page.
    drop.addEventListener('submit', e => { if (!e.target.matches('[data-chat]')) return; e.preventDefault(); const v = e.target.querySelector('input').value.trim(); if (v) { S.chat = true; ask(v); } });
    inp.addEventListener('focus', () => { S.chat = false; });
    scrim.addEventListener('click', hide);
    // Logging in from the "bana özel" answer brings the shopper back to it.
    M().onChange(() => { if (S.pendingPersonal && M().account()) { S.pendingPersonal = false; S.lines = []; personal(); show(); } else if (!drop.hidden) render(); });
  }
  function show() { if (!drop.hidden) return render(); drop.hidden = false; scrim.hidden = false; box.classList.add('is-open'); render(); }
  function hide() { drop.hidden = true; scrim.hidden = true; box.classList.remove('is-open'); }

  /* Enter: AI for requests and for answers to the question on screen; a plain keyword goes to the classic results page. */
  function submit(q) {
    if (!q) return;
    const r = B().read(q);
    const ai = S.gap || S.view === 'confirm' || r.intent !== 'keyword' || r.person || q.split(/\s+/).length >= 3 || /\?$/.test(q);
    if (!ai) { M().log({ q, mode: 'classic', intent: 'keyword', n: C().classic(q).length }); location.href = 'plp.html?q=' + encodeURIComponent(q); return; }
    ask(q);
  }
  function ask(q) {
    if (S.busy) return;
    inp.value = ''; show();
    S.busy = true; S.q = q; render();
    const ci = $('#hs-chat', drop); if (ci) ci.value = '';
    setTimeout(() => { S.busy = false; S.lines = []; handle(q); render(); }, reduce ? 0 : 380); // the "reading" beat an LLM call would take
  }
  function open(q) { if (!box) return; inp.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); if (q) ask(q); else show(); }

  function onClick(e) {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.open) return hide(); // Tercihlerim / Giriş yap: the shell opens the sheet
    if (d.try) return ask(d.try);
    if (d.ai != null) return ask(inp.value.trim());
    if (d.reset != null) { S = fresh(); inp.value = ''; inp.focus(); return render(); }
    if (d.v) { const gap = S.gap, a = gap.q.answers.find(x => x.id === +d.v); S.q = a.title; S.lines = []; answer(gap, a); return render(); }
    if (d.skip != null && S.gap) { S.skip.add(S.gap.slot); S.lines = []; next(); return render(); }
    if (d.done != null) { S.asked = MAX_Q; S.lines = []; next(); return render(); }
    if (d.ok != null || d.chg != null) { S.stale.forEach(i => d.ok != null ? M().confirm(S.who, i.key) : M().clear(S.who, i.key)); S.q = d.ok != null ? 'Evet, geçerli' : 'Değişti'; S.lines = []; S.stale = null; next(); return render(); }
    if (d.out != null) { S.back = S.view; S.view = 'out'; return render(); }
    if (d.why != null) { S.back = S.view; S.view = 'why'; return render(); }
    if (d.back != null) { S.view = S.back || 'results'; return render(); }
    if (d.other != null) { forPerson(S.who === 'self' ? 'Hediye' : 'self'); return render(); }
    if (d.chip) { const [w, k] = d.chip.split('|'); M().clear(w, k); delete S.session[k]; S.lines = []; say('Kaldırdım.'); if (S.topic) next(); return render(); }
    if (d.ask) return ask(d.ask);
  }

  /* ---------- The conversation, as state ---------- */
  function learn(r, src) {
    const w = S.who;
    for (const [k, v] of Object.entries(r.slots)) { M().set(w, k, v, src); S.told.add(w + k); }
    r.like.forEach(n => { M().note(w, 'like', n, src); S.told.add(w + 'note:' + n); });
    r.dislike.forEach(n => { M().note(w, 'dislike', n, src); S.told.add(w + 'note:' + n); S.said.add(w + n); });
  }

  function handle(text) {
    const low = lc(text);
    const r = B().read(text);
    // A typed reply to "Hâlâ geçerli mi?": yes/no; anything else is new information and is read as usual.
    if (S.view === 'confirm' && S.stale) {
      const yes = /^(evet|geçerli|hâlâ|hala|aynı|doğru)/.test(low), no = /^(hayır|değişti|değil)/.test(low);
      if (yes || no) { S.stale.forEach(i => yes ? M().confirm(S.who, i.key) : M().clear(S.who, i.key)); S.stale = null; return next(); }
      S.stale = null;
    }
    // An answer typed to the question on screen ("genelde kuru ve gergin"), when the text says nothing else we read.
    if (S.gap && !Object.keys(r.slots).length && !r.like.length && !r.dislike.length && !['campaign', 'personal'].includes(r.intent)) {
      const a = B().matchAnswer(S.gap.q, text);
      if (a) return answer(S.gap, a, text);
    }
    if (r.intent === 'personal') { M().log({ q: text, mode: 'ai', intent: 'personal', n: 1 }); return personal(); }
    if (r.intent === 'campaign') return campaigns(text);
    const topic = r.intent === 'moist' || r.intent === 'perfume' ? r.intent : null;
    if (!topic && !S.topic) return keyword(text);
    // An answer typed during a serum search ("cildim kuru") stays a serum search; naming a cream switches back.
    const kind = topic !== 'moist' ? S.kind : r.kind || (S.topic === 'moist' && !/nemlendir|krem/.test(low) ? S.kind : 'moist');
    if (topic && (topic !== S.topic || kind !== S.kind)) { S.topic = topic; S.kind = kind; S.session = {}; S.skip = new Set(); S.asked = 0; S.text = ''; }
    if (r.person) S.who = r.person; else if (topic && /kendim|bana|benim/.test(low)) S.who = 'self';
    S.text += ' ' + text;
    learn(r, `aramada: “${text.length > 40 ? text.slice(0, 40) + '…' : text}”`);
    S.log = { q: text, mode: 'ai', intent: S.topic === 'moist' && S.kind === 'serum' ? 'serum' : S.topic, person: S.who !== 'self' };
    if (S.who !== 'self' && r.person) say(`${r.person === 'Hediye' ? 'Hediye' : yours(r.person)} için arıyoruz. Burada söyledikleriniz ${r.person === 'Hediye' ? 'hediye' : yoursOf(r.person)} profiline kaydedilir; kendi tercihlerinizi değiştirmez.`, 'ak__say--note');
    next();
  }

  const slots = () => ({ ...M().slots(S.who), ...S.session });
  const mem = () => { const p = M().profile(S.who); return { like: p.like.map(x => x.n), dislike: p.dislike.map(x => x.n) }; };
  const pick = () => S.topic === 'moist' ? B().moist(slots(), S.text, S.kind) : B().perfume({ ...slots(), gift: S.who !== 'self' }, mem());

  /* Remembered facts: said once per search; old ones are confirmed before they are used (returns true to wait for that). */
  function remembered() {
    const pr = M().profile(S.who);
    const keys = S.topic === 'moist' ? ['skin', 'concern', 'age', 'timing'] : ['gender', 'intensity'];
    const items = [...keys.filter(k => pr.facts[k]).map(k => ({ key: k, f: pr.facts[k], t: B().label(k, pr.facts[k].v) })),
      ...(S.topic === 'perfume' ? [...pr.like.map(n => ({ key: 'note:' + n.n, f: n, t: B().label('like', n.n) })), ...pr.dislike.map(n => ({ key: 'note:' + n.n, f: n, t: B().label('dislike', n.n) }))] : [])]
      .filter(i => !S.told.has(S.who + i.key));
    items.forEach(i => S.told.add(S.who + i.key));
    if (!items.length) return false;
    const stale = items.filter(i => M().stale(i.f));
    say(`${S.who === 'self' ? 'Daha önce söylediklerinizi' : `${S.who} için daha önce söylediklerinizi`} hatırlıyorum: ${items.map(i => `${lc(i.t)} (${i.f.src.replace(/^aramada: /, 'aramada ')}, ${when(i.f.at)})`).join('; ')}.${stale.length ? '' : ' Tekrar sormayacağım.'}`, 'ak__say--note');
    if (!stale.length) return false;
    S.stale = stale; S.view = 'confirm'; S.gap = null;
    candidates();
    return true;
  }

  function next() {
    if (remembered()) return;
    const s = slots();
    S.gap = S.asked < MAX_Q ? (S.topic === 'moist' ? B().moistGap(s, S.skip) : B().perfumeGap(s, mem(), S.skip)) : null;
    if (!S.gap) return results();
    S.asked++;
    S.view = 'question';
    candidates();
  }
  function candidates() {
    const res = pick();
    S.prods = res.list.slice(0, 4).map(x => ({ p: x.p, why: x.why.slice(0, 2) })); S.extra = '';
    S.prodTitle = `Şu an uyan ${res.list.length} ${noun()}; her cevapla daralıyor`;
  }

  const flowIdFor = gap => S.topic === 'moist' ? B().RUTIN : gap.q.id === 267026 ? B().CHAT : B().PARFUM;
  /* One answer from the content (clicked or typed) into the right profile. */
  function answer(gap, a, typed) {
    const flowId = flowIdFor(gap);
    const src = typed ? `aramada: “${typed}”` : `aramada, ${root.Finder.NAME[flowId]} sorusunda`;
    M().flowAnswer(flowId, gap.q.id, a.id);
    if (gap.slot === 'detail' || gap.slot === 'sens') S.session[gap.slot] = a.id;
    else {
      const f = gap.slot === 'like' ? (() => { const n = Object.entries(B().NOTE_RX).find(([, rx]) => rx.test(lc(a.title))); return n && { key: 'like', value: n[0] }; })()
        : B().factFromAnswer(gap.q.title, a.title) || (gap.slot === 'gender' ? B().factFromAnswer('cinsiyet', a.title) : null);
      if (f && f.key === 'like') { M().note(S.who, 'like', f.value, src); S.told.add(S.who + 'note:' + f.value); }
      else if (f) { M().set(S.who, f.key, f.value, src); S.told.add(S.who + f.key); }
      else S.skip.add(gap.slot); // "Emin değilim", "Belirtmek istemiyorum"
    }
    next();
  }

  /* Picks with their reasons; the first one's campaign said out loud; what was left out and why. */
  function results() {
    S.gap = null; S.view = 'results';
    const s = slots(), m = mem(), res = pick();
    S.res = res;
    const pool = S.topic === 'moist' ? (S.kind === 'serum' ? C().serums : C().moist).length : C().perfumes.length;
    const top = res.list.slice(0, 4);
    M().log({ ...S.log, n: res.list.length, out: res.out.length, picks: top.map(x => x.p.id) });
    const keys = S.topic === 'moist' ? ['skin', 'concern', 'age', 'timing'] : ['gender', 'intensity']; // only what this search used
    const facts = keys.filter(k => s[k]).map(k => lc(B().label(k, s[k])));
    const noteTxt = S.topic === 'perfume' ? [...m.like.map(n => B().label('like', n)), ...m.dislike.map(n => B().label('dislike', n))].map(lc) : [];
    say(top.length ? `${lcList([...facts, ...noteTxt]) || 'Söyledikleriniz'} için ${pool} ${noun()} arasından seçtiklerim sağda.` : 'Bu tercihlere uyan bir ürün bulamadım. Bir tercihi × ile kaldırıp tekrar bakabilirsiniz.');
    (res.notes || []).forEach(n => say(n, 'ak__say--note'));
    const first = top[0] && root.Ui.campaignLine(top[0].p);
    if (first) say(`${top[0].p.name} ${S.topic === 'moist' ? (s.skin ? 'cilt tipinize uygun' : 'ihtiyacınıza uygun') : S.who === 'self' ? 'tercihlerinize uygun' : 'söylediklerinize uygun'}. Ayrıca şu anda “${first.title}” kampanyasına dahil${first.personal ? ' (size özel)' : ''}.`, 'ak__say--camp');
    // Memory first (the brief's example), then the age rule.
    const byNote = res.out.filter(o => o.note), byRule = res.out.filter(o => !o.note);
    if (byNote.length) {
      const n = byNote[0].note, src = M().profile(S.who).dislike.find(x => x.n === n), fam = lc(B().NOTES[n]);
      say(S.said.has(S.who + n) ? `${fam[0].toLocaleUpperCase('tr-TR') + fam.slice(1)} kokuları ${S.who === 'self' ? 'sevmediğinizi' : 'sevmediğini'} söylediğiniz için ${byNote.length} ürünü önerilerime dahil etmedim. Bunu hatırlayacağım; bir sonraki aramada tekrar sormam.`
        : `${S.who === 'self' ? 'Daha önce' : `${S.who} için daha önce`} ${fam} kokuları ${S.who === 'self' ? 'tercih etmediğinizi' : 'sevmediğini'} belirttiğiniz için${src ? ` (${src.src.replace(/^aramada: /, 'aramada ')}, ${when(src.at)})` : ''} ${byNote.length} ürünü önerilerime dahil etmedim.`, 'ak__say--out');
    }
    const ages = byRule.filter(o => /yaş/.test(o.reason)), skins = byRule.filter(o => !/yaş/.test(o.reason));
    if (ages.length) say(`${B().bucketOf(s.age)} yaş için ${lcList([...new Set(ages.map(o => o.p.brand))].map(brand))} serilerini önermedim: Guided Selling kurallarımıza göre bu seriler daha ileri yaşlar için.`, 'ak__say--out');
    if (skins.length) say(`Cilt tipinize uymayan ${skins.length} ürünü de listeye almadım.`, 'ak__say--out');
    S.prods = top.map((x, i) => ({ p: x.p, why: x.why.slice(0, 3), badge: i ? '' : 'İlk seçimim' }));
    S.prodTitle = `Sizin için seçtiklerim · ${res.list.length} uygun ürün`;
    S.extra = res.list.length > 4 ? `<a class="hs__all" href="plp.html?cat=${S.topic === 'moist' ? 'cilt' : 'parfum'}">Tüm ${S.topic === 'moist' ? 'cilt bakım ürünleri' : 'parfümler'} →</a>` : '';
  }

  /* Campaign questions: the public campaigns, with products from each, and the shopper's fit where known. */
  function campaigns(text) {
    S.view = 'campaigns'; S.gap = null; S.extra = '';
    const t = lc(text), list = root.CAMPAIGNS.public;
    const onlyFor = /nemlendir|krem|cilt/.test(t) ? 'cilt' : /parfüm|koku/.test(t) ? 'parfum' : null;
    S.camps = onlyFor ? list.filter(c => C().products.some(p => p.cat === onlyFor && c.applies(p))) : list;
    M().log({ q: text, mode: 'ai', intent: 'campaign', n: S.camps.length });
    say(`Şu anda ${onlyFor ? (onlyFor === 'cilt' ? 'cilt bakımında' : 'parfümde') + ' ' : ''}geçerli ${S.camps.length} kampanya var:`);
    const s = M().slots('self');
    const c2 = S.camps.find(c => c.id === 'cilt2') || S.camps.find(c => c.id === 'parfum2');
    S.prods = c2 ? (c2.id === 'cilt2' ? B().moist(s, '').list.map(x => x.p) : B().perfume(s, mem()).list.map(x => x.p)).slice(0, 4).map(p => ({ p })) : [];
    S.prodTitle = c2 ? `“${c2.short}” için ${Object.keys(s).length ? 'size uygun' : 'çok tercih edilen'} ürünler; ikisini birlikte alın, indirim sepette` : '';
  }

  function personal() {
    S.view = 'personal'; S.gap = null; S.extra = '';
    const acc = M().account();
    if (!acc) { S.pendingPersonal = true; S.prods = []; say('Size özel kampanyaları görebilmem için giriş yapmanız gerekiyor. Giriş yaptıktan sonra buraya döner, kampanyalarınızı gösteririm.'); return; }
    const month = new Date().getMonth() + 1, bday = root.CAMPAIGNS.personal.find(c => c.birthday);
    say(acc.bmonth === month ? `Evet ${acc.name}, doğum ayınızdasınız! “${bday.title}” kampanyanız açık. Size özel diğer kampanyalar:` : `${acc.name}, doğum günü kampanyanız doğum ayınızda açılacak. Şu an size özel kampanyalar:`);
    const hydra = root.CAMPAIGNS.personal.find(c => c.id === 'hydra');
    S.prods = C().products.filter(p => hydra.applies(p) && C().isMoist(p)).slice(0, 4).map(p => ({ p }));
    S.prodTitle = `${hydra.title}`;
  }

  /* Anything else: the classic search's results, said in a sentence; nothing found is logged for the brand to see. */
  function keyword(text) {
    S.view = 'keyword'; S.gap = null;
    let hits = C().classic(text);
    if (!hits.length) { const ws = C().fold(text).split(/\s+/).filter(w => w.length > 3); hits = C().products.filter(p => ws.some(w => C().fold(p.name + ' ' + (p.google_product_category || '')).includes(w))); }
    M().log({ q: text, mode: 'ai', intent: 'keyword', n: hits.length });
    say(hits.length ? `“${text}” için ${hits.length} ürün buldum.` : `“${text}” için bir ürün bulamadım. Nemlendirici, parfüm ya da kampanyalar hakkında sorabilirsiniz.`);
    S.prods = hits.slice(0, 4).map(p => ({ p })); S.prodTitle = hits.length ? 'Sonuçlar' : '';
    S.extra = hits.length > 4 ? `<a class="hs__all" href="plp.html?q=${encodeURIComponent(text)}">Tüm sonuçlar (${hits.length}) →</a>` : '';
  }

  /* "Kendim için aramıyorum": the same search for someone else, so nothing said here lands in the shopper's own profile. */
  function forPerson(who) {
    S.who = who; S.session = {}; S.skip = new Set(); S.asked = 0; S.lines = [];
    say(who === 'self' ? 'Artık sizin için arıyoruz; tercihleriniz kullanılıyor.' : 'Hediye için arıyoruz. Burada söyledikleriniz hediye profiline kaydedilir; kendi tercihlerinizi değiştirmez.', 'ak__say--note');
    next();
  }

  /* ---------- Rendering ---------- */
  function chips() {
    if (!S.topic) return '';
    const w = S.who, pr = M().profile(w), list = [`<span class="ak__chip ak__chip--cat">${esc(noun())} · ${esc(WHO(w))}</span>`];
    const keys = S.topic === 'moist' ? ['skin', 'concern', 'age', 'timing'] : ['gender', 'intensity'];
    keys.forEach(k => { const f = pr.facts[k]; if (f) list.push(`<button type="button" class="ak__chip" data-chip="${esc(w)}|${k}" aria-label="${esc(B().label(k, f.v))}: kaldır">${esc(B().label(k, f.v))} <span aria-hidden="true">×</span></button>`); });
    if (S.topic === 'perfume') [...pr.like.map(n => ['like', n]), ...pr.dislike.map(n => ['dislike', n])].forEach(([k, n]) => list.push(`<button type="button" class="ak__chip${k === 'dislike' ? ' ak__chip--neg' : ''}" data-chip="${esc(w)}|note:${n.n}">${esc(B().label(k, n.n))} <span aria-hidden="true">×</span></button>`));
    return `<div class="ak__chips">${list.join('')}</div>`;
  }
  /* What the reader would pick up from the words being typed: read only, nothing is remembered until Enter. */
  function preview(q) {
    const r = B().read(q), out = [];
    if (r.intent === 'moist' || r.intent === 'perfume') out.push(r.kind ? B().KIND[r.kind] : TOPIC[r.intent]);
    if (r.intent === 'campaign' || r.intent === 'personal') out.push('kampanya');
    if (r.person) out.push(WHO(r.person));
    Object.entries(r.slots).forEach(([k, v]) => out.push(B().label(k, v)));
    r.like.forEach(n => out.push(B().label('like', n))); r.dislike.forEach(n => out.push(B().label('dislike', n)));
    return out;
  }
  /* Under the questions and the picks: the preferences in use, and searching for someone else instead. */
  const whoActs = () => `<div class="hs__acts hs__acts--who"><button type="button" class="link-btn" data-open="memory">Tercihlerimi yönet</button>
    <button type="button" class="link-btn" data-other>${S.who === 'self' ? 'Kendim için aramıyorum' : 'Kendim için ara'}</button></div>`;
  const lines = () => S.lines.map(l => `<p class="ak__say${l.cls ? ' ' + l.cls : ''}">${esc(l.t)}</p>`).join('');

  function lane(typed) {
    const head = `<div class="hs__lh">${MARK}<b>Yapay zekâ ile ara</b>${S.view !== 'idle' ? '<button type="button" class="link-btn" data-reset>Baştan başla</button>' : ''}</div>`;
    if (S.busy) return head + `<p class="hs__you">“${esc(S.q)}”</p><div class="ak__typing" aria-label="Okuyorum"><i></i><i></i><i></i></div>`;
    // Typing: offer the AI lane for these words, with what it would understand, above the current state.
    let offer = '';
    if (typed) {
      const pv = preview(typed);
      const asAnswer = !!S.gap;
      offer = `<button type="button" class="hs__offer" data-ai>${ICON.spark}<span><b>${asAnswer ? 'Cevap olarak gönder' : 'Yapay zekâya sor'}:</b> “${esc(typed)}”${pv.length ? `<small>Anladığım: ${esc(pv.join(' · '))}</small>` : ''}</span><kbd>↵</kbd></button>`;
      if (S.view === 'idle' || !S.gap) return head + offer;
    }
    if (S.view === 'idle') return head + `<p class="hs__hint">Ürün adı yazın ya da ne aradığınızı kendi cümlelerinizle anlatın. Eksik bilgi varsa Guided Selling sorularıyla kısaca sorarım; kampanyaları da sorabilirsiniz.</p>
      <div class="hs__tries">${EXAMPLES.map(x => `<button type="button" data-try="${esc(x)}">${ICON.search}${esc(x)}</button>`).join('')}</div>`;
    let body = `<p class="hs__you">“${esc(S.q)}”</p>${chips()}${lines()}`;
    if (S.view === 'confirm') body += `<div class="ak__card"><b>${esc(S.stale.map(i => i.t).join(', '))}: bunu ${Math.round((Date.now() - S.stale[0].f.at) / 864e5)} gün önce söylemiştiniz. Hâlâ geçerli mi?</b>
      <div class="ak__ans"><button type="button" data-ok>Evet, geçerli</button><button type="button" data-chg>Değişti</button></div></div>`;
    if (S.view === 'question') {
      const { q } = S.gap;
      body += `<div class="ak__card"><div class="ak__prog"><span>${S.asked === 1 ? 'Birkaç kısa soru' : 'Bir de'}</span><span class="ak__dots">${Array.from({ length: Math.min(MAX_Q, S.asked + 1) }, (_, i) => `<i class="${i < S.asked ? 'on' : ''}"></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b><div class="ak__ans">${q.answers.map(a => `<button type="button" data-v="${a.id}">${esc(a.title)}</button>`).join('')}</div>
        <small>ya da cevabınızı arama kutusuna yazın · Soru: ${esc(root.Finder.NAME[flowIdFor(S.gap)])}</small></div>
        <div class="hs__acts"><button type="button" class="link-btn" data-skip>Bu soruyu geç</button><button type="button" class="link-btn" data-done>Sonuçları göster</button></div>${whoActs()}`;
    }
    if (S.view === 'results' && S.res) body += `<div class="hs__acts">${S.res.out.length ? `<button type="button" class="link-btn" data-out>Elenenleri göster (${S.res.out.length})</button>` : ''}<button type="button" class="link-btn" data-why>Neden bunlar?</button></div>${whoActs()}`;
    if (S.view === 'out') body = `${chips()}<p class="ak__say">Elediğim ${S.res.out.length} ürün ve nedenleri sağda. Tercihiniz değiştiyse yukarıdaki × ile ya da “Tercihlerim”den silebilir, veya yazabilirsiniz (örneğin “artık çiçeksi de seviyorum”).</p><div class="hs__acts"><button type="button" class="link-btn" data-back>← Önerilere dön</button></div>`;
    if (S.view === 'why') body = `<p class="ak__say">Nasıl seçtim: önce Guided Selling kurallarını uyguladım (yaş, cilt tipi), sonra ihtiyacınıza göre Yves Rocher’nin ürün eşlemelerini, en son da yazdıklarınızı ürünlerin zenginleştirilmiş açıklamalarıyla eşleştirdim.</p>
      <ul class="ak__why">${S.res.list.slice(0, 4).map(x => `<li><b>${esc(x.p.name)}</b>: ${esc(x.why.join(' · ') || 'genel uyum')}${x.p.proposed ? ' <em>(yeni ürün; eşleme önerisi onay bekliyor)</em>' : ''}</li>`).join('')}</ul>
      <div class="hs__acts"><button type="button" class="link-btn" data-back>← Önerilere dön</button></div>`;
    if (S.view === 'campaigns') body += `<ul class="ak__camps">${S.camps.map(c => `<li><b>${esc(c.title)}</b><span>${esc(c.detail)}</span><em>${c.source === 'demo' ? 'demo verisi' : 'feed fiyatlarından'}</em></li>`).join('')}</ul>
      <div class="hs__acts">${M().account() ? '' : '<button type="button" class="link-btn" data-ask="Bana özel kampanya var mı?">Bana özel kampanya var mı?</button>'}</div>`;
    if (S.view === 'personal') body += M().account() ? `<ul class="ak__camps ak__camps--mine">${root.CAMPAIGNS.personal.filter(c => !c.birthday).map(c => `<li><b>${esc(c.title)}</b><span>${esc(c.detail)}</span><em>demo verisi</em></li>`).join('')}</ul>`
      : '<button type="button" class="btn ak__login" data-open="login">Giriş yap</button>';
    const chat = `<form class="hs__chat" data-chat autocomplete="off"><label class="visually-hidden" for="hs-chat">Asistana yazın</label>
      <input id="hs-chat" placeholder="${S.gap ? 'Cevabınızı yazın…' : S.view === 'confirm' ? '“Evet” ya da yeni bilgiyi yazın…' : 'Bir şey daha sorun ya da tercih ekleyin…'}"><button aria-label="Gönder">${ICON.search}</button></form>`;
    return head + offer + body + chat;
  }

  function products(typed) {
    // Typing with no question open: the classic instant results for these words.
    if (typed && !S.gap) {
      const hits = C().classic(typed);
      return `<p class="hs__rt">Ürünler · “${esc(typed)}”</p>` + (hits.length ? `<ul class="hs__list">${hits.slice(0, 6).map(p => `<li><a href="pdp.html?id=${p.id}">${root.Ui.shot(p)}<span><b>${esc(p.name)}</b><small>${esc(p.brand || '')} · ${root.Ui.price(p.sale)}</small></span></a></li>`).join('')}</ul>
        <a class="hs__all" href="plp.html?q=${encodeURIComponent(typed)}">Tüm sonuçlar (${hits.length}) →</a>`
        : `<p class="hs__none">Bu kelimelerle ürün adı eşleşmiyor. Soldan yapay zekâya sorun: ne demek istediğinizi okuyup eksikleri sorar.</p>`);
    }
    if (S.view === 'out') return `<p class="hs__rt">Elenen ürünler</p><div class="hs__grid">${S.res.out.slice(0, 8).map(o => root.Ui.card(o.p, { out: o.reason, camp: false })).join('')}</div>`;
    if (S.view === 'idle') {
      const s = M().slots('self'), mine = Object.keys(s).length;
      const list = (mine ? B().moist(s, '').list.map(x => x.p) : C().moist).slice(0, 4);
      return `<p class="hs__rt">${mine ? 'Tercihlerinize göre nemlendiriciler' : 'Çok arananlar'}</p><div class="hs__grid">${list.map(p => root.Ui.card(p)).join('')}</div>`;
    }
    if (!S.prods.length) return S.prodTitle ? `<p class="hs__rt">${esc(S.prodTitle)}</p>` : '';
    return `<p class="hs__rt">${esc(S.prodTitle)}</p><div class="hs__grid">${S.prods.map(x => root.Ui.card(x.p, { why: x.why, badge: x.badge })).join('')}</div>${S.extra || ''}`;
  }

  function render() {
    if (!drop || drop.hidden) return;
    const typed = inp.value.trim();
    inp.placeholder = S.gap ? 'Cevabınızı yazın ya da soldan seçin' : 'Ürün arayın ya da ne aradığınızı anlatın: “kuru cildim için nemlendirici”';
    const ci = $('#hs-chat', drop), draft = ci ? ci.value : '', focused = S.chat || (ci && document.activeElement === ci);
    drop.innerHTML = `<div class="hs__cols"><section class="hs__lane" aria-live="polite">${lane(typed)}</section><section class="hs__res">${products(typed)}</section></div>
      <p class="hs__foot">Öneriler Yves Rocher ürün verisinden ve Guided Selling kurallarından gelir; yapay zekâ ürün seçmez. <button type="button" class="link-btn" data-open="memory">Tercihlerim</button> · Konsept demo: Poltio</p>`;
    const nc = $('#hs-chat', drop);
    if (nc) { if (!S.busy && !S.chat) nc.value = draft; if (focused) nc.focus({ preventScroll: true }); }
  }

  root.Ask = { open, wire };
})(window);
