// Modelos 3D hechos por código (piezas redondeadas de un solo color).
const G = {}, MAT = {};
const mat = c => MAT[c] || (MAT[c] = new THREE.MeshLambertMaterial({ color: new THREE.Color(c).convertSRGBToLinear() }));

function geoCaja(w, h, d, r) {
  const k = [w, h, d, r].join();
  if (G[k]) return G[k];
  const n = r > .1 ? 3 : Math.max(w, h, d) < .32 ? 1 : 2, s = 2 * n + 1,       // piezas chicas, menos detalle
    g = new THREE.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, nor = g.attributes.normal;
  r = Math.min(r, w / 2, h / 2, d / 2);
  const v = new THREE.Vector3(), T = [w, h, d];
  for (let i = 0; i < p.count; i++) {
    const c = [p.getX(i), p.getY(i), p.getZ(i)].map(a => { const j = Math.round((a + .5) * s); return j <= n ? -(1 - j / n) : (j - n - 1) / n; });
    const lado = [p.getX(i), p.getY(i), p.getZ(i)].map(a => a < 0 ? -1 : 1);
    v.set(...c).normalize();
    nor.setXYZ(i, v.x, v.y, v.z);
    const q = lado.map((l, e) => l * (T[e] / 2 - r) + v.getComponent(e) * r);
    p.setXYZ(i, ...q);
  }
  return G[k] = g;
}
function malla(g, c, x, y, z, padre) { const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (padre) padre.add(m); return m; }
const caja = (p, w, h, d, c, x = 0, y = 0, z = 0, r = .05) => malla(geoCaja(w, h, d, r), c, x, y, z, p);
const cil = (p, a, b, h, c, x = 0, y = 0, z = 0, seg = 20) => { const k = ['c', a, b, h, seg].join(); return malla(G[k] || (G[k] = new THREE.CylinderGeometry(a, b, h, seg)), c, x, y, z, p); };
const bola = (p, r, c, x = 0, y = 0, z = 0) => { const k = 'b' + r; return malla(G[k] || (G[k] = new THREE.SphereGeometry(r, r < .09 ? 9 : 16, r < .09 ? 7 : 12)), c, x, y, z, p); };
const dona = (p, R, r, c, x = 0, y = 0, z = 0) => { const k = 't' + R + ',' + r; const m = malla(G[k] || (G[k] = new THREE.TorusGeometry(R, r, 10, 22)), c, x, y, z, p); return m; };
const grupo = () => new THREE.Group();

// Une un grupo quieto en una sola malla para que vaya fluido en celulares.
const MAT_V = new THREE.MeshLambertMaterial({ vertexColors: true });
function unir(g) {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), pos = [], nor = [], col = [], idx = [];
  const v = new THREE.Vector3(), mm = new THREE.Matrix4(), nm = new THREE.Matrix3();
  g.traverse(o => {
    if (!o.isMesh) return;
    const a = o.geometry.attributes, base = pos.length / 3, c = o.material.color;
    mm.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(mm);
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(mm); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
      if (a.color) col.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); else col.push(c.r, c.g, c.b);
    }
    for (const i of o.geometry.index.array) idx.push(base + i);
  });
  const q = new THREE.BufferGeometry();
  q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  q.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  q.setIndex(idx);
  const m = new THREE.Mesh(q, MAT_V); m.castShadow = m.receiveShadow = true; m.userData.propia = true;
  return m;
}

