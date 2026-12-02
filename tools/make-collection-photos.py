"""make-collection-photos.py: the pictures of the homepage "Our Collections" circles and the "Why Magic Meals is different" poster.

    python tools/make-collection-photos.py

Source: tools/collection-sources/<name>.webp, realistic top-down food photographs made on 2 Dec 2026 with Canva's image generator
(no bread, roti, naan or papad anywhere: we do not sell any), kept here at full size (1024 px).
Output: assets/collections/<name>.webp   600 x 600, a centre square of the photo, shown inside a circle (main.js renderCategories)
        assets/story/mountain-meal.webp  the poster picture next to the "Why Magic Meals is different" text (main.js renderWhyDifferent)
Combos is two photos shown half and half (combos-left / combos-right).
After a change: python tools/theme-media.py list, then upload (or `replace` for a file that is already in Shopify Files).
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'collection-sources')
OUT = os.path.join(ROOT, 'assets', 'collections')
os.makedirs(OUT, exist_ok=True)
SIZE = 600
CIRCLES = {   # circle name: (source file, zoom: 1 = the whole square, 0.9 = the middle 90 percent)
    'combos-left': ('rajma-masala', 0.92), 'combos-right': ('jeera-rice', 0.92),
    'breakfast': ('kanda-poha', 0.96), 'meals': ('paneer-butter-masala', 0.96), 'rice': ('veg-biryani', 0.96),
    'dals': ('dal-makhani', 0.96), 'soups': ('tomato-soup', 0.96), 'desserts': ('gajar-halwa', 0.96), 'all': ('food-spread', 0.9),
}
for name, (src, zoom) in CIRCLES.items():
    im = Image.open(os.path.join(SRC, src + '.webp')).convert('RGB')
    s = int(min(im.size) * zoom); x0, y0 = (im.width - s) // 2, (im.height - s) // 2
    im.crop((x0, y0, x0 + s, y0 + s)).resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=88, method=6)
    print(name, '<-', src, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB')
os.makedirs(os.path.join(ROOT, 'assets', 'story'), exist_ok=True)
p = Image.open(os.path.join(SRC, 'mountain-meal.webp')).convert('RGB')
p.save(os.path.join(ROOT, 'assets', 'story', 'mountain-meal.webp'), 'WEBP', quality=88, method=6)
print('story poster', p.size, os.path.getsize(os.path.join(ROOT, 'assets', 'story', 'mountain-meal.webp')) // 1024, 'KB')
