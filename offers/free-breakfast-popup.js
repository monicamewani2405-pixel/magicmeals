/* =========================================================
   offers/free-breakfast-popup.js: shows the "Something warm on us" poster (offers/free-breakfast-banner.js + .css): shop 999 and above, get 1 free Poha / Upma.
   It appears 3 times inside the first 5 minutes of a visit, at 0:20, 2:20 and 4:20 after the visit started (the clock and the count live in sessionStorage,
   so a reload never restarts them and it can never show a 4th time). It always shows all four pouches (Regular and Jain), because it is shown before the
   visitor has a cart. A showing is postponed (retried every 5 s) while the cart, the menu, the sign-in window or a video is open or the tab is in the
   background; it also waits for the visitor to answer the cookie notice (but not longer than 60 s into the visit), and is skipped for good once the free pouch is
   already unlocked. Tapping "Start shopping" closes it and goes to the shop. Switch off: freeOffer.popup = false in shopify-config.js.
   ========================================================= */
(function () {
  'use strict';
  var CFG = (window.SHOPIFY_CONFIG || {}).freeOffer || {};
  if (CFG.enabled === false || CFG.popup === false || !window.MMFreeBreakfastBanner) return;
  var SHOW_AT = [20, 140, 260];          // seconds after the visit started: all three fall inside 5 minutes
  var KEY = 'mm_free_popup', RETRY_MS = 5000, COOKIE_WAIT_S = 60;
  var state = read(), timer = null, backdrop = null, lastFocus = null;

  function read() {
    try { var s = JSON.parse(window.sessionStorage.getItem(KEY) || 'null'); if (s && s.t0 > 0 && s.shown >= 0) return s; } catch (e) { /* storage blocked */ }
    return { t0: Date.now(), shown: 0 };
  }
  function save() { try { window.sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* the schedule then restarts on reload: harmless */ } }
  function q(s) { return document.querySelector(s); }
  function overlayOpen() { return !!(q('.cart-drawer.open') || q('.mobile-drawer.open') || q('.auth-modal-backdrop.open') || q('.video-modal-backdrop.open') || q('.bro-backdrop:not([hidden])') || q('.fb-pop.open')); }
  function cookieAsking() { return !!q('.cc-card.cc-open') && (Date.now() - state.t0) < COOKIE_WAIT_S * 1000; }
  function unlocked() { return !!(window.MMOffer && window.MMOffer.unlocked && window.MMOffer.unlocked()); }

  function build() {
    var el = document.createElement('div');
    el.className = 'fb-pop';
    el.innerHTML = window.MMFreeBreakfastBanner.html();
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('.fb-close')) { close(); return; }
      if (e.target.closest('.fb-shop')) { close(); window.location.hash = 'shop'; }
    });
    return el;
  }
  function open() {
    if (!backdrop) backdrop = build();
    lastFocus = document.activeElement;
    backdrop.classList.add('open');
    var c = backdrop.querySelector('.fb-close'); if (c) { try { c.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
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
    timer = setTimeout(tick, Math.max(0, state.t0 + SHOW_AT[state.shown] * 1000 - Date.now()));
  }
  function tick() {
    if (unlocked()) return;                                          // already has the free pouch: stop for this visit
    if (document.hidden || overlayOpen() || cookieAsking()) { timer = setTimeout(tick, RETRY_MS); return; }
    state.shown += 1; save();
    open();
    // the next one is counted from the visit start so the three fit in 5 minutes; if one was postponed, the next is never earlier than 20 s after it
    var next = state.shown < SHOW_AT.length ? Math.max(state.t0 + SHOW_AT[state.shown] * 1000, Date.now() + 20000) : 0;
    clearTimeout(timer);
    if (next) timer = setTimeout(tick, next - Date.now());
  }
  save(); schedule();
})();
