/* Ask Rossignol (Chiedi a Rossignol): Poltio AI search, the storefront's search box turned into a short conversation.
   In this demo a rule-based reader stands in for the LLM intent-mapping layer, and Match/Profile do the
   recommending, exactly as the production flow keeps the LLM away from choosing products. */
(function (root) {
  const { esc, price } = root.Ui;
  const C = () => root.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reduce = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Q = k => C().questions.find(q => q.key === k);
  const MULTI = k => !!(Q(k) && Q(k).multi);
  const MARK = '<span class="ak-mark" aria-hidden="true"></span>';

  const EXAMPLES = T([
    'Piste skis, I am an intermediate skier',
    'Comfortable ski boots for wide feet, flex 100',
    'Warm waterproof ski jacket for her',
    'Skating cross-country skis for a beginner',
    'Snowboard for the park',
    'Helmet with a visor and MIPS',
    'Enduro e-bike under €5000',
    'Warm mittens for my daughter',
  ].join('|'), [
    'Sci da pista, sono un intermedio',
    'Scarponi comodi per piede largo, flex 100',
    'Giacca da sci calda e impermeabile per lei',
    'Sci da fondo skating per principiante',
    'Tavola da snowboard per il park',
    'Casco con visiera e MIPS',
    'E-bike da enduro sotto 5000 €',
    'Muffole calde per mia figlia',
  ].join('|')).split('|');
  const LOC = root.Ui.LOC;
  const low = s => s.toLocaleLowerCase(LOC);
  const CAT_WORD = k => low(C().categories.find(c => c.key === k).plural);
  // Quick replies are matched back when clicked, so they are defined once.
  const QR = { similar: T('Show similar', 'Mostra simili'), skip: T('Skip this question', 'Salta questa domanda'), now: T('Show results now', 'Mostra subito i risultati'), over: T('Start over', 'Ricomincia'), cheaper: T('Cheaper', 'Più economici'), narrow: T('Narrow: ', 'Restringi: ') };

  /* Answers here belong to the category being discussed (S.cat): budgets and must-haves told for skis stay with
     skis. Until a category is known only the shared ones (who, level) and store-wide ones apply. */
  /* ---------- Reading the shopper's words, in Italian or English (stands in for the LLM) ---------- */
  // Order matters: "scarponi da sci" are boots and "giacca da sci" is a jacket before "sci" means skis.
  const CAT_RX = [
    ['nordicboot', /scarpon[ei] da (sci di )?fondo|cross[- ]country boots?|nordic boots?|skating boots?|classic boots?/],
    ['sbgear', /attacc|binding|scarpon[ei] da snowboard|snowboard boots?/],
    ['skiboot', /scarpon[ei] da sci|ski boots?|\bscarpon[ei]\b|\bflex ?\d/],
    ['helmet', /\bcasco|\bcaschi|helmet/],
    ['goggle', /maschera|maschere|goggle|\blente|\blenti\b|\blens/],
    ['nordic', /sci (di|da) fondo|\bfondo\b|cross[- ]country|nordic|\bskating\b|skate ski/],
    ['snowboard', /snowboard|\btavola|splitboard/],
    ['jacket', /giacca|giacche|giubbott|piumin|jacket|parka|\bgilet|\bvest\b|guscio|\bshell\b/],
    ['pants', /pantalon|salopette|\bpants\b|trousers|\bbibs?\b/],
    ['midlayer', /maglion|felpa|\bpile\b|strato|base ?layer|mid ?layer|fleece|sweater|hoodie|sweatshirt/],
    ['gloves', /guant|muffol|glove|mitten/],
    ['hats', /berrett|cappell|passamontagna|beanie|\bhat\b|balaclava|pon ?pon|pompom|headband/],
    ['bags', /\bborsa|\bborse|zain|valigi|trolley|\bbags?\b|backpack|luggage|marsupi|sacca/],
    ['bike', /\bbici|biciclett|\bbikes?\b|e-?mtb|mountain bike|enduro|downhill/],
    ['shoes', /scarpe|scarpa|sneaker|doposci|apr[eè]s|trail running|trekking|hiking|stivalett|scarponcin|\bshoes?\b/],
    ['ski', /\bsci\b|\bskis?\b|sciare|carving|freeride|in pista|on[- ]piste|powder|neve fresca|fuori ?pista|off[- ]piste/],
  ];
  // The category's own question, read from the words: [key, [answer, pattern]...], first match wins.
  const KIND_RX = {
    terrain: [['powder', /neve fresca|powder|freeride|polvere/], ['beyond', /fuori ?pista|off[- ]piste|beyond the piste/], ['mix', /un po di tutto|ovunque|everything|a bit of everything|all[- ]mountain|polivalent/], ['piste', /in pista|\bpista|\bpiste|groomed|battut|carving/]],
    feel: [['carve', /carving|veloc|precis|\bfast|speed|sportiv/], ['explore', /esplor|explore|variet/], ['easy', /facil|tranquill|rilassat|\beasy|smooth|relax/]],
    last: [['lv', /piede stretto|pianta stretta|narrow|\blv\b/], ['hv', /piede largo|pianta larga|piedi larghi|wide f(oo|ee)t|\bhv\b/], ['mv', /\bmv\b|medium width/]],
    htype: [['visor', /visiera|visor/], ['race', /\bgara|\brace|\bfis\b|racing/]],
    gtype: [['lens', /\blente|\blenti\b|\blens/], ['goggle', /maschera|goggle/]],
    sbterrain: [['split', /splitboard|scialpinismo|\bsplit/], ['park', /\bpark|freestyle|\bjib|salti|jumps?\b/], ['powder', /neve fresca|powder|freeride/], ['allmtn', /all[- ]mountain|polivalent|ovunque|pista|piste/]],
    sbtype: [['bind', /attacc|binding/], ['boots', /scarpon|boots?\b/]],
    style: [['skate', /skating|\bskate|pattinat/], ['touring', /escursion|backcountry|touring|fuori traccia|off[- ]track/], ['classic', /classic|alternato/]],
    jtype: [['down', /piumin|piuma|\bdown\b|puffer/], ['shell', /guscio|hardshell|\bshell/], ['light', /softshell|leggera|lightweight|con cappuccio/], ['insulated', /imbottit|insulated|giacca da sci|ski jacket/]],
    ptype: [['bib', /salopette|\bbibs?\b/], ['soft', /softshell/], ['casual', /casual|chino|tempo libero|everyday|estiv|summer/], ['ski', /da sci|ski pants|\bski\b/]],
    mtype: [['base', /strato base|base ?layer|intimo|termic|thermal/], ['hood', /felpa|hoodie|sweatshirt/], ['knit', /maglion|sweater|knit|merino/], ['mid', /\bpile\b|fleece|mid ?layer|strato intermedio/]],
    activity: [['trail', /trail|corsa|running/], ['hike', /trekking|hiking|escursion|\bhike/], ['apres', /doposci|apr[eè]s|snow boots?/], ['boots', /1907|stivalett|scarponcin|\bboots?\b/], ['sneaker', /sneaker|città|\bcity|casual/]],
    btype: [['ebike', /e-?bike|elettric|e-?mtb|pedalata assistita|electric/], ['enduro', /enduro|downhill|discesa/], ['kids', /bambin|\bkids?\b|junior|figli|daughter|\bson\b/], ['trail', /\btrail|all[- ]mountain/]],
    hand: [['mitten', /muffol|mitten/], ['glove', /guant|glove/]],
    hat: [['balaclava', /passamontagna|balaclava|scaldacollo/], ['pompom', /pon ?pon|pompom|bobble/], ['other', /fascia|headband|cappellino|\bcap\b/], ['beanie', /berrett|beanie/]],
    bag: [['ski', /porta ?sci|porta ?scarpon|sacca|ski bag|boot bag/], ['travel', /trolley|viaggio|travel|valigi|duffle|luggage/], ['pack', /zain|backpack|marsupi|belt bag/]],
  };
  function read(raw) {
    const t = ' ' + low(raw).replace(/[’'`]/g, ' ').replace(/[,.!?;]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ') + ' ';
    const a = {}; let cat = null, amount = null;
    const has = rx => rx.test(t);
    for (const [k, rx] of CAT_RX) if (has(rx)) { cat = k; break; }

    // Who it is for: a child first ("per mia figlia" is a kid, not a woman), then women, then men.
    if (has(/bambin|bimb|figli|nipot|junior|\bjr\b|\bkids?\b|child|daughter|\bson\b/)) a.who = 'kids';
    else if (has(/donna|per lei|moglie|fidanzata|mia madre|mamma|sorella|women|woman|lady|for her|\bwife|girlfriend|\bmum\b|\bmom\b|sister/)) a.who = 'women';
    else if (has(/uomo|per lui|marito|fidanzato|mio padre|papà|fratello|\bmen\b|\bman\b|for him|husband|boyfriend|\bdad\b|brother/)) a.who = 'men';

    if (has(/principiant|prime volte|prima volta|imparare|sto imparando|inizio a|beginner|first time|learning|novice|starting out|new to/)) a.level = 'beg';
    else if (has(/espert|avanzat|agonist|\bgara|racing|\brace|expert|advanced|aggressiv/)) a.level = 'exp';
    else if (has(/intermedi|me la cavo|abbastanza bene|intermediate|most runs|confident/)) a.level = 'int';

    // "sotto 500 €", "max 300 euro", "€400", "under 600", "budget 250"
    const bm = t.match(/(\d{2,5}) ?(?:€|euro|eur)\b/) || t.match(/€ ?(\d{2,5})/) || t.match(/(?:sotto|meno di|massimo|max|fino a|entro|under|below|less than|up to|budget(?: di| of)?) ?€? ?(\d{2,5})/);
    if (bm) { amount = +bm[1]; if (amount < 10) amount = null; }
    if (has(/economic|poco prezzo|risparmi|conveniente|cheap|affordable|budget[- ]friendly|low cost/)) a.budget = 'eco';
    else if (has(/fascia media|mid[- ]range|qualità prezzo|value for money/)) a.budget = 'mid';
    else if (has(/il migliore|top di gamma|\bil top\b|premium|il massimo|the best|high[- ]end|top of the range/)) a.budget = 'top';

    const pr = [];
    if (has(/sconto|scontat|saldi|offert|promo|\bsale\b|discount|\bdeal/)) pr.push('deal');
    if (has(/\bnuov|novità|ultima collezione|new collection|latest|\bnew\b|fw26/)) pr.push('new');
    if (has(/recensioni|più vendut|apprezzat|best ?seller|top rated|well reviewed|popolar|popular/)) pr.push('rated');
    if (has(/moschino|\bmilan|\bjcc\b|edizione limitata|edizione speciale|limited|collab|woolmark|special edition/)) pr.push('collab');
    if (has(/facil|maneggevol|tollerant|\beasy|forgiving|giocos|playful/)) pr.push('handling');
    if (has(/stabil|presa di spigolo|tenuta|\bgrip|velocità|\bspeed|ghiaccio|neve dura|\bicy|hard snow/)) pr.push('grip');
    if (has(/versatil|polivalent|ovunque|tutta la montagna|ogni neve|all[- ]mountain|everywhere/)) pr.push('versatile');
    if (has(/comod|comfort|piede largo|pianta larga|wide f(oo|ee)t|calzata ampia/)) pr.push('comfort');
    if (has(/camminare|cammin|\bwalk/)) pr.push('walk');
    if (has(/\bmips|sicurezz|protezion|safety|protection|impacts?\b/)) pr.push('safety');
    if (has(/senza sciolina|no ?wax|waxless|\bskin\b|\bpelli/)) pr.push('nowax');
    if (has(/impermeabil|pioggia|bagnat|waterproof|\brain\b|\bdry\b/)) pr.push('waterproof');
    if (has(/\bcald|freddo|imbottit|\bwarm|\bcold\b|insulated|piuma|\bdown\b/)) pr.push('warm');
    if (has(/leggero|leggera|leggerezza|lightweight|\blight\b|packable|comprimibil/)) pr.push('light');
    if (has(/\bboa\b/)) pr.push('boa');
    if (has(/\bwide\b|piedi grandi|big feet/)) pr.push('wide');
    if (pr.length) a.priorities = [...new Set(pr)].sort().join(',');

    for (const [k, rules] of Object.entries(KIND_RX)) { const hit = rules.find(([, rx]) => has(rx)); if (hit) a[k] = hit[0]; }
    const fx = +(t.match(/flex ?(\d{2,3})/) || [])[1];
    if (fx) a.flex = fx <= 95 ? 'soft' : fx <= 115 ? 'mid' : 'stiff';
    else if (has(/morbid|\bsoft flex|soft boots?/)) a.flex = 'soft'; else if (has(/rigid|\bstiff/)) a.flex = 'stiff';

    // Words only one product family has decide the category; budgets and "warm" alone do not.
    if (!cat && (a.flex || a.last)) cat = 'skiboot';
    if (!cat && a.terrain) cat = 'ski';
    if (!cat && a.style) cat = 'nordic';
    return { a: clean(a, cat), cat, amount };
  }
  /* Keep only what the category can use; without a category keep the store-wide answers. */
  function clean(a, cat) {
    const keys = cat ? root.Match.keysFor(cat) : ['who', 'level', 'budget', 'priorities'];
    const out = {};
    for (const k in a) if (keys.includes(k)) out[k] = a[k];
    if (out.priorities && cat) { const pr = root.Match.relevant({ category: cat }, out.priorities.split(',')); if (pr.length) out.priorities = pr.join(','); else delete out.priorities; }
    return out;
  }
  const bandFor = (cat, amount) => { const R = C().RANGE[cat]; return amount <= R.t1 ? 'eco' : amount <= R.t2 ? 'mid' : 'any'; };

  /* ---------- Panel ---------- */
  let el, thread, S;
  const fresh = () => ({ cat: null, budget: null, asked: 0, skipped: [], current: null, told: false, said: [], n: null, pending: null });
  const MAX_Q = 4; // guided, but never an interrogation

  function build() {
    el = document.createElement('div');
    el.className = 'ak';
    el.hidden = true;
    el.innerHTML = `<div class="ak__backdrop" data-ak-close></div>
      <section class="ak__panel" role="dialog" aria-modal="true" aria-labelledby="ak-title">
        <header class="ak__head">${MARK}<div><b id="ak-title">${T('Ask Rossignol', 'Chiedi a Rossignol')}</b><small>${T('Poltio AI search', 'Ricerca AI di Poltio')}</small></div>
          <button type="button" class="ak__classic" data-ak-classic>${T('Classic search', 'Ricerca classica')}</button>
          <button type="button" class="icon-btn" data-ak-close aria-label="${T('Close', 'Chiudi')}">${root.Ui.ICON.close}</button></header>
        <div class="ak__understood" hidden><span>${T('Understood', 'Ho capito')}</span><div class="ak__chips"></div></div>
        <div class="ak__thread" aria-live="polite"><div class="ak__col"></div></div>
        <footer class="ak__foot"><div class="ak__qr"></div>
          <form class="ak__form" autocomplete="off"><label class="visually-hidden" for="ak-input">${T('Tell Rossignol what you are looking for', 'Scrivi a Rossignol cosa cerchi')}</label>
            <input id="ak-input" placeholder="${T('Add a detail… “under €500”, “for her”, “I’m a beginner”', 'Aggiungi un dettaglio… “sotto 500 €”, “per lei”, “sono principiante”')}"><button aria-label="${T('Send', 'Invia')}">${root.Ui.ICON.search}</button></form>
          <p class="ak__legal">${T('Suggestions are picked by AI from Rossignol products. Check the details before you buy. Poltio concept demo.', 'I suggerimenti sono scelti dall’AI tra i prodotti Rossignol. Verifica i dettagli prima dell’acquisto. Demo concettuale Poltio.')}</p></footer>
      </section>`;
    document.body.appendChild(el);
    thread = $('.ak__col', el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-ak-close]')) close();
      if (e.target.closest('[data-ak-classic]')) { close(); location.href = 'plp.html?cat=' + (S.cat || 'ski'); }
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

  const under = v => T(`under ${root.Ui.short(v)}`, `sotto ${root.Ui.short(v)}`);
  const label = (k, v) => k === 'budget' && typeof v === 'number' ? under(v)
    : String(v).split(',').map(x => (Q(k).answers.find(y => y.key === x) || {}).title).join(' + ');
  const lc = s => root.Ui.lc(s);

  function relevantKeys() { return S.cat ? root.Match.keysFor(S.cat) : ['who', 'level', 'budget', 'priorities']; }
  /* Only the must-haves this category can offer count here: a ski's "grip" is not shown on a beanie search. */
  const forCat = (k, v) => k === 'priorities' && S.cat ? root.Match.relevant({ category: S.cat }, String(v).split(',')).join(',') : v;
  function renderChips() {
    const a = State.getAnswers(S.cat || null);
    // A typed amount ("sotto 500 €") replaces the profile's budget band in the chips.
    const keys = relevantKeys().filter(k => a[k] && a[k] !== 'any' && forCat(k, a[k]) && !(k === 'budget' && S.budget));
    const list = [...(S.cat ? [{ k: 'cat', l: C().categories.find(c => c.key === S.cat).title }] : []), ...keys.map(k => ({ k, l: label(k, forCat(k, a[k])) })), ...(S.budget ? [{ k: 'budget$', l: label('budget', S.budget) }] : [])];
    const bar = $('.ak__understood', el);
    bar.hidden = !list.length;
    $('.ak__chips', el).innerHTML = list.map(c => c.k === 'cat' ? `<span class="ak__chip ak__chip--cat">${esc(c.l)}</span>` : `<button type="button" class="ak__chip" data-ak-chip="${c.k}" aria-label="${T('Remove', 'Rimuovi')}: ${esc(c.l)}">${esc(c.l)} <span aria-hidden="true">×</span></button>`).join('');
  }

  function removeChip(k) {
    if (k === 'budget$') { S.budget = null; State.clearAnswer('budget', S.cat || null); } else State.clearAnswer(k, S.cat || null);
    if (k === 'budget') S.budget = null;
    renderChips();
    queue(async () => { await bot(bb => say(bb, T('Removed. Here is what fits now.', 'Rimosso. Ecco cosa va bene adesso.'))); await results(); });
  }

  let chain = Promise.resolve();
  const queue = fn => { chain = chain.then(fn).catch(e => console.error(e)); return chain; };

  function greet() {
    if (S.cat) return queue(() => next()); // opened from a list page: start guiding right away
    queue(() => bot(async bb => {
      await say(bb, T('Tell me in your own words what you are looking for: who it is for, your level, where you ski or ride, your budget. I will pick from Rossignol products and tell you why.', 'Raccontami con parole tue cosa cerchi: per chi è, il tuo livello, dove scii, il tuo budget. Sceglierò tra i prodotti Rossignol e ti dirò perché.'));
      setQR(EXAMPLES.slice(0, 4));
    }));
  }

  /* Save what was read to the profile; a typed amount becomes this category's budget band. */
  function learn(r) {
    const learned = Object.entries(r.a).filter(([k]) => Q(k));
    learned.forEach(([k, v]) => { State.setAnswer(k, MULTI(k) ? [State.getAnswers(S.cat || null)[k], v].filter(Boolean).join(',') : v, 'search', S.cat || null); S.said.push(k); });
    return learned;
  }
  function applyAmount() {
    if (S.budget && S.cat && !S.said.includes('budget')) { State.setAnswer('budget', bandFor(S.cat, S.budget), 'search', S.cat || null); S.said.push('budget'); }
  }

  function handle(text) {
    queue(async () => {
      me(text);
      const lower = low(text.trim());
      // Quick replies are matched case-insensitively, so typing "ricomincia" works like clicking the button.
      const is = l => lower === low(l);
      const narrow = low(QR.narrow);
      const refine = lower.startsWith(narrow) && lower.slice(narrow.length).trim();
      const rq = refine && S.cat && missing().map(Q).find(x => x && x.short && low(x.short) === refine);
      if (rq) return nextFor(rq);
      if (is(QR.similar)) return results();
      if (is(QR.skip)) { if (S.current) S.skipped.push(S.current); return next(); }
      if (/^(ricomincia|nuova ricerca|start over|new search|reset)/.test(lower)) { S = fresh(); renderChips(); return bot(bb => say(bb, T('Starting over. What are you looking for?', 'Ricominciamo. Cosa cerchi?'))); }
      if (/^(mostra (subito )?i risultati|show results)/.test(lower)) return results();
      if (/più economic|meno car|cheaper|less expensive/.test(lower) && S.cat && !/\d/.test(lower)) { const top = topList(); S.budget = Math.max(10, Math.floor((top[0] ? top[0].price : 1000) - 1)); renderChips(); return results(); }
      const r = read(text);
      if (r.cat && r.cat !== S.cat) { S.cat = r.cat; S.asked = 0; S.skipped = []; S.told = false; }
      if (r.amount) { S.budget = r.amount; S.said = S.said.filter(k => k !== 'budget'); }
      if (!S.cat) S.pending = { ...(S.pending || {}), ...r.a };
      const learned = learn({ a: S.cat ? r.a : clean(r.a, null) });
      applyAmount();
      renderChips();

      if (!S.cat) {
        await bot(async bb => {
          await say(bb, learned.length || S.budget ? T(`Got it: ${[...learned.map(([k, v]) => lc(label(k, v))), ...(S.budget ? [under(S.budget)] : [])].join(', ')}. Which product are we looking for?`, `Ho capito: ${[...learned.map(([k, v]) => lc(label(k, v))), ...(S.budget ? [under(S.budget)] : [])].join(', ')}. Quale prodotto cerchiamo?`) : T('Happy to help. Which product are you looking for?', 'Volentieri. Quale prodotto cerchi?'));
          bb.append(catCard());
        });
        setQR([QR.over]);
        return;
      }
      const got = learned.filter(([k]) => k !== 'budget').map(([k, v]) => lc(label(k, v))).concat(r.amount ? [under(r.amount)] : []);
      if (got.length) await bot(bb => say(bb, T(`Got it: ${CAT_WORD(S.cat)}, ${got.join(', ')}.`, `Ho capito: ${CAT_WORD(S.cat)}, ${got.join(', ')}.`)));
      await next();
    });
  }

  function catCard() {
    const d = document.createElement('div'); d.className = 'ak__card';
    d.innerHTML = `<div class="ak__ans">${C().categories.map(c => `<button type="button" data-cat="${c.key}">${esc(c.plural)}</button>`).join('')}</div>`;
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      S.cat = b.dataset.cat;
      if (S.pending) { learn({ a: clean(S.pending, S.cat) }); S.pending = null; }
      applyAmount(); renderChips();
      queue(async () => { me(b.textContent); await next(); });
    });
    return d;
  }

  // The category's own questions first (they split the list most), then who / level, budget and must-haves.
  const asks = () => { const c = C().categories.find(x => x.key === S.cat); return [...c.questions, ...c.applies.filter(k => k === 'who' || k === 'level'), 'budget', 'priorities']; };
  const missing = () => { const a = State.getAnswers(S.cat || null); return asks().filter(k => !a[k] && !S.skipped.includes(k) && !(k === 'budget' && S.budget)); };
  const fitCount = () => { const a = State.getAnswers(S.cat || null); return topList().filter(p => root.Match.tier(p, a) === 'great').length; };
  // Only offer answers that mean something here: no powder for race skis, no visor for goggles.
  const answersFor = q => {
    if (q.key === 'priorities') return q.answers.filter(x => C().PRIORITY_FOR[S.cat].includes(x.key));
    if (q.key === 'budget') { const R = C().RANGE[S.cat]; const hint = { eco: T(`up to ${root.Ui.short(R.t1)}`, `fino a ${root.Ui.short(R.t1)}`), mid: T(`up to ${root.Ui.short(R.t2)}`, `fino a ${root.Ui.short(R.t2)}`), top: T(`over ${root.Ui.short(R.t2)}`, `oltre ${root.Ui.short(R.t2)}`) }; return q.answers.map(x => ({ ...x, title: hint[x.key] ? `${x.title} (${hint[x.key]})` : x.title })); }
    if (q.scope === 'store') return q.answers;
    const pool = C().products.filter(p => p.category === S.cat);
    return q.answers.filter(x => pool.some(p => (p.tags[q.key] || []).includes(x.key)));
  };

  /* Guided: walk the shopper through what's still unknown for this category (up to MAX_Q),
     one question at a time, showing how the shortlist narrows. Profile answers are never re-asked. */
  async function next() {
    const gap = missing().filter(k => answersFor(Q(k)).length > 1);
    if (!gap.length || S.asked >= MAX_Q) { S.current = null; return results(); }
    const q = Q(gap[0]);
    const total = Math.min(S.asked + gap.length, MAX_Q);
    S.asked++; S.current = q.key;
    const a = State.getAnswers(S.cat || null);
    const fromProfile = !S.told && root.Match.keysFor(S.cat).filter(k => a[k] && a[k] !== 'any' && forCat(k, a[k]) && !S.said.includes(k)).map(k => lc(label(k, forCat(k, a[k]))));
    S.told = true;
    const n = fitCount(), all = topList().length, prev = S.n; S.n = n;
    await bot(async bb => {
      if (fromProfile && fromProfile.length) await say(bb, T(`From your profile I know: ${fromProfile.join(', ')}. I won’t ask again.`, `Dal tuo profilo so già: ${fromProfile.join(', ')}. Non te lo chiederò di nuovo.`));
      const lead = S.asked === 1 ? (n ? T(`${n} of ${all} products already fit.`, `${n} prodotti su ${all} sono già adatti.`) : T(`I’ll choose from ${all} products.`, `Sceglierò tra ${all} prodotti.`)) + ' ' + (total > 1 ? T(`${total} quick questions to narrow it down:`, `${total} domande veloci per restringere la scelta:`) : T('One quick question to narrow it down:', 'Una domanda veloce per restringere la scelta:'))
        : n && n < prev ? T(`Down to ${n}. Next:`, `Scesi a ${n}. Prossima:`) : T('OK. Next:', 'Bene. Prossima:');
      await say(bb, lead);
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<div class="ak__prog"><span>${T('Question', 'Domanda')} ${S.asked} / ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i < S.asked ? ' class="on"' : ''}></i>`).join('')}</span></div>
        <b>${esc(q.title)}</b>${q.multi ? `<small class="ak__multi">${T('Pick as many as you like, then press Done', 'Scegline quante vuoi, poi premi Fatto')}</small>` : ''}<div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}"${q.multi ? ' aria-pressed="false"' : ''}>${esc(x.title)}</button>`).join('')}${q.multi ? `<button type="button" class="ak__done" data-done>${T('Done', 'Fatto')}</button>` : ''}</div><small>${T('or type your answer below', 'oppure scrivi la risposta qui sotto')}</small>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'), done = e.target.closest('[data-done]');
        if (q.multi && b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); return; }
        if (!b && !done) return;
        const picked = q.multi ? [...d.querySelectorAll('[data-v][aria-pressed="true"]')] : [b];
        d.querySelectorAll('button').forEach(x => x.disabled = true);
        if (picked.length) { State.setAnswer(q.key, picked.map(x => x.dataset.v).join(','), 'search', S.cat || null); S.said.push(q.key); } else S.skipped.push(q.key);
        renderChips();
        queue(async () => { me(picked.length ? picked.map(x => x.textContent.trim()).join(', ') : T('None', 'Nessuna')); await next(); });
      });
      bb.append(d);
    });
    setQR([QR.skip, QR.now, QR.over]);
  }

  function topList() {
    const a = State.getAnswers(S.cat || null);
    let pool = Profile.visibleIn(S.cat).products;
    if (!pool.length) pool = C().products.filter(p => p.category === S.cat);
    if (S.budget) { const fit = pool.filter(p => p.price <= S.budget); if (fit.length) pool = fit; }
    return root.Match.rank(pool, a, S.cat);
  }

  function whyText(p) {
    const a = State.getAnswers(S.cat || null);
    const ok = root.Match.reasons(p, a).filter(r => r.ok && r.key !== 'budget').map(r => lc(r.label));
    if (S.budget && p.price <= S.budget) ok.push(T(`within your ${root.Ui.short(S.budget)} budget`, `nel tuo budget di ${root.Ui.short(S.budget)}`));
    else if (a.budget && a.budget !== 'any' && root.Match.fits(p, 'budget', a.budget)) ok.push(T('within your budget', 'nel tuo budget'));
    return ok.length ? T('Fits: ', 'Adatto: ') + ok.slice(0, 5).join(', ') + '.' : p.facts.slice(0, 3).join(' · ');
  }

  function rows(list) {
    const d = document.createElement('div'); d.className = 'ak__prods';
    d.innerHTML = list.map((p, i) => `<a class="ak__pr" href="pdp.html?id=${encodeURIComponent(p.id)}">
        <span class="ak__img">${root.Ui.art(p)}<span class="ak__rank">${i + 1}</span></span>
        <span class="ak__name">${esc(p.name)}</span>
        <span class="ak__why">${esc(whyText(p))}</span>
        <span class="ak__price">${p.was ? `<s>${price(p.was)}</s> ` : ''}${price(p.price)}</span></a>`).join('');
    return d;
  }

  async function results() {
    if (!S.cat) return;
    const list = topList();
    const a = State.getAnswers(S.cat || null);
    const keys = root.Match.keysFor(S.cat).filter(k => a[k]);
    const preset = new URLSearchParams({ cat: S.cat, ...Object.fromEntries(keys.map(k => [k, a[k]])) });
    await bot(async bb => {
      await say(bb, list.length ? T(`My top ${Math.min(3, list.length)} of ${list.length} ${CAT_WORD(S.cat)}${S.budget ? ' (' + under(S.budget) + ')' : ''}:`, `I miei primi ${Math.min(3, list.length)} consigli su ${list.length} prodotti (${CAT_WORD(S.cat)}${S.budget ? ', ' + under(S.budget) : ''}):`) : T('Nothing meets everything; here are the closest:', 'Nessuno soddisfa tutto; ecco i più vicini:'));
      bb.append(rows(list.slice(0, 3)));
      const more = document.createElement('a'); more.className = 'ak__all'; more.href = 'plp.html?' + preset;
      more.textContent = T(`All ${CAT_WORD(S.cat)}, sorted for you`, `Tutti: ${CAT_WORD(S.cat)}, ordinati per te`);
      bb.append(more);
    });
    const gap = missing().map(Q).filter(q => answersFor(q).length > 1);
    setQR([gap[0] ? QR.narrow + low(gap[0].short) : QR.cheaper, QR.cheaper, QR.over].filter((v, i, arr) => arr.indexOf(v) === i));
  }

  async function nextFor(q) {
    await bot(async bb => {
      const d = document.createElement('div'); d.className = 'ak__card';
      d.innerHTML = `<b>${esc(q.title)}</b><div class="ak__ans">${answersFor(q).map(x => `<button type="button" data-v="${x.key}">${esc(x.title)}</button>`).join('')}</div>`;
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        d.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
        State.setAnswer(q.key, MULTI(q.key) ? [State.getAnswers(S.cat || null)[q.key], b.dataset.v].filter(Boolean).join(',') : b.dataset.v, 'search', S.cat || null); S.said.push(q.key); renderChips();
        queue(async () => { me(b.textContent.trim()); await results(); });
      });
      bb.append(d);
    });
  }

  root.AskRos = { open, read };
})(window);
