/* Cookie consent banner for Google consent mode v2. Self-contained (own styles), used on every page.
   Google Tag Manager is loaded only after an acceptance: ixoGtm() is in the <head> (build.py, ANALYTICS). */
(function () {
  var KEY = 'ixo-consent', MAX = 180 * 864e5;
  function read() { try { var c = JSON.parse(localStorage.getItem(KEY)); return c && Date.now() - c.t < MAX ? c : null; } catch (e) { return null; } }
  function apply(c, fire) {
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    var a = c.a ? 'granted' : 'denied', m = c.m ? 'granted' : 'denied';
    gtag('consent', 'update', { analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m });
    if (fire) dataLayer.push({ event: 'consent_update', consent_analytics: a, consent_ads: m });
  }
  // when a consent is taken back, remove the cookies Google had set (Analytics _ga*, Ads _gcl*)
  function clean(a, m) {
    var h = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (x) {
      var n = x.split('=')[0].trim();
      if ((!a && /^_(ga|gid|gat)/.test(n)) || (!m && /^_gcl/.test(n)))
        ['', ';domain=' + h, ';domain=.' + h].forEach(function (d) { document.cookie = n + '=;max-age=0;path=/' + d; });
    });
  }
  function save(a, m) {
    var c = { a: a ? 1 : 0, m: m ? 1 : 0, t: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    if (window.ixoGtm) ixoGtm(c.a, c.m);
    apply(c, true); clean(c.a, c.m); close();
  }
  var box;
  function close() { if (box) { box.remove(); box = null; } }
  function open() {
    if (box) return;
    var cur = read() || { a: 0, m: 0 };
    if (!document.getElementById('ck-css')) {
      var st = document.createElement('style'); st.id = 'ck-css';
      st.textContent = '.ck{position:fixed;z-index:80;left:max(16px,env(safe-area-inset-left));right:max(16px,env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom,0px));max-width:560px;margin-left:auto;background:#06282E;color:#F1FBF9;border:1px solid rgba(241,251,249,.3);border-radius:10px;padding:22px 24px;font:400 15px/1.6 "Manrope","Inter Tight",system-ui,sans-serif;text-align:left;box-shadow:0 18px 50px rgba(0,0,0,.55)}' +
        '.ck h2{font:700 20px/1.25 "Manrope",system-ui,sans-serif;margin:0 0 8px;color:#F1FBF9}.ck p{margin:0;color:#B9D8D5}.ck a{color:#F1FBF9;text-decoration:underline;text-decoration-color:#3FD0C0;text-underline-offset:3px}' +
        '.ck-opt[hidden]{display:none}.ck-opt{margin:14px 0 0;padding:14px 0 0;border-top:1px solid rgba(241,251,249,.14);display:grid;gap:10px}.ck-opt label{display:flex;gap:10px;align-items:flex-start;color:#F1FBF9;cursor:pointer}.ck-opt input{width:18px;height:18px;margin-top:3px;flex:none;accent-color:#3FD0C0}.ck-opt small{display:block;color:#B9D8D5;font-size:13px;margin:0;opacity:1}' +
        '.ck-b{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}.ck-b button{flex:1 1 130px;font:500 14px "Manrope","Inter Tight",system-ui,sans-serif;letter-spacing:.02em;padding:12px 16px;border-radius:999px;border:1px solid #F1FBF9;background:#F1FBF9;color:#0C4B55;cursor:pointer}.ck-b button:hover{background:#FFC94A;border-color:#FFC94A}' +
        '.ck-b .ck-s{flex:0 0 auto;background:transparent;border-color:transparent;color:#B9D8D5;text-decoration:underline;text-underline-offset:3px;padding:12px 6px}.ck-b .ck-s:hover{background:transparent;border-color:transparent;color:#F1FBF9}' +
        '.ck button:focus-visible,.ck input:focus-visible,.ck a:focus-visible{outline:2px solid #3FD0C0;outline-offset:2px}' +
        '@media(max-width:700px){.ck{left:8px;right:8px;bottom:8px;padding:18px 16px;max-height:calc(100svh - 16px);overflow:auto}.ck.over-bar{bottom:calc(74px + env(safe-area-inset-bottom,0px));max-height:calc(100svh - 90px)}.ck-b .ck-s{flex:1 1 100%;order:3}}';
      document.head.appendChild(st);
    }
    box = document.createElement('div');
    box.className = 'ck' + (document.querySelector('.callbar') ? ' over-bar' : '');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'ck-t'); box.setAttribute('aria-describedby', 'ck-d');
    var pol = document.querySelector('a[href="politiki-aporritou.html"]') ? ' <a href="politiki-aporritou.html">Πολιτική απορρήτου</a>' : '';
    box.innerHTML = '<h2 id="ck-t">Cookies</h2><p id="ck-d">Χρησιμοποιούμε cookies για να σας προσφέρουμε καλύτερη εμπειρία και να βελτιώνουμε συνεχώς τον ιστότοπο και τις υπηρεσίες μας.' + pol + '</p>' +
      '<div class="ck-opt" hidden><label><input type="checkbox" id="ck-a"><span>Στατιστικά<small>Ανώνυμη μέτρηση επισκέψεων (Google Analytics).</small></span></label>' +
      '<label><input type="checkbox" id="ck-m"><span>Διαφήμιση<small>Μέτρηση αποτελεσμάτων και εξατομίκευση διαφημίσεων (Google Ads).</small></span></label></div>' +
      '<div class="ck-b"><button type="button" data-k="no">Απόρριψη</button><button type="button" data-k="yes">Αποδοχή</button><button type="button" class="ck-s" data-k="set">Ρυθμίσεις</button></div>';
    document.body.appendChild(box);
    var opt = box.querySelector('.ck-opt'), A = box.querySelector('#ck-a'), M = box.querySelector('#ck-m');
    A.checked = !!cur.a; M.checked = !!cur.m;
    box.addEventListener('click', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-k');
      if (k === 'yes') save(1, 1);
      else if (k === 'no') save(0, 0);
      else if (k === 'set') {
        if (opt.hidden) { opt.hidden = false; e.target.textContent = 'Αποθήκευση επιλογών'; A.focus(); }
        else save(A.checked, M.checked);
      }
    });
  }
  window.ixoConsent = { open: open };
  // Analytics events: generate_lead = booking sent (main.js), phone_tap = tap on a phone link. Dropped, not queued, before consent.
  window.ixoEvent = function (name, params) { if (window.ixoGtmOn && window.gtag) gtag('event', name, params || {}); };
  function init() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-cookie-settings]');
      if (t) { e.preventDefault(); open(); }
      if (e.target.closest && e.target.closest('a[href^="tel:"]')) ixoEvent('phone_tap');
    });
    if (!read()) open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
