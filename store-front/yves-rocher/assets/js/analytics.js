/* Search Analytics: every query shoppers type (classic, AI search, product assistant), with intent and result count,
   so the brand can read the open-ended prompts, the searches that found nothing and the campaign questions.
   The demo shows this browser's queries on top of a labelled sample. */
(function () {
  const M = Memory, { esc } = Ui;
  Shell.mount({});
  const h = 36e5;
  const SAMPLE = [
    ['Nemlendirici arıyorum', 'ai', 'moist', 3], ['kuru cildim için gece kremi', 'ai', 'moist', 2], ['20 yaşındayım kırışıklık kremi', 'ai', 'moist', 1],
    ['yağlı his bırakmayan hafif krem', 'ai', 'moist', 3], ['hydra water', 'classic', 'keyword', 9], ['ruj', 'classic', 'keyword', 37],
    ['Şu an hangi kampanyalar var?', 'ai', 'campaign', 4], ['2 alana 1 bedava var mı', 'ai', 'campaign', 4], ['doğum günü indirimim var mı', 'ai', 'personal', 1],
    ['anneme çiçeksi parfüm', 'ai', 'perfume', 3], ['vanilyalı ama tatlı olmayan parfüm', 'ai', 'perfume', 3], ['güneş kremi spf 50 bebek', 'ai', 'keyword', 0],
    ['retinol serum', 'classic', 'keyword', 0], ['niacinamide', 'classic', 'keyword', 0], ['Hassas ciltte kullanılır mı?', 'pdp', 'pdp', 1],
    ['Bu krem gözenek tıkar mı', 'pdp', 'pdp', 0], ['erkek için nemlendirici', 'ai', 'moist', 2], ['kargo ücretsiz mi', 'ai', 'campaign', 4],
  ].map(([q, mode, intent, n], i) => ({ q, mode, intent, n, at: Date.now() - (i + 2) * 3 * h, sample: true }));
  const mine = M.queries();
  const all = [...mine.slice().reverse(), ...SAMPLE];
  const INTENT = { moist: 'Nemlendirici', serum: 'Serum', perfume: 'Parfüm', campaign: 'Kampanya', personal: 'Kişisel kampanya', keyword: 'Ürün arama', pdp: 'Ürün sayfası sorusu' };
  const MODE = { classic: 'Klasik', ai: 'Yapay zekâ', pdp: 'Ürün asistanı' };
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
  const none = all.filter(x => !x.n), camp = all.filter(x => x.intent === 'campaign' || x.intent === 'personal');
  const by = k => Object.entries(all.reduce((m, x) => (m[x[k]] = (m[x[k]] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]);
  /* Journeys: each AI search with the products it showed and what the shopper did next (product page, cart), until the next search.
     This browser's searches first, then labelled samples built from the same picking rules. */
  const C = CATALOG, B = Brain, ev = M.events(), ai = mine.filter(x => x.picks && x.picks.length);
  const own = ai.map((x, i) => {
    const end = Math.min(ai[i + 1] ? ai[i + 1].at : Infinity, x.at + 30 * 6e4);
    return { q: x.q, at: x.at, person: x.person, picks: x.picks, steps: ev.filter(e => e.at >= x.at && e.at < end) };
  }).reverse();
  const ids = list => list.slice(0, 3).map(i => i.p.id);
  const DEMO = [
    ['kuru cildim için nemlendirici', ids(B.moist({ skin: 'kuru' }, '').list), [['view', 0], ['cart', 0]]],
    ['yağlı cildim için serum', ids(B.moist({ skin: 'yagli', concern: 'yag' }, '', 'serum').list), [['view', 0]]],
    ['anneme çiçeksi parfüm', ids(B.perfume({ gender: 'kadin', gift: true }, { like: ['ciceksi'], dislike: [] }).list), [['view', 1], ['cart', 1]], true],
    ['20 yaşındayım, kırışıklık kremi', ids(B.moist({ skin: 'kuru', concern: 'yas', age: 20 }, 'kırışıklık').list), []],
  ].map(([q, picks, steps, person], i) => ({ q, picks, person, sample: true, at: Date.now() - (i + 1) * 5 * h, steps: steps.filter(([, k]) => picks[k]).map(([e, k]) => ({ ev: e, id: picks[k] })) }));
  const trips = [...own, ...DEMO];
  const nm = id => { const p = C.byId(id); return p ? p.name : id; };
  const step = (t, e) => { const k = t.picks.indexOf(e.id); return `<li class="an__step an__step--${e.ev}">${e.ev === 'cart' ? 'Sepete ekledi' : 'Ürün sayfasına gitti'}: <b>${esc(nm(e.id))}</b> <small>${k < 0 ? 'öneri dışı' : `${k + 1}. öneri`}</small></li>`; };
  const opened = trips.filter(t => t.steps.some(e => e.ev === 'view' && t.picks.includes(e.id))), carted = trips.filter(t => t.steps.some(e => e.ev === 'cart'));
  const counts = {};
  trips.forEach(t => { t.picks.forEach(id => { (counts[id] = counts[id] || { shown: 0, view: 0, cart: 0 }).shown++; }); t.steps.forEach(e => { if (counts[e.id]) counts[e.id][e.ev]++; }); });
  const topPicks = Object.entries(counts).sort((a, b) => b[1].shown - a[1].shown || b[1].cart - a[1].cart).slice(0, 8);
  const journeyHtml = `<h2>Oturum yolculukları</h2>
    <p class="an__hint">Her yapay zekâ araması: yazılan prompt, önerilen ürünler ve kullanıcının sonra ne yaptığı. ${own.length ? `Bu tarayıcıdaki ${own.length} arama en üstte; ` : ''}gri kartlar örnek veridir.</p>
    <div class="an__kpis"><div><b>${trips.length}</b><span>Öneri gösterilen arama</span></div><div><b>${pct(opened.length, trips.length)}</b><span>Öneriden ürün sayfasına</span></div><div><b>${pct(carted.length, trips.length)}</b><span>Sepete ekleme</span></div></div>
    <ol class="an__trips">${trips.slice(0, 8).map(t => `<li class="an__trip${t.sample ? ' is-sample' : ''}"><div class="an__tq">“${esc(t.q)}”${t.person ? ' <em>başkası için</em>' : ''}<small>${new Date(t.at).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></div>
      <ul><li class="an__step">Önerildi: ${t.picks.map(id => esc(nm(id))).join(', ')}</li>${t.steps.map(e => step(t, e)).join('') || '<li class="an__step an__step--left">Bir ürüne gitmeden ayrıldı</li>'}</ul></li>`).join('')}</ol>
    <h2>En çok önerilen ürünler</h2><table class="an__t"><tr><th>Ürün</th><th>Önerildi</th><th>Ürün sayfası</th><th>Sepet</th></tr>${topPicks.map(([id, c]) => `<tr><td>${esc(nm(id))}</td><td>${c.shown}</td><td>${c.view}</td><td>${c.cart}</td></tr>`).join('')}</table>
    <p class="an__note">Konsept: bu sayfadaki veriler bu tarayıcıda tutulur ve örnek veriyle birlikte gösterilir. Gerçek bir müşteri panelinde aynı görünüm, sunucuda saklanan arama ve oturum kayıtlarından gelir.</p>`;
  const table = list => `<table class="an__t"><tr><th>Sorgu</th><th>Kanal</th><th>Niyet</th><th>Sonuç</th><th>Zaman</th></tr>${list.map(x => `<tr class="${x.n ? '' : 'is-none'}${x.sample ? ' is-sample' : ''}"><td>${esc(x.q)}${x.person ? ' <em>başkası için</em>' : ''}</td><td>${MODE[x.mode] || x.mode}</td><td>${INTENT[x.intent] || x.intent || '—'}</td><td>${x.n ? x.n : 'Sonuç yok'}</td><td>${new Date(x.at).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td></tr>`).join('')}</table>`;
  document.querySelector('[data-analytics]').innerHTML = `<h1 class="display">Arama analitiği</h1>
    <p class="an__lede">Kullanıcıların yazdığı her sorgu: klasik arama, yapay zekâ ile arama ve ürün sayfası asistanı. Sorgular kimlik ya da profil bilgisi olmadan saklanır.
      Bu tarayıcıda yaptığınız <b>${mine.length}</b> arama en üstte; gri satırlar örnek veridir.</p>
    <div class="an__kpis">
      <div><b>${all.length}</b><span>Sorgu</span></div><div><b>${pct(all.filter(x => x.mode === 'ai').length, all.length)}</b><span>Yapay zekâ ile</span></div>
      <div><b>${pct(none.length, all.length)}</b><span>Sonuçsuz</span></div><div><b>${camp.length}</b><span>Kampanya sorusu</span></div></div>
    <div class="an__cols"><section><h2>Niyetler</h2><ul class="an__bars">${by('intent').map(([k, v]) => `<li><span>${INTENT[k] || k}</span><i style="--w:${v / all.length * 100}%"></i><b>${v}</b></li>`).join('')}</ul></section>
      <section><h2>Sonuçsuz sorgular</h2><p class="an__hint">Katalog ya da veri zenginleştirme fırsatları.</p><ul class="an__list">${none.map(x => `<li>${esc(x.q)} <small>${MODE[x.mode] || ''}</small></li>`).join('') || '<li>Yok</li>'}</ul></section>
      <section><h2>Kampanya aramaları</h2><ul class="an__list">${camp.map(x => `<li>${esc(x.q)}</li>`).join('')}</ul></section></div>
    ${journeyHtml}
    <h2>Tüm sorgular</h2>${table(all)}`;
})();
