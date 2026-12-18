"""Checks shopify-content.js (product descriptions editable from Shopify).
  1. Nothing changes by default: for EVERY product the Description section is identical with the script OFF and ON (real Shopify answers).
  2. An edit in Shopify shows up: only that product changes; formatting kept; scripts / pictures / links stripped; Ingredients stay below it.
  3. A blank description, a Shopify error and an offline Shopify leave the site's own text.
Run:  python tools/content-check.py [base-url]   (default: the index.html next to this repo, opened as a file)
"""
import json, os, re, sys, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = sys.argv[1] if len(sys.argv) > 1 else (ROOT / 'index.html').as_uri()
main = (ROOT / 'main.js').read_text(encoding='utf-8')
IDS = sorted(set(re.findall(r"^\s+id: '([a-z0-9-]+)'", main, re.M)))
if os.environ.get('QUICK'): IDS = sorted(set(IDS[::6]) | {'rajma-masala', 'dal-makhani', 'jain-upma'})
bad = []
QUICK = bool(os.environ.get('QUICK'))      # QUICK=1: part 1 on every 6th product only (the full run takes about 10 minutes)


def check(name, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + name + (('  ' + str(extra)) if extra and not ok else ''))
    if not ok:
        bad.append(name)


def grab(pg, pid, wait=900):
    pg.evaluate("id => { location.hash = 'p-' + id; }", pid)
    try:
        pg.wait_for_selector('.pdp-view', timeout=4000)
    except Exception:
        return 'NO-PAGE'
    pg.wait_for_timeout(wait)
    return pg.evaluate("() => { const b = document.querySelector('.pdp-longdesc-body'); return b ? b.innerHTML : null; }")


def fresh(b, block_script=False, handler=None):
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    ctx.add_init_script("try{localStorage.setItem('mm_consent',JSON.stringify({v:'declined',t:Date.now()}));sessionStorage.setItem('mm_free_popup',JSON.stringify({t0:Date.now(),shown:3}))}catch(e){}")
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if block_script:
        pg.route('**/shopify-content.js*', lambda r: r.abort())
    if handler:
        pg.route('**/graphql.json', handler)
    pg.goto(URL + '#home')
    pg.wait_for_timeout(2500)
    return ctx, pg, errs


