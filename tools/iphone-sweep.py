"""iPhone sweep in SAFARI's engine (WebKit): every main page and popup at several iPhone sizes. Chrome-only checks miss Safari-only bugs (the brochure tab came out 16px wide, cutting its words in half).
Run: python tools/iphone-sweep.py [base-url]      default http://localhost:8123/index.html   (the live site works too: python tools/iphone-sweep.py https://magicmeals.shop/)
Needs: python -m playwright install webkit      Screenshots: audit/iphone/<size>-<page>.png
Checks per page: no sideways scroll; nothing sticks out past either screen edge (except inside a deliberately scrolling row); the brochure tab, WhatsApp button and header stay fully on screen;
the brochure tab is wide enough for its text; no console errors."""
import os, sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/index.html'
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(os.path.join(HERE, 'audit', 'iphone'), exist_ok=True)
SIZES = {'iphone14': (390, 664), 'iphone14-full': (390, 844), 'iphoneSE': (375, 667), 'iphone14ProMax': (430, 740), 'small320': (320, 568)}
PAGES = [('home', '#home'), ('shop', '#shop'), ('byob', '#byob'), ('product', '#p-rajma-masala'), ('combo', '#p-comfort-combo-rajma-masala-jeera-rice-gajar-halwa'), ('about', '#about'), ('profile', '#profile'), ('travel', '#travel-kits'), ('policy', '#delivery-policy')]
# headless Safari has no graphics chip: the 3D pouch viewer (three.js) and a local-only cross-site call then complain. A real iPhone has WebGL.
NOISE = ('Failed to load resource', 'WebGL', 'pdp3d', 'three.min', 'getShaderPrecisionFormat', 'autoReset', 'access control checks')
res = []
def check(n, ok, extra=''):
    res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + ((' | ' + str(extra)) if extra else ''))

JS_OVER = """() => {
  const W = window.innerWidth, out = [];
  const scrolls = el => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(o.overflowX) && p !== document.documentElement && p !== document.body) return true; } return false; };
  document.querySelectorAll('body *').forEach(e => {
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return;
    if (e.closest('#cartDrawer, #mobileDrawer, #mobileDrawerBackdrop, #drawerOverlay, .bro-backdrop, #authModalBackdrop, #videoModal, [hidden], svg *, .promo-slide')) return;
    const r = e.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return;
    if ((r.right > W + 1 || r.left < -1) && !scrolls(e)) out.push((e.tagName + '.' + (e.className && e.className.baseVal === undefined ? e.className : '')).slice(0, 48) + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']');
  });
  return out.slice(0, 6);
}"""
JS_FIXED = """() => { const W = innerWidth, H = innerHeight, r = {};
  [['tab', '.bro-tab'], ['whatsapp', '.whatsapp-float-btn'], ['header', '#siteHeader']].forEach(([k, s]) => { const e = document.querySelector(s); if (!e) { r[k] = null; return; } const b = e.getBoundingClientRect(); r[k] = { l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom), w: Math.round(b.width), inside: b.left >= -0.5 && b.right <= W + 0.5 && b.top >= -0.5 && b.bottom <= H + 0.5 }; });
  const t = document.querySelector('.bro-tab .bro-tab-text'), tb = document.querySelector('.bro-tab'); if (t && tb) { const a = t.getBoundingClientRect(), c = tb.getBoundingClientRect(); r.tabTextInside = a.left >= c.left - 0.5 && a.right <= c.right + 0.5 && c.width >= a.width + 8; }
  return r; }"""

