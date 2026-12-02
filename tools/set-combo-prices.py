"""set-combo-prices.py: applies the client's price sheet for combos ("NEW PRICE OF COMBO.xlsx": columns COMBOS / OLD / NEW).

    python tools/set-combo-prices.py                       dry run: shows every combo it matched, old -> new, changes nothing
    python tools/set-combo-prices.py --write               writes the new prices into main.js (price and mrp) and both Shopify CSVs
    python tools/set-combo-prices.py --shopify             dry run of the SHOPIFY side: the live variant price of each changed combo
    python tools/set-combo-prices.py --shopify --write     sets those variant prices in the live store (Admin API, only price is touched)

How a row is matched: the sheet's "A + B + C" dishes against the dishes in the site's combo title, in the same group (the rows under the
JAIN heading go to the Jain combos). The OLD price in the sheet must equal the price the site has now, otherwise the row is NOT applied and
is listed (so a wrong match can never change a price). Rows whose NEW equals OLD are skipped; a row whose site price is already the NEW one is still listed (so --shopify can follow). Section headings (NORTH INDIAN COMBO,
COMFORT COMBO, ... DESI LUNCH BOX) are only grouping labels in the sheet; no combo is renamed.

IMPORTANT, timing: the checkout compares the website's price with the live Shopify price and blocks a line that differs. So the website
(new theme zip) and Shopify must change at the same time: publish the new theme, then run --shopify --write straight after
(or the other way round), and finish with python tools/shopify-sync.py so shopify-catalog.js carries the new prices.
Needs .env.local for --shopify (read here, never printed). Scopes: read_products + write_products.
"""
import csv, importlib.util, json, re, sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
XLSX = ROOT / 'NEW PRICE OF COMBO.xlsx'
WRITE = '--write' in sys.argv
SHOPIFY = '--shopify' in sys.argv


def norm(name):
    return re.sub(r'[^a-z]+', '', name.lower())


def dishes(text):
    return frozenset(norm(d) for d in re.split(r'\s*\+\s*', text.strip()) if d.strip())


def sheet_rows():
    ws = openpyxl.load_workbook(XLSX, data_only=True).active
    jain, out = False, []
    for a, old, new in ws.iter_rows(min_row=2, max_col=3, values_only=True):
        if a is None: continue
        a = str(a).strip()
        if a.upper() == 'JAIN': jain = True; continue
        if old is None and new is None: continue           # a section heading
        out.append((jain, a, int(old), int(new)))
    return out


def site_combos():
    s = (ROOT / 'main.js').read_text(encoding='utf-8')
    res = {}
    for b in re.split(r"\n      \{\n        id: '", s)[1:]:
        cid = re.match(r"([^']+)'", b).group(1)
        cat = re.search(r"category: '([^']+)'", b)
        if not cat or cat.group(1) != 'Combos': continue
        title = re.search(r"title: '((?:[^'\\]|\\.)*)'", b).group(1)
        m = re.search(r'\((.+)\)\s*$', title)
        price = int(re.search(r'price: (\d+)', b).group(1))
        res[cid] = {'title': title, 'dishes': dishes(m.group(1)) if m else frozenset(), 'price': price, 'jain': cid.startswith('jain-')}
    return res


def plan():
    combos, todo, problems = site_combos(), [], []
    for jain, name, old, new in sheet_rows():
        hits = [c for c, v in combos.items() if v['jain'] == jain and v['dishes'] == dishes(name)]
        if len(hits) != 1:
            problems.append(f'{"JAIN " if jain else ""}{name}: {len(hits)} matches'); continue
        cid = hits[0]
        if combos[cid]['price'] not in (old, new):   # the site still has the OLD price, or the new one (already written)
            problems.append(f'{cid}: sheet OLD {old} but the site has {combos[cid]["price"]}'); continue
        if new != old: todo.append((cid, old, new, combos[cid]['title']))
    return todo, problems


def write_site(todo):
    new = {c: n for c, _, n, _ in todo}
    s = (ROOT / 'main.js').read_text(encoding='utf-8', newline='')
    for cid, price in new.items():
        pat = re.compile(r"(id: '" + re.escape(cid) + r"',[^{}]*?price: )\d+(,[^\n\r]*)(\r?\n\s*mrp: )\d+", re.S)
        def one(m):   # a trailing comment such as "// confirmed by the client" is about the OLD price: replaced
            tail = ',   // client price sheet, 2 Dec 2026' if '//' in m.group(2) else m.group(2)
            return f'{m.group(1)}{price}{tail}{m.group(3)}{price}'
        s, n = pat.subn(one, s, count=1)
        assert n == 1, cid
    (ROOT / 'main.js').write_text(s, encoding='utf-8', newline='')
    for f in ('shopify_products.csv', 'shopify_pack_variants.csv'):
        rows = list(csv.reader(open(ROOT / f, encoding='utf-8', newline='')))
        pi = rows[0].index('Variant Price'); hit = 0
        for r in rows[1:]:
            if r[0] in new and r[pi]:
                r[pi] = str(new[r[0]]); hit += 1
        with open(ROOT / f, 'w', encoding='utf-8', newline='') as fh: csv.writer(fh).writerows(rows)
        print(f'  {f}: {hit} rows set')


def shopify(todo):
    spec = importlib.util.spec_from_file_location('ucv', ROOT / 'tools' / 'upload-cooking-videos.py')
    argv = sys.argv; sys.argv = ['x']
    u = importlib.util.module_from_spec(spec); spec.loader.exec_module(u); sys.argv = argv
    ad = u.Admin()
    for cid, old, new, title in todo:
        d = ad.gql('query($h:String!){ productByHandle(handle:$h){ id variants(first:5){ nodes{ id title price } } } }', {'h': cid})['productByHandle']
        if not d: print(f'  NOT IN SHOPIFY: {cid}'); continue
        v = d['variants']['nodes']
        if len(v) != 1: print(f'  {cid}: {len(v)} variants, skipped'); continue
        live = float(v[0]['price'])
        state = 'already new' if live == new else ('as expected' if live == old else f'UNEXPECTED live price {live}')
        print(f'  {cid[:70]:70s} live {live:g} -> {new}  ({state})')
        if WRITE and live != new and live == old:
            r = ad.gql('mutation($p:ID!,$v:[ProductVariantsBulkInput!]!){ productVariantsBulkUpdate(productId:$p, variants:$v){ productVariants{ id price } userErrors{ field message } } }',
                       {'p': d['id'], 'v': [{'id': v[0]['id'], 'price': str(new)}]})['productVariantsBulkUpdate']
            print('     ', 'ERROR ' + str(r['userErrors']) if r['userErrors'] else 'set')


if __name__ == '__main__':
    todo, problems = plan()
    print(f'{len(todo)} price changes:')
    for cid, old, new, title in todo: print(f'  {old:>4} -> {new:<4} {title}')
    if problems:
        print('NOT APPLIED:'); [print('  ', p) for p in problems]
    if SHOPIFY: shopify(todo)
    elif WRITE: write_site(todo); print('written')
    else: print('(dry run: add --write)')
