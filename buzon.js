/* Buzón de preguntas: mandar (cualquiera) y la bandeja (solo el dueño del canal, con su sesión de la tienda de puntos). */
(function () {
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), API = LOCAL ? 'http://127.0.0.1:8100' : 'https://docker-a.taile362cc.ts.net:10000';
  var $ = function (i) { return document.getElementById(i); }, sesion = null; try { sesion = localStorage.getItem('fsTienda'); } catch (e) {}
  function pedir(ruta, datos, con) {
    var h = {}; if (con) h.Authorization = 'Bearer ' + sesion; if (datos) h['Content-Type'] = 'application/json';
    return fetch(API + '/web/' + ruta, { method: datos ? 'POST' : 'GET', headers: h, body: datos ? JSON.stringify(datos) : undefined }).then(function (r) {
      return r.json().then(function (j) { if (r.ok) return j; throw new Error(j.error || 'No se pudo.'); });
    }, function () { throw new Error('No hay conexión con el buzón. Tu pregunta sigue aquí: intenta en un rato.'); });
  }

  /* ---------- mandar ---------- */
  var T = $('bzT'), E = $('bzE'), listo = true;
  function di(t, mal) { E.textContent = t; E.classList.toggle('mal', !!mal); }
  T.addEventListener('input', function () { $('bzN').textContent = T.value.length + ' de 400'; if (E.textContent) di(''); });
  function cerrado() { listo = false; $('bzB').disabled = true; di('El buzón está cerrado por ahora. Vuelve pronto.'); }
  $('bz').addEventListener('submit', function (e) {
    e.preventDefault(); if (!listo) return;
    if (T.value.trim().length < 5) { di('Escribe tu pregunta, de 5 letras o más.', true); T.focus(); return; }
    listo = false; $('bzB').disabled = true; di('Mandando…');
    pedir('buzon', { texto: T.value, nombre: $('bzM').value, web: $('bzW').value }).then(function () {
      T.value = ''; $('bzN').textContent = '0 de 400'; di('¡Llegó! La leo y la contesto en un directo.'); if (!$('ban').hidden) cargar();
    }, function (x) { di(x.message, true); }).then(function () { listo = true; $('bzB').disabled = false; });
  });
  pedir('buzon').then(function (r) { if (!r.abierto) cerrado(); }, function () {});

  /* ---------- bandeja ---------- */
  var D = null, ver = 'nueva', V = [['nueva', 'Nuevas'], ['guardada', 'Guardadas'], ['contestada', 'Contestadas'], ['filtrada', 'Filtradas']];
  var NADA = { nueva: 'No hay preguntas nuevas.', guardada: 'Aquí salen las que guardes para después.', contestada: 'Todavía no has contestado ninguna.', filtrada: 'Aquí caen las que traen groserías, para que no salgan en directo.' };
  function de(v) { return D.preguntas.filter(function (q) { return q.estado === v; }); }
  function nodo(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function pinta(d) {
    D = d; $('ban').hidden = false; $('abre').textContent = d.abierto ? 'Cerrar buzón' : 'Abrir buzón'; $('leer').disabled = !cola().length;
    $('tabs').textContent = ''; V.forEach(function (v) { var b = nodo('button', '', v[1] + ' (' + de(v[0]).length + ')'); b.type = 'button'; b.setAttribute('aria-pressed', v[0] === ver); b.onclick = function () { ver = v[0]; pinta(D); }; $('tabs').appendChild(b); });
    var L = $('lista'), l = de(ver); L.textContent = '';
    if (!l.length) L.appendChild(nodo('li', '', NADA[ver]));
    l.forEach(function (q) {
      var li = nodo('li'), f = new Date(q.hora * 1000), t = nodo('time', '', f.toLocaleString('es-MX', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })); t.dateTime = f.toISOString();
      li.appendChild(nodo('b', '', q.nombre || 'Anónimo')); li.appendChild(t); li.appendChild(nodo('p', '', q.texto));
      function bot(txt, a, c, seguro) { var b = nodo('button', c, txt); b.type = 'button'; b.onclick = function () { if (seguro && !confirm(seguro)) return; manda(a, q.id); }; li.appendChild(b); }
      if (ver !== 'contestada') bot('Contestada', 'contestada', 'si');
      if (ver === 'nueva' || ver === 'filtrada') bot('Guardar', 'guardada'); else bot('Regresar a nuevas', 'nueva');
      bot('Borrar', 'borrar', '', '¿Borrar esta pregunta? No se puede recuperar.');
      if (q.bloqueable) bot('Bloquear', 'bloquear', '', '¿Bloquear a quien mandó esto? Se borran sus preguntas sin leer y las que mande después no te llegan.');
      L.appendChild(li);
    });
    var X = $('extra'); X.textContent = ''; if (d.bloqueados) { X.appendChild(document.createTextNode('Bloqueados: ' + d.bloqueados + '. ')); var b = nodo('button', '', 'Desbloquear a todos'); b.type = 'button'; b.onclick = function () { manda('desbloquear'); }; X.appendChild(b); }
  }
  function falla(x) { $('extra').textContent = x.message; }
  function manda(a, id) { return pedir('buzon_dueno', { accion: a, id: id }, true).then(function (d) { pinta(d); return true; }, function (x) { falla(x); return false; }); }
  function cargar() { return pedir('buzon_dueno', null, true).then(pinta, falla); }
  $('act').onclick = cargar; $('abre').onclick = function () { manda(D.abierto ? 'cerrar' : 'abrir'); };
  if (sesion) pedir('yo', null, true).then(function (y) { if (y.dueno) cargar(); }, function () {});

  /* ---------- leer en directo: primero las guardadas y luego las nuevas; las filtradas nunca ---------- */
  var G = $('gr'), saltadas = {}, act = null;
  function cola() { return de('guardada').concat(de('nueva')).filter(function (q) { return !saltadas[q.id]; }); }
  function sigue() {
    act = cola()[0]; $('grN').textContent = act ? (act.nombre || 'Anónimo') + ' pregunta' : ''; $('grT').textContent = act ? act.texto : 'Ya no hay más preguntas.';
    $('grT').classList.toggle('largo', !!act && act.texto.length > 150); $('grS').hidden = $('grB').hidden = !act;
  }
  $('leer').onclick = function () { saltadas = {}; sigue(); G.showModal(); };
  $('grS').onclick = function () { $('grS').disabled = true; manda('contestada', act.id).then(function (ok) { $('grS').disabled = false; if (ok) sigue(); else $('grN').textContent = 'No se guardó. Intenta otra vez.'; }); };
  $('grB').onclick = function () { saltadas[act.id] = 1; sigue(); };
  $('grC').onclick = function () { G.close(); }; G.addEventListener('close', function () { saltadas = {}; pinta(D); });
})();
