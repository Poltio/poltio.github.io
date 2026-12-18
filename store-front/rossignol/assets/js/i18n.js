/* Two languages: Italian (the store's own, default) and English. Loaded before everything else.
   T(en, it) picks the string; static HTML carries the Italian in data-it / data-it-placeholder / data-it-aria. */
(function (root) {
  const KEY = 'ros.lang';
  let lang = 'it';
  try {
    const q = new URLSearchParams(root.location.search).get('lang');
    if (q === 'en' || q === 'it') root.localStorage.setItem(KEY, q);
    lang = root.localStorage.getItem(KEY) || 'it';
  } catch (e) {}
  if (lang !== 'en') lang = 'it';
  const IT = lang === 'it';
  const T = (en, it) => (IT ? it : en);

  function apply(scope) {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    if (!IT) return;
    (scope || document).querySelectorAll('[data-it]').forEach(el => { el.innerHTML = el.dataset.it; });
    (scope || document).querySelectorAll('[data-it-placeholder]').forEach(el => { el.placeholder = el.dataset.itPlaceholder; });
    (scope || document).querySelectorAll('[data-it-aria]').forEach(el => { el.setAttribute('aria-label', el.dataset.itAria); });
    (scope || document).querySelectorAll('[data-it-ask]').forEach(el => { el.dataset.akAsk = el.dataset.itAsk; });
    if (document.documentElement.dataset.itTitle) document.title = document.documentElement.dataset.itTitle;
  }

  function set(l) {
    try { root.localStorage.setItem(KEY, l); } catch (e) {}
    const u = new URL(root.location.href);
    u.searchParams.delete('lang');
    root.location.href = u.pathname + u.search + u.hash;
  }

  root.I18n = { lang, IT, T, set, apply };
  root.T = T;
  apply();
})(window);
