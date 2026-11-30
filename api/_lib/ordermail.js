/* api/_lib/ordermail.js: the order emails. After a payment is confirmed (api/magic-complete.js) the OWNER's email is sent. A CUSTOMER confirmation with the same clean, minimal layout
   is built too but is OFF by default (CUSTOMER_MAIL=1 switches it on), because Shopify always sends its own order confirmation. The two layouts:
     1. the OWNER's copy ("New order: #1003"): customer, billing + shipping address, every item with its picture, subtotal / coupon / shipping / COD charges / total,
        payment method, payment id, and a button to the order in Shopify.
     2. the CUSTOMER's confirmation ("Thank you for your order"): the same bill without the extra details (no payment ids, no admin link): picture, name and price of
        every item, the totals, the delivery address and a "View your order" button (Shopify's order status page).
   Same Vercel settings as the brochure form (nothing new to add):
       SMTP_HOST  SMTP_PORT  SMTP_USER  SMTP_PASS   the sending mailbox
       MAIL_TO                                       where the owner copy goes (optional ORDER_MAIL_TO overrides it for orders only; several addresses: separate with commas)
       MAIL_FROM                                     optional
       SITE_URL                                      optional, the address of the website (logo and item pictures are loaded from it); default https://magicmeals-one.vercel.app
       CUSTOMER_MAIL=1                               optional: switch the customer's email ON. It is OFF by default, because Shopify always sends its own order confirmation
                                                     and the customer would get two. (The owner's copy is always on.)
   Item pictures: <website>/email-thumbs/<product id>.jpg (made by tools/make-email-thumbs.py).
   BROCHURE_TEST_MODE=1 sends nothing and returns the message instead (local tests).
   Customer name / phone / email / addresses and the amounts come from Razorpay's reply when it carries them (looked for under the usual names); what it does not send is
   left out (the owner copy says so and links to the order in Shopify). The customer's address is only ever taken from Razorpay's reply, never from the browser.
   An email problem NEVER affects the order or the customer: every failure is swallowed here and only logged by name.
   One owner email and one customer email per Razorpay order (a retry of the same order does not mail twice; the memory of it lives in Redis when that is configured). */
'use strict';
const redis = require('./redis');

const SHOP_DOMAIN = () => (process.env.SHOPIFY_STORE_DOMAIN || '1z10zd-y0.myshopify.com').trim();
const SITE = () => (process.env.SITE_URL || 'https://magicmeals-one.vercel.app').trim().replace(/\/+$/, '');
const CTRL = new RegExp('[\\r\\n\\u0000-\\u001f\\u007f\\u2028\\u2029]+', 'g');
const clean = (v, max) => String(v == null ? '' : v).replace(CTRL, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, max || 120);
const esc = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = n => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 });
const round2 = n => Math.round(n * 100) / 100;

const BUSINESS = { name: 'Magic Meals', address: '307, D Wing, 3rd Floor, Marathon Monte Plaza, Madan Mohan Malavia Road, Opp. Telephone Exchange, Above Achija Hotel, Mulund West, Mumbai 400080, Maharashtra, India', whatsapp: '+91 80099 00966' };

// the cart as the website showed it (sent by the browser: informational only, so it is cut down to safe text and numbers here)
function cleanSummary(s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.lines)) return null;
  const num = (v, max) => { const x = Number(v); return isFinite(x) && x >= 0 && x < (max || 1e7) ? x : null; };
  const lines = s.lines.slice(0, 60).map(l => ({
    id: clean(l && l.id, 120).toLowerCase().replace(/[^a-z0-9-]/g, ''),
    title: clean(l && l.title, 100), pack: clean(l && l.pack, 30), qty: Math.min(999, Math.max(0, parseInt(l && l.qty, 10) || 0)), price: num(l && l.price)
  })).filter(l => l.title && l.qty > 0);
  return { lines, total: num(s.total), offer: clean(s.offer, 60), offerValue: num(s.offerValue) || 0 };
}

