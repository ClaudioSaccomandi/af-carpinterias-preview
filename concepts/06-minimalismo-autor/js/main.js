/* AF Carpinterías · Concepto 06 · Minimalismo de autor */
(function () {
  'use strict';

  const WEB3FORMS_ACCESS_KEY = 'TU_ACCESS_KEY_WEB3FORMS';
  const CORREO_DESTINO = 'CORREO_A_CONFIRMAR';
  const RAIZ = '../../';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dos = (n) => String(n).padStart(2, '0');
  const desplazamiento = () => (sinMovimiento.matches ? 'auto' : 'smooth');

  function crear(tag, clase, texto) {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }

  /* Transición entre estados como mejora progresiva. */
  function transicion(cambio) {
    if (!document.startViewTransition || sinMovimiento.matches) {
      return Promise.resolve(cambio());
    }
    const vt = document.startViewTransition(cambio);
    vt.ready.catch(() => {});
    return vt.finished.catch(() => {});
  }

  /* ---------- Menú móvil ---------- */
  function iniciarMenu() {
    const menu = $('#menu');
    const abrir = $('.boton-menu');
    if (!menu.showModal) return;

    const cerrar = () => { if (menu.open) menu.close(); };

    abrir.addEventListener('click', () => {
      menu.showModal();
      abrir.setAttribute('aria-expanded', 'true');
    });
    menu.addEventListener('close', () => abrir.setAttribute('aria-expanded', 'false'));
    $('.menu__cerrar', menu).addEventListener('click', cerrar);
    menu.addEventListener('click', (e) => { if (e.target === menu) cerrar(); });

    $$('nav a', menu).forEach((a) => a.addEventListener('click', (e) => {
      const destino = $(a.getAttribute('href'));
      if (!destino) return;
      e.preventDefault();
      cerrar();
      requestAnimationFrame(() => irA(destino));
    }));

    window.matchMedia('(min-width: 821px)').addEventListener('change', (e) => { if (e.matches) cerrar(); });
  }

  function irA(destino) {
    destino.focus({ preventScroll: true });
    destino.scrollIntoView({ behavior: desplazamiento(), block: 'start' });
    if (destino.id) history.replaceState(null, '', '#' + destino.id);
  }

  /* Marca en la navegación la sección que se está viendo. */
  function iniciarSeccionActual() {
    if (!('IntersectionObserver' in window)) return;
    const enlaces = $$('.nav-escritorio a');
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        enlaces.forEach((a) => {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach((s) => obs.observe(s));
  }

  /* ---------- Pilares (solapas) ---------- */
  function iniciarPilares() {
    const seccion = $('.pilares');
    const lista = $('.pilares__lista');
    const paneles = $$('.pilar', seccion);
    if (!lista || paneles.length < 2) return;

    lista.setAttribute('role', 'tablist');
    const solapas = paneles.map((panel, i) => {
      const b = crear('button', 'solapa', panel.dataset.nombre);
      b.type = 'button';
      b.id = 'solapa-' + panel.id;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', panel.id);
      const n = crear('small', '', dos(i + 1));
      n.setAttribute('aria-hidden', 'true');
      b.append(n);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', b.id);
      panel.tabIndex = 0;
      lista.append(b);
      return b;
    });
    seccion.classList.add('pilares--solapas');

    let actual = 0;
    function mostrar(i) {
      actual = i;
      solapas.forEach((s, k) => {
        s.setAttribute('aria-selected', String(k === i));
        s.tabIndex = k === i ? 0 : -1;
        paneles[k].hidden = k !== i;
      });
    }
    function elegir(i) {
      const k = (i + paneles.length) % paneles.length;
      if (k === actual) return;
      actual = k;
      seccion.style.setProperty('--vt-pilar', 'panel-pilar');
      transicion(() => mostrar(k)).then(() => seccion.style.removeProperty('--vt-pilar'));
    }

    solapas.forEach((s, i) => s.addEventListener('click', () => elegir(i)));
    lista.addEventListener('keydown', (e) => {
      const teclas = { ArrowRight: actual + 1, ArrowDown: actual + 1, ArrowLeft: actual - 1, ArrowUp: actual - 1, Home: 0, End: paneles.length - 1 };
      if (!(e.key in teclas)) return;
      e.preventDefault();
      const k = (teclas[e.key] + paneles.length) % paneles.length;
      elegir(k);
      solapas[k].focus();
    });
    mostrar(0);
  }

  /* ---------- Galería ---------- */
  async function cargarGaleria() {
    try {
      const r = await fetch(RAIZ + 'content/gallery-manifest.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const datos = await r.json();
      if (!datos || !Array.isArray(datos.items)) throw new Error('Manifiesto incompleto');
      return datos;
    } catch (e) {
      return window.AF_GALLERY_FALLBACK || { categorias: [], items: [] };
    }
  }

  const ruta = (p) => RAIZ + encodeURI(p);

  function imagen(item, grande) {
    const src = grande ? item.src : (item.thumb || item.src);
    const respaldo = grande ? item.src_fallback : item.thumb_fallback;
    const img = document.createElement('img');
    img.alt = item.alt || '';
    if (item.width) img.width = item.width;
    if (item.height) img.height = item.height;
    if (/\.svg$/i.test(src)) img.dataset.vector = '';
    img.draggable = false;
    img.decoding = 'async';
    if (!grande) img.loading = 'lazy';

    if (!respaldo) { img.src = ruta(src); return { nodo: img, img }; }
    const picture = document.createElement('picture');
    const fuente = document.createElement('source');
    fuente.srcset = ruta(src);
    const tipo = (src.match(/\.(webp|avif)$/i) || [])[1];
    if (tipo) fuente.type = 'image/' + tipo.toLowerCase();
    img.src = ruta(respaldo);
    picture.append(fuente, img);
    return { nodo: picture, img };
  }

  const titulo = (item) => item.caption || item.category || '';

  function iniciarGaleria(datos) {
    const items = datos.items;
    const sala = $('#sala');
    const lista = $('.sala__lista', sala);
    const controles = $('.controles');
    const [anterior, siguiente] = $$('.flecha', controles);

    if (!items.length) {
      $('.sala-barra').hidden = true;
      sala.hidden = true;
      sala.after(crear('p', 'aviso-js', 'No se pudo cargar la galería. Probá recargar la página.'));
      return;
    }

    const obras = items.map((item, i) => {
      const li = crear('li', 'obra');
      const ancho = Number(item.width) || 4;
      const alto = Number(item.height) || 5;
      li.style.setProperty('--proporcion', String(Math.round((ancho / alto) * 1000) / 1000));
      const fig = crear('figure');
      const boton = crear('button', 'obra__abrir');
      boton.type = 'button';
      boton.setAttribute('aria-label', 'Ampliar: ' + (item.alt || titulo(item)));
      boton.setAttribute('aria-haspopup', 'dialog');
      const { nodo } = imagen(item, false);
      boton.append(nodo);
      boton.addEventListener('click', () => abrirVisor(i));

      const ficha = crear('figcaption', 'ficha');
      const num = crear('span', 'ficha__numero', dos(i + 1));
      num.setAttribute('aria-hidden', 'true');
      const texto = crear('span');
      if (item.caption) texto.append(crear('span', 'ficha__titulo', item.caption));
      if (item.category && item.category !== item.caption) texto.append(crear('span', 'ficha__categoria', item.category));
      ficha.append(num, texto);
      fig.append(boton, ficha);
      li.append(fig);
      lista.append(li);
      return li;
    });

    // Posiciones de `items` que deja ver el filtro; `actual` y el visor cuentan sobre esta lista.
    let visibles = items.map((_, i) => i);
    const obraEn = (pos) => obras[visibles[pos]];

    let actual = 0;
    let objetivo = null;
    let finObjetivo = 0;
    const enSala = () => sala.dataset.vista === 'sala';
    const sangria = () => parseFloat(getComputedStyle(lista).paddingLeft) || 0;
    const posicion = (pos) => obraEn(pos).offsetLeft - sangria();

    function pintar() {
      $('[data-actual]').textContent = dos(actual + 1);
      $('[data-total]').textContent = dos(visibles.length);
      controles.style.setProperty('--avance', String((actual + 1) / visibles.length));
      anterior.setAttribute('aria-disabled', String(actual === 0));
      siguiente.setAttribute('aria-disabled', String(actual === visibles.length - 1));
    }

    function medir() {
      if (!enSala()) return;
      const ultima = obraEn(visibles.length - 1);
      const cola = Math.max(0, sala.clientWidth - ultima.offsetWidth - 2 * sangria());
      lista.style.setProperty('--cola', cola + 'px');
      leer();
    }

    function leer() {
      if (!enSala()) return;
      if (objetivo !== null) return;
      let mejor = 0;
      let distancia = Infinity;
      visibles.forEach((_, i) => {
        const d = Math.abs(posicion(i) - sala.scrollLeft);
        if (d < distancia) { distancia = d; mejor = i; }
      });
      actual = mejor;
      pintar();
    }

    function irAObra(i, instantaneo) {
      actual = Math.max(0, Math.min(visibles.length - 1, i));
      objetivo = actual;
      clearTimeout(finObjetivo);
      finObjetivo = setTimeout(() => { objetivo = null; }, 700);
      sala.scrollTo({ left: posicion(actual), behavior: instantaneo ? 'auto' : desplazamiento() });
      pintar();
    }

    let pendiente = false;
    sala.addEventListener('scroll', () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => { pendiente = false; leer(); });
    }, { passive: true });

    anterior.addEventListener('click', () => irAObra(actual - 1));
    siguiente.addEventListener('click', () => irAObra(actual + 1));

    /* Teclas ← → : con el foco en la sección, o sin foco mientras la sala está a la vista. */
    let salaVisible = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { salaVisible = en.intersectionRatio >= .6; }, { threshold: [0, .6] }).observe(sala);
    }
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || $('dialog[open]') || !enSala()) return;
      const foco = document.activeElement;
      const dentro = foco && $('#trabajos').contains(foco);
      const libre = !foco || foco === document.body || foco === $('#trabajos');
      if (!dentro && !(libre && salaVisible)) return;
      e.preventDefault();
      const paso = e.key === 'ArrowRight' ? 1 : -1;
      irAObra(actual + paso);
      if (foco && foco.classList.contains('obra__abrir')) {
        $('.obra__abrir', obraEn(actual)).focus({ preventScroll: true });
      }
    });

    /* Al llegar con Tab a una pieza fuera de cuadro, la traemos. */
    lista.addEventListener('focusin', (e) => {
      if (!enSala() || !e.target.matches(':focus-visible')) return;
      const i = visibles.indexOf(obras.indexOf(e.target.closest('li')));
      if (i >= 0 && i !== actual) irAObra(i);
    });

    /* Arrastre con mouse (el tacto usa el deslizamiento nativo). */
    let arrastre = null;
    let huboArrastre = false;
    sala.addEventListener('pointerdown', (e) => {
      huboArrastre = false;
      if (e.pointerType !== 'mouse' || e.button !== 0 || !enSala()) return;
      arrastre = { x: e.clientX, inicio: sala.scrollLeft, desde: actual };
      objetivo = null;
    });
    window.addEventListener('pointermove', (e) => {
      if (!arrastre) return;
      const dx = e.clientX - arrastre.x;
      if (!huboArrastre && Math.abs(dx) < 6) return;
      huboArrastre = true;
      sala.classList.add('arrastrando');
      sala.scrollLeft = arrastre.inicio - dx;
    });
    const soltar = (e) => {
      if (!arrastre) return;
      const dx = e.clientX - arrastre.x;
      const desde = arrastre.desde;
      arrastre = null;
      if (!huboArrastre) return;
      leer();
      let destino = actual;
      if (destino === desde && Math.abs(dx) > 60) destino = desde + (dx < 0 ? 1 : -1);
      sala.classList.remove('arrastrando');
      irAObra(destino);
    };
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    sala.addEventListener('click', (e) => {
      if (huboArrastre) { e.preventDefault(); e.stopPropagation(); huboArrastre = false; }
    }, true);

    /* Sala <-> Índice, con cada pieza viajando a su nuevo lugar. */
    const botonesVista = $$('.vistas button');
    botonesVista.forEach((b) => b.addEventListener('click', () => {
      const vista = b.dataset.vista;
      if (vista === sala.dataset.vista) return;
      botonesVista.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      obras.forEach((o, i) => { o.style.viewTransitionName = 'obra-' + i; });
      $$('img', lista).forEach((img) => { img.loading = 'eager'; });
      document.documentElement.classList.add('vt-vista');
      transicion(() => {
        sala.dataset.vista = vista;
        controles.classList.toggle('controles--quieto', vista !== 'sala');
        sala.tabIndex = vista === 'sala' ? 0 : -1;
        sala.setAttribute('aria-label', vista === 'sala'
          ? 'Exposición de fotos. Usá las flechas izquierda y derecha para recorrerla.'
          : 'Índice de fotos');
        if (vista === 'sala') { const pieza = actual; objetivo = pieza; medir(); irAObra(pieza, true); }
      }).then(() => {
        obras.forEach((o) => { o.style.viewTransitionName = ''; });
        document.documentElement.classList.remove('vt-vista');
      });
    }));

    /* Filtros por las categorías del manifiesto */
    const filtros = $('.filtros');
    const aviso = $('[data-estado]');
    const categorias = Array.from(new Set([...(datos.categorias || []), ...items.map((i) => i.category)]))
      .filter((c) => items.some((i) => i.category === c));
    ['', ...categorias].forEach((categoria) => {
      const nombre = categoria || 'Todos';
      const cuantas = items.filter((i) => !categoria || i.category === categoria).length;
      const b = crear('button', '', nombre);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(!categoria));
      b.append(crear('sup', '', String(cuantas)));
      b.addEventListener('click', () => {
        $$('button', filtros).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        visibles = [];
        items.forEach((item, i) => {
          const entra = !categoria || item.category === categoria;
          obras[i].hidden = !entra;
          if (entra) visibles.push(i);
        });
        actual = 0;
        objetivo = null;
        sala.scrollLeft = 0;
        medir();
        pintar();
        aviso.textContent = (cuantas === 1 ? '1 foto' : cuantas + ' fotos') + ': ' + nombre + '.';
      });
      filtros.append(b);
    });

    /* ---------- Vista ampliada ---------- */
    const visor = $('#visor');
    const escena = $('.visor__escena', visor);
    let enVisor = 0;
    let ocupado = false;

    function llenar(i) {
      enVisor = (i + visibles.length) % visibles.length;
      const item = items[visibles[enVisor]];
      const { nodo, img } = imagen(item, true);
      escena.replaceChildren(nodo);
      $('#visor-titulo').textContent = titulo(item);
      const cat = $('.visor__categoria', visor);
      cat.textContent = item.category || '';
      cat.hidden = !item.category || item.category === titulo(item);
      $('.visor__cuenta', visor).textContent = dos(enVisor + 1) + ' / ' + dos(visibles.length) + (item.proyecto ? ' · ' + item.proyecto : '');
      return img;
    }

    const miniatura = (pos) => $('img', obraEn(pos));
    const listo = (img) => Promise.race([
      img.decode ? img.decode().catch(() => {}) : Promise.resolve(),
      new Promise((ok) => setTimeout(ok, 500))
    ]);

    function abrirVisor(i) {
      if (visor.open || ocupado) return;
      if (!visor.showModal) { window.location.href = ruta(items[i].src); return; }
      ocupado = true;
      const pos = visibles.indexOf(i);
      const origen = miniatura(pos);
      origen.style.viewTransitionName = 'pieza';
      transicion(async () => {
        origen.style.viewTransitionName = '';
        const img = llenar(pos);
        img.style.viewTransitionName = 'pieza';
        visor.showModal();
        $('[data-cerrar]', visor).focus();
        await listo(img);
      }).then(() => {
        ocupado = false;
        const img = $('img', escena);
        if (img) img.style.viewTransitionName = '';
      });
    }

    function cerrarVisor(despues) {
      if (!visor.open || ocupado) return;
      ocupado = true;
      const img = $('img', escena);
      const destino = miniatura(enVisor);
      img.style.viewTransitionName = 'pieza';
      transicion(() => {
        img.style.viewTransitionName = '';
        visor.close();
        if (enSala()) irAObra(enVisor, true);
        else { actual = enVisor; pintar(); }
        $('.obra__abrir', obraEn(enVisor)).focus({ preventScroll: true });
        destino.style.viewTransitionName = 'pieza';
      }).then(() => {
        destino.style.viewTransitionName = '';
        ocupado = false;
        if (typeof despues === 'function') despues();
      });
    }

    function pasarEnVisor(paso) {
      if (ocupado) return;
      const img = $('img', escena);
      img.style.viewTransitionName = 'pieza';
      ocupado = true;
      transicion(async () => {
        const nueva = llenar(enVisor + paso);
        nueva.style.viewTransitionName = 'pieza';
        await listo(nueva);
      }).then(() => {
        ocupado = false;
        const actualImg = $('img', escena);
        if (actualImg) actualImg.style.viewTransitionName = '';
      });
    }

    $('[data-cerrar]', visor).addEventListener('click', () => cerrarVisor());
    visor.addEventListener('cancel', (e) => { e.preventDefault(); cerrarVisor(); });
    /* Si el navegador cierra el visor por su cuenta, dejamos la sala en la misma pieza. */
    visor.addEventListener('close', () => { if (!ocupado && enSala()) irAObra(enVisor, true); });
    $$('[data-visor-paso]', visor).forEach((b) => b.addEventListener('click', () => pasarEnVisor(Number(b.dataset.visorPaso))));
    visor.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); pasarEnVisor(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); pasarEnVisor(1); }
    });

    let toque = null;
    escena.addEventListener('pointerdown', (e) => { toque = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; });
    escena.addEventListener('pointercancel', () => { toque = null; });
    escena.addEventListener('pointerup', (e) => {
      if (!toque) return;
      const dx = e.clientX - toque.x;
      const dy = e.clientY - toque.y;
      toque = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) pasarEnVisor(dx < 0 ? 1 : -1);
    });

    $('[data-consultar]', visor).addEventListener('click', () => {
      // La categoría de la foto no se copia al formulario: ahí va el espacio de quien consulta.
      cerrarVisor(() => {
        irA($('#contactenos'));
        $('#nombre').focus({ preventScroll: true });
      });
    });

    medir();
    pintar();
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(sala);
    else window.addEventListener('resize', medir);
  }

  /* ---------- Formulario ---------- */
  function iniciarFormulario() {
    const form = $('#formulario');
    const enviar = $('button[type="submit"]', form);
    const estado = $('.estado', form);
    const alternativa = $('.alternativa', form);
    const reglas = [
      { campo: $('#nombre'), error: $('#error-nombre'), valido: (v) => v.length > 0, mensaje: 'Ingresá tu nombre' },
      { campo: $('#correo'), error: $('#error-correo'), valido: (v) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v), mensaje: 'Ingresá un correo válido' },
      { campo: $('#mensaje'), error: $('#error-mensaje'), valido: (v) => v.length > 0, mensaje: 'Contanos qué necesitás' }
    ];
    let texto = '';

    function revisar(regla) {
      const ok = regla.valido(regla.campo.value.trim());
      if (ok) regla.campo.removeAttribute('aria-invalid');
      else regla.campo.setAttribute('aria-invalid', 'true');
      regla.error.textContent = ok ? '' : regla.mensaje;
      return ok;
    }

    reglas.forEach((r) => r.campo.addEventListener('input', () => {
      if (r.campo.hasAttribute('aria-invalid')) revisar(r);
    }));
    const limpiarAvisos = () => { alternativa.hidden = true; estado.textContent = ''; };
    form.addEventListener('input', limpiarAvisos);

    function ofrecerCorreo(motivo) {
      const v = (id) => $(id).value.trim();
      const asunto = 'Consulta para AF Carpinterías' + (v('#espacio') ? ': ' + v('#espacio') : '');
      texto = [
        'Hola, AF Carpinterías:',
        '',
        v('#mensaje'),
        '',
        'Nombre: ' + v('#nombre'),
        'Correo: ' + v('#correo'),
        v('#telefono') ? 'Teléfono / WhatsApp: ' + v('#telefono') : null,
        v('#espacio') ? 'Tipo de espacio: ' + v('#espacio') : null
      ].filter((l) => l !== null).join('\r\n');
      const destino = CORREO_DESTINO === 'CORREO_A_CONFIRMAR' ? '' : CORREO_DESTINO;
      $('[data-mailto]', form).href = 'mailto:' + destino + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(texto);
      $('.alternativa__texto', form).textContent = motivo;
      $('.alternativa__nota', form).hidden = destino !== '';
      estado.textContent = '';
      alternativa.hidden = false;
      alternativa.focus({ preventScroll: true });
      alternativa.scrollIntoView({ behavior: desplazamiento(), block: 'nearest' });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      limpiarAvisos();
      const fallas = reglas.filter((r) => !revisar(r));
      if (fallas.length) {
        estado.textContent = fallas.length === 1 ? 'Revisá el campo marcado.' : 'Revisá los campos marcados.';
        fallas[0].campo.focus();
        return;
      }
      if ($('#botcheck').checked) return;

      if (WEB3FORMS_ACCESS_KEY === 'TU_ACCESS_KEY_WEB3FORMS') {
        ofrecerCorreo('Todavía no está configurado el envío automático. Podés enviar tu consulta desde tu correo:');
        return;
      }

      enviar.disabled = true;
      estado.textContent = 'Enviando tu consulta…';
      const control = new AbortController();
      const limite = setTimeout(() => control.abort(), 15000);
      try {
        const datos = Object.fromEntries(new FormData(form));
        datos.access_key = WEB3FORMS_ACCESS_KEY;
        datos.subject = 'Consulta desde el sitio de AF Carpinterías';
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(datos),
          signal: control.signal
        });
        const res = await r.json();
        if (!r.ok || !res.success) throw new Error('Envío rechazado');
        form.reset();
        estado.textContent = '¡Gracias! Recibimos tu consulta.';
      } catch (err) {
        ofrecerCorreo('No pudimos enviar tu consulta automáticamente. Podés enviarla desde tu correo:');
      } finally {
        clearTimeout(limite);
        enviar.disabled = false;
      }
    });

    $('[data-copiar]', form).addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(texto);
        estado.textContent = 'Texto copiado.';
      } catch (err) {
        estado.textContent = 'No se pudo copiar el texto. Usá el botón «Abrir mi correo».';
      }
    });

    enviar.disabled = false;
  }

  iniciarMenu();
  iniciarSeccionActual();
  iniciarPilares();
  iniciarFormulario();
  cargarGaleria().then(iniciarGaleria);
})();
