"""Browser test of the free dessert offer ("Something sweet on us": 999+ -> one free dessert) on the website itself.
Run: python tools/free-dessert-check.py [desktop|mobile]     Own static server on 127.0.0.1:8140 serving the repository folder.
Shopify is MOCKED for the checkout part (cart + product queries are answered here, from the pinned catalogue), so nothing real is created.
Proves: progress message under 999; choose-a-dessert box at 999+; picking one makes it FREE (price struck, total reduced); with desserts already in the
cart the CHEAPEST single is the free one; below 999 it is charged again; exact 999 boundary; off with a Build-Your-Own-Box; checkout sends the code and
the reduced total and opens the store cart with the code; a store that does not know the code blocks checkout with a clear message;
the poster appears at 0:20, 2:20 and 4:20 (3 times in 5 minutes), never a 4th, survives a reload, waits while the cart is open, stops once unlocked."""
import functools, json, os, re, sys, threading, urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(('127.0.0.1', 8140), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:8140/index.html'
which = sys.argv[1] if len(sys.argv) > 1 else 'desktop'
res = []
def check(name, ok, extra=''):
    res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (' | ' + str(extra) if extra else ''))

CATALOG = {}
def load_catalog():
    import subprocess
    out = subprocess.run(['node', '-e', "const vm=require('vm'),fs=require('fs');const w={};vm.createContext(w);w.window=w;vm.runInContext(fs.readFileSync('shopify-catalog.js','utf8'),w);console.log(JSON.stringify(w.SHOPIFY_CATALOG.products))"], cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    CATALOG.update(json.loads(out.stdout))
load_catalog()
cart_inputs = []        # cartCreate inputs the page sent
store_knows_code = {'v': True}

def storefront(route):
    r = route.request
    try: body = json.loads(r.post_data or '{}')
    except Exception: return route.continue_()
    q = body.get('query', '')
    def j(data): route.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=json.dumps({'data': data}))
    if 'cartCreate' in q:
        inp = body['variables']['input']; cart_inputs.append(inp)
        gid_price = {}
        for pid, p in CATALOG.items():
            for pack, v in p['variants'].items(): gid_price[v['gid']] = (v['price'], pid, pack)
        lines = [{'node': {'quantity': l['quantity'], 'merchandise': {'id': l['merchandiseId']}}} for l in inp['lines']]
        sub = sum(gid_price[l['merchandiseId']][0] * l['quantity'] for l in inp['lines'])
        codes = inp.get('discountCodes') or []
        disc = 0
        if codes and store_knows_code['v']:
            ds = [gid_price[l['merchandiseId']][0] for l in inp['lines'] if gid_price[l['merchandiseId']][1] in ('gajar-halwa', 'rawa-sheera', 'aam-ras') and gid_price[l['merchandiseId']][2] == '1']
            if sub >= 999 and ds: disc = min(ds)
        return j({'cartCreate': {'cart': {'id': 'gid://shopify/Cart/mock', 'checkoutUrl': 'https://1z10zd-y0.myshopify.com/checkouts/mock', 'cost': {'totalAmount': {'amount': str(sub - disc)}},
            'discountCodes': [{'code': c, 'applicable': bool(store_knows_code['v'] and disc)} for c in codes], 'lines': {'edges': lines}}, 'userErrors': []}})
    if 'product(handle' in q:
        out = {}
        for m in re.finditer(r'(p\d+): product\(handle: "([^"]+)"\)', q):
            alias, handle = m.group(1), m.group(2); p = CATALOG.get(handle)
            if not p: out[alias] = None; continue
            out[alias] = {'id': p['product'], 'handle': handle, 'title': p['title'], 'availableForSale': True, 'variants': {'edges': [{'node': {'id': v['gid'], 'title': v['title'], 'sku': v['sku'], 'availableForSale': True, 'currentlyNotInStock': False,
                          'price': {'amount': str(v['price'])}, 'selectedOptions': [{'name': 'Title', 'value': v['title']}]}} for v in p['variants'].values()]}}
        return j(out)
    route.continue_()            # stock queries etc. go to the real store (read only)

