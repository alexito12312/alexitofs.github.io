// Dibuja el tablero 3D y mueve a la mascota.
const E = {};
E.alto = h => .34 + h * .42;
E.iniciar = lienzo => {
  E.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  E.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  E.r.outputEncoding = THREE.sRGBEncoding;
  E.r.shadowMap.enabled = true; E.r.shadowMap.type = THREE.PCFSoftShadowMap;
  E.s = new THREE.Scene();
  E.cam = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 80);
  E.s.add(new THREE.HemisphereLight(0xffffff, 0xb9a8c9, .72));
  const l = E.luz = new THREE.DirectionalLight(0xfff3e0, .62);
  l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.normalBias = .02; l.shadow.radius = 3;
  E.s.add(l, l.target);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: .2 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; E.s.add(suelo);
  E.tw = []; E.vivos = []; E.puntos = []; E.confeti = [];
  addEventListener('resize', E.encajar);
  const ob = new ResizeObserver(() => E.encajar()); document.querySelectorAll('.hueco').forEach(h => ob.observe(h));
  requestAnimationFrame(E.cuadro);
};
E.limpiar = () => {
  E.sinGiro();
  E.cancelar(); E.confeti = []; E.vivos = []; E.marca = null; E.pet = null; E.fijo = performance.now() + 500;
  if (E.raiz) { E.raiz.traverse(o => { if (o.userData.propia) o.geometry.dispose(); }); E.s.remove(E.raiz); }
  E.raiz = new THREE.Group(); E.s.add(E.raiz); E.entra = performance.now(); E.publico = []; E.fiesta = 0;
};
const azar = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

