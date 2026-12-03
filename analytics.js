/* =========================================================
   analytics.js: Google Analytics 4, Meta (Facebook / Instagram) Pixel, Google Ads and Microsoft Clarity for the single-page site.
   Settings: analytics-config.js (empty IDs = nothing is loaded). The site is one page with a #hash router, so the browser never loads a new page:
   this file sends a page view each time the route changes, and main.js / magic-checkout.js / brochure.js / auth.js call window.MMTrack(name, data)
   at the moments that matter. Everything here is wrapped so that a blocked or failing tracker can never break the shop.
   Events (GA4 name -> Meta name):  page_view -> PageView | view_item -> ViewContent | select_item | add_to_cart -> AddToCart | view_cart
     begin_checkout -> InitiateCheckout | purchase -> Purchase (+ Google Ads conversion) | generate_lead -> Lead (brochure) | contact -> Contact (WhatsApp)
     search -> Search | sign_up -> CompleteRegistration | login | select_content (collection, Travel Kits) | video_start
   ========================================================= */
(function () {
  'use strict';
  var C = window.MM_ANALYTICS || {};
  var host = location.hostname;
  var q = /[?&]mm_analytics=(on|off)/.exec(location.search + (location.hash.indexOf('?') > -1 ? '&' + location.hash.split('?')[1] : ''));
  try { if (q) sessionStorage.setItem('mm_analytics', q[1]); } catch (e) { /* storage blocked */ }
  var forced = ''; try { forced = sessionStorage.getItem('mm_analytics') || ''; } catch (e) { forced = q ? q[1] : ''; }
  var onHost = (C.hosts || []).indexOf(host) > -1;
  var enabled = forced === 'off' ? false : (forced === 'on' || onHost);
  var debug = forced === 'on';
  var CUR = C.currency || 'INR';
  var live = { ga: false, fb: false, ads: false };
  var started = false;
  // Cookie consent (cookie-consent.js): nothing is loaded and nothing is sent until the visitor has pressed Accept; "No thanks" or a later withdrawal stops sending again.
  function consented() { try { var c = JSON.parse(window.localStorage.getItem('mm_consent') || 'null'); return !!(c && c.v === 'granted'); } catch (e) { return false; } }
  var lastRoute = '';

  function log() { if (debug && window.console) { var a = ['[analytics]'].concat([].slice.call(arguments)); console.log.apply(console, a); } }
  function safe(fn) { try { fn(); } catch (e) { log('error', e && e.message); } }

  // ---- loaders -----------------------------------------------------------------------------------------------------------------------------
  function loadGoogle() {
    var ids = [C.ga4, C.googleAds].filter(Boolean);
    if (!enabled || !ids.length) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ids[0]); document.head.appendChild(s);
    window.gtag('js', new Date());
    if (C.ga4) window.gtag('config', C.ga4, { send_page_view: false });
    if (C.googleAds) window.gtag('config', C.googleAds);
    live.ga = !!C.ga4; live.ads = !!C.googleAds;
  }
  function loadMeta() {
    if (!enabled || !C.metaPixel || window.fbq) return;
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', C.metaPixel); live.fb = true;
  }
  function loadClarity() {
    if (!enabled || !C.clarity) return;
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, 'clarity', 'script', C.clarity);
  }

  // ---- senders -----------------------------------------------------------------------------------------------------------------------------
  function ga(name, params) { if (live.ga && window.gtag) window.gtag('event', name, params || {}); }
  function fb(name, params) { if (live.fb && window.fbq) window.fbq('track', name, params || {}); }
  function contents(items) { return (items || []).map(function (i) { return { id: i.item_id, quantity: i.quantity || 1, item_price: i.price }; }); }
  function ids(items) { return (items || []).map(function (i) { return i.item_id; }); }
  function qty(items) { return (items || []).reduce(function (n, i) { return n + (i.quantity || 1); }, 0); }

  // main entry: window.MMTrack('add_to_cart', { items: [{item_id, item_name, item_category, item_variant, price, quantity}], value })
  function track(name, d) {
    if (!enabled || !started || !consented()) return;
    d = d || {};
    safe(function () {
      var items = d.items || [], value = d.value;
      if (value == null && items.length) value = items.reduce(function (s, i) { return s + (i.price || 0) * (i.quantity || 1); }, 0);
      log(name, d);
      switch (name) {
        case 'page_view':
          ga('page_view', { page_title: d.title, page_location: d.location, page_path: d.path });
          fb('PageView'); break;
        case 'view_item':
          ga('view_item', { currency: CUR, value: value, items: items });
          fb('ViewContent', { content_type: 'product', content_ids: ids(items), content_name: items[0] && items[0].item_name, value: value, currency: CUR }); break;
        case 'select_item':
          ga('select_item', { item_list_name: d.list, items: items }); break;
        case 'add_to_cart':
          ga('add_to_cart', { currency: CUR, value: value, items: items });
          fb('AddToCart', { content_type: 'product', content_ids: ids(items), contents: contents(items), value: value, currency: CUR }); break;
        case 'view_cart':
          ga('view_cart', { currency: CUR, value: value, items: items }); break;
        case 'begin_checkout':
          ga('begin_checkout', { currency: CUR, value: value, items: items });
          fb('InitiateCheckout', { content_type: 'product', content_ids: ids(items), contents: contents(items), num_items: qty(items), value: value, currency: CUR }); break;
        case 'purchase':
          ga('purchase', { transaction_id: d.transaction_id, currency: CUR, value: value, items: items });
          fb('Purchase', { content_type: 'product', content_ids: ids(items), contents: contents(items), num_items: qty(items), value: value, currency: CUR });
          if (live.ads && C.googleAdsPurchaseLabel && window.gtag) window.gtag('event', 'conversion', { send_to: C.googleAdsPurchaseLabel, value: value, currency: CUR, transaction_id: d.transaction_id });
          break;
        case 'generate_lead':
          ga('generate_lead', { lead_source: d.source || 'brochure' }); fb('Lead', { content_name: d.source || 'brochure' }); break;
        case 'contact':
          ga('contact', { method: d.method || 'whatsapp', link_url: d.url }); fb('Contact', { content_name: d.method || 'whatsapp' }); break;
        case 'search':
          ga('search', { search_term: d.term }); fb('Search', { search_string: d.term }); break;
        case 'sign_up':
          ga('sign_up', { method: d.method || 'email' }); fb('CompleteRegistration', { status: true }); break;
        case 'login':
          ga('login', { method: d.method || 'email' }); break;
        case 'select_content':
          ga('select_content', { content_type: d.type, content_id: d.id }); break;
        case 'video_start':
          ga('video_start', { video_id: d.id, video_provider: 'youtube' }); break;
        default:
          ga(name, d);
      }
    });
  }
  window.MMTrack = track;

  // ---- route changes (the site is one page: every #route is a "page") ---------------------------------------------------------------------------
  function routeKey() { return location.hash || '#home'; }
  function onRendered(ev) {
    var key = routeKey();
    if (key === lastRoute) return;                         // a cart change re-renders the same route: not a new page
    lastRoute = key;
    var path = '/' + key.replace(/^#/, '').split('?')[0];
    track('page_view', { title: document.title, location: location.href, path: path === '/home' ? '/' : path });
    var D = window.MMAnalyticsData, v = D && D.view && D.view();
    if (v && v.view === 'product' && D.product) { var it = D.product(v.productId); if (it) track('view_item', { items: [it] }); }
  }

  // ---- things that need no change in the shop code ----------------------------------------------------------------------------------------
  function onClick(e) {
    var t = e.target; if (!t || !t.closest) return;
    var wa = t.closest('a[href*="wa.me"], [data-whatsapp]');
    if (wa) { track('contact', { method: 'whatsapp', url: wa.getAttribute('href') || '' }); return; }
    var card = t.closest('.product-card[data-p]');
    if (card && !t.closest('[data-add], [data-minus]')) { var D = window.MMAnalyticsData, it = D && D.product && D.product(card.getAttribute('data-p')); if (it) track('select_item', { list: (card.closest('section') || {}).id || 'list', items: [it] }); return; }
    var col = t.closest('.col-item, .drawer-col, .tk-banner, .drawer-tile');
    if (col) { track('select_content', { type: col.classList.contains('tk-banner') ? 'travel_kits' : (col.classList.contains('drawer-tile') ? 'menu' : 'collection'), id: col.getAttribute('data-cat') || col.getAttribute('data-go') || '' }); return; }
    var reel = t.closest('.reel-card[data-video-id]');
    if (reel) track('video_start', { id: reel.getAttribute('data-video-id') });
  }
  var searchTimer = null;
  function onInput(e) {
    var t = e.target; if (!t || t.id !== 'catalogSearchInput') return;
    clearTimeout(searchTimer); var term = (t.value || '').trim();
    if (term.length < 3) return;
    searchTimer = setTimeout(function () { track('search', { term: term.toLowerCase() }); }, 1200);
  }

  function start() {
    if (started || !enabled || !consented()) return;
    started = true;
    loadGoogle(); loadMeta(); loadClarity();
    document.addEventListener('app:rendered', onRendered);
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput, true);
    log('on for', host, '| GA4:', C.ga4 || '-', '| Meta:', C.metaPixel || '-', '| Ads:', C.googleAds || '-', '| Clarity:', C.clarity || '-');
    onRendered();     // consent came after the page was shown: count the page the visitor is on
  }
  document.addEventListener('mm:consent', start);
  if (enabled && !consented()) log('waiting for the cookie notice: nothing is sent until Accept');
  start();
})();
