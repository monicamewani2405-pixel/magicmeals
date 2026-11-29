"""Browser test of the site's own sign-in window inside the Shopify theme preview (shopify-theme-preview/, built by tools/build-shopify-theme.py).
Run: python tools/theme-signin-check.py [desktop|mobile]       Own static server on 127.0.0.1:8133. The sign-in service is MOCKED (no real account is touched),
with the same rules as the real one: calls must carry X-MM-Client: theme, the token comes back as "session", /me needs "Authorization: Bearer <token>".
Proves: the account icon opens the site's own window (not Shopify's /account), the Google button shows when the service says it is set up, wrong password
shows the service's message, sign-in keeps the token and opens the profile page, a reload stays signed in, Remember-me off keeps the token for the tab only,
Google sign-in works, sign-out clears everything, no cookies are used, nothing else breaks (no console errors)."""
import functools, json, os, re, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREV = os.path.join(ROOT, 'shopify-theme-preview')
class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = ThreadingHTTPServer(('127.0.0.1', 8133), functools.partial(Q, directory=PREV)); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:8133/index.html'
SVC = 'https://magicmeals-one.vercel.app'
which = sys.argv[1] if len(sys.argv) > 1 else 'desktop'
res = []
def check(name, ok, extra=''):
    res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (' | ' + str(extra) if extra else ''))

GSI = """window.google={accounts:{id:{initialize:function(o){window.__gcb=o.callback;},renderButton:function(el){el.innerHTML='<div id="fakeGoogleBtn" style="height:44px">Continue with Google</div>';}}}};"""
USER = {'firstName': 'Asha', 'lastName': 'Rao', 'email': 'asha@example.com', 'phone': '+919876543210', 'addresses': [], 'orders': []}
calls = []          # (method, path, headers) of every call to the service
CORS = {'Access-Control-Allow-Origin': 'http://127.0.0.1:8133', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-MM-Client', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Vary': 'Origin'}

def service(route):
    r = route.request; path = r.url.split('/api/auth/')[1].split('?')[0]
    if r.method == 'OPTIONS':
        return route.fulfill(status=204, headers=CORS)
    h = {k.lower(): v for k, v in r.headers.items()}
    calls.append((r.method, path, h))
    def j(status, body): route.fulfill(status=status, headers=dict(CORS, **{'Content-Type': 'application/json'}), body=json.dumps(body))
    if h.get('x-mm-client') != 'theme' or 'cookie' in h: return j(403, {'ok': False, 'message': 'blocked'})
    body = json.loads(r.post_data or '{}') if r.method == 'POST' else {}
    if path == 'config': return j(200, {'ok': True, 'googleClientId': 'test-id.apps.googleusercontent.com'})
    if path == 'login':
        if body.get('email') == 'asha@example.com' and body.get('password') == 'correct-horse': return j(200, {'ok': True, 'user': USER, 'session': 'TOKEN-PASSWORD'})
        return j(401, {'ok': False, 'message': 'Incorrect email or password.'})
    if path == 'google': return j(200, {'ok': True, 'user': USER, 'session': 'TOKEN-GOOGLE'}) if body.get('credential') == 'fake-google-credential' else j(401, {'ok': False, 'message': 'Google sign-in could not be verified. Please try again.'})
    if path == 'me': return j(200, {'ok': True, 'user': USER}) if h.get('authorization', '').startswith('Bearer TOKEN-') else j(401, {'ok': False, 'error': 'signed_out'})
    if path == 'logout': return j(200, {'ok': True})
    return j(404, {'ok': False})

