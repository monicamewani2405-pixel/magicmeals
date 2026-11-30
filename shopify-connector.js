/**
 * Shopify connector for Magic Meals (headless checkout).
 *
 * One job: what is in the website cart is EXACTLY what opens in Shopify checkout: same product, same pack, same quantity, same price.
 * It never guesses. If anything cannot be matched exactly, checkout is stopped and the reason is shown.
 *
 *   ShopifyConnector.checkout(ctx) -> { ok: true, checkoutUrl, cartUrl?, direct? } | { ok: false, problems: [text, ...] }
 *     direct (when present) is what magic-checkout.js needs to open the Razorpay Magic window on this page: { cartId, code, items[] }.
 *     cartUrl (when present) opens the store's own cart page (Razorpay Magic Checkout lives there); checkoutUrl is Shopify's plain checkout.
 *
 *   ctx = {
 *     cart:         { 'productId|pack': qty, 'BYOB-4-123|1': qty }      the website cart
 *     byobBundles:  { bundleKey: { title, mealIds, price, size } }      Build-Your-Own boxes in the cart
 *     getProduct:   id => { id, title, price } | undefined               the website's product list
 *     calcPrice:    (product, pack) => number                            the website's price for a pack
 *     subtotal:     number                                               what the website cart drawer shows
 *   }
 *
 * What it checks, in order, before Shopify's checkout page is opened:
 *   1. every cart line is a known product with a pinned Shopify variant (shopify-catalog.js, from tools/shopify-sync.py);
 *   2. the LIVE store: the product with that handle still has the same title, the pinned variant id and SKU, is for sale,
 *      and costs what the website shows;
 *   3. the Shopify cart that comes back has the same variants, quantities and total as the website cart.
 * Any difference stops checkout. Nothing is ever substituted, dropped or "auto-discovered".
 */
