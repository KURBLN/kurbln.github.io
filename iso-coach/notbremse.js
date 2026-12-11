/* ISO Coach — the emergency brake (P44, P47 in Luke's protocol).
   An error in a click handler otherwise vanishes silently: the button just
   does nothing. And if the app fails while loading, nothing is drawn that a
   banner could hang on. So this script lives OUTSIDE the app bundle, loads
   first and needs nothing from it. Plain ES5, no styles from the app. */
(function () {
  var shown = 0;
  var lang = 'en';
  try { lang = localStorage.getItem('iso-coach-lang') || (navigator.language || 'en').slice(0, 2); } catch (e) { /* private mode */ }
  var de = lang === 'de';
  function banner(text) {
    if (shown++ > 2 || !document.body) return;
    var d = document.createElement('div');
    d.setAttribute('role', 'alert');
    d.setAttribute('style', 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#7f1d1d;color:#fff;'
      + 'font:14px/1.45 system-ui,sans-serif;padding:12px 16px calc(12px + env(safe-area-inset-bottom));white-space:pre-wrap;word-break:break-word');
    d.textContent = (de ? 'Fehler in der App – deine Messwerte sind gesichert. Tippen zum Neuladen.\n'
                        : 'Something went wrong — your measurements are saved. Tap to reload.\n') + text;
    d.onclick = function () { location.reload(); };
    document.body.appendChild(d);
  }
  window.addEventListener('error', function (e) {
    banner((e.message || '?') + ' · ' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || '?'));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    banner(String((r && r.message) || r || '?'));
  });
})();
