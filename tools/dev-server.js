/* Local server for the whole site: static files + the /api functions (what Vercel does), so the direct Razorpay checkout, sign-in etc. can be tried on localhost.
   Run: node tools/dev-server.js [port]      default http://localhost:8123
   Only /api/magic-order and /api/magic-complete (no secrets: Razorpay public key) work without settings. The sign-in functions (/api/auth/*) need the
   Vercel settings (SESSION_SECRET, Redis, Shopify admin): they are loaded from .env.local when that file exists (it is read by this process only, never printed). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), url = require('url');
const ROOT = path.join(__dirname, '..');
const PORT = Number(process.argv[2]) || 8123;
try {
  fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').split(/\r?\n/).forEach(l => {
    const m = /^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/.exec(l);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  });
} catch (e) { /* no .env.local: fine */ }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.csv': 'text/csv' };

http.createServer((req, res) => {
  const u = url.parse(req.url, true);
  let p = decodeURIComponent(u.pathname);
  if (p.startsWith('/api/')) {
    const file = path.join(ROOT, p.replace(/\/+$/, '') + '.js');
    if (!file.startsWith(path.join(ROOT, 'api')) || !fs.existsSync(file) || p.includes('/_lib/')) { res.statusCode = 404; return res.end('no such function'); }
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      req.query = u.query;
      try { req.body = raw ? JSON.parse(raw) : undefined; } catch (e) { req.body = raw; }
      Promise.resolve().then(() => require(file)(req, res)).catch(e => { console.error('function error:', e && e.message); if (!res.headersSent) { res.statusCode = 500; res.end('error'); } });
    });
    return;
  }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store');
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log('Magic Meals on http://localhost:' + PORT + '/index.html  (site + /api functions)'));
