/* Poltio Echo: a personal verdict on this piece, written from the shopper's answers.
   In the demo the "LLM" text is templated and streamed in. */
(function (root) {
  const esc = s => root.Ui.esc(s);
  const HIDE_KEY = 'reis.echoHidden';
  const VERDICT = { great: ['ok', 'Size çok uygun'], good: ['warn', 'Uygun, bir farkla'], other: ['bad', 'Size uymayabilir'] };
  const list = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' ve ' + arr[arr.length - 1];
  const Q = k => root.CATALOG.questions.find(x => x.key === k);
  const title = (key, value) => ((Q(key) || { answers: [] }).answers.find(x => x.key === value) || { title: value }).title;
  const lc = s => String(s).charAt(0).toLocaleLowerCase('tr') + String(s).slice(1); // sentence case: keep "Reis" and "Yüzük Rehberi"
  const cap = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const tl = n => new Intl.NumberFormat('tr-TR').format(n) + ' TL';

  function hidden() { try { return sessionStorage.getItem(HIDE_KEY) === '1'; } catch (e) { return false; } }
  function setHidden(v) { try { v ? sessionStorage.setItem(HIDE_KEY, '1') : sessionStorage.removeItem(HIDE_KEY); } catch (e) {} }

  const MET = { rose: 'rose altın', sari: 'sarı altın', beyaz: 'beyaz altın', gumus: 'gümüş' };
  const BUDGET_MAX = { b1: 15000, b2: 35000, b3: 75000, b4: Infinity };
  const BUDGET_MIN = { b1: 0, b2: 15000, b3: 35000, b4: 75000 };
  // What each occasion means on this piece, met or not.
  const OCC = {
    gunluk: [p => (p.tags.style.includes('sade') ? 'Sade ve hafif, her gün rahatça takılır' : 'Gün boyu rahat bir model'), () => 'Daha çok özel anlar için bir parça'],
    hediye: [p => 'Sigortalı teslimat ve Reis kutusuyla hediyeye hazır', () => 'Ölçüye bağlı, sürpriz hediye için riskli'],
    nisan: [p => (p.type === 'tektas' ? 'Söz ve nişanın klasik tektaşı' : 'Söz ve nişan için sık tercih edilen bir model'), () => 'Nişan için klasik bir seçim değil'],
    dogum: [p => (p.category === 'cocuk' ? 'Yeis Kids: çocuklar için 14 ayar' : 'Yeni bir başlangıç için anlamlı bir hediye'), () => 'Doğum hediyesi için klasik değil'],
    odul: [p => (p.tags.style.includes('pirlanta') ? 'Pırlanta, kendinize yakışan bir ödül' : 'Göz alıcı, kendinize bir ödül'), () => 'Ödül için daha mütevazı bir parça'],
  };
  const ST = { sade: 'sade', pirlanta: 'pırlanta', renkli: 'renkli taş', inci: 'inci', mine: 'mine', sembol: 'sembol' };

  /* Check rows [state, label, value]. */
  function checks(p, a) {
    const M = root.Match, t = p.tags, rows = [];
    if (a.metal) {
      const ok = t.metal.includes(a.metal);
      rows.push([ok ? 'ok' : 'bad', 'Altın rengi', ok ? `${cap(MET[a.metal])} seçeneği var` : `${cap(list(t.metal.map(m => MET[m])))} olarak üretiliyor, ${MET[a.metal]} yok`]);
    }
    if (a.style) {
      const want = M.values(a, 'style');
      const hit = want.filter(v => t.style.includes(v));
      rows.push([hit.length ? 'ok' : 'bad', 'Tarz', hit.length ? cap(list(hit.map(v => ST[v]))) + ' tarzınıza uyuyor' : `${cap(list(t.style.map(v => ST[v])))} bir model, ${list(want.map(v => ST[v]))} değil`]);
    }
    if (a.occasion) {
      const ok = t.occasion.includes(a.occasion);
      rows.push([ok ? 'ok' : (a.occasion === 'hediye' ? 'warn' : 'bad'), title('occasion', a.occasion), OCC[a.occasion][ok ? 0 : 1](p)]);
    }
    const MK = { kolye: 'necklace', kupe: 'earring', yuzuk: 'ring', bilezik: 'bracelet', erkek: 'menType', cocuk: 'kidType' }[p.category];
    if (MK && a[MK]) {
      const ok = M.fits(p, MK, a[MK]);
      const mine = root.Profile.typeTitle(p.category, p.type);
      rows.push([ok ? 'ok' : 'bad', 'Model', ok ? `${mine}, aradığınız model` : `${mine}, ${lc(title(MK, a[MK]))} değil`]);
    }
    if (a.budget) {
      const max = BUDGET_MAX[a.budget], min = BUDGET_MIN[a.budget];
      const ok = p.price < max && p.price >= min;
      const over = p.price >= max;
      rows.push([ok ? 'ok' : over ? 'bad' : 'ok', 'Bütçe', ok ? `${tl(p.price)}, bütçenizin içinde` : over ? `${tl(p.price)}, bütçenizin %${Math.round((p.price / max - 1) * 100)} üzerinde` : `${tl(p.price)}, bütçenizin altında`]);
    }
    if (p.category === 'yuzuk' && a.size) {
      if (a.size === 'unknown') rows.push(['warn', 'Yüzük ölçüsü', 'Ölçüyü bilmiyorsanız Yüzük Rehberi ile evde bulun; 13–15 arası standart ölçüler değiştirilebilir']);
      else if (M.BAND[a.size]) {
        const [lo, hi] = M.BAND[a.size];
        const has = p.sizes.filter(s => s >= lo && s <= hi);
        const std = has.some(s => s >= 13 && s <= 15);
        rows.push([!has.length ? 'bad' : std ? 'ok' : 'warn', 'Yüzük ölçüsü', !has.length ? `${title('size', a.size)} ölçüsü şu an stokta yok`
          : std ? `${has.join(', ')} numara stokta · standart ölçü, iade ve değişim hakkı var` : `${has.join(', ')} numara stokta · kişiye özel ölçü, iade kapsamı dışında`]);
      }
    } else if (p.category === 'yuzuk' && a.occasion === 'hediye' || p.category === 'yuzuk' && a.recipient && a.recipient !== 'kendim') {
      rows.push(['warn', 'Yüzük ölçüsü', 'Hediye yüzükte ölçü kritik: 13–15 arası standart ölçüler değiştirilebilir']);
    }
    if (p.category === 'kolye' && a.length) {
      const ok = M.fits(p, 'length', a.length);
      rows.push([ok ? 'ok' : 'warn', 'Zincir', p.chain ? `${p.chain} zincir${ok ? ', istediğiniz boyda' : `, ${lc(title('length', a.length))} değil`}` : 'Zincir boyu ürün sayfasında belirtilmemiş']);
    }
    if (a.recipient && !p.tags.recipients.includes(a.recipient)) {
      rows.push(['warn', 'Kimin için', `${cap(lc(title('recipient', a.recipient)))} için tasarlanmış bir model değil`]);
    }
    return rows;
  }

  /* Verdict label plus a plain sentence naming what matched and what didn't. */
  function verdict(p, a) {
    const rows = checks(p, a);
    // A piece with no colour or size for the shopper never "fits with a trade-off".
    const hard = rows.some(r => r[0] === 'bad' && (r[1] === 'Altın rengi' || r[1] === 'Yüzük ölçüsü'));
    const ok = rows.filter(r => r[0] === 'ok').map(r => lc(r[2]));
    const bad = rows.filter(r => r[0] === 'bad').map(r => lc(r[2]));
    const tier = hard || bad.length > 1 || !ok.length ? 'other' : bad.length ? 'good' : 'great';
    const [cls, label] = VERDICT[tier];
    const text = tier === 'great' ? `Bu parça size çok uygun. Söylediğiniz her şeyi karşılıyor: ${list(ok.slice(0, 3))}.`
      : tier === 'good' ? `Uygun, tek bir farkla. ${cap(list(ok.slice(0, 2)))}; ancak: ${bad[0]}.`
      : `Bu parça muhtemelen size göre değil: ${list(bad.slice(0, 2))}.`;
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

  const MARK = '<span class="echo-mark"><span class="echo-dot" aria-hidden="true"></span>Echo <small>Poltio ile</small></span>';

  /* render(container, product, answers) */
  function render(el, p, a) {
    if (hidden()) {
      el.innerHTML = `<button class="link-btn echo-restore" type="button">Echo'nun bu ürün hakkındaki yorumunu göster</button>`;
      el.querySelector('button').addEventListener('click', () => { setHidden(false); render(el, p, a); });
      return;
    }
    const keys = ['metal', 'style', 'occasion', 'budget', 'size'];
    if (!keys.some(k => a[k])) {
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}</div>
        <div class="echo__bd"><p class="echo__msg">Bu parça size yakışır mı? Tek bir soruya cevap verin, Echo söylesin.</p><div data-echo-q></div></div></div>`;
      const q = Q('metal');
      root.Question.render(el.querySelector('[data-echo-q]'), q, null, v => root.State.setAnswer(q.key, v, 'pdp'), { variant: 'inline' });
      return;
    }
    const v = verdict(p, a);
    const top = root.Profile.bestVisible(a, p.category, root.State.getShowAll()); // never suggest a hidden product
    const alt = top && top.id !== p.id && root.Match.score(top, a) > root.Match.score(p, a) ? top : null;
    const icon = { ok: '✓', bad: '✕', warn: '!' };
    const aria = { ok: 'Uyuyor', bad: 'Uymuyor', warn: 'Kontrol edin' };
    el.innerHTML = `<div class="echo">
      <div class="echo__hd">${MARK}<span class="verdict v-${v.cls}">${v.label}</span></div>
      <div class="echo__bd">
        <p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${checks(p, a).map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${aria[c[0]]}">${icon[c[0]]}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.art(alt)}</span><span class="echo__alt-tx"><small>Sizin için seçimimiz</small><b>${esc(alt.name)}</b><span>${root.Ui.price(alt.price)} · ${root.Match.tier(alt, a) === 'great' ? 'Size çok uygun' : 'Daha yakın bir eşleşme'}</span></span><span class="echo__alt-go">Gör →</span></a>` : ''}
      </div>
      <div class="echo__ft"><button class="link-btn" type="button" data-open="profile">Cevaplarımı düzenle</button><button class="link-btn muted" type="button" data-hide>Bu ziyarette gizle</button></div>
    </div>`;
    const parts = v.text.split(/(?<=[.:]) /);
    stream(el.querySelector('[data-msg]'), `<strong>${esc(parts[0])}</strong> ${esc(parts.slice(1).join(' '))}${alt && v.tier !== 'great' ? ' Aşağıdaki seçimimiz size daha yakın.' : ''}`);
    el.querySelector('[data-hide]').addEventListener('click', () => { setHidden(true); render(el, p, a); });
  }

  const Echo = { render, checks, verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = Echo;
  else root.Echo = Echo;
})(typeof window !== 'undefined' ? window : globalThis);
