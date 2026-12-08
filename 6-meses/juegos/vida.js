/* Nuestra Navidad 3D · Nuestra vida (casa completa, cámara detrás del personaje) */
'use strict';
const VIDA = (() => {
  const { $, V3 } = M;
  const H = 3600000, MIN = 60000;
  const KINDER_MIN = 3, TRABAJO_MIN = 2, SUELDO = 150;
  const ALTO = 3.8;                    // altura del techo
  const CASA = { x1: -11, x2: 11, z1: -9, z2: 9 };
  const CALLE_Z = 17, KINDER_X = -42, OFICINA_X = 42;

  /* ---------- La familia ---------- */
  const MIEMBROS = [
    { id: 'n1', tipo: 'nina', nombre: 'Annelise', casa: [-7.4, 4.6], cama: [-9.2, -6.9], silla: [4.6, 4.2, Math.PI / 2], o: { ropa: '#ff6f91', peinado: 'coletas', mono: '#ffffff', esc: .8 } },
    { id: 'n2', tipo: 'nina', nombre: 'Angeline', casa: [-5.6, 5.2], cama: [-6.2, -6.9], silla: [7.4, 4.2, -Math.PI / 2], o: { ropa: '#7fb2ec', peinado: 'chongo', mono: '#ff8fb8', esc: .7 } },
    { id: 'n3', tipo: 'bebe', nombre: 'Antonella', casa: [-6.6, 6.2], cama: [-3, -7.6], silla: [6, 5.7, Math.PI], o: { ropa: '#ffe08a', peinado: 'bebe', panal: true, esc: .52 } },
    { id: 'gato', tipo: 'gato', nombre: 'Michi', casa: [-2.8, 7.4] },
    { id: 'perro', tipo: 'perro', nombre: 'Scooby', casa: [3.4, 7.2] },
  ];
  const NEC = {
    nina: [['hambre', '🍽️ Comida', 10], ['limpio', '🛁 Limpieza', 5], ['sueno', '😴 Sueño', 7], ['feliz', '🧸 Felicidad', 9]],
    bebe: [['hambre', '🍼 Comida', 14], ['panal', '🧷 Pañal', 16], ['limpio', '🛁 Limpieza', 6], ['sueno', '😴 Sueño', 9], ['feliz', '🧸 Felicidad', 10]],
    gato: [['hambre', '🐟 Comida', 8], ['feliz', '💞 Cariño', 8]],
    perro: [['hambre', '🦴 Comida', 9], ['feliz', '🎾 Paseo', 10]],
  };
  const ACCIONES = {
    nina: [['comer', '🍽️', 'Darle de comer', 10], ['banar', '🛁', 'Bañarla', 0], ['dormir', '😴', 'Acostarla', 0], ['jugar', '🧸', 'Jugar con ella', 0], ['kinder', '🎒', 'Llevar al kínder', 0], ['recoger', '🚗', 'Recoger del kínder', 0]],
    bebe: [['comer', '🍼', 'Darle su biberón', 8], ['panal', '🧷', 'Cambiar el pañal', 3], ['banar', '🛁', 'Bañarla', 0], ['dormir', '😴', 'Arrullarla', 0], ['jugar', '🧸', 'Jugar con ella', 0]],
    gato: [['comer', '🐟', 'Darle pescadito', 5], ['jugar', '💞', 'Acariciarlo', 0]],
    perro: [['comer', '🦴', 'Darle croquetas', 5], ['jugar', '🎾', 'Sacarlo a pasear', 0]],
  };
  const SUBE = { comer: { hambre: 100, feliz: 10 }, banar: { limpio: 100, feliz: 5 }, dormir: { sueno: 100 }, jugar: { feliz: 100 }, panal: { panal: 100, feliz: 10 } };
  const CARA = (v) => v > 70 ? '😊' : v > 40 ? '🙂' : v > 20 ? '😟' : '😭';

  /* ---------- Rejilla para caminar (A*) ---------- */
  const CEL = .4, GX0 = -60, GZ0 = -14, GW = 300, GH = 110;
  let libre;
  const ci = (x) => Math.floor((x - GX0) / CEL), cj = (z) => Math.floor((z - GZ0) / CEL);
  const celLibre = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && libre[j * GW + i] === 1;
  const puntoLibre = (x, z) => celLibre(ci(x), cj(z));
  function bloquear(x1, z1, x2, z2, m = .45) {
    const a = ci(Math.min(x1, x2) - m), b = ci(Math.max(x1, x2) + m), c = cj(Math.min(z1, z2) - m), d = cj(Math.max(z1, z2) + m);
    for (let j = Math.max(0, c); j <= Math.min(GH - 1, d); j++) for (let i = Math.max(0, a); i <= Math.min(GW - 1, b); i++) libre[j * GW + i] = 0;
  }
  function despejar(x1, z1, x2, z2) {
    for (let j = cj(Math.min(z1, z2)); j <= cj(Math.max(z1, z2)); j++) for (let i = ci(Math.min(x1, x2)); i <= ci(Math.max(x1, x2)); i++) if (i >= 0 && j >= 0 && i < GW && j < GH) libre[j * GW + i] = 1;
  }
  function vista(x1, z1, x2, z2) { const d = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(d / (CEL * .5)); for (let k = 1; k <= n; k++) { const u = k / n; if (!puntoLibre(x1 + (x2 - x1) * u, z1 + (z2 - z1) * u)) return false; } return true; }
  function cercano(x, z) {
    const i0 = ci(x), j0 = cj(z); if (celLibre(i0, j0)) return [i0, j0];
    for (let r = 1; r < 14; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if (Math.max(Math.abs(di), Math.abs(dj)) === r && celLibre(i0 + di, j0 + dj)) return [i0 + di, j0 + dj];
    return null;
  }
  function buscar(x1, z1, x2, z2) {
    const s = cercano(x1, z1), t = cercano(x2, z2); if (!s || !t) return null;
    const N = GW * GH, g = new Float32Array(N).fill(1e9), de = new Int32Array(N).fill(-1), cerrado = new Uint8Array(N);
    const heap = [];
    const push = (n, f) => { heap.push([f, n]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top[1]; };
    const ini = s[1] * GW + s[0], fin = t[1] * GW + t[0]; g[ini] = 0; push(ini, 0);
    const hh = (n) => Math.hypot(n % GW - t[0], Math.floor(n / GW) - t[1]);
    let vueltas = 0;
    while (heap.length && vueltas++ < 60000) {
      const n = pop(); if (n === fin) break; if (cerrado[n]) continue; cerrado[n] = 1;
      const i = n % GW, j = Math.floor(n / GW);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const a = i + di, b = j + dj; if (!celLibre(a, b)) continue;
        if (di && dj && (!celLibre(i + di, j) || !celLibre(i, j + dj))) continue;
        const m = b * GW + a, c = g[n] + (di && dj ? 1.414 : 1);
        if (c < g[m]) { g[m] = c; de[m] = n; push(m, c + hh(m)); }
      }
    }
    if (de[fin] < 0 && ini !== fin) return null;
    const celdas = []; for (let n = fin; n !== -1; n = de[n]) { celdas.push([GX0 + (n % GW + .5) * CEL, GZ0 + (Math.floor(n / GW) + .5) * CEL]); if (n === ini) break; }
    celdas.reverse(); celdas[celdas.length - 1] = [x2, z2];
    // Suavizar: quedarnos solo con las esquinas necesarias
    const ruta = []; let ax = x1, az = z1, k = 0;
    while (k < celdas.length) { let lejos = k; for (let q = celdas.length - 1; q > k; q--) if (vista(ax, az, celdas[q][0], celdas[q][1])) { lejos = q; break; } ruta.push(celdas[lejos]); [ax, az] = celdas[lejos]; k = lejos + 1; }
    return ruta;
  }

  function iniciar() {
    M.limpiar(); M.entrarEscena('vida'); M.ESCENA = null;
    const S = M.scene;
    libre = new Uint8Array(GW * GH).fill(1);
    S.background = new THREE.Color('#b9d3ee'); S.fog = new THREE.Fog('#b9d3ee', 40, 110);
    M.hemi.intensity = .55; M.amb.intensity = .3; M.sol.intensity = .65;
    M.sol.position.set(14, 26, 18); Object.assign(M.sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, far: 80 }); M.sol.shadow.camera.updateProjectionMatrix();
    $('tabs').hidden = true; $('pasos').hidden = true;
    const muros = [];                           // la cámara no atraviesa paredes
    const pisos = [];                           // donde se toca para caminar

    /* ---------- Texturas ---------- */
    const tMadera = (c1, c2, rep) => texCanvas(256, 256, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32); x.fillRect(0, i * 32, 256, 1.5); } for (let k = 0; k < 120; k++) { x.fillStyle = 'rgba(90,50,20,.05)'; x.fillRect(Math.random() * 256, Math.random() * 256, 30, 1); } }, rep);
    const tAzulejo = (c, l, rep) => texCanvas(128, 128, (x) => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.strokeStyle = l; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 128); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(128, i * 32); x.stroke(); } }, rep);
    const tPapel = (c1, c2, rep, tipo) => texCanvas(128, 128, (x) => { x.fillStyle = c1; x.fillRect(0, 0, 128, 128); x.fillStyle = c2; if (tipo === 'rayas') for (let i = 0; i < 4; i++) x.fillRect(i * 32, 0, 12, 128); else for (let i = 0; i < 16; i++) { x.beginPath(); x.arc((i % 4) * 32 + 16 + (Math.floor(i / 4) % 2) * 8, Math.floor(i / 4) * 32 + 16, 4, 0, 7); x.fill(); } }, rep);
    const tLadrillo = texCanvas(128, 128, (x) => { x.fillStyle = '#e8d6bd'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#f4e6d2'; for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) x.fillRect(c * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); }, [8, 2]);
    const tTejas = texCanvas(128, 128, (x) => { x.fillStyle = '#9b3b2f'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#b4493a'; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { x.beginPath(); x.arc(c * 16 + (r % 2) * 8 + 8, r * 16 + 14, 8, Math.PI, 0); x.fill(); } }, [10, 6]);

    /* ---------- Exterior ---------- */
    const suelo = new THREE.Mesh(geo('plano', 200, 120), mat('#f4f8ff')); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, -.01, 10); suelo.receiveShadow = true; S.add(suelo); pisos.push(suelo);
    const calle = new THREE.Mesh(geo('plano', 200, 5), mat('#5d6170')); calle.rotation.x = -Math.PI / 2; calle.position.set(0, .015, CALLE_Z); calle.receiveShadow = true; S.add(calle); pisos.push(calle);
    for (let i = -40; i <= 40; i++) malla(geo('caja', 1.4, .02, .16), '#ffffff', i * 2.5, .03, CALLE_Z, S, false);
    for (const z of [CALLE_Z - 3, CALLE_Z + 3]) { const b = new THREE.Mesh(geo('caja', 200, .12, 1.2), mat('#c9ccd6')); b.position.set(0, .06, z); b.receiveShadow = true; S.add(b); }
    const cochera = new THREE.Mesh(geo('plano', 9, 6), mat('#9aa0ad')); cochera.rotation.x = -Math.PI / 2; cochera.position.set(7, .02, 12); cochera.receiveShadow = true; S.add(cochera); pisos.push(cochera);
    for (let k = 0; k < 6; k++) { const p = malla(geo('cil', .55, .55, .05, 10), '#b7b2a8', -5 + (k % 2) * .5, .03, 9.8 + k * 1.15, S); p.receiveShadow = true; }
    const pino = (x, z, s = 1) => { const g = new THREE.Group(); malla(geo('cil', .2, .25, 1, 8), '#6e4426', 0, .5, 0, g); for (let i = 0; i < 3; i++) { malla(geo('cono', 1.6 - i * .4, 1.8, 10), '#2e6b45', 0, 1.6 + i * 1, 0, g); malla(geo('cono', 1.2 - i * .35, .6, 10), '#ffffff', 0, 2.25 + i * 1, 0, g); } g.position.set(x, 0, z); g.scale.setScalar(s); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(g); bloquear(x - .5, z - .5, x + .5, z + .5, .2); };
    for (const [x, z, s] of [[-15, -6, 1.3], [-16, 4, 1.1], [15.5, -4, 1.2], [16, 6, 1], [-14, 12, .9], [-30, 8, 1.4], [-24, -4, 1.2], [26, -2, 1.3], [32, 9, 1.1], [-36, -6, 1.5], [36, -8, 1.4]]) pino(x, z, s);
    for (let x = -13; x <= 13; x += 1.3) { if (Math.abs(x + 5) < 1.3 || (x > 2.5 && x < 11.5)) continue; malla(geo('caja', .14, 1, .14), '#ffffff', x, .5, 14.2, S); }
    malla(geo('caja', 6.7, .1, .08), '#ffffff', -9.65, .8, 14.2, S); malla(geo('caja', 5.6, .1, .08), '#ffffff', -.6, .8, 14.2, S);
    bloquear(-13, 14.1, -6.3, 14.3, .15); bloquear(-3.5, 14.1, 2.4, 14.3, .15);
    const mu = MN.munecoNieve(2); mu.position.set(-10, 0, 12); mu.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(mu); bloquear(-10.6, 11.4, -9.4, 12.6, .2);
    const kinder = MN.edificio('Kínder 🎒', '#fff1a8', '#ff8fb8', 8, 5); kinder.scale.setScalar(1.3); kinder.position.set(KINDER_X, 0, CALLE_Z + 9); kinder.rotation.y = Math.PI; S.add(kinder);
    const oficina = MN.edificio('Trabajo 💼', '#d6e8ff', '#3f6fd8', 8, 7); oficina.scale.setScalar(1.3); oficina.position.set(OFICINA_X, 0, CALLE_Z + 9); oficina.rotation.y = Math.PI; S.add(oficina);
    bloquear(KINDER_X - 6, CALLE_Z + 6, KINDER_X + 6, CALLE_Z + 13); bloquear(OFICINA_X - 6, CALLE_Z + 6, OFICINA_X + 6, CALLE_Z + 13);
    M.nieve(700, 70, 18, V3(0, 0, 4));

    /* ---------- La casa ---------- */
    const mFachada = new THREE.MeshLambertMaterial({ map: tLadrillo });
    function muro(x1, z1, x2, z2, huecos = [], mDentro = mat('#f6ead8'), mFuera = null, ext = 1) {
      const horiz = z1 === z2, L = horiz ? x2 - x1 : z2 - z1, e = .3;
      const seg = [];
      let c = 0;
      for (const h of [...huecos].sort((a, b) => a.a - b.a)) { if (h.a > c) seg.push([c, h.a, 0, ALTO]); if (h.tipo === 'ventana') { seg.push([h.a, h.b, 0, h.y1 || 1.2]); seg.push([h.a, h.b, h.y2 || 3, ALTO]); } else seg.push([h.a, h.b, 3, ALTO]); c = h.b; }
      if (c < L) seg.push([c, L, 0, ALTO]);
      for (const [a, b, y1, y2] of seg) {
        const largo = b - a, alto = y2 - y1, m = (a + b) / 2;
        const g = geo('caja', horiz ? largo : e, alto, horiz ? e : largo);
        let mats = mDentro;
        if (mFuera) { mats = [mDentro, mDentro, mat('#efe3cf'), mDentro, mDentro, mDentro]; const k = horiz ? (ext > 0 ? 4 : 5) : (ext > 0 ? 0 : 1); mats[k] = mFuera; }
        const w = new THREE.Mesh(g, mats); w.position.set(horiz ? x1 + m : x1, y1 + alto / 2, horiz ? z1 : z1 + m); w.castShadow = true; w.receiveShadow = true; S.add(w); muros.push(w);
        if (y1 === 0) { if (horiz) bloquear(x1 + a, z1, x1 + b, z1); else bloquear(x1, z1 + a, x1, z1 + b); }
        if (y1 === 0 && alto > 1) malla(geo('caja', horiz ? largo : e + .06, .22, horiz ? e + .06 : largo), '#ffffff', w.position.x, .11, w.position.z, S);
      }
      for (const h of huecos) {
        const m = (h.a + h.b) / 2, cx = horiz ? x1 + m : x1, cz = horiz ? z1 : z1 + m, ancho = h.b - h.a;
        const marco = new THREE.Group(); marco.position.set(cx, 0, cz); marco.rotation.y = horiz ? 0 : Math.PI / 2; S.add(marco);
        const mm = mat('#ffffff');
        if (h.tipo === 'ventana') {
          const y1 = h.y1 || 1.2, y2 = h.y2 || 3, a2 = y2 - y1;
          const vidrio = new THREE.Mesh(geo('plano', ancho, a2), new THREE.MeshPhongMaterial({ color: 0xcfe6ff, transparent: true, opacity: .22, shininess: 120, side: THREE.DoubleSide, depthWrite: false })); vidrio.position.y = y1 + a2 / 2; marco.add(vidrio); muros.push(vidrio);
          for (const [w2, h2, x, y] of [[ancho + .2, .12, 0, y1], [ancho + .2, .12, 0, y2], [.12, a2, -ancho / 2, y1 + a2 / 2], [.12, a2, ancho / 2, y1 + a2 / 2], [.07, a2, 0, y1 + a2 / 2]]) malla(geo('caja', w2, h2, .36), mm, x, y, 0, marco);
          malla(geo('caja', ancho + .4, .1, .5), mm, 0, y1 - .02, 0, marco);
          if (h.cortina) for (const sx of [-1, 1]) malla(geo('caja', ancho * .2, a2 + .5, .06), h.cortina, sx * (ancho / 2 - ancho * .08), y1 + a2 / 2 + .1, h.lado || .25, marco);
        } else {
          for (const [w2, h2, x, y] of [[ancho + .3, .16, 0, 3], [.16, 3, -ancho / 2, 1.5], [.16, 3, ancho / 2, 1.5]]) malla(geo('caja', w2, h2, .4), mm, x, y, 0, marco);
          const tapa = new THREE.Mesh(geo('plano', ancho, 3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); tapa.position.y = 1.5; tapa.visible = false; marco.add(tapa); muros.push(tapa);
          if (h.hoja) { const hoja = grupo(marco, -ancho / 2 + .08, 0, 0); hoja.rotation.y = h.hoja; malla(geo('caja', ancho - .16, 2.9, .1), h.color || '#a8693f', (ancho - .16) / 2, 1.45, 0, hoja); malla(geo('esf', .07, 8, 6), '#ffd34d', ancho - .35, 1.4, .1, hoja); }
        }
      }
    }
    const crema = mat('#f6ead8');
    const rosa = new THREE.MeshLambertMaterial({ map: tPapel('#ffe3ec', '#ffd0df', [4, 2], 'puntos') });
    const azulado = new THREE.MeshLambertMaterial({ map: tPapel('#e6f1ff', '#d6e7fb', [5, 2], 'rayas') });
    const banoM = new THREE.MeshLambertMaterial({ map: tAzulejo('#e8f6f8', '#cfe6ea', [6, 2]) });
    const verde = mat('#e4f0e2');
    // Paredes de afuera (ventanas y puerta principal)
    muro(CASA.x1, CASA.z1, CASA.x2, CASA.z1, [{ a: 3, b: 6, tipo: 'ventana', cortina: '#ff8fb8' }, { a: 9.5, b: 11, tipo: 'ventana', y1: 2, y2: 3 }, { a: 17, b: 20, tipo: 'ventana', cortina: '#7fb2ec' }], crema, mFachada, -1);
    muro(CASA.x1, CASA.z2, CASA.x2, CASA.z2, [{ a: 1.2, b: 4, tipo: 'ventana', cortina: '#e0263d', lado: -.25 }, { a: 5, b: 7.2, tipo: 'puerta', hoja: -1.3, color: '#b5302f' }, { a: 13, b: 16, tipo: 'ventana', cortina: '#ffd34d', lado: -.25 }, { a: 17.5, b: 20.5, tipo: 'ventana', lado: -.25 }], crema, mFachada, 1);
    muro(CASA.x1, CASA.z1, CASA.x1, CASA.z2, [{ a: 2.5, b: 5, tipo: 'ventana', cortina: '#ff8fb8' }, { a: 10.5, b: 14.5, tipo: 'ventana', cortina: '#e0263d' }], crema, mFachada, -1);
    muro(CASA.x2, CASA.z1, CASA.x2, CASA.z2, [{ a: 2.5, b: 5, tipo: 'ventana', cortina: '#7fb2ec', lado: -.25 }, { a: 12, b: 15, tipo: 'ventana', lado: -.25 }], crema, mFachada, 1);
    // Paredes de adentro
    muro(CASA.x1, -2, CASA.x2, -2, [{ a: 5, b: 7, tipo: 'puerta', hoja: 1.2, color: '#ffffff' }, { a: 11.5, b: 13.5, tipo: 'puerta', hoja: 1.2, color: '#ffffff' }, { a: 17.5, b: 19.5, tipo: 'puerta', hoja: 1.2, color: '#ffffff' }], crema);
    muro(-1, CASA.z1, -1, -2, [], rosa); muro(4, CASA.z1, 4, -2, [], banoM);
    muro(1, -2, 1, 1, [], crema); muro(1, 6, 1, CASA.z2, [], crema);
    malla(geo('caja', .3, .4, 5), crema, 1, ALTO - .2, 3.5, S);
    // Pisos
    const piso = (x1, z1, x2, z2, tex) => { const p = new THREE.Mesh(geo('plano', x2 - x1, z2 - z1), new THREE.MeshLambertMaterial({ map: tex })); p.rotation.x = -Math.PI / 2; p.position.set((x1 + x2) / 2, .03, (z1 + z2) / 2); p.receiveShadow = true; S.add(p); pisos.push(p); };
    piso(-11, -2, 1, 9, tMadera('#c99566', '#bd8a5c', [3, 3]));
    piso(1, -2, 11, 9, tAzulejo('#f4ead8', '#e2d4bc', [6, 7]));
    piso(-11, -9, -1, -2, tMadera('#e3c3a0', '#d8b691', [3, 2]));
    piso(-1, -9, 4, -2, tAzulejo('#ffffff', '#cfe6ea', [4, 5]));
    piso(4, -9, 11, -2, tMadera('#b98557', '#ad7a4e', [2, 2]));
    // Papel tapiz de cada cuarto
    const tapiz = (x, z, w, ry, m) => { const p = new THREE.Mesh(geo('plano', w, ALTO - .25), m); p.position.set(x, (ALTO - .25) / 2 + .22, z); p.rotation.y = ry; S.add(p); };
    tapiz(-6, -8.84, 9.7, 0, rosa); tapiz(-10.84, -5.5, 6.7, Math.PI / 2, rosa);
    tapiz(7.5, -8.84, 6.7, 0, azulado); tapiz(10.84, -5.5, 6.7, -Math.PI / 2, azulado); tapiz(4.16, -5.5, 6.7, Math.PI / 2, azulado);
    tapiz(1.5, -8.84, 4.7, 0, banoM); tapiz(-.84, -5.5, 6.7, Math.PI / 2, banoM); tapiz(3.84, -5.5, 6.7, -Math.PI / 2, banoM);
    tapiz(6, -1.84, 9.7, 0, verde);
    // Techo por dentro con lámparas
    const techo = new THREE.Mesh(geo('plano', 22, 18), mat('#fffdf8')); techo.rotation.x = Math.PI / 2; techo.position.y = ALTO; S.add(techo);
    for (const [x, z, c] of [[-5.5, 3.5, 0xffe2b8], [6, 3.5, 0xfff0d8], [-6, -5.5, 0xffe2ef], [1.5, -5.5, 0xffffff], [7.5, -5.5, 0xffe9c8]]) {
      const l = new THREE.PointLight(c, .55, 14, 1.4); l.position.set(x, ALTO - .5, z); S.add(l);
      malla(geo('cil', .45, .3, .25, 16), new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), x, ALTO - .14, z, S, false);
    }
    // Techo de afuera con nieve
    const mt = new THREE.MeshLambertMaterial({ map: tTejas }), pend = Math.atan2(3.2, 9.8);
    for (const s of [-1, 1]) { const t = malla(geo('caja', 23.6, .3, 10.7), mt, 0, ALTO + 1.6, s * 4.7, S); t.rotation.x = s * pend; t.castShadow = true; const n = malla(geo('caja', 23.7, .12, 10.4), '#ffffff', 0, ALTO + 1.78, s * 4.6, S); n.rotation.x = s * pend; }
    for (const x of [CASA.x1 - .15, CASA.x2 + .15]) { const sh = new THREE.Shape(); sh.moveTo(-9.15, 0); sh.lineTo(9.15, 0); sh.lineTo(0, 3.1); sh.closePath(); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }), mFachada); f.rotation.y = Math.PI / 2; f.position.set(x - .15, ALTO, 0); S.add(f); }
    malla(geo('caja', 1.4, 3, 1.4), mFachada, -8.4, ALTO + 2.5, -3.5, S); malla(geo('caja', 1.6, .2, 1.6), '#ffffff', -8.4, ALTO + 4.05, -3.5, S);
    for (let k = 0; k < 4; k++) { const l = MN.serieLuces(14, 5.4, .35); l.position.set(-8.3 + k * 5.5, ALTO + .05, CASA.z2 + .35); S.add(l); M.animar(l.userData.anim); }
    const corona = MN.corona(); corona.position.set(-4.9, 3.35, CASA.z2 + .45); corona.scale.setScalar(.55); S.add(corona);
    malla(geo('caja', 3.6, .25, 1.6), '#c9ccd6', -4.9, .12, CASA.z2 + .9, S);
    const letrero = new THREE.Mesh(geo('plano', 4.6, .9), new THREE.MeshBasicMaterial({ map: texTexto(['Familia Avalos 💞'], { w: 900, h: 180, tam: 70 }), transparent: true })); letrero.position.set(.8, ALTO - .45, CASA.z2 + .18); S.add(letrero);

    /* ---------- Muebles ---------- */
    const poner = (o, x, z, ry = 0, esc = 1, caja) => { o.position.set(x, o.position.y || 0, z); o.rotation.y = ry; o.scale.multiplyScalar(esc); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); S.add(o); if (caja) bloquear(x - caja[0] / 2, z - caja[1] / 2, x + caja[0] / 2, z + caja[1] / 2, .35); return o; };
    // Sala
    poner(crearObjeto('alfombra'), -6.2, 4.4, 0, 1.4);
    poner(crearObjeto('sofa'), -6.2, 7.6, Math.PI, 1.1, [3, 1.2]);
    poner(crearObjeto('sofa'), -9.9, 4.2, Math.PI / 2, 1, [1.2, 2.8]);
    const ch = poner(MN.chimenea(), -6.2, -1.5, 0, 1.15, [2.8, .9]); M.animar(ch.userData.anim);
    poner(crearObjeto('tele'), -2.4, 4.2, -Math.PI / 2, .9, [.6, 1.7]);
    poner(crearObjeto('mesa'), -6.2, 4.4, 0, .45, [1.4, .8]);
    poner(crearObjeto('arbolnav'), -9.6, -.2, 0, .95, [2.2, 2.2]);
    for (const [x, z, c] of [[-8.5, .7, '#e0263d'], [-9.9, 1.1, '#3f6fd8'], [-8.6, -1.1, '#ffd34d']]) poner(MN.regalo(c, mat('#ffffff'), .55), x, z, Math.random());
    poner(crearObjeto('lampara'), -10.2, 7.8, 0, 1, [.8, .8]);
    for (const [x, c] of [[-7, '#ff6fa6'], [-5.4, '#3f6fd8']]) { const k = MN.calcetin(c); k.position.set(x, 2.05, -.95); k.scale.setScalar(.8); S.add(k); }
    const cu = crearObjeto('cuadro'); cu.position.set(-6.2, 2.1, 8.75); cu.rotation.y = Math.PI; S.add(cu);
    // Comedor y cocina
    poner(crearObjeto('mesa'), 6, 4.2, 0, 1, [3, 1.6]);
    for (const [x, z, r] of [[4.3, 4.2, Math.PI / 2], [7.7, 4.2, -Math.PI / 2]]) poner(MN.silla(), x, z, r, 1.1);
    const sillaAlta = new THREE.Group(); malla(geo('caja', .6, .08, .6), '#ffffff', 0, .9, 0, sillaAlta); for (const a of [-.25, .25]) for (const b of [-.25, .25]) malla(geo('cil', .03, .03, .9, 6), '#ffffff', a, .45, b, sillaAlta); malla(geo('caja', .6, .5, .06), '#ffd1e6', 0, 1.2, .3, sillaAlta); poner(sillaAlta, 6, 5.8, Math.PI);
    const cocina = new THREE.Group();
    malla(geo('caja', 9.6, 1.3, 1.3), '#ffffff', 0, .65, 0, cocina); malla(geo('caja', 9.8, .1, 1.45), '#3b3f5c', 0, 1.35, 0, cocina);
    for (let i = 0; i < 6; i++) { malla(geo('caja', 1.5, 1.1, .04), '#eef1f6', -4 + i * 1.6, .62, .66, cocina); malla(geo('caja', .4, .05, .05), '#c0c6d4', -4 + i * 1.6, 1.05, .7, cocina); }
    for (let i = 0; i < 5; i++) malla(geo('caja', 1.7, 1, .6), '#ffffff', -3.6 + i * 1.8, 2.9, -.35, cocina);
    for (const [x, z] of [[-1.8, -.2], [-1.1, -.2], [-1.8, .3], [-1.1, .3]]) malla(geo('toro', .18, .03, 6, 14), '#2b2b33', x, 1.41, z, cocina).rotation.x = Math.PI / 2;
    malla(geo('caja', 1.2, .9, .05), '#2b2b33', -1.45, .62, .67, cocina);
    malla(geo('caja', 1.1, .1, .6), '#c9ced8', 2.2, 1.38, 0, cocina); malla(geo('cil', .04, .04, .5, 8), '#c9ced8', 2.2, 1.65, -.35, cocina);
    const olla = MN.olla('#7a8590'); olla.position.set(-1.8, 1.42, -.2); olla.scale.setScalar(.8); cocina.add(olla);
    poner(cocina, 5.6, -1.15, 0, 1, [9.8, 1.4]);
    const refri = new THREE.Group(); malla(geo('caja', 1.5, 3.2, 1.3), '#e8edf5', 0, 1.6, 0, refri); malla(geo('caja', 1.52, .04, 1.32), '#c0c6d4', 0, 2.2, 0, refri); for (const y of [1.2, 2.7]) malla(geo('caja', .06, .6, .08), '#c0c6d4', .6, y, .68, refri); poner(refri, 10.1, .8, -Math.PI / 2, 1, [1.4, 1.6]);
    for (const [x, e] of [[9.2, '#ff8fb8'], [10.2, '#7fb2ec']]) { const p = new THREE.Group(); malla(geo('cil', .32, .26, .16, 16), e, 0, .08, 0, p); malla(geo('cil', .26, .26, .02, 16), '#a0522d', 0, .16, 0, p); poner(p, x, 8.2, 0); }
    malla(geo('caja', 3.1, .02, 1.7), '#c0263d', 6, 1.13, 4.2, S);
    const platoMesa = MN.platillo('pozole'); platoMesa.position.set(6, 1.14, 4.2); platoMesa.scale.setScalar(.7); platoMesa.visible = false; S.add(platoMesa);
    // Recámara de las niñas
    poner(MN.camita('#ffd1e6'), -9.2, -6.9, 0, 1.6, [1.6, 2.7]); poner(MN.camita('#d6e8ff'), -6.2, -6.9, 0, 1.6, [1.6, 2.7]);
    poner(MN.cuna(), -3, -7.6, 0, 1.25, [1.9, 1.1]);
    poner(crearObjeto('peluche'), -2.2, -3.2, -2.4, .9, [1, .8]);
    poner(crearObjeto('tocador'), -10, -3.3, Math.PI / 2, .9, [1.2, 1.4]);
    const alf2 = crearObjeto('alfombra'); alf2.traverse(o => { if (o.isMesh) o.material = mat('#ffc2d6'); }); poner(alf2, -6, -4.4, 0, .9);
    for (let i = 0; i < 3; i++) { const n = new THREE.Mesh(geo('plano', 2.6, .6), new THREE.MeshBasicMaterial({ map: texTexto([['Annelise', 'Angeline', 'Antonella'][i]], { w: 512, h: 120, tam: 70 }), transparent: true })); n.position.set([-9.2, -6.2, -3][i], 2.6, -8.82); S.add(n); }
    // Baño
    poner(MN.tina(), 1.6, -7.6, 0, 1.7, [2.4, 2.2]);
    const wc = new THREE.Group(); malla(geo('cil', .38, .3, .7, 16), '#ffffff', 0, .35, 0, wc); malla(geo('cil', .42, .42, .08, 16), '#ffffff', 0, .74, 0, wc); malla(geo('caja', .9, .9, .35), '#ffffff', 0, 1.1, -.45, wc); poner(wc, 3.3, -3.4, -Math.PI / 2, 1, [.9, .9]);
    const lav = new THREE.Group(); malla(geo('cil', .12, .16, 1.1, 10), '#ffffff', 0, .55, 0, lav); malla(geo('esf', .45, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#ffffff', { doble: true }), 0, 1.25, 0, lav); malla(geo('caja', .9, 1.1, .06), mat('#cfe6ff', { brillo: 120 }), 0, 2.4, -.4, lav); poner(lav, -.3, -3.6, Math.PI / 2, 1, [.9, .9]);
    // Recámara principal
    poner(crearObjeto('cama'), 7.6, -6.7, 0, 1.15, [2.3, 3.2]);
    poner(crearObjeto('librero'), 10.5, -4, -Math.PI / 2, .9, [.6, 1.5]);
    for (const x of [5.6, 9.6]) { const b = new THREE.Group(); malla(geo('caja', .8, .9, .7), '#b57a46', 0, .45, 0, b); const l = crearObjeto('lampara'); l.scale.setScalar(.45); l.position.y = .9; b.add(l); poner(b, x, -8.2, 0, 1, [.8, .7]); }

    /* ---------- Carros (uno de cada quien) ---------- */
    const autos = { brittani: MN.carro('#ff6fa6'), lalito: MN.carro('#3f6fd8') };
    const cochera0 = { brittani: [5, 12.3], lalito: [9, 12.3] };
    for (const [k, a] of Object.entries(autos)) { a.scale.setScalar(2.1); a.position.set(cochera0[k][0], 0, cochera0[k][1]); a.rotation.y = -Math.PI / 2; a.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(a); const [x, z] = cochera0[k]; bloquear(x - 1.4, z - 2.8, x + 1.4, z + 2.8, .3); }
    despejar(-6.1, 8.55, -3.7, 9.45);  // la puerta principal siempre libre

    /* ---------- Personajes ---------- */
    const yo = M.crearAvatar(M.PERFIL), el = M.crearAvatar(M.otro.perfil);
    M.avatares.length = 0; M.avatares.push(yo, el);
    yo.vel = el.vel = 3.4;
    const inicio = { brittani: [-5.6, 2.2], lalito: [-4.2, 2.2] };
    yo.raiz.position.set(inicio[M.PERFIL][0], 0, inicio[M.PERFIL][1]); yo.raiz.rotation.y = Math.PI; S.add(yo.raiz);
    el.raiz.position.set(inicio[M.otro.perfil][0], 0, inicio[M.otro.perfil][1]);
    yo.lab.visible = false;
    const fam = {};
    for (const m of MIEMBROS) {
      const raiz = new THREE.Group(); let p = null;
      if (m.tipo === 'nina' || m.tipo === 'bebe') { p = MN.nina(m.o); raiz.add(p.g); }
      else {
        const an = m.tipo === 'gato' ? MN.gato() : MN.perro();
        if (m.tipo === 'perro') { an.scale.setScalar(1.25); an.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHexString() === 'd9a066') o.material = mat('#a8743a'); }); }
        else an.scale.setScalar(.85);
        const w = new THREE.Group(); w.add(an); raiz.add(w);
      }
      raiz.position.set(m.casa[0], 0, m.casa[1]);
      raiz.userData.miembro = m.id; raiz.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(raiz);
      const a = { perfil: m.id, p, raiz, lab: null, estado: 'quieta', hasta: 0, t: Math.random() * 9, destino: null, vel: m.tipo === 'bebe' ? 1.5 : m.tipo === 'perro' ? 3.6 : 2.4, m };
      fam[m.id] = a; M.avatares.push(a);
    }
    const ponerEtiqueta = (a, txt) => { if (a.lab) a.raiz.remove(a.lab); a.lab = M.etiqueta(txt, a.m.tipo !== 'perro'); a.lab.position.y = a.p ? 2.2 * (a.m.o.esc || 1) + .15 : 1.3; a.lab.scale.multiplyScalar(.7); a.raiz.add(a.lab); };

    /* ---------- Caminar ---------- */
    function irA(a, x, z, fin, mirar) {
      const id = a.rutaId = (a.rutaId || 0) + 1;
      const ruta = buscar(a.raiz.position.x, a.raiz.position.z, x, z) || [[x, z]];
      const paso = (i) => { if (a.rutaId !== id) return; if (i >= ruta.length) { if (mirar !== undefined) a.raiz.rotation.y = mirar; if (fin) fin(); return; } M.caminar(a, ruta[i][0], ruta[i][1], () => paso(i + 1)); };
      paso(0);
    }
    const parar = (a) => { a.rutaId = (a.rutaId || 0) + 1; a.destino = null; };

    /* ---------- Cámara detrás de ti ---------- */
    const rayC = new THREE.Raycaster(); let siguiendo = yo.raiz, volviendo = false;
    M.ponerCamara({ target: V3(yo.raiz.position.x, 1.7, yo.raiz.position.z), yaw: 0, pitch: .52, dist: 8.5, min: 3, max: 14, pmin: .15, pmax: 1.2 });
    M.cam.ajuste = (pos, t) => {
      const dentro = t.x > CASA.x1 && t.x < CASA.x2 && t.z > CASA.z1 && t.z < CASA.z2;
      if (dentro && pos.y > ALTO - .3) pos.y = ALTO - .3;
      const d = pos.clone().sub(t), L = d.length(); d.normalize();
      rayC.set(t, d); rayC.far = L;
      const h = rayC.intersectObjects(muros, false)[0];
      if (h) pos.copy(t).addScaledVector(d, Math.max(.4, h.distance - .35));
    };
    const joy = { activo: false, x: 0, y: 0 };
    M.animar((t, dt) => {
      const o = siguiendo.position, tg = M.cam.target, conmigo = siguiendo === yo.raiz;
      tg.x += (o.x - tg.x) * Math.min(1, dt * 8); tg.z += (o.z - tg.z) * Math.min(1, dt * 8); tg.y += ((conmigo ? 1.7 : 2.4) - tg.y) * Math.min(1, dt * 5);
      if (!conmigo) { if (!M.arrastrando) { M.cam.dist += (16 - M.cam.dist) * dt; M.cam.pitch += (.42 - M.cam.pitch) * dt; let d = 0 - M.cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); M.cam.yaw += d * Math.min(1, dt * 5); } return; }
      if (volviendo) { M.cam.dist += (8.5 - M.cam.dist) * Math.min(1, dt * 2); M.cam.pitch += (.52 - M.cam.pitch) * Math.min(1, dt * 2); if (Math.abs(M.cam.dist - 8.5) < .2) volviendo = false; }
      if (yo.destino && !M.arrastrando && !joy.activo) { let d = yo.raiz.rotation.y + Math.PI - M.cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); M.cam.yaw += d * Math.min(1, dt * 1.6); }
    });

    // Los nombres que quedan pegados a la cámara se esconden para no tapar la vista
    M.animar(() => { for (const a of [...Object.values(fam), el]) if (a.lab) a.lab.visible = a.raiz.position.distanceTo(M.camera.position) > 4.5; });

    /* ---------- Joystick ---------- */
    const stick = $('stick'), bola = stick.firstElementChild;
    stick.hidden = false;
    const moverStick = (e) => { if (!joy.activo) return; const r = stick.getBoundingClientRect(); let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2); const L = Math.hypot(dx, dy); if (L > 1) { dx /= L; dy /= L; } joy.x = dx; joy.y = dy; bola.style.transform = `translate(${dx * 32}px, ${dy * 32}px)`; };
    stick.onpointerdown = (e) => { joy.activo = true; stick.setPointerCapture(e.pointerId); moverStick(e); };
    stick.onpointermove = moverStick;
    stick.onpointerup = stick.onpointercancel = () => { joy.activo = false; joy.x = joy.y = 0; bola.style.transform = ''; yo.base = null; };
    M.animar((t, dt) => {
      if (!joy.activo || bloqueado()) return;
      const L = Math.hypot(joy.x, joy.y); if (L < .15) { yo.base = null; return; }
      parar(yo);
      const s = Math.sin(M.cam.yaw), c = Math.cos(M.cam.yaw);
      const mx = joy.x * c + joy.y * s, mz = -joy.x * s + joy.y * c;
      const v = 3.6 * Math.min(1, L) * dt, p = yo.raiz.position;
      const nx = p.x + mx * v, nz = p.z + mz * v;
      if (puntoLibre(nx, nz)) { p.x = nx; p.z = nz; } else if (puntoLibre(nx, p.z)) p.x = nx; else if (puntoLibre(p.x, nz)) p.z = nz;
      yo.raiz.rotation.y = Math.atan2(mx, mz); yo.base = 'camina';
    });

    /* ---------- Estado compartido ---------- */
    let sel = null;
    const datos = M.compartido('vida', (ids) => { for (const id of ids) if (fam[id] || id === '_nombres') aplicar(id); pintar(); });
    const st = () => datos.st.items;
    function valores(id) {
      const m = fam[id].m, it = st()[id] || {}, ahora = Date.now(), base = it.tv || ahora, out = {};
      for (const [k, , r] of NEC[m.tipo]) { const v = it.v ? it.v[k] : 80; out[k] = Math.max(0, Math.min(100, (v ?? 80) - r * (ahora - base) / H)); }
      return out;
    }
    function cambiar(id, sube, extra = {}) {
      const v = valores(id); for (const [k, x] of Object.entries(sube)) v[k] = Math.min(100, (k === 'feliz' && x < 100 ? v[k] + x : x));
      datos.poner(id, Object.assign({}, st()[id] || {}, { v: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.round(x)])), tv: Date.now() }, extra));
    }
    const dinero = () => (st()._dinero && st()._dinero.v) ?? 300;
    function pagar(n) { if (dinero() < n) { M.aviso(`No alcanza el dinero 😅 Hay que ir a trabajar 💼 ($${dinero()})`); M.sonar('error'); return false; } datos.poner('_dinero', { v: dinero() - n }); return true; }
    function nombre(id) { const n = st()._nombres; return (n && n[id]) || fam[id].m.nombre; }
    function aplicar(id) {
      if (id === '_nombres') { for (const k of Object.keys(fam)) ponerEtiqueta(fam[k], nombre(k)); return; }
      const a = fam[id], it = st()[id] || {};
      if (!a.enViaje) a.raiz.visible = it.lugar !== 'kinder';
    }
    for (const id of Object.keys(fam)) aplicar(id); aplicar('_nombres');

    /* ---------- Cada acción ---------- */
    const trabajando = (perfil) => { const w = st()['_trabajo_' + perfil]; return !!(w && !w.cobrado); };
    let viajando = false;
    const bloqueado = () => viajando || trabajando(M.PERFIL);
    function soltar(a) { for (const t of a.timers || []) { clearTimeout(t); clearInterval(t); } a.timers = []; a.raiz.rotation.set(0, 0, 0); a.raiz.position.y = 0; a.base = null; }
    function hacer(quien, acc, actor) {
      const a = fam[quien], m = a.m; soltar(a);
      const setTimeout = (f, ms) => { const id = window.setTimeout(f, ms); a.timers.push(id); return id; };
      const setInterval = (f, ms) => { const id = window.setInterval(f, ms); a.timers.push(id); return id; };
      const aCasa = () => { a.raiz.rotation.set(0, 0, 0); a.raiz.position.y = 0; a.base = null; irA(a, m.casa[0], m.casa[1]); };
      const acompanar = (x, z, anim) => { if (actor === yo) irA(yo, x, z, () => M.accion(yo, anim || 'recoge', 2.4)); };
      if (acc === 'comer') {
        if (a.p) { const [x, z, r] = m.silla; irA(a, x, z, () => { a.raiz.rotation.y = r; if (m.tipo === 'bebe') { a.raiz.position.set(6, .95, 5.8); } platoMesa.visible = true; a.base = 'come'; setTimeout(() => { platoMesa.visible = false; aCasa(); }, 4500); }); acompanar(6, 2.6, 'cocina'); }
        else { const x = m.tipo === 'gato' ? 9.2 : 10.2, z = 7.5; irA(a, x, z, () => { a.raiz.rotation.y = 0; M.particulas(m.tipo === 'gato' ? '🐟' : '🦴', V3(x, .8, z + .6), 4, .4); setTimeout(aCasa, 4000); }); acompanar(x - 1.4, z - 1.4); }
      } else if (acc === 'banar') {
        irA(a, 1.6, -5.6, () => { a.raiz.position.set(1.6, .55, -7.6); a.raiz.rotation.y = 0; a.base = 'brinca'; const iv = setInterval(() => M.particulas('🫧', V3(1.6, 1.4, -7.6), 3, .35), 300); setTimeout(() => { clearInterval(iv); a.raiz.position.set(1.6, 0, -5.6); M.particulas('✨', V3(1.6, 1.6, -5.6), 8, .3); aCasa(); }, 4200); });
        acompanar(2.8, -5.2);
      } else if (acc === 'dormir') {
        const [x, z] = m.cama;
        irA(a, x + (m.tipo === 'bebe' ? 0 : 1.2), z + (m.tipo === 'bebe' ? 1.1 : 0), () => { a.raiz.position.set(x, m.tipo === 'bebe' ? .95 : 1.15, z - .2); a.raiz.rotation.set(-Math.PI / 2, 0, 0); a.base = 'quieta'; const iv = setInterval(() => M.particulas('💤', V3(x, 1.9, z), 1, .5), 700); setTimeout(() => { clearInterval(iv); a.raiz.position.set(x + (m.tipo === 'bebe' ? 0 : 1.2), 0, z + (m.tipo === 'bebe' ? 1.1 : 0)); aCasa(); }, 6000); });
        acompanar(x + 1.4, z + 2.4, 'saluda');
      } else if (acc === 'jugar') {
        if (m.tipo === 'perro') { irA(a, -4.9, 11, () => irA(a, -12, 11.8, () => irA(a, -4.9, 11, aCasa))); if (actor === yo) irA(yo, -4.2, 11.4, () => irA(yo, -11, 12.4, () => irA(yo, -4.2, 10.6))); }
        else { a.base = a.p ? 'baila' : null; setTimeout(() => { a.base = null; }, 3500); acompanar(a.raiz.position.x + 1.2, a.raiz.position.z + .6, 'baila'); }
        M.particulas('💞', a.raiz.position.clone().setY(1.6), 8, .4);
      } else if (acc === 'panal') {
        irA(a, -3, -6.2, () => { a.raiz.rotation.y = Math.PI; a.base = 'brinca'; M.particulas('🧷', V3(-3, 1.4, -6.2), 4, .35); setTimeout(aCasa, 3000); }); acompanar(-3, -4.8);
      }
    }
    // Manejar: cochera → calle → destino (y de regreso)
    function recorrer(auto, ruta, fin) {
      let i = 1, hecho = false;
      M.animar((t, dt) => {
        if (hecho) return;
        if (i >= ruta.length) { hecho = true; if (fin) fin(); return; }
        const [x, z] = ruta[i], dx = x - auto.position.x, dz = z - auto.position.z, L = Math.hypot(dx, dz);
        if (L < .15) { i++; return; }
        const v = Math.min(L, 16 * dt); auto.position.x += dx / L * v; auto.position.z += dz / L * v;
        auto.rotation.y = Math.atan2(dx, dz) - Math.PI / 2;
      });
    }
    function manejar(perfil, destinoX, alLlegar, alVolver) {
      const auto = autos[perfil], [cx, cz] = cochera0[perfil];
      const ida = [[cx, cz], [cx, CALLE_Z - .9], [destinoX, CALLE_Z - .9]];
      recorrer(auto, ida, () => { if (alLlegar) alLlegar(); if (alVolver) setTimeout(() => recorrer(auto, [[destinoX, CALLE_Z - .9], [cx, CALLE_Z - .9], [cx, cz]], () => { auto.rotation.y = -Math.PI / 2; alVolver(); }), 1400); });
    }
    const subirse = (a, perfil, fin) => { if (a.m) soltar(a); const [cx, cz] = cochera0[perfil]; irA(a, cx - 1.9, cz - 1, () => { a.raiz.visible = false; a.enViaje = true; if (fin) fin(); }); };
    const bajarse = (a, perfil) => { const [cx, cz] = cochera0[perfil]; a.raiz.position.set(cx - 1.9, 0, cz - 1); a.raiz.visible = true; a.enViaje = false; };
    function viajeKinder(ninas, actor, perfil, recoger) {
      const esYo = actor === yo;
      if (esYo) { viajando = true; parar(yo); }
      const salir = () => {
        if (esYo) siguiendo = autos[perfil];
        manejar(perfil, KINDER_X, () => { M.particulas('🎒', V3(KINDER_X, 3, CALLE_Z + 5), 8, .6); }, () => {
          if (actor) bajarse(actor, perfil);
          if (recoger) for (const id of ninas) { const a = fam[id]; bajarse(a, perfil); a.raiz.position.x += .8 + Math.random(); irA(a, a.m.casa[0], a.m.casa[1]); M.burbuja(a.raiz, '¡Aprendí mucho! 🎨', 2400, 2.4); }
          if (esYo) { viajando = false; siguiendo = yo.raiz; volviendo = true; irA(yo, -4.9, 7.4); }
        });
      };
      if (recoger) { if (actor) subirse(actor, perfil, salir); else salir(); return; }
      let listas = 0; const total = ninas.length + (actor ? 1 : 0);
      const lista = () => { if (++listas >= total) salir(); };
      for (const id of ninas) subirse(fam[id], perfil, lista);
      if (actor) subirse(actor, perfil, lista);
      if (!total) salir();
    }
    function irTrabajo(actor, perfil) {
      const esYo = actor === yo; if (esYo) parar(yo);
      const go = () => { if (esYo) siguiendo = autos[perfil]; manejar(perfil, OFICINA_X, () => { if (esYo) M.aviso('💼 Llegaste al trabajo', 2000); }); };
      if (actor && actor.raiz.parent) subirse(actor, perfil, go); else go();
    }
    function volverTrabajo(actor, perfil) {
      const auto = autos[perfil], [cx, cz] = cochera0[perfil];
      auto.position.set(OFICINA_X, 0, CALLE_Z - .9);
      M.particulas('💵', V3(OFICINA_X, 3, CALLE_Z), 12, .6);
      recorrer(auto, [[OFICINA_X, CALLE_Z - .9], [cx, CALLE_Z - .9], [cx, cz]], () => { auto.rotation.y = -Math.PI / 2; if (actor) bajarse(actor, perfil); if (actor === yo) { siguiendo = yo.raiz; volviendo = true; irA(yo, -4.9, 7.4); } });
    }
    for (const pf of ['brittani', 'lalito']) if (trabajando(pf)) { autos[pf].position.set(OFICINA_X, 0, CALLE_Z - .9); if (pf === M.PERFIL) { yo.raiz.visible = false; yo.enViaje = true; siguiendo = autos[pf]; } else el.enViaje = true; }

    /* ---------- El otro, en tiempo real ---------- */
    const verOtro = () => { const aqui = M.enLinea() && M.otro.escena === 'vida'; if (aqui && !el.raiz.parent) { S.add(el.raiz); el.raiz.visible = !el.enViaje; } if (!aqui && el.raiz.parent) S.remove(el.raiz); };
    M.animar(verOtro);
    M.alPresencia((m) => {
      verOtro();
      if (m.pos && !el.enViaje) { const [x, z, r] = m.pos; const d = Math.hypot(x - el.raiz.position.x, z - el.raiz.position.z); if (d > 8) { el.raiz.position.set(x, 0, z); el.destino = null; el.raiz.rotation.y = r; } else if (d > .05) M.caminar(el, x, z, null, r); else el.raiz.rotation.y = r; }
      if (!m.vida) return; const { q, acc } = m.vida, pf = M.otro.perfil;
      if (acc === 'trabajar') { el.enViaje = true; el.raiz.visible = false; irTrabajo(null, pf); }
      else if (acc === 'cobrar') { volverTrabajo(null, pf); setTimeout(() => { el.enViaje = false; if (el.raiz.parent) el.raiz.visible = true; }, 9000); }
      else if (acc === 'kinder') { el.enViaje = true; el.raiz.visible = false; for (const id of q) { fam[id].enViaje = true; fam[id].raiz.visible = true; } viajeKinder(q, null, pf, false); setTimeout(() => { el.enViaje = false; if (el.raiz.parent) el.raiz.visible = true; }, 16000); }
      else if (acc === 'recoger') { el.enViaje = true; el.raiz.visible = false; viajeKinder(q, null, pf, true); setTimeout(() => { el.enViaje = false; if (el.raiz.parent) el.raiz.visible = true; }, 14000); }
      else if (fam[q]) hacer(q, acc, el);
    });
    let ultPos = '', tPos = 0, tLatido = 0;
    M.animar((t) => {
      if (t - tPos < .25 || yo.enViaje) return; tPos = t;
      const p = yo.raiz.position, k = `${p.x.toFixed(1)},${p.z.toFixed(1)},${yo.raiz.rotation.y.toFixed(1)}`;
      if (k !== ultPos || t - tLatido > 2) { ultPos = k; tLatido = t; M.presencia({ pos: [+p.x.toFixed(2), +p.z.toFixed(2), +yo.raiz.rotation.y.toFixed(2)] }); }
    });

    /* ---------- Trabajo: cuenta regresiva y cobro ---------- */
    M.animar(() => {
      const w = st()['_trabajo_' + M.PERFIL], panel = $('trabajo');
      if (w && !w.cobrado) {
        const r = Math.max(0, Math.ceil((w.hasta - Date.now()) / 1000));
        panel.hidden = false; panel.innerHTML = `💼 Estás trabajando<b>${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}</b>Regresas a casa con $${SUELDO}`;
        if (r <= 0) {
          datos.poner('_trabajo_' + M.PERFIL, Object.assign({}, w, { cobrado: true })); datos.poner('_dinero', { v: dinero() + SUELDO });
          volverTrabajo(yo, M.PERFIL); M.presencia({ vida: { acc: 'cobrar' } }); M.sonar('listo');
          M.aviso(`💵 ¡Cobraste $${SUELDO}! Vas de regreso a casa 🏠`, 3000); panel.hidden = true;
        }
      } else panel.hidden = true;
    });

    /* ---------- Bandeja ---------- */
    let tPintar = 0;
    M.animar((t) => { if (t - tPintar > 1) { tPintar = t; pintar(); } });
    function pintar() {
      $('contador').textContent = `💵 $${dinero()}`;
      const b = $('bandeja');
      if (!sel) {
        $('pista').textContent = 'Toca el piso para caminar o usa el círculo 🕹️ · Toca a alguien para cuidarlo';
        const html = [];
        if (!trabajando(M.PERFIL)) html.push(`<button class="pieza" data-a="trabajar"><span class="e">💼</span><span class="n">Ir a trabajar (+$${SUELDO})</span></button>`);
        for (const m of MIEMBROS) {
          const it = st()[m.id] || {}, v = valores(m.id), peor = Math.min(...Object.values(v)), fuera = it.lugar === 'kinder';
          html.push(`<button class="pieza" data-m="${m.id}"><span class="e">${fuera ? '🎒' : m.tipo === 'gato' ? '🐈‍⬛' : m.tipo === 'perro' ? '🐶' : m.tipo === 'bebe' ? '👶' : '👧'}</span><span class="n">${nombre(m.id)} ${fuera ? '(kínder)' : CARA(peor)}</span></button>`);
        }
        const nuevo = html.join(''); if (b.dataset.h !== nuevo) { b.innerHTML = nuevo; b.dataset.h = nuevo; }
        return;
      }
      const a = fam[sel], m = a.m, it = st()[sel] || {}, v = valores(sel), fuera = it.lugar === 'kinder';
      const kRest = fuera ? Math.max(0, Math.ceil((it.hasta - Date.now()) / 1000)) : 0;
      $('pista').innerHTML = `<b>${nombre(sel)}</b> · ` + NEC[m.tipo].map(([k, n]) => `${n.split(' ')[0]}<span class="barra"><i style="width:${v[k]}%;background:${v[k] > 50 ? '#3cb371' : v[k] > 25 ? '#ffb238' : '#e23d52'}"></i></span>`).join(' ');
      const html = ['<button class="pieza" data-a="volver"><span class="e">↩️</span><span class="n">Familia</span></button>'];
      for (const [k, e, n, costo] of ACCIONES[m.tipo]) {
        if (k === 'kinder' && fuera) continue; if (k === 'recoger' && !fuera) continue; if (fuera && k !== 'recoger') continue;
        let txt = n + (costo ? ` ($${costo})` : '');
        if (k === 'recoger' && kRest) txt = `En clases… ${Math.floor(kRest / 60)}:${String(kRest % 60).padStart(2, '0')}`;
        html.push(`<button class="pieza" data-k="${k}"><span class="e">${e}</span><span class="n">${txt}</span></button>`);
      }
      const nuevo = html.join(''); if (b.dataset.h !== nuevo) { b.innerHTML = nuevo; b.dataset.h = nuevo; }
    }
    $('bandeja').onclick = (e) => {
      const btn = e.target.closest('button'); if (!btn) return;
      M.sonar('pop');
      if (btn.dataset.m) { sel = btn.dataset.m; pintar(); return; }
      if (btn.dataset.a === 'volver') { sel = null; pintar(); return; }
      if (bloqueado()) { M.aviso(trabajando(M.PERFIL) ? 'Estás en el trabajo 💼 Ya mero sales' : 'Vas manejando 🚗'); return; }
      if (btn.dataset.a === 'trabajar') {
        datos.poner('_trabajo_' + M.PERFIL, { hasta: Date.now() + TRABAJO_MIN * MIN, cobrado: false });
        irTrabajo(yo, M.PERFIL); M.presencia({ vida: { acc: 'trabajar' } });
        M.aviso(`💼 ¡A trabajar! Regresas en ${TRABAJO_MIN} minutos con $${SUELDO}`, 3000); pintar(); return;
      }
      const k = btn.dataset.k; if (!k || !sel) return;
      const a = fam[sel], m = a.m, [, e2, , costo] = ACCIONES[m.tipo].find(x => x[0] === k);
      if (k === 'kinder') {
        const van = ['n1', 'n2'].filter(id => (st()[id] || {}).lugar !== 'kinder');
        for (const id of van) fam[id].enViaje = true;
        for (const id of van) datos.poner(id, Object.assign({}, st()[id] || { v: valores(id), tv: Date.now() }, { lugar: 'kinder', hasta: Date.now() + KINDER_MIN * MIN }));
        viajeKinder(van, yo, M.PERFIL, false); M.presencia({ vida: { q: van, acc: 'kinder' } });
        M.aviso(`🎒 Vamos al kínder. Las recoges en ${KINDER_MIN} minutos`, 3000); sel = null; pintar(); return;
      }
      if (k === 'recoger') {
        const it = st()[sel] || {}; if (Date.now() < it.hasta) { M.aviso('Todavía están en clases 📚'); return; }
        const van = ['n1', 'n2'].filter(id => (st()[id] || {}).lugar === 'kinder');
        for (const id of van) { fam[id].enViaje = true; fam[id].raiz.visible = false; }
        for (const id of van) cambiar(id, { feliz: 100 }, { lugar: 'casa' });
        viajeKinder(van, yo, M.PERFIL, true); M.presencia({ vida: { q: van, acc: 'recoger' } }); sel = null; pintar(); return;
      }
      if (costo && !pagar(costo)) return;
      cambiar(sel, SUBE[k]); hacer(sel, k, yo); M.presencia({ vida: { q: sel, acc: k } }); M.sonar('listo');
      M.particulas(e2, a.raiz.position.clone().setY(1.8), 5, .45);
    };
    // Tocar a alguien para cuidarlo, o el piso para caminar
    M.alTocar = (ray) => {
      const vis = Object.values(fam).filter(a => a.raiz.visible).map(a => a.raiz);
      const h = ray.intersectObjects(vis, true)[0];
      if (h) { const o = M.marcado(h.object, 'miembro'); if (o) { sel = o.userData.miembro; M.sonar('pop'); pintar(); return; } }
      if (bloqueado()) return;
      const hp = ray.intersectObjects([...pisos, ...muros], false)[0];
      if (!hp || !pisos.includes(hp.object)) return;
      const p = hp.point; M.particulas('✨', V3(p.x, .3, p.z), 4, .3);
      irA(yo, p.x, p.z);
    };
    pintar();
    return { datos };
  }
  return { iniciar };
})();