// ---------- Mascotas ----------
const MASCOTAS = [
  { id: 'zorro', nombre: 'Zorro', c: '#ee7a3b', claro: '#fff0e0', oreja: 'punta', cola: '#ee7a3b', pide: 0 },
  { id: 'vaca', nombre: 'Vaca', c: '#f7f3f5', claro: '#f5b5b8', oreja: 'vaca', manchas: '#3b3547', pide: 0 },
  { id: 'cerdito', nombre: 'Cerdito', c: '#f49ac1', claro: '#e56fa4', oreja: 'corta', pide: 0 },
  { id: 'osito', nombre: 'Osito', c: '#a9693f', claro: '#f3c592', oreja: 'redonda', mejillas: '#f08a80', pide: 6 },
  { id: 'pollito', nombre: 'Pollito', c: '#ffc845', claro: '#f58634', oreja: 'cresta', pico: 1, pide: 12 },
  { id: 'conejo', nombre: 'Conejo', c: '#cf8a63', claro: '#ffe3cf', oreja: 'larga', pide: 20 },
  { id: 'elefante', nombre: 'Elefante', c: '#a9a6d6', claro: '#8d89c4', oreja: 'elefante', trompa: 1, pide: 30 },
  { id: 'tigre', nombre: 'Tigre', c: '#f59a35', claro: '#fff3e2', oreja: 'redonda', rayas: '#3b3547', cola: '#f59a35', pide: 42 },
  { id: 'robot', nombre: 'Robot', c: '#8d93b8', claro: '#4fd1c0', oreja: 'antena', pide: 60 },
];
function hacerMascota(id, ropa = {}) {        // ropa: { cabeza, cara, espalda, color } con ids de ropa.js
  const e = { ...(MASCOTAS.find(m => m.id === id) || MASCOTAS[0]) }, tinte = ropa.color && prenda(ropa.color);
  if (tinte) { if (e.cola) e.cola = tinte.color; e.c = tinte.color; }
  if (ropa.cabeza && (e.oreja === 'antena' || e.oreja === 'cresta')) e.oreja = 'nada';
  const g = grupo(), q = grupo(), osc = '#2e2938';
  const f = .33;                      // cara delantera
  caja(q, .7, .64, .66, e.c, 0, .46, 0, .13);
  const par = fn => { fn(-1); fn(1); };
  if (e.oreja === 'punta') par(s => { const o = cil(q, .001, .13, .24, e.c, s * .22, .86, .02, 4); const i = cil(q, .001, .07, .14, e.claro, s * .22, .84, .09, 4); o.rotation.y = i.rotation.y = Math.PI / 4; });
  if (e.oreja === 'redonda') par(s => { bola(q, .13, e.c, s * .27, .8, 0).scale.z = .6; bola(q, .075, e.claro, s * .27, .81, .06).scale.z = .5; });
  if (e.oreja === 'corta') par(s => { const o = caja(q, .16, .16, .08, e.claro, s * .22, .8, .1, .04); o.rotation.z = s * -.5; });
  if (e.oreja === 'larga') par(s => { const o = caja(q, .14, .38, .1, e.c, s * .16, .93, 0, .05); caja(q, .07, .26, .04, e.claro, s * .165, .93, .045, .02); o.rotation.z = 0; });
  if (e.oreja === 'vaca') par(s => { cil(q, .02, .06, .16, '#e0b27d', s * .16, .85, 0, 10).rotation.z = s * -.35; caja(q, .18, .1, .08, e.manchas, s * .42, .66, 0, .04); });
  if (e.oreja === 'cresta') { caja(q, .09, .14, .2, '#e8483f', 0, .82, .04, .04); par(s => caja(q, .08, .26, .3, '#f3ab2d', s * .37, .42, -.02, .04)); }
  if (e.oreja === 'elefante') par(s => { const o = caja(q, .1, .4, .34, e.claro, s * .4, .54, -.02, .05); o.rotation.y = s * .5; });
  if (e.oreja === 'antena') { cil(q, .025, .025, .2, osc, 0, .86, 0, 8); bola(q, .07, '#f2683c', 0, .98, 0); par(s => cil(q, .08, .08, .08, e.claro, s * .38, .48, 0).rotation.z = Math.PI / 2); }
  if (e.manchas) { caja(q, .24, .22, .06, e.manchas, .2, .62, f - .03, .03); caja(q, .06, .26, .24, e.manchas, -.34, .5, -.1, .03); caja(q, .26, .06, .22, e.manchas, -.1, .77, -.14, .03); }
  if (e.rayas) for (const z of [-.18, 0, .18]) caja(q, .4 - Math.abs(z), .05, .07, e.rayas, 0, .775, z, .02), par(s => caja(q, .05, .2, .07, e.rayas, s * .34, .58, z, .02));
  if (e.mejillas) par(s => bola(q, .06, e.mejillas, s * .25, .34, f).scale.z = .25);
  if (e.cola) { const t = caja(q, .15, .15, .36, e.cola, 0, .42, -.46, .07); t.rotation.x = .5; caja(q, .13, .13, .14, e.id === 'zorro' ? e.claro : e.rayas, 0, .53, -.63, .06); }
  else if (!e.pico && e.id !== 'robot') bola(q, .08, e.id === 'vaca' ? e.manchas : e.claro, 0, .4, -.36);
  // hocico
  if (e.pico) { const p = caja(q, .2, .1, .16, e.claro, 0, .4, f + .05, .04); p.rotation.x = .1; }
  else if (e.trompa) { caja(q, .16, .16, .16, e.claro, 0, .4, f + .05, .06); caja(q, .14, .24, .13, e.claro, 0, .27, f + .11, .06); par(s => caja(q, .05, .13, .05, '#fff', s * .14, .28, f + .02, .02)); }
  else if (e.id === 'robot') { caja(q, .3, .1, .05, osc, 0, .32, f, .02); for (const x of [-.08, 0, .08]) caja(q, .04, .05, .03, e.claro, x, .32, f + .025, .01); }
  else { caja(q, .32, .2, .1, e.claro, 0, .35, f + .01, .05); if (e.id === 'cerdito' || e.id === 'vaca') par(s => bola(q, .025, osc, s * .06, .36, f + .06)); else caja(q, .1, .07, .06, osc, 0, .41, f + .05, .03); }
  for (const l of ['cabeza', 'cara', 'espalda']) { const r = ropa[l] && prenda(ropa[l]); if (!r) continue; r.haz(q); if (r.vidrio) { const v = bola(g, .56, '#fff', 0, .55, 0); v.material = matT('#bfe9ff', .28); v.castShadow = false; v.renderOrder = 2; } }
  const cuerpo = unir(q); g.add(cuerpo);
  const ojos = grupo(); ojos.position.y = .55; g.add(ojos);
  par(s => {
    const b = bola(ojos, .1, '#ffffff', s * .18, 0, f - .005); b.scale.z = .35;
    const p = bola(ojos, .062, osc, s * .165, -.005, f + .024); p.scale.z = .35;
    bola(ojos, .02, '#ffffff', s * .165 + .022, .024, f + .044).scale.z = .4;
    b.castShadow = p.castShadow = false;
  });
  const pies = [[-.2, .18], [.2, .18], [-.2, -.18], [.2, -.18]].map(([x, z]) => caja(g, .2, .2, .2, e.pico ? e.claro : e.c, x, .1, z, .06));
  g.userData = { ojos, pies, cuerpo };
  return g;
}

