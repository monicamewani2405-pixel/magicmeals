/**
 * Magic Meals: opens Razorpay Magic Checkout right on the website (no jump to the store's cart page).
 *
 *   MagicDirect.open(direct) -> Promise<boolean>
 *     direct = { cartId, code, items: [{ variantId, productId, quantity }] }   (from ShopifyConnector.checkout)
 *     Resolves true once the Razorpay window is open (the customer is now in it), false if it could not be opened, so the caller can fall back
 *     to the store's cart page. Nothing is charged by this file: the payment happens inside Razorpay's window.
 *
 * Flow: /api/magic-order makes the Razorpay order from the verified Shopify cart -> window.Razorpay (magic-checkout.js SDK) opens ->
 * on payment /api/magic-complete makes the Shopify order -> a Magic Meals thank-you page (logo, order number, items, "Track your order" link to Shopify's status page).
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

  // ---- the page shown after a payment: Magic Meals logo, order number, the items, buttons (styles: .thanks-* in style.css) ----------------------------------------------
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function rupees(n) { return '\u20B9' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function asset(p) { return window.MMA ? window.MMA(p) : p; }

  function thanksShell() {
    var page = h('div', 'thanks-page'); page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true'); page.setAttribute('aria-label', 'Order confirmation');
    var card = h('div', 'thanks-card'); page.appendChild(card);
    var logo = h('img', 'thanks-logo'); logo.src = asset('logo_live.png'); logo.alt = 'Magic Meals'; logo.width = 600; logo.height = 240; card.appendChild(logo);
    document.body.appendChild(page);
    document.body.classList.add('thanks-open');
    return { page: page, card: card, logo: logo };
  }
  function clearSite() { try { if (window.MMCartClear) window.MMCartClear(); } catch (e) { /* the page still thanks the customer */ } }
  function stripCard(sh) { while (sh.card.lastChild && sh.card.lastChild !== sh.logo) sh.card.removeChild(sh.card.lastChild); }

  function renderThanks(sh, j, summary) {
    stripCard(sh);
    var tick = h('div', 'thanks-tick'); tick.innerHTML = '<svg viewBox="0 0 52 52" aria-hidden="true"><path d="M14 27l8 8 16-17" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    sh.card.appendChild(tick);
    sh.card.appendChild(h('h1', 'thanks-title', 'Thank you for your order!'));
    if (j.orderName) { var pill = h('div', 'thanks-order'); pill.appendChild(h('span', null, 'Order')); pill.appendChild(h('b', null, j.orderName)); sh.card.appendChild(pill); }
    sh.card.appendChild(h('p', 'thanks-lead', 'Your payment is confirmed. We have emailed you the order confirmation, and we are getting your meals ready to ship.'));
    if (summary && summary.lines && summary.lines.length) {
      var box = h('div', 'thanks-sum'); box.appendChild(h('div', 'thanks-sum-head', 'Your order'));
      var gross = 0, priced = true;
      summary.lines.forEach(function (l) {
        var row = h('div', 'thanks-line'), name = h('div', 'thanks-line-name', l.title); if (l.pack) name.appendChild(h('small', null, l.pack));
        row.appendChild(name); row.appendChild(h('span', 'thanks-line-qty', '\u00D7 ' + l.qty));
        if (typeof l.price === 'number') { gross += l.price * l.qty; row.appendChild(h('span', 'thanks-line-amt', rupees(l.price * l.qty))); } else priced = false;
        box.appendChild(row);
      });
      var total = typeof summary.total === 'number' ? summary.total : null;
      if (priced && total !== null && gross - total > 0.5) { var d = h('div', 'thanks-line thanks-line-off'); d.appendChild(h('div', 'thanks-line-name', summary.offer || 'Discount')); d.appendChild(h('span', 'thanks-line-amt', '\u2212 ' + rupees(gross - total))); box.appendChild(d); }
      if (total !== null) { var t = h('div', 'thanks-line thanks-total'); t.appendChild(h('div', 'thanks-line-name', 'Total')); t.appendChild(h('span', 'thanks-line-amt', rupees(total))); box.appendChild(t); box.appendChild(h('p', 'thanks-note', 'Delivery and any cash-on-delivery balance are as shown in the payment window.')); }
      sh.card.appendChild(box);
    }
    var acts = h('div', 'thanks-actions');
    if (j.statusUrl) { var track = h('a', 'btn thanks-btn', 'Track your order'); track.href = j.statusUrl; acts.appendChild(track); }
    var more = h('button', 'thanks-btn-alt', 'Continue shopping'); more.type = 'button';
    more.addEventListener('click', function () { sh.page.remove(); document.body.classList.remove('thanks-open'); window.location.hash = 'shop'; window.scrollTo(0, 0); });
    acts.appendChild(more); sh.card.appendChild(acts);
    var help = h('p', 'thanks-help'); help.appendChild(document.createTextNode('Need help? WhatsApp us on ')); var wa = h('a', null, '+91 80099 00966'); wa.href = 'https://wa.me/918009900966'; help.appendChild(wa); sh.card.appendChild(help);
    sh.card.setAttribute('tabindex', '-1'); try { sh.card.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  function onPaid(resp) {
    var summary = lastSummary, sh = thanksShell();
    var wait = h('div', 'thanks-wait'); wait.appendChild(h('div', 'thanks-spin')); wait.appendChild(h('p', null, 'Payment received. Confirming your order...')); sh.card.appendChild(wait);
    complete(resp, 4).then(function (j) {
      clearSite();
      if (j) { renderThanks(sh, j, summary); return; }
      stripCard(sh);
      sh.card.appendChild(h('h1', 'thanks-title', 'We received your payment'));
      sh.card.appendChild(h('p', 'thanks-lead', 'We could not confirm the order on screen. Please keep this payment id and message us on WhatsApp, nothing is lost:'));
      sh.card.appendChild(h('div', 'thanks-order', resp.razorpay_payment_id || ''));
      var wa = h('a', 'btn thanks-btn', 'WhatsApp +91 80099 00966'); wa.href = 'https://wa.me/918009900966'; var acts = h('div', 'thanks-actions'); acts.appendChild(wa); sh.card.appendChild(acts);
    });
  }

  function open(direct) {
    if (!direct || !direct.cartId || !direct.items || !direct.items.length) return Promise.resolve(false);
    lastSummary = direct.summary || null;
    return Promise.all([
      post('/api/magic-order', { cartId: direct.cartId, items: direct.items }),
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

  window.MagicDirect = { open: open };
})();
