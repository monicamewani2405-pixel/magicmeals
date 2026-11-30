/* Live check of the free Poha / Upma discount in the real Shopify store (read only: it only creates throw-away Storefront carts, no order, no customer).
   Run: node tools/free-offer-check.js          (after the discount code in shopify-config.js -> freeOffer.code has been created in Shopify admin)
   Compares what Shopify does with what the website promises (main.js freeOfferState): spend >= 999 (the free pouch counted at full price) -> the CHEAPEST
   Poha / Upma Single pouch is free; their packs (3/5/7) are not; below 999 nothing. A FAIL line says exactly where the store and the site disagree. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = path.join(__dirname, '..') + path.sep;
const win = {}; vm.createContext(win); win.window = win;
['shopify-config.js', 'shopify-catalog.js'].forEach(f => vm.runInContext(fs.readFileSync(R + f, 'utf8'), win));
const cat = win.SHOPIFY_CATALOG.products, cfg = win.SHOPIFY_CONFIG, FD = cfg.freeOffer; FD.ids = FD.regular.concat(FD.jain);
const gid = (id, pack) => cat[id].variants[pack].gid, price = (id, pack) => cat[id].variants[pack].price;

async function gql(query, variables) {
  const r = await fetch('https://' + cfg.shopDomain + '/api/' + win.SHOPIFY_CATALOG.apiVersion + '/graphql.json', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': cfg.storefrontAccessToken }, body: JSON.stringify({ query, variables }) });
  return r.json();
}
const M = 'mutation($input: CartInput!) { cartCreate(input: $input) { cart { cost { subtotalAmount { amount } totalAmount { amount } } discountCodes { code applicable } } userErrors { message } } }';
async function probe(lines) {
  const j = await gql(M, { input: { lines: lines.map(([id, pack, q]) => ({ merchandiseId: gid(id, pack), quantity: q || 1 })), discountCodes: FD.automatic ? [] : [FD.code] } });
  const c = j.data && j.data.cartCreate.cart;
  if (!c) throw new Error(JSON.stringify(j).slice(0, 200));
  const sub = parseFloat(c.cost.subtotalAmount.amount), tot = parseFloat(c.cost.totalAmount.amount);
  // Shopify's subtotal is already AFTER line discounts (an automatic Buy X get Y is a line discount), so the cut is measured against the full prices
  const gross = lines.reduce((t, [id, pack, q]) => t + price(id, pack) * (q || 1), 0);
  return { sub: gross, off: Math.round((gross - tot) * 100) / 100, applicable: c.discountCodes.some(d => d.applicable) };
}
// what the website promises for these lines
function site(lines) {
  const gross = lines.reduce((s, [id, pack, q]) => s + price(id, pack) * (q || 1), 0);
  const singles = lines.filter(([id, pack]) => pack === '1' && FD.ids.includes(id)).map(([id]) => price(id, '1'));
  if (!singles.length) return 0;
  const free = Math.min.apply(null, singles);
  return gross - free >= FD.threshold ? free : 0;       // Shopify does not count the free pouch itself towards the spend
}
// one or two non-offer items whose prices add up to `target` (so the cart total hits an exact amount together with a Poha / Upma single)
function filler(target) {
  const all = []; Object.keys(cat).forEach(id => { if (FD.ids.includes(id) || /combo|box/.test(id)) return; Object.keys(cat[id].variants).forEach(p => all.push([id, p, cat[id].variants[p].price])); });
  const one = all.find(a => a[2] === target);
  if (one) return [[one[0], one[1]]];
  for (const a of all) { const b = all.find(x => x[2] === target - a[2] && !(x[0] === a[0] && x[1] === a[1])); if (b) return [[a[0], a[1]], [b[0], b[1]]]; }
  return null;
}

(async () => {
  let bad = 0;
  const run = async (name, lines) => {
    const want = site(lines), got = await probe(lines);
    const ok = Math.abs(got.off - want) < 0.01;
    if (!ok) bad++;
    console.log((ok ? 'PASS ' : 'FAIL ') + name + ' | site promises ' + want + ' off, Shopify gives ' + got.off + ' off (cart ' + got.sub + ', ' + (FD.automatic ? 'automatic discount' : 'code ' + (got.applicable ? 'applied' : 'not applicable')) + ')');
  };
  console.log('Shop: ' + cfg.shopDomain + ' | ' + (FD.automatic ? 'automatic discount "' + FD.title + '"' : 'code: ' + FD.code) + ' | threshold: ' + FD.threshold);
  const big = ['rajma-masala', '7'];            // 1680
  await run('1680 cart with a Kanda Poha single', [big, ['kanda-poha', '1']]);
  await run('Poha + Upma singles: the cheapest (Upma) is the free one', [big, ['kanda-poha', '1'], ['upma', '1']]);
  await run('three of one Poha: only one is free', [big, ['kanda-poha', '1', 3]]);
  await run('Poha PACK (3) only: not free (the offer is for the single pouch)', [big, ['kanda-poha', '3']]);
  await run('no Poha / Upma at all: nothing to discount', [big]);
  await run('Jain Poha + Jain Upma: the cheaper (Jain Upma) is free', [big, ['jain-poha', '1'], ['jain-upma', '1']]);
  await run('under 999 with an Upma: nothing', [['rajma-masala', '1'], ['upma', '1']]);
  for (const target of [929, 928]) {                        // Upma 70 + filler 929 = 999 (qualifies), 70 + 928 = 998 (does not)
    const f = filler(target);
    if (f) await run('exactly ' + (70 + target) + ' with an Upma (' + (target === 929 ? 'qualifies' : 'just under') + ')', f.concat([['upma', '1']]));
    else console.log('SKIP no product priced exactly ' + target + ' for the 999 boundary test');
  }
  console.log(bad ? bad + ' DISAGREEMENT(S) between the website and Shopify' : 'ALL PASS: Shopify and the website agree');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ERROR ' + e.message); process.exit(2); });
