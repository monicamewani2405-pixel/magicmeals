/**
 * Magic Meals: live stock from Shopify, so a dish with no stock shows as sold out on the site and cannot be added.
 *
 * The rules (kept simple on purpose):
 *   - A variant is OUT when Shopify says it cannot be bought (availableForSale = false) OR it has no stock (currentlyNotInStock = true: stock 0 while
 *     "Sell when out of stock" is still on). So zero stock is always sold out here, whatever that switch says. Stock above zero is never sold out.
 *   - The SINGLE is the master, and the only stock that matters. The stock typed on the Pack of 3, 5 and 7 variants in Shopify is ignored.
 *       Single stock 0 (or Single unavailable): the whole product and every pack is sold out.
 *       Single stock 3 or more: Pack of 3 is available.  5 or more: Pack of 5.  7 or more: Pack of 7.  Below that, only that pack is disabled.
 *       (Example: Single stock 4 -> Single and Pack of 3 can be bought, Pack of 5 and 7 are sold out.)
 *   - To read the Single's stock number the Storefront token needs the "Read product inventory" scope (unauthenticated_read_product_inventory).
 *     Without it the number is unknown: then only the Single's own availability counts and the packs simply follow it (all in stock or all out).
 *   - A product is judged only by its own Shopify product. A combo is its own product with its own stock: set that to 0 in Shopify to block it.
 *   - If Shopify cannot be reached nothing is marked sold out (the site works as before; Checkout still checks the live stock).
 *
 *   - A product that is in our catalogue but that Shopify no longer returns at all (drafted or archived in Shopify admin) is HIDDEN from the whole site.
 *     Only decided after Shopify's complete product list was read; if that read fails nothing is hidden.
 *
 *   MMStock.hidden(productId)              true when Shopify no longer lists the product (draft / archived): main.js removes it from the site
 *   MMStock.soldOut(productId)             true when the whole product is sold out
 *   MMStock.packSoldOut(productId, pack)   true when that pack ('1', '3', '5', '7') cannot be bought
 *   MMStock.onChange(fn)                   fn() runs when the answer changed after the first paint
 *
 * Reads the public Storefront API with the same token as shopify-connector.js (read only). Refreshes every 2 minutes and when the tab comes back.
 * The last answer is kept in localStorage for 10 minutes so the first paint already knows; an older answer is ignored.
 */
(function () {
  'use strict';
  var KEY = 'mm-stock-v4', KEEP_MS = 10 * 60 * 1000;
  var out = { products: {}, variants: {}, qty: {}, gone: {} };   // product handle / variant gid -> true when out;  variant gid -> units in stock (0..7, more is capped at 7)
  var qtyKnown = true;                            // false once Shopify refused the stock number (token without the inventory scope)
  var listeners = [];
  var timer = null;

  function cfg() { return window.SHOPIFY_CONFIG || {}; }
  function catalog() { return (window.SHOPIFY_CATALOG && window.SHOPIFY_CATALOG.products) || {}; }

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.products && saved.variants && saved.qty && saved.gone && Date.now() - saved.t < KEEP_MS) out = saved;
  } catch (e) { /* private window or blocked storage: start empty */ }

  function variantOut(id, pack) {
    var e = catalog()[id], v = e && e.variants && e.variants[pack];
    return !!(v && out.variants[v.gid] === true);
  }

  // units of the Single in stock (capped at 7), or null when Shopify did not tell (not tracked, or the token cannot read stock)
  function singleQty(id) {
    var e = catalog()[id], v = e && e.variants && e.variants['1'];
    return v && typeof out.qty[v.gid] === 'number' ? out.qty[v.gid] : null;
  }

  function hidden(id) { return out.gone[id] === true; }

  function soldOut(id) {
    var q = singleQty(id);
    return out.products[id] === true || variantOut(id, '1') || (q !== null && q < 1);          // the whole product is unavailable, or its Single is out
  }

  function packSoldOut(id, pack) {
    if (soldOut(id)) return true;
    var n = parseInt(pack, 10), q = singleQty(id);
    return n > 1 && q !== null && q < n;          // a pack only needs the Single's stock to reach its size; the pack variant's own stock is ignored
  }

  function gql(query, variables) {
    var c = cfg();
    return fetch('https://' + c.shopDomain + '/api/' + (c.apiVersion || '2026-07') + '/graphql.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': c.storefrontAccessToken },
      body: JSON.stringify({ query: query, variables: variables || {} })
    }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) { if (j.errors || !j.data) throw new Error('graphql'); return j.data; });
  }

  function query() { return 'query($after: String) { products(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { handle availableForSale variants(first: 10) { nodes { id availableForSale currentlyNotInStock' + (qtyKnown ? ' quantityAvailable' : '') + ' } } } } }'; }

  function readAll(after, acc, pages) {
    return gql(query(), { after: after }).then(function (d) {
      var p = d.products;
      p.nodes.forEach(function (n) {
        acc.seen[n.handle] = true;
        if (n.availableForSale === false) acc.products[n.handle] = true;
        n.variants.nodes.forEach(function (v) {
          if (v.availableForSale === false || v.currentlyNotInStock === true) acc.variants[v.id] = true;
          if (typeof v.quantityAvailable === 'number') acc.qty[v.id] = Math.max(0, Math.min(7, v.quantityAvailable));
        });
      });
      if (!p.pageInfo.hasNextPage) acc.complete = true;
      return p.pageInfo.hasNextPage && pages < 5 ? readAll(p.pageInfo.endCursor, acc, pages + 1) : acc;
    });
  }

  function sameSet(a, b) { return Object.keys(a).sort().join('|') === Object.keys(b).sort().join('|'); }

  function refresh() {
    if (!cfg().shopDomain || !cfg().storefrontAccessToken) return;
    readAll(null, { products: {}, variants: {}, qty: {}, seen: {}, complete: false }, 0).catch(function (err) {
      if (!qtyKnown || !err || err.message !== 'graphql') throw err;      // offline or throttled: keep what we know
      qtyKnown = false;                                     // the token lacks the stock scope: ask again without the number (the packs then follow the Single's availability)
      return readAll(null, { products: {}, variants: {}, qty: {}, seen: {}, complete: false }, 0).catch(function (e2) { qtyKnown = true; throw e2; });
    }).then(function (fresh) {
      // drafted / archived in Shopify = absent from the complete list (a sanity floor guards against an odd empty answer)
      fresh.gone = {};
      if (fresh.complete && Object.keys(fresh.seen).length >= 20) Object.keys(catalog()).forEach(function (id) { if (!fresh.seen[id]) fresh.gone[id] = true; });
      else fresh.gone = out.gone;
      delete fresh.seen; delete fresh.complete;
      var changed = !sameSet(fresh.products, out.products) || !sameSet(fresh.variants, out.variants) || !sameSet(fresh.gone, out.gone) || JSON.stringify(fresh.qty, Object.keys(fresh.qty).sort()) !== JSON.stringify(out.qty, Object.keys(out.qty).sort());
      out = fresh;
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), products: out.products, variants: out.variants, qty: out.qty, gone: out.gone })); } catch (e) { /* ignore */ }
      if (changed) listeners.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
    }).catch(function () { /* offline or throttled: keep what we know */ });
  }

  function start() {
    refresh();
    if (timer) clearInterval(timer);
    timer = setInterval(function () { if (!document.hidden) refresh(); }, 120000);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.MMStock = { hidden: hidden, soldOut: soldOut, packSoldOut: packSoldOut, refresh: refresh, onChange: function (fn) { listeners.push(fn); } };
})();
