// Poltio AI Search on the Arçelik Blog (Mucize Lezzetler): AI-assisted results and content suggestions,
// without turning into a chat. Everything runs in the browser: read() stands in for the LLM intent layer,
// rank() for the recommendation algorithm, and the summary/"neden" lines for the LLM explanations.
(() => {
  const { recipes: RECIPES, products: PRODUCTS } = window.BLOG;
  const MARK = '../assets/poltio-mark.png';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (s) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/[’']/g, '');
  const cap = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tl = (n) => n.toLocaleString('tr-TR') + ' TL';
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1]);

  // ---------- Vocabulary ----------
  const COURSE = {
    corba: { rx: /corba/, one: 'çorba', many: 'çorbalar' },
    tatli: { rx: /tatli|\bkek|pasta|kurabiye|\btart|sufle|muhallebi|dondurma|desert|tiramisu/, one: 'tatlı', many: 'tatlılar' },
    icecek: { rx: /icecek|smoothie|limonata|serbet|slush|serinletici|ferahlatici/, one: 'içecek', many: 'içecekler' },
    kahvalti: { rx: /kahvalti|brunch|sabah/, one: 'kahvaltılık', many: 'kahvaltılıklar' },
    salata: { rx: /salata/, one: 'salata', many: 'salatalar' },
    balik: { rx: /balik|levrek|palamut|istavrit|somon|deniz urun/, one: 'balık yemeği', many: 'balık yemekleri' },
    et: { rx: /\bet\b|etli|kofte|kanat|biftek|kiyma|ciger|kebap|kebab|et yemeg/, one: 'et yemeği', many: 'et yemekleri' },
    sebze: { rx: /sebze yemeg|zeytinyagli/, one: 'sebze yemeği', many: 'sebze yemekleri' },
    hamur: { rx: /hamur isi|borek|milfoy|pogaca|pizza|lavas/, one: 'hamur işi', many: 'hamur işleri' },
    makarna: { rx: /makarna|risotto|pilav/, one: 'makarna ve pilav', many: 'makarna ve pilavlar' },
    recel: { rx: /recel/, one: 'reçel', many: 'reçeller' },
    ana: { rx: /aksam yemeg|ana yemek|ogle yemeg|yemek tarif/, one: 'ana yemek', many: 'ana yemekler' },
  };
  const MAINS = ['et', 'balik', 'sebze', 'makarna'];
  const APPS = {
    airfryer: { rx: /air ?fryer|fritoz|steamfry/, name: 'Airfryer' },
    thermo: { rx: /thermo|mutfak robotu/, name: 'ThermoGurme' },
    blender: { rx: /blender|rondo/, name: 'blender' },
    gurmesef: { rx: /gurme sef|cok amacli|pisirici|tencere/, name: 'Gurme Şef' },
    firin: { rx: /\bfirin(?!siz)|firinda|ankastre/, name: 'fırın' },
    mikrodalga: { rx: /mikrodalga/, name: 'mikrodalga' },
    espresso: { rx: /espresso|kahve makinesi|barista/, name: 'espresso makinesi' },
    slush: { rx: /slush|frozen/, name: 'Slush Up' },
    kefir: { rx: /kefir|yogurt makinesi/, name: 'yoğurt & kefir makinesi' },
    tost: { rx: /tost|izgara/, name: 'tost makinesi' },
    cay: { rx: /cay makinesi/, name: 'çay makinesi' },
  };
  const OCC = {
    misafir: { rx: /misafir|davet|konuk|kalabalik|ozel gun|sofra/, why: 'Misafir sofrasına yakışır', phrase: 'misafir sofrasına uygun' },
    yilbasi: { rx: /yilbasi|yeni yil/, why: 'Yılbaşı sofrasına', phrase: 'yılbaşı sofrasına uygun' },
    cocuk: { rx: /cocuk|ogrenci|beslenme/, why: 'Çocuklar sever', phrase: 'çocukların seveceği' },
    yaz: { rx: /\byaz|sicak hava|serinle/, why: 'Sıcak günlere ferah', phrase: 'sıcak günlere ferah' },
    kis: { rx: /\bkis|soguk hava|sicacik|isit/, why: 'Soğuk günlere sıcacık', phrase: 'soğuk günlere sıcacık' },
    'cay-saati': { rx: /cay saati|cay yanina|cayin yanina|5 cayi|cay icin/, why: 'Çay saatine', phrase: 'çay saatine uygun' },
    'dogum-gunu': { rx: /dogum gunu/, why: 'Kutlamalara uygun', phrase: 'kutlamalara uygun' },
  };
  // [tag, regex, label]
  const INGS = [
    ['bal-kabagi', /bal ?kaba/, 'bal kabağı'], ['kabak', /kabak/, 'kabak'], ['ispanak', /ispanak/, 'ıspanak'],
    ['patates', /patates/, 'patates'], ['mercimek', /mercimek/, 'mercimek'], ['tavuk', /tavuk/, 'tavuk'],
    ['kiyma', /kiyma/, 'kıyma'], ['somon', /somon/, 'somon'], ['levrek', /levrek/, 'levrek'],
    ['cikolata', /cikolata/, 'çikolata'], ['limon', /limon/, 'limon'], ['cilek', /cilek/, 'çilek'],
    ['visne', /visne/, 'vişne'], ['kiraz', /kiraz/, 'kiraz'], ['elma', /elma/, 'elma'], ['erik', /erik/, 'erik'],
    ['seftali', /seftali/, 'şeftali'], ['kestane', /kestane/, 'kestane'], ['muz', /\bmuz/, 'muz'],
    ['karpuz', /karpuz/, 'karpuz'], ['salatalik', /salatalik/, 'salatalık'], ['dut', /\bdut/, 'dut'],
    ['enginar', /enginar/, 'enginar'], ['karnibahar', /karnibahar/, 'karnıbahar'], ['fasulye', /fasulye/, 'fasulye'],
    ['bezelye', /bezelye/, 'bezelye'], ['kuskonmaz', /kuskonmaz/, 'kuşkonmaz'], ['patlican', /patlican/, 'patlıcan'],
    ['peynir', /peynir/, 'peynir'], ['yumurta', /yumurta/, 'yumurta'], ['sucuk', /sucuk/, 'sucuk'],
    ['sosis', /sosis/, 'sosis'], ['kahve', /kahve(?! makinesi)/, 'kahve'], ['tahin', /tahin/, 'tahin'],
    ['hindistan-cevizi', /hindistan ceviz/, 'hindistan cevizi'], ['pirinc', /pirinc/, 'pirinç'],
    ['domates', /domates/, 'domates'], ['havuc', /havuc/, 'havuç'], ['portakal', /portakal/, 'portakal'],
    ['yogurt', /yogurt(?! makinesi)/, 'yoğurt'], ['biber', /biber/, 'biber'], ['sut', /\bsut/, 'süt'],
  ];
  const MEAT = ['tavuk', 'kiyma', 'kofte', 'et', 'sucuk', 'sosis', 'ciger', 'biftek', 'kanat', 'balik', 'somon', 'levrek', 'palamut', 'istavrit'];

  // ---------- Reading the visitor's words (stands in for the LLM) ----------
  function read(raw) {
    let t = ' ' + norm(raw) + ' ';
    const s = { courses: [], apps: [], ings: [], excl: [], occ: [], quick: false, light: false, veg: false, noOven: false, minutes: null };
    if (/vejetaryen|etsiz|vegan/.test(t)) s.veg = true;
    if (/firinsiz|pisirmeden|firin olmadan|firin kullanmadan/.test(t)) s.noOven = true;
    if (/hafif|\bfit\b|saglikli|diyet|az yagli|kalorisi dusuk|light/.test(t)) s.light = true;
    const m = t.match(/(\d+)\s*(dk|dakika)/);
    if (m) { s.minutes = +m[1]; if (s.minutes <= 30) s.quick = true; }
    if (/hizli|pratik|cabuk|kolay|acele|vakit yok|zamanim yok/.test(t)) s.quick = true;
    Object.entries(OCC).forEach(([k, o]) => { if (o.rx.test(t)) s.occ.push(k); });
    Object.entries(APPS).forEach(([k, a]) => { if (a.rx.test(t)) s.apps.push(k); });
    if (s.noOven) s.apps = s.apps.filter((a) => a !== 'firin');
    for (const [tag, rx, label] of INGS) {
      const at = t.search(rx);
      if (at < 0) continue;
      const tail = t.slice(at, at + 40);
      const neg = /^\S*(siz|suz)\b/.test(tail) || /^\S* (olmasin|olmadan|haric|istemiyorum|sevmiyorum|yok)/.test(tail);
      (neg ? s.excl : s.ings).push(tag);
      if (tag === 'bal-kabagi') t = t.replace(/bal ?kaba\S*/g, ' ');
    }
    Object.entries(COURSE).forEach(([k, c]) => { if (c.rx.test(t)) s.courses.push(k); });
    s.exact = RECIPES.find((r) => t.includes(' ' + norm(r.title).replace(/^thermogurme ile /, '') + ' ')) || null;
    s.text = norm(raw).split(/\s+/).filter((w) => w.length > 2);
    return s;
  }

  // ---------- Ranking (stands in for the recommendation algorithm) ----------
  const courseOk = (r, cs) => cs.some((c) => (c === 'ana' ? MAINS.includes(r.course) : r.course === c));
  const isMeat = (r) => r.course === 'et' || r.course === 'balik' || r.tags.some((x) => MEAT.includes(x));
  function rank(s, relax = false) {
    const min = s.courses.length + s.apps.length + s.ings.length + s.occ.length + s.quick + s.light > 1 && !relax ? 3 : 1;
    return RECIPES.map((r, i) => {
      let sc = 0; const why = [];
      if (s.excl.some((x) => r.tags.includes(x))) return null;
      if (s.veg && isMeat(r)) return null;
      if (s.noOven && r.tags.includes('firin') && !r.tags.includes('firinsiz')) return null;
      if (s.courses.length) { if (courseOk(r, s.courses)) sc += 6; else if (!relax) return null; else sc -= 3; }
      s.apps.forEach((a) => { if (r.tags.includes(a)) { sc += 5; why.push(cap(APPS[a].name) + ' ile yapılır'); } else sc -= 2; });
      s.ings.forEach((x) => { if (r.tags.includes(x)) { sc += 4; why.push('İçinde ' + INGS.find((g) => g[0] === x)[2] + ' var'); } });
      if (s.ings.length && !s.ings.some((x) => r.tags.includes(x)) && !relax) sc -= 4;
      if (s.quick) { if (r.speed === 'h') { sc += 3; why.push('Kısa sürede hazır'); } else if (r.speed === 'u') sc -= 4; }
      if (s.light) { if (r.tags.includes('light')) { sc += 3; why.push('Hafif bir seçenek'); } else sc -= 1; }
      s.excl.forEach((x) => why.push(cap(INGS.find((g) => g[0] === x)[2]) + ' içermez'));
      if (s.veg) why.push('Vejetaryen');
      if (s.noOven && r.tags.includes('firinsiz')) { sc += 3; why.push('Fırın gerekmez'); }
      s.occ.forEach((o) => { if (r.tags.includes(o)) { sc += 3; why.push(OCC[o].why); } });
      s.text.forEach((w) => { if (norm(r.title).includes(w)) sc += 2; });
      if (s.exact === r) sc += 50;
      return { r, sc, why, i };
    }).filter((x) => x && x.sc >= min).sort((a, b) => b.sc - a.sc || a.i - b.i);
  }

  // ---------- Words the "LLM" writes ----------
  // Turkish takes the singular after a number: "4 çorba", "6 tarif".
  function phrase(s, n) {
    const adj = [s.quick && 'pratik', s.light && 'hafif', s.veg && 'vejetaryen', s.noOven && 'fırınsız'].filter(Boolean);
    const course = s.courses.length === 1 ? COURSE[s.courses[0]].one : 'tarif';
    const app = s.apps.length ? list(s.apps.map((a) => APPS[a].name)) + ' ile yapabileceğin' : '';
    const ing = s.ings.length ? 'içinde ' + list(s.ings.map((x) => INGS.find((g) => g[0] === x)[2])) + ' olan' : '';
    const excl = s.excl.length ? list(s.excl.map((x) => INGS.find((g) => g[0] === x)[2])) + ' içermeyen' : '';
    const lead = [app, s.occ.length ? OCC[s.occ[0]].phrase : '', ing, excl].filter(Boolean).join(', ');
    return [lead, n, adj.join(' ve '), course].filter((x) => x !== '').join(' ');
  }
  function summary(s, res, relaxed) {
    if (!res.length) return 'Bunu karşılayan bir tarif bulamadım. Bir tercihi kaldırmayı ya da başka bir malzeme yazmayı deneyebilirsin.';
    const top = res[0].r;
    if (s.exact && res[0].r === s.exact) return `“${top.title}” tarifini buldum. Altında aynı damak tadına uygun ${Math.min(res.length - 1, 5)} tarif daha var.`;
    const out = [];
    out.push(relaxed ? `Tam olarak eşleşen tarif yok; en yakın ${Math.min(res.length, 9)} tarifi seçtim.` : `${cap(phrase(s, res.length))} buldum.`);
    out.push(`En iyi eşleşme ${top.title}${top.time ? ` (${top.time})` : ''}${res[0].why[0] ? ': ' + res[0].why[0].toLocaleLowerCase('tr') : ''}.`);
    const app = productFor(s, res);
    if (app && !s.apps.length) out.push(`Öne çıkan tarifler ${app.p.name} ile de hazırlanabiliyor.`);
    if (s.minutes && s.minutes > 30) out.push(`${s.minutes} dakikadan uzun sürebilecekleri sona aldım.`);
    return out.join(' ');
  }
  function productFor(s, res) {
    const keys = s.apps.length ? s.apps : Object.keys(PRODUCTS).filter((k) => k !== 'blender');
    const count = keys.map((k) => ({ k, p: PRODUCTS[k], n: res.slice(0, 8).filter((x) => x.r.tags.includes(k)).length }))
      .filter((x) => x.p && x.n > 0).sort((a, b) => (b.k === 'firin' ? -1 : 0) - (a.k === 'firin' ? -1 : 0) || b.n - a.n);
    return count[0] || null;
  }
  function products(s, res) {
    const seen = new Set(); const out = [];
    const keys = [...s.apps, ...Object.keys(PRODUCTS)];
    for (const k of keys) {
      const p = PRODUCTS[k];
      if (!p || seen.has(p)) continue;
      const n = res.slice(0, 10).filter((x) => x.r.tags.includes(k)).length;
      if (!s.apps.includes(k) && n < 2) continue;
      seen.add(p); out.push({ k, p, n });
    }
    return out.sort((a, b) => (s.apps.includes(b.k) - s.apps.includes(a.k)) || (a.k === 'firin') - (b.k === 'firin') || b.n - a.n).slice(0, 3);
  }
  function refinements(s) {
    const out = [];
    if (!s.quick) out.push(['quick', 'Hızlı olsun']);
    if (!s.light) out.push(['light', 'Daha hafif']);
    if (!s.veg && !s.courses.some((c) => c === 'et' || c === 'balik')) out.push(['veg', 'Vejetaryen']);
    if (!s.apps.length) out.push(['app:airfryer', 'Airfryer ile']);
    if (!s.occ.includes('misafir')) out.push(['occ:misafir', 'Misafir için']);
    if (!s.courses.includes('tatli')) out.push(['course:tatli', 'Tatlı öner']);
    if (!s.courses.includes('corba')) out.push(['course:corba', 'Çorba öner']);
    return out.slice(0, 5);
  }

  // ---------- Chips: the understood state, editable without a chat ----------
  function chips(s) {
    const c = [];
    s.courses.forEach((k) => c.push(['course:' + k, cap(COURSE[k].one)]));
    s.apps.forEach((k) => c.push(['app:' + k, cap(APPS[k].name)]));
    s.ings.forEach((k) => c.push(['ing:' + k, cap(INGS.find((g) => g[0] === k)[2])]));
    s.excl.forEach((k) => c.push(['excl:' + k, INGS.find((g) => g[0] === k)[2] + ' olmasın']));
    if (s.quick) c.push(['quick', s.minutes ? `≤ ${s.minutes} dk` : 'Hızlı']);
    if (s.light) c.push(['light', 'Hafif']);
    if (s.veg) c.push(['veg', 'Vejetaryen']);
    if (s.noOven) c.push(['noOven', 'Fırınsız']);
    s.occ.forEach((k) => c.push(['occ:' + k, cap(OCC[k].phrase)]));
    return c;
  }
  function toggle(s, key, on) {
    const [k, v] = key.split(':');
    const arr = { course: 'courses', app: 'apps', ing: 'ings', excl: 'excl', occ: 'occ' }[k];
    if (arr) s[arr] = on ? [...new Set([...s[arr], v])] : s[arr].filter((x) => x !== v);
    else { s[k] = on; if (k === 'quick' && !on) s.minutes = null; }
    if (k === 'course' && on) s.courses = [v];
    s.exact = null; s.text = [];
  }

  // ---------- Page ----------
  const NAV = ['Püf Noktası', 'Alışveriş', 'Dekorasyon Ve Tasarım', 'Destek Ve Bilgi Merkezi', 'Teknoloji', 'Sürdürülebilirlik', 'Su Arıtma', 'Mucize Lezzetler'];
  const EXAMPLES = ['Akşam yemeği için 30 dakikada hazır olan bir şey', 'Airfryer ile çocukların seveceği tarifler', 'Elimde kabak ve peynir var', 'Misafire fırınsız tatlı', 'Hafif ve vejetaryen bir çorba', 'Tiramisu'];
  const COURSE_LABEL = { corba: 'Çorbalar', tatli: 'Tatlı', icecek: 'İçecek', kahvalti: 'Kahvaltı', salata: 'Salata', balik: 'Balık ve Deniz Ürünleri', et: 'Et Yemekleri', sebze: 'Sebze Yemekleri', hamur: 'Hamur İşi', makarna: 'Pilav ve Makarna', recel: 'Reçel', tursu: 'Turşu', ipucu: 'Mutfak İpuçları' };
  const SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  const SPARK = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/><path d="M19 15l.9 2.4 2.4.9-2.4.9L19 21.6l-.9-2.4-2.4-.9 2.4-.9z"/></svg>';

  document.body.innerHTML = `
    <div class="demo-bar"><img src="${MARK}" alt=""> Poltio AI Search demosu · <b>Arçelik Blog</b> · sohbet yok, sonuçlar ve içerik önerileri · <a href="../">Tüm demolar</a></div>
    <header class="bl-head"><div class="bl-w">
      <a class="bl-logo" href="./"><img src="../../arcelik/Arcelik_files/logo.png" alt="Arçelik"><span>blog</span></a>
      <nav class="bl-nav">${NAV.map((n) => `<a href="./" class="${n === 'Mucize Lezzetler' ? 'on' : ''}">${n}</a>`).join('')}</nav>
      <a class="bl-shop" href="https://www.arcelik.com.tr/">arcelik.com.tr</a>
    </div></header>
    <section class="bl-hero"><div class="bl-w">
      <p class="bl-crumb">Anasayfa / Mucize Lezzetler</p>
      <h1>Mucize Lezzetler</h1>
      <p class="bl-sub">Ne pişirmek istediğini kendi kelimelerinle yaz: elindeki malzemeler, ne kadar vaktin olduğu, hangi cihazı kullanacağın.</p>
      <form class="bl-search" id="bl-search" autocomplete="off" role="search">
        <button type="button" class="ai-pill on" id="ai-pill" aria-pressed="true" title="Yapay zekâ ile ara">${SPARK}AI</button>
        <input id="bl-q" type="search" enterkeyhint="search" aria-label="Tariflerde ara" placeholder="Örn. akşam yemeği için 30 dakikada hazır olan bir şey">
        <button class="bl-go" aria-label="Ara">${SEARCH_ICON}</button>
        <div class="ta" id="ta" hidden></div>
      </form>
      <div class="bl-try"><span>Dene:</span>${EXAMPLES.map((e) => `<button type="button" data-q="${esc(e)}">${esc(e)}</button>`).join('')}</div>
    </div></section>
    <main class="bl-w" id="bl-main"></main>
    <footer class="bl-foot"><div class="bl-w">Bu sayfa bir Poltio demosudur. Tarifler, görseller ve ürünler arcelik.com.tr kaynaklıdır; arama sonuçlarını ve açıklamaları tarayıcıda çalışan basit kurallar üretir.</div></footer>`;

  const main = $('#bl-main');
  const input = $('#bl-q');
  const ta = $('#ta');
  let ai = true;
  let S = null;

  const card = (x, i) => `
    <a class="rc" href="${x.r.url}" target="_blank" rel="noopener" style="--d:${i * 40}ms">
      <div class="rc-img"><img src="${x.r.img}" alt="" loading="lazy"><span class="rc-cat">${COURSE_LABEL[x.r.course] || ''}</span></div>
      <div class="rc-body"><h3>${esc(x.r.title)}</h3>
        <div class="rc-meta">${x.r.time ? `<span>⏱ ${x.r.time}</span>` : x.r.speed === 'h' ? '<span>⏱ Pratik</span>' : ''}${x.r.tags.includes('veg') ? '<span>Vejetaryen</span>' : ''}</div>
        ${x.why && x.why.length ? `<p class="rc-why">${SPARK}${esc(x.why.slice(0, 2).join(' · '))}</p>` : ''}
        <span class="rc-more">Tarife git →</span></div>
    </a>`;

  function renderHome() {
    S = null;
    main.innerHTML = `<h2 class="bl-h2">Son tarifler</h2><div class="rc-grid">${RECIPES.slice(0, 12).map((r, i) => card({ r }, i)).join('')}</div>`;
  }

  async function stream(el, text) {
    if (reduce) { el.textContent = text; return; }
    el.textContent = '';
    const words = text.split(' ');
    for (let i = 0; i < words.length; i++) { el.textContent += (i ? ' ' : '') + words[i]; await sleep(22); }
  }

  let runId = 0;
  async function renderResults(s, query) {
    S = s;
    const id = ++runId;
    let res = rank(s);
    let relaxed = false;
    if (res.length < 3) { const r2 = rank(s, true); if (r2.length > res.length) { res = r2; relaxed = true; } }
    const top = res.slice(0, 9);
    const prods = products(s, res);
    const cols = prods.filter((x) => x.p.collection);
    main.innerHTML = `
      <button type="button" class="bl-back" id="bl-back">← Mucize Lezzetler</button>
      <section class="ai-box" aria-live="polite">
        <div class="ai-head">${SPARK}<b>AI özeti</b><span class="ai-q">“${esc(query)}”</span></div>
        <p class="ai-text" id="ai-text"><span class="dots"><i></i><i></i><i></i></span></p>
        <div class="ai-row"><span class="ai-l">Anladığım</span><div class="chips">${chips(s).map(([k, l]) => `<button type="button" class="chip" data-off="${k}" title="Kaldır">${esc(l)}<span aria-hidden="true">×</span></button>`).join('') || '<span class="ai-none">Genel arama</span>'}</div></div>
        <div class="ai-row"><span class="ai-l">Daralt</span><div class="chips">${refinements(s).map(([k, l]) => `<button type="button" class="chip add" data-on="${k}">+ ${esc(l)}</button>`).join('')}</div></div>
      </section>
      <div class="bl-res">
        <div><h2 class="bl-h2">${relaxed ? 'En yakın tarifler' : 'Senin için seçtiğim tarifler'} <small>${res.length ? top.length + ' / ' + res.length : ''}</small></h2>
          <div class="rc-grid">${top.map(card).join('') || '<p class="bl-empty">Sonuç yok.</p>'}</div></div>
        <aside class="bl-side">
          ${prods.length ? `<h3 class="side-h">${SPARK} Bu tarifler için</h3>${prods.map(({ p, n, k }) => `
            <div class="pc"><img src="${p.img}" alt="" loading="lazy"><div><small>${p.model}</small><b>${esc(p.name)}</b>
              <p>${cap(p.what)}${n ? ` · önerilerden ${n} tanesinde kullanılabilir` : ''}</p>
              ${p.price ? `<span class="pc-price">${tl(p.price)}</span>` : ''}
              <div class="pc-act"><a href="${p.url}" target="_blank" rel="noopener">İncele</a>${p.collection ? `<a class="ghost" href="${p.collection}" target="_blank" rel="noopener">Tüm ${esc(APPS[k] ? APPS[k].name : '')} tarifleri</a>` : ''}</div></div></div>`).join('')}` : ''}
          <h3 class="side-h">İlgili içerikler</h3>
          <ul class="rel">${cols.map(({ p }) => `<li><a href="${p.collection}" target="_blank" rel="noopener">${esc(p.name.replace(/®|™/g, ''))} tarifleri</a></li>`).join('')}
            <li><a href="https://www.arcelik.com.tr/blog/tarifler" target="_blank" rel="noopener">Tüm tarifler</a></li>
            <li><a href="https://www.arcelik.com.tr/blog/videolu-tarifler" target="_blank" rel="noopener">Videolu tarifler</a></li></ul>
        </aside>
      </div>`;
    $('#bl-back').onclick = () => { input.value = ''; renderHome(); };
    await sleep(reduce ? 0 : 450);
    if (id === runId) await stream($('#ai-text'), summary(s, res, relaxed));
  }

  function renderClassic(q) {
    S = null;
    const words = norm(q).split(/\s+/).filter(Boolean);
    const res = RECIPES.filter((r) => words.every((w) => norm(r.title).includes(w))).map((r) => ({ r }));
    main.innerHTML = `<button type="button" class="bl-back" id="bl-back">← Mucize Lezzetler</button>
      <h2 class="bl-h2">“${esc(q)}” için ${res.length} sonuç</h2>
      ${res.length ? `<div class="rc-grid">${res.map(card).join('')}</div>` : '<p class="bl-empty">Sonuç bulunamadı. AI ile kendi kelimelerinle anlatmayı dene.</p>'}`;
    $('#bl-back').onclick = () => { input.value = ''; renderHome(); };
  }

  function search(q) {
    q = q.trim();
    ta.hidden = true;
    if (!q) return renderHome();
    if (!ai) return renderClassic(q);
    renderResults(read(q), q);
    main.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- Type-ahead: suggestions while typing ----------
  let tt;
  function typeahead() {
    clearTimeout(tt);
    const q = input.value.trim();
    if (!ai || q.length < 3) { ta.hidden = true; return; }
    tt = setTimeout(() => {
      const s = read(q);
      let res = rank(s); if (!res.length) res = rank(s, true);
      const c = chips(s);
      const p = productFor(s, res);
      ta.innerHTML = `
        ${c.length ? `<div class="ta-row">${SPARK}<span>Anladığım:</span>${c.map(([, l]) => `<em>${esc(l)}</em>`).join('')}</div>` : ''}
        ${res.slice(0, 4).map((x) => `<a class="ta-item" href="${x.r.url}" target="_blank" rel="noopener"><img src="${x.r.img}" alt=""><span><b>${esc(x.r.title)}</b><small>${esc(x.why[0] || COURSE_LABEL[x.r.course] || '')}</small></span></a>`).join('') || '<p class="ta-empty">Yazmaya devam et…</p>'}
        ${p ? `<a class="ta-item prod" href="${p.p.url}" target="_blank" rel="noopener"><img src="${p.p.img}" alt=""><span><b>${esc(p.p.name)}</b><small>Ürün · ${p.n} tarifte kullanılabilir</small></span></a>` : ''}
        <button type="submit" class="ta-all">Tüm sonuçları ve AI özetini gör <kbd>↵</kbd></button>`;
      ta.hidden = false;
    }, 180);
  }

  $('#bl-search').addEventListener('submit', (e) => { e.preventDefault(); search(input.value); });
  input.addEventListener('input', typeahead);
  input.addEventListener('focus', typeahead);
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') ta.hidden = true; });
  document.addEventListener('click', (e) => { if (!e.target.closest('#bl-search')) ta.hidden = true; });
  $('#ai-pill').onclick = (e) => {
    ai = !ai;
    e.currentTarget.classList.toggle('on', ai);
    e.currentTarget.setAttribute('aria-pressed', ai);
    input.placeholder = ai ? 'Örn. akşam yemeği için 30 dakikada hazır olan bir şey' : 'Tarif ara';
    ta.hidden = true;
  };
  document.querySelector('.bl-try').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-q]');
    if (!b) return;
    input.value = b.dataset.q;
    if (!ai) $('#ai-pill').click();
    search(b.dataset.q);
  });
  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-off],[data-on]');
    if (!b || !S) return;
    const s = { ...S, courses: [...S.courses], apps: [...S.apps], ings: [...S.ings], excl: [...S.excl], occ: [...S.occ] };
    if (b.dataset.off) toggle(s, b.dataset.off, false); else toggle(s, b.dataset.on, true);
    const q = chips(s).map(([, l]) => l).join(', ') || 'Tüm tarifler';
    input.value = q;
    renderResults(s, q);
  });

  window.__ab = { read, rank };
  renderHome();
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0) { input.value = q0; search(q0); }
})();
