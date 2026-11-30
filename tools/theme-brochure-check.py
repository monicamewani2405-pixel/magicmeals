"""The brochure in the SHOPIFY THEME: the theme's own brochure script (taken from shopify-theme.zip) runs on one address, the PDF sits on another (like cdn.shopify.com) and the
lead is posted to a third (like the Vercel service). Proves: the lead is posted as JSON to <MM_API_BASE>/api/brochure (not to the store's /contact form), and the PDF is
really SAVED as a file (a download event), not just opened in a tab. Also: a failed lead post keeps the form and starts no download.
Run: python tools/theme-brochure-check.py    (builds nothing; read shopify-theme.zip, so run tools/build-shopify-theme.py first)"""
import functools, io, json, os, threading, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
z = zipfile.ZipFile(os.path.join(ROOT, 'shopify-theme.zip'))
JS, CSS = z.read('assets/brochure__brochure.js'), z.read('assets/brochure__brochure.css')
PDF = b'%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n'
posted = []; mode = {'lead': 'ok'}

class Page(BaseHTTPRequestHandler):      # the "store"
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith('/brochure.js'): body, ct = JS, 'text/javascript'
        elif self.path.startswith('/brochure.css'): body, ct = CSS, 'text/css'
        else:
            body, ct = b'''<!doctype html><meta charset=utf-8><body><h1>store</h1><script>
              window.MM_API_BASE = 'http://127.0.0.1:8162';
              window.MMA = function (p) { return 'http://127.0.0.1:8161/' + p.replace(/\\//g, '__'); };
            </script><link rel=stylesheet href=/brochure.css><script src=/brochure.js></script>''', 'text/html'
        self.send_response(200); self.send_header('Content-Type', ct); self.end_headers(); self.wfile.write(body)
class Files(BaseHTTPRequestHandler):     # the "Shopify CDN": cross-origin, CORS open like cdn.shopify.com
    def log_message(self, *a): pass
    def do_GET(self):
        self.send_response(200); self.send_header('Content-Type', 'application/pdf'); self.send_header('Access-Control-Allow-Origin', '*'); self.end_headers(); self.wfile.write(PDF)
class Api(BaseHTTPRequestHandler):       # the "Vercel service"
    def log_message(self, *a): pass
    def _cors(self): self.send_header('Access-Control-Allow-Origin', 'http://127.0.0.1:8160'); self.send_header('Access-Control-Allow-Headers', 'Content-Type'); self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
    def do_OPTIONS(self): self.send_response(204); self._cors(); self.end_headers()
    def do_POST(self):
        n = int(self.headers.get('content-length', 0)); posted.append((self.path, self.headers.get('content-type'), json.loads(self.rfile.read(n) or b'{}')))
        code = 200 if mode['lead'] == 'ok' else 502
        self.send_response(code); self._cors(); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(json.dumps({'ok': code == 200}).encode())
for port, h in ((8160, Page), (8161, Files), (8162, Api)): threading.Thread(target=ThreadingHTTPServer(('127.0.0.1', port), h).serve_forever, daemon=True).start()

res = []
def check(n, ok, extra=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + (' | ' + str(extra) if extra else ''))
with sync_playwright() as pw:
    br = pw.chromium.launch(channel='chrome', headless=True)
    def fill(pg):
        pg.goto('http://127.0.0.1:8160/'); pg.wait_for_selector('.bro-tab'); pg.locator('.bro-tab').click(); pg.wait_for_timeout(400)
        pg.fill('#broname', 'Test Person'); pg.fill('#broemail', 'test@example.com'); pg.fill('#brophone', '9876543210')
    ctx = br.new_context(accept_downloads=True); pg = ctx.new_page(); fill(pg)
    with pg.expect_download(timeout=15000) as dl: pg.locator('.bro-dialog button[type=submit], form.bro-form button').first.click()
    d = dl.value
    check('the lead is posted as JSON to the Vercel service (/api/brochure), nothing goes to /contact', len(posted) == 1 and posted[0][0] == '/api/brochure' and 'json' in posted[0][1] and posted[0][2]['email'] == 'test@example.com' and posted[0][2]['phone'] == '9876543210', str(posted[:1]))
    path = d.path(); data = open(path, 'rb').read() if path else b''
    check('the PDF is SAVED as a file named Magic-Meals-Brochure.pdf (download event), though it lives on another address', d.suggested_filename == 'Magic-Meals-Brochure.pdf' and data.startswith(b'%PDF'), d.suggested_filename)
    check('the dialog shows the thank-you message', pg.locator('.bro-success-msg').is_visible())
    with pg.expect_download(timeout=15000) as dl2: pg.locator('.bro-again').click()
    check('"Download again" saves the file again', dl2.value.suggested_filename == 'Magic-Meals-Brochure.pdf'); ctx.close()
    # a failing lead post: the form stays and nothing downloads
    mode['lead'] = 'fail'; posted.clear(); ctx = br.new_context(accept_downloads=True); pg = ctx.new_page(); got = []; pg.on('download', lambda x: got.append(x)); fill(pg)
    pg.locator('.bro-dialog button[type=submit], form.bro-form button').first.click(); pg.wait_for_timeout(1500)
    check('lead post fails: the form stays, an error is shown and NO download starts', not got and pg.locator('.bro-status').inner_text().strip() != '' and not pg.locator('.bro-success-msg').is_visible(), pg.locator('.bro-status').inner_text()[:60])
    ctx.close(); br.close()
print('ALL PASS' if all(res) else f'{res.count(False)} FAILED of {len(res)}')
