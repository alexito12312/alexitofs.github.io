/* Wiki de Valdrena: un buscador para todo y una hoja por jefe, criatura, zona u objeto. Datos: wiki-datos.js y crafteos-datos.js */
(function () {
  var W = window.WIKI, C = window.CRAFTEOS, I = C.items, $ = function (s) { return document.querySelector(s); }, vista = $('#vista'), hoja = $('#hoja'), cont = $('#hojaC'), q = $('#q'), res = $('#res');
  var RA = ['', 'Común', 'Poco común', 'Raro', 'Épico', 'Legendario', 'Superior'], ZN = {}, SE = {}, CL = {}, POR = {}, rama = {};
  var TI = [['zona', 'Viven en su zona', 'vuelven solos'], ['altar', 'Los invocas tú', 'con /bosses'], ['horario', 'Salen a su hora', 'en la arena de /pueblo'], ['mazmorra', 'Mazmorras y guaridas', ''], ['suelto', 'Andan sueltos', ''], ['mision', 'Misiones y rituales', '']];
  var base = I.length; W.extra.forEach(function (x) { I.push(x); }); C.ramas.push(['mascotas', 'Mascotas']);
  W.zonas.forEach(function (z) { ZN[z.id] = z; }); C.ramas.forEach(function (r) { rama[r[0]] = r[1]; });
  var llano = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var corto = function (s) { return llano(s).split(',')[0].replace(/[^a-z0-9ñ ]/g, '').trim(); };
  W.seres.forEach(function (s) { SE[s.id] = s; POR[(s.j ? 'J' : 'M') + corto(s.n)] = s; });
  I.forEach(function (o, i) { CL[o.k] = i; });
  var OB = I.map(function (o, i) { return i; }).filter(function (i) { return !/^(minecraft|modelo|silencio):/.test(I[i].k) && !I[i].si; });
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = function (n) { return typeof n === 'number' ? n.toLocaleString('es-MX') : n; }, pct = function (p) { return p >= 1 ? 'Seguro' : num(Math.round(p * 1000) / 10) + '%'; };
  /* dibujos hechos con el paquete de texturas vigente del server (E:/ServidorMC/_wiki/dibuja.py) */
  var slug = function (k) { return k.toLowerCase().normalize('NFD').replace(/[^\x00-\x7f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var dib = function (k, t) { return '<img class="ip" src="wiki-media/obj/' + slug(k) + '.webp" alt="" width="' + (t || 48) + '" height="' + (t || 48) + '" decoding="async"' + (t === 128 ? ' loading="lazy"' : '') + '>'; };
  var ic = function (i, t) { return I[i].si || /^silencio:/.test(I[i].k) ? '<span class="ic" style="--x:' + i % 28 + ';--y:' + Math.floor(i / 28) + '" aria-hidden="true"></span>' : dib(I[i].k, t); };
  /* tarjetas 3D: c = color (r1..r6 por rareza, z-<zona> para seres) */
  var mini = function (c, h, art, n, p) { var d = '<span class="mc-c"><i class="mc-f"></i>' + art + '<b>' + esc(n) + '</b><small>' + p + '</small></span>'; return '<li class="mc ' + c + '">' + (h ? '<a href="' + h + '" data-tc>' + d + '</a>' : '<div data-tc>' + d + '</div>') + '</li>'; };
  var ficha = function (c, n, art, a, b, d, st, pie) { return '<div class="ct ' + c + '" data-tc><div class="ct-c"><h2 id="hojaT">' + esc(n) + '</h2><div class="ct-a"><i></i>' + art + '</div><p class="ct-r"><span>' + a + '</span><span>' + b + '</span></p>' + (d ? '<p class="ct-d">' + d + '</p>' : '') + (st && st.length ? '<dl>' + st.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>' : '') + '<i class="ct-b"></i></div></div>' + (pie || ''); };
  var frase = function (L) { return L.reduce(function (t, x) { return t + (t ? (/^[a-zñáéíóú(]/.test(x) || /^\d/.test(x) && / (hasta|de|a|por|cada|en|y|con|durante)$/.test(t) ? ' ' : '<br>') : '') + esc(x); }, '').replace(/([+-]?\d+(?:[.,]\d+)?%?)/g, '<em>$1</em>'); };
  var ligaS = function (s) { return '#' + (s.j ? 'jefe=' : 'criatura=') + s.id; }, ligaO = function (i) { return '#objeto=' + encodeURIComponent(I[i].k); };
  var img = function (s, c) { return s.im ? '<img src="wiki-media/' + s.im + '.webp" alt="" loading="lazy"' + (c || '') + '>' : ''; };
  var vida = function (s) { return !s.v ? 'Pelea especial' : num(s.v) + ' de vida'; };
  var rico = function (t) { return esc(t).replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (m, a, b) { return '<a class="li" href="' + (/\.html/.test(b) ? b : '#' + b) + '">' + a + '</a>'; }).replace(/(^|[\s(])(\/[a-z]+(?: (?:novato|mazmorras|rituales|casino|nether|grieta|cohete))?)(?=[\s.,)]|$)/g, '$1<code>$2</code>'); };
  var tarj = function (s) { return mini('z-' + s.z + (s.j ? ' jf' : ''), ligaS(s), img(s), s.n, vida(s)); };
  var fila = function (s) { return '<li><a href="' + ligaS(s) + '">' + esc(s.n) + '<small>' + vida(s) + '</small></a></li>'; };
  function semana() { var a = W.rot.ini.split('-'), hoy = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Mexico_City' })), d = Math.floor((Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - Date.UTC(a[0], a[1] - 1, a[2])) / 6048e5), n = W.rot.orden.length; return ((d % n) + n) % n; }
  function grupos(L) { var c = L.filter(function (s) { return s.im; }), n = L.filter(function (s) { return !s.im; }); return (c.length ? '<ul class="wk-g">' + c.map(tarj).join('') + '</ul>' : '') + (n.length ? '<ul class="wk-l">' + n.map(fila).join('') + '</ul>' : ''); }
  var porVida = function (a, b) { return (a.v || 0) - (b.v || 0); };

  /* ---------- vistas ---------- */
  var F = { jefes: '', rama: '', rar: 0, max: 60, guia: 'nuevo' }, actual = '';
  var V = {
    guia: function () {
      var g = W.guia.find(function (x) { return x.id === F.guia; }), m = W.rot.orden[semana()];
      return '<h2>¿Qué tienes ya?</h2><p>Elige en qué punto vas y te digo qué te conviene hacer.</p><div class="wk-e"><div role="tablist" aria-label="En qué punto vas">' + W.guia.map(function (x) { return '<button type="button" role="tab" id="t-' + x.id + '" aria-controls="paso" aria-selected="' + (x === g) + '" tabindex="' + (x === g ? 0 : -1) + '" data-g="' + x.id + '">' + esc(x.b) + '</button>'; }).join('') + '</div><div class="panel" role="tabpanel" id="paso" aria-labelledby="t-' + g.id + '"><h3>' + esc(g.t) + '</h3><ol>' + g.p.map(function (p) { return '<li><b>' + esc(p[0]) + '</b><span>' + rico(p[1]) + '</span></li>'; }).join('') + '</ol></div></div>' +
        '<div class="dos"><div class="panel"><h2>Eventos</h2><p>Hora del server (Ciudad de México).</p><table class="wk-t"><tbody>' + W.horario.map(function (h) { return '<tr><td>' + h[0] + '</td><td>' + (h[3] ? '<a class="li" href="#jefe=' + h[3] + '">' + esc(h[1]) + '</a>' : rico(h[1])) + '</td><td>' + h[2] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="panel"><h2>Mazmorra de la semana</h2><p class="wk-s"><b>' + esc(m[1]) + '</b><br>Su jefe es <a class="li" href="#jefe=' + m[2] + '">' + esc(SE[m[2]].n) + '</a>. Cambia cada lunes.</p><p>Entra con <code>/warp mazmorras</code>. Si mueres ahí no pierdes tus cosas.</p><h2>Reglas de los jefes</h2><ul><li>Para cobrar el premio hazle al menos el 5% del daño.</li><li>Cada jefe te paga una vez cada 2 horas.</li><li>Si vas en solitario casi todos tienen menos vida.</li><li>Cada jefe tiene un truco. Su hoja te da una pista.</li></ul></div></div>';
    },
    jefes: function () {
      var L = W.seres.filter(function (s) { return s.j; });
      return '<h2>Jefes</h2><p>Del más fácil al más duro. Toca uno para ver cómo aparece, qué suelta y una pista para vencerlo.</p><div class="wk-f" role="group" aria-label="Filtrar jefes"><button type="button" data-j="" aria-pressed="' + !F.jefes + '">Todos</button>' + TI.map(function (t) { return '<button type="button" data-j="' + t[0] + '" aria-pressed="' + (F.jefes === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        TI.filter(function (t) { return !F.jefes || F.jefes === t[0]; }).map(function (t) { return '<h3 class="wk-h">' + t[1] + (t[2] ? '<small>' + t[2] + '</small>' : '') + '</h3>' + grupos(L.filter(function (s) { return s.t === t[0]; }).sort(porVida)); }).join('');
    },
    criaturas: function () {
      return '<h2>Criaturas</h2><p>Los enemigos propios de Valdrena, por zona. En el juego los llevas anotados en <code>/bestiario</code>.</p>' + W.zonas.map(function (z) { var L = W.seres.filter(function (s) { return !s.j && s.z === z.id; }).sort(porVida); return L.length ? '<h3 class="wk-h">' + esc(z.n) + '</h3>' + grupos(L) : ''; }).join('');
    },
    zonas: function () {
      return '<h2>Zonas</h2><p>A dónde puedes ir, cómo llegar y qué te espera.</p><div class="wk-z">' + W.zonas.map(function (z) { return '<a href="#zona=' + z.id + '">' + (z.f ? '<img src="' + z.f + '" alt="" loading="lazy">' : '') + '<div><b>' + esc(z.n) + '</b><span>' + esc(z.d) + '</span></div></a>'; }).join('') + '</div><h3 class="wk-h">Los 18 pueblos del spawn</h3><ul class="wk-l">' + W.pueblos.map(function (p) { return '<li><a href="#zona=spawn" title="' + esc(p[1]) + '">' + esc(p[0]) + (p[2][0] ? '<small>/warp ' + p[2][0] + '</small>' : '') + '</a></li>'; }).join('') + '</ul>';
    },
    objetos: function () {
      var L = OB.filter(function (i) { return (!F.rama || I[i].b === F.rama) && (!F.rar || I[i].r === F.rar); }).sort(function (a, b) { return (I[b].r || 0) - (I[a].r || 0) || I[a].n.localeCompare(I[b].n, 'es'); });
      return '<h2>Objetos</h2><p>Todo lo que se puede conseguir. Cada hoja dice de dónde sale.</p><div class="wk-f"><select id="fRama" aria-label="Tipo de objeto"><option value="">Todos los tipos</option>' + C.ramas.map(function (r) { return '<option value="' + r[0] + '"' + (F.rama === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select><select id="fRar" aria-label="Rareza"><option value="0">Todas las rarezas</option>' + RA.slice(1).map(function (r, n) { return '<option value="' + (n + 1) + '"' + (F.rar === n + 1 ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></div>' +
        (L.length ? '<ul class="wk-g wk-o">' + L.slice(0, F.max).map(function (i) { return mini('r' + (I[i].r || 1), ligaO(i), ic(i, 128), I[i].n, RA[I[i].r] || rama[I[i].b] || 'Material'); }).join('') + '</ul>' : '<p>No hay objetos con esos dos filtros. Cambia el tipo o la rareza.</p>') + (L.length > F.max ? '<button type="button" class="jugar wk-m" id="mas">Ver más (' + (L.length - F.max) + ')</button>' : '');
    }
  };
  function pinta(v) { actual = v; vista.innerHTML = V[v](); document.querySelectorAll('.wk-n a').forEach(function (a) { if (a.hash === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }

  /* ---------- hojas ---------- */
  function premio(b) {
    var i = b[3] != null ? CL[b[3]] : null, t = '<em>' + pct(b[1]) + '</em>' + (b[2] && b[2] !== '1' ? ' × ' + b[2] : ''), k = 'n:' + b[0], azar = / al azar$/.test(b[0]);
    return mini(i != null ? 'r' + (I[i].r || 1) : /^Objeto raro/.test(b[0]) ? 'r3' : /pica/i.test(b[0]) || /épico/.test(b[0]) ? 'r4' : /egendari/.test(b[0]) || /^Trofeo|Jefe/.test(b[0]) ? 'r5' : 'r1', i != null ? ligaO(i) : '', i != null ? ic(i, 127) : azar ? '<strong class="mc-q">?</strong>' : dib(k, 127), b[0], t);
  }
  function hojaSer(s) {
    var z = ZN[s.z], st = [['Vida', s.v ? num(s.v) : 'Especial']].concat(s.vs ? [['En solitario', num(s.vs)]] : [], s.eco ? [['Dinero', '$' + num(s.eco)]] : []), zl = '<a class="li" href="#zona=' + z.id + '">' + esc(z.n) + '</a>', B = (s.b || []).slice().sort(function (a, b) { return a[1] - b[1]; });
    return '<div class="wk-a' + (s.im ? '' : ' una') + '">' + (s.im ? '<div>' + ficha('z-' + s.z + ' ser', s.n, img(s), s.j ? 'Jefe' : 'Criatura', esc(z.n), '', st) + '</div>' : '') + '<div>' + (s.im ? '' : '<h2 id="hojaT">' + esc(s.n) + '</h2>') + '<p class="wk-k">' + (s.j ? 'Jefe' : 'Criatura') + ' de ' + zl + '</p><h3>Cómo encontrarlo</h3><p>' + rico(s.c || '') + '</p>' + (s.no ? '<p>' + esc(s.no) + '</p>' : '') +
      (s.im ? '' : '<dl class="wk-x">' + st.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>') + (s.p ? '<p class="wk-s"><b>Pista:</b> ' + esc(s.p) + '</p>' : '') + pieH() + '</div></div>' +
      (B.length ? '<div class="wk-b"><h3>Qué suelta</h3><ul class="wk-g wk-o">' + B.map(premio).join('') + '</ul></div>' : s.j ? '' : '<div class="wk-b"><p>No suelta objetos especiales.</p></div>');
  }
  function hojaZona(z) {
    var L = W.seres.filter(function (s) { return s.z === z.id; }), j = L.filter(function (s) { return s.j; }).sort(porVida), c = L.filter(function (s) { return !s.j; }).sort(porVida);
    return (z.f ? '<img class="wk-foto" src="' + z.f + '" alt="">' : '') + '<div class="wk-a una"><div><h2 id="hojaT">' + esc(z.n) + '</h2><p class="wk-k">Cómo llegar: <code>' + z.ir + '</code></p><p>' + esc(z.d) + '</p></div></div><div class="wk-b"><ul class="wk-w">' + z.l.map(function (l) { return '<li><b>' + esc(l[0]) + '</b><span>' + rico(l[1]) + '</span></li>'; }).join('') + '</ul>' +
      (z.id === 'mazmorras' ? '<h3>El orden</h3><ul class="wk-w">' + W.rot.orden.map(function (m, n) { return '<li><b>' + esc(m[1]) + (n === semana() ? ' (abierta esta semana)' : '') + '</b><span>Jefe: <a class="li" href="#jefe=' + m[2] + '">' + esc(SE[m[2]].n) + '</a></span></li>'; }).join('') + '</ul>' : '') +
      (z.id === 'spawn' ? '<h3>Sus pueblos</h3><ul class="wk-w">' + W.pueblos.map(function (p) { return '<li><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + (p[2].length ? '. ' + p[2].map(function (w) { return '<code>/warp ' + w + '</code>'; }).join(' ') : '') + '</span></li>'; }).join('') + '</ul>' : '') +
      (j.length ? '<h3>Jefes</h3>' + grupos(j) : '') + (c.length ? '<h3>Criaturas</h3>' + grupos(c) : '') + pieH() + '</div>';
  }
  function via(v) {
    var s = v.t === 'J' || v.t === 'M' ? POR[v.t + corto(v.l)] : null, t = { C: 'Se fabrica', E: 'Se mejora o cambia', B: 'Se compra', J: 'Lo suelta un jefe', M: 'Lo suelta una criatura' }[v.t], n = s ? '<a class="li" href="' + ligaS(s) + '">' + esc(s.n) + '</a>' : esc(v.l);
    if (!t) return '<li><b>Dónde está</b><span>' + n + '</span></li>';
    var ing = {}; (v.g || []).forEach(function (g) { if (g) ing[g[0]] = (ing[g[0]] || 0) + g[1]; });
    return '<li><b>' + t + '</b><span>' + n + (v.p ? ' · ' + pct(v.p) : '') + (v.m ? ' · $' + num(v.m) : '') + '</span>' + (Object.keys(ing).length ? '<ul class="wk-i">' + Object.keys(ing).map(function (i) { return '<li>' + ic(+i) + (OB.indexOf(+i) >= 0 ? '<a href="' + ligaO(+i) + '">' + esc(I[i].n) + '</a>' : '<span>' + esc(I[i].n) + '</span>') + '<em>× ' + ing[i] + '</em></li>'; }).join('') + '</ul>' : '') + '</li>';
  }
  var PZ = ['casco|corona|yelmo|capucha', 'pechera|coraza|manto', 'pantalones|grebas', 'botas'], SET = {};
  var deSet = function (k) { for (var n = 0; n < 4; n++) { var m = k.replace(new RegExp('(^|[:_])(' + PZ[n] + ')(?=_|$)'), '$1*'); if (m !== k) return [m, n]; } return null; };
  OB.forEach(function (i) { if (I[i].b !== 'armaduras') return; var d = deSet(I[i].k); if (d) (SET[d[0]] = SET[d[0]] || []).push([d[1], i]); });
  function piezas(i) { var d = I[i].b === 'armaduras' && deSet(I[i].k); return d ? SET[d[0]].sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }) : [i]; }
  function hojaObj(i) {
    var o = I[i], jefes = W.seres.filter(function (s) { return s.b && s.b.some(function (b) { return b[3] === o.k; }) && !(o.v || []).some(function (v) { return POR[v.t + corto(v.l)] === s; }); });
    var P = piezas(i), n = P.indexOf(i), nav = P.length > 1 ? '<div class="ct-p"><a href="' + ligaO(P[(n + P.length - 1) % P.length]) + '" aria-label="Pieza anterior">‹</a><span>Pieza ' + (n + 1) + ' de ' + P.length + '</span><a href="' + ligaO(P[(n + 1) % P.length]) + '" aria-label="Pieza siguiente">›</a></div>' : '';
    return '<div class="wk-a"><div>' + ficha('r' + (o.r || 1), o.n, ic(i, 256), RA[o.r] || 'Material', rama[o.b] || 'Objeto', frase(o.d || []), o.s ? Object.keys(o.s).map(function (k) { return [k, num(o.s[k])]; }) : [], nav) + '</div><div><h3>¿Dónde lo consigo?</h3><ul class="wk-w">' + (o.v || []).map(via).join('') + jefes.map(function (s) { var b = s.b.find(function (b) { return b[3] === o.k; }); return '<li><b>Lo suelta ' + (s.j ? 'un jefe' : 'una criatura') + '</b><span><a class="li" href="' + ligaS(s) + '">' + esc(s.n) + '</a> · ' + pct(b[1]) + '</span></li>'; }).join('') + '</ul>' + pieH(i >= base ? '' : '<a class="jugar" href="crafteos.html#objeto=' + encodeURIComponent(o.k) + '">Ver su árbol de crafteos</a>') + '</div></div>';
  }
  function pieH(x) { return '<div class="wk-u">' + (x || '') + '<button type="button" class="otro" data-copia>Copiar enlace</button></div>'; }

  /* ---------- rutas: #jefes, #jefe=Id, #criatura=Id, #zona=id, #objeto=clave ---------- */
  var foco = null;
  function lee() {
    var h = location.hash.slice(1), p = h.indexOf('='), t = p > 0 ? h.slice(0, p) : h, id = p > 0 ? h.slice(p + 1) : '', html = '', v = null;
    try { id = decodeURIComponent(id); } catch (e) { }
    if ((t === 'jefe' || t === 'criatura') && SE[id]) { html = hojaSer(SE[id]); v = SE[id].j ? 'jefes' : 'criaturas'; }
    else if (t === 'zona' && ZN[id]) { html = hojaZona(ZN[id]); v = 'zonas'; }
    else if (t === 'objeto' && CL[id] != null && OB.indexOf(CL[id]) >= 0) { html = hojaObj(CL[id]); v = 'objetos'; }
    if (html) { if (!actual) pinta(v); cont.innerHTML = html; if (!hoja.open) { foco = document.activeElement; hoja.showModal(); } hoja.scrollTop = 0; document.title = $('#hojaT').textContent + ' · Wiki de Valdrena'; return; }
    if (hoja.open) hoja.close();
    document.title = 'Wiki de Valdrena · Alexito FS'; v = V[t] ? t : 'guia'; if (v !== actual) pinta(v);
    if (foco && foco.isConnected && foco !== document.body) foco.focus({ preventScroll: true }); foco = null;
  }
  hoja.addEventListener('close', function () { if (location.hash.indexOf('=') > 0) location.hash = actual; });
  hoja.addEventListener('click', function (e) {
    if (e.target === hoja || e.target.closest('.x')) return hoja.close();
    var b = e.target.closest('[data-copia]'); if (!b) return;
    var ok = function (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copiar enlace'; }, 1800); };
    navigator.clipboard ? navigator.clipboard.writeText(location.href).then(function () { ok('Copiado'); }, function () { ok('No se pudo copiar'); }) : ok('No se pudo copiar');
  });
  addEventListener('hashchange', function () { var antes = actual; lee(); if (!hoja.open && antes !== actual) { var y = arriba(); if (scrollY > y) scrollTo(0, y); } });
  function arriba() { return vista.getBoundingClientRect().top + scrollY - 150; }
  document.addEventListener('click', function (e) { var a = e.target.closest('.wk-n a,[data-ir]'); if (a && a.hash.indexOf('=') < 0) setTimeout(function () { scrollTo(0, arriba()); }, 30); });

  vista.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.g) { F.guia = b.dataset.g; pinta('guia'); $('#t-' + F.guia).focus({ preventScroll: true }); }
    else if (b.dataset.j != null) { F.jefes = b.dataset.j; pinta('jefes'); vista.querySelector('[data-j="' + F.jefes + '"]').focus({ preventScroll: true }); }
    else if (b.id === 'mas') { var n = F.max; F.max += 120; pinta('objetos'); var a = vista.querySelectorAll('.wk-o a')[n]; if (a) a.focus({ preventScroll: true }); }
  });
  vista.addEventListener('keydown', function (e) { if (e.target.getAttribute('role') !== 'tab') return; var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); var T = W.guia.map(function (g) { return g.id; }); F.guia = T[(T.indexOf(F.guia) + k + T.length) % T.length]; pinta('guia'); $('#t-' + F.guia).focus(); });
  vista.addEventListener('change', function (e) { if (e.target.id === 'fRama') F.rama = e.target.value; else if (e.target.id === 'fRar') F.rar = +e.target.value; else return; F.max = 60; var id = e.target.id; pinta('objetos'); $('#' + id).focus({ preventScroll: true }); });

  /* ---------- buscador único ---------- */
  var IDX = W.seres.map(function (s) { return { n: s.n, l: llano(s.n), t: s.j ? 'Jefe' : 'Criatura', h: ligaS(s), i: s.im ? '<img src="wiki-media/' + s.im + '.webp" alt="">' : '<span></span>', o: s.j ? 0 : 2 }; })
    .concat(W.zonas.map(function (z) { return { n: z.n, l: llano(z.n), t: 'Zona', h: '#zona=' + z.id, i: '<span></span>', o: 1 }; }), W.pueblos.map(function (p) { return { n: p[0], l: llano(p[0]), t: 'Pueblo', h: '#zona=spawn', i: '<span></span>', o: 1 }; }), OB.map(function (i) { return { n: I[i].n, l: llano(I[i].n), t: rama[I[i].b] || 'Objeto', h: ligaO(i), i: ic(i), o: 3 }; }));
  var sel = -1;
  function busca() {
    var t = llano(q.value.trim()), P = t.split(/\s+/); sel = -1; q.removeAttribute('aria-activedescendant');
    if (t.length < 2) { res.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    var L = IDX.filter(function (x) { return P.every(function (p) { return x.l.indexOf(p) >= 0; }); }).sort(function (a, b) { return (b.l.indexOf(t) === 0) - (a.l.indexOf(t) === 0) || a.o - b.o || a.n.length - b.n.length; });
    res.innerHTML = L.length ? L.slice(0, 24).map(function (x, n) { return '<a role="option" id="r' + n + '" aria-selected="false" tabindex="-1" href="' + x.h + '">' + x.i + '<b>' + esc(x.n) + '</b><small>' + esc(x.t) + '</small></a>'; }).join('') + (L.length > 24 ? '<p>Hay ' + (L.length - 24) + ' más. Escribe otra palabra para afinar.</p>' : '') : '<p>No encontré «' + esc(q.value.trim()) + '». Prueba con una sola palabra.</p>';
    res.hidden = false; res.scrollTop = 0; q.setAttribute('aria-expanded', 'true');
  }
  function cierra() { res.hidden = true; q.setAttribute('aria-expanded', 'false'); }
  q.addEventListener('input', busca); q.addEventListener('focus', busca);
  q.addEventListener('keydown', function (e) {
    var A = res.querySelectorAll('a');
    if (e.key === 'Escape') return cierra();
    if (e.key === 'Enter') { var a = A[Math.max(0, sel)]; if (a && !res.hidden) { e.preventDefault(); cierra(); location.hash = a.hash; } return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || !A.length) return;
    e.preventDefault(); if (A[sel]) { A[sel].classList.remove('on'); A[sel].setAttribute('aria-selected', 'false'); }
    sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + A.length) % A.length; A[sel].classList.add('on'); A[sel].setAttribute('aria-selected', 'true'); A[sel].scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', A[sel].id);
  });
  res.addEventListener('click', function (e) { if (e.target.closest('a')) cierra(); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.wk-q')) cierra(); });

  /* ---------- tarjetas 3D: siguen el cursor o el dedo ---------- */
  var tc = null;
  function suelta() { if (tc) { tc.classList.remove('mv'); ['--rx', '--ry', '--px', '--py'].forEach(function (p) { tc.style.removeProperty(p); }); tc = null; } }
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    document.addEventListener('pointermove', function (e) {
      var t = e.target.closest && e.target.closest('[data-tc]'); if (t !== tc) { suelta(); tc = t; } if (!t) return;
      var b = t.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)), g = t.classList.contains('ct') ? 17 : 13;
      t.classList.add('mv'); t.style.setProperty('--ry', ((x - .5) * 2 * g).toFixed(1) + 'deg'); t.style.setProperty('--rx', ((.5 - y) * 2 * g).toFixed(1) + 'deg'); t.style.setProperty('--px', (x * 100).toFixed(0) + '%'); t.style.setProperty('--py', (y * 100).toFixed(0) + '%');
    }, { passive: true });
    ['pointerleave', 'pointercancel'].forEach(function (n) { document.addEventListener(n, suelta); }); document.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') suelta(); });
  }
  /* portada: jefes en tarjetas que pasan sin parar */
  var cinta = $('#ptm');
  if (cinta) {
    var J = W.seres.filter(function (s) { return s.j && s.im && s.v; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 14).map(tarj).join('');
    cinta.innerHTML = '<div><ul>' + J + '</ul><ul aria-hidden="true">' + J.replace(/<a /g, '<a tabindex="-1" ') + '</ul></div>';
  }
  lee();
})();

/* portada: el fondo y los faroles se mueven a distinta velocidad */
(function () {
  var p = document.querySelector('.wk-p'), f = p && p.querySelector('.pt-cap');
  if (!f || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var e = false, x = 0;
  function pinta() { e = false; if (scrollY < p.offsetHeight) f.style.setProperty('--sy', scrollY); f.style.setProperty('--mx', x.toFixed(3)); }
  function pide() { if (!e) { e = true; requestAnimationFrame(pinta); } }
  addEventListener('scroll', pide, { passive: true });
  if (matchMedia('(hover:hover)').matches) p.addEventListener('pointermove', function (ev) { x = ev.clientX / innerWidth * 2 - 1; pide(); });
})();

/* capítulos: cada escena se mueve un poco al bajar, el frente más que el fondo */
(function () {
  var S = [].slice.call(document.querySelectorAll('.pt-s')), e = false, n = document.querySelector('.wk-n'), v = document.getElementById('vista');
  /* las secciones se quedan arriba solo cuando ya estás en las fichas: así no tapan las escenas */
  function pega() { n.classList.toggle('fija', v.getBoundingClientRect().top < innerHeight * .45); }
  addEventListener('scroll', pega, { passive: true }); pega();
  if (!S.length || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  function pinta() { e = false; S.forEach(function (s) { var b = s.getBoundingClientRect(); if (b.bottom < -80 || b.top > innerHeight + 80) return; s.style.setProperty('--d', Math.max(-1, Math.min(1, (b.top + b.height / 2 - innerHeight / 2) / innerHeight)).toFixed(3)); }); }
  function pide() { if (!e) { e = true; requestAnimationFrame(pinta); } }
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); pinta();
})();

/* con un enlace directo a una sección (wiki.html#zonas) se baja hasta ella */
if (/^#[a-z]+$/.test(location.hash)) addEventListener('load', function () {
  var n = document.getElementById('vista');
  if (n && !scrollY) scrollTo(0, n.getBoundingClientRect().top + scrollY - 150);
});