with sync_playwright() as p:
    b = p.chromium.launch()

    # ---- 1. default: identical for every product
    ctx, pg, _ = fresh(b, block_script=True)
    off = {i: grab(pg, i) for i in IDS}
    ctx.close()
    ctx, pg, errs = fresh(b)
    on = {i: grab(pg, i) for i in IDS}
    live = pg.evaluate("document.querySelectorAll('[data-live]').length")
    ctx.close()
    nopage = [i for i in IDS if off[i] == 'NO-PAGE' or on[i] == 'NO-PAGE']
    print('   product pages opened:', len(IDS) - len(nopage), 'of', len(IDS), '| ids with no product page (hidden / not products):', nopage[:12])
    IDS = [i for i in IDS if i not in nopage]
    diff = [i for i in IDS if off[i] != on[i]]
    # a product may differ ONLY when it was really edited in Shopify (shown with data-live="shopify"); every other product must be identical
    ctx, pg, _ = fresh(b)
    unexplained = []
    for i in diff:
        grab(pg, i, 1500)
        if pg.evaluate("() => (document.querySelector('[data-pdp-desc]') || {getAttribute: () => ''}).getAttribute('data-live')") != 'shopify':
            unexplained.append(i)
    ctx.close()
    print('   products edited in Shopify and shown from there:', [i for i in diff if i not in unexplained])
    check(f'1. all {len(IDS)} products: Description identical with the script off and on (except real Shopify edits)', not unexplained, unexplained[:10])
    check('1. page shows a Description for most products', sum(1 for v in on.values() if v) >= len(IDS) - 5, sum(1 for v in on.values() if v))
    check('1. no script errors', not errs, errs[:3])

    # ---- 2. an edit in Shopify
    EDIT = ('<h2>About this dish</h2><p>Brand <strong>new</strong> text with <em>style</em>.</p><ul><li>One</li><li>Two</li></ul>'
            '<script>window.__x=1</script><img src="x" onerror="window.__y=1"><p><a href="javascript:window.__z=1">a link</a></p>'
            '<div onclick="window.__w=1">plain <span style="color:red">words</span></div>')

    def edit_handler(route):
        body = route.request.post_data or ''
        if 'descriptionHtml' in body and '"h":"rajma-masala"' in body.replace(' ', ''):
            route.fulfill(status=200, content_type='application/json', body=json.dumps({'data': {'product': {'descriptionHtml': EDIT}}}))
        else:
            route.continue_()

    ctx, pg, errs = fresh(b, handler=edit_handler)
    r = grab(pg, 'rajma-masala', 1500)
    check('2. edited product shows the Shopify text', r and 'Brand <strong>new</strong> text' in r, (r or '')[:200])
    check('2. headings, bullets and bold are kept', r and '<h3>About this dish</h3>' in r and '<li>One</li>' in r and '<em>style</em>' in r)
    check('2. script, picture, link and attributes are removed', r and not re.search(r'<script|<img|onerror|onclick|javascript:|style=|<a ', r))
    check('2. their words survive, nothing executed', r and 'a link' in r and 'plain words' in r and pg.evaluate("window.__x||window.__y||window.__z||window.__w") in (None, False, 0))
    check('2. the old Description is gone', r and 'Magic Meals Rajma Masala brings you' not in r)
    check('2. Ingredients still shown below', r and 'Ingredients' in r and r.index('Ingredients') > r.index('Brand'))
    other = grab(pg, 'dal-makhani', 1200)
    check('2. another product is untouched', other == on['dal-makhani'])
    back = grab(pg, 'rajma-masala', 600)
    check('2. edited text survives going back to the product', back and 'Brand <strong>new</strong> text' in back)
    check('2. no script errors', not errs, errs[:3])
    ctx.close()

    # ---- 2b. an edit that still carries the old store's cooking steps: they must not appear (the site is water-first), the rest stays
    PREP = ('<p>Intro edited in Shopify.</p><h3>Preparation Instructions</h3><ol><li>Empty contents into a bowl.</li><li>Remove oxygen absorber.</li>'
            '<li>Add 190 ml hot water.</li><li>Stir and cover for 5 minutes.</li></ol><p>&nbsp;</p>')

    def prep_handler(route):
        if 'descriptionHtml' in (route.request.post_data or '') and '"h":"jain-upma"' in (route.request.post_data or '').replace(' ', ''):
            route.fulfill(status=200, content_type='application/json', body=json.dumps({'data': {'product': {'descriptionHtml': PREP}}}))
        else:
            route.continue_()
    ctx, pg, errs = fresh(b, handler=prep_handler)
    r = grab(pg, 'jain-upma', 1500)
    check('2b. edited text shows', r and 'Intro edited in Shopify.' in r, (r or '')[:150])
    check('2b. old cooking steps are not shown', r and 'Empty contents' not in r and 'oxygen absorber' not in r)
    check('2b. water line is water-first and says boiling', r and 'Water to add' in r and '190 ml boiling water' in r, (r or '')[:300])
    ctx.close()

    # ---- 2c. an edit that brings its own Ingredients part: shown once (the site's own list is hidden); without that heading the site's list stays
    ING_EDIT = '<p>Intro.</p><h3>Ingredients</h3><p>Rice, salt &amp; <strong>spice</strong></p>'

    def ing_handler(route):
        pd = (route.request.post_data or '').replace(' ', '')
        if 'descriptionHtml' in pd and '"h":"rajma-masala"' in pd:
            route.fulfill(status=200, content_type='application/json', body=json.dumps({'data': {'product': {'descriptionHtml': ING_EDIT}}}))
        else:
            route.continue_()
    ctx, pg, errs = fresh(b, handler=ing_handler)
    VIS = "() => { const b = document.querySelector('.pdp-longdesc-body'); return b ? b.innerText : ''; }"      # what a visitor can read
    grab(pg, 'rajma-masala', 1500)
    r = pg.evaluate(VIS)
    check('2c. edited Ingredients show', 'Rice, salt & spice' in r, r[-200:])
    check('2c. the heading appears once', len(re.findall(r'Ingredients', r)) == 1, r[-300:])
    check('2c. the site list is not shown as well', 'Kidney beans' not in r)
    grab(pg, 'rajma-masala', 800)
    again = pg.evaluate(VIS)
    check('2c. still once after leaving and coming back', len(re.findall(r'Ingredients', again)) == 1 and 'Kidney beans' not in again)
    ctx.close()

    # ---- 3. blank, error, offline
    for label, answer in (('blank description', lambda: dict(status=200, content_type='application/json', body=json.dumps({'data': {'product': {'descriptionHtml': ''}}}))),
                          ('only a picture left', lambda: dict(status=200, content_type='application/json', body=json.dumps({'data': {'product': {'descriptionHtml': '<img src=x>'}}}))),
                          ('Shopify error', lambda: dict(status=200, content_type='application/json', body=json.dumps({'errors': [{'message': 'boom'}]}))),
                          ('HTTP 500', lambda: dict(status=500, body='no'))):
        def make(answer):
            def h(route):
                if 'descriptionHtml' in (route.request.post_data or ''):
                    route.fulfill(**answer())
                else:
                    route.continue_()
            return h
        h = make(answer)
        ctx, pg, errs = fresh(b, handler=h)
        r = grab(pg, 'rajma-masala', 1500)
        check(f'3. {label}: the site keeps its own text', r == on['rajma-masala'], (r or '')[:120])
        check(f'3. {label}: no script errors', not errs, errs[:2])
        ctx.close()
    ctx, pg, errs = fresh(b)
    pg.route('**/graphql.json', lambda r: r.abort())
    r = grab(pg, 'rajma-masala', 1200)
    check('3. offline: the site keeps its own text', r == on['rajma-masala'])
    ctx.close()
    b.close()

print('\nALL PASS' if not bad else '\nFAILED: ' + ', '.join(bad))
sys.exit(1 if bad else 0)
