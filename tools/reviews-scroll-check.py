"""Home page "Loved by Travelers & Students": every review can be reached. Run: python tools/reviews-scroll-check.py   (needs the dev server: node tools/dev-server.js 8123)
Checks at desktop and phone width: the row really overflows (more reviews than fit), it shows a scroll bar (not hidden), the Next / Previous arrows move it, and the LAST review can be scrolled fully into view."""
from playwright.sync_api import sync_playwright
res = []
def check(n, ok, extra=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' | ' + str(extra) if extra else ''))
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True)
    for label, vp in (('desktop 1440', {'width': 1440, 'height': 900}), ('phone 390', {'width': 390, 'height': 844})):
        pg = b.new_page(viewport=vp)
        pg.goto('http://localhost:8123/index.html#home', wait_until='domcontentloaded'); pg.wait_for_selector('.reviews-scroll', state='attached', timeout=20000)
        pg.locator('#testimonials-section').scroll_into_view_if_needed(); pg.wait_for_timeout(600)
        info = pg.evaluate('''() => { const r = document.querySelector('.reviews-scroll'); const cs = getComputedStyle(r); return { sw: r.scrollWidth, cw: r.clientWidth, cards: r.querySelectorAll('.review-card').length, sbw: cs.scrollbarWidth, thumbBar: r.offsetHeight - r.clientHeight }; }''')
        check(label + ': there are more reviews than fit (row overflows)', info['sw'] > info['cw'] + 5, info)
        check(label + ': the scroll bar is visible (not hidden)', info['sbw'] != 'none' and info['thumbBar'] >= 0)
        pg.screenshot(path=f'audit/reviews-bar-{label.split()[0]}.png', clip=pg.locator('#testimonials-section').bounding_box())
        x0 = pg.evaluate("document.querySelector('.reviews-scroll').scrollLeft")
        pg.locator('[data-reviews-nav="1"]').click(); pg.wait_for_timeout(900)
        x1 = pg.evaluate("document.querySelector('.reviews-scroll').scrollLeft")
        check(label + ': Next arrow scrolls the row', x1 > x0, f'{x0} -> {x1}')
        pg.locator('[data-reviews-nav="-1"]').click(); pg.wait_for_timeout(900)
        x2 = pg.evaluate("document.querySelector('.reviews-scroll').scrollLeft")
        check(label + ': Previous arrow scrolls back', x2 < x1, f'{x1} -> {x2}')
        for _ in range(8):
            pg.locator('[data-reviews-nav="1"]').click(); pg.wait_for_timeout(450)
        last = pg.evaluate('''() => { const r = document.querySelector('.reviews-scroll'), c = [...r.querySelectorAll('.review-card')].pop(), a = r.getBoundingClientRect(), b = c.getBoundingClientRect(); return b.right <= a.right + 2 && b.left >= a.left - 2; }''')
        check(label + ': the last review ends up fully in view', last)
        check(label + ': page itself does not scroll sideways', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        pg.close()
    b.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