// ---- customer + delivery address from Razorpay's reply (shape not documented: look under the usual names, tolerate everything else) ----------------------------
const pick = (o, names) => { for (const n of names) { const v = o && o[n]; if (typeof v === 'string' || typeof v === 'number') { const t = clean(v, 160); if (t) return t; } } return ''; };
function normAddress(a) {
  if (!a || typeof a !== 'object') return null;
  const lines = [pick(a, ['line1', 'address1', 'address_line_1', 'address_line1', 'street', 'address']), pick(a, ['line2', 'address2', 'address_line_2', 'address_line2']), pick(a, ['landmark'])].filter(Boolean);
  const place = [pick(a, ['city', 'district']), pick(a, ['state', 'province'])].filter(Boolean).join(', ');
  const pin = pick(a, ['zipcode', 'zip', 'pincode', 'postal_code', 'postcode']);
  const cty = pick(a, ['country', 'country_code']);
  const tail = [place, pin].filter(Boolean).join(' - ');
  if (tail) lines.push(tail);
  if (cty && !/^(in|india)$/i.test(cty)) lines.push(cty.toUpperCase());
  return lines.length ? { name: pick(a, ['name', 'full_name']), phone: pick(a, ['contact', 'phone', 'mobile']), tag: pick(a, ['tag', 'type']), lines } : null;
}
function findCustomer(r) {
  const out = { name: '', phone: '', email: '', shipping: null, billing: null };
  const seen = new Set();
  (function walk(o, depth) {
    if (!o || typeof o !== 'object' || depth > 4 || seen.has(o)) return; seen.add(o);
    if (!out.email) out.email = pick(o, ['email', 'customer_email']);
    if (!out.phone) out.phone = pick(o, ['customer_contact', 'customer_phone', 'contact', 'phone']);
    if (!out.name) out.name = pick(o, ['customer_name']);
    Object.keys(o).slice(0, 40).forEach(k => {
      const v = o[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        if (/ship|deliver/i.test(k) && !out.shipping) out.shipping = normAddress(v);
        else if (/bill/i.test(k) && !out.billing) out.billing = normAddress(v);
        else if (/customer|buyer/i.test(k) && !out.name) out.name = pick(v, ['name', 'full_name']);
        walk(v, depth + 1);
      } else if (Array.isArray(v) && /address/i.test(k)) {
        v.slice(0, 3).forEach(x => { const a = normAddress(x); if (a && !out.shipping && /ship|deliver|^$/i.test(String(x && x.type || ''))) out.shipping = a; });
      }
    });
  })(r, 0);
  if (!out.name && out.shipping) out.name = out.shipping.name;
  if (!out.phone && out.shipping) out.phone = out.shipping.phone;
  return out;
}
// money figures Razorpay sometimes returns (paise) -> rupees, by name: amount, amount_paid, amount_due, shipping_fee, cod_fee
function findAmounts(r) {
  const o = {};
  const names = ['amount', 'amount_paid', 'amount_due', 'shipping_fee', 'cod_fee'];
  (function walk(x, d) {
    if (!x || typeof x !== 'object' || d > 3) return;
    Object.keys(x).slice(0, 40).forEach(k => { const v = x[k]; if (names.indexOf(k) >= 0 && typeof v === 'number' && isFinite(v) && v >= 0 && !(k in o)) o[k] = v / 100; else if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, d + 1); });
  })(r, 0);
  return o;
}
// the Shopify order status page the customer can open (only an https address on a Shopify / store domain is ever linked)
function statusLink(r) {
  const u = r && typeof r.order_status_url === 'string' ? r.order_status_url.trim() : '';
  return /^https:\/\/[a-z0-9.-]+(:\d+)?\/[^\s"<>]*$/i.test(u) && u.length < 600 ? u : '';
}

function stamp(now, withTime) {
  const p = {};
  new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'Asia/Kolkata', month: 'long', day: 'numeric', year: 'numeric' }, withTime ? { hour: 'numeric', minute: '2-digit', hour12: true } : {}))
    .formatToParts(now).forEach(x => { p[x.type] = x.value; });
  return withTime ? `${p.month} ${p.day}, ${p.year}, ${p.hour}:${p.minute} ${String(p.dayPeriod || '').toLowerCase()} IST` : `${p.month} ${p.day}, ${p.year}`;
}

