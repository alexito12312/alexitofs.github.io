/* =====================================================================
   ALEXITO FS · lógica de la página de inicio
   - CANALES: edita nombres, descripciones o agrega canales aquí abajo.
   - Los suscriptores y videos se piden a la API de YouTube (clave en config.js);
     si falla, se usa el feed público y los números de respaldo (subs).
   - El horario sale de horario.js (window.HORARIO).
   ===================================================================== */
console.info('Alexito FS · versión 2026-12-20-a (index.html)');

var POR_CANAL = 10;
var CANALES = [
  { id: 'UCDvvxJXVEFfpdq28KPB2Y4w', handle: 'Alexito_FS', nombre: 'Alexito_FS', img: 'img/avatar.jpg', subs: 19100,
    desc: 'El canal principal: puzzles, cozy games, gameplays y horror de vez en cuando. Shorts diarios.' },
  { id: 'UCE8pOC4dVQ2EmHbj5xILs3Q', handle: 'AlexitoFSLargos', nombre: 'Videos largos', img: 'img/canal-largos.jpg', subs: 5,
    desc: 'Juegos completos: Assassin\'s Creed, Call of Duty, FNAF, survival horror y más.' },
  { id: 'UC5IfrlatCxGLQWXiHD-KYjA', handle: 'AlexitoFSClips', nombre: 'Clips', img: 'img/canal-clips.jpg', subs: 1260,
    desc: 'Los mejores momentos de los directos en clips cortos.' },
  { id: 'UCINjdgrzt68d4R0VA9ZqssA', handle: 'AlexitoReacciones', nombre: 'Reacciones', img: 'img/canal-reacciones.jpg', subs: 583,
    desc: 'Reacciones de los directos: videojuegos, noticias, terror y lo que salga.' },
  { id: 'UCf_a690tSaiSLXQQF9RLizA', handle: 'AlexitoFsRoblox', nombre: 'Roblox', img: 'img/canal-roblox.jpg', subs: 419,
    desc: 'Un canal solo para Roblox.' },
  { id: 'UCqLP1Z88kzJ61WjqC9NXrvg', handle: 'AlexitoCraftFs', nombre: 'Alexito Craft FS', img: 'img/canal-craft.jpg', subs: 340,
    desc: 'Todo Minecraft: mini series y los mods del momento.' }
];
var DIRECTOS = [
  { nombre: 'Twitch', usuario: 'alexitofs', url: 'https://www.twitch.tv/alexitofs', icono: 'twitch', clase: 'plat-tw', color: '#9146ff',
    desc: 'Directos con chat: juega conmigo y gana puntos de canal.' },
  { nombre: 'Kick', usuario: 'alexitofs', url: 'https://kick.com/alexitofs', icono: 'kick', clase: 'plat-kk', color: '#0b0b0b',
    desc: 'Los mismos directos, también en Kick.' }
];
var EMOTES = 17;

/* ---------- utilidades ---------- */
function $(id) { return document.getElementById(id); }
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function ico(n) {
  var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
  var u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-' + n); s.appendChild(u); return s;
}
var compacto = new Intl.NumberFormat('es', { notation: 'compact', maximumFractionDigits: 1 });
function nsubs(n) { return compacto.format(n); }
var rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
function hace(f) {
  var s = (Date.now() - f.getTime()) / 1000; if (isNaN(s)) return '';
  if (s < 3600) return rtf.format(-Math.max(1, Math.floor(s / 60)), 'minute');
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), 'hour');
  var d = Math.floor(s / 86400);
  return d < 14 ? rtf.format(-d, 'day') : d < 60 ? rtf.format(-Math.floor(d / 7), 'week') : d < 365 ? rtf.format(-Math.floor(d / 30), 'month') : rtf.format(-Math.floor(d / 365), 'year');
}
function vistas(n) { return compacto.format(n) + (n === 1 ? ' vista' : ' vistas'); }
function dur(t) { var m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(t || ''); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 9999; }
function yt(h) { return 'https://www.youtube.com/@' + h; }

