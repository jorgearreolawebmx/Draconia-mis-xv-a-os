/*!
 * DRACONIA · MIS XV AÑOS — interacciones sobre la exportación de Weddit Studio 0.14.3
 *
 * No reemplaza nada de Weddit: espera a que la página esté construida («wedditstudio:ready»),
 * toma los objetos por su id y añade una capa propia (textos, paneles, efectos y ventanas).
 * Todos los datos editables viven en draconia-config.js.
 */
(function () {
  'use strict';

  var CFG = window.DRACONIA_CONFIG || {};
  var doc = document, body = doc.body;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W, design, layer, under, realLayer, invBoard, content;

  /* ------------------------------------------------------------------ ids del diseño */
  var ID = {
    musica: 'image_7ptxbl1ex', cuenta: 'countdown_aytf816p0', logo: 'image_zaeqnufz0', divisor: 'image_p1mvglt0j',
    marcoRaspa: 'image_xlejvhiza', sellos: ['image_5td9pj6sx', 'image_wqbqan1ag', 'image_h9d7ke2bs'],
    baile: 'image_r2ielubcr',
    copa1: 'image_uma4l821d', panel1: 'image_dd4orxurx', fondo1: 'rect_69sbougyz',
    copa2: 'image_jofhk0yr2', panel2: 'image_9dn8i5yr2', fondo2: 'rect_u8hgv3v21',
    pergamino: 'image_ceo5y9k9n',
    sellosPrograma: ['image_9goegz5pc', 'image_knqx1kdgp', 'image_4kf2ivf2u', 'image_bxcpdlfee', 'image_iljxozfqm',
      'image_c20ab0g5i', 'image_5q7o0sgzy', 'image_adce63hau', 'image_nuizovhmn', 'image_cqdc5whye'],
    vestimenta: 'image_irk3271pu', marcoGaleria: 'image_f1zkmetpi', retrato: 'image_hw1sm6pv3',
    fondoRegalos: 'rect_vqw9gfb23', regalo: 'image_z0zpxb0u3', marcoRegalos: 'image_1f1m3auhp',
    sobre: 'image_lm04but8d', placa: 'image_f9dffvn68', perilla: 'image_eciqgsn63',
    camara: 'image_asn9xg49y', gracias: 'image_xemtcvwnj', selloFinal: 'image_tlnjc56g4',
    videoIntro: 'video_8xqkocn9v'
  };

  /* ------------------------------------------------------------------ utilidades */
  function el(tag, cls, parent, html) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function obj(id) { return W.get(id); }
  function box(id) {
    var found = null;
    ['invitation', 'intro'].forEach(function (ws) {
      (design.workspaces[ws].layers || []).forEach(function (l) { (l.objects || []).forEach(function (o) { if (o.id === id) found = o; }); });
    });
    return found ? { x: found.x, y: found.y, w: found.w, h: found.h, b: found.y + found.h, cx: found.x + found.w / 2, cy: found.y + found.h / 2 } : null;
  }
  /** Coloca un nodo en la capa de diseño (píxeles de diseño). */
  function place(n, x, y, w, h) {
    n.style.left = x + 'px'; n.style.top = y + 'px';
    if (w != null) n.style.width = w + 'px';
    if (h != null) n.style.height = h + 'px';
    return n;
  }
  function at(cls, x, y, w, h, html, parent) {
    // los fondos oscuros van DEBAJO de las imágenes de Weddit; todo lo demás, encima
    if (!parent && /(^| )dx-plate( |$)/.test(cls)) parent = under;
    return place(el('div', cls, parent || layer, html), x, y, w, h);
  }
  function reveal(n, delay) { n.classList.add('dx-r'); if (delay) n.style.setProperty('--dx-d', delay + 's'); return n; }
  function makeButton(n, label, handler) {
    n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0');
    if (label) n.setAttribute('aria-label', label);
    n.classList.add('dx-on');
    n.addEventListener('click', handler);
    n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(e); } });
    return n;
  }
  var toastTimer;
  function toast(text) {
    var t = doc.querySelector('.dx-toast') || el('div', 'dx-toast', body);
    t.setAttribute('role', 'status');
    t.textContent = text;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 3600);
  }
  function openUrl(url) {
    var w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
  }
  function sparkles(parent, cx, cy, n, spread) {
    if (reduce) return;
    for (var i = 0; i < n; i++) {
      var s = el('span', 'dx-sparkle', parent);
      var a = Math.random() * Math.PI * 2, r = spread * (0.4 + Math.random() * 0.6);
      s.style.left = (cx - 8) + 'px'; s.style.top = (cy - 8) + 'px';
      s.style.setProperty('--sx', Math.cos(a) * r + 'px'); s.style.setProperty('--sy', Math.sin(a) * r + 'px');
      s.style.animationDelay = (Math.random() * 0.25) + 's';
      (function (node) { setTimeout(function () { node.remove(); }, 1700); })(s);
    }
  }

  /* ------------------------------------------------------------------ fecha del evento */
  function tzOffset(zone, t) {
    try {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
      var p = {}; f.formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; });
      return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - t;
    } catch (e) { return 0; }
  }
  function eventDate() {
    var ev = CFG.evento || {};
    var fecha = String(ev.fecha || '').trim();
    // Sin fecha en la configuración se usa la de la cuenta regresiva del diseño de Weddit.
    if (!fecha && design) {
      (design.workspaces.invitation.layers || []).forEach(function (l) { (l.objects || []).forEach(function (o) { if (o.type === 'countdown' && o.cd && o.cd.date) fecha = o.cd.date; }); });
    }
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
    if (!m) return null;
    var hm = /^(\d{1,2}):(\d{2})$/.exec(String(ev.hora || '00:00').trim()) || [0, 0, 0];
    var guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +hm[1], +hm[2]);
    var zone = ev.zonaHoraria || 'Europe/London';
    var t = guess - tzOffset(zone, guess);
    t = guess - tzOffset(zone, t);
    return { t: t, y: +m[1], mo: +m[2], d: +m[3] };
  }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MESES_C = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

  /* ================================================================== MÚSICA */
  var music = (function () {
    var cfg = CFG.musica || {};
    var audio = new Audio();
    audio.preload = 'none';
    audio.src = cfg.archivo || 'assets/media/musica-draconia.mp3';
    // Precarga tranquila: cuando la página y el sobre ya están listos, la música baja en segundo plano.
    function precarga() { if (audio.preload !== 'auto') { audio.preload = 'auto'; try { audio.load(); } catch (e) {} } }
    if (doc.readyState === 'complete') setTimeout(precarga, 1500);
    else window.addEventListener('load', function () { setTimeout(precarga, 1500); }, { once: true });
    var inicio = Math.max(0, +cfg.inicio || 0);
    var targets = [], wanted = false, positioned = false, fadeTimer = 0, heldByVideo = false;

    function paint() {
      var s = audio.paused ? 'pausada' : 'sonando';
      targets.forEach(function (t) {
        t.setAttribute('data-musica', s);
        t.setAttribute('aria-pressed', audio.paused ? 'false' : 'true');
        t.setAttribute('aria-label', audio.paused ? 'Reproducir música' : 'Pausar música');
      });
    }
    function fadeIn() {
      clearInterval(fadeTimer);
      var vol = Math.min(1, Math.max(0, cfg.volumen == null ? 0.85 : +cfg.volumen));
      var dur = Math.max(0, +cfg.fundidoEntrada || 0);
      if (!dur || reduce) { audio.volume = vol; return; }
      var t0 = performance.now();
      try { audio.volume = 0; } catch (e) { /* iOS: volumen fijo */ }
      fadeTimer = setInterval(function () {
        var k = Math.min(1, (performance.now() - t0) / (dur * 1000));
        try { audio.volume = vol * k; } catch (e) { /* ignorar */ }
        if (k >= 1) clearInterval(fadeTimer);
      }, 50);
    }
    function seekStart() {
      try { audio.currentTime = inicio; positioned = true; } catch (e) { /* aún sin metadatos */ }
    }
    audio.addEventListener('loadedmetadata', function () { if (!positioned) seekStart(); });
    // Al terminar el tramo musical vuelve a empezar desde el punto configurado.
    audio.addEventListener('ended', function () { seekStart(); if (wanted) play(); });
    audio.addEventListener('play', paint);
    audio.addEventListener('pause', paint);

    function play() {
      wanted = true; heldByVideo = false;
      if (!positioned && audio.readyState >= 1) seekStart();
      fadeIn();
      var p = audio.play();
      if (p && p.catch) p.catch(function () { wanted = false; paint(); });
      paint();
    }
    function pause() { wanted = false; audio.pause(); paint(); }
    function toggle() { if (audio.paused) play(); else pause(); }
    function restart() { positioned = false; audio.pause(); wanted = false; if (audio.readyState >= 1) seekStart(); paint(); }
    return {
      audio: audio, play: play, pause: pause, toggle: toggle, restart: restart,
      playing: function () { return !audio.paused; },
      /* El video final silencia la música mientras suena con audio, y la devuelve al terminar. */
      holdForVideo: function () { if (!audio.paused) { heldByVideo = true; audio.pause(); wanted = false; paint(); } },
      releaseFromVideo: function () { if (heldByVideo) play(); },
      bind: function (n) { targets.push(n); paint(); }
    };
  })();

  /* ================================================================== PORTADA */
  function setupIntro() {
    var introBoard = doc.querySelector('#iv-intro-frame .iv-artboard');
    var intro = doc.getElementById('iv-intro');
    var v = obj(ID.videoIntro) && obj(ID.videoIntro).querySelector('video');
    if (v) {
      v.muted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      // Portada fija del sobre: aparece al instante; el video se descarga después, sin estorbar la carga inicial.
      v.poster = 'assets/media/sobre-portada.webp';
      var vSrc = v.getAttribute('src');
      if (vSrc && v.readyState < 3) {
        v.preload = 'none'; v.removeAttribute('src'); try { v.load(); } catch (e) {}
        var restored = false;
        var restore = function () { if (restored) return; restored = true; v.preload = 'auto'; v.src = vSrc; try { v.load(); } catch (e) {} };
        doc.addEventListener('pointerdown', restore, { capture: true, once: true });
        doc.addEventListener('keydown', restore, { capture: true, once: true });
        if (doc.readyState === 'complete') setTimeout(restore, 600);
        else window.addEventListener('load', function () { setTimeout(restore, 600); });
        v._dxRestore = restore;
      }
    }

    // Zona táctil sobre el sello de cera del sobre (coordenadas de la mesa de portada, 1080 × 1920).
    var hit = el('button', 'dx-seal-hit', introBoard);
    hit.type = 'button';
    hit.setAttribute('aria-label', 'Tocar el sello para abrir la invitación');
    place(hit, 540 - 250, 1000 - 250, 500, 500);
    var hint = el('div', 'dx-intro-hint', introBoard, 'Toca el sello para descubrir tu invitación<small>Draconia · Mis XV años</small>');
    place(hint, 170, 1330);

    // Botón «Saltar intro»: debajo de «Draconia · Mis XV años» y encima del adorno inferior del sobre.
    var skip = el('button', 'dx-skip', introBoard, 'Saltar intro <span aria-hidden="true">›</span>');
    skip.type = 'button';
    place(skip, 360, 1560, 360, 92);

    // Varita + «¡Revelio!» al tocar el sello.
    var wand = el('div', 'dx-wand', introBoard, '<img src="assets/varita-esmeralda.webp" alt="">');
    place(wand, 303, 330, 900, 300);
    wand.setAttribute('aria-hidden', 'true');
    var spell = el('div', 'dx-spell', introBoard, 'Revelio');
    place(spell, 140, 590, 800, 150);
    spell.setAttribute('aria-hidden', 'true');
    var revelio = new Audio('assets/media/revelio.mp3');
    revelio.preload = 'auto';
    revelio.volume = 1;
    skip.setAttribute('aria-label', 'Saltar la animación y entrar a la invitación');
    setTimeout(function () { skip.classList.add('is-visible'); }, 1400);

    var busy = false;
    function begin(e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      if (busy || W.isOpen()) return;
      busy = true;
      intro.classList.add('dx-casting');
      try { revelio.currentTime = 0; var pr = revelio.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (err) {}
      setTimeout(function () {
        sparkles(introBoard, 540, 1000, 30, 420);
        glow(.9);
      }, reduce ? 0 : 650);
      if (v && v._dxRestore) v._dxRestore();
      setTimeout(function () {
        music.play();                     // el toque del invitado permite que suene la música
        W.intro.start();
      }, reduce ? 0 : 1150);
      setTimeout(function () { intro.classList.remove('dx-casting'); }, reduce ? 0 : 2200);
    }
    hit.addEventListener('click', begin);
    skip.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (W.isOpen()) return;
      busy = true;
      if (!music.playing()) music.play();
      W.intro.skip();
    });
    // Tocar cualquier otra parte del sobre también lo abre (la página de Weddit ya lo hace); aquí solo
    // nos aseguramos de que la música arranque con ese mismo toque.
    doc.addEventListener('wedditstudio:intro-start', function () { busy = true; if (!music.playing()) music.play(); });
    doc.addEventListener('wedditstudio:close', function () { busy = false; });
    // Resplandor verde de transición cuando el sobre termina de abrirse y aparece la invitación.
    doc.addEventListener('wedditstudio:open', function () { glow(1.6); });
  }

  /* Destello esmeralda a pantalla completa. */
  var glowEl = null;
  function glow(dur) {
    if (!glowEl) glowEl = el('div', 'dx-glow', body);
    glowEl.style.animationDuration = (reduce ? .3 : dur) + 's';
    glowEl.classList.remove('is-on'); void glowEl.offsetWidth; glowEl.classList.add('is-on');
  }

  /* ================================================================== HERO: música y cuenta regresiva */
  function setupHero() {
    var icon = obj(ID.musica);
    icon.classList.add('dx-music-target');
    makeButton(icon, 'Reproducir música', function () { music.toggle(); });
    icon.setAttribute('aria-pressed', 'false');
    music.bind(icon);

    var mini = el('button', 'dx-mini-music', body);
    mini.type = 'button';
    mini.addEventListener('click', function () { music.toggle(); });
    music.bind(mini);
    // Botón fijo de música: visible en todo momento mientras la invitación está abierta.
    var heroVisible = true;
    function syncMini() { mini.classList.toggle('is-visible', W.isOpen() && !heroVisible); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { heroVisible = en[en.length - 1].isIntersecting; syncMini(); }).observe(icon);
    } else heroVisible = false;
    doc.addEventListener('wedditstudio:open', syncMini);
    doc.addEventListener('wedditstudio:close', syncMini);
    syncMini();

    // Cuenta regresiva: se reemplaza la de la exportación por una versión con placas.
    var old = obj(ID.cuenta);
    if (old) old.hidden = true;
    var caption = at('dx-cd-caption dx-r', 60, 1400, 960, 44, '');
    var wrap = at('dx-cd dx-r', 79, 1462, 922, 280);
    wrap.style.setProperty('--dx-d', '.15s');
    var units = [['d', 'Días'], ['h', 'Horas'], ['m', 'Minutos'], ['s', 'Segundos']];
    var nums = {};
    units.forEach(function (u, i) {
      if (i) el('div', 'dx-cd-sep', wrap);
      var unit = el('div', 'dx-cd-unit', wrap);
      var plate = el('div', 'dx-cd-plate', unit);
      nums[u[0]] = el('span', 'dx-cd-num', plate, '—');
      el('div', 'dx-cd-label', unit, u[1]);
    });
    wrap.setAttribute('role', 'timer');
    wrap.setAttribute('aria-live', 'off');

    function set(k, v) {
      var n = nums[k];
      if (n.textContent === v) return;
      n.textContent = v;
      if (!reduce) { n.classList.remove('is-tick'); void n.offsetWidth; n.classList.add('is-tick'); }
    }
    function tick() {
      var ev = eventDate();
      if (!ev) {
        caption.textContent = 'Fecha por anunciar';
        ['d', 'h', 'm', 's'].forEach(function (k) { set(k, '—'); });
        wrap.setAttribute('aria-label', 'La fecha del evento se anunciará pronto');
        return;
      }
      var left = Math.max(0, ev.t - Date.now());
      if (left <= 0) {
        caption.textContent = '¡Hoy es la gran noche!';
        ['d', 'h', 'm', 's'].forEach(function (k) { set(k, '00'); });
        return;
      }
      caption.textContent = 'Faltan';
      var s = Math.floor(left / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600); s -= h * 3600;
      var m = Math.floor(s / 60); s -= m * 60;
      set('d', d < 10 ? '0' + d : String(d)); set('h', h < 10 ? '0' + h : String(h));
      set('m', m < 10 ? '0' + m : String(m)); set('s', s < 10 ? '0' + s : String(s));
      wrap.setAttribute('aria-label', 'Faltan ' + d + ' días, ' + h + ' horas y ' + m + ' minutos');
    }
    tick();
    setInterval(function () { if (!doc.hidden) tick(); }, 1000);
  }

  /* ================================================================== BIENVENIDA */
  function setupWelcome() {
    at('dx-plate', 30, 1950, 1020, 650);
    at('dx-over dx-r', 90, 2010, 900, 40, 'Bienvenidos a mi celebración');
    reveal(at('dx-title', 90, 2070, 900, 100, 'Una noche <em>mágica</em>'), .1);
    reveal(at('', 90, 2178, 900, 30, '<span class="dx-rule"></span>'), .2);
    reveal(at('dx-text', 110, 2236, 860, 250,
      'Hay noches que se escriben con tinta de esmeralda y oro. Te invito a celebrar conmigo mis XV años en una velada llena de magia, elegancia y recuerdos inolvidables.'), .3);
    reveal(at('dx-sign', 90, 2470, 900, 90, 'Draconia'), .45);
  }

  /* ================================================================== RASPA PARA REVELAR */
  function setupScratch() {
    var f = box(ID.marcoRaspa);
    var top = f.y;
    reveal(at('dx-ink-title', 120, top + 110, 840, 90, 'Raspa para revelar'));
    reveal(at('dx-ink-text', 150, top + 205, 780, 120, '<i>Hay un secreto esperando ser descubierto…</i>'), .1);

    var ev = eventDate();
    var values = ev ? [String(ev.d), MESES_C[ev.mo - 1], String(ev.y)] : ['?', '?', '?'];
    var labels = ['Día', 'Mes', 'Año'];
    var done = 0;
    var instr = reveal(at('dx-ink-text', 120, 0, 840, 60, 'Desliza tu dedo o el cursor para revelar la fecha'), .2);
    var result = at('dx-ink-text dx-scratch-result', 120, 0, 840, 150);
    result.setAttribute('aria-live', 'polite');

    ID.sellos.forEach(function (id, i) {
      var b = box(id), n = obj(id);
      var size = Math.min(b.w, b.h) * 0.86;
      var disc = at('dx-scratch-disc', b.cx - size / 2, b.cy - size / 2, size, size);
      var val = el('span', 'dx-scratch-val' + (/^\d+$/.test(values[i]) || values[i] === '?' ? '' : ' is-word'), disc, esc(values[i]));
      val.setAttribute('aria-hidden', 'true');
      at('dx-scratch-label', b.x, b.b + 6, b.w, 40, labels[i]);
      instr.style.top = (b.b + 70) + 'px';
      result.style.top = (b.b + 62) + 'px';

      var cv = el('canvas', 'dx-scratch-canvas dx-on', layer);
      place(cv, b.x, b.y, b.w, b.h);
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', 'Sello para raspar: ' + labels[i]);
      var img = n.querySelector('img');
      var ctx = cv.getContext('2d');
      var ready = false, finished = false, drawing = false, last = null, moves = 0;

      function paintSeal() {
        var k = (cv.getBoundingClientRect().width || b.w * 0.4) / b.w;
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.max(40, Math.round(b.w * k * dpr));
        cv.height = Math.max(40, Math.round(b.h * k * dpr));
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, cv.width, cv.height);
        // misma colocación que «cover» en Weddit
        var iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(cv.width / iw, cv.height / ih);
        ctx.drawImage(img, (cv.width - iw * s) / 2, (cv.height - ih * s) / 2, iw * s, ih * s);
        ready = true;
        n.style.visibility = 'hidden';
      }
      if (img.complete && img.naturalWidth) paintSeal(); else img.addEventListener('load', paintSeal, { once: true });

      function pos(e) {
        var r = cv.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height };
      }
      function scratch(p) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.lineWidth = cv.width * 0.24;
        ctx.beginPath();
        ctx.moveTo((last || p).x, (last || p).y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        last = p;
        if (++moves % 6 === 0) check();
      }
      function check() {
        var data = ctx.getImageData(0, 0, cv.width, cv.height).data, clear = 0, total = 0;
        for (var j = 3; j < data.length; j += 4 * 16) { total++; if (data[j] < 40) clear++; }
        if (clear / total > 0.5) finish();
      }
      function finish() {
        if (finished) return;
        finished = true;
        cv.classList.add('is-done');
        val.removeAttribute('aria-hidden');
        sparkles(layer, b.cx, b.cy, 14, b.w * 0.7);
        done++;
        if (done === 3) {
          result.innerHTML = ev
            ? '<b>¡Guarda la fecha!</b>' + ev.d + ' de ' + MESES[ev.mo - 1] + ' de ' + ev.y
            : '<b>Muy pronto</b>La fecha se anunciará en esta invitación';
          result.classList.add('is-shown');
          instr.style.opacity = '0';
        }
      }
      cv.addEventListener('pointerdown', function (e) {
        if (!ready || finished) return;
        drawing = true; last = null;
        try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignorar */ }
        scratch(pos(e));
      });
      cv.addEventListener('pointermove', function (e) { if (drawing) scratch(pos(e)); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { cv.addEventListener(t, function () { if (drawing) { drawing = false; last = null; check(); } }); });
      cv.tabIndex = 0;
      cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (ready) finish(); } });
    });
  }

  /* ================================================================== TRASLADORES Y UBICACIONES */
  function setupPortkeys() {
    var photo = box(ID.baile);
    var y0 = photo.b;
    at('dx-plate dx-plate--solid', 0, y0 - 40, 1080, 440);
    at('dx-over dx-r', 90, y0 + 30, 900, 40, 'Objetos encantados');
    reveal(at('dx-title', 90, y0 + 88, 900, 100, 'Los <em>Trasladores</em>'), .1);
    reveal(at('dx-text', 110, y0 + 200, 860, 170,
      'Un Traslador es un objeto mágico capaz de transportarte a un lugar específico. Toca una de las copas para descubrir tu destino.'), .2);

    [[CFG.ceremonia, ID.copa1, ID.panel1, 'I'], [CFG.recepcion, ID.copa2, ID.panel2, 'II']].forEach(function (row, idx) {
      var info = row[0] || {}, cup = obj(row[1]), cb = box(row[1]), pb = box(row[2]);
      var aura = at('dx-cup-aura', cb.cx - cb.w * 0.85, cb.cy - cb.w * 0.85, cb.w * 1.7, cb.w * 1.7);
      layer.insertBefore(aura, layer.firstChild);
      // pequeñas motas de luz que suben de la copa
      for (var m = 0; m < 6; m++) {
        var mote = at('dx-mote', cb.x + cb.w * (0.25 + Math.random() * 0.5), cb.y + cb.h * 0.35);
        mote.style.setProperty('--mx', (Math.random() * 60 - 30) + 'px');
        mote.style.animationDelay = (m * 0.7) + 's';
      }
      cup.classList.add('dx-cup');
      var go = function () {
        if (cup.classList.contains('is-port')) return;
        cup.classList.add('is-port'); aura.classList.add('is-port');
        sparkles(layer, cb.cx, cb.cy, 22, cb.w);
        toast('Traslador activado: ' + info.lugar);
        setTimeout(function () { openUrl(info.mapa); }, reduce ? 0 : 650);
        setTimeout(function () { cup.classList.remove('is-port'); aura.classList.remove('is-port'); }, 1300);
      };
      makeButton(cup, 'Traslador hacia ' + info.lugar + ': abrir ubicación en Google Maps', go);
      at('dx-cup-hint', 90, cb.b + 8, 900, 40, 'Toca la copa');

      // Texto del panel (sobre el pergamino del marco dorado)
      var ix = pb.x + pb.w * 0.07, iy = pb.y + pb.h * 0.1, iw = pb.w * 0.86, ih = pb.h * 0.8;
      var panel = at('dx-panel', ix, iy, iw, ih,
        '<div class="dx-panel-label">' + esc(info.etiqueta) + '</div>' +
        '<div class="dx-panel-place">' + esc(info.lugar) + '</div>' +
        '<div class="dx-panel-time">' + esc(info.hora) + '</div>' +
        '<div class="dx-panel-addr">' + (info.direccion || []).map(esc).join('<br>') + '</div>' +
        '<div class="dx-panel-quote">«' + esc(info.texto) + '»</div>');
      reveal(panel, .1);
      obj(row[2]).classList.add('dx-r');
      var link = el('a', 'dx-btn', null, 'Cómo llegar');
      link.href = info.mapa; link.target = '_blank'; link.rel = 'noopener';
      link.setAttribute('aria-label', 'Cómo llegar a ' + info.lugar + ' (Google Maps)');
      var holder = at('dx-btn-row dx-on', 90, pb.b + 30, 900, 120);
      holder.appendChild(link);
      reveal(holder, .15);
    });
  }

  /* ================================================================== PROGRAMA */
  function setupProgram() {
    var p = box(ID.pergamino);
    at('dx-over dx-r', 90, p.y - 200, 900, 40, 'De la catedral al castillo');
    reveal(at('dx-title', 90, p.y - 150, 900, 100, 'Programa'), .1);
    obj(ID.pergamino).classList.add('dx-r');
    (CFG.programa || []).slice(0, ID.sellosPrograma.length).forEach(function (item, i) {
      var s = box(ID.sellosPrograma[i]);
      // Las dos últimas filas caen sobre el castillo y los lirios: más angostas y con un velo de pergamino.
      var low = i >= ID.sellosPrograma.length - 2;
      var lx = low ? 215 : 105, rx = low ? 860 : 995;
      var t = at('dx-prog-time' + (low ? ' dx-prog--low' : ''), lx, s.cy - 64, s.x - 26 - lx, 128,
        '<span class="dx-prog-hour">' + esc(item.hora) + '</span><span class="dx-prog-title">' + esc(item.titulo) + '</span>');
      var b = at('dx-prog-body' + (low ? ' dx-prog--low' : ''), s.x + s.w + 26, s.cy - 64, rx - (s.x + s.w + 26), 128,
        '<div class="dx-prog-text">' + esc(item.texto) + '</div>');
      reveal(t, .05 * i); reveal(b, .05 * i + .05);
      obj(ID.sellosPrograma[i]).classList.add('dx-r');
    });
  }

  /* ================================================================== VESTIMENTA Y PADRINOS */
  function setupAttireAndGodparents() {
    var v = box(ID.vestimenta);
    obj(ID.vestimenta).classList.add('dx-r');
    at('dx-plate dx-plate--solid', 0, v.b, 1080, 1140);
    reveal(at('dx-over', 90, v.b + 40, 900, 40, 'Formal · Rigurosamente de negro'));
    reveal(at('dx-small', 120, v.b + 96, 840, 110,
      'El verde esmeralda y el dorado pertenecen a la magia de esta invitación; no son colores obligatorios para tu atuendo.'), .1);

    var y = v.b + 225;
    at('dx-over dx-r', 90, y + 140, 900, 40, 'Con el cariño de');
    reveal(at('dx-title', 90, y + 190, 900, 100, 'Mis <em>padrinos</em>'), .1);
    var gp = CFG.padrinos || [];
    var roles = ['Padrino', 'Madrina'];
    var html = gp.map(function (g, i) {
      return '<div class="dx-gp-card"><div class="dx-gp-role">' + (roles[i] || 'Padrinos') + '</div>' +
        '<div class="dx-gp-name">' + esc(g.nombre) + '</div>' +
        '<div class="dx-gp-alias">' + (g.apodo ? '«' + esc(g.apodo) + '»' : '&nbsp;') + '</div></div>';
    }).join('');
    reveal(at('dx-godparents', 80, y + 320, 920, 280, html), .2);
  }

  /* ================================================================== GALERÍA */
  var gallery = (function () {
    var shell, engine, instance = null, scrollY = 0;
    function photos() { return (CFG.galeria || []).map(function (p) { return { src: p.src.replace('assets/galeria/', 'assets/galeria/mini/'), full: p.src, alt: p.alt, scale: 1 }; }); }
    function build() {
      shell = el('section', 'dx-gallery-shell', body);
      shell.setAttribute('role', 'dialog'); shell.setAttribute('aria-modal', 'true'); shell.setAttribute('aria-label', 'Galería infinita de Draconia');
      shell.setAttribute('aria-hidden', 'true');
      engine = el('div', 'dx-gallery-engine', shell);
      el('div', 'dx-gallery-head', shell, 'Galería de Draconia');
      var x = el('button', 'dx-gallery-close', shell, '×');
      x.type = 'button'; x.setAttribute('aria-label', 'Cerrar galería');
      x.addEventListener('click', close);
      doc.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || !shell.classList.contains('is-open')) return;
        var st = instance && instance.debug && instance.debug.state();
        if (!st || !st.viewerOpen) close();
      });
    }
    function open(index) {
      if (!window.initInfiniteGallery) return;
      if (!shell) build();
      scrollY = window.scrollY;
      shell.classList.add('is-open'); shell.setAttribute('aria-hidden', 'false');
      body.classList.add('dx-modal-open');
      if (!instance) {
        instance = window.initInfiniteGallery(engine, {
          seed: 'draconia-xv-esmeralda',
          photos: photos(),
          background: { src: 'assets/galeria/fondo-galeria.webp', position: '50% 30%', shade: 0.7, color: '#020c07' },
          texts: {
            title: '', hintMouse: 'Arrastra para recorrer. Usa la rueda para acercarte. Toca una foto para verla.',
            hintTouch: 'Desliza para recorrer. Pellizca para acercarte. Toca una foto para verla.',
            close: 'Cerrar', prev: 'Fotografía anterior', next: 'Fotografía siguiente',
            error: 'No se pudieron cargar las fotografías.', region: 'Galería infinita de Draconia'
          },
          space: { start: { x: 15, y: 15, z: 0 }, grid: [3, 3, 2], minSize: 2.2, maxSize: 5.8, sizeBias: 1.35, fogStart: 28, fogEnd: 72 },
          camera: { inertia: 1.08, smoothing: 12, friction: 2.8 },
          viewer: { enabled: true, scrim: 0.92, maxWidth: 0.92, maxHeight: 0.8, duration: 560 },
          intro: true, maxTextureSize: 1280, maxDPR: 1.6
        });
      } else if (instance.resize) instance.resize();
      if (typeof index === 'number') {
        var tries = 0;
        (function wait() {
          var st = instance.debug && instance.debug.state();
          if (st && st.ready) { instance.open(index); return; }
          if (++tries < 80) setTimeout(wait, 100);
        })();
      }
      shell.querySelector('.dx-gallery-close').focus({ preventScroll: true });
    }
    function close() {
      if (!shell || !shell.classList.contains('is-open')) return;
      shell.classList.remove('is-open'); shell.setAttribute('aria-hidden', 'true');
      body.classList.remove('dx-modal-open');
      if (instance && instance.destroy) { instance.destroy(); instance = null; }
      window.scrollTo(0, scrollY);
    }
    return { open: open, close: close };
  })();

  function setupGallery() {
    var f = box(ID.marcoGaleria), r = box(ID.retrato);
    at('dx-over dx-r', 90, f.y - 230, 900, 40, 'Momentos de');
    reveal(at('dx-title', 90, f.y - 178, 900, 100, 'Mi galería <em>mágica</em>'), .1);
    reveal(at('dx-small', 120, f.y - 70, 840, 60, 'Toca el retrato para entrar a una galería sin fin'), .2);
    obj(ID.marcoGaleria).classList.add('dx-r');
    obj(ID.retrato).classList.add('dx-r');
    [ID.retrato, ID.marcoGaleria].forEach(function (id) {
      var n = obj(id);
      n.classList.add('dx-gal-launch');
      makeButton(n, 'Abrir la galería de fotografías', function () { gallery.open(); });
    });
    var cta = at('dx-gal-cta', 90, f.b - 300, 900, 120, '<span class="dx-btn">Entrar a la galería</span>');
    cta.setAttribute('aria-hidden', 'true');

    // Cinta continua con todas las fotografías (dos filas en sentidos opuestos).
    var list = CFG.galeria || [];
    [0, 1].forEach(function (row) {
      var rib = at('dx-ribbon', 0, f.b + 50 + row * 300, 1080, 270);
      reveal(rib, .1 * row);
      var track = el('div', 'dx-ribbon-track' + (row ? ' is-rev' : ''), rib);
      track.style.setProperty('--dx-dur', (row ? 82 : 70) + 's');
      var order = list.map(function (_, i) { return i; });
      if (row) order = order.slice(6).concat(order.slice(0, 6)).reverse();
      // dos copias seguidas para que el desplazamiento no tenga costuras
      order.concat(order).forEach(function (i, k) {
        var b = el('button', '', track);
        b.type = 'button';
        b.setAttribute('aria-label', 'Ver fotografía: ' + list[i].alt);
        if (k >= order.length) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
        var im = el('img', '', b);
        im.src = list[i].src.replace('assets/galeria/', 'assets/galeria/mini/');
        im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
        b.addEventListener('click', function () { gallery.open(i); });
      });
    });
  }

  /* ================================================================== REGALOS */
  function setupGifts() {
    var rect = box(ID.fondoRegalos), g = box(ID.regalo), fr = box(ID.marcoRegalos);
    at('dx-over dx-r', 90, rect.y + 40, 900, 40, 'Un detalle con cariño');
    reveal(at('dx-title', 90, rect.y + 95, 900, 100, 'Mesa de regalos'), .1);
    obj(ID.regalo).classList.add('dx-r');
    obj(ID.marcoRegalos).classList.add('dx-r');
    var top = fr.y + fr.h * 0.16;
    reveal(at('dx-ink-text', 150, top, 780, 220,
      'Tu presencia es mi mejor regalo. Si además deseas tener un detalle conmigo, aquí encontrarás mis mesas de regalos.'), .1);
    var row = at('dx-gifts', 140, top + 250, 800, 240);
    reveal(row, .2);
    var note = at('dx-gift-note', 120, top + 520, 840, 60, '');
    var reg = CFG.regalos || {};
    [['amazon', 'Amazon'], ['liverpool', 'Liverpool']].forEach(function (s) {
      var url = String(reg[s[0]] || '').trim();
      var a = el('a', 'dx-gift dx-on', row, '<span class="dx-gift-store">' + s[1] + '</span><span class="dx-gift-sub">' + (url ? 'Ver mesa de regalos' : 'Muy pronto') + '</span>');
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Abrir mesa de regalos en ' + s[1]); }
      else {
        a.href = '#'; a.setAttribute('aria-label', 'Mesa de regalos en ' + s[1] + ': se publicará pronto');
        a.addEventListener('click', function (e) { e.preventDefault(); note.textContent = 'La mesa de regalos en ' + s[1] + ' se publicará muy pronto.'; toast('La mesa de regalos en ' + s[1] + ' se publicará muy pronto.'); });
      }
    });
  }

  /* ================================================================== CARTA */
  var LETTER = [
    'Hay momentos que se convierten en recuerdos para toda la vida, y este es uno de ellos.',
    'Hoy comienza una nueva etapa para mí, llena de sueños, ilusiones y nuevas aventuras. Me hace muy feliz poder compartir esta noche tan especial con las personas que forman parte de mi historia.',
    'Gracias por acompañarme, por sus buenos deseos y por hacer que este día sea aún más inolvidable.'
  ];
  function setupLetter() {
    var s = box(ID.sobre);
    at('dx-over dx-r', 90, s.y - 210, 900, 40, 'De mi puño y letra');
    reveal(at('dx-title', 90, s.y - 160, 900, 100, 'Una carta para ti'), .1);
    obj(ID.sobre).classList.add('dx-r');
    var area = at('dx-letter-hit', s.x + s.w * 0.15, s.y + s.h * 0.07, s.w * 0.7, s.h * 0.43,
      '<p class="dx-letter-excerpt">«' + esc(LETTER[0]) + '»</p><div class="dx-letter-cta">Toca para leer la carta</div>');
    area.style.display = 'flex'; area.style.flexDirection = 'column'; area.style.justifyContent = 'center';
    reveal(area, .2);
    var modal = buildModal('dx-parchment', 'Carta de Draconia');
    modal.card.insertAdjacentHTML('beforeend', '<h2>Para ti</h2>' + LETTER.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '<p class="dx-letter-close">Con cariño,<span class="dx-letter-sign">Draconia</span></p>');
    makeButton(area, 'Leer la carta de Draconia', function () { modal.open(); });
    makeButton(obj(ID.sobre), 'Leer la carta de Draconia', function () { modal.open(); });
  }

  /* ================================================================== VENTANAS EMERGENTES */
  function buildModal(cardClass, label) {
    var m = el('div', 'dx-modal', body);
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', label); m.setAttribute('aria-hidden', 'true');
    var scrim = el('div', 'dx-modal-scrim', m);
    var card = el('div', cardClass, m);
    var x = el('button', 'dx-card-x', card, '×');
    x.type = 'button'; x.setAttribute('aria-label', 'Cerrar');
    var api = { el: m, card: card, onclose: null, lastFocus: null };
    api.open = function () {
      api.lastFocus = doc.activeElement;
      m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false'); body.classList.add('dx-modal-open');
      setTimeout(function () { var f = card.querySelector('input, button:not(.dx-card-x)') || x; f.focus({ preventScroll: true }); }, 60);
    };
    api.close = function () {
      if (!m.classList.contains('is-open')) return;
      m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); body.classList.remove('dx-modal-open');
      if (api.onclose) api.onclose();
      if (api.lastFocus && api.lastFocus.focus) api.lastFocus.focus({ preventScroll: true });
    };
    x.addEventListener('click', api.close);
    scrim.addEventListener('click', api.close);
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape') api.close(); });
    return api;
  }

  /* ================================================================== CONFIRMACIÓN (RSVP) */
  var rsvp;
  function setupRsvp() {
    var cfg = CFG.rsvp || {};
    rsvp = buildModal('dx-card', 'Confirmar asistencia');
    var c = rsvp.card;
    c.insertAdjacentHTML('beforeend',
      '<div class="dx-step-form"><div class="dx-card-over">Draconia · Mis XV años</div><h2>Confirma tu asistencia</h2>' +
      '<p>Me encantará saber si podrás acompañarme.</p>' +
      '<form novalidate><label class="dx-field" for="dx-name">¿Cómo te llamas?</label>' +
      '<input class="dx-input" id="dx-name" name="nombre" autocomplete="name" placeholder="Tu nombre completo" maxlength="80" required>' +
      '<span class="dx-field">¿Asistirás?</span><div class="dx-choices" role="radiogroup">' +
      '<label class="dx-choice"><input type="radio" name="asiste" value="si" checked> Sí, ahí estaré ✦</label>' +
      '<label class="dx-choice"><input type="radio" name="asiste" value="no"> Lo siento, no podré asistir</label></div>' +
      '<p class="dx-error" aria-live="polite"></p>' +
      '<div class="dx-actions"><button class="dx-action" type="submit">Confirmar por WhatsApp</button></div>' +
      '<p style="margin-top:10px;font-size:14px;opacity:.75">Se abrirá WhatsApp con tu mensaje listo; solo tendrás que presionar «Enviar».</p></form></div>' +
      '<div class="dx-step-done dx-hidden" aria-live="polite"><div class="dx-ok-mark">✓</div><h2 class="dx-done-title"></h2><p class="dx-done-text"></p>' +
      '<div class="dx-actions"><a class="dx-action dx-again" target="_blank" rel="noopener">Abrir WhatsApp de nuevo</a>' +
      '<button class="dx-action dx-action--ghost dx-done-close" type="button">Volver a la invitación</button></div></div>');
    var form = c.querySelector('form'), err = c.querySelector('.dx-error');
    var stepForm = c.querySelector('.dx-step-form'), stepDone = c.querySelector('.dx-step-done');
    c.querySelector('.dx-done-close').addEventListener('click', rsvp.close);
    var baseOpen = rsvp.open;
    rsvp.open = function () { err.textContent = ''; baseOpen(); };
    rsvp.preset = function (choice) {
      if (choice !== 'si' && choice !== 'no') return;
      var r = form.querySelector('input[name="asiste"][value="' + choice + '"]');
      if (r) r.checked = true;
    };
    rsvp.onclose = function () { setTimeout(function () { stepForm.classList.remove('dx-hidden'); stepDone.classList.add('dx-hidden'); }, 400); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.nombre.value.replace(/\s+/g, ' ').trim();
      if (name.length < 3) { err.textContent = 'Escribe tu nombre completo, por favor.'; form.nombre.focus(); return; }
      err.textContent = '';
      var yes = form.querySelector('input[name="asiste"]:checked').value === 'si';
      var text = (yes ? cfg.mensajeSi : cfg.mensajeNo).replace('{NOMBRE}', name);
      var url = 'https://wa.me/' + String(cfg.whatsapp || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
      openUrl(url);
      try { localStorage.setItem('draconia-rsvp', JSON.stringify({ nombre: name, asiste: yes })); } catch (x) { /* privado */ }
      c.querySelector('.dx-done-title').textContent = yes ? '¡Gracias, ' + name.split(' ')[0] + '!' : 'Gracias por avisarme, ' + name.split(' ')[0];
      c.querySelector('.dx-done-text').textContent = 'Se abrió WhatsApp con tu mensaje listo. Para que tu respuesta llegue, presiona «Enviar» en WhatsApp.';
      c.querySelector('.dx-again').href = url;
      stepForm.classList.add('dx-hidden'); stepDone.classList.remove('dx-hidden');
    });

    // En la invitación: títulos, placa y perilla
    var p = box(ID.placa), k = box(ID.perilla);
    at('dx-plate', 30, p.y - 370, 1020, 680);
    at('dx-over dx-r', 90, p.y - 330, 900, 40, 'R.S.V.P.');
    reveal(at('dx-title dx-title--long', 40, p.y - 280, 1000, 80, 'Confirma tu asistencia'), .1);
    reveal(at('dx-small', 120, p.y - 170, 840, 110, 'Me encantaría contar contigo en esta noche tan especial.'), .2);
    obj(ID.placa).classList.add('dx-plaque');
    // Interruptor deslizable: la perilla blanca empieza al centro de la placa.
    // A la derecha → «Sí asistiré»; a la izquierda → «No podré asistir».
    var knob = obj(ID.perilla);
    var pad = p.w * 0.03;
    var minX = p.x + pad - k.x, maxX = p.x + p.w - pad - k.w - k.x, home = p.x + (p.w - k.w) / 2 - k.x;
    var lblNo = at('dx-plaque-label dx-plaque-no', p.x + pad + 10, p.y, home + k.x - p.x - pad - 10, p.h, '‹ No');
    var lblSi = at('dx-plaque-label dx-plaque-si', home + k.x + k.w, p.y, p.x + p.w - pad - 10 - (home + k.x + k.w), p.h, 'Sí ›');
    [lblNo, lblSi].forEach(function (n) { n.setAttribute('aria-hidden', 'true'); });
    knob.classList.add('dx-knob');
    knob.style.translate = home + 'px 0';
    var dragging = false, moved = false, startX = 0, startOff = home, off = home;
    function setOff(v, animate) {
      off = Math.max(minX, Math.min(maxX, v));
      knob.style.transition = animate ? '' : 'none';
      knob.style.translate = off + 'px 0';
      var t = (off - home) / (maxX - home), u = (off - home) / (minX - home);
      lblSi.classList.toggle('is-hot', t > 0.6);
      lblNo.classList.toggle('is-hot', u > 0.6);
    }
    function decide(choice) {
      rsvp.preset(choice);
      rsvp.open();
      setTimeout(function () { setOff(home, true); }, 700);
    }
    knob.addEventListener('pointerdown', function (e) {
      dragging = true; moved = false; startX = e.clientX; startOff = off;
      knob.classList.add('is-dragging');
      try { knob.setPointerCapture(e.pointerId); } catch (x) { /* ignorar */ }
      e.preventDefault();
    });
    knob.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var kk = (content.clientWidth || 1) / 1080;
      var dx = (e.clientX - startX) / kk;
      if (Math.abs(dx) > 8) moved = true;
      setOff(startOff + dx, false);
    });
    function release() {
      if (!dragging) return;
      dragging = false; knob.classList.remove('is-dragging');
      if (!moved) { decide(null); return; }
      if (off >= maxX - (maxX - home) * 0.35) { setOff(maxX, true); decide('si'); }
      else if (off <= minX + (home - minX) * 0.35) { setOff(minX, true); decide('no'); }
      else setOff(home, true);
    }
    knob.addEventListener('pointerup', release);
    knob.addEventListener('pointercancel', release);
    knob.style.touchAction = 'none';
    knob.setAttribute('role', 'slider');
    knob.setAttribute('tabindex', '0');
    knob.setAttribute('aria-label', 'Desliza a la derecha si asistirás o a la izquierda si no podrás asistir');
    knob.classList.add('dx-on');
    knob.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); setOff(maxX, true); decide('si'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setOff(minX, true); decide('no'); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); decide(null); }
    });
    makeButton(obj(ID.placa), 'Confirmar asistencia', function (e) { if (e.target === obj(ID.placa) || obj(ID.placa).contains(e.target)) decide(null); });
    reveal(at('dx-small', 100, p.b + 24, 880, 110, 'Desliza la perilla: a la derecha si asistirás, a la izquierda si no podrás. Se abrirá WhatsApp con tu mensaje listo.'), .2);

  }

  /* ================================================================== CÁMARA → GOOGLE DRIVE */
  function setupCamera() {
    var cb = box(ID.camara);
    at('dx-plate', 40, cb.y - 420, 1000, 420);
    at('dx-over dx-r', 90, cb.y - 380, 900, 40, 'Cabina mágica');
    reveal(at('dx-title', 90, cb.y - 330, 900, 100, 'Tómate una <em>foto</em>'), .1);
    reveal(at('dx-small', 120, cb.y - 215, 840, 120, 'Conserva un recuerdo de esta noche. ¡Tómate una foto y compártela con nosotros!'), .2);
    var cam = obj(ID.camara);
    cam.classList.add('dx-camera');

    var dcfg = CFG.drive || {};
    var modal = buildModal('dx-card', 'Cámara de recuerdos');
    var c = modal.card;
    c.insertAdjacentHTML('beforeend',
      '<div class="dx-card-over">Cabina mágica</div><h2>Tómate una foto</h2>' +
      '<div class="dx-cam-stage"><video playsinline muted autoplay class="dx-hidden"></video><img class="dx-hidden" alt="Vista previa de tu fotografía">' +
      '<div class="dx-cam-msg">Preparando la cámara…</div><div class="dx-cam-flash"></div></div>' +
      '<div class="dx-cam-bar dx-bar-live"><button class="dx-round dx-flip" type="button" aria-label="Cambiar de cámara">⟲</button>' +
      '<button class="dx-shutter" type="button" aria-label="Tomar fotografía" disabled></button>' +
      '<label class="dx-round dx-file" aria-label="Usar la cámara del teléfono" style="display:grid;place-items:center">◉<input type="file" accept="image/*" capture="user" hidden></label></div>' +
      '<div class="dx-actions dx-bar-preview dx-hidden"><button class="dx-action dx-use" type="button">Usar esta foto</button>' +
      '<button class="dx-action dx-action--ghost dx-retake" type="button">Repetir</button></div>' +
      '<div class="dx-progress dx-hidden"><span></span></div>' +
      '<p class="dx-cam-status" aria-live="polite" style="margin-top:12px"></p>' +
      '<div class="dx-actions dx-bar-after dx-hidden"><a class="dx-action dx-action--ghost dx-download" download="draconia-xv-recuerdo.jpg">Descargar mi foto</a>' +
      '<button class="dx-action dx-action--ghost dx-another" type="button">Tomar otra</button></div>' +
      '<div class="dx-actions"><a class="dx-action dx-action--ghost" href="fotos.html">Ver fotos de los invitados</a></div>');
    var video = c.querySelector('video'), img = c.querySelector('.dx-cam-stage img'), msg = c.querySelector('.dx-cam-msg');
    var shutter = c.querySelector('.dx-shutter'), flip = c.querySelector('.dx-flip'), file = c.querySelector('input[type=file]');
    var barLive = c.querySelector('.dx-bar-live'), barPrev = c.querySelector('.dx-bar-preview'), barAfter = c.querySelector('.dx-bar-after');
    var status = c.querySelector('.dx-cam-status'), progress = c.querySelector('.dx-progress');
    var useBtn = c.querySelector('.dx-use'), dl = c.querySelector('.dx-download');
    var stream = null, facing = 'user', blob = null, uploading = false;

    function show(n, on) { n.classList.toggle('dx-hidden', !on); }
    function stop() { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } video.srcObject = null; }
    function liveMode() {
      blob = null; show(img, false); show(barPrev, false); show(barAfter, false); show(barLive, true); status.textContent = '';
      useBtn.disabled = false;
      start();
    }
    function start() {
      stop();
      shutter.disabled = true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.isSecureContext) {
        msg.textContent = 'Toca ◉ para abrir la cámara de tu teléfono.'; show(msg, true); show(video, false); show(flip, false); return;
      }
      msg.textContent = 'Permite el acceso a la cámara para tomarte una foto.'; show(msg, true);
      navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1600 } }, audio: false })
        .then(function (s) {
          if (!modal.el.classList.contains('is-open')) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
          stream = s; video.srcObject = s; video.classList.toggle('is-mirror', facing === 'user');
          show(video, true); show(msg, false); shutter.disabled = false;
          var p = video.play(); if (p && p.catch) p.catch(function () {});
        })
        .catch(function (e) {
          show(video, false); show(msg, true);
          msg.textContent = (e && e.name === 'NotAllowedError')
            ? 'No diste permiso para usar la cámara. Puedes activarlo en tu navegador o tocar ◉ para usar la cámara del teléfono.'
            : 'No encontramos una cámara disponible. Toca ◉ para elegir o tomar una foto.';
        });
    }
    function toPreview(canvas) {
      canvas.toBlob(function (b) {
        if (!b) { status.textContent = 'No se pudo preparar la fotografía. Intenta de nuevo.'; return; }
        blob = b;
        img.src = URL.createObjectURL(b); show(img, true); show(video, false); show(msg, false);
        stop();
        show(barLive, false); show(barPrev, true);
        dl.href = img.src;
        status.textContent = '';
      }, 'image/jpeg', +dcfg.calidadJpg || 0.88);
    }
    function frame(source, sw, sh, mirror) {
      var max = +dcfg.ladoMaximo || 1600, s = Math.min(1, max / Math.max(sw, sh));
      var cv = doc.createElement('canvas');
      cv.width = Math.round(sw * s); cv.height = Math.round(sh * s);
      var x = cv.getContext('2d');
      if (mirror) { x.translate(cv.width, 0); x.scale(-1, 1); }
      x.drawImage(source, 0, 0, cv.width, cv.height);
      x.setTransform(1, 0, 0, 1, 0, 0);
      // firma discreta de la invitación
      var fs = Math.round(cv.width * 0.034);
      x.font = '600 ' + fs + 'px Cinzel, serif'; x.textAlign = 'center';
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillText('DRACONIA · MIS XV AÑOS', cv.width / 2 + 2, cv.height - fs * 1.1 + 2);
      x.fillStyle = 'rgba(236,214,150,.92)'; x.fillText('DRACONIA · MIS XV AÑOS', cv.width / 2, cv.height - fs * 1.1);
      return cv;
    }
    shutter.addEventListener('click', function () {
      if (!stream || !video.videoWidth) return;
      var fl = c.querySelector('.dx-cam-flash'); fl.classList.remove('is-on'); void fl.offsetWidth; fl.classList.add('is-on');
      toPreview(frame(video, video.videoWidth, video.videoHeight, facing === 'user'));
    });
    flip.addEventListener('click', function () { facing = facing === 'user' ? 'environment' : 'user'; start(); });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      var im = new Image();
      im.onload = function () { toPreview(frame(im, im.naturalWidth, im.naturalHeight, false)); URL.revokeObjectURL(im.src); };
      im.onerror = function () { status.textContent = 'No se pudo leer esa imagen.'; };
      im.src = URL.createObjectURL(f);
      file.value = '';
    });
    c.querySelector('.dx-retake').addEventListener('click', liveMode);
    c.querySelector('.dx-another').addEventListener('click', liveMode);

    useBtn.addEventListener('click', function () {
      if (!blob || uploading) return;
      var url = String(dcfg.urlServicio || '').trim();
      if (!url) {
        status.textContent = 'La carga a Google Drive todavía no está activada. Puedes descargar tu foto y compartirla con nosotros.';
        show(barPrev, false); show(barAfter, true);
        return;
      }
      uploading = true; useBtn.disabled = true; show(progress, true);
      status.textContent = 'Guardando tu foto en el álbum de Draconia…';
      var reader = new FileReader();
      reader.onload = function () {
        var b64 = String(reader.result).split(',')[1];
        var nameGuest = '';
        try { nameGuest = (JSON.parse(localStorage.getItem('draconia-rsvp') || '{}').nombre) || ''; } catch (x) { /* ignorar */ }
        fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ accion: 'subirFoto', invitado: nameGuest, mime: 'image/jpeg', datos: b64 }) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!j || j.ok !== true || !j.id) throw new Error((j && j.error) || 'Google Drive no confirmó la carga.');
            status.textContent = '¡Listo! Tu foto se guardó en el álbum de Draconia. Gracias por compartir este recuerdo.';
            show(barPrev, false); show(barAfter, true);
          })
          .catch(function (e) {
            status.textContent = 'No se pudo guardar la foto: ' + (e && e.message ? e.message : 'revisa tu conexión') + '. Intenta de nuevo.';
            useBtn.disabled = false;
          })
          .then(function () { uploading = false; show(progress, false); });
      };
      reader.readAsDataURL(blob);
    });

    modal.onclose = function () { stop(); };
    var openCam = function () { modal.open(); liveMode(); };
    makeButton(cam, 'Abrir la cámara para tomarte una foto', openCam);
    var holder = at('dx-btn-row dx-on', 90, cb.b + 30, 900, 120);
    var btn = el('button', 'dx-btn', holder, 'Abrir cámara'); btn.type = 'button';
    btn.addEventListener('click', openCam);
    reveal(holder, .1);
  }

  /* ================================================================== VIDEO FINAL */
  var videoBox = { x: 60, y: 0, w: 960, h: 540 };
  var finalVideo;
  function setupVideo() {
    var cb = box(ID.camara);
    videoBox.y = cb.b + 430;
    at('dx-plate', 40, videoBox.y - 240, 1000, 260);
    at('dx-over dx-r', 90, videoBox.y - 200, 900, 40, 'Un recuerdo en movimiento');
    reveal(at('dx-title', 90, videoBox.y - 150, 900, 100, 'Mi historia'), .1);
    var wrap = el('div', 'dx-video-wrap dx-r', realLayer);
    finalVideo = el('video', '', wrap);
    finalVideo.controls = true; finalVideo.preload = 'none'; finalVideo.playsInline = true;
    finalVideo.setAttribute('playsinline', ''); finalVideo.setAttribute('controlslist', 'nodownload');
    finalVideo.poster = 'assets/media/video-final-portada.webp';
    finalVideo.src = 'assets/media/video-final-draconia.mp4';
    finalVideo.setAttribute('aria-label', 'Video de Draconia');
    function sync() {
      if (!finalVideo.paused && !finalVideo.muted && finalVideo.volume > 0) music.holdForVideo();
      else music.releaseFromVideo();
    }
    ['play', 'pause', 'ended', 'volumechange'].forEach(function (t) { finalVideo.addEventListener(t, sync); });
    // Si el invitado se aleja del video, se pausa.
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { if (!en[0].isIntersecting && !finalVideo.paused) finalVideo.pause(); }, { threshold: 0.1 }).observe(wrap);
    music.audio.addEventListener('play', function () { if (!finalVideo.paused && !finalVideo.muted) finalVideo.pause(); });
    positionReal();
  }
  function positionReal() {
    if (!realLayer) return;
    var k = (content.clientWidth || 1) / 1080;
    var wrap = realLayer.querySelector('.dx-video-wrap');
    if (wrap) { wrap.style.left = videoBox.x * k + 'px'; wrap.style.top = videoBox.y * k + 'px'; wrap.style.width = videoBox.w * k + 'px'; wrap.style.height = videoBox.h * k + 'px'; }
  }

  /* ================================================================== CIERRE */
  function setupClosing() {
    var g = box(ID.gracias), s = box(ID.selloFinal);
    obj(ID.gracias).classList.add('dx-r');
    at('dx-plate dx-plate--solid', 0, g.b - 10, 1080, 720);
    reveal(at('dx-text', 110, g.b + 40, 860, 130, '<i>La magia de esta noche vivirá para siempre en nuestros recuerdos.</i>'));
    var seal = obj(ID.selloFinal);
    seal.classList.add('dx-final-seal');
    at('dx-cup-hint dx-r', 90, s.b + 12, 900, 40, 'Toca el sello para cerrar la invitación');
    var veil = el('div', 'dx-veil', body, '<p>Hasta pronto</p>');
    var closing = false;
    makeButton(seal, 'Cerrar la invitación y volver al sobre', function () {
      if (closing) return;
      closing = true;
      seal.classList.add('is-pressed');
      sparkles(layer, s.cx, s.cy, 26, s.w);
      music.pause();
      if (finalVideo && !finalVideo.paused) finalVideo.pause();
      setTimeout(function () { veil.classList.add('is-on'); }, reduce ? 0 : 700);
      setTimeout(function () {
        W.close();
        window.scrollTo(0, 0);
        seal.classList.remove('is-pressed');
        setTimeout(function () { veil.classList.remove('is-on'); }, 250);
        // De vuelta en el sobre cerrado: espera a que toquen el sello otra vez; la música vuelve a empezar desde el principio.
        music.restart();
        var iv = doc.querySelector('#iv-intro video');
        if (iv) { try { iv.pause(); iv.currentTime = 0; } catch (e) {} }
        setTimeout(function () { closing = false; }, reduce ? 300 : 1300);
      }, reduce ? 50 : 1700);
    });
  }

  /* ================================================================== AMBIENTE: destellos verdes que caen */
  function setupAmbient() {
    if (reduce) return;
    var cv = el('canvas', 'dx-ambient', body);
    cv.setAttribute('aria-hidden', 'true');
    var ctx = cv.getContext('2d');
    var phone = window.matchMedia('(pointer: coarse)').matches;
    var slow = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 3;
    var dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
    var w = 0, h = 0, parts = [], raf = 0, last = 0, acc = 0;
    var frame = phone ? 1 / 30 : 0;                   // en teléfono basta con 30 cuadros por segundo

    // Plantillas: un brillo redondo y un destello en cruz, dibujados una sola vez.
    function sprite(star) {
      var c = document.createElement('canvas'), S = 64; c.width = c.height = S;
      var g = c.getContext('2d'), r = S / 2;
      var gr = g.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, 'rgba(225,255,235,1)'); gr.addColorStop(.22, 'rgba(110,235,160,.75)');
      gr.addColorStop(.55, 'rgba(30,170,95,.22)'); gr.addColorStop(1, 'rgba(10,90,50,0)');
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
      if (star) {
        g.strokeStyle = 'rgba(210,255,225,.9)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(2, r); g.lineTo(S - 2, r); g.moveTo(r, 2); g.lineTo(r, S - 2); g.stroke();
      }
      return c;
    }
    var SP = [sprite(false), sprite(true)];

    function size() {
      w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var max = slow ? 24 : phone ? 34 : 60;
      var n = Math.round(Math.min(max, Math.max(18, w * h / 11000)));
      while (parts.length < n) parts.push(spawn(true));
      parts.length = n;
    }
    function spawn(anywhere) {
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -10,
        s: 7 + Math.random() * 11, vy: 12 + Math.random() * 26, sway: Math.random() * 6.28,
        sw: .4 + Math.random() * 1.2, tw: Math.random() * 6.28, ts: 1.5 + Math.random() * 3, star: Math.random() < .35 ? 1 : 0 };
    }
    function draw(t) {
      raf = requestAnimationFrame(draw);
      var dt = Math.min(.08, (t - (last || t)) / 1000); last = t;
      acc += dt; if (acc < frame) return;
      dt = acc; acc = 0;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y += p.vy * dt; p.sway += p.sw * dt; p.tw += p.ts * dt;
        if (p.y > h + 10) { parts[i] = spawn(false); continue; }
        var a = .3 + .7 * Math.abs(Math.sin(p.tw));
        ctx.globalAlpha = a;
        ctx.drawImage(SP[p.star && a > .75 ? 1 : 0], p.x + Math.sin(p.sway) * 14 - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
      ctx.globalAlpha = 1;
    }
    var delay = 0;
    function start() {
      clearTimeout(delay);
      if (raf || !W.isOpen() || doc.hidden) return;
      // Espera a que termine la transición del sobre antes de empezar.
      delay = setTimeout(function () {
        if (raf || !W.isOpen() || doc.hidden) return;
        last = 0; acc = 0; raf = requestAnimationFrame(draw); cv.classList.add('is-on');
      }, 1200);
    }
    function stop() { clearTimeout(delay); if (raf) cancelAnimationFrame(raf); raf = 0; cv.classList.remove('is-on'); }
    size();
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    doc.addEventListener('wedditstudio:open', start);
    doc.addEventListener('wedditstudio:close', stop);
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else start(); });
    start();
  }

  /* ================================================================== RENDIMIENTO: animaciones solo en pantalla */
  function setupPerf() {
    if (!('IntersectionObserver' in window)) return;
    var sel = '.dx-cup, .dx-cup-aura, .dx-mote, .dx-ribbon, .dx-knob, .dx-camera, .dx-final-seal, .dx-music-target';
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { e.target.classList.toggle('dx-paused', !e.isIntersecting); });
    }, { rootMargin: '120px 0px' });
    doc.querySelectorAll(sel).forEach(function (n) { n.classList.add('dx-paused'); io.observe(n); });
    // Mientras el sobre se abre, la invitación no anima nada por detrás.
    doc.addEventListener('wedditstudio:intro-start', function () { body.classList.add('dx-busy'); });
    doc.addEventListener('wedditstudio:open', function () { setTimeout(function () { body.classList.remove('dx-busy'); }, 900); });
  }

  /* ================================================================== APARICIÓN AL DESPLAZAR */
  function setupReveal() {
    var items = doc.querySelectorAll('.dx-r');
    if (reduce || !('IntersectionObserver' in window)) { items.forEach(function (n) { n.classList.add('is-in'); }); return; }
    // Los efectos se repiten cada vez que un elemento entra en pantalla, al bajar y al subir:
    // al bajar aparecen desde abajo y al subir aparecen desde arriba.
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        var n = e.target;
        if (e.isIntersecting) {
          if (n.classList.contains('is-in')) return;
          var rb = e.rootBounds || { top: 0, height: window.innerHeight };
          var desdeArriba = e.boundingClientRect.top < rb.top + rb.height * 0.35;
          if (desdeArriba !== n.classList.contains('dx-from-top')) {
            n.style.transition = 'none';
            n.classList.toggle('dx-from-top', desdeArriba);
            void n.offsetWidth;
            n.style.transition = '';
          }
          requestAnimationFrame(function () { n.classList.add('is-in'); });
          return;
        }
        var arriba = e.boundingClientRect.bottom <= (e.rootBounds ? e.rootBounds.top : 0) + 1;
        n.classList.toggle('dx-from-top', arriba);
        n.classList.remove('is-in');
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(function (n) { io.observe(n); });
    doc.addEventListener('wedditstudio:close', function () {
      items.forEach(function (n) { n.classList.remove('is-in', 'dx-from-top'); });
    });
  }

  /* ================================================================== ARRANQUE */
  function init() {
    W = window.WedditStudio;
    design = W.design;
    content = doc.getElementById('iv-content');
    invBoard = content.querySelector('.iv-artboard');
    under = el('div', 'dx-layer dx-under', null);
    invBoard.insertBefore(under, invBoard.firstChild);
    under.style.height = design.workspaces.invitation.height + 'px';
    layer = el('div', 'dx-layer', invBoard);
    layer.style.height = design.workspaces.invitation.height + 'px';
    realLayer = el('div', '', content);
    realLayer.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:6';
    realLayer.className = 'dx-real';

    var steps = [setupIntro, setupHero, setupWelcome, setupScratch, setupPortkeys, setupProgram, setupAttireAndGodparents,
      setupGallery, setupGifts, setupLetter, setupRsvp, setupCamera, setupVideo, setupClosing, setupAmbient, setupReveal, setupPerf];
    steps.forEach(function (fn) {
      try { fn(); } catch (e) { if (window.console) console.error('Draconia: falló ' + fn.name, e); }
    });
    realLayer.querySelectorAll('.dx-video-wrap').forEach(function (n) { n.style.pointerEvents = 'auto'; });
    window.addEventListener('resize', positionReal);
    if ('ResizeObserver' in window) new ResizeObserver(positionReal).observe(content);
    window.Draconia = { music: music, gallery: gallery, rsvp: function () { rsvp.open(); }, eventDate: eventDate };
  }

  if (window.WedditStudio && body.classList.contains('iv-ready')) init();
  else doc.addEventListener('wedditstudio:ready', init, { once: true });
})();
