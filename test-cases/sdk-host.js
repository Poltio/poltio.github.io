(function () {
  var DEFAULT = 'https://sdk-stage.poltio.com';
  var PREVIEW = /^https:\/\/[a-z0-9-]+---sdk-stage-734jdjokhq-ew\.a\.run\.app$/;
  var host = DEFAULT;
  var requested = new URLSearchParams(location.search).get('sdk');
  if (requested) {
    try {
      var origin = new URL(requested).origin;
      if (PREVIEW.test(origin)) host = origin;
    } catch (e) {}
  }
  window.POLTIO_SDK_HOST = host;
  if (host === DEFAULT) return;

  function keepSdk(e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.origin !== location.origin) return;
    if (a.getAttribute('href').charAt(0) === '#') return;
    var u = new URL(a.href);
    u.searchParams.set('sdk', host);
    a.href = u.href;
  }
  document.addEventListener('click', keepSdk, true);
  document.addEventListener('auxclick', keepSdk, true);
})();

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('script[data-sdk-path]').forEach(function (old) {
    var s = document.createElement('script');
    for (var i = 0; i < old.attributes.length; i++) {
      var attr = old.attributes[i];
      if (attr.name !== 'data-sdk-path') s.setAttribute(attr.name, attr.value);
    }
    if (!s.id) s.id = 'poltiosdk';
    s.src = window.POLTIO_SDK_HOST + old.getAttribute('data-sdk-path');
    old.replaceWith(s);
  });
});
