// Reglas del juego, sin nada de pantalla (se puede probar con Node).
const SENSORES = 'opid';               // obstáculo enfrente, libre enfrente, a la izquierda y a la derecha
const PREGUNTAS = 'bry' + SENSORES, CAJAS = 'NUVX' + PREGUNTAS;      // CAJAS: llevan otros bloques dentro. X = si no
const DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0];
let _id = 0;
const nuevo = (t, n) => { const b = { id: ++_id, t }; if (CAJAS.includes(t)) b.b = []; if (t === 'N') b.n = n || 2; if (t === 'A') b.n = n || 1; return b; };

function leer(txt) {                 // texto -> bloques
  let i = 0;
  const lista = () => {
    const out = [];
    while (i < txt.length && txt[i] !== ')') {
      let c = txt[i++], b, q = false;
      if (c === '!') { q = true; c = txt[i++]; }        // número que se puede cambiar
      if (c === '{') { b = nuevo(txt[i]); b.h = true; i += 2; out.push(b); continue; }   // hueco ya lleno
      if (/\d/.test(c)) b = nuevo('N', +c);
      else if (c === '*') b = nuevo('U');
      else if (c === '=') b = nuevo('A', +txt[i++]);
      else if (c === '+') b = nuevo('M');
      else if (c === '-') b = nuevo('D');
      else if (c === '#') b = nuevo('V');
      else if (PREGUNTAS.includes(c)) { b = nuevo(c); i++; }
      else b = nuevo(c);
      if (c === '_') b.h = true;
      if (q) b.q = true;
      if (b.b) { i++; b.b = lista(); i++; }
      out.push(b);
    }
    return out;
  };
  txt = txt.replace(/ /g, '');
  return lista();
}
const contar = l => l.reduce((s, b) => s + 1 + (b.b ? contar(b.b) : 0), 0);

function leerMapa(niv) {
  const m = { c: {}, w: 0, d: niv.mapa.length, comida: 0 };
  niv.mapa.forEach((f, z) => f.split(' ').forEach((k, x) => {
    m.w = Math.max(m.w, x + 1);
    if (k === '.') return;
    const c = m.c[x + ',' + z] = { x, z, h: +k[0], meta: k.includes('G'), comida: k.includes('c'), roca: k.includes('x'), color: (k.match(/[bry]/) || [''])[0] };
    if (k.includes('S')) m.ini = { x, z, d: niv.d };
    if (c.comida) m.comida++;
  }));
  return m;
}

// Intenta una acción. Devuelve el nuevo estado o el motivo del fallo.
function accion(m, s, t) {
  if (t === 'L') return { ...s, d: (s.d + 3) % 4 };
  if (t === 'R') return { ...s, d: (s.d + 1) % 4 };
  const en = k => m.c[(s.x + DX[s.d] * k) + ',' + (s.z + DZ[s.d] * k)];
  const h = m.c[s.x + ',' + s.z].h;
  let k = 1, q = en(1);
  if (t === 'J' && (!q || q.roca)) { k = 2; q = en(2); }
  if (!q) return { mal: 'vacio' };
  if (q.roca) return { mal: 'roca' };
  if (t === 'F' && q.h !== h) return { mal: q.h > h ? 'sube' : 'baja' };
  if (Math.abs(q.h - h) > 1) return { mal: 'alto' };
  return { ...s, x: q.x, z: q.z };
}

// Todos los tableros de un nivel: el principal y los de "mas".
const tableros = niv => [niv, ...(niv.mas || [])].map(leerMapa);
// Qué ve un sensor desde donde está la mascota.
function sentir(m, s, t) {
  const d = (s.d + (t === 'i' ? 3 : t === 'd' ? 1 : 0)) % 4, x = s.x + DX[d], z = s.z + DZ[d], q = m.c[x + ',' + z];
  return { ve: { x, z }, si: t === 'o' ? !!(q && q.roca) : !accion(m, { ...s, d }, 'F').mal };
}
// Un "si no" sólo vale justo debajo de un "si". Devuelve el primero mal puesto.
function siNoSuelto(l) {
  for (let i = 0; i < l.length; i++) { if (l[i].t === 'X' && !(i && PREGUNTAS.includes(l[i - 1].t))) return l[i]; const r = l[i].b && siNoSuelto(l[i].b); if (r) return r; }
  return null;
}

