/* Poltio Echo: a personal verdict on this product, written from the shopper's answers.
   In the demo the "LLM" text is templated and streamed in. */
(function (root) {
  const esc = s => root.Ui.esc(s);
  const HIDE_KEY = 'ros.echoHidden';
  const VERDICT = { great: ['ok', T('Perfect for you', 'Perfetto per te')], good: ['warn', T('A good fit, with one gap', 'Adatto, con una mancanza')], other: ['bad', T('Probably not for you', 'Probabilmente non fa per te')] };
  const AND = T(' and ', ' e ');
  const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + AND + arr[arr.length - 1];
  const Q = k => root.CATALOG.questions.find(x => x.key === k);
  const title = (key, value) => ((Q(key) || { answers: [] }).answers.find(x => x.key === value) || { title: value }).title;
  const lc = s => root.Ui.lc(s);
  const cap = s => s.charAt(0).toLocaleUpperCase(root.Ui.LOC) + s.slice(1);

  function hidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return false; } }
  function setHidden(v) { try { v ? sessionStorage.setItem(HIDE_KEY, '1') : sessionStorage.removeItem(HIDE_KEY); } catch (e) {} }

  const WHOM = { men: T('men', 'uomo'), women: T('women', 'donna'), kids: T('kids', 'bambini') };
  const MODEL = { men: 'men’s', women: 'women’s', kids: 'kids’' };
  const LVL = { beg: T('beginners', 'principianti'), int: T('intermediate skiers', 'sciatori intermedi'), exp: T('advanced and expert skiers', 'sciatori avanzati ed esperti') };
  const WHO_L = T('For', 'Per'), LEVEL_L = T('Level', 'Livello'), BUDGET = 'Budget';
  function whoRow(p, w) {
    const have = p.tags.who || [];
    if (have.includes(w)) return ['ok', WHO_L, have.length > 1 && w !== 'kids' ? T(`Unisex model, fits ${WHOM[w]}`, `Modello unisex, adatto anche a ${WHOM[w]}`) : T(`Made for ${WHOM[w]}`, `Pensato per ${WHOM[w]}`)];
    return ['bad', WHO_L, T(`This is a ${have.map(x => MODEL[x]).join(' / ')} model`, `È un modello ${have.map(x => WHOM[x]).join(' / ')}`)];
  }
  function levelRow(p, l) {
    const have = p.tags.level || [];
    const span = have.map(x => root.CATALOG.LEVEL_WORD[x]).join(' – ');
    if (have.includes(l)) return ['ok', LEVEL_L, T(`${span}: right for ${LVL[l]}`, `${span}: giusto per ${LVL[l]}`)];
    const order = ['beg', 'int', 'exp'];
    const hard = order.indexOf(have[0]) > order.indexOf(l);
    return ['bad', LEVEL_L, hard ? T(`${span}: demanding for ${LVL[l]}`, `${span}: impegnativo per ${LVL[l]}`) : T(`${span}: you may outgrow it`, `${span}: rischi di superarlo presto`)];
  }
  function budgetRow(p, b) {
    const R = root.CATALOG.RANGE[p.category];
    const ok = root.Match.fits(p, 'budget', b);
    const S = root.Ui.short;
    if (b === 'eco') return ok ? ['ok', BUDGET, T(`Under ${S(R.t1)}, the affordable range`, `Sotto ${S(R.t1)}, fascia contenuta`)] : ['bad', BUDGET, T(`${S(p.price - R.t1)} above the affordable range`, `${S(p.price - R.t1)} sopra la fascia contenuta`)];
    if (b === 'mid') return ok ? ['ok', BUDGET, T(`Under ${S(R.t2)}, mid range`, `Sotto ${S(R.t2)}, fascia media`)] : ['bad', BUDGET, T(`${S(p.price - R.t2)} above the mid range`, `${S(p.price - R.t2)} sopra la fascia media`)];
    return ok ? ['ok', BUDGET, T('Top of its range', 'Top di gamma della sua categoria')] : ['bad', BUDGET, T('Not top of the range: there are more ambitious models', 'Non è un top di gamma: ci sono modelli più ambiziosi')];
  }
  // What each must-have means on this product, met or not.
  const PR = {
    deal: [p => T(`-${root.Ui.off(p)}%: you save ${root.Ui.short(p.was - p.price)}`, `-${root.Ui.off(p)}%: risparmi ${root.Ui.short(p.was - p.price)}`), () => T('Not on sale right now', 'Al momento non è in promozione')],
    new: [() => T('From the new FW26/27 collection', 'Della nuova collezione FW26/27'), () => T('From an earlier collection', 'Di una collezione precedente')],
    rated: [p => T(`${p.rating.toFixed(1)} out of 5 from ${p.reviews} reviews`, `${p.rating.toFixed(1)} su 5 da ${p.reviews} recensioni`), p => p.reviews ? T(`${p.rating.toFixed(1)} out of 5: others score higher`, `${p.rating.toFixed(1)} su 5: altri hanno voti migliori`) : T('Not enough reviews yet', 'Non ha ancora abbastanza recensioni')],
    collab: [p => p.badges[0] && /X /.test(p.badges[0]) ? p.badges[0] : T('A special or limited edition', 'Un’edizione speciale o limitata'), () => T('Not a special edition', 'Non è un’edizione speciale')],
    handling: [() => T('Forgiving, turns with little effort', 'Tollerante, curva senza fatica'), () => T('Asks for technique and energy', 'Richiede tecnica ed energia')],
    grip: [() => T('Strong edge grip and stability at speed', 'Ottima presa di spigolo e stabilità in velocità'), () => T('Built for ease more than grip on hard snow', 'Pensato più per la facilità che per la tenuta sul duro')],
    versatile: [() => T('At home on piste and off it', 'A suo agio in pista e fuori'), () => T('A specialist: best on one kind of terrain', 'Uno specialista: rende al meglio su un solo terreno')],
    comfort: [() => T('Roomy, comfortable fit', 'Calzata comoda e accogliente'), () => T('Precise, snug performance fit', 'Calzata precisa e avvolgente, da performance')],
    walk: [() => T('Walk mode for hiking and walking', 'Modalità camminata per risalite e spostamenti'), () => T('No walk mode', 'Senza modalità camminata')],
    boa: [() => T('BOA dial closure', 'Chiusura con rotella BOA'), () => T('Buckles or laces, no BOA', 'Ganci o lacci, senza BOA')],
    safety: [() => T('Extra protection (MIPS / Impacts)', 'Protezione extra (MIPS / Impacts)'), () => T('Standard protection, no MIPS', 'Protezione standard, senza MIPS')],
    nowax: [() => T('No waxing needed for grip', 'Niente sciolina di tenuta'), () => T('Needs grip wax (or is a skating ski)', 'Richiede sciolina di tenuta (o è da skating)')],
    waterproof: [() => T('Waterproof and breathable', 'Impermeabile e traspirante'), () => T('Not a waterproof piece', 'Non è un capo impermeabile')],
    warm: [() => T('Insulated, keeps you warm', 'Imbottito, tiene caldo'), () => T('Light warmth: layer up on cold days', 'Calore leggero: aggiungi strati nei giorni freddi')],
    light: [() => T('Light and packable', 'Leggero e comprimibile'), () => T('Built for warmth more than weight', 'Pensato più per il calore che per il peso')],
    wide: [() => T('Wide version for bigger boots', 'Versione wide per scarponi grandi'), () => T('Regular width', 'Larghezza standard')],
  };

  /* Check rows [state, label, value]: who it is for, level, budget, each must-have, then the category's own answers. */
  function checks(p, a) {
    const M = root.Match, rows = [];
    a = M.forCat(a, p.category); // only what was said for this kind of product (plus who and level)
    const keys = M.keysFor(p.category);
    if (keys.includes('who') && a.who && (p.tags.who || []).length) rows.push(whoRow(p, a.who));
    if (keys.includes('level') && a.level && (p.tags.level || []).length) rows.push(levelRow(p, a.level));
    if (a.budget && a.budget !== 'any') rows.push(budgetRow(p, a.budget));
    for (const v of M.relevant(p, M.values(a, 'priorities'))) {
      const ok = p.tags.priorities.includes(v);
      rows.push([ok ? 'ok' : 'bad', title('priorities', v), PR[v][ok ? 0 : 1](p)]);
    }
    for (const k of keys.filter(k => !['who', 'level', 'budget', 'priorities'].includes(k) && a[k])) {
      const ok = M.fits(p, k, a[k]);
      const have = (p.tags[k] || []).map(v => title(k, v));
      if (!have.length) continue;
      rows.push([ok ? 'ok' : 'bad', Q(k).short, ok ? title(k, a[k]) : T(`You asked for ${lc(title(k, a[k]))}; this one is ${lc(have.join(' / '))}`, `Hai chiesto ${lc(title(k, a[k]))}; questo è ${lc(have.join(' / '))}`)]);
    }
    return rows;
  }

  /* Verdict label plus a plain sentence naming what matched and what didn't. */
  function verdict(p, a) {
    a = root.Match.forCat(a, p.category);
    const rows = checks(p, a);
    // A product for someone else, for another level or over budget never "fits with a trade-off".
    const hard = rows.some(r => r[0] === 'bad' && [BUDGET, WHO_L, LEVEL_L].includes(r[1]));
    const ok = rows.filter(r => r[0] === 'ok').map(r => lc(r[2]));
    const bad = rows.filter(r => r[0] === 'bad').map(r => lc(r[2]));
    const tier = hard || bad.length > 1 || !ok.length ? 'other' : bad.length ? 'good' : 'great';
    const [cls, label] = VERDICT[tier];
    const text = tier === 'great' ? T(`This one is perfect for you. It meets everything you told us: ${list(ok)}.`, `Questo è perfetto per te. Soddisfa tutto ciò che ci hai detto: ${list(ok)}.`)
      : tier === 'good' ? T(`A good fit, with one gap. ${cap(list(ok))}; however: ${bad[0]}.`, `Adatto a te, con una mancanza. ${cap(list(ok))}; però: ${bad[0]}.`)
      : T(`This model is probably not for you: ${list(bad.slice(0, 2))}.`, `Questo modello probabilmente non fa per te: ${list(bad.slice(0, 2))}.`);
    return { tier, cls, label, text };
  }

  let timer;
  function stream(el, html) {
    clearInterval(timer);
    const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.innerHTML = html; return; }
    const plain = html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    let i = 0;
    el.classList.add('typing');
    timer = setInterval(() => {
      i += 3;
      if (i >= plain.length) { clearInterval(timer); el.innerHTML = html; el.classList.remove('typing'); return; }
      el.textContent = plain.slice(0, i);
    }, 16);
  }

  const MARK = '<span class="echo-mark"><span class="echo-dot" aria-hidden="true"></span>Echo <small>by Poltio</small></span>';

  /* This category's questions still open: its kind questions, then who / level if they matter, budget, must-haves. */
  function open(p, a) {
    const keys = root.Match.keysFor(p.category);
    const own = root.Profile.catQuestions(p.category);
    const order = [...own.filter(q => !['budget', 'priorities'].includes(q.key)), ...['who', 'level'].filter(k => keys.includes(k)).map(Q), ...own.filter(q => ['budget', 'priorities'].includes(q.key))];
    return { own, missing: order.filter(q => !a[q.key]) };
  }
  // Answers go to this product's category: a budget given here is a ski budget, not a jacket one.
  const ask = (slot, p, q) => root.Question.render(slot, q, null, v => v && root.State.setAnswer(q.key, v, 'pdp', p.category), { variant: 'inline' });

  /* render(container, product, answers) */
  function render(el, p, a) {
    a = root.Match.forCat(a, p.category);
    if (hidden()) {
      el.innerHTML = `<button class="link-btn echo-restore" type="button">${T('Show Echo’s verdict', 'Mostra il parere di Echo')}</button>`;
      el.querySelector('button').addEventListener('click', () => { setHidden(false); render(el, p, a); });
      return;
    }
    const c = root.CATALOG.categories.find(x => x.key === p.category);
    const { own, missing } = open(p, a);
    // A new kind of product starts a new profile: no verdict until the shopper said something about this category.
    if (!own.some(q => a[q.key]) && missing.length) {
      const known = ['who', 'level'].filter(k => a[k] && root.Match.keysFor(p.category).includes(k)).map(k => lc(title(k, a[k])));
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}<span class="verdict v-warn">${T(`${missing.length} quick questions`, `${missing.length} domande veloci`)}</span></div>
        <div class="echo__bd"><p class="echo__msg"><strong>${T(`We don’t know you for ${esc(c.plural.toLocaleLowerCase('en'))} yet.`, `Non ti conosciamo ancora per ${esc(c.plural.toLocaleLowerCase('it'))}.`)}</strong> ${T('Answer a few quick questions and Echo will tell you whether this product suits you.', 'Rispondi a poche domande veloci ed Echo ti dirà se questo prodotto fa per te.')}${known.length ? ' ' + esc(T(`We remember: ${list(known)}.`, `Ricordiamo: ${list(known)}.`)) : ''}</p><div data-echo-q></div></div></div>`;
      ask(el.querySelector('[data-echo-q]'), p, missing[0]);
      return;
    }
    const v = verdict(p, a);
    const top = root.Profile.bestVisible(a, p.category);
    const alt = top && top.id !== p.id && root.Match.score(top, a) > root.Match.score(p, a) ? top : null;
    const icon = { ok: '✓', bad: '✕', warn: '!' };
    const aria = { ok: T('Fits', 'Adatto'), bad: T('Does not fit', 'Non adatto'), warn: T('Check', 'Da verificare') };
    el.innerHTML = `<div class="echo">
      <div class="echo__hd">${MARK}<span class="verdict v-${v.cls}">${v.label}</span></div>
      <div class="echo__bd">
        <p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${checks(p, a).map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${aria[c[0]]}">${icon[c[0]]}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${missing.length ? `<div class="echo__more"><p>${T('One more question, for a sharper verdict', 'Ancora una domanda, per un parere più preciso')}</p><div data-echo-q></div></div>` : ''}
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.art(alt)}</span><span class="echo__alt-tx"><small>${T('Our pick for you', 'Il nostro consiglio per te')}</small><b>${esc(alt.name)}</b><span>${root.Ui.price(alt.price)}, ${root.Match.tier(alt, a) === 'great' ? T('meets everything', 'soddisfa tutto') : T('a better fit for you', 'più adatto a te')}</span></span><span class="echo__alt-go">${T('View', 'Vedi')} →</span></a>` : ''}
      </div>
      <div class="echo__ft"><button class="link-btn" type="button" data-open="profile">${T('Edit my answers', 'Modifica le mie risposte')}</button><button class="link-btn muted" type="button" data-hide>${T('Hide for this visit', 'Nascondi per questa visita')}</button></div>
    </div>`;
    if (missing.length) ask(el.querySelector('[data-echo-q]'), p, missing[0]);
    const [first, ...rest] = v.text.split(/(?<=[.:;]) /);
    stream(el.querySelector('[data-msg]'), `<strong>${esc(first)}</strong> ${esc(rest.join(' '))}${alt && v.tier !== 'great' ? T(' Our pick below suits you better.', ' Il nostro consiglio qui sotto è più adatto a te.') : ''}`);
    el.querySelector('[data-hide]').addEventListener('click', () => { setHidden(true); render(el, p, a); });
  }

  const Echo = { render, checks, verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = Echo;
  else root.Echo = Echo;
})(typeof window !== 'undefined' ? window : globalThis);