E.tablero = (iMundo, iNivel, m, mascota) => {
  E.limpiar(); E.m = m; E.quien = mascota;
  const w = MUNDOS[iMundo], est = new THREE.Group(), rnd = azar(iMundo * 97 + iNivel * 13 + 7), hay = (x, z) => m.c[x + ',' + z];
  // dos mascotas miran desde afuera, en lugares que no tapan el camino
  const gradas = []; for (let x = 0; x < m.w; x++) for (let z = -1; z < m.d; z++) if (!hay(x, z) && ![[0, -1], [0, -2], [-1, -1], [-1, -2]].some(([a, b]) => hay(x + a, z + b))) gradas.push([x, z]);
  const libres = gradas.filter(([x, z]) => Math.hypot(x - m.ini.x, z - m.ini.z) > 1.6); if (libres.length > 1) gradas.splice(0, gradas.length, ...libres);
  const turno = { alto: rnd() * 4 | 0, bajo: rnd() * 4 | 0 };
  const otras = MASCOTAS.filter(p => p.id !== mascota), sillas = {};
  for (let i = 0; i < 2 && gradas.length; i++) { const [x, z] = gradas.splice(rnd() * gradas.length | 0, 1)[0]; sillas[x + ',' + z] = otras.splice(rnd() * otras.length | 0, 1)[0].id; }
  E.raiz.add(hacerPiso(iMundo, m.w, m.d, rnd));
  for (let z = -2; z <= m.d + 1; z++) for (let x = -2; x <= m.w + 1; x++) {
    const c = hay(x, z), quien = sillas[x + ',' + z];
    if (quien) {
      const p = hacerMascota(quien), q = p.userData; p.scale.setScalar(.7); p.position.set(x, 0, z - (z < 0 ? .1 : 0));
      Object.assign(q, { y0: 0, fase: rnd() * 5, toca: true, vive: (o, s, f) => {
        const y = E.pet, r = y ? Math.atan2(y.position.x - o.position.x, y.position.z - o.position.z) : 0; o.rotation.y += Math.atan2(Math.sin(r - o.rotation.y), Math.cos(r - o.rotation.y)) * .12;
        const t = (s + f) % 3.7; q.dy = performance.now() < E.fiesta ? Math.abs(Math.sin(s * 9 + f)) * .4 : t < .4 ? Math.sin(t / .4 * Math.PI) * .16 : 0;
      } });
      E.raiz.add(p); E.vivos.push(p); E.publico.push(p); continue;
    }
    if (c) {
      const t = E.alto(c.h);
      caja(est, .96, t, .96, w.lado, x, t / 2 - .06, z, .08);
      caja(est, .96, .16, .96, w.piso[(x + z) & 1], x, t - .08, z, .06);
      if (c.color) senal(est, c.color, x, t + .015, z);
      if (c.roca) { const r = hacerObstaculo(iMundo); r.position.set(x, t, z); est.add(r); }
      continue;
    }
    // adornos: lo alto sólo donde no tapa el camino
    const tapa = hay(x, z - 1) || hay(x, z - 2) || hay(x - 1, z - 1) || hay(x - 1, z - 2), borde = x < 0 || z < 0 || x >= m.w || z >= m.d, lejos = x < -1 || z < -1 || x > m.w || z > m.d;
    if (rnd() < (lejos ? .34 : borde ? .5 : .62)) {
      const alto = !tapa && rnd() < .75, e = tapa ? .72 : .95, cual = turno[alto ? 'alto' : 'bajo'] += 1 + (rnd() * 1.4 | 0);
      ponDeco(est, E.raiz, E.vivos, iMundo, alto ? 'alto' : 'bajo', cual, x + (x < 0 ? -.25 : x >= m.w ? .25 : 0), z + (z < 0 ? -.25 : z >= m.d ? .25 : 0), (rnd() - .5) * .7, e);
    }
  }
  E.raiz.add(unir(est)); AMBIENTE[iMundo](E.raiz, E.vivos, m.w, m.d, rnd);
  E.puntos = [];
  Object.values(m.c).forEach(c => { for (const a of [-.62, .62]) for (const b of [-.62, .62]) E.puntos.push(new THREE.Vector3(c.x + a, 0, c.z + b), new THREE.Vector3(c.x + a * .7, E.alto(c.h) + (c.meta ? 1 : .75), c.z + b * .7)); });
  const meta = Object.values(m.c).find(c => c.meta);
  if (meta) { const b = hacerMeta(); b.position.set(meta.x, E.alto(meta.h), meta.z); E.raiz.add(b); b.userData.tela.userData = { vive: (o, s) => { o.rotation.y = Math.sin(s * 3.2) * .3; o.scale.x = 1 + Math.sin(s * 5) * .06; } }; E.vivos.push(b.userData.tela); }
  E.comidas = {};
  Object.values(m.c).filter(c => c.comida).forEach(c => { const f = hacerComida(iMundo); f.position.set(c.x, E.alto(c.h) + .42, c.z); f.userData.y = f.position.y; f.userData.gira = 1; E.comidas[c.x + ',' + c.z] = f; E.raiz.add(f); E.vivos.push(f); });
  E.pet = hacerMascota(mascota, E.ropa); E.raiz.add(E.pet); E.volver();
  E.luzEn((m.w - 1) / 2, (m.d - 1) / 2, Math.max(m.w, m.d)); E.encajar();
};
E.portada = mascota => {
  E.limpiar(); E.m = null; const est = new THREE.Group();
  const cas = [[0, 1, 0], [1, 1, 1], [2, 1, 2], [0, 2, 0], [1, 2, 0], [2, 2, 1], [0, 0, 1], [1, 0, 2], [2, 0, 3]];
  cas.forEach(([x, z, h]) => { const t = E.alto(h); caja(est, .96, t, .96, MUNDOS[(x + z) % 5].lado, x, t / 2 - .06, z, .08); caja(est, .96, .16, .96, MUNDOS[(x + z) % 5].piso[0], x, t - .08, z, .06); });
  [[0, 'alto', 0, -1, 0], [2, 'alto', 0, 3, .4], [3, 'alto', 0, 1.3, -1.1], [4, 'bajo', 1, 3.2, 1.7], [1, 'bajo', 0, -1.05, 1.9], [0, 'bajo', 2, .1, 3.1], [2, 'bajo', 1, 2.2, 3.15]].forEach(([w, t, i, x, z]) => { ponDeco(est, E.raiz, E.vivos, w, t, i, x, z, 0, 1); });
  E.raiz.add(hacerPiso(0, 3, 3, azar(5))); AMBIENTE[0](E.raiz, E.vivos, 3, 3, azar(9));
  E.raiz.add(unir(est));
  const otros = MASCOTAS.map(p => p.id).filter(i => i !== mascota), puestos = [[1, 2, 0], [2, 0, 3], [0, 0, 1], [2, 1, 2], [0, 2, 0]];
  puestos.forEach(([x, z, h], i) => { const p = i ? hacerMascota(otros[[0, 3, 5, 6, 2][i]]) : hacerMascota(mascota, E.ropa); p.position.set(x, E.alto(h), z); p.rotation.y = .4; p.userData.brinca = i * .9; p.userData.y = p.position.y; E.raiz.add(p); E.vivos.push(p); });
  E.pet = null; E.comidas = {};
  E.puntos = []; for (const x of [-.95, 2.95]) for (const z of [-.95, 2.95]) E.puntos.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x * .6 + .4, 1.9, z * .6 + .4));
  E.luzEn(1, 1, 4); E.encajar();
};
// Probador de la tienda: la mascota sobre un pedestal, girando despacio.
// Muestra un instante qué casilla está mirando un sensor.
E.mira = (c, si) => {
  const q = E.m.c[c.x + ',' + c.z], g = grupo(), col = si ? '#4fe07f' : '#ffffff'; const v = caja(g, .84, .05, .84, '#fff', 0, 0, 0, .02); v.material = matT(col, .62); v.castShadow = false;
  if (q && q.roca) { const r = caja(g, .9, .7, .9, '#fff', 0, .36, 0, .1); r.material = matT(col, .4); r.castShadow = false; }
  g.position.set(c.x, q ? E.alto(q.h) + .06 : .1, c.z); E.raiz.add(g); setTimeout(() => { if (g.parent) g.parent.remove(g); }, 330);
};
E.probador = (mascota, ropa, deEspalda) => {
  E.limpiar(); E.m = null; E.comidas = {}; E.entra = 0; const est = new THREE.Group();
  cil(est, .72, .78, .16, '#ffffff', 0, .08, 0, 36); cil(est, .6, .6, .04, '#ffd23f', 0, .18, 0, 36); E.raiz.add(unir(est));
  const p = E.pet = hacerMascota(mascota, ropa); E.pet = null; p.position.y = .2; const lado = deEspalda ? Math.PI * .85 : .35;
  p.rotation.y = lado; p.userData.y0 = .2; p.userData.vive = (o, s) => { o.rotation.y = lado + Math.sin(s * .9) * .55; o.scale.y = 1 + Math.sin(s * 3.2) * .02; }; p.userData.toca = true; E.raiz.add(p); E.vivos.push(p);
  E.puntos = []; for (const x of [-.8, .8]) for (const z of [-.7, .7]) E.puntos.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x * .5, 1.6, z * .5));
  E.luzEn(0, 0, 1); E.encajar();
};
// Mesa del creador: todas las casillas, también las vacías, para poder tocarlas.
E.mesa = (iMundo, filas, d, mascota) => {
  E.limpiar(); E.entra = 0; E.comidas = {}; const w = MUNDOS[iMundo], est = new THREE.Group(), m = E.m = { c: {}, w: filas[0].length, d: filas.length }, huecos = grupo();
  filas.forEach((f, z) => f.forEach((k, x) => {
    if (k === '.') { m.c[x + ',' + z] = { x, z, h: -.7 }; const v = caja(huecos, .84, .03, .84, '#fff', x, .02, z, .015); v.material = matT('#ffffff', .3); v.castShadow = v.receiveShadow = false; return; }
    const h = +k[0], t = E.alto(h); m.c[x + ',' + z] = { x, z, h };
    caja(est, .96, t, .96, w.lado, x, t / 2 - .06, z, .08); caja(est, .96, .16, .96, w.piso[(x + z) & 1], x, t - .08, z, .06);
    const c = k.match(/[bry]/); if (c) senal(est, c[0], x, t + .015, z);
    if (k.includes('x')) { const r = hacerObstaculo(iMundo); r.position.set(x, t, z); est.add(r); }
    if (k.includes('c')) { const q = hacerComida(iMundo); q.position.set(x, t + .42, z); q.userData.y = t + .42; q.userData.gira = 1; E.raiz.add(q); E.vivos.push(q); }
    if (k.includes('G')) { const q = hacerMeta(); q.position.set(x, t, z); E.raiz.add(q); }
    if (k.includes('S')) { E.pet = hacerMascota(mascota, E.ropa); E.pet.position.set(x, t, z); E.pet.rotation.y = ANG[d]; E.raiz.add(E.pet); }
  }));
  if (est.children.length) E.raiz.add(unir(est)); E.raiz.add(huecos, hacerPiso(iMundo, m.w, m.d, azar(iMundo + 3)));
  E.puntos = []; for (const x of [-.6, m.w - .4]) for (const z of [-.6, m.d - .4]) E.puntos.push(new THREE.Vector3(x, 0, z)); E.puntos.push(new THREE.Vector3(m.w / 2 - .5, 1.5, -.3));
  E.luzEn((m.w - 1) / 2, (m.d - 1) / 2, 6); E.encajar();
};
E.luzEn = (x, z, t) => {
  const l = E.luz, k = t / 2 + 3; l.target.position.set(x, 0, z); l.position.set(x - 4, 11, z + 5);
  Object.assign(l.shadow.camera, { left: -k, right: k, top: k, bottom: -k, near: .5, far: 30 }); l.shadow.camera.updateProjectionMatrix();
  E.cam.position.set(x + 8, 24, z + 21); E.cam.lookAt(x, 0, z); E.cam.updateMatrixWorld();
};
// Centra el tablero en el hueco libre (#vista o #hueco) de la pantalla.
E.encajar = () => {
  const W = innerWidth, H = innerHeight; if (E.tam !== W + 'x' + H) { E.tam = W + 'x' + H; E.r.setSize(W, H, false); E.fijo = performance.now() + 100; }
  const el = document.querySelector('.pantalla.ver .hueco'); if (!el || !E.puntos.length) return;
  const q = el.getBoundingClientRect(); if (q.width < 20 || q.height < 20) return;
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9; const v = new THREE.Vector3();
  E.puntos.forEach(p => { v.copy(p).applyMatrix4(E.cam.matrixWorldInverse); a = Math.min(a, v.x); b = Math.max(b, v.x); c = Math.min(c, v.y); d = Math.max(d, v.y); });
  const u = Math.max((b - a) / (q.width - 16), (d - c) / (q.height - 12) , 1 / (E.m ? 105 : 190)), cx = (a + b) / 2, cy = (c + d) / 2;
  const left = cx - (q.left + q.width / 2) * u, top = cy + (q.top + q.height / 2) * u;
  E.vista = { left, right: left + W * u, top, bottom: top - H * u };
  if (performance.now() < E.fijo) { Object.assign(E.cam, E.vista); E.cam.updateProjectionMatrix(); }
};
// Casilla que está bajo el dedo (la de centro más cercano).
E.casilla = (px, py) => {
  let mejor = null, dmin = 1e9; const v = new THREE.Vector3(), lado = innerWidth / (E.cam.right - E.cam.left);
  Object.values(E.m.c).forEach(c => { v.set(c.x, E.alto(c.h), c.z).project(E.cam); const d = Math.hypot((v.x + 1) / 2 * innerWidth - px, (1 - v.y) / 2 * innerHeight - py); if (d < dmin) { dmin = d; mejor = c; } });
  return dmin < lado * .75 ? mejor : null;
};
E.marcar = c => {
  if (E.marca) { E.raiz.remove(E.marca); E.marca = null; } if (!c) return;
  const g = E.marca = grupo(); dona(g, .36, .055, '#ffc21a', 0, .05, 0).rotation.x = Math.PI / 2;
  const f = cil(g, .2, .001, .34, '#e8483f', 0, 1.35, 0, 4); cil(g, .07, .07, .3, '#e8483f', 0, 1.65, 0, 8); f.rotation.y = Math.PI / 4;
  g.position.set(c.x, E.alto(c.h), c.z); E.raiz.add(g);
};

