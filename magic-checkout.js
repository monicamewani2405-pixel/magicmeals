/**
 * Magic Meals: opens Razorpay Magic Checkout right on the website (no jump to the store's cart page).
 *
 *   MagicDirect.open(direct) -> Promise<boolean>
 *     direct = { cartId, code, items: [{ variantId, productId, quantity }] }   (from ShopifyConnector.checkout)
 *     Resolves true once the Razorpay window is open (the customer is now in it), false if it could not be opened, so the caller can fall back
 *     to the store's cart page. Nothing is charged by this file: the payment happens inside Razorpay's window.
 *
 * Flow: /api/magic-order makes the Razorpay order from the verified Shopify cart -> window.Razorpay (magic-checkout.js SDK) opens ->
 * on payment /api/magic-complete makes the Shopify order -> a Magic Meals thank-you page (logo, personal thank-you, what happens next, the order with pictures, "Track your order" link to Shopify's status page).
 * If the order cannot be completed after a payment, the customer is shown the payment id (never silently lost).
 */
(function () {
  'use strict';
  var SDK = 'https://checkout.razorpay.com/v1/magic-checkout.js';
  var sdkPromise = null;
  // On our own site the two calls below go to this same address; in the Shopify theme window.MM_API_BASE is the sign-in/checkout service on Vercel (it accepts calls from the store, api/_lib/http.js).
  var BASE = String(window.MM_API_BASE || '').replace(/\/$/, '');

  function loadSdk() {
    if (window.Razorpay) return Promise.resolve();
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = SDK; s.async = true;
      s.onload = function () { window.Razorpay ? resolve() : reject(new Error('sdk')); };
      s.onerror = function () { sdkPromise = null; reject(new Error('sdk')); };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }

  function post(url, data) {
    return fetch(BASE + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }); });
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // After a successful payment: ask Razorpay to create the Shopify order. Retries, because the money is already taken.
  var lastSummary = null;          // the cart as shown on the site, for the owner's order email
  function complete(resp, tries) {
    return post('/api/magic-complete', { paymentId: resp.razorpay_payment_id, orderId: resp.razorpay_order_id, summary: lastSummary }).then(function (j) {
      if (j && j.ok) return j;
      if (tries > 1) return wait(2500).then(function () { return complete(resp, tries - 1); });
      return null;
    }).catch(function () { return tries > 1 ? wait(2500).then(function () { return complete(resp, tries - 1); }) : null; });
  }

  // ---- the page shown after a payment: Magic Meals logo, a personal thank-you, what happens next, the order with product pictures (styles: .thanks-* in style.css) ----------
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function rupees(n) { return '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function asset(p) { return window.MMA ? window.MMA(p) : p; }
  function rise(el, i) { el.classList.add('thanks-rise'); el.style.setProperty('--d', (i * 70) + 'ms'); return el; }   // soft fade-up, staggered (CSS switches it off for reduced motion)

  function thanksShell() {
    var page = h('div', 'thanks-page'); page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true'); page.setAttribute('aria-label', 'Order confirmation');
    var bg = h('div', 'thanks-bg'); bg.setAttribute('aria-hidden', 'true'); page.appendChild(bg);
    var wrap = h('div', 'thanks-wrap'); page.appendChild(wrap);
    var brand = h('div', 'thanks-brand');
    var logo = h('img', 'thanks-logo'); logo.src = asset('logo_live.png'); logo.alt = 'Magic Meals'; logo.width = 600; logo.height = 240; brand.appendChild(logo); wrap.appendChild(brand);
    var card = h('div', 'thanks-card'); card.tabIndex = -1; wrap.appendChild(card);
    document.body.appendChild(page);
    document.body.classList.add('thanks-open');
    return { page: page, card: card, logo: logo };
  }
  function clearSite() { try { if (window.MMCartClear) window.MMCartClear(); } catch (e) { /* the page still thanks the customer */ } }
  function stripCard(sh) { sh.card.classList.remove('is-done'); while (sh.card.firstChild) sh.card.removeChild(sh.card.firstChild); }

  var TICK = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="t-ring" cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="3"/><path class="t-check" d="M20 33.5l8.5 8.5L45 23" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var DONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var STEPS = [
    ['Order confirmed', 'Your confirmation is on its way to your inbox.'],
    ['We pack your meals', 'Packed with care and handed to our courier partner.'],
    ['On the way to you', 'You will get a tracking link as soon as your order ships.']
  ];

  function thumbBox(l) {
    var box = h('div', 'thanks-thumb');
    var src = l.id && window.MMProductThumb ? window.MMProductThumb(l.id) : '';
    if (src) { var im = h('img'); im.src = asset(src); im.alt = ''; im.width = 64; im.height = 64; im.loading = 'lazy'; im.addEventListener('error', function () { im.remove(); box.classList.add('is-bare'); }); box.appendChild(im); }
    else box.classList.add('is-bare');
    box.appendChild(h('span', 'thanks-qty', String(l.qty)));
    return box;
  }

  function summaryPanel(summary) {
    var side = h('aside', 'thanks-side'); side.setAttribute('aria-label', 'Your order');
    var head = h('div', 'thanks-sum-head'), n = 0;
    summary.lines.forEach(function (l) { n += l.qty; });
    head.appendChild(h('span', null, 'Your order')); head.appendChild(h('b', null, n + (n === 1 ? ' item' : ' items')));
    side.appendChild(head);
    var list = h('ul', 'thanks-items'), gross = 0, priced = true;
    summary.lines.forEach(function (l) {
      var li = h('li', 'thanks-item'); li.appendChild(thumbBox(l));
      var name = h('div', 'thanks-item-name', l.title); if (l.pack) name.appendChild(h('small', null, l.pack));
      li.appendChild(name);
      if (typeof l.price === 'number') { gross += l.price * l.qty; li.appendChild(h('span', 'thanks-item-amt', rupees(l.price * l.qty))); } else { priced = false; li.appendChild(h('span', 'thanks-item-amt')); }
      list.appendChild(li);
    });
    side.appendChild(list);
    var total = typeof summary.total === 'number' ? summary.total : null, tot = h('div', 'thanks-totals');
    if (priced && total !== null && gross - total > 0.5) {
      var sub = h('div', 'thanks-trow'); sub.appendChild(h('span', null, 'Subtotal')); sub.appendChild(h('span', null, rupees(gross))); tot.appendChild(sub);
      var d = h('div', 'thanks-trow thanks-trow-off'); d.appendChild(h('span', null, summary.offer || 'Discount')); d.appendChild(h('span', null, '− ' + rupees(gross - total))); tot.appendChild(d);
    }
    if (total !== null) {
      var t = h('div', 'thanks-trow thanks-trow-total'); t.appendChild(h('span', null, 'Total')); t.appendChild(h('span', null, rupees(total))); tot.appendChild(t);
      tot.appendChild(h('p', 'thanks-note', 'Delivery and any cash-on-delivery balance are as shown in the payment window.'));
    }
    side.appendChild(tot);
    side.appendChild(h('p', 'thanks-tagline', 'The taste of home, ready in minutes.'));
    return side;
  }

  function renderThanks(sh, j, summary) {
    stripCard(sh);
    var hasSummary = !!(summary && summary.lines && summary.lines.length);
    sh.card.classList.add('is-done'); if (!hasSummary) sh.card.classList.add('is-solo');
    var main = h('div', 'thanks-main'), i = 0;
    var tick = h('div', 'thanks-tick'); tick.innerHTML = TICK; main.appendChild(tick);
    main.appendChild(rise(h('p', 'thanks-eyebrow', 'Order confirmed'), i++));
    main.appendChild(rise(h('h1', 'thanks-title', j.firstName ? 'Thank you, ' + j.firstName + '!' : 'Thank you for your order!'), i++));
    if (j.orderName) { var pill = h('div', 'thanks-order'); pill.appendChild(h('span', null, 'Order')); pill.appendChild(h('b', null, j.orderName)); main.appendChild(rise(pill, i++)); }
    main.appendChild(rise(h('p', 'thanks-lead', 'Your payment is confirmed and your meals are getting ready to ship. When they arrive, just tear open the pouch, add hot water and wait a few minutes.'), i++));
    var steps = h('ol', 'thanks-steps'); steps.setAttribute('aria-label', 'What happens next');
    STEPS.forEach(function (s, k) {
      var li = h('li', k === 0 ? 'is-done' : ''), dot = h('span', 'thanks-step-dot'); if (k === 0) dot.innerHTML = DONE; else dot.textContent = String(k + 1);
      var txt = h('div', 'thanks-step-txt'); txt.appendChild(h('b', null, s[0])); txt.appendChild(h('span', null, s[1]));
      li.appendChild(dot); li.appendChild(txt); steps.appendChild(li);
    });
    main.appendChild(rise(steps, i++));
    var acts = h('div', 'thanks-actions');
    if (j.statusUrl) { var track = h('a', 'btn thanks-btn', 'Track your order'); track.href = j.statusUrl; acts.appendChild(track); }
    var more = h('button', 'thanks-btn-alt', 'Continue shopping'); more.type = 'button';
    more.addEventListener('click', function () { sh.page.remove(); document.body.classList.remove('thanks-open'); window.location.hash = 'shop'; window.scrollTo(0, 0); });
    acts.appendChild(more); main.appendChild(rise(acts, i++));
    var help = h('p', 'thanks-help'); help.appendChild(document.createTextNode('Need help? WhatsApp us on ')); var wa = h('a', null, '+91 80099 00966'); wa.href = 'https://wa.me/918009900966'; help.appendChild(wa); main.appendChild(rise(help, i++));
    sh.card.appendChild(main);
    if (hasSummary) sh.card.appendChild(summaryPanel(summary));
    var focus = sh.card.querySelector('a.thanks-btn, button'); if (focus) { try { focus.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }

  // analytics.js: one Purchase per order (a page reload or a second render never counts twice)
  function trackPurchase(j, summary) {
    try {
      if (!window.MMTrack || !j || !j.orderName) return;
      var key = 'mm_purchase_' + j.orderName; try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) { /* storage blocked: tracked anyway */ }
      var lines = (summary && summary.lines) || [];
      window.MMTrack('purchase', {
        transaction_id: j.orderName, value: summary && summary.total != null ? summary.total : undefined,
        items: lines.map(function (l) { return { item_id: l.id, item_name: l.title, item_variant: l.pack, price: l.price, quantity: l.qty }; })
      });
    } catch (e) { /* tracking must never break the thank-you page */ }
  }

  function onPaid(resp) {
    var summary = lastSummary, sh = thanksShell();
    var wait = h('div', 'thanks-wait'); wait.appendChild(h('div', 'thanks-spin')); wait.appendChild(h('p', null, 'Payment received. Confirming your order...')); sh.card.appendChild(wait);
    complete(resp, 4).then(function (j) {
      clearSite();
      if (j) { trackPurchase(j, summary); renderThanks(sh, j, summary); return; }
      stripCard(sh);
      var box = h('div', 'thanks-wait thanks-wait-lost');
      box.appendChild(h('h1', 'thanks-title', 'We received your payment'));
      box.appendChild(h('p', 'thanks-lead', 'We could not confirm the order on screen. Please keep this payment id and message us on WhatsApp, nothing is lost:'));
      box.appendChild(h('div', 'thanks-order', resp.razorpay_payment_id || ''));
      var wa = h('a', 'btn thanks-btn', 'WhatsApp +91 80099 00966'); wa.href = 'https://wa.me/918009900966'; var acts = h('div', 'thanks-actions'); acts.appendChild(wa); box.appendChild(acts);
      sh.card.appendChild(box);
    });
  }

  // ---- speed ----------------------------------------------------------------------------------------------------------------------------------------
  // warm(): called when the cart opens. Downloads Razorpay's script and wakes the order service now, so pressing "Checkout" does not wait for either.
  var warmed = false;
  function warm() {
    if (warmed) return; warmed = true;
    loadSdk().catch(function () { /* tried again at checkout */ });
    try { fetch(BASE + '/api/magic-order', { method: 'GET', mode: 'no-cors', cache: 'no-store' }).catch(function () {}); } catch (e) { /* only a wake-up call */ }
  }
  // prepare(): called by shopify-connector.js the moment the Shopify cart exists, while the live stock / price check is still running. It starts the Razorpay
  // order at once; open() below picks that order up. If the check then fails nothing is opened and the unused order simply expires unpaid.
  var prepared = null;
  function prepare(d) {
    if (!d || !d.cartId || !d.items || !d.items.length) return;
    prepared = { cartId: d.cartId, order: post('/api/magic-order', { cartId: d.cartId, items: d.items }).catch(function () { return null; }) };
  }

  function open(direct) {
    if (!direct || !direct.cartId || !direct.items || !direct.items.length) return Promise.resolve(false);
    lastSummary = direct.summary || null;
    var early = prepared && prepared.cartId === direct.cartId ? prepared.order : null;
    prepared = null;
    return Promise.all([
      early || post('/api/magic-order', { cartId: direct.cartId, items: direct.items }),
      loadSdk()
    ]).then(function (r) {
      var o = r[0];
      if (!o || !o.ok || !o.orderId || !o.key) return false;
      var opts = {
        key: o.key,
        name: 'Magic Meals',
        order_id: o.orderId,
        show_coupons: true,
        prefill: direct.code ? { coupon_code: direct.code } : {},
        handler: onPaid,
        modal: { ondismiss: function () { /* customer closed the window: the cart on this page is untouched */ } }
      };
      var rzp = new window.Razorpay(opts);
      rzp.open();
      return true;
    }).catch(function (e) { console.error('magic-checkout:', e && e.message); return false; });
  }

  window.MagicDirect = { open: open, prepare: prepare, warm: warm };
})();
