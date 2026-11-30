/* Test of the order emails (api/_lib/ordermail.js, called from api/magic-complete.js): the owner's copy AND the customer's confirmation.
   Run: node tools/ordermail-check.js [owner-html-file] [customer-html-file]
   Nothing real happens: Razorpay's answer is faked and the emails are built in test mode (BROCHURE_TEST_MODE=1: the messages are returned, none is sent).
   With file names the finished emails (HTML) are written there so they can be looked at in a browser. */
'use strict';
process.env.BROCHURE_TEST_MODE = '1';
process.env.MAIL_TO = 'owner@magicmeals.test';
delete process.env.ORDER_MAIL_TO; delete process.env.CUSTOMER_MAIL;
const fs = require('fs'), path = require('path');
const assert = (n, ok, extra) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (extra ? ' | ' + extra : '')); if (!ok) process.exitCode = 1; };

let razorpayAnswer = {
  order_id: '#1003', order_status_url: 'https://1z10zd-y0.myshopify.com/1062/orders/abc/authenticate?key=x',
  customer_details: { name: 'Test Buyer', email: 'buyer@example.com', contact: '+919999999999',
    shipping_address: { name: 'Test Buyer', line1: '12, Rose Villa', line2: 'Linking Road, Bandra West', landmark: 'Near Café Coffee Day', city: 'Mumbai', state: 'Maharashtra', zipcode: '400050', country: 'in', contact: '+919999999999', tag: 'Home' } },
  amount: 226000, shipping_fee: 0, cod_fee: 10000, amount_paid: 50400
};
global.fetch = async (url) => { if (String(url).includes('/1cc/shopify/complete')) return { ok: true, status: 200, json: async () => razorpayAnswer }; throw new Error('unexpected fetch ' + url); };

const handler = require('../api/magic-complete');
function run(bodyObj, env) {
  Object.assign(process.env, env || {});
  const res = { headers: {}, statusCode: 0, body: '', setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = b || ''; } };
  const req = { method: 'POST', headers: { 'content-type': 'application/json', host: 'x.test' }, body: bodyObj, socket: { remoteAddress: '1.2.3.4' } };
  return handler(req, res).then(() => ({ res, json: res.body ? JSON.parse(res.body) : {} }));
}
const { buildMessage, buildCustomerMessage, cleanSummary, findCustomer, findAmounts, notifyOwner, notifyCustomer } = require('../api/_lib/ordermail');

