"""Give every Shopify variant an approximate SHIPPING WEIGHT, so Shiprocket (and any courier app) books orders without a "missing weight" stop.

    python tools/set-variant-weights.py            dry run: prints product / variant / current -> new grams, changes nothing
    python tools/set-variant-weights.py --write    sets the weights, then re-reads everything and checks each variant

Only the variant's weight (inventoryItem.measurement.weight) is written. Price, stock, availability, options, titles: never touched.
Re-running is safe: variants that already carry the right weight are skipped. New products you add later have no weight, so re-run with --write after adding them.

Formula (grams, rounded UP to the next 10 g):
  pouch      = net weight printed on the pack (tools/sync-weights.py NET_WT) + 25 g (pouch, sachet, packaging)
  Single     = 1 pouch  + 60 g outer packaging
  Pack of 3/5 = N pouches + 100 g
  Pack of 6/7 and larger = N pouches + 150 g
  Combo      = sum of its dishes' pouches + 100 g   (dishes from pdp/combos/combo-gallery.js, else guessed from the product handle)
  Build-your-own box / 6-pack box = 6 x 100 g + 150 g
  Anything that cannot be worked out = 200 g, and it is listed at the end.
Needs .env.local with SHOPIFY_CLIENT_ID / SHOPIFY_CLIENT_SECRET (read here, never printed). Scopes used: read_products + write_products.
"""
import importlib.util
import json
import math
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHOP = '1z10zd-y0.myshopify.com'
API = '2026-07'
POUCH_EXTRA = 25
PACK_EXTRA = {1: 60, 3: 100, 5: 100}      # packs of 6 and more: 150
BIG_PACK_EXTRA = 150
COMBO_EXTRA = 100
BOX_WEIGHT = 6 * 100 + 150
FALLBACK = 200