function model(o) {
  const now = o.now || new Date();
  const sum = cleanSummary(o.summary), cust = findCustomer(o.razorpay), name = clean(o.orderName, 40), am = findAmounts(o.razorpay);
  const lines = sum ? sum.lines : [];
  const priced = lines.length > 0 && lines.every(l => l.price !== null);
  const subtotal = priced ? round2(lines.reduce((t, l) => t + l.price * l.qty, 0)) : null;
  const cartTotal = sum && sum.total !== null ? sum.total : null;
  const discount = subtotal !== null && cartTotal !== null && subtotal - cartTotal > 0.5 ? round2(subtotal - cartTotal) : 0;
  const ship = typeof am.shipping_fee === 'number' ? am.shipping_fee : null;
  const cod = typeof am.cod_fee === 'number' ? am.cod_fee : null;
  const total = typeof am.amount === 'number' ? am.amount : (cartTotal !== null ? round2(cartTotal + (ship || 0) + (cod || 0)) : null);
  // how it was paid: online in full, or cash on delivery (with partial COD only part is paid online)
  let pay = { cod: false, label: 'Paid online (Razorpay)', paid: null, due: null };
  if (typeof am.amount_paid === 'number' && total !== null) {
    if (am.amount_paid < total - 0.5) pay = { cod: true, label: 'Cash on delivery', paid: am.amount_paid, due: typeof am.amount_due === 'number' ? am.amount_due : round2(total - am.amount_paid) };
  } else if (cod && cod > 0) pay = { cod: true, label: 'Cash on delivery', paid: null, due: null };
  return { sum, cust, name, lines, priced, subtotal, cartTotal, discount, ship, cod, total, pay, status: statusLink(o.razorpay), when: stamp(now, true), day: stamp(now, false) };
}

const adminUrl = name => 'https://' + SHOP_DOMAIN() + '/admin/orders?query=' + encodeURIComponent(String(name).replace(/^\(.*\)$/, ''));
const thumbUrl = l => (l.id ? SITE() + '/email-thumbs/' + encodeURIComponent(l.id) + '.jpg' : '');
const firstName = m => (m.cust.name || '').split(' ')[0] || '';

// ---- plain text versions (shown by mail apps that do not show HTML) --------------------------------------------------------------------------------------------
function totalsText(m, L) {
  if (m.subtotal !== null) L.push('Subtotal: ' + money(m.subtotal));
  if (m.discount) L.push((m.sum.offer || 'Discount') + ': -' + money(m.discount));
  if (m.ship !== null) L.push('Shipping: ' + (m.ship ? money(m.ship) : 'Free'));
  if (m.cod) L.push('COD charges: ' + money(m.cod));
  if (m.total !== null) L.push('Total: ' + money(m.total));
}
function itemsText(m, L) { m.lines.forEach(l => L.push('  ' + l.qty + ' x ' + l.title + (l.pack ? ' (' + l.pack + ')' : '') + (l.price !== null ? '   ' + money(l.price * l.qty) : ''))); }
const payText = m => m.pay.cod ? 'Cash on delivery' + (m.pay.paid !== null ? ' (' + money(m.pay.paid) + ' paid online, ' + money(m.pay.due) + ' to pay on delivery)' : '') : m.pay.label;

function ownerText(o, m) {
  const L = ['MAGIC MEALS - NEW ORDER ' + (m.name || ''), m.when, '', 'Razorpay payment: ' + clean(o.paymentId, 40), 'Razorpay order: ' + clean(o.razorpayOrderId, 40), '', 'CUSTOMER'];
  if (m.cust.name || m.cust.phone || m.cust.email) { if (m.cust.name) L.push(m.cust.name); if (m.cust.phone) L.push('Phone: ' + m.cust.phone); if (m.cust.email) L.push('Email: ' + m.cust.email); } else L.push('(not sent by Razorpay: see the order in Shopify)');
  const a = m.cust.shipping || m.cust.billing;
  L.push('', 'SHIPPING ADDRESS'); if (a) { if (a.name) L.push(a.name); a.lines.forEach(x => L.push(x)); } else L.push('(not sent by Razorpay: see the order in Shopify)');
  L.push('', 'ITEMS'); if (m.lines.length) itemsText(m, L); else L.push('(the cart contents were not sent: see the order in Shopify)');
  L.push(''); totalsText(m, L);
  L.push('Payment method: ' + payText(m), '', 'Open in Shopify: ' + adminUrl(m.name || ''));
  return L.join('\n');
}
function customerText(o, m) {
  const L = ['MAGIC MEALS', '', 'Thank you for your order' + (firstName(m) ? ', ' + firstName(m) : '') + '!', 'We have received your order ' + (m.name || '') + ' (' + m.day + ') and are getting your meals ready to ship.', '', 'YOUR ORDER'];
  if (m.lines.length) itemsText(m, L);
  L.push(''); totalsText(m, L);
  L.push('Payment: ' + payText(m));
  const a = m.cust.shipping || m.cust.billing;
  if (a) { L.push('', 'DELIVERING TO'); if (a.name) L.push(a.name); a.lines.forEach(x => L.push(x)); }
  if (m.status) L.push('', 'View your order: ' + m.status);
  L.push('', 'Questions? WhatsApp us on ' + BUSINESS.whatsapp, 'Magic Meals');
  return L.join('\n');
}

