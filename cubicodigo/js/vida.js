// Todo lo que se mueve en los escenarios: partes animadas, ambiente y piso.
const MAT_T = {};
const matT = (c, o) => MAT_T[c + o] || (MAT_T[c + o] = new THREE.MeshLambertMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), transparent: true, opacity: o, depthWrite: false }));
const sinSombra = g => { g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); return g; };
const { sin, cos, abs, PI } = Math;
const meceZ = k => (o, s, f) => { o.rotation.z = sin(s * 1.7 + f) * k; };
const flota = (k, v = 1.6) => (o, s, f) => { o.userData.dy = (1 + sin(s * v + f)) * k; };
const brinca = (alto, cada) => (o, s, f) => { const c = (s + f) % cada; o.userData.dy = c < .45 ? sin(c / .45 * PI) * alto : 0; };
const pasea = (k, v) => (o, s, f) => { const u = o.userData, t = s * v + f; o.position.x = u.x0 + sin(t) * k; o.rotation.y += ((cos(t) > 0 ? PI / 2 : -PI / 2) - o.rotation.y) * .08; };
const vapor = (x, y, z) => g => { for (let i = 0; i < 3; i++) { const b = bola(g, .1, '#fff', x, y, z); b.material = matT('#ffffff', .55); b.userData.i = i; } g.userData.y = y; };
const sube = (o, s, f, p) => p.children.forEach((b, i) => { const k = (s * .45 + f + i / 3) % 1; b.position.y = p.userData.y + k * .7; b.scale.setScalar(.35 + sin(k * PI) * .9); });

