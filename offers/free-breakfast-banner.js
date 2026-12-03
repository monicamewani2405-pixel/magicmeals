/* =========================================================
   offers/free-breakfast-banner.js: builds the HTML of the free Poha / Upma offer poster (see free-breakfast-banner.css).
   window.MMFreeBreakfastBanner.html()   the pop-up is shown before the visitor has a cart, so it ALWAYS shows all four pouches (Regular and Jain).
   (The html(kind) argument 'regular' | 'jain' is kept only as the ready-made pair layouts; the pop-up does not use them.)
     regular -> Kanda Poha + Upma            (the cart holds ordinary dishes)
     jain    -> Jain Poha + Jain Upma        (every dish in the cart is Jain)
     all     -> all four, Regular and Jain   (the cart holds only desserts, or nothing yet: the shop cannot tell if the buyer is Jain)
   PREVIEW ONLY for now: nothing in the site loads this file.
   ========================================================= */
(function () {
  'use strict';
  var P = {
    'kanda-poha': { t: 'Kanda Poha', img: 'pouch-art/kanda-poha-front-processed.png' },
    'upma': { t: 'Upma', img: 'pouch-art/upma-front-processed.png' },
    'jain-poha': { t: 'Jain Poha', img: 'pouch-art/jain-poha-front-processed.png' },
    'jain-upma': { t: 'Jain Upma', img: 'pouch-art/jain-upma-front-processed.png' }
  };
  var BASE = '';
  function src(id) { var s = BASE + P[id].img; return window.MMA ? window.MMA(P[id].img) : s; }
  function pouch(id, tag) { return '<figure class="fb-pouch">' + (tag ? '<span class="fb-free-tag">FREE</span>' : '') + '<img src="' + src(id) + '" alt="' + P[id].t + ' pouch" width="1024" height="1600" decoding="async"><figcaption>' + P[id].t + '</figcaption></figure>'; }
  function group(cls, label, ids) { return '<div class="fb-group fb-group--' + cls + '">' + (label ? '<span class="fb-group-label">' + label + '</span>' : '') + '<div class="fb-pouches">' + ids.map(function (i, n) { return pouch(i, !label); }).join('') + '</div></div>'; }

  function html(kind) {
    kind = 'all';   // the pop-up is shown before anyone has a cart, so it always shows all four
    var what = kind === 'jain' ? 'Jain Poha or Jain Upma' : 'Poha or Upma';
    var stage = kind === 'all'
      ? '<div class="fb-stage fb-stage--all">' + group('regular', 'Regular', ['kanda-poha', 'upma']) + group('jain', 'Jain', ['jain-poha', 'jain-upma']) + '</div>'
      : '<div class="fb-stage fb-stage--pair">' + group(kind, '', kind === 'jain' ? ['jain-poha', 'jain-upma'] : ['kanda-poha', 'upma']) + '</div>';
    var note = kind === 'all' ? 'Pick Regular or Jain: all four are free to choose from in your cart.' : kind === 'jain' ? 'Your cart is all Jain, so the free pouch is the Jain one.' : 'Pick Poha or Upma in your cart. Jain meals in your cart get the Jain pouch.';
    return '<div class="fb-card fb-in fb-card--' + (kind === 'all' ? 'all' : 'pair') + '" role="dialog" aria-label="Something warm on us: free ' + what + ' on orders of 999 rupees and above">' +
      '<button type="button" class="fb-close" aria-label="Close">✕</button>' +
      '<div class="fb-top"><h2 class="fb-title">Something warm<br><em>on us</em></h2>' +
      '<p class="fb-sub">Shop for <b>₹999</b> &amp; above and get <span class="fb-free">1 FREE ' + what + '</span> with your order.</p></div>' +
      '<span class="fb-chip fb-chip--1">No Preservatives</span><span class="fb-chip fb-chip--2">Freeze Dried</span><span class="fb-chip fb-chip--3">100% Natural</span><span class="fb-chip fb-chip--4">No MSG</span>' +
      stage +
      '<div class="fb-bar"><div class="fb-step"><span class="fb-n">1</span><div><b>Add your meals</b><small>Fill the cart with your favourites</small></div></div>' +
      '<div class="fb-step"><span class="fb-n">2</span><div><b>Shop for ₹999 &amp; above</b><small>Offer unlocks in the cart</small></div></div>' +
      '<div class="fb-step"><span class="fb-n">3</span><div><b>Pick your free pouch</b><small>Added at ₹0, no code needed</small></div></div></div>' +
      '<p class="fb-note">' + note + '</p>' +
      '<button type="button" class="fb-shop">Start shopping</button>' +
      '</div>';
  }
  window.MMFreeBreakfastBanner = { html: html };
})();