// ---- the HTML (tables and inline styles only, so every mail app shows it the same) ---------------------------------------------------------------------------------
const C = { blue: '#0173C2', dark: '#014E82', ink: '#1a1a1a', mute: '#6b6b6b', line: '#e8e8e8', soft: '#f6f7f8', page: '#f1f3f5', white: '#ffffff', green: '#00796B' };
const FONT = 'font-family:Arial,Helvetica,sans-serif;';
const label = t => '<div style="' + FONT + 'font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:' + C.mute + ';font-weight:700;margin:0 0 8px;">' + esc(t) + '</div>';

function itemRows(m) {
  if (!m.lines.length) return '<tr><td colspan="3" style="' + FONT + 'padding:16px 0;font-size:14px;color:' + C.mute + ';border-top:1px solid ' + C.line + ';">The cart contents were not sent with this payment. Open the order in Shopify.</td></tr>';
  return m.lines.map(l => {
    const img = thumbUrl(l);
    const pic = img ? '<img src="' + esc(img) + '" width="88" height="88" alt="" style="display:block;width:88px;height:88px;border:1px solid ' + C.line + ';border-radius:10px;background:' + C.white + ';">' : '';
    return '<tr valign="middle">'
      + '<td width="104" style="padding:14px 0;border-top:1px solid ' + C.line + ';">' + pic + '</td>'
      + '<td style="' + FONT + 'padding:14px 14px 14px 0;border-top:1px solid ' + C.line + ';font-size:14.5px;line-height:1.4;color:' + C.ink + ';"><b style="font-weight:600;">' + esc(l.title) + '</b>'
      + (l.pack ? '<br><span style="font-size:12.5px;color:' + C.mute + ';">' + esc(l.pack) + '</span>' : '') + '<br><span style="font-size:12.5px;color:' + C.mute + ';">Qty ' + l.qty + '</span></td>'
      + '<td align="right" style="' + FONT + 'padding:14px 0;border-top:1px solid ' + C.line + ';font-size:14.5px;color:' + C.ink + ';white-space:nowrap;font-weight:600;">' + (l.price !== null ? esc(money(l.price * l.qty)) : '') + '</td></tr>';
  }).join('');
}
function totalsRows(m) {
  const row = (a, b, strong) => '<tr><td style="' + FONT + 'padding:' + (strong ? '12px 0 4px' : '5px 0') + ';font-size:' + (strong ? 16 : 14) + 'px;color:' + (strong ? C.ink : C.mute) + ';' + (strong ? 'font-weight:700;border-top:1px solid ' + C.line + ';' : '') + '">' + esc(a) + '</td>'
    + '<td align="right" style="' + FONT + 'padding:' + (strong ? '12px 0 4px' : '5px 0') + ';font-size:' + (strong ? 18 : 14) + 'px;color:' + C.ink + ';' + (strong ? 'font-weight:700;border-top:1px solid ' + C.line + ';' : '') + '">' + esc(b) + '</td></tr>';
  const r = [];
  if (m.subtotal !== null) r.push(row('Subtotal', money(m.subtotal)));
  if (m.discount) r.push(row(m.sum.offer || 'Discount', '- ' + money(m.discount)));
  if (m.ship !== null) r.push(row('Shipping', m.ship ? money(m.ship) : 'Free'));
  if (m.cod) r.push(row('COD charges', money(m.cod)));
  if (m.total !== null) r.push(row('Total', money(m.total), true));
  return r.join('');
}
const addressBlock = (title, a, extra) => '<td width="50%" valign="top" style="' + FONT + 'padding:0 10px 0 0;font-size:14px;line-height:1.6;color:' + C.ink + ';">' + label(title)
  + (a ? [a.name ? '<b style="font-weight:600;">' + esc(a.name) + '</b>' : '', ...a.lines.map(esc)].filter(Boolean).join('<br>') : '<span style="color:' + C.mute + ';">Not sent by Razorpay. See the order in Shopify.</span>')
  + (extra ? '<br>' + extra : '') + '</td>';