// VIDA[mundo + tipo + número] = { p: piezas que se mueven aparte, a: animación(objeto, segundos, fase, piezas) }
const VIDA = {
  '0alto0': { a: meceZ(.035) }, '0alto2': { a: meceZ(.03) },
  '0alto3': { p: g => { g.position.set(0, 1.18, .3); for (let i = 0; i < 4; i++) { const a = grupo(); caja(a, .13, .56, .04, '#fff6e6', 0, .32, 0, .02); a.rotation.z = i * PI / 2; g.add(a); } const c = cil(g, .07, .07, .1, '#a83a2d', 0, 0, .02); c.rotation.x = PI / 2; }, a: (o, s, f, p) => { p.rotation.z = -s * 1.3 - f; } },
  '0bajo2': { a: brinca(.1, 5.5) }, '0bajo3': { a: meceZ(.13) },
  '1alto1': { p: vapor(-.22, 1.15, 0), a: sube }, '1alto2': { a: (o, s, f) => { o.rotation.y = s * .5 + f; } },
  '1bajo0': { a: (o, s, f) => { const e = sin(s * 3 + f) * .045; o.scale.set(o.userData.e * (1 - e), o.userData.e * (1 + e), o.userData.e * (1 - e)); } },
  '1bajo1': { a: (o, s, f) => { o.rotation.y = s * .4 + f; } }, '1bajo2': { p: vapor(0, .5, 0), a: (o, s, f, p) => { sube(o, s, f, p); o.rotation.z = sin(s * 22) * .025; } }, '1bajo3': { a: brinca(.22, 4) },
  '2alto0': { p: g => { for (let i = 0; i < 5; i++) bola(g, .045, surtido[i], -.28 + i * .14, 1.36, .24); }, a: (o, s, f, p) => p.children.forEach((b, i) => b.scale.setScalar((s * 5 | 0) % 5 === i ? 1.7 : .8)) },
  '2alto1': { a: (o, s, f) => { const c = (s + f) % 5; o.rotation.z = c < .5 ? sin(c * 50) * .03 : 0; } },
  '2alto2': { p: g => { g.position.set(0, .92, 0); const r = cil(g, .46, .46, .1, '#f58634', 0, 0, 0, 28); r.rotation.x = PI / 2; for (let i = 0; i < 6; i++) { const a = i * PI / 3, b = cil(g, .15, .15, .04, surtido[i], cos(a) * .27, sin(a) * .27, .05, 14); b.rotation.x = PI / 2; } bola(g, .07, '#fff', 0, 0, .08); }, a: (o, s, f, p) => { p.rotation.z = -(s * 1.1 + sin(s * .7 + f) * 1.4); } },
  '2bajo0': { p: g => { bola(g, .055, '#ffd23f', 0, .56, 0); }, a: (o, s, f, p) => { p.position.set(sin(s * 2.3 + f) * .26, 0, cos(s * 3.1 + f) * .15); } },
  '2bajo1': { p: g => { for (let i = 0; i < 4; i++) bola(g, .07, surtido[i], 0, .45, 0); }, a: (o, s, f, p) => p.children.forEach((b, i) => b.position.set(cos(s * 2 + i * 1.57) * .11, .45 + abs(sin(s * 4 + i)) * .1, sin(s * 2 + i * 1.57) * .11)) },
  '2bajo2': { a: brinca(.2, 3.6) },
  '3alto2': { a: meceZ(.025) },
  '3bajo1': { p: g => { const c = cil(g, .11, .11, .035, '#ffc21a', 0, 0, 0, 18); c.rotation.x = PI / 2; }, a: (o, s, f, p) => { const k = (s * .5 + f) % 1; p.position.y = .55 + k * .45; p.rotation.y = s * 4; p.scale.setScalar(.01 + sin(k * PI)); } },
  '3bajo2': { a: pasea(.22, .8) },
  '4alto0': { p: g => { for (let i = 0; i < 4; i++) bola(g, .04, '#7ff0dc', .2, 1.1 - i * .29, .33); }, a: (o, s, f, p) => p.children.forEach((b, i) => b.scale.setScalar(sin(s * 6 + i * 2 + f) > 0 ? 1.5 : .3)) },
  '4alto1': { a: (o, s, f) => { o.rotation.y = sin(s * .6 + f) * .9; } },
  '4alto2': { p: g => { for (let i = 0; i < 4; i++) bola(g, .06, '#ffffff', -.12 + i * .08, .3, .25); }, a: (o, s, f, p) => p.children.forEach((b, i) => { const k = (s * .4 + i * .27 + f) % 1; b.position.y = .22 + k * .64; b.scale.setScalar(.5 + sin(k * PI) * .6); }) },
  '4bajo0': { p: vapor(-.18, .75, 0), a: sube },
  '4bajo1': { a: pasea(.26, 1) }, '4bajo2': { a: (o, s, f) => { o.rotation.y = s * .8 + f; } },
  '5alto0': { p: g => { cil(g, .13, .01, .34, '#ffc21a', 0, -.06, 0, 12); cil(g, .07, .005, .24, '#ffffff', 0, 0, 0, 10); }, a: (o, s, f, p) => { p.scale.y = .8 + abs(sin(s * 17)) * .5; o.userData.dy = .22 + sin(s * 1.4 + f) * .1; } },
  '5alto1': { a: (o, s, f) => { o.rotation.y = s * .35 + f; } },
  '5alto2': { a: (o, s, f) => { o.rotation.y = s * .9; flota(.13)(o, s, f); } },
  '6alto1': { p: g => { ['#ff5a4d', '#ffd23f', '#5be08a'].forEach((c, i) => bola(g, .075, c, 0, 1.3 - i * .2, .1)); }, a: (o, s, f, p) => p.children.forEach((b, i) => b.scale.setScalar([2, 1, 0][((s * .5 + f) | 0) % 3] === i ? 1.3 : .55)) },
  '6bajo0': { a: pasea(.24, .9) },
  '5bajo1': { a: brinca(.26, 2.8) }, '5bajo2': { a: pasea(.24, .7) },
};
// Coloca un adorno. Si no se mueve, va al grupo que se une en una sola malla.
function ponDeco(est, raiz, vivos, mundo, tipo, i, x, z, giro, e) {
  i %= DECO[mundo][tipo].length;
  const m = hacerDeco(mundo, tipo, i), v = VIDA[mundo + tipo + i];
  if (!v) { m.position.set(x, 0, z); m.rotation.y = giro; m.scale.setScalar(e); est.add(m); return; }
  const o = grupo(); o.add(m); let p = null;
  if (v.p) { p = grupo(); v.p(p); o.add(sinSombra(p)); }
  o.position.set(x, 0, z); o.rotation.y = giro; o.scale.setScalar(e);
  o.userData = { vive: v.a, partes: p, fase: abs(x * 1.7 + z * 2.3) % 6.28, y0: 0, x0: x, e, toca: true };
  raiz.add(o); vivos.push(o);
}

