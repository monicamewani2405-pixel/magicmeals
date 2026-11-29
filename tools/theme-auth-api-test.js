/* Offline test of the sign-in service's rules for the Shopify theme (api/_lib/http.js + session.js). No network, no Shopify, no secrets:
   a throw-away SESSION_SECRET is made here.   Run: node tools/theme-auth-api-test.js
   Proves: the store's address may call (CORS answers + preflight), other addresses may not, the signed token comes back in the answer only
   for the theme, "Authorization: Bearer" signs the visitor in, a forged / cut-off / expired token does not, our own site still works as before. */
'use strict';
process.env.SESSION_SECRET = 'x'.repeat(40) + 'throwaway-test-secret';
const path = require('path');
const H = require(path.join(__dirname, '..', 'api', '_lib', 'http.js'));
const S = require(path.join(__dirname, '..', 'api', '_lib', 'session.js'));

let bad = 0;
const check = (name, ok, extra) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' | ' + extra : '')); };
function fakeRes() {
  const r = { headers: {}, statusCode: 200, ended: false, body: '' };
  r.setHeader = (k, v) => { r.headers[k.toLowerCase()] = v; };
  r.end = b => { r.ended = true; r.body = b || ''; };
  return r;
}
const req = (method, headers) => ({ method, headers: Object.assign({ host: 'magicmeals-one.vercel.app' }, headers || {}) });
const STORE = 'https://1z10zd-y0.myshopify.com';

// 1. preflight from the store
let rs = fakeRes(), go = H.guard(req('OPTIONS', { origin: STORE, 'access-control-request-method': 'POST' }), rs, 'POST');
check('preflight from the store answers 204 with the right headers', !go && rs.statusCode === 204 && rs.headers['access-control-allow-origin'] === STORE && /Authorization/.test(rs.headers['access-control-allow-headers']) && !rs.headers['access-control-allow-credentials']);
// 2. preflight from a stranger
rs = fakeRes(); go = H.guard(req('OPTIONS', { origin: 'https://evil.example' }), rs, 'POST');
check('preflight from another site is refused and gets no CORS headers', !go && rs.statusCode === 405 && !rs.headers['access-control-allow-origin']);
// 3. POST from the store (cross-site) is allowed
rs = fakeRes(); go = H.guard(req('POST', { origin: STORE, 'sec-fetch-site': 'cross-site', 'content-type': 'application/json' }), rs, 'POST');
check('POST from the store is allowed and marked as theme', go && rs.mmTheme === true && rs.headers['access-control-allow-origin'] === STORE);
// 4. POST from a stranger stays blocked (as before)
rs = fakeRes(); go = H.guard(req('POST', { origin: 'https://evil.example', 'sec-fetch-site': 'cross-site', 'content-type': 'application/json' }), rs, 'POST');
check('POST from another site is blocked (403)', !go && rs.statusCode === 403 && !rs.headers['access-control-allow-origin']);
// 5. POST from the store without a JSON content type
rs = fakeRes(); go = H.guard(req('POST', { origin: STORE, 'content-type': 'text/plain' }), rs, 'POST');
check('POST from the store without JSON is refused (415)', !go && rs.statusCode === 415);
// 6. our own site is unchanged
rs = fakeRes(); go = H.guard(req('POST', { origin: 'https://magicmeals-one.vercel.app', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json' }), rs, 'POST');
check('our own site still passes the old same-origin check and is not marked theme', go && !rs.mmTheme && !rs.headers['access-control-allow-origin']);
rs = fakeRes(); go = H.guard(req('GET', { origin: STORE }), rs, 'GET');
check('GET from the store is allowed with CORS', go && rs.headers['access-control-allow-origin'] === STORE);

// 7. the token: sealed in setSession, returned only to the theme
const shopifyToken = 'shcat_' + 'a'.repeat(32), exp = new Date(Date.now() + 5 * 864e5).toISOString();
let themeRes = fakeRes(); themeRes.mmTheme = true;
S.setSession(themeRes, shopifyToken, exp, true);
H.send(themeRes, 200, { ok: true, user: { email: 'a@b.co' } });
const themeBody = JSON.parse(themeRes.body);
check('the theme gets the signed token in the answer', typeof themeBody.session === 'string' && themeBody.session.length > 60, 'len ' + (themeBody.session || '').length);
check('the token does not contain the Shopify token in plain text', !themeBody.session.includes('shcat_') && !Buffer.from(themeBody.session, 'base64url').toString('latin1').includes('shcat_'));
let siteRes = fakeRes(); S.setSession(siteRes, shopifyToken, exp, true); H.send(siteRes, 200, { ok: true });
check('our own site never gets the token in the answer (cookie only)', !('session' in JSON.parse(siteRes.body)) && /HttpOnly/.test(siteRes.headers['set-cookie'][0]));
let failRes = fakeRes(); failRes.mmTheme = true; S.setSession(failRes, shopifyToken, exp, true); H.send(failRes, 401, { ok: false });
check('a failed answer carries no token', !('session' in JSON.parse(failRes.body)));

// 8. Authorization: Bearer
const bearer = v => ({ headers: { authorization: 'Bearer ' + v } });
const ok1 = S.readSession(bearer(themeBody.session));
check('Bearer with the issued token signs the visitor in', ok1 && ok1.token === shopifyToken);
const flip = themeBody.session.slice(0, -3) + (themeBody.session.slice(-3) === 'AAA' ? 'BBB' : 'AAA');
check('an edited token is refused', S.readSession(bearer(flip)) === null);
check('a cut-off token is refused', S.readSession(bearer(themeBody.session.slice(0, 40))) === null);
check('garbage is refused', S.readSession(bearer('not a token!!')) === null && S.readSession({ headers: {} }) === null);
const old = fakeRes(); S.setSession(old, shopifyToken, new Date(Date.now() - 1000).toISOString(), true);
// (an already-expired Shopify token is held for at least 60 s by setSession, so force a real expiry with seal())
const expired = S.seal({ t: shopifyToken, e: Date.now() - 1000 });
check('an expired token is refused', S.readSession(bearer(expired)) === null);
const cookieReq = { headers: { cookie: '__Host-mm_session=' + themeBody.session } };
check('the cookie path still works', S.readSession(cookieReq) && S.readSession(cookieReq).token === shopifyToken);

console.log(bad ? bad + ' FAILED' : 'ALL PASS');
process.exit(bad ? 1 : 0);
