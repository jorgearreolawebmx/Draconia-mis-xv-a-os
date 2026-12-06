# Draconia · Mis XV años — invitación digital

Exportación de Weddit Studio 0.14.3 terminada a mano: misma estructura (`index.html`, `styles.css`,
`script.js`, `design.js`, `design.json`, `assets/`) más una capa propia de interacciones.

## Archivos

| Archivo | Para qué |
|---|---|
| `draconia-config.js` | **Todo lo editable**: fecha y hora, música, ubicaciones, programa, padrinos, regalos, WhatsApp, Google Drive, galería. |
| `draconia.js` / `draconia.css` | Interacciones y estilo de la capa mágica (no hace falta tocarlos). |
| `design.js` / `design.json` | Diseño de Weddit reacomodado (mesa de 21 450 px). Se regenera con `python herramientas/reacomodar_diseno.py` a partir de `../_original/`. |
| `script.js` | Runtime de Weddit con un único agregado marcado `DRACONIA:` (cerrar la invitación y volver al sobre). |
| `vendor/infinite-gallery.*` | Motor de galería infinita, copiado sin cambios de la invitación de Abril y Ricardo. |
| `apps-script/` | Servicio de Google Apps Script para guardar las fotos de la cámara en Drive + instrucciones. |
| `assets/galeria/` | 12 fotos optimizadas (WebP 1280 px) y miniaturas (`mini/`). |
| `herramientas/optimizar_assets.py` | Crea las versiones WebP ligeras de los PNG (al tamaño en que se muestran). Después correr `reacomodar_diseno.py`, que apunta el diseño a los `.webp` y a los videos ligeros (`media/sobre-abriendo.mp4`, `media/fondo-lento.mp4`). Los PNG y MP4 originales se conservan. |
| `assets/media/` | Música recortada (sin la parte hablada, con fundido), video final 720p y su portada. |

## Probar

- Doble clic en `index.html`, o un servidor local: `python -m http.server 8797` y abrir `http://localhost:8797`.
- `index.html?vista=invitacion` entra directo a la invitación; `?vista=intro` muestra solo el sobre.
- La cámara necesita `https` o `localhost` para pedir permiso; en otro caso usa la cámara del teléfono (botón ◉).

## Pendiente de tu parte

1. **Minuto de inicio de la música** → `musica.inicio` (segundos) en `draconia-config.js`.
2. **Enlaces de mesa de regalos** (Amazon y Liverpool) → `regalos.amazon` y `regalos.liverpool`.
3. **URL del servicio de Drive** → `drive.urlServicio` (ver `apps-script/INSTRUCCIONES-DRIVE.md`).
4. Confirmar la fecha: hoy es **18 de diciembre de 2027, 12:00 (hora de Reino Unido)**, la misma de la cuenta regresiva del diseño.