// ---------- Ambiente: cosas sueltas alrededor del tablero ----------
const suelto = (raiz, vivos, o, x, y, z, vive, fase) => { o.position.set(x, y, z); o.userData = { vive, partes: o, fase, y0: y, x0: x, z0: z, e: 1 }; raiz.add(sinSombra(o)); vivos.push(o); };
function burbujas(raiz, vivos, w, d, rnd, c, n) {
  for (let i = 0; i < n; i++) { const o = grupo(); bola(o, .1, '#fff').material = matT(c, .5); const lado = i % 2 ? w + .1 : -1.1; suelto(raiz, vivos, o, lado + rnd() * .7 - .35, 0, rnd() * (d + 1) - .5, (q, s, f) => { const k = (s * .17 + f) % 1; q.userData.dy = k * 2.6; q.position.x = q.userData.x0 + sin(s * 1.5 + f * 9) * .12; q.scale.setScalar(.01 + Math.min(1, sin(k * PI) * 1.8)); }, rnd()); }
}
const AMBIENTE = [
  (raiz, vivos, w, d, rnd) => { ['#ff8fb8', '#ffd23f', '#ffffff', '#8fd3ff'].forEach((c, i) => {     // mariposas
    const o = grupo(); for (const s of [-1, 1]) { const a = grupo(); caja(a, .15, .015, .17, c, s * .085, 0, 0, .007); o.add(a); } caja(o, .03, .03, .17, '#35313f', 0, 0, 0, .01);
    suelto(raiz, vivos, o, 0, .9, 0, (q, s, f) => { const t = s * .35 + f, rx = w / 2 + .5, rz = d / 2 + .5, x = (w - 1) / 2 + cos(t) * rx + sin(t * 3.1) * .3, z = (d - 1) / 2 + sin(t * 1.3) * rz; q.rotation.y = Math.atan2(x - q.position.x, z - q.position.z || .001); q.position.x = x; q.position.z = z; q.userData.dy = sin(s * 2.2 + f) * .25; const k = abs(sin(s * 11 + f)) * 1.1; q.children[0].rotation.z = -k; q.children[1].rotation.z = k; }, i * 1.7); }); },
  (raiz, vivos, w, d, rnd) => burbujas(raiz, vivos, w, d, rnd, '#fff6d8', 8),
  (raiz, vivos, w, d, rnd) => { for (let i = 0; i < 14; i++) {                                       // luces de pista
    const o = grupo(); cil(o, .13, .13, .02, ['#ff5fae', '#ffd23f', '#4fd1ff', '#5be08a'][i % 4], 0, 0, 0, 16); const l = i % 4, p = rnd();
    suelto(raiz, vivos, o, l === 0 ? -1.62 : l === 1 ? w + .62 : p * (w + 1) - 1, .02, l === 2 ? -1.62 : l === 3 ? d + .62 : p * (d + 1) - 1, (q, s, f) => { q.scale.setScalar(.45 + abs(sin(s * 2.5 + f)) * .8); }, i * .8); } },
  (raiz, vivos, w, d, rnd) => { ['#e8483f', '#ffc21a', '#3f9be0', '#f26fa7', '#a06bd6'].forEach((c, i) => {   // globos
    const o = grupo(); bola(o, .19, c, 0, 0, 0).scale.y = 1.2; cil(o, .05, .01, .06, c, 0, -.25, 0, 8); cil(o, .008, .008, .55, '#ffffff', 0, -.52, 0, 5);
    suelto(raiz, vivos, o, i % 2 ? w + .3 : -1.3, .9, rnd() * d - .5, (q, s, f) => { const u = q.userData; u.dy = (1 + sin(s * .9 + f)) * .28; q.rotation.z = sin(s * 1.1 + f) * .16; q.position.x = u.x0 + sin(s * .6 + f) * .14; }, i * 1.3); }); },
  (raiz, vivos, w, d, rnd) => { burbujas(raiz, vivos, w, d, rnd, '#7ff0dc', 6);                      // dron
    const o = grupo(); caja(o, .3, .13, .24, '#f2683c', 0, 0, 0, .05); bola(o, .06, '#7ff0dc', 0, -.02, .12); for (const s of [-1, 1]) { const h = grupo(); caja(h, .32, .015, .05, '#ffffff', 0, 0, 0, .007); h.position.set(s * .2, .11, 0); o.add(h); }
    suelto(raiz, vivos, o, 0, 1.25, 0, (q, s, f) => { const t = s * .45, x = (w - 1) / 2 + cos(t) * (w / 2 + .8), z = (d - 1) / 2 + sin(t) * (d / 2 + .8); q.rotation.y = Math.atan2(x - q.position.x, z - q.position.z || .001); q.position.x = x; q.position.z = z; q.userData.dy = sin(s * 3) * .08; q.children.slice(2).forEach(h => h.rotation.y = s * 25); }, 0); },
  (raiz, vivos, w, d, rnd) => { for (let i = 0; i < 20; i++) {                                       // estrellas y una fugaz
    const o = grupo(), l = i % 4, r = 1.3 + rnd() * 2.4; bola(o, .045, i % 3 ? '#ffffff' : '#ffe27a');
    suelto(raiz, vivos, o, l === 0 ? -r : l === 1 ? w - 1 + r : rnd() * (w + 3) - 2, .03, l === 2 ? -r : l === 3 ? d - 1 + r : rnd() * (d + 3) - 2, (q, s, f) => q.scale.setScalar(.35 + abs(sin(s * 1.4 + f)) * 1.1), i * 1.1); }
    const g = grupo(); bola(g, .08, '#ffe27a'); const c = cil(g, .06, .002, .9, '#ffffff', -.48, 0, 0, 8); c.rotation.z = -PI / 2;
    suelto(raiz, vivos, g, 0, .4, -2.1, (q, s) => { const k = (s % 6) / 1.1; q.visible = k < 1; q.position.x = -3 + k * (w + 6); }, 0); },
  (raiz, vivos, w, d) => { [['#ffd23f', d + .75, 1, 0], ['#5be08a', -1.75, -1, 5]].forEach(([c, z, lado, f0]) => {     // carros que cruzan
    const o = grupo(); caja(o, .62, .18, .34, c, 0, .18, 0, .06); caja(o, .34, .18, .3, '#e8f7ff', -.03, .34, 0, .06); for (const x of [-.19, .19]) for (const y of [-.16, .16]) { const r = cil(o, .09, .09, .06, '#2b2638', x, .09, y, 12); r.rotation.x = PI / 2; }
    o.rotation.y = lado > 0 ? 0 : PI; suelto(raiz, vivos, o, 0, 0, z, (q, s, f) => { const k = ((s + f) % 11) / 6; q.visible = k < 1; q.position.x = lado > 0 ? -5 + k * (w + 9) : w + 4 - k * (w + 9); q.userData.dy = abs(sin(s * 16)) * .015; }, f0); }); },
];

