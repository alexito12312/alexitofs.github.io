// Pantallas, bloques, sonido y progreso.
{
const $ = i => document.getElementById(i);
const svg = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/>${x}</svg>`;
const ESTRELLA = 'M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z';
const estrella = si => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ESTRELLA}" fill="${si ? '#ffb91f' : '#cfc9dc'}" stroke="${si ? '#d98f00' : '#b9b2c9'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const figura = c => `<svg viewBox="0 0 24 24" aria-hidden="true" stroke="#fff" stroke-width="2.2" stroke-linejoin="round">${{ b: '<circle cx="12" cy="12" r="9" fill="#2f7df0"/>', r: '<path d="M12 3l10 17H2z" fill="#e8433f"/>', y: '<rect x="3.5" y="3.5" width="17" height="17" rx="2" fill="#ffc21a"/>' }[c]}</svg>`;
const OJO = 'M3 6.500S6.500 2 12 2s9 4.500 9 4.500S17.500 11 12 11 3 6.500 3 6.500zM12 6.500v.01';
const SEN = { o: 'obstaculo()', p: 'libre()', i: 'libre_izquierda()', d: 'libre_derecha()' };
const BLOQUES = {
  F: ['Avanza', svg('M12 20V5M5.5 11 12 4.5l6.500 6.500')],
  L: ['Izquierda', svg('M19 20v-6a5 5 0 0 0-5-5H5M10 4 5 9l5 5')],
  R: ['Derecha', svg('M5 20v-6a5 5 0 0 1 5-5h9M14 4l5 5-5 5')],
  J: ['Salta', svg('M4 19C4 6 17 3 18.500 15M13 12l5.500 4L22 10.500')],
  N: ['Repite', svg('M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5')],
  U: ['Mientras', svg('M6 21V4h12l-3 4 3 4H6')],
  T: ['Truco', svg(ESTRELLA)],
  A: ['pasos =', svg('M5 8.500h14M5 15.500h14')], M: ['pasos + 1', svg('M12 5v14M5 12h14')], D: ['pasos - 1', svg('M5 12h14')],
  V: ['Repite pasos', svg('M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5')],
  X: ['Si no', svg('M12 21v-7M12 14 5 7M12 14l7-7M5 12V7h5M14 7h5v5')],
  o: ['Si obstáculo', svg('M4 8h16v7H4zM7 15v5M17 15v5M9 8l-3 7M15 8l-3 7')],
  p: ['Si libre', svg(OJO + 'M12 22v-7M8.500 18l3.500-3.500 3.500 3.500')], i: ['Libre izquierda', svg(OJO + 'M19 18.500H6M9.500 15 6 18.500 9.500 22')], d: ['Libre derecha', svg(OJO + 'M5 18.500h13M14.500 15l3.500 3.500-3.500 3.500')],
  _: ['Falta', '<b>?</b>'],
  b: ['Si azul', figura('b')], r: ['Si rojo', figura('r')], y: ['Si amarillo', figura('y')],
};
document.querySelectorAll('.volver').forEach(b => { b.innerHTML = svg('M15 5l-7 7 7 7').replace('<svg', '<svg width="26" height="26"'); b.onclick = () => ir(b.dataset.ir === 'mapa' && niv && niv.libre ? 'taller' : b.dataset.ir); });

// ---------- Progreso ----------
let G0 = { est: {}, mascota: 'zorro', son: true, voz: true, codigo: true, tiene: [], puesto: {}, niveles: [], rep: {} };
try { Object.assign(G0, JSON.parse(localStorage.getItem('cubicodigo') || '{}')); } catch (e) {}
const guardar = () => { try { localStorage.setItem('cubicodigo', JSON.stringify(G0)); } catch (e) {} };
const TIPOS = {
  predice: ['Predecir', svg('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', '<circle cx="12" cy="12" r="2.500"/>')],
  completa: ['Completar', svg('M4 20l1-5L16 4l4 4L9 19z')],
  ordena: ['Ordenar', svg('M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4')],
};
const clave = (w, n) => w + '-' + MUNDOS[w].niveles[n].id, total = () => Object.values(G0.est).reduce((a, b) => a + b, 0);
const hechos = w => MUNDOS[w].niveles.filter((_, i) => G0.est[clave(w, i)]).length, PIDE = 6;
// quien ya jugó la versión de 6 niveles por mundo conserva los mundos que tenía abiertos
if (!G0.v) { G0.abre = MUNDOS.map((_, w) => w).filter(w => w && hechos(w - 1) >= 4); G0.v = 2; guardar(); }
const abierto = (w, n) => !!G0.est[clave(w, n)] || (n ? !!G0.est[clave(w, n - 1)] : !w || G0.abre.includes(w) || hechos(w - 1) >= PIDE);

// Repasos: G0.rep[mundo][reto] = { f: fallos, ok }. Se abren al completar todos los niveles del mundo.
const repasoAbierto = w => hechos(w) === MUNDOS[w].niveles.length, notaR = (w, i) => (G0.rep[w] || [])[i] || { f: 0, ok: 0 };
const falta = w => REPASOS[w].findIndex((_, i) => !notaR(w, i).ok);      // -1 = repaso completo
const anotar = (w, i, f, ok) => { (G0.rep[w] = G0.rep[w] || [])[i] = { f, ok }; guardar(); };
const CUESTA = 3;                                                        // con 3 fallos o más, el tema necesita práctica

// ---------- Sonido y voz ----------
let ac;
const nota = (f, t = 0, d = .12, tipo = 'triangle', v = .16) => {
  if (!G0.son) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t;
    o.type = tipo; o.frequency.setValueAtTime(Array.isArray(f) ? f[0] : f, a); if (Array.isArray(f)) o.frequency.exponentialRampToValueAtTime(f[1], a + d);
    g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.001, a + d); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + d);
  } catch (e) {}
};
const SON = {
  toca: () => nota(520, 0, .08), quita: () => nota([420, 260], 0, .1), no: () => nota([220, 160], 0, .18, 'square', .07),
  F: () => nota([300, 380], 0, .1), L: () => nota([440, 520], 0, .1), R: () => nota([520, 440], 0, .1), J: () => nota([300, 760], 0, .24),
  come: () => { nota(780, 0, .1); nota(1170, .08, .16); }, mal: () => { nota([330, 180], 0, .28); nota([220, 120], .16, .34); },
  gana: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * .12, .24)),
};
const callar = () => { try { speechSynthesis.cancel(); } catch (e) {} };
const decir = (t, fuerza) => {
  callar(); if (!G0.voz && !fuerza) return;
  try { const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)); u.voice = v.find(x => /MX|US|419/.test(x.lang)) || v[0] || null; u.lang = u.voice ? u.voice.lang : 'es-MX'; u.rate = .95; u.pitch = 1.2; speechSynthesis.speak(u); } catch (e) {}
};
const globo = (t, mal, voz = true) => { $('globo-t').textContent = t; $('globo').classList.toggle('mal', !!mal); if (voz) decir(t); requestAnimationFrame(E.encajar); };
$('globo').onclick = () => decir($('globo-t').textContent, true);

// ---------- Pantallas ----------
let pantalla = 'inicio', fotosM, fotosP, mio = null, lecTurno = 0;
function ir(p) {
  lecTurno++; parar(); callar(); pantalla = p; cerrar();
  document.querySelectorAll('.pantalla').forEach(e => e.classList.toggle('ver', e.id === p));
  E.oculto = p === 'mapa' || p === 'mascotas' || p === 'taller'; E.ropa = G0.puesto; $('lienzo').style.visibility = E.oculto ? 'hidden' : '';
  const tema = p === 'juego' || p === 'leccion' ? MUNDOS[W] : p === 'creador' ? MUNDOS[mio.mundo] : p === 'tienda' ? { fondo: '#e0679b', oscuro: '#9c3262' } : { fondo: '#3498db', oscuro: '#1c5f91' };
  color(tema.fondo, tema.oscuro);
  document.querySelectorAll('.total').forEach(e => e.innerHTML = estrella(1) + total());
  if (p === 'inicio') E.portada(G0.mascota);
  if (p === 'mapa') pintarMapa();
  if (p === 'mascotas') pintarMascotas();
  if (p === 'tienda') abrirTienda();
  if (p === 'taller') pintarTaller();
  if (p === 'creador') pintarCreador();
}
const color = (a, b) => { const s = document.documentElement.style; s.setProperty('--fondo', a); s.setProperty('--oscuro', b); document.querySelector('meta[name=theme-color]').content = a; };
function pintarMapa() {
  fotosM = fotosM || E.fotos([[0, 'alto', 1], [1, 'alto', 2], [2, 'alto', 0], [3, 'alto', 0], [4, 'bajo', 1], [5, 'alto', 0], [6, 'alto', 0]].map(([w, t, i]) => ({ g: hacerDeco(w, t, i), d: w === 4 ? 2.9 : 4.4, y: w === 4 ? .32 : .55 })), 264, 216);
  let sigue = null;
  MUNDOS.forEach((w, i) => w.niveles.forEach((_, j) => { if (!sigue && abierto(i, j) && !G0.est[clave(i, j)]) sigue = i + '-' + j; }));
  const conRepaso = MUNDOS.findIndex((_, i) => repasoAbierto(i) && falta(i) >= 0 && !(MUNDOS[i + 1] && hechos(i + 1)));
  if (conRepaso >= 0) sigue = 'R' + conRepaso;
  const nivel = (i, l, j) => {
    const e = G0.est[clave(i, j)] || 0, a = abierto(i, j), t = TIPOS[l.tipo];
    return `<button data-n="${i}-${j}" class="${sigue === i + '-' + j ? 'sigue' : ''}" ${a ? '' : 'disabled'} aria-label="Nivel ${j + 1}${t ? ', ' + t[0] : ''}${a ? `, ${e} de 3 estrellas` : ', cerrado'}">${t ? `<span class="tp">${t[1]}</span>` : ''}${j + 1}${a ? `<span class="est">${[1, 2, 3].map(k => estrella(k <= e)).join('')}</span>` : ''}</button>`;
  };
  $('mundos').innerHTML = `<p class="nota clave">${Object.values(TIPOS).map(t => `<span>${t[1]}${t[0]}</span>`).join('')}</p>` + MUNDOS.map((w, i) => `<section class="mundo" style="background:${w.oscuro}"><div><div class="cab"><img src="${fotosM[i]}" alt=""><div><h3>${w.nombre}</h3><p>${w.idea}</p></div>${abierto(i, 0) ? `<button class="suave" data-lec="${i}">Lección</button>` : ''}</div><div class="niveles" style="grid-template-columns:repeat(${w.niveles.length / 2},minmax(0,1fr))">${w.niveles.map((l, j) => nivel(i, l, j)).join('')}</div><button data-rep="${i}" class="repaso ${sigue === 'R' + i ? 'sigue' : ''}" ${repasoAbierto(i) ? '' : 'disabled'}><b>Repaso</b>${repasoAbierto(i) ? `<span aria-label="${REPASOS[i].filter((_, j) => notaR(i, j).ok).length} de 3 retos resueltos">${REPASOS[i].map((_, j) => `<i class="${notaR(i, j).ok ? 'ok' : ''}">${notaR(i, j).ok ? svg('M5 13l5 5L20 7') : j + 1}</i>`).join('')}</span>` : `<small>Termina los ${w.niveles.length} niveles</small>`}</button>${abierto(i, 0) ? '' : `<p style="margin-top:10px">Completa ${PIDE} niveles de ${MUNDOS[i - 1].nombre} para entrar.</p>`}</div></section>`).join('');
  const s = $('mundos').querySelector('.sigue'); if (s) s.closest('.mundo').scrollIntoView({ block: 'center' });
}
$('mundos').onclick = e => { const k = e.target.closest('[data-lec]'); if (k) { SON.toca(); return leccion(+k.dataset.lec); } const r = e.target.closest('[data-rep]'); if (r) { if (r.disabled) return; const w = +r.dataset.rep, i = falta(w); SON.toca(); return i < 0 ? resumen(w) : repaso(w, i); } const b = e.target.closest('[data-n]'); if (b && !b.disabled) { SON.toca(); abrir(...b.dataset.n.split('-').map(Number)); } };
function pintarMascotas() {
  fotosP = fotosP || E.fotos(MASCOTAS.map(p => ({ g: hacerMascota(p.id), d: 3.2, y: .52 })), 220, 220);
  const t = total();
  $('lista-mascotas').innerHTML = MASCOTAS.map((p, i) => `<button data-m="${p.id}" class="${p.id === G0.mascota ? 'puesta' : ''}" ${t >= p.pide ? '' : 'disabled'}><img src="${fotosP[i]}" alt="">${t >= p.pide ? p.nombre : p.pide + ' estrellas'}</button>`).join('');
}
$('lista-mascotas').onclick = e => { const b = e.target.closest('[data-m]'); if (b && !b.disabled) { G0.mascota = b.dataset.m; guardar(); SON.come(); pintarMascotas(); } };
// ---------- Edad: sólo se guarda en este aparato y elige cómo empezar ----------
let trasEdad = null;
function pedirEdad(luego) {
  trasEdad = luego; const f = t => `<span class="ico ${t}">${BLOQUES[t][1]}</span>`;
  abrirT(`<h2 id="t-titulo">¿Cuántos años tienes?</h2><div class="edades"><button data-a="edad" data-e="peque"><span class="muestra">${f('F')}${f('R')}${f('J')}</span><b>5 a 7</b><small>Con dibujos</small></button><button data-a="edad" data-e="grande"><span class="muestra cod">${colorea('repetir 3 veces:\n  avanzar()')}</span><b>8 o más</b><small>Con código</small></button></div>`); decir('¿Cuántos años tienes?');
}
$('b-edad').onclick = () => { SON.toca(); pedirEdad(null); };
$('jugar').onclick = () => { SON.toca(); if (!G0.edad && !total()) pedirEdad(() => abrir(0, 0)); else ir('mapa'); };
$('ir-mascotas').onclick = () => { SON.toca(); ir('mascotas'); };
for (const [id, k] of [['b-sonido', 'son'], ['b-voz', 'voz']]) { const p = () => $(id).setAttribute('aria-pressed', G0[k]); p(); $(id).onclick = () => { G0[k] = !G0[k]; guardar(); p(); callar(); SON.toca(); }; }

// ---------- Nivel ----------
let W = 0, N = 0, niv, mapa, mapas = [], tab = 0, listos = [], prog = [], truco = [], sel = null, caja_ = 'main', roto = null, corre = 0, fallos = 0, ayudado = false, elegida = null, porPaso = false, suelta = null;
const usados = () => contar(prog) + contar(truco), usaTruco = () => niv.usa.includes('T') || !!niv.fn;
const inicial = () => { prog = leer(niv.base || niv.mal || ''); truco = leer(niv.tipo ? niv.baseFn || niv.fn || '' : ''); };
const huecoLibre = (l = [...truco, ...prog]) => { for (const b of l) { if (b.t === '_') return b; const r = b.b && huecoLibre(b.b); if (r) return r; } return null; };
function abrir(w, n, dato, libre, vista) {
  if (!libre && !n && !dato && !vista && !G0.est[clave(w, 0)]) return leccion(w, true);
  W = w; N = n; niv = libre || MUNDOS[w].niveles[n]; mapas = tableros(niv); mapa = mapas[tab = 0]; listos = []; fallos = 0; ayudado = !!(dato && dato.ayudado); sel = roto = null; caja_ = usaTruco() ? 'fn' : 'main';
  if (niv.tipo === 'predice') { prog = leer(niv.sol); truco = leer(niv.fn || ''); } else inicial();
  if (dato && niv.tipo !== 'predice') { prog = leer(dato.prog); truco = leer(dato.fn); }
  elegida = null; if (niv.tipo === 'completa') sel = (huecoLibre() || {}).id;
  $('juego').dataset.tipo = niv.tipo || 'escribe'; ampliar(false);
  ir('juego'); $('titulo').textContent = libre && libre.repaso ? `Repaso, reto ${libre.repaso[1] + 1} de 3` : libre ? libre.libre.nombre : `${MUNDOS[w].nombre}, nivel ${n + 1}`;
  const nu = niv.usa.length, cols = nu > 4 ? Math.ceil(nu / 2) : nu || 2;     // hasta 8 órdenes caben en botones grandes
  $('paleta').style.gridTemplateColumns = `repeat(${cols},minmax(0,${niv.usa ? 124 : 150}px))`; $('paleta').dataset.cols = cols; $('paleta').dataset.pocas = nu < 5;
  pintarPaleta(); pintar(); verTablero(0); globo(niv.di);
}
// Niveles con varios tableros: el mismo código tiene que ganar en todos.
function verTablero(i) { tab = i; mapa = mapas[i]; E.tablero(W, N + i * 31, mapa, G0.mascota); pintarTabs(); }
function pintarTabs() {
  $('tableros').hidden = mapas.length < 2;
  $('tableros').innerHTML = mapas.map((_, i) => `<button data-tab="${i}" class="${listos[i] ? 'listo' : ''}" aria-current="${i === tab}" aria-label="Tablero ${i + 1}${listos[i] ? ', resuelto' : ''}">${listos[i] ? svg('M5 13l5 5L20 7') : i + 1}</button>`).join('');
}
$('tableros').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b || corre || +b.dataset.tab === tab) return; SON.toca(); verTablero(+b.dataset.tab); };
// En modo código cada orden es una línea de texto; en modo bloques, un icono.
const CORTO = { F: 'avanzar', L: 'izquierda', R: 'derecha', J: 'saltar', T: 'truco', N: 'repetir', U: 'mientras', V: 'repetir pasos', A: 'pasos =', M: 'pasos + 1', D: 'pasos - 1', b: 'si azul', r: 'si rojo', y: 'si amarillo', X: 'si no', o: 'si obstáculo', p: 'si libre', i: 'si libre izquierda', d: 'si libre derecha' };
function pintarPaleta() {
  $('paleta').innerHTML = niv.tipo === 'ordena' ? [['Subir', 'M12 20V5M5.500 11 12 4.500l6.500 6.500', -1], ['Bajar', 'M12 4v15M5.500 13l6.500 6.500 6.500-6.500', 1]].map(([t, d, k]) => `<button class="ficha mv" data-mover="${k}">${svg(d)}<span>${t}</span></button>`).join('') : [...niv.usa].map(t => `<button class="ficha ${t}" data-t="${t}">${BLOQUES[t][1]}<span>${G0.codigo ? CORTO[t] : BLOQUES[t][0]}</span></button>`).join('');
  document.querySelectorAll('[data-modo]').forEach(b => b.setAttribute('aria-current', !!+b.dataset.modo === !!G0.codigo));
}
$('modo').onclick = e => { const b = e.target.closest('[data-modo]'); if (!b || corre) return; G0.codigo = !!+b.dataset.modo; guardar(); SON.toca(); pintarPaleta(); pintar(); requestAnimationFrame(E.encajar); };
const boton = b => niv.tipo && !b.q ? (G0.codigo ? `<u class="vn">${b.n}</u>` : `<span class="num">${b.n}</span>`) : `<button class="num" data-num="${b.id}" aria-label="Valor ${b.n}. Tocar para cambiar">${b.n}</button>`;
const linea = b => ({ _: '¿qué falta aquí?', N: `<i>repetir</i> ${boton(b)} <i>veces</i>:`, V: '<i>repetir</i> pasos <i>veces</i>:', U: '<i>mientras no</i> meta():', A: `pasos = ${boton(b)}`, M: 'pasos = pasos + <u>1</u>', D: 'pasos = pasos - <u>1</u>', X: '<i>si no</i>:' })[b.t] || (SEN[b.t] && `<i>si</i> ${SEN[b.t]}:`) || (SI[b.t] ? `<i>si</i> casilla == <s>"${SI[b.t]}"</s>:` : COD[b.t]);
const html = b => G0.codigo ? `<div class="blq lin ${b.b ? 'cont' : ''} ${b.h ? 'falta' : ''} ${sel === b.id ? 'elegido' : ''} ${roto === b.id ? 'roto' : ''}" data-id="${b.id}" tabindex="0" role="button"><span class="ren"><span class="ico ${b.t}">${BLOQUES[b.t][1]}</span><code>${linea(b)}</code></span>${b.b ? `<div class="listab" data-l="${b.id}">${b.b.map(html).join('') || '<span class="vacio">pon código aquí adentro</span>'}</div>` : ''}</div>` : bloque(b);
const bloque = b => `<div class="blq ${b.t} ${b.b ? 'cont' : ''} ${b.h ? 'falta' : ''} ${sel === b.id ? 'elegido' : ''} ${roto === b.id ? 'roto' : ''}" data-id="${b.id}" tabindex="0" role="button" aria-label="${BLOQUES[b.t][0]}${b.n ? ' ' + b.n + ' veces' : ''}">${BLOQUES[b.t][1]}${b.n ? boton(b) : ''}${b.b ? `<div class="listab" data-l="${b.id}">${b.b.map(html).join('') || '<span class="vacio">aquí</span>'}</div>` : ''}</div>`;
// Mano guía: en el primer nivel de cada idea señala lo que sigue, una orden a la vez.
const enFila = l => l.flatMap(b => [b, ...(b.b ? enFila(b.b) : [])]), GUIADOS = ['0-2', '4-1', '6-1'];
function guia() {
  if (niv.libre || niv.repaso || niv.tipo || niv.mal || fallos || corre || G0.est[clave(W, N)]) return null;
  if (N !== MUNDOS[W].niveles.findIndex(n => !n.tipo && !n.mal) && !GUIADOS.includes(clave(W, N))) return null;
  const va = enFila([...truco, ...prog]), meta = enFila([...leer(niv.fn || ''), ...leer(niv.sol)]);
  if (va.length > meta.length || va.some((b, i) => b.t !== meta[i].t)) return null;
  const num = va.find((b, i) => b.n !== meta[i].n); if (num) return document.querySelector(`#programa [data-num="${num.id}"]`);
  return va.length === meta.length ? $('probar') : $('paleta').querySelector(`[data-t="${meta[va.length].t}"]`);
}
setInterval(() => {
  const g = pantalla === 'juego' && !corre && $('velo').hidden && !ar && document.querySelector('.guia'), q = g && g.getBoundingClientRect(); $('mano').hidden = !q;
  if (q) { $('mano').style.left = q.left + q.width / 2 + 'px'; $('mano').style.top = q.top + q.height * .8 + 'px'; }
}, 150);
// Al poner o tocar un giro, se ve en el tablero dónde y hacia qué lado girará.
function verGiro(b) {
  if (!b || !'LR'.includes(b.t) || corre) return;
  for (const ev of ejecutar(mapa, prog, truco)) { if (ev.k === '_') return; if (ev.id === b.id && ev.a) return E.giro(ev.de, ev.a); }
}
function pintar() {
  const u = usados();
  const c = (k, t, l, v) => `<div class="caja ${k === 'fn' ? 'truco' : ''} ${caja_ === k && usaTruco() && !niv.tipo ? 'meta' : ''}" data-caja="${k}">${t ? `<b>${t}</b>` : ''}<div class="listab" data-l="${k}">${l.map(html).join('') || `<span class="vacio">${v}</span>`}</div></div>`;
  $('programa').innerHTML = (usaTruco() ? c('fn', G0.codigo ? '<code><i>definir</i> truco():</code>' : 'Mi truco', truco, 'Pon aquí los pasos del truco') : '') + c('main', '', prog, G0.codigo ? 'Toca una orden para escribir tu código' : 'Toca o arrastra bloques');
  $('programa').className = G0.codigo ? 'codigo' : ''; $('cuenta').innerHTML = niv.tipo ? TIPOS[niv.tipo][1] + TIPOS[niv.tipo][0] : `${u}/${niv.max} ${G0.codigo ? 'líneas' : 'bloques'}`; $('valor').hidden = true;
  $('cuenta').style.color = !niv.tipo && u >= niv.max ? '#b3261e' : '';
  $('juego').classList.toggle('escribiendo', !niv.tipo && u > 3);      // con código largo, la instrucción deja su lugar al tablero
  document.querySelectorAll('.guia').forEach(e => e.classList.remove('guia'));
  const g = guia(); if (g) g.classList.add('guia');
}
const listaDe = k => k === 'main' ? prog : k === 'fn' ? truco : (buscar(+k) || {}).b.b;
function buscar(id, l) {              // {b: bloque, l: lista donde está, i: posición}
  for (const s of l ? [l] : [prog, truco]) for (let i = 0; i < s.length; i++) { if (s[i].id === id) return { b: s[i], l: s, i }; if (s[i].b) { const r = buscar(id, s[i].b); if (r) return r; } }
}
const padreDe = l => (function f(x) { for (const q of x) if (q.b) { if (q.b === l) return q; const r = f(q.b); if (r) return r; } return null; })([...truco, ...prog]);
const tieneT = b => b.t === 'T' || (b.b || []).some(tieneT);
const enTruco = l => l === truco || (function f(s) { return s.some(b => b.b && (b.b === l || f(b.b))); })(truco);
function poner(b, l, i) {
  if (tieneT(b) && enTruco(l)) { SON.no(); globo('Un truco no puede llamarse a sí mismo. Ponlo en el programa.', true); return false; }
  l.splice(i, 0, b); return true;
}
function cambio() { roto = null; if (listos.length) { listos = []; pintarTabs(); } if (corre) parar(); E.volver(); pintar(); }
const lleno = () => { if (usados() < niv.max) return false; SON.no(); globo(W > 1 ? 'Ya no caben más líneas. Busca algo que se repita.' : 'Ya no caben más líneas. Prueba o borra alguna.', true); return true; };
function agregar(t) {                 // toque en la paleta
  if (corre) return;
  if (niv.tipo === 'completa') {
    const s = sel && buscar(sel), b = s && s.b.h ? s.b : huecoLibre(); if (!b) return SON.no();
    b.t = t; const otro = huecoLibre(); sel = otro ? otro.id : null; SON.toca(); cambio(); return verGiro(b);
  }
  if (lleno()) return;
  const b = nuevo(t), s = sel && buscar(sel);
  let l = caja_ === 'fn' ? truco : prog, i = l.length;
  if (s) { if (s.b.b) { l = s.b.b; i = l.length; } else { l = s.l; i = s.i + 1; } }
  if (t === 'X') {                    // va justo debajo del "si" donde se está escribiendo
    let q = s && s.b; while (q && !PREGUNTAS.includes(q.t)) q = padreDe(buscar(q.id).l);
    if (q) { const u = buscar(q.id); l = u.l; i = u.i + 1; }
    if (!i || !PREGUNTAS.includes(l[i - 1].t) || (l[i] && l[i].t === 'X')) { SON.no(); return globo('Si no va justo debajo de un si. Primero escribe un si.', true); }
  }
  if (t === 'T' && enTruco(l)) { l = prog; i = prog.length; sel = null; caja_ = 'main'; }
  if (!poner(b, l, i)) return;
  if (b.b || (s && !s.b.b)) sel = b.id;
  SON.toca(); cambio(); verGiro(b);
  const e = document.querySelector(`[data-id="${b.id}"]`); if (e) e.scrollIntoView({ block: 'nearest' });
}
// Ordenar con botones: sube o baja la línea elegida, entrando y saliendo de los bucles.
function mover(k) {
  const s = sel && buscar(sel); if (!s) { SON.no(); return globo('Primero toca la línea que quieres mover.', true); }
  const { l, i, b } = s, vecino = l[i + k];
  if (vecino && vecino.b) { l.splice(i, 1); k < 0 ? vecino.b.push(b) : vecino.b.unshift(b); }
  else if (vecino) { l[i] = vecino; l[i + k] = b; }
  else {
    const padre = padreDe(l);
    if (!padre) return SON.no();
    l.splice(i, 1); const p = buscar(padre.id); p.l.splice(p.i + (k > 0 ? 1 : 0), 0, b);
  }
  SON.toca(); cambio(); const e = document.querySelector(`[data-id="${b.id}"]`); if (e) e.scrollIntoView({ block: 'nearest' });
}
$('borrar').onclick = () => {
  if (niv.tipo === 'completa') { const q = sel && buscar(sel); if (q && q.b.h) { q.b.t = '_'; SON.quita(); cambio(); } return; }
  let s = sel && buscar(sel); const l = caja_ === 'fn' && truco.length ? truco : prog.length ? prog : truco;
  if (!s && l.length) s = { l, i: l.length - 1 };
  if (!s) return;
  s.l.splice(s.i, 1); sel = null; SON.quita(); cambio();
};
$('vaciar').onclick = () => { if (niv.tipo === 'predice') E.marcar(elegida = null); else inicial(); sel = niv.tipo === 'completa' ? huecoLibre().id : null; ayudado = false; SON.quita(); cambio(); globo(niv.di, false, false); };

