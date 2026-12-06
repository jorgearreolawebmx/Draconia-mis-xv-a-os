"""Crea versiones ligeras (WebP) de las imágenes PNG de la invitación, al tamaño en que se muestran.

Los PNG originales se quedan intactos en assets/ (y en ../_original). El diseño apunta a los .webp
mediante reacomodar_diseno.py. Uso:  python -I herramientas/optimizar_assets.py
"""
import json, os, sys
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)

# Ancho máximo en que se dibuja cada imagen (px de diseño; 1080 = ancho del teléfono a resolución completa).
anchos = {}
diseno = json.load(open('design.json', encoding='utf-8'))
def recorre(o):
    if isinstance(o, dict):
        src = o.get('src')
        if isinstance(src, str) and src.endswith('.webp') and os.path.exists(src[:-5] + '.png'):
            src = src[:-5] + '.png'
        if isinstance(src, str) and src.endswith('.png'):
            anchos[src] = max(anchos.get(src, 0), float(o.get('w') or o.get('width') or 1080))
        for v in o.values(): recorre(v)
    elif isinstance(o, list):
        for v in o: recorre(v)
recorre(diseno)
anchos.setdefault('assets/icono_musical_esmeralda_con_serpiente.png', 200)

total_antes = total_despues = 0
for src, w in sorted(anchos.items()):
    if not os.path.exists(src):
        print('falta', src); continue
    im = Image.open(src)
    destino_w = int(min(im.width, max(320, min(1280, w * 1.25))))
    if destino_w < im.width:
        im = im.resize((destino_w, round(im.height * destino_w / im.width)), Image.LANCZOS)
    out = src[:-4] + '.webp'
    alfa = im.mode in ('RGBA', 'LA') or 'transparency' in im.info
    im = im.convert('RGBA' if alfa else 'RGB')
    im.save(out, 'WEBP', quality=82, method=6, alpha_quality=90)
    a, d = os.path.getsize(src), os.path.getsize(out)
    total_antes += a; total_despues += d
    print(f'{os.path.basename(out):60s} {destino_w:5d}px  {a/1e6:5.2f} MB -> {d/1e3:6.0f} KB')
print(f'TOTAL {total_antes/1e6:.1f} MB -> {total_despues/1e6:.2f} MB')
