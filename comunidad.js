/* La comunidad de Funny Studios: mascota, predicciones, cartas, galería, resumen del mes y perfiles.
   Precios, textos y qué está abierto salen de hub.json en el homelab: para cambiarlos no hay que tocar esta página. */
(function () {
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://127.0.0.1:8100' : 'https://docker-a.taile362cc.ts.net:10000', CLAVE = 'fsTienda', M = 'hub-media/';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var num = function (n) { return Number(n || 0).toLocaleString('es-MX'); };
  var pts = function (n) { return num(n) + (n === 1 ? ' punto' : ' puntos'); };
  var RAREZA = { comun: 'Común', raro: 'Raro', epico: 'Épico', legendario: 'Legendario' }, NIVELES = ['comun', 'raro', 'epico', 'legendario'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var VISTAS = [['mascota', 'Mascota', 'mascota'], ['predicciones', 'Predicciones', 'predicciones'], ['cartas', 'Cartas', 'cartas'], ['galeria', 'Galería', 'galeria'], ['mes', 'Tu mes', 'recap'], ['perfil', 'Tu perfil', 'perfiles']];
  var H = null, YO = null, PANEL = null, visto = 0, vista = '', sel = {}, borra = null, ops = {}, comiendo = 0;
  var sesion = null; try { sesion = localStorage.getItem(CLAVE); } catch (e) {}

  function pedir(ruta, datos) {
    var h = {}; if (sesion) h.Authorization = 'Bearer ' + sesion; if (datos) h['Content-Type'] = 'application/json';
    return fetch(API + '/web/' + ruta, { method: datos ? 'POST' : 'GET', headers: h, body: datos ? JSON.stringify(datos) : undefined }).then(function (r) {
      return r.json().then(function (j) {
        if (r.ok) return j;
        if (r.status === 401) { sesion = null; YO = null; try { localStorage.removeItem(CLAVE); } catch (e) {} }
        var e = new Error(j.error || 'No se pudo.'); e.codigo = r.status; throw e;
      });
    }, function () { throw new Error('No hay conexión con el sistema de puntos. Intenta en un rato.'); });
  }
  function uuid() {
    var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    return [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  }
  /* el mismo id si se reintenta tras un corte: así no se cobra dos veces */
  function hacer(ruta, datos, clave) {
    var v = JSON.stringify([ruta, datos]); if (!ops[clave] || ops[clave].v !== v) ops[clave] = { v: v, id: uuid() };
    if (!datos.canje) datos = Object.assign({ canje: ops[clave].id }, datos);
    return pedir(ruta, datos).then(function (r) { delete ops[clave]; return r; }, function (e) { if (e.codigo) delete ops[clave]; throw e; });
  }
  var tA; function aviso(t) { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(tA); tA = setTimeout(function () { $('aviso').hidden = true; }, 6000); }
  function reloj(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = ('0' + s % 60).slice(-2); return h ? h + ' h ' + m + ' min' : m + ':' + x; }
  var pasado = function () { return (Date.now() - visto) / 1000; };
  var ENTRA = '<a class="btn btn-primary" href="tienda-puntos.html">Entrar a mi cuenta</a>';
  function boton(costo, attr, texto, clase) {      /* un botón que gasta puntos, o por qué no se puede */
    if (!YO) return ENTRA;
    if (YO.saldo < costo) return '<button class="btn" type="button" disabled>Te faltan ' + num(costo - YO.saldo) + '</button>';
    return '<button class="btn ' + (clase || 'btn-primary') + '" type="button" ' + attr + '>' + texto + '</button>';
  }

  /* ---------- mascota ---------- */
  function dibujo(g, a) { return M + 'mascota_' + g + '_' + a + '.webp'; }
  var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function verMascota() {
    var m = H.mascota, d = ['L', 'M', 'M', 'J', 'V', 'S', 'D'], n = m.semana.filter(Boolean).length, f = m.meta_dias - n;
    var estado = { feliz: 'está feliz', tranquilo: 'está tranquilo', triste: 'está triste y tiene hambre' }[m.animo];
    var h = '<div class="mas"><div class="casa' + (m.animo === 'triste' ? ' triste' : '') + '"><img id="mi" width="360" height="360" alt="' + esc(m.nombre) + ', un cachorrito de zorro rosa, ' + estado + '"></div><div>' +
      '<span class="nivel">Nivel ' + m.nivel + '</span><h2 class="estado">' + esc(m.nombre) + ' ' + estado + '</h2>' +
      '<div class="med">Comida<span>' + Math.round(m.comida) + ' de 100</span></div><div class="barra-p"><i style="width:' + m.comida + '%"></i></div>' +
      '<div class="xp"><div class="med">Para el nivel ' + (m.nivel + 1) + '<span>' + num(m.xp) + ' de ' + num(m.xp_nivel) + '</span></div><div class="barra-p"><i style="width:' + m.xp / m.xp_nivel * 100 + '%"></i></div></div>' +
      (YO ? '<div class="comidas">' + m.comidas.map(function (c) {
        var no = m.comida >= 99 ? 'Ya está lleno' : YO.saldo < c.costo ? 'Te faltan ' + num(c.costo - YO.saldo) : '';
        return '<button type="button" data-come="' + esc(c.id) + '"' + (no ? ' disabled' : '') + '>' + esc(c.nombre) + '<small>' + (no || pts(c.costo)) + '</small></button>';
      }).join('') + '</div>' : '<p style="margin:22px 0 0">' + ENTRA + '</p>') + '<p class="err" id="mE" role="alert"></p></div></div>' +
      '<div class="bloque mas" style="align-items:start"><div><h3>Días felices de esta semana</h3><ol class="sem">' + m.semana.map(function (x, i) { return '<li class="' + (x ? 'si' : '') + (i === m.hoy ? ' hoy' : '') + '" title="' + (x ? 'Feliz' : 'Todavía no') + '">' + d[i] + '</li>'; }).join('') + '</ol>' +
      '<p class="mu">' + (f > 0 ? 'Faltan ' + f + (f === 1 ? ' día feliz' : ' días felices') + ' para el premio: ' : '¡Lo logramos esta semana! ') + esc(m.premio.charAt(0).toLowerCase() + m.premio.slice(1)) + '.</p></div>' +
      '<div><h3>Quién ha cuidado a ' + esc(m.nombre) + '</h3>' + (m.ultimos.length ? '<ul class="ult">' + m.ultimos.map(function (u) { return '<li><b>' + esc(u.quien) + '</b>: ' + esc(u.que) + '</li>'; }).join('') + '</ul>' : '<p class="mu" style="margin-top:10px">Todavía nadie. Sé la primera persona en darle de comer.</p>') + '</div></div>' +
      '<div class="bloque"><h3>Cámbiale el gorro</h3><p class="sub" style="margin-top:6px">Lo ve toda la comunidad. ' + (m.espera_gorro ? 'Se puede volver a cambiar en ' + Math.ceil(m.espera_gorro / 60) + ' min.' : 'Al subir de nivel se abren más.') + '</p><div class="gorros">' + m.gorros.map(function (g) {
        var cer = g.nivel > m.nivel, on = g.id === m.gorro, no = !YO || cer || on || m.espera_gorro || YO.saldo < g.costo;
        return '<button type="button" class="' + (cer ? 'cerrado' : '') + '" data-gorro="' + esc(g.id) + '" aria-pressed="' + on + '"' + (no ? ' disabled' : '') + '><img src="' + M + 'mascota_' + esc(g.id) + '.webp" alt="" width="360" height="360" loading="lazy">' + esc(g.nombre) + '<small>' + (on ? 'Puesto' : cer ? 'Nivel ' + g.nivel : g.costo ? pts(g.costo) : 'Gratis') + '</small></button>';
      }).join('') + '</div></div>';
    pon(h, function () { var i = $('mi'); i.src = quieto ? M + 'mascota_' + m.gorro + '.webp' : dibujo(m.gorro, comiendo > Date.now() ? 'come' : m.animo); });
  }

  /* ---------- predicciones ---------- */
  function verPredicciones() {
    var L = H.limites, ps = H.predicciones;
    pon('<h2>Predicciones</h2><p class="sub">Di qué va a pasar en el directo. Quienes aciertan se reparten los puntos de todos; si se cancela, regresan completos. Los puntos no se compran ni se cambian por dinero.</p>' +
      (ps.length ? ps.map(function (p) {
        var q = p.quedan - pasado(), ab = p.estado === 'abierta' && q > 0, tot = p.opciones.reduce(function (a, o) { return a + o.puntos; }, 0), mio = p.mio, el = mio ? mio.opcion : sel['p' + p.id];
        return '<section class="pred"><header><h3>' + esc(p.titulo) + '</h3><span class="reloj" ' + (ab ? 'data-cuenta="' + p.quedan + '"' : '') + '>' + (ab ? reloj(q) : p.estado === 'abierta' ? 'Cerrada' : p.estado === 'cancelada' ? 'Cancelada' : 'Terminó') + '</span></header><div class="ops">' + p.opciones.map(function (o, i) {
          var po = tot ? Math.round(o.puntos / tot * 100) : 0, puede = ab && YO && (!mio || mio.opcion === i), t = puede ? 'button' : 'div';
          return '<' + t + (puede ? ' type="button" data-op="' + p.id + ':' + i + '" aria-pressed="' + (el === i) + '"' : '') + ' class="op' + (p.gano === i ? ' gano' : '') + '"><i style="width:' + po + '%"></i><span>' + esc(o.nombre) + '</span><span>' + po + ' %</span><small>' + pts(o.puntos) + ', ' + (o.personas === 1 ? '1 persona' : o.personas + ' personas') + (p.gano === i ? '. Esta ganó' : '') + '</small></' + t + '>';
        }).join('') + '</div>' + (!ab ? '' : !YO ? '<p style="margin:18px 0 0">' + ENTRA + '</p>' : YO.dueno ? '<p class="mu" style="margin-top:16px">Tú das el resultado, así que no participas.</p>' : el == null ? '<p class="mu" style="margin-top:16px">Elige una opción. Puedes poner de ' + L.minimo + ' a ' + L.maximo + ' puntos.</p>' :
          mio && mio.puntos >= L.maximo ? '' : '<form class="pon" data-pred="' + p.id + '"><input type="number" inputmode="numeric" min="' + L.minimo + '" max="' + Math.min(YO.saldo, L.maximo - (mio ? mio.puntos : 0)) + '" required aria-label="Puntos" placeholder="De ' + L.minimo + ' a ' + (L.maximo - (mio ? mio.puntos : 0)) + ' puntos"><button class="btn btn-primary" type="submit">' + (mio ? 'Sumar' : 'Participar') + '</button></form><p class="err" role="alert"></p>') +
          (mio ? '<p style="margin:16px 0 0"><b>' + (mio.pago == null ? 'Pusiste ' + pts(mio.puntos) + ' en “' + esc(p.opciones[mio.opcion].nombre) + '”.' : p.estado === 'cancelada' ? 'Te regresaron ' + pts(mio.pago) + '.' : mio.pago ? 'Recibiste ' + pts(mio.pago) + '.' : 'Esta vez no acertaste.') + '</b></p>' : '') + '</section>';
      }).join('') : '<div class="vacio">Ahora no hay ninguna. Salen durante los directos.</div>'));
  }

  /* ---------- cartas ---------- */
  function carta(c, n, extra, i) {
    return '<article class="carta r-' + c.rareza + (n ? '' : ' no') + '" style="--i:' + (i || 0) + '">' + (n > 1 ? '<span class="n">x' + n + '</span>' : '') + '<div class="im"><img src="' + M + 'carta_' + esc(c.id) + '.webp" alt="" width="460" height="460" loading="lazy"></div><div class="pie-c"><b>' + (n ? esc(c.nombre) : 'Sin descubrir') + '</b><small>' + (extra || RAREZA[c.rareza]) + '</small></div></article>';
  }
  var cartaDe = function (id) { return H.cartas.lista.filter(function (c) { return c.id === id; })[0] || { id: id, nombre: id, rareza: 'comun', n: 0 }; };
  function verCartas() {
    var C = H.cartas, t = C.lista.filter(function (c) { return c.n; }).length, h = '<h2>Tu álbum: ' + t + ' de ' + C.lista.length + '</h2><p class="sub">Cada sobre trae ' + C.por_sobre + ' cartas. Son solo de colección: no dan ventajas en los juegos.</p>' +
      '<div class="sobre-b">' + (YO && C.quedan <= 0 ? '<button class="btn" type="button" disabled>Mañana hay más sobres</button>' : boton(C.costo, 'data-sobre', 'Abrir un sobre por ' + pts(C.costo))) + '<div class="prob">' + NIVELES.map(function (r) { return '<span class="r-' + r + '"><b>' + RAREZA[r] + '</b> ' + C.probabilidad[r] + ' %</span>'; }).join('') + '<span>por carta' + (YO ? (C.quedan > 0 ? ', hoy puedes abrir ' + C.quedan + ' más' : '') : '') + '</span></div></div>' +
      '<div class="cartas">' + C.lista.map(function (c) { return carta(c, c.n); }).join('') + '</div>';
    if (H.mercado) {
      var rep = C.lista.filter(function (c) { return c.n > 1; }), doy = rep.filter(function (c) { return c.id === sel.doy; })[0] || rep[0], pido = doy ? C.lista.filter(function (c) { return c.rareza === doy.rareza && c.id !== doy.id; }) : [];
      h += '<section class="bloque"><h2>Intercambios</h2><p class="sub">Cambia una carta repetida por otra de la misma rareza. La página hace el cambio completo: nadie puede quedarse con la tuya sin darte la suya.</p>' +
        (!YO ? '<p>' + ENTRA + '</p>' : !rep.length ? '<div class="vacio">Cuando tengas cartas repetidas podrás ofrecerlas aquí.</div>' : '<form class="ofrece" id="oF"><label class="campo">Doy<select id="oD">' + rep.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c === doy ? ' selected' : '') + '>' + esc(c.nombre) + ' (' + RAREZA[c.rareza].toLowerCase() + ', x' + c.n + ')</option>'; }).join('') + '</select></label>' +
          '<label class="campo">Quiero<select id="oP">' + pido.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nombre) + (c.n ? '' : ' (me falta)') + '</option>'; }).join('') + '</select></label><button class="btn btn-primary" type="submit">Publicar oferta</button></form><p class="err" id="oE" role="alert"></p>') +
        (H.mercado.length ? '<div class="tratos">' + H.mercado.map(function (x) {
          var a = cartaDe(x.doy), b = cartaDe(x.pido), f = function (c, t) { return '<figure><img src="' + M + 'carta_' + esc(c.id) + '.webp" alt="" width="460" height="460" loading="lazy">' + esc(c.nombre) + '<small>' + t + '</small></figure>'; };
          return '<article class="trato">' + f(a, x.mia ? 'Das' : 'Recibes' + (a.n ? '' : ', te falta')) + '<span class="fl" aria-hidden="true">⇄</span>' + f(b, x.mia ? 'Recibes' : 'Das') + '<div class="ac"><span>' + (x.mia ? 'Tu oferta' : 'De ' + esc(x.de)) + '</span>' +
            (x.mia ? '<button class="btn" type="button" data-retira="' + esc(x.id) + '">Retirar</button>' : !YO ? '' : b.n < 2 ? '<span>No la tienes repetida</span>' : '<button class="btn btn-primary" type="button" data-acepta="' + esc(x.id) + '">Aceptar</button>') + '</div></article>';
        }).join('') + '</div>' : '<p class="mu">No hay ofertas abiertas.</p>') + '</section>';
    }
    pon(h);
  }

  /* ---------- galería ---------- */
  var TIPO = { fanart: 'Dibujo', construccion: 'Construcción', clip: 'Clip' };
  function mini(o) { var y = /[?&]v=([\w-]{11})$/.exec(o.url); return o.tipo !== 'clip' ? o.url : y ? 'https://i.ytimg.com/vi/' + y[1] + '/hqdefault.jpg' : ''; }
  function verGaleria() {
    var g = H.galeria, es = { pendiente: 'En revisión', aprobada: 'Aprobada', rechazada: 'No se aprobó' };
    pon('<h2>Galería</h2><p class="sub">Dibujos, construcciones y clips de la comunidad. Reviso todo antes de que salga; si se aprueba ganas ' + pts(H.pagan.puntos) + ', y lo más votado de la semana gana ' + num(H.pagan.ganadora) + ' más.</p>' +
      (YO ? '<form class="manda" id="gF"><label class="campo">Qué es<select id="gT">' + Object.keys(TIPO).map(function (k) { return '<option value="' + k + '"' + (sel.tipo === k ? ' selected' : '') + '>' + TIPO[k] + '</option>'; }).join('') + '</select></label><label class="campo">Título<input id="gN" required minlength="3" maxlength="60" autocomplete="off"></label>' +
        '<label class="campo">Enlace<input id="gU" type="url" required maxlength="300" autocomplete="off" placeholder="' + (sel.tipo === 'clip' ? 'Clip de Twitch o video de YouTube' : 'https://i.imgur.com/….png') + '"></label><button class="btn btn-primary" type="submit">Mandar</button></form><p class="err" id="gE" role="alert"></p>' +
        (H.mandadas && H.mandadas.length ? '<ul class="ult" style="margin-bottom:26px">' + H.mandadas.map(function (x) { return '<li><b>' + esc(x.titulo) + '</b>: ' + es[x.estado] + (x.motivo ? '. ' + esc(x.motivo) : '') + '</li>'; }).join('') + '</ul>' : '') : '<p style="margin-bottom:26px">' + ENTRA + '</p>') +
      (g.length ? '<div class="gal">' + g.map(function (o) {
        var i = mini(o);
        return '<article class="obra' + (o.ganadora ? ' gana' : '') + '"><a class="m" href="' + esc(o.url) + '" target="_blank" rel="noopener noreferrer" aria-label="Abrir ' + esc(o.titulo) + '">' + (i ? '<img src="' + esc(i) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '') + (o.tipo === 'clip' ? '<span>▶ Ver clip</span>' : '') + '</a><div class="t"><div><b>' + esc(o.titulo) + '</b><small>' + TIPO[o.tipo] + ' de ' + esc(o.autor) + (o.ganadora ? '. Obra de la semana' : '') + '</small></div>' +
          (o.abierta && YO && !o.propia ? '<button class="btn" type="button" data-voto="' + o.id + '" aria-pressed="' + o.mio + '" aria-label="Votar por ' + esc(o.titulo) + '">♥ ' + o.votos + '</button>' : '<span class="mu">♥ ' + o.votos + '</span>') + '</div></article>';
      }).join('') + '</div>' : '<div class="vacio">Todavía no hay nada publicado. Lo primero que se apruebe sale aquí.</div>'));
  }

  /* ---------- perfil ---------- */
  function fondo(f, mini) {
    var i = '', n = mini ? 7 : 26, C = ['#ff5fa2', '#5be0ff', '#a77bff'], alea = function (k) { var x = Math.sin(k * 127.1) * 43758.5; return x - Math.floor(x); };
    if (/burbujas|petalos|lluvia/.test(f)) for (var k = 1; k <= n; k++) i += '<i style="--x:' + (alea(k) * 98).toFixed(1) + '%;--t:' + (14 + alea(k + 50) * (mini ? 16 : 44)).toFixed(0) + 'px;--d:' + (7 + alea(k + 90) * 9).toFixed(1) + 's;--e:-' + (alea(k + 20) * 15).toFixed(1) + 's;--c:' + C[k % 3] + '"></i>';
    return '<div class="fon" data-f="' + esc(f) + '" aria-hidden="true">' + i + '</div>';
  }
  function avatar(m, a, n) { return '<div class="av" data-m="' + esc(m) + '"><div>' + (a ? '<img src="' + esc(a.imagen) + '" alt="">' : esc((n || '?').charAt(0).toUpperCase())) + '</div></div>'; }
  var ICO = { horas10: ['#62bdff', 'M15 8v7l5 3'], horas50: ['#c58bff', 'M15 8v7l5 3'], horas200: ['#ffc94d', 'M15 8v7l5 3'], racha: ['#ff8a4d', 'M15 7c5 5 6 7 6 10a6 6 0 0 1-12 0c0-2 1-3 2-4 1 2 2 2 2 2 1-3 1-5 2-8z'], adivino: ['#5be0d0', 'M8 15c3-5 11-5 14 0-3 5-11 5-14 0zM15 13v4'], cuidador: ['#ff5fa2', 'M15 22c-9-6-8-13-3-13 2 0 3 2 3 2s1-2 3-2c5 0 6 7-3 13z'], top3: ['#ffc94d', 'M9 9h12v4a6 6 0 0 1-12 0zM15 19v3M11 22h8'], coleccion: ['#c58bff', 'M9 8h8v13H9zM17 10l4 1-2 10h-2'], artista: ['#ff8cbd', 'M9 21l2-5 8-8 3 3-8 8z'], ganadora: ['#ffc94d', 'M15 8l2 5h5l-4 3 2 6-5-4-5 4 2-6-4-3h5z'], primer_canje: ['#7ee0a0', 'M9 12h12v9H9zM12 12c0-5 6-5 6 0'] };
  function medalla(m) { var i = ICO[m.id] || ICO.primer_canje; return '<li title="' + esc(m.texto) + '"><svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="' + i[0] + '"/><path d="' + i[1] + '" fill="none" stroke="#1c0f26" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' + esc(m.nombre) + (m.veces > 1 ? ' x' + m.veces : '') + '</li>'; }
  function ficha(p) {
    return '<article class="pf">' + fondo(p.fondo) + '<div class="in-p"><div class="pf-cab">' + avatar(p.marco, p.avatar, p.nombre) + '<div><h2>' + esc(p.nombre) + '</h2>' + (p.frase ? '<p>' + esc(p.frase) + '</p>' : p.canal ? '<p>El canal</p>' : '') + '</div></div>' +
      '<div class="cifras"><div><b>' + num(p.ganado) + '</b><span>puntos ganados</span></div><div><b>' + num(p.horas) + '</b><span>' + (p.horas === 1 ? 'hora' : 'horas') + ' de directo</span></div>' + (p.puesto ? '<div><b>' + num(p.puesto) + '.º</b><span>lugar de la comunidad</span></div>' : '') + '<div><b>' + p.cartas + '/' + p.cartas_total + '</b><span>cartas</span></div></div>' +
      (p.vitrina.length ? '<div class="vit">' + p.vitrina.map(function (v) { return '<figure class="r-' + esc(v.rareza) + '"><img src="' + esc(v.imagen) + '" alt=""><figcaption>' + esc(v.nombre) + '</figcaption></figure>'; }).join('') + '</div>' : '') +
      (p.medallas.length ? '<ul class="meds">' + p.medallas.map(medalla).join('') + '</ul>' : '') + '</div></article>';
  }
  function verPerfil() {
    if (!YO) return pon('<h2>Tu perfil</h2><p class="sub">Elige un fondo animado, un marco y qué presumir en tu vitrina. Es privado hasta que tú decidas hacerlo público.</p><p>' + ENTRA + '</p>');
    var p = H.perfil, b = borra || (borra = { fondo: p.fondo, marco: p.marco, avatar: p.avatar ? p.avatar.id : '', vitrina: p.vitrina.map(function (v) { return v.id; }), frase: p.frase, enlace: p.enlace, publico: p.publico });
    var de = function (id) { return p.presumibles.filter(function (x) { return x.id === id; })[0]; };
    var pza = function (t) { return '<div class="piezas">' + p.piezas.filter(function (z) { return z.tipo === t; }).map(function (z) {
      var on = b[t] === z.id, cer = !z.mia && z.medalla;
      return '<button type="button" class="pieza" ' + (z.mia ? 'data-pone="' + t + ':' + esc(z.id) + '"' : 'data-compra="' + esc(z.id) + '"') + ' aria-pressed="' + on + '"' + (cer ? ' disabled' : '') + '>' + (t === 'fondo' ? '<div class="mu-f">' + fondo(z.id, 1) + '</div>' : '<div class="mu-m">' + avatar(z.id, null, p.nombre) + '</div>') + esc(z.nombre) + '<small>' + (z.mia ? (on ? 'Puesto' : 'Tuyo') : cer ? 'Se gana con la mascota' : pts(z.costo)) + '</small></button>';
    }).join('') + '</div>'; };
    var eli = function (t, quita) { return p.presumibles.length ? '<div class="elige">' + (quita ? '<button type="button" data-ava="" aria-pressed="' + !b.avatar + '"><div style="display:grid;place-items:center;aspect-ratio:1;font:800 2rem/1 var(--f-head)">' + esc(p.nombre.charAt(0).toUpperCase()) + '</div>Tu inicial</button>' : '') + p.presumibles.map(function (x) {
      return '<button type="button" data-' + t + '="' + esc(x.id) + '" aria-pressed="' + (t === 'ava' ? b.avatar === x.id : b.vitrina.indexOf(x.id) >= 0) + '"><img src="' + esc(x.imagen) + '" alt="" loading="lazy">' + esc(x.nombre) + '</button>'; }).join('') + '</div>' : '<p class="mu" style="margin-top:8px">Aquí salen tus cosméticos entregados y tus cartas.</p>'; };
    var url = location.origin + location.pathname + '#u/' + p.enlace;
    pon(ficha(Object.assign({}, p, { fondo: b.fondo, marco: b.marco, avatar: de(b.avatar), frase: b.frase, vitrina: b.vitrina.map(de).filter(Boolean) })) +
      '<form id="fP"><div class="edita"><label class="campo">Frase<input id="pFr" maxlength="80" autocomplete="off" value="' + esc(b.frase) + '"></label><label class="campo">Tu enlace<input id="pEn" minlength="3" maxlength="20" pattern="[a-z0-9_]{3,20}" autocapitalize="none" autocomplete="off" spellcheck="false" value="' + esc(b.enlace) + '"></label></div>' +
      '<label class="interr" style="margin-top:20px"><input type="checkbox" id="pPu"' + (b.publico ? ' checked' : '') + '>Cualquiera con el enlace puede ver mi perfil</label>' +
      '<p class="err" id="pE" role="alert"></p><div class="guarda"><button class="btn btn-primary" type="submit">Guardar perfil</button>' + (p.publico ? '<button class="btn" type="button" data-copia="' + esc(url) + '">Copiar mi enlace</button>' : '') + '</div></form>' +
      '<section class="bloque"><h3>Fondo</h3>' + pza('fondo') + '</section><section class="bloque"><h3>Marco</h3>' + pza('marco') + '</section><section class="bloque"><h3>Vitrina: ' + b.vitrina.length + ' de ' + p.caben + '</h3>' + eli('vit') + '</section><section class="bloque"><h3>Avatar</h3>' + eli('ava', true) + '</section>');
  }
  function verOtro(e) {
    pon('<p class="mu">Cargando…</p>'); pedir('ver_perfil?de=' + encodeURIComponent(e)).then(function (p) { document.title = p.nombre + ' · Comunidad de Alexito FS'; if (vista === 'u') pon(ficha(p) + '<p style="margin-top:24px"><a class="btn" href="#mascota">Ver la comunidad</a></p>'); }, function (x) { if (vista === 'u') pon('<div class="vacio">' + esc(x.message) + '</div>'); });
  }

  /* ---------- resumen del mes: se dibuja aquí mismo, la imagen no sale de su navegador hasta que la comparte ---------- */
  var REC = null;
  function img(u) { return new Promise(function (r) { if (!u) return r(null); var i = new Image(); i.onload = function () { r(i); }; i.onerror = function () { r(null); }; i.src = u; }); }
  function verMes() {
    if (!YO) return pon('<h2>Tu mes</h2><p class="sub">Una imagen con tus horas de directo, tus puntos y tu lugar del mes, lista para compartir.</p><p>' + ENTRA + '</p>');
    var hoy = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 7), m = sel.mes || hoy;
    pon('<p class="mu">Juntando tu mes…</p>'); pedir('recap?mes=' + m).then(function (r) {
      if (vista !== 'mes') return; REC = r; var ms = r.meses.indexOf(hoy) < 0 ? [hoy].concat(r.meses) : r.meses, nom = function (x) { return MESES[+x.slice(5) - 1] + ' de ' + x.slice(0, 4); };
      pon('<div class="rec"><canvas id="rC" width="1080" height="1350" role="img" aria-label="Resumen de ' + esc(nom(m)) + ' de ' + esc(r.nombre) + '"></canvas><div><h2>Tu ' + esc(MESES[+m.slice(5) - 1]) + '</h2><p class="sub">' + (m === hoy ? 'El mes todavía no acaba: la imagen cambia con lo que sigas ganando.' : 'Así te fue ese mes.') + '</p><label class="campo" style="max-width:280px">Mes<select id="rM">' + ms.map(function (x) { return '<option value="' + x + '"' + (x === m ? ' selected' : '') + '>' + nom(x) + '</option>'; }).join('') + '</select></label><div class="guarda"><button class="btn btn-primary" type="button" data-baja>Descargar imagen</button>' + (navigator.canShare ? '<button class="btn" type="button" data-parte>Compartir</button>' : '') + '</div></div></div>');
      dibujaMes(r);
    }, function (e) { pon('<div class="vacio">' + esc(e.message) + '</div>'); });
  }
  function dibujaMes(r) {
    var c = $('rC'), x = c.getContext('2d'), F = 'Bricolage,"Segoe UI",sans-serif', B = 'Figtree,"Segoe UI",sans-serif', d = r.puesto && r.puesto <= 3 ? 'corona' : 'nada';
    Promise.all([img(M + 'mascota_' + d + '.webp'), img(r.mejor_cosmetico && r.mejor_cosmetico.imagen), document.fonts.load('800 60px Bricolage'), document.fonts.load('600 30px Figtree')]).then(function (q) {
      var g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#43205f'); g.addColorStop(.5, '#9a3a78'); g.addColorStop(1, '#25123a'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
      x.fillStyle = 'rgba(255,255,255,.7)'; for (var i = 1; i < 90; i++) { var a = Math.sin(i * 91.7) * 9999, b = Math.sin(i * 37.3) * 9999; a -= Math.floor(a); b -= Math.floor(b); x.globalAlpha = .2 + .5 * a; x.fillRect(b * 1080, a * 620, 4, 4); } x.globalAlpha = 1;
      var t = function (s, X, Y, f, col, max, al) { x.font = f; x.fillStyle = col || '#fff'; x.textAlign = al || 'left'; var z = parseInt(f.match(/(\d+)px/)[1], 10); while (max && x.measureText(s).width > max && z > 18) x.font = f.replace(/\d+px/, --z + 'px'); x.fillText(s, X, Y); };
      t(r.nombre, 70, 138, '800 84px ' + F, '#fff', 940); t('Mi ' + MESES[+r.mes.slice(5) - 1] + ' con Alexito FS', 70, 196, '600 40px ' + B, '#ffd3e6', 940);
      if (q[0]) { x.imageSmoothingEnabled = true; x.drawImage(q[0], 560, 190, 520, 520); }
      var h = Math.floor(r.minutos / 60); t(h ? String(h) : String(r.minutos), 66, 420, '800 200px ' + F, '#fff', 520); t(h ? (h === 1 ? 'hora de directo' : 'horas de directo') : 'minutos de directo', 72, 482, '600 42px ' + B, '#ffd3e6', 500);
      if (r.puesto) { t(r.puesto + '.º lugar', 72, 588, '800 66px ' + F, '#ffd76a', 500); t('de ' + num(r.de) + (r.de === 1 ? ' persona' : ' personas') + ' este mes', 72, 636, '600 34px ' + B, '#ffd3e6', 500); }
      var L = [[num(r.ganado), 'puntos ganados'], [num(r.dias), r.dias === 1 ? 'día en los directos' : 'días en los directos'], [num(r.racha), r.racha === 1 ? 'directo seguido' : 'directos seguidos'], [num(r.mensajes), 'mensajes en el chat'], [r.aciertos + ' de ' + r.predicciones, 'predicciones acertadas'], [num(r.comidas), r.comidas === 1 ? 'vez cuidó a la mascota' : 'veces cuidó a la mascota'], [num(r.cosmeticos), r.cosmeticos === 1 ? 'cosmético nuevo' : 'cosméticos nuevos'], [num(r.cartas), 'cartas de sobres']].filter(function (e) { return !/^0( de 0)?$/.test(e[0]); }).slice(0, 6);
      var alto = q[1] ? 150 : 178; L.forEach(function (e, k) { var X = 70 + (k % 2) * 480, Y = 712 + Math.floor(k / 2) * alto; x.fillStyle = 'rgba(20,10,30,.5)'; x.beginPath(); x.roundRect(X, Y, 460, alto - 20, 26); x.fill(); t(e[0], X + 30, Y + (alto - 20) / 2 + 8, '800 60px ' + F, '#fff', 400); t(e[1], X + 30, Y + (alto - 20) / 2 + 48, '600 30px ' + B, '#ffd3e6', 400); });
      if (q[1]) { x.fillStyle = 'rgba(20,10,30,.5)'; x.beginPath(); x.roundRect(70, 1166, 940, 110, 26); x.fill(); x.drawImage(q[1], 86, 1171, 100, 100); t('Lo mejor que canjeé', 210, 1210, '600 30px ' + B, '#ffd3e6'); t(r.mejor_cosmetico.nombre, 210, 1254, '800 42px ' + F, '#fff', 770); }
      t('Funny Studios', 70, 1322, '700 28px ' + B, 'rgba(255,255,255,.8)'); t('twitch.tv/alexitofs', 1010, 1322, '700 28px ' + B, 'rgba(255,255,255,.8)', 0, 'right');
      c.dataset.listo = 1;
    });
  }

  /* ---------- panel del dueño ---------- */
  function verPanel() {
    $('panel').hidden = !(YO && YO.dueno && PANEL); if ($('panel').hidden) return;
    var P = PANEL, f = document.activeElement; if (f && $('panel').contains(f) && /INPUT|TEXTAREA|SELECT/.test(f.tagName)) return;
    var p = P.predicciones[0], cer = Object.keys(P.abierto).filter(function (k) { return !P.abierto[k]; });
    $('panel').innerHTML = '<h2>Solo tú ves esto</h2>' + (cer.length ? '<p class="mu">Cerrado para los demás: ' + cer.map(function (k) { return { recap: 'resumen del mes', galeria: 'galería', mercado: 'intercambios', tienda: 'tienda del día' }[k] || k; }).join(', ') + '.</p>' : '') +
      '<div class="bloque" style="margin-top:26px"><h3>Predicción</h3>' + (p ? '<p>' + esc(p.titulo) + (p.quedan > 0 ? ' Quedan ' + reloj(p.quedan) + '.' : ' Ya cerró: elige qué pasó.') + '</p><div class="guarda" style="margin-top:12px">' + (p.quedan > 0 ? '<button class="btn btn-primary" type="button" data-due="cerrar:' + p.id + '">Cerrar respuestas</button>' : p.opciones.map(function (o, i) { return '<button class="btn" type="button" data-due="resolver:' + p.id + ':' + i + '">Ganó “' + esc(o.nombre) + '”</button>'; }).join('')) + '<button class="btn" type="button" data-due="cancelar:' + p.id + '">Cancelar y devolver</button></div>' :
        '<form class="form" id="dF"><label class="campo">Pregunta<input id="dT" required minlength="5" maxlength="90" autocomplete="off"></label><label class="campo">Opciones, separadas por coma<input id="dO" required autocomplete="off" value="Sí, No"></label><label class="campo">Minutos<input id="dM" type="number" min="1" max="60" value="5" required></label><button class="btn btn-primary" type="submit">Abrir</button></form>') + '<p class="err" id="dE" role="alert"></p></div>' +
      '<div class="bloque"><h3>Galería por revisar: ' + P.pendientes.length + '</h3>' + P.pendientes.map(function (o) { var i = mini(o); return '<div class="rev"><a href="' + esc(o.url) + '" target="_blank" rel="noopener noreferrer">' + (i ? '<img src="' + esc(i) + '" alt="" referrerpolicy="no-referrer">' : 'Abrir clip') + '</a><div><b>' + esc(o.titulo) + '</b><br><span class="mu">' + TIPO[o.tipo] + ' de ' + esc(o.autor) + '</span></div><div><button class="btn btn-primary" type="button" data-due="aprobar:' + o.id + '">Aprobar</button><button class="btn" type="button" data-no="' + o.id + '">Rechazar</button></div></div>'; }).join('') + '</div>' +
      (P.premios.length ? '<p class="mu bloque">Semanas felices de la mascota que merecen evento: ' + P.premios.map(function (x) { return esc(x.semana.replace('-S', ', semana ')) + ' (' + x.dias + ' días)'; }).join('; ') + '.</p>' : '');
  }
  function mandar(d) { return hacer('hub_dueno', d, 'due').then(function (r) { PANEL = r; if (document.activeElement) document.activeElement.blur(); return cargar(true); }); }

  /* ---------- armar ---------- */
  var ultimo = ''; function pon(h, luego) { if (h !== ultimo || luego) { if (h !== ultimo) $('vista').innerHTML = h; ultimo = h; } if (luego) luego(); }
  function pintar() {
    if (!H) return;
    var ab = VISTAS.filter(function (v) { return H.abre[v[2]]; }), q = location.hash.slice(1).split('/'); vista = q[0] === 'u' ? 'u' : ab.some(function (v) { return v[0] === q[0]; }) ? q[0] : (ab[0] || [''])[0];
    $('vistas').innerHTML = ab.map(function (v) { return '<a href="#' + v[0] + '"' + (v[0] === vista ? ' aria-current="page"' : '') + '>' + v[1] + '</a>'; }).join('');
    $('yo').innerHTML = YO ? '<span>' + esc(YO.nombre) + '</span><b>' + pts(YO.saldo) + '</b>' : '';
    if (!ab.length) return pon('<div class="vacio">Esto abre muy pronto. Mientras tanto, junta puntos en los directos.</div>');
    ({ mascota: verMascota, predicciones: verPredicciones, cartas: verCartas, galeria: verGaleria, mes: function () {}, perfil: verPerfil, u: function () {} })[vista](); verPanel();
  }
  function ir() { ultimo = ''; borra = null; document.title = 'Comunidad · Alexito FS'; pintar(); if (vista === 'mes') verMes(); if (vista === 'u') verOtro(location.hash.slice(3)); }
  function ocupado() { var f = document.activeElement; return f && $('vista').contains(f) && /INPUT|SELECT|TEXTAREA/.test(f.tagName); }
  function cargar(todo) {
    return Promise.all([pedir('hub' + (todo ? '?todo=1' : '')), sesion && todo ? pedir('yo').catch(function (e) { if (e.codigo !== 401) throw e; return null; }) : YO]).then(function (r) {
      if (!todo && H && H.perfil) r[0].perfil = H.perfil; H = r[0]; YO = r[1]; visto = Date.now();
      return YO && YO.dueno ? pedir('hub_dueno').then(function (p) { PANEL = p; }) : null;
    }).then(function () { if (!ocupado()) pintar(); });
  }
  function falla(e) { if (!H) $('vista').innerHTML = '<div class="vacio">' + esc(e.message) + ' <button class="btn" type="button" data-otra>Intentar de nuevo</button></div>'; }
  addEventListener('hashchange', function () { ir(); $('vista').focus({ preventScroll: true }); });
  setInterval(function () { [].forEach.call(document.querySelectorAll('[data-cuenta]'), function (x) { var q = x.dataset.cuenta - pasado(); x.textContent = q > 0 ? reloj(q) : 'Cerrada'; if (q <= 0) { delete x.dataset.cuenta; cargar().catch(function () {}); } }); }, 1000);
  (function sigue() { setTimeout(function () { (document.hidden || !H ? Promise.resolve() : cargar()).catch(function () {}).then(sigue); }, H && H.predicciones && H.predicciones.some(function (p) { return p.estado === 'abierta'; }) ? 7000 : 20000); })();

  function confirma(t, p, ok, listo) {
    $('kT').textContent = t; $('kP').textContent = p; $('kE').textContent = ''; $('kOk').textContent = ok;
    $('kOk').onclick = function () { var b = this; b.disabled = true; listo().then(function () { $('dlg').close(); }, function (e) { $('kE').textContent = e.message; }).then(function () { b.disabled = false; }); }; $('dlg').showModal();
  }
  function accion(b, p, err) { b.disabled = true; if (err) err.textContent = ''; return p.catch(function (e) { if (err) err.textContent = e.message; else aviso(e.message); if (e.codigo === 401) cargar(true); }).then(function () { b.disabled = false; }); }
  function abrirSobre() {
    return hacer('sobre', {}, 'sobre').then(function (r) {
      $('sC').innerHTML = r.cartas.map(function (id, i) { return carta(cartaDe(id), 1, r.nuevas.indexOf(id) >= 0 ? '<span class="nueva">¡Nueva!</span>' : '', i); }).join(''); if (!$('dSobre').open) $('dSobre').showModal(); return cargar(true);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset, m = H && H.mascota, x;
    if ('otra' in d) ir0(); else if ('cerrar' in d) b.closest('dialog').close();
    else if (d.come) accion(b, hacer('mascota', { comida: d.come }, 'come').then(function () { comiendo = Date.now() + 2600; aviso('¡Gracias! Le encantó.'); setTimeout(pintar, 2650); return cargar(true); }), $('mE'));
    else if (d.gorro) { x = m.gorros.filter(function (g) { return g.id === d.gorro; })[0]; confirma(x.nombre, x.costo ? 'Cuesta ' + pts(x.costo) + ' y todos la van a ver así.' : 'Es gratis y todos la van a ver así.', 'Ponérselo', function () { return hacer('mascota', { gorro: x.id }, 'gorro').then(function () { aviso('Listo, ya lo trae puesto.'); return cargar(true); }); }); }
    else if (d.op) { x = d.op.split(':'); sel['p' + x[0]] = +x[1]; pintar(); x = document.querySelector('[data-pred="' + x[0] + '"] input'); if (x) x.focus({ preventScroll: true }); }
    else if ('sobre' in d) accion(b, abrirSobre());
    else if (d.acepta) { x = H.mercado.filter(function (t) { return t.id === d.acepta; })[0]; confirma('Aceptar el cambio', 'Das ' + cartaDe(x.pido).nombre + ' y recibes ' + cartaDe(x.doy).nombre + '. No se puede deshacer.', 'Aceptar', function () { return pedir('trato', { accion: 'aceptar', canje: x.id }).then(function () { aviso('Listo, el cambio quedó hecho.'); return cargar(true); }); }); }
    else if (d.retira) accion(b, pedir('trato', { accion: 'retirar', canje: d.retira }).then(function () { aviso('Tu carta regresó al álbum.'); return cargar(true); }));
    else if (d.voto) accion(b, pedir('voto', { pub: +d.voto }).then(function () { return cargar(true); }));
    else if (d.pone) { x = d.pone.split(':'); guardaCampos(); borra[x[0]] = x[1]; pintar(); }
    else if (d.compra) { x = H.perfil.piezas.filter(function (z) { return z.id === d.compra; })[0]; confirma(x.nombre, YO.saldo < x.costo ? 'Cuesta ' + pts(x.costo) + ' y te faltan ' + num(x.costo - YO.saldo) + '.' : 'Cuesta ' + pts(x.costo) + '. Queda tuyo para siempre.', 'Comprar', function () { return hacer('pieza', { pieza: x.id }, 'pieza').then(function () { guardaCampos(); borra[x.tipo] = x.id; aviso('Ya es tuyo. Guarda tu perfil para usarlo.'); return cargar(true); }); }); }
    else if (d.vit) { guardaCampos(); x = borra.vitrina.indexOf(d.vit); if (x >= 0) borra.vitrina.splice(x, 1); else if (borra.vitrina.length < H.perfil.caben) borra.vitrina.push(d.vit); else return aviso('Tu vitrina está llena. Quita algo primero.'); pintar(); }
    else if ('ava' in d) { guardaCampos(); borra.avatar = d.ava; pintar(); }
    else if (d.copia) navigator.clipboard.writeText(d.copia).then(function () { aviso('Enlace copiado.'); }, function () { aviso('No se pudo copiar.'); });
    else if ('baja' in d || 'parte' in d) $('rC').toBlob(function (f) {
      var n = 'mi-mes-' + REC.mes + '.png', a = new File([f], n, { type: 'image/png' });
      if ('parte' in d && navigator.canShare({ files: [a] })) return navigator.share({ files: [a] }).catch(function () {});
      var l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = n; l.click(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 5000);
    }, 'image/png');
    else if (d.due) { x = d.due.split(':'); var o = { accion: x[0], id: +x[1] }; if (x[2]) o.gano = +x[2]; if (x[0] === 'aprobar' || x[0] === 'cerrar') accion(b, mandar(o)); else confirma(x[0] === 'cancelar' ? 'Cancelar la predicción' : b.textContent, x[0] === 'cancelar' ? 'Todos recuperan sus puntos.' : 'Se reparten los puntos y ya no se puede cambiar.', 'Confirmar', function () { return mandar(o); }); }
    else if (d.no) { x = prompt('¿Por qué no? La persona lo va a leer (puedes dejarlo vacío).'); if (x !== null) accion(b, mandar({ accion: 'rechazar', id: +d.no, motivo: x })); }
  });
  function guardaCampos() { if ($('pFr') && borra) { borra.frase = $('pFr').value; borra.enlace = $('pEn').value; borra.publico = $('pPu').checked; } }
  document.addEventListener('input', guardaCampos);
  document.addEventListener('change', function (e) {
    if (e.target.id === 'oD') { sel.doy = e.target.value; pintar(); $('oD').focus(); }
    if (e.target.id === 'gT') { sel.tipo = e.target.value; $('gU').placeholder = sel.tipo === 'clip' ? 'Clip de Twitch o video de YouTube' : 'https://i.imgur.com/….png'; }
    if (e.target.id === 'rM') { sel.mes = e.target.value; verMes(); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, b = f.querySelector('[type=submit]'); e.preventDefault();
    var fin = function (t) { return function () { if (document.activeElement) document.activeElement.blur(); if (t) aviso(t); return cargar(true); }; };
    if (f.dataset.pred) { var p = H.predicciones.filter(function (x) { return x.id === +f.dataset.pred; })[0]; accion(b, hacer('predecir', { pred: p.id, opcion: p.mio ? p.mio.opcion : sel['p' + p.id], puntos: Math.floor(+f.querySelector('input').value) }, 'pred').then(fin('Listo, ya participas.')), f.nextElementSibling); }
    else if (f.id === 'oF') accion(b, hacer('trato', { accion: 'ofrecer', doy: $('oD').value, pido: $('oP').value }, 'trato').then(fin('Tu oferta ya se ve.')), $('oE'));
    else if (f.id === 'gF') accion(b, pedir('galeria', { tipo: $('gT').value, titulo: $('gN').value, url: $('gU').value }).then(function () { $('gN').value = $('gU').value = ''; ultimo = ''; return fin('La recibí. Sale cuando la revise.')(); }), $('gE'));
    else if (f.id === 'fP') { guardaCampos(); accion(b, pedir('mi_perfil', borra).then(function () { borra = null; return fin('Perfil guardado.')(); }), $('pE')); }
    else if (f.id === 'dF') accion(b, mandar({ accion: 'crear', titulo: $('dT').value, opciones: $('dO').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean), minutos: +$('dM').value }), $('dE'));
  });
  function ir0() { cargar(true).then(ir, falla); }
  ir0();
})();
