"""Drafted / archived products disappear from the site. Run: python tools/hidden-products-check.py   (needs the site on http://127.0.0.1:8123, node tools/dev-server.js, and reads the REAL store, read only).
Mexican Rice and the Fiesta Bowl Combo are drafted in Shopify, so: not in the shop list, not in Combos, not in search, no page of their own; everything else still there.
Shopify unreachable (mocked 500): nothing is hidden."""
import re, sys
from playwright.sync_api import sync_playwright
BASE = 'http://127.0.0.1:8123/index.html'
HID = ['mexican-rice', 'fiesta-bowl-combo']
res = []
def check(n, ok, extra=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' | ' + str(extra) if extra else ''))
with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    ctx = br.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
    pg.goto(BASE + '#shop'); pg.wait_for_selector('.product-card'); pg.wait_for_function("PRODUCTS.length < 87", timeout=20000); pg.wait_for_timeout(800)
    ids = pg.evaluate("PRODUCTS.map(p => p.id)")
    check('drafted products are removed from the product list', not any(h in ids for h in HID) and len(ids) == 85, f'{len(ids)} products')
    check('no card for them in the shop', pg.locator(','.join(f'.product-card[data-p="{h}"]' for h in HID)).count() == 0)
    pg.goto(BASE + '#shop?category=Combos'); pg.wait_for_selector('.product-card'); pg.wait_for_timeout(500)
    check('not in Combos', pg.locator('.product-card[data-p="fiesta-bowl-combo"]').count() == 0 and pg.locator('.product-card').count() > 10, pg.locator('.product-card').count())
    pg.goto(BASE + '#shop?category=Rice'); pg.wait_for_selector('.product-card'); pg.wait_for_timeout(500)
    check('not in Rice', pg.locator('.product-card[data-p="mexican-rice"]').count() == 0 and pg.locator('.product-card').count() > 3)
    pg.goto(BASE + '#p-mexican-rice'); pg.wait_for_timeout(1500)
    body = pg.inner_text('body')
    check('its own page does not show the product', 'Mexican Rice' not in pg.locator('main, #app').first.inner_text() or pg.locator('.pdp-view').count() == 0, pg.evaluate('location.hash'))
    pg.goto(BASE + '#p-rajma-masala'); pg.wait_for_selector('.pdp-view', timeout=15000)
    check('other products still open normally', pg.locator('.pdp-view').count() == 1)
    pg.evaluate("State.cart = {'mexican-rice|1': 1, 'rajma-masala|1': 1}; dropHiddenFromCart()")
    check('a saved cart loses a drafted dish but keeps the rest', pg.evaluate("JSON.stringify(State.cart)") == '{"rajma-masala|1":1}', pg.evaluate("JSON.stringify(State.cart)"))
    check('no page errors', not errs, ' ; '.join(errs[:3])); ctx.close()
    # Shopify unreachable: nothing hidden
    ctx = br.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'); ctx.route('**/api/*/graphql.json', lambda r: r.fulfill(status=500, body='{}'))
    pg = ctx.new_page(); pg.goto(BASE + '#shop'); pg.wait_for_selector('.product-card'); pg.wait_for_timeout(2500)
    check('Shopify unreachable: nothing is hidden (all 87 stay)', pg.evaluate("PRODUCTS.length") == 87 and pg.locator('.product-card[data-p="mexican-rice"]').count() == 1, pg.evaluate("PRODUCTS.length"))
    ctx.close(); br.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
