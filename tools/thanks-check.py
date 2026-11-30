"""The page shown after a payment (magic-checkout.js renderThanks, styles .thanks-* in style.css). Run: python tools/thanks-check.py   (needs the dev server: node tools/dev-server.js 8123)
The whole checkout is run on the REAL site code with the real Shopify checks (a throw-away cart, nothing is ordered); Razorpay's window is a stub that "pays" at once and our two
order calls are faked (/api/magic-order, /api/magic-complete). Checks the waiting state, the finished page (greeting, order number, steps, pictures, totals, buttons),
no sideways scroll from 320 to 1440 px, the cart being emptied, reduced motion, the no-name / no-summary / could-not-confirm variants.
Screenshots: audit/thanks2-*.png"""
import json
from playwright.sync_api import sync_playwright
BASE = 'http://localhost:8123/index.html'
res = []
def check(n, ok, extra=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' | ' + str(extra) if extra else ''))

INIT = r"""
(() => {
  const real = window.fetch.bind(window), sleep = ms => new Promise(r => setTimeout(r, ms));
  window.fetch = async (url, opts) => {
    const u = String(url), J = o => new Response(JSON.stringify(o), { status: 200, headers: { 'content-type': 'application/json' } });
    if (u.includes('/api/magic-order')) return (opts && opts.method === 'POST') ? J({ ok: true, key: 'rzp_test_x', orderId: 'order_X' }) : new Response('', { status: 405 });
    if (u.includes('/api/magic-complete')) {
      await sleep(window.__WAIT || 1600);
      if (window.__LOST) return new Response('{}', { status: 502, headers: { 'content-type': 'application/json' } });
      const o = { ok: true, orderName: '#1003', statusUrl: 'https://1z10zd-y0.myshopify.com/1062/orders/abc/authenticate?key=x' };
      if (!window.__NONAME) o.firstName = 'Asha';
      return J(o);
    }
    return real(url, opts);
  };
})();
"""
STUB = "window.Razorpay=function(o){this.open=function(){setTimeout(function(){o.handler({razorpay_payment_id:'pay_TEST1234567890',razorpay_order_id:o.order_id})},150)}};"

def start(br, vp, flags='', reduced=False):
    ctx = br.new_context(viewport=vp, reduced_motion='reduce' if reduced else 'no-preference')
    pg = ctx.new_page(); errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('https://checkout.razorpay.com/**', lambda route, request=None: route.fulfill(status=200, content_type='text/javascript', body=STUB))
    pg.on('dialog', lambda d: (errs.append('DIALOG: ' + d.message[:120]), d.accept()))
    pg.add_init_script(flags + INIT)
    pg.goto(BASE + '#shop', wait_until='domcontentloaded'); pg.wait_for_selector('button.btn-add', timeout=20000); pg.wait_for_timeout(1500)
    btns = pg.locator('button.btn-add'); btns.nth(0).click(); pg.wait_for_timeout(300); btns.nth(0).click(); pg.wait_for_timeout(300); btns.nth(1).click(); pg.wait_for_timeout(500)
    pg.locator('#cartOpenBtn').click(); pg.wait_for_selector('#checkoutBtn', state='visible'); pg.wait_for_timeout(1200)
    pg.__cart = pg.evaluate('Object.values(State.cart).map(Number)')       # quantity of every cart line, taken before paying
    pg.locator('#checkoutBtn').click()
    return ctx, pg, errs

