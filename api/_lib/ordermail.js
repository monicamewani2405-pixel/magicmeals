/* api/_lib/ordermail.js: the OWNER copy of an order. After a payment is confirmed (api/magic-complete.js) one plain-text email goes to the business, so the owner
   hears about every website order without opening Shopify. The customer's own confirmation is still sent by Shopify as before.
   Uses the SAME Vercel settings as the brochure form (nothing new to add):
       SMTP_HOST  SMTP_PORT  SMTP_USER  SMTP_PASS   the sending mailbox
       MAIL_TO                                       where it goes (optional ORDER_MAIL_TO overrides it for orders only; several addresses: separate with commas)
       MAIL_FROM                                     optional
   BROCHURE_TEST_MODE=1 sends nothing and returns the message instead (local tests).
   An email problem NEVER affects the order or the customer: every failure is swallowed here and only logged by name. One email per Razorpay order
   (a retry of the same order does not mail twice; the memory of it lives in Redis when that is configured). */
'use strict';
const redis = require('./redis');

const SHOP_ADMIN = () => 'https://' + ((process.env.SHOPIFY_STORE_DOMAIN || '1z10zd-y0.myshopify.com').trim()) + '/admin/orders';
const CTRL = new RegExp('[\r\n\u0000-\u001f\u007f\u2028\u2029]+', 'g');
const clean = (v, max) => String(v == null ? '' : v).replace(CTRL, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, max || 120);
const money = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });

// the cart as the website showed it (sent by the browser: informational only, so it is cut down to safe text here)
function cleanSummary(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.lines)) return null;
  const lines = s.lines.slice(0, 60).map(l => ({ title: clean(l && l.title, 100), pack: clean(l && l.pack, 30), qty: Math.min(999, Math.max(0, parseInt(l && l.qty, 10) || 0)) })).filter(l => l.title && l.qty > 0);
  const total = Number(s.total);
  return { lines, total: isFinite(total) && total >= 0 && total < 1e7 ? total : null, offer: clean(s.offer, 60) };
}

// whatever simple facts Razorpay's reply carries (customer contact, address ...), as text, minus links and anything long
function extraFacts(r) {
  const out = [];
  Object.keys(r || {}).slice(0, 25).forEach(k => {
    const v = r[k];
    if (/url|token|secret|signature/i.test(k)) return;
    if (typeof v === 'string' || typeof v === 'number') out.push(clean(k, 40) + ': ' + clean(v, 160));
    else if (v && typeof v === 'object' && !Array.isArray(v)) Object.keys(v).slice(0, 12).forEach(k2 => { const x = v[k2]; if ((typeof x === 'string' || typeof x === 'number') && !/url|token|secret|signature/i.test(k2)) out.push(clean(k, 40) + ' / ' + clean(k2, 40) + ': ' + clean(x, 160)); });
  });
  return out;
}

function buildMessage(o) {
  const sum = cleanSummary(o.summary), name = clean(o.orderName, 40) || '(number pending)';
  const L = [];
  L.push('A new order was paid on the Magic Meals website.', '');
  L.push('Shopify order: ' + name);
  L.push('Razorpay payment: ' + clean(o.paymentId, 40));
  L.push('Razorpay order: ' + clean(o.razorpayOrderId, 40));
  if (sum) {
    L.push('', 'Items (as shown on the website):');
    sum.lines.forEach(l => L.push('  - ' + l.qty + ' x ' + l.title + (l.pack ? ' (' + l.pack + ')' : '')));
    if (sum.offer) L.push('  Free breakfast offer applied: ' + sum.offer);
    if (sum.total !== null) L.push('', 'Cart total on the website: ' + money(sum.total) + ' (delivery and any COD fee are added by Razorpay, and with partial COD only part is paid online; the exact amounts are in Shopify)');
  }
  const facts = extraFacts(o.razorpay);
  if (facts.length) { L.push('', 'Details from Razorpay:'); facts.forEach(f => L.push('  ' + f)); }
  L.push('', 'Open in Shopify: ' + SHOP_ADMIN() + '?query=' + encodeURIComponent(name.replace(/^\(.*\)$/, '')));
  L.push('', '(The customer gets their own confirmation from Shopify.)');
  return {
    from: (process.env.MAIL_FROM || '').trim() || 'Magic Meals <magicmeals.shop@gmail.com>',
    to: (process.env.ORDER_MAIL_TO || process.env.MAIL_TO || '').trim(),
    subject: 'New order ' + name + (sum && sum.total !== null ? ' - ' + money(sum.total) : ''),
    text: L.join('\n')
  };
}

function transport(test) {
  const nodemailer = require('nodemailer');
  if (test) return nodemailer.createTransport({ jsonTransport: true });
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  const port = parseInt(SMTP_PORT, 10) || 465;
  return nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000 });
}

// -> { sent: true } | { sent: false, why: 'not_configured' | 'duplicate' | 'failed' }; never throws
async function notifyOwner(o) {
  try {
    const test = process.env.BROCHURE_TEST_MODE === '1';
    const need = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
    const msg = buildMessage(o);
    if (test && !msg.to) msg.to = 'owner@example.com';
    if (!test && (need.some(k => !(process.env[k] || '').trim()) || !msg.to)) { console.error('ordermail: missing settings:', need.concat(['MAIL_TO']).filter(k => !(process.env[k] || '').trim()).join(', ')); return { sent: false, why: 'not_configured' }; }
    if (!test && redis.configured() && o.razorpayOrderId) {
      try { const first = await redis.cmd('SET', 'ordmail:' + clean(o.razorpayOrderId, 40), '1', 'NX', 'EX', 604800); if (first !== 'OK') return { sent: false, why: 'duplicate' }; } catch (e) { /* no memory: better a possible second email than none */ }
    }
    const info = await transport(test).sendMail(msg);
    return test ? { sent: true, test: JSON.parse(info.message) } : { sent: true };
  } catch (e) {
    console.error('ordermail: send failed:', e && e.code, e && e.responseCode);        // never the credentials or the message
    return { sent: false, why: 'failed' };
  }
}

module.exports = { notifyOwner, buildMessage, cleanSummary, extraFacts };