// ---------- Comida ----------
const COMIDAS = [
  g => { bola(g, .19, '#e5463c', 0, 0, 0).scale.y = .92; cil(g, .015, .02, .12, '#6b4226', 0, .2, 0, 6); caja(g, .14, .03, .07, '#5cb338', .08, .22, 0, .015).rotation.z = .4; },
  g => { const d = dona(g, .14, .08, '#e0a562'), c = dona(g, .14, .075, '#f26fa7', 0, 0, .025); for (let i = 0; i < 7; i++) { const a = i * .9; caja(g, .05, .018, .018, ['#fff', '#ffd23f', '#4fc3f7'][i % 3], Math.cos(a) * .14, Math.sin(a) * .14, .1, .008).rotation.z = a * 2; } },
  g => { cil(g, .13, .02, .28, '#e6a75c', 0, -.1, 0, 14); bola(g, .15, '#ff8fb8', 0, .08, 0); bola(g, .11, '#fff3d6', 0, .22, 0); bola(g, .04, '#e5463c', 0, .34, 0); },
  g => { cil(g, .19, .18, .07, '#d98e43', 0, -.12, 0); cil(g, .2, .2, .04, '#6cc04a', 0, -.06, 0, 10); cil(g, .18, .18, .06, '#7a4326', 0, -.01, 0); caja(g, .34, .025, .34, '#ffc93c', 0, .03, 0, .01).rotation.y = .5; const p = bola(g, .19, '#e39b4f', 0, .05, 0); p.scale.y = .7; },
  g => { cil(g, .11, .11, .28, '#45c46b', 0, -.02, 0); cil(g, .115, .115, .08, '#2f3a56', 0, -.13, 0); cil(g, .115, .115, .05, '#2f3a56', 0, .12, 0); cil(g, .045, .045, .06, '#ffd23f', 0, .17, 0); caja(g, .08, .1, .03, '#ffffff', 0, .01, .1, .01); },
  g => { bola(g, .13, '#ffc93c', 0, 0, 0); for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4, p = cil(g, .005, .1, .2, '#ffc93c', Math.sin(a) * .16, Math.cos(a) * .16, 0, 8); p.rotation.z = -a; } },
  g => { caja(g, .24, .36, .13, '#ff7fa8', 0, .05, 0, .06); caja(g, .24, .13, .135, '#fff3dc', 0, .17, 0, .06); cil(g, .025, .025, .2, '#d9a566', 0, -.2, 0, 8); },
];
function hacerComida(i) { const g = grupo(); COMIDAS[i](g); const m = unir(g); m.scale.setScalar(1.25); return m; }
function hacerMeta() {
  const g = grupo();
  cil(g, .3, .34, .08, '#ffffff', 0, .04, 0); cil(g, .22, .22, .03, '#ffd23f', 0, .09, 0);
  cil(g, .03, .03, 1, '#ffffff', -.18, .55, -.18, 8); bola(g, .055, '#ffd23f', -.18, 1.07, -.18);
  const o = grupo(), b = o.userData.tela = grupo(); o.add(unir(g), b); b.position.set(-.18, .88, -.18);
  caja(b, .42, .26, .05, '#e8483f', .23, 0, 0, .02); caja(b, .1, .1, .06, '#fff', .23, 0, .005, .02).rotation.z = Math.PI / 4;
  return o;
}
const COLOR = { b: '#2f7df0', r: '#e8433f', y: '#ffc21a' };
function senal(g, c, x, y, z) {       // forma distinta por color: círculo, triángulo, cuadrado
  const m = c === 'y' ? caja(g, .58, .06, .58, COLOR.y, x, y, z, .03) : cil(g, c === 'r' ? .42 : .32, c === 'r' ? .42 : .32, .06, COLOR[c], x, y, z, c === 'r' ? 3 : 28);
  if (c === 'r') m.rotation.y = Math.PI; return m;
}