/* ---------- carrusel genérico ---------- */
function carrusel(track, prev, next, dots) {
  function paso() { var f = track.firstElementChild; return f ? f.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth; }
  function estado() {
    var max = track.scrollWidth - track.clientWidth - 2;
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max;
    if (dots) {
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      [].forEach.call(dots.children, function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
  }
  if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -Math.max(paso(), track.clientWidth - paso() * 0.5), behavior: 'smooth' }); });
  if (next) next.addEventListener('click', function () { track.scrollBy({ left: Math.max(paso(), track.clientWidth - paso() * 0.5), behavior: 'smooth' }); });
  if (dots) {
    dots.textContent = '';
    [].forEach.call(track.children, function (_, k) {
      var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ir a la imagen ' + (k + 1));
      b.addEventListener('click', function () { track.scrollTo({ left: k * track.clientWidth, behavior: 'smooth' }); });
      dots.appendChild(b);
    });
  }
  var t; track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(estado, 60); }, { passive: true });
  window.addEventListener('resize', estado);
  estado();
  return estado;
}

/* ---------- tarjetas de canales ---------- */
(function () {
  var cont = $('channels');
  CANALES.forEach(function (c) {
    var a = el('a', 'ch reveal'); a.href = yt(c.handle); a.target = '_blank'; a.rel = 'noopener';
    var top = el('div', 'ch-top'), img = el('img'); img.src = c.img; img.alt = ''; img.width = 46; img.height = 46; img.loading = 'lazy';
    var nm = el('div', 'ch-name'); nm.append(el('h3', null, c.nombre), el('span', null, '@' + c.handle));
    top.append(img, nm);
    var foot = el('div', 'ch-foot'), izq = el('span');
    c.subsEl = el('strong', null, nsubs(c.subs)); izq.append(c.subsEl, document.createTextNode(' suscriptores'));
    var pl = el('span', 'plat-yt'); pl.append(ico('youtube')); pl.firstChild.style.cssText = 'width:16px;height:16px';
    foot.append(izq, pl);
    a.append(top, el('p', null, c.desc), foot);
    cont.appendChild(a);
  });
  DIRECTOS.forEach(function (d) {
    var a = el('a', 'ch reveal'); a.href = d.url; a.target = '_blank'; a.rel = 'noopener';
    var top = el('div', 'ch-top'), lg = el('div', 'logo'); lg.style.background = d.color; lg.style.color = d.icono === 'kick' ? '#53fc18' : '#fff'; lg.append(ico(d.icono));
    var nm = el('div', 'ch-name'); nm.append(el('h3', null, d.nombre), el('span', null, d.usuario));
    top.append(lg, nm);
    var foot = el('div', 'ch-foot'); foot.append(el('span', null, 'Directos en vivo'));
    var pl = el('span', d.clase); pl.append(ico(d.icono)); pl.firstChild.style.cssText = 'width:16px;height:16px';
    foot.append(pl);
    a.append(top, el('p', null, d.desc), foot);
    cont.appendChild(a);
  });
  pintarTotal();
})();
function pintarTotal() {
  var t = CANALES.reduce(function (s, c) { return s + (c.subs || 0); }, 0);
  $('totalSubs').textContent = nsubs(t) + ' suscriptores en YouTube';
}

