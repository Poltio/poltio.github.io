const ai = $('#ai');
const prompts = market
  ? ['Bitter çikolata', 'Kahvaltılık peynir', 'Türk kahvesi']
  : [
      '1000 TL altı kırmızı battaniye',
      'Kadın parfüm',
      'Erkek sweatshirt',
      'Kedi maması',
    ];
function samples() {
  if ($('#samples'))
    $('#samples').innerHTML = prompts
      .slice(0, 3)
      .map((q) => btn(q, 'ask("' + q + '")', 'pill'))
      .join('');
}
samples();
let intent = {},
  initial = '',
  shown = [];
const quick = (label, fn) => btn(esc(label), fn, 'pill');
function ask(text = '', c = 0, position = 'side') {
  dismiss();
  guided = false;
  ai.classList.toggle('drop', position === 'drop');
  fitAI();
  intent = { c };
  initial = text;
  shown = [];
  ai.innerHTML =
    '<div class="row aihead"><div class="flex"><i class="sparkle">✦</i><div><h3>Özdilek’e sor</h3><small>AI Search · powered by Poltio</small></div></div>' +
    btn('Klasik arama', 'toClassic()') +
    btn('×', 'ai.close()', 'close', 'Kapat') +
    '</div><div id="chips"></div><div id="thread" aria-live="polite"></div><div id="replies"></div><form onsubmit="event.preventDefault();handle(this.q.value);this.reset()"><input name="q" autocomplete="off" placeholder="Bir detay ekle veya soru sor…" aria-label="Özdilek’e sor"><button class="primary">Gönder</button></form><div class="row aifoot"><small>Poltio AI Search · Demo</small>' +
    btn('Yeni arama', 'restartAI()') +
    '</div>';
  if (!ai.open) ai.showModal();
  $('#ai input').focus({ preventScroll: true });
  if (text) handle(text);
  else if (c) beginGuide(c);
  else {
    say(
      'Merhaba! Ne aradığını kendi cümlelerinle anlat. Ürün, renk ya da bütçe ile başlayabilirsin.'
    );
    starters();
    replies(
      prompts.map((s) => quick(s, 'handle("' + s + '")')).join('') +
        quick('Tüm kategoriler', 'categoriesAI()')
    );
  }
}
function toClassic() {
  let q = $('#ai input').value || initial;
  if (q) classic(q);
  else if (intent.c) go(intent.c);
  else {
    ai.close();
    classicMode = true;
    bar.placeholder = 'Ürün, kategori veya marka arayın';
    bar.focus();
  }
}
function say(s, me = false) {
  if (me) $('#starters')?.remove();
  $('#thread').insertAdjacentHTML(
    'beforeend',
    '<p class="' + (me ? 'me' : 'bot') + '">' + esc(s) + '</p>'
  );
}
function replies(html) {
  $('#replies').innerHTML = html;
  $('#thread').scrollTop = $('#thread').scrollHeight;
}
function categoriesAI() {
  $('#starters')?.remove();
  say('Hangi kategoride arayalım?');
  replies(
    all
      .map((c) =>
        quick((c >= 500 ? 'Market · ' : '') + cats[c], 'setAI("c",' + c + ')')
      )
      .join('')
  );
}
function setAI(k, v) {
  say(
    k == 'c' ? cats[v] : k == 'max' ? (v ? tl(v) : 'Sınır yok') : v || 'Hepsi',
    true
  );
  if (k == 'c') {
    intent = { c: v, max: intent.max };
    beginGuide(v);
    return;
  }
  if (k == 't' && v !== intent.t) {
    delete intent.use;
    delete intent.brand;
    delete intent.color;
    delete intent.term;
  }
  intent[k] = v;
  nextAsk();
}
function dropAI(k) {
  guided = false;
  clearQuestion();
  if (k == 'c') intent = {};
  else {
    delete intent[k];
    if (k == 't') {
      delete intent.term;
      delete intent.color;
      delete intent.brand;
    }
  }
  nextAsk();
}
function handle(text) {
  text = String(text ?? '').trim();
  if (!text) return;
  if (guided) {
    const q = questions(intent.c, intent).find(
      (x) => intent[x.k] === undefined
    );
    let typed = norm(text);
    if (q) {
      const hit = q.options.find((x) => x.v && typed === norm(String(x.v)));
      if (hit) return guideReply(q.k, hit.v);
      if (q.k === 'max' && /\d/.test(typed))
        return guideReply('max', +typed.match(/\d+/)[0]);
      if (/fark etmez|atla/.test(typed))
        return guideReply(q.k, q.k === 'max' ? 0 : '');
    }
    guided = false;
    delete intent.use;
    clearQuestion();
  }
  say(text, true);
  let s = norm(text.replace(/(\d)\.(?=\d{3})/g, '$1')),
    max =
      Number(
        s.match(/(?:^| )(\d+)(?: tl| lira| alti| gecmesin| kadar|$)/)?.[1]
      ) || 0;
  if (!initial) initial = text;
  if (/sifirla|bastan|yeni arama/.test(s)) return ask();
  if (/daha ucuz|daha uygun|daha ekonomik/.test(s) && shown.length)
    max = Math.ceil(shown[0].p) - 1;
  if (/sinir yok|butce yok|fark etmez/.test(s)) {
    intent.max = 0;
    if (intent.c && !intent.t) intent.t = '';
  }
  if (max) intent.max = max;
  if (/indirim|outlet|firsat/.test(s)) intent.mode = 2;
  if (/hediye/.test(s)) intent.mode = 1;
  const aliases = [
    [/usuyorum|sicak tut|battani/, 'battaniye'],
    [/kosu|sneaker/, 'spor ayakkabi'],
    [/cikolata/, 'cikolata'],
    [/cilt|nemlendirici/, 'cilt bakim'],
    [/kopeg/, 'kopek'],
    [/kedim/, 'kedi'],
    [/yilbasi susu/, 'yilbasi susleri'],
    [/nevresim/, 'nevresim'],
    [/parfum/, 'parfum'],
    [/sweat/, 'sweatshirt'],
    [/canta/, 'canta'],
    [/ayakkabi/, 'ayakkabi'],
    [/kazak/, 'kazak'],
    [/elbise/, 'elbise'],
    [/okul/, 'kirtasiye'],
    [/yorgan/, 'yorgan'],
    [/havlu/, 'havlu'],
  ];
  const extra = aliases.filter(([re]) => re.test(s)).map((x) => x[1]);
  let terms = unique(
    (s + ' ' + extra.join(' '))
      .split(' ')
      .filter(
        (w) =>
          w.length > 2 &&
          !/^\d+$/.test(w) &&
          !'bir icin istiyorum ariyorum altinda kadar lira uygun bana hediye oner ucuz butce butcem olsun almak daha fark etmez sinir yok alti'
            .split(' ')
            .includes(w)
      )
  );
  let color = unique(products.map((p) => p.props.color))
    .filter(Boolean)
    .find((x) => terms.includes(norm(x)));
  let brand = unique(products.map((p) => p.b))
    .filter(Boolean)
    .find(
      (x) => norm(x).length > 2 && (' ' + s + ' ').includes(' ' + norm(x) + ' ')
    );
  const exact = products.find((p) => norm(p.n) == s);
  const points = products
    .map((p) => {
      let t = norm(p.t),
        catName = norm(cats[p.c]),
        n = norm(p.n);
      let hits = terms
        .filter((w) => !color || w !== norm(color))
        .filter((w) => (t + ' ' + catName + ' ' + n).includes(w));
      let rank = hits.reduce(
        (v, w) =>
          v +
          (t.includes(w) ? 6 : 0) +
          (catName.includes(w) ? 5 : 0) +
          (n.includes(w) ? 3 : 0),
        0
      );
      if (t == s || catName == s) rank += 25;
      if (brand && brand == p.b) rank += 4;
      if (rank && intent.c == p.c) rank += 2;
      if (rank && market == p.c >= 500) rank += 1;
      return { p, rank, hits };
    })
    .sort((a, b) => b.rank - a.rank);
  let top = points[0],
    p = exact || top.p;
  if (exact) {
    intent = { c: p.c, t: p.t, max: 0, term: s };
    nextAsk();
    return;
  }
  if (top.rank > 0) {
    if (intent.c != p.c)
      intent = { c: p.c, max: intent.max, mode: intent.mode };
    let key = top.hits.filter(
      (w) =>
        !norm(cats[p.c]).includes(w) && (!brand || !norm(brand).includes(w))
    );
    if (key.length) {
      intent.t = p.t;
      let termsInName = key.filter(
        (w) => norm(p.n).includes(w) && !norm(p.t).includes(w)
      );
      intent.term = termsInName.join(' ');
    }
  } else if (
    !max &&
    !color &&
    !brand &&
    !/fark etmez|sinir yok|indirim|hediye/.test(s)
  ) {
    say(
      'Bu ifadeyi katalogla eşleştiremedim. Ürün adını yazabilir veya bir kategori seçebilirsin.'
    );
    return replies(quick('Kategori seç', 'categoriesAI()'));
  }
  if (color) intent.color = color;
  if (brand) intent.brand = brand;
  nextAsk();
}
function nextAsk() {
  let { c, t, max, color, brand, term, mode } = intent;
  $('#chips').innerHTML = [
    'c',
    'use',
    't',
    'color',
    'brand',
    'term',
    'max',
    'mode',
  ]
    .filter((k) => intent[k])
    .map((k) =>
      quick(
        (k == 'c'
          ? cats[c]
          : k == 'max'
            ? tl(max)
            : k == 'mode'
              ? modes[mode]
              : intent[k]) + ' ×',
        'dropAI("' + k + '")'
      )
    )
    .join('');
  if (!c) return categoriesAI();
  if (t === undefined) {
    say(cats[c] + ' kategorisinde hangi ürüne bakalım?');
    return replies(
      [...types(c), '']
        .map((v) => quick(v || 'Tümü', 'setAI("t",' + JSON.stringify(v) + ')'))
        .join('')
    );
  }
  if (max === undefined) {
    say('En fazla ne kadar harcamak istersin?');
    return replies(
      [...budgets(c, t), 0]
        .map((v) =>
          quick(v ? tl(v) + ' ve altı' : 'Sınır yok', 'setAI("max",' + v + ')')
        )
        .join('')
    );
  }
  let a = by(c).filter(
    (p) =>
      inGroup(p, intent.use) &&
      (!t || p.t == t) &&
      (!max || p.p <= max) &&
      (!color || p.props.color == color) &&
      (!brand || p.b == brand) &&
      (!term || term.split(' ').every((w) => norm(p.n).includes(w))) &&
      (mode != 2 || p.d)
  );
  if (!a.length) {
    say(
      'Bu tercihlerin hepsini karşılayan ürün bulamadım. Üstteki seçimlerden birini kaldırabilirsin.'
    );
    return replies(
      (max ? quick('Bütçeyi kaldır', 'setAI("max",0)') : '') +
        (color ? quick('Tüm renkler', 'dropAI("color")') : '') +
        quick('Ürün değiştir', 'dropAI("t")')
    );
  }
  remember(c, { use: intent.use, t, max, color, brand, mode: mode || 0 });
  if (current && cat === c) echo();
  if (cat === c && !current) {
    page = 1;
    editing = '';
    filters = { t: [], b: [], color: [] };
    sort = 0;
    listing();
  }
  if (!current && !cat && !query) {
    landing();
    samples();
    refreshFav();
  }
  shown = a.sort((x, y) => (mode == 2 ? y.d - x.d : x.p - y.p)).slice(0, 3);
  say(
    a.length +
      ' ürün buldum. ' +
      (a.length > 3
        ? 'İlk üç önerimi seçtim.'
        : 'Ürüne dokunarak detayları ve Echo değerlendirmesini görebilirsin.')
  );
  $('#thread').insertAdjacentHTML(
    'beforeend',
    shown
      .map(
        (p) =>
          '<div class="pick">' +
          line(p) +
          '<small>✓ ' +
          esc(
            [
              p.t,
              p.props.color,
              p.b,
              max
                ? tl(max) + ' bütçene uygun'
                : p.d
                  ? '%' + p.d + ' indirim'
                  : '',
            ]
              .filter(Boolean)
              .join(' · ')
          ) +
          '</small></div>'
      )
      .join('')
  );
  replies(
    quick('Kategoriyi aç', 'go(intent.c,intent.t)') +
      quick('Bütçeyi değiştir', 'dropAI("max")') +
      quick('Başka ürün', 'dropAI("t")')
  );
}
const bar = $('header input');
let classicMode = false,
  guided = false;