function hacerObstaculo(mundo) {        // roca en la granja, barrera a rayas en lo demás
  const g = grupo();
  if (!mundo) { caja(g, .66, .46, .56, '#9a97a8', 0, .22, 0, .16).rotation.y = .4; caja(g, .36, .34, .36, '#b5b2c1', .1, .44, -.04, .12).rotation.y = .9; caja(g, .28, .24, .26, '#86839a', -.24, .13, .26, .09); return g; }
  for (const x of [-.32, .32]) { caja(g, .1, .62, .1, '#ffffff', x, .31, 0, .03); caja(g, .16, .06, .5, '#35313f', x, .03, 0, .02); bola(g, .07, '#ffc21a', x, .66, 0); }
  for (const y of [.24, .47]) for (let i = 0; i < 5; i++) caja(g, .17, .17, .09, i % 2 ? '#ffffff' : '#e8433f', -.32 + i * .16, y, .03, .015);
  return g;
}

// ---------- Decorado por mundo: [altos..., bajos...] ----------
const surtido = ['#e8483f', '#ffc21a', '#3f9be0', '#5cb85c', '#f58634', '#a06bd6'];
const DECO = [
  { alto: [
      g => { cil(g, .09, .12, .5, '#8a5a36', 0, .25, 0, 10); caja(g, .8, .55, .8, '#4f9e3c', 0, .72, 0, .2); caja(g, .55, .42, .55, '#66b84d', .02, 1.12, 0, .17); },
      g => { caja(g, .9, .7, .8, '#d9503f', 0, .35, 0, .05); const t = caja(g, .7, .7, .86, '#7d3b32', 0, .72, 0, .05); t.rotation.z = Math.PI / 4; caja(g, .36, .46, .05, '#fff1dc', 0, .24, .4, .02); caja(g, .28, .38, .06, '#a83a2d', 0, .22, .41, .02); },
      g => { cil(g, .1, .12, .4, '#8a5a36', 0, .2, 0, 10); for (const [r, y] of [[.44, .55], [.35, .85], [.24, 1.13]]) cil(g, .03, r, .42, '#3f8f4a', 0, y, 0, 9); },
      g => { cil(g, .2, .34, 1.1, '#fff1dc', 0, .55, 0, 8); cil(g, .02, .27, .34, '#d9503f', 0, 1.27, 0, 8); caja(g, .2, .32, .06, '#8a5a36', 0, .17, .31, .02); caja(g, .13, .13, .06, '#7ec4e8', 0, .7, .26, .02); } ],
    bajo: [
      g => { const b = cil(g, .3, .3, .55, '#eec35a', 0, .3, 0); b.rotation.z = Math.PI / 2; for (const x of [-.14, .14]) cil(g, .31, .31, .04, '#c9923a', x, .3, 0).rotation.z = Math.PI / 2; },
      g => { for (const x of [-.3, 0, .3]) caja(g, .12, .5, .1, '#fff6e6', x, .25, 0, .03); for (const y of [.16, .36]) caja(g, .9, .09, .06, '#fff6e6', 0, y, -.02, .02); },
      g => { for (let i = 0; i < 5; i++) { const o = bola(g, .16, '#f28a2e', Math.cos(i * 1.257) * .1, .16, Math.sin(i * 1.257) * .1); } cil(g, .03, .04, .14, '#4f9e3c', 0, .36, 0, 6); },
      g => { for (const [x, z, c] of [[-.2, .1, '#fff'], [.15, .2, '#ff8fb8'], [.1, -.2, '#ffd23f']]) { cil(g, .02, .02, .22, '#3f8f4a', x, .11, z, 6); cil(g, .09, .09, .04, c, x, .23, z, 8); bola(g, .04, '#f58634', x, .25, z); } } ] },
  { alto: [
      g => { caja(g, .74, 1.3, .7, '#e9f1f5', 0, .65, 0, .09); caja(g, .66, .03, .04, '#9fb4c0', 0, .85, .35, .01); for (const y of [.65, 1.03]) caja(g, .05, .22, .06, '#7d93a0', .24, y, .37, .02); },
      g => { caja(g, .9, .8, .75, '#4d5570', 0, .4, 0, .06); caja(g, .62, .4, .05, '#23283a', 0, .34, .37, .03); caja(g, .46, .24, .03, '#ffb74a', 0, .34, .4, .02); for (const x of [-.22, .22]) cil(g, .16, .16, .04, '#23283a', x, .82, 0); cil(g, .19, .17, .22, '#e8483f', -.22, .95, 0); cil(g, .2, .2, .03, '#fff', -.22, 1.07, 0); },
      g => { cil(g, .3, .36, .1, '#fff', 0, .05, 0); cil(g, .05, .05, .3, '#fff', 0, .2, 0, 8); cil(g, .5, .46, .06, '#fff', 0, .36, 0, 28); cil(g, .38, .38, .3, '#f7a6c4', 0, .54, 0, 28); cil(g, .39, .39, .07, '#fff6ee', 0, .72, 0, 28); for (let i = 0; i < 6; i++) bola(g, .06, '#e5463c', Math.cos(i * 1.05) * .28, .8, Math.sin(i * 1.05) * .28); } ],
    bajo: [
      g => { cil(g, .42, .3, .06, '#fff', 0, .04, 0, 26); const q = grupo(); COMIDAS[3](q); q.scale.setScalar(1.35); q.position.y = .28; g.add(q); },
      g => { cil(g, .42, .42, .06, '#e3a552', 0, .05, 0, 26); cil(g, .36, .36, .03, '#ffcf5c', 0, .09, 0, 26); for (const [x, z] of [[-.15, .1], [.12, .16], [.05, -.16], [-.18, -.12], [.22, -.05]]) cil(g, .07, .07, .03, '#d9402f', x, .11, z, 12); },
      g => { cil(g, .28, .24, .34, '#5b7fb5', 0, .18, 0); cil(g, .29, .29, .04, '#dfe8f2', 0, .37, 0); bola(g, .05, '#2e2938', 0, .42, 0); for (const s of [-1, 1]) caja(g, .12, .06, .1, '#2e2938', s * .32, .28, 0, .03); },
      g => { const z = cil(g, .1, .02, .42, '#f28a2e', 0, .12, 0, 10); z.rotation.z = Math.PI / 2; for (const a of [-.5, 0, .5]) caja(g, .2, .04, .05, '#4f9e3c', -.28, .14, a * .16, .02).rotation.y = a; } ] },
  { alto: [
      g => { caja(g, .72, 1.3, .6, '#a25bd6', 0, .65, -.05, .06); caja(g, .74, .2, .66, '#f58634', 0, 1.22, 0, .05); const p = caja(g, .54, .42, .06, '#1f1b2b', 0, .9, .25, .03); p.rotation.x = -.15; caja(g, .16, .12, .03, '#5be08a', -.1, .92, .3, .01); caja(g, .1, .1, .03, '#ffd23f', .13, .85, .3, .01); caja(g, .72, .1, .34, '#7a3fb0', 0, .56, .3, .04); cil(g, .02, .02, .14, '#ddd', -.15, .66, .32, 6); bola(g, .05, '#e8483f', -.15, .75, .32); for (const x of [.05, .2]) cil(g, .04, .04, .04, '#ffd23f', x, .62, .32, 10); },
      g => { caja(g, .74, 1.25, .58, '#e8553f', 0, .63, 0, .07); caja(g, .46, .84, .05, '#2b2638', -.08, .74, .28, .03); for (let i = 0; i < 9; i++) caja(g, .09, .14, .05, surtido[i % 6], -.21 + (i % 3) * .13, 1 - (i / 3 | 0) * .26, .31, .02); caja(g, .1, .3, .04, '#ffd23f', .26, .8, .29, .02); caja(g, .44, .12, .04, '#2b2638', -.05, .2, .29, .02); },
      g => { caja(g, .5, .08, .4, '#574a94', 0, .04, 0, .03); caja(g, .1, .6, .1, '#8f80d6', 0, .34, -.05, .03); caja(g, .1, .36, .08, '#8f80d6', 0, .76, -.08, .03); } ],
    bajo: [
      g => { caja(g, .85, .16, .6, '#e25bb4', 0, .42, 0, .05); caja(g, .7, .04, .46, '#2b2638', 0, .5, 0, .01); for (const x of [-.3, .3]) caja(g, .12, .36, .4, '#574a94', x, .18, 0, .03); cil(g, .06, .06, .05, '#ffd23f', .1, .54, .05, 14); },
      g => { caja(g, .5, .34, .5, '#f58634', 0, .17, 0, .06); bola(g, .24, '#c9eefc', 0, .46, 0); cil(g, .12, .15, .08, '#e8553f', 0, .7, 0); },
      g => { caja(g, .34, .3, .34, '#3f9be0', 0, .15, 0, .05); caja(g, .08, .32, .36, '#ffd23f', 0, .15, 0, .02); caja(g, .28, .24, .28, '#e8483f', .32, .12, .16, .04); caja(g, .3, .25, .07, '#fff', .32, .12, .16, .02); } ] },
  { alto: [
      g => { caja(g, .92, 1.2, .1, '#5b6f9c', 0, .6, -.2, .03); for (const y of [.12, .5, .88]) { caja(g, .92, .07, .42, '#7f95c4', 0, y, 0, .02); for (let i = 0; i < 4; i++) caja(g, .15, .22, .2, surtido[(i + (y * 10 | 0)) % 6], -.32 + i * .21, y + .15, .03, .04); } },
      g => { caja(g, .74, 1.3, .6, '#1f7f73', 0, .65, 0, .07); caja(g, .58, .9, .05, '#c9eefc', 0, .74, .29, .03); for (let i = 0; i < 6; i++) cil(g, .06, .06, .18, surtido[i], -.17 + (i % 3) * .17, .95 - (i / 3 | 0) * .4, .32, 10); },
      g => { cil(g, .025, .025, 1, '#dfe8f2', -.4, .5, 0, 8); cil(g, .025, .025, 1, '#dfe8f2', .4, .5, 0, 8); caja(g, .86, .05, .05, '#dfe8f2', 0, 1, 0, .02); for (const s of [-1, 1]) caja(g, .06, .05, .4, '#dfe8f2', s * .4, .03, 0, .02); ['#e8483f', '#ffc21a', '#5cb85c', '#a06bd6'].forEach((c, i) => caja(g, .08, .56, .34, c, -.27 + i * .18, .68, 0, .03)); } ],
    bajo: [
      g => { caja(g, .8, .1, .54, '#b9743f', 0, .34, 0, .03); for (const x of [-.3, .3]) caja(g, .08, .3, .44, '#8a5230', x, .15, 0, .02); for (let i = 0; i < 6; i++) bola(g, .1, i < 3 ? '#f28a2e' : '#6cc04a', -.24 + (i % 3) * .2 + (i > 2 ? .06 : 0), .46, i < 3 ? .12 : -.1); },
      g => { caja(g, .56, .32, .44, '#5b7fd1', 0, .16, 0, .06); const p = caja(g, .34, .22, .06, '#2b2638', 0, .44, -.05, .03); p.rotation.x = -.35; caja(g, .28, .04, .16, '#eef3f8', 0, .33, .12, .01); },
      g => { caja(g, .56, .26, .4, '#e8553f', 0, .28, 0, .05); caja(g, .48, .06, .32, '#7a2a20', 0, .39, 0, .02); bola(g, .1, '#ffc21a', -.1, .44, 0); caja(g, .1, .24, .1, '#5cb85c', .1, .5, 0, .03); for (const x of [-.2, .2]) for (const z of [-.14, .14]) bola(g, .06, '#2b2638', x, .07, z); dona(g, .16, .025, '#dfe8f2', -.34, .42, 0).rotation.y = Math.PI / 2; } ] },
  { alto: [
      g => { caja(g, .74, 1.3, .6, '#2f3a62', 0, .65, 0, .06); for (let i = 0; i < 4; i++) { caja(g, .58, .2, .05, '#4a588c', 0, 1.1 - i * .29, .29, .02); for (let j = 0; j < 3; j++) bola(g, .032, ['#5be08a', '#ffd23f', '#e8483f'][(i + j) % 3], -.2 + j * .1, 1.1 - i * .29, .325); } },
      g => { cil(g, .3, .38, .12, '#dfe5f7', 0, .06, 0); cil(g, .06, .08, .7, '#8493c4', 0, .45, 0, 10); const p = cil(g, .46, .1, .2, '#dfe5f7', .05, .95, .05, 24); p.rotation.set(.6, 0, -.3); bola(g, .07, '#f2683c', .12, 1.1, .16); },
      g => { cil(g, .34, .38, .14, '#5b6bb0', 0, .07, 0); cil(g, .27, .27, .8, '#7ff0dc', 0, .54, 0, 24); cil(g, .34, .34, .12, '#5b6bb0', 0, 1, 0); for (const [y, r] of [[.35, .08], [.6, .06], [.78, .04]]) bola(g, r, '#ffffff', r - .05, y, .25); } ],
    bajo: [
      g => { caja(g, .8, .08, .5, '#dfe5f7', 0, .36, 0, .03); for (const x of [-.3, .3]) caja(g, .07, .32, .4, '#8493c4', x, .16, 0, .02); cil(g, .03, .15, .24, '#e25bb4', -.18, .52, 0, 16); cil(g, .035, .035, .1, '#fff', -.18, .67, 0, 10); cil(g, .06, .06, .24, '#5be08a', .16, .52, .04, 12); },
      g => { caja(g, .4, .36, .36, '#f2683c', 0, .34, 0, .07); caja(g, .28, .14, .04, '#2b2638', 0, .38, .18, .02); for (const x of [-.07, .07]) bola(g, .035, '#7ff0dc', x, .38, .2); for (const s of [-1, 1]) { const r = cil(g, .13, .13, .1, '#2b2638', s * .22, .13, 0, 16); r.rotation.z = Math.PI / 2; } cil(g, .015, .015, .16, '#fff', .1, .58, 0, 6); bola(g, .035, '#ffd23f', .1, .67, 0); },
      g => { const e = dona(g, .24, .08, '#8493c4', 0, .1, 0); e.rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; caja(g, .12, .14, .12, '#8493c4', Math.cos(a) * .33, .1, Math.sin(a) * .33, .02).rotation.y = -a; } } ] },
  { alto: [
      g => { cil(g, .24, .28, .7, '#ffffff', 0, .55, 0, 20); cil(g, .02, .24, .42, '#e8483f', 0, 1.11, 0, 20); const v = cil(g, .11, .11, .06, '#4fb7f0', 0, .7, .25, 18); v.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const a = i * 2.094 + .52; caja(g, .1, .4, .24, '#e8483f', Math.sin(a) * .32, .24, Math.cos(a) * .32, .04).rotation.y = a; } cil(g, .16, .12, .14, '#4a4358', 0, .13, 0); },
      g => { cil(g, .04, .1, .5, '#d6caf7', 0, .25, 0, 10); bola(g, .36, '#f58634', 0, .84, 0); const a = dona(g, .52, .05, '#ffd9a0', 0, .84, 0); a.rotation.set(1.25, .25, 0); },
      g => { for (const s of [-1, 1]) caja(g, .1, .5, .1, '#8f7bc9', s * .24, .25, 0, .03); cil(g, .5, .5, .12, '#c9c3dd', 0, .6, 0, 26); bola(g, .27, '#7fe3f0', 0, .7, 0); for (let i = 0; i < 6; i++) bola(g, .05, '#ffc21a', Math.cos(i * 1.047) * .46, .64, Math.sin(i * 1.047) * .46); } ],
    bajo: [
      g => { cil(g, .3, .42, .16, '#b7a6ea', 0, .08, 0, 18); cil(g, .2, .2, .03, '#7d66bd', 0, .16, 0, 18); },
      g => { caja(g, .34, .4, .3, '#6fd36a', 0, .24, 0, .12); bola(g, .1, '#ffffff', 0, .32, .13); bola(g, .05, '#2b2638', 0, .32, .215); for (const s of [-1, 1]) { cil(g, .015, .015, .14, '#6fd36a', s * .1, .49, 0, 6); bola(g, .035, '#ffc21a', s * .1, .57, 0); } },
      g => { caja(g, .56, .16, .36, '#dfe5f7', 0, .26, 0, .05); caja(g, .3, .04, .26, '#3f6fd1', 0, .36, 0, .01); for (const x of [-.2, .2]) for (const z of [-.16, .16]) bola(g, .1, '#4a4358', x, .1, z); cil(g, .015, .015, .24, '#fff', .22, .45, 0, 6); bola(g, .04, '#e8483f', .22, .58, 0); } ] },
  { alto: [
      g => { caja(g, .86, 1.45, .74, '#f0a63c', 0, .72, 0, .05); caja(g, .94, .1, .82, '#fff1dc', 0, 1.46, 0, .03); for (const y of [.62, .95, 1.26]) for (const x of [-.24, 0, .24]) caja(g, .15, .2, .05, '#7ec4e8', x, y, .36, .015); caja(g, .26, .36, .06, '#7a4a2a', 0, .2, .36, .02); caja(g, .5, .06, .2, '#e8483f', 0, .43, .42, .02); },
      g => { cil(g, .16, .18, .08, '#4a4f63', 0, .04, 0, 16); cil(g, .045, .045, .8, '#6b7188', 0, .44, 0, 10); caja(g, .3, .66, .24, '#3a3f52', 0, 1.1, 0, .07); },
      g => { cil(g, .09, .12, .5, '#8a5a36', 0, .28, 0, 10); caja(g, .6, .16, .6, '#d3dae6', 0, .08, 0, .04); bola(g, .4, '#5fae4a', 0, .86, 0); bola(g, .27, '#74c25c', .16, 1.12, .08); },
      g => { caja(g, .8, 1.05, .7, '#5b8fd1', 0, .52, 0, .05); caja(g, .5, .5, .5, '#5b8fd1', 0, 1.25, -.05, .05); for (const y of [.55, .86]) for (const x of [-.22, .22]) caja(g, .22, .16, .05, '#ffe9a8', x, y, .34, .015); caja(g, .6, .2, .05, '#fff', 0, .22, .35, .02); } ],
    bajo: [
      g => { caja(g, .74, .2, .38, '#3f9be0', 0, .2, 0, .07); caja(g, .4, .2, .34, '#c9eefc', -.03, .38, 0, .07); caja(g, .3, .05, .35, '#3f9be0', -.03, .48, 0, .02); for (const x of [-.22, .22]) for (const z of [-.18, .18]) { const r = cil(g, .1, .1, .07, '#2b2638', x, .1, z, 14); r.rotation.x = Math.PI / 2; } for (const z of [-.11, .11]) bola(g, .035, '#fff1a8', .37, .22, z); },
      g => { for (const y of [.26, .46]) caja(g, .72, .08, y > .3 ? .06 : .3, '#b9743f', 0, y, y > .3 ? -.14 : 0, .02); for (const x of [-.26, .26]) caja(g, .07, .26, .26, '#4a4f63', x, .13, 0, .02); },
      g => { caja(g, .3, .42, .28, '#3f6fd1', 0, .36, 0, .06); cil(g, .15, .15, .28, '#3f6fd1', 0, .57, 0, 18).rotation.x = Math.PI / 2; caja(g, .18, .035, .03, '#23428a', 0, .5, .145, .01); for (const x of [-.1, .1]) caja(g, .05, .16, .2, '#4a4f63', x, .08, 0, .02); } ] },
];
const _deco = {};
function hacerDeco(mundo, tipo, i) {
  const l = DECO[mundo][tipo], k = mundo + tipo + (i %= l.length);
  if (!_deco[k]) { const g = grupo(); l[i](g); _deco[k] = unir(g); }
  const m = _deco[k].clone(); m.userData = {}; return m;
}
