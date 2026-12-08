/* Poltio Echo: a personal verdict on this computer, written from the shopper's answers.
   In the demo the "LLM" text is templated and streamed in. */
(function (root) {
  const esc = s => root.Ui.esc(s);
  const HIDE_KEY = 'mn.echoHidden';
  const VERDICT = { great: ['ok', 'Sana çok uygun'], good: ['warn', 'Uygun, bir ödünle'], other: ['bad', 'Sana uymayabilir'] };
  const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' ve ' + arr[arr.length - 1];
  const Q = k => root.CATALOG.questions.find(x => x.key === k);
  const title = (key, value) => ((Q(key) || { answers: [] }).answers.find(x => x.key === value) || { title: value }).title;
  const lc = s => s.toLocaleLowerCase('tr-TR').replace(Ui.ACR, Ui.up);
  const kg = w => String(w).replace('.', ',') + ' kg';
  const inch = s => String(s).replace('.', ',') + '"';

  function hidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return false; } }
  function setHidden(v) { try { v ? sessionStorage.setItem(HIDE_KEY, '1') : sessionStorage.removeItem(HIDE_KEY); } catch (e) {} }

  const gpuTxt = p => p.spec.gpu + (p.spec.vram ? ` ${p.spec.vram} GB` : '');
  // What each use means on this computer, met or not.
  const USE = {
    gaming: [p => `${gpuTxt(p)} ile oyunlar akıcı`, p => `${gpuTxt(p)} oyun için zayıf kalır`],
    school: [p => (p.spec.weight ? `${kg(p.spec.weight)}, çantada taşınır` : 'Ders ve ödev için fazlasıyla yeterli'), () => 'Okul için gereğinden ağır ya da pahalı'],
    office: [() => 'Ofis işleri için rahat ve verimli', () => 'Ofis için gereğinden fazla güç ve ağırlık'],
    creator: [p => `${gpuTxt(p)} ve ${p.spec.ram} GB RAM, kurguda rahat`, p => `${p.spec.ram} GB RAM ile uzun kurgularda zorlanır`],
    dev: [p => `${p.spec.ram} GB RAM, Docker ve sanal makinelere yeter`, p => `${p.spec.ram} GB RAM, ağır geliştirme için az`],
    pro: [p => `${gpuTxt(p)}, render ve model eğitimi için güçlü`, p => `${gpuTxt(p)} ağır 3D ve yapay zeka işleri için yetersiz`],
  };
  // What each priority means on this computer, met or not.
  const PR = {
    fps: [p => ({ mid: '1080p oyunlarda yüksek FPS', high: 'yüksek ayarlarda yüksek FPS', ultra: 'en yüksek ayarlarda bile yüksek FPS' }[p.spec.tier] || 'yüksek FPS'), p => `${gpuTxt(p)} ile FPS sınırlı kalır`],
    light: [p => `${kg(p.spec.weight)}, hafif`, p => `${kg(p.spec.weight)}, taşıması ağır`],
    screen: [p => `${p.spec.hz} Hz akıcı ekran`, p => `${p.spec.hz} Hz ekran`],
    big: [p => `${inch(p.spec.size)} büyük ekran`, p => `${inch(p.spec.size)} ekran`],
    ram: [p => `${p.spec.ram} GB RAM`, p => `${p.spec.ram} GB RAM, 32 GB altı`],
    quiet: [() => 'Harici ekran kartı yok: sessiz, pili uzun', () => 'Güçlü ekran kartı: daha çok fan sesi, kısa pil'],
    cooling: [() => 'Sıvı soğutma', () => 'Hava soğutma'],
  };

  /* Check rows [state, label, value]: use, budget, each priority. */
  function checks(p, a) {
    const M = root.Match, rows = [];
    if (a.use) {
      const ok = M.fits(p, 'use', a.use);
      rows.push([ok ? 'ok' : 'bad', title('use', a.use), USE[a.use][ok ? 0 : 1](p)]);
    }
    if (a.budget) {
      const ok = M.fits(p, 'budget', a.budget);
      const cap = root.CATALOG.BUDGET[a.budget];
      rows.push([ok ? 'ok' : 'bad', 'Bütçe', a.budget === 'any' ? 'Bütçe sınırın yok' : ok ? `${root.Ui.price(cap)} bütçene uyuyor` : `Bütçeni ${root.Ui.price(p.price - cap)} aşıyor`]);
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
    // A computer that misses the use or the budget never "fits with a trade-off".
    const hard = rows.some(r => r[0] === 'bad' && (r[1] === 'Bütçe' || r[1] === title('use', a.use)));
    const ok = rows.filter(r => r[0] === 'ok').map(r => lc(r[2]));
    const bad = rows.filter(r => r[0] === 'bad').map(r => lc(r[2]));
    // Tier from Echo's own rows, so the sentence always matches the ticks and crosses shown.
    const tier = hard || bad.length > 1 || !ok.length ? 'other' : bad.length ? 'good' : 'great';
    const [cls, label] = VERDICT[tier];
    const text = tier === 'great' ? `Bu canavar tam sana göre. Söylediğin her şeye uyuyor: ${list(ok)}.`
      : tier === 'good' ? `Sana uyuyor, tek bir ödünle. ${list(ok)} var, ama: ${bad[0]}.`
      : `Bu model muhtemelen sana göre değil: ${list(bad.slice(0, 2))}.`;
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

  const MARK = '<span class="echo-mark"><span class="echo-dot" aria-hidden="true"></span>Echo <small>Poltio</small></span>';

  /* render(container, product, answers) */
  function render(el, p, a) {
    if (hidden()) {
      el.innerHTML = `<button class="link-btn echo-restore" type="button">Echo'nun yorumunu göster</button>`;
      el.querySelector('button').addEventListener('click', () => { setHidden(false); render(el, p, a); });
      return;
    }
    const keys = ['use', 'budget', 'priorities'];
    if (!keys.some(k => a[k])) {
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}</div>
        <div class="echo__bd"><p class="echo__msg">Bu canavar sana uygun mu? Tek bir soruya cevap ver, Echo söylesin.</p><div data-echo-q></div></div></div>`;
      const q = Q('use');
      root.Question.render(el.querySelector('[data-echo-q]'), q, null, v => root.State.setAnswer(q.key, v, 'pdp'), { variant: 'inline' });
      return;
    }
    const v = verdict(p, a);
    const top = root.Profile.bestVisible(a, p.category, root.State.getShowAll()); // never suggest a hidden product
    const alt = top && top.id !== p.id && root.Match.score(top, a) > root.Match.score(p, a) ? top : null;
    const icon = { ok: '✓', bad: '✕', warn: '!' };
    const aria = { ok: 'Uyuyor', bad: 'Uymuyor', warn: 'Kontrol et' };
    el.innerHTML = `<div class="echo">
      <div class="echo__hd">${MARK}<span class="verdict v-${v.cls}">${v.label}</span></div>
      <div class="echo__bd">
        <p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${checks(p, a).map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${aria[c[0]]}">${icon[c[0]]}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.art(alt, { w: 200 })}</span><span class="echo__alt-tx"><small>Sana önerimiz</small><b>${esc(alt.name)}</b><span>${root.Ui.price(alt.price)}, ${root.Match.tier(alt, a) === 'great' ? 'tam uyuyor' : 'daha yakın'}</span></span><span class="echo__alt-go">Gör →</span></a>` : ''}
      </div>
      <div class="echo__ft"><button class="link-btn" type="button" data-open="profile">Cevaplarımı düzenle</button><button class="link-btn muted" type="button" data-hide>Bu ziyarette gizle</button></div>
    </div>`;
    const [first, ...rest] = v.text.split(/(?<=[.:]) /);
    stream(el.querySelector('[data-msg]'), `<strong>${esc(first)}</strong> ${esc(rest.join(' '))}${alt && v.tier !== 'great' ? ' Aşağıdaki önerimiz sana daha yakın.' : ''}`);
    el.querySelector('[data-hide]').addEventListener('click', () => { setHidden(true); render(el, p, a); });
  }

  const Echo = { render, checks, verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = Echo;
  else root.Echo = Echo;
})(typeof window !== 'undefined' ? window : globalThis);