/* ---------- videos: pestañas + carrusel ---------- */
var vTrack = $('vTrack'), vEstado, canalActivo = CANALES[0];
(function () {
  var tabs = $('vTabs');
  CANALES.forEach(function (c, k) {
    var b = el('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', k ? 'false' : 'true');
    var im = el('img'); im.src = c.img; im.alt = ''; b.append(im, document.createTextNode(c.nombre));
    b.addEventListener('click', function () {
      [].forEach.call(tabs.children, function (x) { x.setAttribute('aria-selected', 'false'); });
      b.setAttribute('aria-selected', 'true'); canalActivo = c; pintarVideos();
    });
    tabs.appendChild(b);
  });
  vEstado = carrusel(vTrack, $('vPrev'), $('vNext'));
  pintarVideos();
})();
function pintarVideos() {
  var c = canalActivo; vTrack.textContent = ''; vTrack.scrollLeft = 0;
  $('vMore').href = yt(c.handle) + '/videos';
  if (c.fallo) {
    var f = el('div', 'vfail'), a = el('a', null, 'Ver los videos en YouTube'); a.href = yt(c.handle) + '/videos'; a.target = '_blank'; a.rel = 'noopener';
    f.append(document.createTextNode('No se pudieron cargar los videos. '), a); vTrack.appendChild(f);
  } else if (!c.videos) {
    for (var i = 0; i < 4; i++) { var s = el('div', 'vid sk'); s.append(el('div', 'thumb'), el('div', 'vt')); vTrack.appendChild(s); }
  } else {
    c.videos.slice(0, POR_CANAL).forEach(function (v) {
      var a = el('a', 'vid'); a.href = 'https://www.youtube.com/watch?v=' + v.id; a.target = '_blank'; a.rel = 'noopener';
      var th = el('div', 'thumb'), im = el('img'); im.src = v.thumb || 'https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg'; im.alt = ''; im.loading = 'lazy';
      th.append(im); if (v.short) th.append(el('span', 'badge', 'Short'));
      var meta = []; if (v.vistas != null) meta.push(vistas(v.vistas)); if (v.fecha) meta.push(hace(v.fecha));
      a.append(th, el('p', 'vt', v.titulo), el('p', 'vm', meta.join(' · ')));
      vTrack.appendChild(a);
    });
  }
  if (vEstado) setTimeout(vEstado, 30);
}
function listo(c, vids) { if (vids && vids.length) c.videos = vids; else c.fallo = true; if (c === canalActivo) pintarVideos(); }

function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function pedir(u) {
  for (var k = 0; k < 3; k++) {
    var r = await fetch(u); if (r.ok) return r.json();
    if (!((r.status === 403 || r.status === 429 || r.status >= 500) && k < 2)) throw new Error('api ' + r.status);
    await esperar(700 * (k + 1));
  }
}
async function rss(c) {
  var feed = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + c.id;
  var r = await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(feed));
  if (!r.ok) throw new Error('rss ' + r.status);
  var j = await r.json();
  var v = (j.items || []).map(function (n) {
    var m = /[?&]v=([\w-]{11})/.exec(n.link || '');
    return m ? { id: m[1], titulo: n.title, fecha: new Date((n.pubDate || '').replace(' ', 'T') + 'Z') } : null;
  }).filter(Boolean);
  if (!v.length) throw new Error('rss vacío');
  listo(c, v);
}
async function conApi(key) {
  var B = 'https://www.googleapis.com/youtube/v3/', K = '&key=' + key;
  var ch = await pedir(B + 'channels?part=statistics,contentDetails&id=' + CANALES.map(function (c) { return c.id; }).join(',') + K), por = {};
  (ch.items || []).forEach(function (i) { por[i.id] = i; });
  await Promise.all(CANALES.map(async function (c) {
    var it = por[c.id];
    if (!it) { try { await rss(c); } catch (e) { listo(c); } return; }
    var st = it.statistics;
    if (st && !st.hiddenSubscriberCount && st.subscriberCount) { c.subs = +st.subscriberCount; c.subsEl.textContent = nsubs(c.subs); pintarTotal(); }
    try {
      var pl = await pedir(B + 'playlistItems?part=snippet&maxResults=' + POR_CANAL + '&playlistId=' + it.contentDetails.relatedPlaylists.uploads + K);
      var items = pl.items || [], ids = items.map(function (o) { return o.snippet.resourceId.videoId; }), det = {};
      if (ids.length) { try { (await pedir(B + 'videos?part=statistics,contentDetails&id=' + ids.join(',') + K)).items.forEach(function (o) { det[o.id] = o; }); } catch (e) {} }
      listo(c, items.map(function (o) {
        var id = o.snippet.resourceId.videoId, d = det[id] || {}, th = o.snippet.thumbnails || {};
        return { id: id, titulo: o.snippet.title, thumb: (th.medium || th.default || {}).url, fecha: new Date(o.snippet.publishedAt),
          vistas: d.statistics && d.statistics.viewCount != null ? +d.statistics.viewCount : null,
          short: d.contentDetails ? dur(d.contentDetails.duration) <= 180 : false };
      }));
    } catch (e) { try { await rss(c); } catch (e2) { listo(c); } }
  }));
}
(async function () {
  var key = window.SITE && window.SITE.API_KEY;
  try { if (!key) throw 0; await conApi(key); }
  catch (e) { await Promise.all(CANALES.filter(function (c) { return !c.videos; }).map(function (c) { return rss(c).catch(function () { listo(c); }); })); }
})();