// ---------- Tocar y arrastrar ----------
const panel = $('panel'); let ar = null;
function tocar(e) {                   // toque sin arrastre
  const num = e.closest('[data-num]'), f = e.closest('[data-t]'), b = e.closest('[data-id]'), c = e.closest('[data-caja]');
  if (corre || niv.tipo === 'predice') return;
  const mv = e.closest('[data-mover]'); if (mv) return mover(+mv.dataset.mover);
  if (f) return agregar(f.dataset.t);
  if (num) { const q = buscar(+num.dataset.num).b; q.n = q.n >= 6 ? (q.t === 'A' ? 1 : 2) : q.n + 1; SON.toca(); return cambio(); }
  if (b && niv.tipo === 'completa' && !buscar(+b.dataset.id).b.h) return;
  if (b) { const id = +b.dataset.id; sel = sel === id ? null : id; caja_ = b.closest('[data-caja]').dataset.caja; SON.toca(); pintar(); E.sinGiro(); return sel && verGiro(buscar(sel).b); }
  if (c && !niv.tipo) { sel = null; caja_ = c.dataset.caja; pintar(); }
}
panel.addEventListener('pointerdown', e => {
  if (corre || ar || e.button) return;
  const o = e.target.closest('[data-t],[data-mover],[data-num],[data-id],[data-caja]'); if (!o) return;
  const a = niv.tipo && niv.tipo !== 'ordena' ? null : e.target.closest('[data-t],[data-id]');
  ar = { p: e.pointerId, x: e.clientX, y: e.clientY, o, a };
  if (a) { try { panel.setPointerCapture(e.pointerId); } catch (x) {} }
});
panel.addEventListener('pointermove', e => {
  if (!ar || e.pointerId !== ar.p || !ar.a) return;
  if (!ar.f) {
    if (Math.hypot(e.clientX - ar.x, e.clientY - ar.y) < 9) return;
    if (ar.a.dataset.t && lleno()) { ar = null; return; }
    ar.b = ar.a.dataset.t ? nuevo(ar.a.dataset.t) : buscar(+ar.a.dataset.id).b;
    const f = ar.f = document.createElement('div'); f.className = 'fantasma'; f.innerHTML = html(ar.b); document.body.append(f);
    if (ar.a.dataset.id) ar.a.classList.add('levantado');
    ar.m = document.createElement('i'); ar.m.className = 'marca';
  }
  ar.f.style.left = e.clientX + 'px'; ar.f.style.top = e.clientY + 'px';
  const bajo = document.elementFromPoint(e.clientX, e.clientY), cj = bajo && bajo.closest('[data-caja]');
  ar.m.remove(); ar.l = null;
  let l = bajo && (bajo.closest('[data-l]') || (cj && cj.querySelector('[data-l]')));
  if (bajo === ar.m) l = ar.ul;
  if (!l) return;
  const h = [...l.children].filter(c => c.dataset.id && !c.classList.contains('levantado'));
  let i = h.findIndex(c => { const q = c.getBoundingClientRect(); return e.clientY < q.top || (e.clientY < q.bottom && e.clientX < q.left + q.width / 2); });
  if (i < 0) i = h.length;
  const ren = G0.codigo && bajo.closest('.ren'), fila = ren && ren.parentElement;
  if (fila && !fila.classList.contains('levantado')) {     // mitad de abajo: después de la línea, o adentro si es un bucle
    const q = ren.getBoundingClientRect(), abajo = e.clientY > q.top + q.height / 2, dentro = fila.querySelector(':scope>.listab');
    if (abajo && dentro) { l = dentro; h.splice(0, h.length, ...[...l.children].filter(c => c.dataset.id && !c.classList.contains('levantado'))); i = 0; }
    else i = h.indexOf(fila) + (abajo ? 1 : 0);
  }
  ar.l = ar.ul = l; ar.i = i; h[i] ? l.insertBefore(ar.m, h[i]) : l.append(ar.m);
});
const soltar = (e, cancela) => {
  if (!ar || e.pointerId !== ar.p) return;
  const q = ar; ar = null;
  if (!q.f) { if (!cancela) tocar(q.o); return; }
  q.f.remove(); q.m.remove();
  if (!cancela) {
    const s = q.a.dataset.id && buscar(q.b.id);
    if (q.l) {
      const l = listaDe(q.l.dataset.l); if (s) s.l.splice(s.i, 1);     // al quitarlo, i ya cuenta sin él
      if (poner(q.b, l, q.i)) SON.toca(); else if (s) s.l.splice(s.i, 0, q.b);
    } else if (s && !niv.tipo) { s.l.splice(s.i, 1); SON.quita(); }
    sel = q.b.b && q.l ? q.b.id : null; if (q.l) { const c = q.l.closest('[data-caja]'); if (c) caja_ = c.dataset.caja; }
    cambio();
  } else pintar();
};
panel.addEventListener('pointerup', e => soltar(e)); panel.addEventListener('pointercancel', e => soltar(e, true));
panel.addEventListener('click', e => { if (e.detail === 0 && e.target.closest('[data-t],[data-num],[data-mover]')) tocar(e.target); });
panel.addEventListener('keydown', e => { if (e.target.matches('[data-id]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = e.target.dataset.id; tocar(e.target); const n = panel.querySelector(`[data-id="${id}"]`); if (n) n.focus(); } });

// ---------- Predecir: tocar la casilla final ----------
const elegir = c => { if (!c || corre) return; elegida = c; E.marcar(c); SON.toca(); };
document.querySelector('#juego .arriba').addEventListener('pointerup', e => { if (e.target.closest('button')) return; if (niv.tipo !== 'predice') { if (E.saludar(e.clientX, e.clientY)) SON.J(); } else elegir(E.casilla(e.clientX, e.clientY)); });
addEventListener('keydown', e => {
  const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (!d || pantalla !== 'juego' || niv.tipo !== 'predice' || !$('velo').hidden) return;
  e.preventDefault(); const c = elegida || mapa.ini; elegir(mapa.c[(c.x + d[0]) + ',' + (c.z + d[1])]);
});
// ---------- Tablero grande ----------
function ampliar(si) {
  $('juego').classList.toggle('amplio', si); $('ampliar').setAttribute('aria-pressed', si); $('ampliar').setAttribute('aria-label', si ? 'Volver al código' : 'Ver el tablero grande');
  $('ampliar').innerHTML = svg(si ? 'M10 4v6H4M14 20v-6h6M10 10 4 4M14 14l6 6' : 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7');
}
$('ampliar').onclick = () => { SON.toca(); ampliar(!$('juego').classList.contains('amplio')); };
$('borrar').innerHTML = svg('M9 5h12v14H9l-6-7zM12.500 9.500l5 5M17.500 9.500l-5 5');
$('vaciar').innerHTML = svg('M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 3.500v5h5');

// ---------- Ejecutar ----------
const FALLO = { vacio: '¡Ups! Ahí no hay piso. Revisa la línea roja o el giro de antes.', roca: '¡Pum! Hay un obstáculo en medio. Mira la línea roja.', sube: 'Ese escalón es alto: avanzar no alcanza. Mira la línea roja.', baja: '¡Ay! Para bajar un escalón tengo que saltar.', alto: 'Está demasiado alto para mi salto. Mira la línea roja.' };
const espera = ms => new Promise(r => setTimeout(r, ms));
function parar() { corre = 0; porPaso = false; if (suelta) suelta(); $('seguir').hidden = true; $('juego').classList.remove('corre'); $('probar').classList.remove('parar'); $('probar').textContent = 'Probar'; E.cancelar(); document.querySelectorAll('.activo').forEach(e => e.classList.remove('activo')); }
$('probar').onclick = () => { if (corre) { parar(); E.volver(); pintar(); } else correr(false); };
// Paso: ejecuta una sola línea y espera. Seguir: continúa sin parar.
$('paso').onclick = () => { if (!corre) return correr(true); porPaso = true; $('seguir').hidden = false; if (suelta) suelta(); };
$('seguir').onclick = () => { porPaso = false; $('seguir').hidden = true; if (suelta) suelta(); };
async function correr(lento) {
  if (niv.tipo === 'completa' && huecoLibre()) { SON.no(); globo('Todavía falta llenar una línea.', true); return; }
  if (niv.tipo === 'predice' && !elegida) { SON.no(); globo('Primero toca la casilla donde crees que voy a terminar.', true); return; }
  if (!prog.length) { SON.no(); globo(usaTruco() && truco.length ? 'Ya tienes el truco. Ahora escribe truco() en el programa.' : 'Primero escribe código: toca una orden de abajo.', true); return; }
  callar(); sel = roto = null; pintar(); E.volver(); document.querySelectorAll('.guia').forEach(e => e.classList.remove('guia'));
  const yo = corre = Date.now() + Math.random(); $('juego').classList.add('corre'); $('probar').classList.add('parar'); $('probar').textContent = 'Parar';
  ampliar(false); $('globo').classList.remove('mal'); porPaso = lento; $('seguir').hidden = !lento;
  let ult, malId, pos, comido = 0; const orden = mapas.map((_, i) => (tab + i) % mapas.length); listos = []; pintarTabs();
  for (const i of orden) {
  if (i !== tab) { verTablero(i); decir('¡Funciona! Ahora el tablero ' + (i + 1)); await espera(750); if (corre !== yo) return; }
  let n = 0; pos = mapa.ini; malId = null;
  for (const ev of ejecutar(mapa, prog, truco)) {
    ult = ev; if (ev.fin || n > 220) break;
    if (porPaso && n) { await new Promise(r => suelta = r); suelta = null; if (corre !== yo) return; }
    if (ev.a) pos = ev.a;
    document.querySelectorAll('.activo').forEach(e => e.classList.remove('activo'));
    const el = document.querySelector(`#programa [data-id="${ev.id}"]`);
    if (el) { el.classList.add('activo'); if (el.classList.contains('cont') && G0.codigo) el.firstChild.scrollIntoView({ block: 'center' }); else el.scrollIntoView({ block: 'center' }); const q = el.querySelector('.num,.vn'); if (q && ev.vuelta) q.textContent = ev.vuelta + '/' + buscar(ev.id).b.n; }
    if (ev.sensor) { $('valor').hidden = false; $('valor').textContent = SEN[ev.sensor].slice(0, -2) + ': ' + (ev.si ? 'sí' : 'no'); E.mira(ev.ve, ev.si); }
    if (ev.v !== undefined) { $('valor').hidden = false; $('valor').textContent = 'pasos = ' + ev.v; }
    if (ev.sinValor) malId = ev.id;
    const ms = n++ > 14 || i !== orden[0] ? 270 : 400;
    if (ev.k === 'ctl') await espera(ev.sensor ? (n > 14 ? 230 : 380) : ev.pregunta && !ev.si ? 90 : 190);
    else { if (ev.mal) malId = ev.id; (ev.mal ? SON.mal : SON[ev.k])(); await E.paso(ev, ms); if (corre === yo && ev.come) SON.come(); }
    if (corre !== yo) return;
  }
  if (ult.fin !== 'meta') break;
  comido += ult.comidas; listos[i] = true; pintarTabs(); if (i !== orden[orden.length - 1]) { SON.come(); E.fiesta = performance.now() + 700; await espera(650); if (corre !== yo) return; }
  }
  const acierto = niv.tipo === 'predice' && ult.fin === 'corto' && pos.x === elegida.x && pos.z === elegida.z;
  if (ult.fin === 'meta' || acierto) { SON.gana(); await E.festejo(); if (corre !== yo) return; parar(); pintar(); return ganar({ ...ult, comidas: comido }); }
  fallos++; if (niv.repaso && !notaR(...niv.repaso).ok) anotar(...niv.repaso, fallos, 0);
  const mal = [...ejecutar(mapa, prog, truco)].reverse().find(e => e.mal);
  roto = malId || null;
  let t = ult.fin === 'choque' ? FALLO[mal.mal] : ult.fin === 'sinsi' ? 'Hay un si no suelto. Tiene que ir justo debajo de un si.' : ult.fin === 'sinvalor' ? 'La variable pasos todavía no tiene valor. Escribe primero pasos = un número.' : ult.fin === 'corto' ? 'El código terminó y no llegué. ¿Qué línea falta?' : 'Estoy dando vueltas sin parar. Revisa lo que se repite.';
  if (niv.tipo === 'predice') t = 'Terminé en otra casilla. Lee el código línea por línea y vuelve a elegir.';
  if (niv.tipo === 'ordena' && ult.fin === 'corto') t = 'El código terminó y no llegué. Prueba otro orden.';
  if (mapas.length > 1 && ult.fin !== 'sinsi') t = `Tablero ${tab + 1}: ${t}`;
  if (fallos % 3 === 0 && niv.repaso) t += ' ¡Sigue! Prueba con el botón Paso.';
  else if (fallos % 3 === 0) t += ' Si quieres una pista, toca el signo de pregunta.';
  if (ult.fin !== 'choque') SON.no();
  globo(t, true); await espera(niv.tipo === 'predice' ? 2200 : 1200); if (corre !== yo) return;
  parar(); E.volver(); if (niv.tipo === 'predice') E.marcar(elegida = null); pintar();
}

// ---------- Tarjetas ----------
const abrirT = h => { $('tarjeta').innerHTML = h; $('velo').hidden = false; $('tarjeta').focus(); };
function cerrar() { $('velo').hidden = true; }
const COD = { F: 'avanzar()', L: 'girar_izquierda()', R: 'girar_derecha()', J: 'saltar()', T: 'truco()', M: 'pasos = pasos + 1', D: 'pasos = pasos - 1' }, SI = { b: 'azul', r: 'rojo', y: 'amarillo' };
// Escribe el programa como texto: en español o en Python real.
const codigo = (l, py, s = '') => l.map(b => s + (b.t === 'A' ? `pasos = ${b.n}` : COD[b.t] || ({ N: py ? `for i in range(${b.n}):` : `repetir ${b.n} veces:`, V: py ? 'for i in range(pasos):' : 'repetir pasos veces:', U: py ? 'while not meta():' : 'mientras no meta():', X: py ? 'else:' : 'si no:' }[b.t] || (SEN[b.t] && `${py ? 'if' : 'si'} ${SEN[b.t]}:`) || `${py ? 'if' : 'si'} casilla == "${SI[b.t]}":`) + '\n' + (codigo(b.b, py, s + '  ') || s + (py ? '  pass' : '  nada')))).join('\n');
const entero = (p, f, py) => (f.length ? (py ? 'def truco():\n' : 'definir truco():\n') + codigo(f, py, '  ') + '\n\n' : '') + codigo(p, py);
const colorea = t => t.replace(/("[a-z]+")|\b(\d+)\b|\b(repetir|veces|mientras|no|si|definir|for|in|while|not|if|else|def|pass)\b/g, (m, a, b) => a ? `<s>${m}</s>` : b ? `<u>${m}</u>` : `<i>${m}</i>`);
// Lección animada: la mascota ejecuta el ejemplo una y otra vez mientras se ilumina cada línea.
let lecLuego = null;
function leccion(w, jugar) {
  const x = LECCIONES[w]; W = w; N = 0; niv = { tipo: 'leccion', usa: '' }; sel = roto = null;
  ir('leccion'); $('lec-t').textContent = x.t; $('lec-d').textContent = x.d; $('lec-listo').textContent = jugar ? '¡A jugar!' : 'Entendido';
  lecLuego = jugar ? () => abrir(w, 0, null, null, true) : () => ir('mapa');
  E.tablero(w, 90 + w, leerMapa({ mapa: x.mapa, d: 1 }), G0.mascota); decir(x.t + '. ' + x.d); demo(x);
}
$('lec-listo').onclick = () => { SON.toca(); lecLuego(); };
$('lec-d').onclick = () => decir($('lec-d').textContent, true);
async function demo(x) {
  const yo = lecTurno, vivo = () => yo === lecTurno, m = leerMapa({ mapa: x.mapa, d: 1 }), f = leer(x.fn || ''), C = $('lec-codigo'); let mal = !!x.malo;
  while (vivo()) {
    const p = leer(mal ? x.malo : x.ej), c = (t, l) => `<div class="caja ${t ? 'truco' : ''}">${t ? `<b>${t}</b>` : ''}<div class="listab">${l.map(html).join('')}</div></div>`;
    C.className = G0.codigo ? 'codigo' : ''; C.innerHTML = (f.length ? c(G0.codigo ? '<code><i>definir</i> truco():</code>' : 'Mi truco', f) : '') + c('', p); E.volver(); E.encajar();
    await espera(900);
    for (const ev of ejecutar(m, p, f)) {
      if (!vivo()) return; if (ev.fin) break;
      C.querySelectorAll('.activo').forEach(e => e.classList.remove('activo'));
      const el = C.querySelector(`[data-id="${ev.id}"]`); if (el) { el.classList.add(ev.mal ? 'roto' : 'activo'); (el.querySelector('.ren') || el).scrollIntoView({ block: 'nearest' }); }
      if (ev.sensor) E.mira(ev.ve, ev.si);
      if (ev.k === 'ctl') await espera(ev.sensor ? 480 : 380); else await E.paso(ev, 560);
    }
    if (!vivo()) return; C.querySelectorAll('.activo').forEach(e => e.classList.remove('activo'));
    if (!mal) await E.festejo();
    await espera(mal ? 1500 : 1100); mal = !!x.malo && !mal;
  }
}
// Para los más chicos el código queda plegado: lo abren si quieren.
const enPython = () => { const h = `<pre class="hoja">${colorea(entero(prog, truco, true))}</pre>`; return G0.edad === 'peque' ? `<details class="py"><summary>Ver mi código de verdad</summary>${h}</details>` : `<div class="py"><b>Tu código en Python, un lenguaje real</b>${h}</div>`; };
// ---------- Repaso ----------
function repaso(w, i, dato) {
  abrir(w, 500 + i * 7, dato, { ...REPASOS[w][i], id: 'repaso', repaso: [w, i] });
  const n = notaR(w, i); fallos = n.ok ? 0 : n.f;                        // salir y volver a entrar no borra los intentos
}
const veces = n => n.ok ? n.f ? `En ${n.f + 1} intentos` : 'A la primera' : 'Sin resolver';
function ganarRepaso() {
  const [w, i] = niv.repaso; anotar(w, i, fallos, 1);
  const sig = i < 2 ? i + 1 : falta(w); if (sig < 0) return resumen(w);
  const t = fallos ? '¡Lo lograste!' : '¡A la primera!';
  abrirT(`<h2 id="t-titulo">${t}</h2><p>Reto ${i + 1} de 3 resuelto${fallos ? ` en ${fallos + 1} intentos` : ''}, sin ninguna ayuda.</p>${enPython()}<div class="fila"><button class="grande" data-a="rep" data-w="${w}" data-i="${sig}">Siguiente reto</button></div>`); decir(t);
}
function resumen(w) {
  const dificil = REPASOS[w].filter((_, i) => notaR(w, i).f >= CUESTA).map(r => r.tema), uno = dificil[0];
  const m = dificil.length ? `Te costó un poco ${MUNDOS[uno].idea.toLowerCase()}. Practica otra vez en ${MUNDOS[uno].nombre}.` : '¡Muy bien! Lo resolviste sin pistas.';
  abrirT(`<h2 id="t-titulo">Repaso terminado</h2><ul class="temas">${REPASOS[w].map((r, i) => `<li class="${notaR(w, i).f >= CUESTA ? 'cuesta' : 'bien'}"><span>${MUNDOS[r.tema].idea}</span><b>${veces(notaR(w, i))}</b></li>`).join('')}</ul><p>${m}</p><div class="fila"><button class="suave" data-a="rep" data-w="${w}" data-i="0">Repetir repaso</button><button class="grande" data-a="mapa">Mundos</button></div>`); decir('Repaso terminado. ' + m);
}
// Para mamá, papá o maestros: qué ideas domina y cuáles le cuestan, según los repasos.
function estado(t) {
  const ns = REPASOS.flatMap((r, w) => r.map((x, i) => x.tema === t ? notaR(w, i) : null)).filter(n => n && (n.ok || n.f));
  return !ns.length ? ['', 'Sin repasar'] : ns.some(n => n.f >= CUESTA) ? ['cuesta', 'Necesita práctica'] : ns.some(n => !n.ok) ? ['', 'En camino'] : ['bien', ns.every(n => n.f < 2) ? 'Lo entiende' : 'Va bien'];
}
$('b-progreso').onclick = () => {
  SON.toca(); abrirT(`<h2 id="t-titulo">Progreso</h2><p>Para mamá, papá o maestros. Se mide con los repasos, donde no hay pistas.</p><ul class="temas">${MUNDOS.map((w, i) => { const [c, t] = estado(i); return `<li class="${c}"><span>${w.idea}<small>${hechos(i)} de ${w.niveles.length} niveles</small></span><b>${t}</b></li>`; }).join('')}</ul><div class="fila"><button class="grande" data-a="cerrar">Cerrar</button></div>`);
};
function ganar(r) {
  if (niv.repaso) return ganarRepaso();
  if (niv.libre) return ganarMio(r);
  const par = contar(leer(niv.sol)) + contar(leer(niv.fn || '')), u = usados(), come = r.comidas === mapas.reduce((a, m) => a + m.comida, 0), corto = u <= par && !ayudado;
  const reto = niv.tipo, dos = fallos < 2 && !ayudado, una = !fallos && !ayudado, e = reto ? 1 + dos + una : 1 + come + corto, k = clave(W, N), antes = total(); G0.est[k] = Math.max(G0.est[k] || 0, e); guardar();
  const llega = MASCOTAS.find(p => p.pide > antes && p.pide <= total()), ultimo = N === MUNDOS[W].niveles.length - 1, toca = ultimo && repasoAbierto(W) && falta(W) >= 0, fin = ultimo && W === MUNDOS.length - 1;
  const sig = ultimo ? [W + 1, 0] : [W, N + 1], puede = !fin && abierto(...sig);
  const tit = e === 3 ? '¡Perfecto!' : e === 2 ? '¡Muy bien!' : '¡Llegaste!';
  const m = fin ? '¡Terminaste todos los mundos! Ya sabes usar secuencias, bucles, funciones, condiciones, variables y sensores: con eso se hacen los programas de verdad.' : ultimo ? `Terminaste ${MUNDOS[W].nombre}. ${toca ? 'Ahora, un repaso de 3 retos sin ayuda.' : '¡Muy bien!'}` : '';
  abrirT(`<h2 id="t-titulo">${tit}</h2><div class="estrellas">${reto ? `<div>${estrella(1)}Resolver el reto</div><div>${estrella(dos)}En 2 intentos</div><div>${estrella(una)}A la primera</div>` : `<div>${estrella(1)}Llegar a la meta</div><div>${estrella(come)}Recoger la comida</div><div>${estrella(corto)}${ayudado ? 'Sin ver la solución' : `Usar ${par} líneas${u > par ? `, usaste ${u}` : ''}`}</div>`}</div>${m ? `<p>${m}</p>` : ''}${llega ? `<p><b>Nueva mascota: ${llega.nombre}</b></p>` : ''}
  ${enPython()}
  <div class="fila"><button class="suave" data-a="otra">Repetir</button>${toca ? `<button class="grande" data-a="rep" data-w="${W}" data-i="${falta(W)}">Repaso</button>` : `<button class="grande" data-a="${puede ? 'sig' : 'mapa'}">${puede ? 'Siguiente' : 'Mundos'}</button>`}</div>`);
  $('tarjeta').dataset.sig = sig.join('-'); decir(tit + ' ' + m + (llega ? ' Llegó una nueva mascota: ' + llega.nombre : ''));
}
$('ayuda').onclick = () => { if (corre) { parar(); E.volver(); pintar(); } if (niv.repaso) { abrirT(`<h2 id="t-titulo">Tu reto</h2><p>${niv.di}</p><p><b>En el repaso no hay pistas. Lee tu código línea por línea.</b></p><div class="fila"><button class="grande" data-a="cerrar">Seguir</button></div>`); return decir(niv.di); } abrirT(`<h2 id="t-titulo">Una pista</h2><p>${niv.di}</p><p><b>${niv.tip}</b></p><div class="fila">${niv.tipo === 'predice' ? '' : '<button class="suave" data-a="solucion">Ver la solución</button>'}<button class="grande" data-a="cerrar">Seguir</button></div>`); decir(niv.tip); };
$('tarjeta').onclick = e => {
  const b = e.target.closest('[data-a]'); if (!b) return; SON.toca(); callar();
  const a = b.dataset.a;
  if (a === 'sig') abrir(...$('tarjeta').dataset.sig.split('-').map(Number));
  else if (a === 'rep') repaso(+b.dataset.w, +b.dataset.i);
  else if (a === 'mapa') ir('mapa');
  else if (a === 'orden') alternarOrden(b.dataset.o);
  else if (a === 'edad') { G0.edad = b.dataset.e; G0.codigo = G0.edad === 'grande'; guardar(); cerrar(); if (trasEdad) trasEdad(); }
  else { cerrar(); if (a === 'otra') { if (niv.tipo) abrir(W, N); else { listos = []; verTablero(0); globo(niv.di, false, false); } } if (a === 'editar') { mio = niv.libre; ir('creador'); } if (a === 'borra-si') { G0.niveles = G0.niveles.filter(l => l.id !== +b.dataset.id); guardar(); SON.quita(); pintarTaller(); } if (a === 'solucion') { prog = leer(niv.sol); truco = leer(niv.fn || ''); ayudado = true; sel = null; cambio(); globo('Esta es una solución. Toca Probar y mira qué hace cada línea.', false); } }
};
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('velo').hidden) { cerrar(); if (pantalla === 'juego') E.volver(); } });

// ---------- Tienda ----------
let lugar = 'cabeza', prueba = null, fotosR = null;
const saldo = () => total() - G0.tiene.reduce((a, id) => a + (prenda(id) ? prenda(id).precio : 0), 0);
function abrirTienda() { prueba = null; pintarTienda(); vestir(); }
const vestir = () => E.probador(G0.mascota, prueba ? { ...G0.puesto, [lugar]: prueba } : G0.puesto, lugar === 'espalda');
function pintarTienda() {
  fotosR = fotosR || E.fotos(ROPA.filter(r => r.haz).map(r => { const g = grupo(); r.haz(g); if (r.vidrio) bola(g, .5, '#fff', 0, .55, 0).material = matT('#9fdcff', .45); if (r.lugar === 'espalda') { const t = g.rotation.y = Math.PI * .85; g.position.set(.42 * Math.sin(t), 0, .42 * Math.cos(t)); } const m = grupo(); m.add(g); return { g: m, d: r.vidrio ? 3.1 : 2.3, y: r.vidrio ? .55 : r.lugar === 'cabeza' ? .97 : .54 }; }), 180, 150);
  let i = 0; const foto = {}; ROPA.forEach(r => { if (r.haz) foto[r.id] = fotosR[i++]; });
  $('saldo').innerHTML = estrella(1) + saldo(); $('saldo').setAttribute('aria-label', saldo() + ' estrellas para gastar');
  $('lugares').innerHTML = Object.entries(LUGARES).map(([k, v]) => `<button data-lugar="${k}" aria-current="${k === lugar}">${v}</button>`).join('');
  $('prendas').innerHTML = ROPA.filter(r => r.lugar === lugar).map(r => {
    const t = G0.tiene.includes(r.id), p = G0.puesto[lugar] === r.id;
    return `<button data-prenda="${r.id}" class="${prueba === r.id ? 'viendo' : ''} ${p ? 'puesta' : ''}">${r.haz ? `<img src="${foto[r.id]}" alt="">` : `<i style="background:${r.color}"></i>`}<span>${r.nombre}</span><small>${p ? 'Puesto' : t ? 'Ya es tuyo' : estrella(1) + r.precio}</small></button>`;
  }).join('');
  const r = prueba && prenda(prueba), falta = r ? r.precio - saldo() : 0;
  $('comprar').disabled = !r || falta > 0;
  $('comprar').textContent = !r ? 'Toca uno para probarlo' : falta > 0 ? `Te ${falta === 1 ? 'falta 1 estrella' : `faltan ${falta} estrellas`}` : `Comprar por ${r.precio} estrellas`;
}
$('lugares').onclick = e => { const b = e.target.closest('[data-lugar]'); if (!b) return; lugar = b.dataset.lugar; prueba = null; SON.toca(); pintarTienda(); vestir(); $('prendas').scrollLeft = 0; };
$('prendas').onclick = e => {
  const b = e.target.closest('[data-prenda]'); if (!b) return; const id = b.dataset.prenda;
  if (G0.tiene.includes(id)) { prueba = null; if (G0.puesto[lugar] === id) delete G0.puesto[lugar]; else G0.puesto[lugar] = id; guardar(); }     // tocar otra vez lo quita
  else prueba = prueba === id ? null : id;
  const x = $('prendas').scrollLeft; SON.toca(); pintarTienda(); vestir(); $('prendas').scrollLeft = x;
};
$('comprar').onclick = () => {
  const r = prueba && prenda(prueba); if (!r || G0.tiene.includes(r.id) || r.precio > saldo()) return;
  const x = $('prendas').scrollLeft; G0.tiene.push(r.id); G0.puesto[r.lugar] = r.id; prueba = null; guardar(); SON.gana(); pintarTienda(); vestir(); E.lluvia({ x: 0, y: .5, z: 0 }, 26); $('prendas').scrollLeft = x;
};
$('ir-tienda').onclick = () => { SON.toca(); ir('tienda'); };

// ---------- Mis niveles ----------
const ANCHO = 5, LARGO = 6, TODAS = 'FLRJNUTXopidbryAMDV', MAX_ORDENES = 10;
const seguro = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const miniatura = l => `<svg viewBox="0 0 ${ANCHO} ${LARGO}" aria-hidden="true">${l.filas.map((f, z) => f.map((k, x) => k === '.' ? '' : `<rect x="${x + .04}" y="${z + .04}" width=".92" height=".92" rx=".16" fill="${k.includes('S') ? '#ee7a3b' : k.includes('G') ? '#ffc21a' : k.includes('x') ? '#e8433f' : '#fff'}" opacity="${.72 + k[0] * .09}"/>${k.includes('c') ? `<circle cx="${x + .5}" cy="${z + .5}" r=".2" fill="#e8483f"/>` : ''}`).join('')).join('')}</svg>`;
function pintarTaller() {
  $('nuevo-nivel').disabled = G0.niveles.length >= 24;
  $('mis-niveles').innerHTML = G0.niveles.map(l => `<article style="background:${MUNDOS[l.mundo].oscuro}">${miniatura(l)}<div><h3>${seguro(l.nombre)}</h3><p>${l.mejor ? `Récord: ${l.mejor} líneas` : 'Sin resolver'}</p><div class="fila"><button class="suave" data-mio="jugar" data-id="${l.id}">Jugar</button><button class="suave" data-mio="editar" data-id="${l.id}">Editar</button><button class="suave icono" data-mio="borrar" data-id="${l.id}" aria-label="Borrar ${seguro(l.nombre)}">${svg('M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13')}</button></div></div></article>`).join('');
}
$('ir-taller').onclick = () => { SON.toca(); ir('taller'); };
$('nuevo-nivel').onclick = () => {
  const filas = Array.from({ length: LARGO }, () => Array(ANCHO).fill('.')); filas[2] = ['.', '0S', '0', '0G', '.'];
  let n = 1; while (G0.niveles.some(l => l.nombre === 'Mi nivel ' + n)) n++;
  mio = { id: Date.now(), nombre: 'Mi nivel ' + n, mundo: (n - 1) % MUNDOS.length, d: 1, filas, usa: '', mejor: 0 }; G0.niveles.unshift(mio); guardar(); SON.toca(); ir('creador');
};
$('mis-niveles').onclick = e => {
  const b = e.target.closest('[data-mio]'); if (!b) return; const l = G0.niveles.find(x => x.id === +b.dataset.id); SON.toca();
  if (b.dataset.mio === 'editar') { mio = l; ir('creador'); }
  else if (b.dataset.mio === 'jugar') { const p = problema(l); if (p) { mio = l; ir('creador'); avisar(p); } else jugarMio(l); }
  else abrirT(`<h2 id="t-titulo">¿Borrar este nivel?</h2><p>${seguro(l.nombre)} se borrará para siempre.</p><div class="fila"><button class="suave" data-a="borra-si" data-id="${l.id}">Borrar</button><button class="grande" data-a="cerrar">Conservar</button></div>`);
};
// Recorta los bordes vacíos y lo convierte al mismo formato de los niveles del juego.
function mapaDe(l) {
  const f = l.filas, zs = f.map((r, z) => r.some(k => k !== '.') ? z : -1).filter(z => z >= 0), xs = f[0].map((_, x) => f.some(r => r[x] !== '.') ? x : -1).filter(x => x >= 0);
  return f.slice(zs[0], zs[zs.length - 1] + 1).map(r => r.slice(xs[0], xs[xs.length - 1] + 1).join(' '));
}
const problema = l => {
  const t = l.filas.flat().join(); if (!t.includes('S')) return 'Falta el inicio: elige Inicio y toca una casilla.'; if (!t.includes('G')) return 'Falta la bandera: elige Meta y toca una casilla.';
  const m = leerMapa({ mapa: mapaDe(l), d: l.d });
  if (camino(m, false) === null) return 'No hay camino hasta la bandera. Agrega piso o quita obstáculos.';
  if (m.comida <= 6 && camino(m) === null) return 'Hay comida que no se puede alcanzar.';
  if (l.usa && camino(m, m.comida <= 6, l.usa) === null) return 'Con esas órdenes no se puede resolver. Toca Órdenes y agrega saltar o girar.'; return '';
};
function ordenesAuto(l) {
  const t = l.filas.flat(), lleno = t.join().includes('S') && t.join().includes('G'), m = lleno && leerMapa({ mapa: mapaDe(l), d: l.d });
  return 'FLR' + (!m || camino(m, m.comida <= 6, 'FLR') === null ? 'J' : '') + 'NU' + [...'bry'].filter(c => t.some(k => k.includes(c))).join('');
}
function jugarMio(l, dato) {
  const mapa_ = mapaDe(l), m = leerMapa({ mapa: mapa_, d: l.d }), usa = l.usa || ordenesAuto(l), sol = camino(m, true, usa) || camino(m, false, usa) || 'F';
  abrir(l.mundo, l.id % 997, dato, { id: 'libre', libre: l, mapa: mapa_, d: l.d, usa, max: Math.max(30, sol.length + 2), sol, di: l.mejor ? `Tu récord es de ${l.mejor} líneas. ¿Puedes hacerlo con menos?` : 'Este nivel lo inventaste tú. ¡Ahora resuélvelo con código!', tip: 'Sigue el camino con el dedo, casilla por casilla. Si algo se repite, usa repetir.' });
}
function ganarMio(r) {
  const l = niv.libre, u = usados(), todo = r.comidas === mapa.comida, nuevoR = todo && !ayudado && (!l.mejor || u < l.mejor);
  if (nuevoR) { l.mejor = u; guardar(); }
  const m = !todo ? 'Llegaste, pero quedó comida sin recoger.' : ayudado ? 'Esa fue la solución. ¿Puedes hacer una más corta?' : nuevoR ? `Récord nuevo: ${u} líneas.` : `Usaste ${u} líneas. Tu récord es ${l.mejor}.`;
  abrirT(`<h2 id="t-titulo">¡Tu nivel funciona!</h2><p>${m}</p>${enPython()}<div class="fila"><button class="suave" data-a="editar">Editar nivel</button><button class="grande" data-a="otra">Repetir</button></div>`); decir('¡Tu nivel funciona! ' + m);
}

// ---------- Creador ----------
const PINCELES = {
  piso: ['Piso', svg('M12 4l9 5-9 5-9-5zM3 14l9 5 9-5')], borrar: ['Quitar', svg('M9 5h12v14H9l-6-7zM12.500 9.500l5 5M17.500 9.500l-5 5')], S: ['Inicio', svg('M12 3v12M6.500 9.500 12 15l5.500-5.500M5 20h14')], G: ['Meta', svg('M6 21V4h12l-3 4 3 4H6')], mundo: ['Mundo', svg('M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5')],
  c: ['Comida', svg('M12 8c-3-3-8-1-8 4s4 9 8 8c4 1 8-3 8-8s-5-7-8-4zM12 8c0-3 1-4 3-5')], x: ['Obstáculo', svg('M4 8h16v7H4zM7 15v5M17 15v5M9 8l-3 7M15 8l-3 7')], b: ['Azul', figura('b')], r: ['Rojo', figura('r')], y: ['Amarillo', figura('y')],
};
const AYUDA_P = { piso: 'Toca para poner piso. Toca otra vez para hacerlo más alto.', borrar: 'Toca o arrastra para quitar casillas.', S: 'Toca donde empieza la mascota. Toca otra vez para girarla.', G: 'Toca donde va la bandera.', c: 'Toca una casilla para poner comida.', x: 'Los obstáculos se cruzan saltando.', b: 'Las señales sirven para usar condiciones: si azul.', r: 'Las señales sirven para usar condiciones: si rojo.', y: 'Las señales sirven para usar condiciones: si amarillo.' };
let pincel = 'piso', pasado = [], trazo = null;
const avisar = (t, mal = true) => { $('aviso').textContent = t; $('aviso').classList.toggle('mal', mal); if (mal) { SON.no(); decir(t); } };
function pintarCreador() {
  pasado = []; trazo = null; $('nombre-nivel').value = mio.nombre; $('deshacer').innerHTML = svg('M9 6 4 11l5 5M4 11h10a6 6 0 0 1 0 12h-2'.replace('0 12h-2', '0 9h-2')); pinceles(); avisar(AYUDA_P[pincel], false); mesa();
}
const pinceles = () => { $('pinceles').innerHTML = Object.entries(PINCELES).map(([k, [t, i]]) => `<button class="ficha p-${k}" data-p="${k}" aria-pressed="${k === pincel}">${i}<span>${t}</span></button>`).join(''); };
const mesa = () => E.mesa(mio.mundo, mio.filas, mio.d, G0.mascota);
const foto_ = () => JSON.stringify([mio.filas, mio.d, mio.mundo]);
function guardarMio(antes) { if (antes === foto_()) return; pasado.push(antes); if (pasado.length > 40) pasado.shift(); mio.mejor = 0; guardar(); color(MUNDOS[mio.mundo].fondo, MUNDOS[mio.mundo].oscuro); mesa(); }
function aplicar(x, z, arrastra) {
  const f = mio.filas, k = f[z][x], h = k === '.' ? '0' : k[0], resto = k === '.' ? '' : k.slice(1), quita = c => f.forEach(r => r.forEach((q, i) => { if (q.includes(c)) r[i] = q.replace(c, ''); }));
  if (pincel === 'piso') f[z][x] = k === '.' ? '0' : arrastra ? k : (+h + 1) % 4 + resto;
  else if (pincel === 'borrar') f[z][x] = '.';
  else if (pincel === 'S') { if (k.includes('S')) { if (!arrastra) mio.d = (mio.d + 1) % 4; } else { quita('S'); f[z][x] = h + 'S' + (resto.match(/[bry]/) || [''])[0]; } }
  else if (pincel === 'G') { quita('G'); f[z][x] = h + 'G'; }
  else if (arrastra) return;
  else if (pincel === 'c') f[z][x] = k.includes('c') ? k.replace('c', '') : h + 'c' + (resto.match(/[bry]/) || [''])[0];
  else if (pincel === 'x') f[z][x] = k.includes('x') ? h : h + 'x';
  else { const c = (resto.match(/[bry]/) || [''])[0], base = h + resto.replace(/[bryxG]/g, ''); f[z][x] = c === pincel ? base : base + pincel; }
}
const zona = document.querySelector('#creador .arriba');
zona.addEventListener('pointerdown', e => {
  if (e.target.closest('button,input') || e.button || trazo) return; $('nombre-nivel').blur(); const c = E.casilla(e.clientX, e.clientY); if (!c) return;
  trazo = { id: e.pointerId, antes: foto_(), u: c.x + ',' + c.z }; try { zona.setPointerCapture(e.pointerId); } catch (x) {}
  aplicar(c.x, c.z, false); SON.toca(); mesa(); avisar(AYUDA_P[pincel], false);
});
zona.addEventListener('pointermove', e => {
  if (!trazo || e.pointerId !== trazo.id) return; const c = E.casilla(e.clientX, e.clientY); if (!c || c.x + ',' + c.z === trazo.u) return;
  trazo.u = c.x + ',' + c.z; const a = foto_(); aplicar(c.x, c.z, true); if (a !== foto_()) { SON.toca(); mesa(); }
});
const finTrazo = e => { if (!trazo || e.pointerId !== trazo.id) return; const a = trazo.antes; trazo = null; guardarMio(a); };
zona.addEventListener('pointerup', finTrazo); zona.addEventListener('pointercancel', finTrazo);
$('pinceles').onclick = e => {
  const b = e.target.closest('[data-p]'); if (!b) return; SON.toca();
  if (b.dataset.p === 'mundo') { const a = foto_(), r = mio.mejor; mio.mundo = (mio.mundo + 1) % MUNDOS.length; guardarMio(a); mio.mejor = r; guardar(); avisar('Ahora es ' + MUNDOS[mio.mundo].nombre + '.', false); return; }
  pincel = b.dataset.p; pinceles(); avisar(AYUDA_P[pincel], false);
};
$('deshacer').onclick = () => { if (!pasado.length) return SON.no(); [mio.filas, mio.d, mio.mundo] = JSON.parse(pasado.pop()); mio.mejor = 0; guardar(); SON.quita(); color(MUNDOS[mio.mundo].fondo, MUNDOS[mio.mundo].oscuro); mesa(); };
$('nombre-nivel').oninput = e => { mio.nombre = e.target.value.trim() || 'Mi nivel'; guardar(); };
$('nombre-nivel').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('jugar-mio').onclick = () => { const p = problema(mio); if (p) return avisar(p); SON.toca(); jugarMio(mio); };
function tarjetaOrdenes() {
  const usa = mio.usa || ordenesAuto(mio);
  abrirT(`<h2 id="t-titulo">Órdenes del nivel</h2><p>Elige qué código se puede usar. Llevas ${usa.length} de ${MAX_ORDENES}.</p><div class="ordenes">${[...TODAS].map(t => `<button class="ficha ${t}" data-a="orden" data-o="${t}" aria-pressed="${usa.includes(t)}">${BLOQUES[t][1]}<span>${CORTO[t]}</span></button>`).join('')}</div><div class="fila"><button class="grande" data-a="cerrar">Listo</button></div>`);
}
function alternarOrden(t) {
  let usa = mio.usa || ordenesAuto(mio); if (t === 'F' || (!usa.includes(t) && usa.length >= MAX_ORDENES)) return SON.no();
  usa = usa.includes(t) ? usa.replace(t, '') : usa + t; mio.usa = [...TODAS].filter(x => usa.includes(x)).join(''); guardar(); tarjetaOrdenes();
}
$('ordenes').onclick = () => { SON.toca(); tarjetaOrdenes(); };

// ---------- Arranque ----------
const texto = l => l.map(b => (b.q ? '!' : '') + (b.t === '_' ? '_' : b.h ? `{${b.t}}` : b.t === 'A' ? '=' + b.n : b.t === 'M' ? '+' : b.t === 'D' ? '-' : b.t === 'V' ? `#(${texto(b.b)})` : b.t === 'N' ? `${b.n}(${texto(b.b)})` : b.t === 'U' ? `*(${texto(b.b)})` : b.t === 'X' ? `X(${texto(b.b)})` : b.b ? `${b.t}?(${texto(b.b)})` : b.t)).join('');
const empezar = d => { E.iniciar($('lienzo')); if (d && d.rep && d.pantalla === 'juego') { repaso(...d.rep, d); if (document.fonts) document.fonts.ready.then(E.encajar); return; } const n = d && d.pantalla === 'juego' && !d.libre ? MUNDOS[d.W].niveles.findIndex(x => x.id === (d.id || String(d.N))) : -1; const suyo = d && d.libre && G0.niveles.find(l => l.id === d.libre); if (suyo && d.pantalla === 'juego') jugarMio(suyo, d); else if (suyo) { mio = suyo; ir('creador'); } else if (n >= 0) abrir(d.W, n, d); else ir(d && ['mapa', 'mascotas', 'tienda', 'taller'].includes(d.pantalla) ? d.pantalla : 'inicio'); if (document.fonts) document.fonts.ready.then(E.encajar); };
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ pantalla, W, N, id: niv && niv.id, rep: niv && niv.repaso, libre: pantalla === 'creador' ? mio.id : pantalla === 'juego' && niv.libre ? niv.libre.id : 0, prog: texto(prog), fn: texto(truco), ayudado }));
if (hot && hot.ready) hot.ready(empezar); else empezar(hot && hot.data);
}
