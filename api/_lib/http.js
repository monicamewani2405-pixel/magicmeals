/* api/_lib/http.js: request guard and response helpers shared by every /api/auth/* endpoint. */
'use strict';
const { waitText } = require('./ratelimit');

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

// The Shopify theme runs on the store's own address, so its calls to this service are cross-site. These addresses (and any in the
// MM_THEME_ORIGINS setting, comma separated) may call /api/auth/*. They sign in with a token in the Authorization header, never a cookie,
// so no cookie is sent cross-site and there is nothing for another site to forge.
const THEME_ORIGINS = ['https://1z10zd-y0.myshopify.com', 'https://magicmeals.shop', 'https://www.magicmeals.shop']
  .concat(String(process.env.MM_THEME_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean));

function themeOrigin(req) {
  const o = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!o || !THEME_ORIGINS.includes(o)) return null;
  try { if (new URL(o).host === host) return null; } catch (e) { return null; }      // our own site: the normal same-origin path
  return o;
}

function send(res, status, body) {
  // theme visitors get the signed token in the answer (the page keeps it and sends it back as Authorization: Bearer)
  if (res.mmTheme && res.mmSealed && body && body.ok) body = Object.assign({}, body, { session: res.mmSealed });
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');          // auth responses are never cached, by the CDN or the browser
  res.end(JSON.stringify(body));
}

// Real client IP. On Vercel the x-vercel-* / x-real-ip headers are set by the platform and cannot be spoofed by the caller.
function clientIp(req) {
  const h = req.headers;
  const v = h['x-vercel-forwarded-for'] || h['x-real-ip'] || String(h['x-forwarded-for'] || '').split(',')[0];
  return String(v || 'unknown').trim();
}

// Method + same-origin check. Returns true if the request may continue; otherwise it has already answered.
function guard(req, res, method) {
  const to = themeOrigin(req);
  if (to) {
    res.setHeader('Access-Control-Allow-Origin', to);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-MM-Client');
    res.setHeader('Access-Control-Max-Age', '600');
    if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return false; }
    res.mmTheme = true;
  }
  if (req.method !== method) { res.setHeader('Allow', method); send(res, 405, { ok: false, error: 'method', message: 'That request is not allowed.' }); return false; }
  if (method === 'POST') {
    if (to) {      // allowed store address: the JSON content type (which forces the browser's preflight) is the only check needed
      if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) { send(res, 415, { ok: false, error: 'content_type', message: 'Please reload the page and try again.' }); return false; }
      return true;
    }
    const origin = req.headers.origin;
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    let sameOrigin = true;
    if (origin) { try { sameOrigin = new URL(origin).host === host; } catch (e) { sameOrigin = false; } }
    if (!sameOrigin || req.headers['sec-fetch-site'] === 'cross-site') { send(res, 403, { ok: false, error: 'origin', message: 'This request was blocked for safety. Please reload the page and try again.' }); return false; }
    if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) { send(res, 415, { ok: false, error: 'content_type', message: 'Please reload the page and try again.' }); return false; }
  }
  return true;
}

function body(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  return b && typeof b === 'object' ? b : {};
}

function limited(res, retryAfter) {
  res.setHeader('Retry-After', String(Math.ceil(retryAfter)));
  send(res, 429, { ok: false, error: 'rate_limited', retryAfter: Math.ceil(retryAfter), message: 'Too many attempts. Try again in ' + waitText(retryAfter) + '.' });
}

// Redis down / env missing: log the reason only (never credentials) and refuse, so protection is never silently off.
// `reason` is a fixed code (which setting or service failed), never a value or secret, so a broken setup can be diagnosed.
const REASON_OK = /^(missing_session_secret|missing_google_secret|redis_not_configured|redis_http_\d{3}|redis_cmd:[A-Za-z0-9 _-]{0,40}|shopify_not_configured|shopify_http_\d{3}|shopify_graphql)$/;
function reasonOf(e) {
  const m = (e && e.message) || '';
  if (REASON_OK.test(m)) return m;
  if (e && e.name === 'AbortError') return 'timeout';
  return 'unknown_' + String((e && e.name) || 'Error').replace(/[^A-Za-z]/g, '').slice(0, 20);
}
function unavailable(res, e) {
  console.error('auth unavailable:', e && e.message);
  send(res, 503, { ok: false, error: 'unavailable', reason: reasonOf(e), message: 'Sign-in is temporarily unavailable. Please try again in a few minutes.' });
}

const cleanEmail = v => (typeof v === 'string' ? v.trim().toLowerCase() : '');
const validEmail = e => e.length <= 254 && EMAIL_RE.test(e);
const validPassword = p => typeof p === 'string' && p.length >= 8 && p.length <= 40;   // Shopify accepts 5 to 40 characters
const cleanName = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max || 60) : '');

module.exports = { send, clientIp, guard, body, limited, unavailable, cleanEmail, validEmail, validPassword, cleanName };
