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
  const INTENT = { moist: 'Nemlendirici', perfume: 'Parfüm', campaign: 'Kampanya', personal: 'Kişisel kampanya', keyword: 'Ürün arama', pdp: 'Ürün sayfası sorusu' };
  const MODE = { classic: 'Klasik', ai: 'Yapay zekâ', pdp: 'Ürün asistanı' };
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
  const none = all.filter(x => !x.n), camp = all.filter(x => x.intent === 'campaign' || x.intent === 'personal');
  const by = k => Object.entries(all.reduce((m, x) => (m[x[k]] = (m[x[k]] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]);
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
    <h2>Tüm sorgular</h2>${table(all)}`;
})();
