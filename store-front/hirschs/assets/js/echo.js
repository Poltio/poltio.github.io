/* Poltio Echo: a personal verdict on this appliance, written from the shopper's answers.
   In the demo the "LLM" text is templated and streamed in. */
(function (root) {
  const esc = s => root.Ui.esc(s);
  const HIDE_KEY = 'hz.echoHidden';
  const VERDICT = { great: ['ok', 'Great fit for you'], good: ['warn', 'Fits, with one trade-off'], other: ['bad', 'Probably not for you'] };
  const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
  const Q = k => root.CATALOG.questions.find(x => x.key === k);
  const title = (key, value) => ((Q(key) || { answers: [] }).answers.find(x => x.key === value) || { title: value }).title;
  const lc = s => root.Ui.lc(s);
  const has = (p, f) => p.spec.feat.includes(f);
  const capTxt = p => root.Ui.cap(p) || 'Its size';

  function hidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return false; } }
  function setHidden(v) { try { v ? sessionStorage.setItem(HIDE_KEY, '1') : sessionStorage.removeItem(HIDE_KEY); } catch (e) {} }

  const WHO = { 1: 'one or two people', 3: 'a family of three or four', 5: 'five or more' };
  function houseRow(p, h) {
    if (p.type === 'bar') return ['ok', 'Household', 'An extra fridge for drinks, works for any household'];
    const ok = p.tags.household.includes(h);
    if (ok) return ['ok', 'Household', `${capTxt(p)} is the right size for ${WHO[h]}`];
    const small = Math.max(0, ...p.tags.household.map(Number)) < +h;
    return ['bad', 'Household', `${capTxt(p)} is ${small ? 'tight' : 'more than you need'} for ${WHO[h]}`];
  }
  // What each must-have means on this appliance, met or not.
  const PR = {
    power: [p => p.category === 'freezer' ? 'Chest design keeps the cold in through load-shedding' : 'Inverter: gentle restarts after load-shedding', () => 'No inverter listed for load-shedding'],
    frost: [() => 'Frost free: never needs defrosting', p => has(p, 'manual') ? 'Manual defrost: you’ll defrost it now and then' : 'Not listed as frost free'],
    water: [() => 'Built-in water dispenser, no plumbing', () => 'No water dispenser'],
    energy: [p => has(p, 'heatpump') ? 'Heat pump: far lower running cost' : has(p, 'inverter') || has(p, 'dit') ? 'Inverter: lower running cost' : `Energy rating ${p.spec.energy}`, () => 'No energy-saving feature listed'],
    big: [p => `${capTxt(p)}: plenty of space`, p => `${capTxt(p)}: average size for its kind`],
    look: [p => `${root.CATALOG.COLOUR_WORD[p.spec.colour]} finish`, p => p.spec.colour ? `${root.CATALOG.COLOUR_WORD[p.spec.colour]} finish` : 'Standard finish'],
  };

  /* Check rows [state, label, value]: household, budget, each must-have. */
  function checks(p, a) {
    const M = root.Match, rows = [];
    if (a.household) rows.push(houseRow(p, a.household));
    if (a.budget) {
      const ok = M.fits(p, 'budget', a.budget);
      const cap = root.CATALOG.BUDGET[a.budget];
      rows.push([ok ? 'ok' : 'bad', 'Budget', a.budget === 'any' ? 'No set budget' : ok ? `Inside your ${root.Ui.short(cap)} budget` : `${root.Ui.short(p.price - cap)} over your budget`]);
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
    const hard = rows.some(r => r[0] === 'bad' && (r[1] === 'Budget' || r[1] === 'Household'));
    const ok = rows.filter(r => r[0] === 'ok').map(r => lc(r[2]));
    const bad = rows.filter(r => r[0] === 'bad').map(r => lc(r[2]));
    // Tier from Echo's own rows, so the sentence always matches the ticks and crosses shown.
    const tier = hard || bad.length > 1 || !ok.length ? 'other' : bad.length ? 'good' : 'great';
    const [cls, label] = VERDICT[tier];
    const text = tier === 'great' ? `This one is made for you. It ticks everything you told us: ${list(ok)}.`
      : tier === 'good' ? `It fits, with one trade-off. ${list(ok)}, but: ${bad[0]}.`
      : `This model probably isn’t for you: ${list(bad.slice(0, 2))}.`;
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
      el.innerHTML = `<button class="link-btn echo-restore" type="button">Show Echo’s verdict</button>`;
      el.querySelector('button').addEventListener('click', () => { setHidden(false); render(el, p, a); });
      return;
    }
    const keys = ['household', 'budget', 'priorities'];
    if (!keys.some(k => a[k])) {
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}</div>
        <div class="echo__bd"><p class="echo__msg">Is this the right size for your home? Answer one question and Echo will tell you.</p><div data-echo-q></div></div></div>`;
      const q = Q('household');
      root.Question.render(el.querySelector('[data-echo-q]'), q, null, v => root.State.setAnswer(q.key, v, 'pdp'), { variant: 'inline' });
      return;
    }
    const v = verdict(p, a);
    const top = root.Profile.bestVisible(a, p.category, root.State.getShowAll()); // never suggest a hidden product
    const alt = top && top.id !== p.id && root.Match.score(top, a) > root.Match.score(p, a) ? top : null;
    const icon = { ok: '✓', bad: '✕', warn: '!' };
    const aria = { ok: 'Fits', bad: 'Doesn’t fit', warn: 'Check' };
    el.innerHTML = `<div class="echo">
      <div class="echo__hd">${MARK}<span class="verdict v-${v.cls}">${v.label}</span></div>
      <div class="echo__bd">
        <p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${checks(p, a).map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${aria[c[0]]}">${icon[c[0]]}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.art(alt)}</span><span class="echo__alt-tx"><small>Our pick for you</small><b>${esc(alt.name)}</b><span>${root.Ui.price(alt.price)}, ${root.Match.tier(alt, a) === 'great' ? 'ticks everything' : 'a closer fit'}</span></span><span class="echo__alt-go">See it →</span></a>` : ''}
      </div>
      <div class="echo__ft"><button class="link-btn" type="button" data-open="profile">Edit my answers</button><button class="link-btn muted" type="button" data-hide>Hide for this visit</button></div>
    </div>`;
    const [first, ...rest] = v.text.split(/(?<=[.:]) /);
    stream(el.querySelector('[data-msg]'), `<strong>${esc(first)}</strong> ${esc(rest.join(' '))}${alt && v.tier !== 'great' ? ' Our pick below is a closer fit.' : ''}`);
    el.querySelector('[data-hide]').addEventListener('click', () => { setHidden(true); render(el, p, a); });
  }

  const Echo = { render, checks, verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = Echo;
  else root.Echo = Echo;
})(typeof window !== 'undefined' ? window : globalThis);
