/* Promo bar, header, nav, profile sheet, account, AI search box, side tab, footer. */
(function (root) {
  const { esc, ICON } = root.Ui;
  const C = () => root.CATALOG;
  const LOGO = 'https://bf64fa64.cdn.akinoncloud.com/static_omnishop/atelier-v469/img/logo-new-2.png';

  const WHERE = { onboarding: 'ana sayfada', home: 'ana sayfada', search: 'aramada', pdp: 'ürün sayfasında', profile: 'profilinizde' };
  let currentCat = null, lastCount = null;

  function answeredCount() { return Object.keys(State.getAnswers()).length; }
  const catOf = k => C().categories.find(c => c.key === k);

  /* "Parfümler filtresinden", "ana sayfada": where this answer was learned last. */
  function source(key) {
    const e = State.getLog().filter(x => x.type === 'answer' && x.key === key).pop();
    if (!e) return '';
    const [where, cat] = String(e.where).split(':');
    if (where === 'plp') return `${catOf(cat) ? catOf(cat).plural : ''} listesinde`;
    return WHERE[where] || '';
  }

  // Atelier Rebul's top nav. Hediyeler, Parfüm, Ev Dekorasyonu and Banyo ve Vücut are live in this demo; the rest are shown for fidelity.
  // Rebul's real menu. Items without a category here open a listing view or ask Atelier Rebul'e Sor instead.
  const NAV = [['İndirimli Hediye Setleri', 'hediye', 'sale'], ['Yılbaşı Özel', null, 'Yılbaşı için hediye seti'], ['Hediyeler', 'hediye'],
    ['Parfum Artisanal', null, 'Parfum Artisanal, extrait de parfüm'], ['Parfüm', 'parfum'], ['Koleksiyonlar', null, ''], ['Kolonya 80°', null, 'Kolonya gibi ferah, turunçgil bir koku'],
    ['Ev Dekorasyonu', 'ev'], ['Banyo ve Vücut', 'mist']];
  function navLinks(cls) {
    const a = State.getAnswers();
    const d = State.isOnboarded() ? Profile.discover(a, State.getLog(), State.getShowAll()) : null;
    const curSort = new URLSearchParams(location.search).get('sort') || '';
    const c = cls ? ` class="${cls}"` : '';
    return NAV.map(([label, cat, x]) => !cat
      ? `<button type="button" data-ak-ask="${esc(x)}"${c}>${esc(label)}</button>`
      : `<a href="plp.html?cat=${cat}${x ? '&sort=' + x : ''}"${cat === currentCat && (x || '') === curSort ? ' aria-current="page"' : ''}${c}>${esc(label)}${!x && d && d.cat === cat ? ' <span class="for-you">Size özel</span>' : ''}</a>`).join('');
  }

  function header() {
    return `<div class="demo-bar">Poltio konsept demosu · Atelier Rebul ürünleriyle hazırlandı · Atelier Rebul mağazası değildir, ödeme kapalıdır</div>
    <div class="ticker" aria-label="Kampanya">İlk Siparişe Özel %10 İndirim! Kod: <b>TANISMA10</b></div>
    <header class="site-header rb-header">
      <div class="wrap site-header__bar">
        <div class="site-header__left">
          <button class="icon-btn hide-desktop" data-open="menu" aria-label="Menü">${ICON.menu}</button>
          <form class="ak-bar" data-ak-form role="search" autocomplete="off">
            <span class="ak-bar__icon" aria-hidden="true">${ICON.search}</span>
            <label class="visually-hidden" for="ak-bar-input">Arayın ya da Atelier Rebul'e kendi cümlelerinizle sorun</label>
            <input id="ak-bar-input" placeholder="Ara ya da Atelier Rebul'e sor…">
            <span class="ak-bar__badge" aria-hidden="true">${ICON.spark}AI</span>
          </form>
        </div>
        <a class="logo logo--img" href="index.html" aria-label="Atelier Rebul, demo ana sayfa"><img src="${LOGO}" alt="Atelier Rebul" width="140" height="96"></a>
        <div class="site-header__right">
          <span class="hdr-icons">
            <button class="profile-pill" data-open="profile" aria-label="Koku profiliniz">
              <span class="label-long" data-pill-label>Koku profiliniz</span><span class="profile-pill__n" data-pill-count></span>
            </button>
            <span class="icon-btn hide-mobile" aria-hidden="true">${ICON.heart}</span>
            <a class="icon-btn" href="cart.html" aria-label="Sepet">${ICON.bag}<span class="badge-count" data-bag-count hidden></span></a>
            <button class="icon-btn" data-open="account" data-account-btn aria-label="Hesap">${ICON.user}</button>
          </span>
        </div>
      </div>
      <div class="incog-bar" data-incog-bar hidden><span>${ICON.mask} Gizli mod · yeni müşteri görünümü</span><button class="link-btn" data-incog="off">Kapat</button></div>
      <nav class="nav rb-nav" aria-label="Ana menü" data-nav></nav>
    </header>
    <button type="button" class="side-tab" data-side-tab>İmza Kokunu Bul</button>
    <dialog class="sheet" id="dlg-account" aria-labelledby="dlg-account-t">
      <div class="sheet__head"><h2 id="dlg-account-t">Atelier Rebul'e üye olun</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body" data-account-body></div>
    </dialog>
    <dialog class="sheet" id="dlg-profile" aria-labelledby="dlg-profile-t">
      <div class="sheet__head"><h2 id="dlg-profile-t">Koku profiliniz</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body" data-profile-body></div>
    </dialog>
    <dialog class="sheet sheet--left" id="dlg-menu" aria-label="Menü">
      <div class="sheet__head"><h2>Menü</h2><button class="icon-btn" data-close aria-label="Kapat">${ICON.close}</button></div>
      <div class="sheet__body"><div class="menu-list" data-menu></div></div>
    </dialog>`;
  }

  function footer() {
    const P = 'https://d3b8d9.cdn.akinoncloud.com/products';
    return `<footer class="site-footer rb-footer">
      <div class="rb-footer__top"><div class="wrap">
        <h3>Sana özel indirim ve fırsatları kaçırma!</h3>
        <p>Yeni ürün ve koleksiyon, indirimler ve fırsatları ilk sen öğren</p>
        <div class="rb-footer__email" aria-disabled="true"><span>E-posta adresiniz</span><b>Kayıt Ol</b></div>
        <p class="rb-footer__note">Bülten kaydı bu demoda kapalıdır.</p>
      </div></div>
      <div class="wrap rb-footer__grid">
        <div class="rb-footer__brand"><img src="${P}/2025/09/10/34/8ef59f42-6198-4f00-a2b3-8da6eb694958.jpg" alt="Atelier Rebul" width="200" height="34">
          <p>1895'ten bu yana İstanbul Pera'da doğan formüller ve kokular.</p>
          <div class="rb-footer__badges"><img src="${P}/2026/09/16/12813/40d2ca9d-f5e2-4508-866e-37a050aecceb.png" alt="Certified B Corporation" height="56"><img src="${P}/2026/09/16/12813/f91f6cb7-dad6-4ab8-a081-4c8645dfd73f.png" alt="Cruelty Free International" height="56"></div></div>
        <div><h3>Kurumsal</h3><ul><li>Hikayemiz</li><li>Mağazalar</li><li>Heritage Store</li><li>Blog Atelier</li><li>Kurumsal Satış</li></ul></div>
        <div><h3>Kategoriler</h3><ul><li>Kolonya 80°</li><li>Çubuklu Oda Kokusu</li><li>Erkek Parfüm</li><li>Kadın Parfüm</li><li>Mumlar</li></ul></div>
        <div><h3>Yardım</h3><ul><li>Bize Ulaşın</li><li>Sıkça Sorulan Sorular</li><li>Teslimat ve Kargo</li><li>Değişim ve İade</li><li>KVKK</li></ul></div>
        <div class="rb-footer__base"><span>Ürün adları, görseller, fiyatlar ve koku bilgileri: Atelier Rebul (atelierrebul.com.tr, 10 Ara 2026). Sorular: Poltio'daki "'O' Özel Kokuyu Birlikte Keşfedelim" içeriği. Konsept demo: Poltio.</span><span>© 2026 Atelier Rebul</span></div>
      </div></footer>`;
  }

  function renderProfile() {
    const body = document.querySelector('[data-profile-body]');
    const a = State.getAnswers();
    const inc = State.isIncognito();
    const acc = State.getAccount();
    body.innerHTML = (acc
      ? `<p class="acct-row"><b>Merhaba ${esc(acc.name)}.</b> Koku profiliniz Atelier Rebul hesabınıza kaydedildi.</p>`
      : `<div class="acct-row acct-row--cta"><span><b>Bu profili kaydedin</b><small>Üye olun; profiliniz her cihazda ve mağazalarımızda sizinle olsun.</small></span><button class="btn" data-open="account">Üye ol</button></div>`) +
      `<label class="incog-toggle">
        <span><b>${ICON.mask} Gizli mod</b><small>${inc ? 'Açık. Bu geçici bir profil; kapatınca kendi profilinize dönersiniz.' : 'Mağazayı yeni bir müşteri gibi görün. Profiliniz saklanır.'}</small></span>
        <input type="checkbox" role="switch" data-incog-switch ${inc ? 'checked' : ''}>
      </label>
      <div class="ptabs" role="tablist">${TABS.map(([k, t]) => `<button type="button" role="tab" data-ptab="${k}" aria-selected="${k === ptab}">${t}</button>`).join('')}</div>` +
      (ptab === 'people' ? people() : `<p class="q__sub" style="margin:0 0 6px">${ptab === 'ev' ? 'Evinizin kokusu, parfümünüzden ayrı bir profil. Mumlar ve oda kokuları buna göre dizilir.' : 'Her soru, filtre ve arama profilinize eklenir ve tüm mağaza ona göre değişir. Dilediğiniz an değiştirin.'}</p>` +
      groups(a).map(([title, qs]) => `<h3 class="profile-group">${esc(title)}</h3>` + qs.map(q => {
        const ans = q.answers.find(x => x.key === a[q.key]);
        const src = ans ? source(q.key) : '';
        return `<div class="profile-row" data-row="${q.key}">
          <div class="profile-row__top">
            <div><div class="eyebrow">${esc(q.short)}</div><div class="profile-row__value${ans ? '' : ' is-empty'}">${ans ? esc(ans.title) : 'Yanıtlanmadı'}${src ? ` <small class="profile-row__src">${esc(src)} öğrenildi</small>` : ''}</div></div>
            <div class="profile-row__actions"><button class="link-btn" data-edit="${q.key}">${ans ? 'Değiştir' : 'Ekle'}</button>${ans ? `<button class="link-btn" data-clear="${q.key}">Sil</button>` : ''}</div>
          </div><div data-edit-slot></div></div>`;
      }).join('')).join('')) +
      `<div style="margin-top:20px;display:grid;gap:10px"><a class="btn btn--accent btn--block" href="index.html">Mağazamı gör</a><button class="btn btn--ghost btn--block" data-reset>Baştan başla</button></div>`;
    body.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => {
      const q = C().questions.find(x => x.key === b.dataset.edit);
      const slot = b.closest('.profile-row').querySelector('[data-edit-slot]');
      Question.render(slot, q, a[q.key], v => State.setAnswer(q.key, v, 'profile'), { variant: 'inline' });
    }));
    body.querySelectorAll('[data-ptab]').forEach(b => b.addEventListener('click', () => { ptab = b.dataset.ptab; renderProfile(); }));
    body.querySelectorAll('[data-person-del]').forEach(b => b.addEventListener('click', () => State.removePerson(+b.dataset.personDel)));
    const pf = body.querySelector('[data-person-form]');
    if (pf) pf.addEventListener('submit', e => { e.preventDefault(); State.addPerson(Object.fromEntries(new FormData(pf))); });
    body.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => State.clearAnswer(b.dataset.clear)));
    body.querySelector('[data-reset]').addEventListener('click', () => { State.resetAll(); location.href = 'index.html'; });
    body.querySelector('[data-incog-switch]').addEventListener('change', e => setIncognito(e.target.checked));
  }

  /* Account: the profile, picks and cart are what the shopper keeps by signing up. */
  function renderAccount() {
    const body = document.querySelector('[data-account-body]');
    const a = State.getAnswers();
    const n = Object.keys(a).length;
    const bag = State.getCart().reduce((s, x) => s + x.qty, 0);
    const keep = [
      n ? `Koku profiliniz: <b>${n} yanıt</b>` : 'Koku profiliniz, siz alışveriş yaptıkça',
      a.who === 'gift' ? 'Hediye listeniz ve sevdiklerinizin kokuları' : 'İmza kokunuz ve onu evinize taşıyan ürünler',
      bag ? `Sepetinizdeki <b>${bag} ürün</b>` : 'Seçimleriniz ve sepetiniz',
    ];
    body.innerHTML = `<p class="acct__lede">Atelier Rebul'ün sizin için seçtiklerini saklayın. Profiliniz her cihazda ve mağazalarımızda sizinle; her ziyaret kaldığınız yerden başlar.</p>
      <ul class="acct__keep">${keep.map(k => `<li>${ICON.check}<span>${k}</span></li>`).join('')}</ul>
      <form class="acct__form" data-account-form>
        <label>Adınız<input name="first" autocomplete="given-name" required maxlength="40"></label>
        <label>E-posta<input name="email" type="email" autocomplete="email" required></label>
        <button class="btn btn--block">Üye ol</button>
        <p class="acct__note">Konsept demo: hiçbir şey gönderilmez. Sizi selamlayabilmek için yalnızca adınız bu cihazda tutulur.</p>
      </form>`;
    body.querySelector('[data-account-form]').addEventListener('submit', e => {
      e.preventDefault();
      if (!State.createAccount(e.target.first.value)) return;
      document.getElementById('dlg-account').close();
      Ui.toast(`Hoş geldiniz ${esc(State.getAccount().name)}. Profiliniz ve seçimleriniz kaydedildi.`);
    });
  }

  /* "Hakkınızda" (store-wide), then one group per department. */
  /* Profile tabs: the perfume profile, the home's own profile, and the people the shopper buys gifts for. */
  let ptab = 'parfum';
  const TABS = [['parfum', 'Parfüm'], ['ev', 'Ev kokusu'], ['people', 'Hediye listem']];
  function groups(a) {
    const byKey = k => C().questions.find(q => q.key === k);
    if (ptab === 'ev') return [['Ev kokunuz', C().categories.find(c => c.key === 'ev').questions.map(byKey)]];
    return [['Hakkınızda', ['who', 'type', 'g'].map(byKey)], ['Koku tercihiniz', ['fam', 'char'].map(byKey)],
      ...Profile.navCategories(a).filter(c => c.key !== 'ev' && c.questions.length).map(c => [c.plural, c.questions.map(byKey)])];
  }

  /* A saved person becomes an Atelier Rebul'e Sor question: "Annem için kadın çiçeksi hediye". */
  function askFor(x) {
    const fam = x.fam && (C().questions.find(q => q.key === 'fam').answers.find(a => a.key === x.fam) || {}).title;
    return `${x.name} için ${x.g ? { w: 'kadın', m: 'erkek' }[x.g] + ' ' : ''}${fam ? fam.toLocaleLowerCase('tr-TR') + ' ' : ''}hediye`;
  }

  function people() {
    const Q = k => C().questions.find(q => q.key === k);
    const opts = k => Q(k).answers.filter(x => x.key !== 'any').map(x => `<option value="${x.key}">${esc(x.title)}</option>`).join('');
    const title = (k, v) => (Q(k).answers.find(x => x.key === v) || {}).title || '';
    const list = State.getPeople().map((x, i) => ({ ...x, i, d: Ui.daysTo(x.date) })).sort((x, y) => (x.d ?? 999) - (y.d ?? 999));
    return `<p class="q__sub" style="margin:0 0 6px">Düzenli hediye aldığınız kişileri ve sevdikleri kokuları kaydedin; özel günleri yaklaşınca hatırlatalım.</p>` +
      list.map(x => {
        const taste = [x.g && { w: 'Kadın', m: 'Erkek' }[x.g], x.fam && title('fam', x.fam)].filter(Boolean).join(' · ');
        return `<div class="profile-row"><div class="profile-row__top">
          <div><div class="eyebrow">${x.d == null ? 'Özel gün yok' : `${esc(Ui.dayMonth(x.date))} · ${x.d ? `${x.d} gün sonra` : 'bugün'}`}</div>
          <div class="profile-row__value">${esc(x.name)}${taste ? ` <small class="profile-row__src">${esc(taste)}</small>` : ''}</div></div>
          <div class="profile-row__actions"><button class="link-btn" data-ak-ask="${esc(askFor(x))}">Hediye seç</button><button class="link-btn" data-person-del="${x.i}">Sil</button></div>
        </div></div>`;
      }).join('') +
      `<form class="person-form" data-person-form>
        <label>Kim?<input name="name" required maxlength="40" placeholder="Annem, eşim…"></label>
        <label>Özel gün<input name="date" type="date"></label>
        <label>Kadın / erkek<select name="g"><option value="">Bilmiyorum</option>${opts('g')}</select></label>
        <label>Sevdiği kokular<select name="fam"><option value="">Bilmiyorum</option>${opts('fam')}</select></label>
        <button class="btn btn--block">Listeme ekle</button>
      </form>`;
  }

  function setIncognito(on) {
    State.setIncognito(on);
    Ui.toast(on ? 'Gizli mod açık · yeni bir müşterisiniz' : 'Tekrar hoş geldiniz · profiliniz geri geldi');
  }

  function update() {
    const inc = State.isIncognito();
    const n0 = answeredCount();
    document.querySelectorAll('[data-pill-count]').forEach(el => { el.textContent = n0; });
    const acc = State.getAccount();
    document.querySelectorAll('[data-pill-label]').forEach(el => { el.textContent = acc ? `Merhaba ${acc.name}` : 'Koku profiliniz'; });
    document.querySelectorAll('[data-account-btn]').forEach(el => { el.dataset.open = acc ? 'profile' : 'account'; el.setAttribute('aria-label', acc ? `Hesap: ${acc.name}` : 'Üye ol'); });
    if (lastCount !== null && n0 > lastCount) document.querySelectorAll('.profile-pill').forEach(el => {
      el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
    });
    lastCount = n0;
    document.querySelectorAll('[data-nav]').forEach(el => { el.innerHTML = navLinks(); });
    document.querySelectorAll('[data-menu]').forEach(el => { el.innerHTML = navLinks().replace(/<a /g, '<a class="menu-link" '); });
    document.querySelectorAll('.profile-pill').forEach(el => el.classList.toggle('is-incog', inc));
    document.querySelectorAll('[data-incog-bar]').forEach(el => { el.hidden = !inc; });
    const n = State.getCart().reduce((s, x) => s + x.qty, 0);
    document.querySelectorAll('[data-bag-count]').forEach(el => { el.textContent = n; el.hidden = !n; });
    if (document.getElementById('dlg-profile').open) renderProfile();
  }

  function mount({ page, cat }) {
    currentCat = cat || null;
    State.init({ questions: C().questions, productIds: C().products.map(p => p.id) });
    const params = new URLSearchParams(location.search);
    if (params.has('onboarding')) { // presenter reset: fresh profile, onboarding again
      State.resetAll();
      params.delete('onboarding');
      history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : ''));
    }
    State.applyUrlPreset(location.search);
    document.getElementById('shell-top').innerHTML = header();
    document.getElementById('shell-bottom').innerHTML = footer();
    document.addEventListener('click', e => {
      const open = e.target.closest('[data-open]');
      if (open) {
        const d = document.getElementById('dlg-' + open.dataset.open);
        if (open.dataset.open === 'profile') renderProfile();
        if (open.dataset.open === 'account') { renderAccount(); const pd = document.getElementById('dlg-profile'); if (pd.open) pd.close(); }
        // Desktop: the profile opens beside the page, not over it, so every edit shows in the store at once.
        const side = open.dataset.open === 'profile' && matchMedia('(min-width: 900px)').matches;
        d.classList.toggle('sheet--side', side);
        if (!d.open) side ? d.show() : d.showModal();
      }
      if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
      if (e.target.closest('[data-incog="off"]')) setIncognito(false);
      if (e.target.tagName === 'DIALOG') e.target.close(); // backdrop click
      if (e.target.closest('[data-side-tab]')) root.AskRebul.open('', 'side');
    });
    document.addEventListener('keydown', e => { const d = document.getElementById('dlg-profile'); if (e.key === 'Escape' && d.open && !d.matches(':modal')) d.close(); });
    // The search box is the AI search: free text opens the Atelier Rebul'e Sor conversation.
    const bar = document.querySelector('[data-ak-form]');
    bar.addEventListener('submit', e => { e.preventDefault(); const i = bar.querySelector('input'); if (!i.value.trim()) return; root.AskRebul.open(i.value.trim(), 'drop'); i.value = ''; i.blur(); });
    bar.querySelector('input').addEventListener('click', e => { if (!e.target.value) root.AskRebul.open('', 'drop'); });
    // Every product card's "Sepete Ekle", wherever the card is rendered (list, product page, home, AI search).
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-card-add]');
      if (!b) return;
      const p = Ui.byId(b.dataset.cardAdd), a = State.getAnswers();
      State.logEvent({ type: 'add', id: p.id, shade: 'U', suggested: false, tier: Match.tier(p, a), from: page });
      State.addToCart(p.id, 'U');
      Ui.toast(`Sepete eklendi · ${esc(p.name)} <a href="cart.html">Sepete git</a>`);
    });
    document.addEventListener('click', e => { const ex = e.target.closest('[data-ak-ask]'); if (!ex) return; document.querySelectorAll('dialog[open]').forEach(d => d.close()); root.AskRebul.open(ex.dataset.akAsk); });
    State.onChange(update);
    update();
  }

  root.Shell = { mount, update, askFor };
})(window);
