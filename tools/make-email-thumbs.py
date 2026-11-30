"""Small product pictures for the order emails: email-thumbs/<product id>.jpg (240 x 240, soft white background, about 10-20 KB each).
The order emails (api/_lib/ordermail.js) show one picture next to every item; they load it from <website>/email-thumbs/<id>.jpg.
Source = the product's own `img` in main.js (pouch front for a dish, the plate photo for a combo).

    python tools/make-email-thumbs.py        (re-run after adding a product, then commit email-thumbs/)
"""
import re
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'email-thumbs'
SIZE = 240


def products():
    cur, found = None, {}
    for line in (ROOT / 'main.js').read_text(encoding='utf-8').splitlines():
        m = re.match(r"\s+id: '([^']+)',\s*$", line)
        if m:
            cur = m.group(1)
            continue
        m = re.match(r"\s+img: '([^']+)'", line)
        if m and cur and cur not in found:
            found[cur] = m.group(1)
    return found


def thumb(src, dst):
    im = Image.open(src)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        bg = Image.new('RGB', im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[-1])
        im = bg
    else:
        im = im.convert('RGB')
    # pouch art has transparent margins: crop to what is drawn, then centre on a square with a little air around it
    box = Image.eval(im.convert('L'), lambda v: 0 if v > 250 else 255).getbbox()
    if box:
        im = im.crop(box)
    w, h = im.size
    pad = 0.08 if (w / h) < 1.2 else 0.0
    inner = int(SIZE * (1 - 2 * pad))
    k = min(inner / w, inner / h) if pad else max(SIZE / w, SIZE / h)
    im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    sheet = Image.new('RGB', (SIZE, SIZE), (255, 255, 255))
    sheet.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    sheet.save(dst, 'JPEG', quality=84, optimize=True, progressive=True)


def main():
    OUT.mkdir(exist_ok=True)
    made, missing = 0, []
    for pid, rel in sorted(products().items()):
        src = ROOT / rel
        if not src.exists():
            missing.append((pid, rel))
            continue
        thumb(src, OUT / (pid + '.jpg'))
        made += 1
    total = sum(f.stat().st_size for f in OUT.glob('*.jpg'))
    print(f'{made} thumbnails written to email-thumbs/ ({total // 1024} KB in all); missing sources: {missing}')


if __name__ == '__main__':
    sys.exit(main())