/* ---------- Minecraft: carrusel de imágenes ---------- */
(function () {
  var t = $('mcTrack'), estado = carrusel(t, $('mcPrev'), $('mcNext'), $('mcDots'));
  /* avanza solo cada 5 s (no se detiene con el cursor) */
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(function () {
    var n = t.children.length, i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth));
    t.scrollTo({ left: ((i + 1) % n) * t.clientWidth, behavior: 'smooth' });
  }, 5000);
})();

/* ---------- emotes ---------- */
(function () {
  var m = $('emove');
  for (var v = 0; v < 2; v++) for (var k = 1; k <= EMOTES; k++) {
    var im = el('img'); im.src = 'img/emotes/emote-' + String(k).padStart(2, '0') + '.png'; im.alt = v ? '' : 'Emote ' + k; im.loading = 'lazy'; im.draggable = false;
    if (v) im.setAttribute('aria-hidden', 'true'); m.appendChild(im);
  }
  m.style.setProperty('--dur', EMOTES * 3 + 's');
})();

/* ---------- horario: próximo directo, semana y mes ---------- */
(function () {
  var H = window.HORARIO || {}, ZONA = H.zona || 'Hora de México (CDMX)', SEM = H.semanal || {}, FEC = H.fechas || {};
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  function clave(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function de(d) { return FEC[clave(d)] || SEM[d.getDay()] || null; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  /* hora de CDMX (UTC-6 todo el año) a fecha real */
  function inicio(d, e) {
    var m = /^(\d{1,2}):(\d{2})/.exec(e.hora24 || ''); if (!m) return null;
    return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), +m[1] + 6, +m[2]));
  }
  var hoy = new Date(); hoy.setHours(0, 0, 0, 0);

  /* próximo directo */
  (function () {
    var ahora = Date.now();
    for (var k = 0; k < 21; k++) {
      var d = new Date(hoy); d.setDate(hoy.getDate() + k);
      var e = de(d); if (!e) continue;
      var ini = inicio(d, e); if (ini && ahora > ini.getTime() + 3 * 3600e3) continue;
      var vivo = ini && ahora >= ini.getTime();
      var cov = $('nextCover');
      if (e.portada) { cov.classList.remove('noimg'); cov.style.backgroundImage = 'url("' + e.portada + '")'; }
      $('nextTag').textContent = vivo ? 'Hoy' : (k === 0 ? 'Hoy' : k === 1 ? 'Mañana' : 'Próximo directo');
      $('nextGame').textContent = e.juego;
      var w = $('nextWhen'); w.textContent = '';
      var b = el('b', null, k < 2 ? (k ? 'Mañana' : 'Hoy') : cap(d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })));
      w.append(b, document.createTextNode(' · ' + e.hora + ' (CDMX)'));
      if (ini) {
        var loc = ini.toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit' });
        var cdmx = ini.toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Mexico_City' });
        if (loc !== cdmx) $('nextLocal').textContent = 'En tu hora: ' + loc;
        else if (!vivo) { var h = Math.round((ini - ahora) / 36e5); if (h >= 1 && h < 24) $('nextLocal').textContent = 'Empieza en unas ' + h + (h === 1 ? ' hora' : ' horas'); }
      }
      return;
    }
    $('nextGame').textContent = 'Horario por anunciar';
    $('nextWhen').textContent = 'Revisa mis redes para el próximo directo.';
  })();

  /* ¿de verdad está en vivo? Se le pregunta a Twitch (decapi.me); sin respuesta no se dice nada */
  function revisarVivo() {
    fetch('https://decapi.me/twitch/uptime/alexitofs', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (!/^\s*\d+\s*(day|hour|minute|second)/i.test(t)) { if (/offline/i.test(t) && document.querySelector('.next.vivo')) location.reload(); return; }
      if (document.querySelector('.next.vivo')) return;
      $('next').classList.add('vivo'); $('next').setAttribute('aria-label', 'En vivo ahora');
      $('nextTag').textContent = 'En vivo ahora'; $('nextTag').classList.add('is-live'); $('nextLocal').textContent = '';
      $('nextWhen').textContent = 'Estoy en directo, ¡pásale!';
      var a = el('a', 'btn btn-main ver', 'Ver el directo'); a.href = 'https://www.twitch.tv/alexitofs'; a.target = '_blank'; a.rel = 'noopener';
      $('nextWhen').after(a);
      fetch('https://decapi.me/twitch/game/alexitofs').then(function (r) { return r.ok ? r.text() : ''; }).then(function (g) { if (g && g.length < 60 && !/error|not found/i.test(g)) $('nextGame').textContent = g; }).catch(function () {});
    }).catch(function () {});
  }
  revisarVivo(); setInterval(function () { if (!document.hidden) revisarVivo(); }, 180000);

  /* semana */
  var semana = new Date(hoy); /* la tira empieza hoy y muestra 7 días */
  function pintarSemana() {
    var w = $('week'); w.textContent = '';
    var fin = new Date(semana); fin.setDate(semana.getDate() + 6);
    var mismo = semana.getMonth() === fin.getMonth();
    var rango = semana.getDate() + (mismo ? '' : ' de ' + MESES[semana.getMonth()]) + ' al ' + fin.getDate() + ' de ' + MESES[fin.getMonth()];
    $('weekLabel').textContent = (+semana === +hoy ? 'Próximos 7 días · ' : '') + 'Del ' + rango;
    for (var k = 0; k < 7; k++) {
      var d = new Date(semana); d.setDate(semana.getDate() + k);
      var e = de(d), card = el(e ? 'button' : 'div', 'day' + (e ? '' : ' off') + (+d === +hoy ? ' today' : ''));
      if (e) card.type = 'button';
      var h = el('div', 'day-h'); h.append(el('span', null, +d === +hoy ? 'Hoy' : DIAS[d.getDay()]), el('b', null, d.getDate()));
      var cv = el('div', 'day-cover'); if (e && e.portada) cv.style.backgroundImage = 'url("' + e.portada + '")'; if (!e) cv.textContent = 'Sin directo';
      var bd = el('div', 'day-b');
      if (e) { bd.append(el('strong', null, e.juego), el('span', null, e.hora)); card.setAttribute('aria-label', DIAS[d.getDay()] + ' ' + d.getDate() + ': ' + e.juego + ', ' + e.hora); }
      else bd.append(el('strong', null, 'Descanso'));
      card.append(h, cv, bd);
      if (e) (function (d, e) { card.addEventListener('click', function () { abrir(); detalle(d, e); }); })(d, e);
      w.appendChild(card);
    }
  }
  $('wPrev').addEventListener('click', function () { semana.setDate(semana.getDate() - 7); pintarSemana(); });
  $('wNext').addEventListener('click', function () { semana.setDate(semana.getDate() + 7); pintarSemana(); });
  pintarSemana();
  $('calNote').textContent = 'Horarios en ' + ZONA + '. Toca un día para ver los detalles.';

  /* mes (modal) */
  var ov = $('mOverlay'), mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1), antes = null;
  function pintarMes() {
    $('mTitle').textContent = cap(MESES[mes.getMonth()]) + ' ' + mes.getFullYear();
    var g = $('mGrid'); g.textContent = '';
    ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].forEach(function (x) { g.appendChild(el('div', 'm-dow', x)); });
    var vacios = (new Date(mes.getFullYear(), mes.getMonth(), 1).getDay() + 6) % 7, n = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    for (var k = 0; k < vacios; k++) g.appendChild(el('div', 'm-day empty'));
    for (var i = 1; i <= n; i++) {
      var d = new Date(mes.getFullYear(), mes.getMonth(), i), e = de(d);
      var c = el(e ? 'button' : 'div', 'm-day' + (e ? ' has' : '') + (+d === +hoy ? ' today' : ''));
      c.append(el('span', 'n', i));
      if (e) { c.type = 'button'; c.append(el('span', 'g', e.juego)); c.setAttribute('aria-label', 'Día ' + i + ': ' + e.juego + ', ' + e.hora);
        (function (d, e) { c.addEventListener('click', function () { detalle(d, e); }); })(d, e); }
      g.appendChild(c);
    }
  }
  function detalle(d, e) {
    var cv = $('dCover'); cv.style.backgroundImage = e.portada ? 'url("' + e.portada + '")' : '';
    $('dName').textContent = e.juego; $('dTime').textContent = e.hora; $('dZone').textContent = ZONA;
    $('dDate').textContent = cap(d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }));
    $('mCal').hidden = true; $('mDetail').hidden = false; $('dBack').focus();
  }
  function volver() { $('mDetail').hidden = true; $('mCal').hidden = false; }
  function abrir() { antes = document.activeElement; volver(); pintarMes(); ov.classList.add('open'); document.body.style.overflow = 'hidden'; $('mClose').focus(); }
  function cerrar() { ov.classList.remove('open'); document.body.style.overflow = ''; if (antes) antes.focus(); }
  $('openMonth').addEventListener('click', function () { mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1); abrir(); });
  $('mClose').addEventListener('click', cerrar);
  $('dBack').addEventListener('click', volver);
  $('mPrev').addEventListener('click', function () { mes.setMonth(mes.getMonth() - 1); pintarMes(); });
  $('mNext').addEventListener('click', function () { mes.setMonth(mes.getMonth() + 1); pintarMes(); });
  ov.addEventListener('click', function (ev) { if (ev.target === ov) cerrar(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && ov.classList.contains('open')) { if (!$('mDetail').hidden) volver(); else cerrar(); } });
})();

/* ---------- variantes index2.html, etc.: enlaces a su contacto/fanarts/beneficios ---------- */
(function () {
  var m = /\/index([^\/]*)\.html$/i.exec(location.pathname); if (!m || !m[1]) return;
  [].forEach.call(document.querySelectorAll('[data-var]'), function (a) { a.href = a.getAttribute('data-var') + m[1] + '.html'; });
})();

/* ---------- enlaces directos a un apartado (index.html#beneficios): baja cuando ya se armó la página ---------- */
(function () {
  var d = location.hash && document.getElementById(location.hash.slice(1)); if (!d) return;
  function bajar() { d.scrollIntoView({ behavior: 'instant', block: 'start' }); }
  bajar();
  if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(bajar, 50); }, { once: true });
})();

/* ---------- aparición suave al bajar ---------- */
(function () {
  document.documentElement.classList.add('js');
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .1 });
  els.forEach(function (e) { io.observe(e); });
})();
