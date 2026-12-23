/* The AI search's reasoning, kept pure so it can be checked in Node.
   read(): Turkish text → intent, slots, who it is for. A rule-based reader stands in for the LLM intent layer; in production
   the LLM only fills these slots, it never picks products.
   moist() / perfume(): the live guided-selling mapping picks and rules out products, and says why. */
(function (root) {
  const C = () => root.CATALOG;
  const F = () => root.Flow;
  const low = s => String(s == null ? '' : s).toLocaleLowerCase('tr-TR');

  /* ---------- Slots: what we can know about a shopper, with the words that reveal it ---------- */
  const SLOTS = {
    skin: { label: 'Cilt tipi', v: { kuru: 'Kuru', yagli: 'Yağlı', karma: 'Karma', normal: 'Normal', hassas: 'Hassas' },
      text: { hassas: /hassas (bir )?cil[td]|cildim (çok )?hassas|kolay kızar/, kuru: /kuru (bir )?cil[td]|cildim (çok )?kuru|kuru ve gergin|cildim geriliyor/, yagli: /yağlı (bir )?cil[td]|cildim (çok )?yağlı/, karma: /karma (bir )?cil[td]|cildim karma|t bölge/, normal: /normal (bir )?cil[td]|cildim normal/ },
      ans: { hassas: /hassas|kızaran/, karma: /karma|t bölge/, kuru: /^kuru/, yagli: /^yağlı/, normal: /^normal/ } },
    concern: { label: 'İhtiyaç', v: { yag: 'Yağlanma & akne', nem: 'Kuruluk & nemsizlik', hassas: 'Hassasiyet & kızarıklık', isilti: 'Mat & yorgun görünüm', leke: 'Leke & ton eşitsizliği', yas: 'Yaşlanma belirtileri', temel: 'Temel rutin' },
      text: { yas: /kırışık|ince çizgi|yaşlanma|sarkma|sıkılık|anti.?age|olgun cilt/, leke: /leke|ton eşitsiz/, yag: /akne|sivilce|yağlanma|parlama|gözenek|siyah nokta|sebum/, hassas: /kızarık|hassasiyet|yatıştır/, isilti: /mat görün|yorgun|ışıltı|canlılık|donuk/, nem: /nemsiz|kuruluk|kurulu|susuz|nem ihtiyac|nem kayb/ },
      ans: { yag: /yağlanma|akne|sivilce/, nem: /kuruluk|nemsiz/, hassas: /hassas|kızarık/, isilti: /mat|yorgun|canlı/, leke: /leke|ton/, yas: /yaşlanma|çizgi|kırışık|sarkma/, temel: /temel/ } },
    age: { label: 'Yaş' },
    timing: { label: 'Kullanım', v: { sabah: 'Sabah', aksam: 'Akşam' }, text: { aksam: /gece|akşam/, sabah: /sabah|gündüz/ }, ans: { aksam: /^akşam/, sabah: /^sabah$/ } },
    gender: { label: 'Parfüm', v: { kadin: 'Kadın', erkek: 'Erkek' }, text: { kadin: /kadın/, erkek: /erkek/ }, ans: { kadin: /^kadın$/, erkek: /^erkek$/ } },
    intensity: { label: 'Yoğunluk', v: { hafif: 'Hafif', orta: 'Fark edilsin ama baskın olmasın', yogun: 'Yoğun' },
      text: { hafif: /hafif|yoğun olma|baskın olma|ağır olma/, orta: /fark edil/, yogun: /yoğun|baskın|kalıcı|iz bırak/ }, ans: { hafif: /^hafif/, orta: /baskın olmasın/, yogun: /^yoğun/ } },
  };
  const NOTES = { ciceksi: 'Çiçeksi', oryantal: 'Oryantal', odunsu: 'Odunsu', ferah: 'Ferah', meyvemsi: 'Meyvemsi' };
  const NOTE_RX = { ciceksi: /çiçek/, oryantal: /oryantal|baharat|vanilya/, odunsu: /odunsu|odun/, ferah: /ferah|fresh|narenciye|turunç/, meyvemsi: /meyve/ };
  const NEG = /^[a-zçğıöşü]*\s*(?:ve [a-zçğıöşü]+\s*)?(?:kokuları|kokular|koku|notaları|parfüm)?\s*(sevmem|sevmiyorum|sevmez|sevmiyor|olmasın|olmayan|istemiyorum|istemem|hariç|değil|hoşlanmıyorum|hoşlanmam|hoşlanmaz)/;
  const LIKE_AGAIN = /artık|aslında|fikrimi değiştirdim/;

  const PEOPLE = [[/annem/, 'Annem', 'kadin'], [/babam/, 'Babam', 'erkek'], [/eşim/, 'Eşim'], [/sevgilim/, 'Sevgilim'], [/arkadaşım/, 'Arkadaşım'],
    [/ablam/, 'Ablam', 'kadin'], [/abim/, 'Abim', 'erkek'], [/kız kardeşim/, 'Kız kardeşim', 'kadin'], [/erkek kardeşim/, 'Erkek kardeşim', 'erkek'], [/kardeşim/, 'Kardeşim'],
    [/kızım/, 'Kızım', 'kadin'], [/oğlum/, 'Oğlum', 'erkek'], [/kayınvalidem/, 'Kayınvalidem', 'kadin']];

  const bucketOf = n => n < 25 ? '18-24' : n < 35 ? '25-34' : n < 45 ? '35-44' : '45+';
  const ageFromTitle = t => { const m = /(\d{2})/.exec(t); return m ? +m[1] + (/\+/.test(t) ? 5 : 3) : null; }; // "25 - 34" → 28, "45+" → 50

  function read(raw) {
    const t = ' ' + low(raw).replace(/[’']/g, ' ') + ' ';
    const r = { slots: {}, like: [], dislike: [], person: null, intent: null, budget: null, words: raw };
    // Who it is for: a named person, or "hediye" alone. Everything learned then goes to that person, never to the shopper.
    const pm = PEOPLE.find(([rx]) => rx.test(t));
    if (pm) { r.person = pm[1]; if (pm[2]) r.slots.gender = pm[2]; }
    else if (/hediye|başkası için/.test(t) && !/kendime/.test(t)) r.person = 'Hediye';
    for (const k of ['skin', 'concern', 'timing', 'gender', 'intensity']) {
      if (r.slots[k]) continue;
      const hit = Object.entries(SLOTS[k].text).find(([, rx]) => rx.test(t));
      if (hit) r.slots[k] = hit[0];
    }
    const age = /(\d{2})\s*(?:yaş|yaşında|yaşındayım)/.exec(t);
    if (age && +age[1] >= 13 && +age[1] <= 90) r.slots.age = +age[1];
    for (const [k, rx] of Object.entries(NOTE_RX)) {
      const m = rx.exec(t); if (!m) continue;
      const after = t.slice(m.index + m[0].length).trimStart();
      (NEG.test(after) && !(LIKE_AGAIN.test(t) && /seviyorum/.test(after)) ? r.dislike : r.like).push(k);
    }
    if (r.dislike.length && r.slots.intensity === 'hafif' && /olmasın|olmayan/.test(t) && !/hafif|baskın|yoğun/.test(t)) delete r.slots.intensity;
    const b = /(\d{1,2}(?:\.\d{3})+|\d{3,5})\s*(?:tl|₺|lira)?\s*(?:altı|altında|kadar)/.exec(t);
    if (b) r.budget = +b[1].replace(/\./g, '');
    // Intent, most specific first.
    if (/bana özel|kişisel kampanya|doğum gün.{0,25}(kampanya|indirim|hediye|fırsat)|kampanyam|kuponum|puan(ım|larım)|özel indirim(im)?/.test(t)) r.intent = 'personal';
    else if (/kampanya|indirim|fırsat|promosyon|kupon|ikinci ürün|2 al|ücretsiz kargo|ne var ne yok/.test(t)) r.intent = 'campaign';
    else if (/parfüm|parfum|koku|edp|edt|esans/.test(t) || (r.like.length + r.dislike.length && !/krem/.test(t))) r.intent = 'perfume';
    else if (/(el|ayak|dudak|vücut|göz) krem|el bakım|losyon|balsam/.test(t)) r.intent = 'keyword';
    else if (/serum/.test(t) && !/saç|fondöten|göz/.test(t)) { r.intent = 'moist'; r.kind = 'serum'; }
    else if (/nemlendir|yüz krem|gündüz krem|gece krem|cilt bakım|cildim|cildime|krem|cilt tipi/.test(t) || r.slots.skin || r.slots.concern) r.intent = 'moist';
    else r.intent = 'keyword';
    if (r.intent !== 'perfume') delete r.slots.intensity; // "hafif bir krem" is texture, matched against the labels instead
    return r;
  }

  /* An answer from any Poltio content, as a fact about the shopper (for Echo, memory and the next search). */
  function factFromAnswer(qTitle, aTitle) {
    const q = low(qTitle), a = low(aTitle);
    const pick = k => { const hit = Object.entries(SLOTS[k].ans).find(([, rx]) => rx.test(a)); return hit ? { key: k, value: hit[0] } : null; };
    if (/cild.*(tanımla|hissediyor)/.test(q)) return pick('skin');
    if (/(cilt|cild).*(kaygı|endişe|hedef|şikayet)|bakım hedef/.test(q)) return pick('concern');
    if (/yaş aralığ/.test(q)) { const n = ageFromTitle(a); return n ? { key: 'age', value: n } : null; }
    if (/hangi kokular|koku tipini/.test(q)) { const n = Object.entries(NOTE_RX).find(([, rx]) => rx.test(a)); return n ? { key: 'like', value: n[0] } : null; }
    if (/ne kadar fark edilir|ne kadar baskın/.test(q)) return pick('intensity');
    if (/ne zaman uygula/.test(q)) return pick('timing');
    if (/hangi parfüm|cinsiyet/.test(q)) return pick('gender');
    return null;
  }
  const forOther = aTitle => /^hediye$|başkasına|hediye için/i.test(String(aTitle).trim());

  const label = (k, v) => k === 'age' ? `${bucketOf(v)} yaş` : k === 'like' ? `${NOTES[v]} sever` : k === 'dislike' ? `${NOTES[v]} sevmez` : (SLOTS[k] && SLOTS[k].v[v]) || v;

  /* ---------- Moisturisers: the "cilt_bakim_rutini" content's own filters, in its order ---------- */
  const RUTIN = 'a6bf82ae-d16d-4e2f-bc99-780a55cdf384';
  const Q = { skin: 261385, concern: 261386, sens: 261389, age: 261393, timing: 261397 };
  const flow = () => F().byId(RUTIN);
  const answerFor = (qid, k, v) => {
    const q = flow().questions.find(x => x.id === qid);
    if (k === 'age') return q.answers.find(a => a.title.replace(/\s/g, '') === bucketOf(v));
    const rx = SLOTS[k].ans[v];
    return q.answers.find(a => rx && rx.test(low(a.title.replace(/^\W+/u, ''))));
  };
  /* The concern's follow-up question in the content (Q261387…261392), shown after the concern answer. */
  const followUp = concern => { const a = answerFor(Q.concern, 'concern', concern); return a && flow().questions.find(q => q.if.length === 1 && q.if[0] === a.id && q.id !== Q.age); };

  /* Age rule, read from the content's age answers (18-24 → R01/R03 … 45+ → R08/R09): an ageing routine is never offered more than one
     age band before the content first maps it. ponytail: derived from the content's age filters; an explicit rule table if the brand wants one. */
  function ageGate(age) {
    const bands = flow().questions.find(q => q.id === Q.age).answers.filter(a => a.filter).map(a => F().parse(a.filter)[0].values.map(v => v.toUpperCase()));
    const first = {}; bands.forEach((codes, i) => codes.forEach(c => { if (!(c in first)) first[c] = i; }));
    const mine = ['18-24', '25-34', '35-44', '45+'].indexOf(bucketOf(age));
    return Object.keys(first).filter(c => /yaşlanma|olgun|sıkılaştır/i.test(C().ROUTINES[c] || (c === 'R07' ? 'sıkılaştırıcı' : '')) && first[c] > mine + 1);
  }

  const skinWord = { kuru: 'kuru', yagli: 'yağlı', karma: 'karma', normal: 'normal', hassas: 'hassas' };
  const fitsSkin = (p, s) => !s || /tüm ciltler/i.test(p.skin_type_fit || '') || low(p.skin_type_fit).includes(skinWord[s]) || (s === 'karma' && /yağlı/i.test(p.skin_type_fit || ''));

  /* Free text against the enriched labels: whole label typed = strong, shared words = weaker. */
  const STOP = new Set('bir için ile çok biraz daha en bu ve ama gibi olsun olan arıyorum istiyorum krem kremi nemlendirici serum serumu yüz cilt cildim bana benim yaşındayım yaşında'.split(' '));
  const stem = w => w.length > 5 ? w.slice(0, 5) : w;
  const wordsOf = s => low(s).split(/[^a-zçğıöşü0-9]+/).filter(w => w.length > 2 && !STOP.has(w)).map(stem);
  function labelHits(p, text) {
    if (!p.enr || !text) return { s: 0, hits: [] };
    const q = new Set(wordsOf(text)), tl = low(text);
    const hits = p.enr.labels.concat(p.enr.texture).map(l => {
      const w = wordsOf(l); if (!w.length) return null;
      const m = w.filter(x => q.has(x)).length;
      return tl.includes(low(l)) ? { l, s: w.length + 1 } : m === w.length ? { l, s: w.length } : m && w.length > 1 ? { l, s: m * 0.4 } : null;
    }).filter(Boolean).sort((a, b) => b.s - a.s);
    return { s: hits.reduce((a, h) => a + h.s, 0), hits: hits.slice(0, 3).map(h => h.l) };
  }

  /* slots: skin, concern, age, timing, sens (answer id), detail (answer id). kind: 'moist' or 'serum', the same questions and rules on another shelf.
     Returns picks, ruled-out products and notes. */
  const KIND = { moist: 'nemlendirici', serum: 'serum' };
  function moist(slots, text, kind) {
    const s = slots || {}, noun = KIND[kind] || KIND.moist;
    let pool = (kind === 'serum' ? C().serums : C().moist).slice();
    const out = [], notes = [];
    const drop = (keep, reason) => { pool = pool.filter(p => keep(p) || (out.push({ p, reason: reason(p) }), false)); };
    if (s.age) { const gate = ageGate(s.age); drop(p => !gate.includes(p.primary_routine_code), p => `${bucketOf(s.age)} yaş için önerilmiyor: ${C().ROUTINES[p.primary_routine_code] || 'yaşlanma karşıtı bakım'} (Guided Selling yaş kuralı)`); }
    if (s.skin) { const before = pool; drop(p => fitsSkin(p, s.skin), p => `Cilt tipinize uygun değil (${p.skin_type_fit})`); if (!pool.length) { pool = before; notes.push(`Cilt tipinize birebir uyan ${noun} kalmadı; en yakınlarını gösteriyorum.`); } }
    if (s.timing) { const before = pool, w = s.timing === 'aksam' ? /akşam/i : /sabah/i; pool = pool.filter(p => w.test(p.recommended_timing || '')); if (!pool.length) pool = before; }
    const concernA = s.concern && answerFor(Q.concern, 'concern', s.concern);
    const strict = concernA ? pool.filter(p => F().test(p, concernA.filter)) : pool;
    if (concernA && !strict.length) notes.push(`${SLOTS.concern.v[s.concern]} için ${s.age ? 'yaşınıza ve ' : ''}cilt tipinize uygun bir ${noun} yok; size en yakın olanları seçtim.`);
    if (concernA) pool.filter(p => !strict.includes(p)).forEach(p => out.push({ p, reason: `${SLOTS.concern.v[s.concern]} ihtiyacına yönelik değil (${p.concern_tags})`, soft: true }));
    const list = (strict.length ? strict : pool).map(p => {
      const why = [], fq = flow().questions;
      let score = 0;
      if (s.skin && fitsSkin(p, s.skin)) why.push(`${SLOTS.skin.v[s.skin]} cilde uygun`);
      if (concernA && F().test(p, concernA.filter)) why.push(`${SLOTS.concern.v[s.concern]} için`);
      for (const aid of [s.detail, s.sens].filter(Boolean)) {
        const q = fq.find(x => x.answers.some(a => a.id === aid)), a = q.answers.find(x => x.id === aid);
        if (a.filter && F().test(p, a.filter)) { score += 4; why.push(`“${a.title}” dediğiniz için`); }
      }
      const ageA = s.age && answerFor(Q.age, 'age', s.age);
      if (ageA && ageA.filter && F().test(p, ageA.filter)) { score += 1; why.push(`${bucketOf(s.age)} yaş rutinine uygun`); }
      if (s.timing) why.push(p.recommended_timing ? `${p.recommended_timing} kullanım` : '');
      const lh = labelHits(p, text);
      if (lh.hits.length) why.push(`“${lh.hits[0]}” aramanıza uyuyor`);
      return { p, score: score + lh.s, why: why.filter(Boolean) };
    }).sort((a, b) => b.score - a.score || a.p.sale - b.p.sale);
    return { list, out: out.filter(o => !o.soft), soft: out.filter(o => o.soft), notes };
  }

  /* What the moisturiser conversation still needs, in the brief's order: skin type, need, follow-up, sensitivity if relevant, age. */
  function moistGap(s, skip) {
    const k = x => !s[x] && !(skip && skip.has(x));
    if (k('skin')) return { slot: 'skin', q: flow().questions.find(q => q.id === Q.skin) };
    if (k('concern')) return { slot: 'concern', q: flow().questions.find(q => q.id === Q.concern) };
    const fu = s.concern && followUp(s.concern);
    if (fu && k('detail')) return { slot: 'detail', q: fu };
    if (s.skin === 'hassas' && s.concern !== 'hassas' && k('sens')) return { slot: 'sens', q: flow().questions.find(q => q.id === Q.sens) };
    if (k('age')) return { slot: 'age', q: flow().questions.find(q => q.id === Q.age) };
    return null;
  }

  /* ---------- Perfume: the "parfum" content's note filters, the chatbot content's gender filter, memory as exclusions ---------- */
  const PARFUM = '1e4f0949-51af-4512-b7f5-bc2217f91028', CHAT = '266ff492-c16d-4911-9b5c-ad72cf435d7b';
  const notesOf = p => low([p.ana_nota, p.koku_detay].join(' '));
  const INT = { hafif: [1, 2], orta: [2, 3], yogun: [3, 4] };
  function perfume(s, mem) {
    const m = mem || { dislike: [], like: [] };
    let pool = C().perfumes.slice();
    const out = [];
    const genderA = s.gender && F().byId(CHAT).questions.find(q => q.id === 267026).answers.find(a => low(a.title) === s.gender.replace('kadin', 'kadın'));
    if (genderA) pool = pool.filter(p => F().test(p, genderA.filter));
    for (const d of m.dislike) pool = pool.filter(p => !NOTE_RX[d].test(notesOf(p)) || (out.push({ p, reason: `${NOTES[d]} notası var`, note: d }), false));
    const noteQ = F().byId(PARFUM).questions.find(q => q.id === 258990);
    const list = pool.map(p => {
      const why = [];
      let score = 0;
      for (const l of m.like) {
        const a = noteQ.answers.find(x => low(x.title) === low(NOTES[l]));
        if ((a && a.filter && F().test(p, a.filter)) || NOTE_RX[l].test(notesOf(p))) { score += 3; why.push(`${NOTES[l]} notalı`); }
      }
      if (s.intensity && INT[s.intensity].includes(+p.yogunluk)) { score += 1; why.push(SLOTS.intensity.v[s.intensity].toLocaleLowerCase('tr-TR')); }
      if (genderA) why.push(genderA.title === 'Erkek' ? 'erkek parfümü' : 'kadın parfümü');
      if (p.koku_detay) why.push(p.koku_detay.split(',')[0].trim().toLocaleLowerCase('tr-TR'));
      return { p, score: score - (/set|çantalı/i.test(p.name) && !s.gift ? 0.5 : 0), why };
    }).sort((a, b) => b.score - a.score || (+b.p.yogunluk || 0) - (+a.p.yogunluk || 0));
    // One card per scent: the same perfume in two sizes isn't two choices.
    const seen = new Set();
    return { list: list.filter(x => { const k = x.p.name.split(/ EDP| EDT| Set|-/)[0]; return seen.has(k) ? false : seen.add(k); }), out };
  }
  function perfumeGap(s, mem, skip) {
    const k = x => !s[x] && !(skip && skip.has(x));
    if (k('gender')) return { slot: 'gender', q: F().byId(CHAT).questions.find(q => q.id === 267026) };
    if (!(mem.like.length || mem.dislike.length) && k('like')) return { slot: 'like', q: F().byId(PARFUM).questions.find(q => q.id === 258990) };
    if (k('intensity')) return { slot: 'intensity', q: F().byId(PARFUM).questions.find(q => q.id === 258994) };
    return null;
  }

  /* An answer typed instead of clicked: the content answer sharing the most words with it. */
  function matchAnswer(q, text) {
    const w = new Set(wordsOf(text));
    const n = ageFromTitle(text);
    if (/yaş/i.test(q.title) && n) { const a = q.answers.find(x => x.title.replace(/\s/g, '') === bucketOf(/(\d{2})/.exec(text)[1] * 1)); if (a) return a; }
    const sc = q.answers.map(a => ({ a, s: wordsOf(a.title).filter(x => w.has(x)).length })).sort((x, y) => y.s - x.s);
    return sc[0] && sc[0].s ? sc[0].a : null;
  }

  const Brain = { read, SLOTS, NOTES, NOTE_RX, label, bucketOf, factFromAnswer, forOther, moist, moistGap, ageGate, KIND, perfume, perfumeGap, matchAnswer, labelHits, fitsSkin, answerFor, Q, RUTIN, PARFUM, CHAT, fact: (q, a) => factFromAnswer(q, a) };
  if (typeof module !== 'undefined' && module.exports) module.exports = Brain;
  else root.Brain = Brain;
})(typeof window !== 'undefined' ? window : globalThis);
