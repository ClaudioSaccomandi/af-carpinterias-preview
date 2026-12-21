/* AF Carpinterías · Concepto 01 · Editorial Cálido */
(() => {
  'use strict';

  const WEB3FORMS_ACCESS_KEY = 'TU_ACCESS_KEY_WEB3FORMS';
  const CORREO_DESTINO = 'CORREO_A_CONFIRMAR';
  const RAIZ = '../../';
  const TODOS = 'Todos';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  const crear = (etiqueta, clase, texto) => {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  };
  const dosCifras = (n) => String(n).padStart(2, '0');

  /* ---------- Menú en cajón ---------- */

  const cajon = $('#cajon');
  const botonMenu = $('.boton-menu');

  if (cajon && botonMenu && typeof cajon.showModal === 'function') {
    let destino = null;

    botonMenu.addEventListener('click', () => {
      destino = null;
      cajon.showModal();
      botonMenu.setAttribute('aria-expanded', 'true');
    });
    $('.cajon__cerrar', cajon).addEventListener('click', () => cajon.close());

    cajon.addEventListener('click', (e) => {
      if (e.target === cajon) { cajon.close(); return; }
      const enlace = e.target.closest('a[href^="#"]');
      if (!enlace) return;
      destino = document.getElementById(enlace.hash.slice(1));
      cajon.close();
    });

    cajon.addEventListener('close', () => {
      botonMenu.setAttribute('aria-expanded', 'false');
      if (!destino) {
        requestAnimationFrame(() => botonMenu.focus({ preventScroll: true }));
        return;
      }
      const titulo = destino.querySelector('h1, h2') || destino;
      titulo.setAttribute('tabindex', '-1');
      const seccion = destino;
      destino = null;
      // Se espera a que el diálogo devuelva el foco antes de mover la página.
      requestAnimationFrame(() => {
        titulo.focus({ preventScroll: true });
        seccion.scrollIntoView();
      });
    });

    window.matchMedia('(min-width: 52.01rem)').addEventListener('change', (e) => {
      if (e.matches && cajon.open) cajon.close();
    });
  }

  /* ---------- Sección activa en la navegación ---------- */

  const enlacesNav = [...document.querySelectorAll('.nav a[href^="#"]')];
  if ('IntersectionObserver' in window && enlacesNav.length) {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        const enlace = enlacesNav.find((a) => a.hash === '#' + entrada.target.id);
        if (!enlace) return;
        if (entrada.isIntersecting) enlace.setAttribute('aria-current', 'true');
        else enlace.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    enlacesNav.forEach((a) => {
      const seccion = document.getElementById(a.hash.slice(1));
      if (seccion) observador.observe(seccion);
    });
  }

  /* ---------- Galería ---------- */

  const grilla = $('#grilla');
  const filtros = $('#filtros');
  const estado = $('#galeria-estado');

  let piezas = [];      // { dato, nodo }
  let visibles = [];    // datos filtrados, en orden

  async function cargarManifiesto() {
    try {
      const respuesta = await fetch(RAIZ + 'content/gallery-manifest.json', { cache: 'no-cache' });
      if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
      const datos = await respuesta.json();
      if (!Array.isArray(datos.items)) throw new Error('Manifiesto sin ítems');
      return datos;
    } catch (error) {
      return window.AF_GALLERY_FALLBACK || { categorias: [], items: [] };
    }
  }

  const ruta = (r) => encodeURI(RAIZ + r);

  function tipoDeImagen(r) {
    const ext = r.split('.').pop().toLowerCase();
    return { webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml', png: 'image/png' }[ext] || 'image/jpeg';
  }

  /** Devuelve un <img>, envuelto en <picture> si hay alternativa. */
  function imagen(dato, principal, alternativa, perezosa) {
    const img = document.createElement('img');
    img.alt = dato.alt || '';
    if (dato.width && dato.height) {
      img.width = dato.width;
      img.height = dato.height;
    }
    if (perezosa) img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => reemplazarPorTarjeta(img, dato), { once: true });

    if (!alternativa) {
      img.src = ruta(principal);
      return img;
    }
    const picture = document.createElement('picture');
    const fuente = document.createElement('source');
    fuente.type = tipoDeImagen(principal);
    fuente.srcset = ruta(principal);
    img.src = ruta(alternativa);
    picture.append(fuente, img);
    return picture;
  }

  /** Si un archivo no carga, se muestra una tarjeta legible en lugar del ícono roto. */
  function reemplazarPorTarjeta(img, dato) {
    const tarjeta = crear('span', 'sin-imagen');
    if (dato.width && dato.height) tarjeta.style.aspectRatio = dato.width + ' / ' + dato.height;
    tarjeta.setAttribute('role', 'img');
    tarjeta.setAttribute('aria-label', dato.alt || tituloDe(dato));
    tarjeta.append(
      crear('span', 'sin-imagen__titulo versalitas', tituloDe(dato)),
      crear('span', 'sin-imagen__nota', 'No se pudo cargar la imagen')
    );
    const contenedor = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement : img;
    contenedor.replaceWith(tarjeta);
  }

  const tituloDe = (dato) => dato.caption || dato.category || '';

  function crearPieza(dato, indice) {
    const li = crear('li', 'pieza');
    const interior = crear('figure', 'pieza__interior');

    const boton = crear('button', 'pieza__abrir');
    boton.type = 'button';
    boton.append(
      imagen(dato, dato.thumb || dato.src, dato.thumb ? dato.thumb_fallback : dato.src_fallback, true),
      crear('span', 'solo-lectores', 'Ampliar imagen')
    );
    boton.addEventListener('click', () => abrirVisor(visibles.indexOf(dato), boton));

    const pie = crear('figcaption', 'pieza__pie');
    const numero = crear('span', 'pieza__num', dosCifras(indice + 1));
    numero.setAttribute('aria-hidden', 'true');
    const datos = crear('span', 'pieza__datos');
    if (dato.caption) datos.append(crear('span', 'pieza__titulo versalitas', dato.caption));
    if (dato.category && dato.category !== dato.caption) {
      datos.append(crear('span', 'pieza__categoria', dato.category));
    }
    pie.append(numero, datos);

    interior.append(boton, pie);
    li.append(interior);
    return { dato, nodo: li };
  }

  /**
   * Compone la grilla de a pares: la pieza más apaisada ocupa más columnas
   * y una de las dos baja, como en una doble página.
   */
  function componer(lista) {
    const peso = (p) => ({ landscape: 3, square: 2, portrait: 1 }[p.dato.orientation] || 2);
    const ubicar = (p, columnas, baja) => {
      p.nodo.style.setProperty('--col', columnas);
      p.nodo.style.setProperty('--baja', baja);
    };

    lista.forEach((p) => p.nodo.classList.remove('pieza--sola'));

    for (let i = 0; i < lista.length; i += 2) {
      const a = lista[i];
      const b = lista[i + 1];
      const par = i / 2;
      const inverso = par % 2 === 1;

      if (!b) {
        a.nodo.classList.add('pieza--sola');
        const apaisada = a.dato.orientation === 'landscape';
        if (lista.length === 1) ubicar(a, apaisada ? '2 / span 10' : '3 / span 7', '0px');
        else ubicar(a, apaisada ? '3 / span 9' : '4 / span 6', '0px');
        continue;
      }

      // Dos verticales juntas van angostas: se ven enteras sin volverse gigantes.
      if (a.dato.orientation === 'portrait' && b.dato.orientation === 'portrait') {
        ubicar(a, '2 / span 4', '0px');
        ubicar(b, '8 / span 4', 'clamp(2.5rem, 7vw, 7rem)');
        continue;
      }

      const anchaA = peso(a) === peso(b) ? !inverso : peso(a) > peso(b);
      const bajada = 'clamp(2.5rem, 7vw, 7rem)';

      if (anchaA) {
        ubicar(a, inverso ? '2 / span 6' : '1 / span 7', inverso ? bajada : '0px');
        ubicar(b, '9 / span 4', inverso ? '0px' : bajada);
      } else {
        ubicar(a, inverso ? '1 / span 4' : '2 / span 4', inverso ? bajada : '0px');
        ubicar(b, inverso ? '6 / span 7' : '7 / span 6', inverso ? '0px' : bajada);
      }
    }
  }

  function aplicarFiltro(categoria) {
    const lista = piezas.filter((p) => categoria === TODOS || p.dato.category === categoria);
    piezas.forEach((p) => { p.nodo.hidden = !lista.includes(p); });
    visibles = lista.map((p) => p.dato);
    componer(lista);
    filtros.querySelectorAll('.filtro').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.categoria === categoria));
    });
  }

  function anunciar(categoria) {
    const n = visibles.length;
    const cantidad = n === 1 ? '1 foto' : n + ' fotos';
    estado.textContent = categoria === TODOS
      ? 'Mostrando toda la obra: ' + cantidad + '.'
      : 'Mostrando ' + cantidad + ' en ' + categoria + '.';
  }

  function filtrar(categoria) {
    // Si el comienzo de la grilla quedó arriba, se vuelve a él antes de reordenar.
    const galeria = grilla.closest('.galeria');
    const tope = galeria.getBoundingClientRect().top;
    if (tope < 0) {
      window.scrollTo({ top: window.scrollY + tope - 96, behavior: 'instant' });
    }

    const actualizar = () => aplicarFiltro(categoria);

    if (!document.startViewTransition || sinMovimiento.matches) {
      actualizar();
    } else {
      piezas.forEach((p, i) => { p.nodo.style.viewTransitionName = 'pieza-' + i; });
      const transicion = document.startViewTransition(actualizar);
      transicion.ready.catch(() => {});
      transicion.finished
        .finally(() => piezas.forEach((p) => { p.nodo.style.viewTransitionName = ''; }))
        .catch(() => {});
    }
    // El aviso no depende de que la transición termine.
    requestAnimationFrame(() => requestAnimationFrame(() => anunciar(categoria)));
  }

  function categoriasDe(datos) {
    const declaradas = Array.isArray(datos.categorias) ? datos.categorias : [];
    const usadas = datos.items.map((i) => i.category).filter(Boolean);
    return [...new Set([...declaradas, ...usadas])];
  }

  function crearFiltros(categorias) {
    const entradas = [TODOS, ...categorias]
      .map((nombre) => ({
        nombre,
        cuenta: nombre === TODOS ? piezas.length : piezas.filter((p) => p.dato.category === nombre).length
      }))
      .filter((e) => e.nombre === TODOS || e.cuenta > 0);

    filtros.replaceChildren(...entradas.map(({ nombre, cuenta }) => {
      const li = document.createElement('li');
      const boton = crear('button', 'filtro');
      boton.type = 'button';
      boton.dataset.categoria = nombre;
      boton.setAttribute('aria-controls', 'grilla');

      const marca = crear('span', 'filtro__marca');
      marca.setAttribute('aria-hidden', 'true');
      const numero = crear('span', 'filtro__cuenta', dosCifras(cuenta));
      numero.setAttribute('aria-hidden', 'true');
      const lectura = crear('span', 'solo-lectores', ', ' + cuenta + (cuenta === 1 ? ' foto' : ' fotos'));

      boton.append(marca, crear('span', 'filtro__nombre', nombre), numero, lectura);
      boton.addEventListener('click', () => filtrar(nombre));
      li.append(boton);
      return li;
    }));
  }

  cargarManifiesto().then((datos) => {
    const categorias = categoriasDe(datos);
    piezas = datos.items.map(crearPieza);
    grilla.replaceChildren(...piezas.map((p) => p.nodo));
    crearFiltros(categorias);
    aplicarFiltro(TODOS);
    if (!piezas.length) estado.textContent = 'No se pudo cargar la galería.';
  });

  /* ---------- Vista ampliada ---------- */

  const visor = $('#visor');
  const escena = $('#visor-escena');
  const cuenta = $('#visor-cuenta');
  const epigrafe = $('#visor-epigrafe');
  const proyecto = $('#visor-proyecto');
  const anterior = $('#visor-anterior');
  const siguiente = $('#visor-siguiente');
  const consultar = $('#visor-consultar');

  let actual = 0;
  let origen = null;
  let irAlFormulario = false;

  function mostrar(indice) {
    const total = visibles.length;
    if (!total) return;
    actual = (indice + total) % total;
    const dato = visibles[actual];
    escena.replaceChildren(imagen(dato, dato.src || dato.thumb, dato.src_fallback, false));
    cuenta.textContent = (actual + 1) + ' de ' + total;
    epigrafe.textContent = tituloDe(dato);
    proyecto.textContent = [dato.proyecto, dato.category].filter(Boolean).join(' · ');
    anterior.disabled = siguiente.disabled = total < 2;

    // Se adelanta la carga de las vecinas.
    if (total > 1) {
      [actual + 1, actual - 1].forEach((i) => {
        const vecina = visibles[(i + total) % total];
        const previa = new Image();
        previa.src = ruta(vecina.src || vecina.thumb);
      });
    }
  }

  function abrirVisor(indice, boton) {
    if (typeof visor.showModal !== 'function') return;
    origen = boton;
    irAlFormulario = false;
    mostrar(Math.max(indice, 0));
    visor.showModal();
    $('#visor-cerrar').focus();
  }

  $('#visor-cerrar').addEventListener('click', () => visor.close());
  anterior.addEventListener('click', () => mostrar(actual - 1));
  siguiente.addEventListener('click', () => mostrar(actual + 1));

  visor.addEventListener('keydown', (e) => {
    if (visibles.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(actual - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(actual + 1); }
  });

  let inicio = null;
  escena.addEventListener('pointerdown', (e) => {
    inicio = e.isPrimary && e.pointerType !== 'mouse' ? { x: e.clientX, y: e.clientY } : null;
  });
  escena.addEventListener('pointerup', (e) => {
    if (!inicio || visibles.length < 2) return;
    const dx = e.clientX - inicio.x;
    const dy = e.clientY - inicio.y;
    inicio = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) mostrar(actual + (dx < 0 ? 1 : -1));
  });
  escena.addEventListener('pointercancel', () => { inicio = null; });

  // La categoría de la foto describe la obra, no el espacio del cliente: no se copia al formulario.
  consultar.addEventListener('click', (e) => {
    e.preventDefault();
    irAlFormulario = true;
    visor.close();
  });

  visor.addEventListener('close', () => {
    escena.replaceChildren();
    const haciaFormulario = irAlFormulario;
    irAlFormulario = false;
    requestAnimationFrame(() => {
      if (haciaFormulario) {
        $('#nombre').focus({ preventScroll: true });
        $('#contactenos').scrollIntoView();
      } else if (origen) {
        origen.focus({ preventScroll: true });
      }
    });
  });

  /* ---------- Formulario ---------- */

  const formulario = $('#formulario');
  const botonEnviar = $('#enviar');
  const resultado = $('#resultado');
  const resultadoTexto = $('#resultado-texto');
  const resultadoNota = $('#resultado-nota');
  const abrirCorreo = $('#abrir-correo');
  const estadoFormulario = $('#formulario-estado');

  const reglas = {
    nombre: (v) => (v ? '' : 'Ingresá tu nombre'),
    correo: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Ingresá un correo válido'),
    mensaje: (v) => (v ? '' : 'Contanos qué necesitás')
  };

  function validar(id) {
    const campo = document.getElementById(id);
    const error = reglas[id](campo.value.trim());
    document.getElementById(id + '-error').textContent = error;
    if (error) campo.setAttribute('aria-invalid', 'true');
    else campo.removeAttribute('aria-invalid');
    return !error;
  }

  Object.keys(reglas).forEach((id) => {
    const campo = document.getElementById(id);
    campo.addEventListener('input', () => {
      if (campo.hasAttribute('aria-invalid')) validar(id);
    });
    campo.addEventListener('blur', () => {
      if (campo.value.trim()) validar(id);
    });
  });

  function ocultarResultado() {
    resultado.hidden = true;
    abrirCorreo.hidden = true;
    resultadoNota.hidden = true;
    estadoFormulario.textContent = '';
  }
  // Si cambia algún dato, el enlace armado antes deja de valer.
  formulario.addEventListener('input', ocultarResultado);

  function datosDelFormulario() {
    const valor = (id) => document.getElementById(id).value.trim();
    return {
      nombre: valor('nombre'),
      correo: valor('correo'),
      telefono: valor('telefono'),
      espacio: valor('espacio'),
      mensaje: valor('mensaje')
    };
  }

  const asuntoDe = (d) => 'Consulta para AF Carpinterías' + (d.espacio ? ' · ' + d.espacio : '');

  function enlaceDeCorreo(d) {
    const cuerpo = [
      'Hola, AF Carpinterías:',
      '',
      d.mensaje.replace(/\r?\n/g, '\r\n'),
      '',
      'Nombre: ' + d.nombre,
      'Correo electrónico: ' + d.correo,
      d.telefono ? 'Teléfono / WhatsApp: ' + d.telefono : null,
      d.espacio ? 'Tipo de espacio: ' + d.espacio : null
    ].filter((linea) => linea !== null).join('\r\n');

    const para = CORREO_DESTINO === 'CORREO_A_CONFIRMAR' ? '' : CORREO_DESTINO;
    return 'mailto:' + para + '?subject=' + encodeURIComponent(asuntoDe(d)) + '&body=' + encodeURIComponent(cuerpo);
  }

  function mostrarResultado(texto, datos) {
    resultadoTexto.textContent = texto;
    abrirCorreo.hidden = !datos;
    resultadoNota.hidden = !datos || CORREO_DESTINO !== 'CORREO_A_CONFIRMAR';
    if (datos) abrirCorreo.href = enlaceDeCorreo(datos);
    resultado.hidden = false;
    estadoFormulario.textContent = texto;
    resultado.focus();
  }

  async function enviarPorServicio(d) {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), 12000);
    try {
      const respuesta = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: asuntoDe(d),
          from_name: 'Sitio de AF Carpinterías',
          name: d.nombre,
          email: d.correo,
          telefono: d.telefono,
          tipo_de_espacio: d.espacio,
          message: d.mensaje,
          botcheck: ''
        }),
        signal: control.signal
      });
      const json = await respuesta.json();
      return respuesta.ok && json.success === true;
    } catch (error) {
      return false;
    } finally {
      clearTimeout(reloj);
    }
  }

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();
    ocultarResultado();

    const invalidos = Object.keys(reglas).filter((id) => !validar(id));
    if (invalidos.length) {
      document.getElementById(invalidos[0]).focus();
      return;
    }

    const datos = datosDelFormulario();
    const esTrampa = $('#botcheck').checked;

    if (WEB3FORMS_ACCESS_KEY === 'TU_ACCESS_KEY_WEB3FORMS') {
      mostrarResultado('Todavía no está configurado el envío automático. Podés enviar tu consulta desde tu correo:', datos);
      return;
    }
    if (esTrampa) {
      mostrarResultado('No pudimos enviar la consulta automáticamente. Podés enviarla desde tu correo:', datos);
      return;
    }

    botonEnviar.disabled = true;
    botonEnviar.textContent = 'Enviando…';
    const enviado = await enviarPorServicio(datos);
    botonEnviar.disabled = false;
    botonEnviar.textContent = 'Enviar consulta';

    if (enviado) {
      formulario.reset();
      mostrarResultado('¡Gracias! Tu consulta fue enviada.', null);
    } else {
      mostrarResultado('No pudimos enviar la consulta automáticamente. Podés enviarla desde tu correo:', datos);
    }
  });
})();
