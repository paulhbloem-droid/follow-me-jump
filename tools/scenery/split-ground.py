# after baking the "ground" sheet: gives every ground strip its own file (art/s/g_<name>.webp), so a tablet only holds the ones on screen
import json, os
from PIL import Image
p = 'art/s/meta.json'; m = json.load(open(p)); im = Image.open('art/s/ground.webp').convert('RGBA')
for n, v in m['ground'].items():
    x, y, w, h = v[:4]; im.crop((x, y, x + w, y + h)).save(f'art/s/g_{n}.webp', quality=86, method=6); v[0] = v[1] = 0
json.dump(m, open(p, 'w')); os.remove('art/s/ground.webp')
