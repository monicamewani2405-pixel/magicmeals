/* =========================================================
   offers/sweet-popup.js: the "Something sweet on us" poster (shop for 999 and above, get 1 free dessert).
   It appears 3 times inside the first 5 minutes of a visit, like the pop-up on magicmeals.shop (which opens 20 seconds after the page loads):
   at 0:20, 2:20 and 4:20 after the visit started. The visit clock and the count live in sessionStorage, so reloading or moving between pages
   does not restart them and it can never show a 4th time. A showing is postponed (retried every 5 s) while the cart, the menu, the sign-in
   window, the brochure form or a video is open, or the tab is in the background, and skipped for good once the free dessert is already unlocked.
   Behaviour of the offer itself (free dessert in the cart): main.js (freeDessertState) + offers/offers.css.
   Switch off: freeDessert.enabled = false in shopify-config.js.
   ========================================================= */
(function () {
  'use strict';
  var CFG = (window.SHOPIFY_CONFIG || {}).freeDessert || {};
  if (CFG.enabled === false) return;

  var IMG = 'offers/sweet-on-us.jpg';
  var SHOW_AT = [20, 140, 260];          // seconds after the visit started: all three fall inside 5 minutes
  var KEY = 'mm_sweet_popup';
  var RETRY_MS = 5000;
  var state = read();                    // { t0: ms, shown: n }
  var timer = null, backdrop = null, lastFocus = null;

  function read() {
    try { var s = JSON.parse(window.sessionStorage.getItem(KEY) || 'null'); if (s && s.t0 > 0 && s.shown >= 0) return s; } catch (e) { /* storage blocked */ }
    return { t0: Date.now(), shown: 0 };
  }
  function save() { try { window.sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* the schedule then restarts on reload: harmless */ } }

  function overlayOpen() {
    var q = function (s) { return document.querySelector(s); };
    return !!(q('.cart-drawer.open') || q('.mobile-drawer.open') || q('.auth-modal-backdrop.open') || q('.video-modal-backdrop.open') || q('.bro-backdrop:not([hidden])') || q('.sweet-pop.open'));
  }
  function unlocked() { return !!(window.MMOffer && window.MMOffer.unlocked && window.MMOffer.unlocked()); }

  function build() {
    var src = window.MMA ? window.MMA(IMG) : IMG;
    var el = document.createElement('div');
    el.className = 'sweet-pop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Something sweet on us: free dessert on orders of 999 rupees and above');
    el.innerHTML =
      '<div class="sweet-pop-card">' +
        '<button type="button" class="sweet-pop-close" aria-label="Close">✕</button>' +
        '<img class="sweet-pop-img" src="' + src + '" width="1200" height="800" alt="Something sweet on us. Shop for ₹999 and above and get 1 free dessert with your order: Gajar Halwa, Rawa Sheera or Aam Ras.">' +
        '<div class="sweet-pop-foot">' +
          '<button type="button" class="btn sweet-pop-cta">Pick my free dessert</button>' +
          '<small>Add ₹999 of meals to your cart and choose a dessert: it is free, applied automatically.</small>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('.sweet-pop-close')) { close(); return; }
      if (e.target.closest('.sweet-pop-cta') || e.target.closest('.sweet-pop-img')) { close(); window.location.hash = 'shop?category=Desserts'; }
    });
    return el;
  }

  function open() {
    if (!backdrop) backdrop = build();
    lastFocus = document.activeElement;
    backdrop.classList.add('open');
    var c = backdrop.querySelector('.sweet-pop-close'); if (c) { try { c.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }
  function close() {
    if (!backdrop) return;
    backdrop.classList.remove('open');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    lastFocus = null;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && backdrop && backdrop.classList.contains('open')) close(); });

  function schedule() {
    clearTimeout(timer);
    if (state.shown >= SHOW_AT.length) return;
    var due = state.t0 + SHOW_AT[state.shown] * 1000;
    timer = setTimeout(tick, Math.max(0, due - Date.now()));
  }
  function tick() {
    if (unlocked()) return;                                          // already has the free dessert: stop for this visit
    if (document.hidden || overlayOpen()) { timer = setTimeout(tick, RETRY_MS); return; }
    state.shown += 1; save();
    open();
    // the next one is counted from the visit start, not from now, so the three always fit in 5 minutes; if one was postponed, the next is never earlier than 20 s after it
    var next = state.shown < SHOW_AT.length ? Math.max(state.t0 + SHOW_AT[state.shown] * 1000, Date.now() + 20000) : 0;
    clearTimeout(timer);
    if (next) timer = setTimeout(tick, next - Date.now());
  }

  save();
  schedule();
})();
