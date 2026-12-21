/* AF Carpinterías · Concepto 02 «Taller Oscuro» */
(function () {
  'use strict';

  var WEB3FORMS_ACCESS_KEY = 'TU_ACCESS_KEY_WEB3FORMS';
  var WEB3FORMS_URL = 'https://api.web3forms.com/submit';
  var CORREO_DESTINO = 'CORREO_A_CONFIRMAR';
  var RAIZ_PROYECTO = '../../';

  var raiz = document.documentElement;
  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function guardar(clave, valor) {
    try { localStorage.setItem(clave, valor); } catch (e) { /* sin almacenamiento */ }
  }

  function crear(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }

  /* ---------- Luz natural / Luz cálida ---------- */
  var botonesLuz = $$('[data-luz-opcion]');
  var colorTema = $('meta[name="theme-color"]');

  function aplicarLuz(luz) {
    raiz.setAttribute('data-luz', luz);
    botonesLuz.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.luzOpcion === luz));
    });
    if (colorTema) colorTema.content = luz === 'natural' ? '#191c1e' : '#141210';
  }
  botonesLuz.forEach(function (b) {
    b.addEventListener('click', function () {
      aplicarLuz(b.dataset.luzOpcion);
      guardar('af-taller-luz', b.dataset.luzOpcion);
    });
  });
  aplicarLuz(raiz.getAttribute('data-luz') || 'calida');

  /* ---------- Tonos ---------- */
  var TONOS = {
    claro: ['Tono claro', 'Luminoso y sereno. Acompaña ambientes chicos o con poca luz y deja que el diseño se lea con suavidad.'],
    miel: ['Miel', 'Dorado y amable. Suma calidez y se lleva bien con los blancos, los verdes apagados y la luz de la tarde.'],
    roble: ['Roble', 'Un tono medio y cálido. Tiene presencia sin recargar y combina con facilidad con blancos, negros y metales.'],
    nogal: ['Nogal', 'Profundo y con carácter. Enmarca el ambiente y luce especialmente junto a superficies claras.'],
    oscuro: ['Tono oscuro', 'Sobrio y envolvente. Pide buena iluminación y resalta las líneas rectas y los herrajes a la vista.']
  };
  var radiosTono = $$('input[name="tono"]');

  function aplicarTono(tono) {
    if (!TONOS[tono]) tono = 'roble';
    raiz.setAttribute('data-tono', tono);
    $('[data-tono-nombre]').textContent = TONOS[tono][0];
    $('[data-tono-texto]').textContent = TONOS[tono][1];
    radiosTono.forEach(function (r) { r.checked = r.value === tono; });
  }
  radiosTono.forEach(function (r) {
    r.addEventListener('change', function () {
      aplicarTono(r.value);
      guardar('af-taller-tono', r.value);
    });
  });
  aplicarTono(raiz.getAttribute('data-tono'));

  /* ---------- Menú móvil ---------- */
  var cajon = $('#menu-panel');
  var abrirMenu = $('[data-menu-abrir]');

  function cerrarCajon() { if (cajon.open) cajon.close(); }

  abrirMenu.addEventListener('click', function () {
    cajon.showModal();
    abrirMenu.setAttribute('aria-expanded', 'true');
    document.body.classList.add('sin-desplazamiento');
  });
  $('[data-menu-cerrar]').addEventListener('click', cerrarCajon);
  cajon.addEventListener('close', function () {
    abrirMenu.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('sin-desplazamiento');
  });
  cajon.addEventListener('click', function (e) {
    if (e.target === cajon) cerrarCajon(); // clic fuera del panel
  });
  $$('a[href^="#"]', cajon).forEach(function (a) {
    a.addEventListener('click', function (e) {
      var destino = document.getElementById(a.hash.slice(1));
      if (!destino) return;
      e.preventDefault();
      cerrarCajon();
      document.body.classList.remove('sin-desplazamiento');
      destino.focus({ preventScroll: true });
      destino.scrollIntoView();
      history.replaceState(null, '', a.hash);
    });
  });
  window.matchMedia('(min-width: 62rem)').addEventListener('change', function (e) {
    if (e.matches) cerrarCajon();
  });

  /* ---------- Cabecera, índice de capítulos y avance ---------- */
  var cabecera = $('[data-cabecera]');
  var relato = $('[data-relato]');
  var capitulos = $$('.capitulo');
  var enlacesIndice = $$('[data-indice]');
  var barraAvance = $('[data-avance]');
  var pendiente = false;

  function alDesplazar() {
    pendiente = false;
    cabecera.classList.toggle('es-solida', window.scrollY > 20);

    var linea = window.innerHeight * 0.5;
    var activo = capitulos[0];
    capitulos.forEach(function (c) {
      if (c.getBoundingClientRect().top <= linea) activo = c;
    });
    enlacesIndice.forEach(function (a) {
      if (a.dataset.indice === activo.id) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });

    var caja = relato.getBoundingClientRect();
    var avance = (linea - caja.top) / caja.height;
    barraAvance.style.setProperty('--p', Math.max(0, Math.min(1, avance)).toFixed(3));
  }
  function pedirCuadro() {
    if (!pendiente) { pendiente = true; requestAnimationFrame(alDesplazar); }
  }
  window.addEventListener('scroll', pedirCuadro, { passive: true });
  window.addEventListener('resize', pedirCuadro);
  alDesplazar();

  /* ---------- Luz que sigue al puntero en la portada ---------- */
  var portada = $('.portada');
  portada.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || sinMovimiento.matches) return;
    var r = portada.getBoundingClientRect();
    var foco = $('.foco', portada);
    foco.style.setProperty('--x', (e.clientX - r.left) + 'px');
    foco.style.setProperty('--y', (e.clientY - r.top) + 'px');
  });

  /* ---------- Galería ---------- */
  var galeria = $('[data-galeria]');
  var filtros = $('[data-filtros]');
  var conteo = $('[data-conteo]');
  var datos = { categorias: [], items: [] };
  var visibles = [];

  function ruta(r) {
    return /^(https?:|data:|\/)/.test(r) ? r : RAIZ_PROYECTO + r;
  }

  function reservaDeRespaldo(item) {
    var caja = crear('span', 'reserva', 'Imagen no disponible');
    caja.setAttribute('role', 'img');
    caja.setAttribute('aria-label', item.alt || item.category || 'Imagen');
    if (item.width && item.height) caja.style.setProperty('--proporcion', item.width + ' / ' + item.height);
    return caja;
  }

  // Devuelve <img> o <picture> según haya o no formato alternativo.
  function crearImagen(item, src, respaldo, diferida) {
    var img = document.createElement('img');
    var contenedor = img;
    if (item.width && item.height) {
      img.width = item.width;
      img.height = item.height;
    }
    img.alt = item.alt || '';
    img.decoding = 'async';
    if (diferida) img.loading = 'lazy';
    if (/\.svg$/i.test(src)) img.className = 'es-vectorial';

    if (respaldo) {
      contenedor = document.createElement('picture');
      var fuente = document.createElement('source');
      fuente.srcset = encodeURI(ruta(src));
      if (/\.webp$/i.test(src)) fuente.type = 'image/webp';
      else if (/\.avif$/i.test(src)) fuente.type = 'image/avif';
      contenedor.appendChild(fuente);
      contenedor.appendChild(img);
    }
    img.addEventListener('error', function () {
      contenedor.replaceWith(reservaDeRespaldo(item));
    }, { once: true });
    img.src = encodeURI(ruta(respaldo || src));
    return contenedor;
  }

  function listaCategorias() {
    var presentes = datos.items.map(function (i) { return i.category; }).filter(Boolean);
    var orden = (datos.categorias || []).concat(presentes);
    return orden.filter(function (c, n) {
      return orden.indexOf(c) === n && presentes.indexOf(c) !== -1;
    });
  }

  // Calcula cuántas filas finas ocupa cada tarjeta (disposición escalonada).
  function acomodar(li) {
    var estilo = getComputedStyle(galeria);
    var fila = parseFloat(estilo.gridAutoRows) || 2;
    var separacion = parseFloat(estilo.columnGap) || 24;
    var alto = li.firstElementChild.offsetHeight;
    li.style.gridRowEnd = 'span ' + Math.ceil((alto + separacion) / fila);
  }
  var observador = window.ResizeObserver ? new ResizeObserver(function (entradas) {
    entradas.forEach(function (en) { acomodar(en.target.parentElement); });
  }) : null;

  function pintarGaleria(categoria) {
    visibles = datos.items.filter(function (i) { return !categoria || i.category === categoria; });
    if (observador) observador.disconnect();
    galeria.textContent = '';

    visibles.forEach(function (item, n) {
      var li = crear('li', 'obra');
      var boton = crear('button', 'obra__boton');
      boton.type = 'button';
      boton.setAttribute('aria-haspopup', 'dialog');

      var ventana = crear('span', 'obra__ventana');
      ventana.appendChild(crearImagen(item, item.thumb || item.src, item.thumb_fallback, true));
      boton.appendChild(ventana);

      var pie = crear('span', 'obra__pie');
      if (item.caption) pie.appendChild(crear('span', 'obra__epigrafe', item.caption));
      if (item.category && item.category !== item.caption) pie.appendChild(crear('span', 'obra__categoria', item.category));
      if (pie.childNodes.length) boton.appendChild(pie);
      boton.appendChild(crear('span', 'solo-lectores', ' Ver en grande'));

      boton.addEventListener('click', function () { abrirVisor(n); });
      li.appendChild(boton);
      galeria.appendChild(li);
      acomodar(li);
      if (observador) observador.observe(boton);
    });

    conteo.textContent = visibles.length === 1 ? 'Se muestra 1 imagen.' : 'Se muestran ' + visibles.length + ' imágenes.';
  }

  function pintarFiltros() {
    var categorias = listaCategorias();
    filtros.textContent = '';
    if (categorias.length < 2) return;
    [''].concat(categorias).forEach(function (cat) {
      var b = crear('button', 'filtro', cat || 'Todos');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(!cat));
      b.addEventListener('click', function () {
        $$('.filtro', filtros).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        pintarGaleria(cat);
      });
      filtros.appendChild(b);
    });
  }

  function iniciarGaleria(manifiesto) {
    datos = manifiesto;
    pintarFiltros();
    pintarGaleria('');
    pedirCuadro();
  }

  function esManifiesto(m) { return m && Array.isArray(m.items); }

  function cargarManifiesto() {
    var respaldo = window.AF_GALLERY_FALLBACK || { categorias: [], items: [] };
    if (location.protocol === 'file:' || !window.fetch) return Promise.resolve(respaldo);
    return fetch(RAIZ_PROYECTO + 'content/gallery-manifest.json', { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (m) { return esManifiesto(m) ? m : respaldo; })
      .catch(function () { return respaldo; });
  }
  cargarManifiesto().then(iniciarGaleria);

  /* ---------- Visor ampliado ---------- */
  var visor = $('[data-visor]');
  var visorImagen = $('[data-visor-imagen]');
  var visorEpigrafe = $('[data-visor-epigrafe]');
  var visorContador = $('[data-visor-contador]');
  var anterior = $('[data-visor-anterior]');
  var siguiente = $('[data-visor-siguiente]');
  var actual = 0;
  var inicioTactil = null;

  function mostrar(n) {
    if (!visibles.length) return;
    actual = (n + visibles.length) % visibles.length;
    var item = visibles[actual];
    visorImagen.textContent = '';
    visorImagen.appendChild(crearImagen(item, item.src || item.thumb, item.src_fallback, false));
    visorEpigrafe.textContent = item.caption || '';
    visorContador.textContent = [(actual + 1) + ' de ' + visibles.length, item.proyecto, item.category].filter(Boolean).join(' · ');
    anterior.disabled = siguiente.disabled = visibles.length < 2;
  }
  function abrirVisor(n) {
    mostrar(n);
    visor.showModal();
    document.body.classList.add('sin-desplazamiento');
  }
  anterior.addEventListener('click', function () { mostrar(actual - 1); });
  siguiente.addEventListener('click', function () { mostrar(actual + 1); });
  $('[data-visor-cerrar]').addEventListener('click', function () { visor.close(); });
  visor.addEventListener('close', function () { document.body.classList.remove('sin-desplazamiento'); });
  visor.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(actual - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(actual + 1); }
  });
  var figura = $('.visor__figura', visor);
  figura.addEventListener('touchstart', function (e) {
    inicioTactil = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  figura.addEventListener('touchend', function (e) {
    if (!inicioTactil) return;
    var dx = e.changedTouches[0].clientX - inicioTactil.x;
    var dy = e.changedTouches[0].clientY - inicioTactil.y;
    inicioTactil = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) mostrar(actual + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- Contáctenos ---------- */
  var formulario = $('[data-formulario]');
  var botonEnviar = $('[data-enviar]');
  var respuesta = $('[data-respuesta]');
  var respuestaTexto = $('[data-respuesta-texto]');
  var respuestaNota = $('[data-respuesta-nota]');
  var enlaceCorreo = $('[data-mailto]');
  var campos = {
    nombre: $('#nombre'),
    correo: $('#correo'),
    telefono: $('#telefono'),
    espacio: $('#espacio'),
    mensaje: $('#mensaje')
  };
  var REGLAS = {
    nombre: function (v) { return v ? '' : 'Ingresá tu nombre'; },
    correo: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Ingresá un correo válido'; },
    mensaje: function (v) { return v ? '' : 'Contanos qué necesitás'; }
  };

  function validar(clave) {
    var error = REGLAS[clave](campos[clave].value.trim());
    if (error) campos[clave].setAttribute('aria-invalid', 'true');
    else campos[clave].removeAttribute('aria-invalid');
    $('#error-' + clave).textContent = error;
    return !error;
  }

  function armarMailto() {
    var destino = CORREO_DESTINO === 'CORREO_A_CONFIRMAR' ? '' : CORREO_DESTINO;
    var espacio = campos.espacio.value;
    var asunto = 'Consulta para AF Carpinterías' + (espacio ? ': ' + espacio : '');
    var cuerpo = [
      'Nombre: ' + campos.nombre.value.trim(),
      'Correo electrónico: ' + campos.correo.value.trim(),
      'Teléfono / WhatsApp: ' + (campos.telefono.value.trim() || 'sin indicar'),
      'Tipo de espacio: ' + (espacio || 'sin indicar'),
      '',
      campos.mensaje.value.trim()
    ].join('\r\n');
    return 'mailto:' + destino + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpo);
  }

  function responder(texto, conCorreo) {
    respuesta.hidden = false;
    respuestaTexto.textContent = texto;
    enlaceCorreo.hidden = !conCorreo;
    respuestaNota.hidden = !(conCorreo && CORREO_DESTINO === 'CORREO_A_CONFIRMAR');
    if (conCorreo) enlaceCorreo.href = armarMailto();
    respuesta.focus({ preventScroll: true });
    respuesta.scrollIntoView({ block: 'nearest' });
  }

  Object.keys(REGLAS).forEach(function (clave) {
    campos[clave].addEventListener('input', function () {
      if (campos[clave].hasAttribute('aria-invalid')) validar(clave);
    });
  });
  formulario.addEventListener('input', function () {
    if (!respuesta.hidden && !enlaceCorreo.hidden) enlaceCorreo.href = armarMailto();
  });

  formulario.addEventListener('submit', function (e) {
    e.preventDefault();
    respuesta.hidden = true;
    var invalidos = Object.keys(REGLAS).filter(function (c) { return !validar(c); });
    if (invalidos.length) {
      campos[invalidos[0]].focus();
      return;
    }

    var trampa = $('#botcheck').value;
    if (trampa || WEB3FORMS_ACCESS_KEY === 'TU_ACCESS_KEY_WEB3FORMS') {
      responder('Todavía no está configurado el envío automático. Podés enviar tu consulta desde tu correo:', true);
      return;
    }

    botonEnviar.disabled = true;
    botonEnviar.textContent = 'Enviando…';
    var control = window.AbortController ? new AbortController() : null;
    var limite = setTimeout(function () { if (control) control.abort(); }, 12000);

    fetch(WEB3FORMS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      signal: control ? control.signal : undefined,
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: 'Consulta desde el sitio de AF Carpinterías',
        name: campos.nombre.value.trim(),
        email: campos.correo.value.trim(),
        telefono: campos.telefono.value.trim(),
        espacio: campos.espacio.value,
        message: campos.mensaje.value.trim(),
        botcheck: ''
      })
    })
      .then(function (r) { return r.json().then(function (j) { return r.ok && j.success; }); })
      .then(function (ok) {
        if (!ok) throw new Error('envío rechazado');
        formulario.reset();
        responder('¡Gracias! Tu consulta se envió correctamente.', false);
      })
      .catch(function () {
        responder('No pudimos enviar tu consulta. Podés mandarla desde tu correo:', true);
      })
      .then(function () {
        clearTimeout(limite);
        botonEnviar.disabled = false;
        botonEnviar.textContent = 'Enviar consulta';
      });
  });
  botonEnviar.disabled = false;
})();
