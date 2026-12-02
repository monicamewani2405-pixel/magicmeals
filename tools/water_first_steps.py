"""water_first_steps.py: puts the BOILING WATER FIRST in the preparation steps of a product description (client change, 2 Dec 2026).

The old live store lists every product as:  1 Empty contents into a bowl, 2 Remove oxygen absorber, 3 Add N ml hot water, 4 Stir ... 5 Mix ...
The new order is:                           1 Add N ml boiling water into a bowl, 2 Open the pouch and remove the oxygen absorber,
                                            3 Empty the contents into the boiling water, 4 Stir ... 5 Mix ... (the last steps are kept word for word)
It is the order the packs themselves print under "Boiling Water": put the water in a bowl, remove the oxygen absorber, pour the contents in.
Cold-water dishes (Aam Ras) keep "cold water". Two layouts exist in the descriptions: <ol><li>..</li></ol> and numbered lines separated by <br>
(some combos); both are handled, and running it twice changes nothing.
Used by tools/fetch-live-descriptions.py (so a re-fetch keeps the new order) and runnable on its own:
    python tools/water_first_steps.py            rewrites product-descriptions.js in place and prints what changed
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EMPTY = re.compile(r'^\s*(?:\d+\s*\.?\s*)?Empty\s+contents?\b', re.I)
REMOVE = re.compile(r'^\s*(?:\d+\s*\.?\s*)?Remove\s+(?:the\s+)?oxygen\s+absorber', re.I)
ADD = re.compile(r'^\s*(?:\d+\s*\.?\s*)?Add\s+(\d+\s?ml)\s+(?:of\s+)?(?:(boiling|hot|cold)\s+)?water', re.I)
NUM = re.compile(r'^\s*\d+\s*\.?\s*')


def _new_three(add_line, end):
    """the three reordered steps (text only); end = the closing punctuation the old lines used ('.' or '')"""
    m = ADD.match(add_line.strip())
    amt, kind = m.group(1), (m.group(2) or 'hot').lower()
    cold = kind == 'cold'
    water = 'cold' if cold else 'boiling'
    return ['Add %s %s water into a bowl%s' % (amt, water, end),
            'Open the pouch and remove the oxygen absorber%s' % end,
            'Empty the contents into the %swater%s' % ('' if cold else 'boiling ', end)]


def _is_steps(lines):
    return len(lines) >= 3 and EMPTY.match(lines[0]) and REMOVE.match(lines[1]) and ADD.match(lines[2])


def _fix_ol(m):
    items = re.findall(r'<li>(.*?)</li>', m.group(1), re.S)
    if not _is_steps(items):
        return m.group(0)
    end = '.' if items[2].rstrip().endswith('.') else ''
    new = _new_three(items[2], end) + items[3:]
    return '<ol>' + ''.join('<li>%s</li>' % t for t in new) + '</ol>'


def _fix_br(m):
    """<p>...first line<br>\\nsecond line<br>...</p>  (a dish name may sit in the same paragraph, before the steps)"""
    inner = m.group(1)
    parts = re.split(r'(<br\s*/?>\s*)', inner)            # text, separator, text, separator ...
    texts, seps = parts[0::2], parts[1::2]
    for i, t in enumerate(texts):
        if EMPTY.match(re.sub(r'<[^>]+>', '', t).strip()):
            break
    else:
        return m.group(0)
    if i + 2 >= len(texts):
        return m.group(0)
    plain = [re.sub(r'<[^>]+>', '', x).strip() for x in texts[i:i + 3]]
    if not (REMOVE.match(plain[1]) and ADD.match(plain[2])):
        return m.group(0)
    end = '.' if plain[2].rstrip().endswith('.') else ''
    three = _new_three(plain[2], end)
    out = list(texts)
    for k in range(3):
        out[i + k] = '%d.%s' % (k + 1, three[k])
    for k in range(i + 3, len(out)):
        t = out[k]
        if NUM.match(t) and not re.match(r'^\s*<', t):
            out[k] = '%d.%s' % (k - i + 1, NUM.sub('', t))
    res = out[0]
    for s, t in zip(seps, out[1:]):
        res += s + t
    return '<p>' + res + '</p>' if m.group(0).startswith('<p>') else res


LOOSE = re.compile(r'(1\.\s*)Empty\s+content[^<]*<br>\s*2\.\s*Remove[^<]*<br>\s*3\.\s*(Add\s+\d+\s?ml[^<]*?)(?=<br>|</|$)', re.I | re.S)


def _fix_loose(m):
    """the same three numbered lines when they sit loose after a bold dish name (not inside their own <p>)"""
    end = '.' if m.group(2).rstrip().endswith('.') else ''
    t = _new_three(m.group(2), end)
    return '1.%s<br>\n2.%s<br>\n3.%s' % (t[0], t[1], t[2])


def water_first(html):
    html = re.sub(r'<ol>(.*?)</ol>', _fix_ol, html, flags=re.S)
    html = LOOSE.sub(_fix_loose, html)
    html = re.sub(r'<p>((?:(?!</p>).)*?Empty\s+content(?:(?!</p>).)*?)</p>', _fix_br, html, flags=re.S | re.I)
    return html


def main():
    p = ROOT / 'product-descriptions.js'
    s = p.read_text(encoding='utf-8')
    head_end = s.index('window.PRODUCT_DESCRIPTIONS = ') + len('window.PRODUCT_DESCRIPTIONS = ')
    data = json.loads(s[head_end:].rstrip().rstrip(';'))
    changed = 0
    for k, v in data.items():
        new = water_first(v['html'])
        if new != v['html']:
            changed += 1; v['html'] = new
        if re.search(r'Empty\s+Content', v['html'], re.I):
            print('NOT CONVERTED:', k)
    p.write_text(s[:head_end] + json.dumps(data, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
    print('descriptions changed:', changed, '| of', len(data))


if __name__ == '__main__':
    main()
