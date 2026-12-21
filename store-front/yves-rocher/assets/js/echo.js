/* Poltio Echo on the product page: is this product right for me, from what I told Yves Rocher before (AI search,
   Cilt Bakım Rutini Bulucu, İndirim Bulucu or any other content). Works with the AI search switched off: it reads only memory.
   No answers yet → a trigger to the content that would tell. The "LLM" text is templated and streamed in. */
(function (root) {
  const { esc, when } = root.Ui;
  const B = () => root.Brain, M = () => root.Memory, C = () => root.CATALOG;
  const lc = s => String(s).toLocaleLowerCase('tr-TR');
  const FINDER = { cilt: 'a6bf82ae-d16d-4e2f-bc99-780a55cdf384', parfum: '1e4f0949-51af-4512-b7f5-bc2217f91028', sac: '976f689b-df46-4bcd-9f55-5201c6937673', gunes: '936a0804-b2b9-46d3-a533-34a5016d35c6' };
  const MEGA = 'f28743f3-3728-436e-ab06-813ff1724422';
  const finderFor = p => FINDER[p.cat] || MEGA;
  const src = f => `${f.src.replace(/^aramada: .*/, 'aramada').replace(/^aramada \(.*\)/, 'aramada')}, ${when(f.at)}`;

  /* Checks for this product against the shopper's memory: [ok|bad, label, what the product is, where we learned it]. */
  function checks(p) {
    const pr = M().profile('self'), f = pr.facts, out = [];
    if (p.skin_type_fit || p.concern_tags) {
      if (f.skin) out.push([B().fitsSkin(p, f.skin.v) ? 'ok' : 'bad', `${B().label('skin', f.skin.v)} cilt`, p.skin_type_fit || '—', src(f.skin)]);
      if (f.concern) { const a = B().answerFor(B().Q.concern, 'concern', f.concern.v); out.push([a && root.Flow.test(p, a.filter) ? 'ok' : 'bad', B().label('concern', f.concern.v), p.concern_tags || '—', src(f.concern)]); }
      if (f.age) { const gated = B().ageGate(f.age.v).includes(p.primary_routine_code); out.push([gated ? 'bad' : 'ok', `${B().bucketOf(f.age.v)} yaş`, gated ? `${C().ROUTINES[p.primary_routine_code]}: daha ileri yaşlar için` : (p.primary_routine_type || 'yaşınıza uygun'), src(f.age)]); }
    }
    if (C().isPerfume(p)) {
      const notes = lc([p.ana_nota, p.koku_detay].join(' '));
      pr.dislike.forEach(n => { if (B().NOTE_RX[n.n].test(notes)) out.push(['bad', `${B().NOTES[n.n]} sevmiyorsunuz`, p.koku_detay || p.ana_nota, src(n)]); });
      pr.like.forEach(n => out.push([B().NOTE_RX[n.n].test(notes) ? 'ok' : 'bad', `${B().NOTES[n.n]} seviyorsunuz`, p.koku_detay || p.ana_nota, src(n)]));
      if (f.intensity && p.yogunluk) { const ok = { hafif: [1, 2], orta: [2, 3], yogun: [3, 4] }[f.intensity.v].includes(+p.yogunluk); out.push([ok ? 'ok' : 'bad', B().label('intensity', f.intensity.v), `yoğunluk ${p.yogunluk}/4`, src(f.intensity)]); }
    }
    // Any other category: test the product against each filtered answer the shopper gave in this product's own finder.
    if (!out.length) {
      const id = finderFor(p), flow = root.Flow.byId(id), given = M().flows()[id] || {};
      if (flow) Object.entries(given).forEach(([qid, aid]) => {
        const q = flow.questions.find(x => String(x.id) === qid), a = q && root.Flow.answer(flow, q.id, aid);
        if (!a || !a.filter) return;
        const ok = root.Flow.test(p, a.filter), label = a.title.length < 12 ? `${q.title} ${a.title}` : a.title; // "Evet" alone means nothing
        out.push([ok ? 'ok' : 'bad', label, ok ? 'buna uygun' : 'buna yönelik değil', `${root.Finder.NAME[id]} testi`]);
      });
    }
    return out;
  }

  /* The better pick for this shopper in the same family, if this one doesn't fit. */
  function alternative(p) {
    const s = M().slots('self'), pr = M().profile('self');
    const list = C().isMoist(p) ? B().moist(s, '').list : C().isPerfume(p) ? B().perfume(s, { like: pr.like.map(x => x.n), dislike: pr.dislike.map(x => x.n) }).list : [];
    const top = list.find(x => x.p.id !== p.id);
    return top && top.p;
  }

  function message(p, cs, alt) {
    const ok = cs.filter(c => c[0] === 'ok'), bad = cs.filter(c => c[0] === 'bad');
    const sources = [...new Set(cs.map(c => c[3].split(',')[0]))].join(' ve ');
    const camp = root.Ui.campaignLine(p);
    const tail = camp ? ` Ayrıca şu anda “${camp.short}” kampanyasına dahil.` : '';
    if (!bad.length) return `<strong>Bu ürün size uygun.</strong> ${esc(ok.map(c => lc(c[1])).join(', '))} için uygun: ${esc(lc(ok[0][2]))}.${p.enr ? ` ${esc(p.enr.ingredients)} içerir; ${esc(p.enr.texture)}.` : ''} <span class="echo__src">${esc(sources)} yanıtlarınıza göre.</span>${esc(tail)}`;
    return `<strong>Size pek uymayabilir.</strong> ${esc(bad.map(c => `${lc(c[1])} demiştiniz; bu ürün ${lc(c[2])}`).join('. '))}.${alt ? ' Aşağıdaki ürün size daha yakın.' : ''} <span class="echo__src">${esc(sources)} yanıtlarınıza göre.</span>`;
  }

  let timer;
  function stream(el, html) {
    clearInterval(timer);
    if (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { el.innerHTML = html; return; }
    const plain = html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"');
    let i = 0;
    timer = setInterval(() => { i += 3; if (i >= plain.length) { clearInterval(timer); el.innerHTML = html; return; } el.textContent = plain.slice(0, i); }, 16);
  }
  const MARK = '<span class="echo-mark"><span class="echo-dot" aria-hidden="true"></span>Echo <small>Poltio</small></span>';

  function render(el, p) {
    const cs = checks(p);
    if (!cs.length) {
      const id = finderFor(p);
      el.innerHTML = `<div class="echo echo--invite"><div class="echo__hd">${MARK}</div><div class="echo__bd">
        <p class="echo__msg">Bu ürün size uygun mu? ${esc(root.Finder.NAME[id])}’yu 1 dakikada çözün, Echo yanıtlarınıza göre söylesin.</p>
        <button type="button" class="btn btn--ghost" data-finder="${id}">${esc(root.Finder.NAME[id])}’yu başlat</button></div></div>`;
      return;
    }
    const bad = cs.some(c => c[0] === 'bad');
    const alt = bad && alternative(p);
    el.innerHTML = `<div class="echo"><div class="echo__hd">${MARK}<span class="verdict v-${bad ? 'warn' : 'ok'}">${bad ? 'Dikkat' : 'Size uygun'}</span></div>
      <div class="echo__bd"><p class="echo__msg" data-msg aria-live="polite"></p>
        <div class="echo__checks">${cs.map(c => `<div class="echo__check"><span class="ic ic--${c[0]}" aria-label="${c[0] === 'ok' ? 'Uyuyor' : 'Uymuyor'}">${c[0] === 'ok' ? '✓' : '✕'}</span><span>${esc(c[1])}</span><span class="val">${esc(c[2])}</span></div>`).join('')}</div>
        ${alt ? `<a class="echo__alt" href="pdp.html?id=${encodeURIComponent(alt.id)}"><span class="echo__alt-img">${root.Ui.shot(alt)}</span><span class="echo__alt-tx"><small>Sizin için seçimimiz</small><b>${esc(alt.name)}</b><span>${root.Ui.price(alt.sale)}</span></span><span class="echo__alt-go">Gör →</span></a>` : ''}
      </div><div class="echo__ft"><button class="link-btn" type="button" data-open="memory">Tercihlerimi düzenle</button></div></div>`;
    stream(el.querySelector('[data-msg]'), message(p, cs, alt));
  }

  root.Echo = { render, checks, alternative, finderFor };
})(window);
