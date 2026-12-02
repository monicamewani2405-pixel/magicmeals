"""replace-jain-paneer-backs.py: installs the new back mockups (2 Dec 2026) of Jain Paneer Bhurji and Jain Paneer Butter Masala.

    python tools/replace-jain-paneer-backs.py

Source: incoming-backs/JAIN/JAIN/PANEER BHURJI 2.png and PANEER BUTTER MASALA 2.png (the designers' new Jain backs, 2056 x 2826).
Writes: pouch-art/<slug>-back-processed.png    1024x1600, used by main.js (imgBack) and the product page
        pouch-art/tex/<slug>-back-1280.webp and -800.webp   the 3D viewer textures (fitted to the Jain front's silhouette, same as fit-backs.py)
The old files were copied to _old-backs/dec2-paneer-jain/ first. The printed artwork is never edited: only fitted and resampled.
The nutrition pictures are made separately: python tools/nutrition-card.py <slug> "<file>.png".
"""
import importlib.util, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)

def load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

fb = load('fit_backs', 'fit-backs.py'); rb = load('replace_backs', 'replace-backs.py')
fb.ASSET_NAME.update({'jain-paneer-bhurji': 'paneer_bhurji_jain', 'jain-paneer-butter-masala': 'paneer_butter_masala_jain'})
SRC = {'jain-paneer-bhurji': 'PANEER BHURJI 2.png', 'jain-paneer-butter-masala': 'PANEER BUTTER MASALA 2.png'}

for slug, f in SRC.items():
    path = os.path.join(ROOT, 'incoming-backs', 'JAIN', 'JAIN', f)
    # 1. the 1024x1600 canvas picture
    canvas = rb.place_on_canvas(Image.open(path))
    canvas.save(os.path.join(ROOT, 'pouch-art', f'{slug}-back-processed.png'), 'PNG', optimize=True)
    # 2. the 3D viewer textures
    for name, (W, H, budget) in fb.SIZES.items():
        front = fb.place_front(fb.asset(slug, 'front'), W, H)
        back, stx, sty, exp = fb.fit_back(path, front, W, H)
        if back is None:
            sys.exit(f'{slug}: new back would be stretched {max(stx, sty) * 100:.1f}% (limit 9%), left unchanged')
        data, q = fb.encode(back, budget)
        with open(os.path.join(fb.TEX, f'{slug}-back-{name}.webp'), 'wb') as out: out.write(data)
        print(f'{slug} back-{name}.webp {len(data) / 1024:.0f} KB (q{q}), stretch x {stx * 100:.1f}% y {sty * 100:.1f}%, exposed {exp * 100:.1f}%')
    print(f'{slug}: pouch-art/{slug}-back-processed.png written')