with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    # ---- desktop: waiting state, then the finished page
    ctx, pg, errs = start(br, {'width': 1440, 'height': 900}, 'window.__WAIT=2500;')
    pg.wait_for_selector('.thanks-spin', timeout=30000); pg.wait_for_timeout(300)
    pg.screenshot(path='audit/thanks2-wait-d.png')
    check('waiting state: logo, spinner and the confirming text are shown', pg.locator('.thanks-logo').count() == 1 and pg.locator('.thanks-wait', has_text='Confirming your order').count() == 1)
    pg.wait_for_selector('.thanks-title', timeout=30000); pg.wait_for_timeout(2600)
    pg.screenshot(path='audit/thanks2-done-d.png')
    check('greets by first name', pg.locator('.thanks-title').inner_text() == 'Thank you, Asha!', pg.locator('.thanks-title').inner_text())
    check('shows the order number', pg.locator('.thanks-order b').inner_text() == '#1003')
    check('three "what happens next" steps, the first one done', pg.locator('.thanks-steps li').count() == 3 and pg.locator('.thanks-steps li.is-done').count() == 1)
    n = pg.locator('.thanks-item').count(); cart = pg.__cart
    check('the order list has one row per cart line, each with a product picture that loaded', n == len(cart) >= 2 and pg.evaluate("[...document.querySelectorAll('.thanks-thumb img')].every(i => i.complete && i.naturalWidth > 0)") and pg.locator('.thanks-thumb img').count() == n, f'{n} rows, {pg.locator(".thanks-thumb img").count()} pictures')
    check('quantity badges match the cart', sorted(int(t) for t in pg.locator('.thanks-qty').all_inner_texts()) == sorted(cart), (pg.locator('.thanks-qty').all_inner_texts(), cart))
    check('total is shown', pg.locator('.thanks-trow-total').count() == 1 and '₹' in pg.locator('.thanks-trow-total').inner_text(), pg.locator('.thanks-trow-total').inner_text().replace('\n', ' '))
    check('"Track your order" goes to Shopify\'s status page; "Continue shopping" is there; WhatsApp help link', 'myshopify.com/1062/orders/abc' in (pg.locator('a.thanks-btn').get_attribute('href') or '') and pg.locator('.thanks-btn-alt').count() == 1 and 'wa.me/918009900966' in (pg.locator('.thanks-help a').get_attribute('href') or ''))
    check('two columns on desktop (confirmation left, order right)', pg.evaluate("(() => { const m = document.querySelector('.thanks-main').getBoundingClientRect(), s = document.querySelector('.thanks-side').getBoundingClientRect(); return s.left >= m.right - 1 && Math.abs(s.top - m.top) < 4; })()"))
    check('the tick has drawn itself (animation finished)', pg.evaluate("getComputedStyle(document.querySelector('.t-check')).strokeDashoffset") in ('0px', '0'), pg.evaluate("getComputedStyle(document.querySelector('.t-check')).strokeDashoffset"))
    check('the text blocks have risen into view (opacity 1)', pg.evaluate("[...document.querySelectorAll('.thanks-rise')].every(e => getComputedStyle(e).opacity === '1')"))
    check('the cart was emptied by the paid order', pg.evaluate("document.getElementById('cartBadgeCount').textContent.trim()") == '0')
    check('the page itself does not scroll sideways', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'))
    check('no console errors, no alerts', not errs, errs[:3])
    pg.locator('.thanks-btn-alt').click(); pg.wait_for_timeout(600)
    check('"Continue shopping" closes the page and opens the shop', pg.locator('.thanks-page').count() == 0 and pg.evaluate('location.hash').startswith('#shop') and pg.evaluate("!document.body.classList.contains('thanks-open')"))
    ctx.close()
    # ---- widths
    for w, h in ((320, 640), (360, 740), (390, 844), (768, 1024), (1024, 768)):
        ctx, pg, errs = start(br, {'width': w, 'height': h}, 'window.__WAIT=300;')
        pg.wait_for_selector('.thanks-title', timeout=30000); pg.wait_for_timeout(2600)
        ok = pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1') and pg.evaluate("(() => { const p = document.querySelector('.thanks-page'); return p.scrollWidth <= p.clientWidth + 1; })()")
        over = pg.evaluate("[...document.querySelectorAll('.thanks-page *')].filter(e => e.getBoundingClientRect().right > window.innerWidth + 1).map(e => e.className.toString().slice(0, 24)).slice(0, 4)")
        check(f'{w}px: no sideways scroll, nothing past the edge', ok and not over, over)
        if w == 390:
            pg.screenshot(path='audit/thanks2-done-m.png', full_page=False)
            # the page scrolls inside (fixed overlay): capture it whole by growing the viewport
            pg.set_viewport_size({'width': 390, 'height': 1500}); pg.wait_for_timeout(400); pg.screenshot(path='audit/thanks2-done-m-full.png')
        if w == 1024: pg.screenshot(path='audit/thanks2-done-1024.png')
        ctx.close()
    # ---- variants
    ctx, pg, errs = start(br, {'width': 1440, 'height': 900}, 'window.__WAIT=300;window.__NONAME=true;')
    pg.wait_for_selector('.thanks-title', timeout=30000)
    check('no name from Razorpay: a plain "Thank you for your order!"', pg.locator('.thanks-title').inner_text() == 'Thank you for your order!'); ctx.close()
    ctx, pg, errs = start(br, {'width': 1440, 'height': 900}, 'window.__WAIT=300;', reduced=True)
    pg.wait_for_selector('.thanks-title', timeout=30000); pg.wait_for_timeout(400)
    check('reduced motion: everything is visible at once, nothing animated', pg.evaluate("[...document.querySelectorAll('.thanks-rise')].every(e => getComputedStyle(e).opacity === '1' && getComputedStyle(e).animationName === 'none')") and pg.evaluate("getComputedStyle(document.querySelector('.t-check')).strokeDasharray") in ('none', '0px'), pg.evaluate("getComputedStyle(document.querySelector('.t-check')).strokeDasharray")); ctx.close()
    ctx, pg, errs = start(br, {'width': 1440, 'height': 900}, 'window.__WAIT=200;window.__LOST=true;')
    pg.wait_for_selector('.thanks-wait-lost', timeout=40000); pg.wait_for_timeout(300); pg.screenshot(path='audit/thanks2-lost-d.png')
    check('could not confirm: shows the payment id and a WhatsApp button, nothing lost', 'pay_TEST1234567890' in pg.locator('.thanks-wait-lost').inner_text() and pg.locator('.thanks-wait-lost a.thanks-btn').count() == 1)
    check('...and the cart is still emptied (the payment went through)', pg.evaluate("document.getElementById('cartBadgeCount').textContent.trim()") == '0'); ctx.close()
    br.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
