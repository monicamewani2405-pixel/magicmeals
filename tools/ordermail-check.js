/* Test of the owner's order email (api/_lib/ordermail.js, called from api/magic-complete.js). Run: node tools/ordermail-check.js
   Nothing real happens: Razorpay's answer is faked and the email is built in test mode (BROCHURE_TEST_MODE=1: the message is returned, none is sent). */
'use strict';
process.env.BROCHURE_TEST_MODE = '1';
process.env.MAIL_TO = 'owner@magicmeals.test';
delete process.env.ORDER_MAIL_TO;
const assert = (n, ok, extra) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (extra ? ' | ' + extra : '')); if (!ok) process.exitCode = 1; };

let razorpayAnswer = { order_id: '#1003', order_status_url: 'https://1z10zd-y0.myshopify.com/1062/orders/abc/authenticate?key=x', customer: { name: 'Test Buyer', email: 'buyer@example.com', contact: '+919999999999' }, cod: true };
let razorpayCalls = 0;
global.fetch = async (url) => { razorpayCalls++; if (String(url).includes('/1cc/shopify/complete')) return { ok: true, status: 200, json: async () => razorpayAnswer }; throw new Error('unexpected fetch ' + url); };

const handler = require('../api/magic-complete');
function run(bodyObj, env) {
  Object.assign(process.env, env || {});
  const res = { headers: {}, statusCode: 0, body: '', setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = b || ''; } };
  const req = { method: 'POST', headers: { 'content-type': 'application/json', host: 'x.test' }, body: bodyObj, socket: { remoteAddress: '1.2.3.4' } };
  return handler(req, res).then(() => ({ res, json: res.body ? JSON.parse(res.body) : {} }));
}
const { buildMessage, cleanSummary } = require('../api/_lib/ordermail');

(async () => {
  const summary = { lines: [{ title: 'Rajma Masala', pack: 'Pack of 5', qty: 1 }, { title: 'Kanda Poha', pack: 'single pouch', qty: 1 }], total: 1680, offer: 'Free breakfast' };
  const r = await run({ paymentId: 'pay_ABCDEF1234567890', orderId: 'order_ABCDEF1234567890', summary });
  assert('the customer still gets the normal answer (order name + Shopify status page)', r.json.ok === true && r.json.orderName === '#1003' && /myshopify\.com/.test(r.json.statusUrl), JSON.stringify(r.json).slice(0, 120));

  const m = buildMessage({ orderName: '#1003', paymentId: 'pay_ABCDEF1234567890', razorpayOrderId: 'order_ABCDEF1234567890', summary, razorpay: razorpayAnswer });
  assert('goes to the owner address (MAIL_TO)', m.to === 'owner@magicmeals.test', m.to);
  assert('subject has the order number and the amount', /New order #1003/.test(m.subject) && /1,680/.test(m.subject), m.subject);
  assert('body lists the items with packs and quantities', /1 x Rajma Masala \(Pack of 5\)/.test(m.text) && /1 x Kanda Poha \(single pouch\)/.test(m.text));
  assert('body mentions the Free breakfast offer and the cart total', /Free breakfast/.test(m.text) && /₹1,680/.test(m.text));
  assert('body carries Razorpay\'s customer details when it returns them', /Test Buyer/.test(m.text) && /\+919999999999/.test(m.text) && /buyer@example\.com/.test(m.text));
  assert('body has no link from Razorpay\'s reply (status page url is left out)', !/authenticate\?key=/.test(m.text));
  assert('body links to the order in Shopify admin', /myshopify\.com\/admin\/orders\?query=%231003/.test(m.text), (m.text.match(/Open in Shopify: .*/) || [''])[0]);

  assert('ORDER_MAIL_TO overrides MAIL_TO for orders only', (process.env.ORDER_MAIL_TO = 'orders@magicmeals.test', buildMessage({ orderName: '#1' }).to === 'orders@magicmeals.test'));
  delete process.env.ORDER_MAIL_TO;

  const evil = cleanSummary({ lines: [{ title: 'Bad\r\nBcc: x@y.z', pack: 'p', qty: '2' }, { title: '', qty: 3 }, { title: 'Zero', qty: 0 }], total: '1e9' });
  assert('browser text is cleaned: no line breaks (no header tricks), empty and zero lines dropped, silly total ignored', evil.lines.length === 1 && !/[\r\n]/.test(evil.lines[0].title) && evil.total === null, JSON.stringify(evil));
  assert('a missing summary does not break the email', /Shopify order: #1004/.test(buildMessage({ orderName: '#1004', paymentId: 'pay_x', razorpayOrderId: 'order_x' }).text));

  // missing SMTP settings (real mode): the order must still succeed
  delete process.env.BROCHURE_TEST_MODE; delete process.env.SMTP_HOST;
  razorpayAnswer = { order_id: '#1005', order_status_url: 'https://1z10zd-y0.myshopify.com/x' };
  const r2 = await run({ paymentId: 'pay_ABCDEF1234567891', orderId: 'order_ABCDEF1234567891' });
  assert('no SMTP settings: the order still completes normally (email skipped, not an error)', r2.json.ok === true && r2.json.orderName === '#1005');
  // SMTP that cannot connect: still fine, and not slow
  Object.assign(process.env, { SMTP_HOST: '127.0.0.1', SMTP_PORT: '1', SMTP_USER: 'u', SMTP_PASS: 'p' });
  const t0 = Date.now(); const r3 = await run({ paymentId: 'pay_ABCDEF1234567892', orderId: 'order_ABCDEF1234567892' });
  assert('SMTP unreachable: the order still completes and the customer is not kept waiting', r3.json.ok === true && Date.now() - t0 < 10000, (Date.now() - t0) + ' ms');
})();
