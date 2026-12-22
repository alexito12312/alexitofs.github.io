/* Tienda de puntos de Funny Studios. Juegos, premios y costos salen de la API (premios.json en el homelab):
   para cambiarlos no hay que tocar esta página. */
(function () {
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://127.0.0.1:8100' : 'https://docker-a.taile362cc.ts.net:10000';
  var CLAVE = 'fsTienda';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var num = function (n) { return Number(n || 0).toLocaleString('es-MX'); };
  var D = null, YO = null, ver = location.hash.slice(1).split('/'), verJ = ver[0], verC = ver[1], verS = ver[2] || '';
  var RAREZA = { comun: 'Común', raro: 'Raro', epico: 'Épico', legendario: 'Legendario' };

  function guardar(k, v, s) { try { v == null ? s.removeItem(k) : s.setItem(k, v); } catch (e) {} }
  function leer(k, s) { try { return s.getItem(k); } catch (e) { return null; } }
  var sesion = leer(CLAVE, localStorage);

  function pedir(ruta, datos) {
    var h = {}; if (sesion) h.Authorization = 'Bearer ' + sesion; if (datos) h['Content-Type'] = 'application/json';
    return fetch(API + '/web/' + ruta, { method: datos ? 'POST' : 'GET', headers: h, body: datos ? JSON.stringify(datos) : undefined }).then(function (r) {
      return r.json().then(function (j) {
        if (r.ok) return j;
        if (r.status === 401) { sesion = null; YO = null; guardar(CLAVE, null, localStorage); }
        var e = new Error(j.error || 'No se pudo.'); e.codigo = r.status; throw e;
      });
    }, function () { throw new Error('No hay conexión con el sistema de puntos. Intenta en un rato.'); });
  }

  /* ---------- pintar ---------- */
  var juegoDe = function (id) { return D.juegos.filter(function (j) { return j.id === id; })[0]; };
  var catDe = function (j, c) { return ((juegoDe(j) || {}).categorias || []).filter(function (x) { return x.id === c; })[0]; };

  function pintarSaldo() {
    var c = $('saldo');
    if (!YO) {
      c.innerHTML = '<p>Entra para ver tus puntos. Si ya estuviste en un directo de Twitch, puede que tengas algunos esperándote.</p><button class="btn btn-primary" type="button" data-entrar>Entrar con Twitch</button>' +
        '<button class="btn" type="button" data-entrarj>Entrar con Minecraft</button><p class="chico">¿Me ves en TikTok, Kick o YouTube? Entra con Minecraft y usa los códigos que salen en el directo.</p>';
      return;
    }
    var sig = D.premios.filter(function (p) { return !p.pronto && YO.unicos.indexOf(p.id) < 0 && p.costo > YO.saldo; }).sort(function (a, b) { return a.costo - b.costo; })[0];
    c.innerHTML = '<div class="quien"><span>' + esc(YO.nombre) + '</span><button class="liga" type="button" data-salir>Salir</button></div>' +
      '<div class="num-g">' + num(YO.saldo) + '<small>' + (YO.saldo === 1 ? 'punto' : 'puntos') + '</small></div>' +
      (sig ? '<div class="barra-p"><i style="width:' + Math.max(2, Math.round(YO.saldo / sig.costo * 100)) + '%"></i></div><p>Te faltan ' + num(sig.costo - YO.saldo) + ' para ' + esc(sig.nombre) + '.</p>'
        : '<p style="margin-top:12px">Has ganado ' + num(YO.ganado) + ' en total.</p>') +
      '<form class="cod" id="pF"><label for="pC">Código del directo</label><div><input id="pC" maxlength="6" minlength="6" required autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn" type="submit">Usar</button></div><p class="err" id="pE" role="alert"></p></form>';
  }

  /* con qué cuentas está unido el perfil */
  function pintarCuentas() {
    $('perfil').hidden = !YO; $('dueno').hidden = !(YO && YO.dueno); if (!YO) return;
    var fila = function (n, v, b) { return '<tr><td>' + n + '<small>' + v + '</small></td><td>' + (b || '') + '</td></tr>'; };
    $('cuentas').innerHTML = fila('Twitch', YO.twitch ? esc(YO.twitch) : 'Sin conectar', YO.twitch ? 'Conectada' : '<button class="btn" type="button" data-conectar>Conectar</button>') +
      D.juegos.filter(function (j) { return YO.cuentas[j.id] || j.categorias.some(function (c) { return c.activo; }) || j.id === 'minecraft'; }).map(function (j) {
        return fila(esc(j.nombre), YO.cuentas[j.id] ? esc(YO.cuentas[j.id]) : 'Sin conectar', YO.cuentas[j.id] ? 'Conectada' : '<button class="btn" type="button" data-liga="' + esc(j.id) + '">Conectar</button>');
      }).join('') + fila('Kick', 'Mientras tanto, usa los códigos del directo', 'Próximamente') + fila('YouTube', 'Mientras tanto, usa los códigos del directo', 'Próximamente');
  }
  function pintarDueno(d) {
    var u = API + '/web/obs#' + d.clave;
    $('dT').textContent = d.codigo ? 'En pantalla: ' + d.codigo + ', quedan ' + Math.ceil(d.quedan / 60) + ' min.' : 'Ahora no hay ningún código en pantalla.';
    $('dO').textContent = d.obs ? 'OBS está mostrando los códigos.' : 'OBS todavía no tiene abierta la fuente de los códigos.';
    $('dCopia').onclick = function () { navigator.clipboard.writeText(u).then(function () { aviso('Dirección copiada. Pégala en una fuente de navegador de OBS, de 640 por 260.'); }, function () { aviso('No se pudo copiar.'); }); };
  }
  function verDueno(nuevo) { return pedir('dueno', nuevo).then(pintarDueno).catch(function (e) { aviso(e.message); }); }

  function boton(p) {
    var j = juegoDe(p.juego), no = function (t) { return '<button class="btn" type="button" disabled>' + t + '</button>'; };
    if (p.pronto) return no('Próximamente');
    if (YO && YO.unicos.indexOf(p.id) >= 0) return no('Ya lo tienes');
    if (!catDe(p.juego, p.cat).activo) return no('Aún no abre');
    if (!YO) return '<button class="btn" type="button" data-arriba>Entrar para canjear</button>';
    if (!YO.cuentas[j.id]) return '<button class="btn" type="button" data-liga="' + esc(j.id) + '">Vincular ' + esc(j.nombre) + '</button>';
    if (YO.saldo < p.costo) return no('Te faltan ' + num(p.costo - YO.saldo));
    return '<button class="btn btn-primary" type="button" data-canje="' + esc(p.id) + '">Canjear</button>';
  }

  function tarjeta(p) {
    var r = RAREZA[p.rareza] ? ' r-' + p.rareza : '';
    return '<article class="premio' + (p.pronto ? ' pronto' : '') + r + '"><div class="dib">' + (p.imagen ? '<img src="' + esc(p.imagen) + '" alt="" width="720" height="720" loading="lazy">' : '') + '</div>' +
      '<div class="cu">' + (r ? '<span class="rar">' + RAREZA[p.rareza] + '</span>' : '') + '<h4>' + esc(p.nombre) + '</h4><p>' + esc(p.texto) + '</p><span class="costo">' + (p.costo ? num(p.costo) + ' puntos' : '') + '</span>' + boton(p) + '</div></article>';
  }
  function rejilla(ps) {
    var n = ps.filter(function (p) { return p.pronto; }).length;
    return '<div class="premios' + (n === 2 ? ' de2' : n % 4 === 0 || n % 3 === 1 ? ' de4' : '') + '">' + ps.map(tarjeta).join('') + '</div>';
  }

  /* un juego a la vez y, dentro, una categoría: modalidad en Minecraft, juego en Roblox */
  function pintarJuegos() {
    var j = juegoDe(verJ) || D.juegos[0], c = catDe(j.id, verC) || j.categorias[0]; verJ = j.id; verC = c.id;
    $('filtros').innerHTML = D.juegos.map(function (x) {
      return '<button type="button" data-juego="' + esc(x.id) + '" aria-pressed="' + (x === j) + '">' + esc(x.nombre) + '</button>';
    }).join('');
    $('cats').setAttribute('aria-label', 'Elegir ' + j.por);
    $('cats').innerHTML = j.categorias.map(function (x) {
      return '<button type="button" data-cat="' + esc(x.id) + '" aria-pressed="' + (x === c) + '">' + esc(x.nombre) + '</button>';
    }).join('');
    var ps = D.premios.filter(function (p) { return p.juego === j.id && p.cat === c.id; });
    var subs = (c.subs || []).filter(function (s) { return ps.some(function (p) { return p.sub === s.id; }); }), s = subs.filter(function (x) { return x.id === verS; })[0]; verS = s ? s.id : '';
    var menu = subs.length ? '<div class="subs" role="group" aria-label="Elegir tipo de cosmético">' + [{ id: '', nombre: 'Todo' }].concat(subs).map(function (x) {
      return '<button type="button" data-sub="' + esc(x.id) + '" aria-pressed="' + (x.id === verS) + '">' + esc(x.nombre) + '</button>';
    }).join('') + '</div>' : '';
    var der = c.nota && !c.activo ? '<span class="cta-j">' + esc(c.nota) + '</span>' : '';
    if (YO && YO.cuentas[j.id]) der += '<span class="cta-j">Vinculado con ' + esc(YO.cuentas[j.id]) + '</span>';
    else if (YO && j.categorias.some(function (x) { return x.activo; })) der += '<button class="btn" type="button" data-liga="' + esc(j.id) + '">Vincular mi cuenta de ' + esc(j.nombre) + '</button>';
    $('juegos').innerHTML = '<section class="juego-b" style="--c:' + esc(j.color) + '"><header><h3>' + esc(c.nombre) + '</h3><div class="der">' + der + '</div></header>' +
      menu + (ps.length ? (subs.length ? (s ? [s] : subs).map(function (x) {
        return '<div class="grupo">' + (s ? '' : '<h4 class="gt">' + esc(x.nombre) + '</h4>') + rejilla(ps.filter(function (p) { return p.sub === x.id; })) + '</div>';
      }).join('') : rejilla(ps)) : '<div class="sin">Todavía no hay cosméticos de ' + esc(c.nombre) + '. Cuando salgan, los puntos que ya tengas también sirven aquí.</div>') + '</section>';
  }
  function elegir(j, c, sel, s) {
    verJ = j; verC = c; verS = s || ''; pintarJuegos(); history.replaceState(null, '', '#' + verJ + '/' + verC + (verS ? '/' + verS : ''));
    var f = document.querySelector(sel + '[aria-pressed=true]'); if (f) f.focus();
  }

  var ESTADO = { pendiente: 'Por recoger', entregado: 'Entregado', devuelto: 'Puntos devueltos' };
  var fecha = function (s) { return new Date(s * 1000).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }); };
  function pintarResto() {
    var g = D.ganar, v = $('vivo'); v.hidden = !D.en_vivo; v.href = 'https://www.twitch.tv/' + encodeURIComponent(D.canal);
    $('pasos').innerHTML = '<li><span><b>Mírame en Twitch</b>Con tu cuenta iniciada, en twitch.tv/' + esc(D.canal) + '. Cada ' + g.minutos + ' minutos ganas ' + g.presente + ' puntos.</span></li>' +
      '<li><span><b>Platica en el chat</b>Si escribiste hace poco, ganas ' + g.activo + ' en lugar de ' + g.presente + '.</span></li>' +
      '<li><span><b>¿Me ves en TikTok, Kick o YouTube?</b>De vez en cuando sale un código en pantalla. Escríbelo aquí antes de que venza y completas hasta ' + g.codigo + ' puntos de ese rato.</span></li>' +
      '<li><span><b>Vincula tu juego una vez</b>El juego te da un código y lo escribes aquí. Después canjeas cuando quieras.</span></li>';
    $('ranking').hidden = !D.ranking.length;
    $('top').innerHTML = D.ranking.map(function (r, i) { return '<tr' + (YO && YO.nombre === r.nombre ? ' class="tu"' : '') + '><td>' + (i + 1) + '. ' + esc(r.nombre) + '</td><td>' + num(r.ganado) + '</td></tr>'; }).join('');
    $('historial').hidden = !YO || !(YO.canjes.length || YO.directos.length);
    if (!YO) return;
    $('canjes').innerHTML = YO.canjes.map(function (c) {
      var j = juegoDe(c.juego) || {}, k = catDe(c.juego, c.cat) || {};
      return '<tr><td>' + esc(c.nombre) + '<small>' + esc(j.nombre || c.juego) + ' ' + esc(k.nombre || c.cat) + ', ' + fecha(c.hora) + '. ' + ESTADO[c.estado] + '</small></td><td>−' + num(c.costo) + '</td></tr>';
    }).join('') || '<tr><td>Todavía no canjeas nada.</td><td></td></tr>';
    $('directos').innerHTML = YO.directos.map(function (d) {
      var h = Math.floor(d.minutos / 60), m = d.minutos % 60, p = d.dia.split('-');
      return '<tr><td>' + new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }) + '<small>' + (h ? h + ' h ' : '') + (m ? m + ' min' : h ? '' : 'Con códigos del directo') + '</small></td><td>+' + num(d.puntos) + '</td></tr>';
    }).join('') || '<tr><td>Aún no cuentas directos.</td><td></td></tr>';
  }
  function pintar() { pintarSaldo(); pintarJuegos(); pintarResto(); pintarCuentas(); }

  var tAviso; function aviso(t) { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(tAviso); tAviso = setTimeout(function () { $('aviso').hidden = true; }, 6000); }
  function refrescar() { return pedir('yo').then(function (y) { YO = y; pintar(); }); }

  function cargar() {
    var err = null;
    return pedir('inicio').then(function (d) {
      D = d;
      var token = vuelta(d);
      var une = token && sesion && leer('fsConecta', sessionStorage); guardar('fsConecta', null, sessionStorage);
      return (une ? pedir('conectar', { token: token }).then(function () { setTimeout(function () { aviso('Tu Twitch quedó conectado. Si ya tenía puntos, se sumaron.'); }, 0); }, function (e) { if (e.codigo === 401) throw e; err = e; })
        : token ? pedir('entrar', { token: token }).then(abre) : Promise.resolve())
        .then(function () { return sesion ? pedir('yo').then(function (y) { YO = y; }) : null; }).catch(function (e) { if (e.codigo !== 401) err = e; });
    }).then(function () { pintar(); if (err) aviso(err.message); if (YO && YO.dueno) verDueno(); }, function (e) {
      $('saldo').innerHTML = '<p>' + esc(e.message) + '</p><button class="btn" type="button" data-reintentar>Intentar de nuevo</button>';
    });
  }

  /* ---------- entrar con Twitch ---------- */
  var AQUI = location.origin + location.pathname;
  function abre(r) { sesion = r.sesion; guardar(CLAVE, sesion, localStorage); }
  function entrar(conecta) {
    guardar('fsConecta', conecta ? '1' : null, sessionStorage);
    var b = new Uint8Array(16); crypto.getRandomValues(b);
    var st = [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    guardar('fsEstado', st, sessionStorage);
    location.href = 'https://id.twitch.tv/oauth2/authorize?response_type=token&scope=&client_id=' + encodeURIComponent(D.client_id) + '&redirect_uri=' + encodeURIComponent(AQUI) + '&state=' + st;
  }
  var regreso = location.hash.length > 1 && /(^#|&)(access_token|error)=/.test(location.hash) ? new URLSearchParams(location.hash.slice(1)) : /[?&]error=/.test(location.search) ? new URLSearchParams(location.search) : null;
  if (regreso) history.replaceState(null, '', location.pathname);   /* que el permiso no se quede en la dirección */
  function vuelta() {
    if (!regreso) return null;
    var st = leer('fsEstado', sessionStorage), t = regreso.get('access_token'), bien = st && regreso.get('state') === st;
    guardar('fsEstado', null, sessionStorage); regreso = null;
    if (t && bien) return t;
    setTimeout(function () { aviso('No se completó la entrada con Twitch.'); }, 0);
    return null;
  }

  /* ---------- acciones ---------- */
  var canje = null, ligaJ = null, ligaE = false;
  function abrirCanje(id) {
    var p = D.premios.filter(function (x) { return x.id === id; })[0], j = juegoDe(p.juego);
    canje = { premio: id, canje: uuid() };       /* el mismo id si reintenta: así no se cobra dos veces */
    $('cT').textContent = 'Canjear ' + p.nombre; $('cE').textContent = '';
    $('cP').textContent = 'Son ' + num(p.costo) + ' puntos y te quedan ' + num(YO.saldo - p.costo) + '. Se entrega a ' + YO.cuentas[j.id] + ' en ' + j.nombre + ', ' + catDe(p.juego, p.cat).nombre + '.';
    $('dCanje').showModal();
  }
  function uuid() {
    var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    return [].map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  }
  $('cOk').onclick = function () {
    var b = this, p = D.premios.filter(function (x) { return x.id === canje.premio; })[0]; b.disabled = true;
    pedir('canjear', canje).then(function () {
      $('dCanje').close(); aviso('Listo. ' + (catDe(p.juego, p.cat).recoger || 'Entra al juego para recibirlo.')); return refrescar();
    }).catch(function (e) { $('cE').textContent = e.message; if (e.codigo === 401) { $('dCanje').close(); pintar(); } }).then(function () { b.disabled = false; });
  };
  function abrirLiga(id, entra) {
    ligaJ = juegoDe(id); ligaE = entra; $('lT').textContent = (entra ? 'Entrar con ' : 'Vincular ') + ligaJ.nombre; $('lF').querySelector('[type=submit]').textContent = entra ? 'Entrar' : 'Vincular'; $('lE').textContent = ''; $('lC').value = '';
    $('lP').textContent = (ligaJ.codigo || 'Pide tu código dentro del juego') + ' y copia aquí el código que te salga.';
    $('dLiga').showModal(); $('lC').focus();
  }
  $('lF').onsubmit = function (e) {
    e.preventDefault(); var b = this.querySelector('[type=submit]'); b.disabled = true; $('lE').textContent = '';
    pedir(ligaE ? 'entrar_juego' : 'vincular', { codigo: $('lC').value.trim() }).then(function (r) { if (ligaE) abre(r); $('dLiga').close(); aviso(ligaE ? 'Listo, ya entraste.' : 'Tu cuenta quedó vinculada.'); return refrescar(); })
      .catch(function (x) { $('lE').textContent = x.message; }).then(function () { b.disabled = false; });
  };
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'pF') return; e.preventDefault();
    var b = e.target.querySelector('button'); b.disabled = true; $('pE').textContent = '';
    pedir('pantalla', { codigo: $('pC').value.trim() }).then(function (r) { aviso('Ganaste ' + num(r.puntos) + (r.puntos === 1 ? ' punto.' : ' puntos.')); return refrescar(); })
      .catch(function (x) { if (x.codigo === 401) { pintar(); aviso(x.message); } else if ($('pE')) $('pE').textContent = x.message; }).then(function () { b.disabled = false; });
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return; var d = t.dataset;
    if ('entrar' in d) entrar();
    else if ('conectar' in d) entrar(true);
    else if ('entrarj' in d) abrirLiga('minecraft', true);
    else if ('arriba' in d) { $('saldo').scrollIntoView({ block: 'center' }); var x = $('saldo').querySelector('button'); if (x) x.focus({ preventScroll: true }); }
    else if ('saca' in d) verDueno({});
    else if ('salir' in d) pedir('salir', {}).catch(function () {}).then(function () { sesion = null; YO = null; guardar(CLAVE, null, localStorage); pintar(); });
    else if ('reintentar' in d) cargar();
    else if ('cerrar' in d) t.closest('dialog').close();
    else if (d.juego) elegir(d.juego, null, '[data-juego]');
    else if (d.cat) elegir(verJ, d.cat, '[data-cat]');
    else if ('sub' in d) elegir(verJ, verC, '[data-sub]', d.sub);
    else if (d.canje) abrirCanje(d.canje);
    else if (d.liga) abrirLiga(d.liga);
  });
  cargar();
})();
