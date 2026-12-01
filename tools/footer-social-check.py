"""Footer social links: three round icon buttons (no words) that open the right pages in a new tab. Run: python tools/footer-social-check.py   (needs the dev server on 8123)
Screenshots: audit/footer-social-d.png, audit/footer-social-m.png (footer only)"""
from playwright.sync_api import sync_playwright
res = []
def check(n, ok, extra=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' | ' + str(extra) if extra else ''))
WANT = {'Facebook': 'https://www.facebook.com/profile.php?id=61577473937858', 'Instagram': 'https://www.instagram.com/magicmeals.shop', 'YouTube': 'https://www.youtube.com/@magicmealsofficial'}
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True)
    for label, vp, shot in (('desktop', {'width': 1440, 'height': 900}, 'd'), ('phone 390', {'width': 390, 'height': 844}, 'm'), ('small 320', {'width': 320, 'height': 640}, 's')):
        pg = b.new_page(viewport=vp); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto('http://localhost:8123/index.html#home', wait_until='domcontentloaded'); pg.wait_for_selector('footer', state='attached'); pg.wait_for_timeout(1200)
        links = pg.locator('.footer-social a')
        check(label + ': three icon buttons, each with an SVG icon and no visible words', links.count() == 3 and pg.locator('.footer-social svg').count() == 3 and all(t.strip() == '' for t in links.all_inner_texts()))
        got = {l.get_attribute('aria-label').replace('Magic Meals on ', ''): l.get_attribute('href') for l in links.all()}
        check(label + ': they go to the right Facebook, Instagram and YouTube pages', got == WANT, got)
        check(label + ': open in a new tab, safely', all(l.get_attribute('target') == '_blank' and 'noopener' in (l.get_attribute('rel') or '') for l in links.all()))
        pg.locator('footer').scroll_into_view_if_needed(); pg.wait_for_timeout(300)
        boxes = [l.bounding_box() for l in links.all()]
        check(label + ': round 42px buttons in a row, easy to tap', all(abs(bx['width'] - 42) < 1 and abs(bx['height'] - 42) < 1 for bx in boxes) and len({round(bx['y']) for bx in boxes}) == 1, [(round(bx['x']), round(bx['y'])) for bx in boxes])
        check(label + ': no sideways scroll', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'))
        links.nth(1).hover(); pg.wait_for_timeout(400)
        check(label + ': hover turns the button brand blue', pg.evaluate("getComputedStyle(document.querySelectorAll('.footer-social a')[1]).backgroundColor") == 'rgb(1, 115, 194)', pg.evaluate("getComputedStyle(document.querySelectorAll('.footer-social a')[1]).backgroundColor"))
        pg.mouse.move(5, 5)
        if shot in ('d', 'm'): pg.locator('footer').screenshot(path=f'audit/footer-social-{shot}.png')
        check(label + ': no console errors', not errs, errs[:2])
        pg.close()
    b.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
