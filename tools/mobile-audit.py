"""Phone screenshots of every main screen, joined into contact sheets for a quick look. Run: python tools/mobile-audit.py [width] [height]
Needs the site on http://localhost:8123 (python -m http.server 8123). Writes audit/mobile/<screen>.png"""
import os, sys
from playwright.sync_api import sync_playwright
from PIL import Image
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390; H = int(sys.argv[2]) if len(sys.argv) > 2 else 844
OUT = os.path.join('audit', 'mobile'); os.makedirs(OUT, exist_ok=True)
BASE = 'http://localhost:8123/index.html'
def sheet(paths, name, per_row=6, scale=0.5):
    ims = [Image.open(p).convert('RGB') for p in paths]
    w, h = int(ims[0].width * scale), int(ims[0].height * scale)
    rows = (len(ims) + per_row - 1) // per_row
    sh = Image.new('RGB', (per_row * (w + 6), rows * (h + 6)), (200, 200, 200))
    for i, im in enumerate(ims): sh.paste(im.resize((w, h)), ((i % per_row) * (w + 6), (i // per_row) * (h + 6)))
    sh.save(os.path.join(OUT, name + '.png')); print(name, len(ims), 'shots')
def scroll_shots(pg, tag, step=None, maxn=14):
    step = step or int(H * 0.9); h = pg.evaluate('document.documentElement.scrollHeight'); paths = []; y = 0; i = 0
    while y < h and i < maxn:
        pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(500)
        p = os.path.join(OUT, f'_{tag}{i}.png'); pg.screenshot(path=p); paths.append(p); y += step; i += 1
        h = pg.evaluate('document.documentElement.scrollHeight')
    return paths
with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    ctx = br.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, is_mobile=True, has_touch=True, reduced_motion='reduce'); pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:100])); pg.on('dialog', lambda d: d.dismiss())
    for tag, route, n in (('home', '#home', 16), ('shop', '#shop', 8), ('pdp', '#p-rajma-masala', 10), ('combo', '#p-comfort-combo-rajma-masala-jeera-rice-gajar-halwa', 10), ('byob', '#byob', 6), ('policy', '#terms-conditions', 3)):
        pg.goto(BASE + route); pg.wait_for_timeout(2500)
        sheet(scroll_shots(pg, tag, maxn=n), tag, per_row=8)
    # overlays
    pg.goto(BASE + '#shop'); pg.wait_for_selector('button.btn-add'); pg.locator('button.btn-add').first.tap(); pg.wait_for_timeout(400)
    shots = []
    for name, act in (('cart', lambda: pg.locator('#cartOpenBtn').tap()), ('menu', lambda: (pg.keyboard.press('Escape'), pg.wait_for_timeout(500), pg.locator('#mobileMenuOpenBtn').tap())), ('brochure', lambda: (pg.keyboard.press('Escape'), pg.wait_for_timeout(500), pg.evaluate("document.getElementById('mobileDrawerBackdrop') && document.getElementById('mobileDrawerBackdrop').click()"), pg.wait_for_timeout(500), pg.locator('.bro-tab').tap()))):
        try: act(); pg.wait_for_timeout(900)
        except Exception as e: print('overlay', name, str(e)[:80])
        p = os.path.join(OUT, f'_ov_{name}.png'); pg.screenshot(path=p); shots.append(p)
    sheet(shots, 'overlays', per_row=3, scale=0.8)
    print('page errors:', errs[:3]); ctx.close(); br.close()