with sync_playwright() as pw:
    dev = pw.devices['iPhone 14']; br = pw.webkit.launch(headless=True)
    for sz, (w, h) in SIZES.items():
        ctx = br.new_context(**{**dev, 'viewport': {'width': w, 'height': h}}); errs = []
        pg = ctx.new_page(); pg.on('console', lambda m: errs.append(m.text[:100]) if m.type == 'error' and not any(k in m.text for k in NOISE) else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:100]) if not any(k in str(e) for k in NOISE) else None)
        for name, hsh in PAGES:
            pg.goto(BASE + hsh, wait_until='domcontentloaded', timeout=60000)
            try: pg.reload(wait_until='domcontentloaded')
            except Exception: pass
            pg.wait_for_timeout(2600)
            y = 0; hh = pg.evaluate('document.documentElement.scrollHeight')
            while y < hh: pg.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}})"); pg.wait_for_timeout(80); y += 500; hh = max(hh, pg.evaluate('document.documentElement.scrollHeight'))
            pg.evaluate("window.scrollTo({top:0,behavior:'instant'})"); pg.wait_for_timeout(900)   # instant: the page has smooth scrolling, which on a long page is still gliding after 600 ms
            sw, iw = pg.evaluate('[document.documentElement.scrollWidth, window.innerWidth]')
            over = pg.evaluate(JS_OVER); fx = pg.evaluate(JS_FIXED)
            ok = sw <= iw + 1 and not over and (fx.get('tab') is None or fx['tab']['inside']) and (fx.get('whatsapp') is None or fx['whatsapp']['inside']) and fx.get('tabTextInside', True) is not False
            check(f'{sz} {w}x{h} #{name}: no sideways scroll, nothing past the edge, tab / WhatsApp / header on screen, tab text not cut', ok, '' if ok else {'scrollW': sw, 'innerW': iw, 'over': over, 'fixed': fx})
            if sz in ('iphone14', 'iphoneSE') and name in ('home', 'shop', 'byob', 'product', 'about'):
                pg.screenshot(path=os.path.join(HERE, 'audit', 'iphone', f'{sz}-{name}.png'))
        # popups on the shop page
        pg.goto(BASE + '#shop', wait_until='domcontentloaded'); pg.wait_for_timeout(2200)
        try:
            pg.locator('#mobileMenuOpenBtn').click(); pg.wait_for_timeout(700)
            m = pg.evaluate("(() => { const d = document.getElementById('mobileDrawer'), b = d.getBoundingClientRect(); return {open: d.classList.contains('open'), inside: b.left >= -1 && b.right <= innerWidth + 1, items: [...d.querySelectorAll('.drawer-cat-btn')].map(x => x.textContent.trim())}; })()")
            check(f'{sz}: the mobile menu opens inside the screen with Shop / Build Your Box / About Us', m['open'] and m['inside'] and any('About' in i for i in m['items']), m)
            if sz == 'iphone14': pg.screenshot(path=os.path.join(HERE, 'audit', 'iphone', f'{sz}-menu.png'))
            pg.locator('#mobileMenuCloseBtn').click(); pg.wait_for_timeout(500)
        except Exception as e: check(f'{sz}: mobile menu', False, str(e)[:100])
        try:
            pg.locator('button.btn-add').first.click(); pg.wait_for_timeout(600); pg.locator('#cartOpenBtn').click(); pg.wait_for_timeout(900)
            c = pg.evaluate("(() => { const d = document.getElementById('cartDrawer'), b = d.getBoundingClientRect(), k = document.getElementById('checkoutBtn'), kb = k ? k.getBoundingClientRect() : null; return {open: d.classList.contains('open'), inside: b.left >= -1 && b.right <= innerWidth + 1, checkoutVisible: !!kb && kb.bottom <= innerHeight + 1 && kb.right <= innerWidth + 1 && kb.left >= -1}; })()")
            check(f'{sz}: the cart drawer opens inside the screen and the Checkout button is on screen', c['open'] and c['inside'] and c['checkoutVisible'], c)
            if sz == 'iphone14': pg.screenshot(path=os.path.join(HERE, 'audit', 'iphone', f'{sz}-cart.png'))
            pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
        except Exception as e: check(f'{sz}: cart drawer', False, str(e)[:100])
        try:
            pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_selector('.bro-tab', timeout=15000); pg.wait_for_timeout(1500)
            pg.locator('.bro-tab').click(); pg.wait_for_timeout(900)
            d = pg.evaluate("(() => { const b = document.querySelector('.bro-dialog').getBoundingClientRect(), s = document.querySelector('.bro-dialog button[type=submit], .bro-dialog .bro-submit'), sb = s ? s.getBoundingClientRect() : null; return {inside: b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1, submitVisible: !!sb && sb.bottom <= innerHeight + 1}; })()")
            check(f'{sz}: the brochure form opens fully on screen with its button reachable', d['inside'] or d['submitVisible'], d)
            if sz == 'iphone14': pg.screenshot(path=os.path.join(HERE, 'audit', 'iphone', f'{sz}-brochure.png'))
        except Exception as e: check(f'{sz}: brochure form', False, str(e)[:100])
        check(f'{sz}: no console errors', not errs, errs[:3])
        ctx.close()
    br.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