(function () {
  'use strict';

  var cfg = function () { return window.SHOPIFY_CONFIG || {}; };
  var catalog = function () { return (window.SHOPIFY_CATALOG && window.SHOPIFY_CATALOG.products) || {}; };

  function endpoint() {
    var c = cfg();
    return 'https://' + c.shopDomain + '/api/' + (c.apiVersion || '2026-07') + '/graphql.json';
  }

  function gql(query, variables) {
    return fetch(endpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': cfg().storefrontAccessToken },
      body: JSON.stringify({ query: query, variables: variables || {} })
    }).then(function (r) {
      if (!r.ok) throw new Error('Shopify answered HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      if (d.errors && d.errors.length) throw new Error(d.errors.map(function (e) { return e.message; }).join('; '));
      return d.data;
    });
  }

  var PACK_LABEL = { '1': 'single pouch', '3': 'Pack of 3', '5': 'Pack of 5', '6': 'Pack of 6', '7': 'Pack of 7' };
  var SINGLE_TITLES = ['default title', 'single', 'single pouch'];

  function money(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

  /* 1. Turn the website cart into "wanted" lines: [{ id, pack, qty, unit, label }], plus discount codes and the expected total. */
  function wantedLines(ctx, problems) {
    var merged = {}, codes = [], order = [];
    function add(id, pack, qty, label) {
      var p = ctx.getProduct(id);
      if (!p) { problems.push('"' + (label || id) + '" is not a product we can sell.'); return; }
      var k = id + '|' + pack;
      if (!merged[k]) { merged[k] = { id: id, pack: pack, qty: 0, unit: ctx.calcPrice(p, pack), label: p.title }; order.push(k); }
      merged[k].qty += qty;
    }
    Object.keys(ctx.cart).forEach(function (key) {
      var qty = ctx.cart[key];
      if (!(qty > 0)) return;
      if (key.indexOf('BYOB') === 0) {
        var b = (ctx.byobBundles || {})[key];
        if (!b || !b.mealIds || !b.mealIds.length) { problems.push('A custom box in your cart has no meal list, remove it and build it again.'); return; }
        var code = ((cfg().byobDiscountCodes || {})[b.size] || '').trim();
        if (!code) { problems.push(b.title + ': the box discount is not set up in Shopify yet, so this box cannot be checked out.'); return; }
        if (codes.indexOf(code) < 0) codes.push(code);
        b.mealIds.forEach(function (id) { add(id, '1', qty, b.title); });
      } else {
        var parts = key.split('|');
        add(parts[0], parts[1] || '1', qty);
      }
    });
    // Free Poha / Upma offer (main.js freeOfferState): Shopify makes the price cut, by an automatic discount (nothing to send) or by a code that goes on the cart like a box code.
    if (ctx.discountCode && codes.indexOf(ctx.discountCode) < 0) codes.push(ctx.discountCode);
    return { lines: order.map(function (k) { return merged[k]; }), codes: codes };
  }

  /* 2. Look every product up LIVE by handle and check it against the pinned catalogue. Returns lines with the Shopify variant id. */
  function verifyLive(ctx, lines, problems) {
    var ids = [];
    lines.forEach(function (l) { if (ids.indexOf(l.id) < 0) ids.push(l.id); });
    if (!ids.length) return Promise.resolve([]);
    var q = 'query {' + ids.map(function (id, i) {
      return 'p' + i + ': product(handle: ' + JSON.stringify(id) + ') { id handle title availableForSale variants(first: 50) { edges { node { id title sku availableForSale currentlyNotInStock price { amount } selectedOptions { name value } } } } }';
    }).join(' ') + '}';
    return gql(q).then(function (data) {
      var live = {};
      ids.forEach(function (id, i) { live[id] = data['p' + i]; });
      var out = [];
      lines.forEach(function (l) {
        var name = l.label + ' (' + PACK_LABEL[l.pack] + ')';
        var pinned = catalog()[l.id] && catalog()[l.id].variants && catalog()[l.id].variants[l.pack];
        if (!pinned) { problems.push(name + ' is not set up in Shopify yet' + (l.pack !== '1' ? ' (no "' + PACK_LABEL[l.pack] + '" variant)' : '') + '.'); return; }
        var prod = live[l.id];
        if (!prod) { problems.push(name + ' was not found in the Shopify store.'); return; }
        if (String(prod.title).trim().toLowerCase() !== String(catalog()[l.id].title).trim().toLowerCase()) {
          problems.push(name + ': the Shopify product is now called "' + prod.title + '", not "' + catalog()[l.id].title + '".'); return;
        }
        var variant = null;
        prod.variants.edges.forEach(function (e) { if (e.node.id === pinned.gid) variant = e.node; });
        if (!variant) { problems.push(name + ': its Shopify variant has changed. The site needs a catalogue refresh (python tools/shopify-sync.py).'); return; }
        var variantName = [variant.title.toLowerCase()].concat(variant.selectedOptions.map(function (o) { return o.value.toLowerCase(); }));
        var isSingle = variantName.some(function (n) { return SINGLE_TITLES.indexOf(n) >= 0; });
        var isPack = variantName.indexOf(PACK_LABEL[l.pack].toLowerCase()) >= 0;
        if (l.pack === '1' ? !isSingle : !isPack) { problems.push(name + ': the pinned Shopify variant is "' + variant.title + '", which is not that pack.'); return; }
        if (pinned.sku && variant.sku !== pinned.sku) { problems.push(name + ': its SKU in Shopify changed (' + variant.sku + ').'); return; }
        if (!variant.availableForSale || variant.currentlyNotInStock) { problems.push(name + ' is out of stock.'); return; }   // no stock = out, even if Shopify would still sell it
        // the Single pack is the master: when it is out, every pack of the product is out (same rule as the site, stock-status.js)
        var singlePin = catalog()[l.id].variants && catalog()[l.id].variants['1'], singleNode = null;
        prod.variants.edges.forEach(function (e) { if (singlePin && e.node.id === singlePin.gid) singleNode = e.node; });
        if (singleNode && (!singleNode.availableForSale || singleNode.currentlyNotInStock)) { problems.push(name + ' is out of stock.'); return; }
        var price = parseFloat(variant.price.amount);
        if (Math.abs(price - l.unit) > 0.5) { problems.push(name + ': price differs. The site shows ' + money(l.unit) + ' but Shopify charges ' + money(price) + '.'); return; }
        out.push({ merchandiseId: variant.id, productId: String(prod.id).split('/').pop(), quantity: l.qty, sku: variant.sku, label: name, id: l.id, title: l.label, pack: l.pack, unit: price });
      });
      return out;
    });
  }

  /* 3. Create the Shopify cart, then check what Shopify actually holds against what we sent. */
  function createCart(ctx, lines, codes, problems) {
    var m = 'mutation($input: CartInput!) { cartCreate(input: $input) { cart { id checkoutUrl cost { totalAmount { amount } }' +
      ' discountCodes { code applicable }' +
      ' lines(first: 100) { edges { node { quantity merchandise { ... on ProductVariant { id } } } } } }' +
      ' userErrors { message } } }';
    var input = {
      lines: lines.map(function (l) { return { merchandiseId: l.merchandiseId, quantity: l.quantity }; }),
      attributes: [{ key: 'source', value: 'magicmeals-headless' }]
    };
    if (codes.length) input.discountCodes = codes;
    // Signed in (auth.js): Shopify attaches the order to this customer by email. The login token itself never reaches the page.
    var who = window.MMAuth && window.MMAuth.email();
    if (who) input.buyerIdentity = { email: who };
    return gql(m, { input: input }).then(function (data) {
      var r = data.cartCreate, cart = r && r.cart;
      if (!cart) { (r && r.userErrors || [{ message: 'Shopify did not create the cart.' }]).forEach(function (e) { problems.push(e.message); }); return null; }
      var got = {};
      cart.lines.edges.forEach(function (e) { var id = e.node.merchandise.id; got[id] = (got[id] || 0) + e.node.quantity; });
      var want = {};
      lines.forEach(function (l) { want[l.merchandiseId] = (want[l.merchandiseId] || 0) + l.quantity; });
      var differs = Object.keys(want).concat(Object.keys(got)).some(function (id) { return want[id] !== got[id]; });
      if (differs) problems.push('Shopify\'s cart does not match yours (a line is missing or has a different quantity).');
      var what = function (code) { return ctx.discountCode && code.toLowerCase() === ctx.discountCode.toLowerCase() ? 'The free Poha / Upma offer (code "' + code + '")' : 'The box discount code "' + code + '"'; };
      (cart.discountCodes || []).forEach(function (d) { if (!d.applicable) problems.push(what(d.code) + ' is not valid in Shopify yet.'); });
      codes.forEach(function (c) {
        if (!(cart.discountCodes || []).some(function (d) { return d.code.toLowerCase() === c.toLowerCase(); })) problems.push(what(c) + ' was not applied.');
      });
      var total = parseFloat(cart.cost.totalAmount.amount);
      if (ctx.autoOffer && total - ctx.subtotal > 1.01) problems.push('The "' + ctx.autoOffer + '" discount is not active in Shopify yet, or it does not apply to this cart (Shopify total ' + money(total) + ', your cart ' + money(ctx.subtotal) + ').');
      else if (Math.abs(total - ctx.subtotal) > 1.01) problems.push('Total differs. Your cart shows ' + money(ctx.subtotal) + ' but Shopify has ' + money(total) + '.');
      return problems.length ? null : { url: cart.checkoutUrl, id: cart.id };
    });
  }

  /* https://<shop>/cart/clear?return_to=<cart/add?items[..]&return_to=/cart>: empties the store cart, adds exactly these variants, lands on /cart
     (with a box code: lands on /discount/<code>?redirect=/cart, which stores the code and then opens /cart). */
  function magicCartUrl(lines, code) {
    var back = code ? encodeURIComponent('/discount/' + encodeURIComponent(code) + '?redirect=/cart') : '/cart';
    var add = '/cart/add?' + lines.map(function (l, i) { return 'items[' + i + '][id]=' + encodeURIComponent(l.merchandiseId.split('/').pop()) + '&items[' + i + '][quantity]=' + l.quantity; }).join('&') + '&return_to=' + back;
    return 'https://' + cfg().shopDomain + '/cart/clear?return_to=' + encodeURIComponent(add);
  }

  function checkout(ctx) {
    var c = cfg(), problems = [];
    if (!c.shopDomain || !c.storefrontAccessToken) return Promise.resolve({ ok: false, problems: ['Shopify is not configured (shopify-config.js).'] });
    if (!window.SHOPIFY_CATALOG) return Promise.resolve({ ok: false, problems: ['The product catalogue file (shopify-catalog.js) is missing.'] });
    if (c.minOrderValue && ctx.subtotal < c.minOrderValue) return Promise.resolve({ ok: false, problems: ['The minimum order value is ' + money(c.minOrderValue) + '. Your cart is ' + money(ctx.subtotal) + '.'] });
    var want = wantedLines(ctx, problems);
    if (!want.lines.length && !problems.length) return Promise.resolve({ ok: false, problems: ['Your meal box is empty.'] });
    // Speed: the Shopify cart is made AT THE SAME TIME as the live check (step 2 and 3 above used to run one after the other), from the pinned variant ids.
    // The check still decides: when it finds any problem the cart is thrown away and only the check's message is shown. Nothing is opened before both agree.
    var single = want.codes.length <= 1;
    var wantDirect = c.directMagic === true || /[?&]direct=1(&|$|#)/.test(window.location.search + window.location.hash);
    var cartLines = [];
    want.lines.forEach(function (l) {
      var p = catalog()[l.id], pin = p && p.variants && p.variants[l.pack], prod = p ? String(p.product || '').split('/').pop() : '';
      if (pin && pin.gid && /^\d+$/.test(prod)) cartLines.push({ merchandiseId: pin.gid, productId: prod, quantity: l.qty });
    });
    var cartProblems = [];
    var cartP = (!problems.length && cartLines.length === want.lines.length)
      ? createCart(ctx, cartLines, want.codes, cartProblems).then(function (made) {
        // the moment the cart exists the Razorpay order can be started (magic-checkout.js prepare), while the check above is still finishing
        if (made && wantDirect && single && typeof ctx.onDirect === 'function') {
          try { ctx.onDirect({ cartId: made.id, items: cartLines.map(function (l) { return { variantId: l.merchandiseId.split('/').pop(), productId: l.productId, quantity: l.quantity }; }) }); } catch (e) { /* the normal path below still works */ }
        }
        return made;
      })
      : Promise.resolve(null);
    return Promise.all([verifyLive(ctx, want.lines, problems), cartP]).then(function (r) {
      var lines = r[0], made = r[1];
      if (problems.length) return { ok: false, problems: problems };
      if (!made) return { ok: false, problems: cartProblems.length ? cartProblems : ['Shopify did not create the cart.'] };
      // the live product behind every pinned variant must be the product the cart was built for
      if (lines.some(function (l, i) { return !cartLines[i] || l.productId !== cartLines[i].productId; })) return { ok: false, problems: ['A product in Shopify changed since the catalogue was made. The site needs a catalogue refresh (python tools/shopify-sync.py).'] };
      // Magic cart: the store's cart page, emptied first so an earlier attempt can never double the lines. The store keeps ONE discount code per
      // visitor, so a cart holding boxes of two different sizes (two codes) stays on the plain checkout link, which carries both.
      var cartUrl = (c.useMagicCart !== false && single) ? magicCartUrl(lines, want.codes[0]) : '';
      // Direct: the Razorpay Magic window opens on this page (magic-checkout.js). Same single-code limit; cartUrl / checkoutUrl stay as the fallback.
      // Testing: opening the site with ?direct=1 in the address forces the direct window even while the config switch is off.
      var direct = (wantDirect && single) ? {
        cartId: made.id,
        code: want.codes[0] || '',
        items: lines.map(function (l) { return { variantId: l.merchandiseId.split('/').pop(), productId: l.productId, quantity: l.quantity }; }),
        // what the cart looked like on the site: only for the owner's order email (api/_lib/ordermail.js), never used to price anything
        summary: { lines: lines.map(function (l) { return { id: l.id, title: l.title || l.label, pack: PACK_LABEL[l.pack] || '', qty: l.quantity, price: l.unit }; }), total: ctx.subtotal, offer: ctx.autoOffer || ctx.discountCode || '', offerValue: ctx.offerValue || 0 }
      } : null;
      return { ok: true, checkoutUrl: made.url, cartUrl: cartUrl, direct: direct };
    }).catch(function (err) {
      return { ok: false, problems: ['Could not reach Shopify (' + err.message + '). Nothing was charged. Please try again.'] };
    });
  }

  window.ShopifyConnector = { checkout: checkout };
})();
