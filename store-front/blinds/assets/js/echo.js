/* Poltio Echo: a personal verdict on this product, written from the shopper's answers.
   In the demo the "LLM" text is templated and streamed in. */
(function (root) {
  const esc = s => root.Ui.esc(s);
  const HIDE_KEY = 'tuiss.echoHidden';
  const VERDICT = { great: ['ok', 'Great fit for you'], good: ['warn', 'Fits, with a trade-off'], other: ['bad', 'Might not suit you'] };
  const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
  const Q = k => root.CATALOG.questions.find(x => x.key === k);
  const title = (key, value) => ((Q(key) || { answers: [] }).answers.find(x => x.key === value) || { title: value }).title;
  const lc = s => s.toLowerCase();

  function hidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return false; } }
  function setHidden(v) { try { v ? sessionStorage.setItem(HIDE_KEY, '1') : sessionStorage.removeItem(HIDE_KEY); } catch (e) {} }

  // What each priority means on this product, met or not.
  const PR = {
    sleep: [p => (p.type === 'curtain' ? 'Blockout lining available' : 'Blockout fabric'), () => 'Not blockout: some light gets through'],
    privacy: [p => (p.tags.light.includes('sheer') ? 'Sheer: daylight in, views softened' : 'Light filtering: daylight in, privacy kept'), () => 'Not a daytime-privacy fabric'],
    thermal: [p => (p.type === 'honeycomb' ? 'Honeycomb cells trap air' : 'Thermal lining available'), () => 'No thermal layer'],
    glare: [p => (p.tags.light.includes('sunscreen') ? 'Sunscreen fabric cuts glare' : 'Tilt to cut glare'), () => 'Not designed for glare'],
    smart: [() => 'Motorised, app controlled', () => 'Manual: no motor option'],
    safe: [p => (p.tags.operation.includes('motorised') ? 'Motorised: no cords' : 'Cordless: no loose cords'), () => 'Has a chain: cleat needed for kids and pets'],
  };
  const FIT = { recess: 'inside the recess', face: 'face fit' };

  /* Check rows [state, label, value]: fitting, install, each priority, room. */
  function checks(p, a) {
    const M = root.Match, t = p.tags, rows = [];
    if (a.fitting) {
      const ok = M.fits(p, 'fitting', a.fitting);
      const v = a.fitting === 'unsure' ? `${list(t.fitting.map(f => FIT[f]))}, with our measuring guide` : ok ? `Made to fit ${FIT[a.fitting]}` : `${t.fitting.map(f => FIT[f]).join(' or ')} only, not ${FIT[a.fitting]}`;
      rows.push([ok ? 'ok' : 'bad', 'Fitting', v[0].toUpperCase() + v.slice(1)]);
    }
    if (a.install) {
      const nd = t.install.includes('nodrill');
      const ok = M.fits(p, 'install', a.install);
      rows.push([ok ? 'ok' : 'bad', 'Installation', nd ? 'No drilling needed' : ok ? 'Screw-fixed brackets' : 'Needs drilling: screw-fixed brackets']);
    }
    for (const v of M.values(a, 'priorities')) {
      const ok = t.priorities.includes(v);
      rows.push([ok ? 'ok' : 'bad', title('priorities', v), PR[v][ok ? 0 : 1](p)]);
    }
    if (a.room) {
      const ok = t.rooms.includes(a.room);
      rows.push([ok ? 'ok' : 'warn', 'Room', ok ? `A good pick for a ${lc(title('room', a.room))}` : `Not our usual pick for a ${lc(title('room', a.room))}`]);
    }
    return rows;
  }

  /* Verdict label plus a plain sentence naming what matched and what didn't. */
  function verdict(p, a) {
    const rows = checks(p, a);
    // A blind that can't go on the window (fitting or install) never "fits with a trade-off".
    const hard = rows.some(r => r[0] === 'bad' && (r[1] === 'Fitting' || r[1] === 'Installation'));
    const ok = rows.filter(r => r[0] === 'ok').map(r => lc(r[2]));
    const bad = rows.filter(r => r[0] === 'bad').map(r => lc(r[2]));
    // Tier from Echo's own rows, so the sentence always matches the ticks and crosses shown.
    const tier = hard || bad.length > 1 || !ok.length ? 'other' : bad.length ? 'good' : 'great';
    const [cls, label] = VERDICT[tier];
    const text = tier === 'great' ? `This is a great fit for you. It ticks every box you told us about: ${list(ok)}.`
      : tier === 'good' ? `It fits, with one trade-off. You get ${list(ok)}, but: ${bad[0]}.`
      : `This one probably isn't for you: ${list(bad.slice(0, 2))}.`;
    return { tier, cls, label, text };
  }

  let timer;
  function stream(el, html) {
    clearInterval(timer);
    const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.innerHTML = html; return; }
    const plain = html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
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
      el.innerHTML = `<button class="link-btn echo-restore" type="button">Show Echo's take on this product</button>`;
      el.querySelector('button').addEventListener('click', () => { setHidden(false); render(el, p, a); });
      return;
    }
    const keys = ['fitting', 'install', 'priorities'];
    if (!keys.some(k => a[k])) {
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}</div>
        <div class="echo__bd"><p class="echo__msg">Will this work on your window? Answer one question and Echo will tell you.</p><div data-echo-q></div></div></div>`;
      const q = Q('install');
      root.Question.render(el.querySelector('[data-echo-q]'), q, null, v => root.State.setAnswer(q.key, v, 'pdp'), { variant: 'inline' });
      return;
    }
    const v = verdict(p, a);
    const top = root.Profile.bestVisible(a, p.category, root.State.getShowAll()); // never suggest a hidden product
    const alt = top && top.id !== p.id && root.Match.score(top, a) > root.Match.score(p, a) ? top : null;
    const icon = { ok: '✓', bad: '✕', warn: '!' };
    const aria = { ok: 'Matches', bad: 'Does not match', warn: 'Worth checking' };
    el.innerHTML = `<div class="echo">
      <div class="echo__hd">${MARK}<span class="verdict v-${v.cls}">${v.label}</span></div>
      <div class="echo__bd">
        <p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${checks(p, a).map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${aria[c[0]]}">${icon[c[0]]}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.art(alt)}</span><span class="echo__alt-tx"><small>Our pick for you</small><b>${esc(alt.name)}</b><span>from ${root.Ui.price(alt.price)} · ${root.Match.tier(alt, a) === 'great' ? 'Great match' : 'Closer match'}</span></span><span class="echo__alt-go">See it →</span></a>` : ''}
      </div>
      <div class="echo__ft"><button class="link-btn" type="button" data-open="profile">Edit my answers</button><button class="link-btn muted" type="button" data-hide>Hide for this visit</button></div>
    </div>`;
    stream(el.querySelector('[data-msg]'), `<strong>${esc(v.text.split(/(?<=[.:]) /)[0])}</strong> ${esc(v.text.split(/(?<=[.:]) /).slice(1).join(' '))}${alt && v.tier !== 'great' ? ' Our pick below is a closer match.' : ''}`);
    el.querySelector('[data-hide]').addEventListener('click', () => { setHidden(true); render(el, p, a); });
  }

  const Echo = { render, checks, verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = Echo;
  else root.Echo = Echo;
})(typeof window !== 'undefined' ? window : globalThis);
