"""home-sections-check.py: the homepage order and the Travel Kits page.
Run: python tools/home-sections-check.py [base-url]      default http://localhost:8123/index.html     Shots: audit/home-sections/
Checks: sections come in the client's order (animation, freeze-drying, best sellers, categories, most loved, why different, travel kits, then the reviews);
best sellers and most loved show 4 dishes each (and no dish twice); every category tile opens the shop on that category; the Travel Kits banner opens
#travel-kits which lists every combo (Jain ones included); no sideways scroll at phone width; the animation (hero + How It Works) still mounts; no console errors."""
import os, sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8123/index.html'
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, 'audit', 'home-sections'); os.makedirs(OUT, exist_ok=True)
res = []
def check(n, ok, extra=''):
    res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + ((' | ' + str(extra)) if extra else ''))
errs = []
with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    for mode, vp in (('desktop', {'width': 1440, 'height': 900}), ('phone', {'width': 390, 'height': 844})):
        ctx = br.new_context(viewport=vp, device_scale_factor=1); pg = ctx.new_page()
        ctx.add_init_script("""try { localStorage.setItem('mm_consent', JSON.stringify({v: 'granted', t: Date.now()})); sessionStorage.setItem('mm_free_popup', JSON.stringify({t0: Date.now(), shown: 3})); } catch (e) {}""")   # the cookie notice and the 20 s offer pop-up must not cover the buttons these long tests click
        pg.on('console', lambda m: errs.append(m.text[:120]) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:120]))
        pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(5500)
        order = pg.evaluate("""() => [...document.querySelectorAll('#app > *, #app #homepageSheet > *')].map(e => e.id || e.className.split(' ')[0]).filter(Boolean)""")
        want = ['hero-slot', 'hiw-slot', 'freeze-drying', 'best-sellers', 'categories', 'most-loved', 'why-different', 'travel-kits-banner', 'customers-loved-section', 'testimonials-section']
        idx = [order.index(w) if w in order else -1 for w in want]
        check(f'{mode}: homepage sections are in the client order', all(i >= 0 for i in idx) and idx == sorted(idx), order)
        n = pg.evaluate("""() => ({best: document.querySelectorAll('#best-sellers .product-card').length, loved: document.querySelectorAll('#most-loved .product-card').length,
          dup: (() => { const a = [...document.querySelectorAll('#best-sellers .product-card, #most-loved .product-card')].map(e => e.dataset.p); return a.length - new Set(a).size; })(),
          tiles: [...document.querySelectorAll('.col-item')].map(e => e.dataset.cat), fd: document.querySelectorAll('.fd-fact').length,
          scene: !!document.querySelector('.v-scene, .v-hiw'), hero: !!document.querySelector('#hero-slot *')})""")
        check(f'{mode}: Best Sellers 4, Most Loved 4, no dish twice', n['best'] == 4 and n['loved'] == 4 and n['dup'] == 0, n)
        check(f'{mode}: 8 collection circles, 3 freeze-drying facts', len(n['tiles']) == 8 and n['fd'] == 3, n['tiles'])
        check(f'{mode}: the animation (hero + How It Works) is still there', n['scene'] and n['hero'])
        hd = pg.evaluate("(() => { const l = s => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().left) : null; }; return {best: l('#best-sellers .section-title'), cats: l('#categories .section-title'), fd: l('#freeze-drying .section-title'), loved: l('#most-loved .section-title')}; })()")
        check(f'{mode}: the Shop by Category and Freeze-Drying headings sit on the left like the other headings', hd['cats'] == hd['best'] == hd['loved'] == hd['fd'], hd)
        end = pg.evaluate("(() => ['.customers-loved-section', '#testimonials-section'].map(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.height), document.querySelectorAll(s + ' .reel-card, ' + s + ' .review-card').length]; }))()")
        check(f'{mode}: the video reviews and Loved by Travelers & Students are still at the end', all(x and x[0] > 150 and x[1] >= 4 for x in end), end)
        rl = pg.evaluate("[...document.querySelectorAll('#youtubeReelsContainer .reel-card')].map(e => e.dataset.videoId)")
        check(f'{mode}: the 5 YouTube Shorts are on the homepage in the given order', rl == ['VyuJlucHe5k', 'ESMJCciL9Rk', 'D8cyKsu4w84', 'hveTAhjX3zk', '248l3FWQ5ls'], rl)
        pg.evaluate("document.querySelector('#youtubeReelsContainer .reel-card').scrollIntoView({block: 'center'})"); pg.wait_for_timeout(500)
        pg.evaluate("document.querySelector('#youtubeReelsContainer .reel-card').click()"); pg.wait_for_timeout(900)
        md = pg.evaluate("({open: document.getElementById('videoModalBackdrop').classList.contains('open'), src: document.getElementById('videoModalIframe').src})")
        check(f'{mode}: a video card opens the pop-up player with that Short', md['open'] and 'VyuJlucHe5k' in md['src'], md)
        pg.evaluate("document.getElementById('videoModalCloseBtn').click()"); pg.wait_for_timeout(400)
        tk = pg.evaluate("({buttons: document.querySelectorAll('#travel-kits-banner .hs-btn, #travel-kits-banner button, #travel-kits-banner li').length, grid: document.querySelectorAll('#travel-kits-banner .product-card').length})")
        check(f'{mode}: Travel Kits shows one button and no combo list', tk['buttons'] == 1 and tk['grid'] == 0, tk)
        sw = pg.evaluate('[document.documentElement.scrollWidth, innerWidth]')
        check(f'{mode}: no sideways scroll on the homepage', sw[0] <= sw[1] + 1, sw)
        for sec, nm in (('freeze-drying', 'fd'), ('categories', 'cats'), ('why-different', 'why'), ('travel-kits-banner', 'tk'), ('most-loved', 'loved')):
            pg.evaluate(f"document.getElementById('{sec}').scrollIntoView({{block: 'start'}})"); pg.wait_for_timeout(700)
            pg.screenshot(path=os.path.join(OUT, f'{mode}-{nm}.png'))
        if mode == 'desktop':
            for cat in ('Rice', 'Combos', 'All'):
                pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(2500)
                pg.evaluate(f"document.querySelector('.col-item[data-cat=\"{cat}\"]').click()"); pg.wait_for_timeout(1500)
                r = pg.evaluate("({hash: location.hash, active: (document.querySelector('.cat-pill.active') || {}).dataset ? document.querySelector('.cat-pill.active').dataset.cat : null, cards: document.querySelectorAll('.product-card').length})")
                check(f'tile {cat} opens the shop on that category', cat in r['hash'] or cat == 'All', r)
                check(f'tile {cat}: the category pill is active and it lists dishes', r['active'] == cat and r['cards'] > 0, r)
        pg.goto(BASE + '#home', wait_until='domcontentloaded'); pg.wait_for_timeout(2500)
        pg.evaluate("document.querySelector('.tk-banner').click()"); pg.wait_for_timeout(1500)
        t = pg.evaluate("({hash: location.hash, title: document.title, h1: (document.querySelector('.tkp h1') || {}).textContent, cards: document.querySelectorAll('.tkp .product-card').length, groups: [...document.querySelectorAll('.tkp .section-title')].map(e => e.textContent), jainBadges: document.querySelectorAll('.tkp .badge-jain').length, sw: [document.documentElement.scrollWidth, innerWidth]})")
        check(f'{mode}: the banner opens the separate Travel Kits page with every combo', t['hash'] == '#travel-kits' and t['h1'] == 'Travel Kits' and t['cards'] == 40 and t['jainBadges'] == 15 and len(t['groups']) == 2 and t['sw'][0] <= t['sw'][1] + 1, t)
        pg.screenshot(path=os.path.join(OUT, f'{mode}-travel-page.png'))
        pg.goto(BASE + '#travel-kits', wait_until='domcontentloaded'); pg.wait_for_timeout(2000)
        check(f'{mode}: #travel-kits opens directly', pg.evaluate("document.querySelectorAll('.tkp .product-card').length") == 40)
        ctx.close()
    check('no console errors', not errs, errs[:3])
    br.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