def load_sync_weights():
    spec = importlib.util.spec_from_file_location('sync_weights', ROOT / 'tools' / 'sync-weights.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


SW = load_sync_weights()
NET_WT = SW.NET_WT
COMBOS = SW.combos()      # combo id -> {dishes: [...]}


def up10(x):
    return int(math.ceil(x / 10.0) * 10)


def pouch(dish):
    return NET_WT[dish] + POUCH_EXTRA


def extra_for(n):
    return PACK_EXTRA.get(n, BIG_PACK_EXTRA if n >= 6 else PACK_EXTRA[1])


# ---------------------------------------------------------------- Shopify
def env():
    d = {}
    for line in open(ROOT / '.env.local', encoding='utf-8'):
        if '=' in line and not line.lstrip().startswith('#'):
            k, v = line.split('=', 1)
            d[k.strip()] = v.strip().strip('"').strip("'")
    return d


def token():
    e = env()
    body = urllib.parse.urlencode({'grant_type': 'client_credentials', 'client_id': e['SHOPIFY_CLIENT_ID'], 'client_secret': e['SHOPIFY_CLIENT_SECRET']}).encode()
    req = urllib.request.Request(f'https://{SHOP}/admin/oauth/access_token', data=body, headers={'Content-Type': 'application/x-www-form-urlencoded'})
    return json.load(urllib.request.urlopen(req, timeout=60))['access_token']


class Admin:
    def __init__(self):
        self.t = token()

    def gql(self, query, variables=None):
        for attempt in range(7):
            req = urllib.request.Request(f'https://{SHOP}/admin/api/{API}/graphql.json', data=json.dumps({'query': query, 'variables': variables or {}}).encode(),
                                         headers={'Content-Type': 'application/json', 'X-Shopify-Access-Token': self.t})
            try:
                res = json.load(urllib.request.urlopen(req, timeout=120))
            except urllib.error.HTTPError as ex:
                if ex.code in (429, 500, 502, 503, 504):
                    time.sleep(2 + attempt * 3)
                    continue
                raise SystemExit(f'Shopify HTTP {ex.code}')
            if res.get('errors'):
                if any('Throttled' in str(x) for x in res['errors']):
                    time.sleep(3 + attempt * 3)
                    continue
                raise SystemExit('Shopify error: ' + json.dumps(res['errors'])[:600])
            return res['data']
        raise SystemExit('Shopify kept throttling')


READ = '''query($after:String){ products(first:50, after:$after){ pageInfo{ hasNextPage endCursor } nodes{ id handle title status
  variants(first:100){ nodes{ id title selectedOptions{ name value }
    inventoryItem{ requiresShipping measurement{ weight{ value unit } } } } } } } }'''


def read_all(ad):
    out, after = [], None
    while True:
        d = ad.gql(READ, {'after': after})['products']
        out += d['nodes']
        if not d['pageInfo']['hasNextPage']:
            return out
        after = d['pageInfo']['endCursor']


def grams(v):
    w = ((v.get('inventoryItem') or {}).get('measurement') or {}).get('weight') or {}
    val, unit = w.get('value'), (w.get('unit') or '').upper()
    if not val:
        return 0.0
    return float(val) * {'GRAMS': 1, 'KILOGRAMS': 1000, 'OUNCES': 28.3495, 'POUNDS': 453.592}.get(unit, 1)


# ---------------------------------------------------------------- the formula
def pack_count(variant):
    """3 for 'Pack of 3', 1 for 'Single' ... None when the title says nothing about a pack."""
    text = ' '.join([variant['title']] + [o['value'] for o in variant['selectedOptions']])
    m = re.search(r'pack\s*of\s*(\d+)|(\d+)\s*(?:pack|pouch|pcs|pc)\b|\b(\d+)\s*-?\s*pack', text, re.I)
    if m:
        return int(next(g for g in m.groups() if g))
    if re.search(r'single|1\s*pouch|default title|^1$', text, re.I):
        return 1
    return None


def dishes_of(handle):
    """list of dish ids for a combo product, or None when the product is a single dish / unknown."""
    if handle in COMBOS:
        return COMBOS[handle]['dishes']
    return None


def guess_dishes(handle):
    """last resort for combos missing from the gallery file: dish ids found in order inside the handle (longest ids first)."""
    h, found = handle, []
    for k in sorted(NET_WT, key=len, reverse=True):
        i = h.find(k)
        if i >= 0 and (i == 0 or h[i - 1] == '-') and (i + len(k) == len(h) or h[i + len(k)] == '-'):
            found.append((i, k))
            h = h[:i] + '#' * len(k) + h[i + len(k):]
    return [k for _, k in sorted(found)]


def weight_for(p, v):
    """-> (grams, how) ; how says which rule was used (or 'fallback')"""
    handle, title = p['handle'], p['title'].lower()
    if re.search(r'build[- ]your|byob|6[- ]?pack box|bundle box', handle + ' ' + title):
        return BOX_WEIGHT, 'box'
    if handle in NET_WT:
        n = pack_count(v)
        if n:
            return up10(n * pouch(handle) + extra_for(n)), f'{n} x pouch'
        return FALLBACK, 'fallback (variant name not understood)'
    ds = dishes_of(handle)
    how = 'combo'
    if ds is None and ('combo' in handle or 'combo' in title):
        ds, how = guess_dishes(handle), 'combo (dishes guessed from name)'
    if ds:
        return up10(sum(pouch(d) for d in ds) + COMBO_EXTRA), how
    return FALLBACK, 'fallback (unknown product)'


def label(v):
    return v['title'] if v['title'] != 'Default Title' else '-'


def main():
    write = '--write' in sys.argv
    ad = Admin()
    prods = read_all(ad)
    rows, fallbacks = [], []
    for p in prods:
        for v in p['variants']['nodes']:
            new, how = weight_for(p, v)
            cur = grams(v)
            rows.append((p, v, cur, new, how))
            if how.startswith('fallback'):
                fallbacks.append((p['handle'], label(v), how))
    missing = [r for r in rows if r[2] <= 0]
    todo = [r for r in rows if abs(r[2] - r[3]) > 0.5]
    print(f'{len(prods)} products, {len(rows)} variants; weight missing (0) on {len(missing)}; to change: {len(todo)}')
    last = None
    for p, v, cur, new, how in rows:
        if p['handle'] != last:
            print(f"\n{p['title'][:60]}  [{p['handle']}] ({p['status'].lower()})")
            last = p['handle']
        mark = '  ' if abs(cur - new) <= 0.5 else '->'
        print(f"   {label(v)[:30]:30} {cur:7.0f} g {mark} {new:5d} g   {how}")
    if fallbacks:
        print('\nCOULD NOT BE WORKED OUT (set to 200 g):')
        for h, l, how in fallbacks:
            print(f'   {h} / {l}: {how}')
    if not write:
        print('\nDry run: nothing was changed. Run with --write to apply.')
        return

    by = {}
    for p, v, cur, new, how in todo:
        by.setdefault(p['id'], []).append({'id': v['id'], 'inventoryItem': {'measurement': {'weight': {'value': float(new), 'unit': 'GRAMS'}}}})
    mut = '''mutation($pid:ID!, $vs:[ProductVariantsBulkInput!]!){ productVariantsBulkUpdate(productId:$pid, variants:$vs){ userErrors{ field message } } }'''
    done = 0
    for pid, vs in by.items():
        for i in range(0, len(vs), 50):
            errs = ad.gql(mut, {'pid': pid, 'vs': vs[i:i + 50]})['productVariantsBulkUpdate']['userErrors']
            if errs:
                print('ERROR', pid, errs)
            else:
                done += len(vs[i:i + 50])
    print(f'\nupdated {done} variants on {len(by)} products. Re-reading to verify ...')
    wanted = {v['id']: new for p, v, cur, new, how in rows}
    bad = 0
    for p in read_all(ad):
        for v in p['variants']['nodes']:
            if abs(grams(v) - wanted.get(v['id'], grams(v))) > 0.5 or grams(v) <= 0:
                bad += 1
                print('   NOT OK:', p['handle'], label(v), grams(v))
    print(f'verified: {len(wanted) - bad} of {len(wanted)} variants carry the intended weight' + ('' if not bad else f' ({bad} do not)'))


if __name__ == '__main__':
    main()