const button = (href, text) => '<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td align="center" bgcolor="' + C.blue + '" style="border-radius:999px;"><a href="' + esc(href) + '" style="' + FONT + 'display:inline-block;color:' + C.white + ';text-decoration:none;font-weight:700;font-size:14px;padding:13px 30px;">' + esc(text) + '</a></td></tr></table>';
const section = (inner, pad) => '<tr><td style="padding:' + (pad || '0 32px 24px') + ';">' + inner + '</td></tr>';

function shell(m, title, intro, body, foot) {
  const logo = SITE() + '/logo_live.png';
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title></head>'
    + '<body style="margin:0;padding:0;background:' + C.page + ';">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + C.page + ';padding:28px 12px;"><tr><td align="center">'
    + '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:' + C.white + ';border-radius:16px;overflow:hidden;">'
    + '<tr><td style="padding:28px 32px 8px;"><img src="' + esc(logo) + '" alt="Magic Meals" height="46" style="display:block;height:46px;border:0;"></td></tr>'
    + '<tr><td style="' + FONT + 'padding:18px 32px 4px;"><div style="font-size:26px;line-height:1.25;font-weight:700;color:' + C.ink + ';">' + esc(title) + '</div></td></tr>'
    + '<tr><td style="' + FONT + 'padding:6px 32px 22px;font-size:15px;line-height:1.55;color:' + C.mute + ';">' + intro + '</td></tr>'
    + body
    + '<tr><td style="' + FONT + 'background:' + C.soft + ';padding:18px 32px;font-size:12.5px;line-height:1.6;color:' + C.mute + ';text-align:center;">' + foot + '</td></tr>'
    + '</table></td></tr></table></body></html>';
}
const orderTable = m => '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td colspan="3" style="padding:0 0 8px;">' + label('Order ' + (m.name || '') + ' · ' + m.day) + '</td></tr>'
  + itemRows(m) + '<tr><td colspan="3" style="border-top:1px solid ' + C.line + ';font-size:0;line-height:0;">&nbsp;</td></tr>'
  + '<tr><td colspan="3"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:2px;">' + totalsRows(m) + '</table></td></tr></table>';

function ownerHtml(o, m) {
  const bill = m.cust.billing || m.cust.shipping, ship = m.cust.shipping || m.cust.billing;
  const contact = [m.cust.phone ? esc(m.cust.phone) : '', m.cust.email ? '<a href="mailto:' + esc(m.cust.email) + '" style="color:' + C.blue + ';text-decoration:none;">' + esc(m.cust.email) + '</a>' : ''].filter(Boolean).join('<br>');
  const payLine = esc(payText(m)) + '<br><span style="font-size:12.5px;color:' + C.mute + ';">Razorpay payment ' + esc(clean(o.paymentId, 40)) + '</span>';
  const body = section(orderTable(m), '4px 32px 22px')
    + section('<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="' + FONT + 'font-size:14px;line-height:1.6;color:' + C.ink + ';padding:14px 16px;background:' + C.soft + ';border-radius:10px;"><b style="font-weight:600;">Payment method</b><br>' + payLine + '</td></tr></table>', '0 32px 22px')
    + section('<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' + addressBlock('Billing address', bill, contact) + addressBlock('Shipping address', ship, m.cust.phone ? 'Phone: ' + esc(m.cust.phone) : '') + '</tr></table>', '0 32px 26px')
    + section(button(adminUrl(m.name || ''), 'Open order in Shopify'), '0 32px 30px');
  return shell(m, 'New order: ' + (m.name || ''), 'You’ve received a new order' + (m.cust.name ? ' from <b style="color:' + C.ink + ';font-weight:600;">' + esc(m.cust.name) + '</b>' : '') + '. It was paid on ' + esc(m.when) + '.', body,
    'Congratulations on the sale!<br>' + esc(BUSINESS.name) + ' · ' + esc(BUSINESS.address));
}
function customerHtml(o, m) {
  const a = m.cust.shipping || m.cust.billing;
  const payLine = m.pay.cod ? 'Cash on delivery' + (m.pay.paid !== null ? ': ' + esc(money(m.pay.paid)) + ' paid online, ' + esc(money(m.pay.due)) + ' to pay when it arrives' : '') : 'Paid online';
  const body = section(orderTable(m), '4px 32px 22px')
    + section('<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' + addressBlock('Delivering to', a, '') + '<td width="50%" valign="top" style="' + FONT + 'padding:0;font-size:14px;line-height:1.6;color:' + C.ink + ';">' + label('Payment') + payLine + '</td></tr></table>', '0 32px 26px')
    + (m.status ? section(button(m.status, 'View your order'), '0 32px 30px') : '');
  return shell(m, 'Thank you for your order' + (firstName(m) ? ', ' + firstName(m) : '') + '!',
    'We have received your order <b style="color:' + C.ink + ';font-weight:600;">' + esc(m.name || '') + '</b> and are getting your meals ready to ship. Just add hot water when they arrive.', body,
    'Questions? WhatsApp us on <a href="https://wa.me/918009900966" style="color:' + C.blue + ';text-decoration:none;">' + esc(BUSINESS.whatsapp) + '</a><br>' + esc(BUSINESS.name));
}