// Ejecuta paso a paso. El último evento trae fin: meta | choque | corto | infinito | sinvalor | sinsi
function* ejecutar(m, prog, fn) {
  let s = { ...m.ini }, pasos = 0, v = null; const comidas = new Set();
  const suelto = siNoSuelto(prog) || siNoSuelto(fn || []); if (suelto) { yield { id: suelto.id, k: 'ctl', sinValor: true }; yield { fin: 'sinsi', comidas: 0 }; return; }
  const casilla = () => m.c[s.x + ',' + s.z];
  function* lista(l) {
    let cumplio = true;              // respuesta del último "si" de esta lista
    for (const b of l) {
      if (++pasos > 500) return 'infinito';
      let r;
      if (b.t === 'N') {
        for (let i = 1; i <= b.n; i++) { yield { id: b.id, k: 'ctl', vuelta: i }; if (r = yield* lista(b.b)) return r; }
      } else if (b.t === 'U') {
        for (;;) {
          const antes = pasos; yield { id: b.id, k: 'ctl' };
          if (r = yield* lista(b.b)) return r;
          if (pasos === antes || pasos > 500) return 'infinito';
        }
      } else if (b.t === 'X') {
        if (!cumplio) { yield { id: b.id, k: 'ctl' }; if (r = yield* lista(b.b)) return r; }
      } else if (PREGUNTAS.includes(b.t)) {
        const q = SENSORES.includes(b.t) ? sentir(m, s, b.t) : { si: casilla().color === b.t }, si = cumplio = q.si; yield { id: b.id, k: 'ctl', si, pregunta: true, sensor: q.ve && b.t, ve: q.ve };
        if (si && (r = yield* lista(b.b))) return r;
      } else if (b.t === 'A' || b.t === 'M' || b.t === 'D') {     // variable "pasos"
        if (b.t !== 'A' && v === null) { yield { id: b.id, k: 'ctl', sinValor: true }; return 'sinvalor'; }
        v = b.t === 'A' ? b.n : Math.max(0, v + (b.t === 'M' ? 1 : -1)); yield { id: b.id, k: 'ctl', v };
      } else if (b.t === 'V') {
        if (v === null) { yield { id: b.id, k: 'ctl', sinValor: true }; return 'sinvalor'; }
        const veces = v; for (let i = 1; i <= veces; i++) { yield { id: b.id, k: 'ctl', v }; if (r = yield* lista(b.b)) return r; }
      } else if (b.t === 'T') {
        yield { id: b.id, k: 'ctl' };
        if (r = yield* lista(fn)) return r;
      } else {
        const de = s, a = accion(m, s, b.t);
        if (a.mal) { yield { id: b.id, k: b.t, de, mal: a.mal }; return 'choque'; }
        s = a; const q = casilla(), clave = s.x + ',' + s.z;
        const come = q.comida && !comidas.has(clave); if (come) comidas.add(clave);
        yield { id: b.id, k: b.t, de, a: s, come };
        if (q.meta) return 'meta';
      }
    }
  }
  const fin = (yield* lista(prog)) || 'corto';
  yield { fin, comidas: comidas.size };
}
// Camino más corto (órdenes sueltas) hasta la meta, pasando por la comida si hay hasta 6. null = no se puede.
function camino(m, conComida = true, usa = 'FLRJ') {
  const cs = Object.values(m.c).filter(c => c.comida).map(c => c.x + ',' + c.z), pide = conComida && cs.length <= 6 ? (1 << cs.length) - 1 : 0;
  let capa = [{ s: m.ini, k: 0, r: '' }]; const vis = new Set();
  while (capa.length) {
    const sig = [];
    for (const { s, k, r } of capa) {
      if (m.c[s.x + ',' + s.z].meta) { if ((k & pide) === pide) return r; continue; }
      for (const t of 'FLRJ') {
        if (!usa.includes(t)) continue;
        const a = accion(m, s, t); if (a.mal) continue;
        const i = cs.indexOf(a.x + ',' + a.z), k2 = pide && i >= 0 ? k | 1 << i : k, q = [a.x, a.z, a.d, k2].join();
        if (!vis.has(q)) { vis.add(q); sig.push({ s: a, k: k2, r: r + t }); }
      }
    }
    capa = sig;
  }
  return null;
}
if (typeof module !== 'undefined') module.exports = { leer, contar, leerMapa, accion, ejecutar, camino, tableros, PREGUNTAS };
