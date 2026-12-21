/* AF Carpinterías · 05 · Proceso a Medida */
(() => {
  'use strict';

  const WEB3FORMS_ACCESS_KEY = 'TU_ACCESS_KEY_WEB3FORMS';
  const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
  const CORREO_DESTINO = 'CORREO_A_CONFIRMAR';
  const RAIZ = '../../';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  function crear(etiqueta, atributos = {}, ...hijos) {
    const el = document.createElement(etiqueta);
    for (const [clave, valor] of Object.entries(atributos)) {
      if (valor === undefined || valor === null || valor === false) continue;
      if (clave === 'class') el.className = valor;
      else el.setAttribute(clave, valor === true ? '' : valor);
    }
    el.append(...hijos.filter(Boolean));
    return el;
  }

  /* Lleva la vista y el foco a una sección de la página. */
  function irA(id, { historial = true, enfocar = true } = {}) {
    const destino = document.getElementById(id);
    if (!destino) return;
    destino.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'start' });
    if (enfocar) destino.focus({ preventScroll: true });
    if (historial) {
      try { history.pushState(null, '', '#' + id); } catch (e) { /* file:// restringido */ }
    }
  }

  /* ---------------- Menú móvil ---------------- */
  const menu = $('#menu');
  const botonMenu = $('.boton-menu');

  botonMenu.addEventListener('click', () => {
    menu.showModal();
    botonMenu.setAttribute('aria-expanded', 'true');
  });
  menu.addEventListener('close', () => {
    botonMenu.setAttribute('aria-expanded', 'false');
    botonMenu.focus({ preventScroll: true });
  });
  menu.addEventListener('click', (e) => {
    if (e.target === menu || e.target.closest('[data-cerrar]')) { menu.close(); return; }
    const enlace = e.target.closest('a[href^="#"]');
    if (enlace) {
      e.preventDefault();
      menu.close();
      requestAnimationFrame(() => irA(enlace.getAttribute('href').slice(1)));
    }
  });
  window.matchMedia('(min-width: 1080px)').addEventListener('change', (e) => {
    if (e.matches && menu.open) menu.close();
  });

  /* ---------------- Avance de lectura ---------------- */
  const recorrido = $('#recorrido');
  const linea = $('.linea');
  const nodos = $$('.nodo');
  /* El capítulo «Contáctenos» empieza en el armador, que es su antesala. */
  const capitulos = [
    ['diseno', 'diseno'],
    ['calidad', 'calidad'],
    ['a-medida', 'a-medida'],
    ['trabajos', 'trabajos'],
    ['contactenos', 'arma'],
  ].map(([nombre, inicio]) => ({
    enlace: $(`[data-capitulo="${nombre}"]`),
    seccion: document.getElementById(inicio),
  }));

  let medidas = null;
  let pendiente = false;

  function medir() {
    const y = window.scrollY;
    const arribaRecorrido = recorrido.getBoundingClientRect().top + y;
    const centros = nodos.map((n) => n.offsetParent === null ? 0 : n.parentElement.offsetTop + n.offsetTop + n.offsetHeight / 2);
    const largo = centros[centros.length - 1] || recorrido.offsetHeight;
    linea.style.setProperty('--largo-linea', `${largo}px`);
    medidas = {
      arribaRecorrido,
      largo,
      centros,
      inicios: capitulos.map((c) => c.seccion.getBoundingClientRect().top + y),
      fin: recorrido.getBoundingClientRect().bottom + y,
    };
  }

  function pintar() {
    pendiente = false;
    if (!medidas) medir();
    const alto = window.innerHeight;
    const y = window.scrollY;
    const maximo = Math.max(0, document.documentElement.scrollHeight - alto);
    /* La línea de lectura baja hacia el borde inferior al acercarse al final. */
    const extra = Math.max(0, 1 - (maximo - y) / alto);
    const lectura = y + alto * (0.42 + 0.58 * extra);

    let activo = -1;
    capitulos.forEach((c, i) => {
      const desde = medidas.inicios[i];
      const hasta = i + 1 < capitulos.length ? medidas.inicios[i + 1] : medidas.fin;
      const p = Math.min(1, Math.max(0, (lectura - desde) / Math.max(1, hasta - desde)));
      c.enlace.style.setProperty('--p', p.toFixed(4));
      if (lectura >= desde) activo = i;
    });
    capitulos.forEach((c, i) => {
      if (i === activo) c.enlace.setAttribute('aria-current', 'location');
      else c.enlace.removeAttribute('aria-current');
    });

    const avance = Math.min(1, Math.max(0, (lectura - medidas.arribaRecorrido) / medidas.largo));
    linea.style.setProperty('--avance', avance.toFixed(4));
    nodos.forEach((n, i) => {
      n.classList.toggle('alcanzado', lectura - medidas.arribaRecorrido >= medidas.centros[i] - 1);
    });
  }

  function programar() {
    if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); }
  }
  function remedir() { medidas = null; programar(); }

  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', remedir);
  if ('ResizeObserver' in window) new ResizeObserver(remedir).observe(document.body);
  programar();

  /* ---------------- Capítulo A Medida ---------------- */
  const regulador = $('#ancho');
  const espacio = $('#espacio');
  const mueble = $('#mueble');
  const cota = $('#cota-valor');
  const secuencia = ['puerta', 'cajones', 'estantes', 'puerta', 'puerta', 'estantes'];

  function ajustarAncho() {
    const cm = Number(regulador.value);
    const cantidad = Math.max(2, Math.round(cm / 50));
    espacio.style.setProperty('--ancho', `${(cm / Number(regulador.max)) * 100}%`);
    cota.textContent = `${cm} cm`;
    regulador.setAttribute('aria-valuetext', `${cm} centímetros, ${cantidad} módulos`);
    if (mueble.childElementCount !== cantidad) {
      mueble.replaceChildren(...Array.from({ length: cantidad }, (_, i) =>
        crear('span', { class: `modulo modulo--${secuencia[i % secuencia.length]}` })));
    }
  }
  regulador.addEventListener('input', ajustarAncho);
  ajustarAncho();

  /* ---------------- Armá tu consulta ---------------- */
  const estado = { espacio: '', terminacion: '', etapa: '' };
  const claves = ['espacio', 'terminacion', 'etapa'];
  const ayudas = [
    'Elegí un tipo de espacio para seguir.',
    'Elegí un estilo de terminación para seguir. Si no lo sabés, marcá «A definir juntos».',
    'Elegí la etapa de tu proyecto para terminar.',
  ];
  const pasos = $$('.paso');
  const botonesPaso = $$('[data-ir]');
  const atras = $('#paso-atras');
  const siguiente = $('#paso-siguiente');
  const avisoArmador = $('#armador-aviso');
  const reiniciar = $('#reiniciar');
  const chip = $('#armado-chip');
  const tipo = $('#tipo');
  const mensaje = $('#mensaje');
  let pasoActual = 0;
  let textoGenerado = '';

  function redactar() {
    const lineas = [];
    if (estado.espacio) lineas.push(`• Tipo de espacio: ${estado.espacio}`);
    if (estado.terminacion) lineas.push(`• Estilo de terminación: ${estado.terminacion}`);
    if (estado.etapa) lineas.push(`• Etapa del proyecto: ${estado.etapa}`);
    if (!lineas.length) return '';
    return ['Hola, AF Carpinterías. Quiero consultar por un trabajo a medida.', ...lineas].join('\n');
  }

  /* Actualiza el mensaje sin pisar lo que la persona haya escrito. */
  function volcarEnFormulario(cambioEspacio) {
    const nuevo = redactar();
    const actual = mensaje.value;
    if (textoGenerado && actual.includes(textoGenerado)) {
      mensaje.value = actual.replace(textoGenerado, () => nuevo).replace(/^\s+/, '');
    } else if (!actual.trim()) {
      mensaje.value = nuevo;
    } else if (nuevo) {
      /* La persona editó el texto armado: se quita lo anterior línea por línea. */
      const propio = actual
        .split('\n')
        .filter((l) => !/^• (Tipo de espacio|Estilo de terminación|Etapa del proyecto):/.test(l) &&
          !/AF Carpinterías\. Quiero consultar por un trabajo a medida\.$/.test(l))
        .join('\n')
        .trim();
      mensaje.value = propio ? `${nuevo}\n\n${propio}` : nuevo;
    }
    textoGenerado = nuevo;
    if (cambioEspacio) tipo.value = estado.espacio;
    if (mensaje.value.trim() && mensaje.getAttribute('aria-invalid')) validarCampo(mensaje);
  }

  function actualizarResumen() {
    claves.forEach((clave, i) => {
      const dd = $(`[data-resumen="${clave}"]`);
      dd.textContent = estado[clave] || 'Sin elegir';
      dd.classList.toggle('vacio', !estado[clave]);
      $$('.ficha__barra i')[i].classList.toggle('lleno', Boolean(estado[clave]));
      botonesPaso[i].classList.toggle('completo', Boolean(estado[clave]));
    });
    const hayAlgo = claves.some((c) => estado[c]);
    reiniciar.hidden = !hayAlgo;
    chip.hidden = !hayAlgo;
  }

  function actualizarBotones() {
    atras.disabled = pasoActual === 0;
    siguiente.textContent = pasoActual === pasos.length - 1 ? 'Ir al formulario →' : 'Siguiente →';
  }

  function mostrarPaso(indice, enfocar = true) {
    pasoActual = Math.min(pasos.length - 1, Math.max(0, indice));
    pasos.forEach((p, i) => { p.hidden = i !== pasoActual; });
    botonesPaso.forEach((b, i) => {
      if (i === pasoActual) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    avisoArmador.textContent = '';
    actualizarBotones();
    if (enfocar) $('legend', pasos[pasoActual]).focus({ preventScroll: true });
    remedir();
  }

  function elegir(clave, valor) {
    estado[clave] = valor;
    avisoArmador.textContent = '';
    actualizarResumen();
    volcarEnFormulario(clave === 'espacio');
  }

  $('.armador').addEventListener('change', (e) => {
    const input = e.target;
    if (input.type === 'radio' && input.name in estado) elegir(input.name, input.value);
  });
  botonesPaso.forEach((b) => b.addEventListener('click', () => mostrarPaso(Number(b.dataset.ir))));
  atras.addEventListener('click', () => mostrarPaso(pasoActual - 1));
  siguiente.addEventListener('click', () => {
    if (!estado[claves[pasoActual]]) {
      avisoArmador.textContent = ayudas[pasoActual];
      return;
    }
    if (pasoActual < pasos.length - 1) mostrarPaso(pasoActual + 1);
    else irAlFormulario();
  });

  function irAlFormulario() {
    irA('contactenos', { enfocar: false });
    $('#nombre').focus({ preventScroll: true });
  }
  $('#ir-formulario').addEventListener('click', (e) => {
    e.preventDefault();
    irAlFormulario();
  });

  reiniciar.addEventListener('click', () => {
    claves.forEach((c) => { estado[c] = ''; });
    $$('.armador input[type="radio"]').forEach((i) => { i.checked = false; });
    actualizarResumen();
    volcarEnFormulario(true);
    mostrarPaso(0);
  });

  /* ---------------- Opciones de espacio ---------------- */
  const trazos = {
    'Cocinas': '<path d="M4 17h28v14H4zM4 22h28M13 22v9M23 22v9M8 17v-3a3 3 0 0 1 6 0M20 5h11v7H20z"/>',
    'Vestidores y placares': '<path d="M6 4h24v27H6zM18 4v27M15 16v5M21 16v5M9 31v2M27 31v2"/>',
    'Living': '<path d="M3 20h30v9H3zM13 20v9M23 20v9M6 29v3M30 29v3M8 5h20v10H8z"/>',
    'Baños': '<path d="M11 4h14v12H11zM5 21h26M8 21v10h20V21M18 21v10"/>',
    'Dormitorios': '<path d="M4 31v-9h28v9M4 27h28M7 22V8h22v14M10 22v-5h7v5M19 22v-5h7v5"/>',
    'Espacios de trabajo': '<path d="M3 20h30M6 20v12M30 20v12M20 20v7h10M11 7h14v9H11zM18 16v4"/>',
    'Local comercial': '<path d="M6 15v17h24V15M3 15l4-10h22l4 10zM10 32V22h7v10M21 22h6v5h-6z"/>',
    'Otro': '<path d="M5 5h26v26H5zM18 11v14M11 18h14"/>',
  };
  const trazoGenerico = '<path d="M6 6h24v24H6zM6 18h24M18 6v24"/>';

  function icono(nombre) {
    const plantilla = document.createElement('template');
    plantilla.innerHTML = `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false">${trazos[nombre] || trazoGenerico}</svg>`;
    return plantilla.content.firstElementChild;
  }

  // Los espacios son los de quien consulta: no dependen de las categorías de las fotos.
  const ESPACIOS = ['Cocinas', 'Vestidores y placares', 'Living', 'Dormitorios', 'Baños', 'Espacios de trabajo', 'Local comercial', 'Otro'];

  function cargarEspacios(nombres) {
    $('#opciones-espacio').replaceChildren(...nombres.map((nombre) => {
      const radio = crear('input', { type: 'radio', name: 'espacio', value: nombre });
      radio.checked = estado.espacio === nombre;
      return crear('label', { class: 'opcion' }, radio,
        crear('span', { class: 'opcion__caja' }, icono(nombre), crear('span', { class: 'opcion__nombre' }, nombre)));
    }));
    const elegido = tipo.value;
    tipo.replaceChildren(
      crear('option', { value: '' }, 'Elegí una opción'),
      ...nombres.map((n) => crear('option', { value: n }, n)),
    );
    tipo.value = elegido;
  }
  cargarEspacios(ESPACIOS);

  /* ---------------- Galería ---------------- */
  const galeria = $('#galeria');
  const filtros = $('#filtros');
  const galeriaEstado = $('#galeria-estado');
  let obras = [];
  let visibles = [];

  const ruta = (r) => (/^(https?:|data:|\/)/.test(r) ? r : RAIZ + r);

  function imagen(obra, grande) {
    const webp = grande ? obra.src : obra.thumb;
    const respaldo = grande ? obra.src_fallback : obra.thumb_fallback;
    const img = crear('img', {
      alt: obra.alt || obra.caption || obra.category,
      width: obra.width,
      height: obra.height,
      loading: grande ? 'eager' : 'lazy',
      decoding: 'async',
    });
    img.src = ruta(respaldo || webp);
    if (!respaldo) return img;
    return crear('picture', {}, crear('source', { srcset: encodeURI(ruta(webp)), type: 'image/webp' }), img);
  }

  function pintarGaleria(categoria) {
    visibles = categoria ? obras.filter((o) => o.category === categoria) : obras;
    galeria.replaceChildren(...visibles.map((obra, i) => {
      const boton = crear('button', {
        type: 'button',
        class: 'obra__boton',
        'aria-label': `Ver en grande: ${obra.alt || obra.caption || obra.category}`,
      }, imagen(obra, false));
      boton.addEventListener('click', () => abrirVisor(i));
      return crear('li', { class: 'obra' }, crear('figure', {}, boton,
        crear('figcaption', {},
          crear('span', { class: 'obra__categoria' }, obra.category),
          obra.caption || '')));
    }));
    galeria.scrollLeft = 0;
    $$('.filtro', filtros).forEach((f) => f.setAttribute('aria-pressed', String(f.dataset.categoria === categoria)));
    $('.galeria-pista').hidden = visibles.length < 2;
    remedir();
  }

  function cargarFiltros(categorias) {
    const conObras = categorias.filter((c) => obras.some((o) => o.category === c));
    const boton = (texto, valor) => {
      const b = crear('button', { type: 'button', class: 'filtro', 'data-categoria': valor, 'aria-pressed': 'false' }, texto);
      b.addEventListener('click', () => {
        pintarGaleria(valor);
        const n = visibles.length;
        galeriaEstado.textContent = `${n === 1 ? 'Se muestra 1 foto' : `Se muestran ${n} fotos`}: ${texto}.`;
      });
      return b;
    };
    filtros.replaceChildren(boton('Todos', ''), ...conObras.map((c) => boton(c, c)));
    filtros.hidden = conObras.length < 2;
  }

  /* ---------------- Visor ampliado ---------------- */
  const visor = $('#visor');
  let indiceVisor = 0;

  function mostrarEnVisor(i) {
    const total = visibles.length;
    indiceVisor = (i + total) % total;
    const obra = visibles[indiceVisor];
    $('#visor-imagen').replaceChildren(imagen(obra, true));
    $('#visor-titulo').textContent = obra.category;
    const epigrafe = $('#visor-epigrafe');
    const texto = obra.caption && obra.caption !== obra.category ? obra.caption : '';
    epigrafe.textContent = texto;
    epigrafe.hidden = !texto;
    $('#visor-contador').textContent = [`${indiceVisor + 1} de ${total}`, obra.proyecto].filter(Boolean).join(' · ');
    $('#visor-anterior').disabled = total < 2;
    $('#visor-siguiente').disabled = total < 2;
  }

  function abrirVisor(i) {
    mostrarEnVisor(i);
    visor.showModal();
  }

  $('#visor-anterior').addEventListener('click', () => mostrarEnVisor(indiceVisor - 1));
  $('#visor-siguiente').addEventListener('click', () => mostrarEnVisor(indiceVisor + 1));
  visor.addEventListener('click', (e) => {
    if (e.target === visor || e.target.closest('[data-cerrar]')) visor.close();
  });
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrarEnVisor(indiceVisor - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrarEnVisor(indiceVisor + 1); }
  });

  let inicioToque = null;
  const figura = $('.visor__figura');
  figura.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') inicioToque = { x: e.clientX, y: e.clientY };
  });
  figura.addEventListener('pointerup', (e) => {
    if (!inicioToque) return;
    const dx = e.clientX - inicioToque.x;
    const dy = e.clientY - inicioToque.y;
    inicioToque = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) mostrarEnVisor(indiceVisor + (dx < 0 ? 1 : -1));
  });
  figura.addEventListener('pointercancel', () => { inicioToque = null; });

  $('#visor-consultar').addEventListener('click', () => {
    // La categoría de la foto describe la obra: el espacio lo elige quien consulta.
    visor.close();
    mostrarPaso(0, false);
    requestAnimationFrame(() => {
      irA('arma', { enfocar: false });
      $('legend', pasos[pasoActual]).focus({ preventScroll: true });
    });
  });

  async function cargarDatos() {
    try {
      const respuesta = await fetch(RAIZ + 'content/gallery-manifest.json', { cache: 'no-cache' });
      if (!respuesta.ok) throw new Error(String(respuesta.status));
      const datos = await respuesta.json();
      if (!Array.isArray(datos.items)) throw new Error('Manifiesto sin ítems');
      return datos;
    } catch (e) {
      return window.AF_GALLERY_FALLBACK || { categorias: [], items: [] };
    }
  }

  cargarDatos().then((datos) => {
    obras = datos.items || [];
    const categorias = Array.from(new Set([...(datos.categorias || []), ...obras.map((o) => o.category)])).filter(Boolean);
    cargarFiltros(categorias);
    pintarGaleria('');
    /* Si se llegó con un ancla, se reubica una vez cargada la galería. */
    const ancla = location.hash.slice(1);
    if (ancla && document.getElementById(ancla)) {
      document.getElementById(ancla).scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  });

  /* ---------------- Formulario ---------------- */
  const formulario = $('#formulario');
  const enviar = $('#enviar');
  const resultado = $('#resultado');
  const abrirCorreo = $('#abrir-correo');
  const notaResultado = $('#resultado-nota');
  let textoConsulta = '';

  formulario.noValidate = true;

  const reglas = {
    nombre: (v) => (v ? '' : 'Ingresá tu nombre'),
    correo: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Ingresá un correo válido'),
    mensaje: (v) => (v ? '' : 'Contanos qué necesitás'),
  };

  function validarCampo(campo) {
    const error = reglas[campo.id](campo.value.trim());
    if (error) campo.setAttribute('aria-invalid', 'true');
    else campo.removeAttribute('aria-invalid');
    $(`#${campo.id}-error`).textContent = error;
    return !error;
  }

  Object.keys(reglas).forEach((id) => {
    const campo = document.getElementById(id);
    campo.addEventListener('input', () => { if (campo.getAttribute('aria-invalid')) validarCampo(campo); });
    campo.addEventListener('blur', () => { if (campo.value.trim()) validarCampo(campo); });
  });
  formulario.addEventListener('input', () => { resultado.hidden = true; });

  function armarConsulta() {
    const v = (id) => document.getElementById(id).value.trim();
    const lineas = [`Nombre: ${v('nombre')}`, `Correo electrónico: ${v('correo')}`];
    if (v('telefono')) lineas.push(`Teléfono / WhatsApp: ${v('telefono')}`);
    if (v('tipo')) lineas.push(`Tipo de espacio: ${v('tipo')}`);
    return [...lineas, '', v('mensaje')].join('\n');
  }

  function enlaceCorreo() {
    const destino = CORREO_DESTINO === 'CORREO_A_CONFIRMAR' ? '' : CORREO_DESTINO;
    const asunto = `Consulta a AF Carpinterías${tipo.value ? ` · ${tipo.value}` : ''}`;
    return `mailto:${destino}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(textoConsulta.replace(/\n/g, '\r\n'))}`;
  }

  function mostrarResultado({ titulo, texto, alternativa }) {
    $('#resultado-titulo').textContent = titulo;
    $('#resultado-texto').textContent = texto;
    $('#resultado-acciones').hidden = !alternativa;
    notaResultado.textContent = alternativa && CORREO_DESTINO === 'CORREO_A_CONFIRMAR'
      ? 'El correo de AF Carpinterías está a confirmar: el mensaje se abre sin destinatario.'
      : '';
    if (alternativa) abrirCorreo.href = enlaceCorreo();
    resultado.hidden = false;
    resultado.focus({ preventScroll: true });
    resultado.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'nearest' });
    remedir();
  }

  async function enviarConsulta() {
    const datos = new FormData(formulario);
    datos.append('access_key', WEB3FORMS_ACCESS_KEY);
    datos.append('subject', 'Consulta desde el sitio de AF Carpinterías');
    datos.append('from_name', 'Sitio de AF Carpinterías');
    const control = new AbortController();
    const limite = setTimeout(() => control.abort(), 12000);
    try {
      const respuesta = await fetch(WEB3FORMS_URL, {
        method: 'POST', body: datos, headers: { Accept: 'application/json' }, signal: control.signal,
      });
      const json = await respuesta.json();
      return respuesta.ok && json.success === true;
    } catch (e) {
      return false;
    } finally {
      clearTimeout(limite);
    }
  }

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    const invalidos = Object.keys(reglas)
      .map((id) => document.getElementById(id))
      .filter((campo) => !validarCampo(campo));
    if (invalidos.length) {
      resultado.hidden = true;
      invalidos[0].focus();
      return;
    }
    if ($('#botcheck').checked) return;

    textoConsulta = armarConsulta();

    if (WEB3FORMS_ACCESS_KEY === 'TU_ACCESS_KEY_WEB3FORMS') {
      mostrarResultado({
        titulo: 'Tu consulta está lista',
        texto: 'Todavía no está configurado el envío automático. Podés enviar tu consulta desde tu correo:',
        alternativa: true,
      });
      return;
    }

    enviar.disabled = true;
    enviar.textContent = 'Enviando…';
    const enviado = await enviarConsulta();
    enviar.disabled = false;
    enviar.textContent = 'Enviar consulta';

    if (enviado) {
      formulario.reset();
      textoGenerado = '';
      mostrarResultado({ titulo: 'Recibimos tu consulta', texto: 'Gracias por escribirnos.', alternativa: false });
    } else {
      mostrarResultado({
        titulo: 'No pudimos enviar tu consulta',
        texto: 'El envío automático falló. Podés enviar tu consulta desde tu correo:',
        alternativa: true,
      });
    }
  });

  $('#copiar').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(textoConsulta);
      notaResultado.textContent = 'Texto copiado. Ya podés pegarlo en un correo o en un mensaje.';
    } catch (e) {
      notaResultado.textContent = 'No se pudo copiar automáticamente. Seleccioná el texto del mensaje y copialo.';
    }
  });

  actualizarResumen();
  actualizarBotones();
})();
