/* AF Carpinterías · Concepto 04 · Muestrario Bento */
(function () {
  'use strict';

  var WEB3FORMS_ACCESS_KEY = 'TU_ACCESS_KEY_WEB3FORMS';
  var CORREO_DESTINO = 'CORREO_A_CONFIRMAR';
  var RAIZ = '../../';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  function crear(etiqueta, atributos, texto) {
    var el = document.createElement(etiqueta);
    Object.keys(atributos || {}).forEach(function (k) { el.setAttribute(k, atributos[k]); });
    if (texto != null) el.textContent = texto;
    return el;
  }
  function normalizar(t) {
    return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  /* ---------- Paneles (<dialog>): menú y ficha ---------- */
  $$('dialog.panel').forEach(function (panel) {
    // Clic fuera de la caja (sobre el fondo) cierra el panel.
    var inicioFuera = false;
    function fuera(e) {
      var r = panel.getBoundingClientRect();
      return e.target === panel && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
    }
    panel.addEventListener('pointerdown', function (e) { inicioFuera = fuera(e); });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('[data-cerrar]') || (inicioFuera && fuera(e))) panel.close();
      inicioFuera = false;
    });
  });

  var menu = $('#menu-movil');
  var botonMenu = $('.abrir-menu');
  botonMenu.addEventListener('click', function () {
    menu.showModal();
    botonMenu.setAttribute('aria-expanded', 'true');
  });
  menu.addEventListener('close', function () { botonMenu.setAttribute('aria-expanded', 'false'); });
  $$('a', menu).forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var destino = $(a.getAttribute('href'));
      menu.close();
      irA(destino);
    });
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', function (m) {
    if (m.matches && menu.open) menu.close();
  });

  function irA(destino, enfocar) {
    if (!destino) return;
    var foco = enfocar || destino;
    if (!foco.matches('a, button, input, select, textarea, [tabindex]')) foco.setAttribute('tabindex', '-1');
    foco.focus({ preventScroll: true });
    destino.scrollIntoView({ block: 'start' });
    if (destino.id && window.history.replaceState) window.history.replaceState(null, '', '#' + destino.id);
  }

  /* ---------- Ficha de detalle ---------- */
  var DETALLES = {
    veta: {
      categoria: 'Detalle · La veta', titulo: 'La dirección de la veta',
      nota: 'La misma madera cambia según cómo se oriente: en vertical acompaña la altura y en horizontal alarga la pieza. Imagen ilustrativa.',
      src: 'img/detalle-veta.webp',
      alt: 'Ilustración de dos tablas de madera, una con la veta vertical y otra con la veta horizontal'
    },
    canto: {
      categoria: 'Detalle · El canto', titulo: 'El borde de cada tablero',
      nota: 'El canto se ve y se toca a diario. Un borde prolijo y parejo hace a la terminación de todo el mueble. Imagen ilustrativa.',
      src: 'img/detalle-canto.webp',
      alt: 'Ilustración de la esquina de un tablero de madera con sus cantos'
    },
    union: {
      categoria: 'Detalle · La unión', titulo: 'Donde dos piezas se encuentran',
      nota: 'En una unión de cola de milano las piezas se traban entre sí. Es un ejemplo clásico de cómo un encuentro puede ser parte del diseño. Imagen ilustrativa.',
      src: 'img/detalle-union.webp',
      alt: 'Ilustración de una unión de cola de milano entre dos piezas de madera'
    }
  };
  var NOTAS = {
    'obra terminada': 'El bar ya terminado, con la madera, la iluminación y el mobiliario en su lugar.',
    'ejecucion en obra': 'Un momento de la fabricación o del montaje, antes de terminar la obra.',
    'detalles y terminaciones': 'Una mirada de cerca a encuentros, interiores y superficies de madera.'
  };
  var NOTA_GENERAL = 'Un trabajo de carpintería pensado para el espacio que lo recibe.';

  var ficha = $('#ficha');
  var fichaImagen = $('#ficha-imagen');
  var fichaConsultar = $('#ficha-consultar');
  var lista = [];      // piezas entre las que se puede avanzar
  var posicion = 0;
  var origen = null;   // elemento que abrió la ficha

  function crearImagen(src, respaldo, attrs) {
    var img = crear('img', attrs);
    if (!respaldo) {
      img.src = src;
      return img;
    }
    var picture = crear('picture');
    var fuente = crear('source', { srcset: encodeURI(src) });
    var ext = (src.split('.').pop() || '').toLowerCase();
    if (ext === 'webp' || ext === 'avif') fuente.type = 'image/' + ext;
    img.src = encodeURI(respaldo);
    picture.appendChild(fuente);
    picture.appendChild(img);
    return picture;
  }

  function mostrarEnFicha() {
    var d = lista[posicion];
    $('#ficha-categoria').textContent = d.categoria;
    $('#ficha-titulo').textContent = d.titulo;
    $('#ficha-nota').textContent = d.nota;
    fichaImagen.textContent = '';
    var attrs = { alt: d.alt };
    if (d.width && d.height) { attrs.width = d.width; attrs.height = d.height; }
    fichaImagen.appendChild(crearImagen(d.src, d.respaldo, attrs));
    fichaConsultar.textContent = d.obra ? 'Consultar por un trabajo así' : 'Hacer una consulta';
    $('#ficha-paso').hidden = lista.length < 2;
    $('#ficha-conteo').textContent = (posicion + 1) + ' de ' + lista.length;
  }
  function abrirFicha(elementos, indice, disparador) {
    lista = elementos;
    posicion = indice;
    origen = disparador;
    mostrarEnFicha();
    if (!ficha.open) ficha.showModal();
    ficha.scrollTop = 0;
  }
  function avanzar(paso) {
    posicion = (posicion + paso + lista.length) % lista.length;
    mostrarEnFicha();
  }
  $('#ficha-anterior').addEventListener('click', function () { avanzar(-1); });
  $('#ficha-siguiente').addEventListener('click', function () { avanzar(1); });
  ficha.addEventListener('keydown', function (e) {
    if (lista.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); avanzar(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); avanzar(1); }
  });
  ficha.addEventListener('close', function () {
    if (origen && origen.isConnected) origen.focus({ preventScroll: true });
  });
  fichaConsultar.addEventListener('click', function () {
    // La categoría de la foto no se copia al formulario: ahí va el espacio de quien consulta.
    origen = null;
    ficha.close();
    irA($('#contactenos'), $('#nombre'));
  });

  var claves = Object.keys(DETALLES);
  $$('[data-detalle]').forEach(function (boton) {
    boton.addEventListener('click', function () {
      abrirFicha(claves.map(function (k) { return DETALLES[k]; }), claves.indexOf(boton.dataset.detalle), boton);
    });
  });

  /* ---------- Galería ---------- */
  var galeria = $('#galeria');
  var filtros = $('#filtros');
  var items = [];
  var filtroActual = null;

  function datosValidos(d) { return d && Array.isArray(d.items); }

  function cargarGaleria() {
    var respaldo = function () { return window.AF_GALLERY_FALLBACK || { categorias: [], items: [] }; };
    if (!window.fetch || window.location.protocol === 'file:') return Promise.resolve(respaldo());
    return fetch(RAIZ + 'content/gallery-manifest.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (d) { if (!datosValidos(d)) throw new Error('formato'); return d; })
      .catch(respaldo);
  }

  // Mosaico bento: las destacadas ocupan dos tercios y cada tarjeta toma el alto de su foto.
  function acomodar(li) {
    var espacio = parseFloat(getComputedStyle(galeria).columnGap) || 16;
    li.style.gridRowEnd = 'span ' + Math.ceil((li.firstElementChild.offsetHeight + espacio) / 2);
  }
  var observador = window.ResizeObserver ? new ResizeObserver(function (entradas) {
    entradas.forEach(function (en) { if (en.target.parentElement) acomodar(en.target.parentElement); });
  }) : null;

  function fichaDeItem(item) {
    var caption = (item.caption || '').trim();
    var alt = item.alt || ('Trabajo de AF Carpinterías: ' + item.category);
    return {
      obra: true,
      categoria: [item.proyecto, item.category].filter(Boolean).join(' · '),
      titulo: caption || item.category,
      nota: NOTAS[normalizar(item.category)] || NOTA_GENERAL,
      src: RAIZ + item.src,
      respaldo: item.src_fallback ? RAIZ + item.src_fallback : null,
      alt: alt, width: item.width, height: item.height
    };
  }

  function pintarGaleria() {
    var visibles = items.filter(function (it) { return !filtroActual || it.category === filtroActual; });
    var fichas = visibles.map(fichaDeItem);
    if (observador) observador.disconnect();
    galeria.textContent = '';

    visibles.forEach(function (item, i) {
      var li = crear('li', { class: 'pieza' });
      if (item.destacada) li.classList.add('pieza--grande');
      if (i % 9 === 3 || i % 9 === 6) li.classList.add('pieza--oscura');
      else if (i % 9 === 1 || i % 9 === 8) li.classList.add('pieza--arena');
      if (item.width && item.height) li.style.setProperty('--proporcion', item.width + ' / ' + item.height);

      var boton = crear('button', { type: 'button', class: 'pieza__boton', 'aria-haspopup': 'dialog' });
      var marco = crear('span', { class: 'pieza__marco' });
      var attrs = { alt: fichas[i].alt, loading: 'lazy', decoding: 'async' };
      if (item.width && item.height) { attrs.width = item.width; attrs.height = item.height; }
      var mini = item.thumb || item.src;
      marco.appendChild(crearImagen(
        item.thumb_fallback ? RAIZ + mini : encodeURI(RAIZ + mini),
        item.thumb_fallback ? RAIZ + item.thumb_fallback : null,
        attrs));

      var datos = crear('span', { class: 'pieza__datos' });
      var textos = crear('span', { class: 'pieza__textos' });
      var caption = (item.caption || '').trim();
      textos.appendChild(crear('span', { class: 'pieza__categoria' }, item.category));
      if (caption && normalizar(caption) !== normalizar(item.category)) {
        textos.appendChild(crear('span', { class: 'pieza__epigrafe' }, caption));
      }
      datos.appendChild(textos);
      datos.appendChild(crear('span', { class: 'pieza__mas', 'aria-hidden': 'true' }, '+'));

      boton.appendChild(marco);
      boton.appendChild(datos);
      boton.addEventListener('click', function () { abrirFicha(fichas, i, boton); });
      li.appendChild(boton);
      galeria.appendChild(li);
      acomodar(li);
      if (observador) observador.observe(boton);
    });
  }

  function categoriasDe(datos) {
    var declaradas = Array.isArray(datos.categorias) ? datos.categorias : [];
    var presentes = [];
    datos.items.forEach(function (it) { if (it.category && presentes.indexOf(it.category) === -1) presentes.push(it.category); });
    return presentes.sort(function (a, b) {
      var x = declaradas.indexOf(a), y = declaradas.indexOf(b);
      return (x < 0 ? 999 : x) - (y < 0 ? 999 : y);
    });
  }

  function armarFiltros(categorias) {
    filtros.textContent = '';
    if (categorias.length < 2) { filtros.hidden = true; return; }
    [null].concat(categorias).forEach(function (cat) {
      var b = crear('button', { type: 'button', 'aria-pressed': String(cat === null) }, cat || 'Todos');
      b.addEventListener('click', function () {
        if (filtroActual === cat) return;
        filtroActual = cat;
        $$('button', filtros).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        var cambiar = function () {
          pintarGaleria();
          var n = galeria.children.length;
          $('#estado-galeria').textContent = (n === 1 ? 'Se muestra 1 foto' : 'Se muestran ' + n + ' fotos') + (cat ? ' de ' + cat : '') + '.';
        };
        if (document.startViewTransition && !sinMovimiento.matches) document.startViewTransition(cambiar);
        else cambiar();
      });
      filtros.appendChild(b);
    });
  }

  cargarGaleria().then(function (datos) {
    if (!datosValidos(datos)) return;
    items = datos.items;
    armarFiltros(categoriasDe(datos));
    pintarGaleria();
    // Si se llegó con un ancla, la galería recién dibujada puede haber movido el destino.
    if (window.location.hash.length > 1) {
      var destino = document.getElementById(window.location.hash.slice(1));
      if (destino) destino.scrollIntoView({ behavior: 'auto' });
    }
  });

  /* ---------- Comparador de terminaciones ---------- */
  var comparador = $('#comparador');
  var rango = $('#rango-comparador');
  var vistas = $$('[data-posicion]');

  function fijarPosicion(v) {
    v = Math.round(Number(v));
    comparador.style.setProperty('--pos', v + '%');
    comparador.style.setProperty('--n', v);
    rango.value = v;
    rango.setAttribute('aria-valuetext', 'Mate ' + v + ' por ciento, satinado ' + (100 - v) + ' por ciento');
    $('.etiqueta--mate', comparador).style.opacity = v < 18 ? 0 : 1;
    $('.etiqueta--satinado', comparador).style.opacity = v > 76 ? 0 : 1;
    vistas.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.posicion) === v)); });
  }
  var animacion = 0;
  function deslizarHasta(meta) {
    cancelAnimationFrame(animacion);
    var desde = Number(rango.value), t0 = null;
    if (sinMovimiento.matches) { fijarPosicion(meta); return; }
    animacion = requestAnimationFrame(function paso(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / 300);
      fijarPosicion(desde + (meta - desde) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) animacion = requestAnimationFrame(paso);
    });
  }
  rango.addEventListener('input', function () { cancelAnimationFrame(animacion); fijarPosicion(rango.value); });
  vistas.forEach(function (b) {
    b.addEventListener('click', function () { deslizarHasta(Number(b.dataset.posicion)); });
  });
  $$('input[name="tono"]').forEach(function (r) {
    r.addEventListener('change', function () { comparador.dataset.tono = r.value; });
  });
  var rangoLuz = $('#rango-luz');
  function fijarLuz() {
    comparador.style.setProperty('--luz', rangoLuz.value);
    rangoLuz.setAttribute('aria-valuetext', rangoLuz.value < 34 ? 'Luz desde la izquierda' : rangoLuz.value > 66 ? 'Luz desde la derecha' : 'Luz de frente');
  }
  rangoLuz.addEventListener('input', fijarLuz);
  // Los navegadores pueden restaurar valores al recargar: se sincroniza el estado inicial.
  fijarPosicion(rango.value);
  fijarLuz();
  var tonoInicial = $('input[name="tono"]:checked');
  if (tonoInicial) comparador.dataset.tono = tonoInicial.value;

  /* ---------- A medida: ancho del mueble en el espacio ---------- */
  var ancho = $('#ancho-nicho');
  function fijarAncho() {
    $('.nicho').style.setProperty('--ancho-mueble', ancho.value + '%');
    ancho.setAttribute('aria-valuetext', ancho.value === '100' ? 'El mueble ocupa todo el espacio' : 'Ancho del mueble: ' + ancho.value + ' por ciento del espacio');
  }
  ancho.addEventListener('input', fijarAncho);
  fijarAncho();

  /* ---------- Formulario ---------- */
  var formulario = $('#formulario');
  var botonEnviar = $('#enviar');
  var resultado = $('#resultado');
  var textoConsulta = '';
  botonEnviar.disabled = false;

  var reglas = {
    nombre: function (v) { return v ? '' : 'Ingresá tu nombre'; },
    correo: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Ingresá un correo válido'; },
    mensaje: function (v) { return v ? '' : 'Contanos qué necesitás'; }
  };
  function validar(id) {
    var campo = document.getElementById(id);
    var error = document.getElementById('error-' + id);
    var mensaje = reglas[id](campo.value.trim());
    error.textContent = mensaje;
    error.hidden = !mensaje;
    if (mensaje) campo.setAttribute('aria-invalid', 'true');
    else campo.removeAttribute('aria-invalid');
    return !mensaje;
  }
  Object.keys(reglas).forEach(function (id) {
    var campo = document.getElementById(id);
    campo.addEventListener('blur', function () { if (campo.value.trim()) validar(id); });
    campo.addEventListener('input', function () { if (campo.hasAttribute('aria-invalid')) validar(id); });
  });
  // Si se modifica la consulta, el texto preparado deja de ser válido.
  formulario.addEventListener('input', function () { resultado.hidden = true; });

  function valor(id) { return document.getElementById(id).value.trim(); }

  function mostrarResultado(texto, conAlternativa) {
    $('#resultado-texto').textContent = texto;
    $('#resultado-acciones').hidden = !conAlternativa;
    $('#resultado-nota').textContent = '';
    resultado.hidden = false;
    resultado.focus({ preventScroll: true });
    resultado.scrollIntoView({ block: 'nearest' });
  }
  function ofrecerCorreo(motivo, datos) {
    var asunto = 'Consulta para AF Carpinterías' + (datos.espacio ? ' · ' + datos.espacio : '');
    var cuerpo = [
      'Nombre: ' + datos.nombre,
      'Correo electrónico: ' + datos.correo,
      datos.telefono ? 'Teléfono / WhatsApp: ' + datos.telefono : '',
      datos.espacio ? 'Tipo de espacio: ' + datos.espacio : '',
      '',
      datos.mensaje
    ].filter(function (l, i) { return l !== '' || i === 4; }).join('\n');
    var destino = CORREO_DESTINO === 'CORREO_A_CONFIRMAR' ? '' : CORREO_DESTINO;
    textoConsulta = asunto + '\n\n' + cuerpo;
    $('#abrir-correo').href = 'mailto:' + destino + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(cuerpo.replace(/\n/g, '\r\n'));
    mostrarResultado(motivo, true);
  }

  $('#copiar').addEventListener('click', function () {
    var nota = $('#resultado-nota');
    var fallo = function () { nota.textContent = 'No se pudo copiar automáticamente. Usá el botón «Abrir mi correo».'; };
    if (!navigator.clipboard) { fallo(); return; }
    navigator.clipboard.writeText(textoConsulta).then(function () { nota.textContent = 'Consulta copiada.'; }, fallo);
  });

  formulario.addEventListener('submit', function (e) {
    e.preventDefault();
    if (botonEnviar.disabled) return;
    var validos = Object.keys(reglas).map(function (id) { return validar(id); });
    if (validos.indexOf(false) !== -1) {
      resultado.hidden = true;
      $('[aria-invalid="true"]', formulario).focus();
      return;
    }
    if ($('#botcheck').value) return; // campo trampa completado: es un envío automático

    var datos = { nombre: valor('nombre'), correo: valor('correo'), telefono: valor('telefono'), espacio: valor('espacio'), mensaje: valor('mensaje') };

    if (WEB3FORMS_ACCESS_KEY === 'TU_ACCESS_KEY_WEB3FORMS') {
      ofrecerCorreo('Todavía no está configurado el envío automático. Podés enviar tu consulta desde tu correo:', datos);
      return;
    }

    botonEnviar.disabled = true;
    botonEnviar.textContent = 'Enviando…';
    var control = window.AbortController ? new AbortController() : null;
    var reloj = setTimeout(function () { if (control) control.abort(); }, 15000);

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: control ? control.signal : undefined,
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: 'Consulta para AF Carpinterías',
        from_name: datos.nombre,
        name: datos.nombre,
        email: datos.correo,
        'Teléfono / WhatsApp': datos.telefono,
        'Tipo de espacio': datos.espacio,
        message: datos.mensaje
      })
    })
      .then(function (r) {
        return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error('envío'); });
      })
      .then(function () {
        formulario.reset();
        mostrarResultado('Tu consulta se envió. ¡Gracias por escribirnos!', false);
      })
      .catch(function () {
        ofrecerCorreo('No pudimos enviar la consulta. Podés enviarla desde tu correo:', datos);
      })
      .then(function () {
        clearTimeout(reloj);
        botonEnviar.disabled = false;
        botonEnviar.textContent = 'Enviar consulta';
      });
  });
})();
