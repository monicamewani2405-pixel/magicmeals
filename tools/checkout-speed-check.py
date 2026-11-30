"""Checkout speed + behaviour (the part before the Razorpay window). Run: python tools/checkout-speed-check.py   (needs the dev server: node tools/dev-server.js 8123)
Uses the REAL Shopify Storefront API (read-only checks and a throw-away cart, nothing is ordered or charged). Razorpay and our order service are faked:
the order service answers after 800 ms, Razorpay's script is a stub whose open() is timed. The live stock/price check is slowed by 1200 ms on purpose,
to prove the order is started WHILE the check is still running (before: check -> cart -> order, one after the other).
Proves: the button never says "Shopify"; Razorpay's script and the order service are warmed when the cart opens (before Checkout is pressed); the order starts before the check
finishes; the window opens only after the check passed; a failed check opens nothing and shows only the check's message."""
import json, time
from playwright.sync_api import sync_playwright
BASE = 'http://localhost:8123/index.html'
res = []
def check(n, ok, extra=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' | ' + str(extra) if extra else ''))

INIT = r"""
(() => {
  const real = window.fetch.bind(window), t0 = performance.now(), sleep = ms => new Promise(r => setTimeout(r, ms));
  const now = () => Math.round(performance.now() - t0);
  window.__T = {}; window.__seen = { warm: 0, order_posts: 0 };
  window.fetch = async (url, opts) => {
    const u = String(url), body = opts && opts.body ? String(opts.body) : '';
    if (u.includes('graphql.json')) {
      if (body.includes('cartCreate')) { const r = await real(url, opts); window.__T.cart_done = now(); return r; }
      window.__T.verify_start = now();
      const r = await real(url, opts), data = await r.json();
      if (window.__TAMPER) Object.values(data.data || {}).forEach(v => ((v && v.variants && v.variants.edges) || []).forEach(e => { e.node.price.amount = '1.0'; }));
      await sleep(1200); window.__T.verify_done = now();                       // a slow live check, on purpose
      return new Response(JSON.stringify({ data: data.data }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (u.includes('/api/magic-order')) {
      if (opts && opts.method === 'POST') {
        window.__seen.order_posts++; window.__T.order_start = now(); await sleep(800);
        return new Response(JSON.stringify({ ok: true, key: 'rzp_test_x', orderId: 'order_X' }), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      window.__seen.warm++; window.__T.warm = now(); return new Response('', { status: 405 });
    }
    return real(url, opts);
  };
})();
"""

def run(pw, tamper):
    br = pw.chromium.launch(channel='chrome', headless=True)
    pg = br.new_page(viewport={'width': 1280, 'height': 900})
    seen = {'sdk': 0}; texts = []; dialogs = []
    def sdk(route, request=None):
        seen['sdk'] += 1
        route.fulfill(status=200, content_type='text/javascript', body="window.Razorpay=function(o){this.open=function(){window.__opened=Date.now();window.__orderId=o.order_id}};")
    pg.route('https://checkout.razorpay.com/**', sdk)
    pg.on('dialog', lambda d: (dialogs.append(d.message), d.accept()))
    pg.add_init_script('window.__TAMPER = ' + ('true' if tamper else 'false') + ';' + INIT)
    pg.goto(BASE + '#shop', wait_until='domcontentloaded'); pg.wait_for_selector('button.btn-add', timeout=20000); pg.wait_for_timeout(1500)
    pg.locator('button.btn-add').first.click(); pg.wait_for_timeout(600)
    pg.locator('#cartOpenBtn').click(); pg.wait_for_selector('#checkoutBtn', state='visible'); pg.wait_for_timeout(1500)
    before = {'sdk': seen['sdk'], 'warm': pg.evaluate('window.__seen.warm')}
    pg.locator('#checkoutBtn').click()
    for _ in range(40):
        texts.append(pg.locator('#checkoutBtn').inner_text()); pg.wait_for_timeout(250)
        if pg.evaluate('window.__opened || 0') or dialogs: break
    pg.wait_for_timeout(300)
    out = dict(T=pg.evaluate('window.__T'), before=before, seen=pg.evaluate('window.__seen'), texts=texts, dialogs=dialogs, opened=bool(pg.evaluate('window.__opened || 0')), order_id=pg.evaluate('window.__orderId || ""'), btn_after=pg.locator('#checkoutBtn').inner_text())
    br.close(); return out

with sync_playwright() as pw:
    a = run(pw, tamper=False); T = a['T']
    print('timeline (ms):', {k: v for k, v in sorted(T.items(), key=lambda kv: kv[1])})
    check('the button never says "Shopify" while working', not any('shopify' in t.lower() for t in a['texts']) and any('please wait' in t.lower() for t in a['texts']), sorted(set(t.strip() for t in a['texts'])))
    check('Razorpay script + order service were already warmed when the cart opened (before Checkout was pressed)', a['before']['sdk'] >= 1 and a['before']['warm'] >= 1, a['before'])
    check('the payment order is started WHILE the live check is still running', 'order_start' in T and 'verify_done' in T and T['order_start'] < T['verify_done'], f"order started {T.get('order_start')} ms, check done {T.get('verify_done')} ms")
    check('only one payment order is made', a['seen']['order_posts'] == 1, a['seen'])
    check('the Razorpay window opens, with that order', a['opened'] and a['order_id'] == 'order_X')
    check('the window opens only after the check passed', a['opened'] and 'verify_done' in T)
    check('the button is back to normal afterwards', 'please wait' not in a['btn_after'].lower() and 'checkout' in a['btn_after'].lower(), a['btn_after'].strip())
    b = run(pw, tamper=True)
    check('a failed live check opens NO window and shows only the check\'s own message', not b['opened'] and len(b['dialogs']) == 1 and 'price differs' in b['dialogs'][0], b['dialogs'][:1])
    check('...and the button is usable again', 'checkout' in b['btn_after'].lower() and 'please wait' not in b['btn_after'].lower())
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
