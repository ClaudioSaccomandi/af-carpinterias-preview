/* AF Carpinterías · Concepto 03 · Plano Arquitectónico */
(function () {
  'use strict';

  // Pendiente de configuración: clave de Web3Forms y correo de destino.
  const WEB3FORMS_ACCESS_KEY = 'TU_ACCESS_KEY_WEB3FORMS';
  const CORREO_DESTINO = 'CORREO_A_CONFIRMAR';

  const RAIZ = '../../';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const limitar = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

  function crear(etiqueta, atributos = {}, ...hijos) {
    const el = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(atributos)) {
      if (k === 'class') el.className = v;
      else el.setAttribute(k, v);
    }
    el.append(...hijos);
    return el;
  }

  /* ---------------- Menú (cajón) ---------------- */
  function iniciarCajon() {
    const cajon = $('#indice');
    const boton = $('.boton-indice');
    if (!cajon || !boton || typeof cajon.showModal !== 'function') return;

    let destino = null;
    const abrir = () => {
      destino = null;
      cajon.showModal();
      boton.setAttribute('aria-expanded', 'true');
      $('.cajon__cerrar', cajon).focus();
    };
    const cerrar = () => cajon.close();

    boton.addEventListener('click', abrir);
    $('.cajon__cerrar', cajon).addEventListener('click', cerrar);
    cajon.addEventListener('click', (e) => {
      if (e.target === cajon) cerrar(); // clic en el fondo
      const enlace = e.target.closest('a[href^="#"]');
      if (enlace) {
        e.preventDefault();
        destino = enlace.getAttribute('href');
        cerrar();
      }
    });
    cajon.addEventListener('close', () => {
      boton.setAttribute('aria-expanded', 'false');
      if (destino) irA(destino);
      else boton.focus();
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
      if (e.matches && cajon.open) cerrar();
    });
  }

  function irA(hash, foco) {
    const seccion = $(hash);
    if (!seccion) return;
    history.pushState(null, '', hash);
    seccion.scrollIntoView();
    const objetivo = foco || seccion;
    if (!objetivo.matches('a, button, input, select, textarea')) objetivo.setAttribute('tabindex', '-1');
    objetivo.focus({ preventScroll: true });
  }

  /* Marca en la navegación la sección visible */
  function iniciarSeccionActiva() {
    if (!('IntersectionObserver' in window)) return;
    const enlaces = $$('.nav a');
    const visor = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        enlaces.forEach((a) => {
          if (a.getAttribute('href') === '#' + entrada.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach((s) => visor.observe(s));
  }

  /* ---------------- Mira sobre el plano de inicio ---------------- */
  function iniciarMira() {
    $$('[data-mira]').forEach(seguirMira);
  }

  function seguirMira(hoja) {
    const lectura = $('.mira__lectura', hoja);
    const tres = (n) => String(Math.round(n)).padStart(3, '0');
    hoja.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = hoja.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      hoja.style.setProperty('--x', x + 'px');
      hoja.style.setProperty('--y', y + 'px');
      lectura.textContent = `X ${tres(x)} · Y ${tres(r.height - y)}`;
      hoja.classList.add('con-mira');
    });
    hoja.addEventListener('pointerleave', () => hoja.classList.remove('con-mira'));
  }

  /* ---------------- Lámina de portada: foto o dibujo ---------------- */
  function iniciarVistas() {
    const plano = $('[data-plano]');
    if (!plano) return;
    const botones = $$('[data-ver]', plano);
    botones.forEach((boton) => boton.addEventListener('click', () => {
      const dibujo = boton.dataset.ver === 'dibujo';
      plano.classList.toggle('ver-dibujo', dibujo);
      botones.forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));
      $('[data-escala]', plano).textContent = dibujo ? 'ESC 1:20' : 'FOTO DE OBRA';
    }));
  }

  /* ---------------- Lámina Calidad: despiece ---------------- */
  function iniciarDespiece() {
    const boton = $('#despiece');
    const dibujo = $('.ensamble');
    if (!boton || !dibujo) return;
    const alternar = () => {
      const abierto = dibujo.classList.toggle('abierto');
      boton.textContent = abierto ? 'Unir las piezas' : 'Separar las piezas';
    };
    boton.addEventListener('click', alternar);
    dibujo.addEventListener('click', alternar);
  }

  /* ---------------- Lámina A medida: el mueble se adapta ---------------- */
  function iniciarNicho() {
    const grupo = $('#nicho-dibujo');
    const control = $('#ancho');
    if (!grupo || !control) return;

    const svg = (etiqueta, attrs) => {
      const el = document.createElementNS(SVG_NS, etiqueta);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      grupo.append(el);
      return el;
    };

    function dibujar() {
      const valor = Number(control.value);
      const ancho = 150 + valor * 1.4;
      const izq = 160 - ancho / 2;
      const der = 160 + ancho / 2;
      const techo = (x) => 58 - ((x - izq) / ancho) * 42;
      const modulos = ancho < 190 ? 2 : ancho < 245 ? 3 : 4;
      const espacio = 5;
      const w = (ancho - espacio * 2) / modulos;

      grupo.textContent = '';
      svg('path', { class: 'm-muro', d: `M${izq} 180V${techo(izq)}L${der} ${techo(der)}V180M12 180H308` });
      for (let i = 0; i < modulos; i++) {
        const x = izq + espacio + i * w;
        const x2 = x + w;
        const arriba = `M${x} 120V${techo(x) + 6}L${x2} ${techo(x2) + 6}V120Z`;
        svg('path', { class: i % 2 ? 'm-madera' : 'm-mueble', d: arriba });
        if (i % 2 === 0) {
          svg('path', { class: 'm-mueble', d: `M${x} 92H${x2}` });
        } else {
          svg('path', { class: 'm-manija', d: `M${x + 7} 94v14` });
        }
        svg('rect', { class: 'm-madera', x, y: 120, width: w, height: 25 });
        svg('rect', { class: 'm-madera', x, y: 145, width: w, height: 27 });
        svg('path', { class: 'm-manija', d: `M${x + w / 2 - 8} 132h16M${x + w / 2 - 8} 158h16` });
      }
      svg('path', { class: 'm-mueble', d: `M${izq + espacio} 172H${der - espacio}V180H${izq + espacio}Z` });
      svg('path', { class: 'm-cota', d: `M${izq} 186V206M${der} 186V206M${izq} 199H${der}` });
      svg('path', { class: 'm-cota', d: `M${izq + 9} 195L${izq} 199L${izq + 9} 203M${der - 9} 195L${der} 199L${der - 9} 203` });
      svg('rect', { x: 132, y: 192, width: 56, height: 14, fill: '#FDFCF9' });
      svg('text', { x: 160, y: 203, 'text-anchor': 'middle' }).textContent = 'ANCHO';

      const tamano = valor < 34 ? 'Espacio angosto' : valor < 67 ? 'Espacio mediano' : 'Espacio amplio';
      control.setAttribute('aria-valuetext', `${tamano}: ${modulos} módulos`);
    }

    control.addEventListener('input', dibujar);
    dibujar();
  }

  /* ---------------- Del plano a la obra ---------------- */
  function iniciarRecorrido() {
    const caja = $('.recorrido');
    const control = $('#avance');
    const barniz = $('#barniz-rect');
    if (!caja || !control || !barniz) return;

    const botones = $$('[data-ir]', caja);
    const reproducir = $('#reproducir');
    const nombres = ['Trazado', 'Estructura', 'Terminación'];
    let cuadro = 0;
    let tocado = false;

    function pintar(v) {
      const p1 = limitar(v / 33);
      const p2 = limitar((v - 33) / 33);
      const p3 = limitar((v - 66) / 34);
      const etapa = v <= 33 ? 1 : v <= 66 ? 2 : 3;
      caja.style.setProperty('--p1', p1.toFixed(3));
      caja.style.setProperty('--p2', p2.toFixed(3));
      caja.style.setProperty('--p3', p3.toFixed(3));
      barniz.setAttribute('width', (660 * p3).toFixed(1));
      caja.dataset.etapa = etapa;
      control.value = Math.round(v);
      control.setAttribute('aria-valuetext', `Etapa ${etapa} de 3: ${nombres[etapa - 1]}`);
      botones.forEach((b, i) => {
        if (i === etapa - 1) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
    }

    function animar(hasta, duracion) {
      cancelAnimationFrame(cuadro);
      if (reducirMovimiento.matches) { pintar(hasta); return; }
      const desde = Number(control.value);
      let inicio = null;
      const paso = (ahora) => {
        inicio = inicio ?? ahora;
        const t = limitar((ahora - inicio) / duracion);
        pintar(desde + (hasta - desde) * t);
        if (t < 1) cuadro = requestAnimationFrame(paso);
      };
      cuadro = requestAnimationFrame(paso);
    }

    control.addEventListener('input', () => {
      tocado = true;
      cancelAnimationFrame(cuadro);
      pintar(Number(control.value));
    });
    botones.forEach((b) => b.addEventListener('click', () => {
      tocado = true;
      animar(Number(b.dataset.ir), 900);
    }));
    reproducir.addEventListener('click', () => {
      tocado = true;
      pintar(0);
      animar(100, 5200);
    });

    const ajustarBoton = () => { reproducir.hidden = reducirMovimiento.matches; };
    reducirMovimiento.addEventListener('change', ajustarBoton);
    ajustarBoton();

    // Al llegar por primera vez, se traza el primer dibujo.
    if (!reducirMovimiento.matches && 'IntersectionObserver' in window) {
      pintar(0);
      const observador = new IntersectionObserver((entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        observador.disconnect();
        if (!tocado) animar(33, 1800);
      }, { threshold: 0.35 });
      observador.observe($('.recorrido__hoja', caja));
    } else {
      pintar(33);
    }
  }

  /* ---------------- Galería ---------------- */
  async function cargarManifiesto() {
    try {
      const r = await fetch(RAIZ + 'content/gallery-manifest.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error('Estado ' + r.status);
      const datos = await r.json();
      if (!Array.isArray(datos.items)) throw new Error('Manifiesto inválido');
      return datos;
    } catch (_) {
      return window.AF_GALLERY_FALLBACK || { categorias: [], items: [] };
    }
  }

  function crearImagen(item, grande) {
    const fuente = grande ? item.src : (item.thumb || item.src);
    const respaldo = grande ? item.src_fallback : item.thumb_fallback;
    const img = crear('img', {
      alt: item.alt || item.caption || item.category || '',
      width: item.width || 1200,
      height: item.height || 1200,
      decoding: 'async'
    });
    if (!grande) img.loading = 'lazy';
    // Si el archivo no se puede mostrar, se muestra una lámina con el epígrafe en su lugar.
    img.addEventListener('error', () => {
      const vacio = crear('span', { class: 'sin-imagen', role: 'img', 'aria-label': img.alt },
        icono(item.category || ''),
        crear('strong', {}, item.caption || item.category || 'Trabajo'),
        crear('span', {}, 'Imagen no disponible'));
      vacio.style.aspectRatio = `${item.width || 4} / ${item.height || 3}`;
      (img.closest('picture') || img).replaceWith(vacio);
    }, { once: true });
    if (respaldo) {
      const origen = crear('source', { srcset: encodeURI(RAIZ + fuente) });
      const tipo = /\.webp$/i.test(fuente) ? 'image/webp' : /\.avif$/i.test(fuente) ? 'image/avif' : '';
      if (tipo) origen.type = tipo;
      img.src = encodeURI(RAIZ + respaldo);
      return crear('picture', {}, origen, img);
    }
    img.src = encodeURI(RAIZ + fuente);
    return img;
  }

  const numero = (i) => 'L-' + String(i + 1).padStart(2, '0');

  function iniciarGaleria(datos) {
    const lista = $('.galeria');
    const filtros = $('.filtros');
    const estado = $('#galeria-estado');
    if (!lista) return;

    if (!datos.items.length) {
      lista.replaceWith(crear('p', { class: 'aviso' }, 'No se pudo cargar la galería. Probá recargar la página.'));
      return;
    }

    const tarjetas = datos.items.map((item, i) => {
      const texto = crear('span', {}, crear('span', { class: 'tarjeta__cat' }, item.category || 'Trabajo'));
      if (item.caption) texto.append(crear('span', { class: 'tarjeta__epigrafe' }, item.caption));
      const boton = crear('button', { type: 'button', class: 'tarjeta' },
        crear('span', { class: 'tarjeta__foto' }, crearImagen(item, false)),
        crear('span', { class: 'tarjeta__rotulo' },
          crear('span', { class: 'tarjeta__num' }, numero(i)),
          texto,
          crear('span', { class: 'tarjeta__mas', 'aria-hidden': 'true' }, '+')));
      const li = crear('li', { class: 'corte' }, boton);
      boton.addEventListener('click', () => abrirVisor(i, boton));
      lista.append(li);
      return { li, item, i };
    });

    // Mosaico: conserva el orden de lectura y respeta la proporción de cada foto.
    let pendiente = 0;
    const acomodar = () => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(() => {
        lista.classList.add('en-mosaico');
        const espacio = parseFloat(getComputedStyle(lista).columnGap) || 0;
        const medidas = tarjetas.filter((t) => !t.li.hidden)
          .map((t) => [t.li, t.li.firstElementChild.getBoundingClientRect().height]);
        medidas.forEach(([li, alto]) => { li.style.gridRowEnd = 'span ' + Math.ceil((alto + espacio) / 2); });
      });
    };
    if ('ResizeObserver' in window) {
      const observador = new ResizeObserver(acomodar);
      tarjetas.forEach((t) => observador.observe(t.li.firstElementChild));
      observador.observe(lista);
    }

    /* Filtros */
    let visibles = tarjetas;
    const categorias = Array.from(new Set([...(datos.categorias || []), ...datos.items.map((i) => i.category)]))
      .filter((c) => datos.items.some((i) => i.category === c));
    if (categorias.length > 1) {
      ['Todos', ...categorias].forEach((cat, n) => {
        const b = crear('button', { type: 'button', 'aria-pressed': String(n === 0) }, cat);
        b.addEventListener('click', () => {
          $$('button', filtros).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          tarjetas.forEach((t) => { t.li.hidden = n !== 0 && t.item.category !== cat; });
          visibles = tarjetas.filter((t) => !t.li.hidden);
          estado.textContent = visibles.length === 1 ? '1 foto a la vista' : `${visibles.length} fotos a la vista`;
          acomodar();
        });
        filtros.append(b);
      });
    } else {
      filtros.hidden = true;
    }

    /* Vista ampliada */
    const visor = $('#visor');
    const marcoImagen = $('.visor__imagen', visor);
    const rotulo = $('.visor__numero', visor);
    const texto = $('.visor__texto', visor);
    const pasos = $$('.visor__paso', visor);
    let actual = 0;
    let origen = null;

    function mostrar(pos) {
      actual = (pos + visibles.length) % visibles.length;
      const { item, i } = visibles[actual];
      marcoImagen.replaceChildren(crearImagen(item, true));
      rotulo.textContent = `Lámina ${numero(i)} · ${actual + 1} de ${visibles.length}${item.proyecto ? ' · ' + item.proyecto : ''}`;
      texto.replaceChildren(crear('small', {}, item.category || 'Trabajo'));
      if (item.caption) texto.append(item.caption);
      pasos.forEach((b) => { b.disabled = visibles.length < 2; });
    }

    function abrirVisor(indice, boton) {
      if (typeof visor.showModal !== 'function') return;
      origen = boton;
      mostrar(visibles.findIndex((t) => t.i === indice));
      visor.showModal();
      $('.visor__cerrar', visor).focus();
    }

    $('.visor__cerrar', visor).addEventListener('click', () => visor.close());
    visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });
    visor.addEventListener('close', () => { if (origen) origen.focus(); });
    pasos.forEach((b) => b.addEventListener('click', () => mostrar(actual + Number(b.dataset.paso))));
    visor.addEventListener('keydown', (e) => {
      if (visibles.length < 2) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(actual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(actual - 1); }
    });
    let x0 = null;
    let y0 = null;
    marcoImagen.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; });
    marcoImagen.addEventListener('pointerup', (e) => {
      if (x0 === null || visibles.length < 2) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - y0)) mostrar(actual + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    marcoImagen.addEventListener('pointercancel', () => { x0 = null; });
  }

  /* ---------------- Íconos de espacios ---------------- */
  const ICONOS = [
    [/cocina/i, 'M4 6H18V12H4ZM22 6H42V12H22ZM4 18H42V31H4ZM4 18H16V31M16 18H30V31M8 22h4M20 22h6M34 22h4'],
    [/vestidor|placar/i, 'M8 3H38V31H8ZM23 3V31M20 15v6M26 15v6M10 31v2M36 31v2'],
    [/living/i, 'M3 8H43V29H3ZM3 19H43M16 8V29M30 19V29M19 12h8'],
    [/baño/i, 'M14 3H32V15H14ZM6 20H40V29H6ZM23 20V29M23 20v-3h4'],
    [/arquitect/i, 'M4 31V11L23 2l19 9v20M2 31H44M13 31V15M23 31V11M33 31V15'],
    [/termina/i, 'M4 6H27L21 13H27L21 20H27L21 28H4ZM27 6H42V28H21'],
    [/puerta|revest/i, 'M10 31V9L23 2M24 31V9L37 4V31ZM4 31H42M28 19h.5'],
    [/local|comercial/i, 'M6 14V32H40V14M4 14L8 4H38L42 14ZM13 32V22H21V32M26 22H34V27H26Z'],
    [/dormitorio/i, 'M10 5H36V17H10ZM4 17H42V25H4ZM7 25v7M39 25v7'],
    [/trabajo|oficina|estudio/i, 'M3 17H43V20H3ZM7 20V32M39 20V32M26 20H39V27H26M14 17V14M8 4H22V14H8Z']
  ];
  const ICONO_GENERICO = 'M8 6H38V28H8ZM8 17H38M23 6V28M12 28v4M34 28v4';

  function icono(categoria) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 46 34');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(SVG_NS, 'path');
    const encontrado = ICONOS.find(([patron]) => patron.test(categoria));
    path.setAttribute('d', encontrado ? encontrado[1] : ICONO_GENERICO);
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(path);
    return svg;
  }

  /* ---------------- Brief ---------------- */
  function iniciarBrief(categorias) {
    const contenedor = $('#chips-espacios');
    const form = $('#form-brief');
    const select = $('#espacio');
    if (!contenedor || !form || !select) return;

    const opciones = [...categorias.filter((c) => c !== 'Otro'), 'Otro'];

    select.replaceChildren(crear('option', { value: '' }, 'Elegí una opción'),
      ...opciones.map((c) => crear('option', { value: c }, c)));

    opciones.forEach((cat) => {
      const radio = crear('input', { type: 'radio', name: 'espacio-brief', value: cat });
      contenedor.append(crear('label', { class: 'chip' }, radio, crear('span', {}, icono(cat), cat)));
    });

    const fichaIcono = $('.ficha__icono');
    const error = $('#brief-error');
    const aviso = $('#aviso-completado');
    let resumenAnterior = '';

    const elegidos = (nombre) => $$(`input[name="${nombre}"]:checked`, form).map((i) => i.value);
    const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

    function leer() {
      return {
        espacio: elegidos('espacio-brief')[0] || '',
        necesidad: elegidos('necesidad'),
        estilo: elegidos('estilo')[0] || '',
        terminacion: elegidos('terminacion')[0] || '',
        momento: elegidos('momento')[0] || ''
      };
    }

    function actualizarFicha() {
      const datos = leer();
      for (const [clave, valor] of Object.entries(datos)) {
        const dd = $(`[data-ficha="${clave}"]`);
        const texto = Array.isArray(valor) ? valor.join(', ') : valor;
        dd.textContent = texto ? mayuscula(texto) : 'Sin elegir';
        dd.classList.toggle('vacio', !texto);
      }
      fichaIcono.replaceChildren(icono(datos.espacio));
      if (datos.espacio) error.textContent = '';
    }

    function resumen(datos) {
      const lineas = [datos.espacio === 'Otro'
        ? 'Hola, quiero consultar por un trabajo a medida.'
        : `Hola, quiero consultar por este tipo de espacio: ${datos.espacio}.`];
      if (datos.necesidad.length) lineas.push(`• Me gustaría: ${datos.necesidad.join('; ')}.`);
      if (datos.estilo) lineas.push(`• Estilo: ${datos.estilo}.`);
      if (datos.terminacion) lineas.push(`• Terminación: ${datos.terminacion}.`);
      if (datos.momento) lineas.push(`• Momento del proyecto: ${datos.momento}.`);
      return lineas.join('\n');
    }

    function completar() {
      const datos = leer();
      if (!datos.espacio) {
        error.textContent = 'Elegí primero un tipo de espacio.';
        const primero = $('input[name="espacio-brief"]', form);
        primero.focus();
        primero.closest('fieldset').scrollIntoView({ block: 'start' });
        return;
      }
      const mensaje = $('#mensaje');
      const nuevo = resumen(datos);
      // Se reemplaza el resumen anterior sin pisar lo que haya escrito la persona.
      let propio = mensaje.value;
      if (resumenAnterior && propio.includes(resumenAnterior)) propio = propio.replace(resumenAnterior, '');
      propio = propio.trim();
      mensaje.value = propio ? `${nuevo}\n\n${propio}` : nuevo;
      resumenAnterior = nuevo;
      select.value = datos.espacio;
      mensaje.dispatchEvent(new Event('input', { bubbles: true }));

      aviso.textContent = '✓ Completamos tu consulta con lo que elegiste. Revisala y sumá tus datos.';
      aviso.hidden = false;
      const nombre = $('#nombre');
      irA('#contactenos', nombre.value.trim() ? mensaje : nombre);
    }

    form.addEventListener('change', actualizarFicha);
    form.addEventListener('submit', (e) => e.preventDefault());
    $('#completar').addEventListener('click', completar);
    $('#limpiar').addEventListener('click', () => {
      form.reset();
      error.textContent = '';
      actualizarFicha();
    });
    actualizarFicha();
  }

  /* ---------------- Contáctenos ---------------- */
  function iniciarFormulario() {
    const form = $('#form-contacto');
    if (!form) return;
    const enviar = $('#enviar');
    const resultado = $('#resultado');

    const reglas = {
      nombre: (v) => (v ? '' : 'Ingresá tu nombre'),
      correo: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Ingresá un correo válido'),
      mensaje: (v) => (v ? '' : 'Contanos qué necesitás')
    };

    function validar(id) {
      const campo = $('#' + id);
      const problema = reglas[id](campo.value.trim());
      $(`#${id}-error`).textContent = problema;
      if (problema) campo.setAttribute('aria-invalid', 'true');
      else campo.removeAttribute('aria-invalid');
      return !problema;
    }

    Object.keys(reglas).forEach((id) => {
      const campo = $('#' + id);
      campo.addEventListener('blur', () => { if (campo.value.trim()) validar(id); });
      campo.addEventListener('input', () => { if (campo.hasAttribute('aria-invalid')) validar(id); });
    });
    form.addEventListener('input', () => { resultado.hidden = true; });

    const datos = () => ({
      nombre: $('#nombre').value.trim(),
      correo: $('#correo').value.trim(),
      telefono: $('#telefono').value.trim(),
      espacio: $('#espacio').value,
      mensaje: $('#mensaje').value.trim()
    });

    function armarCorreo(d) {
      const asunto = 'Consulta para AF Carpinterías' + (d.espacio ? ` · ${d.espacio}` : '');
      const cuerpo = [
        d.mensaje, '',
        `Nombre: ${d.nombre}`,
        `Correo: ${d.correo}`,
        d.telefono ? `Teléfono / WhatsApp: ${d.telefono}` : null,
        d.espacio ? `Tipo de espacio: ${d.espacio}` : null
      ].filter((l) => l !== null).join('\r\n');
      const para = CORREO_DESTINO === 'CORREO_A_CONFIRMAR' ? '' : CORREO_DESTINO;
      return {
        enlace: `mailto:${para}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`,
        texto: `${asunto}\n\n${cuerpo.replace(/\r/g, '')}`,
        sinDestino: !para
      };
    }

    function mostrarAlternativa(d, motivo) {
      const correo = armarCorreo(d);
      const copiar = crear('button', { type: 'button', class: 'boton' }, 'Copiar el texto');
      copiar.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(correo.texto);
          copiar.textContent = 'Texto copiado';
        } catch (_) {
          copiar.textContent = 'No se pudo copiar';
        }
      });
      resultado.replaceChildren(
        crear('p', {}, crear('strong', {}, motivo)),
        crear('div', { class: 'acciones' },
          crear('a', { class: 'boton boton--lleno', href: correo.enlace }, 'Abrir mi correo'),
          copiar)
      );
      if (correo.sinDestino) {
        resultado.append(crear('p', {}, crear('small', {},
          'Tu consulta todavía no se envió. El correo de AF Carpinterías está a confirmar, así que por ahora el mensaje se abre sin destinatario.')));
      } else {
        resultado.append(crear('p', {}, crear('small', {}, 'Tu consulta todavía no se envió: falta que la mandes desde tu correo.')));
      }
      resultado.hidden = false;
      resultado.focus({ preventScroll: true });
      resultado.scrollIntoView({ block: 'nearest' });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      resultado.hidden = true;
      const invalidos = Object.keys(reglas).filter((id) => !validar(id));
      if (invalidos.length) {
        $('#' + invalidos[0]).focus();
        return;
      }
      if ($('#botcheck').checked) return; // envío automático de un robot

      const d = datos();
      if (WEB3FORMS_ACCESS_KEY === 'TU_ACCESS_KEY_WEB3FORMS') {
        mostrarAlternativa(d, 'Todavía no está configurado el envío automático. Podés enviar tu consulta desde tu correo:');
        return;
      }

      enviar.disabled = true;
      enviar.textContent = 'Enviando…';
      try {
        const respuesta = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: 'Consulta para AF Carpinterías' + (d.espacio ? ` · ${d.espacio}` : ''),
            from_name: d.nombre,
            name: d.nombre,
            email: d.correo,
            telefono: d.telefono,
            tipo_de_espacio: d.espacio,
            message: d.mensaje,
            botcheck: false
          })
        });
        const json = await respuesta.json();
        if (!respuesta.ok || !json.success) throw new Error('Envío rechazado');
        form.reset();
        $('#aviso-completado').hidden = true;
        resultado.replaceChildren(crear('p', {}, crear('strong', {}, '¡Gracias! Tu consulta se envió correctamente.')));
        resultado.hidden = false;
        resultado.focus({ preventScroll: true });
      } catch (_) {
        mostrarAlternativa(d, 'No pudimos enviar tu consulta. Podés enviarla desde tu correo:');
      } finally {
        enviar.disabled = false;
        enviar.textContent = 'Enviar consulta';
      }
    });
  }

  /* ---------------- Inicio ---------------- */
  iniciarCajon();
  iniciarSeccionActiva();
  iniciarMira();
  iniciarVistas();
  iniciarDespiece();
  iniciarNicho();
  iniciarRecorrido();
  iniciarFormulario();
  // Los espacios de la consulta son los del cliente: no dependen de las categorías de las fotos.
  iniciarBrief(['Cocinas', 'Vestidores y placares', 'Living', 'Dormitorios', 'Baños', 'Espacios de trabajo', 'Local comercial']);
  cargarManifiesto().then(iniciarGaleria);
})();
