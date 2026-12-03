"""offer-popup-check.py: the "Something warm on us" pop-up (offers/free-breakfast-popup.js) shows at 0:20, 2:20 and 4:20 of a visit, never a 4th time, shows all four
pouches, waits for the cookie notice (max 60 s), holds back while the cart is open, is skipped once the free pouch is unlocked, fits a phone, and the button goes to the shop.
Run: python tools/offer-popup-check.py [base-url]   default http://localhost:8123/index.html (start `python -m http.server 8123` in the repo folder first)."""
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/index.html'
GRANT = "try { localStorage.setItem('mm_consent', JSON.stringify({v: 'granted', t: Date.now()})); } catch (e) {}"
res = []
def check(n, ok, extra=''):
    res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + ((' | ' + str(extra)) if extra else ''))
OPEN = "!!document.querySelector('.fb-pop.open')"
def shown(pg): return pg.evaluate("(JSON.parse(sessionStorage.getItem('mm_free_popup') || '{}')).shown || 0")
def ff(pg, s): pg.clock.fast_forward(int(s * 1000)); pg.wait_for_timeout(250)

with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    def page(w=1280, h=800, grant=True):
        c = br.new_context(viewport={'width': w, 'height': h})
        if grant: c.add_init_script(GRANT)
        p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)[:100])); p.clock.install(); return c, p, errs
    # 1. the three showings
    ctx, pg, errs = page(); pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
    ff(pg, 10); a = pg.evaluate(OPEN)
    ff(pg, 12); b = pg.evaluate(OPEN)
    check('not open at 10 s, open just after 20 s', not a and b, (a, b))
    check('it shows all four pouches (Regular + Jain), the FREE offer wording and the ₹999 line', pg.locator('.fb-pouch').count() == 4 and 'Jain Upma' in pg.locator('.fb-pop').inner_text() and '₹999' in pg.locator('.fb-pop').inner_text() and 'Poha or Upma' in pg.locator('.fb-pop').inner_text())
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); c1 = not pg.evaluate(OPEN)
    ff(pg, 100); mid = pg.evaluate(OPEN); ff(pg, 30); b2 = pg.evaluate(OPEN)
    check('Escape closes it; the 2nd one opens at about 2:20, not before', c1 and not mid and b2, (c1, mid, b2))
    pg.click('.fb-close'); pg.wait_for_timeout(200); ff(pg, 120); b3 = pg.evaluate(OPEN); n3 = shown(pg)
    pg.click('.fb-close'); pg.wait_for_timeout(200); ff(pg, 600); b4 = pg.evaluate(OPEN)
    check('the 3rd opens at about 4:20 and a 4th never does (10 more minutes)', b3 and n3 == 3 and not b4 and shown(pg) == 3, (b3, n3, b4, shown(pg)))
    check('no page errors', not errs, errs[:2]); ctx.close()
    # 2. reload does not restart the count
    ctx, pg, errs = page(); pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1200); ff(pg, 22)
    pg.reload(wait_until='domcontentloaded'); pg.clock.install() if False else None; pg.wait_for_timeout(1200)
    check('a reload does not restart the visit clock (1 showing already counted)', shown(pg) == 1, shown(pg)); ctx.close()
    # 3. the button goes to the shop
    ctx, pg, errs = page(); pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1200); ff(pg, 22)
    pg.click('.fb-shop'); pg.wait_for_timeout(600)
    check('Start shopping closes it and opens the shop', not pg.evaluate(OPEN) and 'shop' in pg.evaluate('location.hash'), pg.evaluate('location.hash')); ctx.close()
    # 4. the cookie notice comes first (max 60 s)
    ctx, pg, errs = page(grant=False); pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1500); ff(pg, 21)
    cookie = pg.evaluate("!!document.querySelector('.cc-card.cc-open')"); held = not pg.evaluate(OPEN)
    ff(pg, 20); held2 = not pg.evaluate(OPEN); ff(pg, 25); after = pg.evaluate(OPEN)
    check('cookie notice not answered: the pop-up waits (still closed at 41 s) and shows after 60 s', cookie and held and held2 and after, (cookie, held, held2, after)); ctx.close()
    ctx, pg, errs = page(grant=False); pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1500); ff(pg, 5); pg.click('.cc-no'); pg.wait_for_timeout(300); ff(pg, 17)
    check('cookie notice answered: the pop-up shows at its 20 s as usual', pg.evaluate(OPEN)); ctx.close()
    # 5. held back while the cart is open; skipped once unlocked
    ctx, pg, errs = page(); pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1200)
    pg.evaluate("toggleCart(true)"); ff(pg, 30); inside = not pg.evaluate(OPEN); pg.evaluate("toggleCart(false)"); pg.wait_for_timeout(300); ff(pg, 8)
    check('while the cart drawer is open the pop-up waits, then shows after it closes', inside and pg.evaluate(OPEN), inside); ctx.close()
    ctx, pg, errs = page(); pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1200)
    pg.evaluate("State.cart = {'rajma-masala|5': 1}; renderCartDrawer()"); ff(pg, 40)
    check('once the free pouch is unlocked (cart at 999+) the pop-up does not show', not pg.evaluate(OPEN) and shown(pg) == 0); ctx.close()
    # 6. phone
    ctx, pg, errs = page(390, 780); pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1200); ff(pg, 22)
    m = pg.evaluate("(() => { const c = document.querySelector('.fb-pop .fb-card').getBoundingClientRect(); return [c.left, c.right, document.documentElement.scrollWidth, document.querySelectorAll('.fb-pouch').length]; })()")
    check('phone (390 px): the poster fits the screen, four pouches, no sideways scroll', m[0] >= 0 and m[1] <= 390 and m[2] <= 390 and m[3] == 4, m); ctx.close()
    br.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