function fitAI() {
  const view = window.visualViewport;
  const height = view?.height || innerHeight;
  const top =
    ai.classList.contains('drop') && height > 570
      ? Math.max(6, bar.form.getBoundingClientRect().bottom + 9)
      : 0;
  ai.style.setProperty('--top', top + 'px');
  ai.style.setProperty('--avail', height - top + 'px');
  ai.style.setProperty('--offset', (view?.offsetTop || 0) + 'px');
}
function openDrop(text = '') {
  classicMode = false;
  bar.value = '';
  bar.placeholder = 'Ürün ara veya Özdilek’e sor…';
  ask(text, 0, 'drop');
}
function searchBar(text) {
  if (classicMode && text.trim()) classic(text);
  else openDrop(text);
}
bar.addEventListener('click', () => {
  if (!bar.value && !classicMode) openDrop();
});
bar.form.addEventListener('click', (e) => {
  if (e.target.closest('button,input')) return;
  if (!classicMode) openDrop(bar.value);
  else bar.focus();
});
bar.form.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target === bar) {
    e.preventDefault();
    searchBar(bar.value);
  }
});
ai.addEventListener('click', (e) => {
  const r = ai.getBoundingClientRect();
  if (
    e.target === ai &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    ai.close();
});
ai.addEventListener('close', () => {
  guided = false;
  document.documentElement.classList.remove('talking');
});
window.visualViewport?.addEventListener('resize', fitAI);
window.visualViewport?.addEventListener('scroll', fitAI);
function restartAI() {
  if (ai.classList.contains('drop')) openDrop();
  else ask();
}
function openGuide(c) {
  ask('', c);
}
function beginGuide(c) {
  $('#starters')?.remove();
  guided = true;
  say(
    cats[c] +
      ' kategorisindeki ' +
      by(c).length +
      ' ürün arasından sana uygun olanları bulalım.'
  );
  showQuestion();
}
function clearQuestion() {
  $('.chatquestion')?.remove();
}
function guideReply(k, v) {
  say(labelFor(k, v), true);
  intent = applyChoice(intent, k, v);
  showQuestion();
}
function showQuestion() {
  clearQuestion();
  const qs = questions(intent.c, intent),
    q = qs.find((x) => intent[x.k] === undefined);
  if (!q) return guideResults();
  $('#chips').innerHTML = ['c', ...qs.map((x) => x.k)]
    .filter((k) => intent[k])
    .map((k) =>
      quick(
        (k === 'c' ? cats[intent.c] : labelFor(k, intent[k])) + ' ×',
        'undoGuide("' + k + '")'
      )
    )
    .join('');
  $('#thread').insertAdjacentHTML(
    'beforeend',
    '<section class="chatquestion"><small>ADIM ' +
      (qs.indexOf(q) + 1) +
      ' / ' +
      qs.length +
      '</small><h3>' +
      q.q +
      '</h3>' +
      questionButtons(q, 'guideReply', 'inline') +
      '<small>Yanıtını aşağıya da yazabilirsin.</small></section>'
  );
  replies(
    quick(
      'Soruyu atla',
      'guideReply("' + q.k + '",' + (q.k === 'max' ? '0' : '""') + ')'
    ) +
      quick('Sonuçları göster', 'guideResults()') +
      quick('Baştan başla', 'openGuide(intent.c)')
  );
}
function undoGuide(k) {
  if (k === 'c') return restartAI();
  intent = applyChoice(intent, k, undefined);
  showQuestion();
}
function guideResults() {
  guided = false;
  clearQuestion();
  intent.max ??= 0;
  intent.t ??= '';
  nextAsk();
}

function starters() {
  const cards = unique(
    [
      cat,
      state.last,
      ...(market ? [503, 505, 500, 504] : [12, 61, 356, 256]),
    ].filter((c) => c && c >= 500 === market && by(c).length)
  ).slice(0, 4);
  $('#thread').insertAdjacentHTML(
    'beforeend',
    '<div id="starters"><div class="row"><b>Bir kategoriden başla</b>' +
      btn('Tümünü gör →', 'categoriesAI()', 'accent') +
      '</div><div class="startgrid">' +
      cards
        .map((c) =>
          btn(
            photo(best(c)[0].im) + '<span>' + cats[c] + ' ›</span>',
            'setAI("c",' + c + ')',
            'start' + c
          )
        )
        .join('') +
      '</div></div>'
  );
}
