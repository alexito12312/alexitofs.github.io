/* Árbol de crafteos. Los datos salen de crafteos-datos.js (recetas reales del server). */
(function () {
  'use strict';
  var D = window.CRAFTEOS, I = D.items, $ = function (s) { return document.getElementById(s); };
  var RAR = ['', 'Común', 'Poco común', 'Raro', 'Épico', 'Legendario', 'Superior'], PZ = ['Casco', 'Pechera', 'Pantalones', 'Botas'];
  if (self !== top) document.documentElement.classList.add('dentro');
  var lienzo = $('lienzo'), capa = $('capa'), nodos = $('nodos'), lineas = $('lineas'), ficha = $('ficha');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // lo de El Silencio (si) aún no tiene dibujo: sombra del arma de la que sale, o un signo de pregunta
  function ic(i) { var si = I[i].si; if (si && I[i].im == null) return '<span class="ic inc" style=""></span>'; if (si) i = I[i].im; return '<span class="ic' + (si ? ' sombra' : '') + '" style="--x:' + (i % 28) + ';--y:' + Math.floor(i / 28) + '"></span>'; }
  function norm(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function num(n) { return typeof n === 'number' ? n.toLocaleString('es-MX') : n; }

  /* ---------- índices ---------- */
  var clave = {}, usos = I.map(function () { return []; }), prox = I.map(function () { return []; }), sets = {};
  I.forEach(function (o, i) {
    clave[o.k] = i;
    if (o.j) (sets[o.j] = sets[o.j] || [])[o.z] = i;
    (o.v || []).forEach(function (v) {
      var vis = {}, usos_ = function (x) { return o.si && !I[x].si ? prox[x] : usos[x]; };
      (v.g || []).forEach(function (c) { if (c && !vis[c[0]] && c[0] !== i) { vis[c[0]] = 1; if (usos_(c[0]).indexOf(i) < 0) usos_(c[0]).push(i); } });
      if (v.w != null && usos[v.w].indexOf(i) < 0) usos[v.w].push(i);
    });
  });
  function rep(i) { var o = I[i]; if (!o.j) return i; var s = sets[o.j]; return s[1] != null ? s[1] : s.find(function (x) { return x != null; }); }
  function nombreSet(i) { var o = I[i]; return !o.j || sets[o.j].filter(function (x) { return x != null; }).length < 2 ? o.n : 'Armadura ' + o.n.replace(/^\S+ /, ''); }
  function receta(i) { return (I[i].v || []).find(function (v) { return v.g; }); }
  function cuenta(v) { var m = [], p = {}; (v.g || []).forEach(function (c) { if (!c) return; if (p[c[0]] == null) { p[c[0]] = m.length; m.push([c[0], 0]); } m[p[c[0]]][1] += c[1]; }); return m; }
  function origen(i) {
    var v = (I[i].v || [])[0]; if (!v) return I[i].k.indexOf('minecraft:') === 0 ? 'Minecraft normal' : '';
    return v.t === 'J' ? 'Jefe: ' + v.l : v.t === 'M' ? 'Lo suelta: ' + v.l : v.t === 'C' && v.x ? v.l : v.t === 'B' ? 'Se compra: ' + v.l : v.l.replace(/ \(.*/, '');
  }

  /* ---------- mover y acercar ---------- */
  var V = { x: 0, y: 0, z: 1 }, caja = { w: 1, h: 1 };
  function pinta(suave) { capa.classList.toggle('suave', !!suave); capa.style.transform = 'translate(' + V.x + 'px,' + V.y + 'px) scale(' + V.z + ')'; lienzo.style.setProperty('--fx', V.x + 'px'); lienzo.style.setProperty('--fy', V.y + 'px'); lienzo.style.setProperty('--fs', 32 * V.z + 'px'); }
  function acerca(f, cx, cy, suave) { var z = Math.min(2, Math.max(.25, V.z * f)); f = z / V.z; V.x = cx - (cx - V.x) * f; V.y = cy - (cy - V.y) * f; V.z = z; pinta(suave); }
  function centra(px, py, suave) { V.x = lienzo.clientWidth / 2 - px * V.z; V.y = lienzo.clientHeight * (matchMedia('(max-width:760px)').matches && !ficha.hidden ? .16 : .45) - py * V.z; pinta(suave); }
  function ajusta(min, suave) { var w = lienzo.clientWidth - 40, h = lienzo.clientHeight - 90; V.z = Math.max(min, Math.min(1.1, w / caja.w, h / caja.h)); V.x = caja.w * V.z < w ? (w + 40 - caja.w * V.z) / 2 : 20; V.y = caja.h * V.z < h ? (h + 90 - caja.h * V.z) / 2 : 30; pinta(suave); }
  var ded = new Map(), movio = false, dist = 0;
  lienzo.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('.zoom,.titulo button')) return; ded.set(e.pointerId, [e.clientX, e.clientY]); if (ded.size === 1) movio = false; dist = 0; });
  addEventListener('pointermove', function (e) {
    var a = ded.get(e.pointerId); if (!a) return; var dx = e.clientX - a[0], dy = e.clientY - a[1];
    if (ded.size === 1) { if (!movio && Math.hypot(dx, dy) < 6) return; movio = true; lienzo.classList.add('mueve'); V.x += dx; V.y += dy; pinta(); }
    ded.set(e.pointerId, [e.clientX, e.clientY]);
    if (ded.size === 2) { movio = true; var p = Array.from(ded.values()), r = lienzo.getBoundingClientRect(), d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (dist) acerca(d / dist, (p[0][0] + p[1][0]) / 2 - r.left, (p[0][1] + p[1][1]) / 2 - r.top); dist = d; }
  });
  function suelta(e) { ded.delete(e.pointerId); dist = 0; if (!ded.size) lienzo.classList.remove('mueve'); }
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  lienzo.addEventListener('click', function (e) { if (movio) { e.stopPropagation(); e.preventDefault(); movio = false; } }, true);
  lienzo.addEventListener('wheel', function (e) { e.preventDefault(); var r = lienzo.getBoundingClientRect(); acerca(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  lienzo.addEventListener('scroll', function () { lienzo.scrollLeft = lienzo.scrollTop = 0; });
  $('mas').onclick = function () { acerca(1.3, lienzo.clientWidth / 2, lienzo.clientHeight / 2, true); };
  $('menos').onclick = function () { acerca(1 / 1.3, lienzo.clientWidth / 2, lienzo.clientHeight / 2, true); };
  $('ver').onclick = function () { ajusta(.25, true); };

  /* ---------- dibujo ---------- */
  var PX = 164, PY = 124, PI = 142, N = [], L = [];
  function limpia() { N = []; L = []; nodos.innerHTML = ''; lineas.innerHTML = ''; }
  function nodo(i, x, y, o) {
    o = o || {}; var b = document.createElement('button'), t = I[i]; b.type = 'button'; b.className = 'nodo r' + (t.r || 0) + (t.si ? ' si' : '') + (o.centro ? ' centro' : ''); b.style.left = x + 'px'; b.style.top = y + 'px'; b.dataset.i = i;
    b.innerHTML = '<span class="ran">' + ic(i) + (o.n > 1 ? '<span class="n">' + o.n + '</span>' : '') + '</span><span class="nom">' + esc(o.nom || t.n) + '</span>' + (o.de ? '<span class="de">' + esc(o.de) + '</span>' : '');
    b.onclick = function () { ir(estado.rama && !estado.item ? { rama: estado.rama, sel: i } : { item: estado.item, sel: i }); };
    b.onfocus = function () { if (b.matches(':focus-visible')) centra(x, y + 32, true); };
    nodos.appendChild(b); N.push({ i: i, el: b, x: x, y: y }); return N.length - 1;
  }
  function letrero(t, s, x, y, med, tipo) { var d = document.createElement('div'); d.className = 'letrero' + (med ? ' med' : '') + (tipo ? ' t-' + tipo : ''); d.style.left = x + 'px'; d.style.top = y + 'px'; d.innerHTML = esc(t) + (s ? '<small>' + esc(s) + '</small>' : ''); nodos.appendChild(d); }
  function linea(x1, y1, x2, y2, a, b, otra, pr) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), m = (x1 + x2) / 2; p.setAttribute('d', 'M' + x1 + ' ' + y1 + 'H' + m + 'V' + y2 + 'H' + x2); if (otra) p.classList.add('otra'); if (pr) p.classList.add('prox'); lineas.appendChild(p); L.push({ el: p, a: a, b: b }); }

  /* ---------- vista de una rama: de lo básico a lo mejorado ---------- */
  function verRama(r) {
    limpia(); var S = [], en = {};
    I.forEach(function (o, i) { if (o.b === r && rep(i) === i) { en[i] = S.length; S.push(i); } });
    var padre = {}, otros = [], hijos = {};
    function sube(a, b) { while (a != null) { if (a === b) return true; a = padre[a]; } return false; }
    S.forEach(function (i) {
      (I[i].v || []).filter(function (v) { return v.g; }).forEach(function (v) { cuenta(v).forEach(function (c) {
        var q = rep(c[0]); if (en[q] == null || q === i || I[i].si) return;
        if (padre[i] == null) { if (!sube(q, i)) { padre[i] = q; (hijos[q] = hijos[q] || []).push(i); } } else if (padre[i] !== q && !otros.some(function (z) { return z[0] === q && z[1] === i; })) otros.push([q, i]);
      }); });
    });
    var peso = function (i) { return (I[i].r || 0) * 1000 + ((I[i].s || {})['Daño'] || (I[i].s || {}).Armadura || 0); };
    var raices = S.filter(function (i) { return padre[i] == null; }), con = raices.filter(function (i) { return hijos[i]; }), solos = raices.filter(function (i) { return !hijos[i]; }).sort(function (a, b) { return peso(a) - peso(b) || I[a].n.localeCompare(I[b].n); });
    function mide(i) { var h = (hijos[i] || []).map(mide); return { i: i, h: h, alto: Math.max(1, h.reduce(function (s, x) { return s + x.alto; }, 0)), ancho: 1 + h.reduce(function (s, x) { return Math.max(s, x.ancho); }, 0) }; }
    var A = con.map(mide).sort(function (a, b) { return b.ancho * 10 + b.alto - a.ancho * 10 - a.alto; }), max = Math.max(5, Math.min(9, Math.ceil(Math.sqrt(S.length * 1.7)))), pos = {}, y0 = 0, estrecho = lienzo.clientWidth < 600;
    if (estrecho) max = 4;
    A.forEach(function (a) { max = Math.max(max, a.ancho); });
    if (A.length) { letrero(r === 'materiales' || r === 'comida' ? 'Se convierten en otros' : 'Ya se mejoran', 'De izquierda a derecha: cada una sirve para hacer la siguiente.', 0, 0, false, 'si'); y0 = 76; }
    var x = 0, alto = 0;
    function pon(a, cx, cy) { var yy = cy, h = a.h.map(function (b) { var q = pon(b, cx + 1, yy); yy += b.alto; return q; }), y = h.length ? (h[0] + h[h.length - 1]) / 2 : cy; pos[a.i] = [cx * PX + 62, y0 + y * PY]; return y; }
    A.forEach(function (a) { if (x && x + a.ancho > max) { y0 += alto * PY + 16; x = 0; alto = 0; } pon(a, x, 0); x += a.ancho; alto = Math.max(alto, a.alto); });
    if (A.length) y0 += alto * PY + 30;
    // lo suelto, separado por para qué sirve
    var ARMA = ['espadas', 'dagas', 'hachas', 'guadanas', 'lanzas', 'mazos', 'arcos', 'baculos', 'escudos'].indexOf(r) >= 0, EQUIPO = ARMA || r === 'armaduras' || r === 'herramientas', de = {};
    function piezas(i) { return I[i].j ? sets[I[i].j].filter(function (x) { return x != null; }) : [i]; }
    function cuantos(i) { var v = {}; piezas(i).forEach(function (x) { usos[x].forEach(function (u) { if (sets[I[i].j] == null || sets[I[i].j].indexOf(u) < 0) v[rep(u)] = 1; }); }); return Object.keys(v); }
    var sirven = [], pares = [], nuevos = [], altos = [], nada = [], lejos = [];
    solos.forEach(function (i) {
      var o = I[i], cu = cuantos(i), n = cu.length, e = prox[i].filter(function (u) { return I[u].b === r; })[0];
      if (o.si) { if (!lejos.some(function (l) { return l[1] === i; }) && !(o.im != null && en[o.im] != null)) nuevos.push(i); }
      else if (e != null) { pares.push([i, e]); if (n) de[i] = 'También sirve para ' + n; }
      else if (n || o.u) { sirven.push(i); de[i] = o.u || (n === 1 ? 'Para: ' + nombreSet(+cu[0]) : 'Sirve para ' + n + ' cosas'); }
      else if (o.r === 6) altos.push(i); else nada.push(i);
    });
    A.forEach(function (a) { (function baja(n) { prox[n.i].forEach(function (u) { if (I[u].b === r) { pares.push([n.i, u]); } }); n.h.forEach(baja); })(a); });
    var secs = 0;
    function seccion(t, s, tipo, L, cada, coloca) {
      if (!L.length) return; if (y0) { var d = document.createElement('div'); d.className = 'corte'; d.style.cssText = 'top:' + (y0 - 14) + 'px;width:' + max * PX + 'px'; nodos.appendChild(d); y0 += 14; }
      letrero(t + ' (' + L.length + ')', s, 0, y0, false, tipo); y0 += 76; var f = Math.max(1, Math.floor(max / cada)); L.forEach(function (x, n) { coloca(x, n % f * cada * PX + 62, y0 + Math.floor(n / f) * (PY + 14)); }); y0 += Math.ceil(L.length / f) * (PY + 14) + 20; secs++;
    }
    function uno(i, px, py) { pos[i] = [px, py]; }
    seccion('Sirven para hacer otra cosa', 'Toca una para ver en qué se usa. ¡No las tires!', 'si', sirven, 1, uno);
    seccion('Se van a mejorar en El Silencio', 'Próximamente: la nueva dimensión todavía no está abierta.', 'pr', pares, 2, function (p, px, py) { if (!pos[p[0]]) pos[p[0]] = [px, py]; pos[p[1]] = [px + PX, py]; lejos.push(p); });
    seccion(ARMA || r === 'amuletos' ? 'Nuevos de El Silencio' : 'De El Silencio', 'Próximamente: la nueva dimensión todavía no está abierta.', 'pr', nuevos, 1, uno);
    seccion('Ya son lo más alto', 'No necesitan mejora.', 'al', altos, 1, uno);
    if (EQUIPO) seccion('Todavía sin mejora', ARMA ? 'Por ahora no sirven para hacer otra cosa. Próximamente subirán con el Temple Mudo.' : 'Por ahora no sirven para hacer otra cosa.', 'no', nada, 1, uno);
    else if (r === 'materiales') seccion('Todavía sin receta', 'Por ahora no se usan para hacer nada.', 'no', nada, 1, uno);
    else seccion(r === 'comida' ? 'Para comer' : 'Se usan directo', 'No son ingrediente de otra cosa.', 'no', nada, 1, uno);
    var id = {}; S.forEach(function (i) { id[i] = nodo(i, pos[i][0], pos[i][1], { nom: nombreSet(i), de: de[i] }); });
    lejos.forEach(function (o) { var p = pos[o[0]], q = pos[o[1]]; if (p[1] === q[1]) linea(p[0] + 32, p[1] + 32, q[0] - 32, q[1] + 32, id[o[0]], id[o[1]], false, true); });
    S.forEach(function (i) { if (padre[i] != null) { var p = pos[padre[i]], q = pos[i]; linea(p[0] + 32, p[1] + 32, q[0] - 32, q[1] + 32, id[padre[i]], id[i]); } });
    otros.forEach(function (o) { var p = pos[o[0]], q = pos[o[1]]; if (q[0] > p[0]) linea(p[0] + 32, p[1] + 40, q[0] - 32, q[1] + 40, id[o[0]], id[o[1]], true); });
    caja = { w: max * PX, h: y0 }; $('titulo').innerHTML = ''; $('ayuda').textContent = 'Arrastra para moverte. Toca un objeto para ver qué es y cómo se hace.';
  }

  /* ---------- vista de un objeto: ingredientes a la izquierda, en qué se convierte a la derecha ---------- */
  var abiertos = {};
  function verItem(i) {
    limpia(); var fila = 0, prof = 0, hondo = 2;
    function arma(j, n, ruta, d) {
      var v = receta(j), k = ruta + '>' + j, puede = v && ('>' + ruta + '>').indexOf('>' + j + '>') < 0 && I[j].k.indexOf('minecraft:') !== 0, si = puede && (abiertos[k] == null ? d < hondo : abiertos[k]);
      prof = Math.max(prof, d); var h = si ? cuenta(v).map(function (c) { return arma(c[0], c[1], k, d + 1); }) : [];
      var y = h.length ? (h[0].y + h[h.length - 1].y) / 2 : fila++; return { i: j, n: n, d: d, y: y, h: h, k: k, puede: puede && d > 0, si: si };
    }
    var a = arma(i, 1, '', 0); if (fila > 9 && !Object.keys(abiertos).some(function (k) { return k.indexOf('>' + i + '>') === 0; })) { hondo = 1; abiertos['h' + i] = 1; } if (abiertos['h' + i]) { hondo = 1; fila = prof = 0; a = arma(i, 1, '', 0); }
    var U = usos[i].concat(prox[i]).sort(function (p, q) { return (I[p].si || 0) - (I[q].si || 0) || (I[q].r || 0) - (I[p].r || 0) || (I[q].b ? 1 : 0) - (I[p].b ? 1 : 0); }), tope = Math.max(6, fila), todos = abiertos['u' + i], u = todos ? U : U.slice(0, U.length > tope ? tope : U.length), alto = Math.max(fila, u.length, 1), cols = Math.ceil(u.length / 12) || 0;
    alto = Math.max(fila, Math.min(u.length, 12), 1); var cx = prof * 184 + 62, oy = (alto - fila) / 2, y0 = 74;
    function pinta1(q, pid, px, py) {
      var x = q.d ? cx - q.d * 184 : cx, y = y0 + (q.y + oy) * PI, id = nodo(q.i, x, y, { n: q.n, centro: !q.d, de: q.d ? (q.si ? '' : origen(q.i)) : '' });
      if (q.d) linea(x + 32, y + 32, px - (q.d === 1 ? 44 : 32), py + 32, id, pid);
      if (q.puede) { var b = document.createElement('button'); b.type = 'button'; b.className = 'abre'; b.style.left = x - 46 + 'px'; b.style.top = y + 32 + 'px'; b.textContent = q.si ? '−' : '+'; b.setAttribute('aria-label', (q.si ? 'Cerrar' : 'Abrir') + ' los ingredientes de ' + I[q.i].n); b.onclick = function () { abiertos[q.k] = !q.si; var c = [V.x + cx * V.z, V.y]; var ay = a0y * V.z + V.y; verItem(i); V.x = c[0] - cxAct * V.z; V.y = ay - a0y * V.z; pinta(); marca(estado.sel); }; nodos.appendChild(b); }
      q.h.forEach(function (h) { pinta1(h, id, x, y); }); return id;
    }
    a0y = y0 + (a.y + oy) * PI; cxAct = cx; var c0 = pinta1(a), rc = receta(i), sube = (alto - Math.min(u.length, 12)) / 2;
    letrero(rc ? 'Se hace con' : 'De dónde sale', rc ? 'En: ' + rc.l : origen(i), prof ? cx - 184 : cx, 0, true);
    if (u.length) letrero('Sirve para hacer', '', cx + 230 + (cols - 1) * PX / 2, 0, true);
    u.forEach(function (j, n) { var col = Math.floor(n / 12), x = cx + 230 + col * PX, y = y0 + (n % 12 + sube) * PI, id = nodo(j, x, y, { de: I[j].si && !I[i].si ? 'Próximamente' : receta(j) ? receta(j).l.replace(/ \(.*/, '') : '' }); if (!col) linea(cx + 44, a0y + 32, x - 32, y + 32, c0, id); });
    if (U.length > u.length) { var m = document.createElement('button'); m.type = 'button'; m.className = 'masusos'; m.style.cssText = 'position:absolute;width:160px;left:' + (cx + 150) + 'px;top:' + (y0 + (u.length + sube) * PI) + 'px'; m.textContent = 'Ver los ' + U.length; m.onclick = function () { abiertos['u' + i] = true; verItem(i); marca(estado.sel); }; nodos.appendChild(m); }
    caja = { w: cx + 62 + (u.length ? 230 + (cols - 1) * PX : 0), h: y0 + alto * PI + (U.length > u.length ? 50 : 0) };
    var r = estado.rama || I[i].b, nr = (D.ramas.find(function (q) { return q[0] === r; }) || [])[1];
    $('titulo').innerHTML = nr ? '<button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>' + esc(nr) + '</button>' : ''; if (nr) $('titulo').firstChild.onclick = function () { ir({ rama: r, sel: i }); };
    $('ayuda').textContent = 'Con + abres los ingredientes de cada material.';
  }
  var a0y = 0, cxAct = 0;
  function marca(i) {
    var R = i == null ? null : estado.item ? i : rep(i);
    N.forEach(function (n) { n.el.classList.toggle('on', n.i === R); });
    var on = {}; if (R != null) { var q = N.map(function (n, k) { return n.i === R ? k : -1; }).filter(function (k) { return k >= 0; }); (function atras(l) { l.forEach(function (k) { L.forEach(function (x, m) { if (x.b === k && !on[m]) { on[m] = 1; atras([x.a]); } }); }); })(q); }
    L.forEach(function (l, m) { l.el.classList.toggle('on', !!on[m]); });
  }

  /* ---------- ficha ---------- */
  function fila(i, s, n) { return '<button type="button" class="fila" data-i="' + i + '">' + ic(i) + '<span>' + esc(I[i].n) + (s ? '<small>' + esc(s) + '</small>' : '') + '</span>' + (n > 1 ? '<em>×' + n + '</em>' : '') + '</button>'; }
  function verVia(v) {
    var h = '<div class="via">';
    if (v.g && (v.t === 'C' || v.t === 'E')) {
      h += '<b class="lu">' + esc(v.l) + '</b>'; var L = cuenta(v), c = v.t === 'C' ? (v.g.length === 25 ? 5 : 3) : 0;
      if (c && !(L.length === 1 && L[0][1] === 1)) h += '<div class="rej c' + c + '">' + v.g.map(function (q) { return q ? '<button type="button" class="cel" data-i="' + q[0] + '" title="' + esc(I[q[0]].n) + '" aria-label="' + esc(I[q[0]].n) + '">' + ic(q[0]) + (q[1] > 1 ? '<i>' + q[1] + '</i>' : '') + '</button>' : '<span class="cel"></span>'; }).join('') + '</div>';
      h += '<div class="lista">' + L.map(function (q) { return fila(q[0], (v.g.find(function (z) { return z && z[0] === q[0]; }) || [])[2] ? 'o uno parecido' : '', q[1]); }).join('') + '</div>';
      if (v.m) h += '<p>Cuesta $' + num(v.m) + ' del juego.</p>'; if (v.n) h += '<p>Da ' + v.n + '.</p>';
    } else if (v.t === 'J' || v.t === 'M') h += '<b>' + (v.t === 'J' ? 'Jefe: ' : 'Lo suelta: ') + esc(v.l) + '</b><p>Probabilidad: ' + num(Math.round(v.p * 1000) / 10) + '%' + (v.q && v.q !== '1' ? ' · Cantidad: ' + esc(v.q) : '') + '</p>';
    else if (v.t === 'X' || v.t === 'E') h += '<b>' + esc(v.l) + '</b>';
    else h += '<b>Se compra en ' + esc(v.l) + '</b><p>Precio: $' + num(v.m || 0) + ' del juego' + (v.n ? ' por ' + v.n : '') + '</p>';
    if (v.x) h += '<p>' + esc(v.x) + '.</p>';
    return h + '</div>';
  }
  function verFicha(i) {
    if (i == null) { ficha.hidden = true; return; } if (window.LISTA) LISTA.cierra(); ficha.dataset.i = i;
    var o = I[i], h = '<div class="cab"><span class="ran r' + (o.r || 0) + '">' + ic(i) + '</span><div><h2>' + esc(o.n) + '</h2>' + (o.r ? '<div class="rar" style="color:var(--r' + o.r + ')">' + RAR[o.r] + '</div>' : '') + (o.pr ? '<span class="pron">Llega pronto</span>' : '') + (o.si ? '<span class="pron sil">Próximamente en El Silencio</span>' : '') + '</div><button type="button" class="cerrar" aria-label="Cerrar">×</button></div>';
    var S = o.j && sets[o.j]; if (S && S.filter(function (x) { return x != null; }).length > 1) h += '<div class="piezas">' + S.map(function (x, z) { return x == null ? '' : '<button type="button" data-p="' + x + '" aria-pressed="' + (x === i) + '">' + ic(x) + PZ[z] + '</button>'; }).join('') + '</div>';
    if (estado.item !== i) h += '<button type="button" class="arbol">Ver todo su árbol</button>'; h += LISTA.botones(i);
    if (o.s) h += '<dl class="stats">' + Object.keys(o.s).map(function (k) { return '<div><dt>' + k + '</dt><dd>' + num(o.s[k]) + '</dd></div>'; }).join('') + '</dl>';
    if (o.si) h += '<p class="aviso">Todavía no está en el server. ' + (o.im != null ? 'La imagen es la sombra del arma de la que sale, y sus' : 'Sus') + ' datos pueden cambiar.</p>';
    if (o.d) h += '<p class="lore">' + o.d.map(esc).join('<br>') + '</p>';
    if (o.e || o.p) {
      h += '<h3>Encantamientos</h3>' + (o.e ? '<ul class="enc">' + o.e.map(function (e) { return '<li>' + esc(D.ench[e[0]]) + ' ' + (['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][e[1]] || e[1]) + '</li>'; }).join('') + '</ul>' : '<p>No trae ninguno de fábrica.</p>');
      if (o.p && o.p.length) h += '<details><summary>Los que le puedes poner (' + o.p.length + ')</summary><ul class="enc puede">' + o.p.map(function (e) { return '<li>' + esc(D.ench[e]) + '</li>'; }).join('') + '</ul></details>';
    }
    var van = o.k.indexOf('minecraft:') === 0; h += '<h3>Cómo se consigue</h3>';
    if (o.v) h += o.v.slice(0, 2).map(verVia).join('') + (o.v.length > 2 ? '<details><summary>Otras ' + (o.v.length - 2) + ' formas</summary>' + o.v.slice(2).map(verVia).join('') + '</details>' : ''); else h += '<p>' + (van ? 'Es un objeto normal de Minecraft.' : 'Se consigue jugando.') + '</p>';
    var U = usos[i].slice().sort(function (p, q) { return (I[q].r || 0) - (I[p].r || 0); }); h += '<h3>Para qué sirve</h3>';
    function l2(U) { return '<div class="lista sola">' + U.map(function (j) { var v = I[j].v.find(function (z) { return z.w === i || (z.g || []).some(function (c) { return c && c[0] === i; }); }); return fila(j, v.l); }).join('') + '</div>'; }
    if (o.u) h += '<p>' + esc(o.u) + '.</p>'; if (U.length) h += l2(U);
    if (!U.length && !o.u) h += '<p>' + (o.r === 6 && !prox[i].length ? 'Es de lo más alto: ya no necesita mejora.' : o.si ? 'Para usarla tú: es el final de su mejora.' : prox[i].length ? 'Por ahora no se usa para hacer otra cosa, pero se va a mejorar:' : o.te ? 'Por ahora no se usa para hacer otra cosa.' : o.s ? 'Es para usarla tú: no sirve para hacer otra cosa.' : 'No se usa en ninguna receta.') + '</p>';
    if (prox[i].length) h += '<h3>Próximamente en El Silencio</h3>' + l2(prox[i]);
    if (o.te) h += '<h3>Próximamente: Temple Mudo</h3><p>El Herrero Sordo le va a dar +15% de daño, +25% de durabilidad y un poder: ' + esc(o.te[0]) + '.</p>' + '<div class="via"><b class="lu">' + esc(D.temple.l) + '</b><div class="lista">' + D.temple.g.concat([[o.te[1], 4]]).map(function (q) { return fila(q[0], '', q[1]); }).join('') + '</div><p>Cuesta $' + num(D.temple.m) + ' del juego.</p></div>';
    ficha.innerHTML = h; ficha.hidden = false; ficha.scrollTop = 0;
  }
  ficha.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.className === 'cerrar') ir(estado.item != null ? { item: estado.item, rama: estado.rama } : { rama: estado.rama });
    else if (b.className === 'arbol') ir({ item: estado.sel, sel: matchMedia('(max-width:760px)').matches ? null : estado.sel });
    else if (b.dataset.p) ir(estado.item != null ? { item: +b.dataset.p, sel: +b.dataset.p } : { rama: estado.rama, sel: +b.dataset.p });
    else if (b.dataset.i) ir({ item: +b.dataset.i, sel: +b.dataset.i });
  });

  /* ---------- navegación (con el botón de atrás del navegador) ---------- */
  var estado = {};
  function ir(e) { var h = e.item != null ? '#objeto=' + encodeURIComponent(I[e.item].k) + (e.sel != null && e.sel !== e.item ? '&ver=' + encodeURIComponent(I[e.sel].k) : e.sel == null ? '&ver=no' : '') : '#rama=' + e.rama + (e.sel != null ? '&ver=' + encodeURIComponent(I[e.sel].k) : ''); if (h === location.hash) lee(); else location.hash = h; }
  function lee() {
    var q = new URLSearchParams(location.hash.slice(1)), it = clave[q.get('objeto')], r = q.get('rama'), s = clave[q.get('ver')], a = estado;
    if (it != null) estado = { item: it, rama: I[it].b, sel: q.get('ver') === 'no' ? null : s != null ? s : it }; else estado = { rama: D.ramas.some(function (x) { return x[0] === r; }) ? r : 'espadas', item: null, sel: s };
    var nuevo = a.item !== estado.item || (estado.item == null && a.rama !== estado.rama); if (a.item === undefined) nuevo = true;
    var ab = ficha.hidden, x0 = lienzo.clientWidth; verFicha(estado.sel);
    if (nuevo) { if (estado.item != null) { verItem(estado.item); ajusta(.55); if (caja.w * V.z > lienzo.clientWidth || caja.h * V.z > lienzo.clientHeight) centra(cxAct, a0y + 32); } else { verRama(estado.rama); ajusta(lienzo.clientWidth < 600 ? .5 : .62); } }
    marca(estado.sel);
    if (estado.sel != null) { var n = N.find(function (n) { return n.i === (estado.item != null ? estado.sel : rep(estado.sel)); }); if (n && !(estado.item != null && nuevo && matchMedia('(min-width:761px)').matches)) { var sx = V.x + n.x * V.z, sy = V.y + n.y * V.z, tel = matchMedia('(max-width:760px)').matches; if (tel || sx < 80 || sx > lienzo.clientWidth - 80 || sy < 40 || sy > lienzo.clientHeight - 130) centra(n.x, n.y + 32, !nuevo); } }
    Array.prototype.forEach.call($('ramas').children, function (b) { var on = b.dataset.r === estado.rama; b.setAttribute('aria-current', on); if (on && b.scrollIntoView && nuevo) $('ramas').scrollTo({ left: b.offsetLeft - 60 }); });
    document.title = (estado.item != null ? I[estado.item].n : (D.ramas.find(function (x) { return x[0] === estado.rama; }) || ['', ''])[1]) + ' · Árbol de crafteos';
  }
  window.ARBOL = { ic: ic, esc: esc, num: num, origen: origen, cuenta: cuenta, sets: sets, ir: function (i) { ir({ item: i, sel: i }); } };
  addEventListener('hashchange', lee);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ficha.hidden && $('res').hidden) ficha.querySelector('.cerrar').click(); });

  /* ---------- ramas y buscador ---------- */
  $('ramas').innerHTML = D.ramas.map(function (r) {
    var l = I.map(function (o, i) { return i; }).filter(function (i) { return I[i].b === r[0] && rep(i) === i && !I[i].si; }), m = l.reduce(function (a, b) { return (I[b].r || 0) > (I[a].r || 0) ? b : a; }, l[0]);
    return '<button type="button" data-r="' + r[0] + '" title="' + esc(r[1]) + '">' + ic(m).replace('class="ic" style="', 'class="ic" style="--s:32px;') + '<span>' + esc(r[1]) + '</span><small>' + l.length + '</small></button>';
  }).join('');
  $('ramas').onclick = function (e) { var b = e.target.closest('button'); if (b) ir({ rama: b.dataset.r }); };
  var q = $('q'), res = $('res'), sel = 0, IDX = I.map(function (o, i) { return [i, norm(o.n)]; }), nomR = {}; D.ramas.forEach(function (r) { nomR[r[0]] = r[1]; });
  function busca() {
    var t = norm(q.value.trim()).split(/\s+/).filter(Boolean); if (!t.length) { res.hidden = true; return; }
    var l = IDX.filter(function (x) { return t.every(function (p) { return x[1].indexOf(p) >= 0; }); }).sort(function (a, b) { return (I[b[0]].b ? 1 : 0) - (I[a[0]].b ? 1 : 0) || (b[1].indexOf(t[0]) === 0) - (a[1].indexOf(t[0]) === 0) || a[1].length - b[1].length; }).slice(0, 30); sel = 0;
    res.innerHTML = l.length ? l.map(function (x, n) { return '<button type="button" data-i="' + x[0] + '"' + (n ? '' : ' class="on"') + '>' + ic(x[0]).replace('style="', 'style="--s:36px;') + '<span>' + esc(I[x[0]].n) + '<small>' + esc((nomR[I[x[0]].b] || 'Minecraft normal') + (I[x[0]].si ? ' · Próximamente' : '')) + '</small></span></button>'; }).join('') : '<p>No encontré nada con ese nombre.</p>'; res.hidden = false;
  }
  function elige(i) { res.hidden = true; q.value = ''; q.blur(); ir({ item: i, sel: i }); }
  q.addEventListener('input', busca); q.addEventListener('focus', busca);
  q.addEventListener('keydown', function (e) {
    var b = res.querySelectorAll('button'); if (e.key === 'Escape') { res.hidden = true; q.blur(); e.stopPropagation(); } if (!b.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); b[sel].classList.remove('on'); sel = (sel + (e.key === 'ArrowDown' ? 1 : b.length - 1)) % b.length; b[sel].classList.add('on'); b[sel].scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter') { e.preventDefault(); elige(+b[sel].dataset.i); }
  });
  res.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) elige(+b.dataset.i); });
  addEventListener('pointerdown', function (e) { if (!e.target.closest('.busca')) res.hidden = true; });
  var ancho = innerWidth; addEventListener('resize', function () { if (Math.abs(innerWidth - ancho) > 60) { ancho = innerWidth; estado = {}; lee(); } });
  document.addEventListener('DOMContentLoaded', lee);
})();
