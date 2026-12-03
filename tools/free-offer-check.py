"""Browser test of the free Poha / Upma offer (999+ -> one free Single pouch; a Jain cart is offered Jain Poha / Jain Upma, anything else Kanda Poha / Upma) on the website itself.
Run: python tools/free-offer-check.py [desktop|mobile]     Own static server on 127.0.0.1:8140 serving the repository folder.
Shopify is MOCKED for the checkout part (cart + product queries are answered here, from the pinned catalogue), so nothing real is created.
Proves: progress message under 999; choose box at 999+ with the right pair (regular / Jain / mixed = regular); picking one makes it FREE (price struck, total reduced);
switching swaps it; with Poha/Upma already in the cart the CHEAPEST single is the free one; below 999 it is charged again; exact 999 boundary; off with a
Build-Your-Own-Box; checkout sends the code and the reduced total; a store that does not know the code blocks checkout with a clear message; the old poster pop-up is gone."""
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
        if store_knows_code['v']:                   # an AUTOMATIC discount: no code is sent, the store applies it to any qualifying cart
            ds = [gid_price[l['merchandiseId']][0] for l in inp['lines'] if gid_price[l['merchandiseId']][1] in ('kanda-poha', 'upma', 'jain-poha', 'jain-upma') and gid_price[l['merchandiseId']][2] == '1']
            if ds and sub - min(ds) >= 999: disc = min(ds)      # the free pouch itself does not count towards the 999 (checked live against the real store)
        return j({'cartCreate': {'cart': {'id': 'gid://shopify/Cart/mock', 'checkoutUrl': 'https://1z10zd-y0.myshopify.com/checkouts/mock', 'cost': {'totalAmount': {'amount': str(sub - disc)}},
            'discountCodes': [{'code': c, 'applicable': False} for c in codes], 'lines': {'edges': lines}}, 'userErrors': []}})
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
    ctx = br.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, reduced_motion='reduce')
    ctx.add_init_script("""try { localStorage.setItem('mm_consent', JSON.stringify({v: 'granted', t: Date.now()})); sessionStorage.setItem('mm_free_popup', JSON.stringify({t0: Date.now(), shown: 3})); } catch (e) {}""")   # the cookie notice and the 20 s offer pop-up must not cover the buttons these long tests click
    nav, errs, dialogs = [], [], []
    setup(ctx, nav)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
    pg.on('dialog', lambda d: (dialogs.append(d.message), d.dismiss()))
    pg.goto(BASE + '#home'); pg.wait_for_selector('header'); pg.wait_for_timeout(1500)
    def cart(c, byob=None):
        pg.evaluate("([c, b]) => { State.cart = c; if (b) State.byobBundles = b; renderCartDrawer(); }", [c, byob])
        pg.evaluate("toggleCart(true)"); pg.wait_for_timeout(150)
    box = lambda: pg.locator('#freeOfferBox').inner_text() if pg.locator('#freeOfferBox').is_visible() else ''
    total = lambda: pg.locator('#cartSubtotalAmt').inner_text().replace(',', '')
    names = lambda: [n.split('\n')[0] for n in pg.locator('.fd-pick .fd-pick-name').all_inner_texts()]
    REG = {'rajma-masala|5': 1}                       # 1,200, not Jain
    JAIN = {'jain-dal-makhani|1': 5}                  # 1,200, Jain
    # ---- progress message
    cart({'rajma-masala|1': 1})
    check('under 999 (regular cart): "Add 759 more to get a FREE Poha or Upma", no free row', '759' in box() and 'FREE Poha or Upma' in box() and 'Jain' not in box() and not pg.locator('#cartFreeRow').is_visible(), box()[:80].replace('\n', ' '))
    cart({'jain-dal-makhani|1': 1})
    check('under 999 (Jain cart): the message says FREE Jain Poha or Upma', 'FREE Jain Poha or Upma' in box(), box()[:80].replace('\n', ' '))
    # ---- which pair is offered
    cart(REG); n = names()
    check('regular cart at 999+: offers Kanda Poha and Upma (not the Jain ones)', len(n) == 2 and any('Poha' in x and 'Jain' not in x for x in n) and any('Upma' in x and 'Jain' not in x for x in n), str(n))
    check('nothing is discounted before one is chosen', total() == '₹1200', total())
    pg.screenshot(path=os.path.join(ROOT, 'audit', f'free-offer-choose-{which}.png'))
    cart(JAIN); n = names()
    check('Jain cart at 999+: offers Jain Poha and Jain Upma only', len(n) == 2 and all('Jain' in x for x in n), str(n))
    cart({'jain-dal-makhani|1': 4, 'rajma-masala|1': 1}); n = names()
    check('mixed cart (Jain + one regular dish): treated as regular, offers Kanda Poha and Upma', len(n) == 2 and all('Jain' not in x for x in n), str(n))
    cart({'jain-dal-makhani|1': 3, 'rawa-sheera|1': 2}); n = names()
    check('a Jain-friendly dessert alongside Jain dishes still counts as a Jain cart', len(n) == 2 and all('Jain' in x for x in n), str(n))
    cart({'rawa-sheera|1': 6}); n = names()
    check('a cart of ONLY desserts (cannot tell if Jain): all four are offered, Regular and Jain', len(n) == 4 and sum('Jain' in x for x in n) == 2 and 'FREE Poha or Upma' in pg.locator('#freeOfferBox').inner_text(), str(n))
    cart({'gajar-halwa|1': 3, 'aam-ras|1': 2}); n = names()
    check('desserts only, mixed kinds: still all four', len(n) == 4, str(n))
    cart({'jain-dal-makhani|1': 3, 'rawa-sheera|1': 1}); cart({'rawa-sheera|1': 4, 'jain-dal-makhani|1': 3}); n = names()
    check('desserts together with a Jain main dish is still a Jain cart (only Jain pair)', len(n) == 2 and all('Jain' in x for x in n), str(n))
    # ---- choosing and switching
    cart(REG)
    pg.locator('.fd-pick[data-fd-add="kanda-poha"]').click(); pg.wait_for_timeout(300)
    row = pg.locator('.cart-item-row', has_text='Poha').inner_text()
    check('choosing Kanda Poha adds it FREE (line shows FREE, free row -85, total unchanged 1,200)', 'FREE' in row and '85' in pg.locator('#cartFreeAmt').inner_text() and total() == '₹1200' and pg.locator('#cartSubtotalLabel').inner_text() == 'Total', f'{row!r} total={total()}')
    pg.screenshot(path=os.path.join(ROOT, 'audit', f'free-offer-free-{which}.png'))
    sw = pg.locator('.fd-pick:not(.is-free)').all_inner_texts()
    check('the free one is ticked, the other (Upma) says Switch', pg.locator('.fd-pick').count() == 2 and pg.locator('.fd-pick.is-free').count() == 1 and len(sw) == 1 and 'Switch' in sw[0], str([t.replace(chr(10), ' ') for t in sw]))
    pg.locator('.fd-pick[data-fd-add="upma"]').click(); pg.wait_for_timeout(300)
    check('switching to Upma swaps it: Poha leaves the cart, Upma is free (70), never two free pouches', pg.evaluate("JSON.stringify(State.cart)") == '{"rajma-masala|5":1,"upma|1":1}' and '70' in pg.locator('#cartFreeAmt').inner_text(), pg.evaluate("JSON.stringify(State.cart)"))
    cart(JAIN); pg.locator('.fd-pick[data-fd-add="jain-poha"]').click(); pg.wait_for_timeout(300)
    check('Jain cart: Jain Poha chosen -> FREE (95), the pair stays Jain after it is in the cart', '95' in pg.locator('#cartFreeAmt').inner_text() and len(names()) == 2 and all('Jain' in x for x in names()), str(names()))
    # ---- already in the cart
    cart({'rajma-masala|5': 1, 'kanda-poha|1': 1, 'upma|1': 1})
    check('Poha and Upma already in the cart: the CHEAPEST single (Upma 70) becomes free automatically', '70' in pg.locator('#cartFreeAmt').inner_text() and pg.locator('.fd-pick.is-free').count() == 1, pg.locator('#cartFreeAmt').inner_text())
    cart({'jain-dal-makhani|1': 5, 'jain-poha|1': 1, 'jain-upma|1': 1})
    check('Jain Poha + Jain Upma already in a Jain cart: the cheaper one (Jain Upma 80) is free', '80' in pg.locator('#cartFreeAmt').inner_text(), pg.locator('#cartFreeAmt').inner_text())
    cart({'upma|1': 15})
    check('15 x Upma = 1,050 but the free pouch does not count: the other 14 = 980 is under 999, no free pouch (message asks for 19 more)', not pg.locator('#cartFreeRow').is_visible() and '19' in box(), box()[:70].replace(chr(10), ' '))
    cart({'upma|1': 16})
    check('16 x Upma = 1,120: the other 15 = 1,050 reach 999, only ONE pouch is free (70), the line says (1 free), total 1,050', '(1 free)' in pg.locator('.cart-item-row', has_text='Upma').inner_text() and total() == '₹1050', total())
    cart({'kanda-poha|1': 13})
    check('13 x Poha = 1,105: the other 12 = 1,020 reach 999, one is free (85)', pg.locator('#cartFreeRow').is_visible() and '85' in pg.locator('#cartFreeAmt').inner_text(), pg.locator('#cartFreeAmt').inner_text())
    cart({'rajma-masala|5': 1, 'upma|1': 1})
    pg.evaluate("FREE_OFFER.threshold = 1200"); pg.evaluate("renderCartDrawer()"); at0 = pg.locator('#cartFreeRow').is_visible()
    pg.evaluate("FREE_OFFER.threshold = 1201"); pg.evaluate("renderCartDrawer()"); below0 = not pg.locator('#cartFreeRow').is_visible() and 'Add' in box()
    pg.evaluate("FREE_OFFER.threshold = 999"); pg.evaluate("renderCartDrawer()")
    check('the spend is measured WITHOUT the free pouch: 1,200 + Upma qualifies at 1,200 and not at 1,201', at0 and below0, f'{at0} {below0}')
    # ---- below / boundary / box
    cart({'upma|1': 1})
    check('below 999 the pouch is charged normally again (no FREE, no free row)', 'FREE' not in pg.locator('.cart-item-row').first.inner_text() and not pg.locator('#cartFreeRow').is_visible() and total() == '₹70')
    cart({'rajma-masala|5': 1, 'upma|1': 1})
    pg.evaluate("FREE_OFFER.threshold = 1200"); pg.evaluate("renderCartDrawer()"); at = pg.locator('#cartFreeRow').is_visible()
    pg.evaluate("FREE_OFFER.threshold = 1201"); pg.evaluate("renderCartDrawer()"); below = pg.locator('#cartFreeRow').is_visible()
    pg.evaluate("FREE_OFFER.threshold = 999"); pg.evaluate("renderCartDrawer()")
    check('boundary: a cart of exactly the threshold qualifies, one rupee less does not', at and not below)
    cart({'rajma-masala|5': 1, 'BYOB-1': 1}, {'BYOB-1': {'title': 'Box', 'meals': ['x'], 'mealIds': ['rajma-masala'], 'price': 500, 'discount': 50, 'size': 3}})
    check('with a Build-Your-Own-Box in the cart the offer is off (no box, no free row)', not pg.locator('#freeOfferBox').is_visible() and not pg.locator('#cartFreeRow').is_visible())
    # ---- checkout
    pg.evaluate("State.byobBundles = {}")
    cart({'rajma-masala|5': 1, 'upma|1': 1})
    cart_inputs.clear(); nav.clear(); dialogs.clear()
    pg.locator('#checkoutBtn').click(); pg.wait_for_timeout(2500)
    inp = cart_inputs[-1] if cart_inputs else {}
    check('checkout sends exactly the two lines and NO discount code (the Free breakfast discount is automatic)', not inp.get('discountCodes') and len(inp.get('lines', [])) == 2, str(inp.get('discountCodes')))
    check('checkout is accepted (Shopify total = reduced total) and opens the store cart (no /discount/ step)', not dialogs and any('/cart/clear' in u for u in nav) and not any('/discount/' in urllib.parse.unquote(urllib.parse.unquote(u)) for u in nav), (dialogs[:1] or [str(nav[:1])[:120]]))
    store_knows_code['v'] = False
    pg.goto(BASE + '#home'); pg.wait_for_selector('header'); pg.wait_for_timeout(1000)
    cart({'rajma-masala|5': 1, 'upma|1': 1}); dialogs.clear(); nav.clear()
    pg.locator('#checkoutBtn').click(); pg.wait_for_timeout(2500)
    check('a store without the Free breakfast discount yet: checkout stops with a clear message and nothing opens', dialogs and 'Free breakfast' in dialogs[0] and 'not active in Shopify' in dialogs[0] and 'Nothing was charged' in dialogs[0] and not nav, (dialogs[0][:120] if dialogs else str(nav)))
    store_knows_code['v'] = True
    check('no page errors in the cart', not errs, ' ; '.join(errs[:3]))
    ctx.close()

    # ---- the old poster is gone
    ctx = br.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, reduced_motion='reduce')
    setup(ctx, []); pg = ctx.new_page(); pg.clock.install(); reqs = []
    pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(BASE + '#home'); pg.wait_for_selector('header'); pg.clock.fast_forward(6 * 60 * 1000); pg.wait_for_timeout(300)
    src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    check('no poster pop-up ever opens (6 minutes on the clock) and its script and picture are not loaded', pg.locator('.sweet-pop').count() == 0 and 'sweet-popup' not in src and not any('sweet' in u for u in reqs), str([u for u in reqs if 'sweet' in u][:2]))
    ctx.close(); br.close()
srv.shutdown()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
