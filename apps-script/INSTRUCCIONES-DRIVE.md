# Cámara de invitados → Google Drive (Draconia XV)

La cámara de la invitación ya está terminada: pide permiso, toma la foto, muestra la vista previa y permite repetirla o aceptarla.
Lo único que falta es **la URL del servicio** que recibe las fotos y las guarda en tu Drive.
Mientras no esté, la invitación **no finge** haber subido nada: ofrece descargar la foto.

## Pasos (10 minutos, una sola vez)

1. Entra a https://script.google.com con la cuenta de Google donde quieres guardar las fotos y crea un **Proyecto nuevo**.
   Nómbralo «Draconia XV · Fotos».
2. Borra lo que trae `Código.gs` y pega el contenido de `apps-script/Code.gs`.
3. (Opcional) Si quieres una carpeta específica: crea la carpeta en Drive, copia su ID
   (lo que va después de `/folders/` en la dirección) y en **Configuración del proyecto → Propiedades del script**
   agrega `CARPETA_ID` = ese ID. Si no lo haces, se crea sola la carpeta «Draconia XV · Fotos de invitados».
4. Arriba elige la función `autorizarYCrearCarpeta` y presiona **Ejecutar**. Google te pedirá permiso para usar Drive: acéptalo.
5. **Implementar → Nueva implementación → Tipo: Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
6. Copia la **URL de la aplicación web** (termina en `/exec`).
7. Pégala en `draconia-config.js`:

   ```js
   drive: {
     urlServicio: 'https://script.google.com/macros/s/XXXXXXXX/exec',
   ```

8. Prueba: abre la invitación desde el teléfono, toma una foto y acéptala. El mensaje de éxito solo aparece
   cuando Drive confirma que guardó el archivo (responde `{ ok: true, id }`).

## Qué necesito que me mandes

- La **URL /exec** del paso 6 (no es una contraseña; es pública por diseño).
- Opcional: el **ID de la carpeta** si quieres una carpeta concreta (no hace falta si dejas que se cree sola).

No hay credenciales privadas en el código: el servicio corre con tu cuenta dentro de Google y la invitación solo conoce la URL.

## Seguridad incluida

- Solo acepta fotos JPG reales (revisa la firma del archivo) de hasta 10 MB.
- Freno de 40 fotos por minuto para evitar abusos.
- Las fotos quedan privadas en tu Drive (no se comparten con nadie automáticamente).
