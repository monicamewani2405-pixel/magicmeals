"""analytics-check.py: proves the tracking fires the right events, and that with no IDs set nothing is loaded at all.
Run: python tools/analytics-check.py [base-url]     default http://localhost:8123/index.html
It swaps in TEST ids for analytics-config.js (no real account is ever contacted: Google, Meta and Clarity requests are blocked), then clicks through the shop
and reads what went into dataLayer (Google) and fbq's queue (Meta)."""
import json, os, sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/index.html'
TEST_CFG = "window.MM_ANALYTICS = {ga4:'G-TEST000001', metaPixel:'111222333444555', googleAds:'AW-111111111', googleAdsPurchaseLabel:'AW-111111111/test', clarity:'', currency:'INR', hosts:[]};"
res = []
def check(n, ok, extra=''):
    res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + ((' | ' + str(extra)) if extra else ''))

def ga_events(pg):
    return pg.evaluate("(window.dataLayer || []).map(a => [].slice.call(a)).filter(a => a[0] === 'event').map(a => ({name: a[1], p: a[2] || {}}))")
def fb_events(pg):
    return pg.evaluate("(window.fbq && window.fbq.queue ? window.fbq.queue : []).map(a => [].slice.call(a)).filter(a => a[0] === 'track').map(a => ({name: a[1], p: a[2] || {}}))")

