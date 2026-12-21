/* Poltio Echo: a personal verdict on this product, written from the shopper's answers.
   In the demo the "LLM" text is templated and streamed in. */
(function (root) {
  const { esc } = root.Ui;
  const HIDE_KEY = 'rebul.echoHidden';
  const VERDICT = { great: ['ok', 'Tam size göre'], good: ['warn', 'Uyuyor, bir farkla'], other: ['bad', 'Size uymayabilir'] };
  const lc = s => String(s).toLocaleLowerCase('tr-TR');
  const list = xs => { const arr = [...new Set(xs)]; return arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' ve ' + arr[arr.length - 1]; };
  const Q = k => root.CATALOG.questions.find(x => x.key === k);
  const title = (k, v) => (Q(k).answers.find(a => a.key === v) || {}).title || v;

  function hidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return false; } }
  function setHidden(v) { try { v ? sessionStorage.setItem(HIDE_KEY, '1') : sessionStorage.removeItem(HIDE_KEY); } catch (e) {} }

  /* What the product actually is, in the site's own words, for each question. */
  function value(p, k) {
    if (k === 'g') return { w: 'Kadın kokusu', m: 'Erkek kokusu', u: 'Unisex' }[p.g];
    if (k === 'fam' || k === 'efam') return list(p.fam);
    if (k === 'char' || k === 'echar') return list(p.char);
    if (k === 'yay') return p.yay ? p.yay + ' yayılım' : 'Yayılım bilgisi yok';
    if (k === 'kal') return p.kal ? p.kal + ' kalıcılık' : 'Kalıcılık bilgisi yok';
    if (k === 'use') return p.use || '—';
    if (k === 'style') return p.kime || '—';
    if (k === 'summer') return list(p.fam);
    return '';
  }

  function message(p, a, tier, alt) {
    const rs = root.Match.reasons(p, a).filter(r => a[r.key] !== 'any');
    const ok = rs.filter(r => r.ok).map(r => lc(r.label));
    const bad = rs.filter(r => !r.ok);
    const why = (r, cap) => `${cap ? Q(r.key).short : lc(Q(r.key).short)} olarak ${lc(value(p, r.key))}; siz “${lc(title(r.key, a[r.key]))}” demiştiniz`;
    const gift = a.who === 'gift';
    const you = gift ? 'ona' : 'size';
    if (tier === 'great') return `<strong>${gift ? 'Çok yerinde bir hediye olur.' : 'Bu tam size göre.'}</strong> ${esc(p.name)}, ${ok.length ? `söylediğiniz her şeye uyuyor: ${esc(list(ok))}.` : 'tercihlerinize uyuyor.'}${p.notes ? ` Notalarında ${esc(lc(p.notes).split(/[,.]/).slice(0, 3).join(',').trim())} var.` : ''}`;
    if (tier === 'good') return `<strong>Uyuyor, tek bir farkla.</strong> ${ok.length ? `${esc(list(ok))} tutuyor; ama ${esc(why(bad[0]))}` : esc(why(bad[0], true))}.`;
    return `<strong>Bu ${gift ? 'hediye' : 'koku'} ${you} pek uymayabilir.</strong> ${esc(why(bad[0], true))}${bad[1] ? `, ayrıca ${esc(why(bad[1]))}` : ''}.${alt ? ' Aşağıdaki seçimimiz daha yakın.' : ''}`;
  }

  let timer;
  function stream(el, html) {
    clearInterval(timer);
    const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.innerHTML = html; return; }
    const plain = html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"');
    let i = 0;
    el.classList.add('typing');
    timer = setInterval(() => {
      i += 3;
      if (i >= plain.length) { clearInterval(timer); el.innerHTML = html; el.classList.remove('typing'); return; }
      el.textContent = plain.slice(0, i);
    }, 16);
  }

  const MARK = '<span class="echo-mark"><span class="echo-dot" aria-hidden="true"></span>Echo <small>Poltio</small></span>';

  function render(el, p, a) {
    if (hidden()) {
      el.innerHTML = `<button class="link-btn echo-restore" type="button">Echo'nun bu ürün için yorumunu göster</button>`;
      el.querySelector('button').addEventListener('click', () => { setHidden(false); render(el, p, a); });
      return;
    }
    const keys = root.Match.keysFor(p.category);
    if (!keys.some(k => a[k])) {
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}</div>
        <div class="echo__bd"><p class="echo__msg">Bu koku size uygun mu? Bir soruyu yanıtlayın, Echo söylesin.</p><div data-echo-q></div></div></div>`;
      const q = Q(keys[0]);
      root.Question.render(el.querySelector('[data-echo-q]'), q, null, v => root.State.setAnswer(q.key, v, 'pdp'), { variant: 'inline' });
      return;
    }
    const tier = root.Match.tier(p, a);
    const [cls, label] = VERDICT[tier];
    const top = root.Profile.bestVisible(a, p.category, root.State.getShowAll()); // never suggest a hidden product
    const alt = top && top.id !== p.id && root.Match.score(top, a) > root.Match.score(p, a) ? top : null;
    const icon = { ok: '✓', bad: '✕' };
    const checks = root.Match.reasons(p, a).filter(r => a[r.key] !== 'any').map(r => [r.ok ? 'ok' : 'bad', Q(r.key).short, value(p, r.key)]);
    el.innerHTML = `<div class="echo">
      <div class="echo__hd">${MARK}<span class="verdict v-${cls}">${label}</span></div>
      <div class="echo__bd">
        <p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${checks.map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${c[0] === 'ok' ? 'Uyuyor' : 'Uymuyor'}">${icon[c[0]]}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.packshot(alt)}</span><span class="echo__alt-tx"><small>Sizin için seçimimiz</small><b>${esc(alt.name)}</b><span>${root.Ui.price(alt.price)} · ${root.Match.tier(alt, a) === 'great' ? 'Tam uyum' : 'Daha yakın'}</span></span><span class="echo__alt-go">Gör →</span></a>` : ''}
      </div>
      <div class="echo__ft"><button class="link-btn" type="button" data-open="profile">Yanıtlarımı düzenle</button><button class="link-btn muted" type="button" data-hide>Bu ziyarette gizle</button></div>
    </div>`;
    stream(el.querySelector('[data-msg]'), message(p, a, tier, alt));
    el.querySelector('[data-hide]').addEventListener('click', () => { setHidden(true); render(el, p, a); });
  }

  root.Echo = { render };
})(window);