with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    w, h, mob = (1440, 900, False) if which == 'desktop' else (390, 844, True)
    ctx = br.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, reduced_motion='reduce')
    errs, shopify_account = [], []
    ctx.route(re.compile(r'https://magicmeals-one\.vercel\.app/api/auth/.*'), service)
    ctx.route('https://accounts.google.com/gsi/client', lambda route: route.fulfill(status=200, content_type='application/javascript', body=GSI))
    ctx.route(re.compile(r'https?://127\.0\.0\.1:8133/account.*'), lambda route: (shopify_account.append(route.request.url), route.fulfill(status=200, body='account')))
    ctx.route(re.compile(r'https?://127\.0\.0\.1:8133/api/.*'), lambda route: route.fulfill(status=200, content_type='application/json', body='{}'))   # Storefront calls: not under test
    pg = ctx.new_page()
    pg.on('console', lambda m: errs.append(m.text[:140]) if m.type == 'error' and 'Failed to load resource' not in m.text and 'Storefront' not in m.text else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:140]))
    print(f'=== {which}')
    tok = lambda: pg.evaluate("window.localStorage.getItem('mm_session') || ''")
    stok = lambda: pg.evaluate("window.sessionStorage.getItem('mm_session') || ''")

    pg.goto(BASE + '#home'); pg.wait_for_selector('header'); pg.wait_for_timeout(1200)
    check('the theme loads the sign-in code and the service address', pg.evaluate("typeof window.MMAuth === 'object' && window.MM_API_BASE === 'https://magicmeals-one.vercel.app' && !!document.getElementById('authModalBackdrop')"))
    pg.locator('#authOpenBtn').first.click()
    pg.wait_for_selector('#authModalBackdrop.open', timeout=4000); pg.wait_for_timeout(1500)
    check('the account button opens the site\'s own sign-in window (not Shopify\'s /account page)', pg.locator('#authModalBackdrop.open').count() == 1 and not shopify_account, str(shopify_account[:1]))
    check('Google button is shown (service says it is set up)', pg.locator('#authGoogleBlock').is_visible() and pg.locator('#fakeGoogleBtn').count() == 1)
    pg.screenshot(path=os.path.join(ROOT, 'audit', f'theme-signin-{which}.png'))
    # wrong password
    pg.fill('#siEmail', 'asha@example.com'); pg.fill('#siPassword', 'wrong'); pg.locator('#signInForm .auth-submit-btn').click(); pg.wait_for_timeout(900)
    check('wrong password shows the service\'s message and keeps no token', 'Incorrect email or password' in pg.locator('#authMsg').inner_text() and tok() == '', pg.locator('#authMsg').inner_text()[:60])
    # right password, Remember me off -> tab-only token
    pg.fill('#siPassword', 'correct-horse'); pg.locator('#signInForm input[name=remember]').uncheck(); pg.locator('#signInForm .auth-submit-btn').click(); pg.wait_for_timeout(1500)
    check('signing in keeps the token (this tab only when Remember me is off) and opens the profile page', stok() == 'TOKEN-PASSWORD' and tok() == '' and pg.evaluate('location.hash') == '#profile', pg.evaluate('location.hash'))
    check('profile page shows the customer', 'asha@example.com' in pg.locator('#app').inner_text().lower() or 'Asha' in pg.locator('#app').inner_text())
    check('no cookie was sent to the service and every call said X-MM-Client: theme', all('cookie' not in c[2] and c[2].get('x-mm-client') == 'theme' for c in calls) and len(calls) >= 3, f'{len(calls)} calls')
    # sign out
    pg.locator('[data-acct="logout"]').click(); pg.wait_for_timeout(1200)
    check('sign out clears the token and leaves the profile page', tok() == '' and stok() == '' and pg.evaluate('location.hash') == '#home')
    # Remember me on -> persistent; reload stays signed in
    pg.evaluate("MMAuth.open()"); pg.wait_for_selector('#authModalBackdrop.open'); pg.fill('#siEmail', 'asha@example.com'); pg.fill('#siPassword', 'correct-horse')
    pg.locator('#signInForm .auth-submit-btn').click(); 
    try: pg.wait_for_function("window.localStorage.getItem('mm_session')", timeout=6000)
    except Exception: print('  DEBUG state:', pg.evaluate("({open: document.getElementById('authModalBackdrop').className, msg: document.getElementById('authMsg').textContent, btn: document.querySelector('#signInForm .auth-submit-btn').textContent + '/' + document.querySelector('#signInForm .auth-submit-btn').disabled, email: document.getElementById('siEmail').value, user: !!MMAuth.user(), hash: location.hash})"), calls[-3:])
    pg.wait_for_timeout(500)
    check('Remember me on keeps the token across visits', tok() == 'TOKEN-PASSWORD', f'local={tok()!r} session={stok()!r} hash={pg.evaluate("location.hash")} msg={pg.locator("#authMsg").inner_text()[:60]!r}')
    pg.goto(BASE + '#home'); pg.reload(); pg.wait_for_selector('header'); pg.wait_for_timeout(1800)
    me = [c for c in calls if c[1] == 'me' and c[2].get('authorization') == 'Bearer TOKEN-PASSWORD']
    check('after a reload the page asks the service who is signed in (Bearer token) and shows signed-in', len(me) >= 1 and pg.evaluate("document.getElementById('authOpenBtn') ? document.getElementById('authOpenBtn').classList.contains('is-signed-in') : !!MMAuth.user()"))
    pg.evaluate("MMAuth.logout()"); pg.wait_for_timeout(800)
    # Google
    pg.goto(BASE + '#home'); pg.wait_for_selector('header'); pg.wait_for_timeout(800)
    pg.evaluate("MMAuth.open()"); pg.wait_for_selector('#authModalBackdrop.open'); pg.wait_for_timeout(1200)
    pg.evaluate("window.__gcb({credential: 'fake-google-credential'})"); pg.wait_for_timeout(1500)
    check('Google sign-in signs the customer in', tok() == 'TOKEN-GOOGLE' and pg.evaluate('location.hash') == '#profile')
    pg.evaluate("MMAuth.logout()"); pg.wait_for_timeout(600)
    check('nothing went to Shopify\'s /account page', not shopify_account)
    check('no console errors', not errs, ' ; '.join(errs[:3]))
    ctx.close(); br.close()
srv.shutdown()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
