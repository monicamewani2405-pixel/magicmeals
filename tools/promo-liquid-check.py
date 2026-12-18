import re, html, json, sys
from liquid import parse
sys.stdout.reconfigure(encoding='utf-8')
lay = open('shopify-theme/layout/theme.liquid', encoding='utf-8').read()
a = lay.index('{% assign mm_promo_1'); b = lay.index('</div>\n', lay.rindex('{{ mm_promo_5 | escape }}')) + 7
frag = lay[a:b]
# also include the wrapper of the bar so we can see slides in order

def render(settings):
    out = parse(frag).render({"settings": settings})
    return [(bool(re.search(r'promo-slide active', m.group(0))), html.unescape(m.group(1))) for m in re.finditer(r'<div class="promo-slide[^"]*"><span>(.*?)</span></div>', out)]
orig_html = open('index.html', encoding='utf-8').read()
orig = [(('active' in m.group(1)), html.unescape(re.sub(r'\s+', ' ', m.group(2)).strip())) for m in re.finditer(r'<div class="promo-slide([^"]*)">\s*<span>(.*?)</span>\s*</div>', orig_html, re.S)]
schema = json.load(open('shopify-theme/config/settings_schema.json', encoding='utf-8'))[1]['settings']
defaults = {s['id']: s['default'] for s in schema if 'id' in s}
ok = True
def check(n, c):
    global ok; ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
check('nothing saved in Shopify (no settings keys): same 5 messages as index.html, same order, first active', render({}) == orig)
check('schema defaults saved: identical to index.html', render(defaults) == orig)
edited = dict(defaults); edited['promo_2'] = 'Free delivery on orders above ₹599 & more <b>'
r = render(edited)
check('message 2 edited: only that one changes', [x for i, x in enumerate(r) if i != 1] == [x for i, x in enumerate(orig) if i != 1] and r[1][1] == edited['promo_2'])
check('edited text is HTML-escaped (no tag injected)', '<b>' not in parse(frag).render({"settings": edited}))
hid = dict(defaults); hid['promo_3'] = ''
r = render(hid); check('message 3 emptied: hidden, other 4 remain', len(r) == 4 and all(x[1] != orig[2][1] for x in r))
sp = dict(defaults); sp['promo_4'] = '   '
check('message of only spaces: hidden', len(render(sp)) == 4)
h1 = dict(defaults); h1['promo_1'] = ''
r = render(h1); check('message 1 hidden: 4 left (first slide gets "active" from main.js)', len(r) == 4 and not any(x[0] for x in r))
print('\nALL PASS' if ok else '\nFAILED'); sys.exit(0 if ok else 1)