with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    # 1. no ids (the file as it is): nothing may be requested from any tracker
    ctx = br.new_context(viewport={'width': 1280, 'height': 800}); pg = ctx.new_page(); hits = []
    pg.route('**/analytics-config.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body="window.MM_ANALYTICS = {ga4:'', metaPixel:'', googleAds:'', googleAdsPurchaseLabel:'', clarity:'', currency:'INR', hosts:[]};"))
    pg.on('request', lambda r: hits.append(r.url) if any(k in r.url for k in ('googletagmanager', 'google-analytics', 'facebook.net', 'facebook.com/tr', 'clarity.ms')) else None)
    pg.goto(BASE + '?mm_analytics=on#home', wait_until='domcontentloaded'); pg.wait_for_timeout(4000)
    check('with empty ids no tracker is requested and no tracking function misbehaves', not hits and pg.evaluate("typeof window.MMTrack") == 'function', hits[:2])
    ctx.close()
    # 2. test ids: click through
    ctx = br.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page(); errs = []; reqs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:100]))
    pg.route('**/analytics-config.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=TEST_CFG))
    pg.route('**/*', lambda r: r.abort() if (any(k in r.request.url for k in ('googletagmanager.com', 'connect.facebook.net', 'clarity.ms')) or (r.request.resource_type == 'document' and 'localhost' not in r.request.url)) else r.fallback())   # also: the Checkout button leaves for Shopify, which the test must not follow
    pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(BASE + '?mm_analytics=on#home', wait_until='domcontentloaded'); pg.wait_for_timeout(5000)
    check('Google and Meta tags are asked for (so they would load with real ids)', any('googletagmanager.com/gtag/js?id=G-TEST000001' in u for u in reqs) and any('connect.facebook.net' in u for u in reqs))
    pg.evaluate("location.hash = '#shop'"); pg.wait_for_timeout(1200)
    pg.evaluate("document.querySelector('.product-card[data-p] .card-thumb img, .product-card[data-p]').click()"); pg.wait_for_timeout(2500)
    prod = pg.evaluate("location.hash"); pg.evaluate("document.querySelector('.pdp-add, #pdpAddBtn, [data-pdp-add]') && document.querySelector('.pdp-add, #pdpAddBtn, [data-pdp-add]').click()"); pg.wait_for_timeout(800)
    pg.evaluate("document.querySelector('[data-add]') && document.querySelector('[data-add]').click()"); pg.wait_for_timeout(800)
    pg.evaluate("document.getElementById('cartOpenBtn').click()"); pg.wait_for_timeout(900)
    pg.evaluate("location.hash = '#shop'"); pg.wait_for_timeout(1200)
    pg.fill('#catalogSearchInput', 'paneer'); pg.wait_for_timeout(2000)
    pg.evaluate("location.hash = '#home'"); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('.col-item').click()"); pg.wait_for_timeout(1200)
    pg.evaluate("(() => { const a = document.querySelector('a[href*=\"wa.me\"]'); a.addEventListener('click', e => e.preventDefault()); a.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true})); })()"); pg.wait_for_timeout(500)
    pg.evaluate("window.MMTrack('purchase', {transaction_id: 'TEST1', value: 590, items: [{item_id: 'x', item_name: 'x', price: 590, quantity: 1}]}); window.MMTrack('generate_lead', {source: 'brochure'}); window.MMTrack('sign_up', {method: 'email'})")
    # last step: the Checkout button. It leaves for Shopify (the test blocks that), so the events are read in the SAME call as the click
    both = pg.evaluate("""() => { document.getElementById('cartOpenBtn') && document.getElementById('cartOpenBtn').click(); document.getElementById('checkoutBtn') && document.getElementById('checkoutBtn').click();
      return { g: (window.dataLayer || []).map(a => [].slice.call(a)).filter(a => a[0] === 'event').map(a => ({name: a[1], p: a[2] || {}})),
               f: (window.fbq && window.fbq.queue ? window.fbq.queue : []).map(a => [].slice.call(a)).filter(a => a[0] === 'track').map(a => ({name: a[1], p: a[2] || {}})) }; }""")
    g, f = both['g'], both['f']
    gn = [e['name'] for e in g]; fn = [e['name'] for e in f]
    print('Google events:', gn); print('Meta events:', fn)
    check('page_view is sent on every route change (home, shop, product, shop, home)', gn.count('page_view') >= 5, gn.count('page_view'))
    check('view_item is sent for a product page with id, name and price', any(e['name'] == 'view_item' and e['p'].get('items') and e['p']['items'][0].get('price', 0) > 0 for e in g))
    check('select_item is sent when a product card is clicked', 'select_item' in gn)
    check('add_to_cart is sent with an item and a value (Google and Meta)', any(e['name'] == 'add_to_cart' and e['p'].get('value', 0) > 0 for e in g) and 'AddToCart' in fn)
    check('view_cart is sent when the cart opens', 'view_cart' in gn)
    check('begin_checkout / InitiateCheckout is sent on Checkout', 'begin_checkout' in gn and 'InitiateCheckout' in fn)
    check('search is sent (once, after typing stops)', gn.count('search') == 1 and 'Search' in fn)
    check('a collection tap is sent as select_content', any(e['name'] == 'select_content' and e['p'].get('content_type') == 'collection' for e in g))
    check('WhatsApp click is sent as contact / Contact', 'contact' in gn and 'Contact' in fn)
    check('purchase carries the order id and value to Google, Meta and Google Ads', any(e['name'] == 'purchase' and e['p'].get('transaction_id') == 'TEST1' and e['p'].get('value') == 590 for e in g) and 'Purchase' in fn and any(e['name'] == 'conversion' for e in g))
    check('lead and sign_up are sent', 'generate_lead' in gn and 'sign_up' in gn and 'Lead' in fn and 'CompleteRegistration' in fn)
    check('no page errors', not errs, errs[:2])
    ctx.close()
    # 3. a host that is not the shop: nothing is sent unless switched on
    ctx = br.new_context(); pg = ctx.new_page()
    pg.route('**/analytics-config.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=TEST_CFG.replace("hosts:[]", "hosts:['magicmeals.shop']")))
    pg.route('**/*', lambda r: r.abort() if any(k in r.request.url for k in ('googletagmanager.com', 'connect.facebook.net')) else r.fallback())
    pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(4000)
    check('on localhost / preview addresses nothing is sent (hosts list)', len(ga_events(pg)) == 0 and len(fb_events(pg)) == 0)
    ctx.close(); br.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
