/* Poltio Echo: a personal verdict on this appliance, written from the shopper's answers.
   In the demo the "LLM" text is templated and streamed in. */
(function (root) {
  const T = root.T;
  const esc = s => root.Ui.esc(s);
  const HIDE_KEY = 'elx.echoHidden';
  const VERDICT = { great: ['ok', T('Great fit for you', 'Perfetta per te')], good: ['warn', T('Fits, with one trade-off', 'Va bene, con un compromesso')], other: ['bad', T('Probably not for you', 'Probabilmente non fa per te')] };
  const AND = T(' and ', ' e ');
  const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + AND + arr[arr.length - 1];
  const Q = k => root.CATALOG.questions.find(x => x.key === k);
  const title = (key, value) => ((Q(key) || { answers: [] }).answers.find(x => x.key === value) || { title: value }).title;
  const lc = s => root.Ui.lc(s);
  const has = (p, f) => p.spec.feat.includes(f);
  const capTxt = p => root.Ui.cap(p) || T('Its size', 'La sua capacità');

  function hidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return false; } }
  function setHidden(v) { try { v ? sessionStorage.setItem(HIDE_KEY, '1') : sessionStorage.removeItem(HIDE_KEY); } catch (e) {} }

  const WHO = { 1: T('one or two people', 'una o due persone'), 3: T('a family of three or four', 'una famiglia di tre o quattro persone'), 5: T('five or more', 'cinque o più persone') };
  const HOUSE = T('Household', 'Famiglia');
  const BUDGET = T('Budget', 'Budget');
  function houseRow(p, h) {
    const ok = p.tags.household.includes(h);
    if (ok) return ['ok', HOUSE, T(`${capTxt(p)} is the right size for ${WHO[h]}`, `${capTxt(p)}: la misura giusta per ${WHO[h]}`)];
    const small = Math.max(0, ...p.tags.household.map(Number)) < +h;
    return ['bad', HOUSE, T(`${capTxt(p)} is ${small ? 'tight' : 'more than you need'} for ${WHO[h]}`, `${capTxt(p)}: ${small ? 'troppo poco' : 'più del necessario'} per ${WHO[h]}`)];
  }
  // What each must-have means on this appliance, met or not.
  const PR = {
    energy: [p => T(`Energy class ${p.spec.energy}: among the most efficient of its kind`, `Classe energetica ${p.spec.energy}: tra le più efficienti della categoria`), p => p.spec.energy ? T(`Energy class ${p.spec.energy}: there are more efficient ones`, `Classe energetica ${p.spec.energy}: ce ne sono di più efficienti`) : T('No energy class listed', 'Classe energetica non indicata')],
    steam: [() => T('Steam relaxes creases: less ironing', 'Il vapore distende le pieghe: meno stiro'), () => T('No steam programme', 'Nessun programma a vapore')],
    care: [p => has(p, 'ultra') ? T('UltraCare pre-mixes detergent for delicates', 'UltraCare premiscela il detersivo per i delicati') : T(`${p.series} series: extra care for wool and delicates`, `Serie ${p.series}: cura extra per lana e delicati`), () => T('Standard care for delicates', 'Cura standard dei delicati')],
    hygiene: [() => T('Hygiene / anti-allergy programme', 'Programma Hygiene / Anti Allergie'), () => T('No hygiene programme listed', 'Nessun programma igienizzante indicato')],
    dose: [() => T('Doses detergent for you', 'Dosa il detersivo al posto tuo'), () => T('Manual detergent dosing', 'Dosaggio manuale del detersivo')],
    smart: [() => T('Wi-Fi: control it from the Electrolux app', 'Wi-Fi: la controlli dall’app Electrolux'), () => T('No Wi-Fi', 'Senza Wi-Fi')],
    quiet: [p => T(`Just ${p.spec.db} dB(A): very quiet`, `Solo ${p.spec.db} dB(A): molto silenziosa`), p => p.spec.db ? T(`${p.spec.db} dB(A): there are quieter ones`, `${p.spec.db} dB(A): ce ne sono di più silenziose`) : T('Noise not listed', 'Rumorosità non indicata')],
    nofrost: [() => T('Total No Frost: never needs defrosting', 'Total No Frost: niente sbrinamento'), p => has(p, 'lowfrost') ? T('LowFrost: defrost it now and then', 'LowFrost: va sbrinato ogni tanto') : T('Not listed as No Frost', 'Non indicato come No Frost')],
  };

  /* Check rows [state, label, value]: household, budget, each must-have. */
  function checks(p, a) {
    const M = root.Match, rows = [];
    if (a.household) rows.push(houseRow(p, a.household));
    if (a.budget) {
      const ok = M.fits(p, 'budget', a.budget);
      const cap = root.CATALOG.BUDGET[a.budget];
      rows.push([ok ? 'ok' : 'bad', BUDGET, a.budget === 'any' ? T('No set budget', 'Nessun limite') : ok ? T(`Inside your ${root.Ui.short(cap)} budget`, `Nel tuo budget di ${root.Ui.short(cap)}`) : T(`${root.Ui.short(p.price - cap)} over your budget`, `${root.Ui.short(p.price - cap)} oltre il tuo budget`)]);
    }
    for (const v of M.relevant(p, M.values(a, 'priorities'))) {
      const ok = p.tags.priorities.includes(v);
      rows.push([ok ? 'ok' : 'bad', title('priorities', v), PR[v][ok ? 0 : 1](p)]);
    }
    return rows;
  }

  /* Verdict label plus a plain sentence naming what matched and what didn't. */
  function verdict(p, a) {
    const rows = checks(p, a);
    // An appliance that misses the household size or the budget never "fits with a trade-off".
    const hard = rows.some(r => r[0] === 'bad' && (r[1] === BUDGET || r[1] === HOUSE));
    const ok = rows.filter(r => r[0] === 'ok').map(r => lc(r[2]));
    const bad = rows.filter(r => r[0] === 'bad').map(r => lc(r[2]));
    // Tier from Echo's own rows, so the sentence always matches the ticks and crosses shown.
    const tier = hard || bad.length > 1 || !ok.length ? 'other' : bad.length ? 'good' : 'great';
    const [cls, label] = VERDICT[tier];
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const text = tier === 'great' ? T(`This one is made for you. It ticks everything you told us: ${list(ok)}.`, `È fatta per te. Soddisfa tutto quello che ci hai detto: ${list(ok)}.`)
      : tier === 'good' ? T(`It fits, with one trade-off. ${cap(list(ok))}, but: ${bad[0]}.`, `Va bene, con un compromesso. ${cap(list(ok))}, però: ${bad[0]}.`)
      : T(`This model probably isn’t for you: ${list(bad.slice(0, 2))}.`, `Questo modello probabilmente non fa per te: ${list(bad.slice(0, 2))}.`);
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

  /* render(container, product, answers) */
  function render(el, p, a) {
    if (hidden()) {
      el.innerHTML = `<button class="link-btn echo-restore" type="button">${T('Show Echo’s verdict', 'Mostra il giudizio di Echo')}</button>`;
      el.querySelector('button').addEventListener('click', () => { setHidden(false); render(el, p, a); });
      return;
    }
    const keys = ['household', 'budget', 'priorities'];
    if (!keys.some(k => a[k])) {
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}</div>
        <div class="echo__bd"><p class="echo__msg">${T('Is this the right size for your home? Answer one question and Echo will tell you.', 'È della misura giusta per casa tua? Rispondi a una domanda e Echo te lo dirà.')}</p><div data-echo-q></div></div></div>`;
      const q = Q('household');
      root.Question.render(el.querySelector('[data-echo-q]'), q, null, v => root.State.setAnswer(q.key, v, 'pdp'), { variant: 'inline' });
      return;
    }
    const v = verdict(p, a);
    const top = root.Profile.bestVisible(a, p.category, root.State.getShowAll()); // never suggest a hidden product
    const alt = top && top.id !== p.id && root.Match.score(top, a) > root.Match.score(p, a) ? top : null;
    const icon = { ok: '✓', bad: '✕', warn: '!' };
    const aria = { ok: T('Fits', 'Adatta'), bad: T('Doesn’t fit', 'Non adatta'), warn: T('Check', 'Verifica') };
    el.innerHTML = `<div class="echo">
      <div class="echo__hd">${MARK}<span class="verdict v-${v.cls}">${v.label}</span></div>
      <div class="echo__bd">
        <p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${checks(p, a).map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${aria[c[0]]}">${icon[c[0]]}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.art(alt)}</span><span class="echo__alt-tx"><small>${T('Our pick for you', 'Il nostro consiglio per te')}</small><b>${esc(alt.name)}</b><span>${root.Ui.price(alt.price)}, ${root.Match.tier(alt, a) === 'great' ? T('ticks everything', 'soddisfa tutto') : T('a closer fit', 'più adatta a te')}</span></span><span class="echo__alt-go">${T('See it →', 'Vedi →')}</span></a>` : ''}
      </div>
      <div class="echo__ft"><button class="link-btn" type="button" data-open="profile">${T('Edit my answers', 'Modifica le mie risposte')}</button><button class="link-btn muted" type="button" data-hide>${T('Hide for this visit', 'Nascondi per questa visita')}</button></div>
    </div>`;
    const [first, ...rest] = v.text.split(/(?<=[.:]) /);
    stream(el.querySelector('[data-msg]'), `<strong>${esc(first)}</strong> ${esc(rest.join(' '))}${alt && v.tier !== 'great' ? T(' Our pick below is a closer fit.', ' Il nostro consiglio qui sotto è più adatto.') : ''}`);
    el.querySelector('[data-hide]').addEventListener('click', () => { setHidden(true); render(el, p, a); });
  }

  const Echo = { render, checks, verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = Echo;
  else root.Echo = Echo;
})(typeof window !== 'undefined' ? window : globalThis);
