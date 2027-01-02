/* ALEXITO FS · armador de avatar (fanarts.html, #avt). Dibuja el Live2D con todos los atuendos y los tres modelos.
   Opciones: GRUPOS. Miniaturas en avatar/mini (se rehacen con E:\charakuru\atuendos-web; avatar/v4 sale de v4.py). */
(function () {
  var raiz = document.getElementById('avt'); if (!raiz) return;
  var LIBS = ['https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js', 'https://cdn.jsdelivr.net/npm/pixi.js@6.5.10/dist/browser/pixi.min.js', 'https://cdn.jsdelivr.net/npm/pixi-live2d-display@0.4.0/dist/cubism4.min.js'];
  var SUF = Math.min(innerWidth, screen.width || 9999) < 820 ? '_m' : '', V = 'avatar/v4/';
  var QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* [nombre, miniatura, parámetros]. Lo nuevo va al final de cada lista: los enlaces compartidos guardan la posición. `orden` = cómo se muestra */
  var GRUPOS = [
    { t: 'Traje', orden: [0, 10, 8, 9, 2, 3, 4, 5, 11, 1, 6, 7], o: [['Kimono', 't_kimono', {}], ['Navidad', 't_navidad', { Param20: 1 }], ['Sudadera', 't_sudadera', { Param: 1 }], ['Pijama', 't_casual', { Param12: .5 }], ['Deportivo', 't_fitness', { Param12: 1 }], ['Vaporeon', 't_vaporeon', { Param12: -1 }], ['Vendas', '', { Param12: -.5 }], ['Bikini', '', { Param: -1 }], ['Haori', 't_haori', { Param20: -.5 }], ['Gótico', 't_gotico', { Param20: -.75 }], ['Kimono largo', 't_largo', { Param20: -1 }], ['Conejita', 't_conejita', { Param: -1, Conejita: 1 }]] },
    { t: 'Peinado', o: [['Largo', 'p_normal', {}], ['Corto', 'p_corto', { Param10: -1 }], ['Cola de caballo', 'p_cola', { Param15: -1, Param10: -1 }], ['Coletas', 'p_coletas', { Param15: 1, Param10: -1 }]] },
    { t: 'Color', o: [['Rosa', '#f3a9c0', {}], ['Blanco', '#f4eef2', { Param16: -.5 }], ['Café', '#7d3a38', { Param16: 1 }], ['Morado', '#a583ea', { Param16: -1 }]] },
    { t: 'Expresión', o: [['Normal', 'e_normal', {}],
      ['Alegre', 'e_alegre', { ParamEyeLOpen: -1, ParamEyeROpen: -1, ParamEyeLSmile: 1, ParamEyeRSTYLE: 1, ParamBrowLY: .7, ParamBrowRY: .7, ParamBrowLForm: .25, ParamBrowRForm: .25, ParamMouthForm: .2 }],
      ['Pícaro', 'e_picaro', { ParamBrowLY: 1, ParamBrowLForm: .2, ParamBrowRY: -.7, ParamBrowRForm: -.9, ParamMouthForm: .2, ParamEyeLOpen: -.25, ParamEyeROpen: -.42, Param18: 2 }],
      ['Sonrojado', 'e_sonrojado', { blush: 1, ParamBrowLY: .3, ParamBrowRY: .3, ParamBrowLForm: .6, ParamBrowRForm: .6 }],
      ['Pena', 'e_pena', { blush: 1, ParamBrowLY: .5, ParamBrowRY: .5, ParamBrowLForm: 1, ParamBrowRForm: 1, ParamMouthForm: -.4, ParamEyeLOpen: -.25, ParamEyeROpen: -.25, ParamEyeBallY: -.35 }],
      ['Enojo', 'e_enojo', { ParamBrowLY: -.75, ParamBrowRY: -.75, ParamBrowLForm: -1, ParamBrowRForm: -1, ParamEyeLOpen: -.12, ParamEyeROpen: -.12, ParamMouthForm: -.4 }],
      ['Lágrimas', 'e_lagrimas', { Param8: 1, ParamEyeLOpen: -.22, ParamEyeROpen: -.22, ParamBrowLY: .5, ParamBrowRY: .5, ParamBrowLForm: 1, ParamBrowRForm: 1, ParamMouthForm: -.4 }],
      ['Miedo', 'e_miedo', { Param8: -1, EyeBright: -1, ParamBrowLY: .6, ParamBrowRY: .6, ParamBrowLForm: 1, ParamBrowRForm: 1, ParamMouthForm: -.4 }], ['Sorpresa', 'e_sorpresa', { Surprise: 2, ParamBrowLY: 1, ParamBrowRY: 1, ParamBrowLForm: .15, ParamBrowRForm: .15 }],
      ['=.=', 'e_cerrados', { ParamEyeLOpen: -1, ParamEyeROpen: -1, ParamBrowLY: -.4, ParamBrowRY: -.4, ParamBrowLForm: -.3, ParamBrowRForm: -.3, ParamMouthForm: -.38 }],
      ['o.o', 'e_oo', { ParamEyeLSmile: 2, ParamEyeRSTYLE: 2, ParamBrowLForm: 2, ParamBrowRForm: 2, ParamMouthForm: -.2 }],
      ['Hump', 'e_hump', { ParamEyeLOpen: -.12, ParamEyeROpen: -.12, ParamBrowLY: -.6, ParamBrowRY: -.6, ParamBrowLForm: -1, ParamBrowRForm: -1, ParamMouthForm: 1.6, blush: 1 }],
      ['Guiño', 'e_guino', { ParamEyeLOpen: -1, ParamEyeLSmile: 1, ParamBrowLY: .3, ParamBrowRY: .7, ParamMouthForm: .6, ParamMouthOpenY: .75, ParamAngleZ: 8, Param18: 2 }],
      ['Presumida', 'e_presumida', { ParamEyeLOpen: -.45, ParamEyeROpen: -.45, ParamBrowLY: 1, ParamBrowLForm: .1, ParamBrowRY: -.5, ParamBrowRForm: -.8, ParamMouthForm: .2, ParamEyeBallY: -.3, Param18: 2 }],
      ['Puchero', 'e_puchero', { blush: 1, ParamEyeLOpen: -.22, ParamEyeROpen: -.22, ParamBrowLY: .4, ParamBrowRY: .4, ParamBrowLForm: 1, ParamBrowRForm: 1, ParamEyeBallY: .6, ParamMouthForm: 1.6 }],
      ['Sueño', 'e_sueno', { ParamEyeLOpen: -.75, ParamEyeROpen: -.75, ParamBrowLY: .4, ParamBrowRY: .4, ParamBrowLForm: .6, ParamBrowRForm: .6, ParamMouthForm: -.4 }],
      ['Confundida', 'e_confundida', { ParamEyeLOpen: -.35, ParamBrowLY: -.8, ParamBrowLForm: -.8, ParamBrowRY: 1, ParamBrowRForm: .5, ParamMouthForm: -.4, ParamEyeBallX: .4, ParamEyeBallY: .5 }],
      ['Fastidio', 'e_fastidio', { ParamEyeLOpen: -.5, ParamEyeROpen: -.5, ParamBrowLY: -.7, ParamBrowRY: -.7, ParamBrowLForm: -.35, ParamBrowRForm: -.35, ParamEyeBallX: 1, ParamEyeBallY: .2, ParamMouthForm: -.4, Param18: 2 }],
      ['Susto fuerte', 'e_susto', { Surprise: 2, Param8: -1, EyeBright: -1, ParamBrowLY: 1, ParamBrowRY: 1, ParamBrowLForm: 1, ParamBrowRForm: 1, ParamMouthForm: -.4, ParamMouthOpenY: .3, ParamAngleY: -6 }],
      ['Loba loca', 'e_loca', { Param8: -1, EyeBright: -1, Surprise: 2, ParamBrowLY: -.7, ParamBrowRY: -.7, ParamBrowLForm: -1, ParamBrowRForm: -1, ParamMouthForm: .2 }]] },
    { t: 'Extras', varios: 1, o: [['Vaporeon en brazos', 'x_vaporeon', { ParamShoulderLRotation: 60 }], ['Mano arriba', 'x_saludo', { ParamShoulderRRotation: 60, ParamMouthForm: .35 }], ['Sin cola', '', { Param9: -1 }], ['Sin medias', '', { Param11: -1 }], ['Capucha', 'x_capucha', { Capucha: 1 }], ['Lengua', 'x_lengua', { Lengua: 1, ParamMouthOpenY: .4 }]] },
    { t: 'Modelo', o: [['Original', 'm_orig', {}, 'orig'], ['Loba de luna', 'm_loba', {}, 'loba'], ['Terror', 'm_terror', {}, 'terror']] }
  ];
  /* estado: traje, peinado, color, expresión, extras, modelo */
  var FONDOS = [['Rosa', ''], ['Aldea', 'img/portada/aldea-rosa-m.webp'], ['Lago', 'img/portada/lago-rosa-m.webp'], ['Castillo', 'minecraft-media/portada/castillo-rosa-m.webp']];
  var est = [0, 0, 0, 0, [], 0], act = null, pila = [], fondo = 0, forzar = null, app, mod, cual = '', pide = 0, fila = Promise.resolve(), botones = [], z = { k: 1, x: 0, y: 0 }, cara = false;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }
  function $(s) { return raiz.querySelector(s); }
  function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function copia(e) { return [e[0], e[1], e[2], e[3], e[4].slice(), e[5]]; }
  function igual(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function params(e) {
    var r = {}; function s(p) { for (var k in p) r[k] = (r[k] || 0) + p[k]; }
    GRUPOS.forEach(function (g, i) { (g.varios ? e[i] : [e[i]]).forEach(function (k) { if (i !== 4 || k !== 4 || e[0] === 2) s(g.o[k][2]); }); }); return r;
  }
  function mini(nom, img, fn) {
    var b = el('button', 'mini' + (img ? '' : ' txt'));
    if (img && img[0] === '#') { var c = el('i', 'color'); c.style.background = img; b.append(c); }
    else if (img) { var i = el('img'); i.src = 'avatar/mini/' + img + '.webp'; i.alt = ''; i.width = 160; i.height = 200; i.loading = 'lazy'; b.append(i); }
    b.append(el('span', null, nom)); b.disabled = true; b.addEventListener('click', fn); botones.push(b); return b;
  }

  /* ---------- panel ---------- */
  var P = $('.arm-p'), OB = [], TB = [], OP = [];
  P.append(el('h3', null, 'Ármalo a tu gusto'));
  var tb = el('div', 'arm-t'); tb.setAttribute('role', 'tablist'); tb.setAttribute('aria-label', 'Partes del avatar'); P.append(tb);
  [5, 0, 1, 2, 3, 4].forEach(function (i) {
    var g = GRUPOS[i], t = el('button', null, g.t), o = el('div', 'arm-o'); t.id = 'armT' + i; o.id = 'armO' + i;
    t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', o.id); o.setAttribute('role', 'tabpanel'); o.setAttribute('aria-labelledby', t.id);
    t.addEventListener('click', function () { pestana(i); });
    t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { var n = (i + d + 6) % 6; pestana(n); TB[n].focus(); e.preventDefault(); } });
    OP[i] = g.o.map(function (x, k) {
      var b = mini(x[0], x[1], function () { var n = copia(est); if (g.varios) { var p = n[i].indexOf(k); p < 0 ? n[i].push(k) : n[i].splice(p, 1); n[i].sort(); if (k === 4 && p < 0) n[0] = 2; } else n[i] = k; cambiar(n); });
      return b;
    });
    (g.orden || g.o.map(function (_, k) { return k; })).forEach(function (k) { o.append(OP[i][k]); });
    TB[i] = t; OB[i] = o; tb.append(t); P.append(o);
  });
  function pestana(i) { TB.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; OB[k].hidden = k !== i; }); }
  pestana(0);
  var fh = el('h3', null, 'Fondo'); fh.style.marginTop = '20px'; P.append(fh);
  var fd = el('div', 'fondos'), FB = FONDOS.map(function (f, i) { var b = el('button'); b.setAttribute('aria-label', 'Fondo ' + f[0]); b.title = f[0]; if (f[1]) b.style.backgroundImage = 'url(' + f[1] + ')'; b.addEventListener('click', function () { fondo = i; pintar(); }); fd.append(b); return b; }); P.append(fd);
  var ac = el('div', 'arm-a'); P.append(ac);
  function accion(t, c, fn) { var b = el('button', 'btn ' + c, t); b.disabled = true; b.addEventListener('click', fn); botones.push(b); ac.append(b); return b; }
  accion('Aleatorio', '', function () {
    var r = function (n) { return Math.floor(Math.random() * n); }, n;
    do n = [[0, 1, 2, 3, 4, 5, 8, 9, 10][r(9)], r(4), r(4), r(20), Math.random() < .25 ? [r(2)] : [], est[5]]; while (igual(n, est)); cambiar(n);
  });
  var bd = accion('Deshacer', '', function () { if (pila.length) { est = pila.pop(); pintar(); } });
  var be = accion('Copiar enlace', '', function () {
    var u = location.origin + location.pathname + '#look=' + est.slice(0, 4).join('.') + '.' + (est[4].join('-') || 'n') + (est[5] ? '.' + est[5] : '');
    navigator.clipboard.writeText(u).then(function () { aviso(be, 'Enlace copiado'); }, function () { prompt('Copia este enlace:', u); });
  });
  accion('Imagen sin fondo', '', function () { guardar(foto(est, 1600, 2400, 'cuerpo'), 'alexito.png'); });
  accion('Imagen con fondo', '', function () { conFondo().then(function (c) { guardar(c, 'alexito-fondo.png'); }); });
  var bh = accion('Descargar hoja de referencia', 'btn-primary', function () { hoja().then(function (c) { guardar(c, 'alexito-hoja-de-referencia.png'); aviso(bh, 'Descargada'); }); });
  P.append(el('p', 'arm-n', 'La hoja trae el cuerpo completo, la cara de cerca, cuatro expresiones y los colores exactos. Es mi modelo: úsalo solo como referencia para tus fanarts, gracias.'));
  function aviso(b, t) { var a = b.dataset.t || (b.dataset.t = b.textContent); b.textContent = t; $('.arm-k').textContent = t; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = a; }, 1800); }

  function cambiar(n) { if (igual(n, est)) return; pila.push(est); if (pila.length > 40) pila.shift(); est = n; pintar(); }
  /* deja listo el modelo y el color de pelo que pide `est`, y hasta entonces no cambia el dibujo */
  function preparar() {
    if (!app) return; var n = ++pide, e = copia(est), m = $('.arm-m'), t = setTimeout(function () { if (n === pide) { m.textContent = 'Cargando…'; m.hidden = false; } }, 350);
    /* de uno en uno: dos cargas del mismo modelo comparten texturas y al soltar una se borra la otra */
    fila = fila.then(function () { return n === pide ? clave(e) !== cual ? cargar(e, n) : texturas(mod, e) : 0; }).then(function () { clearTimeout(t); if (n === pide) { act = e; m.hidden = true; } }, function (x) { clearTimeout(t); if (n === pide) fallo(x); });
  }
  /* hojas del dibujo que se ven con `e`, también con gestos, parpadeo y el brillo de la tela */
  var CASOS = [{}, { Param8: 1 }, { Param8: -1, EyeBright: -1 }, { Surprise: 2 }, { blush: 1 }, { ParamEyeLOpen: -1, ParamEyeROpen: -1 }, { ParamEyeLSmile: 1, ParamEyeRSTYLE: 1 }, { ParamEyeLSmile: 2, ParamEyeRSTYLE: 2 }, { ParamMouthOpenY: .9 }, { ParamShoulderRRotation: 60 }, { ParamShoulderLRotation: 60 }, { Agua: .2 }, { Agua: .45 }, { Agua: .7 }, { Agua: .95 }];
  function hojas(m, e) {
    var c = m.internalModel.coreModel, D = c._model.drawables, p = params(e), h = {}, n = c.getDrawableCount();
    CASOS.forEach(function (q) {
      c._parameterIds.forEach(function (k, i) { c.setParameterValueByIndex(i, c.getParameterDefaultValue(i)); });
      [p, q].forEach(function (o) { for (var k in o) c.addParameterValueById(k, o[k]); }); c._model.update();
      for (var i = 0; i < n; i++) if (D.opacities[i] > .001) { h[D.textureIndices[i]] = 1; for (var j = 0; j < D.maskCounts[i]; j++) if (D.masks[i][j] >= 0) h[D.textureIndices[D.masks[i][j]]] = 1; }
    });
    return Object.keys(h);
  }
  /* una sola copia de cada hoja, compartida entre los modelos de cada traje */
  var HOJA = {};
  function texturas(m, e) {
    var t = m._hojas || (m._hojas = {});
    return Promise.all(hojas(m, e).map(function (k) {
      var n = GRUPOS[5].o[e[5]][3] + '_' + k; t[n] = 1;
      return (HOJA[n] || (HOJA[n] = PIXI.Texture.fromURL(V + n + SUF + '.webp').catch(function (x) { delete HOJA[n]; throw x; }))).then(function (x) { m.textures[k] = x; });
    }));
  }
  function limpiar() { Object.keys(HOJA).forEach(function (n) { if (!mod._hojas[n]) { var p = HOJA[n]; delete HOJA[n]; p.then(function (x) { x.destroy(true); }); } }); }
  function pintar() {
    OP.forEach(function (g, i) { g.forEach(function (b, k) { b.setAttribute('aria-pressed', GRUPOS[i].varios ? est[i].indexOf(k) > -1 : est[i] === k); }); });
    FB.forEach(function (b, i) { b.setAttribute('aria-pressed', i === fondo); });
    $('.arm-v').style.backgroundImage = FONDOS[fondo][1] ? 'url(' + FONDOS[fondo][1] + ')' : '';
    bd.disabled = !pila.length || !mod; preparar();
  }

  /* ---------- vista ---------- */
  var cv = $('canvas'), cj = $('.arm-v');
  /* encuadre en unidades del modelo (2000x3000): x centro, y arriba, alto visible, ancho mínimo */
  var ENC = { cuerpo: [1000, 40, 2980, 1330], cara: [1000, 60, 960, 800], rostro: [1000, 190, 440, 400] };
  function encuadre(w, h, q) { var e = ENC[q], im = mod.internalModel, u = im.originalHeight / 3000, s = Math.min(h / (e[2] * u), w / (e[3] * u)); return { s: s, x: w / 2 - e[0] * u * s, y: (h - e[2] * u * s) / 2 - e[1] * u * s }; }
  function poner(w, h, q, zz) { var b = encuadre(w, h, q), k = zz ? zz.k : 1; mod.scale.set(b.s * k); mod.x = w / 2 + (b.x - w / 2) * k + (zz ? zz.x : 0); mod.y = h / 2 + (b.y - h / 2) * k + (zz ? zz.y : 0); }
  function ver() {
    if (!mod) return; var w = cj.clientWidth, h = cj.clientHeight, lx = (z.k - 1) * w * .75, ly = (z.k - 1) * h * .75;
    z.x = Math.max(-lx, Math.min(lx, z.x)); z.y = Math.max(-ly, Math.min(ly, z.y));
    var ar = w < 480 ? 64 : 0, ab = cara ? 0 : 70; /* hueco para los botones */
    poner(w, h - ar - ab, cara ? 'cara' : 'cuerpo', z); mod.y += ar; cv.classList.toggle('pan', z.k > 1.01); cv.style.touchAction = z.k > 1.01 ? 'none' : 'pan-y';
    if (bz[0]) { bz[0].disabled = z.k <= 1.01; bz[1].disabled = z.k >= 3.99; }
  }
  function medir() { if (!mod) return; app.renderer.resize(cj.clientWidth, cj.clientHeight); ver(); }
  function zoom(k, px, py) { k = Math.max(1, Math.min(4, k)); var w = cj.clientWidth / 2, h = cj.clientHeight / 2, r = k / z.k; z.x = px - w - (px - w - z.x) * r; z.y = py - h - (py - h - z.y) * r; z.k = k; ver(); }
  function barra(c, l) { var d = el('div', 'arm-b ' + c); cj.append(d); return l.map(function (x) { var b = el('button'); if (x[0].indexOf('<') === 0) { b.innerHTML = x[0]; b.setAttribute('aria-label', x[2]); } else b.textContent = x[0]; b.disabled = true; b.addEventListener('click', x[1]); botones.push(b); d.append(b); return b; }); }
  var bz = [], bv = barra('vista', [['Cuerpo', function () { vista(false); }], ['Cara', function () { vista(true); }]]);
  function vista(c) { cara = c; z = { k: 1, x: 0, y: 0 }; bv[0].setAttribute('aria-pressed', !c); bv[1].setAttribute('aria-pressed', c); ver(); }
  bz = barra('zoom', [[svg('M5 12h14'), function () { zoom(z.k / 1.4, cj.clientWidth / 2, cj.clientHeight / 2); }, 'Alejar'], [svg('M12 5v14M5 12h14'), function () { zoom(z.k * 1.4, cj.clientWidth / 2, cj.clientHeight / 2); }, 'Acercar']]);
  barra('gesto', [['Saludar', function () { gesto(0); }], ['Reír', function () { gesto(1); }], ['Susto', function () { gesto(2); }]]);
  function gesto(i) { if (mod) mod.motion('gestos', i, 3); }

  var dedos = {}, d0 = 0, k0 = 1;
  function nd() { return Object.keys(dedos).map(function (k) { return dedos[k]; }); }
  cv.addEventListener('pointerdown', function (e) { dedos[e.pointerId] = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (_) {} var n = nd(); if (n.length === 2) { d0 = Math.hypot(n[0][0] - n[1][0], n[0][1] - n[1][1]); k0 = z.k; } });
  cv.addEventListener('pointermove', function (e) {
    var a = dedos[e.pointerId]; if (!a) return; dedos[e.pointerId] = [e.clientX, e.clientY]; var n = nd();
    if (n.length === 2 && d0) { var r = cv.getBoundingClientRect(); zoom(k0 * Math.hypot(n[0][0] - n[1][0], n[0][1] - n[1][1]) / d0, (n[0][0] + n[1][0]) / 2 - r.left, (n[0][1] + n[1][1]) / 2 - r.top); }
    else if (z.k > 1.01) { z.x += e.clientX - a[0]; z.y += e.clientY - a[1]; ver(); }
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function (e) { delete dedos[e.pointerId]; }); });
  cv.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); var r = cv.getBoundingClientRect(); zoom(z.k * Math.exp(-e.deltaY * .0025), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  cv.addEventListener('dblclick', function (e) { var r = cv.getBoundingClientRect(); z.k > 1.01 ? vista(cara) : zoom(2.2, e.clientX - r.left, e.clientY - r.top); });
  /* te sigue con la mirada */
  if (!QUIETO) addEventListener('pointermove', function (e) {
    if (!mod || e.pointerType === 'touch') return; var r = cj.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    var l = function (v) { return Math.max(-1, Math.min(1, v)); };
    mod.internalModel.focusController.focus(l((e.clientX - r.left - r.width / 2) / (innerWidth * .5)) * .75, l((r.top + r.height * .2 - e.clientY) / (innerHeight * .6)) * .6);
  }, { passive: true });

  /* ---------- fotos ---------- */
  function foto(e, w, h, q) {
    var im = mod.internalModel, ren = app.renderer, res = ren.resolution, fc = im.focusController, ant = [fc.targetX, fc.targetY, fc.x, fc.y], eb = im.eyeBlink;
    forzar = params(e); im.eyeBlink = undefined; fc.targetX = fc.targetY = fc.x = fc.y = 0;
    im.motionManager.stopAllMotions(); base(); asentar(im);
    var d = w < 1300 ? 2 : 1; ren.resolution = 1; ren.resize(w * d, h * d); poner(w * d, h * d, q); mod.deltaTime = 16; ren.render(app.stage); mod.deltaTime = 16; ren.render(app.stage);
    var c = el('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(ren.view, 0, 0, w, h);
    forzar = null; im.eyeBlink = eb; fc.targetX = ant[0]; fc.targetY = ant[1]; fc.x = ant[2]; fc.y = ant[3]; ren.resolution = res; medir(); ren.render(app.stage); return c;
  }
  function guardar(c, n) { c.toBlob(function (b) { var a = el('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }, 'image/png'); }
  function imagen(u) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; }); }
  function conFondo() {
    var c = el('canvas'); c.width = 1600; c.height = 2000; var x = c.getContext('2d'); x.fillStyle = '#f7c6d8'; x.fillRect(0, 0, 1600, 2000);
    return (FONDOS[fondo][1] ? imagen(FONDOS[fondo][1].replace('-m.webp', '.webp')).then(function (i) { var s = Math.max(1600 / i.width, 2000 / i.height); x.drawImage(i, (1600 - i.width * s) / 2, (2000 - i.height * s) / 2, i.width * s, i.height * s); }) : Promise.resolve()).then(function () { x.drawImage(foto(est, 1600, 2000, cara ? 'cara' : 'cuerpo'), 0, 0); return c; });
  }
  /* colores que más se ven en el dibujo, separados entre sí */
  function colores(c, n) {
    var p = el('canvas'); p.width = 200; p.height = 300; var x = p.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, 200, 300);
    var d = x.getImageData(0, 0, 200, 300).data, m = {}, i, k;
    for (i = 0; i < d.length; i += 4) if (d[i + 3] > 250) { k = (d[i] >> 4) + '.' + (d[i + 1] >> 4) + '.' + (d[i + 2] >> 4); var q = m[k] || (m[k] = [0, 0, 0, 0]); q[0]++; q[1] += d[i]; q[2] += d[i + 1]; q[3] += d[i + 2]; }
    var l = Object.keys(m).map(function (k) { var q = m[k]; return [q[0], q[1] / q[0], q[2] / q[0], q[3] / q[0]]; }).sort(function (a, b) { return b[0] - a[0]; }), r = [];
    for (var sep = 58; r.length < n && sep > 15; sep -= 14) l.forEach(function (q) { if (r.length < n && q[0] > 25 && r.every(function (s) { return Math.hypot(q[1] - s[1], q[2] - s[2], q[3] - s[3]) > sep; })) r.push(q); });
    return r.map(function (q) { return '#' + [q[1], q[2], q[3]].map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); });
  }
  function hoja() {
    return document.fonts.load('800 80px Bricolage').then(function () { return document.fonts.load('600 30px Figtree'); }).then(function () {
      var W = 2400, H = 1700, c = el('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
      function caja(a, b, w, h, f) { x.fillStyle = f; x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, 44) : x.rect(a, b, w, h); x.fill(); }
      function txt(t, a, b, f, col, al) { x.font = f; x.fillStyle = col || '#38162d'; x.textAlign = al || 'left'; x.fillText(t, a, b); }
      function en(img, a, b, w, h) { x.save(); x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, 44) : x.rect(a, b, w, h); x.clip(); x.drawImage(img, a, b, w, h); x.restore(); }
      x.fillStyle = '#f6d9e4'; x.fillRect(0, 0, W, H);
      var cu = foto(est, 1000, 1580, 'cuerpo'); caja(60, 60, 1000, 1580, '#f7c6d8'); en(cu, 60, 60, 1000, 1580);
      txt('Alexito FS', 1120, 150, '800 104px Bricolage'); txt('Hoja de referencia · ' + GRUPOS[0].o[est[0]][0] + (est[5] ? ' · ' + GRUPOS[5].o[est[5]][0] : '') + ', pelo ' + GRUPOS[1].o[est[1]][0].toLowerCase(), 1124, 212, '600 36px Figtree', '#5f3f52');
      caja(1120, 260, 620, 700, '#f7c6d8'); en(foto(est, 620, 700, 'cara'), 1120, 260, 620, 700);
      [1, 5, 8, 6].forEach(function (k, i) { var e = copia(est); e[3] = k; var a = 1770 + (i % 2) * 295, b = 260 + (i >> 1) * 355; caja(a, b, 275, 345, '#f7c6d8'); en(foto(e, 275, 292, 'rostro'), a, b, 275, 292); txt(GRUPOS[3].o[k][0], a + 137, b + 329, '650 28px Figtree', '#38162d', 'center'); });
      txt('Colores', 1120, 1056, '750 52px Bricolage');
      colores(cu, 10).forEach(function (h, i) { var a = 1120 + (i % 5) * 246, b = 1090 + (i > 4 ? 200 : 0); caja(a, b, 226, 130, h); txt(h.toUpperCase(), a + 113, b + 170, '650 30px Figtree', '#38162d', 'center'); });
      txt('Úsala solo como referencia para fanarts. Etiquétame: @alexitofs_', 1120, 1560, '600 32px Figtree', '#5f3f52');
      txt((location.host + location.pathname).replace('/fanarts.html', ''), 1120, 1610, '600 30px Figtree', '#5f3f52'); return c;
    });
  }

  /* ---------- carga ---------- */
  function fallo(e) { console.warn('Avatar:', e); var m = $('.arm-m'); m.textContent = 'No se pudo cargar el avatar. Revisa tu conexión y recarga la página.'; m.hidden = false; }
  function script(u) { return new Promise(function (ok, no) { var s = el('script'); s.removeAttribute('type'); s.src = u; s.onload = ok; s.onerror = function () { no(new Error(u)); }; document.head.append(s); }); }
  function base() { var c = mod.internalModel.coreModel; c._parameterIds.forEach(function (k, i) { c.setParameterValueByIndex(i, c.getParameterDefaultValue(i)); }); c.saveParameters(); }
  function arrancar() {
    PIXI.live2d.Live2DLoader.middlewares.unshift(moc);
    app = new PIXI.Application({ view: cv, backgroundAlpha: 0, antialias: true, resolution: 2, autoDensity: true, preserveDrawingBuffer: true, width: cj.clientWidth, height: cj.clientHeight }); if (SUF) app.ticker.maxFPS = 30;
    addEventListener('resize', medir);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { e[0].isIntersecting ? app.start() : app.stop(); }).observe(cj);
    var e = copia(est); return cargar(e, pide).then(function () {
      act = e; $('.arm-m').hidden = true; botones.forEach(function (b) { b.disabled = false; }); vista(false); pintar(); medir(); if (!QUIETO) setTimeout(function () { gesto(0); }, 700);
    });
  }
  /* un moc3 por traje, empacado: diferencias de dos en dos palabras, separadas por byte y con gzip (empaca.py) */
  function clave(e) { return e[5] + '.' + e[0]; }
  function inflar(b) { return window.DecompressionStream ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : script('https://cdn.jsdelivr.net/npm/pako@2.1.0/dist/pako_inflate.min.js').then(function () { return pako.inflate(new Uint8Array(b)).buffer; }); }
  function armar(b) { var q = new Uint8Array(b), n = q.length >> 2, o = new Uint32Array(n), i; for (i = 0; i < n; i++) o[i] = (q[i] | q[n + i] << 8 | q[2 * n + i] << 16 | q[3 * n + i] << 24) + (i > 1 ? o[i - 2] : 0); return o.buffer; }
  function moc(x, sig) {
    if (!/\.moc3(\?|$)/.test(x.url)) return sig(); var q = (x.settings ? x.settings.resolveURL(x.url) : x.url).split('?'), u = q[0], t = q[1];
    return Promise.all([fetch(u + '.gz').then(function (r) { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).then(function (b) { var q = new Uint8Array(b); return q[0] === 31 && q[1] === 139 ? inflar(b) : b; }).then(armar), t ? fetch(V + 'terror.parche.json').then(function (r) { return r.json(); }) : 0]).then(function (l) { if (t) { var o = new Uint32Array(l[0]); l[1][t].forEach(function (p) { o[p[0]] = p[1]; }); } x.result = l[0]; }); /* Terror = Loba con otros tonos de ceja */
  }
  var FICHA = {};
  function ficha(d) { var u = V + GRUPOS[5].o[d][3] + '.model3.json'; return FICHA[d] || (FICHA[d] = fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.text(); }).catch(function (x) { delete FICHA[d]; throw x; })); }
  function tirar(m) { m.destroy({ children: true, texture: false, baseTexture: false }); }
  function cargar(e, n) {
    return ficha(e[5]).then(function (t) {
      var j = JSON.parse(t); j.url = V + GRUPOS[5].o[e[5]][3] + '.model3.json'; j.FileReferences.Moc = (e[5] ? 'loba' : 'orig') + '_' + e[0] + '.moc3' + (e[5] === 2 ? '?' + e[0] : '');
      return PIXI.live2d.Live2DModel.from(j, { autoInteract: false, motionPreload: 'ALL' });
    }).then(function (m) { return texturas(m, e).then(function () { return m; }, function (x) { tirar(m); throw x; }); }).then(function (m) {
      if (n !== pide && mod) { tirar(m); return; }
      if (QUIETO) m.internalModel.motionManager.groups.idle = '';
      var v = mod; mod = m; cual = clave(e); app.stage.addChild(m); if (v) { app.stage.removeChild(v); var fa = v.internalModel.focusController, fb = m.internalModel.focusController; fb.targetX = fb.x = fa.targetX; fb.targetY = fb.y = fa.targetY; tirar(v); } limpiar();
      var c = m.internalModel.coreModel; tinte(m.internalModel); mascaras(m.internalModel); base(); asentar(m.internalModel); act = act && e;
      m.internalModel.on('beforeModelUpdate', function () { var p = forzar || params(act || e); for (var k in p) c.addParameterValueById(k, p[k]); if (forzar) c.setParameterValueById('Agua', .3); });
      m.internalModel.motionManager.on('motionFinish', base); medir();
    });
  }
  /* el visor solo admite 36 máscaras y cuenta también las de la ropa que no se ve: aquí solo entran las visibles, las que hagan falta */
  function mascaras(im) {
    var c = im.coreModel, D = c._model.drawables, q = im.renderer._clippingManager, ve = function (i) { return D.opacities[i] > .001; }, fl = c.getDrawableDynamicFlagIsVisible;
    c.getDrawableDynamicFlagIsVisible = function (i) { return ve(i) && fl.call(c, i); };
    c.getDrawableDynamicFlagVertexPositionsDidChange = function () { return true; };
    if (!q) return; var su = q.setupClippingContext; q.setClippingMaskBufferSize(SUF ? 1024 : 2048);
    q.setupClippingContext = function (m, r) { var t = q._clippingContextListForMask; q._clippingContextListForMask = t.filter(function (x) { return x._clippedDrawableIndexList.some(ve); }); try { su.call(q, m, r); } finally { q._clippingContextListForMask = t; } };
    q.setupLayoutBounds = function (n) {
      q._clippingContextListForMask.forEach(function (x, i) { var h = i % 4, k = i >> 2, l = Math.ceil(Math.sqrt(Math.ceil((n - h) / 4))), b = x._layoutBounds; x._layoutChannelNo = h; b.x = (k % l) / l; b.y = Math.floor(k / l) / l; b.width = b.height = 1 / l; });
    };
  }
  /* el pelo y la ropa llegan ya quietos, sin el tirón del primer cuadro */
  function asentar(im) { if (!im.physics) return; var c = im.coreModel; for (var i = 0; i < 120; i++) im.physics.evaluate(c, .033); c._parameterIds.forEach(function (k, i) { c.setParameterValueByIndex(i, c.getParameterDefaultValue(i)); }); c.saveParameters(); }
  /* el visor no aplica el tinte por pieza de Cubism 4.2 (cejas, según el color de pelo): se lo damos al color base */
  function tinte(im) {
    var c = im.coreModel, w = im.renderer, D = c._model.drawables, k = -1, op = c.getDrawableOpacity, mc = w.getModelColor; if (!D.multiplyColors) return;
    c.getDrawableOpacity = function (i) { k = i; return op.call(c, i); };
    w.getModelColor = function () { var q = mc.call(w), M = D.multiplyColors; if (k >= 0) { q.R *= M[k * 4]; q.G *= M[k * 4 + 1]; q.B *= M[k * 4 + 2]; } return q; };
  }
  (function () { var m = /#look=(\d+)\.(\d+)\.(\d+)\.(\d+)\.([\d-]+|n)(?:\.(\d+))?/.exec(location.hash); if (!m) return; var n = [+m[1], +m[2], +m[3], +m[4], m[5] === 'n' ? [] : m[5].split('-').map(Number), +(m[6] || 0)];
    if (n.slice(0, 4).every(function (v, i) { return v < GRUPOS[i].o.length; }) && n[4].every(function (v) { return v < GRUPOS[4].o.length; }) && n[5] < GRUPOS[5].o.length) { est = n; setTimeout(function () { raiz.scrollIntoView(); }, 300); } })();
  pintar();
  var ya = false; function ir() { if (ya) return; ya = true; LIBS.reduce(function (p, u) { return p.then(function () { return script(u); }); }, Promise.resolve()).then(arrancar).catch(fallo); }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); ir(); } }, { rootMargin: '400px' }); io.observe(raiz); } else ir();
  window.__arm = { hoja: hoja, foto: foto, conFondo: conFondo, cambiar: cambiar, estado: function () { return est; }, params: params, listo: function () { return !!act && igual(act, est); } };
})();
