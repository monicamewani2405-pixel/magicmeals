"""The site must not need the OLD WordPress address (https://magicmeals.shop/wp-content/...) for anything: when the domain moves to Shopify those addresses stop working.
Run: python tools/no-old-site-check.py   (needs the dev server on 8123)
Checks: (1) no site code file mentions the old wp-content address; (2) browsing home, shop and product pages requests NOTHING from magicmeals.shop;
(3) a product with no cooking video shows the neat "Cooking video coming soon" card (no <video> pointing at the old site); (4) a broken product picture falls back to the logo file, not to the old site."""
import re, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
res = []
def check(n, ok, extra=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' | ' + str(extra) if extra else ''))
SKIP = ('audit', '_archive', 'scratch', 'node_modules', 'tools', 'shopify-theme', 'Magic Meals –')
hits = [str(p.relative_to(ROOT)) for p in ROOT.rglob('*') if p.suffix in ('.js', '.html', '.css') and not any(s in p.relative_to(ROOT).parts[0] for s in SKIP) and 'wp-content' in p.read_text(encoding='utf-8', errors='ignore')]
check('no site code file mentions the old wp-content address', not hits, hits[:5])
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True); pg = b.new_page(viewport={'width': 1280, 'height': 900}); old = []
    pg.on('request', lambda r: old.append(r.url) if re.match(r'https?://(www\.)?magicmeals\.shop/', r.url) else None)
    for h in ('#home', '#shop', '#byob', '#p-rajma-masala', '#p-jain-pav-bhaji', '#p-comfort-combo-rajma-masala-jeera-rice-gajar-halwa', '#about'):
        pg.goto('http://localhost:8123/index.html' + h, wait_until='domcontentloaded'); pg.wait_for_timeout(1800)
        pg.evaluate('window.scrollTo(0, document.body.scrollHeight)'); pg.wait_for_timeout(700)
    check('browsing home, shop, builder, three product pages and About requests nothing from magicmeals.shop', not old, old[:3])
    # product without a cooking video: take the video helper away, open a normal product
    pg.goto('http://localhost:8123/index.html#home', wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
    pg.evaluate('window.MMVideo = null')
    pg.goto('http://localhost:8123/index.html#p-dal-makhani'); pg.wait_for_timeout(1800)
    soon = pg.locator('.pdp-hiw-video-soon')
    check('no video available: the "Cooking video coming soon" card is shown, with no <video> element', soon.count() == 1 and pg.locator('.pdp-hiw-video-card video').count() == 0 and 'coming soon' in soon.inner_text().lower(), soon.inner_text().replace('\n', ' | ') if soon.count() else 'missing')
    check('...and its logo picture loads', pg.evaluate("(() => { const i = document.querySelector('.pdp-hiw-video-soon img'); return !!i && i.complete && i.naturalWidth > 0; })()"))
    if pg.locator('.pdp-hiw-video-card').count(): pg.locator('.pdp-hiw-video-card').first.scroll_into_view_if_needed(); pg.locator('.pdp-hiw-video-card').first.screenshot(path='audit/video-soon.png')
    # broken product picture falls back to the logo file
    pg.goto('http://localhost:8123/index.html#shop', wait_until='domcontentloaded'); pg.wait_for_selector('.product-card'); pg.wait_for_timeout(1200)
    src = pg.evaluate("""(() => { const i = document.querySelector('.product-card .card-thumb img'); i.src = 'does-not-exist-xyz.webp'; return new Promise(r => setTimeout(() => r(i.getAttribute('src')), 900)); })()""")
    check('a broken product picture falls back to the logo file (not to the old site)', src == 'cropped_logo.png', src)
    b.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