(async () => {
  const summary = { lines: [{ id: 'rajma-masala', title: 'Authentic Punjabi Rajma Masala', pack: 'Pack of 7', qty: 1, price: 1680 }, { id: 'kanda-poha', title: 'Homestyle Kanda Poha', pack: 'single pouch', qty: 1, price: 85 }, { id: 'jain-dal-makhani', title: 'Jain Dal Makhani', pack: 'single pouch', qty: 2, price: 240 }], total: 2160, offer: 'Free breakfast', offerValue: 85 };
  const base = { orderName: '#1003', paymentId: 'pay_ABCDEF1234567890', razorpayOrderId: 'order_ABCDEF1234567890', summary, razorpay: razorpayAnswer, now: new Date('2026-11-30T14:05:00Z') };
  const r = await run({ paymentId: base.paymentId, orderId: base.razorpayOrderId, summary });
  assert('the customer still gets the normal answer (order name + Shopify status page)', r.json.ok === true && r.json.orderName === '#1003' && /myshopify\.com/.test(r.json.statusUrl), JSON.stringify(r.json).slice(0, 100));

  // ---------------- owner copy ----------------
  const m = buildMessage(base);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], m.html);
  assert('owner: goes to MAIL_TO', m.to === 'owner@magicmeals.test', m.to);
  assert('owner: subject has order number, total (with COD charges) and customer name', /New order #1003/.test(m.subject) && /2,260/.test(m.subject) && /Test Buyer/.test(m.subject), m.subject);
  assert('owner: HTML + plain text', /<table/.test(m.html) && /NEW ORDER #1003/.test(m.text));
  assert('owner: logo from the website address', /<img src="https:\/\/magicmeals-one\.vercel\.app\/logo_live\.png" alt="Magic Meals"/.test(m.html));
  assert('owner: heading "New order: #1003" and "from <customer>"', /New order: #1003/.test(m.html) && /new order from <b[^>]*>Test Buyer<\/b>/.test(m.html));
  assert('owner: one picture per item, from /email-thumbs/<product id>.jpg', ['rajma-masala', 'kanda-poha', 'jain-dal-makhani'].every(id => m.html.includes('https://magicmeals-one.vercel.app/email-thumbs/' + id + '.jpg')));
  assert('owner: every product id used in the site has a thumbnail file on disk', ['rajma-masala', 'kanda-poha', 'jain-dal-makhani'].every(id => fs.existsSync(path.join(__dirname, '..', 'email-thumbs', id + '.jpg'))));
  assert('owner: items show title, pack, quantity and line amount', /Authentic Punjabi Rajma Masala/.test(m.html) && /Pack of 7/.test(m.html) && /Qty 2/.test(m.html) && /₹480/.test(m.html) && /₹1,680/.test(m.html));
  assert('owner: subtotal, coupon (Free breakfast) as minus line, shipping Free, COD charges, total', /Subtotal/.test(m.html) && /₹2,245/.test(m.html) && /Free breakfast/.test(m.html) && /- ₹85/.test(m.html) && />Free</.test(m.html) && /COD charges/.test(m.html) && /₹100/.test(m.html) && /₹2,260/.test(m.html));
  assert('owner: payment method says cash on delivery with the part paid online and the part to collect', /Cash on delivery/.test(m.text) && /₹504 paid online/.test(m.text) && /₹1,756 to pay on delivery/.test(m.text), (m.text.match(/Payment method:[^\n]*/) || [''])[0]);
  assert('owner: payment id is shown', /pay_ABCDEF1234567890/.test(m.html));
  assert('owner: billing and shipping address blocks with the full address', /Billing address/.test(m.html) && /Shipping address/.test(m.html) && /12, Rose Villa/.test(m.html) && /Near Café Coffee Day/.test(m.html) && /Mumbai, Maharashtra - 400050/.test(m.html));
  assert('owner: phone and email of the customer', /\+919999999999/.test(m.html) && /buyer@example\.com/.test(m.html));
  assert('owner: button to the order in Shopify admin', /myshopify\.com\/admin\/orders\?query=%231003/.test(m.html));
  assert('owner: sign-off and business address', /Congratulations on the sale/.test(m.html) && /Marathon Monte Plaza/.test(m.html));
  assert('owner: plain text carries address and items', /12, Rose Villa/.test(m.text) && /2 x Jain Dal Makhani/.test(m.text));

  // ---------------- customer confirmation ----------------
  const c = buildCustomerMessage(base);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], c.html);
  assert('customer: goes to the customer\'s own email (from Razorpay), not the owner', c.to === 'buyer@example.com');
  assert('customer: subject names the order', c.subject === 'Your Magic Meals order #1003 is confirmed', c.subject);
  assert('customer: greets by first name and shows the logo', /Thank you for your order, Test!/.test(c.html) && /logo_live\.png/.test(c.html));
  assert('customer: item pictures, titles, packs and prices', ['rajma-masala', 'kanda-poha', 'jain-dal-makhani'].every(id => c.html.includes('/email-thumbs/' + id + '.jpg')) && /Authentic Punjabi Rajma Masala/.test(c.html) && /Pack of 7/.test(c.html) && /₹1,680/.test(c.html));
  assert('customer: totals (subtotal, Free breakfast, shipping, COD charges, total)', /Subtotal/.test(c.html) && /Free breakfast/.test(c.html) && />Free</.test(c.html) && /COD charges/.test(c.html) && /₹2,260/.test(c.html));
  assert('customer: delivery address and a "View your order" button to Shopify\'s status page', /Delivering to/.test(c.html) && /12, Rose Villa/.test(c.html) && /View your order/.test(c.html) && /myshopify\.com\/1062\/orders\/abc\/authenticate/.test(c.html));
  assert('customer: NO extra details (no payment id, no Razorpay, no admin link, no phone/email, no billing block, no "new order")', !/pay_ABCDEF|order_ABCDEF|razorpay|\/admin\/|Billing address|\+919999999999|buyer@example|New order/i.test(c.html + c.text));
  assert('customer: cash on delivery is explained in plain words', /₹504 paid online, ₹1,756 to pay when it arrives/.test(c.html));
  assert('customer: no email address from Razorpay -> no customer email (null)', buildCustomerMessage({ ...base, razorpay: { order_id: '#1' } }) === null && buildCustomerMessage({ ...base, razorpay: { customer_details: { email: 'not an email' } } }) === null);

  // ---------------- amounts / robustness ----------------
  const paidOnline = buildMessage({ ...base, razorpay: { ...razorpayAnswer, amount: 216000, cod_fee: 0, amount_paid: 216000 } });
  assert('fully paid online: "Paid online (Razorpay)", no COD row', /Paid online \(Razorpay\)/.test(paidOnline.html) && !/COD charges/.test(paidOnline.html));
  const am = findAmounts({ order_id: '#1', amount: 5000, nested: { shipping_fee: 4900, cod_fee: 0 } });
  assert('amounts come out in rupees by name', am.amount === 50 && am.shipping_fee === 49 && am.cod_fee === 0, JSON.stringify(am));
  const ship = buildMessage({ ...base, razorpay: { ...razorpayAnswer, shipping_fee: 4900 } });
  assert('a paid shipping fee is shown as an amount', /Shipping/.test(ship.html) && /₹49/.test(ship.html));
  const alt = findCustomer({ order_id: '#9', customer_name: 'Flat Name', customer_email: 'f@x.in', customer_contact: '9000000000', addresses: [{ type: 'shipping_address', line1: 'A-1', city: 'Pune', state: 'MH', zipcode: '411001' }] });
  assert('flat customer fields and an address list are understood too', alt.name === 'Flat Name' && alt.email === 'f@x.in' && alt.phone === '9000000000' && alt.shipping && alt.shipping.lines.join('|') === 'A-1|Pune, MH - 411001', JSON.stringify(alt).slice(0, 140));
  const none = buildMessage({ orderName: '#1004', paymentId: 'pay_x', razorpayOrderId: 'order_x', razorpay: { order_id: '#1004' }, summary });
  assert('if Razorpay sends no customer details the owner copy says so and still works', /Not sent by Razorpay/.test(none.html) && /<table/.test(none.html));
  assert('a missing summary does not break either email', /cart contents were not sent/.test(buildMessage({ orderName: '#1005', paymentId: 'pay_x', razorpayOrderId: 'order_x' }).html) && !!buildCustomerMessage({ orderName: '#1005', paymentId: 'pay_x', razorpayOrderId: 'order_x', razorpay: razorpayAnswer }));
  assert('ORDER_MAIL_TO overrides MAIL_TO for orders only', (process.env.ORDER_MAIL_TO = 'orders@magicmeals.test', buildMessage(base).to === 'orders@magicmeals.test')); delete process.env.ORDER_MAIL_TO;
  const evil = { ...base, summary: { lines: [{ id: '../../x"><b', title: '<script>alert(1)</script>"Bad\r\nBcc: x@y.z', pack: 'p', qty: '2', price: 10 }, { title: '', qty: 3 }], total: 20 }, razorpay: { order_status_url: 'javascript:alert(1)', customer_details: { name: '<img src=x onerror=1>', email: 'ok@example.com', shipping_address: { line1: '<b>x</b>', city: 'C' } } } };
  const e1 = buildMessage(evil), e2 = buildCustomerMessage(evil);
  assert('anything typed by a customer is escaped in both emails (no tags, no header tricks, no odd picture path, no javascript: link)', !/<script>|<img src=x|<b>x<\/b>/.test(e1.html + e2.html) && !/[\r\n]Bcc:/.test(e1.subject + e2.subject) && /&lt;script&gt;/.test(e1.html) && !/email-thumbs\/\.\./.test(e1.html + e2.html) && !/javascript:/.test(e2.html));
  assert('silly numbers are ignored', cleanSummary({ lines: [{ title: 'A', qty: 1, price: 'abc' }], total: '1e9' }).total === null);

  // both go out from the real endpoint (test transport) and the customer one can be switched off
  const off = await Promise.all([notifyOwner(base), notifyCustomer(base)]);
  assert('DEFAULT: the owner still gets the email, the customer gets NOTHING from us (Shopify sends theirs)', off[0].sent && off[0].test.to[0].address === 'owner@magicmeals.test' && off[1].sent === false && off[1].why === 'switched_off', JSON.stringify(off[1]));
  process.env.CUSTOMER_MAIL = '1';
  const both = await Promise.all([notifyOwner(base), notifyCustomer(base)]);
  assert('CUSTOMER_MAIL=1 switches the customer email on: both send (test transport) to different people', both[0].sent && both[1].sent && both[0].test.to[0].address === 'owner@magicmeals.test' && both[1].test.to[0].address === 'buyer@example.com');
  process.env.CUSTOMER_MAIL = '0';
  assert('CUSTOMER_MAIL=0 (or anything but 1) keeps it off', (await notifyCustomer(base)).sent === false); delete process.env.CUSTOMER_MAIL;

  delete process.env.BROCHURE_TEST_MODE; delete process.env.SMTP_HOST;
  razorpayAnswer = { order_id: '#1005', order_status_url: 'https://1z10zd-y0.myshopify.com/x' };
  const r2 = await run({ paymentId: 'pay_ABCDEF1234567891', orderId: 'order_ABCDEF1234567891' });
  assert('no SMTP settings: the order still completes normally (emails skipped, not an error)', r2.json.ok === true && r2.json.orderName === '#1005');
  Object.assign(process.env, { SMTP_HOST: '127.0.0.1', SMTP_PORT: '1', SMTP_USER: 'u', SMTP_PASS: 'p' });
  const t0 = Date.now(); const r3 = await run({ paymentId: 'pay_ABCDEF1234567892', orderId: 'order_ABCDEF1234567892' });
  assert('SMTP unreachable: the order still completes and the customer is not kept waiting', r3.json.ok === true && Date.now() - t0 < 10000, (Date.now() - t0) + ' ms');
})();
