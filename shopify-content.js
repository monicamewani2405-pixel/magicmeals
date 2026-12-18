/* =========================================================
   shopify-content.js: lets the shop team change a product's "Description" text from Shopify (Products, the product, Description).

   THE SAFETY RULE: the site keeps showing its own text (product-descriptions.js) UNLESS the description in Shopify was edited after
   shopify-desc-baseline.js was made (tools/desc-baseline.py). So nothing on the site changes until somebody edits a description in Shopify.
   - Edited in Shopify  -> that text replaces the "Description" section of the product page, INCLUDING its "Ingredients" part when the text has an
     "Ingredients" heading (then the site's own list is hidden; without that heading the site's own Ingredients stay). The weight / shelf-life
     table, the top one-line summary, price, name and pictures stay as they are.
   - Left empty in Shopify, a product with no fingerprint, or Shopify not reachable -> the site's own text stays. Nothing is ever blanked.
   Only plain formatting is accepted (paragraphs, bold, italic, bullet and numbered lists, headings); anything else is dropped, so a pasted
   script or picture cannot reach the page. Works on the PDP only (the wrapper [data-pdp-desc] drawn by main.js renderProductView).
   ========================================================= */
(function () {
  'use strict';
  var BASE = window.SHOPIFY_DESC_BASELINE || {};
  var cache = {};                       // handle -> sanitized html ('' = no override) once known
  var inflight = {};
  var KEY = 'mm_desc_v1';               // sessionStorage: { handle: [time, html] }, so a reload does not flash the old text
  var TTL = 5 * 60 * 1000;
  var ING_HEAD = /<h3>\s*ingredients\s*<\/h3>/i;               // a heading "Ingredients" inside the text edited in Shopify
  var WS = new RegExp('[ \\t\\n\\r\\f\\v\\u00a0\\u2028\\u2029\\ufeff]+', 'g');

  function cfg() { return window.SHOPIFY_CONFIG || {}; }
  function norm(s) { return String(s || '').replace(WS, ' ').replace(/^ | $/g, ''); }
  function fnv(s) {                     // 32-bit FNV-1a over UTF-8 bytes: the same as tools/desc-baseline.py
    var bytes = new TextEncoder().encode(norm(s)), h = 0x811c9dc5;
    for (var i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16);
  }

  // ---- keep only plain formatting; build new elements from text so nothing else can come through
  var KEEP = { P: 'p', BR: 'br', UL: 'ul', OL: 'ol', LI: 'li', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', H1: 'h3', H2: 'h3', H3: 'h3', H4: 'h3', H5: 'h3', H6: 'h3' };
  var DROP = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, SVG: 1, IMG: 1, VIDEO: 1, AUDIO: 1, FORM: 1, INPUT: 1, BUTTON: 1, TEXTAREA: 1, SELECT: 1, NOSCRIPT: 1, TEMPLATE: 1 };
  function clean(node, into, doc) {
    node.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { into.appendChild(doc.createTextNode(n.nodeValue)); return; }
      if (n.nodeType !== 1) return;
      var tag = n.tagName.toUpperCase();
      if (DROP[tag]) return;
      if (KEEP[tag]) { var el = doc.createElement(KEEP[tag]); if (tag !== 'BR') clean(n, el, doc); into.appendChild(el); }
      else clean(n, into, doc);                 // any other tag (a, span, div, table...): keep its words, drop the tag
    });
  }
  function sanitize(html) {
    var src = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
    var box = document.implementation.createHTMLDocument('');
    var out = box.createElement('div');
    clean(src.body, out, box);
    if (!out.textContent.replace(WS, '').length) return '';      // nothing readable left
    return out.innerHTML;
  }

  function stored() { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function remember(handle, html) { try { var s = stored(); s[handle] = [Date.now(), html]; sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }

  function load(handle) {
    if (handle in cache) return Promise.resolve(cache[handle]);
    var s = stored()[handle];
    if (s && Date.now() - s[0] < TTL) { cache[handle] = s[1]; return Promise.resolve(s[1]); }
    if (!BASE[handle]) { cache[handle] = ''; return Promise.resolve(''); }       // no fingerprint = never override
    if (!cfg().shopDomain || !cfg().storefrontAccessToken) return Promise.resolve('');
    if (inflight[handle]) return inflight[handle];
    inflight[handle] = fetch('https://' + cfg().shopDomain + '/api/' + (cfg().apiVersion || '2026-07') + '/graphql.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': cfg().storefrontAccessToken },
      body: JSON.stringify({ query: 'query($h:String!){product(handle:$h){descriptionHtml}}', variables: { h: handle } })
    }).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (j) {
        if (!j || j.errors || !j.data || !j.data.product) throw new Error('graphql');
        var html = j.data.product.descriptionHtml || '', out = '';
        if (fnv(html) !== BASE[handle]) {                                         // edited in Shopify, and something readable is left
          out = sanitize(html);
          // the site never shows the old store's cooking steps (water goes in first, see waterFactsOnly in main.js): the same filter for edited text
          var ing = out.search(ING_HEAD), tail = '';
          if (ing >= 0) { tail = out.slice(ing); out = out.slice(0, ing); }            // the Ingredients part is kept exactly as written
          if (out && typeof window.MM_waterFactsOnly === 'function') { try { out = window.MM_waterFactsOnly(out) || out; } catch (e) { /* keep the text */ } }
          var at = out.indexOf('<h3>Water to add</h3>');                          // the site says "boiling water" in that line (water_first_steps.py)
          if (at >= 0) out = out.slice(0, at) + out.slice(at).replace(/(\d+\s?ml\s+)hot(\s+water)/gi, '$1boiling$2');
          out += tail;
        }
        cache[handle] = out; remember(handle, out);
        return out;
      })
      .catch(function () { return ''; })                                          // offline / throttled: the site's own text, and try again next time
      .then(function (out) { delete inflight[handle]; return out; });
    return inflight[handle];
  }

  function apply() {
    var box = document.querySelector('[data-pdp-desc]');
    if (!box) return;
    var handle = box.getAttribute('data-pdp-desc');
    if (!handle) return;
    load(handle).then(function (html) {
      var now = document.querySelector('[data-pdp-desc="' + handle + '"]');       // the page may have changed while waiting
      if (!html || !now || now.getAttribute('data-live') === 'shopify') return;
      now.innerHTML = html;
      now.setAttribute('data-live', 'shopify');
      var own = document.querySelector('[data-pdp-ing]');                         // the site's own Ingredients list: hidden only when the Shopify text has its own "Ingredients" part (never twice)
      if (own && ING_HEAD.test(html)) own.hidden = true;
    });
  }

  document.addEventListener('app:rendered', apply);
  window.MMContent = { apply: apply, fingerprint: fnv, sanitize: sanitize };
})();
