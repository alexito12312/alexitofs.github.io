/* Lista de compras del árbol de crafteos: suma todo lo que pide un objeto, desde cero. Se guarda en el navegador de cada quien. */
(function () {
  'use strict';
  var A = window.ARBOL, I = window.CRAFTEOS.items, clave = {}, $ = function (s) { return document.getElementById(s); };
  I.forEach(function (o, i) { clave[o.k] = i; });

  /* ---------- cálculo ---------- */
  function unico(v) { var c = A.cuenta(v); return c.length === 1 ? c[0][0] : -1; }
  function esPicar(v) { return /^Picar/.test(v.l); }
  // formas de hacerlo que sirven: fuera guardar en bloques y volver a sacar, y al final las que piden la mena entera
  function formas(i) {
    var o = I[i]; if (o.k.indexOf('minecraft:') === 0) return [];
    var g = (o.v || []).filter(function (v) {
      if (!v.g || esPicar(v)) return false; var u = unico(v);
      return u !== i && !(u >= 0 && (I[u].v || []).some(function (w) { return w.g && unico(w) === i; }));
    });
    function mena(v) { return A.cuenta(v).some(function (c) { return /mena_/.test(I[c[0]].k); }) ? 1 : 0; }
    return g.map(function (v, n) { return [v, n]; }).sort(function (a, b) { return mena(a[0]) - mena(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  }
  // también se puede conseguir ya hecho (lo suelta alguien, se compra o se encuentra)
  function hecho(i) { return (I[i].v || []).find(function (v) { return !v.g || esPicar(v); }); }
  function opciones(i) { var f = formas(i), h = hecho(i); return h && f.length ? f.concat([null]) : f; }
  function calcula(quiero, tengo, elegida) {
    var via = {}, estado = {}, orden = [];
    function visita(i) {
      if (estado[i]) return; estado[i] = 1; var op = opciones(i), n = (elegida[I[i].k] || 0) % (op.length || 1), v = null;
      for (var t = 0; t < op.length; t++) {
        var x = op[(n + t) % op.length]; if (!x) break;
        if (!A.cuenta(x).some(function (c) { return estado[c[0]] === 1 && c[0] !== i || c[0] === i; }) || x.w != null) { v = x; break; }
      }
      via[i] = v; if (v) deps(i, v).forEach(function (d) { visita(d[0]); });
      estado[i] = 2; orden.push(i);
    }
    // una pieza que sube sola con el ritual de la pechera: pide su pieza de antes, y el ritual una sola vez
    function deps(i, v) { return v.w != null ? [[v.w, 1], [A.sets[I[i].j][1], 1, 1]] : A.cuenta(v); }
    var ini = Object.keys(quiero).map(function (k) { return clave[k]; }).filter(function (i) { return i != null; }); ini.forEach(visita); orden.reverse();
    var pide = {}, minimo = {}, R = { base: [], pasos: [], dinero: 0, niveles: 0, listo: true };
    ini.forEach(function (i) { pide[i] = quiero[I[i].k]; });
    orden.forEach(function (i) {
      var total = Math.max(pide[i] || 0, minimo[i] || 0); if (!total) return;
      var v = via[i], t = Math.min(total, tengo[I[i].k] || 0), falta = total - t, f = { i: i, total: total, tengo: t, falta: falta, via: v, veces: 0 };
      if (falta) R.listo = false;
      if (v) {
        f.veces = Math.ceil(falta / (v.n || 1));
        if (f.veces) deps(i, v).forEach(function (d) { if (d[2]) minimo[d[0]] = Math.max(minimo[d[0]] || 0, f.veces * d[1]); else pide[d[0]] = (pide[d[0]] || 0) + f.veces * d[1]; });
        if (v.w == null) { R.dinero += f.veces * (v.m || 0); var x = /(\d+) niveles/.exec(v.x || ''); if (x) R.niveles += f.veces * +x[1]; }
        R.pasos.push(f);
      } else { var h = hecho(i); if (h && h.t === 'B' && (I[i].v || [])[0] === h) { f.compra = Math.ceil(falta / (h.n || 1)) * (h.m || 0); R.dinero += f.compra; } R.base.push(f); }
    });
    R.pasos.reverse(); return R;
  }

  /* ---------- guardado ---------- */
  var LS = 'arbol-lista-1', E = { quiero: {}, tengo: {}, forma: {} };
  try { var g = JSON.parse(localStorage.getItem(LS)); if (g && g.quiero) E = { quiero: g.quiero, tengo: g.tengo || {}, forma: g.forma || {} }; } catch (e) { /* sin guardado */ }
  Object.keys(E.quiero).forEach(function (k) { if (clave[k] == null || !(E.quiero[k] > 0)) delete E.quiero[k]; });
  function guarda() { try { localStorage.setItem(LS, JSON.stringify(E)); } catch (e) { /* sin guardado */ } cuantos(); }
  function cuantos() { var n = Object.keys(E.quiero).length; $('abre-lista').querySelector('em').textContent = n || ''; $('abre-lista').setAttribute('aria-label', 'Mi lista de compras' + (n ? ', ' + n + (n === 1 ? ' objeto' : ' objetos') : '')); }

  /* ---------- panel ---------- */
  var P = $('lista'), esc = A.esc, num = A.num;
  function stacks(n) { return n < 65 ? '' : ' (' + Math.floor(n / 64) + (n < 128 ? ' stack' : ' stacks') + (n % 64 ? ' y ' + n % 64 : '') + ')'; }
  function deDonde(f) {
    var i = f.i, h = hecho(i); if (I[i].k.indexOf('minecraft:') === 0 || !h) return A.origen(i);
    return h.t === 'J' ? 'Jefe: ' + h.l : h.t === 'M' ? 'Lo suelta: ' + h.l : h.t === 'B' ? 'Se compra: ' + h.l + ', $' + num(h.m || 0) + (h.n ? ' por ' + h.n : '') : h.l;
  }
  function fila(f, sub) {
    var o = I[f.i], k = esc(o.k), ya = !f.falta, op = opciones(f.i).length;
    return '<li class="lc' + (ya ? ' ya' : '') + '"><button type="button" class="ok" data-ok="' + k + '" data-t="' + f.total + '" aria-pressed="' + ya + '" aria-label="Ya tengo ' + esc(o.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><button type="button" class="ver" data-i="' + f.i + '">' + A.ic(f.i) + '<span>' + esc(o.n) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>' +
      '<label class="cu"><input type="number" inputmode="numeric" min="0" max="' + f.total + '" value="' + f.tengo + '" data-ten="' + k + '" aria-label="Cuántos tienes de ' + esc(o.n) + '"><span>de ' + num(f.total) + '</span></label>' +
      (f.total > 64 ? '<p class="nota">' + num(f.total) + ' son ' + Math.floor(f.total / 64) + (f.total < 128 ? ' stack' : ' stacks') + (f.total % 64 ? ' y ' + f.total % 64 : '') + '</p>' : '') +
      (op > 1 ? '<button type="button" class="otra-f" data-otra="' + k + '">Cambiar cómo lo consigo (' + ((E.forma[o.k] || 0) % op + 1) + ' de ' + op + ')</button>' : '') + '</li>';
  }
  function pinta() {
    var Q = Object.keys(E.quiero), h = '<div class="cab-l"><h2>Lista de compras</h2><button type="button" class="cerrar" aria-label="Cerrar">×</button></div>';
    if (!Q.length) { P.innerHTML = h + '<p class="vacia">Tu lista está vacía. Toca un arma, armadura o herramienta del árbol y elige <b>Agregar a mi lista</b>. Aquí te sumo todo lo que necesitas desde cero.</p>'; return; }
    var R = calcula(E.quiero, E.tengo, E.forma), van = function (f) { return I[f.i].k.indexOf('minecraft:') === 0; }, sr = R.base.filter(function (f) { return !van(f); }), mc = R.base.filter(van), orden = function (a, b) { return !a.falta - !b.falta || b.total - a.total; };
    h += '<ul class="metas">' + Q.map(function (k) { var i = clave[k]; return '<li><button type="button" class="ver" data-i="' + i + '">' + A.ic(i) + '<span>' + esc(I[i].n) + (I[i].si ? '<small>Próximamente en El Silencio</small>' : I[i].pr ? '<small>Llega pronto</small>' : '') + '</span></button><span class="mm"><button type="button" data-menos="' + esc(k) + '" aria-label="' + (E.quiero[k] > 1 ? 'Quitar uno de ' : 'Quitar de la lista ') + esc(I[i].n) + '">−</button><b>' + E.quiero[k] + '</b><button type="button" data-mas="' + esc(k) + '" aria-label="Agregar otro ' + esc(I[i].n) + '">+</button></span></li>'; }).join('') + '</ul>';
    var faltan = R.base.filter(function (f) { return f.falta; }).length;
    h += '<div class="resumen"><p>' + (R.listo ? '¡Ya tienes todo!' : faltan ? 'Te faltan <b>' + faltan + '</b> de ' + R.base.length + ' materiales' : 'Ya tienes los materiales. Solo falta fabricar.') + '</p>' + (R.dinero ? '<p>Dinero del juego: <b>$' + num(R.dinero) + '</b></p>' : '') + (R.niveles ? '<p>Experiencia: <b>' + num(R.niveles) + ' niveles</b></p>' : '') + '</div><p class="guia">Escribe cuántos tienes o toca la palomita si ya los juntaste.</p>';
    if (sr.length) h += '<h3>Del server</h3><ul class="lcs">' + sr.sort(orden).map(function (f) { return fila(f, deDonde(f)); }).join('') + '</ul>';
    if (mc.length) h += '<h3>De Minecraft normal</h3><ul class="lcs">' + mc.sort(orden).map(function (f) { return fila(f, ''); }).join('') + '</ul>';
    if (R.pasos.length) h += '<h3>Después fabricas, en este orden</h3><ul class="lcs">' + R.pasos.map(function (f) { var v = f.via; return fila(f, (v.w != null ? 'Sube sola en el ritual de la pechera' : v.l.replace(' (en cualquier orden)', '')) + (f.veces && v.n > 1 ? ' · ' + num(f.veces) + (f.veces === 1 ? ' vez' : ' veces') + ', da ' + v.n : '') + (f.veces && v.m ? ' · $' + num(f.veces * v.m) : '')); }).join('') + '</ul>';
    h += '<div class="pie"><button type="button" class="copia">Copiar lo que falta</button><button type="button" class="vacia-b">Vaciar la lista</button></div>'; P.innerHTML = h;
  }
  function repinta() { var y = P.scrollTop, a = document.activeElement, s = null; if (a && P.contains(a)) ['ok', 'ten', 'otra', 'mas', 'menos'].forEach(function (d) { if (a.dataset[d]) s = [d, a.dataset[d]]; }); guarda(); pinta(); P.scrollTop = y; if (s) { var n = Array.prototype.find.call(P.querySelectorAll('[data-' + s[0] + ']'), function (e) { return e.dataset[s[0]] === s[1]; }); if (n) n.focus({ preventScroll: true }); } }
  function texto() {
    var R = calcula(E.quiero, E.tengo, E.forma), t = 'Para hacer: ' + Object.keys(E.quiero).map(function (k) { return I[clave[k]].n + (E.quiero[k] > 1 ? ' x' + E.quiero[k] : ''); }).join(', ') + '\nMe falta:\n';
    return t + (R.base.filter(function (f) { return f.falta; }).map(function (f) { return '- ' + num(f.falta) + ' ' + I[f.i].n + stacks(f.falta); }).join('\n') || '- Nada, ya tengo los materiales') + (R.dinero ? '\n- $' + num(R.dinero) + ' del juego' : '') + (R.niveles ? '\n- ' + R.niveles + ' niveles de experiencia' : '');
  }
  function abre() { $('ficha').hidden = true; P.hidden = false; pinta(); P.scrollTop = 0; $('abre-lista').setAttribute('aria-expanded', 'true'); }
  function cierra() { if (P.hidden) return; P.hidden = true; $('abre-lista').setAttribute('aria-expanded', 'false'); }
  $('abre-lista').onclick = function () { if (P.hidden) abre(); else cierra(); };
  P.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset, k;
    if (b.className === 'cerrar') { cierra(); $('abre-lista').focus(); }
    else if (d.i) { cierra(); A.ir(+d.i); }
    else if (d.ok) { if (b.getAttribute('aria-pressed') === 'true') delete E.tengo[d.ok]; else E.tengo[d.ok] = +d.t; repinta(); }
    else if (d.otra) { k = d.otra; E.forma[k] = ((E.forma[k] || 0) + 1) % opciones(clave[k]).length; repinta(); }
    else if (d.mas) { E.quiero[d.mas] = Math.min(999, E.quiero[d.mas] + 1); repinta(); }
    else if (d.menos) { if (--E.quiero[d.menos] < 1) delete E.quiero[d.menos]; repinta(); }
    else if (b.className === 'vacia-b') { if (b.dataset.seguro) { E = { quiero: {}, tengo: {}, forma: {} }; guarda(); pinta(); } else { b.dataset.seguro = 1; b.textContent = '¿Seguro? Toca otra vez'; } }
    else if (b.className === 'copia') { var t = texto(), fin = function (m) { b.textContent = m; setTimeout(function () { b.textContent = 'Copiar lo que falta'; }, 2000); }; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { fin('Copiado'); }, function () { var a = document.createElement('textarea'); a.value = t; P.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* nada */ } a.remove(); fin(ok ? 'Copiado' : 'No se pudo copiar'); }); }
  });
  P.addEventListener('change', function (e) { var k = e.target.dataset.ten; if (!k) return; var n = Math.max(0, Math.floor(+e.target.value || 0)); if (n) E.tengo[k] = n; else delete E.tengo[k]; repinta(); });
  P.addEventListener('focusin', function (e) { if (e.target.dataset.ten) e.target.select(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !P.hidden && $('res').hidden) { cierra(); $('abre-lista').focus(); } });

  /* ---------- botón en la ficha ---------- */
  function botones(i) {
    var o = I[i]; if (o.k.indexOf('minecraft:') === 0) return ''; var S = o.j && A.sets[o.j].filter(function (x) { return x != null; }), todo = S && S.length > 1;
    return '<div class="a-lista">' + (E.quiero[o.k] ? '<button type="button" data-lista="ver">En tu lista: ver lista</button>' : '<button type="button" data-lista="uno">Agregar a mi lista</button>') + (todo && !S.every(function (x) { return E.quiero[I[x].k]; }) ? '<button type="button" data-lista="set">Agregar el set completo</button>' : '') + '</div>';
  }
  $('ficha').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lista]'); if (!b) return; var i = +b.parentNode.parentNode.dataset.i, m = b.dataset.lista; if (m === 'ver') { abre(); return; }
    (m === 'set' ? A.sets[I[i].j].filter(function (x) { return x != null; }) : [i]).forEach(function (x) { E.quiero[I[x].k] = E.quiero[I[x].k] || 1; }); guarda();
    var c = b.parentNode, t = document.createElement('div'); t.innerHTML = botones(i); c.replaceWith(t.firstChild); $('ficha').querySelector('[data-lista]').focus();
  });
  window.LISTA = { botones: botones, cierra: cierra, calcula: calcula, formas: formas }; cuantos();
})();