const FROM = () => (process.env.MAIL_FROM || '').trim() || 'Magic Meals <magicmeals.shop@gmail.com>';
function buildMessage(o) {
  const m = model(o);
  return {
    from: FROM(),
    to: (process.env.ORDER_MAIL_TO || process.env.MAIL_TO || '').trim(),
    subject: 'New order ' + (m.name || '') + (m.total !== null ? ' - ' + money(m.total) : m.cartTotal !== null ? ' - ' + money(m.cartTotal) : '') + (m.cust.name ? ' - ' + m.cust.name : ''),
    text: ownerText(o, m),
    html: ownerHtml(o, m)
  };
}
// the customer's confirmation, or null when there is nobody to send it to (no usable email address in Razorpay's reply)
function buildCustomerMessage(o) {
  const m = model(o);
  const to = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(m.cust.email) ? m.cust.email : '';
  if (!to) return null;
  return { from: FROM(), to, subject: 'Your Magic Meals order ' + (m.name || '') + ' is confirmed', text: customerText(o, m), html: customerHtml(o, m) };
}

function transport(test) {
  const nodemailer = require('nodemailer');
  if (test) return nodemailer.createTransport({ jsonTransport: true });
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  const port = parseInt(SMTP_PORT, 10) || 465;
  return nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000 });
}

// one send: settings check, once-per-order memory, send. -> { sent: true } | { sent: false, why: 'not_configured' | 'duplicate' | 'failed' | 'no_recipient' }; never throws
async function deliver(msg, key, o, needTo) {
  try {
    const test = process.env.BROCHURE_TEST_MODE === '1';
    const need = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'];
    if (!msg) return { sent: false, why: 'no_recipient' };
    if (test && !msg.to) msg.to = 'owner@example.com';
    if (!test && (need.some(k => !(process.env[k] || '').trim()) || !msg.to)) { console.error('ordermail: missing settings:', need.concat(needTo ? ['MAIL_TO'] : []).filter(k => !(process.env[k] || '').trim()).join(', ')); return { sent: false, why: 'not_configured' }; }
    if (!test && redis.configured() && o.razorpayOrderId) {
      try { const first = await redis.cmd('SET', key + clean(o.razorpayOrderId, 40), '1', 'NX', 'EX', 604800); if (first !== 'OK') return { sent: false, why: 'duplicate' }; } catch (e) { /* no memory: better a possible second email than none */ }
    }
    const info = await transport(test).sendMail(msg);
    return test ? { sent: true, test: JSON.parse(info.message) } : { sent: true };
  } catch (e) {
    console.error('ordermail: send failed:', e && e.code, e && e.responseCode);        // never the credentials or the message
    return { sent: false, why: 'failed' };
  }
}
const notifyOwner = o => deliver(buildMessage(o), 'ordmail:', o, true);
// The customer's own confirmation is OFF unless CUSTOMER_MAIL=1: Shopify cannot be stopped from sending its order confirmation, so sending ours as well gave the customer two emails.
const notifyCustomer = o => process.env.CUSTOMER_MAIL !== '1' ? Promise.resolve({ sent: false, why: 'switched_off' }) : deliver(buildCustomerMessage(o), 'custmail:', o, false);

module.exports = { notifyOwner, notifyCustomer, buildMessage, buildCustomerMessage, cleanSummary, findCustomer, findAmounts };
