"""The #about page: renders at desktop and phone width with no console errors, no broken pictures and no sideways scroll; the header link (desktop) and the menu entry (phone)
open it; the buttons and range tiles go where they say. Run: python tools/about-check.py   (needs the dev server: node tools/dev-server.js 8123)
Screenshots: audit/about-desktop.png, audit/about-phone.png"""
from playwright.sync_api import sync_playwright
BASE = 'http://localhost:8123/index.html'
res = []
def check(n, ok, extra=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' | ' + str(extra) if extra else ''))
def settle(pg):                       # scroll the whole page once so every lazy picture and fade-in block is shown
    h = pg.evaluate('document.documentElement.scrollHeight'); y = 0
    while y < h: pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(120); y += 600; h = max(h, pg.evaluate('document.documentElement.scrollHeight'))
    pg.wait_for_timeout(700); pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(300)

with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True)
    for label, vp, shot in (('desktop 1440', {'width': 1440, 'height': 900}, 'desktop'), ('tablet 820', {'width': 820, 'height': 1000}, 'tablet'), ('phone 390', {'width': 390, 'height': 844}, 'phone'), ('small 320', {'width': 320, 'height': 640}, 'small')):
        pg = b.new_page(viewport=vp); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_selector('#app', timeout=20000); pg.wait_for_timeout(1200)
        if vp['width'] >= 1000:
            pg.locator('#aboutHeaderLink').click()
        else:
            pg.locator('#mobileMenuOpenBtn').click(); pg.wait_for_timeout(500); pg.locator('#mobileDrawer [data-go="about"]').click()
        pg.wait_for_selector('.ab-title', timeout=10000); pg.wait_for_timeout(500)
        check(label + ': the menu link opens #about (url, title, H1, active link)', pg.evaluate('location.hash') == '#about' and 'About Us' in pg.title() and pg.locator('h1.ab-title').count() == 1 and pg.evaluate("document.body.dataset.view") == 'about')
        if vp['width'] >= 1000: check(label + ': the header link is marked active', pg.locator('#aboutHeaderLink.active').count() == 1)
        settle(pg)
        broken = pg.evaluate("[...document.images].filter(i => i.complete ? i.naturalWidth === 0 : false).map(i => i.currentSrc.slice(-60))")
        check(label + ': every picture loaded', not broken and pg.locator('.ab img').count() == 12, f'{pg.locator(".ab img").count()} pictures; broken: {broken[:3]}')
        check(label + ': no sideways scroll', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), pg.evaluate('document.documentElement.scrollWidth'))
        over = pg.evaluate("[...document.querySelectorAll('.ab *')].filter(e => e.getBoundingClientRect().right > window.innerWidth + 1).map(e => e.className.toString().slice(0, 30)).slice(0, 5)")
        check(label + ': nothing sticks out past the screen edge', not over, over)
        check(label + ': all 9 blocks are visible after scrolling (fade-in done)', pg.evaluate("[...document.querySelectorAll('.ab-reveal')].every(e => getComputedStyle(e).opacity === '1')") and pg.locator('.ab-reveal').count() == 9)
        check(label + ': no console errors', not errs, ' ; '.join(errs[:3]))
        pg.screenshot(path=f'audit/about-{shot}.png', full_page=True)
        if label.startswith('desktop'):
            pg.locator('.ab-hero .ab-btn').click(); pg.wait_for_timeout(500)
            check('hero button "Shop all meals" opens the shop', pg.evaluate('location.hash').startswith('#shop'))
            pg.goto(BASE + '#about'); pg.wait_for_selector('.ab-tile'); settle(pg)
            pg.locator('.ab-tile', has_text='Desserts').click(); pg.wait_for_timeout(600)
            check('range tile "Desserts" opens the shop filtered to Desserts', 'Desserts' in pg.evaluate('location.hash') and pg.locator('.cat-pill.active', has_text='Desserts').count() == 1, pg.evaluate('location.hash'))
            pg.goto(BASE + '#about'); pg.wait_for_selector('.ab-tile'); settle(pg)
            pg.locator('.ab-tile', has_text='Jain range').click(); pg.wait_for_timeout(700)
            check('range tile "Jain range" opens the shop with the Jain switch on', pg.locator('#shopJainFilterChip.is-on').count() == 1)
            pg.goto(BASE + '#about'); pg.wait_for_selector('.ab-cta'); settle(pg)
            pg.locator('.ab-btn-line').click(); pg.wait_for_timeout(500)
            check('closing button "Build your box" opens the builder', pg.evaluate('location.hash') == '#byob')
            pg.goto(BASE + '#home'); pg.wait_for_timeout(800)
            check('going back to Home removes the About page cleanly (no leftover)', pg.locator('.ab').count() == 0)
        pg.close()
    b.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
