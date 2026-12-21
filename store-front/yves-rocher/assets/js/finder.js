/* A live Yves Rocher Poltio content (product finder, İndirim Bulucu…), played as on the site: its questions, its answer
   conditions, its product filters. Answers land in memory, so Echo and the AI search can use them; a gift path ("Hediye")
   writes to a gift profile, never to the shopper's own. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const NAME = {
    'a6bf82ae-d16d-4e2f-bc99-780a55cdf384': 'Cilt Bakım Rutini Bulucu', '7833451a-f0e3-4a6e-808b-6c472752f1c2': 'Cilt Bakım Bulucu',
    '236faab9-f3ed-4316-8e88-681c4765aee5': 'Anti-Age Bulucu', 'f6d78d93-880b-4a88-bd3c-cbd1dcc2b070': 'Anti-Age Bulucu',
    '1e4f0949-51af-4512-b7f5-bc2217f91028': 'Parfüm Bulucu', '266ff492-c16d-4911-9b5c-ad72cf435d7b': 'Parfüm Asistanı',
    'f28743f3-3728-436e-ab06-813ff1724422': 'İndirim Bulucu', 'c46cfcd4-f09d-42bb-beaf-a606345940c4': 'Yılbaşı Hediye Bulucu',
    '976f689b-df46-4bcd-9f55-5201c6937673': 'Saç Bakım Bulucu', '936a0804-b2b9-46d3-a533-34a5016d35c6': 'Güneş Koruma Bulucu',
    'a5b425b5-464c-4dc1-839d-cc57101f6dcf': 'Yaz Bakım Rehberi', '3126acd9-a921-47e0-b511-06d5965de4d1': '25. Yıl Bulucu',
  };
  let dlg, flow, answers, who;

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'sheet finder'; dlg.setAttribute('aria-labelledby', 'finder-t');
    dlg.innerHTML = `<div class="sheet__head"><h2 id="finder-t"></h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div><div class="sheet__body" data-finder-body></div>`;
    document.body.appendChild(dlg);
  }

  function open(id) {
    if (!dlg) build();
    flow = root.Flow.byId(id); answers = {}; who = 'self';
    dlg.querySelector('#finder-t').textContent = NAME[id] || flow.title;
    step();
    if (!dlg.open) dlg.showModal();
  }

  function step() {
    const body = dlg.querySelector('[data-finder-body]');
    const q = root.Flow.next(flow, answers);
    const done = Object.keys(answers).length, total = done + root.Flow.path(flow, answers).filter(x => !(x.id in answers)).length;
    if (!q) return results(body);
    body.innerHTML = `<p class="finder__src">Poltio · canlı Yves Rocher içeriği</p>
      <div class="ak__prog"><span>Soru ${done + 1} / ${total}</span><span class="ak__dots">${Array.from({ length: total }, (_, i) => `<i${i <= done ? ' class="on"' : ''}></i>`).join('')}</span></div>
      <h3 class="finder__q">${esc(q.title)}</h3>
      <div class="finder__ans">${q.answers.map(a => `<button type="button" data-a="${a.id}">${esc(a.title)}</button>`).join('')}</div>`;
    body.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
      const a = q.answers.find(x => x.id === +b.dataset.a);
      answers[q.id] = a.id;
      root.Memory.flowAnswer(flow.id, q.id, a.id);
      if (root.Brain.forOther(a.title)) who = 'Hediye';
      const f = root.Brain.factFromAnswer(q.title, a.title);
      const src = NAME[flow.id] || flow.title;
      if (f) f.key === 'like' ? root.Memory.note(who, 'like', f.value, src) : root.Memory.set(who, f.key, f.value, src);
      step();
    }));
  }

  /* The content's products: every answer's filter, dropping the newest one until something is left (as the finder's fallback). */
  function results(body) {
    const C = root.CATALOG;
    let ans = { ...answers }, list = root.Flow.products(C.products, flow, ans);
    const order = Object.keys(ans);
    while (!list.length && order.length) { delete ans[order.pop()]; list = root.Flow.products(C.products, flow, ans); }
    const learned = root.Memory.profile(who);
    const n = Object.keys(learned.facts).length + learned.like.length;
    body.innerHTML = `<p class="finder__src">Poltio · ${esc(NAME[flow.id] || flow.title)}</p>
      <h3 class="finder__q">Size önerilerimiz</h3>
      ${n ? `<p class="finder__mem">${ICON.check} Yanıtlarınız ${who === 'self' ? 'tercihlerinize' : 'hediye profiline'} eklendi. Ürün sayfalarında Echo, ürünün size neden uyduğunu bunlarla anlatacak.</p>` : ''}
      <div class="finder__grid">${list.slice(0, 4).map(p => root.Ui.card(p, { camp: true })).join('') || '<p>Bu yanıtlara uyan ürün bulunamadı.</p>'}</div>
      <button class="btn btn--block" data-close>Alışverişe dön</button>`;
  }

  root.Finder = { open, NAME };
})(window);
