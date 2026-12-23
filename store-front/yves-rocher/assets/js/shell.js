/* Header with the hybrid search, nav, "Tercihlerim" (memory) sheet, login, footer. */
(function (root) {
  const { esc, ICON, when } = root.Ui;
  const C = () => root.CATALOG, M = () => root.Memory, B = () => root.Brain;

  function header() {
    return `<div class="demo-bar">Poltio konsept demosu · Yves Rocher ürün feed’i ve Guided Selling içerikleriyle · Yves Rocher mağazası değildir, ödeme kapalıdır ·
        <a href="index.html#senaryolar">Sunum senaryoları</a> · <a href="analytics.html">Arama analitiği</a></div>
    <div class="ticker" aria-label="Kampanya"><button type="button" data-ak-ask="Şu an hangi kampanyalar var?">Yılbaşı fırsatı: seçili ürünlerde %40 · Cilt bakımında 2+ alımda %25 <u>Kampanyaları gör</u></button></div>
    <header class="site-header yr-header">
      <div class="wrap site-header__bar">
        <button class="icon-btn hide-desktop" data-open="menu" aria-label="Menü">${ICON.menu}</button>
        <a class="yr-logo" href="index.html" aria-label="Yves Rocher, demo ana sayfa"><span>${ICON.leaf}</span><b>YVES ROCHER</b><small>Botanik Güzellik</small></a>
        <div class="hs" data-hs>
          <form class="hs__form" data-hs-form role="search" autocomplete="off">
            <label class="visually-hidden" for="hs-input">Ürün arayın</label>
            <input id="hs-input" data-hs-input>
            <span class="hs__tag">${ICON.spark}Yapay zekâ</span><button class="hs__go" aria-label="Ara">${ICON.search}</button>
          </form>
          <div class="hs__drop" data-hs-drop hidden></div>
        </div>
        <div class="hdr-icons">
          <button class="mem-pill" data-open="memory" aria-label="Tercihlerim"><span>Tercihlerim</span><b data-mem-count></b></button>
          <button class="icon-btn" data-open="login" data-acct aria-label="Giriş yap">${ICON.user}<small data-acct-name></small></button>
          <a class="icon-btn" href="cart.html" aria-label="Sepet">${ICON.bag}<span class="badge-count" data-bag-count hidden></span></a>
        </div>
      </div>
      <nav class="nav yr-nav" aria-label="Ana menü" data-nav></nav>
    </header>
    <dialog class="sheet" id="dlg-memory" aria-labelledby="dlg-memory-t">
      <div class="sheet__head"><h2 id="dlg-memory-t">Tercihlerim</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body" data-memory-body></div>
    </dialog>
    <dialog class="sheet" id="dlg-login" aria-labelledby="dlg-login-t">
      <div class="sheet__head"><h2 id="dlg-login-t">Giriş yap</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body" data-login-body></div>
    </dialog>
    <dialog class="sheet sheet--left" id="dlg-menu" aria-label="Menü">
      <div class="sheet__head"><h2>Menü</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body"><div class="menu-list" data-menu></div></div>
    </dialog>`;
  }

  const nav = cur => C().CATS.map(c => `<a href="plp.html?cat=${c.key}"${c.key === cur ? ' aria-current="page"' : ''}>${esc(c.title)}</a>`).join('') +
    `<button type="button" data-ak-ask="Şu an hangi kampanyalar var?">Kampanyalar</button>`;

  function footer() {
    return `<footer class="site-footer yr-footer"><div class="wrap yr-footer__grid">
      <div><b class="yr-footer__logo">${ICON.leaf} YVES ROCHER</b><p>1959’dan beri bitkilerin gücüyle güzellik.</p></div>
      <div><h3>Kurumsal</h3><ul><li>Hakkımızda</li><li>Mağazalar</li><li>Yeşil Kart</li></ul></div>
      <div><h3>Yardım</h3><ul><li>Sıkça Sorulan Sorular</li><li>Kargo ve Teslimat</li><li>İade ve Değişim</li><li>KVKK</li></ul></div>
      <div class="yr-footer__base">Ürün adları, görseller ve fiyatlar: Yves Rocher ürün feed’i (21 Ara 2026). Sorular ve ürün eşlemeleri: Poltio’daki Yves Rocher Guided Selling içerikleri.
        Kampanyalar: “Yılbaşı %40” feed fiyatlarından; diğerleri demo verisidir. Konsept demo: Poltio.</div>
    </div></footer>`;
  }

  /* ---------- Tercihlerim: what is remembered, where it came from, and the shopper's controls ---------- */
  const SRC_TXT = f => `${esc(f.src || '')} · ${when(f.at)}`;
  function rows(who) {
    const pr = M().profile(who);
    const facts = Object.entries(pr.facts).map(([k, f]) => ({ key: k, label: B().SLOTS[k] ? B().SLOTS[k].label : k, value: B().label(k, f.v), f }));
    const notes = [...pr.like.map(n => ({ key: 'note:' + n.n, label: 'Koku', value: B().label('like', n.n), f: n })), ...pr.dislike.map(n => ({ key: 'note:' + n.n, label: 'Koku', value: B().label('dislike', n.n), f: n }))];
    const all = [...facts, ...notes];
    if (!all.length) return '<p class="mem__empty">Henüz bir şey hatırlamıyorum.</p>';
    return all.map(r => `<div class="mem__row${M().stale(r.f) ? ' is-stale' : ''}">
      <div><span class="eyebrow">${esc(r.label)}</span><b>${esc(r.value)}</b><small>${SRC_TXT(r.f)}${M().stale(r.f) ? ' · <em>teyit bekliyor</em>' : ''}</small></div>
      <div class="mem__acts">${M().stale(r.f) ? `<button class="link-btn" data-mconfirm="${esc(who)}|${r.key}">Hâlâ geçerli</button>` : ''}<button class="link-btn" data-mclear="${esc(who)}|${r.key}">Sil</button></div></div>`).join('');
  }
  /* Adding a preference by hand, as in the Rebul profile: only what this profile does not know yet. */
  const AGES = { '18-24': 21, '25-34': 28, '35-44': 38, '45+': 50 };
  function addForm(who) {
    const pr = M().profile(who), S = B().SLOTS, notes = new Set([...pr.like, ...pr.dislike].map(n => n.n));
    const groups = ['skin', 'concern', 'age', 'timing', 'gender', 'intensity'].filter(k => !pr.facts[k])
      .map(k => [S[k].label, k === 'age' ? Object.entries(AGES).map(([t, v]) => [v, `${t} yaş`]) : Object.entries(S[k].v)].concat([k]))
      .concat([['like', 'Sevdiği kokular'], ['dislike', 'Sevmediği kokular']].map(([k, t]) => [t, Object.keys(B().NOTES).filter(n => !notes.has(n)).map(n => [n, B().label(k, n)]), k]))
      .filter(([, opts]) => opts.length);
    if (!groups.length) return '';
    return `<form class="mem__add" data-madd="${esc(who)}"><label class="visually-hidden" for="madd-${esc(who)}">Tercih ekle</label>
      <select id="madd-${esc(who)}" required><option value="">Tercih ekle…</option>${groups.map(([t, opts, k]) => `<optgroup label="${esc(t)}">${opts.map(([v, l]) => `<option value="${k}|${esc(v)}">${esc(l)}</option>`).join('')}</optgroup>`).join('')}</select>
      <button class="btn btn--ghost">Ekle</button></form>`;
  }
  function renderMemory() {
    const body = document.querySelector('[data-memory-body]');
    const c = M().consent();
    const flows = M().flows();
    const played = Object.keys(flows).map(id => root.Flow.byId(id)).filter(Boolean);
    body.innerHTML = `<p class="mem__lede">Aramalarınızda ve testlerde söylediklerinizi hatırlarım; bir sonraki aramada tekrar sormam. Başkası için yaptığınız aramalar <b>sizin profilinizi değiştirmez</b>.</p>
      <fieldset class="mem__consent"><legend>Hafıza</legend>
        ${[['remember', 'Hatırla', 'Bu cihazda saklanır'], ['session', 'Yalnızca bu oturum', 'Sekmeyi kapatınca silinir'], ['off', 'Hatırlama', 'Hiçbir tercih saklanmaz']].map(([v, t, s]) =>
          `<label><input type="radio" name="consent" value="${v}"${v === c ? ' checked' : ''}><span><b>${t}</b><small>${s}</small></span></label>`).join('')}
        <label class="mem__days">Saklama süresi <select data-mdays${c !== 'remember' ? ' disabled' : ''}>${[30, 90, 365].map(d => `<option value="${d}"${d === M().days() ? ' selected' : ''}>${d} gün</option>`).join('')}</select></label>
      </fieldset>
      <h3 class="profile-group">Benim için</h3>${rows('self')}${addForm('self')}
      ${M().people().map(n => `<h3 class="profile-group">${esc(n)} için <button class="link-btn" data-mforget="${esc(n)}">Profili sil</button></h3>${rows(n)}${addForm(n)}`).join('')}
      ${played.length ? `<h3 class="profile-group">Çözdüğünüz testler</h3><ul class="mem__flows">${played.map(f => `<li>${esc(root.Finder.NAME[f.id] || f.title)} · ${Object.keys(flows[f.id]).length} yanıt</li>`).join('')}</ul>` : ''}
      <div class="mem__foot"><button class="btn btn--ghost btn--block" data-mforget-all>Tüm tercihlerimi unut</button>
        <p class="acct__note">Konsept demo: tercihler yalnızca bu tarayıcıda tutulur, hiçbir yere gönderilmez.</p></div>`;
    body.querySelectorAll('[name=consent]').forEach(r => r.addEventListener('change', () => { M().setConsent(r.value); root.Ui.toast(r.value === 'off' ? 'Hafıza kapalı · tercihleriniz silindi' : r.value === 'session' ? 'Tercihler yalnızca bu oturumda tutulacak' : 'Tercihleriniz bu cihazda hatırlanacak'); }));
    const ds = body.querySelector('[data-mdays]'); ds.addEventListener('change', () => M().setDays(+ds.value));
    body.querySelectorAll('[data-mclear]').forEach(b => b.addEventListener('click', () => { const [w, k] = b.dataset.mclear.split('|'); M().clear(w, k); }));
    body.querySelectorAll('[data-mconfirm]').forEach(b => b.addEventListener('click', () => { const [w, k] = b.dataset.mconfirm.split('|'); M().confirm(w, k); }));
    body.querySelectorAll('[data-mforget]').forEach(b => b.addEventListener('click', () => M().forget(b.dataset.mforget)));
    body.querySelector('[data-mforget-all]').addEventListener('click', () => M().forgetAll());
    body.querySelectorAll('[data-madd]').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const who = f.dataset.madd, [k, v] = f.querySelector('select').value.split('|'), src = 'Tercihlerim’den eklendi';
      if (k === 'like' || k === 'dislike') M().note(who, k, v, src); else M().set(who, k, k === 'age' ? +v : v, src);
      root.Ui.toast('Tercih eklendi · bir sonraki aramada kullanılacak');
    }));
  }

  /* Demo login: a name and a birth month, so personal (birthday) campaigns can show. */
  function renderLogin() {
    const body = document.querySelector('[data-login-body]');
    const acc = M().account(), m = new Date().getMonth() + 1;
    const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    body.innerHTML = acc ? `<p class="acct__lede">Merhaba ${esc(acc.name)}. Size özel kampanyalarınız sepette ve aramada görünür.</p><button class="btn btn--ghost btn--block" data-logout>Çıkış yap</button>`
      : `<p class="acct__lede">Giriş yapın; doğum günü indirimi ve size tanımlı kampanyalar aramada ve sepette görünsün.</p>
      <form class="acct__form" data-login-form>
        <label>Adınız<input name="first" autocomplete="given-name" required maxlength="40"></label>
        <label>Doğum ayınız<select name="bm">${months.map((x, i) => `<option value="${i + 1}"${i + 1 === m ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
        <button class="btn btn--block">Giriş yap</button>
        <p class="acct__note">Konsept demo: şifre yok, hiçbir şey gönderilmez. Doğum ayı yalnızca doğum günü kampanyasını göstermek için.</p></form>`;
    const f = body.querySelector('[data-login-form]');
    if (f) f.addEventListener('submit', e => { e.preventDefault(); M().login(f.first.value, f.bm.value); document.getElementById('dlg-login').close(); root.Ui.toast(`Hoş geldiniz ${esc(f.first.value)} · size özel kampanyalarınız açıldı`); });
    const lo = body.querySelector('[data-logout]'); if (lo) lo.addEventListener('click', () => { M().logout(); document.getElementById('dlg-login').close(); });
  }

  function update() {
    const pr = M().profile('self');
    const n = Object.keys(pr.facts).length + pr.like.length + pr.dislike.length + M().people().length;
    document.querySelectorAll('[data-mem-count]').forEach(el => { el.textContent = n || ''; el.hidden = !n; });
    const acc = M().account();
    document.querySelectorAll('[data-acct-name]').forEach(el => { el.textContent = acc ? acc.name : ''; });
    const bag = M().getCart().reduce((s, x) => s + x.qty, 0);
    document.querySelectorAll('[data-bag-count]').forEach(el => { el.textContent = bag; el.hidden = !bag; });
    if (document.getElementById('dlg-memory').open) renderMemory();
    if (document.getElementById('dlg-login').open) renderLogin();
  }

  function mount({ cat } = {}) {
    M().init();
    const params = new URLSearchParams(location.search);
    if (params.has('demo')) { M().seed(params.get('demo')); params.delete('demo'); history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '')); }
    document.getElementById('shell-top').innerHTML = header();
    document.getElementById('shell-bottom').innerHTML = footer();
    document.querySelectorAll('[data-nav]').forEach(el => { el.innerHTML = nav(cat); });
    document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = nav(cat).replace(/<a /g, '<a class="menu-link" '); });
    root.Ask.wire(); // the hybrid search dropdown lives in aisearch.js
    document.addEventListener('click', e => {
      const open = e.target.closest('[data-open]');
      if (open) {
        const k = open.dataset.open;
        if (k === 'memory') renderMemory();
        if (k === 'login') renderLogin();
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        document.getElementById('dlg-' + k).showModal();
      }
      if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
      if (e.target.tagName === 'DIALOG') e.target.close();
      const ask = e.target.closest('[data-ak-ask]');
      if (ask) { document.querySelectorAll('dialog[open]').forEach(d => d.close()); root.Ask.open(ask.dataset.akAsk); }
      const fd = e.target.closest('[data-finder]');
      if (fd) root.Finder.open(fd.dataset.finder);
      const add = e.target.closest('[data-card-add]');
      if (add) { const p = C().byId(add.dataset.cardAdd); M().add(p.id); root.Ui.toast(`Sepete eklendi · ${esc(p.name)} <a href="cart.html">Sepete git</a>`); }
    });
    M().onChange(update);
    update();
  }

  root.Shell = { mount, update };
})(window);
