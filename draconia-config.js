/*
 * ============================================================================
 *  DRACONIA · MIS XV AÑOS — CONFIGURACIÓN EDITABLE
 * ============================================================================
 *  Todo lo que puede cambiar está aquí. No hace falta tocar draconia.js.
 *  Guarda el archivo y recarga la invitación para ver los cambios.
 */
window.DRACONIA_CONFIG = {

  /* ---------------------------------------------------------------- FECHA
   * La cuenta regresiva y la tarjeta de raspar usan ESTA misma fecha.
   * Es la que trae la cuenta regresiva del diseño de Weddit (18 de diciembre de 2027).
   * Para cambiarla: fecha 'AAAA-MM-DD' y hora 'HH:MM' (hora local del Reino Unido).
   * Si la dejas vacía (''), se toma otra vez la fecha del diseño de Weddit.
   */
  evento: {
    fecha: '2027-12-18',
    hora: '12:00',
    zonaHoraria: 'Europe/London'
  },

  /* ---------------------------------------------------------------- MÚSICA
   * El archivo ya viene recortado: termina en 3:47 con un fundido suave, sin la
   * parte hablada del final.
   * `inicio`: segundo exacto en el que empieza a sonar (ejemplo 1:23 → 83).
   */
  musica: {
    archivo: 'assets/media/musica-draconia.mp3',
    inicio: 0,
    fundidoEntrada: 1.2,          // segundos de entrada suave (donde el navegador lo permita)
    volumen: 0.85
  },

  /* ---------------------------------------------------------------- UBICACIONES
   * Copa 1 → ceremonia. Copa 2 → recepción. No intercambiar.
   */
  ceremonia: {
    etiqueta: 'Ceremonia religiosa',
    lugar: 'Gloucester Cathedral',
    hora: '12:00 h · Mediodía',
    direccion: ['12 College Green, Gloucester,', 'Gloucestershire, GL1 2LX, Reino Unido'],
    mapa: 'https://www.google.com/maps/search/?api=1&query=Gloucester+Cathedral%2C+12+College+Green%2C+Gloucester+GL1+2LX',
    texto: 'Acompáñame a dar gracias por esta nueva etapa de mi vida. Tu presencia hará aún más especial este momento.'
  },
  recepcion: {
    etiqueta: 'Recepción y fiesta',
    lugar: 'Alnwick Castle',
    hora: '19:00 h · Recepción',
    direccion: ['Alnwick, Northumberland,', 'NE66 1NQ, Reino Unido'],
    mapa: 'https://www.google.com/maps/search/?api=1&query=Alnwick+Castle%2C+Alnwick+NE66+1NQ',
    texto: 'Después de la ceremonia, te espero en el castillo para continuar celebrando una noche llena de magia, alegría y recuerdos inolvidables.'
  },

  /* ---------------------------------------------------------------- PROGRAMA
   * Horarios provisionales. Entre Gloucester y Alnwick hay varias horas de
   * camino: por eso la salida es a las 14:00 y la recepción a las 19:00.
   * El pergamino tiene diez sellos: se usan los diez renglones de esta lista.
   */
  programa: [
    { hora: '12:00', titulo: 'Ceremonia religiosa', texto: 'Acompáñame a dar gracias por esta nueva etapa de mi vida.' },
    { hora: '13:00', titulo: 'Fotografías y despedida', texto: 'Un momento para compartir y conservar recuerdos especiales.' },
    { hora: '14:00', titulo: 'Salida hacia Alnwick', texto: 'Comienza el viaje hacia el castillo.' },
    { hora: '19:00', titulo: 'Recepción en el castillo', texto: 'Sean todos bienvenidos a esta noche tan especial.' },
    { hora: '19:30', titulo: 'Entrada de la quinceañera', texto: 'La protagonista de esta noche hace su gran entrada.' },
    { hora: '20:00', titulo: 'Banquete', texto: 'Compartamos una cena llena de buenos momentos.' },
    { hora: '21:00', titulo: 'Brindis', texto: 'Levantemos nuestras copas por los sueños y el futuro.' },
    { hora: '21:30', titulo: 'Vals de XV años', texto: 'Un baile inolvidable para celebrar esta nueva etapa.' },
    { hora: '22:00', titulo: '¡Que comience la fiesta!', texto: 'Bailemos y celebremos juntos.' },
    { hora: '✦', titulo: 'Gran final', texto: 'Un último hechizo para despedir la noche.' }
  ],

  /* ---------------------------------------------------------------- PADRINOS */
  padrinos: [
    { nombre: 'Peter Pettigrew', apodo: 'Colagusano' },
    { nombre: 'Bellatrix Lestrange', apodo: '' }
  ],

  /* ---------------------------------------------------------------- MESA DE REGALOS
   * PENDIENTE: pega aquí el enlace de cada lista cuando exista.
   * Mientras esté vacío, el botón avisa con elegancia que la lista se publicará pronto.
   */
  regalos: {
    amazon: '',
    liverpool: ''
  },

  /* ---------------------------------------------------------------- CONFIRMACIÓN (WhatsApp) */
  rsvp: {
    whatsapp: '529613805924',      // Jorge Isaac · 961 380 5924 (52 = México)
    mensajeSi: 'Hola, soy {NOMBRE}. Quiero confirmar mi asistencia a los XV años de Draconia. ¡Muchas gracias por la invitación!',
    mensajeNo: 'Hola, soy {NOMBRE}. Lamento mucho no poder acompañarlos en los XV años de Draconia. ¡Muchas gracias por la invitación y les deseo una noche mágica!'
  },

  /* ---------------------------------------------------------------- CÁMARA → GOOGLE DRIVE
   * PENDIENTE: URL de la aplicación web de Google Apps Script (termina en /exec).
   * Ver apps-script/INSTRUCCIONES-DRIVE.md. Sin esta URL la cámara funciona
   * (tomar, ver, repetir, descargar) pero NO sube nada ni finge haber subido.
   */
  drive: {
    urlServicio: 'https://script.google.com/macros/s/AKfycbxGZra5Doi82EGuYb7RhYFWzZOMpmwdPrbfU4Y5R4K1fW7AbDXmWY2OwTY_6CFsm4-xmQ/exec',
    calidadJpg: 0.88,
    ladoMaximo: 1600
  },

  /* ---------------------------------------------------------------- GALERÍA
   * Las fotografías están en assets/galeria/. Para agregar más, súbelas a esa
   * carpeta y añade su nombre aquí.
   */
  galeria: [
    { src: 'assets/galeria/draconia-01.webp', alt: 'Draconia bailando en la cámara de las serpientes' },
    { src: 'assets/galeria/draconia-02.webp', alt: 'Draconia en el jardín del castillo' },
    { src: 'assets/galeria/draconia-03.webp', alt: 'Draconia como jugadora de Quidditch' },
    { src: 'assets/galeria/draconia-04.webp', alt: 'Draconia frente al castillo' },
    { src: 'assets/galeria/draconia-05.webp', alt: 'Draconia sentada en el jardín' },
    { src: 'assets/galeria/draconia-06.webp', alt: 'Draconia con su vestido esmeralda' },
    { src: 'assets/galeria/draconia-07.webp', alt: 'Draconia con un ramo de flores blancas' },
    { src: 'assets/galeria/draconia-08.webp', alt: 'Draconia sonriendo entre filigranas' },
    { src: 'assets/galeria/draconia-09.webp', alt: 'Retrato de Draconia en vestido de gala' },
    { src: 'assets/galeria/draconia-10.webp', alt: 'Draconia en la balaustrada del jardín' },
    { src: 'assets/galeria/draconia-11.webp', alt: 'Draconia con uniforme de Quidditch al atardecer' },
    { src: 'assets/galeria/draconia-12.webp', alt: 'Draconia con suéter de Slytherin en el jardín' }
  ]
};
