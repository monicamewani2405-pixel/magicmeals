/* =========================================================
   cookie-consent.js: the cookie notice. Google Analytics, the Meta Pixel, Google Ads and Clarity (analytics.js) start ONLY after "Accept".
   - Accept  -> remembered on this device; the notice never comes back (the footer's "Cookie settings" link reopens it, to change the mind).
   - No thanks -> nothing is tracked, and the notice comes back after 5 minutes (REASK_MS), also on the next visit if 5 minutes have passed.
   The choice lives in localStorage ('mm_consent' = {v:'granted'|'declined', t:time}). Nothing here blocks Add to Cart, the cart or checkout:
   the notice is a small card at the bottom (bottom-left on desktop, full width on a phone), never a full-screen pop-up.
   Styles: cookie-consent.css. Window API: MMConsent.get() / .open().  Event 'mm:consent' (detail.granted) tells analytics.js.
   ========================================================= */
(function () {
  'use strict';
  var KEY = 'mm_consent';
  var REASK_MS = 5 * 60 * 1000;      // after "No thanks": ask again in 5 minutes
  var FIRST_MS = 1200;               // first visit: after the page has settled
  var RETRY_MS = 30 * 1000;          // postponed while the cart or the menu is open
  var box = null, timer = null;
  var PREVIEW = /[?&]cookie_preview=1/.test(location.search);   // ?cookie_preview=1 shows the notice every time and stores nothing (for looking at it)

  function read() { try { var c = JSON.parse(window.localStorage.getItem(KEY) || 'null'); if (c && (c.v === 'granted' || c.v === 'declined') && c.t > 0) return c; } catch (e) { /* storage blocked */ } return null; }
  function write(v) { var c = { v: v, t: Date.now() }; try { window.localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* the choice then lasts until the page closes */ memory = c; } return c; }
  var memory = null;
  function get() { return read() || memory; }

  function busy() { return !!document.querySelector('.cart-drawer.open, .mobile-drawer.open, .auth-modal-backdrop.open, .video-modal-backdrop.open'); }

  function build() {
    var el = document.createElement('div');
    el.className = 'cc-card';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Cookie notice');
    el.innerHTML =
      '<div class="cc-text"><b>We use cookies</b>' +
      '<p>They show us which pages help you, and let us show our meals on Google and Facebook. Say no and the shop works exactly the same. <a href="#privacy-policy">Privacy policy</a></p></div>' +
      '<div class="cc-actions"><button type="button" class="cc-btn cc-no" data-cc="no">No thanks</button><button type="button" class="cc-btn cc-yes" data-cc="yes">Accept</button></div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cc]'); if (!b) return;
      if (b.getAttribute('data-cc') === 'yes') decide('granted'); else decide('declined');
    });
    document.body.appendChild(el);
    return el;
  }

  function show() {
    clearTimeout(timer);
    if (busy()) { timer = setTimeout(show, RETRY_MS); return; }
    if (!box) box = build();
    // two frames: the card is in the page first, then slides in (transform + opacity only)
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('cc-open'); }); });
  }
  function hide() { if (box) box.classList.remove('cc-open'); }

  function decide(v) {
    if (PREVIEW) { hide(); return; }
    write(v); hide(); clearTimeout(timer);
    document.dispatchEvent(new CustomEvent('mm:consent', { detail: { granted: v === 'granted' } }));
    if (v === 'declined') timer = setTimeout(show, REASK_MS);
  }

  function init() {
    if (PREVIEW) { timer = setTimeout(show, 600); return; }
    var c = get();
    if (!c) { timer = setTimeout(show, FIRST_MS); return; }
    if (c.v === 'declined') { var left = REASK_MS - (Date.now() - c.t); timer = setTimeout(show, Math.max(FIRST_MS, left)); }
  }

  window.MMConsent = { get: function () { var c = get(); return c ? c.v : ''; }, open: show };
  // footer link "Cookie settings"
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-cookie-settings]'); if (a) { e.preventDefault(); show(); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