// ---------- Movimiento ----------
E.anima = (ms, fn) => new Promise(res => E.tw.push({ t0: performance.now(), ms, fn, res }));
E.cancelar = () => { const l = E.tw || []; E.tw = []; l.forEach(t => t.res()); };
const ANG = [Math.PI, Math.PI / 2, 0, -Math.PI / 2], suave = t => t * t * (3 - 2 * t);
// Flecha curva en el piso, del lado al que miraba al lado al que mira ahora.
const MAT_F = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd23f'), depthTest: false, transparent: true });
const MAT_B = new THREE.MeshBasicMaterial({ color: new THREE.Color('#35313f'), depthTest: false, transparent: true });
E.arco = (de, a) => {
  const g = grupo(), r0 = ANG[de.d], s = (a.d - de.d + 4) % 4 === 1 ? -1 : 1, arriba = new THREE.Vector3(0, 1, 0);
  for (const [m, k, o] of [[MAT_B, 1.6, 6], [MAT_F, 1, 7]]) {
    for (let i = 0; i <= 9; i++) { const t = r0 + s * (.1 + i / 9 * 1.2), b = bola(g, .045 * k, '#fff', Math.sin(t) * .7, 0, Math.cos(t) * .7); b.scale.y = .3; b.material = m; b.renderOrder = o; }
    const t = r0 + s * 1.48, c = cil(g, .001, .13 * (k > 1 ? 1.4 : 1), .22 * (k > 1 ? 1.4 : 1), '#fff', Math.sin(t) * .7, 0, Math.cos(t) * .7, 12);
    c.quaternion.setFromUnitVectors(arriba, new THREE.Vector3(Math.cos(t) * s, 0, -Math.sin(t) * s)); c.material = m; c.renderOrder = o;
  }
  g.position.set(de.x, E.alto(E.m.c[de.x + ',' + de.z].h) + .06, de.z); return sinSombra(g);
};
E.sinGiro = () => { const q = E.enGiro; if (!q) return; E.enGiro = null; clearTimeout(q.fin); if (q.g.parent) q.g.parent.remove(q.g); q.mats.forEach(m => m.dispose()); if (E.pet) E.pet.visible = true; };
// Vista previa: una mascota transparente gira donde esa línea del código la hará girar.
E.giro = (de, a) => {
  E.sinGiro(); const g = grupo(), p = hacerMascota(E.quien, E.ropa), i = E.m.ini, mats = [], r0 = ANG[de.d], s = (a.d - de.d + 4) % 4 === 1 ? -1 : 1, aqui = de.x === i.x && de.z === i.z;
  if (aqui) E.pet.visible = false;
  else p.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .62; o.castShadow = false; mats.push(o.material); } });
  p.position.set(de.x, E.alto(E.m.c[de.x + ',' + de.z].h), de.z); p.rotation.y = r0; g.add(p, E.arco(de, a)); E.raiz.add(g);
  const q = E.enGiro = { g, mats, fin: setTimeout(() => { if (E.enGiro === q) E.sinGiro(); }, 1900) };
  E.anima(1100, t => { p.rotation.y = r0 + s * Math.PI / 2 * suave(Math.max(0, Math.min(1, t * 2 - .5))); });
};
E.volver = () => {
  E.sinGiro();
  E.cancelar(); const i = E.m.ini; E.pet.position.set(i.x, E.alto(E.m.c[i.x + ',' + i.z].h), i.z); E.pet.rotation.set(0, ANG[i.d], 0); E.pet.scale.setScalar(1);
  Object.values(E.comidas).forEach(f => { f.visible = true; f.scale.setScalar(1.25); });
};
E.paso = async (ev, ms) => {
  if (ev.a && ev.a.d !== ev.de.d) { const f = E.arco(ev.de, ev.a); E.raiz.add(f); setTimeout(() => { if (f.parent) f.parent.remove(f); }, ms + 120); }
  const p = E.pet, a = ev.de, hy = s => E.alto(E.m.c[s.x + ',' + s.z].h), y0 = hy(a);
  if (ev.mal) {
    const dx = DX[a.d], dz = DZ[a.d];
    if (ev.mal === 'vacio' || ev.mal === 'baja' ) {         // se asoma y resbala
      const fondo = ev.mal === 'vacio' ? 0 : E.alto(E.m.c[(a.x + dx) + ',' + (a.z + dz)].h);
      await E.anima(ms * 1.3, t => { const k = Math.min(1, t * 1.6); p.position.set(a.x + dx * .85 * k, t < .5 ? y0 + Math.sin(t * 6.28) * .12 : y0 + (fondo - y0) * Math.min(1, (t - .5) * 3), a.z + dz * .85 * k); });
    } else await E.anima(ms, t => { const k = Math.sin(t * Math.PI) * .26; p.position.set(a.x + dx * k, y0, a.z + dz * k); });
    const r = p.rotation.y; await E.anima(ms * 1.2, t => { p.rotation.y = r + Math.sin(t * 19) * .3 * (1 - t); });
    return;
  }
  const b = ev.a;
  if (ev.k === 'L' || ev.k === 'R') {
    const r0 = ANG[a.d], r1 = r0 + (ev.k === 'L' ? 1 : -1) * Math.PI / 2;
    await E.anima(ms * .8, t => { p.rotation.y = r0 + (r1 - r0) * suave(t); p.position.y = y0 + Math.sin(t * Math.PI) * .08; });
    return;
  }
  const y1 = hy(b), salto = ev.k === 'J', arco = salto ? .75 : .1;
  await E.anima(salto ? ms * 1.25 : ms, t => {
    const k = salto ? t : suave(t);
    p.position.set(a.x + (b.x - a.x) * k, y0 + (y1 - y0) * k + (salto ? Math.sin(t * Math.PI) : Math.abs(Math.sin(t * Math.PI * 2))) * arco, a.z + (b.z - a.z) * k);
    p.userData.pies.forEach((f, i) => f.position.y = .1 + Math.max(0, Math.sin(t * 12.56 + (i % 3 ? 0 : Math.PI))) * .08);
    const e = salto ? 1 + Math.sin(t * Math.PI) * .1 : 1; p.scale.set(2 - e, e, 2 - e);
  });
  if (ev.come) { const f = E.comidas[b.x + ',' + b.z]; if (f) { E.lluvia(f.position, 8); f.visible = false; } E.fiesta = performance.now() + 700; }
  if (salto) E.polvo(p.position);
};
E.festejo = async () => {
  E.fiesta = performance.now() + 3500; E.lluvia(E.pet.position, 46); E.publico.forEach(p => E.lluvia(p.position, 7)); const y = E.pet.position.y, r = E.pet.rotation.y;
  await E.anima(1100, t => { E.pet.position.y = y + Math.abs(Math.sin(t * 9.42)) * .5; E.pet.rotation.y = r + suave(t) * Math.PI * 2; });
};
E.lluvia = (p, n) => {
  for (let i = 0; i < n; i++) { const c = caja(E.raiz, .1, .1, .1, surtido[i % 6], p.x, p.y + .4, p.z, .02), a = Math.random() * 6.28, v = .7 + Math.random() * 1.8; c.castShadow = false; E.confeti.push({ c, v: new THREE.Vector3(Math.cos(a) * v, 2.5 + Math.random() * 3.2, Math.sin(a) * v), t: 0 }); }
};
E.polvo = p => { for (let i = 0; i < 6; i++) { const c = bola(E.raiz, .06, '#ffffff', p.x, p.y + .05, p.z), a = i * 1.05; c.castShadow = false; E.confeti.push({ c, v: new THREE.Vector3(Math.cos(a) * 1.1, 1.3, Math.sin(a) * 1.1), t: 1.05 }); } };
// Un toque a un adorno o a una mascota del público la hace brincar.
E.saludar = (px, py) => {
  let mejor = null, dmin = innerWidth / (E.cam.right - E.cam.left) * .6; const v = new THREE.Vector3();
  E.vivos.forEach(o => { if (!o.userData.toca) return; v.copy(o.position); v.y += .4; v.project(E.cam); const d = Math.hypot((v.x + 1) / 2 * innerWidth - px, (1 - v.y) / 2 * innerHeight - py); if (d < dmin) { dmin = d; mejor = o; } });
  if (mejor) mejor.userData.salta = performance.now(); return !!mejor;
};
let _ult = 0;
E.cuadro = ahora => {
  requestAnimationFrame(E.cuadro);
  const dt = Math.min(.05, (ahora - _ult) / 1000); _ult = ahora;
  if (E.oculto) return;
  // si el celular va lento, baja la nitidez poco a poco para mantener el movimiento
  if (dt < .05 || ahora - E.fijo > 1000) { E.ritmo = (E.ritmo || .017) * .98 + dt * .02; const pr = E.r.getPixelRatio(); if (E.ritmo > .036 && pr > 1 && !document.hidden) { E.r.setPixelRatio(Math.max(1, pr - .5)); E.ritmo = .02; E.tam = ''; E.encajar(); } }
  const reloj = performance.now();
  for (const t of [...E.tw]) { const k = Math.min(1, Math.max(0, (reloj - t.t0) / t.ms)); t.fn(k); if (k === 1) { E.tw.splice(E.tw.indexOf(t), 1); t.res(); } }
  const s = ahora / 1000, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const k0 = quieto ? 1 : Math.min(1, (reloj - E.entra) / 520); if (E.raiz) E.raiz.scale.y = k0 < 1 ? Math.max(.02, 1 + 2.4 * Math.pow(k0 - 1, 3) + 1.4 * Math.pow(k0 - 1, 2)) : 1;
  if (E.pet && !quieto && !E.tw.length) E.pet.scale.set(1, 1 + Math.sin(s * 3.2) * .022, 1);
  for (const v of E.vivos) {
    const u = v.userData; if (quieto && u.hecho) continue; u.hecho = true;      // sin movimiento: sólo se acomoda una vez
    if (u.vive) { u.vive(v, s, u.fase, u.partes); if (u.y0 !== undefined) { const j = (reloj - (u.salta || -1e9)) / 520; v.position.y = u.y0 + (u.dy || 0) + (j < 1 ? Math.sin(j * Math.PI) * .55 : 0); } }
    else if (v.userData.gira) { v.rotation.y = s * 1.6; v.position.y = v.userData.y + Math.sin(s * 2.4) * .05; }
    else { const c = (s + v.userData.brinca) % 4.5; v.position.y = v.userData.y + (c < .5 ? Math.sin(c * 6.28) * .32 : 0); }
  }
  for (const p of E.pet ? [E.pet, ...E.publico] : E.vivos) if (p.userData.ojos) p.userData.ojos.scale.y = !quieto && (s + (p.userData.brinca || p.userData.fase || 0)) % 3.4 < .12 ? .12 : 1;
  E.confeti = E.confeti.filter(k => { k.t += dt; k.v.y -= 9 * dt; k.c.position.addScaledVector(k.v, dt); k.c.rotation.x += dt * 8; k.c.rotation.z += dt * 6; if (k.t > 1.5) { k.c.parent && k.c.parent.remove(k.c); return false; } return true; });
  if (E.vista && Math.abs(E.vista.left - E.cam.left) + Math.abs(E.vista.top - E.cam.top) + Math.abs(E.vista.right - E.cam.right) > .002) {
    const k = quieto || performance.now() < E.fijo ? 1 : 1 - Math.pow(.0008, dt); for (const l in E.vista) E.cam[l] += (E.vista[l] - E.cam[l]) * k; E.cam.updateProjectionMatrix();
  }
  E.r.render(E.s, E.cam);
};
// Fotos de los modelos para los botones y el mapa.
E.fotos = (lista, w, h) => {
  const e = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, w / h, .1, 50);
  e.add(new THREE.HemisphereLight(0xffffff, 0xb9a8c9, .78)); const l = new THREE.DirectionalLight(0xfff3e0, .6); l.position.set(-3, 6, 6); e.add(l);
  const pr = E.r.getPixelRatio(); E.r.setPixelRatio(1); E.r.setSize(w, h, false);
  const out = lista.map(({ g, d = 4.2, y = .5 }) => { e.add(g); cam.position.set(d * .33, y + d * .36, d * .92); cam.lookAt(0, y, 0); E.r.render(e, cam); const u = E.r.domElement.toDataURL('image/png'); e.remove(g); return u; });
  E.r.setPixelRatio(pr); E.r.setSize(innerWidth, innerHeight, false); return out;
};