// ---------- Dibujo del piso: manchas claras y suaves sobre el color de fondo ----------
const MAT_PISO = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .085, depthWrite: false });
function hacerPiso(mundo, w, d, rnd) {
  const g = grupo(), G1 = new THREE.PlaneGeometry(.94, .94), G2 = new THREE.CircleGeometry(.5, 22), G3 = new THREE.PlaneGeometry(1, .07);
  const pon = (geo, x, z, ex = 1, ez = ex, giro = 0) => { const m = new THREE.Mesh(geo, MAT_PISO); m.rotation.set(-PI / 2, 0, giro); m.scale.set(ex, ez, 1); m.position.set(x, 0, z); g.add(m); };
  if (mundo === 6) { for (let z = -6; z < d + 6; z++) for (let x = -5; x < w + 5; x++) if ((z + 60) % 3) pon(G1, x, z, 1); else pon(G3, x, z, .5, 1.4); }
  else if (mundo === 0 || mundo === 5) for (let i = 0; i < 34; i++) { const e = .4 + rnd() * 1.6; pon(G2, rnd() * (w + 10) - 5, rnd() * (d + 12) - 6, e, e * .7); }
  else if (mundo === 1 || mundo === 3) { for (let z = -6; z < d + 6; z++) for (let x = -5; x < w + 5; x++) if ((x + z) & 1) pon(G1, x, z, mundo === 3 ? 1.06 : 1); }
  else if (mundo === 2) { for (let z = -6; z < d + 6; z++) for (let x = -5; x < w + 5; x++) { pon(G3, x, z + .5); pon(G3, x + .5, z, 1, 1, PI / 2); } }
  else for (let i = 0; i < 22; i++) { const x = (rnd() * (w + 8) | 0) - 4, z = (rnd() * (d + 10) | 0) - 5, n = 1 + (rnd() * 3 | 0); pon(G3, x + n / 2, z + .5, n); pon(G2, x, z + .5, .3); pon(G2, x + n, z + .5, .3); pon(G3, x + n, z + .5 + n / 2, n, 1, PI / 2); }
  const m = unir(g); [G1, G2, G3].forEach(q => q.dispose()); m.material = MAT_PISO; m.castShadow = m.receiveShadow = false; m.position.y = .012; return m;
}