def setup(ctx, nav):
    ctx.route(re.compile(r'https://1z10zd-y0\.myshopify\.com/api/.*'), storefront)
    ctx.route(re.compile(r'https://1z10zd-y0\.myshopify\.com/(cart|discount|checkouts).*'), lambda route: (nav.append(route.request.url), route.fulfill(status=200, body='store')))

with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    w, h, mob = (1440, 900, False) if which == 'desktop' else (390, 844, True)
    print(f'=== {which}')
    # ---------------- cart behaviour
    ctx = br.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, reduced_motion='reduce')
    nav, errs, dialogs = [], [], []
    setup(ctx, nav)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
    pg.on('dialog', lambda d: (dialogs.append(d.message), d.dismiss()))
    pg.goto(BASE + '#home'); pg.wait_for_selector('header'); pg.wait_for_timeout(1500)
    def cart(c, byob=None):
        pg.evaluate("([c, b]) => { State.cart = c; if (b) State.byobBundles = b; renderCartDrawer(); }", [c, byob])
        pg.evaluate("toggleCart(true)"); pg.wait_for_timeout(150)
    box = lambda: pg.locator('#freeDessertBox').inner_text() if pg.locator('#freeDessertBox').is_visible() else ''
    total = lambda: pg.locator('#cartSubtotalAmt').inner_text()
    cart({'rajma-masala|1': 1})
    check('under 999: shows how much is missing (999 - 240 = 759), no free row', '759' in box() and 'FREE dessert' in box() and not pg.locator('#cartFreeRow').is_visible(), box()[:70].replace('\n', ' '))
    cart({'rajma-masala|5': 1})
    names = pg.locator('.fd-pick .fd-pick-name').all_inner_texts()
    check('999 or more with no dessert: the choose-your-free-dessert box lists the 3 desserts', len(names) == 3 and all(any(k in n for k in ('Halwa', 'Sheera', 'Ras')) for n in names), str([n.split('\n')[0] for n in names]))
    check('nothing is discounted before a dessert is chosen', total() == '₹1,200' or total() == '₹1200', total())
    pg.screenshot(path=os.path.join(ROOT, 'audit', f'free-dessert-choose-{which}.png'))
    pg.locator('.fd-pick[data-fd-add="gajar-halwa"]').click(); pg.wait_for_timeout(300)
    row = pg.locator('.cart-item-row', has_text='Gajar').inner_text()
    check('choosing one adds it and it is FREE (line struck + FREE, total unchanged at 1,200, Free dessert row -195)',
          'FREE' in row and pg.locator('#cartFreeRow').is_visible() and '195' in pg.locator('#cartFreeAmt').inner_text() and total().replace(',', '') == '₹1200' and pg.locator('#cartSubtotalLabel').inner_text() == 'Total', f'{row!r} total={total()}')
    pg.screenshot(path=os.path.join(ROOT, 'audit', f'free-dessert-free-{which}.png'))
    check('the box now says which one is on us', 'on us' in box() and 'Gajar' in box(), box()[:60])
    picks = pg.locator('.fd-pick').count(); sw = pg.locator('.fd-pick:not(.is-free)').all_inner_texts()
    check('once one is free the cart STILL lists all 3 desserts: the free one ticked, the others say Switch', picks == 3 and pg.locator('.fd-pick.is-free').count() == 1 and all('Switch' in t for t in sw), str([t.replace(chr(10), ' ') for t in sw]))
    pg.locator('.fd-pick[data-fd-add="rawa-sheera"]').click(); pg.wait_for_timeout(300)
    check('switching to Rawa Sheera swaps it: Gajar leaves the cart, Rawa Sheera is free (170), total still 1,200', pg.evaluate("JSON.stringify(State.cart)") == '{"rajma-masala|5":1,"rawa-sheera|1":1}' and '170' in pg.locator('#cartFreeAmt').inner_text() and total().replace(',', '') == '₹1200', pg.evaluate("JSON.stringify(State.cart)"))
    pg.locator('.fd-pick[data-fd-add="aam-ras"]').click(); pg.wait_for_timeout(300)
    check('and to Aam Ras (285), never two free desserts', pg.evaluate("JSON.stringify(State.cart)") == '{"rajma-masala|5":1,"aam-ras|1":1}' and '285' in pg.locator('#cartFreeAmt').inner_text(), pg.evaluate("JSON.stringify(State.cart)"))
    cart({'rajma-masala|5': 1, 'aam-ras|1': 1, 'rawa-sheera|1': 1})
    check('desserts already in the cart: the CHEAPEST single (Rawa Sheera 170) is free automatically (the 3 desserts are still listed to switch)', '170' in pg.locator('#cartFreeAmt').inner_text() and pg.locator('.fd-pick.is-free').count() == 1 and 'FREE' in pg.locator('.cart-item-row', has_text='Rawa').inner_text() and 'FREE' not in pg.locator('.cart-item-row', has_text='Aam').inner_text())
    cart({'rajma-masala|5': 1, 'gajar-halwa|1': 3})
    check('3 of one dessert: only ONE is free (195), the line says (1 free), total = 1200 + 585 - 195', '(1 free)' in pg.locator('.cart-item-row', has_text='Gajar').inner_text() and total().replace(',', '') == '₹1590', total())
    cart({'gajar-halwa|1': 1})
    check('below 999 the dessert is charged normally again (no FREE, no free row)', 'FREE' not in pg.locator('.cart-item-row').first.inner_text() and not pg.locator('#cartFreeRow').is_visible() and total() == '₹195')
    cart({'rajma-masala|5': 1, 'gajar-halwa|1': 1})
    pg.evaluate("FREE_DESSERT.threshold = 1395"); pg.evaluate("renderCartDrawer()")
    at = pg.locator('#cartFreeRow').is_visible()
    pg.evaluate("FREE_DESSERT.threshold = 1396"); pg.evaluate("renderCartDrawer()")
    below = pg.locator('#cartFreeRow').is_visible()
    pg.evaluate("FREE_DESSERT.threshold = 999"); pg.evaluate("renderCartDrawer()")
    check('boundary: a cart of exactly the threshold qualifies, one rupee less does not', at and not below)
    cart({'rajma-masala|5': 1, 'BYOB-1': 1}, {'BYOB-1': {title: 'Box', meals: ['x'], mealIds: ['rajma-masala'], price: 500, discount: 50, size: 3}} if False else {'BYOB-1': {'title': 'Box', 'meals': ['x'], 'mealIds': ['rajma-masala'], 'price': 500, 'discount': 50, 'size': 3}})
    check('with a Build-Your-Own-Box in the cart the offer is off (no box, no free row)', not pg.locator('#freeDessertBox').is_visible() and not pg.locator('#cartFreeRow').is_visible())
    # ---------------- checkout
    cart({'rajma-masala|5': 1, 'gajar-halwa|1': 1}); pg.evaluate("State.byobBundles = {}")
    cart({'rajma-masala|5': 1, 'gajar-halwa|1': 1})
    cart_inputs.clear(); nav.clear(); dialogs.clear()
    pg.locator('#checkoutBtn').click(); pg.wait_for_timeout(2500)
    inp = cart_inputs[-1] if cart_inputs else {}
    check('checkout sends the offer code and exactly the two lines', inp.get('discountCodes') == ['MEETHAMAGIC'] and len(inp.get('lines', [])) == 2, str(inp.get('discountCodes')))
    check('checkout is accepted (Shopify total = reduced total) and opens the store cart with the code', not dialogs and any('/discount/MEETHAMAGIC' in urllib.parse.unquote(urllib.parse.unquote(u)) for u in nav), (dialogs[:1] or [str(nav[:1])[:120]]))
    store_knows_code['v'] = False
    pg.goto(BASE + '#home'); pg.wait_for_selector('header'); pg.wait_for_timeout(1000)
    cart({'rajma-masala|5': 1, 'gajar-halwa|1': 1}); dialogs.clear(); nav.clear()
    pg.locator('#checkoutBtn').click(); pg.wait_for_timeout(2500)
    check('a store that does not know the code yet: checkout stops with a clear message and nothing opens', dialogs and 'free dessert offer' in dialogs[0] and 'MEETHAMAGIC' in dialogs[0] and 'Nothing was charged' in dialogs[0] and not nav, (dialogs[0][:110] if dialogs else 'no message'))
    store_knows_code['v'] = True
    check('no page errors in the cart', not errs, ' ; '.join(errs[:3]))
    ctx.close()

    # ---------------- poster pop-up (fake clock)
    ctx = br.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, reduced_motion='reduce')
    nav2 = []; setup(ctx, nav2)
    pg = ctx.new_page(); pg.clock.install(); errs2 = []
    pg.on('pageerror', lambda e: errs2.append(str(e)[:150]))
    pg.goto(BASE + '#home'); pg.wait_for_selector('header')
    vis = lambda: pg.locator('.sweet-pop.open').count() == 1
    shown = lambda: pg.evaluate("JSON.parse(sessionStorage.getItem('mm_sweet_popup')||'{}').shown")
    pg.clock.run_for(15000); check('no poster before 20 seconds', not vis())
    pg.clock.run_for(7000)
    check('poster appears at 0:20 (1st time)', vis() and shown() == 1)
    check('the poster picture loads', pg.evaluate("(() => { const i = document.querySelector('.sweet-pop-img'); return i && i.complete && i.naturalWidth > 0 })()"))
    pg.screenshot(path=os.path.join(ROOT, 'audit', f'sweet-popup-{which}.png'))
    pg.keyboard.press('Escape'); check('Esc closes it', not vis())
    pg.reload(); pg.wait_for_selector('header'); pg.clock.install() if False else None
    check('a reload does not reset the count', shown() == 1)
    pg.clock.fast_forward(60000); check('not again within the first two minutes', not vis())
    pg.clock.fast_forward(60000)
    pg.wait_for_timeout(50)
    check('poster appears again at 2:20 (2nd time)', vis() and shown() == 2, f'shown={shown()}')
    pg.locator('.sweet-pop-close').click()
    pg.evaluate("toggleCart(true)"); pg.clock.fast_forward(130000)
    check('postponed while the cart is open', not vis() and shown() == 2)
    pg.evaluate("toggleCart(false)"); pg.clock.run_for(6000)
    check('shows (3rd time) as soon as the cart is closed', vis() and shown() == 3, f'shown={shown()}')
    check('there is no button under the poster (the dessert is picked in the cart)', pg.locator('.sweet-pop-cta, .sweet-pop-foot').count() == 0)
    pg.locator('.sweet-pop-img').click(); pg.wait_for_timeout(300)
    check('tapping the poster takes the visitor to the desserts', pg.evaluate('location.hash') == '#shop?category=Desserts' and not vis(), pg.evaluate('location.hash'))
    pg.clock.fast_forward(20 * 60 * 1000)
    check('never a 4th time', not vis() and shown() == 3)
    check('no page errors from the poster', not errs2, ' ; '.join(errs2[:3]))
    ctx.close()
    # stops once unlocked
    ctx = br.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, reduced_motion='reduce')
    setup(ctx, []); pg = ctx.new_page(); pg.clock.install()
    pg.goto(BASE + '#home'); pg.wait_for_selector('header')
    pg.evaluate("State.cart = {'rajma-masala|5': 1}; renderCartDrawer()"); pg.clock.fast_forward(30000); pg.wait_for_timeout(300)
    check('no poster once the free dessert is unlocked', pg.locator('.sweet-pop.open').count() == 0)
    ctx.close(); br.close()
srv.shutdown()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
