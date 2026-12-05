/**
 * DRACONIA · MIS XV AÑOS — Servicio para guardar en Google Drive las fotos de la cámara de invitados.
 *
 * Publicar como «Aplicación web»:
 *   Ejecutar como: Yo (el propietario)
 *   Quién tiene acceso: Cualquier persona
 *
 * Carpeta de destino:
 *   - Si en Propiedades del script existe CARPETA_ID, se usa esa carpeta.
 *   - Si no, se usa CARPETA_DESTINO del archivo Config.gs (no se sube al repositorio público).
 *   - Si no existe, la primera foto crea la carpeta «Draconia XV · Fotos de invitados» en tu Drive
 *     y guarda su ID automáticamente en CARPETA_ID.
 *
 * Responde siempre JSON. Solo dice { ok: true, id } cuando Drive ya creó el archivo.
 */
var MAX_BYTES = 10 * 1024 * 1024;     // 10 MB por foto
var MAX_POR_MINUTO = 40;               // freno sencillo contra abusos
var NOMBRE_CARPETA = 'Draconia XV · Fotos de invitados';

function doGet() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('CARPETA_ID') || (typeof CARPETA_DESTINO !== 'undefined' ? CARPETA_DESTINO : '');
  var lista = false;
  if (id) { try { DriveApp.getFolderById(id).getName(); lista = true; } catch (e) {} }
  return json_({ ok: true, servicio: 'draconia-fotos', carpetaConfigurada: !!id, carpetaAccesible: lista });
}

function doPost(e) {
  try {
    var datos = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (datos.accion !== 'subirFoto') throw new Error('Acción no reconocida.');
    if (datos.mime !== 'image/jpeg') throw new Error('Solo se aceptan fotografías JPG.');
    var b64 = String(datos.datos || '');
    if (!b64 || !/^[A-Za-z0-9+/]+=*$/.test(b64)) throw new Error('La fotografía no llegó completa.');

    var bytes = Utilities.base64Decode(b64);
    if (bytes.length < 1000) throw new Error('La fotografía está vacía.');
    if (bytes.length > MAX_BYTES) throw new Error('La fotografía es demasiado grande.');
    if ((bytes[0] & 0xff) !== 0xff || (bytes[1] & 0xff) !== 0xd8) throw new Error('El archivo no es una fotografía JPG válida.');

    limitar_();

    var invitado = String(datos.invitado || '').replace(/[^\wÀ-ÿ .-]/g, '').trim().slice(0, 60);
    var fecha = Utilities.formatDate(new Date(), 'Europe/London', 'yyyy-MM-dd_HH-mm-ss');
    var nombre = 'Draconia_' + fecha + (invitado ? '_' + invitado.replace(/\s+/g, '-') : '') + '.jpg';

    var archivo = carpeta_().createFile(Utilities.newBlob(bytes, 'image/jpeg', nombre));
    if (invitado) archivo.setDescription('Foto compartida por ' + invitado);
    return json_({ ok: true, id: archivo.getId(), nombre: nombre });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function carpeta_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('CARPETA_ID') || (typeof CARPETA_DESTINO !== 'undefined' ? CARPETA_DESTINO : '');
  if (id) return DriveApp.getFolderById(id);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    id = props.getProperty('CARPETA_ID');
    if (id) return DriveApp.getFolderById(id);
    var nueva = DriveApp.createFolder(NOMBRE_CARPETA);
    props.setProperty('CARPETA_ID', nueva.getId());
    return nueva;
  } finally {
    lock.releaseLock();
  }
}

function limitar_() {
  var cache = CacheService.getScriptCache();
  var clave = 'n_' + Math.floor(Date.now() / 60000);
  var n = Number(cache.get(clave) || 0) + 1;
  cache.put(clave, String(n), 120);
  if (n > MAX_POR_MINUTO) throw new Error('Hay muchas fotos subiéndose en este momento. Intenta de nuevo en un minuto.');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Ejecuta esta función UNA vez desde el editor para autorizar el acceso a Drive y crear la carpeta. */
function autorizarYCrearCarpeta() {
  var c = carpeta_();
  Logger.log('Carpeta lista: ' + c.getName() + ' — ' + c.getUrl());
}
