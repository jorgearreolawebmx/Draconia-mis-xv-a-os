# -*- coding: utf-8 -*-
"""
Reacomoda el diseño exportado por Weddit Studio para la invitación de Draconia.

Lee  ../_original/design.json  (la exportación sin tocar) y escribe  ../design.json  y  ../design.js.

Qué hace:
  * Alarga la mesa INVITACIÓN (19015 → 21450 px) para abrir espacio a secciones nuevas
    (bienvenida, trasladores, padrinos, galería y video final) sin amontonar nada.
  * Mueve cada objeto a su nueva posición. Las imágenes solo se trasladan o se escalan
    de forma PROPORCIONAL (el alto se calcula siempre a partir del ancho): nunca se deforman.
  * No borra ningún objeto ni cambia ninguna imagen.
  * Portada: el sobre ya no tiene sonido propio (la música de la invitación arranca al tocar el sello).

Uso (desde la carpeta del sitio):
    python herramientas/reacomodar_diseno.py
"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
SITIO = os.path.dirname(AQUI)
ORIGEN = os.path.join(SITIO, '..', '_original', 'design.json')
if len(sys.argv) > 1:
    ORIGEN = sys.argv[1]

ALTO_NUEVO = 21450

# id -> (x, y, ancho) en píxeles de diseño. El alto se deriva del ancho para conservar la proporción.
# Los rectángulos (vectores) pueden recibir además un alto propio: (x, y, ancho, alto).
POSICIONES = {
    # 1. Portada interior (sin cambios de posición)
    # 3. Raspa para revelar: marco y tres sellos (+710)
    'image_xlejvhiza': ('+', 710),
    'image_5td9pj6sx': ('+', 710),
    'image_wqbqan1ag': ('+', 710),
    'image_h9d7ke2bs': ('+', 710),
    # 4. Fotografía del baile (+744)
    'image_r2ielubcr': ('+', 744),
    # 6. Ceremonia: fondo, copa y panel ampliado proporcionalmente
    'rect_69sbougyz': (-65, 4900, 1188, 1120),
    'image_uma4l821d': (425, 5000, 230),
    'image_dd4orxurx': (60, 5300, 960),
    # 7. Recepción
    'rect_u8hgv3v21': (-65, 6020, 1188, 1120),
    'image_jofhk0yr2': (423, 6120, 234),
    'image_9dn8i5yr2': (60, 6420, 960),
    # 8. Programa: pergamino y sus diez sellos (+463)
    'image_ceo5y9k9n': ('+', 463),
    'image_9goegz5pc': ('+', 463), 'image_knqx1kdgp': ('+', 463), 'image_4kf2ivf2u': ('+', 463),
    'image_bxcpdlfee': ('+', 463), 'image_iljxozfqm': ('+', 463), 'image_c20ab0g5i': ('+', 463),
    'image_5q7o0sgzy': ('+', 463), 'image_adce63hau': ('+', 463), 'image_nuizovhmn': ('+', 463),
    'image_cqdc5whye': ('+', 463),
    # 9. Código de vestimenta (+472)
    'image_irk3271pu': ('+', 472),
    # 11. Galería: marco esmeralda con retrato (+1281)
    'image_f1zkmetpi': ('+', 1281),
    'image_hw1sm6pv3': ('+', 1281),
    # 12. Mesa de regalos
    'rect_vqw9gfb23': (-8, 13340, 1097, 1840),
    'image_z0zpxb0u3': (124, 13560, 833),
    'image_1f1m3auhp': (-198, 14140, 1475),
    # 13. Carta
    'image_lm04but8d': (129, 15400, 811),
    # 14. Confirmación de asistencia: placa y perilla ampliadas juntas (factor 560/403)
    'image_f9dffvn68': (260, 16860, 560),
    'image_eciqgsn63': (260 + (608.288 - 339.351) * 560 / 403.183, 16860 + (13567.395 - 13552.155) * 560 / 403.183, 117.231 * 560 / 403.183),
    # 15. Cámara
    'image_asn9xg49y': (295, 17660, 490),
    # 17. Tarjeta de agradecimiento
    'image_xemtcvwnj': (0, 19320, 1079),
    # 18. Sello final
    'image_tlnjc56g4': (377, 20950, 326),
}


def main():
    with open(ORIGEN, encoding='utf-8') as f:
        d = json.load(f)
    inv = d['workspaces']['invitation']
    inv['height'] = ALTO_NUEVO
    vistos = set()
    for capa in inv['layers']:
        for o in capa['objects']:
            regla = POSICIONES.get(o['id'])
            if regla is None:
                continue
            vistos.add(o['id'])
            if regla[0] == '+':
                o['y'] = o['y'] + regla[1]
                continue
            proporcion = o['h'] / o['w']
            o['x'], o['y'], ancho = regla[0], regla[1], regla[2]
            if o['type'] == 'rect' and len(regla) == 4:
                o['w'], o['h'] = ancho, regla[3]
            else:
                o['w'], o['h'] = ancho, ancho * proporcion
    faltan = set(POSICIONES) - vistos
    if faltan:
        raise SystemExit('No se encontraron estos objetos: %s' % ', '.join(sorted(faltan)))

    # Portada: el sobre se abre sin su propio audio (la música empieza con el toque).
    for clip in d.get('intro', {}).get('clips', []):
        clip['muted'] = True
    for capa in d['workspaces']['intro']['layers']:
        for o in capa['objects']:
            if o['type'] == 'video':
                o['muted'] = True

    # Versiones ligeras (herramientas/optimizar_assets.py): WebP al tamaño de pantalla y videos recomprimidos.
    LIGEROS = {
        'assets/abrir_sobre_verde_esmeralda_bcb72b9e.mp4': 'assets/media/sobre-abriendo.mp4',
        'assets/draconia_fondo_lento2.mp4': 'assets/media/fondo-lento.mp4',
    }
    def aligera(o):
        if isinstance(o, dict):
            src = o.get('src')
            if isinstance(src, str):
                nuevo = LIGEROS.get(src) or (src[:-4] + '.webp' if src.endswith('.png') else None)
                if nuevo and os.path.exists(os.path.join(SITIO, nuevo)):
                    o['src'] = nuevo
            for v in o.values(): aligera(v)
        elif isinstance(o, list):
            for v in o: aligera(v)
    aligera(d)

    d['projectName'] = 'Draconia · Mis XV años'
    texto = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    with open(os.path.join(SITIO, 'design.json'), 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    with open(os.path.join(SITIO, 'design.js'), 'w', encoding='utf-8') as f:
        f.write('/* Generado por Weddit Studio 0.14.3 y reacomodado por herramientas/reacomodar_diseno.py */\n')
        f.write('window.WEDDIT_STUDIO_DESIGN = ' + texto + ';\n')
        f.write('window.INVITAVECTOR_DESIGN = window.WEDDIT_STUDIO_DESIGN;\n')
    print('Listo: mesa de invitacion de %d px, %d objetos reubicados.' % (ALTO_NUEVO, len(vistos)))


if __name__ == '__main__':
    main()
