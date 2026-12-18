/* Nuestra Navidad 3D · Nuestra vida
   Casa en el bosque, lago para pescar, carros, pueblo, reloj del día y la historia de la familia. */
'use strict';
const VIDA = (() => {
  const { $, V3 } = M;
  const H = 3600000;
  const ALTO = 3.8, CASA = { x1: -11, x2: 11, z1: -9, z2: 9 };
  // La planta alta se arma aparte (lejos, en el bosque) y se llega por la escalera
  const UX = -160, UZ = -36, U = (x, z) => [UX + x, UZ + z];
  const CALLE_Z = 52, CAMINO_X = 7, GLORIETA = [7, 22];       // la carretera queda lejos; un camino privado entre árboles llega a la casa
  const PUERTA = [-4.9, 10.4];
  /* ---------- Reloj del juego (igual para los dos) ----------
     Día 7:00–21:00: 2 min reales por hora · Noche 21:00–7:00: 0.6 min por hora → un día dura 34 min */
  const DIA_MS = 200000, NOCHE_MS = 40000,   // cada día dura 4 minutos (3:20 de día y 40 s de noche)
  CICLO = DIA_MS + NOCHE_MS, EPOCA = Date.UTC(2026, 11, 1, 6);
  // El tiempo del juego solo corre mientras alguno de los dos está jugando (ver ahoraJ más abajo)
  let ahoraJ = () => Date.now();
  function reloj(t = ahoraJ()) {
    const k = t - EPOCA, dia = Math.floor(k / CICLO), r = k - dia * CICLO;
    let hora = r < DIA_MS ? 7 + r / DIA_MS * 14 : 21 + (r - DIA_MS) / NOCHE_MS * 10;
    if (hora >= 24) hora -= 24;
    return { dia, hora, h: Math.floor(hora), m: Math.floor((hora % 1) * 60) };
  }
  const fmtHora = (c) => { const h12 = c.h % 12 || 12; return `${h12}:${String(c.m).padStart(2, '0')} ${c.h < 12 ? 'am' : 'pm'}`; };
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const KINDER_ABRE = 8, KINDER_ENTRA = 8.5, KINDER_SALE = 13, TRABAJO_HORAS = 4, SUELDO = 5000;   // el trabajo de robótica de Lalito paga $5000

  /* ---------- La historia ---------- */
  const HISTORIA = [
    { meta: '🐶 Vayan al refugio del pueblo a adoptar a su perrito', fam: [] },
    { meta: '🐱 Ahora adopten a su gatito en el refugio', fam: ['perro'] },
    { meta: '🤰 ¡A Brittybee le duele la panza! Llévenla al hospital en el carro', fam: ['perro', 'gato'], parto: 'n1' },
    { meta: '👶 Cuiden a Annelise. Cuando cumpla 10 días del juego va a caminar…', fam: ['perro', 'gato', 'n1'], crece: true },
    { meta: '🤰 ¡Otra vez le duele la panza a Brittybee! Al hospital', fam: ['perro', 'gato', 'n1'], parto: 'n2' },
    { meta: '👶 Cuiden a Angeline. Cuando cumpla 10 días del juego va a caminar…', fam: ['perro', 'gato', 'n1', 'n2'], crece: true },
    { meta: '🤰 ¡Ya viene la tercera! Lleven a Brittybee al hospital', fam: ['perro', 'gato', 'n1', 'n2'], parto: 'n3' },
    { meta: '💞 La familia está completa. ¡A vivir la vida!', fam: ['perro', 'gato', 'n1', 'n2', 'n3'] },
  ];
  // Qué edad tiene cada niña en cada etapa
  const edad = (id, e) => ({ n1: e >= 4 ? 'nina' : 'bebe', n2: e >= 6 ? 'nina' : 'bebe', n3: 'bebe' }[id]);
  const MIEMBROS = [
    { id: 'n1', nombre: 'Annelise', casa: [-7.4, 4.6], cama: U(-9.2, -6.9), silla: [4.6, 4.2, Math.PI / 2], o: { ropa: '#ff6f91', peinado: 'coletas', mono: '#ffffff', esc: .8 } },
    { id: 'n2', nombre: 'Angeline', casa: [-5.6, 5.2], cama: U(-6.2, -6.9), silla: [7.4, 4.2, -Math.PI / 2], o: { ropa: '#7fb2ec', peinado: 'chongo', mono: '#ff8fb8', esc: .7 } },
    { id: 'n3', nombre: 'Antonella', casa: [-6.6, 6.2], cama: U(-3.3, -7.6), silla: [6, 5.7, Math.PI], o: { ropa: '#ffe08a', peinado: 'bebe', panal: true, esc: .52 } },
    { id: 'gato', tipo: 'gato', nombre: 'Michi', casa: [-2.8, 7.4] },
    { id: 'perro', tipo: 'perro', nombre: 'Scooby', casa: [3.4, 7.2] },
  ];
  const NEC = {
    nina: [['hambre', '🍽️', 22], ['limpio', '🛁', 10], ['sueno', '😴', 12], ['feliz', '🧸', 16]],
    bebe: [['hambre', '🍼', 26], ['panal', '🧷', 30], ['limpio', '🛁', 12], ['sueno', '😴', 16], ['feliz', '🧸', 16]],
    gato: [['hambre', '🐟', 16], ['feliz', '💞', 14], ['bano', '🚽', 22], ['limpio', '🛁', 4]],
    perro: [['hambre', '🦴', 18], ['feliz', '🎾', 18], ['bano', '🚽', 30], ['limpio', '🛁', 7]],
  };
  const ACCIONES = {
    nina: [['comer', '🍽️', 'Darle de comer', 'platos'], ['banar', '🛁', 'Bañarla'], ['dormir', '😴', 'Acostarla'], ['jugar', '🧸', 'Jugar con ella'], ['kinder', '🎒', 'Llevar al kínder']],
    bebe: [['comer', '🍼', 'Darle su biberón', 'leche'], ['panal', '🧷', 'Cambiar el pañal', 'panales'], ['banar', '🛁', 'Bañarla'], ['dormir', '😴', 'Arrullarla'], ['jugar', '🧸', 'Jugar con ella']],
    gato: [['comer', '🐟', 'Darle de comer', 'pescados'], ['bano', '🚽', 'Llevarlo al arenero'], ['banarM', '🛁', 'Bañarlo'], ['cepillar', '🪮', 'Cepillarlo'], ['jugar', '💞', 'Acariciarlo'], ['truco', '🎓', 'Enseñarle un truco'], ['hacerTruco', '⭐', 'Pedirle un truco']],
    perro: [['comer', '🦴', 'Darle de comer', 'croquetas'], ['bano', '🚽', 'Sacarlo al baño'], ['banarM', '🛁', 'Bañarlo'], ['cepillar', '🪮', 'Cepillarlo'], ['jugar', '🎾', 'Sacarlo a pasear'], ['truco', '🎓', 'Enseñarle un truco'], ['hacerTruco', '⭐', 'Pedirle un truco']],
  };
  const SUBE = { bano: { bano: 100, feliz: 5 }, banarM: { limpio: 100, feliz: 10 }, cepillar: { feliz: 40, limpio: 20 }, hacerTruco: { feliz: 30 }, comer: { hambre: 100, feliz: 10 }, banar: { limpio: 100, feliz: 5 }, dormir: { sueno: 100 }, jugar: { feliz: 100 }, panal: { panal: 100, feliz: 10 } };
  const INV0 = { platos: 3, ingredientes: 2, leche: 4, panales: 6, croquetas: 4, pescados: 1, dinero: 400, donar: 0 };
  const INV_E = { platos: '🍽️', ingredientes: '🥫', leche: '🍼', panales: '🧷', croquetas: '🦴', pescados: '🐟', dinero: '💵', donar: '🥡' };
  const INV_N = { platos: 'platos de comida', ingredientes: 'despensa', leche: 'leche', panales: 'pañales', croquetas: 'croquetas', pescados: 'pescados' };
  /* ---------- Los perritos y gatitos del refugio ---------- */
  const PERROS = [
    { id: 'cafe', n: 'Cafecito', d: 'grandote, café y muy juguetón', esc: 1, o: { c: '#b07a3e', cab: '#b07a3e', hocico: '#f7e6cc', orejas: 'perro', oreja: '#7a4a28', colaArriba: true, panuelo: '#e0263d' } },
    { id: 'dalmata', n: 'Dálmata', d: 'blanquito con manchitas negras', esc: .95, o: { c: '#ffffff', cab: '#ffffff', hocico: '#ffffff', orejas: 'perro', oreja: '#22264a', orejaIn: '#ffd1e6', ceja: '#22264a', manchas: '#22264a', colaArriba: true, panuelo: '#3f6fd8' } },
    { id: 'negro', n: 'Labrador', d: 'negro, tranquilo y cariñoso', esc: 1, o: { c: '#33323b', cab: '#33323b', hocico: '#4a4954', orejas: 'perro', oreja: '#24232b', orejaIn: '#4a4954', ceja: '#c98d5a', colaArriba: true, panuelo: '#ffd34d' } },
    { id: 'dorado', n: 'Golden', d: 'peludito, dorado y muy dulce', esc: 1, o: { c: '#eab865', cab: '#eab865', hocico: '#f7dfb4', orejas: 'perro', oreja: '#cf8f3e', colaArriba: true, peludo: true, panuelo: '#2fbf71' } },
    { id: 'chiqui', n: 'Chihuahua', d: 'chiquito pero valiente', esc: .62, o: { c: '#f1d6ad', cab: '#f1d6ad', hocico: '#fff4e2', orejas: 'gato', colaArriba: true, mechon: false, panuelo: '#ff6fa6' } },
  ];
  const GATOS = [
    { id: 'tuxedo', n: 'Michi tuxedo', d: 'negrito con calcetines blancos', esc: 1, o: { c: '#3b3240', cab: '#3b3240', hocico: '#ffffff', orejas: 'gato', colaLarga: true, colaArriba: true, manchas: '#ffffff', pata: '#ffffff' } },
    { id: 'naranja', n: 'Naranjita', d: 'naranja, rayadito y glotón', esc: 1, o: { c: '#ff9a3c', cab: '#ff9a3c', hocico: '#fff4e2', orejas: 'gato', colaLarga: true, colaArriba: true, manchas: '#e07a1a' } },
    { id: 'gris', n: 'Grisecito', d: 'gris, suavecito y dormilón', esc: 1, o: { c: '#8a8f9c', cab: '#8a8f9c', hocico: '#c9ced8', orejas: 'gato', colaLarga: true, colaArriba: true } },
    { id: 'blanco', n: 'Copito', d: 'blanquito como la nieve', esc: 1, o: { c: '#ffffff', cab: '#ffffff', hocico: '#ffd1e6', orejas: 'gato', colaLarga: true, colaArriba: true } },
    { id: 'siames', n: 'Siamés', d: 'elegante, de ojos azules', esc: 1, o: { c: '#f4e6d0', cab: '#6e4a3a', hocico: '#6e4a3a', pata: '#6e4a3a', colaC: '#6e4a3a', orejas: 'gato', colaLarga: true, colaArriba: true } },
  ];
  /* ---------- Cosas navideñas que se compran (internet o súper) y se ponen en la casa ---------- */
  const FIGU = (o, e = .42) => () => MN.figura(Object.assign({ esc: e }, o));
  const ANIM = (o, e = .35) => () => MN.cuadrupedo(Object.assign({ esc: e }, o));
  function carrusel() {
    const g = new THREE.Group(), gira = new THREE.Group(); g.add(gira);
    malla(geo('cil', 1.1, 1.2, .3, 28), '#e0263d', 0, .15, 0, g); malla(geo('cil', 1.05, 1.05, .06, 28), '#ffd34d', 0, .32, 0, gira);
    malla(geo('cil', .08, .08, 2.1, 10), '#ffd34d', 0, 1.3, 0, gira);
    const techo = malla(geo('cono', 1.25, .8, 16), new THREE.MeshPhongMaterial({ map: texRayas('#ffffff', '#e0263d', 8), shininess: 80 }), 0, 2.55, 0, gira);
    malla(geo('esf', .12, 10, 8), '#ffd34d', 0, 3, 0, gira);
    const C = ['#ffffff', '#ffd1e6', '#d6e8ff', '#fff3c4'];
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, x = Math.cos(a) * .7, z = Math.sin(a) * .7; malla(geo('cil', .03, .03, 2, 6), '#ffd34d', x, 1.3, z, gira); const c = MN.cuadrupedo({ c: C[i], cab: C[i], orejas: 'largas', esc: .38 }); c.position.set(x, .9, z); c.rotation.y = -a; c.userData.f = i; gira.add(c); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; malla(geo('esf', .05, 6, 4), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffd34d : 0xff4d6d }), Math.cos(a) * 1.2, 2.2, Math.sin(a) * 1.2, gira, false); }
    g.userData.anim = (t) => { gira.rotation.y = t * .6; gira.children.forEach(c => { if (c.userData.f !== undefined) c.position.y = .9 + Math.sin(t * 2 + c.userData.f * 1.6) * .18; }); };
    return g;
  }
  // Trenecito navideño con su circuito redondo (si se pone junto al árbol, le da vueltas al árbol)
  function trenCircuito() {
    const g = new THREE.Group(), RV = 1.75, gira = new THREE.Group(); g.add(gira);
    for (const r of [RV - .09, RV + .09]) { const v = malla(geo('toro', r, .014, 6, 64), '#9aa0ad', 0, .05, 0, g); v.rotation.x = Math.PI / 2; }
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = malla(geo('caja', .07, .025, .3), '#6e4426', Math.cos(a) * RV, .025, Math.sin(a) * RV, g); d.rotation.y = -a; }
    const vagon = (c, loco) => { const w = new THREE.Group(); malla(geo('caja', .34, .2, .2), c, 0, .19, 0, w);
      for (const x of [-.1, .1]) for (const z of [-.11, .11]) malla(geo('cil', .055, .055, .03, 12), '#2b2b33', x, .08, z, w).rotation.x = Math.PI / 2;
      if (loco) { malla(geo('cil', .09, .09, .22, 12), '#1f7a45', .1, .24, 0, w).rotation.z = Math.PI / 2; malla(geo('cil', .035, .05, .12, 8), '#2b2b33', .17, .37, 0, w); malla(geo('caja', .14, .16, .22), '#e0263d', -.1, .36, 0, w); malla(geo('esf', .035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff2a8 }), .22, .25, 0, w); }
      else for (let k = 0; k < 3; k++) { const r = MN.regalo(['#ffd34d', '#3f6fd8', '#ff6fa6'][k], mat('#ffffff'), .12); r.position.set(-.09 + k * .09, .29, 0); w.add(r); }
      return w; };
    ['#e0263d', '#2fa36b', '#3f6fd8', '#ffd34d'].forEach((c, i) => { const w = vagon(i === 0 ? '#22264a' : c, i === 0); const a = -i * .23; w.position.set(Math.cos(a) * RV, 0, Math.sin(a) * RV); w.rotation.y = -a + Math.PI; gira.add(w); });
    let humo = 0; g.userData.anim = (t) => { if (!g.parent) return; gira.rotation.y = -t * .45; if (Math.floor(t * 2) !== humo) { humo = Math.floor(t * 2); const p = new THREE.Vector3(); gira.children[0].getWorldPosition(p); if (Math.random() < .5) M.particulas('💨', p.setY(p.y + .5), 1, .1); } };
    return g;
  }
  function santa() { const g = MN.figura({ tunica: '#e0263d', manto: '#c0263d', barba: '#ffffff', paliacate: '#e0263d', cinto: '#22264a', regalo: '#3f6fd8', esc: .7 }); return g; }
  // Moisés de mimbre (decoración que se puede mover; ahí se acuesta a la bebé)
  function moisesModelo() {
    const g = new THREE.Group(), mimbre = new THREE.MeshLambertMaterial({ map: texRayas('#e2c48c', '#cfa968', 10), side: THREE.DoubleSide }), mad = mat('#b98a52');
    for (const z of [-.42, .42]) for (const s2 of [-1, 1]) { const l = malla(geo('cil', .025, .025, .62, 6), mad, 0, .28, z, g); l.rotation.z = s2 * .42; }
    const barra = malla(geo('cil', .02, .02, .9, 6), mad, 0, .1, 0, g); barra.rotation.x = Math.PI / 2;
    const cesta = new THREE.Mesh(geo('cil', .36, .28, .32, 28, 1, true), mimbre); cesta.position.set(0, .62, 0); cesta.scale.set(1, 1, 1.6); g.add(cesta);
    const fondo = malla(geo('cil', .28, .28, .03, 24), '#d6b67c', 0, .47, 0, g); fondo.scale.z = 1.6;
    const colchon = malla(geo('cil', .3, .3, .08, 24), '#ffffff', 0, .52, 0, g); colchon.scale.z = 1.6;
    const borde = malla(geo('toro', .36, .035, 8, 32), '#fff4f8', 0, .78, 0, g); borde.rotation.x = Math.PI / 2; borde.scale.set(1, 1.6, 1);
    const capota = new THREE.Mesh(geo('esf', .4, 20, 12, 0, Math.PI, 0, Math.PI / 2), mat('#ffc6dc', { doble: true })); capota.position.set(0, .74, -.3); capota.rotation.y = Math.PI; capota.scale.set(.95, .75, .92); g.add(capota);
    const almohada = malla(geo('esf', .14, 12, 8), '#ffffff', 0, .58, -.36, g); almohada.scale.set(1.4, .45, .9);
    const cobija = malla(geo('caja', .5, .05, .34), '#ffb0cd', 0, .6, .3, g); cobija.rotation.x = .05;
    malla(geo('esf', .05, 8, 6), '#ff6fa6', .22, .8, .52, g); malla(geo('esf', .05, 8, 6), '#ff6fa6', -.22, .8, .52, g);
    return g;
  }
  function establoMini() { const g = MN.establo(); g.scale.setScalar(.32); const w = new THREE.Group(); w.add(g); if (MN.estrellaBelen) { const e = MN.estrellaBelen(); e.scale.setScalar(.35); e.position.set(0, 1.45, -.2); w.add(e); } const fa = new THREE.Group(); malla(geo('caja', .1, .14, .1), mat('#ffe9a0', { op: .85 }), 0, 0, 0, fa); malla(geo('cono', .08, .06, 4), '#3b2a20', 0, .1, 0, fa); fa.position.set(.75, .85, .35); w.add(fa); return w; }
  function musgo() { const g = new THREE.Group(); const m = malla(geo('cil', 1.6, 1.7, .08, 28), '#4f8f3a', 0, .04, 0, g); for (let i = 0; i < 30; i++) malla(geo('esf', .08, 6, 4), ['#5fa646', '#3f7a2e', '#6bb34e'][i % 3], (Math.random() - .5) * 2.8, .08, (Math.random() - .5) * 2.8, g, false); return g; }
  const DECO = [
    // Árbol y adornos
    { id: 'arbol', n: 'Árbol de Navidad', e: '🎄', p: 250, cat: 'arbol', sobre: ['piso'], crear: () => MN.arbolGrande().g, esc: .62, grande: [2.6, 2.6] },
    { id: 'esfR', n: 'Esferas rojas', e: '🔴', p: 40, cant: 6, cat: 'arbol', sobre: ['arbol'], vertical: true, crear: () => MN.esfera('#e0263d', .11) },
    { id: 'esfD', n: 'Esferas doradas', e: '🟡', p: 40, cant: 6, cat: 'arbol', sobre: ['arbol'], vertical: true, crear: () => MN.esfera('#ffd34d', .11) },
    { id: 'esfA', n: 'Esferas azules', e: '🔵', p: 40, cant: 6, cat: 'arbol', sobre: ['arbol'], vertical: true, crear: () => MN.esfera('#3f6fd8', .11) },
    { id: 'esfP', n: 'Esferas rosas', e: '🩷', p: 40, cant: 6, cat: 'arbol', sobre: ['arbol'], vertical: true, crear: () => MN.esfera('#ff8fb8', .11) },
    { id: 'foco', n: 'Foquitos de colores', e: '💡', p: 45, cant: 8, cat: 'arbol', sobre: ['arbol', 'pared'], vertical: true, crear: () => MN.foco(['#ff4d6d', '#ffd34d', '#4dd2ff', '#7be37b', '#c98bff'][Math.floor(Math.random() * 5)]) },
    { id: 'monoA', n: 'Moños', e: '🎀', p: 30, cant: 6, cat: 'arbol', sobre: ['arbol', 'pared'], crear: () => MN.mono() },
    { id: 'bastonA', n: 'Bastoncitos', e: '🍭', p: 25, cant: 6, cat: 'arbol', sobre: ['arbol'], vertical: true, crear: () => MN.bastonDulce(.3, .025) },
    { id: 'estrellaA', n: 'Estrella para la punta', e: '⭐', p: 60, cat: 'arbol', sobre: ['arbol'], punta: true, crear: () => MN.estrella(.32) },
    // Nacimiento
    { id: 'establo', n: 'Establo', e: '🛖', p: 120, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: establoMini, grande: [1.8, 1.1] },
    { id: 'musgo', n: 'Musgo y heno', e: '🌿', p: 35, cat: 'nacimiento', sobre: ['piso'], crear: musgo },
    { id: 'maria', n: 'Virgen María', e: '🙏', p: 45, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: FIGU({ tunica: '#f4ead2', manto: '#3f6fd8', velo: '#3f6fd8', rodillas: true }) },
    { id: 'jose', n: 'San José', e: '🧔', p: 45, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: FIGU({ tunica: '#8a5a3c', manto: '#c58b4a', pelo: '#3b2a20', barba: '#3b2a20', baculo: true }) },
    { id: 'nino', n: 'Niño Dios', e: '👶', p: 45, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: () => { const g = MN.ninoDios(); g.scale.setScalar(.42); const w = new THREE.Group(); w.add(g); return w; } },
    { id: 'angel', n: 'Ángel', e: '😇', p: 40, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: FIGU({ tunica: '#ffffff', alas: true, aureola: true, pelo: '#f2c94c' }, .36) },
    { id: 'melchor', n: 'Melchor', e: '👑', p: 50, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: FIGU({ tunica: '#7b3fb0', manto: '#ffd34d', barba: '#e8e8e8', corona: true, joya: '#e0263d', regalo: '#ffd34d' }) },
    { id: 'gaspar', n: 'Gaspar', e: '👑', p: 50, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: FIGU({ tunica: '#1f7a45', manto: '#e0263d', pelo: '#8a5a3c', barba: '#8a5a3c', corona: true, joya: '#3f6fd8', regalo: '#8a5a3c' }) },
    { id: 'baltasar', n: 'Baltasar', e: '👑', p: 50, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: FIGU({ tunica: '#e0263d', manto: '#3f6fd8', piel: '#8d5a3a', turbante: '#ffffff', regalo: '#c0c0c0' }) },
    { id: 'pastor', n: 'Pastorcito', e: '🧑‍🌾', p: 35, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: FIGU({ tunica: '#a0784a', manto: '#6b8e4e', paliacate: '#e0263d', baculo: true }, .36) },
    { id: 'borrego', n: 'Borreguitos', e: '🐑', p: 25, cant: 3, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: ANIM({ c: '#ffffff', cab: '#3b3240', lana: true }, .25) },
    { id: 'burro', n: 'Burrito', e: '🫏', p: 30, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: ANIM({ c: '#9a9aa5', orejas: 'largas', hocico: '#e8e8e8' }) },
    { id: 'buey', n: 'Buey', e: '🐂', p: 30, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: ANIM({ c: '#8a5a3c', cuernos: true, hocico: '#f4c9a8' }, .38) },
    { id: 'estrellaB', n: 'Estrella de Belén', e: '🌟', p: 40, cat: 'nacimiento', sobre: ['pared'], crear: () => MN.estrella(.3) },
    { id: 'palmera', n: 'Palmerita', e: '🌴', p: 25, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: () => { const g = MN.palmera(); g.scale.setScalar(.32); const w = new THREE.Group(); w.add(g); return w; } },
    { id: 'lago', n: 'Lago de aluminio', e: '💧', p: 15, cat: 'nacimiento', sobre: ['piso', 'mesa'], crear: () => { const g = MN.lago(); g.scale.setScalar(.4); const w = new THREE.Group(); w.add(g); return w; } },
    // Decoración de la casa
    { id: 'moises', n: 'Moisés para la bebé', e: '🧺', p: 80, cat: 'casa', sobre: ['piso'], crear: moisesModelo },
    { id: 'carrusel', n: 'Carrusel navideño', e: '🎠', p: 300, cat: 'casa', sobre: ['piso', 'mesa'], crear: carrusel, esc: .3 },   // chiquito, de adorno
    { id: 'tren', n: 'Trenecito con su vía (alrededor del árbol)', e: '🚂', p: 120, cat: 'casa', sobre: ['piso'], crear: trenCircuito },
    { id: 'santa', n: 'Santa Claus', e: '🎅', p: 150, cat: 'casa', sobre: ['piso'], crear: santa },
    { id: 'muneco', n: 'Muñeco de nieve', e: '⛄', p: 90, cat: 'casa', sobre: ['piso'], crear: () => MN.munecoNieve(.9) },
    { id: 'nochebuena', n: 'Nochebuena', e: '🌺', p: 40, cat: 'casa', sobre: ['piso', 'mesa'], crear: () => MN.nochebuena(1.3) },
    { id: 'corona', n: 'Corona', e: '🎄', p: 60, cat: 'casa', sobre: ['pared'], crear: () => { const g = MN.corona(); g.scale.setScalar(.7); const w = new THREE.Group(); w.add(g); return w; } },
    { id: 'guirnalda', n: 'Guirnalda', e: '🌿', p: 50, cat: 'casa', sobre: ['pared'], crear: () => MN.guirnalda() },
    { id: 'serie', n: 'Serie de luces', e: '✨', p: 55, cat: 'casa', sobre: ['pared'], crear: () => MN.serieLuces(12, 2.6) },
    { id: 'velas', n: 'Velitas', e: '🕯️', p: 35, cat: 'casa', sobre: ['piso', 'mesa'], crear: () => MN.velas() },
    { id: 'regaloR', n: 'Regalo rojo', e: '🎁', p: 50, cat: 'casa', sobre: ['piso'], crear: () => MN.regalo('#e0263d', mat('#ffd34d'), .55) },
    { id: 'regaloA', n: 'Regalo azul', e: '🎁', p: 50, cat: 'casa', sobre: ['piso'], crear: () => MN.regalo('#3f6fd8', mat('#ffffff'), .45) },
    { id: 'regaloV', n: 'Regalo verde', e: '🎁', p: 50, cat: 'casa', sobre: ['piso'], crear: () => MN.regalo('#1f7a45', mat('#e0263d'), .6) },
    // Para las actividades
    { id: 'kitJ', n: 'Kit de casa de jengibre', e: '🍪', p: 80, cat: 'actividades', usar: true },
    { id: 'navidena', n: 'Despensa navideña', e: '🦃', p: 90, cat: 'actividades', usar: true, ingr: 4 },
  ];
  const DECO_ID = Object.fromEntries(DECO.map(d => [d.id, d]));
  const CATS_DECO = [['arbol', '🎄 Árbol'], ['nacimiento', '⭐ Nacimiento'], ['casa', '🏠 Casa'], ['actividades', '🍪 Actividades']];
  /* ---------- El pueblo ---------- */
  const TIENDAS = [
    { id: 'kinder', x: 84, n: 'Kínder Estrellita 🎒', c: '#fff1a8', t: '#ff8fb8' },
    { id: 'super', x: 104, sur: true, n: 'Súper 🛒', c: '#e3f6e8', t: '#2fa36b', venta: [['ingredientes', 3, 45, 'Despensa (3 comidas)'], ['leche', 4, 30, 'Leche para biberón'], ['panales', 8, 35, 'Paquete de pañales']] },
    { id: 'refugio', x: 134, sur: true, n: 'Refugio de mascotas 🐾', c: '#ffe7cc', t: '#d9822b', venta: [['croquetas', 6, 30, 'Bolsa de croquetas']] },
    { id: 'jugueteria', x: 162, sur: true, n: 'Juguetería 🧸', c: '#e9ddff', t: '#8a5cd6', venta: [['juguete', 1, 40, 'Juguete nuevo (todas felices)']] },
    { id: 'albergue', x: 70, sur: true, n: 'Refugio Casa Esperanza 🍲', c: '#fff3dc', t: '#2f8a55' },
    { id: 'ropa', x: 190, sur: true, n: 'Boutique 👗', c: '#ffe3ef', t: '#ff6fa6' },
    { id: 'hospital', x: 180, n: 'Hospital 🏥', c: '#ffffff', t: '#e23d52' },
    { id: 'oficina', x: 204, n: 'Robótica Lalito 🤖', c: '#dfe6ee', t: '#ff8a1f' },
  ];
  const TIENDA = Object.fromEntries(TIENDAS.map(t => [t.id, t]));
  const FRENTE_Z = CALLE_Z + 8.2;                    // donde están las puertas de los edificios
  const IGL = { x: 214, w: 16, d: 24 }, TK = [-160, 30], PED = [-12.6, -15.8];   // la iglesia del pueblo, Tokio (luna de miel) y la pedida en el lago
  const SALON = [160, -42];   // el salón de fiestas de la boda (su primer baile)
  const PANDA = [-25, 8];   // claro del bosque donde vive el panda 🐼
  const LAGO = { x: -34, z: -16, rx: 13, rz: 9 }, MUELLE = [-22.5, -14];

  /* ---------- Rejilla para caminar (A*) ---------- */
  const CEL = .5, GX0 = -200, GZ0 = -60, GW = 860, GH = 280;   // al oeste, fuera del mundo, queda Tokio
  let libre;
  const ci = (x) => Math.floor((x - GX0) / CEL), cj = (z) => Math.floor((z - GZ0) / CEL);
  const celLibre = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && libre[j * GW + i] === 1;
  const puntoLibre = (x, z) => celLibre(ci(x), cj(z));
  function bloquear(x1, z1, x2, z2, m = .45) {
    const a = ci(Math.min(x1, x2) - m), b = ci(Math.max(x1, x2) + m), c = cj(Math.min(z1, z2) - m), d = cj(Math.max(z1, z2) + m);
    for (let j = Math.max(0, c); j <= Math.min(GH - 1, d); j++) for (let i = Math.max(0, a); i <= Math.min(GW - 1, b); i++) libre[j * GW + i] = 0;
  }
  function despejar(x1, z1, x2, z2) { for (let j = cj(Math.min(z1, z2)); j <= cj(Math.max(z1, z2)); j++) for (let i = ci(Math.min(x1, x2)); i <= ci(Math.max(x1, x2)); i++) if (i >= 0 && j >= 0 && i < GW && j < GH) libre[j * GW + i] = 1; }
  function vista(x1, z1, x2, z2) { const d = Math.hypot(x2 - x1, z2 - z1), n = Math.ceil(d / (CEL * .5)); for (let k = 1; k <= n; k++) { const u = k / n; if (!puntoLibre(x1 + (x2 - x1) * u, z1 + (z2 - z1) * u)) return false; } return true; }
  function cercano(x, z) { const i0 = ci(x), j0 = cj(z); if (celLibre(i0, j0)) return [i0, j0]; for (let r = 1; r < 16; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if (Math.max(Math.abs(di), Math.abs(dj)) === r && celLibre(i0 + di, j0 + dj)) return [i0 + di, j0 + dj]; return null; }
  function buscar(x1, z1, x2, z2) {
    const s = cercano(x1, z1), t = cercano(x2, z2); if (!s || !t) return null;
    const N = GW * GH, g = new Float32Array(N).fill(1e9), de = new Int32Array(N).fill(-1), cerrado = new Uint8Array(N), heap = [];
    const push = (n, f) => { heap.push([f, n]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top[1]; };
    const ini = s[1] * GW + s[0], fin = t[1] * GW + t[0]; g[ini] = 0; push(ini, 0);
    const hh = (n) => Math.hypot(n % GW - t[0], Math.floor(n / GW) - t[1]);
    let vueltas = 0;
    while (heap.length && vueltas++ < 90000) {
      const n = pop(); if (n === fin) break; if (cerrado[n]) continue; cerrado[n] = 1;
      const i = n % GW, j = Math.floor(n / GW);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const a = i + di, b = j + dj; if (!celLibre(a, b)) continue;
        if (di && dj && (!celLibre(i + di, j) || !celLibre(i, j + dj))) continue;
        const m = b * GW + a, c = g[n] + (di && dj ? 1.414 : 1);
        if (c < g[m]) { g[m] = c; de[m] = n; push(m, c + hh(m) * 1.05); }
      }
    }
    if (de[fin] < 0 && ini !== fin) return null;
    const celdas = []; for (let n = fin; n !== -1; n = de[n]) { celdas.push([GX0 + (n % GW + .5) * CEL, GZ0 + (Math.floor(n / GW) + .5) * CEL]); if (n === ini) break; }
    celdas.reverse(); celdas[celdas.length - 1] = [x2, z2];
    const ruta = []; let ax = x1, az = z1, k = 0;
    while (k < celdas.length) { let lejos = k; for (let q = Math.min(celdas.length - 1, k + 60); q > k; q--) if (vista(ax, az, celdas[q][0], celdas[q][1])) { lejos = q; break; } ruta.push(celdas[lejos]); [ax, az] = celdas[lejos]; k = lejos + 1; }
    return ruta;
  }
  // Números al azar que salen igual en los dos celulares
  function azar(semilla) { let s = semilla >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // Todas las mujeres del juego con el pelo negro
  const PELO_NEGRO = '#141418';
  function crearChicaN(o) { const p = crearChica(o); if (o && o.acc === 'gorroNav') M.ajustarGorro(p); const c0 = new THREE.Color(PELO_ELLA).getHexString(); p.g.traverse(m => { if (m.isMesh && m.material && m.material.color && !m.material.map && m.material.color.getHexString() === c0) m.material = mat(PELO_NEGRO, m.material.shininess ? { brillo: m.material.shininess } : {}); }); return p; }
  function iniciar() {
    M.limpiar();
    const FOTOS_N = [];   // las fotos de las niñas (aparecen cuando nacen)
    // Fotos de la familia: la de los dos (ambos con pelo negro) y una por cada niña, que cambia según su edad
    function dibujarRetrato(x, tipo, nom) {
      const g = x.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, tipo === 'pareja' ? '#ffe3ef' : '#e3f0ff'); g.addColorStop(1, '#fff7d6'); x.fillStyle = g; x.fillRect(0, 0, 256, 200);
      const ojos = (cx, cy, r, dormida) => { x.strokeStyle = x.fillStyle = '#2b1f33'; x.lineWidth = 3; if (dormida) { x.beginPath(); x.arc(cx - r * .33, cy, r * .12, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(cx + r * .33, cy, r * .12, 0, Math.PI); x.stroke(); } else { x.beginPath(); x.arc(cx - r * .33, cy, r * .11, 0, 7); x.arc(cx + r * .33, cy, r * .11, 0, 7); x.fill(); } };
      const mejillas = (cx, cy, r) => { x.fillStyle = 'rgba(255,140,170,.6)'; x.beginPath(); x.ellipse(cx - r * .58, cy + r * .3, r * .17, r * .1, 0, 0, 7); x.ellipse(cx + r * .58, cy + r * .3, r * .17, r * .1, 0, 0, 7); x.fill(); };
      const sonrisa = (cx, cy, r) => { x.strokeStyle = '#c4505f'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy + r * .3, r * .2, .2, Math.PI - .2); x.stroke(); };
      const cara = (cx, cy, r) => { x.fillStyle = '#f6c9a8'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
      if (tipo === 'pareja') {
        const cabeza = (cx, larga) => { if (larga) { x.fillStyle = '#141418'; x.fillRect(cx - 42, 92, 84, 70); } cara(cx, 100, 40); x.fillStyle = '#141418'; x.beginPath(); x.arc(cx, 92, 42, Math.PI, 0); x.fill(); ojos(cx, 104, 40); mejillas(cx, 104, 40); sonrisa(cx, 100, 40); };
        cabeza(82, false); cabeza(174, true); x.font = '34px "Noto Color Emoji", sans-serif'; x.textAlign = 'center'; x.fillText('💞', 128, 70); return;
      }
      const cx = 128;
      if (tipo === 'recien') {   // envuelta en su cobijita, dormidita, sin pelo
        x.fillStyle = '#ffc6dc'; x.beginPath(); x.ellipse(cx, 112, 62, 58, 0, 0, 7); x.fill(); x.fillStyle = '#ffb0cd'; x.beginPath(); x.ellipse(cx, 140, 56, 30, 0, 0, 7); x.fill();
        cara(cx, 92, 30); ojos(cx, 92, 30, true); mejillas(cx, 90, 30);
        x.fillStyle = '#ff8fb8'; x.beginPath(); x.ellipse(cx, 108, 10, 7, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, 108, 4, 0, 7); x.fill();
        x.font = '22px "Noto Color Emoji", sans-serif'; x.textAlign = 'center'; x.fillText('🍼', 210, 60); x.fillText('⭐', 46, 60);
      } else if (tipo === 'bebe') {   // bebé sentadita: un mechoncito y su moñito
        x.fillStyle = '#ff9fc4'; x.beginPath(); x.ellipse(cx, 160, 46, 34, 0, 0, 7); x.fill();
        cara(cx, 104, 38); x.fillStyle = '#141418'; x.beginPath(); x.ellipse(cx + 4, 68, 12, 6, -.4, 0, 7); x.fill();
        x.fillStyle = '#ff6fa6'; x.beginPath(); x.moveTo(cx - 22, 70); x.lineTo(cx - 40, 60); x.lineTo(cx - 40, 80); x.fill(); x.beginPath(); x.moveTo(cx - 22, 70); x.lineTo(cx - 4, 60); x.lineTo(cx - 4, 80); x.fill();
        ojos(cx, 106, 38); mejillas(cx, 106, 38); sonrisa(cx, 104, 38);
        x.font = '22px "Noto Color Emoji", sans-serif'; x.textAlign = 'center'; x.fillText('🧸', 206, 150);
      } else {   // niña: pelo negro con coletas
        x.fillStyle = '#141418'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 52, 110, 16, 28, s * .3, 0, 7); x.fill(); }
        x.fillStyle = '#ff6fa6'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 44, 86, 8, 0, 7); x.fill(); }
        cara(cx, 104, 40); x.fillStyle = '#141418'; x.beginPath(); x.arc(cx, 96, 42, Math.PI, 0); x.fill();
        ojos(cx, 108, 40); mejillas(cx, 108, 40); sonrisa(cx, 104, 40);
        x.fillStyle = '#ffd34d'; x.beginPath(); x.ellipse(cx, 172, 44, 26, 0, Math.PI, 0); x.fill();
      }
      x.font = 'bold 20px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#6b3d5a'; x.fillText(nom, cx, 194);
    }
    // Fotos con sus personajes de verdad: se "toman" con la cámara del juego y se cuelgan en el cuadro
    const fotoCache = {}, fotoRT = {};
    function foto3D(tipo, id) {
      const k = tipo + (id || ''); if (fotoCache[k]) return fotoCache[k];
      const sc = new THREE.Scene(); sc.background = new THREE.Color({ pareja: '#ffe3ef', nina: '#fff1c9', tk1: '#cfe9ff', tk2: '#ffe8f1', tk3: '#ffd9b8' }[tipo] || '#e3f0ff');
      sc.add(new THREE.HemisphereLight(0xffffff, 0xe6d6ee, 1.05)); const dl = new THREE.DirectionalLight(0xffffff, .55); dl.position.set(2, 4, 5); sc.add(dl);
      const cam = new THREE.PerspectiveCamera(28, 256 / 200, .1, 50);
      const corazon = (x, y, z, s2, c = '#ff6fa6') => { const h = new THREE.Group(); for (const dx of [-.5, .5]) malla(geo('esf', .55, 12, 10), c, dx * .9, .25, 0, h); const t = malla(geo('cono', .95, 1.2, 16), c, 0, -.55, 0, h); t.rotation.z = Math.PI; h.position.set(x, y, z); h.scale.setScalar(s2); sc.add(h); };
      if (tipo === 'pareja' || tipo.startsWith('tk')) {
        const a = M.crearAvatar('lalito'), b = M.crearAvatar('brittani');
        for (const [av, x, r] of [[a, -.62, .22], [b, .62, -.22]]) { av.lab.visible = false; av.raiz.position.set(x, 0, 0); av.raiz.rotation.y = r; sc.add(av.raiz); }
        a.p.brazoD.rotation.set(-.3, 0, -1.1); b.p.brazoI.rotation.set(-.3, 0, 1.1);   // abrazaditos
        corazon(0, 3.15, 0, .16); corazon(-.32, 3.35, 0, .09, '#ff8fb8'); corazon(.3, 3.4, 0, .08, '#ff8fb8');
        cam.position.set(0, 2, 6.9); cam.lookAt(0, 1.85, 0);
        if (tipo === 'tk1') { const t = torii(.75); t.position.set(0, 0, -3); sc.add(t); cam.position.set(0, 2.2, 7.6); cam.lookAt(0, 2, 0); }
        if (tipo === 'tk2') { for (const [x, z] of [[-2.6, -2], [2.6, -2.2], [0, -4.5]]) { const k = sakura(.9); k.position.set(x, 0, z); sc.add(k); } for (let i = 0; i < 20; i++) malla(geo('esf', .05, 6, 4), '#ffb3cf', (Math.random() - .5) * 5, Math.random() * 3.5, (Math.random() - .5) * 2, sc); cam.position.set(0, 2.2, 7.6); cam.lookAt(0, 2, 0); }
        if (tipo === 'tk3') { const t = torreTokio(.3); t.position.set(1.6, 0, -6); sc.add(t); const f = new THREE.Group(); malla(geo('cono', 5, 3.6, 20), '#8aa0c0', 0, 1.8, 0, f); malla(geo('cono', 1.6, 1.1, 20), '#ffffff', 0, 3.05, 0, f); f.position.set(-3.5, 0, -9); sc.add(f); cam.position.set(0, 2.4, 7.8); cam.lookAt(0, 2.2, 0); }
      } else {
        const m = MIEMBROS.find(x => x.id === id) || { o: {} }, o = Object.assign({}, m.o || {});
        if (tipo !== 'nina') Object.assign(o, { esc: .5, panal: true, peinado: 'bebe' }); else o.esc = 1;
        const p = MN.nina(o), r = new THREE.Group(); r.add(p.g); sc.add(r);
        if (tipo === 'recien') {   // dormidita en su cobijita, sin pelito todavía y con su gorrito
          p.cabeza.traverse(mm => { if (mm.isMesh && mm.material && mm.material.color && ['1b1820', '141418'].includes(mm.material.color.getHexString())) mm.visible = false; });
          const gb = malla(geo('esf', .5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#ffd1e6', 0, .52, -.02, p.cabeza); gb.scale.set(1.08, 1, 1.08);
          const cob = malla(geo('esf', .55, 16, 12), '#ffc6dc', 0, .12, -.35, r); cob.scale.set(.75, .3, 1.05);
          p.g.rotation.x = -Math.PI / 2; p.g.position.set(0, .2, .1); p.piernaI.rotation.x = p.piernaD.rotation.x = -.4; p.brazoI.rotation.set(-.6, 0, .6); p.brazoD.rotation.set(-.6, 0, -.6);
          corazon(.42, .55, -.1, .07, '#ffd34d');
          cam.position.set(0, 2.3, .6); cam.lookAt(0, .25, -.3);
        } else if (tipo === 'bebe') {   // sentadita con su osito
          p.g.position.y = -.12; p.piernaI.rotation.set(-1.45, 0, .25); p.piernaD.rotation.set(-1.45, 0, -.25); p.brazoD.rotation.set(-1.1, 0, -.2); p.brazoI.rotation.set(-.4, 0, .35);
          const oso = new THREE.Group(); malla(geo('esf', .12, 10, 8), '#c98d5a', 0, .12, 0, oso); malla(geo('esf', .09, 10, 8), '#c98d5a', 0, .27, 0, oso); oso.position.set(.32, 0, .15); r.add(oso);
          cam.position.set(0, .75, 2.4); cam.lookAt(0, .42, 0);
        } else {   // niña saludando
          p.brazoD.rotation.set(0, 0, -2.5);
          cam.position.set(0, 1.25, 5.2); cam.lookAt(0, 1.1, 0);
        }
      }
      const rt = new THREE.WebGLRenderTarget(512, 400); const ant = M.renderer.getRenderTarget();
      M.renderer.setRenderTarget(rt); M.renderer.render(sc, cam); M.renderer.setRenderTarget(ant);
      fotoRT[k] = rt; fotoCache[k] = rt.texture; return rt.texture;
    }
    function ponerRetrato(g, tipo, id) {
      const k = tipo + (id || ''); if (g.userData.retrato === k) return; g.userData.retrato = k;
      const t = foto3D(tipo, id);
      g.traverse(o => { if (o.isMesh && o.material && o.material.map && o.geometry.type === 'PlaneGeometry') o.material = new THREE.MeshBasicMaterial({ map: t }); });
    }
    // Cuadro colgado en la pared (sin caballete), con su centro a la altura yc
    const CUADROS = [];
    function cuadroPared(x, yc, z, ry, sc = 1) {
      const g = crearObjeto('cuadro');
      for (const c of [...g.children]) if (c.isMesh && c.geometry.type === 'CylinderGeometry') g.remove(c);
      const marco = g.children.find(c => c.isGroup); if (marco) { marco.rotation.x = 0; marco.position.set(0, 0, -.06); }
      g.position.set(x, yc, z); g.rotation.y = ry; g.scale.setScalar(sc); S.add(g); ponerRetrato(g, 'pareja', ''); CUADROS.push(g); return g;
    }
 M.entrarEscena('vida'); M.ESCENA = null;
    const S = M.scene;
    libre = new Uint8Array(GW * GH).fill(1);
    S.background = new THREE.Color('#b9d3ee'); S.fog = new THREE.Fog('#b9d3ee', 45, 140);
    $('tabs').hidden = true; $('pasos').hidden = true; $('abajo').hidden = true;
    const muros = [], pisos = [];
    const hud = $('hudVida'); hud.hidden = false;

    /* ---------- Texturas ---------- */
    const tMadera = (c1, c2, rep) => texCanvas(256, 256, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32); x.fillRect(0, i * 32, 256, 1.5); } }, rep);
    const tAzulejo = (c, l, rep) => texCanvas(128, 128, (x) => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.strokeStyle = l; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 128); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(128, i * 32); x.stroke(); } }, rep);
    const tPapel = (c1, c2, rep, tipo) => texCanvas(128, 128, (x) => { x.fillStyle = c1; x.fillRect(0, 0, 128, 128); x.fillStyle = c2; if (tipo === 'rayas') for (let i = 0; i < 4; i++) x.fillRect(i * 32, 0, 12, 128); else for (let i = 0; i < 16; i++) { x.beginPath(); x.arc((i % 4) * 32 + 16 + (Math.floor(i / 4) % 2) * 8, Math.floor(i / 4) * 32 + 16, 4, 0, 7); x.fill(); } }, rep);
    const tLadrillo = texCanvas(128, 128, (x) => { x.fillStyle = '#e8d6bd'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#f4e6d2'; for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) x.fillRect(c * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); }, [8, 2]);
    const tTejas = texCanvas(128, 128, (x) => { x.fillStyle = '#3e2715'; x.fillRect(0, 0, 128, 128); for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { x.fillStyle = ['#5b3a22', '#6b4428', '#553620', '#71492b'][(r + c * 3) % 4]; x.fillRect(c * 22 + (r % 2) * 11 - 11, r * 16, 20, 14); } }, [10, 6]);
    const tTejasViejas = texCanvas(128, 128, (x) => { x.fillStyle = '#9b3b2f'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#b4493a'; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { x.beginPath(); x.arc(c * 16 + (r % 2) * 8 + 8, r * 16 + 14, 8, Math.PI, 0); x.fill(); } }, [10, 6]);
    // Troncos para la cabaña: cada cuadro de textura = 3 m de ancho × 1.9 m de alto (4 troncos)
    const tTroncos = texCanvas(256, 256, (x) => { for (let i = 0; i < 4; i++) { const y = i * 64, g = x.createLinearGradient(0, y, 0, y + 64); g.addColorStop(0, '#5e3a1e'); g.addColorStop(.12, '#9a6235'); g.addColorStop(.5, '#b87a45'); g.addColorStop(.88, '#8a5530'); g.addColorStop(1, '#4a2c16'); x.fillStyle = g; x.fillRect(0, y, 256, 64); x.strokeStyle = 'rgba(70,40,20,.28)'; x.lineWidth = 1.5; for (let k = 0; k < 5; k++) { const yy = y + 14 + k * 9 + ((i * 7 + k * 13) % 5); x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(80, yy - 3, 170, yy + 3, 256, yy); x.stroke(); } x.fillStyle = 'rgba(60,35,15,.45)'; x.beginPath(); x.ellipse(((i * 97) % 200) + 30, y + 32, 6, 3.5, 0, 0, 7); x.fill(); x.fillStyle = '#3a2412'; x.fillRect(0, y + 62, 256, 2); } });
    const matTronco = {};
    const fachada = (ancho, alto) => { const k = ancho.toFixed(2) + 'x' + alto.toFixed(2); if (!matTronco[k]) { const t = tTroncos.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ancho / 3, alto / 1.9); matTronco[k] = new THREE.MeshLambertMaterial({ map: t }); } return matTronco[k]; };
    const tPiedra = texCanvas(128, 128, (x) => { x.fillStyle = '#6f6a64'; x.fillRect(0, 0, 128, 128); const C = ['#9a948c', '#a8a197', '#8c867e', '#b3ada3']; for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { x.fillStyle = C[(r * 3 + c) % 4]; x.beginPath(); x.ellipse(c * 32 + (r % 2) * 16 + 16, r * 26 + 13, 14, 11, ((r + c) % 3) * .3, 0, 7); x.fill(); } }, [1, 2]);
    const tNieve = texCanvas(256, 256, (x) => { x.fillStyle = '#f2f6fd'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(200,215,240,.35)' : 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, Math.random() * 3, 0, 7); x.fill(); } }, [40, 30]);

    /* ================= EL MUNDO ================= */
    const suelo = new THREE.Mesh(geo('plano', 340, 170), new THREE.MeshLambertMaterial({ map: tNieve, depthWrite: false })); suelo.renderOrder = -1; suelo.rotation.x = -Math.PI / 2; suelo.position.set(70, -.01, 8); suelo.receiveShadow = true; S.add(suelo); pisos.push(suelo);
    const calle = new THREE.Mesh(geo('plano', 240, 6), mat('#5d6170')); calle.rotation.x = -Math.PI / 2; calle.position.set(105, .015, CALLE_Z); calle.receiveShadow = true; S.add(calle); pisos.push(calle);
    // Cruces peatonales: cebra de lado a lado, líneas de alto, rampitas amarillas y letrero de peatón
    const CRUCES = [36, 84, 107, 134, 162, 193, 210];
    for (let i = 0; i <= 88; i++) { const x = -8 + i * 2.6; if (CRUCES.some(c => Math.abs(x - c) < 3.4)) continue; malla(geo('caja', 1.6, .02, .18), '#ffffff', x, .03, CALLE_Z, S, false); }
    { const tPeaton = texCanvas(256, 256, (c) => { c.fillStyle = '#2f5fd0'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(128, 18); c.lineTo(238, 128); c.lineTo(128, 238); c.lineTo(18, 128); c.closePath(); c.fill();
        c.fillStyle = '#1b1b22'; c.beginPath(); c.arc(128, 70, 16, 0, 7); c.fill(); c.lineWidth = 16; c.lineCap = 'round'; c.strokeStyle = '#1b1b22'; c.beginPath(); c.moveTo(126, 92); c.lineTo(120, 150); c.lineTo(96, 196); c.moveTo(120, 150); c.lineTo(150, 194); c.moveTo(100, 120); c.lineTo(150, 114); c.stroke();
        c.fillStyle = '#ffffff'; c.fillRect(70, 205, 116, 14); for (let k = 0; k < 5; k++) { c.fillStyle = '#1b1b22'; c.fillRect(76 + k * 22, 207, 12, 10); } });
      for (const x of CRUCES) {
        for (let k = 0; k < 8; k++) malla(geo('caja', .45, .02, 5.4), '#ffffff', x - 1.75 + k * .5, .035, CALLE_Z, S, false);
        for (const sz of [-1, 1]) { malla(geo('caja', .3, .02, 2.8), '#ffffff', x - sz * 2.7, .035, CALLE_Z + sz * 1.5, S, false); malla(geo('caja', 4, .13, .5), '#ffd34d', x, .07, CALLE_Z + sz * 3.25, S, false);
          const post = new THREE.Group(); malla(geo('cil', .06, .06, 2.4, 8), '#c9ced8', 0, 1.2, 0, post); const pl = new THREE.Mesh(geo('caja', .75, .75, .04), [mat('#2f5fd0'), mat('#2f5fd0'), mat('#2f5fd0'), mat('#2f5fd0'), new THREE.MeshLambertMaterial({ map: tPeaton }), new THREE.MeshLambertMaterial({ map: tPeaton })]); pl.position.y = 2.45; pl.rotation.z = Math.PI / 4; pl.rotation.order = 'YXZ'; pl.rotation.y = Math.PI / 2; post.add(pl);
          post.position.set(x + 2.3 * sz, 0, CALLE_Z + sz * 3.7); S.add(post); bloquear(x + 2.3 * sz - .15, CALLE_Z + sz * 3.7 - .15, x + 2.3 * sz + .15, CALLE_Z + sz * 3.7 + .15, .05); }
      } }
    // El camino privado a la casa, entre dos filas de árboles
    const camino = new THREE.Mesh(geo('plano', 5, CALLE_Z - 12), mat('#7a7468')); camino.rotation.x = -Math.PI / 2; camino.position.set(CAMINO_X, .012, (CALLE_Z + 12) / 2); camino.receiveShadow = true; S.add(camino); pisos.push(camino);
    for (const sx of [-1, 1]) { const b = new THREE.Mesh(geo('caja', .5, .1, CALLE_Z - 3.4 - 14), mat('#ffffff')); b.position.set(CAMINO_X + sx * 2.7, .05, (CALLE_Z - 3.4 + 14) / 2); S.add(b); }
    for (let z = 32; z < CALLE_Z - 4; z += 9) for (const sx of [-1, 1]) { const f = crearObjeto('farol'); f.position.set(CAMINO_X + sx * 3.4, 0, z + (sx > 0 ? 4.5 : 0)); f.scale.setScalar(1.1); S.add(f); }
    const buzon = new THREE.Group(); malla(geo('cil', .08, .08, 1.2, 8), '#6e4426', 0, .6, 0, buzon); malla(geo('caja', .5, .45, .8), '#e0263d', 0, 1.35, 0, buzon); buzon.position.set(CAMINO_X - 3.6, 0, CALLE_Z - 3.6); S.add(buzon);
    // El único letrero: a la entrada del camino que lleva a la fuente
    { const tTabla = texCanvas(1024, 220, (x) => { const g = x.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, '#8a5a30'); g.addColorStop(.5, '#a06a3a'); g.addColorStop(1, '#7a4e28'); x.fillStyle = g; x.fillRect(0, 0, 1024, 220); x.strokeStyle = 'rgba(60,35,15,.3)'; x.lineWidth = 2; for (let k = 0; k < 9; k++) { const y = 18 + k * 24; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(300, y - 6, 700, y + 6, 1024, y); x.stroke(); } x.strokeStyle = '#4a2c16'; x.lineWidth = 14; x.strokeRect(7, 7, 1010, 206); x.font = '700 112px Caveat, cursive'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a2210'; x.fillText('Familia Avalos Alderete', 514, 118); x.fillStyle = '#fff3d6'; x.fillText('Familia Avalos Alderete', 510, 114); });
      const repinta = () => { const c = tTabla.image, x = c.getContext('2d'); x.save(); x.beginPath(); x.rect(20, 20, 984, 180); x.clip(); const g = x.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, '#8a5a30'); g.addColorStop(.5, '#a06a3a'); g.addColorStop(1, '#7a4e28'); x.fillStyle = g; x.fillRect(0, 0, 1024, 220); x.font = '700 112px Caveat, cursive'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3a2210'; x.fillText('Familia Avalos Alderete', 514, 118); x.fillStyle = '#fff3d6'; x.fillText('Familia Avalos Alderete', 510, 114); x.restore(); tTabla.needsUpdate = true; };
      try { document.fonts.load('700 112px Caveat').then(repinta, () => { }); } catch (e) { }
      const mT = new THREE.MeshLambertMaterial({ map: tTabla }), mL = mat('#6b4226');
      const tabla = new THREE.Mesh(geo('caja', 5, 1.07, .14), [mL, mL, mL, mL, mT, mT]); tabla.position.set(CAMINO_X, 4.15, CALLE_Z - 3); tabla.castShadow = true; S.add(tabla);
      for (const sx of [-1, 1]) { malla(geo('cil', .03, .03, .5, 6), '#2b2b33', CAMINO_X + sx * 2, 4.9, CALLE_Z - 3, S); malla(geo('cil', .26, .3, 5.6, 10), '#6e4426', CAMINO_X + sx * 2.7, 2.8, CALLE_Z - 3, S); malla(geo('cono', .3, .3, 10), '#f4f8ff', CAMINO_X + sx * 2.7, 5.75, CALLE_Z - 3, S); }
      const viga = malla(geo('cil', .22, .22, 6.2, 10), '#7a4a28', CAMINO_X, 5.2, CALLE_Z - 3, S); viga.rotation.z = Math.PI / 2;
      malla(geo('caja', 6.2, .1, .4), '#f4f8ff', CAMINO_X, 5.45, CALLE_Z - 3, S);
      const gu = MN.guirnalda ? MN.guirnalda() : null; if (gu) { gu.position.set(CAMINO_X, 5.75, CALLE_Z - 2.75); gu.scale.set(1.6, .55, 1.6); S.add(gu); }
      bloquear(CAMINO_X - 2.9, CALLE_Z - 3.2, CAMINO_X - 2.5, CALLE_Z - 2.8, .1); bloquear(CAMINO_X + 2.5, CALLE_Z - 3.2, CAMINO_X + 2.9, CALLE_Z - 2.8, .1); }
    // Glorieta con fuente para dar la vuelta sin echarse de reversa
    { const [gx, gz] = GLORIETA;
      const anillo = new THREE.Mesh(new THREE.RingGeometry(3.2, 8, 48), mat('#6b6f7d')); anillo.rotation.x = -Math.PI / 2; anillo.position.set(gx, .02, gz); anillo.receiveShadow = true; S.add(anillo); pisos.push(anillo);
      const borde = new THREE.Mesh(new THREE.TorusGeometry(8.1, .18, 6, 48), mat('#ffffff')); borde.rotation.x = -Math.PI / 2; borde.position.set(gx, .05, gz); S.add(borde);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; malla(geo('caja', 1, .02, .16), '#ffffff', gx + Math.cos(a) * 5.6, .03, gz + Math.sin(a) * 5.6, S, false).rotation.y = -a; }
      const isla = new THREE.Mesh(geo('cil', 3.2, 3.3, .3, 40), mat('#d9e4ee')); isla.position.set(gx, .15, gz); isla.receiveShadow = true; S.add(isla);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const n = MN.nochebuena(1.1); n.position.set(gx + Math.cos(a) * 2.8, .3, gz + Math.sin(a) * 2.8); S.add(n); }
      const piedra = mat('#c9ccd6');
      malla(geo('cil', 2.2, 2.3, .7, 32), piedra, gx, .65, gz, S); malla(geo('toro', 2.2, .14, 8, 32), '#e6e8ee', gx, 1, gz, S).rotation.x = Math.PI / 2;
      const agua1 = malla(geo('cil', 2.05, 2.05, .05, 32), mat('#7fc4ec', { brillo: 140, op: .9 }), gx, .95, gz, S);
      malla(geo('cil', .35, .5, 1.6, 12), piedra, gx, 1.6, gz, S);
      malla(geo('cil', 1.1, .5, .35, 24), piedra, gx, 2.4, gz, S); malla(geo('cil', 1, 1, .04, 24), mat('#7fc4ec', { brillo: 140, op: .9 }), gx, 2.56, gz, S);
      malla(geo('cil', .15, .25, .8, 10), piedra, gx, 2.9, gz, S); malla(geo('esf', .32, 14, 10), piedra, gx, 3.4, gz, S);
      const est = MN.estrella(.35); est.position.set(gx, 4, gz); S.add(est);
      // Chorritos de agua
      const N = 160, pos = new Float32Array(N * 3), vel = [];
      for (let i = 0; i < N; i++) { vel.push([0, 0, 0, Math.random() * 1.2]); }
      const gA = new THREE.BufferGeometry(); gA.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const chorros = new THREE.Points(gA, new THREE.PointsMaterial({ color: 0xbfe6ff, size: .12, transparent: true, opacity: .85, depthWrite: false })); S.add(chorros);
      M.animar((t, dt) => { for (let i = 0; i < N; i++) { const v = vel[i]; v[3] -= dt; if (v[3] <= 0) { const a = Math.random() * Math.PI * 2, r = .5 + Math.random() * .5; pos[i * 3] = gx; pos[i * 3 + 1] = 3.6; pos[i * 3 + 2] = gz; v[0] = Math.cos(a) * r; v[1] = 2.2 + Math.random(); v[2] = Math.sin(a) * r; v[3] = 1.4; } else { v[1] -= 6 * dt; pos[i * 3] += v[0] * dt; pos[i * 3 + 1] = Math.max(.95, pos[i * 3 + 1] + v[1] * dt); pos[i * 3 + 2] += v[2] * dt; } } gA.attributes.position.needsUpdate = true; agua1.scale.setScalar(1 + Math.sin(t * 3) * .005); });
      bloquear(gx - 2.4, gz - 2.4, gx + 2.4, gz + 2.4, .2);
      for (const [x, z] of [[gx - 9.5, gz - 4], [gx - 9.5, gz + 5], [gx + 9.5, gz + 5]]) { const f = crearObjeto('farol'); f.position.set(x, 0, z); f.scale.setScalar(1.2); S.add(f); }
    }
    // Otras casas, ya en el pueblo
    for (const [x, c, t] of [[40, '#fff4e2', '#c8553d'], [52, '#e6f1ff', '#3f6fd8'], [64, '#ffe9f2', '#8a5cd6']]) { const v = MN.edificio('', c, t, 6, 4); v.scale.setScalar(1.3); v.position.set(x, 0, CALLE_Z + 10.5); v.rotation.y = Math.PI; S.add(v); if (v.userData.anim) M.animar(v.userData.anim); bloquear(x - 4, CALLE_Z + 7.6, x + 4, CALLE_Z + 13.4); }
    const banqueta = new THREE.Mesh(geo('caja', 190, .12, 1.6), mat('#c9ccd6')); banqueta.position.set(125, .06, CALLE_Z + 4); banqueta.receiveShadow = true; S.add(banqueta);
    // Estacionamientos frente a las tiendas (del otro lado de la calle), con cajones, topes y su letrero
    for (const [x, w, nom] of [[107, 15, 'Súper 🛒'], [134, 15, 'Refugio 🐾'], [162, 15, 'Juguetería 🧸'], [193, 9, 'Hospital y Boutique']]) {
      const z0 = CALLE_Z + 5, prof = 8.6, cz = z0 + prof / 2;
      const piso = new THREE.Mesh(geo('plano', w, prof), mat('#4f535f')); piso.rotation.x = -Math.PI / 2; piso.position.set(x, .02, cz); piso.receiveShadow = true; S.add(piso);
      const n = Math.floor(w / 3.7), ancho = w / n;
      for (let i = 0; i <= n; i++) malla(geo('caja', .14, .02, 6.2), '#ffffff', x - w / 2 + i * ancho, .04, cz + .8, S, false);
      malla(geo('caja', w, .02, .14), '#ffffff', x, .04, cz + 3.9, S, false);
      for (let i = 0; i < n; i++) { malla(geo('caja', ancho * .55, .12, .25), '#ffd34d', x - w / 2 + (i + .5) * ancho, .06, cz + 3.4, S); const pz = malla(geo('caja', .9, .02, .9), '#3f6fd8', x - w / 2 + (i + .5) * ancho, .045, cz + 1.2, S, false); if (i !== 0) pz.visible = false; }
      // Letrero "P"
      const ps = new THREE.Group(); malla(geo('cil', .07, .07, 2.6, 8), '#c9ced8', 0, 1.3, 0, ps);
      const tP = texCanvas(256, 300, (c) => { c.fillStyle = '#2f5fd0'; c.fillRect(0, 0, 256, 300); c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.strokeRect(10, 10, 236, 280); c.fillStyle = '#ffffff'; c.font = '900 170px sans-serif'; c.textAlign = 'center'; c.fillText('P', 128, 180); c.font = '800 30px sans-serif'; c.fillText(nom.length > 14 ? 'Estacionamiento' : nom, 128, 262); });
      const pl = new THREE.Mesh(geo('caja', 1.1, 1.3, .06), [mat('#2f5fd0'), mat('#2f5fd0'), mat('#2f5fd0'), mat('#2f5fd0'), new THREE.MeshLambertMaterial({ map: tP }), mat('#2f5fd0')]); pl.position.y = 2.8; ps.add(pl);
      ps.position.set(x - w / 2 - .4, 0, z0 + .6); S.add(ps); bloquear(x - w / 2 - .6, z0 + .4, x - w / 2 - .2, z0 + .8, .1);
    }
    const cochera = new THREE.Mesh(geo('plano', 9, 6), mat('#9aa0ad')); cochera.rotation.x = -Math.PI / 2; cochera.position.set(7, .02, 12); cochera.receiveShadow = true; S.add(cochera); pisos.push(cochera);
    for (let k = 0; k < 6; k++) { const p = malla(geo('cil', .55, .55, .05, 10), '#b7b2a8', -5 + (k % 2) * .5, .03, 9.8 + k * 1.15, S); p.receiveShadow = true; }
    // Camino de piedritas al lago
    const CAMINO_LAGO = []; for (let k = 0; k <= 20; k++) { const u = k / 20; CAMINO_LAGO.push([-12 - u * 7.6 - Math.sin(u * Math.PI) * 2.2, -.2 - u * 12.6]); }
    CAMINO_LAGO.forEach(([x, z], k) => { const pz = malla(geo('cil', .42 + (k % 3) * .06, .46, .07, 9), ['#9a948c', '#a8a197', '#8c867e'][k % 3], x + (k % 2 ? .25 : -.25), .035, z, S); pz.rotation.y = k; pz.receiveShadow = true; });
    // Faroles de madera junto al camino al lago
    for (const k of [4, 11, 17]) { const [x, z] = CAMINO_LAGO[k], f = new THREE.Group(); malla(geo('caja', .16, 1.6, .16), '#5e3a1e', 0, .8, 0, f); malla(geo('caja', .34, .4, .34), '#2b2b33', 0, 1.75, 0, f); malla(geo('caja', .26, .3, .26), new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, 1.75, 0, f, false); malla(geo('cono', .28, .2, 4), '#2b2b33', 0, 2.05, 0, f).rotation.y = Math.PI / 4; f.position.set(x + 1.1, 0, z); S.add(f); bloquear(x + 1, z - .1, x + 1.2, z + .1, .1); }
    // El lago con su muelle
    const agua = new THREE.Mesh(geo('circ', 1, 48), new THREE.MeshPhongMaterial({ color: 0x6fb1d9, shininess: 140, specular: 0xffffff, transparent: true, opacity: .92 })); agua.rotation.x = -Math.PI / 2; agua.scale.set(LAGO.rx, LAGO.rz, 1); agua.position.set(LAGO.x, .05, LAGO.z); S.add(agua);
    const orilla = new THREE.Mesh(geo('circ', 1, 48), mat('#d9e4ee')); orilla.rotation.x = -Math.PI / 2; orilla.scale.set(LAGO.rx + 1.4, LAGO.rz + 1.4, 1); orilla.position.set(LAGO.x, .02, LAGO.z); S.add(orilla);
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; malla(geo('dode', .35 + (i % 3) * .15), '#9aa0aa', LAGO.x + Math.cos(a) * (LAGO.rx + .8), .1, LAGO.z + Math.sin(a) * (LAGO.rz + .8), S); }
    for (const [x, z, s] of [[-40, -20, 2.2], [-30, -11, 1.5], [-38, -10, 1.2]]) { const h = new THREE.Mesh(geo('circ', s, 16), mat('#eaf4fb', { brillo: 100 })); h.rotation.x = -Math.PI / 2; h.position.set(x, .07, z); S.add(h); }
    for (let j = 0; j <= GH; j++) for (let i = 0; i <= GW; i++) { const x = GX0 + (i + .5) * CEL, z = GZ0 + (j + .5) * CEL; if (((x - LAGO.x) / (LAGO.rx + .6)) ** 2 + ((z - LAGO.z) / (LAGO.rz + .6)) ** 2 < 1) libre[j * GW + i] = 0; }
    const muelle = new THREE.Group(); const mm = '#a8763e';
    for (let k = 0; k < 9; k++) malla(geo('caja', .7, .12, 2.6), k % 2 ? mm : '#9a6a36', -k * .72, .5, 0, muelle);
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) malla(geo('cil', .1, .1, 1.2, 8), '#6e4426', -k * 2, .1, s * 1.2, muelle);
    muelle.position.set(MUELLE[0] + 3.2, 0, MUELLE[1]); muelle.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(muelle);
    const piso_m = new THREE.Mesh(geo('plano', 6.6, 2.6), new THREE.MeshBasicMaterial({ visible: false })); piso_m.rotation.x = -Math.PI / 2; piso_m.position.set(MUELLE[0] + .3, .56, MUELLE[1]); S.add(piso_m); pisos.push(piso_m);
    despejar(MUELLE[0] - 2.6, MUELLE[1] - .9, MUELLE[0] + 3.6, MUELLE[1] + .9);
    // Bancas de madera para sentarse (junto al lago y alrededor de la fuente)
    function bancaRustica() {
      const g = new THREE.Group(), mm = mat('#9a6235'), mo = mat('#6e4426');
      for (let i = 0; i < 3; i++) malla(geo('caja', 1.9, .07, .17), mm, 0, .5, -.17 + i * .18, g);
      for (let i = 0; i < 2; i++) { const r = malla(geo('caja', 1.9, .16, .06), mm, 0, .78 + i * .22, -.34 - i * .03, g); r.rotation.x = -.12; }
      for (const x of [-.8, .8]) { malla(geo('cil', .07, .08, .5, 8), mo, x, .25, .15, g); malla(geo('cil', .07, .08, 1.05, 8), mo, x, .52, -.32, g).rotation.x = -.12; malla(geo('caja', .08, .06, .55), mo, x, .64, -.05, g); }
      for (let i = 0; i < 3; i++) malla(geo('caja', .5, .04, .14), '#f4f8ff', -.55 + i * .55, 1.12, -.39, g);
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      return g;
    }
    const BANCAS = [[-20.5, -6], [-16.8, -18], [GLORIETA[0] - 10.5, GLORIETA[1] + .5, Math.PI / 2], [GLORIETA[0] + 10.5, GLORIETA[1] + .5, -Math.PI / 2]].map(([x, z, r]) => {
      const ry = r !== undefined ? r : Math.atan2(LAGO.x - x, LAGO.z - z);
      const b = bancaRustica(); b.position.set(x, 0, z); b.rotation.y = ry; S.add(b);
      bloquear(x - .45, z - .45, x + .45, z + .45, .15);
      return { x, z, ry };
    });
    // El bosque (con árboles "instanciados" para que no pese)
    const pinos = []; const rnd = azar(20261214);
    const libreDeArbol = (x, z) => {
      if (x > -16 && x < 27 && z > -13 && z < 15.5) return false;         // la casa y la cochera
      if (x > UX - 16 && x < UX + 16 && z > UZ - 13 && z < UZ + 13) return false;   // la planta alta
      if (z > CALLE_Z - 4.5 && z < CALLE_Z + 14 && x > -14) return false;  // la carretera y el pueblo
      if (x > CAMINO_X - 6 && x < CAMINO_X + 6 && z > 12 && z < CALLE_Z) return false;   // el camino privado
      if (x > 84 && x < 208 && z > 14 && z < CALLE_Z) return false;                       // las tiendas del pueblo
      if (Math.hypot(x - GLORIETA[0], z - GLORIETA[1]) < 12) return false;               // la glorieta
      if (((x - LAGO.x) / (LAGO.rx + 3)) ** 2 + ((z - LAGO.z) / (LAGO.rz + 3)) ** 2 < 1) return false;
      if (x > -25 && x < -10 && z > -21 && z < 2.5) return false;         // el camino al lago y sus bancas
      if (x > IGL.x - IGL.w / 2 - 4 && x < IGL.x + IGL.w / 2 + 4 && z > CALLE_Z - 34 && z < CALLE_Z) return false;   // la iglesia
      if (Math.abs(x - TK[0]) < 31 && z > TK[1] - 21 && z < TK[1] + 32) return false;   // Tokio y su pista
      if (Math.abs(x - 45) < 42 && Math.abs(z + 47) < 14) return false;   // el aeropuerto
      if (Math.abs(x - SALON[0]) < 16 && Math.abs(z - SALON[1]) < 14) return false;   // el salón de fiestas
      if (Math.hypot(x - PED[0] - 2, z - PED[1]) < 9) return false;   // la pedida en el lago (que la cámara vea todo)
      if (Math.hypot(x - PANDA[0], z - PANDA[1]) < 6.5 || (x > PANDA[0] && x < -14 && Math.abs(z - PANDA[1]) < 2.2)) return false;   // el claro del panda y su caminito
      if (x > 222) return false;
      if (x > 140 && x < 228 && z < -26) return false;   // refugio, súper y juguetería por dentro
      return true;
    };
    // Pasillo de árboles a los lados del camino
    for (let z = 31; z < CALLE_Z - 5; z += 3.6) for (const sx of [-1, 1]) pinos.push([CAMINO_X + sx * (5.4 + rnd() * .6), z + rnd(), 1.15 + rnd() * .3, rnd() * 6]);
    for (let k = 0; pinos.length < 420 && k < 6000; k++) {
      const x = -78 + rnd() * 300, z = -58 + rnd() * 136;
      if (!libreDeArbol(x, z)) continue;
      if (x > 30 && z > CALLE_Z - 8 && z < CALLE_Z + 16) continue;
      pinos.push([x, z, .9 + rnd() * .8, rnd() * 6]);
    }
    for (let k = 0; k < 40; k++) { const x = 30 + rnd() * 190, z = CALLE_Z + 16 + rnd() * 14; if (libreDeArbol(x, z)) pinos.push([x, z, .9 + rnd() * .7, rnd() * 6]); }
    for (let i = pinos.length - 1; i >= 0; i--) { const [x, z] = pinos[i]; if (x > 54 && x < 87 && z > CALLE_Z - 30 && z < CALLE_Z) pinos.splice(i, 1); }   // el refugio Casa Esperanza
    const instanciar = (g, color, partes) => { const im = new THREE.InstancedMesh(g, mat(color), pinos.length * partes.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(); let n = 0; for (const [x, z, s, r] of pinos) for (const [y, sc] of partes) { q.setFromAxisAngle(V3(0, 1, 0), r); e.set(sc * s, sc * s, sc * s); m4.compose(V3(x, y * s, z), q, e); im.setMatrixAt(n++, m4); } im.castShadow = true; im.receiveShadow = true; S.add(im); };
    instanciar(geo('cil', .25, .32, 1.4, 6), '#6e4426', [[.7, 1]]);
    instanciar(geo('cono', 1.9, 2.4, 8), '#2e6b45', [[2.3, 1], [3.6, .78], [4.8, .56]]);
    instanciar(geo('cono', 1.3, .8, 8), '#f4f8ff', [[3.05, 1], [4.2, .78], [5.3, .56]]);
    for (const [x, z, s] of pinos) bloquear(x - .4 * s, z - .4 * s, x + .4 * s, z + .4 * s, .2);
    // Cerca, muñeco de nieve y farolas
    for (let x = -13; x <= 13; x += 1.3) { if (Math.abs(x + 5) < 1.3 || x > 2.5) continue; malla(geo('caja', .14, 1, .14), '#6e4426', x, .5, 14.2, S); }
    for (const y of [.45, .8]) { malla(geo('caja', 6.7, .1, .08), '#8a5a32', -9.65, y, 14.2, S); malla(geo('caja', 5.6, .1, .08), '#8a5a32', -.6, y, 14.2, S); }
    bloquear(-13, 14.1, -6.3, 14.3, .15); bloquear(-3.5, 14.1, 2.4, 14.3, .15);
    const mu = MN.munecoNieve(2); mu.position.set(-10, 0, 12); S.add(mu); bloquear(-10.6, 11.4, -9.4, 12.6, .2);
    const farolas = [];
    for (let x = 34; x <= 214; x += 16) { const f = crearObjeto('farol'); f.position.set(x, 0, CALLE_Z + 4.2); f.scale.setScalar(1.3); S.add(f); bloquear(x - .4, CALLE_Z + 3.8, x + .4, CALLE_Z + 4.6, .1); const l = new THREE.PointLight(0xffd99a, 0, 16, 1.6); l.position.set(x, 4, CALLE_Z + 4); S.add(l); farolas.push(l); }
    // Edificios del pueblo
    for (const t of TIENDAS) {
      if (t.sur) continue;   // estas tiendas son de verdad: se entra caminando (se construyen abajo)
      const e = MN.edificio(t.n, t.c, t.t, t.id === 'hospital' ? 12 : 9, t.id === 'hospital' || t.id === 'oficina' ? 7 : 5);
      e.scale.setScalar(1.4); e.position.set(t.x, 0, FRENTE_Z + 1.7 * 1.4); e.rotation.y = Math.PI; e.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(e); if (e.userData.anim) M.animar(e.userData.anim);
      const w = (t.id === 'hospital' ? 12 : 9) * 1.4 / 2;
      bloquear(t.x - w, FRENTE_Z + .3, t.x + w, FRENTE_Z + 4.3);
      if (t.id === 'oficina') {   // brazo robótico naranja en la azotea, moviéndose
        const rb = new THREE.Group(), naranja = mat('#ff8a1f', { brillo: 60 }), gris = mat('#3b3f4a');
        malla(geo('cil', .7, .85, .45, 16), gris, 0, .22, 0, rb); const giro = new THREE.Group(); giro.position.y = .45; rb.add(giro); malla(geo('cil', .45, .5, .5, 14), naranja, 0, .25, 0, giro);
        const h1 = new THREE.Group(); h1.position.y = .55; giro.add(h1); malla(geo('caja', .32, 2.2, .32), naranja, 0, 1.1, 0, h1); malla(geo('esf', .28, 12, 8), gris, 0, 0, 0, h1);
        const h2 = new THREE.Group(); h2.position.y = 2.2; h1.add(h2); malla(geo('esf', .25, 12, 8), gris, 0, 0, 0, h2); malla(geo('caja', .26, 1.7, .26), naranja, 0, .85, 0, h2);
        const mano = new THREE.Group(); mano.position.y = 1.7; h2.add(mano); malla(geo('cil', .2, .2, .2, 10), gris, 0, .1, 0, mano); for (const x of [-.12, .12]) malla(geo('caja', .06, .35, .12), '#c9ced8', x, .35, 0, mano);
        const led = malla(geo('esf', .08, 8, 6), mat('#5dff9a', { brillo: 120 }), .3, .25, .3, giro);
        rb.position.set(t.x + 3.2, 7 * 1.4 + .05, FRENTE_Z + 3.4); rb.scale.setScalar(1.1); S.add(rb);
        M.animar((tt) => { giro.rotation.y = Math.sin(tt * .6) * 1.3; h1.rotation.z = .45 + Math.sin(tt * .9) * .35; h2.rotation.z = -1.2 + Math.sin(tt * .9 + 1) * .5; mano.rotation.y = tt * 2; led.visible = Math.floor(tt * 2) % 2 === 0; });
      }
      if (t.id === 'hospital') { const c = new THREE.Group(); malla(geo('caja', 1.6, .5, .2), '#e23d52', 0, 0, 0, c); malla(geo('caja', .5, 1.6, .2), '#e23d52', 0, 0, 0, c); c.position.set(t.x + 6.6, 7.6, FRENTE_Z - .1); S.add(c); }
      const est = new THREE.Mesh(geo('plano', 10, 3), mat('#7d8292')); est.rotation.x = -Math.PI / 2; est.position.set(t.x, .02, CALLE_Z + 4.6 + 1.5); S.add(est); pisos.push(est);
    }
    // Patio del kínder
    const columpios = [];
    {
      const k = TIENDA.kinder, px = k.x + 11.5, pz = FRENTE_Z + 1.5, g = new THREE.Group(); g.position.set(px, 0, pz); S.add(g);
      // Piso de hule para que no se lastimen
      const hule = new THREE.Mesh(geo('plano', 7.5, 6), mat('#8fd3a8')); hule.rotation.x = -Math.PI / 2; hule.position.set(.6, .035, -1); g.add(hule);
      // Resbaladilla: torre con techito, barandales, escalera atrás y la rampa hacia el frente
      const T = grupo(g, -1.2, 0, 0), ALTO_P = 1.5;
      for (const x of [-.6, .6]) for (const z of [-.6, .6]) malla(geo('cil', .07, .07, 2.6, 10), '#3f6fd8', x, 1.3, z, T);
      malla(geo('caja', 1.35, .12, 1.35), '#ffd34d', 0, ALTO_P, 0, T);
      const techo = malla(geo('cono', 1.15, .7, 4), '#ff6fa6', 0, 2.95, 0, T); techo.rotation.y = Math.PI / 4;
      for (const x of [-.6, .6]) { malla(geo('caja', .06, .06, 1.2), '#ff8fb8', x, ALTO_P + .55, 0, T); malla(geo('caja', .06, .5, .06), '#ff8fb8', x, ALTO_P + .3, 0, T); }
      const esc = grupo(T, 0, 0, .66), inc = .55 / ALTO_P, lr = Math.hypot(ALTO_P, .55);
      for (const x of [-.32, .32]) { const r = malla(geo('caja', .07, lr + .2, .07), '#ff8fb8', x, ALTO_P / 2, .275, esc); r.rotation.x = -Math.atan(inc); }
      for (let i = 0; i < 5; i++) { const y = .25 + i * .27; malla(geo('cil', .035, .035, .64, 8), '#ffffff', 0, y, (ALTO_P - y) * inc, esc).rotation.z = Math.PI / 2; }
      const ram = grupo(T, 0, ALTO_P, -.68), largo = 2.9, ang = Math.atan2(ALTO_P - .25, 2.4); ram.rotation.x = -ang;
      malla(geo('caja', .72, .06, largo), '#ffd34d', 0, 0, -largo / 2, ram); for (const x of [-.38, .38]) malla(geo('caja', .06, .2, largo), '#ff9d2e', x, .1, -largo / 2, ram);
      const fin = malla(geo('caja', .72, .06, .5), '#ffd34d', 0, .25, -3.1, T); fin.position.y = .25;
      // Columpios
      const C = grupo(g, 2.6, 0, -.6);
      for (const x of [-1.5, 1.5]) for (const z of [-.6, .6]) { const p = malla(geo('cil', .07, .07, 2.8, 8), '#ff6fa6', x, 1.3, z * .55, C); p.rotation.x = -z * .45; }
      malla(geo('cil', .08, .08, 3.2, 10), '#3f6fd8', 0, 2.6, 0, C).rotation.z = Math.PI / 2;
      for (const x of [-.7, .7]) { const sw = grupo(C, x, 2.6, 0); for (const dx of [-.24, .24]) malla(geo('cil', .015, .015, 1.9, 4), '#9aa0ad', dx, -.95, 0, sw); malla(geo('caja', .58, .05, .3), x < 0 ? '#ffd34d' : '#7fd6a8', 0, -1.9, 0, sw); columpios.push(sw); }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; });
      bloquear(px - 2.1, pz - 3.9, px - .3, pz + 1.5, .2); bloquear(px + .9, pz - 1.3, px + 4.4, pz + .1, .1);
    }
    M.animar((t) => { columpios.forEach((sw, i) => { sw.rotation.x = Math.sin(t * 1.6 + i * 1.7) * .35; }); });
    const copos = M.nieve(700, 80, 20, V3(0, 0, 0));
    M.animar(() => { const t = M.cam.target; copos.position.set(t.x, 0, t.z); });

    /* ================= LA CASA ================= */
    const mFachada = fachada;   // troncos (el material se ajusta al tamaño de cada pared)
    const pisosCasa = [], paredesCasa = [];
    const PUERTAS = [];
    function muro(x1, z1, x2, z2, huecos = [], mDentro = mat('#f6ead8'), mFuera = null, ext = 1) {
      const horiz = z1 === z2, L = horiz ? x2 - x1 : z2 - z1, e = .3, seg = [];
      let c = 0;
      for (const h of [...huecos].sort((a, b) => a.a - b.a)) { if (h.a > c) seg.push([c, h.a, 0, ALTO]); if (h.tipo === 'ventana') { seg.push([h.a, h.b, 0, h.y1 || 1.2]); seg.push([h.a, h.b, h.y2 || 3, ALTO]); } else seg.push([h.a, h.b, 3, ALTO]); c = h.b; }
      if (c < L) seg.push([c, L, 0, ALTO]);
      for (const [a, b, y1, y2] of seg) {
        const largo = b - a, alto = y2 - y1, m = (a + b) / 2;
        let mats = mDentro;
        if (mFuera) { mats = [mDentro, mDentro, mat('#6e4426'), mDentro, mDentro, mDentro]; mats[horiz ? (ext > 0 ? 4 : 5) : (ext > 0 ? 0 : 1)] = typeof mFuera === 'function' ? mFuera(largo, alto) : mFuera; }
        const w = new THREE.Mesh(geo('caja', horiz ? largo : e, alto, horiz ? e : largo), mats); w.position.set(horiz ? x1 + m : x1, y1 + alto / 2, horiz ? z1 : z1 + m); w.castShadow = true; w.receiveShadow = true; S.add(w); muros.push(w);
        if (y1 === 0) { if (horiz) bloquear(x1 + a, z1, x1 + b, z1, .3); else bloquear(x1, z1 + a, x1, z1 + b, .3); }
        paredesCasa.push(w);
        if (y1 === 0 && alto > 1) malla(geo('caja', horiz ? largo : e + .06, .22, horiz ? e + .06 : largo), '#5e3a1e', w.position.x, .11, w.position.z, S);
      }
      for (const h of huecos) {
        const m = (h.a + h.b) / 2, ancho = h.b - h.a;
        const marco = new THREE.Group(); marco.position.set(horiz ? x1 + m : x1, 0, horiz ? z1 : z1 + m); marco.rotation.y = horiz ? 0 : Math.PI / 2; S.add(marco);
        const mb = mat('#6b4226');
        if (h.tipo === 'ventana') {
          const y1 = h.y1 || 1.2, y2 = h.y2 || 3, a2 = y2 - y1;
          const vidrio = new THREE.Mesh(geo('plano', ancho, a2), new THREE.MeshPhongMaterial({ color: 0xcfe6ff, transparent: true, opacity: .22, shininess: 120, side: THREE.DoubleSide, depthWrite: false })); vidrio.position.y = y1 + a2 / 2; marco.add(vidrio); muros.push(vidrio);
          for (const [w2, h2, x, y] of [[ancho + .2, .12, 0, y1], [ancho + .2, .12, 0, y2], [.12, a2, -ancho / 2, y1 + a2 / 2], [.12, a2, ancho / 2, y1 + a2 / 2], [.07, a2, 0, y1 + a2 / 2]]) malla(geo('caja', w2, h2, .36), mb, x, y, 0, marco);
          malla(geo('caja', ancho + .4, .1, .5), mb, 0, y1 - .02, 0, marco);
          if (h.cortina) for (const sx of [-1, 1]) malla(geo('caja', ancho * .2, a2 + .5, .06), h.cortina, sx * (ancho / 2 - ancho * .08), y1 + a2 / 2 + .1, h.lado || .25, marco);
        } else {
          for (const [w2, h2, x, y] of [[ancho + .3, .16, 0, 3], [.16, 3, -ancho / 2, 1.5], [.16, 3, ancho / 2, 1.5]]) malla(geo('caja', w2, h2, .4), mb, x, y, 0, marco);
          const tapa = new THREE.Mesh(geo('plano', ancho, 3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); tapa.position.y = 1.5; tapa.visible = false; marco.add(tapa); muros.push(tapa);
          if (h.hoja) { const hoja = grupo(marco, -ancho / 2 + .08, 0, 0); hoja.rotation.y = 0; malla(geo('caja', ancho - .16, 2.9, .1), h.color || '#a8693f', (ancho - .16) / 2, 1.45, 0, hoja); for (const zz of [.1, -.1]) malla(geo('esf', .07, 8, 6), '#ffd34d', ancho - .35, 1.4, zz, hoja);
            PUERTAS.push({ hoja, ang: h.hoja, x: marco.position.x, z: marco.position.z, horiz, ancho, k: 0, obj: 0, tLibre: 0 }); }
        }
      }
    }
    const crema = new THREE.MeshLambertMaterial({ map: tMadera('#e8cfa2', '#dfc392', [3, 2]) });   // por dentro, tablones de pino
    const rosa = new THREE.MeshLambertMaterial({ map: tPapel('#ffe3ec', '#ffd0df', [4, 2], 'puntos') });
    const azulado = new THREE.MeshLambertMaterial({ map: tPapel('#e6f1ff', '#d6e7fb', [5, 2], 'rayas') });
    const banoM = new THREE.MeshLambertMaterial({ map: tAzulejo('#e8f6f8', '#cfe6ea', [6, 2]) });
    const luzDia = () => { const h = reloj().hora; return h < 6.5 || h > 20.5 ? 0 : h < 8 ? (h - 6.5) / 1.5 : h > 18.5 ? (20.5 - h) / 2 : 1; };
    const CUARTOS_EXTRA = [];
    const banoV = new THREE.MeshLambertMaterial({ map: tAzulejo('#eaf4ee', '#cfe2d6', [5, 3]) });
    const lavM = new THREE.MeshLambertMaterial({ map: tAzulejo('#eef3fb', '#d3ddee', [6, 3]) });
    const cineM = new THREE.MeshLambertMaterial({ map: tPapel('#2a1f3a', '#33264a', [6, 3], 'rayas') });
    const banoG = new THREE.MeshLambertMaterial({ map: tAzulejo('#f4efe6', '#ddd3c2', [6, 3]) });
    /* ---------- El panda comiendo bambú en su claro del bosque ---------- */
    const panda = new THREE.Group(), pandaP = {};
    { const B = '#ffffff', N = '#1d1d22';
      const pasto = new THREE.Mesh(geo('circ', 5.5, 28), mat('#e9f2ea')); pasto.rotation.x = -Math.PI / 2; pasto.position.set(PANDA[0], .025, PANDA[1]); S.add(pasto);
      const cuerpo = malla(geo('esf', .75, 20, 16), B, 0, .78, 0, panda); cuerpo.scale.set(1, 1.05, .9);
      const panza = malla(geo('esf', .5, 16, 12), '#f4f4f0', 0, .72, .38, panda); panza.scale.set(1, 1.1, .5);
      malla(geo('cil', .78, .78, .42, 20), N, 0, 1.15, 0, panda).scale.set(1, 1, .9);   // banda negra de los hombros
      for (const sx of [-1, 1]) { const pi = malla(geo('esf', .3, 12, 10), N, sx * .42, .3, .45, panda); pi.scale.set(1, .8, 1.4); malla(geo('esf', .12, 8, 6), '#3a3a42', sx * .42, .3, .82, panda).scale.set(1, 1, .4); }
      const cab = grupo(panda, 0, 1.62, .1); pandaP.cab = cab;
      const ca = malla(geo('esf', .55, 20, 16), B, 0, 0, 0, cab); ca.scale.set(1.08, .95, .95);
      for (const sx of [-1, 1]) { malla(geo('esf', .19, 12, 10), N, sx * .42, .42, -.05, cab); const ojo = malla(geo('esf', .15, 12, 10), N, sx * .2, .06, .44, cab); ojo.scale.set(1, 1.35, .5); ojo.rotation.z = sx * -.5; malla(geo('esf', .045, 8, 6), '#ffffff', sx * .19, .1, .52, cab); malla(geo('esf', .07, 8, 6), '#ffb3c7', sx * .33, -.12, .43, cab).scale.set(1, .7, .4); }
      const hocico = malla(geo('esf', .2, 12, 10), '#f4f4f0', 0, -.14, .46, cab); hocico.scale.set(1.1, .8, .8); malla(geo('esf', .07, 8, 6), N, 0, -.06, .62, cab).scale.set(1.3, .8, .8);
      // brazos (el derecho sostiene el bambú)
      for (const sx of [-1, 1]) { const br = grupo(panda, sx * .7, 1.22, .38); const m = malla(geo('cil', .17, .15, .62, 10), N, 0, -.28, 0, br); malla(geo('esf', .17, 10, 8), N, 0, -.58, 0, br); pandaP[sx < 0 ? 'brI' : 'brD'] = br; }
      const bam = grupo(pandaP.brD, 0, -.62, .08); pandaP.bam = bam;
      for (let k = 0; k < 4; k++) { malla(geo('cil', .06, .065, .3, 8), '#7cbf3a', 0, .15 + k * .3, 0, bam); malla(geo('toro', .05, .012, 6, 10), '#5e9a2a', 0, .3 + k * .3, 0, bam).rotation.x = Math.PI / 2; }
      for (let k = 0; k < 3; k++) { const h = malla(geo('esf', .12, 8, 6), '#6fcf4a', .1 * (k - 1), 1.25 + k * .05, .05, bam); h.scale.set(.4, 1.4, .15); h.rotation.z = (k - 1) * .6; }
      panda.position.set(PANDA[0], 0, PANDA[1]); panda.rotation.y = Math.PI / 2; panda.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(panda);
      bloquear(PANDA[0] - .9, PANDA[1] - .9, PANDA[0] + .9, PANDA[1] + .9, .2);
      // bosquecito de bambú alrededor
      for (let k = 0; k < 16; k++) { const a = k * 2.4 + .3, r = 2.6 + (k % 3) * .7; if (Math.cos(a) > .55) continue; const x = PANDA[0] + Math.cos(a) * r, z = PANDA[1] + Math.sin(a) * r, alto = 2.4 + (k % 4) * .5, ta = new THREE.Group();
        for (let j = 0; j < 6; j++) { malla(geo('cil', .07, .08, alto / 6, 8), j % 2 ? '#7cbf3a' : '#86c944', 0, alto / 12 + j * alto / 6, 0, ta); malla(geo('toro', .08, .015, 6, 10), '#5e9a2a', 0, (j + 1) * alto / 6, 0, ta).rotation.x = Math.PI / 2; }
        for (let j = 0; j < 4; j++) { const h = malla(geo('esf', .2, 8, 6), '#6fcf4a', Math.cos(j * 1.6) * .25, alto * .6 + j * .3, Math.sin(j * 1.6) * .25, ta); h.scale.set(.35, .2, 1.5); h.rotation.y = j * 1.6; }
        ta.position.set(x, 0, z); ta.rotation.z = (k % 3 - 1) * .05; S.add(ta); bloquear(x - .12, z - .12, x + .12, z + .12, .15); }
      const letrero = new THREE.Group(); malla(geo('caja', .12, 1.2, .12), '#7a4a24', 0, .6, 0, letrero); const tP = texCanvas(256, 128, (c) => { c.fillStyle = '#fff6e8'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#1d1d22'; c.font = '900 40px sans-serif'; c.textAlign = 'center'; c.fillText('🐼 Pandita', 128, 58); c.font = '700 26px sans-serif'; c.fillText('comiendo bambú 🎋', 128, 100); });
      const tl = new THREE.Mesh(geo('caja', 1.2, .6, .06), [mat('#7a4a24'), mat('#7a4a24'), mat('#7a4a24'), mat('#7a4a24'), new THREE.MeshLambertMaterial({ map: tP }), mat('#7a4a24')]); tl.position.y = 1.35; letrero.add(tl); letrero.position.set(PANDA[0] + 3.2, 0, PANDA[1] + 1.8); letrero.rotation.y = Math.PI / 2; S.add(letrero); }
    let pandaSaluda = 0;
    M.animar((t) => {   // come bambú: lo lleva a la boca, mastica y se balancea
      const c = (t * .35) % 1, f = c < .3 ? Math.sin(c / .3 * Math.PI / 2) : c < .6 ? 1 : c < .8 ? 1 - (c - .6) / .2 : 0;
      if (pandaSaluda > t) { pandaP.brI.rotation.set(-2.6 + Math.sin(t * 9) * .3, 0, -.3); pandaP.cab.rotation.set(0, Math.sin(t * 3) * .2, Math.sin(t * 6) * .08); }
      else { pandaP.brI.rotation.set(-.6, 0, .1); pandaP.cab.rotation.set(f * .18 + (c > .3 && c < .6 ? Math.abs(Math.sin(t * 14)) * .06 : 0), Math.sin(t * .4) * .1, 0); }
      pandaP.brD.rotation.set(-.7 - f * 1.1, 0, -.15 - f * .55); panda.children[0].rotation.z = Math.sin(t * .8) * .03; });
    function saludarPanda() { pandaSaluda = M.reloj + 2.5; M.sonar('pop'); M.particulas('💞', panda.position.clone().setY(2.6), 10, .5); subtitulo('Pandita 🐼', '🎋 ñam ñam… ¡hola!', 2400); }
    /* ---------- Pajaritos: parvadas volando y pajaritos brincando que se espantan si te acercas ---------- */
    const pajaro = (col, pecho) => { const g = new THREE.Group(); const c = malla(geo('esf', .16, 10, 8), col, 0, 0, 0, g); c.scale.set(.85, .85, 1.25); malla(geo('esf', .1, 10, 8), pecho, 0, -.03, .1, g); const h = malla(geo('esf', .11, 10, 8), col, 0, .1, .16, g); malla(geo('cono', .035, .09, 6), '#ffb13d', 0, .09, .3, g).rotation.x = Math.PI / 2;
      for (const sx of [-1, 1]) malla(geo('esf', .025, 6, 5), '#111111', sx * .06, .13, .24, g); const cola = malla(geo('caja', .1, .02, .16), col, 0, .03, -.22, g); cola.rotation.x = -.3;
      const al = []; for (const sx of [-1, 1]) { const a = new THREE.Group(); a.position.set(sx * .1, .04, 0); const w = malla(geo('caja', .26, .02, .14), col, sx * .13, 0, 0, a); g.add(a); al.push(a); } g.userData.alas = al; return g; };
    const COLP = [['#e0263d', '#ff8a8a'], ['#3f6fd8', '#ffb36b'], ['#8a5a32', '#f2d8b0'], ['#ffd34d', '#fff3b0'], ['#2f8a55', '#d8f2c0']];
    const parvadas = [[0, 6, 15, 10], [120, 30, 14, 16], [-30, -14, 12, 13], [60, 60, 17, 20]].map(([cx, cz, y, r], k) => { const aves = []; for (let i = 0; i < 6; i++) { const [c1, c2] = COLP[(i + k) % COLP.length], b = pajaro(c1, c2); b.scale.setScalar(1.6); S.add(b); aves.push(b); } return { cx, cz, y, r, aves, k }; });
    const avesSuelo = [[-4, 12.5], [-1.5, 13.2], [3, 12.8], [12, 16], [20, 14], [-12, 9.5], [96, CALLE_Z + 4.8], [140, CALLE_Z + 4.6], [175, CALLE_Z + 4.9], [-22, 10.5], [-23.5, 5.6]].map(([x, z], i) => { const [c1, c2] = COLP[i % COLP.length], b = pajaro(c1, c2); b.position.set(x, 0, z); S.add(b); return { b, x, z, i, vuela: 0, vx: 0, vz: 0 }; });
    M.animar((t, dt) => {
      for (const p of parvadas) p.aves.forEach((b, i) => { const a = t * (.18 + p.k * .02) + i * .35, w = Math.sin(t * 14 + i) * .7; b.position.set(p.cx + Math.cos(a) * (p.r + (i % 3) * 1.2), p.y + Math.sin(t * .7 + i) * .8 + (i % 2) * .6, p.cz + Math.sin(a) * (p.r + (i % 3) * 1.2)); b.rotation.y = -a; b.userData.alas[0].rotation.z = w; b.userData.alas[1].rotation.z = -w; });
      const yp = yo.raiz.position;
      for (const p of avesSuelo) { const b = p.b, cerca = Math.hypot(yp.x - p.x, yp.z - p.z) < 3.2 || (el.raiz.visible && Math.hypot(el.raiz.position.x - p.x, el.raiz.position.z - p.z) < 3.2);
        if (cerca && !p.vuela) { p.vuela = t; const a = Math.atan2(p.x - yp.x, p.z - yp.z); p.vx = Math.sin(a) * 4; p.vz = Math.cos(a) * 4; }
        if (p.vuela) { const u = t - p.vuela; b.position.set(p.x + p.vx * u, Math.min(9, u * 3.5), p.z + p.vz * u); b.rotation.y = Math.atan2(p.vx, p.vz); const w = Math.sin(t * 22) * .8; b.userData.alas[0].rotation.z = w; b.userData.alas[1].rotation.z = -w; if (u > 9 && !cerca) { p.vuela = 0; b.position.set(p.x, 0, p.z); } continue; }
        const k = Math.floor(t * .8 + p.i), salto = (t * .8 + p.i) % 1, pica = Math.floor(t * 1.3 + p.i * 2) % 3 === 0;
        b.position.set(p.x + Math.sin(k * 1.7) * .3, salto < .25 ? Math.sin(salto * 4 * Math.PI) * .12 : 0, p.z + Math.cos(k * 1.3) * .3); b.rotation.set(pica ? .5 : 0, k * 1.9, 0); b.userData.alas[0].rotation.z = 0; b.userData.alas[1].rotation.z = 0; } });
    // Macetas con pinitos y luces a los lados de la puerta de cada tienda
    for (const x of [104, 134, 162, 190]) for (const sx of [-1, 1]) { const mt = new THREE.Group(); malla(geo('caja', .8, .6, .8), '#8a5a32', 0, .3, 0, mt); malla(geo('caja', .86, .08, .86), '#ffffff', 0, .62, 0, mt); for (let k = 0; k < 3; k++) malla(geo('cono', .45 - k * .1, .6, 10), '#2f8a55', 0, .95 + k * .35, 0, mt);
      const lz = MN.serieLuces(6, .8, .15); lz.position.set(0, 1.4, .4); mt.add(lz); M.animar(lz.userData.anim); mt.position.set(x + sx * 3.4, 0, CALLE_Z - 3.6); S.add(mt); bloquear(x + sx * 3.4 - .4, CALLE_Z - 4, x + sx * 3.4 + .4, CALLE_Z - 3.2, .1); }

    /* ---------- PLANTA BAJA: sala, cocina-comedor, baño de visitas, escalera y área de lavado ---------- */
    muro(CASA.x1, CASA.z1, CASA.x2, CASA.z1, [{ a: 1.6, b: 3.4, tipo: 'ventana', y1: 2, y2: 3 }, { a: 9.5, b: 11, tipo: 'ventana', y1: 2, y2: 3 }, { a: 17, b: 20, tipo: 'ventana', cortina: '#7fb2ec' }], crema, mFachada, -1);
    muro(CASA.x1, CASA.z2, CASA.x2, CASA.z2, [{ a: 1.2, b: 4, tipo: 'ventana', cortina: '#e0263d', lado: -.25 }, { a: 5, b: 7.2, tipo: 'puerta', hoja: -1.3, color: '#6b3f22' }, { a: 13, b: 16, tipo: 'ventana', cortina: '#ffd34d', lado: -.25 }, { a: 17.5, b: 20.5, tipo: 'ventana', lado: -.25 }], crema, mFachada, 1);
    // Pared de la sala que da al lago: con puerta para salir directo al camino del muelle
    muro(CASA.x1, CASA.z1, CASA.x1, CASA.z2, [{ a: 2.5, b: 4.5, tipo: 'ventana', y1: 2, y2: 3 }, { a: 7.9, b: 9.9, tipo: 'puerta', hoja: 1.25, color: '#6b3f22' }, { a: 10.9, b: 14.5, tipo: 'ventana', cortina: '#e0263d' }], crema, mFachada, -1);
    malla(geo('caja', 1.4, .18, 2.6), '#7a4a28', CASA.x1 - .75, .09, -.1, S);   // escaloncito de madera afuera de la puerta de atrás
    // Pared de la cocina y el lavado; del área de lavado se pasa a la cochera
    muro(CASA.x2, CASA.z1, CASA.x2, CASA.z2, [{ a: 2.4, b: 4.4, tipo: 'puerta', hoja: -1.2, color: '#a8763e' }, { a: 12, b: 15, tipo: 'ventana', lado: -.25 }], crema, mFachada, 1);
    muro(CASA.x1, -2, CASA.x2, -2, [{ a: 6.2, b: 9.2, tipo: 'puerta' }, { a: 18.4, b: 20.2, tipo: 'puerta', hoja: 1.2, color: '#a8763e' }], crema);
    muro(-6, CASA.z1, -6, -2, [{ a: 4.4, b: 6.2, tipo: 'puerta', hoja: -1.2, color: '#a8763e' }], banoV, crema, 1);
    muro(4, CASA.z1, 4, -2, [], crema, lavM, 1);
    muro(1, -2, 1, 1, [], crema); muro(1, 6, 1, CASA.z2, [], crema);
    malla(geo('caja', .3, .4, 5), crema, 1, ALTO - .2, 3.5, S);
    /* ---------- La casa más bonita por fuera: postigos, jardineras con nochebuenas, corona, faroles, piedra, foquitos y arbustos ---------- */
    {
      const VERDE = mat('#2f6b4f'), BLANCO = mat('#fbf7ef'), MAD = mat('#7a4a28'), NIEVE = mat('#ffffff');
      const ventanaLinda = (cx, cz, w, ry, y1 = 1.2, y2 = 3) => { const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; S.add(g); const h = y2 - y1, ym = (y1 + y2) / 2;
        for (const sx of [-1, 1]) { const pg = malla(geo('caja', .5, h + .1, .06), VERDE, sx * (w / 2 + .3), ym, .02, g); for (let k = 0; k < 4; k++) malla(geo('caja', .42, .03, .02), BLANCO, sx * (w / 2 + .3), y1 + .2 + k * (h - .3) / 3, .06, g); }
        malla(geo('caja', w + .2, .1, .12), BLANCO, 0, y2 + .06, .05, g); malla(geo('caja', w + .3, .08, .28), BLANCO, 0, y1 - .02, .12, g);
        malla(geo('caja', w, .32, .36), MAD, 0, y1 - .26, .3, g); malla(geo('caja', w - .08, .05, .3), '#4a2e1a', 0, y1 - .08, .3, g);
        const n = Math.max(3, Math.round(w / .45)); for (let k = 0; k < n; k++) { const x = -w / 2 + .25 + k * (w - .5) / (n - 1);
          for (let j = 0; j < 5; j++) { const pt = malla(geo('esf', .07, 6, 4), k % 3 === 1 ? '#ffffff' : '#e0263d', x + Math.cos(j * 1.26) * .08, y1 + .02, .3 + Math.sin(j * 1.26) * .08, g); pt.scale.y = .45; }
          malla(geo('esf', .04, 6, 4), '#f2c94c', x, y1 + .05, .3, g); malla(geo('esf', .1, 6, 4), '#3f8a4a', x + .1, y1 - .04, .38, g); }
        malla(geo('caja', w + .05, .05, .38), NIEVE, 0, y1 - .09 + .2 * 0, .3, g).visible = false; };
      // Fachada (z = 9, hacia +z)
      ventanaLinda(-8.4, CASA.z2 + .15, 2.8, 0); ventanaLinda(3.5, CASA.z2 + .15, 3, 0); ventanaLinda(8, CASA.z2 + .15, 3, 0);
      // Lado del lago (x = -11, hacia -x), cocina (x = 11, hacia +x) y atrás
      ventanaLinda(CASA.x1 - .15, 3.7, 3.6, -Math.PI / 2); ventanaLinda(CASA.x2 + .15, 4.5, 3, Math.PI / 2); ventanaLinda(7.5, CASA.z1 - .15, 3, Math.PI);
      // Corona en la puerta principal (pegada a la puerta) y faroles a los lados
      { const c = new THREE.Group(); c.position.set(-4.9, 2.35, CASA.z2 + .09); S.add(c); const ar = malla(geo('toro', .32, .11, 10, 24), '#2f7a4a', 0, 0, 0, c); ar.scale.z = .45;
        for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; malla(geo('esf', .05, 6, 4), k % 2 ? '#e0263d' : '#f2c94c', Math.cos(a) * .32, Math.sin(a) * .32, .1, c); }
        malla(geo('caja', .28, .1, .05), '#e0263d', 0, -.34, .1, c); for (const sx of [-1, 1]) { const l = malla(geo('caja', .07, .28, .04), '#e0263d', sx * .08, -.5, .1, c); l.rotation.z = sx * .3; }
        const dP = PUERTAS.filter(d => Math.abs(d.z - CASA.z2) < .5).sort((a, b) => Math.abs(a.x + 4.9) - Math.abs(b.x + 4.9))[0]; if (dP) { S.updateMatrixWorld(true); dP.hoja.attach(c); } }   // la corona va pegada a la puerta (se abre con ella)
      for (const x of [-6.35, -3.45]) { const f = new THREE.Group(); f.position.set(x, 2.25, CASA.z2 + .3); S.add(f); malla(geo('caja', .06, .06, .3), '#2b2b33', 0, .15, -.12, f);
        malla(geo('caja', .26, .36, .26), mat('#ffe7a8', { brillo: 60 }), 0, 0, 0, f); malla(geo('cono', .22, .18, 4), '#2b2b33', 0, .27, 0, f).rotation.y = Math.PI / 4; malla(geo('caja', .3, .04, .3), '#2b2b33', 0, -.19, 0, f);
        const l = new THREE.PointLight(0xffd99a, .5, 5); l.position.set(0, 0, .3); f.add(l); }
      // Zócalo de piedra alrededor de la casa
      { const tP = texCanvas(256, 64, (c) => { c.fillStyle = '#8f8a83'; c.fillRect(0, 0, 256, 64); for (let y = 0; y < 64; y += 21) for (let x = (y / 21) % 2 ? -20 : 0; x < 256; x += 42) { c.fillStyle = ['#a7a29a', '#9b958d', '#b3aea6', '#8a857e'][(x + y) % 4 === 0 ? 0 : ((x * 7 + y) >> 3) % 4]; c.beginPath(); c.roundRect ? c.roundRect(x + 2, y + 2, 38, 17, 6) : c.rect(x + 2, y + 2, 38, 17); c.fill(); } });
        tP.wrapS = THREE.RepeatWrapping; const mP = (L) => { const t = tP.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(L / 2, 1); return new THREE.MeshLambertMaterial({ map: t }); };
        malla(geo('caja', 22.4, .5, .12), mP(22.4), 0, .25, CASA.z1 - .2, S); for (const x of [CASA.x1 - .2, CASA.x2 + .2]) {   // con hueco en las puertas de los lados (cochera y lago) para que no se vea un escalón
          const dL = PUERTAS.find(d => Math.abs(d.x - (x < 0 ? CASA.x1 : CASA.x2)) < .5), z0 = CASA.z1 - .2, z3 = CASA.z2 + .2;
          const tramos = dL ? [[z0, dL.z - dL.ancho / 2 - .1], [dL.z + dL.ancho / 2 + .1, z3]] : [[z0, z3]];
          for (const [za, zb] of tramos) malla(geo('caja', .12, .5, zb - za), mP(zb - za), x, .25, (za + zb) / 2, S); }
        malla(geo('caja', 5.8, .5, .12), mP(5.8), -8.1 + 6.7, .25, CASA.z2 + .2, S); malla(geo('caja', 10.2, .5, .12), mP(10.2), 5.9, .25, CASA.z2 + .2, S); }
      // Foquitos de colores en la orilla del techo de la fachada (parpadean suavecito)
      { const cols = [0xff4d6d, 0x4dd4ff, 0xffd34d, 0x6dff8a, 0xff8ae0], focos = [];
        for (let k = 0; k <= 44; k++) { const x = CASA.x1 + k * .5, y = ALTO + .5 - Math.sin(k * Math.PI / 4) ** 2 * .12; const f = malla(geo('esf', .07, 8, 6), new THREE.MeshBasicMaterial({ color: cols[k % 5] }), x, y, CASA.z2 + .38, S, false); focos.push(f); }
        M.animar((t) => { focos.forEach((f, i) => { f.visible = Math.sin(t * 2.2 + i * .9) > -.65; }); }); }
      // Arbustos con nieve junto a la casa
      for (const [x, z, r] of [[-10.3, CASA.z2 + .9, .55], [-0.8, CASA.z2 + .8, .5], [1.6, CASA.z2 + .85, .6], [10.3, CASA.z2 + .85, .55], [CASA.x2 + .85, -7.6, .55], [CASA.x1 - .85, -7.8, .5]]) {
        const b = malla(geo('esf', r, 12, 9), '#2f6b3a', x, r * .7, z, S); b.scale.y = .8; const n = malla(geo('esf', r * .82, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2.4), NIEVE, x, r * .95, z, S); n.scale.y = .55;
        for (let k = 0; k < 4; k++) malla(geo('esf', .06, 6, 4), '#e0263d', x + Math.cos(k * 1.7) * r * .8, r * .6, z + Math.sin(k * 1.7) * r * .8, S); }
    }
    const piso = (x1, z1, x2, z2, tex) => { const p = new THREE.Mesh(geo('plano', x2 - x1, z2 - z1), new THREE.MeshLambertMaterial({ map: tex })); p.rotation.x = -Math.PI / 2; p.position.set((x1 + x2) / 2, .03, (z1 + z2) / 2); p.receiveShadow = true; S.add(p); pisos.push(p); pisosCasa.push(p); return p; };
    piso(-11, -2, 1, 9, tMadera('#c99566', '#bd8a5c', [3, 3])); piso(1, -2, 11, 9, tAzulejo('#f4ead8', '#e2d4bc', [6, 7]));
    piso(-11, -9, -6, -2, tAzulejo('#ffffff', '#d6e6dc', [4, 5])); piso(-6, -9, 4, -2, tMadera('#b98557', '#ad7a4e', [3, 2])); piso(4, -9, 11, -2, tAzulejo('#e9eef6', '#cfd8e6', [5, 5]));
    const tapiz = (x, z, w, ry, m) => { const p = new THREE.Mesh(geo('plano', w, ALTO - .25), m); p.position.set(x, (ALTO - .25) / 2 + .22, z); p.rotation.y = ry; S.add(p); paredesCasa.push(p); };
    tapiz(4.2, -1.84, 6.2, 0, mat('#e4f0e2')); tapiz(10.1, -1.84, 1.6, 0, mat('#e4f0e2'));
    // Zoclo de azulejo en el baño de visitas y en el lavado (media pared)
    const zoclo = (x, z, w, ry, m) => { const p = new THREE.Mesh(geo('plano', w, 1.3), m); p.position.set(x, .87, z); p.rotation.y = ry; S.add(p); };
    zoclo(-8.5, -8.83, 4.7, 0, banoV); zoclo(-10.83, -5.5, 6.7, Math.PI / 2, banoV); zoclo(7.5, -8.83, 6.7, 0, lavM);
    const techo = new THREE.Mesh(geo('plano', 22, 18), new THREE.MeshLambertMaterial({ map: tMadera('#d9b98a', '#cfae7e', [4, 3]) })); techo.rotation.x = Math.PI / 2; techo.position.y = ALTO; S.add(techo);
    for (const z of [-5.5, -2, 2.5, 6.5]) malla(geo('caja', 22, .26, .3), '#6e4426', 0, ALTO - .13, z, S, false);
    const lucesCasa = [];
    const focoCasa = (x, z, c, alto = ALTO, int = .55) => { const l = new THREE.PointLight(c, int, 14, 1.4); l.position.set(x, alto - .5, z); S.add(l); lucesCasa.push(l); malla(geo('cil', .45, .3, .25, 16), new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), x, alto - .14, z, S, false); return l; };
    for (const [x, z, c] of [[-5.5, 3.5, 0xffe2b8], [6, 3.5, 0xfff0d8], [-8.5, -5.5, 0xffffff], [-1, -4.5, 0xffe2b8], [7.5, -5.5, 0xfff0d8]]) focoCasa(x, z, c);

    // La escalera de madera (sube hacia la derecha, pegada a la pared de atrás)
    const ESC = { x0: -3.6, x1: 3, z: -7.7, ancho: 1.8, n: 12 };
    { const g = new THREE.Group(), run = (ESC.x1 - ESC.x0) / ESC.n, mE = new THREE.MeshLambertMaterial({ map: tMadera('#a8703c', '#9a6535', [1, 1]) });
      for (let k = 0; k < ESC.n; k++) { const h = (k + 1) * ALTO / ESC.n; malla(geo('caja', run, h, ESC.ancho), mE, ESC.x0 + (k + .5) * run, h / 2, ESC.z, g); malla(geo('caja', run + .04, .05, ESC.ancho + .04), '#6e4426', ESC.x0 + (k + .5) * run, h, ESC.z, g); }
      const zr = ESC.z + ESC.ancho / 2 - .06;
      for (let k = 0; k <= ESC.n; k += 2) { const x = ESC.x0 + k * run, h = k * ALTO / ESC.n; malla(geo('caja', .07, .95, .07), '#5e3a1e', x, h + .5, zr, g); }
      barra(g, [ESC.x0, 1, zr], [ESC.x1, ALTO + 1, zr], .1, mat('#6e4426'));
      malla(geo('caja', .12, 1.1, .12), '#5e3a1e', ESC.x0 - .05, .55, zr, g);
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(g);
      bloquear(ESC.x0, ESC.z - ESC.ancho / 2, ESC.x1, ESC.z + ESC.ancho / 2, .2); }
    const ESC_ABAJO = [ESC.x0 - .9, ESC.z];

    /* ---------- La casa por fuera: segundo piso, techo y chimenea ---------- */
    const A2 = ALTO * 2;
    { const e = .3;
      const lado = (x, z, largo, ry) => { const w = new THREE.Mesh(geo('caja', largo, ALTO, e), [mat('#6e4426'), mat('#6e4426'), mat('#6e4426'), mat('#6e4426'), fachada(largo, ALTO), crema]); w.position.set(x, ALTO + ALTO / 2, z); w.rotation.y = ry; w.castShadow = true; w.receiveShadow = true; S.add(w); muros.push(w); };
      lado(0, CASA.z2, 22, 0); lado(0, CASA.z1, 22, Math.PI); lado(CASA.x2, 0, 18, Math.PI / 2); lado(CASA.x1, 0, 18, -Math.PI / 2);
      // Ventanas del segundo piso, con luz calientita adentro
      const vidrioN = new THREE.MeshBasicMaterial({ color: 0xffe2a8 }), vidrioD = new THREE.MeshPhongMaterial({ color: 0xcfe6ff, shininess: 120 });
      const vent2 = [];
      const ventana2 = (x, z, ry, w, h = 1.8, cort) => { const g = grupo(S, x, ALTO + 2.1, z); g.rotation.y = ry; const v = malla(geo('plano', w, h), vidrioD, 0, 0, e / 2 + .02, g, false); vent2.push(v); for (const [w2, h2, px, py] of [[w + .24, .14, 0, -h / 2], [w + .24, .14, 0, h / 2], [.14, h, -w / 2, 0], [.14, h, w / 2, 0], [.08, h, 0, 0]]) malla(geo('caja', w2, h2, .12), '#5e3a1e', px, py, e / 2 + .05, g); malla(geo('caja', w + .5, .1, .4), '#5e3a1e', 0, -h / 2 - .08, e / 2 + .15, g); malla(geo('caja', w + .5, .08, .4), '#f4f8ff', 0, -h / 2 - .01, e / 2 + .15, g); if (cort) for (const s of [-1, 1]) malla(geo('caja', w * .22, h, .04), cort, s * (w / 2 - w * .11), 0, e / 2 + .01, g); };
      ventana2(-6.5, CASA.z2, 0, 3); ventana2(2, CASA.z2, 0, 3, 1.8, '#e0263d'); ventana2(8, CASA.z2, 0, 2.2);
      ventana2(-6.5, CASA.z1, Math.PI, 3, 1.8, '#ff8fb8'); ventana2(.5, CASA.z1, Math.PI, 1.4, 1);
      ventana2(CASA.x1, -4.5, -Math.PI / 2, 3, 1.8, '#ff8fb8'); ventana2(CASA.x1, 5.5, -Math.PI / 2, 3);
      ventana2(CASA.x2, 6.2, Math.PI / 2, 2.4);
      M.animar(() => { const n = luzDia() < .55; const m = n ? vidrioN : vidrioD; if (vent2[0].material !== m) vent2.forEach(v => { v.material = m; }); });
      // Balconcito de madera en la recámara principal
      const b = grupo(S, 2, ALTO, CASA.z2 + .9); malla(geo('caja', 4.2, .16, 1.6), '#8a5a32', 0, 0, 0, b); for (let i = 0; i <= 10; i++) malla(geo('caja', .07, .9, .07), '#6e4426', -2.05 + i * .41, .5, .76, b); malla(geo('caja', 4.3, .1, .12), '#6e4426', 0, .98, .76, b); for (const s of [-1, 1]) { malla(geo('caja', .07, .9, 1.5), '#6e4426', s * 2.08, .5, 0, b).scale.x = 1; barra(b, [s * 1.9, -.05, .7], [s * 1.9, -1.2, .05], .1, mat('#6e4426')); }
      const lb = MN.serieLuces(10, 4.1, .3); lb.position.set(0, .95, .78); b.add(lb); M.animar(lb.userData.anim);
      // Franja de troncos entre los dos pisos
      for (const [x, z, l, ry] of [[0, CASA.z2 + .18, 22.6, 0], [0, CASA.z1 - .18, 22.6, 0], [CASA.x1 - .18, 0, 18.6, Math.PI / 2], [CASA.x2 + .18, 0, 18.6, Math.PI / 2]]) { const t = malla(geo('cil', .2, .2, l, 10), '#7a4a28', x, ALTO, z, S); t.rotation.set(0, ry, Math.PI / 2); }
    }
    const mt = new THREE.MeshLambertMaterial({ map: tTejas }), pend = Math.atan2(3.2, 9.8);
    for (const s of [-1, 1]) { const t = malla(geo('caja', 23.6, .3, 10.7), mt, 0, A2 + 1.6, s * 4.7, S); t.rotation.x = s * pend; t.castShadow = true; const n = malla(geo('caja', 23.7, .12, 10.4), '#ffffff', 0, A2 + 1.78, s * 4.6, S); n.rotation.x = s * pend; }
    for (const x of [CASA.x1 - .15, CASA.x2 + .15]) { const sh = new THREE.Shape(); sh.moveTo(-9.15, 0); sh.lineTo(9.15, 0); sh.lineTo(0, 3.1); sh.closePath(); const tF = tTroncos.clone(); tF.needsUpdate = true; tF.wrapS = tF.wrapT = THREE.RepeatWrapping; tF.repeat.set(1 / 3, 1 / 1.9); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }), new THREE.MeshLambertMaterial({ map: tF })); f.rotation.y = Math.PI / 2; f.position.set(x - .15, A2, 0); S.add(f); }
    { const mp = new THREE.MeshLambertMaterial({ map: tPiedra }); malla(geo('caja', 1.5, 3.4, 1.5), mp, -8.4, A2 + 2.4, -3.5, S); malla(geo('caja', 1.7, .2, 1.7), '#5f5a54', -8.4, A2 + 4.15, -3.5, S); malla(geo('caja', 1.75, .12, 1.75), '#f4f8ff', -8.4, A2 + 4.3, -3.5, S);
      const humo = []; for (let i = 0; i < 6; i++) { const h = malla(geo('esf', .35, 8, 6), mat('#e8ecf3', { op: .5 }), -8.4, A2 + 4.6, -3.5, S, false); humo.push(h); }
      M.animar((t) => humo.forEach((h, i) => { const k = (t * .25 + i / 6) % 1; h.position.set(-8.4 + k * 1.6, A2 + 4.6 + k * 4, -3.5 - k * .6); h.scale.setScalar(.6 + k * 1.8); h.material.opacity = .5 * (1 - k); })); }
    // Esquinas de troncos cruzados (como cabaña de verdad), en los dos pisos
    for (const [cx, cz] of [[CASA.x1, CASA.z1], [CASA.x1, CASA.z2], [CASA.x2, CASA.z1], [CASA.x2, CASA.z2]]) for (let k = 0; k < 16; k++) {
      const y = .24 + k * .475, sx = Math.sign(cx), sz = Math.sign(cz);
      const a = malla(geo('cil', .22, .22, .75, 10), k % 2 ? '#8a5530' : '#9a6235', cx + sx * .2, y, cz, S); a.rotation.z = Math.PI / 2;
      const b = malla(geo('cil', .22, .22, .75, 10), k % 2 ? '#9a6235' : '#8a5530', cx, y + .02, cz + sz * .2, S); b.rotation.x = Math.PI / 2;
    }
    // Porche de madera con techito en la entrada
    { const deck = new THREE.Mesh(geo('caja', 9, .12, 2.4), new THREE.MeshLambertMaterial({ map: tMadera('#9a6a3c', '#8c5f34', [1, 4]) })); deck.position.set(-4.9, .06, CASA.z2 + 1.2); deck.receiveShadow = true; S.add(deck);
      for (const x of [-9.1, -.7]) { malla(geo('cil', .13, .15, 3.1, 8), '#6e4426', x, 1.55, CASA.z2 + 2.25, S); bloquear(x - .15, CASA.z2 + 2.1, x + .15, CASA.z2 + 2.4, .12); }
      const tp = malla(geo('caja', 9.4, .14, 2.8), new THREE.MeshLambertMaterial({ map: tTejas }), -4.9, 3.25, CASA.z2 + 1.3, S); tp.rotation.x = .2;
      const tn = malla(geo('caja', 9.4, .08, 2.7), '#f4f8ff', -4.9, 3.34, CASA.z2 + 1.28, S); tn.rotation.x = .2;
      malla(geo('caja', 9.2, .16, .16), '#6e4426', -4.9, 3.05, CASA.z2 + 2.25, S);
      for (const x of [-8.6, -7.6, -1.2, -2.2]) malla(geo('caja', .08, .8, .08), '#6e4426', x, .62, CASA.z2 + 2.3, S);
      malla(geo('caja', 2, .08, .08), '#6e4426', -7.9, 1, CASA.z2 + 2.3, S); malla(geo('caja', 2, .08, .08), '#6e4426', -1.9, 1, CASA.z2 + 2.3, S);
      const mec = bancaRustica(); mec.scale.setScalar(.85); mec.position.set(-8, .12, CASA.z2 + .75); S.add(mec); bloquear(-8.8, CASA.z2 + .4, -7.2, CASA.z2 + 1.1, .1); BANCAS.push({ x: -8, z: CASA.z2 + .75, ry: 0, y: .12 }); }
    for (let k = 0; k < 4; k++) { const l = MN.serieLuces(14, 5.4, .35); l.position.set(-8.3 + k * 5.5, A2 + .05, CASA.z2 + .35); S.add(l); M.animar(l.userData.anim); }
    const corona = MN.corona(); corona.position.set(-4.9, 3.35, CASA.z2 + .45); corona.scale.setScalar(.55); S.add(corona);
    // Muebles
    const poner = (o, x, z, ry = 0, esc = 1, caja) => { o.position.set(x, o.position.y || 0, z); o.rotation.y = ry; o.scale.multiplyScalar(esc); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); S.add(o); if (caja) bloquear(x - caja[0] / 2, z - caja[1] / 2, x + caja[0] / 2, z + caja[1] / 2, .2); return o; };
    /* ---------- LA SALA: una sola, con la chimenea y la tele arriba de ella ---------- */
    { const al = crearObjeto('alfombra'); al.traverse(o => { if (o.isMesh) o.material = mat('#ece6dc'); }); poner(al, -8.6, 4, 0, 1.7); }
    // Sillones blancos elegantes (capitoneados, cojines dorados y patitas doradas); se puede sentar en ellos
    function sofaBlanco(largo) {
      const g = new THREE.Group(), tela = mat('#f7f3ec'), tela2 = mat('#ece5d8'), oro = mat('#c9a86a', { brillo: 90 });
      malla(geo('caja', largo, .3, .95), tela2, 0, .3, 0, g);
      const n = Math.round(largo / .85); for (let i = 0; i < n; i++) { const c = malla(geo('caja', largo / n - .05, .16, .8), tela, -largo / 2 + (i + .5) * largo / n, .53, .06, g); c.scale.y = 1; }
      const resp = malla(geo('caja', largo, .72, .22), tela, 0, .78, -.38, g); resp.rotation.x = -.1;
      for (let i = 0; i < n * 2; i++) for (const y of [.62, .9]) malla(geo('esf', .025, 6, 4), tela2, -largo / 2 + (i + .5) * largo / (n * 2), y, -.26, g, false);   // botones del capitoneado
      for (const sx of [-1, 1]) { const b = malla(geo('cil', .17, .17, .92, 14), tela, sx * (largo / 2 + .02), .6, 0, g); b.rotation.x = Math.PI / 2; malla(geo('caja', .32, .4, .92), tela, sx * (largo / 2 + .02), .38, 0, g); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = malla(geo('cil', .035, .02, .18, 8), oro, sx * (largo / 2 - .08), .08, sz * .36, g); }
      malla(geo('caja', largo + .1, .04, .04), oro, 0, .17, .46, g);
      for (const [x, c] of [[-largo / 2 + .45, '#d9b878'], [largo / 2 - .45, '#e8d5b0']]) { const co = malla(geo('caja', .42, .4, .12), c, x, .78, -.2, g); co.rotation.x = -.25; co.rotation.z = x < 0 ? .12 : -.12; }
      return g;
    }
    poner(sofaBlanco(2.6), -8.6, 7.7, Math.PI, 1, [3, 1.2]); poner(sofaBlanco(2.4), -10.2, 4.4, Math.PI / 2, 1, [1.2, 2.8]);
    const ch = poner(MN.chimenea(), -8.6, -1.5, 0, 1.15, [2.8, .9]); M.animar(ch.userData.anim);
    { // Tele colgada en la pared, arriba de la chimenea
      const tv = new THREE.Group(); malla(geo('caja', 2.5, 1.42, .08), '#16161c', 0, 0, 0, tv);
      const pTV = document.createElement('canvas'); pTV.width = 256; pTV.height = 144; const xt = pTV.getContext('2d'); const gT = xt.createLinearGradient(0, 0, 256, 144); gT.addColorStop(0, '#1b1530'); gT.addColorStop(.5, '#3a2140'); gT.addColorStop(1, '#14223a'); xt.fillStyle = gT; xt.fillRect(0, 0, 256, 144);
      for (let i = 0; i < 40; i++) { xt.fillStyle = `rgba(255,${180 + (i * 7) % 60},${120 + (i * 13) % 100},${.15 + (i % 5) * .08})`; xt.fillRect((i * 37) % 256, 60 + Math.sin(i) * 12, 18 + (i % 4) * 10, 2); }
      malla(geo('plano', 2.4, 1.32), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pTV) }), 0, 0, .045, tv, false);
      tv.position.set(-8.6, 2.95, -.93); S.add(tv);
    }
    { // Dos sillones individuales a los lados de la chimenea (como en la foto)
      const sillon = () => { const g = new THREE.Group(), tela = mat('#f1e7d6'), mad = mat('#b48a5a');
        malla(geo('caja', 1, .22, .95), tela, 0, .55, 0, g); malla(geo('caja', 1.08, .1, 1), mad, 0, .42, 0, g);
        const r = malla(geo('caja', .98, .95, .16), tela, 0, 1.08, -.42, g); r.rotation.x = -.12; malla(geo('caja', 1.06, .08, .2), mad, 0, 1.58, -.48, g);
        for (const x of [-.5, .5]) { malla(geo('caja', .12, .32, .85), tela, x, .78, .02, g); malla(geo('caja', .14, .06, .88), mad, x, .96, .02, g); }
        for (const x of [-.45, .45]) for (const z of [-.4, .4]) malla(geo('cil', .04, .03, .42, 6), mad, x, .21, z, g);
        const coj = malla(geo('esf', .28, 10, 8), '#8f8a96', 0, .86, -.22, g); coj.scale.set(1.2, .8, .5);
        return g; };

    }
    { // Mesa de centro redonda de mármol
      const mm = new THREE.Group(), tM = texCanvas(128, 128, (x) => { x.fillStyle = '#f2f2f0'; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(150,150,160,.45)'; x.lineWidth = 1.2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, i * 16); x.bezierCurveTo(40, i * 16 + 20, 80, i * 16 - 18, 128, i * 16 + 8); x.stroke(); } });
      malla(geo('cil', .85, .85, .09, 32), new THREE.MeshLambertMaterial({ map: tM }), 0, .48, 0, mm); malla(geo('cil', .12, .3, .44, 16), '#c9ced8', 0, .22, 0, mm); malla(geo('cil', .4, .45, .04, 20), '#c9ced8', 0, .02, 0, mm);
      malla(geo('cil', .12, .09, .14, 12), '#ffffff', .25, .6, .1, mm); for (let i = 0; i < 5; i++) malla(geo('esf', .05, 6, 4), '#e0263d', .25 + Math.cos(i * 1.3) * .06, .7, .1 + Math.sin(i * 1.3) * .06, mm);
      for (let i = 0; i < 2; i++) malla(geo('caja', .4, .05, .3), ['#22264a', '#c9a86a'][i], -.25, .55 + i * .05, -.1, mm);
      poner(mm, -8.6, 3.6, 0, 1, [1.7, 1.7]);
    }
    { // Candil de cristales arriba de la mesa
      const cd = grupo(S, -8.6, ALTO - .25, 3.6); malla(geo('cil', .015, .015, .5, 4), '#c9ced8', 0, -.1, 0, cd); malla(geo('toro', .45, .03, 6, 24), '#e8e8ee', 0, -.38, 0, cd).rotation.x = Math.PI / 2;
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; malla(geo('esf', .06, 6, 4), new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 160, emissive: 0x332a10 }), Math.cos(a) * .45, -.5 - (i % 3) * .06, Math.sin(a) * .45, cd, false); }
      malla(geo('esf', .16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), 0, -.45, 0, cd, false);
    }
    /* (se quitaron las macetas de adentro de la casa) */
    for (const z of [1.7, 7.15]) cuadroPared(-10.62, 2.15, z, Math.PI / 2, .62);   // sobre el sillón, sin tapar la ventana
    for (const [x, z, c] of [[-10.35, 7.7, '#e0263d'], [-10.25, 8.55, '#3f6fd8'], [-6.2, -1.45, '#ffd34d']]) poner(MN.regalo(c, mat('#ffffff'), .55), x, z, x);
    poner(crearObjeto('lampara'), -10.3, 6.5, 0, 1, [.8, .8]);
    const calcetines = [];
    for (const [x, c] of [[-9.35, '#ff6fa6'], [-8.6, '#3f6fd8'], [-7.85, '#ffe08a']]) { const k = MN.calcetin(c); k.position.set(x, 2.05, -.95); k.scale.setScalar(.6); S.add(k); calcetines.push(k); }
    cuadroPared(-1.6, 2.05, 8.75, Math.PI, .9);
    { const mesaC = crearObjeto('mesa'); mesaC.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString() === 'ffb3cf') o.visible = false; });   // sin los banquitos rosas que traía (quedaban debajo de la mesa)
      mesaC.traverse(o => { if (o.isMesh && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === .03 && o.geometry.parameters.height === .5) o.visible = false; });
      poner(mesaC, 6, 4.2, 0, 1, [3, 1.6]); }
    // Comedor para 6: cuando nace una bebé su silla se cambia por una sillita alta, y al crecer vuelve a ser silla normal
    const SILLAS_C = [[4.3, 4.2, Math.PI / 2], [7.7, 4.2, -Math.PI / 2], [5.2, 2.55, 0], [6.8, 2.55, 0], [5.2, 5.85, Math.PI], [6.8, 5.85, Math.PI]].map(([x, z, r], i) => ({ i, x, z, r, sx: x + Math.sin(r) * .25, sz: z + Math.cos(r) * .25 }));
    const SILLA_NINA = { n1: 4, n2: 2, n3: 1 };
    // Edad en años de cada niña (1 año = 10 días del juego): <1 biberón con mamá · 1-3 en su sillita y le dan de comer en la boca · 4+ silla normal
    const anios = (id) => { const n = (st()[id] || {}).nace; if (n === undefined) return fam[id] && fam[id].tipo === 'nina' ? 1 : 0; return Math.max(0, (ahoraJ() - n) / (CICLO * 10)); };
    const sillaAltaM = () => { const g = new THREE.Group();   // sillita alta: más alta que la mesa, con su charola encima
      malla(geo('caja', .62, .1, .6), '#ffffff', 0, 1.22, 0, g); malla(geo('caja', .62, .08, .58), '#ffd1e6', 0, 1.3, 0, g);
      for (const a of [-.27, .27]) for (const b of [-.25, .25]) { const l = malla(geo('cil', .035, .045, 1.24, 6), '#ffffff', a * 1.15, .61, b * 1.15, g); l.rotation.z = a > 0 ? -.06 : .06; l.rotation.x = b > 0 ? .06 : -.06; }
      malla(geo('caja', .7, .04, .04), '#ffffff', 0, .35, .3, g); malla(geo('caja', .7, .04, .04), '#ffffff', 0, .35, -.3, g);
      malla(geo('caja', .62, .62, .07), '#ffd1e6', 0, 1.62, .3, g); malla(geo('caja', .05, .25, .5), '#ffffff', -.31, 1.45, 0, g); malla(geo('caja', .05, .25, .5), '#ffffff', .31, 1.45, 0, g);
      malla(geo('caja', .72, .05, .36), '#ffffff', 0, 1.55, -.42, g); malla(geo('caja', .64, .02, .28), '#ffe3ef', 0, 1.58, -.42, g); return g; };
    for (const c of SILLAS_C) { c.ax = c.x - Math.sin(c.r) * .3; c.az = c.z - Math.cos(c.r) * .3; c.normal = poner(MN.silla(), c.x, c.z, c.r, 1.1); c.alta = poner(sillaAltaM(), c.ax, c.az, c.r + Math.PI); c.alta.visible = false; }
    // La silla que queda a la derecha de cada lugar (quien se sienta ahí le da de comer a la bebé)
    for (const c of SILLAS_C) { const tx = c.x - Math.cos(c.r) * 1.6, tz = c.z + Math.sin(c.r) * 1.6; c.der = SILLAS_C.filter(o => o !== c).sort((a, b) => Math.hypot(a.x - tx, a.z - tz) - Math.hypot(b.x - tx, b.z - tz))[0]; }
    const cocina = new THREE.Group();
    // Mueble y cubierta con el hueco del fregadero (tarja hundida donde se ven los trastes apilados)
    malla(geo('caja', 6.4, 1.3, 1.3), '#ffffff', -1.6, .65, 0, cocina); malla(geo('caja', 2, 1.3, 1.3), '#ffffff', 3.8, .65, 0, cocina);
    malla(geo('caja', 1.2, .95, 1.3), '#ffffff', 2.2, .475, 0, cocina); for (const z of [-.475, .475]) malla(geo('caja', 1.2, 1.3, .35), '#ffffff', 2.2, .65, z, cocina);
    malla(geo('caja', 6.55, .1, 1.45), '#3b3f5c', -1.625, 1.35, 0, cocina); malla(geo('caja', 2.15, .1, 1.45), '#3b3f5c', 3.825, 1.35, 0, cocina);
    for (const z of [-.5125, .5125]) malla(geo('caja', 1.1, .1, .425), '#3b3f5c', 2.2, 1.35, z, cocina);
    { const ac = mat('#c9ced8', { brillo: 90 }); malla(geo('caja', 1.08, .03, .58), ac, 2.2, .97, 0, cocina); for (const x of [1.665, 2.735]) malla(geo('caja', .03, .42, .6), ac, x, 1.18, 0, cocina); for (const z of [-.295, .295]) malla(geo('caja', 1.1, .42, .03), ac, 2.2, 1.18, z, cocina);
      malla(geo('cil', .05, .05, .01, 12), '#8a909c', 2.2, .99, 0, cocina); }
    for (let i = 0; i < 6; i++) { malla(geo('caja', 1.5, 1.1, .04), '#eef1f6', -4 + i * 1.6, .62, .66, cocina); malla(geo('caja', .4, .05, .05), '#c0c6d4', -4 + i * 1.6, 1.05, .7, cocina); }
    for (const i of [0, 1, 4]) malla(geo('caja', 1.7, 1, .6), '#ffffff', -3.6 + i * 1.8, 2.9, -.35, cocina);   // sin tapar la ventana
    for (const [x, z] of [[-1.8, -.2], [-1.1, -.2], [-1.8, .3], [-1.1, .3]]) malla(geo('toro', .18, .03, 6, 14), '#2b2b33', x, 1.41, z, cocina).rotation.x = Math.PI / 2;
    malla(geo('caja', 1.2, .9, .05), '#2b2b33', -1.45, .62, .67, cocina);
    malla(geo('cil', .04, .04, .5, 8), '#c9ced8', 2.2, 1.65, -.42, cocina); { const pico = malla(geo('cil', .03, .03, .3, 8), '#c9ced8', 2.2, 1.88, -.3, cocina); pico.rotation.x = Math.PI / 2; }
    const olla = MN.olla('#7a8590'); olla.position.set(-1.8, 1.42, -.2); olla.scale.setScalar(.8); cocina.add(olla);
    const trastes = new THREE.Group(); trastes.position.set(2.15, .99, 0); cocina.add(trastes);   // adentro del lavadero
    poner(cocina, 10.25, 2.9, -Math.PI / 2, 1, [1.4, 9.8]);
    const refri = new THREE.Group(); malla(geo('caja', 1.5, 3.2, 1.3), '#e8edf5', 0, 1.6, 0, refri); malla(geo('caja', 1.52, .04, 1.32), '#c0c6d4', 0, 2.2, 0, refri); for (const y of [1.2, 2.7]) malla(geo('caja', .06, .6, .08), '#c0c6d4', .6, y, .68, refri); poner(refri, 5.2, -1.2, 0, 1, [1.6, 1.4]);
    const platosMascotas = [];
    for (const [x, e] of [[2, '#ff8fb8'], [3, '#7fb2ec']]) { const p = new THREE.Group(); malla(geo('cil', .32, .26, .16, 16), e, 0, .08, 0, p); malla(geo('cil', .26, .26, .02, 16), '#a0522d', 0, .16, 0, p); poner(p, x, 8.2, 0); platosMascotas.push(p); }
    malla(geo('caja', 3.1, .02, 1.7), '#c0263d', 6, 1.13, 4.2, S);
    const platoMesa = MN.platillo('pozole'); platoMesa.position.set(6, 1.14, 4.2); platoMesa.scale.setScalar(.7); platoMesa.visible = false; S.add(platoMesa);
    // WC y lavabo (se usan en los tres baños)
    const nuevoWC = () => { const wc = new THREE.Group(); malla(geo('cil', .38, .3, .7, 16), '#ffffff', 0, .35, 0, wc); malla(geo('cil', .42, .42, .08, 16), '#ffffff', 0, .74, 0, wc); malla(geo('caja', .9, .9, .35), '#ffffff', 0, 1.1, -.45, wc); malla(geo('caja', .2, .05, .05), '#c9ced8', .25, 1.5, -.4, wc); return wc; };
    const nuevoLav = () => { const lav = new THREE.Group(); malla(geo('cil', .12, .16, 1.1, 10), '#ffffff', 0, .55, 0, lav); malla(geo('esf', .45, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#ffffff', { doble: true }), 0, 1.25, 0, lav); malla(geo('cil', .02, .02, .3, 6), '#c9ced8', 0, 1.35, -.35, lav).rotation.x = .6; malla(geo('caja', .9, 1.1, .06), mat('#cfe6ff', { brillo: 120 }), 0, 2.4, -.4, lav); malla(geo('caja', 1, .08, .1), '#5e3a1e', 0, 3, -.42, lav); return lav; };
    const toalla = (x, y, z, ry, c) => { const g = grupo(S, x, y, z); g.rotation.y = ry; malla(geo('cil', .03, .03, .9, 6), '#c9ced8', 0, 0, 0, g).rotation.z = Math.PI / 2; malla(geo('caja', .7, .9, .05), c, 0, -.45, .02, g); malla(geo('caja', .7, .08, .055), '#ffffff', 0, -.72, .02, g); };
    // Baño de visitas
    poner(nuevoWC(), -10.3, -5.4, Math.PI / 2, 1, [.9, .9]); poner(nuevoLav(), -8.6, -8.4, 0, 1, [.9, .9]);
    toalla(-6.9, 1.8, -8.82, 0, '#7fb2ec'); 
    { const ta = new THREE.Mesh(geo('plano', 1.4, .9), mat('#bfe3d0')); ta.rotation.x = -Math.PI / 2; ta.position.set(-9.4, .04, -5.4); S.add(ta); }
    const cestoRopa = new THREE.Group();   // la ropa sucia se va juntando aquí
    // Área de lavado: lavadora, secadora, lavadero, tendedero y tabla de planchar
    const tamborL = new THREE.Group(), tamborS = new THREE.Group(), puertaL = new THREE.Group();
    const lavadora = (tambor, puerta, color) => { const g = new THREE.Group(); malla(geo('caja', 1.3, 1.45, 1.2), '#f4f6fa', 0, .72, 0, g); malla(geo('caja', 1.3, .22, .06), '#dfe4ee', 0, 1.33, .6, g); malla(geo('caja', .5, .1, .02), '#22264a', -.25, 1.33, .64, g); malla(geo('cil', .06, .06, .04, 12), '#c9ced8', .35, 1.33, .64, g).rotation.x = Math.PI / 2; tambor.position.set(0, .66, .45); g.add(tambor); malla(geo('cil', .4, .4, .2, 20, 1, true), mat('#b4bcc9', { doble: true }), 0, 0, -.1, tambor).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const p = malla(geo('caja', .06, .3, .2), '#9aa3b2', 0, 0, -.1, tambor); p.rotation.z = i * 2.09; p.position.set(Math.sin(i * 2.09) * .3, Math.cos(i * 2.09) * .3, -.1); } const ropa = grupo(tambor, 0, -.12, -.12); for (const [x, y, c] of [[-.12, 0, '#ff8fb8'], [.1, .05, '#7fb2ec'], [0, -.1, '#ffd34d']]) malla(geo('esf', .14, 8, 6), c, x, y, 0, ropa); puerta.position.set(-.42, .66, .61); g.add(puerta); const aro = malla(geo('toro', .42, .06, 8, 24), '#c9ced8', .42, 0, 0, puerta); malla(geo('circ', .38, 24), mat('#a8d8f0', { op: .45, brillo: 140 }), .42, 0, .02, puerta); g.userData.ropa = ropa; if (color) malla(geo('caja', 1.3, .05, 1.2), color, 0, 1.46, 0, g); return g; };
    const LAVA = [5, -8.3]; const lav1 = poner(lavadora(tamborL, puertaL, null), LAVA[0], LAVA[1], 0, 1, [1.3, 1.2]);
    poner(lavadora(tamborS, new THREE.Group()), 6.5, -8.3, 0, 1, [1.3, 1.2]);
    { const g = new THREE.Group(); malla(geo('caja', 1.4, .9, 1.1), '#b8bcc4', 0, .45, 0, g); const t = malla(geo('caja', 1.2, .1, .9), '#8fa3b8', 0, .86, .05, g); malla(geo('caja', 1.4, .5, .12), '#b8bcc4', 0, 1.15, -.5, g); malla(geo('cil', .03, .03, .35, 6), '#c9ced8', 0, 1.3, -.35, g).rotation.x = .9; poner(g, 8.4, -8.35, 0, 1, [1.4, 1.1]); }
    { const g = new THREE.Group(); for (const s of [-1, 1]) { barra(g, [s * .9, 0, -.5], [s * .9, 1.6, 0], .05, mat('#c9ced8')); barra(g, [s * .9, 0, .5], [s * .9, 1.6, 0], .05, mat('#c9ced8')); }
      for (const y of [1.55, 1.2]) malla(geo('cil', .02, .02, 1.9, 6), '#c9ced8', 0, y, y > 1.3 ? 0 : (y - 1.55) * -.4, g).rotation.z = Math.PI / 2;
      const prendas = grupo(g, 0, 0, 0); g.userData.prendas = prendas; poner(g, 4.75, -5.2, Math.PI / 2, 1, [1.2, 2]);
      var tendedero = g; }
    { const g = new THREE.Group(); const t = malla(geo('caja', 1.6, .05, .45), '#7fb2ec', 0, .95, 0, g); malla(geo('caja', .4, .06, .45), '#c9ced8', -.75, .97, 0, g); barra(g, [-.5, 0, -.15], [.5, .93, .15], .04, mat('#c9ced8')); barra(g, [.5, 0, -.15], [-.5, .93, .15], .04, mat('#c9ced8')); const pl = malla(geo('caja', .32, .12, .18), '#c9ced8', .3, 1.04, 0, g); poner(g, 5.6, -2.75, 0, 1, [1.6, .6]); }
    { const c = new THREE.Group(); malla(geo('cil', .38, .3, .55, 14, 1, true), mat('#c98d3a', { doble: true }), 0, .28, 0, c); malla(geo('cil', .3, .3, .02, 14), '#a8693f', 0, .01, 0, c); for (let k = 0; k < 10; k++) malla(geo('toro', .345 - k * .002, .012, 4, 20), '#a8693f', 0, .05 + k * .055, 0, c).rotation.x = Math.PI / 2; c.add(cestoRopa); poner(c, 10.2, -8.25, 0, 1.25, [.8, .8]); }
    { const r = new THREE.Group(); for (const y of [2.1, 2.7]) malla(geo('caja', 2.4, .06, .45), '#8a5a32', 0, y, 0, r); for (const [x, y, c] of [[-.8, 2.33, '#3f6fd8'], [-.4, 2.3, '#ff8fb8'], [0, 2.35, '#2fbf71'], [.5, 2.9, '#ffd34d'], [.9, 2.92, '#ffffff']]) malla(geo('cil', .12, .12, .4 + (x + 1) * .05, 10), c, x, y, 0, r); r.position.set(5.75, 0, -8.65); S.add(r); }
    // Puerta a la cochera (en la pared de la cocina, dentro del lavado)

    /* ---------- PLANTA ALTA (se llega por la escalera) ----------
       Recámara principal con baño propio, el cuarto de las niñas con sus 3 camitas, un baño completo y la sala de cine */
    const nAntesPlanta = S.children.length;
    const W = (x) => UX + x, Zu = (z) => UZ + z;
    muro(W(-11), Zu(-9), W(11), Zu(-9), [{ a: 3, b: 6, tipo: 'ventana', cortina: '#ff8fb8' }, { a: 10, b: 11.6, tipo: 'ventana', y1: 2, y2: 3 }], crema, mFachada, -1);
    muro(W(-11), Zu(9), W(11), Zu(9), [{ a: 3, b: 6, tipo: 'ventana', cortina: '#7fb2ec', lado: -.25 }, { a: 11.5, b: 14.5, tipo: 'ventana', cortina: '#e0263d', lado: -.25 }, { a: 18, b: 20.2, tipo: 'ventana', y1: 1.8, y2: 3, lado: -.25 }], crema, mFachada, 1);
    muro(W(-11), Zu(-9), W(-11), Zu(9), [{ a: 3, b: 6, tipo: 'ventana', cortina: '#ff8fb8' }, { a: 13, b: 16, tipo: 'ventana', cortina: '#7fb2ec' }], crema, mFachada, -1);
    muro(W(11), Zu(-9), W(11), Zu(9), [{ a: 14, b: 16.5, tipo: 'ventana', y1: 1.8, y2: 3, lado: -.25 }], crema, mFachada, 1);
    muro(W(-11), Zu(0), W(11), Zu(0), [{ a: 5, b: 7, tipo: 'puerta', hoja: 1.2, color: '#ffd1e6' }, { a: 9.6, b: 11.4, tipo: 'puerta', hoja: 1.2, color: '#a8763e' }, { a: 15, b: 17, tipo: 'puerta', hoja: 1.2, color: '#3b2a4a' }], crema);
    muro(W(-2), Zu(-9), W(-2), Zu(0), [], rosa, banoG, 1);
    muro(W(3), Zu(-9), W(3), Zu(0), [], banoG, cineM, 1);
    muro(W(-3), Zu(3), W(11), Zu(3), [{ a: 4, b: 6, tipo: 'puerta', hoja: 1.2, color: '#a8763e' }], crema);
    muro(W(-3), Zu(3), W(-3), Zu(9), [], crema, azulado, 1);
    muro(W(6.6), Zu(3), W(6.6), Zu(9), [{ a: .6, b: 2.4, tipo: 'puerta', hoja: -1.2, color: '#ffffff' }], azulado, banoV, 1);   // recámara más amplia
    piso(W(-11), Zu(-9), W(-2), Zu(0), tMadera('#e3c3a0', '#d8b691', [3, 3])); piso(W(-2), Zu(-9), W(3), Zu(0), tAzulejo('#ffffff', '#ddd3c2', [3, 5]));
    piso(W(3), Zu(-9), W(11), Zu(0), tPapel('#5a1f2e', '#4d1a27', [4, 4], 'puntos')); piso(W(-11), Zu(0), W(11), Zu(3), tMadera('#b98557', '#ad7a4e', [6, 1]));
    { const tD = tMadera('#b98557', '#ad7a4e', [3, 2]); piso(W(-11), Zu(3), W(-3), Zu(7.05), tD); piso(W(-11), Zu(7.05), W(-9.2), Zu(8.75), tD); piso(W(-3.2), Zu(7.05), W(-3), Zu(8.75), tD); piso(W(-11), Zu(8.75), W(-3), Zu(9), tD); } piso(W(-3), Zu(3), W(6.6), Zu(9), tMadera('#c99566', '#bd8a5c', [3, 2])); piso(W(6.6), Zu(3), W(11), Zu(9), tAzulejo('#eaf4ee', '#cfe2d6', [4, 4]));
    { const t2 = new THREE.Mesh(geo('plano', 22, 18), new THREE.MeshLambertMaterial({ map: tMadera('#d9b98a', '#cfae7e', [4, 3]) })); t2.rotation.x = Math.PI / 2; t2.position.set(UX, ALTO, UZ); S.add(t2);
      const t3 = malla(geo('caja', 23, .4, 19), '#5b3a22', UX, ALTO + .2, UZ, S, false);
      for (const z of [-5, -1.5, 3, 6.5]) malla(geo('caja', 22, .26, .3), '#6e4426', UX, ALTO - .13, Zu(z), S, false); }
    for (const [x, z, c] of [[-6.5, -4.5, 0xffe2ef], [.5, -4.5, 0xffffff], [-6, 1.5, 0xffe2b8], [1.5, 6, 0xffe9c8], [8, 6, 0xffffff]]) focoCasa(W(x), Zu(z), c);
    const luzCine = focoCasa(W(7), Zu(-3), 0xffd8f0); lucesCasa.pop();
    // Bajada de la escalera (con barandal) en el descanso
    const ESC_ARRIBA = [W(-10.1), Zu(7.85)];   // arriba la escalera llega por la izquierda, igual que abajo (la pared queda del mismo lado)
    { const hx1 = W(-9.2), hx2 = W(-3.2), hz1 = Zu(7.05), hz2 = Zu(8.75);
      // El cubo de la escalera: los escalones bajan de verdad hacia la planta baja
      const pozo = new THREE.Mesh(geo('caja', hx2 - hx1, ALTO, hz2 - hz1), new THREE.MeshLambertMaterial({ map: tMadera('#cfae7e', '#c4a272', [2, 2]), side: THREE.BackSide })); pozo.position.set((hx1 + hx2) / 2, -ALTO / 2, (hz1 + hz2) / 2); S.add(pozo);
      const nE = 12, runE = (hx2 - hx1) / nE, mE2 = new THREE.MeshLambertMaterial({ map: tMadera('#a8703c', '#9a6535', [1, 1]) });
      for (let k = 0; k < nE; k++) { const top = -(k + 1) * ALTO / nE + .02, alto = top + ALTO + .05, x = hx1 + (k + .5) * runE; malla(geo('caja', runE, alto, hz2 - hz1 - .02), mE2, x, top - alto / 2, (hz1 + hz2) / 2, S, false); malla(geo('caja', runE + .03, .05, hz2 - hz1), '#6e4426', x, top, (hz1 + hz2) / 2, S, false); }
      barra(S, [hx1, .95 - .15, hz2 - .12], [hx2, .95 - ALTO, hz2 - .12], .08, mat('#6e4426'));
      const luzE = new THREE.PointLight(0xffe2b8, .5, 7, 1.5); luzE.position.set((hx1 + hx2) / 2, -1.5, (hz1 + hz2) / 2); S.add(luzE);
      for (let i = 0; i <= 12; i++) malla(geo('caja', .07, .95, .07), '#5e3a1e', hx1 + i * (hx2 - hx1) / 12, .5, hz1 - .05, S);
      malla(geo('caja', hx2 - hx1 + .1, .1, .12), '#6e4426', (hx1 + hx2) / 2, 1, hz1 - .05, S); malla(geo('caja', .12, 1.05, hz2 - hz1), '#6e4426', hx2 + .05, .52, (hz1 + hz2) / 2, S);
      malla(geo('caja', .14, 1.15, .14), '#5e3a1e', hx1 - .05, .58, hz1 - .05, S);
      bloquear(hx1, hz1, hx2, hz2, .15); }
    // Pasillo: tapete, plantas y fotos
    { const tp = new THREE.Mesh(geo('plano', 14, 1.4), mat('#c0263d')); tp.rotation.x = -Math.PI / 2; tp.position.set(W(1), .04, Zu(1.5)); S.add(tp);
      for (const [id, x, z, r] of [['n1', 7.5, 2.7, Math.PI], ['n2', -8.5, .3, 0], ['n3', 8, .3, 0]]) { const g = cuadroPared(W(x), 2.0, Zu(z), r, .8); g.visible = false; FOTOS_N.push([id, g]); }
      
      poner(crearObjeto('lampara'), W(10.3), Zu(1.5), 0, .9, [.7, .7]); }
    // Cuarto de las niñas: 3 camitas (dos camas y una cuna)
    const camas = { n1: MN.camita('#ffd1e6'), n2: MN.camita('#d6e8ff'), n3: MN.cuna() };
    const CUNA = [W(-3.3), Zu(-7.6)];
    poner(camas.n1, W(-9.2), Zu(-6.9), 0, 1.6); poner(camas.n2, W(-6.2), Zu(-6.9), 0, 1.6); poner(camas.n3, CUNA[0], CUNA[1], 0, 1.25);
    // Las camas solo estorban el paso cuando ya están (si no, eran paredes invisibles)
    const CAJA_CAMA = { n1: [W(-9.2), Zu(-6.9), 1.6, 2.7], n2: [W(-6.2), Zu(-6.9), 1.6, 2.7], n3: [CUNA[0], CUNA[1], 1.9, 1.1] }, camaPuesta = {};
    function bloquearCama(id, si) {
      if (camaPuesta[id] === si) return; camaPuesta[id] = si;
      const [x, z, w, d] = CAJA_CAMA[id], m = .35;
      if (si) bloquear(x - w / 2, z - d / 2, x + w / 2, z + d / 2, m);
      else despejar(Math.max(W(-10.4), x - w / 2 - m), Math.max(Zu(-8.4), z - d / 2 - m), Math.min(W(-2.6), x + w / 2 + m), Math.min(Zu(-.6), z + d / 2 + m));
    }
    const cuartoNinas = new THREE.Group(); S.add(cuartoNinas);
    poner(crearObjeto('peluche'), W(-3), Zu(-1.4), -2.4, .9, [1, .8]); poner(crearObjeto('tocador'), W(-10.1), Zu(-1.6), Math.PI / 2, .9, [1.2, 1.4]);
    const alf2 = crearObjeto('alfombra'); alf2.traverse(o => { if (o.isMesh) o.material = mat('#ffc2d6'); }); poner(alf2, W(-6), Zu(-4), 0, .9);
    const nombresPared = {};
    const CAMBIADOR = [W(-10.25), Zu(-4.6)];
    { const g = new THREE.Group(); malla(geo('caja', .75, .9, 1.5), '#ffffff', 0, .45, 0, g); for (const y of [.25, .6]) malla(geo('caja', .02, .28, 1.3), '#ffd1e6', .38, y, 0, g); malla(geo('caja', .7, .1, 1.45), '#ffd1e6', 0, .95, 0, g); malla(geo('caja', .06, .2, 1.5), '#ffffff', -.35, 1.05, 0, g); for (const z of [-.72, .72]) malla(geo('caja', .7, .2, .06), '#ffffff', 0, 1.05, z, g); for (const [z, c] of [[-.45, '#7fb2ec'], [-.25, '#ffffff']]) malla(geo('caja', .25, .12, .18), c, -.2, 1.06, z, g); poner(g, CAMBIADOR[0], CAMBIADOR[1], 0, 1, [.75, 1.5]); }
    // Baño completo (afuera del cuarto de las niñas)
    const TINA = [W(.5), Zu(-7.6)];
    poner(MN.tina(), TINA[0], TINA[1], 0, 1.7, [2.4, 2.2]);
    poner(nuevoWC(), W(2.2), Zu(-4.2), -Math.PI / 2, 1, [.9, .9]); poner(nuevoLav(), W(-1.25), Zu(-4.8), Math.PI / 2, 1, [.9, .9]);
    toalla(W(2.7), 1.9, Zu(-7.2), -Math.PI / 2, '#ff8fb8'); toalla(W(2.7), 1.9, Zu(-6.2), -Math.PI / 2, '#ffd34d');
    { const ta = new THREE.Mesh(geo('plano', 1.6, 1), mat('#ffc2d6')); ta.rotation.x = -Math.PI / 2; ta.position.set(TINA[0], .04, Zu(-5.7)); S.add(ta); for (let i = 0; i < 3; i++) malla(geo('esf', .12, 10, 8), '#ffd34d', TINA[0] - .4 + i * .4, .95, TINA[1] + .2, S).scale.set(1, .8, 1.2); }
    // Sala de cine
    const tCine = texCanvas(512, 256, () => { }); const cvC = tCine.image; let pantCine = null;
    { const mar = malla(geo('caja', 6.4, 3.4, .12), '#111116', W(7), 2.15, Zu(-8.78), S); const pant = new THREE.Mesh(geo('plano', 6, 3), new THREE.MeshBasicMaterial({ map: tCine })); pantCine = pant; pant.position.set(W(7), 2.15, Zu(-8.7)); S.add(pant);
      for (const x of [3.6, 10.4]) { const b = malla(geo('caja', .6, 1.6, .5), '#1b1b22', W(x), .8, Zu(-8.5), S); malla(geo('cil', .18, .18, .04, 16), '#3b3f4d', W(x), 1.1, Zu(-8.24), S).rotation.x = Math.PI / 2; malla(geo('cil', .12, .12, .04, 16), '#3b3f4d', W(x), .55, Zu(-8.24), S).rotation.x = Math.PI / 2; bloquear(W(x) - .3, Zu(-8.75), W(x) + .3, Zu(-8.25), .2); }
      for (const z of [-5.2, -2.7]) poner(crearObjeto('sofa'), W(7.7), Zu(z), Math.PI, 1.15, [3.2, 1.1]);
      const palo = new THREE.Group(); malla(geo('caja', .7, 1, .6), '#c0263d', 0, .5, 0, palo); malla(geo('caja', .62, .7, .52), mat('#fff4c9', { op: .55 }), 0, 1.35, 0, palo); malla(geo('caja', .72, .1, .62), '#c0263d', 0, 1.75, 0, palo); for (let i = 0; i < 10; i++) malla(geo('esf', .07, 6, 4), '#fff8dc', (i % 4) * .12 - .18, 1.06 + Math.floor(i / 4) * .1, ((i * 3) % 4) * .1 - .15, palo); poner(palo, W(10.3), Zu(-.9), 0, 1, [.7, .6]);
      for (let i = 0; i < 10; i++) malla(geo('esf', .06, 6, 4), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff8fb8 : 0x7fb2ec }), W(3.3 + i * .82), ALTO - .12, Zu(-.3), S, false);
      cuadroPared(W(10.82), 2.0, Zu(-4), -Math.PI / 2, .9); }
    // Asientos del cine y la banca de la recámara (para sentarse)
    BANCAS.push({ x: -8.6, z: 7.6, ry: Math.PI, y: .02 }, { x: -10.1, z: 4.4, ry: Math.PI / 2, y: .02 });
    for (const z of [-5.2, -2.7]) for (const dx of [-.8, .8]) BANCAS.push({ x: W(7.7 + dx), z: Zu(z) - .12, ry: Math.PI, y: .08, cine: true });
    // Recámara principal (cama matrimonial) y su baño grande
    const CAMA_P = [W(-.85), Zu(6)];
    poner(crearObjeto('cama'), CAMA_P[0], CAMA_P[1], Math.PI / 2, 1.55, [4.3, 3.1]);
    for (const z of [3.9, 8.1]) { const b = new THREE.Group(); malla(geo('caja', .8, .9, .7), '#8a5a32', 0, .45, 0, b); const l = crearObjeto('lampara'); l.scale.setScalar(.45); l.position.y = .9; b.add(l); poner(b, W(-2.45), Zu(z), 0, 1, [.8, .7]); }
    // La cunita de la recámara: las bebés de 0 a 1 año duermen con sus papás
    const CUNA_P = [W(3.7), Zu(8.15)]; /* junto a la ventana, lejos de la puerta del baño */ { const cp = MN.cuna(); poner(cp, CUNA_P[0], CUNA_P[1], 0, 1.25, [1.9, 1.1]); var cunaPG = cp; }
    poner(crearObjeto('librero'), W(6.05), Zu(7.6), -Math.PI / 2, .9, [.6, 1.5]);
    { const al = crearObjeto('alfombra'); al.traverse(o => { if (o.isMesh) o.material = mat('#cfe0f5'); }); poner(al, W(2.4), Zu(6), 0, 1.2); }
    cuadroPared(W(-2.82), 2.05, Zu(6), Math.PI / 2, .9);
    poner(MN.tina(), W(9.55), Zu(7.4), 0, 2.2, [3, 2.8]);
    { const g = new THREE.Group(); malla(geo('caja', 1.7, .06, 1.7), '#dfe4ee', 0, .03, 0, g); for (const [x, z, w, d] of [[0, -.84, 1.7, .04], [-.84, 0, .04, 1.7]]) malla(geo('caja', w, 2.6, d), mat('#cfe6ff', { op: .35, brillo: 140 }), x, 1.33, z, g); malla(geo('cil', .2, .2, .04, 16), '#c9ced8', .5, 2.5, .6, g); malla(geo('cil', .02, .02, .4, 6), '#c9ced8', .62, 2.6, .72, g); g.scale.setScalar(.9); poner(g, W(7.42), Zu(8.05), -Math.PI / 2, 1, [1.55, 1.55]); }
    { const g = new THREE.Group(); malla(geo('caja', 1.4, .9, .7), '#8a5a32', 0, .45, 0, g); malla(geo('caja', 1.5, .06, .8), '#f4efe6', 0, .93, 0, g); for (const x of [0]) { malla(geo('cil', .26, .2, .12, 16, 1, true), mat('#ffffff', { doble: true }), x, .95, .05, g); malla(geo('cil', .02, .02, .25, 6), '#c9ced8', x, 1.1, -.25, g).rotation.x = .5; } malla(geo('caja', 1.3, 1.1, .05), mat('#cfe6ff', { brillo: 140 }), 0, 2, -.34, g); poner(g, W(10.55), Zu(5.45), -Math.PI / 2, 1, [.8, 1.5]); }
    poner(nuevoWC(), W(10.45), Zu(3.8), -Math.PI / 2, 1, [.9, .9]);   // el inodoro donde estaba el otro lavamanos, frente a la entrada
    toalla(W(6.75), 1.9, Zu(6.4), Math.PI / 2, '#ffffff');
    const arriba = (x, z) => x > UX - 12 && x < UX + 12 && z > UZ - 10 && z < UZ + 10;
    // La planta alta vive fuera del mundo (como Tokio): solo se dibuja cuando estás arriba
    const plantaG = new THREE.Group(); for (const o of S.children.slice(nAntesPlanta)) plantaG.add(o); S.add(plantaG);
    { const sue = new THREE.Mesh(geo('plano', 110, 110), mat('#f4f8ff')); sue.rotation.x = -Math.PI / 2; sue.position.set(UX, -ALTO - .02, UZ); sue.receiveShadow = true; plantaG.add(sue);   // nieve y pinos que se ven por las ventanas
      const rP = azar(77); for (let k = 0; k < 46; k++) { const a = k / 46 * Math.PI * 2 + rP() * .1, r = 17 + rP() * 22, x = UX + Math.cos(a) * r, z = UZ + Math.sin(a) * r, e = .9 + rP() * .7, t = new THREE.Group();
        malla(geo('cil', .25, .32, 1.4, 6), '#6e4426', 0, .7, 0, t); for (const [y, sc] of [[2.3, 1], [3.6, .78], [4.8, .56]]) { malla(geo('cono', 1.9 * sc, 2.4 * sc, 8), '#2e6b45', 0, y, 0, t); malla(geo('cono', 1.3 * sc, .8 * sc, 8), '#f4f8ff', 0, y + .75 * sc, 0, t); }
        t.position.set(x, -ALTO, z); t.scale.setScalar(e * 1.4); t.rotation.y = rP() * 6; plantaG.add(t); } }
    M.animar(() => { const p = yo && yo.raiz.position, c = M.cam && M.cam.target; const cerca = (q) => q && Math.abs(q.x - UX) < 40 && Math.abs(q.z - UZ) < 40; plantaG.visible = !!(cerca(p) || cerca(c)); });

    /* ---------- LA COCHERA (los carros se guardan adentro) ---------- */
    const COCH = { x1: CASA.x2, x2: 23.5, z1: CASA.z1, z2: CASA.z2 };
    const mCoch = new THREE.MeshLambertMaterial({ map: tPapel('#eef0f3', '#e3e6eb', [4, 2], 'rayas') });
    muro(COCH.x1, COCH.z1, COCH.x2, COCH.z1, [{ a: 6, b: 8.5, tipo: 'ventana', y1: 2, y2: 3 }], mCoch, mFachada, -1);
    muro(COCH.x2, COCH.z1, COCH.x2, COCH.z2, [{ a: 3, b: 6, tipo: 'ventana', y1: 2, y2: 3 }], mCoch, mFachada, 1);
    muro(COCH.x1, COCH.z2, COCH.x2, COCH.z2, [{ a: 1.2, b: 11.8, tipo: 'porton' }], mCoch, mFachada, 1);
    piso(COCH.x1, COCH.z1, COCH.x2, COCH.z2, tAzulejo('#c9ccd2', '#b9bcc4', [4, 6]));
    { const t2 = new THREE.Mesh(geo('plano', COCH.x2 - COCH.x1, 18), mat('#e9ebef')); t2.rotation.x = Math.PI / 2; t2.position.set((COCH.x1 + COCH.x2) / 2, ALTO, 0); S.add(t2);
      const pc = Math.atan2(1.4, 9.4); for (const s of [-1, 1]) { const t = malla(geo('caja', 13.4, .26, 9.8), mt, (COCH.x1 + COCH.x2) / 2 + .2, ALTO + .7, s * 4.6, S); t.rotation.x = s * pc; const n = malla(geo('caja', 13.5, .1, 9.5), '#ffffff', (COCH.x1 + COCH.x2) / 2 + .2, ALTO + .85, s * 4.5, S); n.rotation.x = s * pc; }
      const sh = new THREE.Shape(); sh.moveTo(-9.15, 0); sh.lineTo(9.15, 0); sh.lineTo(0, 1.4); sh.closePath(); const tF = tTroncos.clone(); tF.needsUpdate = true; tF.wrapS = tF.wrapT = THREE.RepeatWrapping; tF.repeat.set(1 / 3, 1 / 1.9); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }), new THREE.MeshLambertMaterial({ map: tF })); f.rotation.y = Math.PI / 2; f.position.set(COCH.x2, ALTO, 0); S.add(f);
      for (const [x, z] of [[COCH.x2, COCH.z1], [COCH.x2, COCH.z2]]) for (let k = 0; k < 8; k++) { const y = .24 + k * .475; const a = malla(geo('cil', .22, .22, .75, 10), k % 2 ? '#8a5530' : '#9a6235', x + .2, y, z, S); a.rotation.z = Math.PI / 2; const b = malla(geo('cil', .22, .22, .75, 10), k % 2 ? '#9a6235' : '#8a5530', x, y + .02, z + Math.sign(z) * .2, S); b.rotation.x = Math.PI / 2; }
      focoCasa(14.6, 0, 0xffffff); focoCasa(20, 0, 0xffffff);
      // Rayitas de estacionamiento, repisas y mesa de trabajo
      for (const x of [12.2, 17.3, 22.6]) { const r = new THREE.Mesh(geo('plano', .14, 7.5), mat('#ffd34d')); r.rotation.x = -Math.PI / 2; r.position.set(x, .045, 3); S.add(r); }
      for (const x of [14.6, 20]) malla(geo('caja', 1.6, .14, .3), '#ffd34d', x, .07, -1.2, S);
      { const rp = new THREE.Group(); for (const y of [.6, 1.4, 2.2]) malla(geo('caja', 3, .07, .6), '#8a5a32', 0, y, 0, rp); for (const x of [-1.45, 1.45]) malla(geo('caja', .07, 2.5, .6), '#6e4426', x, 1.25, 0, rp); for (const [x, y, c, w] of [[-.9, .85, '#c0263d', .7], [0, .85, '#3f6fd8', .6], [.8, .78, '#2fbf71', .5], [-.6, 1.65, '#ffd34d', .9], [.7, 1.6, '#8a5cd6', .5], [0, 2.45, '#ff8fb8', 1]]) malla(geo('caja', w, .4, .45), c, x, y, 0, rp); poner(rp, 21.5, -8.55, 0, 1, [3, .6]); }
      { const mt2 = new THREE.Group(); malla(geo('caja', 2.6, .1, 1), '#a8703c', 0, 1, 0, mt2); for (const x of [-1.2, 1.2]) for (const z of [-.4, .4]) malla(geo('caja', .1, 1, .1), '#6e4426', x, .5, z, mt2); malla(geo('caja', 2.6, 1.6, .05), '#c9a86a', 0, 2, -.5, mt2); for (let i = 0; i < 5; i++) malla(geo('caja', .08, .5, .04), ['#c0263d', '#3f6fd8', '#2b2b33', '#ffd34d', '#2fbf71'][i], -.9 + i * .45, 2, -.46, mt2); poner(mt2, 16.5, -8.4, 0, 1, [2.6, 1]); }
      { const bici = new THREE.Group(); for (const x of [-.55, .55]) malla(geo('toro', .32, .04, 8, 20), '#2b2b33', x, .36, 0, bici); barra(bici, [-.55, .36, 0], [0, .7, 0], .05, mat('#ff6fa6')); barra(bici, [0, .7, 0], [.55, .36, 0], .05, mat('#ff6fa6')); barra(bici, [.45, .9, 0], [.55, .36, 0], .05, mat('#ff6fa6')); malla(geo('caja', .25, .06, .1), '#2b2b33', -.05, .8, 0, bici); malla(geo('caja', .06, .05, .45), '#2b2b33', .45, .92, 0, bici); poner(bici, 22.8, -3.5, Math.PI / 2, 1.1, [.4, 1.3]); }
    }
    // Camino de adoquín desde la cochera hasta la glorieta de la entrada (sin nieve y sin nada que estorbe)
    { const pts = [[COCH.x1 + .9, COCH.z2 + .1], [COCH.x2 - .4, COCH.z2 + .1], [COCH.x2 - .4, 12.6]];
      { const [gx, gz] = GLORIETA, th = Math.atan2(COCH.z2 - gz, (COCH.x1 + COCH.x2) / 2 - gx), ab = .4;   // termina justo en la orilla de la glorieta, siguiendo su curva
        for (let i = 0; i <= 14; i++) { const a = th + ab - i * 2 * ab / 14; pts.push([gx + Math.cos(a) * 8.1, gz + Math.sin(a) * 8.1]); } }
      pts.push([COCH.x1 + .9, 12.4]);
      const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z));
      const tAd = texCanvas(128, 128, (x) => { x.fillStyle = '#8f8a84'; x.fillRect(0, 0, 128, 128); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { x.fillStyle = ['#b7b1a8', '#a9a39a', '#c2bcb3'][(r + c) % 3]; x.fillRect(c * 32 + (r % 2) * 16 - 16 + 2, r * 16 + 2, 28, 12); } });
      tAd.wrapS = tAd.wrapT = THREE.RepeatWrapping; tAd.repeat.set(.35, .35);
      const camC = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshLambertMaterial({ map: tAd })); camC.rotation.x = -Math.PI / 2; camC.position.y = .035; camC.receiveShadow = true; S.add(camC); pisos.push(camC);
      const borde = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => V3(x, .05, z))), new THREE.LineBasicMaterial({ color: 0x6e6a64 })); S.add(borde); }
    // Portón que sube solo cuando se acerca un carro (o alguien)
    const porton = new THREE.Group(); porton.position.set((COCH.x1 + 1.2 + COCH.x1 + 11.8) / 2, 0, COCH.z2 + .2); S.add(porton);
    const tPorton = texCanvas(64, 128, (x) => { x.fillStyle = '#f2f4f7'; x.fillRect(0, 0, 64, 128); x.fillStyle = '#cfd4dc'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 16 + 13, 64, 3); });
    tPorton.wrapS = tPorton.wrapT = THREE.RepeatWrapping; tPorton.repeat.set(4, 1);
    const hojaP = new THREE.Mesh(geo('caja', 10.6, 3, .1), new THREE.MeshLambertMaterial({ map: tPorton })); hojaP.position.y = 1.5; porton.add(hojaP);
    malla(geo('caja', 10.9, .4, .5), '#8a5a32', 0, 3.2, .1, porton);
    const NIDO = [(COCH.x1 + COCH.x2) / 2, COCH.z2];
    let abiertoP = 0;
    M.animar((t, dt) => {
      let quiere = false;
      for (const a of Object.values(AUTOS)) if ((a.conductor || a === manejando) && Math.hypot(a.x - NIDO[0], a.z - NIDO[1]) < 13) quiere = true;
      const yp = yo.raiz.position; if (Math.abs(yp.x - NIDO[0]) < 6.5 && Math.abs(yp.z - NIDO[1]) < 3.2) quiere = true;
      const ob = quiere ? 1 : 0; if (abiertoP === ob) return;
      abiertoP += Math.sign(ob - abiertoP) * Math.min(Math.abs(ob - abiertoP), dt * .9);
      const s = Math.max(.04, 1 - abiertoP); hojaP.scale.y = s; hojaP.position.y = 3 - 1.5 * s;
    });
    CUARTOS_EXTRA.push({ x1: COCH.x1, x2: COCH.x2, z1: COCH.z1, z2: COCH.z2, alto: ALTO }, { x1: UX - 11, x2: UX + 11, z1: UZ - 9, z2: UZ + 9, alto: ALTO });
    const ESTUFA = [9.15, 1.45], FREGADERO = [9.15, 5.1];
    /* ================= HERRAMIENTAS EN LA MANO Y COMIDA EN LA ESTUFA ================= */
    const mH = (c, o) => mat(c, o);
    function modeloHerr(tipo) {
      const g = new THREE.Group();
      const palo = (L = 1.25, c = '#c98d3a') => malla(geo('cil', .028, .028, L, 8), c, 0, -L / 2 + .2, 0, g);
      if (tipo === 'escoba') { palo(1.2); const h = malla(geo('caja', .42, .07, .1), '#d33a3a', 0, -1, 0, g); for (let i = 0; i < 9; i++) malla(geo('caja', .035, .22, .07), '#f2d27a', -.18 + i * .045, -1.14, 0, g); }
      else if (tipo === 'trapeador') { palo(1.2, '#7fb2ec'); malla(geo('cil', .07, .07, .08, 10), '#3f6fd8', 0, -1, 0, g); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const f = malla(geo('caja', .04, .3, .04), '#f4f1ea', Math.cos(a) * .09, -1.16, Math.sin(a) * .09, g); f.rotation.z = Math.cos(a) * .35; f.rotation.x = -Math.sin(a) * .35; } }
      else if (tipo === 'recogedor') { malla(geo('cil', .025, .025, .35, 8), '#2fa36b', 0, -.15, 0, g); const b = malla(geo('caja', .42, .03, .34), '#2fbf71', 0, -.34, .14, g); b.rotation.x = .25; for (const sx of [-1, 1]) malla(geo('caja', .03, .12, .34), '#2fbf71', sx * .2, -.3, .14, g); }
      else if (tipo === 'canasta') { const c = malla(geo('cil', .26, .2, .26, 14, 1, true), mH('#c98d3a', { doble: true }), 0, -.38, .1, g); malla(geo('cil', .2, .2, .02, 14), '#a8693f', 0, -.5, .1, g); const a = malla(geo('toro', .2, .02, 6, 14, Math.PI), '#a8693f', 0, -.25, .1, g); for (const [x, c2] of [[-.08, '#ff8fb8'], [.07, '#7fb2ec']]) malla(geo('caja', .14, .1, .14), c2, x, -.3, .1, g); }
      else if (tipo === 'esponja') { malla(geo('caja', .2, .1, .13), '#ffd34d', 0, -.08, .05, g); malla(geo('caja', .2, .04, .13), '#2fa36b', 0, -.01, .05, g); }
      else if (tipo === 'plato') { malla(geo('cil', .2, .16, .03, 16), '#ffffff', 0, -.08, .12, g).rotation.x = .9; }
      else if (tipo === 'espatula') { malla(geo('cil', .022, .022, .36, 8), '#2b2b33', 0, -.16, 0, g); malla(geo('caja', .14, .02, .2), '#c9ced8', 0, -.36, .06, g).rotation.x = .5; }
      else if (tipo === 'cuchara') { malla(geo('cil', .022, .022, .45, 8), '#a8693f', 0, -.2, 0, g); const c = malla(geo('esf', .07, 10, 8), '#a8693f', 0, -.45, .02, g); c.scale.set(1, .5, 1.3); }
      else if (tipo === 'bolsa') { const b = malla(geo('esf', .14, 10, 8), mH('#4a8bd6', { op: .85 }), 0, -.3, 0, g); b.scale.set(1, 1.3, 1); malla(geo('cono', .05, .1, 6), '#4a8bd6', 0, -.13, 0, g); }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; });
      return g;
    }
    // Pone herramientas en las manos un ratito: { d: 'escoba', i: 'recogedor', mueve: true }
    function herramienta(a, h, seg) {
      if (!a || !a.p) return;
      const quitar = [];
      for (const [lado, tipo] of [['brazoD', h.d], ['brazoI', h.i]]) {
        if (!tipo || !a.p[lado]) continue;
        const g = modeloHerr(tipo); g.position.set(0, -.5, .04); if (h.inclina) g.rotation.x = h.inclina; a.p[lado].add(g); quitar.push([a.p[lado], g]);
        if (h.mueve && lado === 'brazoD') { const t0 = performance.now(), base = g.rotation.x; const f = () => { if (!g.parent) return; const t = (performance.now() - t0) / 1000; g.rotation.z = Math.sin(t * 7) * .45; g.rotation.x = base + Math.sin(t * 3.5) * .15; requestAnimationFrame(f); }; f(); }
      }
      setTimeout(() => quitar.forEach(([p, g]) => p.remove(g)), seg * 1000);
    }
    const HERR_TIRADERO = { juguete: { i: 'canasta' }, ropa: { i: 'canasta' }, basura: { d: 'escoba', i: 'recogedor', mueve: true, inclina: .55 }, charco: { d: 'trapeador', mueve: true, inclina: .55, cubeta: true }, pipi: { d: 'trapeador', mueve: true, inclina: .55, cubeta: true }, popo: { d: 'recogedor', i: 'bolsa', inclina: .3 } };
    function cubetaEn(x, z, seg) { const c = new THREE.Group(); malla(geo('cil', .28, .22, .42, 14, 1, true), mH('#3f6fd8', { doble: true }), 0, .21, 0, c); malla(geo('cil', .26, .26, .02, 14), '#a8d8f0', 0, .36, 0, c); malla(geo('toro', .26, .015, 6, 14, Math.PI), '#c9ced8', 0, .42, 0, c).rotation.z = 0; c.position.set(x, 0, z); S.add(c); setTimeout(() => S.remove(c), seg * 1000); }

    /* La sartén y la olla con la comida de verdad */
    const fogon = new THREE.Group(); cocina.add(fogon);          // en coordenadas de la cocina
    const PUNTO_SARTEN = [-1.1, 1.42, .3], PUNTO_OLLA = [-1.8, 1.42, .3];
    const sarten = new THREE.Group(); { malla(geo('cil', .34, .28, .08, 22), '#2b2b33', 0, .04, 0, sarten); malla(geo('cil', .3, .3, .01, 22), '#3a3a44', 0, .085, 0, sarten); const m = malla(geo('caja', .5, .04, .07), '#2b2b33', .55, .07, 0, sarten); malla(geo('caja', .22, .06, .09), '#a8693f', .78, .08, 0, sarten); }
    sarten.position.set(...PUNTO_SARTEN); sarten.rotation.y = Math.PI / 2; sarten.visible = false; fogon.add(sarten);
    const enSarten = new THREE.Group(); enSarten.position.y = .09; sarten.add(enSarten);
    // Cazuela de barro (bajita, para que se vea lo que tiene adentro)
    const cazuela = new THREE.Group(); { malla(geo('cil', .44, .34, .26, 24, 1, true), mH('#a8532a', { doble: true }), 0, .13, 0, cazuela); malla(geo('cil', .34, .34, .02, 24), '#8a4322', 0, .01, 0, cazuela); malla(geo('toro', .44, .03, 6, 24), '#c46a3a', 0, .26, 0, cazuela).rotation.x = Math.PI / 2; for (const sx of [-1, 1]) malla(geo('toro', .07, .025, 6, 10), '#a8532a', sx * .46, .2, 0, cazuela).rotation.y = Math.PI / 2; }
    cazuela.position.set(...PUNTO_OLLA); cazuela.visible = false; fogon.add(cazuela);
    const liquido = malla(geo('cil', .4, .4, .02, 22), '#c0632b', 0, .2, 0, cazuela);
    const enOlla = new THREE.Group(); enOlla.position.y = .21; cazuela.add(enOlla);
    const charola = new THREE.Group(); malla(geo('caja', .9, .04, .6), '#c9ced8', 0, .02, 0, charola); for (const [w, d, x, z] of [[.9, .02, 0, .3], [.9, .02, 0, -.3], [.02, .6, .45, 0], [.02, .6, -.45, 0]]) malla(geo('caja', w, .06, d), '#b4bac6', x, .05, z, charola);
    charola.position.set(1, 1.42, .1); charola.visible = false; fogon.add(charola);
    const enCharola = new THREE.Group(); enCharola.position.y = .05; charola.add(enCharola);
    const tazon = new THREE.Group(); malla(geo('esf', .34, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mH('#ffffff', { doble: true, brillo: 60 }), 0, .34, 0, tazon); tazon.position.set(1, 1.42, .1); tazon.visible = false; fogon.add(tazon);
    const enTazon = new THREE.Group(); enTazon.position.y = .2; tazon.add(enTazon);
    // Licuadora para las aguas frescas
    const licuadora = new THREE.Group(); { const gris = mat('#e9ebef', { brillo: 60 }); malla(geo('cil', .2, .24, .3, 18), gris, 0, .15, 0, licuadora); malla(geo('caja', .14, .05, .02), '#3b3f4a', 0, .18, .23, licuadora);
      for (let i = 0; i < 3; i++) malla(geo('cil', .018, .018, .02, 8), ['#e0263d', '#ffd34d', '#2fa36b'][i], (i - 1) * .05, .18, .245, licuadora).rotation.x = Math.PI / 2;
      malla(geo('cil', .19, .15, .62, 18, true), mH('#dff0ff', { op: .28, brillo: 120, doble: true }), 0, .62, 0, licuadora); malla(geo('cil', .2, .2, .05, 18), '#3b3f4a', 0, .95, 0, licuadora);
      malla(geo('toro', .1, .025, 6, 12, Math.PI), '#3b3f4a', .2, .62, 0, licuadora).rotation.z = -Math.PI / 2; }
    const licLiq = malla(geo('cil', .17, .14, 1, 18), mat('#9b1b3a', { op: .85 }), 0, .32, 0, licuadora); const licAspa = new THREE.Group(); licAspa.position.y = .34; licuadora.add(licAspa); for (let i = 0; i < 4; i++) { const a = malla(geo('caja', .16, .01, .03), '#c9ced8', 0, 0, 0, licAspa); a.rotation.y = i * Math.PI / 2; a.rotation.x = i % 2 ? .4 : -.4; }
    const enLic = new THREE.Group(); enLic.position.y = .36; licuadora.add(enLic);
    licuadora.position.set(1, 1.42, .1); licuadora.visible = false; fogon.add(licuadora); let licGira = 0, licCocido = 0;
    M.animar((t, dt) => { if (!licuadora.visible) return; if (licGira > 0) { licGira -= dt; licAspa.rotation.y += dt * 40; enLic.rotation.y += dt * 25; enLic.children.forEach((c, i) => { c.position.y = Math.abs(Math.sin(t * 14 + i)) * .2; }); licuadora.position.x = 1 + Math.sin(t * 60) * .006; } else licuadora.position.x = 1; });
    const llamas = []; for (const p of [PUNTO_SARTEN, PUNTO_OLLA]) { const l = new THREE.Group(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; malla(geo('cono', .035, .1, 5), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x4da3ff : 0x2a6cff, transparent: true, opacity: .85 }), Math.cos(a) * .15, .03, Math.sin(a) * .15, l, false); } l.position.set(p[0], p[1] - .01, p[2]); l.visible = false; fogon.add(l); llamas.push(l); }
    M.animar((t) => { for (const l of llamas) if (l.visible) l.children.forEach((c, i) => { c.scale.y = .7 + Math.abs(Math.sin(t * 9 + i)) * .6; }); });
    // Un pedacito de comida en 3D según el ingrediente
    function pieza(e, i, cocido) {
      const g = new THREE.Group(), r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1, tost = (c) => cocido ? new THREE.Color(c).lerp(new THREE.Color('#8a5a2b'), .25 * cocido).getStyle() : c;
      const bolita = (c, rr, n = 1, sy = 1) => { for (let k = 0; k < n; k++) { const m = malla(geo('esf', rr, 10, 8), tost(c), (r(k) - .5) * .32, rr * .5, (r(k + 5) - .5) * .32, g); m.scale.y = sy; } };
      switch (e) {
        case '🥚': { const cl = malla(geo('cil', .13, .15, .02, 16), '#ffffff', 0, .01, 0, g); cl.scale.set(1, 1, .85); malla(geo('esf', .055, 10, 8), '#ffb300', 0, .03, 0, g).scale.y = .6; break; }
        case '🐟': { const c = malla(geo('esf', 1, 14, 10), tost('#c9a27a'), 0, .05, 0, g); c.scale.set(.2, .05, .08); const cola = malla(geo('cono', .07, .12, 4), tost('#b58a5a'), -.24, .05, 0, g); cola.rotation.z = Math.PI / 2; break; }
        case '🦐': bolita('#ff9a6b', .045, 4, .7); break;
        case '🍅': bolita('#e0263d', .05, 4); break;
        case '🧅': bolita('#f4ead2', .04, 5, .6); break;
        case '🧄': bolita('#fbf7ef', .03, 4); break;
        case '🥔': bolita('#e9c46a', .055, 4, .8); break;
        case '🫒': bolita('#5a7a2a', .03, 5, 1.2); break;
        case '🌶️': for (let k = 0; k < 3; k++) { const m = malla(geo('cil', .02, .03, .14, 6), tost('#d7263d'), (r(k) - .5) * .3, .03, (r(k + 3) - .5) * .3, g); m.rotation.z = Math.PI / 2; m.rotation.y = r(k) * 3; } break;
        case '🍖': case '🍗': bolita('#a65d3a', .07, 3, .7); break;
        case '🦃': { const c = malla(geo('esf', 1, 16, 10), tost('#c98a4a'), 0, .14, 0, g); c.scale.set(.32, .18, .24); for (const s of [-1, 1]) { const p = malla(geo('esf', 1, 10, 8), tost('#c98a4a'), .25, .12, s * .14, g); p.scale.set(.14, .07, .07); } break; }
        case '🌽': bolita('#ffd84a', .028, 10); break;
        case '🌿': for (let k = 0; k < 7; k++) { const m = malla(geo('caja', .1, .01, .04), '#3f7d3a', (r(k) - .5) * .35, .02, (r(k + 2) - .5) * .35, g); m.rotation.y = r(k) * 6; } break;
        case '🌵': for (let k = 0; k < 4; k++) malla(geo('caja', .08, .02, .08), '#4b8b3b', (r(k) - .5) * .3, .02, (r(k + 2) - .5) * .3, g); break;
        case '🍎': bolita('#e0263d', .05, 3); bolita('#fff4d6', .04, 3); break;
        case '🍐': bolita('#e2d36b', .05, 3); break;
        case '🟠': bolita('#ff8c2e', .045, 4); break;
        case '🍊': for (let k = 0; k < 3; k++) { const m = malla(geo('cil', .06, .06, .02, 12), '#ffa733', (r(k) - .5) * .3, .02, (r(k + 1) - .5) * .3, g); } break;
        case '🍍': bolita('#ffd84a', .04, 4, .6); break;
        case '🍇': bolita('#5a2a4a', .022, 8); break;
        case '🥜': bolita('#a8693f', .03, 6, .6); break;
        case '🧈': malla(geo('caja', .14, .08, .1), '#ffe08a', 0, .04, 0, g); break;
        case '🍫': malla(geo('caja', .16, .04, .1), '#5a2e1a', 0, .03, 0, g); break;
        case '☁️': bolita('#ffffff', .045, 5); break;
        case '🪵': for (let k = 0; k < 2; k++) { const m = malla(geo('cil', .02, .02, .2, 6), '#8a5a3c', (r(k) - .5) * .2, .03, (r(k + 1) - .5) * .2, g); m.rotation.z = Math.PI / 2; } break;
        case '🎋': for (let k = 0; k < 3; k++) { const m = malla(geo('cil', .025, .025, .22, 6), '#c9b26a', (r(k) - .5) * .25, .03, (r(k + 1) - .5) * .25, g); m.rotation.z = Math.PI / 2; m.rotation.y = k; } break;
        case '🟫': malla(geo('cono', .07, .1, 6), '#7a4a2a', 0, .05, 0, g); break;
        case '🫓': malla(geo('cil', .14, .14, .05, 14), '#f2e1a8', 0, .03, 0, g); break;
        case '🫚': bolita('#d9b26a', .035, 3, .7); break;
        default: { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texEmoji(e, 96), transparent: true, depthWrite: false })); sp.scale.setScalar(.22); sp.position.set((r(1) - .5) * .25, .12, (r(2) - .5) * .25); g.add(sp); }
      }
      return g;
    }
    /* Las comidas que se pueden preparar en la casa (las escogieron ellos) */
    const ER = Object.fromEntries(ESCENAS.RECETAS.map(r => [r.id, r]));
    const RECETAS_V = [
      { id: 'espagueti', n: 'Espagueti verde con milanesa', e: '🍝', ing: [['🍝', 'Espagueti'], ['🟢', 'Salsa verde'], ['🥛', 'Crema'], ['🧀', 'Queso'], ['🥩', 'Milanesa'], ['🥚', 'Huevo'], ['🍞', 'Pan molido']], paso: 'Cocer y empanizar', olla: true },
      { id: 'pizza', n: 'Pizza', e: '🍕', ing: [['🫓', 'Masa'], ['🍅', 'Salsa de tomate'], ['🧀', 'Queso'], ['🔴', 'Pepperoni'], ['🫑', 'Pimiento'], ['🍄', 'Champiñones']], paso: 'Hornear', horno: true },
      { id: 'hamburguesas', n: 'Hamburguesas', e: '🍔', ing: [['🥩', 'Carne'], ['🧀', 'Queso'], ['🥬', 'Lechuga'], ['🍅', 'Jitomate'], ['🧅', 'Cebolla'], ['🍞', 'Pan']], paso: 'Asar', sarten: true },
      { id: 'banderillas', n: 'Banderillas', e: '🌭', ing: [['🌭', 'Salchichas'], ['🌾', 'Harina'], ['🥚', 'Huevo'], ['🥛', 'Leche'], ['🧀', 'Queso']], paso: 'Freír', sarten: true },
      { id: 'quesadillas', n: 'Quesadillas', e: '🧀', ing: [['🫓', 'Tortillas'], ['🧀', 'Queso Oaxaca'], ['🍄', 'Champiñones'], ['🟢', 'Salsa verde']], paso: 'Dorar en el comal', sarten: true },
      { id: 'chocolatePan', n: 'Chocolate caliente con pan', e: '☕', ing: [['🥛', 'Leche'], ['🍫', 'Chocolate de mesa'], ['🪵', 'Canela'], ['🥯', 'Conchas']], paso: 'Batir con el molinillo', olla: true },
      ER.galletas, ER.ensalada, ER.pozole, Object.assign({}, ER.bunuelos, { sarten: true }), ER.ponche,
      { id: 'atole', n: 'Atole de cajeta con tamales', e: '🫔', ing: [['🥛', 'Leche'], ['🌽', 'Maicena'], ['🍮', 'Cajeta'], ['🪵', 'Canela'], ['🫔', 'Tamales']], paso: 'Menear para que no se pegue', olla: true },
      { id: 'aguaJamaica', n: 'Agua de jamaica', e: '🌺', ing: [['🌺', 'Flor de jamaica'], ['💧', 'Agua'], ['🍬', 'Azúcar'], ['🧊', 'Hielo']], paso: 'Licuar', licuadora: '#9b1b3a' },
      { id: 'aguaLimon', n: 'Agua de limón', e: '🍋', ing: [['🍋', 'Limones'], ['💧', 'Agua'], ['🍬', 'Azúcar'], ['🧊', 'Hielo']], paso: 'Licuar', licuadora: '#c9e86a' },
      { id: 'aguaHorchata', n: 'Agua de horchata', e: '🥛', ing: [['🍚', 'Arroz'], ['🥛', 'Leche'], ['🪵', 'Canela'], ['🍬', 'Azúcar'], ['🧊', 'Hielo']], paso: 'Licuar', licuadora: '#f3ead8' },
      { id: 'tacosChorizo', n: 'Tacos de chorizo', e: '🌮', ing: [['🔴', 'Chorizo'], ['🥔', 'Papitas'], ['🫓', 'Tortillas'], ['🧅', 'Cebolla'], ['🌿', 'Cilantro'], ['🍋', 'Limón']], paso: 'Freír en el comal', sarten: true },
    ];
    const COLOR_CALDO = { espagueti: '#e9e3c8', chocolatePan: '#6b3a22', atole: '#c98a4a',  ponche: '#c76a3a', romeritos: '#4a2416', bacalao: '#d1452c', tamales: '#efe2b8', pozole: '#c0392b', chocolate: '#6b3a22', bunuelos: '#e8c06a', guisado: '#b5562b' };
    let fogonTimer = null;
    // estado: { rec: 'sarten'|'olla'|'charola'|'tazon', items: [emojis], caldo, cocido: 0..1, fuego }
    function pintarFogon(e) {
      clearTimeout(fogonTimer);
      for (const gr of [enSarten, enOlla, enCharola, enTazon]) gr.clear();
      sarten.visible = charola.visible = tazon.visible = cazuela.visible = licuadora.visible = false; enLic.clear(); llamas.forEach(l => l.visible = false);
      if (!e) return;
      const destino = { sarten: enSarten, olla: enOlla, charola: enCharola, tazon: enTazon, licuadora: enLic }[e.rec];
      if (e.rec === 'licuadora') { licuadora.visible = true; const n = e.items.length; licLiq.visible = n > 0; licLiq.material = mat(e.caldo || '#9b1b3a', { op: .85 }); const h = Math.min(.5, .1 + n * .1); licLiq.scale.y = h; licLiq.position.y = .32 + h / 2; enLic.position.y = .34; if ((e.cocido || 0) > licCocido) licGira = 1.4; licCocido = e.cocido || 0; }
      if (e.rec === 'sarten') { sarten.visible = true; if (e.fuego) llamas[0].visible = true; }
      if (e.rec === 'olla') { cazuela.visible = true; liquido.material = mat(e.caldo || '#c0632b', { brillo: 80 }); liquido.position.y = .1 + .12 * Math.min(1, (e.items.length + 1) / 6); enOlla.position.y = liquido.position.y + .01; if (e.fuego) llamas[1].visible = true; }
      if (e.rec === 'charola') charola.visible = true;
      if (e.rec === 'tazon') { tazon.visible = true; if (e.caldo) { const c = malla(geo('cil', .28, .28, .02, 18), e.caldo, 0, 0, 0, enTazon); } }
      e.items.forEach((em, i) => { if (e.rec === 'licuadora' && ['💧', '🥛', '🧊'].includes(em) && i > 0) return; const p = pieza(em, i, e.cocido || 0); const k = e.rec === 'olla' ? .8 : e.rec === 'licuadora' ? .55 : 1; p.scale.setScalar(k * (e.rec === 'charola' ? 1.2 : 1)); if (e.items.length > 1) { const a = i * 2.39, rad = (e.rec === 'olla' ? .2 : .13) * Math.sqrt(i / e.items.length); p.position.x += Math.cos(a) * rad; p.position.z += Math.sin(a) * rad; } destino.add(p); });
    }
    // Comida rápida: se ve en la sartén o la olla mientras se cocina
    /* Animación de cocinar: los ingredientes caen volando, el fuego crece, la sartén avienta la comida,
       la olla burbujea y se menea, sale vapor y chispitas de aceite, y al final brilla cuando está lista */
    const efx = new THREE.Group(); fogon.add(efx);
    const matVapor = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false });
    const llamasN = llamas.map((l, k) => { const g = new THREE.Group(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const m = malla(geo('cono', .045, .18, 5), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffa23a : 0xffd45a, transparent: true, opacity: .8 }), Math.cos(a) * .13, .06, Math.sin(a) * .13, g, false); m.userData.f = i; } g.position.copy(l.position); g.visible = false; fogon.add(g); return g; });
    let coc = null;
    function cocinarVisual(tipo, seg) {
      const pez = tipo === 'pescado', items = pez ? ['🐟', '🧅', '🍋'] : ['🥔', '🍖', '🍅', '🧅', '🥕'];
      const e = pez ? { rec: 'sarten', items: [], fuego: true } : { rec: 'olla', items: [], caldo: COLOR_CALDO.guisado, fuego: true };
      efx.clear(); pintarFogon(e);
      const P = pez ? PUNTO_SARTEN : PUNTO_OLLA, k = pez ? 0 : 1, fondo = pez ? .12 : .3;
      coc = { t0: performance.now(), seg, e, items, P, k, pez, fondo, caidos: 0, vuelos: [], parts: [], tVap: 0, tAce: 0, tBur: 0, tTiro: 0, fin: false };
      M.sonar('pop');
    }
    const parti = (m, x, y, z, vx, vy, vz, vida, crece = 0) => { const o = malla(geo('esf', 1, 8, 6), m, x, y, z, efx, false); o.userData = { v: V3(vx, vy, vz), vida, t: 0, crece, s0: 1 }; coc.parts.push(o); return o; };
    M.animar((t) => {
      if (!coc) { llamasN.forEach(g => g.visible = false); return; }
      const ahora = performance.now(), dt = Math.min(.1, (ahora - (coc.ult || ahora)) / 1000); coc.ult = ahora;
      const c = coc, u = (ahora - c.t0) / 1000, f = u / c.seg, [px, py, pz] = c.P;
      // 1) Los ingredientes llegan volando uno por uno (primer 35 % del tiempo)
      const debe = Math.min(c.items.length, Math.floor(f / .35 * c.items.length + .001) + 1);
      while (c.vuelos.length < debe && f < .4) { const em = c.items[c.vuelos.length], pz0 = pieza(em, c.vuelos.length, 0); pz0.position.set(px + .9 - Math.random() * .3, py + 1.2, pz + .5); efx.add(pz0); c.vuelos.push({ o: pz0, t: 0, em, x0: pz0.position.clone() }); }
      for (const v of c.vuelos) { if (v.listo) continue; v.t += dt / .55; const a = Math.min(1, v.t); v.o.position.set(v.x0.x + (px - v.x0.x) * a, v.x0.y + (py + c.fondo - v.x0.y) * a + Math.sin(a * Math.PI) * .45, v.x0.z + (pz - v.x0.z) * a); v.o.rotation.x += dt * 9; v.o.rotation.z += dt * 6;
        if (a >= 1) { v.listo = true; efx.remove(v.o); c.e.items.push(v.em); pintarFogon(c.e); M.sonar('pop');
          for (let i = 0; i < 7; i++) { const an = Math.random() * 6.3; const g = parti(c.pez ? '#ffe9a0' : c.e.caldo, px, py + c.fondo + .05, pz, Math.cos(an) * .9, 1.4 + Math.random(), Math.sin(an) * .9, .5); g.scale.setScalar(.025); } } }
      // 2) Fuego que crece y baila
      const fuerza = Math.min(1, u / .6) * (c.fin ? Math.max(0, 1 - (u - c.seg) / .4) : 1); llamasN[c.k].visible = fuerza > .02;
      llamasN[c.k].children.forEach(m => { const i = m.userData.f; m.scale.set(1, (.6 + Math.abs(Math.sin(t * 11 + i * 1.7)) * .9) * fuerza, 1); });
      // 3) Sartén: la avienta y la comida da maromas · Olla: se menea, burbujea
      if (c.pez) { c.tTiro += dt; const ciclo = 1.3, x = c.tTiro % ciclo; const salto = f > .4 && !c.fin && x < .45 ? Math.sin(x / .45 * Math.PI) : 0;
        sarten.position.y = py + salto * .08; sarten.rotation.z = -salto * .25; enSarten.position.y = .09 + salto * .5; enSarten.rotation.x = salto * Math.PI * (x < .45 ? x / .45 : 0) * 2;
        c.tAce += dt; if (f > .35 && !c.fin && c.tAce > .07) { c.tAce = 0; const an = Math.random() * 6.3, g = parti('#ffd86b', px + Math.cos(an) * .2, py + .12, pz + Math.sin(an) * .2, Math.cos(an) * .5, .9 + Math.random() * .7, Math.sin(an) * .5, .45); g.scale.setScalar(.018); } }
      else { enOlla.rotation.y += dt * 1.6; cazuela.rotation.z = Math.sin(t * 7) * .015 * (c.fin ? 0 : 1);
        c.tBur += dt; if (f > .3 && !c.fin && c.tBur > .09) { c.tBur = 0; const an = Math.random() * 6.3, r = Math.random() * .3, g = parti(new THREE.MeshBasicMaterial({ color: new THREE.Color(c.e.caldo).lerp(new THREE.Color('#ffffff'), .35), transparent: true, opacity: .9 }), px + Math.cos(an) * r, py + liquido.position.y + .01, pz + Math.sin(an) * r, 0, .12, 0, .5, .08); g.scale.setScalar(.03); } }
      // 4) Vapor que sube y se hace grande
      c.tVap += dt; if (f > .25 && c.tVap > .16 && u < c.seg + .8) { c.tVap = 0; const g = parti(matVapor.clone(), px + (Math.random() - .5) * .3, py + .35, pz + (Math.random() - .5) * .3, (Math.random() - .5) * .1, .55, (Math.random() - .5) * .1, 1.8, .25); g.scale.setScalar(.07); }
      // Partículas: se mueven, caen o se desvanecen
      for (let i = c.parts.length - 1; i >= 0; i--) { const o = c.parts[i], d = o.userData; d.t += dt; o.position.addScaledVector(d.v, dt); if (!d.crece) d.v.y -= 6 * dt; else { o.scale.addScalar(d.crece * dt); if (o.material.opacity !== undefined) o.material.opacity = .5 * Math.max(0, 1 - d.t / d.vida); }
        if (d.t > d.vida) { efx.remove(o); c.parts.splice(i, 1); } }
      // 5) Se va dorando y al final brilla
      const ck = Math.min(1, Math.max(0, (f - .35) / .6)); if (Math.floor(ck * 5) !== c.ckP) { c.ckP = Math.floor(ck * 5); c.e.cocido = ck; pintarFogon(c.e); }
      if (!c.fin && u >= c.seg) { c.fin = true; sarten.position.y = py; sarten.rotation.z = 0; enSarten.position.y = .09; enSarten.rotation.x = 0; cazuela.rotation.z = 0;
        c.e.cocido = 1; c.e.fuego = false; pintarFogon(c.e); M.particulas('✨', fogon.localToWorld(V3(px, py + .5, pz)), 14, .45); M.particulas(c.pez ? '🐟' : '🍲', fogon.localToWorld(V3(px, py + .8, pz)), 3, .3); }
      if (c.fin && u > c.seg + 2) { const fin = c.e; coc = null; efx.clear(); llamasN.forEach(g => g.visible = false); fogonTimer = setTimeout(() => pintarFogon(null), 6000); }
    });
    // Lo que se ve en la estufa con la receta navideña (para los dos)
    function fogonReceta() {
      const c = st()._cocina; if (!c || c.borrado) { if (!fogonTimer && !coc) pintarFogon(null); return; }
      const r = RECETAS_V.find(x => x.id === c.r); if (!r) return;
      const rec = r.sarten ? 'sarten' : r.licuadora ? 'licuadora' : r.horno ? 'charola' : r.olla ? 'olla' : 'tazon';
      pintarFogon({ rec, items: r.ing.slice(0, c.paso).map(x => x[0]).filter(x => !['💧', '🥛'].includes(x) || rec !== 'olla'), caldo: r.licuadora || COLOR_CALDO[r.id] || (r.id === 'ensalada' ? '#fbe8f0' : null), fuego: rec === 'sarten' || rec === 'olla', cocido: c.toques / 5 });
      fogonTimer = null;
    }

    const frente = (P, d = .6) => [P[0] - d, P[1]], encima = (P, y) => V3(P[0] + .3, y, P[1]), MIRA = Math.PI / 2;

    /* ================= GENTE DEL PUEBLO (se ven distintas a Brittybee y Lalito) ================= */
    // Cambia colores de un personaje sin tocar los materiales compartidos
    function recolorear(g, cambios) {
      const tabla = {}; for (const [a, b] of Object.entries(cambios)) tabla[new THREE.Color(a).getHexString()] = b;
      g.traverse(o => { if (!o.isMesh || !o.material || !o.material.color || o.material.map) return; const n = tabla[o.material.color.getHexString()]; if (n) o.material = mat(n, o.material.shininess ? { brillo: o.material.shininess } : {}); });
    }
    function gafas(cab, c = '#2b2b33') { const g = grupo(cab, 0, .45, .47); for (const s of [-1, 1]) { const l = malla(geo('toro', .11, .018, 6, 18), c, s * .17, 0, 0, g); malla(geo('circ', .1, 16), mat('#dff0ff', { op: .35 }), s * .17, 0, .005, g); } malla(geo('caja', .1, .02, .02), c, 0, .02, 0, g); return g; }
    function bigote(cab, c) { const b = malla(geo('esf', 1, 12, 8), c, 0, .25, .47, cab); b.scale.set(.15, .045, .06); }
    function gorraDe(cab, c) { const g = grupo(cab, 0, .8, 0); malla(geo('esf', .54, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, 0, 0, g); malla(geo('cil', .4, .4, .05, 20, false, 0, Math.PI), c, 0, 0, .3, g).rotation.x = -.1; return g; }
    function gafete(cuerpo, y, z, c) { malla(geo('caja', .14, .1, .02), '#ffffff', .12, y, z, cuerpo); malla(geo('caja', .14, .025, .022), c, .12, y + .04, z + .001, cuerpo); }
    function mandil(cuerpo, c, y = .78, z = .27, w = .46) { malla(geo('caja', w, .62, .03), c, 0, y, z, cuerpo); malla(geo('caja', w * .55, .2, .03), c, 0, y + .38, z - .03, cuerpo); for (const s of [-1, 1]) malla(geo('caja', .04, .3, .03), c, s * w * .25, y + .55, z - .1, cuerpo).rotation.x = -.35; malla(geo('caja', w * .4, .12, .035), mat('#ffffff', { op: .5 }), 0, y - .1, z + .005, cuerpo); }
    function chaleco(cuerpo, c) { const gm = new THREE.CylinderGeometry(.305, .335, .5, 20, 1, true, .55, Math.PI * 2 - 1.1); const v = new THREE.Mesh(gm, mat(c, { doble: true })); v.position.set(0, .92, 0); v.castShadow = true; cuerpo.add(v); }
    const GENTE = {
      maestra: () => { const p = crearChicaN({ top: 'sudaderaLila', abajo: 'faldaTablas', zapatos: 'flats', peinado: 'chongo' }); recolorear(p.g, { '#c3a6f2': '#4f8fc0', '#b292e8': '#3c78aa', '#8f6fd6': '#33415e', [PIEL]: '#f2d2b6' }); gafas(p.cabeza, '#7a4a2a'); gafete(p.cuerpo, 1.0, .26, '#ffb238'); return p; },
      refugio: () => { const p = crearChico(); p.casco.visible = false; p.martillo.visible = false; recolorear(p.g, { '#7fb8e6': '#3fa37a', '#2f5d95': '#2f3b4a', [PIEL]: '#c98d64', '#ffffff': '#2f7d5a' }); bigote(p.cabeza, '#1b1820'); p.gorro = gorraDe(p.cabeza, '#d9822b'); gafete(p.cuerpo, 1.02, .33, '#d9822b'); return p; },
      jugueteria: () => { const p = crearChico(); p.casco.visible = false; p.martillo.visible = false; recolorear(p.g, { '#7fb8e6': '#ffd34d', '#2f5d95': '#5a3a8a', [PIEL]: '#b97a52', '#ffffff': '#8a5cd6' }); mandil(p.cuerpo, '#8a5cd6', .78, .3); gafete(p.cuerpo, 1.02, .34, '#8a5cd6'); gafas(p.cabeza, '#2b2b33'); return p; },
      cajero: () => { const p = crearChicaN({ top: 'blusaBlanca', abajo: 'jeans', zapatos: 'tenis', peinado: 'coleta' }); recolorear(p.g, { '#fbf7f4': '#f4f1ea', '#5b7fc4': '#3b3f4a', [PIEL]: '#d9a27e' }); chaleco(p.cuerpo, '#2fa36b'); p.gorro = gorraDe(p.cabeza, '#2fa36b'); gafete(p.cuerpo, 1.0, .3, '#2fa36b'); return p; },
      boutique: () => { const p = crearChicaN({ top: 'blusaBlanca', abajo: 'faldaTablas', zapatos: 'flats', acc: 'diadema', peinado: 'suelto' }); recolorear(p.g, { '#8f6fd6': '#1b1b22', [PIEL]: '#f8e0cf' }); gafas(p.cabeza, '#c0263d'); return p; },
    };

    /* ================= LOS CARROS ================= */
    function carroFamiliar() {
      const g = new THREE.Group(), c = mat('#8a8f99', { brillo: 90 }), v = mat('#a9c4e6', { brillo: 140, op: .26 });
      // Carrocería hueca (piso, costados, cofre y cajuela) para que se vean los asientos por las ventanas
      malla(geo('caja', 3.2, .12, 1.5), c, 0, .38, 0, g); for (const z of [-.72, .72]) malla(geo('caja', 3.2, .7, .06), c, 0, .72, z, g);
      malla(geo('caja', 1.05, .75, 1.5), c, 1.075, .7, 0, g); malla(geo('caja', .1, .75, 1.5), c, -1.55, .7, 0, g);
      malla(geo('caja', 2.1, .04, 1.38), '#3a3d4a', -.5, .45, 0, g);   // alfombra
      // Cabina con ventanas grandes (se ve quién va adentro): techo y postes
      malla(geo('caja', 2.5, .08, 1.46), c, -.25, 1.79, 0, g); for (const x of [-1.47, -.55, .55]) for (const z of [-.69, .69]) malla(geo('caja', .1, .72, .08), c, x, 1.43, z, g); malla(geo('caja', .08, .72, 1.4), c, -1.47, 1.43, 0, g);
      const vid = malla(geo('caja', 2.3, .62, 1.45), v, -.25, 1.43, 0, g); vid.renderOrder = 2; const pb = malla(geo('caja', .05, .55, 1.3), v, 1.02, 1.42, 0, g); pb.rotation.z = .35; g.userData.parabrisas = pb;
      for (const z of [-.76, .76]) malla(geo('caja', 3.22, .12, .04), '#ffffff', 0, .95, z, g); malla(geo('caja', 1.07, .12, 1.52), '#ffffff', 1.075, .95, 0, g);
      for (const x of [-1, 1]) for (const z of [-.76, .76]) malla(geo('cil', .32, .32, .24, 16), '#22264a', x, .32, z, g).rotation.x = Math.PI / 2;
      for (const z of [-.5, .5]) malla(geo('esf', .09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 1.61, .8, z, g, false);
      malla(geo('caja', 1.8, .08, 1.2), '#5a5f70', -.25, 1.86, 0, g);
      const m = MN.mono('#e0263d'); m.position.set(-.25, 1.95, 0); m.scale.setScalar(2); g.add(m);
      return g;
    }
    function carroDeportivo() {
      const g = new THREE.Group(), c = mat('#141418', { brillo: 160 }), v = mat('#3a3f55', { brillo: 140, op: .85 });
      malla(geo('caja', 3.3, .1, 1.5), c, 0, .35, 0, g); for (const z of [-.72, .72]) malla(geo('caja', 3.3, .5, .06), c, 0, .55, z, g); malla(geo('caja', 1.35, .5, 1.5), c, .975, .55, 0, g); malla(geo('caja', .4, .5, 1.5), c, -1.45, .55, 0, g);
      malla(geo('caja', 1.7, .03, 1.38), '#2a1d1d', -.45, .41, 0, g);
      const pb = malla(geo('caja', .04, .42, 1.3), v, .28, 1.0, 0, g); pb.rotation.z = .55; g.userData.parabrisas = pb;   // descapotable: solo el parabrisas
      malla(geo('caja', 1.5, .06, .12), c, -.55, .84, -.7, g); malla(geo('caja', 1.5, .06, .12), c, -.55, .84, .7, g);
      malla(geo('caja', .9, .06, 1.5), c, 1.05, .82, 0, g).rotation.z = -.12;
      malla(geo('caja', .25, .4, 1.4), '#22264a', -1.55, 1.05, 0, g); malla(geo('caja', .45, .06, 1.6), c, -1.55, 1.27, 0, g);
      for (const x of [-1.05, 1.05]) for (const z of [-.76, .76]) { const w = malla(geo('cil', .3, .3, .26, 16), '#1b1b22', x, .3, z, g); w.rotation.x = Math.PI / 2; malla(geo('cil', .16, .16, .27, 10), '#c9ced8', x, .3, z, g).rotation.x = Math.PI / 2; }
      for (const z of [-.5, .5]) malla(geo('caja', .05, .1, .3), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 1.66, .6, z, g, false);
      malla(geo('caja', 3.32, .06, .2), '#c9ced8', 0, .81, 0, g);
      return g;
    }
    const AUTOS = {
      familiar: { n: 'carro familiar 🚐', obj: carroFamiliar(), casa: [14.6, 2.6, 0], max: 17, asientos: 4 },
      deportivo: { n: 'carro deportivo 🏎️', obj: carroDeportivo(), casa: [20, 2.6, 0], max: 26, asientos: 2 },
    };
    /* ---------- Por dentro del carro: volante, tablero digital, estéreo, palanca… ---------- */
    function barra(padre, p1, p2, gr, m) { const a = V3(...p1), b = V3(...p2), L = a.distanceTo(b); const o = malla(geo('caja', gr, L, gr), m, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, padre); o.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); return o; }
    function interiorAuto(a, o) {
      const g = new THREE.Group(); a.obj.add(g); a.inter = g;
      const [ex, ey, ez] = o.ojo, dx = o.dash, dy = o.dashY, W = o.ancho;
      a.ojo = V3(ex, ey, ez); a.giro = 0; a.cambio = 'P';
      const neg = mat('#26262e'), gris = mat('#4a4f63'), tela = mat(o.tela), acento = mat(o.acento);
      // Tablero y su moldura de color
      malla(geo('caja', .42, .16, W - .02), neg, dx, dy, 0, g); malla(geo('caja', .05, .035, W - .04), acento, dx - .2, dy + .06, 0, g);
      for (const z of [-W / 2 + .2, -.12, .12, W / 2 - .2]) malla(geo('caja', .02, .05, .14), '#111116', dx - .215, dy + .02, z, g);   // rejillas del aire
      // Puertas por dentro, piso y techo
      for (const sd of [-1, 1]) { malla(geo('caja', o.largo, dy - o.piso, .04), gris, dx - o.largo / 2, (dy + o.piso) / 2, sd * (W / 2 - .02), g); malla(geo('caja', o.largo, .04, .1), neg, dx - o.largo / 2, dy + .02, sd * (W / 2 - .06), g); malla(geo('caja', .14, .03, .02), '#c9ced8', ex + .25, dy - .12, sd * (W / 2 - .045), g); }
      malla(geo('caja', o.largo + .3, .03, W), neg, dx - o.largo / 2, o.piso, 0, g);
      if (!o.abierto) malla(geo('caja', o.largo + .1, .03, W), mat('#d9dce4'), dx - o.largo / 2 - .1, o.techo, 0, g);
      // Postes del parabrisas, marco de arriba y espejo retrovisor
      if (o.abierto) {   // deportivo descapotable: solo un parabrisas bajito, sin techo ni barras que tapen
        for (const sd of [-1, 1]) barra(g, [dx - .04, dy + .07, sd * (W / 2 - .06)], [dx - .16, dy + .27, sd * (W / 2 - .06)], .05, neg);
        malla(geo('caja', .04, .03, W - .1), neg, dx - .16, dy + .28, 0, g);
      } else {
      for (const sd of [-1, 1]) barra(g, [dx - .04, dy + .07, sd * (W / 2 - .06)], [dx - o.poste, o.techo, sd * (W / 2 - .06)], .06, neg);
      malla(geo('caja', .08, .06, W), neg, dx - o.poste, o.techo - .02, 0, g);
      malla(geo('caja', .03, .08, .26), neg, dx - o.poste - .05, o.techo - .1, 0, g);
      malla(geo('plano', .23, .06), mat('#bcd3ee', { brillo: 140 }), dx - o.poste - .067, o.techo - .1, 0, g, false).rotation.y = -Math.PI / 2;
      }
      // Volante
      const v1 = grupo(g, dx - .36, dy - .07, ez); v1.rotation.z = -.55;
      malla(geo('cil', .028, .028, .36, 8), neg, .18, 0, 0, v1).rotation.z = Math.PI / 2;
      const v2 = grupo(v1, 0, 0, 0); v2.rotation.y = Math.PI / 2; const vol = grupo(v2, 0, 0, 0); a.volante = vol;
      malla(geo('toro', .15, .024, 8, 30), mat('#1b1b22'), 0, 0, 0, vol);
      for (const an of [0, Math.PI, -Math.PI / 2]) { const r = malla(geo('caja', .13, .03, .02), neg, Math.cos(an) * .075, Math.sin(an) * .075, 0, vol); r.rotation.z = an; }
      malla(geo('cil', .05, .05, .04, 16), neg, 0, 0, 0, vol).rotation.x = Math.PI / 2;
      malla(geo('esf', .024, 8, 6), mat('#ff6fa6'), 0, 0, -.024, vol);
      // Tablero digital (velocímetro) detrás del volante
      const cv = document.createElement('canvas'); cv.width = 320; cv.height = 140; const tx = new THREE.CanvasTexture(cv); a.tab = { cv, tx, ult: '' };
      malla(geo('caja', .08, .14, .4), neg, dx - .2, dy + .12, ez, g);
      malla(geo('plano', .34, .15), new THREE.MeshBasicMaterial({ map: tx }), dx - .242, dy + .13, ez, g, false).rotation.y = -Math.PI / 2;
      // Estéreo con pantallita
      const ce = document.createElement('canvas'); ce.width = 256; ce.height = 140; const xe = ce.getContext('2d');
      xe.fillStyle = '#0b1024'; xe.fillRect(0, 0, 256, 140); const ge = xe.createLinearGradient(0, 0, 256, 0); ge.addColorStop(0, '#ff6fa6'); ge.addColorStop(1, '#7fb2ec'); xe.fillStyle = ge; xe.fillRect(0, 0, 256, 6);
      xe.fillStyle = '#fff'; xe.font = '800 22px Nunito, sans-serif'; xe.fillText('♪ Mirando las', 14, 44); xe.fillText('   estrellas', 14, 70); xe.fillStyle = '#9fb3d9'; xe.font = '700 17px Nunito, sans-serif'; xe.fillText('Tombochio', 18, 96);
      for (let i = 0; i < 14; i++) { const h = 6 + ((i * 37) % 22); xe.fillStyle = i % 2 ? '#ff8fb8' : '#7fb2ec'; xe.fillRect(150 + i * 7, 104 - h, 5, h); }
      xe.fillStyle = '#ffffff'; xe.fillRect(14, 118, 228, 4); xe.fillStyle = '#ff6fa6'; xe.fillRect(14, 118, 140, 4);
      malla(geo('caja', .04, .14, .24), '#111116', dx - .2, dy - .02, 0, g);
      malla(geo('plano', .21, .115), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ce) }), dx - .222, dy - .015, 0, g, false).rotation.y = -Math.PI / 2;
      for (const z of [-.08, .08]) malla(geo('cil', .02, .02, .03, 12), '#c9ced8', dx - .23, dy - .11, z, g).rotation.z = Math.PI / 2;
      // Consola del centro con la palanca de cambios
      const cl = (dx - .21) - (ex + .05), cy = o.consola;
      malla(geo('caja', cl, cy - o.piso, .24), gris, ex + .05 + cl / 2, (cy + o.piso) / 2, 0, g);
      const ct = document.createElement('canvas'); ct.width = 64; ct.height = 128; const xc = ct.getContext('2d'); xc.fillStyle = '#16161c'; xc.fillRect(0, 0, 64, 128); xc.fillStyle = '#e8ecf3'; xc.font = '900 24px Nunito, sans-serif'; xc.textAlign = 'center'; ['P', 'R', 'N', 'D'].forEach((l, i) => xc.fillText(l, 46, 30 + i * 28)); xc.fillStyle = '#555'; xc.fillRect(14, 14, 8, 100);
      const px = dx - .3, tapa = malla(geo('plano', .1, .2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ct) }), px, cy + .005, 0, g, false); tapa.rotation.x = -Math.PI / 2; tapa.rotation.z = -Math.PI / 2;   // letras derechas vistas desde el asiento
      const pal = grupo(g, px, cy, -.02); a.palanca = pal;
      malla(geo('cil', .01, .014, .17, 8), '#c9ced8', 0, .085, 0, pal); malla(geo('esf', .032, 12, 10), '#1b1b22', 0, .18, 0, pal); malla(geo('cil', .036, .036, .012, 12), acento, 0, .155, 0, pal);
      // Asiento del copiloto (si hay)
      if (o.copiloto) { malla(geo('caja', .12, .55, .4), tela, ex - .14, ey - .3, -ez, g); malla(geo('caja', .48, .12, .4), tela, ex + .12, ey - .6, -ez, g); malla(geo('caja', .08, .14, .26), tela, ex - .16, ey + .05, -ez, g); }
      g.traverse(m => { if (m.isMesh) { m.castShadow = false; } });
      tablero(a);
    }
    function tablero(a) {
      const kmh = Math.round(Math.abs(a.vel) * 4), k = kmh + a.cambio; if (a.tab.ult === k) return; a.tab.ult = k;
      const x = a.tab.cv.getContext('2d');
      x.fillStyle = '#070b18'; x.fillRect(0, 0, 320, 140);
      const f = Math.min(1, kmh / (a.max * 4));
      x.lineWidth = 12; x.lineCap = 'round'; x.strokeStyle = '#1d2540'; x.beginPath(); x.arc(160, 128, 104, Math.PI * 1.05, Math.PI * 1.95); x.stroke();
      const gr = x.createLinearGradient(56, 0, 264, 0); gr.addColorStop(0, '#7fb2ec'); gr.addColorStop(.6, '#ff8fb8'); gr.addColorStop(1, '#ff3b5c'); x.strokeStyle = gr;
      if (f > 0) { x.beginPath(); x.arc(160, 128, 104, Math.PI * 1.05, Math.PI * (1.05 + .9 * f)); x.stroke(); }
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = '900 58px Nunito, sans-serif'; x.fillText(kmh, 160, 108); x.font = '800 15px Nunito, sans-serif'; x.fillStyle = '#9fb3d9'; x.fillText('km/h', 160, 130);
      x.fillStyle = a.cambio === 'R' ? '#ff3b5c' : a.cambio === 'D' ? '#5be08a' : '#ffd34d'; x.font = '900 30px Nunito, sans-serif'; x.fillText(a.cambio, 286, 60);
      x.font = '700 13px Nunito, sans-serif'; x.fillStyle = '#9fb3d9'; x.fillText('CAMBIO', 286, 82);
      x.font = '20px sans-serif'; x.fillText('💞', 34, 60); x.font = '700 13px Nunito, sans-serif'; x.fillText(fmtHora(reloj()), 34, 82);
      a.tab.tx.needsUpdate = true;
      if (a.palanca) a.palanca.rotation.z = a.cambio === 'D' ? .32 : a.cambio === 'R' ? -.12 : a.cambio === 'N' ? .1 : -.3;
    }
    for (const a of Object.values(AUTOS)) { a.obj.scale.setScalar(2); a.x = a.casa[0]; a.z = a.casa[1]; a.ang = 0; a.vel = 0; a.conductor = null; a.obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(a.obj); }
    const ponerAuto = (a) => { a.obj.position.set(a.x, 0, a.z); a.obj.rotation.y = a.ang - Math.PI / 2; if (a.volante) a.volante.rotation.z = (a.giro || 0) * 1.6; };
    interiorAuto(AUTOS.familiar, { ojo: [-.15, 1.6, -.33], dash: .72, dashY: 1.1, ancho: 1.4, piso: .62, techo: 1.79, largo: 1.6, poste: .36, consola: .95, tela: '#3b3f5c', acento: '#ff8fb8', copiloto: true });
    interiorAuto(AUTOS.deportivo, { ojo: [-.82, 1.17, -.3], dash: .22, dashY: .74, abierto: true, ancho: 1.28, piso: .4, techo: 1.2, largo: 1.4, poste: .42, consola: .7, tela: '#1b1b22', acento: '#e0263d' });
    Object.values(AUTOS).forEach(ponerAuto);
    despejar(-6.1, 8.55, -3.7, 9.45);

    /* ================= PERSONAJES ================= */
    const yo = M.crearAvatar(M.PERFIL), el = M.crearAvatar(M.otro.perfil);
    M.avatares.length = 0; M.avatares.push(yo, el);
    yo.vel = el.vel = 3.6;
    const inicio = { brittani: [-5.6, 2.2], lalito: [-4.2, 2.2] };
    yo.raiz.position.set(inicio[M.PERFIL][0], 0, inicio[M.PERFIL][1]); yo.raiz.rotation.y = Math.PI; S.add(yo.raiz);
    el.raiz.position.set(inicio[M.otro.perfil][0], 0, inicio[M.otro.perfil][1]);
    yo.lab.visible = false;
    const brittani = M.PERFIL === 'brittani' ? yo : el;
    const panza = malla(geo('esf', .32, 16, 12), mat('#f4d9a8'), 0, .95, .22, brittani.p.cuerpo); panza.visible = false;
    const fam = {};
    /* ================= LAS BEBÉS: de recién nacidas no caminan, se cargan en brazos; después gatean ================= */
    const tapeteJ = [];
    const MOISES = [-2.8, 4.6, 0], TAPETE = [-6.6, 4.7], BOTE = [W(-10.35), Zu(-3.35)];
    const LARGO_B = .86, LADO_B = .22;      // medidas de la bebé acostada
    // El moisés de la sala: canasta ovalada de mimbre sobre patas cruzadas, colchoncito, capota y cobijita
    let moisesG = null, moisesId = null;
    {
      const tp = new THREE.Mesh(geo('circ', 1.05, 28), mat('#c9e8ff')); tp.rotation.x = -Math.PI / 2; tp.position.set(TAPETE[0], .06, TAPETE[1]); S.add(tp); tapeteJ.push(tp);
      for (let i = 0; i < 6; i++) { const e = new THREE.Mesh(geo('circ', .2, 5), mat(['#ffd34d', '#ff8fb8', '#7fd6a8'][i % 3])); e.rotation.x = -Math.PI / 2; e.rotation.z = i; e.position.set(TAPETE[0] + Math.cos(i * 1.05) * .68, .065, TAPETE[1] + Math.sin(i * 1.05) * .68); S.add(e); tapeteJ.push(e); }
    }
    // Bote de basura con pedal (la tapa se abre al tirar el pañal)
    const tapaBote = new THREE.Group();
    {
      const g = new THREE.Group(); malla(geo('cil', .2, .17, .5, 16, 1, true), mat('#ffffff', { doble: true }), 0, .25, 0, g); malla(geo('cil', .17, .17, .02, 16), '#d8dbe2', 0, .02, 0, g);
      malla(geo('caja', .12, .03, .08), '#c9ced8', 0, .03, .22, g); tapaBote.position.set(0, .5, -.2); g.add(tapaBote);
      malla(geo('cil', .21, .21, .04, 16), '#ff8fb8', 0, 0, .2, tapaBote);
      poner(g, BOTE[0], BOTE[1], 0, 1, [.45, .45]);
    }
    // Bote de la cocina (se va llenando) y el contenedor de afuera, a la orilla de la carretera
    const BOTE_C = [8.25, 8.25], CONT = [10.4, CALLE_Z - 6], bolsaC = new THREE.Group(), bolsaP = new THREE.Group(), tapaC = new THREE.Group(), tapaCont = new THREE.Group();
    { const g = new THREE.Group(); malla(geo('cil', .3, .26, .75, 18, 1, true), mat('#3f6fd8', { doble: true }), 0, .375, 0, g); malla(geo('cil', .26, .26, .02, 18), '#2f5fd0', 0, .01, 0, g); malla(geo('toro', .3, .025, 6, 20), '#2f5fd0', 0, .75, 0, g).rotation.x = Math.PI / 2;
      tapaC.position.set(0, .76, -.3); malla(geo('cil', .32, .32, .04, 18), '#2f5fd0', 0, 0, .3, tapaC); g.add(tapaC); g.add(bolsaC); poner(g, BOTE_C[0], BOTE_C[1], 0, 1, [.6, .6]); }
    { const g = new THREE.Group(); malla(geo('caja', 2.2, 1.3, 1.3), '#2f8a55', 0, .85, 0, g); malla(geo('caja', 2.3, .1, 1.4), '#256f45', 0, 1.5, 0, g); for (const x of [-.9, .9]) for (const z of [-.5, .5]) malla(geo('cil', .1, .1, .08, 10), '#2b2b33', x, .1, z, g).rotation.z = Math.PI / 2;
      tapaCont.position.set(0, 1.55, -.68); malla(geo('caja', 2.25, .08, 1.38), '#33a063', 0, 0, .68, tapaCont); g.add(tapaCont);
      const tL = texCanvas(256, 128, (c) => { c.fillStyle = '#2f8a55'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#ffffff'; c.font = '900 52px sans-serif'; c.textAlign = 'center'; c.fillText('♻️ BASURA', 128, 82); });
      const et = new THREE.Mesh(geo('plano', 1.6, .8), new THREE.MeshLambertMaterial({ map: tL })); et.position.set(0, .9, -.66); et.rotation.y = Math.PI; g.add(et);
      poner(g, CONT[0], CONT[1], 0, 1, [2.4, 1.5]); }
    bolsaP.position.set(BOTE[0], 0, BOTE[1]); S.add(bolsaP);
    let tapaCAb = 0, tapaContAb = 0;
    M.animar((t, dt) => { tapaC.rotation.x += ((tapaCAb ? -1.5 : 0) - tapaC.rotation.x) * Math.min(1, dt * 8); tapaCont.rotation.x += ((tapaContAb ? -1.3 : 0) - tapaCont.rotation.x) * Math.min(1, dt * 6); });
    function pintarBolsas() {
      bolsaC.clear(); bolsaP.clear(); const nc = Math.min(6, (st()._basura || {}).n || 0), np = Math.min(6, (st()._basuraP || {}).n || 0);
      if (nc) { const b = malla(geo('esf', .27, 14, 10), '#2b2b33', 0, .12 + nc * .1, 0, bolsaC); b.scale.set(1, .5 + nc * .12, 1); if (nc >= 5) malla(geo('cono', .08, .2, 8), '#2b2b33', 0, .5 + nc * .13, 0, bolsaC); }
      if (np) { const b = malla(geo('esf', .19, 12, 10), '#3a3a44', 0, .05 + np * .07, .2, bolsaP); b.scale.set(1, .5 + np * .1, 1); }
    }
    let tapaAbierta = 0; M.animar((t, dt) => { tapaBote.rotation.x += ((tapaAbierta ? -1.4 : 0) - tapaBote.rotation.x) * Math.min(1, dt * 10); });
    const reciente = (a) => a.tipo === 'bebe' && !window.__gatea && ahoraJ() - ((st()._historia || {}).tj ?? ahoraJ()) < CICLO;
    const cunaDe = (a) => anios(a.m.id) < 1 ? 'cunaP' : 'cuna';   // de 0 a 1 año duerme en la recámara de sus papás
    const LUGAR_B = {   // centro del cuerpo, altura del colchón y hacia dónde queda la cabeza
      moises: () => [MOISES[0] + Math.sin(MOISES[2]) * .02, .55, MOISES[1] + Math.cos(MOISES[2]) * .02, MOISES[2]],
      cuna: () => [CUNA[0] + .32, .95, CUNA[1] - .05, Math.PI / 2],
      cunaP: () => [CUNA_P[0] + .32, .95, CUNA_P[1] - .05, Math.PI / 2],
      cambiador: () => [CAMBIADOR[0] + .06, 1.0, CAMBIADOR[1] + .05, 0],
      sillaAlta: (a) => { const c = SILLAS_C[SILLA_NINA[a ? a.m.id : 'n1']]; return [c.ax, 1.35, c.az, c.r]; },
      tina: () => [TINA[0], .85, TINA[1], 0],
    };
    // Dónde pararse para alcanzar a la bebé
    const ACERCA_B = { moises: () => { const r = MOISES[2]; return [MOISES[0] + Math.cos(r) * .9 + Math.sin(r) * .2, MOISES[1] - Math.sin(r) * .9 + Math.cos(r) * .2, -Math.PI / 2 + r]; }, cuna: () => [CUNA[0], CUNA[1] + 1.15, Math.PI], cunaP: () => [CUNA_P[0], CUNA_P[1] - 1.15, 0], cambiador: () => [CAMBIADOR[0] + .95, CAMBIADOR[1] + .1, -Math.PI / 2], sillaAlta: (a) => { const c = SILLAS_C[SILLA_NINA[a ? a.m.id : 'n1']]; return [c.x - Math.sin(c.r) * 1.05, c.z - Math.cos(c.r) * 1.05, c.r]; }, tina: () => [TINA[0], TINA[1] + 1.5, Math.PI] };
    const libreCerca = (x, z) => { if (puntoLibre(x, z)) return [x, z]; const c = cercano(x, z); return c ? [GX0 + (c[0] + .5) * CEL, GZ0 + (c[1] + .5) * CEL] : [x, z]; };
    const otroPerfil = () => M.PERFIL === 'lalito' ? 'brittani' : 'lalito';
    const avDe = (pf) => pf === M.PERFIL ? yo : el;
    // Pone a la bebé en un lugar (y lo avisa al otro celular)
    function ponerBebe(a, m, o = {}, avisar = true) {
      a.bb = Object.assign({ m, t0: M.reloj }, o); a.destino = null; a.raiz.visible = true; a.raiz.rotation.set(0, 0, 0); a.raiz.rotation.order = 'XYZ';
      if (avisar) M.presencia({ vida: { acc: 'bebeLugar', q: a.m.id, b: Object.assign({}, a.bb, { quien: a.bb.quien ? (a.bb.quien === yo ? M.PERFIL : otroPerfil()) : null, t0: 0 }) } });
    }
    function recibirLugar(id, b) { const a = fam[id]; if (!a || a.tipo !== 'bebe') return; const o = Object.assign({}, b); if (o.quien) o.quien = avDe(o.quien); ponerBebe(a, o.m, o, false); }
    const bebeCargada = (av) => Object.values(fam).find(a => a.tipo === 'bebe' && a.bb && a.bb.m === 'brazos' && a.bb.quien === av);
    // Dónde está la bebé ahora (para ir por ella)
    function dondeBebe(a) { const p = new THREE.Vector3(); a.raiz.getWorldPosition(p); if (a.bb && LUGAR_B[a.bb.m]) { const [x, , z] = LUGAR_B[a.bb.m](a); p.set(x, 0, z); } return p; }
    function acercarse(a, fin) {
      if (a.bb && ACERCA_B[a.bb.m]) { const [x, z, r] = ACERCA_B[a.bb.m](a), [lx, lz] = libreCerca(x, z); irA(yo, lx, lz, () => { yo.raiz.rotation.y = r; fin(); }); return; }
      const p = dondeBebe(a), q = yo.raiz.position, d = Math.hypot(q.x - p.x, q.z - p.z) || 1;
      const [lx, lz] = libreCerca(p.x + (q.x - p.x) / d * .75, p.z + (q.z - p.z) / d * .75);
      irA(yo, lx, lz, () => { yo.raiz.rotation.y = Math.atan2(p.x - yo.raiz.position.x, p.z - yo.raiz.position.z); fin(); });
    }
    let tBebe = null;
    const ocupar = (ms) => { ocupado = 'bebe'; clearTimeout(tBebe); tBebe = setTimeout(() => { if (ocupado === 'bebe') ocupado = null; }, ms); };
    const soltarOcu = () => { clearTimeout(tBebe); if (ocupado === 'bebe') ocupado = null; };
    // Cargarla: caminar hasta ella, agacharse tantito y tomarla en brazos
    function cargarBebe(a, fin) {
      const b = a.bb || {};
      if (b.m === 'brazos' && b.quien === yo) { if (fin) fin(); return; }
      if (b.m === 'brazos') { M.aviso(`${M.NOMBRES[otroPerfil()]} está cargando a ${nombre(a.m.id)} 💞`); soltarOcu(); return; }
      if (b.m === 'auto') { M.aviso(`${nombre(a.m.id)} va en su sillita del carro 🚐`); soltarOcu(); return; }
      const otra = bebeCargada(yo); if (otra && otra !== a) ponerBebe(otra, 'piso', pisoB(otra));
      parar(yo); if (corriendo) ponerCorrer(false); ocupar(25000);
      acercarse(a, () => { M.accion(yo, 'recoge', .7); setTimeout(() => { ponerBebe(a, 'brazos', { quien: yo }); M.sonar('pop'); M.particulas('💞', yo.raiz.position.clone().setY(1.8), 4, .3); if (fin) fin(); else soltarOcu(); }, 420); });
    }
    // Dejarla en el piso donde estoy (en su mantita si es recién nacida)
    // Babero para comer en la sillita
    function baberoEn(a) { if (a.babero) return a.babero;
      const g = new THREE.Group(), tB = texCanvas(128, 128, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#ffb8d2'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(24 + (i % 3) * 40, 30 + Math.floor(i / 3) * 34, 8, 0, 7); c.fill(); } c.font = '40px serif'; c.textAlign = 'center'; c.fillText('💗', 64, 116); });
      const bib = new THREE.Mesh(new THREE.CircleGeometry(.13, 20), new THREE.MeshLambertMaterial({ map: tB, side: THREE.DoubleSide })); bib.scale.set(1, 1.1, 1); bib.position.set(0, .6, .155); bib.rotation.x = -.42; g.add(bib);
      const borde = new THREE.Mesh(new THREE.TorusGeometry(.13, .012, 6, 22), mat('#ff8fb8')); borde.position.copy(bib.position); borde.rotation.x = -.42; borde.scale.set(1, 1.1, 1); g.add(borde);
      const cinta = new THREE.Mesh(new THREE.TorusGeometry(.1, .014, 6, 18), mat('#ff8fb8')); cinta.position.set(0, .76, 0); cinta.rotation.x = Math.PI / 2; g.add(cinta);
      a.p.cuerpo.add(g); a.babero = g; return g; }
    function pisoB(a) { const q = yo.raiz.position, r = yo.raiz.rotation.y, [x, z] = libreCerca(q.x + Math.sin(r) * .8, q.z + Math.cos(r) * .8); return { x, z, ry: r + Math.PI / 2 }; }
    function dejarBebe(a, donde, fin) {
      if (!a || !a.bb || a.bb.quien !== yo) return; parar(yo); ocupar(25000);
      if (!donde || donde === 'piso') { M.accion(yo, 'recoge', .7); setTimeout(() => { ponerBebe(a, 'piso', pisoB(a)); M.sonar('pop'); fin ? fin() : soltarOcu(); }, 420); return; }
      const [x, z, r] = ACERCA_B[donde](a), [lx, lz] = libreCerca(x, z);
      irA(yo, lx, lz, () => { yo.raiz.rotation.y = r; M.accion(yo, 'recoge', .8); setTimeout(() => { ponerBebe(a, donde, donde === 'cuna' || donde === 'cunaP' ? { dorm: true } : {}); M.sonar('pop'); fin ? fin() : soltarOcu(); }, 480); });
    }
    // Si traigo a la bebé y voy a hacer otra cosa, la dejo con cuidado
    function manosLibres(donde) { const a = bebeCargada(yo); if (!a) return; ponerBebe(a, donde || 'piso', donde ? {} : pisoB(a)); M.aviso(`👶 Dejaste a ${nombre(a.m.id)} ${donde === 'sillaAlta' ? 'en su silla alta' : 'en su mantita'}`, 2200); }
    // Los cuidados de la bebé (biberón, pañal, baño, dormir, arrullar)
    function accionBebe(a, k) {
      ocupar(25000);
      cargarBebe(a, () => {
        if (k === 'comer' || k === 'jugar') { visualBebe(a, k, yo); M.presencia({ vida: { acc: 'bebeAcc', q: a.m.id, k } }); setTimeout(soltarOcu, 4200); return; }
        if (k === 'dormir') { dejarBebe(a, cunaDe(a), () => { M.aviso(`😴 ${nombre(a.m.id)} ya se durmió`, 2200); soltarOcu(); }); return; }
        const donde = k === 'banar' ? 'tina' : 'cambiador';
        dejarBebe(a, donde, () => {
          ocupar(12000); visualBebe(a, k, yo); M.presencia({ vida: { acc: 'bebeAcc', q: a.m.id, k } });
          setTimeout(() => { M.accion(yo, 'recoge', .7); setTimeout(() => { ponerBebe(a, 'brazos', { quien: yo }); M.sonar('pop'); soltarOcu(); }, 420); }, k === 'banar' ? 4800 : 4300);
        });
      });
    }
    // Lo que se ve (en los dos celulares): biberón, pañal al bote, burbujas, arrullo
    function visualBebe(a, k, quien) {
      const pa = quien.p;
      if (k === 'comer') {
        const b = new THREE.Group(); malla(geo('cil', .07, .07, .26, 12), mat('#ffffff', { op: .85 }), 0, 0, 0, b); malla(geo('cil', .065, .065, .17, 12), '#fff7e0', 0, -.04, 0, b); malla(geo('cil', .075, .075, .05, 12), '#ff8fb8', 0, .14, 0, b); malla(geo('cil', .02, .04, .07, 8), '#f2c38a', 0, .2, 0, b);
        // El biberón va sostenido frente a la boquita (sin atravesar a nadie) y la mano de quien la carga lo sujeta
        const cab = a.p && a.p.cabeza; if (cab) { b.scale.setScalar(1.5); b.position.set(0, .02, .42); b.rotation.x = -Math.PI / 2 - .45; cab.add(b); } else { b.position.set(0, -.5, .1); b.rotation.x = -1.9; pa.brazoD.add(b); } a.biberon = M.reloj + 4;
        const iv = setInterval(() => M.particulas('🍼', a.raiz.position.clone().setY(1.6), 1, .2), 900);
        setTimeout(() => { clearInterval(iv); b.parent && b.parent.remove(b); M.particulas('💞', a.raiz.position.clone().setY(1.6), 6, .3); M.burbuja(a.raiz, '*burp* 😊', 1600, 1.2); }, 4000);
      } else if (k === 'jugar') {
        quien.arrulla = M.reloj + 4; const iv = setInterval(() => M.particulas(Math.random() < .5 ? '🎶' : '💞', a.raiz.position.clone().setY(1.7), 1, .35), 500); setTimeout(() => clearInterval(iv), 4000);
        M.burbuja(a.raiz, 'jiji 😊', 1800, 1.2);
      } else if (k === 'banar') {
        const [tx, , tz] = LUGAR_B.tina();   // quien la baña solo se queda ahí junto a la tina (sin hacer movimientos raros)
        const iv = setInterval(() => M.particulas('🫧', V3(tx + (Math.random() - .5) * .8, 1, tz + (Math.random() - .5) * .6), 2, .3), 260);
        setTimeout(() => { clearInterval(iv); M.particulas('✨', V3(tx, 1.2, tz), 10, .35); }, 4600);
      } else if (k === 'panal') {
        // 1) le quita el pañal sucio, 2) lo tira al bote (se abre la tapa), 3) le pone uno nuevo
        const [cx, cy, cz] = LUGAR_B.cambiador(); M.accion(quien, 'recoge', 1.2);
        const p0 = new THREE.Group(); malla(geo('esf', .13, 10, 8), '#f4f1ea', 0, 0, 0, p0).scale.set(1.1, .7, .9); malla(geo('caja', .1, .02, .12), '#ffd34d', 0, .08, 0, p0);
        p0.position.set(cx, cy + .14, cz + .3); S.add(p0);
        const mano = new THREE.Vector3(), boca = V3(BOTE[0], .62, BOTE[1]);
        setTimeout(() => { quien.p.brazoD.add(p0); p0.position.set(0, -.52, .08); }, 900);
        setTimeout(() => { const r0 = quien.raiz.rotation.y; quien.raiz.rotation.y = Math.atan2(BOTE[0] - quien.raiz.position.x, BOTE[1] - quien.raiz.position.z); quien.giroPanal = r0; tapaAbierta = 1; if (quien === yo) sumar('_basuraP', 1, 6); M.accion(quien, 'saluda', .5); }, 1500);
        setTimeout(() => {
          p0.getWorldPosition(mano); quien.p.brazoD.remove(p0); S.add(p0); p0.position.copy(mano); const t0 = performance.now();
          const vuela = () => { const u = Math.min(1, (performance.now() - t0) / 650); p0.position.set(mano.x + (boca.x - mano.x) * u, mano.y + (boca.y - mano.y) * u + Math.sin(u * Math.PI) * .7, mano.z + (boca.z - mano.z) * u); p0.rotation.x += .25;
            if (u < 1) requestAnimationFrame(vuela); else { S.remove(p0); M.sonar('pop'); M.particulas('💨', boca.clone().setY(.9), 3, .2); setTimeout(() => { tapaAbierta = 0; }, 350); } };
          vuela();
        }, 2000);
        setTimeout(() => { if (quien.giroPanal !== undefined) { quien.raiz.rotation.y = quien.giroPanal; delete quien.giroPanal; } M.accion(quien, 'recoge', 1.4); }, 2900);
        setTimeout(() => { M.particulas('✨', V3(cx, cy + .4, cz + .3), 8, .25); M.particulas('🧷', V3(cx, cy + .5, cz + .3), 2, .2); M.burbuja(a.raiz, '¡Limpiecita! ✨', 1500, 1.2); }, 3700);
      }
    }
    // Las posturas de la bebé (acostada, sentada, gateando, en brazos) y los brazos de quien la carga
    const rot = (o, x, y, z) => o && o.rotation.set(x, y, z);
    function postura(a, modo, t, dormida) {
      const p = a.p; p.cuerpo.position.set(0, 0, 0); p.cuerpo.rotation.set(0, 0, 0); if (p.cabeza) p.cabeza.rotation.set(0, 0, 0);
      const s = Math.sin(t * .9), q = dormida ? 0 : 1;
      if (modo === 'acostada') {
        p.g.rotation.set(-Math.PI / 2, 0, 0); p.g.position.set(0, LADO_B, 0);
        rot(p.piernaI, -.55 + s * .35 * q, 0, .1); rot(p.piernaD, -.55 - s * .35 * q, 0, -.1);
        rot(p.brazoI, -.5 - Math.sin(t * 1.3) * .4 * q, 0, .9); rot(p.brazoD, -.5 + Math.sin(t * 1.1) * .4 * q, 0, -.9);
        if (p.cabeza) p.cabeza.rotation.set(0, dormida ? .3 : Math.sin(t * .4) * .25, 0);
      } else if (modo === 'brazos') {
        p.g.rotation.set(-Math.PI / 2 + .35, 0, 0); p.g.position.set(0, 0, 0);
        rot(p.piernaI, -.8, 0, .1); rot(p.piernaD, -.8, 0, -.1); rot(p.brazoI, -.9 + s * .15, 0, .5); rot(p.brazoD, -.9 - s * .15, 0, -.5);
      } else if (modo === 'gatea') {
        const w = Math.sin(t * 5);
        // en cuatro patitas: espalda casi horizontal, manitas abajo, rodillas en el piso y la carita viendo al frente
        const G = window._gat || [1.42, .2, -.12, -1.42, .3, -1.0, .28, -1.15];
        p.g.rotation.set(G[0], 0, Math.sin(t * 2.5) * .04); p.g.position.set(0, G[1] + Math.abs(w) * .012, G[2]);
        rot(p.brazoI, G[3] + w * G[4], 0, .12); rot(p.brazoD, G[3] - w * G[4], 0, -.12); rot(p.piernaI, G[5] - w * G[6], 0, .12); rot(p.piernaD, G[5] + w * G[6], 0, -.12);
        if (p.cabeza) p.cabeza.rotation.set(G[7] + Math.sin(t * 2.5) * .05, Math.sin(t * 1.3) * .15, 0);
      } else {   // sentadita
        p.g.rotation.set(0, 0, 0); p.g.position.set(0, -.15, 0);
        rot(p.piernaI, -1.45, 0, .25); rot(p.piernaD, -1.45, 0, -.25);
        rot(p.brazoI, -.7 + Math.sin(t * 2) * .35, 0, .3); rot(p.brazoD, -.7 - Math.sin(t * 2.3) * .35, 0, -.3);
        p.cuerpo.rotation.z = Math.sin(t * .8) * .05;
      }
    }
    // Acostada con el cuerpo centrado en (x, z): la raíz va en los pies
    const acostarEn = (a, x, y, z, ry) => { a.raiz.position.set(x + Math.sin(ry) * LARGO_B / 2, y, z + Math.cos(ry) * LARGO_B / 2); a.raiz.rotation.y = ry; };
    // Gatear: el camino sale igual en los dos celulares (depende de la hora)
    function gateo(a, cx, cz, t) {
      const per = 9000, k = Math.floor(Date.now() / per), u = (Date.now() % per) / per, id = a.m.id.charCodeAt(1) || 1;
      const pt = (n) => { const r = azar(n * 7919 + id * 131)(); const ang = r * Math.PI * 2, d = .35 + azar(n * 104729 + id)() * .75; const x = cx + Math.cos(ang) * d, z = cz + Math.sin(ang) * d; return puntoLibre(x, z) ? [x, z] : [cx, cz]; };
      const [x0, z0] = pt(k), [x1, z1] = pt(k + 1), m = Math.min(1, u / .45), e = m * m * (3 - 2 * m);
      a.raiz.position.set(x0 + (x1 - x0) * e, 0, z0 + (z1 - z0) * e);
      const mov = m < 1 && Math.hypot(x1 - x0, z1 - z0) > .05;
      if (mov) a.raiz.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      return mov;
    }
    let tFotos = -9; M.animar((t) => { if (t - tFotos < 1.5) return; tFotos = t; for (const [id, g] of FOTOS_N) { const a = fam[id]; g.visible = !!a; if (a) ponerRetrato(g, a.tipo === 'bebe' ? (reciente(a) ? 'recien' : 'bebe') : 'nina', id); } });
    const tmpV = new THREE.Vector3();
    function ponerEnBrazos(a, t) {
      const q = a.bb.quien; q.raiz.updateMatrixWorld(true); q.p.g.localToWorld(tmpV.set(LARGO_B / 2 - .05, .86, .42));
      a.raiz.position.copy(tmpV); a.raiz.rotation.set(0, q.raiz.rotation.y + Math.PI / 2 + (q.arrulla > M.reloj ? Math.sin(t * 4) * .12 : 0), 0);
      a.raiz.visible = q.raiz.visible; if (a.lab) a.lab.visible = false; postura(a, 'brazos', t);
      // Recién nacida: envuelta en su cobijita, acostadita sobre los brazos y con la cabeza en el codo
      const nb = reciente(a); if (nb && !a.cobija) { const ws = new THREE.Vector3(); a.p.g.getWorldScale(ws); const c = new THREE.Group();
        const cu = malla(geo('esf', 1, 18, 12), '#ffd1e6', 0, .3 / ws.y, -.01 / ws.z, c); cu.scale.set(.2 / ws.x, .36 / ws.y, .19 / ws.z);
        const bo = malla(geo('toro', .15 / ws.x, .035 / ws.x, 8, 18), '#ffffff', 0, .6 / ws.y, 0, c); bo.rotation.x = Math.PI / 2;
        for (const [x, y] of [[-.06, .38], [.07, .22], [-.04, .12]]) malla(geo('esf', .025 / ws.x, 6, 5), '#ffffff', x / ws.x, y / ws.y, .18 / ws.z, c);
        a.p.g.add(c); a.cobija = c; }
      if (a.cobija) a.cobija.visible = nb; if (nb) a.raiz.position.y += .13;
      if (nb) { a.p.g.rotation.set(-Math.PI / 2 + .2, 0, 0); for (const b of [a.p.piernaI, a.p.piernaD, a.p.brazoI, a.p.brazoD]) b && b.rotation.set(0, 0, 0); if (a.p.cabeza) a.p.cabeza.rotation.set(-.15, 0, 0); }
    }
    M.animar((t, dt) => {
      for (const a of Object.values(fam)) {
        if (a.tipo !== 'bebe' || !a.p) continue;
        const it = st()[a.m.id] || {};
        if (!a.bb) a.bb = { m: reciente(a) ? 'moises' : 'tapete' };
        const chiquita = reciente(a);
        if (it.lugar && it.lugar.startsWith('carro:')) { a.bb = { m: 'auto' }; continue; }      // en el carro la acomoda su sillita
        if (a.bb.m === 'auto') a.bb = { m: 'piso', x: a.raiz.position.x, z: a.raiz.position.z, ry: 0 };
        const b = a.bb;
        if (it.lugar && it.lugar !== 'casa') continue;
        a.raiz.visible = true; a.destino = null; if (a.lab) a.lab.visible = b.m !== 'brazos';
        if (a.babero) a.babero.visible = b.m === 'sillaAlta';
        if (a.cobija && b.m !== 'brazos') a.cobija.visible = false;
        if (b.m === 'brazos') { ponerEnBrazos(a, t); continue; }
        if (LUGAR_B[b.m]) {
          const [x, y, z, ry] = LUGAR_B[b.m](a);
          if (a.p && a.p.cuerpo) baberoEn(a).visible = b.m === 'sillaAlta';
          if (b.m === 'sillaAlta' || b.m === 'tina') { a.raiz.position.set(x, y, z); a.raiz.rotation.y = ry; postura(a, 'sentada', t); }
          else { acostarEn(a, x, y, z, ry); postura(a, 'acostada', t, b.dorm); if (b.dorm && Math.floor(t / 1.6) !== Math.floor((t - dt) / 1.6)) M.particulas('💤', V3(x, y + .7, z), 1, .2); }
          continue;
        }
        // En el piso (mantita) o en el tapete de juegos
        const cx = b.m === 'piso' ? b.x : TAPETE[0], cz = b.m === 'piso' ? b.z : TAPETE[1];
        if (chiquita) { acostarEn(a, cx, .03, cz, b.ry || 0); postura(a, 'acostada', t); if (!a.manta) { a.manta = new THREE.Mesh(geo('plano', .75, 1.05), mat('#ffd1e6')); a.manta.rotation.x = -Math.PI / 2; S.add(a.manta); } a.manta.visible = true; a.manta.position.set(cx, .03, cz); a.manta.rotation.z = b.ry || 0; continue; }
        if (a.manta) a.manta.visible = false;
        const mov = gateo(a, cx, cz, t); postura(a, mov ? 'gatea' : 'sentada', mov ? t : t);
      }
      for (const a of Object.values(fam)) if (a.manta && (a.tipo !== 'bebe' || !a.bb || a.bb.m !== 'piso' || !reciente(a))) a.manta.visible = false;
      { for (const [id, k] of Object.entries(SILLA_NINA)) { const b = !!(fam[id] && anios(id) < 4); SILLAS_C[k].alta.visible = b; SILLAS_C[k].normal.visible = !b; } const g = hayGateo(); for (const o of tapeteJ) o.visible = g; }
      // Quien carga a la bebé la sostiene con los dos brazos
      for (const q of [yo, el]) {
        if (!bebeCargada(q)) continue; const p = q.p, w = q.arrulla > M.reloj ? Math.sin(t * 4) : 0;
        const chiq = Object.values(fam).some(a => a.bb && a.bb.m === 'brazos' && a.bb.quien === q && reciente(a));
        if (chiq) { p.brazoI.rotation.set(-1.25, 0, .78); p.brazoD.rotation.set(-1.3, 0, -.72); } else { p.brazoI.rotation.set(-1.05, 0, .62); p.brazoD.rotation.set(-1.15, 0, -.5); } p.cuerpo.rotation.z = w * .06;
        if (fam && Object.values(fam).some(a => a.biberon > M.reloj && a.bb && a.bb.quien === q)) p.brazoD.rotation.set(-1.6, 0, -.85);
      }
    });
    function crearMiembro(m, tipo) {
      const raiz = new THREE.Group(); let p = null;
      if (tipo === 'nina' || tipo === 'bebe') { const o = Object.assign({}, m.o); const rn = (st()._ropaNinas || {})[m.id]; if (rn) o.ropa = rn; if (tipo === 'bebe') { o.esc = .5; o.panal = true; o.peinado = 'bebe'; } p = MN.nina(o); raiz.add(p.g); }
      else { const lk = st()['_look_' + tipo] || {}; const an = crearMascota(tipo, lk.id, lk); const w = new THREE.Group(); w.add(an); w.rotation.y = -Math.PI / 2; raiz.add(w); }   // la cabeza hacia donde camina
      raiz.userData.miembro = m.id; raiz.traverse(o => { if (o.isMesh) o.castShadow = true; });
      return { perfil: m.id, p, raiz, lab: null, estado: 'quieta', hasta: 0, t: Math.random() * 9, destino: null, vel: tipo === 'bebe' ? 1.4 : tipo === 'perro' ? 3.8 : 2.6, m, tipo, timers: [] };
    }
    const tipoDe = (id) => MIEMBROS.find(x => x.id === id).tipo || edad(id, etapa());
    function ponerEtiqueta(a) { if (a.lab) a.raiz.remove(a.lab); a.lab = M.etiqueta(nombre(a.m.id), a.tipo !== 'perro'); a.lab.position.y = a.p ? (a.tipo === 'bebe' ? 1.3 : 2.2 * (a.m.o.esc || 1) + .15) : 1.3; a.lab.scale.multiplyScalar(.7); a.raiz.add(a.lab); }

    /* ================= ESTADO COMPARTIDO ================= */
    let sel = null;
    const datos = M.compartido('vida11', (ids) => { for (const id of ids) alCambiar(id); pintarHud(); if (panelAbierto) pintarPanel(); });
    const st = () => datos.st.items;
    // Reloj compartido: cada 5 s quien está jugando guarda el tiempo; si nadie juega, no avanza (máximo 15 s de brinco)
    const J_INICIO = EPOCA + 13 * CICLO + DIA_MS / 14;   // empieza el lunes a las 8:00 am
    ahoraJ = () => { const R = st()._reloj; if (!R || !R.j) return J_INICIO; return R.j + Math.max(0, Math.min(15000, Date.now() - R.t)); };
    let tRel = -9; M.animar((t) => { if (t - tRel < 5) return; tRel = t; datos.poner('_reloj', { j: Math.round(ahoraJ()) }); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tRel = -9; });
    const etapa = () => (st()._historia && st()._historia.e) || 0;
    const inv = () => Object.assign({}, INV0, (st()._inv || {}).v || {});
    function gastar(cambios) { const v = inv(); for (const [k, n] of Object.entries(cambios)) { if ((v[k] || 0) + n < 0) return false; } for (const [k, n] of Object.entries(cambios)) v[k] = (v[k] || 0) + n; datos.poner('_inv', { v }); return true; }
    const nombre = (id) => { const n = st()._nombres; return (n && n[id]) || MIEMBROS.find(x => x.id === id).nombre; };
    function valores(id) {
      const a = fam[id], it = st()[id] || {}, ahora = ahoraJ(), base = it.tv || ahora, out = {};
      for (const [k, , r] of NEC[a.tipo]) { const v = it.v ? it.v[k] : 85; out[k] = Math.max(0, Math.min(100, (v ?? 85) - r * (ahora - base) / H)); }
      return out;
    }
    function cambiar(id, sube, extra = {}) {
      const v = valores(id); for (const [k, x] of Object.entries(sube)) if (k in v) v[k] = Math.min(100, (k === 'feliz' && x < 100 ? v[k] + x : x));
      datos.poner(id, Object.assign({}, st()[id] || {}, { v: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.round(x)])), tv: ahoraJ() }, extra));
    }
    // Quién vive en la casa según la historia
    function armarFamilia() {
      const e = etapa(), estan = HISTORIA[Math.min(e, HISTORIA.length - 1)].fam;
      for (const m of MIEMBROS) {
        const debe = estan.includes(m.id), tipo = m.tipo || edad(m.id, e), a = fam[m.id];
        if (a && (!debe || a.tipo !== tipo)) { S.remove(a.raiz); M.avatares.splice(M.avatares.indexOf(a), 1); delete fam[m.id]; }
        if (debe && !fam[m.id]) {
          const n = crearMiembro(m, tipo); fam[m.id] = n; if (/^n\d$/.test(m.id) && (st()[m.id] || {}).nace === undefined) setTimeout(() => { if ((st()[m.id] || {}).nace === undefined) datos.poner(m.id, Object.assign({}, st()[m.id] || {}, { nace: ahoraJ() - (tipo === 'nina' ? CICLO * 10 : 0) })); }, 50); M.avatares.push(n);
          const it = st()[m.id] || {};
          n.raiz.position.set(m.casa[0], 0, m.casa[1]); S.add(n.raiz); ponerEtiqueta(n);
          n.raiz.visible = !it.lugar || it.lugar === 'casa';
        }
      }
      const hayBebe = estan.some(id => (MIEMBROS.find(x => x.id === id).tipo || edad(id, e)) === 'bebe');   // la cuna está siempre que haya una bebé
      for (const [id, k] of Object.entries(camas)) { k.visible = estan.includes(id) || (id === 'n3' && hayBebe); bloquearCama(id, k.visible); }
      for (const [id, n] of Object.entries(nombresPared)) n.visible = estan.includes(id);

      platosMascotas[0].visible = estan.includes('gato'); platosMascotas[1].visible = estan.includes('perro');
      panza.visible = !!HISTORIA[Math.min(e, HISTORIA.length - 1)].parto;
    }
    function alCambiar(id) {
      if (id === '_historia') { armarFamilia(); if (typeof pintarArenero === 'function') pintarArenero(); if (typeof pintarRefugio === 'function') pintarRefugio(); return; }
      if (id.startsWith('_look_')) { const t = id.slice(6); if (fam[t]) { S.remove(fam[t].raiz); M.avatares.splice(M.avatares.indexOf(fam[t]), 1); delete fam[t]; } armarFamilia(); pintarRefugio(); return; }
      if (id === '_nombres') { for (const a of Object.values(fam)) ponerEtiqueta(a); return; }
      if (id === '_trastes') { pintarTrastes(); return; }
      if (id === '_ropaSucia') { pintarCesto(); return; }
      if (id === '_basura' || id === '_basuraP') { pintarBolsas(); return; }
      if (id === '_fotosTk') { pintarCuadros(); return; }
      if (id === '_prologo') { vestidoBoda = null; return; }
      if (id.startsWith('_tiradero')) { pintarTiradero(); return; }
      if (id.startsWith('_deco_')) { dibujarDeco(id, st()[id]); return; }
      if (id.startsWith('_jug_')) { pintarJuguetes(); return; }
      if (id === '_ropa_brittani') { vestir('brittani'); guardarCloset('brittani'); return; }
      if (id === '_ropa_lalito') { vestir('lalito'); guardarCloset('lalito'); return; }
      if (id === '_ropaNinas') { for (const k of ['n1', 'n2', 'n3']) if (fam[k]) { S.remove(fam[k].raiz); M.avatares.splice(M.avatares.indexOf(fam[k]), 1); delete fam[k]; } armarFamilia(); return; }
      if (id === '_decoInv') { pintarDecorar(); return; }
      if (id.startsWith('_pedido_')) { pintarPaquetes(); return; }
      if (id === '_jengibre' || id.startsWith('_jdulce_')) { pintarJengibre(); pintarModoJ(); return; }
      if (id === '_mesa') { pintarMesa(); return; }
      if (id === '_arenero') { pintarArenero(); return; }
      if (id === '_cocina') { pintarModoCocina(); fogonReceta(); return; }
      const a = fam[id]; if (!a) return;
      const it = st()[id] || {};
      if (!a.enViaje) a.raiz.visible = !it.lugar || it.lugar === 'casa';
    }
    armarFamilia();

    /* ---------- Quehaceres: juguetes, ropa, basura y trastes ---------- */
    const LUGARES = [[-8.4, 2.2], [-3.6, 6.6], [-3.2, 1.2], [3, 6.6], [8.4, 7], [-7.4, -4], [-4, -3.4], [6.2, -4], [1.4, -4.6], [-4.8, 4.6], [2.8, 2.2], [9, 2]];
    const TIPOS = [['juguete', '🧸', 'Recoger el juguete'], ['ropa', '👕', 'Recoger la ropa sucia'], ['basura', '🗑️', 'Sacar la basura'], ['charco', '🧽', 'Limpiar el piso'], ['popo', '💩', 'Recoger la popó']];
    const tiradero = new THREE.Group(); S.add(tiradero);
    function modeloTiradero(tipo, r) {
      const g = new THREE.Group();
      if (tipo === 'juguete') { malla(geo('esf', .22, 12, 10), ['#ff6f91', '#4dd2ff', '#ffd34d'][r % 3], 0, .22, 0, g); malla(geo('caja', .3, .3, .3), ['#2fbf71', '#ff8c2e', '#8a5cd6'][r % 3], .45, .15, .2, g); malla(geo('caja', .25, .25, .25), '#e0263d', .2, .12, -.35, g); }
      else if (tipo === 'ropa') { for (let i = 0; i < 3; i++) { const p = malla(geo('caja', .7, .08, .5), ['#7fb2ec', '#ff8fb8', '#ffffff'][i], (i - 1) * .2, .05 + i * .06, i * .1, g); p.rotation.y = i; } }
      else if (tipo === 'basura') { malla(geo('esf', .35, 12, 10), '#2b2b33', 0, .35, 0, g); malla(geo('cono', .1, .25, 6), '#2b2b33', 0, .75, 0, g); }
      else if (tipo === 'popo') { for (let i = 0; i < 3; i++) malla(geo('esf', .16 - i * .04, 10, 8), '#6e4426', 0, .1 + i * .13, 0, g); }
      else { const c = new THREE.Mesh(geo('circ', .7, 16), mat(tipo === 'pipi' ? '#f2e27a' : '#a8d8f0', { op: .7, brillo: 120 })); c.rotation.x = -Math.PI / 2; c.position.y = .05; c.scale.set(1, .7, 1); g.add(c); }
      return g;
    }
    // Juguetes tirados solo cuando ya hay una bebé que gatea (o niñas)
    const hayGateo = () => ['n1', 'n2', 'n3'].some(id => fam[id] && (fam[id].tipo !== 'bebe' || !reciente(fam[id])));
    const tirados = () => Object.entries(st()).filter(([k, v]) => k.startsWith('_tiradero_') && !v.borrado && !v.limpio && (v.tipo !== 'juguete' || hayGateo()));
    // Lo que el otro ya está limpiando (no se ofrece dos veces)
    const tomadoPorOtro = (v) => !!(v && v.tomado && v.tomado !== M.PERFIL && Date.now() - (v.tomadoT || 0) < 30000);
    function pintarTiradero() {
      tiradero.clear();
      for (const [id, v] of tirados()) { const o = modeloTiradero(v.tipo, v.r || 0); o.position.set(v.x, 0, v.z); o.userData.tiradero = id; tiradero.add(o); }
    }
    // El lavadero se va llenando: pilas de platos, vasos y hasta la olla
    function pintarTrastes() { trastes.clear(); const n = Math.min(18, (st()._trastes || {}).n || 0);
      const cols = ['#ffffff', '#ffd1e6', '#cfe6ff', '#fff3c4'];
      for (let i = 0; i < n; i++) { const pila = i % 3, h = Math.floor(i / 3);
        if (pila < 2) { const pl = malla(geo('cil', .24, .19, .045, 14), cols[(i + h) % 4], -.22 + pila * .4, .03 + h * .055, (h % 2) * .04 - .02, trastes); pl.rotation.z = (h % 2 ? .06 : -.05); }
        else { const v = malla(geo('cil', .08, .06, .2, 10), cols[(h + 1) % 4], .32 + (h % 2) * .12, .1 + Math.floor(h / 2) * .05, -.15 + (h % 3) * .15, trastes); v.rotation.z = h % 2 ? .4 : 0; } }
      if (n >= 9) { const o = MN.olla('#7a8590'); o.scale.setScalar(.45); o.position.set(.1, .2 + Math.floor(n / 3) * .05, .2); o.rotation.z = .35; trastes.add(o); }
      if (n >= 12) malla(geo('caja', .5, .03, .12), '#c9ced8', -.1, .45, -.25, trastes).rotation.z = .5; }
    // El cesto de la ropa sucia se va llenando (y se desborda si no lavan)
    function pintarCesto() { cestoRopa.clear(); const n = Math.min(16, (st()._ropaSucia || {}).n || 0), cols = ['#2a2a33', '#ff6f91', '#7fb2ec', '#c0263d', '#ffffff', '#ffd34d', '#2fbf71', '#c98bff'];
      for (let i = 0; i < n; i++) { const a = i * 2.39, r = i < 9 ? .18 : .26, y = .12 + Math.min(i, 11) * .045 + (i > 11 ? (i - 11) * .02 : 0);
        const pr = malla(geo('caja', .3, .07, .24), cols[i % cols.length], Math.cos(a) * r * (i % 3 ? 1 : .4), y, Math.sin(a) * r * (i % 3 ? 1 : .4), cestoRopa); pr.rotation.set((i % 4) * .3, a, (i % 3) * .25); }
      if (n > 12) for (let k = 0; k < n - 12; k++) { const pr = malla(geo('caja', .28, .06, .22), cols[(k + 3) % cols.length], .4 + k * .08, .08 + k * .03, -.1 + k * .12, cestoRopa); pr.rotation.set(0, k, .5); } }
    pintarCesto(); pintarBolsas();
    // Días sin lavar: después de 3 días se vuelve misión obligatoria
    const DIA = () => reloj().dia, lavadoEl = (k) => (st()['_lav_' + k] || {}).d;
    const pendiente = (k) => k === 'trastes' ? ((st()._trastes || {}).n || 0) : k === 'ropa' ? ((st()._ropaSucia || {}).n || 0) : (((st()._basura || {}).n || 0) + ((st()._basuraP || {}).n || 0));
    const atrasado = (k) => pendiente(k) > 0 && lavadoEl(k) !== undefined && DIA() - lavadoEl(k) > 3;
    const marcar = (k) => datos.poner('_lav_' + k, { d: DIA() });
    const sumar = (id, n, max) => datos.poner(id, Object.assign({}, st()[id] || {}, { n: Math.min(max, ((st()[id] || {}).n || 0) + n) }));
    // Guardarropa: la ropa que cada quien ha usado (para cambiarse solitos cada día)
    function guardarCloset(pf) { if (pf !== M.PERFIL) return; const r = Object.assign({}, st()['_ropa_' + pf] || {}); delete r.t; delete r.por; delete r.auto; const k = JSON.stringify(r), c = (st()['_closet_' + pf] || {}).l || []; if (k === '{}' || c.includes(k)) return; datos.poner('_closet_' + pf, { l: [...c, k].slice(-8) }); }
    /* Ropa limpia con colores distintos: cada día y después de bañarse se ponen otro conjunto */
    const alAzar = (l, no) => { const f = l.filter(x => x !== no); return (f.length ? f : l)[Math.floor(Math.random() * (f.length ? f.length : l.length))]; };
    function ropaNueva(pf) {
      if (bodaHoy()) return;
      if (pf === 'lalito') { const r = Object.assign({}, ROPA_EL0, st()._ropa_lalito || {}); delete r.t; delete r.por;
        r.c = alAzar(ROPA_EL.c.map(x => x[1]), r.c); r.p = alAzar(ROPA_EL.p.map(x => x[1]), r.p); r.z = alAzar(ROPA_EL.z.map(x => x[1]), r.z);
        r.acc = 'nada';   // sin bufanda (se veía como cinturón)
        datos.poner('_ropa_lalito', Object.assign(r, { auto: 1 })); }
      else { const r = Object.assign({}, ROPA_ELLA0, st()._ropa_brittani || {}); delete r.t; delete r.por;
        r.top = alAzar(ROPA.top.filter(x => x.vestido !== 'largo').map(x => x.id), r.top);
        r.abajo = alAzar(ROPA.abajo.map(x => x.id), r.abajo); r.zapatos = alAzar(ROPA.zapatos.filter(x => !x.brillo).map(x => x.id), r.zapatos);
        if (Math.random() < .4) r.peinado = alAzar(ROPA.peinado.map(x => x.id), r.peinado);
        datos.poner('_ropa_brittani', Object.assign(r, { auto: 1 })); }
    }
    function cambiarseDiario() {
      for (const pf of ['lalito', 'brittani']) ropaNueva(pf);
      for (const av of [yo, el]) if (av.raiz.visible) M.particulas('✨', av.raiz.position.clone().setY(1.6), 8, .4);
    }
    // Cada día nuevo: se cambian de ropa (la sucia va al cesto) y la basura de la casa crece
    M.animar((t) => { if (Math.floor(t * 2) % 6) return;
      guardarCloset(M.PERFIL);
      const procesa = M.PERFIL === 'lalito' || !(M.enLinea() && M.otro && M.otro.escena === 'vida'); if (!procesa) return;
      for (const k of ['ropa', 'trastes', 'basura']) if (lavadoEl(k) === undefined) marcar(k);
      const d = DIA(), dc = (st()._diaCasa || {}).d; if (dc === d) return; datos.poner('_diaCasa', { d }); if (dc === undefined) return;
      const ninas = ['n1', 'n2', 'n3'].filter(id => fam[id]).length;
      sumar('_ropaSucia', 2 + ninas, 16); sumar('_basura', 1, 6); cambiarseDiario();
      M.aviso('🌅 ¡Buenos días! Se cambiaron de ropa y la sucia quedó en el cesto del área de lavado 🧺', 4200);
    });
    pintarTiradero(); pintarTrastes();
    // Cada 2 minutos aparece un tiradero nuevo (los niños y las mascotas desordenan)
    M.animar(() => {
      const ult = (st()._tirUlt || {}).tj || 0, ahora = ahoraJ();
      if (ahora - ult < 120000 || tirados().length >= 6) return;
      const r = azar(Math.floor(ahora / 120000))(), r2 = azar(Math.floor(ahora / 120000) + 7)();
      const libres = LUGARES.filter(([x, z]) => !tirados().some(([, v]) => Math.hypot(v.x - x, v.z - z) < 1));
      if (!libres.length) return;
      const posibles = TIPOS.slice(0, 4).filter(([k]) => k !== 'juguete' || hayGateo()), [x, z] = libres[Math.floor(r * libres.length)], tipo = posibles[Math.floor(r2 * posibles.length)][0];
      datos.poner('_tirUlt', { tj: ahora });
      datos.poner('_tiradero_' + Math.floor(ahora / 120000), { x, z, tipo, r: Math.floor(r * 9) });
    });
    const limpieza = () => Math.max(0, 100 - tirados().length * 12 - Math.min(5, (st()._trastes || {}).n || 0) * 4);

    /* ================= CAMINAR Y MANEJAR ================= */
    // Caminar a un lugar; si está en el otro piso, primero se usa la escalera
    function irA(a, x, z, fin, mirar) {
      const id = a.rutaId = (a.rutaId || 0) + 1, p = a.raiz.position;
      const de = arriba(p.x, p.z), va = arriba(x, z);
      if (de !== va) { const [bx, bz] = de ? ESC_ARRIBA : ESC_ABAJO; caminarA(a, id, bx, bz, () => escalera(a, !de, () => { if (a.rutaId === id) caminarA(a, id, x, z, fin, mirar); }, id)); return; }
      caminarA(a, id, x, z, fin, mirar);
    }
    function caminarA(a, id, x, z, fin, mirar) {
      const ruta = buscar(a.raiz.position.x, a.raiz.position.z, x, z) || [[x, z]];
      const paso = (i) => { if (a.rutaId !== id) return; if (i >= ruta.length) { if (mirar !== undefined) a.raiz.rotation.y = mirar; if (fin) fin(); return; } M.caminar(a, ruta[i][0], ruta[i][1], () => paso(i + 1)); };
      paso(0);
    }
    /* ---------- La escalera: se sube y se baja caminando por los escalones ---------- */
    const fundido = document.createElement('div'); fundido.style.cssText = 'position:fixed;inset:0;background:#120a05;opacity:0;pointer-events:none;transition:opacity .35s;z-index:40';
    document.body.appendChild(fundido);
    function escalera(a, subir, fin, id) {
      const esYo = a === yo, run = ESC.x1 - ESC.x0;
      if (!esYo) {   // la familia: sube o baja sin que se note el cambio de piso
        const [x, z] = subir ? ESC_ARRIBA : ESC_ABAJO; a.raiz.position.set(x, 0, z); a.destino = null; if (fin) fin(); return;
      }
      ocupado = 'escalera'; if (corriendo) ponerCorrer(false); yo.destino = null;
      const t0 = performance.now(), D = 1900;
      const ponerEn = (u) => { const x = ESC.x0 - .9 + (run + .9) * u, k = Math.max(0, Math.min(1, (x - ESC.x0) / run)); yo.raiz.position.set(x, k * ALTO, ESC.z); };
      const anim = (ida, alAcabar) => { const f = () => { const u = Math.min(1, (performance.now() - t1) / D); ponerEn(ida ? u : 1 - u); yo.base = 'camina'; if (u < 1) requestAnimationFrame(f); else alAcabar(); }; let t1 = performance.now(); f(); };
      const llegar = (x, z, ry) => { yo.raiz.position.set(x, 0, z); yo.raiz.rotation.y = ry; M.cam.target.set(x, 1.7, z); M.cam.yaw = ry + Math.PI; };
      if (subir) {
        yo.raiz.rotation.y = Math.PI / 2; M.cam.yaw = -Math.PI / 2 + .5;
        anim(true, () => {});
        setTimeout(() => { fundido.style.opacity = 1; }, D * .55);
        setTimeout(() => { llegar(ESC_ARRIBA[0], ESC_ARRIBA[1], -Math.PI / 2); yo.base = null; fundido.style.opacity = 0; ocupado = null; M.sonar('pop'); if (fin) fin(); }, D + 250);
      } else {
        yo.raiz.rotation.y = -Math.PI / 2; fundido.style.opacity = 1;
        setTimeout(() => { yo.raiz.rotation.y = -Math.PI / 2; ponerEn(1); M.cam.target.set(ESC.x1, ALTO, ESC.z); M.cam.yaw = Math.PI / 2 - .5; fundido.style.opacity = 0;
          anim(false, () => { yo.raiz.position.y = 0; yo.base = null; ocupado = null; if (fin) fin(); }); }, 380);
      }
    }
    const subirPiso = () => { const p = yo.raiz.position; if (Math.hypot(p.x - ESC_ABAJO[0], p.z - ESC_ABAJO[1]) > .6) irA(yo, ESC_ABAJO[0], ESC_ABAJO[1], () => escalera(yo, true)); else escalera(yo, true); };
    const bajarPiso = () => { const p = yo.raiz.position; if (Math.hypot(p.x - ESC_ARRIBA[0], p.z - ESC_ARRIBA[1]) > .6) irA(yo, ESC_ARRIBA[0], ESC_ARRIBA[1], () => escalera(yo, false)); else escalera(yo, false); };
    /* ---------- Ver una película en la sala de cine ---------- */
    { const x = cvC.getContext('2d'), copos = Array.from({ length: 60 }, (_, i) => [Math.random() * 512, Math.random() * 256, 1 + Math.random() * 2.5]); let ult = 0;
      const pintar = (t) => {
        const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0c1238'); g.addColorStop(1, '#3a2a6a'); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
        x.fillStyle = '#fff8dc'; x.beginPath(); x.arc(420, 60, 26, 0, 7); x.fill();
        x.fillStyle = '#f4f8ff'; x.beginPath(); x.moveTo(0, 210); x.quadraticCurveTo(140, 180, 280, 205); x.quadraticCurveTo(400, 225, 512, 195); x.lineTo(512, 256); x.lineTo(0, 256); x.fill();
        for (const [px, h] of [[60, 70], [110, 95], [455, 80], [495, 60]]) { x.fillStyle = '#1d4d3a'; x.beginPath(); x.moveTo(px, 215 - h); x.lineTo(px + h * .35, 215); x.lineTo(px - h * .35, 215); x.fill(); }
        const cx = 256 + Math.sin(t * .4) * 30;
        for (const [dx, c, alto] of [[-14, '#2b2b33', 62], [14, '#ff6fa6', 54]]) { x.fillStyle = c; x.fillRect(cx + dx - 9, 210 - alto, 18, alto); x.beginPath(); x.arc(cx + dx, 202 - alto, 11, 0, 7); x.fill(); }
        x.fillStyle = '#e0263d'; x.font = '28px sans-serif'; x.textAlign = 'center';
        for (let i = 0; i < 5; i++) { const k = (t * .25 + i / 5) % 1; x.globalAlpha = 1 - k; x.fillText('💞', cx + Math.sin(i * 2 + t) * 30, 130 - k * 110); } x.globalAlpha = 1;
        x.fillStyle = '#ffffff'; for (const c of copos) { c[1] += c[2] * .6; c[0] += Math.sin(t + c[2]) * .3; if (c[1] > 256) { c[1] = -4; c[0] = Math.random() * 512; } x.beginPath(); x.arc(c[0], c[1], c[2], 0, 7); x.fill(); }
        x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '700 22px Nunito, sans-serif'; x.fillText('Nuestra película 🎄 Brittybee & Lalito', 256, 30);
        tCine.needsUpdate = true;
      };
      pintar(0);
      M.animar((t) => {
        const p = yo.raiz.position, enCine = p.x > W(3) && p.x < W(11) && p.z > Zu(-9) && p.z < Zu(0);
        const viendo = sentado && sentado.cine;
        luzCine.intensity += ((viendo ? .08 : .55) - luzCine.intensity) * .06;
        if (enCine && !peli && t - ult > .08) { ult = t; pintar(t); }
      });
    }
    /* Películas del cine: los videos de su cumpleaños (y nuestra peli animada) */
    const V5 = '../../5-meses/videos/';
    const PELIS = [['anim', 'Nuestra película 🎄', null], ['mi-vida-de-colores', 'Mi vida de colores', 'Tú eres mi regalo más grande'], ['viernes-13', 'Viernes 13', 'Nuestro viernes 13 de buena suerte'], ['el-anillo', 'Para mi princesa · el anillo', 'Tu cumpleaños y tu anillo'], ['siempre-tu', 'Siempre tú', 'Para que nunca dudes'], ['consuelo', 'Para mi princesa', 'Para los días difíciles'], ['once-deseos', '11 deseos para ti', 'Nuestro 11:11']];
    let peli = null, video = null, texVideo = null;
    const panelPelis = document.createElement('div');
    panelPelis.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(640px,92vw);max-height:84vh;overflow:auto;background:rgba(20,14,34,.94);border:3px solid #ff8fb8;border-radius:18px;padding:12px 12px 10px;z-index:30;color:#fff;font:800 14px Nunito,sans-serif;display:none';
    panelPelis.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:17px">🎬 ¿Qué vemos?</b><button data-x="1" style="border:0;background:#ff8fb8;color:#22264a;border-radius:999px;padding:5px 12px;font:900 13px Nunito,sans-serif">Cerrar</button></div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">' +
      PELIS.map(([id, t, d], i) => `<button data-i="${i}" style="border:2px solid #ffffff33;border-radius:12px;overflow:hidden;padding:0;background:#2a1f3a;color:#fff;text-align:left;font:800 12.5px Nunito,sans-serif"><div style="aspect-ratio:16/9;background:${id === 'anim' ? 'linear-gradient(#0c1238,#3a2a6a)' : `#111 url(${V5}${id}.jpg) center/cover`};display:grid;place-items:center;font-size:30px">${id === 'anim' ? '🎄' : ''}</div><div style="padding:6px 8px">${t}${d ? `<br><small style="opacity:.7;font-weight:700">${d}</small>` : ''}</div></button>`).join('') + '</div>';
    document.body.appendChild(panelPelis);
    const botonPeli = document.createElement('button'); botonPeli.textContent = '🎬 Cambiar película';
    botonPeli.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);transform:translateX(-50%);z-index:20;border:3px solid #22264a;border-radius:999px;background:#fff;color:#22264a;font:900 14px Nunito,sans-serif;padding:8px 16px;box-shadow:0 3px 0 #22264a;display:none';
    document.body.appendChild(botonPeli);
    const verPelis = (si) => { panelPelis.style.display = si ? 'block' : 'none'; };
    botonPeli.onclick = (e) => { e.stopPropagation(); verPelis(true); M.sonar('pop'); };
    function ponerPeli(i) {
      const [id, t] = PELIS[i]; verPelis(false);
      if (id === 'anim') { peli = null; if (video) video.pause(); pantCine.material.map = tCine; pantCine.material.needsUpdate = true; M.aviso('🎬 ' + t, 1800); return; }
      if (!video) { video = document.createElement('video'); video.playsInline = true; video.setAttribute('playsinline', ''); video.crossOrigin = 'anonymous'; video.loop = true; texVideo = new THREE.VideoTexture(video); }
      video.src = V5 + id + '.mp4'; video.currentTime = 0; peli = id;
      video.play().then(() => M.aviso('🎬 ' + t + ' 🍿', 2000)).catch(() => M.aviso('No se pudo reproducir la película 😅', 2500));
      pantCine.material.map = texVideo; pantCine.material.needsUpdate = true;
    }
    panelPelis.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) { verPelis(false); return; } ponerPeli(+b.dataset.i); M.sonar('pop'); };
    M.animar(() => {
      const viendo = !!(sentado && sentado.cine && yo.base === 'sentada');
      botonPeli.style.display = viendo && panelPelis.style.display === 'none' ? 'block' : 'none';
      if (viendo && !panelPelis.dataset.visto) { panelPelis.dataset.visto = '1'; verPelis(true); }
      if (!viendo) { panelPelis.dataset.visto = ''; if (panelPelis.style.display === 'block' && !(sentado && sentado.cine)) verPelis(false); if (peli) { peli = null; if (video) video.pause(); pantCine.material.map = tCine; pantCine.material.needsUpdate = true; } }
    });
    /* ---------- Lavar la ropa: la lavadora gira y la ropa sale al tendedero ---------- */
    let lavando = false;
    function lavarRopa(remoto) {
      if (lavando) { if (!remoto) M.aviso('🧺 La lavadora ya está trabajando'); return; }
      if (!remoto && tomadoPorOtro(st()._lava)) { M.aviso(`🧺 ${M.NOMBRES[otroPerfil()]} ya está lavando la ropa 💞`); return; }
      if (!remoto && !((st()._ropaSucia || {}).n)) { M.aviso('🧺 El cesto está vacío: no hay ropa sucia'); return; }
      lavando = true; tendedero.userData.prendas.clear();
      if (!remoto) { datos.poner('_ropaSucia', { n: 0 }); marcar('ropa'); }
      if (!remoto) { manosLibres(); ocupado = 'lavar'; datos.poner('_lava', { tomado: M.PERFIL, tomadoT: Date.now() }); setTimeout(() => { if (ocupado === 'lavar') ocupado = null; }, 15000); }   // por si algo se atora, nunca te quedas congelado
      const llegar = (fin) => remoto ? fin() : irA(yo, LAVA[0], -6.9, fin);
      llegar(() => {
        if (!remoto) { yo.raiz.rotation.y = Math.PI; herramienta(yo, { i: 'canasta' }, 2.2); M.accion(yo, 'recoge', 2.2); M.presencia({ vida: { acc: 'lavarV' } }); }
        else herramienta(el, { i: 'canasta' }, 2.2);
        const t0 = performance.now();
        const giro = () => { const u = (performance.now() - t0) / 1000;
          puertaL.rotation.y = u < 1 ? -Math.min(1, u * 2) * 1.6 : u < 2.2 ? -1.6 : u < 2.8 ? -1.6 * (1 - (u - 2.2) / .6) : 0;
          if (u > 2.8 && u < 9) { tamborL.rotation.z += .35; if (Math.random() < .25) M.particulas('🫧', V3(LAVA[0] + (Math.random() - .5) * .6, 1.1, -7.6), 1, .2); }
          if (u < 9.2) requestAnimationFrame(giro); else terminar(); };
        giro();
        if (!remoto) setTimeout(() => { if (ocupado === 'lavar') ocupado = null; M.aviso('🫧 La lavadora está lavando… en un ratito la tiendes', 3000); }, 2900);
      });
      const terminar = () => {
        M.sonar('listo'); M.particulas('✨', V3(LAVA[0], 1.6, -7.6), 8, .3);
        const pr = tendedero.userData.prendas, cols = ['#ff8fb8', '#7fb2ec', '#ffd34d', '#ffffff', '#2fbf71', '#e0263d'];
        cols.forEach((c, i) => setTimeout(() => { const m = malla(geo('caja', .26, .4, .03), c, -.75 + i * .3, 1.33, 0, pr); m.scale.y = .1; const t0 = performance.now(); const f = () => { const u = Math.min(1, (performance.now() - t0) / 300); m.scale.y = .1 + .9 * u; if (u < 1) requestAnimationFrame(f); }; f(); }, 200 + i * 180));
        if (!remoto) { M.aviso('👕 ¡Ropa limpia! Ya quedó tendida', 2600); datos.poner('_lava', { tomado: null }); } lavando = false;
      };
    }
    // Bañarse: en la tina (baño de las niñas o el de la recámara) o en la regadera
    const TINA_P = [W(9.4), Zu(7.4)], REGADERA = [W(7.42), Zu(8.05)];   // la regadera de verdad (en el baño, no en el cuarto)
    // Traje de baño: él en shorts, ella con su traje de baño completo (se ve igual en los dos celulares)
    function trajeBano(av, on) {
      const p = av.p; if (!p) return;
      if (!on) { if (p.ropaAntes) { for (const [m, mt] of p.ropaAntes) m.material = mt; p.ropaAntes = null; } if (p.extrasBano) { for (const e of p.extrasBano) e.parent && e.parent.remove(e); p.extrasBano = null; } return; }
      if (p.ropaAntes) return;
      const ella = av.perfil === 'brittani', piel = mat(PIEL), traje = mat(ella ? '#ff6fa6' : '#2f8fd8'), enCab = new Set();
      if (p.cabeza) p.cabeza.traverse(m => enCab.add(m));
      p.ropaAntes = []; p.extrasBano = [];
      const dentro = (m, raiz) => { let g = m; while (g) { if (g === raiz) return true; g = g.parent; } return false; };
      p.g.traverse(m => {
        if (!m.isMesh || enCab.has(m) || !m.material || m.material.map) return;
        const hex = m.material.color && m.material.color.getHexString(); if (hex === new THREE.Color(PIEL).getHexString()) return;
        p.ropaAntes.push([m, m.material]);
        const pierna = dentro(m, p.piernaI) || dentro(m, p.piernaD), brazo = dentro(m, p.brazoI) || dentro(m, p.brazoD);
        m.material = (pierna || brazo) ? piel : (ella ? traje : piel);
      });
      for (const pg of [p.piernaI, p.piernaD]) { const sh = malla(geo('cil', ella ? .2 : .23, ella ? .2 : .22, ella ? .14 : .36, 12), traje, 0, ella ? -.06 : -.17, 0, pg); p.extrasBano.push(sh); if (!ella) { const r = malla(geo('cil', .235, .235, .05, 12), '#ffffff', 0, -.3, 0, pg); p.extrasBano.push(r); } }
    }
    // Vapor de la regadera: se empaña para que no se vea el cuerpo
    let vaporG = null;
    function vapor(on, x, z) {
      if (!vaporG) { vaporG = new THREE.Group(); const m = new THREE.MeshLambertMaterial({ color: 0xf4f8ff, transparent: true, opacity: .9, depthWrite: false });
        for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(geo('esf', .55 + (i % 3) * .12, 14, 10), m); b.position.set(Math.cos(i * 2.1) * .32, .5 + (i % 4) * .42, Math.sin(i * 2.1) * .32); vaporG.add(b); }
        const vid = new THREE.Mesh(geo('plano', 1.6, 2.3), new THREE.MeshLambertMaterial({ color: 0xeaf3ff, transparent: true, opacity: .85, side: THREE.DoubleSide })); vid.position.set(0, 1.15, -.85); vaporG.add(vid);
        S.add(vaporG); M.animar((t) => { if (vaporG.visible) vaporG.children.forEach((b, i) => { if (b.geometry.type === 'SphereGeometry') b.scale.setScalar(1 + Math.sin(t * 1.3 + i) * .08); }); }); }
      vaporG.visible = on; if (on) vaporG.position.set(x, 0, z);
    }
    function banarme(donde) {
      if (ocupado) return; manosLibres(); ocupado = 'bano'; if (corriendo) ponerCorrer(false);
      const fin = () => { yo.base = null; yo.p.g.position.y = 0; trajeBano(yo, false); vapor(false); if (ocupado === 'bano') { ocupado = null; ropaNueva(M.PERFIL); M.aviso('🛁 Ropa limpia y nueva ✨', 2200); } };
      setTimeout(() => { if (ocupado === 'bano') fin(); }, 20000);
      if (donde === 'regadera') {
        const [x, z] = REGADERA;
        irA(yo, x + .2, z - 1.6, () => {
          yo.raiz.position.set(x + .15, 0, z - .15); yo.raiz.rotation.y = Math.PI; trajeBano(yo, true); vapor(true, x + .15, z - .15); M.sonar('pop'); M.presencia({ vida: { acc: 'banoV', d: 'regadera', x: x + .15, z: z - .15 } });
          const t0 = performance.now(); const f = () => { const u = (performance.now() - t0) / 1000; if (Math.random() < .5) M.particulas('💧', V3(x + .15 + (Math.random() - .5) * .5, 2.5, z - .15), 1, .2); if (u > 2 && Math.random() < .08) M.particulas('🫧', V3(x + .15, 1.6, z - .15), 1, .25); if (u < 5.5) requestAnimationFrame(f); else { yo.raiz.position.set(x + .2, 0, z - 1.6); M.particulas('✨', V3(x + .2, 1.6, z - 1.6), 10, .35); M.aviso('🚿 ¡Bañadito y fresco!', 2000); fin(); } }; f();
        });
        return;
      }
      const [x, z, fz, ry] = donde === 'grande' ? [TINA_P[0], TINA_P[1], TINA_P[1] - 2, Math.PI] : [TINA[0], TINA[1], TINA[1] + 2, 0];
      irA(yo, x, fz, () => {
        yo.raiz.position.set(x, .45, z); yo.raiz.rotation.y = ry; yo.base = 'sentada'; yo.p.g.position.y = -.25; trajeBano(yo, true); M.sonar('pop'); M.presencia({ vida: { acc: 'banoV', d: donde } });
        const iv = setInterval(() => M.particulas('🫧', V3(x + (Math.random() - .5), 1.2, z + (Math.random() - .5) * .6), 2, .3), 280);
        setTimeout(() => { clearInterval(iv); yo.raiz.position.set(x, 0, fz); yo.raiz.rotation.y = ry + Math.PI; M.particulas('✨', V3(x, 1.6, fz), 10, .35); M.aviso('🛁 ¡Qué rico baño!', 2000); fin(); }, 5500);
      });
    }
    // Descansar en la cama matrimonial
    function descansar() {
      manosLibres();
      parar(yo); ocupado = 'sentado'; sentado = { x: CAMA_P[0] + 1.1, z: CAMA_P[1], ry: Math.PI / 2, cama: true };
      irA(yo, CAMA_P[0] + 3.1, CAMA_P[1], () => {
        if (!sentado || !sentado.cama) return;
        const lz = M.PERFIL === 'lalito' ? -.72 : .72;   // cada quien en su lado de la cama
        yo.raiz.rotation.order = 'YXZ'; yo.raiz.rotation.set(-Math.PI / 2, Math.PI / 2, 0); yo.raiz.position.set(CAMA_P[0] + .4, 1.05, CAMA_P[1] + lz);
        const iv = setInterval(() => { if (!sentado || !sentado.cama) { clearInterval(iv); return; } M.particulas('💤', V3(CAMA_P[0] - .6, 2, CAMA_P[1] + lz), 1, .4); }, 900);
      });
    }
    const parar = (a) => { a.rutaId = (a.rutaId || 0) + 1; a.destino = null; };
    let manejando = null, ultimoAuto = null;   // el carro que yo manejo y el último que usé
    let ocupado = null;             // una animación que no deja moverse (pescar, dejar a las niñas…)
    const trabajando = (pf) => { const w = st()['_trabajo_' + pf]; return !!(w && !w.cobrado); };
    const bloqueado = () => !!ocupado || trabajando(M.PERFIL);

    /* ---------- Cámara ---------- */
    const rayC = new THREE.Raycaster();
    M.ponerCamara({ target: V3(yo.raiz.position.x, 1.7, yo.raiz.position.z), yaw: 0, pitch: .42, dist: 9, min: 3, max: 22, pmin: .12, pmax: 1.25 });
    M.cam.ajuste = (pos, t) => {
      const cu = CUARTOS.find(c => t.x > c.x1 && t.x < c.x2 && t.z > c.z1 && t.z < c.z2);
      if (cu && pos.y > cu.alto - .3) pos.y = cu.alto - .3;
      if (pos.y < .6) pos.y = .6;
      const d = pos.clone().sub(t), L = d.length(); d.normalize(); rayC.set(t, d); rayC.far = L;
      const h = rayC.intersectObjects(muros, false)[0];
      if (h) pos.copy(t).addScaledVector(d, Math.max(.4, h.distance - .35));
    };
    let foco = null;   // cuando hay una animación, la cámara mira a ese punto
    let primera = false;   // vista en primera persona (decorar, cocinar, casa de jengibre)
    function ponerPrimera(on, yaw, pitch) {
      primera = on; yo.p.g.visible = !on;
      if (on) { Object.assign(M.cam, { min: .05, max: .05, dist: .05, pmin: -.7, pmax: 1.2 }); if (yaw !== undefined) M.cam.yaw = yaw; if (pitch !== undefined) M.cam.pitch = pitch; }
      else { Object.assign(M.cam, { min: 3, max: 22, dist: 8.5, pmin: .12, pmax: 1.25 }); if (M.cam.pitch < .3) M.cam.pitch = .42; }
      const b = document.querySelector('#bandeja [data-x="vista"]'); if (b) b.innerHTML = vistaBtn();
    }
    const vistaBtn = () => primera ? '<span class="e">👀</span><span class="n">Ver en 3ª persona</span>' : '<span class="e">🙂</span><span class="n">Ver en 1ª persona</span>';
    const joy = { activo: false, x: 0, y: 0 };
    M.animar((t, dt) => {
      const tg = M.cam.target;
      if ((manejando || copi) && vistaDentro) return;   // la cámara del conductor (o del copiloto) se acomoda junto con el carro
      let ox, oy, oz;
      if (primera && !foco) { const o = yo.raiz.position, a = yo.raiz.rotation.y; tg.set(o.x + Math.sin(a) * .25, 2.05 + o.y, o.z + Math.cos(a) * .25); if (joy.activo) { let d = a + Math.PI - M.cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); } return; }
      if (foco) { [ox, oy, oz] = foco; }
      else if (manejando || copi) { const c = manejando || copi; ox = c.x; oy = 2; oz = c.z; }
      else { const o = yo.raiz.position; ox = o.x; oy = 1.7; oz = o.z; }
      const k = Math.min(1, dt * (manejando || copi ? 10 : 7));
      tg.x += (ox - tg.x) * k; tg.z += (oz - tg.z) * k; tg.y += (oy - tg.y) * Math.min(1, dt * 4);
      if (M.arrastrando || foco) return;
      if (manejando || copi) {
        let d = (manejando || copi).ang + Math.PI - M.cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); M.cam.yaw += d * Math.min(1, dt * 2.5);
        M.cam.dist += (14 - M.cam.dist) * Math.min(1, dt * 2); M.cam.pitch += (.33 - M.cam.pitch) * Math.min(1, dt * 2);
      } else if (!foco) {
        const pp = yo.raiz.position, dentro = CUARTOS.some(c => pp.x > c.x1 && pp.x < c.x2 && pp.z > c.z1 && pp.z < c.z2);
        const dObj = dentro ? 8.5 : 11; M.cam.dist += (dObj - M.cam.dist) * Math.min(1, dt * .8);
        if (yo.destino && !joy.activo) { let d = yo.raiz.rotation.y + Math.PI - M.cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); M.cam.yaw += d * Math.min(1, dt * 1.4); }
      }
    });
    M.animar(() => { for (const a of [...Object.values(fam), el]) if (a.lab) a.lab.visible = a.raiz.visible && a.raiz.position.distanceTo(M.camera.position) > 4.5; });

    /* ---------- Joystick libre: aparece donde pones el dedo ---------- */
    const zona = $('zonaStick'), stick = $('stick'), bola = stick.firstElementChild;
    stick.hidden = false; stick.classList.add('libre');
    let centro = null, iniT = null;
    zona.onpointerdown = (e) => {
      zona.setPointerCapture(e.pointerId); centro = [e.clientX, e.clientY]; iniT = { x: e.clientX, y: e.clientY, t: performance.now() };
      joy.activo = true; joy.x = joy.y = 0; Object.assign(stick.style, { left: (e.clientX - 56) + 'px', top: (e.clientY - 56) + 'px', bottom: 'auto' }); stick.classList.add('on');
    };
    zona.onpointermove = (e) => { if (!joy.activo || !centro) return; let dx = (e.clientX - centro[0]) / 56, dy = (e.clientY - centro[1]) / 56; const L = Math.hypot(dx, dy); if (L > 1) { dx /= L; dy /= L; } joy.x = dx; joy.y = dy; bola.style.transform = `translate(${dx * 32}px, ${dy * 32}px)`; };
    zona.onpointerup = zona.onpointercancel = (e) => {
      const toque = iniT && Math.hypot(e.clientX - iniT.x, e.clientY - iniT.y) < 10 && performance.now() - iniT.t < 300;
      joy.activo = false; joy.x = joy.y = 0; centro = null; bola.style.transform = ''; yo.base = null; stick.classList.remove('on'); Object.assign(stick.style, { left: '', top: '', bottom: '' });
      if (toque && e.type === 'pointerup') M.tocarEn(e.clientX, e.clientY);
    };
    let corriendo = false; const salto = { v: 0, h: 0 };
    // Correr: se activa al tocar y se apaga solo cuando el personaje se detiene
    // Correr: con un solo toque se queda corriendo (mucho más rápido) hasta que el personaje se detiene
    const ponerCorrer = (si) => { corriendo = si; corrio = false; quietoDesde = 0; $('bCorrer').classList.toggle('on', si); yo.vel = si ? 7.2 : 3.6; };
    $('bCorrer').onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); if (corriendo || manejando || bloqueado()) return; ponerCorrer(true); M.sonar('pop'); };
    $('bCorrer').onclick = (e) => e.preventDefault();
    let quietoDesde = 0, corrio = false;
    $('bSaltar').onpointerdown = (e) => { e.preventDefault(); if (salto.h > 0 || manejando || bloqueado()) return; salto.v = 7.5; salto.h = .001; M.accion(yo, 'brinca', .7); M.sonar('pop'); };
    M.animar((t, dt) => { if (salto.h > 0) { salto.h += salto.v * dt; salto.v -= 22 * dt; if (salto.h <= 0) { salto.h = 0; salto.v = 0; } yo.p.g.position.y = salto.h; } });
    M.animar(() => { const ver = !manejando && !copi && !trabajando(M.PERFIL) && !modo && $('abajo').hidden; $('bSaltar').hidden = !ver; $('bCorrer').hidden = !ver; });
    const libreAuto = (x, z) => { const dg = Math.hypot(x - GLORIETA[0], z - GLORIETA[1]); if (dg < 3.4) return false; if (dg < 8) return true; return libreAuto0(x, z); };
    const libreAuto0 = (x, z) => puntoLibre(x, z) || (z > CALLE_Z - 3.2 && z < CALLE_Z + 3.2 && x > -10 && x < 222) || (Math.abs(x - CAMINO_X) < 2.6 && z > 12 && z < CALLE_Z);
    M.animar((t, dt) => {
      if (copi) return;   // de copiloto no se camina
      if (manejando) {
        const a = manejando;
        // Volante: ◀ ▶ a la izquierda · Pedales: freno y acelerador a la derecha · Reversa: dejar el freno apretado ya parado
        const giroObj = (ctl.der ? 1 : 0) - (ctl.izq ? 1 : 0);
        a.giro += (giroObj - a.giro) * Math.min(1, dt * 5);
        if (ctl.acel && !ctl.freno) {
          frenoQuieto = 0;
          if (a.vel < -.3) a.vel = Math.min(0, a.vel + 18 * dt);
          else a.vel = Math.min(a.max, a.vel + (a.max - a.vel) * Math.min(1, dt * .8) + (a.vel < 3 ? 4 * dt : 0));
        } else if (ctl.freno) {
          if (a.vel > .3) { a.vel = Math.max(0, a.vel - 22 * dt); frenoQuieto = 0; }
          else { frenoQuieto += dt; if (frenoQuieto > .5 || a.vel < -.3) a.vel += (-a.max * .35 - a.vel) * Math.min(1, dt * 1.3); else a.vel = 0; }
        } else { frenoQuieto = 0; a.vel *= Math.max(0, 1 - dt * .5); if (Math.abs(a.vel) < .25) a.vel = 0; }
        a.cambio = a.vel < -.2 ? 'R' : (a.vel > .2 || ctl.acel) ? 'D' : 'P';
        if (Math.abs(a.vel) > .3) a.ang -= a.giro * dt * 1.9 * Math.sign(a.vel) * Math.min(1, Math.abs(a.vel) / 6);
        const nx = a.x + Math.sin(a.ang) * a.vel * dt, nz = a.z + Math.cos(a.ang) * a.vel * dt;
        const fx = nx + Math.sin(a.ang) * 3 * Math.sign(a.vel || 1), fz = nz + Math.cos(a.ang) * 3 * Math.sign(a.vel || 1);
        if (libreAuto(fx, fz) && libreAuto(nx, nz)) { a.x = nx; a.z = nz; } else a.vel *= -.25;
        ponerAuto(a); tablero(a);
        if (vistaDentro) {   // la cámara va sentada en el lugar del conductor
          a.obj.updateMatrixWorld(true); const ojo = a.obj.localToWorld(a.ojo.clone()); M.cam.target.copy(ojo);
          const frente = a.ang + Math.PI;
          if (M.arrastrando) { let d = M.cam.yaw - frente; d = Math.atan2(Math.sin(d), Math.cos(d)); mirar = Math.max(-1.3, Math.min(1.3, d)); }
          else mirar *= Math.max(0, 1 - dt * 1.5);
          M.cam.yaw = frente + mirar; if (!M.arrastrando) M.cam.pitch += (.08 - M.cam.pitch) * Math.min(1, dt * 3);
        }
        return;
      }
      if (ocupado === 'sentado' && joy.activo && Math.hypot(joy.x, joy.y) > .45) levantarse();
      const L = joy.activo && !bloqueado() ? Math.hypot(joy.x, joy.y) : 0;
      if (L < .15) { if (yo.base === 'corre' || yo.base === 'camina') yo.base = null; if (corriendo && !yo.destino) { if (!quietoDesde) quietoDesde = performance.now(); else if (performance.now() - quietoDesde > (corrio ? 650 : 6000)) ponerCorrer(false); } return; }
      quietoDesde = 0; if (corriendo) corrio = true;
      parar(yo);
      const s = Math.sin(M.cam.yaw), c = Math.cos(M.cam.yaw);
      const mx = joy.x * c + joy.y * s, mz = -joy.x * s + joy.y * c, v = (corriendo ? 8 : 4) * (corriendo ? 1 : Math.min(1, L)) * dt, p = yo.raiz.position;
      const nx = p.x + mx * v, nz = p.z + mz * v;
      if (puertaCerrada(nx, nz, p.x, p.z)) { /* la puerta está cerrada: hay que abrirla */ }
      else if (!puntoLibre(p.x, p.z)) { p.x = nx; p.z = nz; }   // quedó encimado en un mueble: que pueda salir
      else if (puntoLibre(nx, nz)) { p.x = nx; p.z = nz; } else if (puntoLibre(nx, p.z)) p.x = nx; else if (puntoLibre(p.x, nz)) p.z = nz;
      p.y = Math.abs(p.x - MUELLE[0]) < 3.4 && Math.abs(p.z - MUELLE[1]) < 1.3 ? .56 : 0;
      yo.raiz.rotation.y = Math.atan2(mx, mz); yo.base = corriendo ? 'corre' : 'camina';
      if (corriendo && Math.random() < dt * 9) M.particulas('💨', V3(p.x - mx * .6, .3, p.z - mz * .6), 1, .15);
    });
    /* ---------- Puertas que se abren y se cierran ---------- */
    // La hoja de la puerta es sólida: su posición real (de la bisagra a la orilla) y la distancia de un punto a ella
    const vB = new THREE.Vector3(), vO = new THREE.Vector3();
    // Todas las puertas abren hacia adentro (hacia la casa o hacia el cuarto), nunca hacia afuera
    { const cerca0 = (a, b) => Math.abs(a - b) < .35;
      const adentroDe = (d) => {
        if (Math.abs(d.x - UX) < 12.5 && Math.abs(d.z - UZ) < 10.5) { if (cerca0(d.z, Zu(0))) return [d.x, Zu(-4)]; if (cerca0(d.z, Zu(3))) return [d.x, Zu(6)]; if (cerca0(d.x, W(6.6))) return [W(9), d.z]; return [UX, UZ]; }
        if (d.x >= CASA.x1 - .4 && d.x <= CASA.x2 + .4 && d.z >= CASA.z1 - .4 && d.z <= CASA.z2 + .4) {
          if (cerca0(d.x, CASA.x1) || cerca0(d.x, CASA.x2) || cerca0(d.z, CASA.z1) || cerca0(d.z, CASA.z2)) return [(CASA.x1 + CASA.x2) / 2, (CASA.z1 + CASA.z2) / 2];
          if (cerca0(d.z, -2)) return [d.x, -5]; if (cerca0(d.x, -6)) return [-8.5, d.z]; }
        return null; };
      const vM = new THREE.Vector3();
      for (const d of PUERTAS) { const I = adentroDe(d); if (!I) continue; const r0 = d.hoja.rotation.y; d.hoja.rotation.y = d.ang; let raizP = d.hoja; while (raizP.parent) raizP = raizP.parent; raizP.updateMatrixWorld(true); vM.set((d.ancho - .16) / 2, 0, 0); d.hoja.localToWorld(vM); d.hoja.rotation.y = r0;
        if ((vM.x - d.x) * (I[0] - d.x) + (vM.z - d.z) * (I[1] - d.z) < 0) d.ang = -d.ang; d.adentro = I; } }
    function segHoja(d) { d.hoja.updateMatrixWorld(true); d.hoja.getWorldPosition(vB); vO.set(d.ancho - .16, 0, 0); d.hoja.localToWorld(vO); return [vB.x, vB.z, vO.x, vO.z]; }
    const distSeg = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)); return Math.hypot(x - ax - dx * u, z - az - dz * u); };
    function chocaHoja(x, z, px, pz, r = .32) { for (const d of PUERTAS) { if (d.k < .02 || !d.seg) continue; const dn = distSeg(x, z, d.seg); if (dn < r && (px === undefined || dn < distSeg(px, pz, d.seg))) return true; } return false; }
    function puertaCerrada(x, z, px, pz) { if (chocaHoja(x, z, px, pz)) return true; for (const d of PUERTAS) { if (d.k > .85) continue; const a = d.horiz ? Math.abs(z - d.z) : Math.abs(x - d.x), b = d.horiz ? Math.abs(x - d.x) : Math.abs(z - d.z); if (a < .38 && b < d.ancho / 2) return true; } return false; }
    const puertaCerca = (p, r = 1.7) => { let mejor = null, dm = r; for (const d of PUERTAS) { const dd = Math.hypot(p.x - d.x, p.z - d.z); if (dd < dm) { dm = dd; mejor = d; } } return mejor; };
    const abrirPuerta = (d, si = true, remoto) => { if (!d || d.obj === (si ? 1 : 0)) return; d.obj = si ? 1 : 0; d.tLibre = 0; M.sonar('pop'); if (!remoto) M.presencia({ vida: { acc: 'puertaV', i: PUERTAS.indexOf(d), si: si ? 1 : 0 } }); };
    let yoMueve = false; const yoAnt = new THREE.Vector3();   // si caminas con el joystick hacia una puerta, también se abre sola
    M.animar((t, dt) => {
      yoMueve = yo.raiz.position.distanceToSquared(yoAnt) > 1e-5; yoAnt.copy(yo.raiz.position);
      for (const d of PUERTAS) {
        // Quien camina solito (la familia, o tú cuando vas con un botón) abre la puerta al llegar
        let cerca = false;
        for (const a of M.avatares) { if (!a || !a.raiz || !a.raiz.visible) continue; const q = a.raiz.position, dd = Math.hypot(q.x - d.x, q.z - d.z); if (dd < 1.0) cerca = true; if (dd < 1.8 && (a.destino || (a === yo && yoMueve)) && d.obj === 0 && Math.abs(q.y - d.hoja.getWorldPosition(vB).y) < 1.5) abrirPuerta(d); }
        if (d.obj === 1) { d.tLibre += dt; if (d.tLibre > 4 && !cerca) abrirPuerta(d, false); }   // se cierra sola a los 4 s (si nadie está parado en el marco)
        if (d.k !== d.obj) { const k0 = d.k, r0 = d.hoja.rotation.y; d.k += Math.sign(d.obj - d.k) * Math.min(Math.abs(d.obj - d.k), dt * 1.8); const e = d.k < .5 ? 2 * d.k * d.k : 1 - (-2 * d.k + 2) ** 2 / 2; d.hoja.rotation.y = d.ang * e;
          // Si alguien está donde va a pasar la hoja, la puerta se espera (no lo atraviesa)
          const sg = segHoja(d), hy = d.hoja.getWorldPosition(vB).y, hx = vB.x, hz = vB.z, R = d.ancho - .1;
          // Si estás donde barre la hoja, te haces a un lado (caminando) para dejarla abrir; a los demás la puerta los espera
          { const p = yo.raiz.position, dd = Math.hypot(p.x - hx, p.z - hz); if (yo.raiz.visible && Math.abs(p.y - hy) < 1.5 && dd < R + .35 && distSeg(p.x, p.z, sg) < .45 && !yo.destino && !bloqueado()) { const k2 = (R + .5) / Math.max(.2, dd); irA(yo, hx + (p.x - hx) * k2, hz + (p.z - hz) * k2); } }
          // espera un momentito a que se quiten; si no, sigue (nunca se queda atorada)
          if ((d.espera || 0) < .7 && M.avatares.some(a => a && a.raiz && a.raiz.visible && Math.abs(a.raiz.position.y - hy) < 1.5 && distSeg(a.raiz.position.x, a.raiz.position.z, sg) < .3)) { d.k = k0; d.hoja.rotation.y = r0; d.espera = (d.espera || 0) + dt; } else d.espera = 0; }
        d.seg = d.k > .02 ? segHoja(d) : null;
      }
    });
    const ctl = { izq: false, der: false, freno: false, acel: false }; let frenoQuieto = 0, vistaDentro = true, mirar = 0; const FOV0 = M.camera.fov;
    for (const [id, k] of [['mIzq', 'izq'], ['mDer', 'der'], ['mFreno', 'freno'], ['mAcel', 'acel']]) {
      const b = $(id), on = (v) => (e) => { e.preventDefault(); e.stopPropagation(); ctl[k] = v; b.classList.toggle('on', v); if (v) { try { b.setPointerCapture(e.pointerId); } catch (_) { } } };
      b.onpointerdown = on(true); b.onpointerup = b.onpointercancel = b.onlostpointercapture = on(false); b.oncontextmenu = (e) => e.preventDefault();
    }
    function vistaAuto() {
      const a = manejando, dentro = !!a && vistaDentro;
      for (const x of Object.values(AUTOS)) if (x.obj.userData.parabrisas) x.obj.userData.parabrisas.visible = !(dentro && x === a);
      if (dentro) { Object.assign(M.cam, { min: .05, max: .05, dist: .05, pmin: -.35, pmax: .75 }); M.cam.pitch = .08; M.cam.yaw = a.ang + Math.PI; mirar = 0; M.camera.fov = Math.max(FOV0, 72); }
      else { Object.assign(M.cam, { min: 3, max: 22, dist: a ? 14 : 9, pmin: .12, pmax: 1.25 }); M.cam.pitch = a ? .33 : .42; M.camera.fov = FOV0; if (a) M.cam.target.set(a.x, 2, a.z); }
      M.camera.updateProjectionMatrix();
      $('mVista').textContent = vistaDentro ? '🎥' : '🧑‍✈️';
    }
    $('mVista').onclick = (e) => { e.stopPropagation(); vistaDentro = !vistaDentro; if (copi) vistaCopi(); else vistaAuto(); M.sonar('pop'); };
    M.animar(() => { const ver = (!!manejando || !!copi) && !ocupado; if ($('manejo').hidden === ver) $('manejo').hidden = !ver; document.body.classList.toggle('manejando', !!manejando || !!copi); document.body.classList.toggle('copiloto', !!copi); if (!manejando) for (const k in ctl) ctl[k] = false; });
    // Sentarse en una banca
    let sentado = null;
    function sentarse(b, ladoE) {
      parar(yo); ocupado = 'sentado'; sentado = b; if (corriendo) ponerCorrer(false);
      irA(yo, b.x + Math.sin(b.ry) * 1, b.z + Math.cos(b.ry) * 1, () => {
        if (sentado !== b) return;
        const lado = b.cine ? 0 : ladoE !== undefined ? ladoE : (M.PERFIL === 'lalito' ? -.45 : .45);   // en las bancas, cada quien en su lado (sin encimarse)
        yo.raiz.position.set(b.x + Math.sin(b.ry) * .04 + Math.cos(b.ry) * lado, b.y || 0, b.z + Math.cos(b.ry) * .04 - Math.sin(b.ry) * lado); yo.raiz.rotation.y = b.ry;
        yo.base = 'sentada'; yo.p.g.position.y = -.1; M.sonar('pop');
      });
    }
    function levantarse() {
      const b = sentado; sentado = null; if (ocupado === 'sentado') ocupado = null;
      yo.base = null; yo.p.g.position.y = 0; parar(yo);
      if (b && b.cama) { yo.raiz.rotation.order = 'XYZ'; yo.raiz.rotation.set(0, Math.PI / 2, 0); yo.raiz.position.set(CAMA_P[0] + 3.1, 0, CAMA_P[1]); }
      else if (b && b.mesa) { const [ax, az] = libreCerca(b.x + Math.sin(b.ry) * .85, b.z + Math.cos(b.ry) * .85); yo.raiz.position.set(ax, 0, az); }
      else if (b) yo.raiz.position.set(b.x + Math.sin(b.ry) * .9, 0, b.z + Math.cos(b.ry) * .9);
      const p = yo.raiz.position; if (!puntoLibre(p.x, p.z)) { const c = cercano(p.x, p.z); if (c) p.set(GX0 + (c[0] + .5) * CEL, 0, GZ0 + (c[1] + .5) * CEL); }
    }
    // Pasajeros (niñas, mascotas o el otro) que van en cada carro
    const pasajeros = (autoId) => Object.values(fam).filter(a => (st()[a.m.id] || {}).lugar === 'carro:' + autoId);
    function subirAuto(id) {
      const a = AUTOS[id];
      if (a.conductor && a.conductor !== M.PERFIL) { subirCopiloto(id); return; }
      if (a.copiloto === M.PERFIL) { M.aviso('Ya vas de copiloto 💺'); return; }
      const bb = bebeCargada(yo);
      if (bb && id === 'deportivo') { M.aviso(`👶 No puedes manejar cargando a ${nombre(bb.m.id)}. Súbete de copiloto o déjala`, 3200); M.sonar('error'); return; }
      if (bb) { cambiar(bb.m.id, {}, { lugar: 'carro:' + id }); M.aviso(`👶 Acomodaste a ${nombre(bb.m.id)} en su sillita`, 2200); }
      if (ninaCargadaPor(yo)) { const nc = ninaCargadaPor(yo); bajarNina(); cambiar(nc.m.id, {}, { lugar: 'carro:' + id }); M.aviso(`🚙 Acomodaste a ${nombre(nc.m.id)} en su sillita`, 2200); }
      parar(yo); manejando = a; a.conductor = M.PERFIL; yo.raiz.visible = false; yo.enViaje = true;
      a.vel = 0; a.giro = 0; frenoQuieto = 0; vistaDentro = true; vistaAuto();
      M.sonar('pop'); M.aviso(`🚗 Te subiste al ${a.n}. ◀ ▶ para dar vuelta, y los pedales para acelerar y frenar (deja el freno apretado para ir en reversa)`, 2800);
      M.presencia({ vida: { acc: 'subir', auto: id } });
    }
    function bajarAuto() {
      const a = manejando; if (!a) return;
      a.vel = 0; a.giro = 0; a.cambio = 'P'; tablero(a); manejando = null; a.conductor = null; ultimoAuto = idDe(a); vistaAuto(); const lado = a.ang + Math.PI / 2;
      let x = a.x + Math.sin(lado) * 3.2, z = a.z + Math.cos(lado) * 3.2; const c = cercano(x, z); if (c) { x = GX0 + (c[0] + .5) * CEL; z = GZ0 + (c[1] + .5) * CEL; }
      yo.raiz.position.set(x, 0, z); yo.raiz.visible = true; yo.enViaje = false;
      // Si llegaste a la casa, los que venían contigo se bajan y entran
      const enCasa = a.x > -14 && a.x < 27 && a.z > -12 && a.z < 22;
      const van = pasajeros(idDe(a));
      if (enCasa) for (const p of van) { cambiar(p.m.id, {}, { lugar: 'casa' }); p.enViaje = false; p.raiz.visible = true; if (p.tipo === 'bebe') { if (!bebeCargada(yo)) ponerBebe(p, 'brazos', { quien: yo }); else ponerBebe(p, reciente(p) ? 'moises' : 'tapete'); continue; } p.raiz.position.set(x + .8, 0, z + .5); irA(p, p.m.casa[0], p.m.casa[1]); }
      M.presencia({ vida: { acc: 'bajar', auto: idDe(a), q: enCasa ? van.map(p => p.m.id) : [] } });
    }
    const idDe = (a) => Object.keys(AUTOS).find(k => AUTOS[k] === a);
    /* ---------- Quién va dentro de cada carro (se ven sentados), copiloto y sillita de bebé ---------- */
    // Asientos en coordenadas del carro (x hacia el frente, z a los lados); y = altura del cojín
    const ASIENTOS = {
      deportivo: { chofer: [-.86, .56, -.3], copi: [-.86, .56, .3], ojoCopi: [-.82, 1.17, .3], atras: [], cajuela: [-1.4, .62, 0] },
      familiar: { chofer: [-.12, .74, -.33], copi: [-.12, .74, .33], ojoCopi: [-.15, 1.6, .33], atras: [[-.95, .74, -.42], [-.95, .74, 0], [-.95, .74, .42]], cajuela: [-1.38, .8, 0] },
    };
    // Asientos de verdad para que se vean desde afuera, y la sillita para la bebé en el familiar
    function asiento(g, x, y, z, c, w = .4) { malla(geo('caja', .42, .08, w), c, x, y - .04, z, g); const r = malla(geo('caja', .08, .48, w), c, x - .22, y + .2, z, g); r.rotation.z = .12; malla(geo('caja', .07, .12, w * .7), c, x - .25, y + .5, z, g); malla(geo('caja', .43, .015, w * .3), '#ffffff', x, y + .005, z, g); }
    { const d = AUTOS.deportivo.obj, f = AUTOS.familiar.obj, A = ASIENTOS;
      asiento(d, A.deportivo.chofer[0], A.deportivo.chofer[1], A.deportivo.chofer[2], '#b3263a', .38); asiento(d, A.deportivo.copi[0], A.deportivo.copi[1], A.deportivo.copi[2], '#b3263a', .38);
      for (const z of [-.06, .06]) malla(geo('caja', .9, .015, .02), '#e0263d', A.deportivo.chofer[0] + .05, A.deportivo.chofer[1] - .03, A.deportivo.chofer[2] + z * 3, d);
      asiento(f, A.familiar.chofer[0], A.familiar.chofer[1], A.familiar.chofer[2], '#5b6fa8', .4); asiento(f, A.familiar.copi[0], A.familiar.copi[1], A.familiar.copi[2], '#5b6fa8', .4);
      malla(geo('caja', .42, .08, 1.3), '#5b6fa8', A.familiar.atras[0][0], A.familiar.atras[0][1] - .04, 0, f); malla(geo('caja', .08, .5, 1.3), '#5b6fa8', A.familiar.atras[0][0] - .22, A.familiar.atras[0][1] + .2, 0, f);
      for (const [x, y] of [[A.familiar.chofer[0], A.familiar.chofer[1]], [A.familiar.atras[0][0], A.familiar.atras[0][1]]]) malla(geo('caja', .44, .3, 1.36), '#3a3d4a', x, y - .23, 0, f);   // base de los asientos
      // Sillita de bebé (atrás a la derecha)
      const sl = new THREE.Group(), [sx, sy, sz] = A.familiar.atras[2]; sl.position.set(sx + .02, sy, sz); f.add(sl);
      malla(geo('caja', .34, .06, .3), '#ff8fb8', 0, .03, 0, sl); malla(geo('caja', .06, .34, .3), '#ff8fb8', -.16, .2, 0, sl); for (const s of [-1, 1]) malla(geo('caja', .3, .18, .04), '#ff6fa6', -.02, .12, s * .15, sl);
      malla(geo('toro', .12, .025, 6, 14, Math.PI), '#ffffff', -.05, .3, 0, sl).rotation.y = Math.PI / 2; }
    let copi = null;     // el carro donde voy de copiloto
    const caderas = (av) => av.p ? (av.m && av.m.o ? .42 * (av.tipo === 'bebe' ? .5 : (av.m.o.esc || 1)) : .68) : 0;
    const enCarro = new THREE.Vector3();
    function sentarEnCarro(av, a, pt, pose) {
      a.obj.updateMatrixWorld(true); a.obj.localToWorld(enCarro.set(pt[0], pt[1], pt[2]));
      const h = caderas(av); av.raiz.position.set(enCarro.x, enCarro.y - h + .02, enCarro.z); av.raiz.rotation.set(0, a.ang, 0); av.destino = null;
      if (av.p) { av.base = pose; av.hasta = 0; av.p.g.position.y = 0; av.p.g.rotation.set(0, 0, 0); }
      av.raiz.visible = true; av.enAuto = a; if (av.lab) av.lab.visible = false;
    }
    function quienEs(pf) { return pf === M.PERFIL ? yo : pf ? el : null; }
    M.animar((t, dt) => {
      for (const [id, a] of Object.entries(AUTOS)) {
        // Si lo maneja el otro, el carro se desliza suave hacia donde va
        if (a.conductor && a.conductor !== M.PERFIL && a.tx !== undefined) {
          // Se predice hacia dónde va con su velocidad (así se ve fluido aunque los mensajes lleguen a saltos)
          const pasa = Math.min(.6, (performance.now() - (a.tr || 0)) / 1000), v = a.tv || 0, px = a.tx + Math.sin(a.tang) * v * pasa, pz = a.tz + Math.cos(a.tang) * v * pasa;
          const k = Math.min(1, dt * 6); a.x += (px - a.x) * k; a.z += (pz - a.z) * k; let d = a.tang - a.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); a.ang += d * k; ponerAuto(a);
        }
        const S0 = ASIENTOS[id], ch = quienEs(a.conductor), cp = quienEs(a.copiloto);
        if (ch && ch.p) { sentarEnCarro(ch, a, S0.chofer, 'maneja'); if (ch === yo && vistaDentro) yo.raiz.visible = false; }
        if (cp && cp.p) { sentarEnCarro(cp, a, S0.copi, 'sentada'); if (cp === yo && vistaDentro) yo.raiz.visible = false; }
        // Las niñas, la bebé (en su sillita) y las mascotas que van en el carro
        let i = 0;
        for (const p of pasajeros(id)) {
          if (p.tipo === 'perro' || p.tipo === 'gato') {
            if (id === 'deportivo') {   // en el deportivo, la mascota va en las piernas de quien va de copiloto
              if (cp && cp.p) { cp.p.g.updateMatrixWorld(true); const pierna = cp.p.g.localToWorld(V3(p.tipo === 'gato' ? .18 : -.05, .7, .42)); p.raiz.position.set(pierna.x, pierna.y - .02, pierna.z); p.raiz.rotation.set(0, a.ang, 0); p.raiz.visible = true; p.enAuto = a; p.destino = null; if (p.lab) p.lab.visible = false; }
              else sentarEnCarro(p, a, S0.copi, null);
            } else sentarEnCarro(p, a, i < 3 ? S0.atras[Math.min(2, i++)] : S0.cajuela, null);
            continue;
          }
          const pt = p.tipo === 'bebe' ? (S0.atras[2] || S0.copi) : (S0.atras[i++] || S0.cajuela);
          sentarEnCarro(p, a, pt, 'sentada'); if (p.tipo === 'bebe') postura(p, 'sentada', t);
        }
      }
      // Quien ya se bajó vuelve a verse normal
      for (const av of [yo, el, ...Object.values(fam)]) if (av.enAuto) {
        const a = av.enAuto, id = idDe(a), sigue = (av === yo ? (manejando === a || copi === a) : av === el ? (a.conductor === M.otro.perfil || a.copiloto === M.otro.perfil) : (st()[av.m.id] || {}).lugar === 'carro:' + id);
        if (!sigue) { av.enAuto = null; if (av.p) { if (av.base === 'maneja' || av.base === 'sentada') av.base = null; av.p.g.position.y = 0; } av.raiz.position.y = 0; if (av.lab && av !== yo) av.lab.visible = true; }
      }
      // La bebé en brazos de alguien que va en el carro (para que no se quede atrás)
      for (const b of Object.values(fam)) if (b.tipo === 'bebe' && b.bb && b.bb.m === 'brazos' && b.bb.quien && b.bb.quien.enAuto) ponerEnBrazos(b, t);
      if (copi && vistaDentro) {   // la cámara en el asiento del copiloto
        const a = copi; a.obj.updateMatrixWorld(true); M.cam.target.copy(a.obj.localToWorld(V3(...ASIENTOS[idDe(a)].ojoCopi)));
        const frente = a.ang + Math.PI;
        if (M.arrastrando) { let d = M.cam.yaw - frente; d = Math.atan2(Math.sin(d), Math.cos(d)); mirar = Math.max(-1.5, Math.min(1.5, d)); } else mirar *= Math.max(0, 1 - dt * 1.2);
        M.cam.yaw = frente + mirar; if (!M.arrastrando) M.cam.pitch += (.08 - M.cam.pitch) * Math.min(1, dt * 3);
      }
    });
    function subirCopiloto(id) {
      const a = AUTOS[id]; if (manejando) bajarAuto();
      if (a.copiloto && a.copiloto !== M.PERFIL) { M.aviso('Ya va alguien de copiloto 💺'); return; }
      const b = bebeCargada(yo); if (b && id === 'familiar') { cambiar(b.m.id, {}, { lugar: 'carro:familiar' }); M.aviso(`👶 Acomodaste a ${nombre(b.m.id)} en su sillita`, 2200); }
      parar(yo); if (corriendo) ponerCorrer(false); copi = a; a.copiloto = M.PERFIL; yo.enViaje = true; vistaDentro = true; vistaCopi();
      M.sonar('pop'); M.aviso(a.conductor ? `💺 Vas de copiloto con ${M.NOMBRES[a.conductor]} 💞` : '💺 Te sentaste de copiloto. Cuando el otro se suba, manejará él', 2600);
      M.presencia({ vida: { acc: 'copi', auto: id } });
    }
    function bajarCopiloto() {
      const a = copi; if (!a) return; copi = null; a.copiloto = null; const lado = a.ang - Math.PI / 2;
      let x = a.x + Math.sin(lado) * 3.2, z = a.z + Math.cos(lado) * 3.2; const c = cercano(x, z); if (c) { x = GX0 + (c[0] + .5) * CEL; z = GZ0 + (c[1] + .5) * CEL; }
      yo.raiz.position.set(x, 0, z); yo.raiz.visible = true; yo.enViaje = false; yo.base = null; yo.p.g.position.y = 0; yo.enAuto = null;
      const enCasa = a.x > -14 && a.x < 27 && a.z > -12 && a.z < 22;
      if (enCasa) for (const p of pasajeros(idDe(a))) if (p.tipo === 'bebe' && !bebeCargada(yo)) { cambiar(p.m.id, {}, { lugar: 'casa' }); ponerBebe(p, 'brazos', { quien: yo }); }
      vistaCopi(); M.sonar('pop');
    }
    function vistaCopi() {
      const dentro = !!copi && vistaDentro;
      for (const x of Object.values(AUTOS)) if (x.obj.userData.parabrisas) x.obj.userData.parabrisas.visible = !(dentro && x === copi);
      if (dentro) { Object.assign(M.cam, { min: .05, max: .05, dist: .05, pmin: -.35, pmax: .75 }); M.cam.pitch = .08; M.cam.yaw = copi.ang + Math.PI; mirar = 0; M.camera.fov = Math.max(FOV0, 72); }
      else { Object.assign(M.cam, { min: 3, max: 22, dist: copi ? 14 : 9, pmin: .12, pmax: 1.25 }); M.cam.pitch = copi ? .33 : .42; M.camera.fov = FOV0; }
      M.camera.updateProjectionMatrix(); $('mVista').textContent = vistaDentro ? '🎥' : '🧑‍✈️';
    }
    /* ---------- La radio del carro: solo las canciones de su Wrapped ---------- */
    const WRAPPED = [['Mirando las estrellas', 'Tombochio'], ['Neo Roneo', 'Rusowsky ft. Latin Mafia'], ['Es por ti', 'Juanes'], ['Tus latidos', 'Calibre 50'], ['bby romeo', 'Rusowsky y Ralphie Choo']];
    let acR = null;
    const audioCtx = () => { if (!acR) acR = new (window.AudioContext || window.webkitAudioContext)(); if (acR.state === 'suspended') acR.resume(); return acR; };
    const radio = { key: '', parar: null };
    const enQueCarro = () => manejando ? idDe(manejando) : copi ? idDe(copi) : null;
    function pararRadio() { if (radio.parar) radio.parar(); radio.parar = null; radio.key = ''; }
    function cancionDe(R) { const c = WRAPPED[(R.pista || 0) % WRAPPED.length]; return `${c[0]} · ${c[1]}`; }
    function siguientePista(id) { const R = st()['_radio_' + id] || {}; if (R.est) datos.poner('_radio_' + id, { est: R.est, pista: (R.pista || 0) + 1, inicio: Date.now() }); }
    function sonarRadio(id, R) {
      pararRadio(); radio.key = id + R.est + R.pista + R.inicio; const desde = Math.max(0, (Date.now() - (R.inicio || Date.now())) / 1000);
      const yoMando = () => { const a = AUTOS[id]; return manejando === a || (copi === a && !a.conductor); };
      const acabo = () => { if (radio.key === id + R.est + R.pista + R.inicio && yoMando()) siguientePista(id); };
      const n = (R.pista || 0) % WRAPPED.length, au = new Audio('musica/' + (n + 1) + '.mp3');   // la canción completa au.volume = .9;
      au.addEventListener('loadedmetadata', () => { if (desde < au.duration - 1) au.currentTime = desde; }, { once: true });
      au.onended = acabo; au.play().catch(() => M.aviso('🎵 Toca el botón 🎵 para escuchar la música', 2500));
      radio.parar = () => { au.pause(); au.src = ''; };
      M.aviso(`🎵 ${cancionDe(R)}`, 2200);
    }
    // Quien va en el carro escucha la misma estación (se guarda por carro, así los dos oyen lo mismo)
    let tRad = -9;
    M.animar((t) => {
      if (t - tRad < .5) return; tRad = t;
      // Si voy en un carro, oigo su radio; si no, oigo la radio del carro donde va el otro (así los dos escuchan lo mismo)
      const conMusica = () => Object.keys(AUTOS).find(k => { const a = AUTOS[k], r = st()['_radio_' + k]; return r && r.est && (a.conductor || a.copiloto); });
      const id = enQueCarro() || conMusica(), R = id && st()['_radio_' + id];
      if (!id || !R || !R.est) { if (radio.parar) pararRadio(); }
      else if (radio.key !== id + R.est + R.pista + R.inicio) sonarRadio(id, R);
      // Notitas que salen de los carros con música (las ve todo el mundo)
      for (const [aid, a] of Object.entries(AUTOS)) { const r = st()['_radio_' + aid]; if (r && r.est && (a.conductor || a.copiloto) && Math.random() < .5) M.particulas(Math.random() < .5 ? '🎵' : '🎶', V3(a.x, 3, a.z), 1, .5); }
    });
    // El panel de la radio
    const radioOps = document.createElement('div'); radioOps.hidden = true;
    radioOps.style.cssText = 'position:absolute;left:84px;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);display:flex;flex-direction:column;gap:6px;z-index:40;padding:8px;border-radius:18px;background:rgba(34,38,74,.4);backdrop-filter:blur(4px)';
    $('manejo').appendChild(radioOps);
    function pintarRadio() {
      const id = enQueCarro(); if (!id) { radioOps.hidden = true; return; } const R = st()['_radio_' + id] || {};
      const ops = [['wrapped', '💞 Nuestro Wrapped'], ['sig', '⏭️ Siguiente canción'], ['off', '🔇 Apagar']];
      radioOps.innerHTML = `<div style="font:800 12px var(--font);color:#fff;text-align:center">${R.est ? '🎵 ' + cancionDe(R) : '📻 Radio apagada'}</div>` + ops.map(([k, n]) => `<button data-k="${k}" class="ctx" style="position:static;min-width:0;font-size:13px;padding:7px 12px${R.est === k ? ';outline:3px solid #ffd34d' : ''}">${n}</button>`).join('');
    }
    radioOps.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); audioCtx(); M.sonar('pop');
      const id = enQueCarro(); if (!id) return; const k = b.dataset.k, R = st()['_radio_' + id] || {};
      if (k === 'off') datos.poner('_radio_' + id, { est: null });
      else if (k === 'sig') siguientePista(id);
      else datos.poner('_radio_' + id, { est: k, pista: R.est === k ? (R.pista || 0) : 0, inicio: Date.now() });
      radio.key = ''; setTimeout(pintarRadio, 80);
    };
    $('mRadio').onclick = (e) => { e.stopPropagation(); audioCtx(); M.sonar('pop'); radioOps.hidden = !radioOps.hidden; if (!radioOps.hidden) pintarRadio(); };
    M.animar(() => { if (!enQueCarro() && !radioOps.hidden) radioOps.hidden = true; });


    // Las niñas que se durmieron en la noche siguen dormiditas en su cama hasta las 8 am (en los dos celulares)
    { let tS = 0; M.animar((t) => { if (t - tS < .5) return; tS = t; const h = reloj().hora, dia = h >= 8 && h < 19;
      for (const a of Object.values(fam)) { if (!a.p || a.tipo === 'bebe') continue; const d = (st()[a.m.id] || {}).duerme; if (!d) { if (a.dormidita) { a.dormidita = false; } continue; }
        if (dia) { a.dormidita = false; a.raiz.rotation.set(0, 0, 0); a.raiz.position.set(d.ox, 0, d.oz); a.base = null; cambiar(a.m.id, {}, { duerme: null }); M.burbuja(a.raiz, '¡Buenos días! ☀️', 2200, 2.1); irA(a, a.m.casa[0], a.m.casa[1]); continue; }
        a.dormidita = true; a.destino = null; a.raiz.visible = true; a.raiz.position.set(d.x, d.y, d.z - .2); a.raiz.rotation.set(-Math.PI / 2, 0, 0); if (Math.random() < .25) M.particulas('💤', V3(d.x, d.y + .8, d.z), 1, .4); } }); }
    // Las mascotas comiendo en su platito: agachan la cabeza y mastican
    M.animar((t) => { for (const a of Object.values(fam)) if (a.tipo === 'gato' || a.tipo === 'perro') { if (a.comiendo && performance.now() < a.comiendo) { a.raiz.rotation.x = .14 + Math.sin(t * 9) * .06; a.mascoComia = true; } else if (a.mascoComia) { a.mascoComia = false; a.raiz.rotation.x = 0; } } });
    /* ================= JUGAR CON LA NIÑA: se sientan en el piso, se avientan la pelota y juegan tortillitas ================= */
    let juegoN = null;
    function jugarConNina(a, actor) {
      if (juegoN) return; const k = a.raiz.position.clone(); a.destino = null; a.base = null;
      let dir = actor ? V3(actor.raiz.position.x - k.x, 0, actor.raiz.position.z - k.z) : V3(1, 0, 0); if (dir.lengthSq() < .01) dir.set(1, 0, 0); dir.normalize();
      const sx = k.x + dir.x * 1.35, sz = k.z + dir.z * 1.35, ry = Math.atan2(dir.x, dir.z);
      const bola = new THREE.Group(); malla(geo('esf', .16, 16, 12), '#ff4d6d', 0, 0, 0, bola); const fr = malla(geo('toro', .16, .025, 6, 20), '#ffd34d', 0, 0, 0, bola); const fr2 = malla(geo('toro', .16, .025, 6, 20), '#4d8dff', 0, 0, 0, bola); fr2.rotation.x = Math.PI / 2; bola.visible = false; S.add(bola);
      const empezar = () => { juegoN = { a, P: actor, t0: performance.now(), k, sx, sz, ry, bola }; a.raiz.rotation.y = ry; if (actor) { actor.destino = null; actor.raiz.position.set(sx, 0, sz); actor.raiz.rotation.y = ry + Math.PI; } M.burbuja(a.raiz, ['¡Juega conmigo! 😄', '¡Sí, a jugar! 💞', '¡Avienta la pelota! ⚽'][Math.floor(Math.random() * 3)], 2200, 2.2); };
      if (actor === yo) { ocupado = 'juega'; irA(yo, sx, sz, empezar); setTimeout(() => { if (!juegoN) empezar(); }, 6000); } else setTimeout(empezar, actor ? 900 : 0);
    }
    const sentarPiso = (av, t, adulto) => { const p = av.p; p.g.position.y = adulto ? -.62 : -.3; p.cuerpo.rotation.set(0, 0, 0); p.piernaI.rotation.set(-1.5, 0, .15); p.piernaD.rotation.set(-1.5, 0, -.15); };
    const juguetitos = new Map();
    setTimeout(() => M.animar((t) => {
      // La niña juega sentadita sola en la sala cuando no está haciendo nada
      for (const a of Object.values(fam)) { if (a.tipo !== 'nina' || !a.p || (juegoN && juegoN.a === a)) continue;
        const c = a.m.casa, libre = a.raiz.visible && enCasaN(a.m.id) && !a.destino && !a.base && !a.bb && a.raiz.position.y === 0 && a.raiz.rotation.x === 0 && Math.hypot(a.raiz.position.x - c[0], a.raiz.position.z - c[1]) < .6 && !(reloj().hora >= 21 || reloj().hora < 7);
        let jt = juguetitos.get(a); if (libre && !jt) { jt = new THREE.Group(); [['#ff6f91', 0, 0], ['#ffd34d', .14, .02], ['#4d8dff', .07, .14], ['#2fbf71', -.1, .1]].forEach(([c, x, z], i) => { const b = malla(geo('caja', .12, .12, .12), c, x, .06 + (i === 3 ? .12 : 0), z, jt); b.rotation.y = i * .5; }); S.add(jt); juguetitos.set(a, jt); }
        if (jt) jt.visible = libre;
        if (libre) { const r = a.raiz.rotation.y; jt.position.set(a.raiz.position.x + Math.sin(r) * .55, 0, a.raiz.position.z + Math.cos(r) * .55); sentarPiso(a, t, false); a.jugSola = true;
          const u = t * 1.6 + a.m.id.length; a.p.brazoD.rotation.set(-1.0 + Math.sin(u) * .35, 0, -.2); a.p.brazoI.rotation.set(-1.0 + Math.cos(u * 1.3) * .3, 0, .2); if (a.p.cabeza) a.p.cabeza.rotation.set(.25, Math.sin(t * .7) * .3, 0);
          if (Math.random() < .004) M.particulas(['✨', '💞', '🧸'][Math.floor(Math.random() * 3)], a.raiz.position.clone().setY(1.3), 2, .25); }
        else if (a.jugSola) { a.jugSola = false; a.p.g.position.y = 0; if (a.p.cabeza) a.p.cabeza.rotation.set(0, 0, 0); } }
      // Jugando juntos
      const J = juegoN; if (!J) return; const u = (performance.now() - J.t0) / 1000, { a, P, bola } = J;
      if (u > 10) { bola.parent && S.remove(bola); for (const av of [a, P]) if (av && av.p) { av.p.g.position.y = 0; av.base = null; if (av.p.cabeza) av.p.cabeza.rotation.set(0, 0, 0); } if (P === yo && ocupado === 'juega') ocupado = null; juegoN = null; return; }
      a.destino = null; a.raiz.position.set(J.k.x, 0, J.k.z); a.raiz.rotation.y = J.ry; if (P) { P.destino = null; P.raiz.position.set(J.sx, 0, J.sz); P.raiz.rotation.y = J.ry + Math.PI; }
      if (u < 4.8) {   // se avientan la pelota rodando
        sentarPiso(a, t, false); if (P) sentarPiso(P, t, true); bola.visible = true;
        const ciclo = 1.6, f = (u % ciclo) / ciclo, ida = Math.floor(u / ciclo) % 2 === 0, w = ida ? f : 1 - f, x = J.k.x + (J.sx - J.k.x) * (.18 + w * .64), z = J.k.z + (J.sz - J.k.z) * (.18 + w * .64);
        bola.position.set(x, .16, z); bola.rotation.x += .25; bola.rotation.y = J.ry;
        const cerca = (q) => Math.max(0, 1 - Math.abs(q) * 3); const ck = cerca(w), cp = cerca(1 - w);
        a.p.brazoD.rotation.set(-.6 - ck * .9, 0, -.15); a.p.brazoI.rotation.set(-.6 - ck * .9, 0, .15); if (a.p.cabeza) a.p.cabeza.rotation.set(.3, 0, 0);
        if (P) { P.p.brazoD.rotation.set(-.6 - cp * .9, 0, -.15); P.p.brazoI.rotation.set(-.6 - cp * .9, 0, .15); if (P.p.cabeza) P.p.cabeza.rotation.set(.25, 0, 0); }
        if (Math.floor(u / ciclo) !== J.lado) { J.lado = Math.floor(u / ciclo); M.sonar('pop'); if (J.lado % 2) M.particulas('😄', a.raiz.position.clone().setY(1.4), 2, .3); }
      } else if (u < 8) {   // tortillitas: aplauden juntos
        bola.visible = false; sentarPiso(a, t, false); if (P) sentarPiso(P, t, true);
        const c = Math.sin((u - 4.8) * 9), ab = .25 + Math.abs(c) * .35;
        for (const av of [a, P]) if (av) { av.p.brazoD.rotation.set(-1.35, 0, -ab); av.p.brazoI.rotation.set(-1.35, 0, ab); if (av.p.cabeza) av.p.cabeza.rotation.set(0, 0, Math.sin(u * 3) * .12); }
        if (c > .97 && !J.clap) { J.clap = true; M.particulas('👏', a.raiz.position.clone().lerp(P ? P.raiz.position : a.raiz.position, .5).setY(1.2), 1, .2); } else if (c < .5) J.clap = false;
        if (!J.risa) { J.risa = 1; M.burbuja(a.raiz, `¡Tortillitas para ${(P === yo ? M.PERFIL : otroPerfil()) === 'brittani' ? 'mamá' : 'papá'}! 👏`, 2400, 2.2); }
      } else {   // se para feliz y brinca
        bola.visible = false; a.p.g.position.y = Math.abs(Math.sin(u * 7)) * .18; a.p.piernaI.rotation.set(0, 0, 0); a.p.piernaD.rotation.set(0, 0, 0); a.p.brazoD.rotation.set(-2.8, 0, -.3); a.p.brazoI.rotation.set(-2.8, 0, .3);
        if (P) { P.p.g.position.y = 0; }
        if (!J.fin) { J.fin = 1; M.burbuja(a.raiz, '¡Te quiero mucho! 💞', 2200, 2.2); M.particulas('💞', a.raiz.position.clone().setY(1.6), 10, .4); M.sonar('listo'); }
      }
    }), 0);

    /* ================= CARGAR A LAS NIÑAS CHIQUITAS (ya caminan) y subirlas a su sillita del carro ================= */
    let ninaC = null;   // { a, quien }
    const ninaCargadaPor = (av) => ninaC && ninaC.quien === av ? ninaC.a : null;
    function cargarNina(a, remoto, quien) {
      const av = remoto ? avDe(quien) : yo; if (!remoto) { if (ninaC) return; parar(yo); M.accion(yo, 'recoge', .6); M.presencia({ vida: { acc: 'ninaC', q: a.m.id, on: 1 } }); M.burbuja(a.raiz, ['¡Upa! 😄', '¡Cárgame! 💞', '¡Wiii! ✨'][Math.floor(Math.random() * 3)], 1800, 2.1); M.sonar('pop'); }
      soltar(a); a.destino = null; ninaC = { a, quien: av };
    }
    function bajarNina(remoto) {
      if (!ninaC) return; const { a, quien } = ninaC; ninaC = null; if (!remoto) M.presencia({ vida: { acc: 'ninaC', q: a.m.id, on: 0 } });
      const r = quien.raiz.rotation.y; a.raiz.rotation.set(0, r, 0); a.raiz.position.set(quien.raiz.position.x + Math.sin(r) * .8, quien.raiz.position.y, quien.raiz.position.z + Math.cos(r) * .8); a.p.g.position.y = 0; a.base = null; quien.carga = false;
    }
    function sillitaNina() {
      if (!ninaC) return; const a = ninaC.a; bajarNina(); cambiar(a.m.id, {}, { lugar: 'carro:familiar' }); M.sonar('poner'); M.aviso(`🚙 Subiste a ${nombre(a.m.id)} a su sillita y le pusiste el cinturón 💞`, 2600);
    }
    setTimeout(() => M.animar(() => { if (!ninaC) return; const { a, quien: Q } = ninaC; if (!Q.raiz.visible || Q.enViaje) { if (Q === yo) bajarNina(); return; }
      const r = Q.raiz.rotation.y, f = V3(Math.sin(r), 0, Math.cos(r)), der = V3(-Math.cos(r), 0, Math.sin(r)); Q.carga = true;
      Q.p.brazoI.rotation.set(-1.1, 0, .45); Q.p.brazoD.rotation.set(-1.25, 0, -.2);
      a.destino = null; a.raiz.visible = true; a.raiz.rotation.set(0, r, 0); a.raiz.position.set(Q.raiz.position.x + f.x * .3 + der.x * .42, Q.raiz.position.y + .8, Q.raiz.position.z + f.z * .3 + der.z * .42); a.p.g.position.y = 0;
      a.p.piernaI.rotation.set(-1.5, 0, .35); a.p.piernaD.rotation.set(-1.5, 0, -.35); a.p.brazoD.rotation.set(-2.3, 0, -.5); a.p.brazoI.rotation.set(-1.2, 0, .3); if (a.p.cabeza) a.p.cabeza.rotation.set(0, -.4, 0); }), 0);
    /* ================= ACCIONES ================= */
    function soltar(a) { for (const t of a.timers || []) { clearTimeout(t); clearInterval(t); } a.timers = []; a.raiz.rotation.set(0, 0, 0); a.raiz.position.y = 0; a.base = null; if (a.p) a.p.g.position.y = 0; }
    function hacer(quien, acc, actor) {
      const a = fam[quien]; if (!a) return; const m = a.m;
      if (a.tipo === 'bebe') { if (actor === yo) accionBebe(a, acc); else if (!actor && acc === 'comer') { const c = bebeCargada(yo); if (!(a.bb && a.bb.m === 'brazos' && a.bb.quien === el)) { if (c === a) ponerBebe(a, 'sillaAlta'); else if (!c || c !== a) ponerBebe(a, 'sillaAlta'); } } return; }
      soltar(a);
      const T = (f, ms) => { const id = setTimeout(f, ms); a.timers.push(id); return id; };
      const I = (f, ms) => { const id = setInterval(f, ms); a.timers.push(id); return id; };
      const aCasa = () => { a.raiz.rotation.set(0, 0, 0); a.raiz.position.y = 0; a.base = null; irA(a, m.casa[0], m.casa[1]); };
      const acompanar = (x, z, anim) => { if (actor === yo) irA(yo, x, z, () => M.accion(yo, anim || 'recoge', 2.4)); };
      if (acc === 'comer') {
        if (a.p) { const c = SILLAS_C[SILLA_NINA[m.id]], [ax, az] = libreCerca(c.x - Math.sin(c.r) * .85, c.z - Math.cos(c.r) * .85); irA(a, ax, az, () => { a.raiz.rotation.y = c.r; if (a.tipo === 'bebe') { a.raiz.position.set(c.ax, 1.32, c.az); a.base = 'come'; } else { const ed = anios(m.id); a.alimentada = ed < 3; if (ed < 4) sentarAComer(a, c.ax, c.az, c.r, ALTO_SILLITA); else sentarAComer(a, c.sx, c.sz, c.r, SENT_NINA[m.id] || .3); } platoMesa.visible = !platilloMesa; T(() => { platoMesa.visible = false; a.p.g.position.y = 0; aCasa(); }, 7000); }); acompanar(6, 2.6, 'cocina'); }
        else { const pl = platosMascotas[a.tipo === 'gato' ? 0 : 1], x = pl.position.x, z = pl.position.z;   // va a SU platito (comedero) y ahí come
          irA(a, x, z - .75, () => { a.raiz.rotation.y = 0; a.comiendo = performance.now() + 4500; M.particulas(a.tipo === 'gato' ? '🐟' : '🦴', V3(x, .5, z), 4, .3); const iv = I(() => M.particulas(['😋', '💞'][Math.floor(Math.random() * 2)], V3(x, .9, z - .3), 1, .2), 900); T(() => { clearInterval(iv); a.comiendo = 0; aCasa(); }, 4500); }); acompanar(x + .2, z - 1.9); }
      } else if (acc === 'banar') {
        const [tx, tz] = TINA;
        irA(a, tx, tz + 2, () => { a.raiz.position.set(tx, .55, tz); a.base = 'brinca'; const iv = I(() => M.particulas('🫧', V3(tx, 1.4, tz), 3, .35), 300); T(() => { clearInterval(iv); a.raiz.position.set(tx, 0, tz + 2); M.particulas('✨', V3(tx, 1.6, tz + 2), 8, .3); aCasa(); }, 4200); });
        if (actor === yo) irA(yo, tx + 1.2, tz + 2.4);   // la acompaña al baño y se queda ahí
      } else if (acc === 'dormir') {
        const [x, z] = m.cama, bebe = a.tipo === 'bebe', CB = bebe && anios(m.id) < 1 ? CUNA_P : CUNA, cx = bebe ? CB[0] : x, cz = bebe ? CB[1] : z;
        const noche = reloj().hora >= 19 || reloj().hora < 8;
        irA(a, cx + (bebe ? 0 : 1.2), cz + (bebe ? 1.1 : 0), () => { a.raiz.position.set(cx, bebe ? .95 : 1.15, cz - .2); a.raiz.rotation.set(-Math.PI / 2, 0, 0);
          if (noche) { if (actor === yo || !actor) cambiar(m.id, {}, { duerme: { x: cx, z: cz, y: bebe ? .95 : 1.15, ox: cx + (bebe ? 0 : 1.2), oz: cz + (bebe ? 1.1 : 0) } }); M.aviso(`😴 ${nombre(m.id)} ya se durmió. Despierta mañana a las 8 ☀️`, 2600); return; }   // de noche duerme hasta las 8 am
          const iv = I(() => M.particulas('💤', V3(cx, 1.9, cz), 1, .5), 700); T(() => { clearInterval(iv); a.raiz.position.set(cx + (bebe ? 0 : 1.2), 0, cz + (bebe ? 1.1 : 0)); aCasa(); }, 40000); });
        acompanar(cx + 1.4, cz + 2.4, 'saluda');
      } else if (acc === 'jugar' && a.tipo === 'nina' && a.p) {
        jugarConNina(a, actor);
      } else if (acc === 'jugar' && a.p && jugItems().length) {
        const lista = jugItems().filter(([, v]) => v.k !== 'movil' && (a.tipo === 'bebe' ? ['sonaja', 'mordedera', 'gimnasio', 'oso', 'conejo', 'pelota', 'bloques', 'gatito'].includes(v.k) : true));
        const [jid, jv] = lista.length ? lista[Math.floor(Math.random() * lista.length)] : jugItems()[0], o = juguetesCasa.get(jid);
        if (o && jv.k !== 'movil') { irA(a, o.position.x + .7, o.position.z + .5, () => { const d = V3(o.position.x - a.raiz.position.x, 0, o.position.z - a.raiz.position.z); a.raiz.rotation.y = Math.atan2(d.x, d.z); a.base = a.tipo === 'bebe' ? 'brinca' : 'baila'; M.burbuja(a.raiz, `¡Mi ${NOMBRE_JUG[jv.k]}! 💞`, 2400, a.tipo === 'bebe' ? 1.4 : 2.2); M.particulas('💞', a.raiz.position.clone().setY(1.4), 8, .4); T(() => { a.base = null; aCasa(); }, 5000); }); acompanar(o.position.x - .9, o.position.z + 1, 'baila'); }
        else { a.base = 'baila'; T(() => { a.base = null; }, 3500); M.burbuja(a.raiz, '¡Mi móvil! ⭐', 2400, 1.4); }
      } else if (acc === 'jugar') {
        if (a.tipo === 'perro') { irA(a, -4.9, 11, () => irA(a, -14, -2, () => irA(a, -4.9, 11, aCasa))); if (actor === yo) irA(yo, -4.2, 11.4, () => irA(yo, -13, -1, () => irA(yo, -4.2, 10.6))); }
        else { a.base = a.p ? 'baila' : null; T(() => { a.base = null; }, 3500); acompanar(a.raiz.position.x + 1.2, a.raiz.position.z + .6, 'baila'); }
        M.particulas('💞', a.raiz.position.clone().setY(1.6), 8, .4);
      } else if (acc === 'bano' && !a.p) {
        if (a.tipo === 'gato') { irA(a, ARENERO[0], ARENERO[1] + .2, () => { a.raiz.position.y = .25; animTruco(a, 'sentarse', 2.4); T(() => { a.raiz.position.y = 0; if (actor === yo || !actor) datos.poner('_arenero', { n: ((st()._arenero || {}).n || 0) + 1 }); aCasa(); }, 2600); }); acompanar(ARENERO[0] - 1.2, ARENERO[1] + 1.6); }
        else { irA(a, PIPI[0], PIPI[1], () => { animTruco(a, 'sentarse', 2.4); T(() => { if (actor === yo || !actor) datos.poner('_tiradero_popo' + Math.floor(Date.now() / 1000), { x: PIPI[0] + .5, z: PIPI[1] + .3, tipo: 'popo', r: 0 }); aCasa(); }, 2600); }); acompanar(PIPI[0] + 1.4, PIPI[1] - 1); }
      } else if (acc === 'banarM') {
        const [tx, tz] = TINA;
        irA(a, tx, tz + 2, () => { a.raiz.position.set(tx, .45, tz); const iv = I(() => M.particulas('🫧', V3(tx, 1.3, tz), 3, .35), 300); T(() => { clearInterval(iv); a.raiz.position.set(tx, 0, tz + 2); M.particulas('✨', V3(tx, 1.2, tz + 2), 8, .3); animTruco(a, 'rodar', 1.2); aCasa(); }, 4000); }); acompanar(tx + 1.2, tz + 2.4);
      } else if (acc === 'cepillar') {
        acompanar(a.raiz.position.x + 1.1, a.raiz.position.z + .4, 'recoge'); M.particulas('✨', a.raiz.position.clone().setY(1), 8, .3); animTruco(a, 'sentarse', 2);
      } else if (acc === 'hacerTruco') {
        const ts = entr(quien).trucos; if (ts.length) { const tr = ts[Math.floor(Math.random() * ts.length)]; animTruco(a, tr, 2); M.burbuja(a.raiz, TRUCOS.find(x => x[0] === tr)[1], 1800, 1.6); M.particulas('⭐', a.raiz.position.clone().setY(1.2), 6, .35); }
      } else if (acc === 'panal') {
        // Al cambiador: la bebé se acuesta, se le cambia el pañal y regresa
        const [cx, cz] = CAMBIADOR;
        irA(a, cx + 1.1, cz, () => {
          a.raiz.rotation.order = 'YXZ'; a.raiz.rotation.set(-Math.PI / 2, Math.PI, 0); a.raiz.position.set(cx, 1.02, cz + .35); a.base = null;
          const iv = I(() => M.particulas(['🧷', '✨', '💞'][Math.floor(Math.random() * 3)], V3(cx, 1.4, cz), 1, .3), 400);
          T(() => { clearInterval(iv); a.raiz.rotation.set(0, 0, 0); a.raiz.rotation.order = 'XYZ'; a.raiz.position.set(cx + 1.1, 0, cz); M.particulas('✨', V3(cx + 1.1, 1, cz), 8, .3); aCasa(); }, 3800);
        });
        if (actor === yo) irA(yo, cx + 1.15, cz + .9, () => { yo.raiz.rotation.y = -Math.PI / 2 - .4; M.accion(yo, 'recoge', 3.4); });
      }
    }
    // --- El kínder: las niñas se suben al carro familiar ---
    function subirNinas(ids, autoId) {
      const [cx, cz] = [AUTOS[autoId].x, AUTOS[autoId].z];
      for (const id of ids) { const a = fam[id]; if (!a) continue; soltar(a); a.enViaje = true; irA(a, cx - 2.4, cz - 1.2, () => { a.raiz.visible = false; }); }
    }
    // Durante las escenas, los carros cercanos se esconden para que se vea todo
    function ocultarAutos(x, ms) { for (const a of Object.values(AUTOS)) if (Math.abs(a.x - x) < 18) { a.obj.visible = false; setTimeout(() => { a.obj.visible = true; }, ms); } }
    // La despedida en la puerta del kínder
    function dejarEnKinder(ids, autoId, actorEsYo) {
      const k = TIENDA.kinder, a0 = AUTOS[autoId], puerta = [k.x, FRENTE_Z - .4];
      if (actorEsYo) { ocupado = 'kinder'; foco = [k.x, 2, FRENTE_Z - 3]; M.cam.yaw = Math.PI - .55; M.cam.dist = 12; M.cam.pitch = .42; }
      ocultarAutos(k.x, 9000);
      const maestra = GENTE.maestra();
      const mRaiz = new THREE.Group(); mRaiz.add(maestra.g); mRaiz.position.set(puerta[0] + 1.8, 0, puerta[1] + .2); mRaiz.rotation.y = Math.PI; S.add(mRaiz);
      const lab = M.etiqueta('Maestra', true); lab.position.y = 2.75; lab.scale.multiplyScalar(.7); mRaiz.add(lab);
      const mAv = { p: maestra, raiz: mRaiz, estado: 'quieta', hasta: 0, t: 0, destino: null, vel: 2 }; M.avatares.push(mAv);
      M.accion(mAv, 'saluda', 6);
      ids.forEach((id, i) => {
        const a = fam[id]; if (!a) return; a.enViaje = true;
        a.raiz.position.set(a0.x + 1.5 + i, 0, a0.z + 2.8); a.raiz.visible = true;
        setTimeout(() => irA(a, puerta[0] - .7 + i * 1.4, puerta[1] + 2.2, () => {
          a.raiz.rotation.y = 0; M.accion(a, 'saluda', 2.6);
          M.burbuja(a.raiz, i ? '¡Bye papi! 💙' : '¡Bye mami! 💞', 2600, 2.3);
          M.particulas('💞', a.raiz.position.clone().setY(1.6), 6, .4);
          setTimeout(() => { M.accion(mAv, 'abraza', 1.5); irA(a, puerta[0], puerta[1] - .6, () => { a.raiz.visible = false; }); }, 2700);
        }), 400 + i * 500);
      });
      setTimeout(() => { S.remove(mRaiz); M.avatares.splice(M.avatares.indexOf(mAv), 1); if (actorEsYo) { ocupado = null; foco = null; } }, 9000);
    }
    function recogerDelKinder(ids, autoId, actorEsYo) {
      const k = TIENDA.kinder, a0 = AUTOS[autoId];
      if (actorEsYo) { ocupado = 'kinder'; foco = [k.x, 2, FRENTE_Z - 3]; M.cam.yaw = Math.PI - .55; M.cam.dist = 12; M.cam.pitch = .42; }
      ocultarAutos(k.x, 5200);
      ids.forEach((id, i) => {
        const a = fam[id]; if (!a) return; soltar(a); a.enViaje = true;
        a.raiz.position.set(k.x + i, 0, FRENTE_Z - .8); a.raiz.visible = true;
        M.burbuja(a.raiz, '¡Ya llegaron! 🥰', 2000, 2.3);
        irA(a, a0.x + 1.5 + i, a0.z + 2.6, () => { M.particulas('💞', a.raiz.position.clone().setY(1.5), 5, .4); a.raiz.visible = false; });
      });
      setTimeout(() => { if (actorEsYo) { ocupado = null; foco = null; } }, 5200);
    }
    // --- El hospital: nace una bebita ---
    let ocultosNac = 0;   // mientras sale del hospital la escena, los de verdad (que siguen en el carro) no se ven
    M.animar(() => { if (ocultosNac && M.reloj < ocultosNac) for (const av of [yo, el]) if (av && av.raiz) av.raiz.visible = false; });
    function nacimiento(id, actorEsYo) {
      const h = TIENDA.hospital, m = MIEMBROS.find(x => x.id === id);
      if (actorEsYo) { ocupado = 'hospital'; foco = [h.x, 2.4, FRENTE_Z - 2]; M.cam.yaw = Math.PI - .55; M.cam.dist = 12; M.cam.pitch = .42; }
      ocultarAutos(h.x, 8000);
      const cont = new THREE.Group(); cont.position.set(h.x, 0, FRENTE_Z - 2.5); cont.rotation.y = Math.PI; S.add(cont);
      // Ustedes dos (con su ropa de hoy) salen del hospital con la bebé; mientras, los de verdad se esconden junto con el carro
      const avDe = (perfil) => perfil === M.PERFIL ? yo : el;
      const copia = (av, fb) => { if (!av || !av.p) return fb(); const o = [], c = []; av.p.g.traverse(x => o.push(x)); const g = av.p.g.clone(true); g.traverse(x => c.push(x)); const k = (r) => r ? c[o.indexOf(r)] : null;
        const r = { g, brazoI: k(av.p.brazoI), brazoD: k(av.p.brazoD), piernaI: k(av.p.piernaI), piernaD: k(av.p.piernaD), cabeza: k(av.p.cabeza) }; const pz = k(panza); if (pz) pz.visible = false; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true; return r; };
      const mama = copia(avDe('brittani'), () => crearChicaN(Object.assign({}, ROPA_ELLA0, st()._ropa_brittani || {}))), papa = copia(avDe('lalito'), () => { const p = crearChico(); p.casco.visible = false; p.martillo.visible = false; return p; });
      mama.g.position.x = -.75; papa.g.position.x = .75; cont.add(mama.g, papa.g);
      const bebe = MN.nina(Object.assign({}, m.o, { esc: .38, panal: true, peinado: 'bebe' }));
      bebe.g.rotation.order = 'YXZ'; bebe.g.rotation.set(-Math.PI / 2, Math.PI / 2, 0); bebe.g.position.set(-.42, 1.02, .34); cont.add(bebe.g);   // acostadita de lado en los brazos de mamá, carita hacia arriba
      const manta = malla(geo('esf', .2, 12, 8), '#ffd1e6', -.72, .98, .34, cont); manta.scale.set(1.9, .75, .9);
      ocultosNac = M.reloj + 8;
      const anim = (t) => { if (!cont.parent) return;
        for (const b of [mama.brazoI, mama.brazoD]) b && b.rotation.set(-1.15 + Math.sin(t * 2.2) * .05, 0, b === mama.brazoI ? -.35 : .35);
        mama.g.rotation.z = Math.sin(t * 2.2) * .05; bebe.g.position.y = 1.02 + Math.sin(t * 2.2) * .02;
        const sal = Math.abs(Math.sin(t * 5)); papa.g.position.y = sal * .12; if (papa.brazoD) papa.brazoD.rotation.set(-2.7 + Math.sin(t * 9) * .35, 0, 0); if (papa.brazoI) papa.brazoI.rotation.set(-.2, 0, .25);
        if (papa.cabeza) papa.cabeza.rotation.y = -.35; if (mama.cabeza) mama.cabeza.rotation.set(.35, .35, 0); };
      M.animar(anim);
      const aM = { raiz: mama.g }, aP = { raiz: papa.g };
      const cartel = $('cine'); cartel.hidden = false; cartel.innerHTML = `<b>💞 ¡Nació ${nombre(id)}! 💞</b><span>Bienvenida a la familia Avalos Alderete</span>`;
      M.sonar('listo'); let n = 0; const iv = setInterval(() => { M.particulas(n % 2 ? '💞' : '✨', V3(h.x - .5, 2.5, FRENTE_Z - 1), 6, .5); if (++n > 12) clearInterval(iv); }, 600);
      setTimeout(() => { cartel.hidden = true; S.remove(cont); ocultosNac = 0; if (actorEsYo) { ocupado = null; foco = null; }
        if (!yo.enViaje && !manejando && !copi) yo.raiz.visible = true; if (el && el.raiz && !el.enViaje) el.raiz.visible = true; }, 8000);   // que se vuelvan a ver al terminar
    }
    // --- Pescar en el muelle ---
    // La cubetita siempre está en el muelle, junto a donde se pesca, con los pescados que tienes
    const CUBETA = [MUELLE[0] - 1.25, MUELLE[1] + .85];
    const cubeta = new THREE.Group(); {
      malla(geo('cil', .3, .24, .46, 18, true), mat('#9aa3b2', { brillo: 80, doble: true }), 0, .23, 0, cubeta);
      malla(geo('cil', .24, .24, .02, 18), '#9aa3b2', 0, .01, 0, cubeta);
      for (const y of [.08, .4]) malla(geo('toro', .29 - (y < .2 ? .05 : 0), .012, 6, 20), '#7d8594', 0, y, 0, cubeta).rotation.x = Math.PI / 2;
      malla(geo('cil', .28, .28, .02, 18), mat('#6fb1d9', { op: .85, brillo: 120 }), 0, .38, 0, cubeta);
      const asa = malla(geo('toro', .3, .012, 6, 20, Math.PI), '#5d6170', 0, .46, 0, cubeta); asa.rotation.y = .4;
      cubeta.position.set(CUBETA[0], .56, CUBETA[1]); cubeta.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(cubeta);
    }
    const enCubeta = new THREE.Group(); enCubeta.position.y = .34; cubeta.add(enCubeta);
    function modeloPez(c) {
      const g = new THREE.Group(); const cu = malla(geo('esf', .18, 12, 8), c, 0, 0, 0, g); cu.scale.set(1, .48, .3);
      const co = malla(geo('cono', .1, .14, 4), c, -.22, 0, 0, g); co.rotation.z = Math.PI / 2; co.scale.z = .25;
      malla(geo('esf', .025, 6, 4), '#1b1b22', .12, .03, .05, g); malla(geo('esf', .025, 6, 4), '#1b1b22', .12, .03, -.05, g);
      return g;
    }
    const COL_PEZ = ['#9fb3c8', '#c9a86a', '#7d8a6a', '#ff9a7a'];
    let pecesVistos = -1;
    function pintarCubeta() { const n = Math.min(5, inv().pescados || 0); if (n === pecesVistos) return; pecesVistos = n; enCubeta.clear(); for (let i = 0; i < n; i++) { const f = modeloPez(COL_PEZ[i % 4]); f.position.set(Math.cos(i * 2.4) * .1, i * .03, Math.sin(i * 2.4) * .1); f.rotation.set(Math.PI / 2 - .3, i * 1.3, 0); f.scale.setScalar(.75); enCubeta.add(f); } }
    pintarCubeta(); M.animar((t) => { if (Math.floor(t * 2) % 2 === 0) pintarCubeta(); });
    let pescaOtro = null;   // la pesca del otro (para verla en tiempo real)
    function pescar(av = yo) {
      const remoto = av !== yo;
      if (!remoto) { manosLibres(); ocupado = 'pesca'; parar(yo); if (corriendo) ponerCorrer(false); }
      const X0 = MUELLE[0] - 2.2, Y0 = .56, Z0 = MUELLE[1] + (av.perfil === 'lalito' ? -.55 : .55);   // cada quien en su lado del muelle
      av.raiz.position.set(X0, Y0, Z0); av.raiz.rotation.y = -Math.PI / 2; av.base = null;
      if (!remoto) { M.cam.yaw = .2; M.cam.pitch = .3; M.cam.dist = 7.5; }
      // La caña: sale de la mano y apunta hacia adelante, lejos del cuerpo
      const cana = new THREE.Group(); cana.position.set(0, -.46, .03); av.p.brazoD.add(cana);
      const vara = new THREE.Group(); cana.add(vara);
      malla(geo('cil', .014, .03, 2.5, 6), '#5e3a1e', 0, 1.05, 0, vara);
      malla(geo('cil', .04, .04, .32, 8), '#22264a', 0, -.06, 0, vara);
      const carrete = malla(geo('cil', .07, .07, .06, 14), '#c9ced8', .08, .16, 0, vara); carrete.rotation.z = Math.PI / 2;
      for (const y of [.7, 1.3, 1.9]) malla(geo('toro', .025, .006, 4, 8), '#c9ced8', 0, y, .03, vara);
      const punta = new THREE.Object3D(); punta.position.y = 2.3; vara.add(punta);
      // Sedal y corcho
      const NP = 14, lp = new Float32Array(NP * 3), lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
      const sedal = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: .85 })); sedal.frustumCulled = false; S.add(sedal);
      const corcho = new THREE.Group(); malla(geo('esf', .1, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#e0263d', 0, 0, 0, corcho); malla(geo('esf', .1, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#ffffff', 0, 0, 0, corcho); malla(geo('cil', .012, .012, .14, 6), '#ffffff', 0, .12, 0, corcho); S.add(corcho);
      const AGUA = V3(X0 - 5.4, .1, Z0 + (av.perfil === 'lalito' ? -.6 : .8));
      const pez = modeloPez(COL_PEZ[Math.floor(Math.random() * 4)]); pez.visible = false; S.add(pez);
      if (!remoto) M.presencia({ vida: { acc: 'pesca' } });
      const panel = remoto ? document.createElement('div') : $('pesca'); panel.hidden = false; panel.innerHTML = '🎣 Lanzando la caña…'; panel.className = '';
      let fase = 'prepara', t0 = M.reloj, vivo = true, tFase = 0;
      const ease = (k) => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, out = (k) => 1 - (1 - k) ** 3;
      const tp = V3(), desde = V3(), pezDesde = V3();
      const lerp = (a, b, k) => a + (b - a) * k;
      M.animar((t, dt) => {
        if (!vivo) return;
        const f = t - t0, ft = t - tFase;
        // Pose: brazo derecho con la caña (θ) y ángulo de la caña sobre el horizonte (φ)
        let th = -1.15, phi = .62, iz = -.95;
        if (fase === 'prepara') { const k = ease(Math.min(1, f / .8)); th = lerp(-.5, -3.35, k); phi = lerp(.62, 2.45, k); iz = lerp(-.4, -1.5, k); if (f > .8) { fase = 'lanza'; tFase = t; } }
        else if (fase === 'lanza') { const k = out(Math.min(1, ft / .35)); th = lerp(-3.35, -1.05, k); phi = lerp(2.45, .5, k); iz = lerp(-1.5, -.95, k); if (ft > .12 && !corcho.userData.vuela) { corcho.userData.vuela = true; punta.getWorldPosition(desde); corcho.userData.t = t; } }
        else if (fase === 'pica') { th = -1.15 + Math.sin(t * 28) * .07; phi = .5 + Math.sin(t * 28) * .1; }
        else if (fase === 'saca') { const k = out(Math.min(1, ft / .45)); th = lerp(-1.15, -2.5, k); phi = lerp(.6, 1.35, k); }
        else if (fase === 'espera') { th = -1.12 + Math.sin(t * 1.3) * .03; phi = .55; }
        const p = av.p; p.brazoD.rotation.set(th, 0, -.38); vara.rotation.set((Math.PI / 2 - phi) - th, 0, 0);
        p.brazoI.rotation.set(Math.min(-.4, iz), 0, .55); if (p.cuerpo) p.cuerpo.rotation.x = fase === 'prepara' ? -.08 : fase === 'lanza' ? .12 : 0;
        punta.getWorldPosition(tp);
        // El corcho vuela en arco hasta el agua
        if (corcho.userData.vuela && fase !== 'saca' && fase !== 'fin') {
          const k = Math.min(1, (t - corcho.userData.t) / .7);
          if (k < 1) corcho.position.set(lerp(desde.x, AGUA.x, k), lerp(desde.y, AGUA.y, k) + Math.sin(k * Math.PI) * 2.2, lerp(desde.z, AGUA.z, k));
          else { if (fase === 'lanza') { fase = 'espera'; tFase = t; panel.innerHTML = '🎣 Esperando a que pique…'; M.particulas('💧', AGUA.clone().setY(.3), 4, .25); } corcho.position.set(AGUA.x, AGUA.y + (fase === 'pica' ? Math.sin(t * 30) * .1 - .05 : Math.sin(t * 3) * .025), AGUA.z); }
        } else if (!corcho.userData.vuela) corcho.position.set(tp.x, tp.y - .5, tp.z);
        // Al sacar: el pez sale del agua, vuela y cae en la cubeta
        let fin = corcho.position;
        if (fase === 'saca') {
          const k = Math.min(1, ft / 1.1), cub = V3(CUBETA[0], .56 + 1, CUBETA[1]);
          if (k < .55) { const u = out(k / .55); pez.position.set(lerp(pezDesde.x, tp.x + .3, u), lerp(pezDesde.y, tp.y - .6, u) + Math.sin(u * Math.PI) * .8, lerp(pezDesde.z, tp.z, u)); }
          else { const u = ease((k - .55) / .45); pez.position.set(lerp(tp.x + .3, cub.x, u), lerp(tp.y - .6, cub.y - .55 * u, u) + Math.sin(u * Math.PI) * .5, lerp(tp.z, cub.z, u)); }
          pez.rotation.z = Math.sin(t * 22) * .5; pez.rotation.y = t * 3; corcho.position.copy(pez.position).add(V3(0, .2, 0)); fin = corcho.position;
          if (k >= 1 && pez.visible) { pez.visible = false; M.particulas('💧', V3(CUBETA[0], 1, CUBETA[1]), 5, .25); pecesVistos = -1; pintarCubeta(); }
        }
        // El sedal (con una curvita)
        const pos = lg.attributes.position.array, dist = tp.distanceTo(fin), comba = fase === 'espera' || fase === 'pica' ? Math.min(.8, dist * .08) : 0;
        for (let i = 0; i < NP; i++) { const u = i / (NP - 1); pos[i * 3] = lerp(tp.x, fin.x, u); pos[i * 3 + 1] = lerp(tp.y, fin.y + .1, u) - Math.sin(u * Math.PI) * comba; pos[i * 3 + 2] = lerp(tp.z, fin.z, u); }
        lg.attributes.position.needsUpdate = true;
      });
      const terminar = (ms) => setTimeout(() => { vivo = false; av.p.brazoD.remove(cana); S.remove(sedal); S.remove(corcho); S.remove(pez); if (av.p.cuerpo) av.p.cuerpo.rotation.x = 0; panel.hidden = true; if (!remoto) ocupado = null; else pescaOtro = null; }, ms);
      const resultado = (ok) => {
        panel.onclick = null; panel.className = '';
        if (ok) {
          const PECES = [['una mojarra', '🐟'], ['una trucha', '🐟'], ['un bagre', '🐡'], ['un salmón', '🍣']], [n, e] = PECES[Math.floor(Math.random() * PECES.length)];
          fase = 'saca'; tFase = M.reloj; pezDesde.copy(corcho.position); pez.position.copy(pezDesde); pez.visible = true; M.particulas('💦', corcho.position.clone().setY(.4), 8, .35);
          if (!remoto) { gastar({ pescados: 1 }); progreso('pesca'); M.presencia({ vida: { acc: 'pescaF', f: 'ok' } }); } M.sonar('listo');
          setTimeout(() => M.particulas(e, V3(CUBETA[0], 1.6, CUBETA[1]), 6, .45), 1100);
          panel.innerHTML = `🎉 ¡Pescaste ${n}! ${e}<small>Ya está en la cubeta · llévalo a la cocina para cocinarlo</small>`;
          terminar(2600);
        } else { if (!remoto) M.presencia({ vida: { acc: 'pescaF', f: 'falla' } }); M.sonar('error'); fase = 'fin'; panel.innerHTML = '😅 ¡Se escapó! Inténtalo otra vez'; corcho.visible = false; terminar(1600); }
      };
      const picar = () => { if (fase !== 'espera') return false; fase = 'pica'; return true; };
      if (remoto) { pescaOtro = { pica: () => picar(), resultado, fin: () => { if (vivo) terminar(0); } }; return; }
      const tPica = 3400 + Math.random() * 4000;
      setTimeout(() => {
        if (!picar()) return; M.sonar('campana'); M.presencia({ vida: { acc: 'pescaF', f: 'pica' } });
        panel.innerHTML = '❗ ¡PICÓ! ¡Toca aquí rápido!'; panel.className = 'pica';
        const cerrar = setTimeout(() => { if (fase === 'pica') resultado(false); }, 1600);
        panel.onclick = () => { if (fase !== 'pica') return; clearTimeout(cerrar); resultado(true); };
      }, tPica);
    }
    // --- Cocinar ---
    function cocinar() {
      if (atrasado('trastes')) { M.aviso('🧽 ¡Ya no hay trastes limpios! Laven los trastes primero (llevan más de 3 días)', 3800); return; }
      const v = inv();
      abrirTienda({ n: 'Cocina 🍳', venta: [], cocina: true, opciones: [
        ...RECETAS.map(r => [r.id, r.e, r.n, `2 🥫 → 4 🍽️ y se sirve en la mesa`, () => { $('tienda').hidden = true; empezarReceta(r); return 'receta'; }]),
        ['pescado', '🐟', 'Comida para el refugio', `1 🐟 → 4 🥡 para donar en el refugio Casa Esperanza (tienes ${v.pescados} 🐟)`, () => gastar({ pescados: -1, donar: 4 })],
      ] });
    }
    // --- Tiendas ---
    function abrirTienda(t) {
      const p = $('tienda'), v = inv(); p.hidden = false;
      const filas = t.cocina ? t.opciones.map(([k, e, n, d], i) => `<button data-i="${i}"><span>${e}</span><b>${n}</b><small>${d}</small></button>`) : t.venta.map(([k, cant, precio, n], i) => `<button data-i="${i}"><span>${INV_E[k] || '🧸'}</span><b>${n}</b><small>$${precio}</small></button>`);
      p.innerHTML = `<div class="caja"><h3>${t.n}</h3><p>💵 Tienen $${v.dinero}</p><div class="lista">${filas.join('')}</div><button class="cerrar">Salir</button></div>`;
      p.querySelector('.cerrar').onclick = () => { p.hidden = true; };
      p.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (t.cocina) {
          const res = t.opciones[i][4](); if (res === 'receta') return;
          if (!res) { M.aviso('No tienes ingredientes para eso 😅'); M.sonar('error'); return; }
          p.hidden = true; manosLibres(); ocupado = 'cocina'; const tipoC = t.opciones[i][0]; irA(yo, ...frente(ESTUFA), () => { yo.raiz.rotation.y = MIRA; M.accion(yo, 'cocina', 7); herramienta(yo, { d: tipoC === 'pescado' ? 'espatula' : 'cuchara' }, 7); cocinarVisual(tipoC, 6); M.presencia({ vida: { acc: 'cocinarV', t: tipoC } }); setTimeout(() => { ocupado = null; M.sonar('listo'); M.aviso('🥡 ¡Listo! 4 comidas empacadas para el refugio Casa Esperanza. Llévenlas al pueblo para donarlas 💞', 4500); datos.poner('_trastes', { n: ((st()._trastes || {}).n || 0) + 1 }); }, 6600); });
          return;
        }
        const [k, cant, precio, n] = t.venta[i];
        if (k === 'juguete') { if (!gastar({ dinero: -precio })) { M.aviso('No alcanza el dinero 😅'); return; } for (const a of Object.values(fam)) if (a.p) cambiar(a.m.id, { feliz: 100 }); M.sonar('listo'); M.aviso('🧸 ¡Las niñas van a estar felices!'); abrirTienda(t); return; }
        if (!gastar({ dinero: -precio, [k]: cant })) { M.aviso('No alcanza el dinero 😅 Lalito puede ir a trabajar 💼'); M.sonar('error'); return; }
        M.sonar('poner'); M.aviso(`🛍️ Compraste ${n.toLowerCase()}`); abrirTienda(t);
      });
    }
    // La animación de la adopción (se ve igual en los dos celulares)
    function animAdopcion(av, cual, look, cu, remoto) {
      const ref = mascotasRef.find(m => m.look.id === look.id && m.tipo === cual);
      const nom = cu.nombre || (cual === 'perro' ? 'Scooby' : 'Michi');
      // Punto de encuentro frente al mostrador; el animalito sale de su corral (o brinca de su torre) y corre hacia ti
      const MX = RX - .5, MZ = RZ - 1.2, YX = MX + 1.5, YZ = MZ + .2;
      if (!remoto || adentro === 'refugio') { foco = [MX + .9, 1.2, MZ]; M.cam.yaw = -1.05; M.cam.dist = 6; M.cam.pitch = .28; }   // de frente para ver el abrazo
      const an = crearMascota(cual, look.id, cu), w = new THREE.Group(); w.add(an); S.add(w);
      const p0 = ref ? ref.w.position.clone() : V3(MX, 0, RZ - 3);
      if (ref) ref.w.visible = false;
      const ruta = [[p0.x, p0.y, p0.z, 0], [p0.x, 0, RZ - 3.4, .9], [MX, 0, MZ, 2.9]];   // [x, y, z, segundo]
      w.position.copy(p0);
      if (!remoto) irA(av, YX, YZ, () => { av.raiz.rotation.y = -Math.PI / 2; M.accion(av, 'recoge', 1.2); });
      const cartel = $('cine');
      const t0 = performance.now(); let fase = 0, enBrazos = false;
      const mira = (dx, dz) => Math.atan2(-dz, dx);
      const anima = () => {
        const u = (performance.now() - t0) / 1000; if (!w.parent) return;
        const patas = an.userData.patas || [], cola = an.userData.cola, cab = an.userData.cabeza;
        if (cola) cola.rotation.x = Math.sin(u * 16) * .6;
        if (u < 2.9) {   // sale y corre trotando
          const k = u < .9 ? 0 : 1, [x0, y0, z0, s0] = ruta[k], [x1, y1, z1, s1] = ruta[k + 1], f = (u - s0) / (s1 - s0);
          const x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, salto = k === 0 ? Math.sin(f * Math.PI) * .5 : Math.abs(Math.sin(u * 9)) * .08;
          w.position.set(x, y0 + (y1 - y0) * f + salto, z); w.rotation.y = mira(x1 - x0, z1 - z0);
          patas.forEach((pg, i) => { pg.rotation.z = Math.sin(u * 14 + (i === 0 || i === 3 ? 0 : Math.PI)) * .55; });
          if (cab) cab.rotation.z = Math.sin(u * 14) * .06;
        } else if (u < 3.6) {   // se para, te mira y brinca a tus brazos
          if (!fase) { fase = 1; M.burbuja(av.raiz, cual === 'perro' ? '¡Ven, ' + nom + '! 💞' : '¡Ven, ' + nom + '! 💞', 1500, 2.4); }
          patas.forEach(pg => pg.rotation.z = 0);
          av.p.g.updateMatrixWorld(true); const dest = av.p.g.localToWorld(V3(0, .82, .85)), f = Math.min(1, (u - 3.1) / .5);
          if (u < 3.1) w.rotation.y = mira(av.raiz.position.x - MX, av.raiz.position.z - MZ);
          else { w.position.set(MX + (dest.x - MX) * f, dest.y * f + Math.sin(f * Math.PI) * .9, MZ + (dest.z - MZ) * f); patas.forEach(pg => pg.rotation.z = -.6 * Math.sin(f * Math.PI)); }
        } else {   // abrazo: lo cargas, se acurruca y te da besitos
          if (!enBrazos) { enBrazos = true; M.sonar('listo'); M.accion(av, 'abraza', 4.2);
            cartel.hidden = false; cartel.style.top = '64%'; cartel.innerHTML = `<b style="font-size:26px">📜 Certificado de adopción ${cual === 'perro' ? '🐶' : '🐱'}</b><span><b style="display:inline;font:800 15px var(--font);color:#e0263d">${nom}</b> · ${look.n}, ${look.d}<br>Adoptado por Lalito y Brittybee el ${DIAS[(reloj().dia + 2) % 7]} · ¡Ya es parte de la familia! 💞🐾</span>`; }
          av.p.g.updateMatrixWorld(true); w.position.copy(av.p.g.localToWorld(V3(0, .82, .85))); w.rotation.y = av.raiz.rotation.y - Math.PI / 2; an.rotation.z = .5;   // sentadito en tus brazos, mirando al frente (sin atravesarte)
          av.p.brazoI.rotation.set(-1.4, 0, .4); av.p.brazoD.rotation.set(-1.4, 0, -.4); av.p.cuerpo.rotation.z = Math.sin(u * 3) * .07;
          patas.forEach(pg => pg.rotation.z = -.5);
          if (cab) { cab.rotation.z = .25 + Math.sin(u * 5) * .1; cab.rotation.y = Math.sin(u * 2) * .3; }
          if (Math.floor(u * 2.5) !== Math.floor((u - .02) * 2.5)) M.particulas(Math.random() < .5 ? '💞' : (cual === 'perro' ? '🐾' : '😽'), w.position.clone().setY(w.position.y + .6), 2, .35);
        }
        if (u < 7.8) requestAnimationFrame(anima);
      };
      requestAnimationFrame(anima);
      return w;
    }
    function adoptar(cual, look) {
      const e = etapa();
      if ((cual === 'perro' && e !== 0) || (cual === 'gato' && e !== 1)) return;
      arreglarPro(); if (pro().p < 4) { M.aviso('💍 Primero vivan su historia: la pedida, la boda y la luna de miel 💞', 3500); return; }
      const cu = look.cu || {}; salidaAuto = ultimoAuto && Math.hypot(AUTOS[ultimoAuto].x - RX, AUTOS[ultimoAuto].z - RZ) < 50 ? ultimoAuto : null;
      datos.poner('_look_' + cual, Object.assign({ id: look.id }, cu)); datos.poner('_nombres', Object.assign({}, st()._nombres || {}, { [cual]: cu.nombre || (cual === 'perro' ? 'Scooby' : 'Michi') }));
      const ref = mascotasRef.find(m => m.look.id === look.id && m.tipo === cual);
      ocupado = 'refugio'; if (corriendo) ponerCorrer(false); parar(yo);
      const w = animAdopcion(yo, cual, look, cu, false), cartel = $('cine');
      M.presencia({ vida: { acc: 'adoptar', q: cual, look: look.id, cu } });
      M.sonar('pop');
      setTimeout(() => {
        cartel.hidden = true; cartel.style.top = ''; S.remove(w); ocupado = null; foco = null; yo.p.cuerpo.rotation.z = 0;
        datos.poner('_historia', { e: e + 1, tj: ahoraJ() });
        datos.poner(cual, { v: Object.fromEntries(NEC[cual].map(([k]) => [k, 95])), tv: ahoraJ(), lugar: salidaAuto ? 'carro:' + salidaAuto : 'casa' });
        if (salidaAuto) setTimeout(() => { const a = fam[cual]; if (a) { a.enViaje = true; a.raiz.visible = false; } }, 50);
        M.aviso(`${cual === 'perro' ? '🐶' : '🐱'} ${cu.nombre || ''} ${salidaAuto ? 'ya te espera en el carro. ¡Llévalo a casa!' : 'ya te espera en la casa 🏠'}`, 3500);
      }, 8000);
    }

    /* ----- Los juguetes de las niñas ----- */
    function modeloJuguete(k) {
      const g = new THREE.Group();
      switch (k) {
        case 'sonaja': { malla(geo('cil', .04, .04, .35, 8), '#ffd34d', 0, .18, 0, g); malla(geo('esf', .13, 12, 10), '#ff8fb8', 0, .4, 0, g); malla(geo('toro', .1, .03, 6, 12), '#7fb2ec', 0, .02, 0, g).rotation.x = Math.PI / 2; break; }
        case 'mordedera': { const t = malla(geo('toro', .16, .06, 8, 16), '#7be3a6', 0, .07, 0, g); t.rotation.x = Math.PI / 2; break; }
        case 'movil': { malla(geo('cil', .02, .02, .5, 6), '#ffffff', 0, .25, 0, g); const brazo = grupo(g, 0, .5, 0); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; malla(geo('cil', .01, .01, .35, 4), '#ffffff', Math.cos(a) * .35, -.15, Math.sin(a) * .35, brazo); const e = MN.estrella(.1, ['#ffd34d', '#ff8fb8', '#7fb2ec', '#7be3a6'][i]); e.position.set(Math.cos(a) * .35, -.35, Math.sin(a) * .35); brazo.add(e); } g.userData.anim = (t) => { brazo.rotation.y = t * .5; }; break; }
        case 'gimnasio': { malla(geo('cil', .7, .7, .04, 24), '#fff3c4', 0, .02, 0, g); for (const r of [0, Math.PI / 2]) { const a = malla(geo('toro', .6, .04, 6, 20, Math.PI), ['#ff8fb8', '#7fb2ec'][r ? 1 : 0], 0, 0, 0, g); a.rotation.y = r; } for (let i = 0; i < 3; i++) malla(geo('esf', .07, 8, 6), ['#ffd34d', '#2fbf71', '#e0263d'][i], -.2 + i * .2, .45, 0, g); break; }
        case 'muneca': { const n = MN.nina({ ropa: '#c98bff', peinado: 'coletas', esc: .32 }); g.add(n.g); break; }
        case 'casita': { malla(geo('caja', .9, .7, .6), '#ffd1e6', 0, .35, 0, g); const t = malla(geo('cono', .75, .5, 4), '#c98bff', 0, .95, 0, g); t.rotation.y = Math.PI / 4; malla(geo('caja', .2, .32, .02), '#8a5cd6', 0, .16, .31, g); for (const sx of [-1, 1]) malla(geo('caja', .18, .18, .02), '#d6e8ff', sx * .28, .45, .31, g); break; }
        case 'carriola': { malla(geo('caja', .5, .3, .35), '#7fb2ec', 0, .4, 0, g); const c = malla(geo('esf', .28, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#5a8fd8', { doble: true }), -.15, .55, 0, g); c.rotation.z = .6; malla(geo('cil', .02, .02, .5, 6), '#c9ced8', .3, .6, 0, g).rotation.z = -.5; for (const x of [-.18, .18]) for (const z of [-.18, .18]) malla(geo('cil', .08, .08, .04, 10), '#22264a', x, .08, z, g).rotation.x = Math.PI / 2; break; }
        case 'cocinita': { malla(geo('caja', .9, .7, .45), '#ffb238', 0, .35, 0, g); malla(geo('caja', .92, .04, .47), '#ffffff', 0, .72, 0, g); for (const x of [-.2, .2]) malla(geo('toro', .1, .02, 6, 12), '#22264a', x, .75, 0, g).rotation.x = Math.PI / 2; malla(geo('caja', .4, .3, .02), '#22264a', 0, .35, .23, g); break; }
        case 'oso': { const o = crearObjeto('peluche'); o.scale.setScalar(.55); g.add(o); break; }
        case 'unicornio': { const u = MN.cuadrupedo({ c: '#ffffff', cab: '#ffffff', hocico: '#ffd1e6', orejas: 'gato', colaC: '#c98bff', esc: .32 }); g.add(u); const cuerno = malla(geo('cono', .03, .16, 8), '#ffd34d', .2, .37, 0, g); cuerno.rotation.z = -.5; break; }
        case 'gatito': { const c = MN.cuadrupedo({ c: '#8a8f9c', cab: '#8a8f9c', hocico: '#ffffff', orejas: 'gato', colaLarga: true, colaArriba: true, esc: .3 }); g.add(c); break; }
        case 'conejo': { const c = MN.cuadrupedo({ c: '#ffe3ef', cab: '#ffe3ef', hocico: '#ffffff', orejas: 'largas', cola: false, esc: .28 }); g.add(c); break; }
        case 'pelota': { malla(geo('esf', .2, 16, 12), new THREE.MeshPhongMaterial({ map: texRayas('#e0263d', '#ffffff', 4), shininess: 80 }), 0, .2, 0, g); break; }
        case 'bloques': { for (let i = 0; i < 6; i++) malla(geo('caja', .18, .18, .18), ['#e0263d', '#2fbf71', '#3f6fd8', '#ffd34d', '#c98bff', '#ff8c2e'][i], (i % 3 - 1) * .2, .09 + Math.floor(i / 3) * .18, (i % 2) * .05, g); break; }
        case 'triciclo': { malla(geo('caja', .6, .06, .1), '#3f6fd8', 0, .3, 0, g); malla(geo('cil', .04, .04, .4, 6), '#3f6fd8', .28, .48, 0, g); malla(geo('caja', .06, .04, .4), '#22264a', .3, .68, 0, g); malla(geo('caja', .22, .05, .2), '#e0263d', -.1, .4, 0, g); malla(geo('cil', .2, .2, .05, 16), '#22264a', .3, .2, 0, g).rotation.x = Math.PI / 2; for (const z of [-.18, .18]) malla(geo('cil', .13, .13, .04, 14), '#22264a', -.28, .13, z, g).rotation.x = Math.PI / 2; break; }
        case 'caballito': { const c = MN.cuadrupedo({ c: '#d9822b', cab: '#d9822b', hocico: '#f4e0c0', orejas: 'largas', esc: .4 }); c.position.y = .15; g.add(c); for (const z of [-.15, .15]) { const b = malla(geo('toro', .45, .03, 6, 20, Math.PI), '#8a5a3c', 0, .15, z, g); b.rotation.z = Math.PI; } g.userData.anim = (t) => { c.rotation.z = Math.sin(t * 2) * .12; }; break; }
      }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; });
      return g;
    }
    const SLOTS = [U(-8.6, -3.3), U(-7.2, -3), U(-5, -3.1), U(-4.4, -4.8), U(-9.8, -4.6), U(-2.9, -5.4), U(-7.6, -4.6), [-8.4, 6.6], [-4.2, 6.9], [-3.4, 2.6], [-9.6, 2], U(-5.6, -5.2)];
    const juguetesCasa = new Map();
    const jugItems = () => Object.entries(st()).filter(([k, v]) => k.startsWith('_jug_') && !v.borrado).sort((a, b) => a[1].t - b[1].t);
    function pintarJuguetes() {
      for (const o of juguetesCasa.values()) S.remove(o); juguetesCasa.clear();
      let i = 0;
      for (const [id, v] of jugItems()) {
        const o = modeloJuguete(v.k);
        if (v.k === 'movil') o.position.set(CUNA[0], 1.6, CUNA[1]);
        else { const [x, z] = SLOTS[i % SLOTS.length]; o.position.set(x + Math.floor(i / SLOTS.length) * .5, 0, z); o.rotation.y = i * 1.3; i++; }
        if (o.userData.anim) M.animar(o.userData.anim);
        S.add(o); juguetesCasa.set(id, o);
      }
    }
    pintarJuguetes();
    const NOMBRE_JUG = { sonaja: 'sonaja', movil: 'móvil', mordedera: 'mordedera', gimnasio: 'gimnasio', muneca: 'muñeca', casita: 'casita', carriola: 'carriola', cocinita: 'cocinita', oso: 'osito', unicornio: 'unicornio', gatito: 'gatito', conejo: 'conejito', pelota: 'pelota', bloques: 'bloques', triciclo: 'triciclo', caballito: 'caballito' };

    /* ================= ADENTRO: REFUGIO Y SÚPER ================= */
    const CUARTOS = [{ x1: CASA.x1, x2: CASA.x2, z1: CASA.z1, z2: CASA.z2, alto: ALTO }, ...CUARTOS_EXTRA];
    function cuarto(cx, cz, w, d, alto, mPiso, mPared, mTecho = mat('#ffffff'), fachada = null) {
      const x1 = cx - w / 2, x2 = cx + w / 2, z1 = cz - d / 2, z2 = cz + d / 2, e = .3, hueco = 2.4;
      const pz = new THREE.Mesh(geo('plano', w, d), mPiso); pz.rotation.x = -Math.PI / 2; pz.position.set(cx, .03, cz); pz.receiveShadow = true; S.add(pz); pisos.push(pz);
      const mF = fachada ? mat(fachada.c) : null;
      const pared = (x, z, ww, dd, cara) => { const mats = mF ? [0, 1, 2, 3, 4, 5].map(i => i === cara ? mF : mPared) : mPared; const m = new THREE.Mesh(geo('caja', ww, alto, dd), mats); m.position.set(x, alto / 2, z); m.receiveShadow = true; S.add(m); muros.push(m); bloquear(x - ww / 2, z - dd / 2, x + ww / 2, z + dd / 2, .4); };
      pared(cx, z1, w, e, 5); pared(x1, cz, e, d, 1); pared(x2, cz, e, d, 0);
      pared((x1 + cx - hueco) / 2, z2, cx - hueco - x1, e, 4); pared((cx + hueco + x2) / 2, z2, x2 - cx - hueco, e, 4);
      const din = new THREE.Mesh(geo('caja', hueco * 2, alto - 3, e), mF ? [mPared, mPared, mPared, mPared, mF, mPared] : mPared); din.position.set(cx, 3 + (alto - 3) / 2, z2); S.add(din); muros.push(din);
      const tapa = new THREE.Mesh(geo('plano', hueco * 2, 3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); tapa.position.set(cx, 1.5, z2); tapa.visible = false; S.add(tapa); muros.push(tapa);
      for (const sx of [-1, 1]) malla(geo('caja', .4, 3, .5), '#ffffff', cx + sx * hueco, 1.5, z2, S);
      const tc = new THREE.Mesh(geo('plano', w, d), mTecho); tc.rotation.x = Math.PI / 2; tc.position.set(cx, alto, cz); S.add(tc);
      // Techo de afuera para que desde el bosque se vea como edificio
      const fuera = new THREE.Mesh(geo('caja', w + .6, .4, d + .6), mat('#9aa0ad')); fuera.position.set(cx, alto + .2, cz); S.add(fuera);
      if (fachada) {
        const cartel = new THREE.Mesh(geo('plano', Math.min(w - 2, 12), 1.5), new THREE.MeshBasicMaterial({ map: texTexto([fachada.n], { w: 1100, h: 180, tam: 76 }), transparent: true })); cartel.position.set(cx, alto + 1.2, z2 + .2); S.add(cartel);
        malla(geo('caja', Math.min(w - 2, 12) + .4, 1.9, .2), fachada.t, cx, alto + 1.2, z2 + .05, S);
        const toldo = new THREE.Mesh(geo('caja', hueco * 2 + 2, .12, 1.8), new THREE.MeshLambertMaterial({ map: texRayas(fachada.t, '#ffffff', 8) })); toldo.position.set(cx, 3.3, z2 + .9); toldo.rotation.x = .25; S.add(toldo);
        for (const sx of [-1, 1]) { const v = new THREE.Mesh(geo('plano', 3, 1.8), new THREE.MeshPhongMaterial({ color: 0xcfe6ff, transparent: true, opacity: .45, shininess: 120 })); v.position.set(cx + sx * (w / 4 + 1.5), 1.9, z2 + .17); S.add(v); malla(geo('caja', 3.2, .14, .3), '#ffffff', cx + sx * (w / 4 + 1.5), 1, z2 + .2, S); }
        const tapete = new THREE.Mesh(geo('plano', 3, 1.4), mat(fachada.t)); tapete.rotation.x = -Math.PI / 2; tapete.position.set(cx, .03, z2 + 1); S.add(tapete);
      }
      CUARTOS.push({ x1, x2, z1, z2, alto });
      return { x1, x2, z1, z2, puerta: [cx, z2 - 1.6] };
    }
    const lucesCuarto = (pts, alto, c = 0xfff4e0) => { for (const [x, z] of pts) { const l = new THREE.PointLight(c, .7, 18, 1.4); l.position.set(x, alto - .6, z); S.add(l); malla(geo('caja', 2.2, .08, .6), new THREE.MeshBasicMaterial({ color: 0xffffff }), x, alto - .05, z, S, false); } };
    const npc = (persona, x, z, ry, nombreN) => { const r = new THREE.Group(); r.add(persona.g); r.position.set(x, 0, z); r.rotation.y = ry; S.add(r); const l = M.etiqueta(nombreN, !/o$/.test(nombreN)); l.position.y = 2.75; l.scale.multiplyScalar(.7); r.add(l); const a = { p: persona, raiz: r, estado: 'quieta', hasta: 0, t: Math.random() * 9, destino: null }; M.avatares.push(a); return a; };

    /* ----- El refugio de mascotas ----- */
    const RX = 134, RZ = CALLE_Z - 4.4 - 8.5;
    const tPatitas = texCanvas(128, 128, (x) => { x.fillStyle = '#fdf0d8'; x.fillRect(0, 0, 128, 128); x.font = '22px serif'; x.globalAlpha = .35; for (let i = 0; i < 6; i++) x.fillText('🐾', (i % 3) * 44 + (Math.floor(i / 3) % 2) * 20, Math.floor(i / 3) * 64 + 40); }, [6, 2]);
    const REF = cuarto(RX, RZ, 24, 17, 4.2, new THREE.MeshLambertMaterial({ map: tAzulejo('#f1e6d6', '#e3d3bb', [8, 6]) }), new THREE.MeshLambertMaterial({ map: tPatitas }), undefined, { c: '#ffe7cc', t: '#d9822b', n: 'Refugio de mascotas 🐾' });
    lucesCuarto([[RX - 6, RZ - 3], [RX + 6, RZ - 3], [RX, RZ + 4]], 4.2);
    const mostrador = new THREE.Group(); malla(geo('caja', 4.4, 1.3, 1.1), '#ff9a3c', 0, .65, 0, mostrador); malla(geo('caja', 4.6, .1, 1.3), '#ffffff', 0, 1.35, 0, mostrador);
    const cartelRef = new THREE.Mesh(geo('plano', 4.4, 1), new THREE.MeshBasicMaterial({ map: texTexto(['Adopciones 💞'], { w: 700, h: 160, tam: 80 }), transparent: true })); cartelRef.position.set(0, 3.3, -1.4); mostrador.add(cartelRef);
    mostrador.position.set(RX + 7, 0, RZ + 3.2); S.add(mostrador); bloquear(RX + 4.8, RZ + 2.6, RX + 9.2, RZ + 3.8, .3);
    npc(GENTE.refugio(), RX + 7, RZ + 2, 0, 'Encargado');
    const mascotasRef = [];
    function crearMascota(tipo, lookId, cu) {
      const L = tipo === 'perro' ? PERROS : GATOS, look = L.find(x => x.id === lookId) || L[0];
      const o = Object.assign({}, look.o);
      if (cu && cu.c) { o.c = cu.c; if (look.id !== 'siames') { o.cab = cu.c; if (o.pata && look.id !== 'tuxedo') o.pata = cu.c; } }
      if (cu && 'm' in cu) o.manchas = cu.m || undefined;
      if (cu && cu.col) delete o.panuelo;   // si ya trae su collar, sin pañuelo
      const g = MN.cuadrupedo(Object.assign(o, { tierno: true, perro: tipo === 'perro', esc: (tipo === 'perro' ? .65 * 1.25 : .55 * 1.15) * look.esc }));
      if (cu && cu.col) { const c = malla(geo('toro', .2, .045, 8, 18), mat(cu.col, { brillo: 80 }), .36, .72, 0, g); c.rotation.y = Math.PI / 2; c.rotation.x = .35; malla(geo('esf', .05, 8, 6), mat('#ffd34d', { brillo: 120 }), .5, .58, 0, g); }
      return g;
    }
    PERROS.forEach((p, i) => {
      const x = RX - 10.6 + i * 2.5, z = RZ - 6.2;
      const corral = new THREE.Group(); for (const [w, d, ox, oz] of [[2.3, .08, 0, -1.1], [.08, 2.2, -1.15, 0], [.08, 2.2, 1.15, 0]]) malla(geo('caja', w, .9, d), '#c9ced8', ox, .45, oz, corral);
      const cama = malla(geo('cil', .8, .8, .2, 18), '#7fb2ec', 0, .1, -.2, corral); const plato = malla(geo('cil', .22, .18, .12, 12), '#ff6f91', .7, .06, .5, corral);
      corral.position.set(x, 0, z); S.add(corral); bloquear(x - 1.15, z - 1.1, x + 1.15, z + 1.1, .25);
      const an = crearMascota('perro', p.id); const w = new THREE.Group(); w.add(an); w.position.set(x, .2, z); w.rotation.y = -Math.PI / 2; w.userData.base = -Math.PI / 2; S.add(w);
      const lab = M.etiqueta(p.n, false); lab.position.y = 1.8; lab.scale.multiplyScalar(.65); w.add(lab);
      mascotasRef.push({ tipo: 'perro', look: p, w, x, z: z + 2 });
    });
    GATOS.forEach((p, i) => {
      const x = RX + 2 + i * 2.05, z = RZ - 6.4, alto = i % 2 ? 1.1 : .35;
      const torre = new THREE.Group(); malla(geo('cil', .12, .12, alto, 8), '#d8c49a', 0, alto / 2, 0, torre); malla(geo('cil', .7, .7, .14, 16), '#c98bff', 0, alto, 0, torre); malla(geo('caja', 1.6, .1, 1.6), '#a8763e', 0, .05, 0, torre);
      torre.position.set(x, 0, z); S.add(torre); bloquear(x - .8, z - .8, x + .8, z + .8, .25);
      const an = crearMascota('gato', p.id); an.rotation.z = .32; for (const pg of an.userData.patas || []) if (pg.position.x < 0) { pg.rotation.z = -1.1; pg.position.y -= .12; } const w = new THREE.Group(); w.add(an); w.position.set(x, alto + .07, z); w.rotation.y = -Math.PI / 2; w.userData.base = -Math.PI / 2; S.add(w);
      const lab = M.etiqueta(p.n, true); lab.position.y = 1.2; lab.scale.multiplyScalar(.6); w.add(lab);
      mascotasRef.push({ tipo: 'gato', look: p, w, x, z: z + 1.9 });
    });
    // Los animalitos voltean a verlos: giran la cabeza (y en el refugio un poquito el cuerpo) hacia quien esté cerca, y mueven la colita
    function miraNos(w, g, extraYaw, t, cuerpo) {
      const cab = g.userData.cabeza; if (!cab) return;
      const wp = w.getWorldPosition(new THREE.Vector3()); let quien = null, dm = 8;
      for (const av of [yo, el]) if (av.raiz.parent && av.raiz.visible) { const d = Math.hypot(av.raiz.position.x - wp.x, av.raiz.position.z - wp.z); if (d < dm) { dm = d; quien = av; } }
      const tier = g.userData.tierno, cola = g.userData.cola;
      if (cola) { if (tier === 'perro') cola.rotation.x = Math.sin(t * (quien ? 12 : 4)) * (quien ? .55 : .2); else cola.rotation.x = Math.sin(t * 1.6) * .35; }
      let yaw = 0;
      if (quien) { const dx = quien.raiz.position.x - wp.x, dz = quien.raiz.position.z - wp.z; let d = Math.atan2(-dz, dx) - extraYaw; yaw = Math.atan2(Math.sin(d), Math.cos(d)); }
      if (cuerpo && w.userData.base !== undefined) { const objetivo = w.userData.base + Math.max(-.7, Math.min(.7, yaw * .6)); w.rotation.y += (objetivo - w.rotation.y) * .06; yaw -= (w.rotation.y - w.userData.base); }
      const hy = Math.max(-1, Math.min(1, yaw)); cab.rotation.y += (hy - cab.rotation.y) * .1; cab.rotation.z = Math.sin(t * 1.3) * .05 + (quien ? .12 : 0);
    }
    M.animar((t) => {
      if (adentro === 'refugio') for (const m of mascotasRef) { const g = m.w.children[0]; if (g) miraNos(m.w, g, m.w.rotation.y, t, true); }
      for (const a of Object.values(fam)) if (a.p === null && (a.tipo === 'perro' || a.tipo === 'gato') && a.raiz.visible && !a.destino) { const w = a.raiz.children[0], g = w && w.children[0]; if (g && g.userData.cabeza) miraNos(a.raiz, g, a.raiz.rotation.y + w.rotation.y, t, false); }
    });
    const tPiso2 = new THREE.Mesh(geo('plano', 4, 1.2), new THREE.MeshBasicMaterial({ map: texTexto(['🐶 Perritos', '🐱 Gatitos'], { w: 512, h: 160, tam: 50 }), transparent: true })); tPiso2.position.set(RX, 3.4, RZ - 8.3); S.add(tPiso2);
    M.animar((t) => { for (const [i, m] of mascotasRef.entries()) { const h = m.w.children[0]; h.rotation.z = Math.sin(t * 2 + i) * .05; if (h.userData.cabeza) h.userData.cabeza.rotation.y = Math.sin(t * 1.3 + i) * .4; } });
    function pintarRefugio() { for (const m of mascotasRef) { const l = st()['_look_' + m.tipo]; m.w.visible = !(l && l.id === m.look.id && etapa() > (m.tipo === 'perro' ? 0 : 1)); } }

    /* ----- Refugio Casa Esperanza: aquí se dona la comida (personas que no tienen qué comer) ----- */
    const AX = 70, AZ = CALLE_Z - 4.4 - 8;
    const ALB = cuarto(AX, AZ, 22, 16, 4.2, new THREE.MeshLambertMaterial({ map: tMadera('#d9b98f', '#cfae82', [5, 4]) }), mat('#fff6e6'), undefined, { c: '#fff3dc', t: '#2f8a55', n: 'Refugio Casa Esperanza 🍲' });
    lucesCuarto([[AX - 5, AZ - 2], [AX + 5, AZ - 2], [AX, AZ + 4]], 4.2, 0xffe2b8);
    // Barra para recibir la comida, con la encargada
    const barraA = new THREE.Group(); malla(geo('caja', 5, 1.1, .9), '#2f8a55', 0, .55, 0, barraA); malla(geo('caja', 5.2, .08, 1.1), '#f4ead2', 0, 1.14, 0, barraA);
    for (let i = 0; i < 3; i++) { const o = malla(geo('cil', .28, .24, .35, 16), '#9aa0ad', -1.6 + i * 1.6, 1.36, 0, barraA); malla(geo('cil', .26, .26, .02, 16), ['#c0392b', '#e9c06a', '#6fa83c'][i], -1.6 + i * 1.6, 1.53, 0, barraA); }
    const cartelA = new THREE.Mesh(geo('plano', 5, 1), new THREE.MeshBasicMaterial({ map: texTexto(['Aquí se recibe la comida 💞'], { w: 900, h: 160, tam: 64 }), transparent: true })); cartelA.position.set(0, 3.1, -.5); barraA.add(cartelA);
    barraA.position.set(AX - 5.5, 0, AZ - 5.6); S.add(barraA); bloquear(AX - 8.1, AZ - 6.1, AX - 2.9, AZ - 5.1, .3);
    npc(GENTE.cajero(), AX - 5.5, AZ - 6.6, 0, 'Doña Lupita');
    // Pizarrón con cuántas comidas han donado
    const pizA = new THREE.Mesh(geo('plano', 4, 2.2), new THREE.MeshBasicMaterial({ map: texTexto(['Comidas donadas', '0 💞'], { w: 760, h: 380, tam: 62 }) })); pizA.position.set(AX + 5.5, 2.4, AZ - 7.8); S.add(pizA);
    malla(geo('caja', 4.3, 2.5, .08), '#7a4a28', AX + 5.5, 2.4, AZ - 7.88, S);
    let donadosPint = -1; function pintarPizarron() { const n = (st()._donado || {}).n || 0; if (n === donadosPint) return; donadosPint = n; pizA.material.map = texTexto(['Comidas donadas', `${n} 💞`], { w: 760, h: 380, tam: 62 }); pizA.material.needsUpdate = true; }
    // Mesas largas con bancas y la gente que viene a comer
    const MESAS_A = [[AX - 3.5, AZ + 1.2], [AX + 4, AZ + 1.2]], COMENSALES = [], platosA = new THREE.Group(); S.add(platosA);
    const LOOKS_A = [() => { const p = crearChico(); p.casco.visible = false; p.martillo.visible = false; recolorear(p.g, { '#7fb8e6': '#8a6d4c', '#2f5d95': '#3b3f4a', [PIEL]: '#d9a37a' }); bigote(p.cabeza, '#d9d9d9'); return p; },
      () => { const p = crearChicaN({ top: 'sudaderaLila', abajo: 'jeans', zapatos: 'tenis', peinado: 'chongo' }); recolorear(p.g, { '#c3a6f2': '#c96a4a', '#b292e8': '#b35a3c', [PIEL]: '#c98d64' }); return p; },
      () => { const p = crearChico(); p.casco.visible = false; p.martillo.visible = false; recolorear(p.g, { '#7fb8e6': '#4f7d5a', [PIEL]: '#f2d2b6' }); p.gorro = gorraDe(p.cabeza, '#c0392b'); return p; },
      () => { const p = crearChicaN({ top: 'blusaBlanca', abajo: 'faldaTablas', zapatos: 'flats', peinado: 'trenzas' }); recolorear(p.g, { [PIEL]: '#a86c48', '#8f6fd6': '#2f5d95' }); return p; },
      () => { const p = crearChico(); p.casco.visible = false; p.martillo.visible = false; recolorear(p.g, { '#7fb8e6': '#6b6f7a', '#2f5d95': '#5a3a22', [PIEL]: '#e8b896' }); gafas(p.cabeza); return p; },
      () => { const p = crearChicaN({ top: 'sudaderaLila', abajo: 'jeans', zapatos: 'botas', peinado: 'suelto' }); recolorear(p.g, { '#c3a6f2': '#3f6fd8', '#b292e8': '#2f5ac0', [PIEL]: '#f2d2b6' }); return p; }];
    const NOMBRES_A = ['Don Chuy', 'Rosita', 'Beto', 'Lucía', 'Don Ramón', 'Paty', 'Toño', 'Carmen'];
    let k0 = 0;
    for (const [mx, mz] of MESAS_A) {
      malla(geo('caja', 5.2, .1, 1.3), '#a8763e', mx, 1.02, mz, S); for (const sx of [-2.3, 2.3]) for (const sz of [-.5, .5]) malla(geo('caja', .1, 1, .1), '#7a4a28', mx + sx, .5, mz + sz, S);
      malla(geo('caja', 5.3, .02, 1.36), '#e9f5ec', mx, 1.08, mz, S);
      for (const lado of [-1, 1]) { malla(geo('caja', 5, .1, .45), '#8a5a32', mx, .5, mz + lado * 1.05, S); for (const sx of [-2.2, 2.2]) malla(geo('caja', .1, .5, .35), '#6e4426', mx + sx, .25, mz + lado * 1.05, S); }
      bloquear(mx - 2.7, mz - 1.4, mx + 2.7, mz + 1.4, .2);
      for (const [dx, lado] of [[-1.5, -1], [1.2, -1], [-.6, 1], [1.8, 1]]) {
        const p = LOOKS_A[k0 % LOOKS_A.length](); const r = new THREE.Group(); r.add(p.g); r.position.set(mx + dx, .5, mz + lado * 1.05); r.rotation.y = lado < 0 ? 0 : Math.PI; S.add(r);
        p.g.position.y = -.22; p.piernaI.rotation.set(-1.5, 0, .1); p.piernaD.rotation.set(-1.5, 0, -.1); p.brazoI.rotation.set(-.5, 0, .2); p.brazoD.rotation.set(-.5, 0, -.2);
        const l = M.etiqueta(NOMBRES_A[k0 % NOMBRES_A.length], !/o$|y$|n$|ú$/.test(NOMBRES_A[k0 % NOMBRES_A.length])); l.position.y = 2.3; l.scale.multiplyScalar(.6); r.add(l);
        COMENSALES.push({ p, r, x: mx + dx, z: mz + lado * .45, lado, fase: k0 * 1.7 }); k0++;
      }
    }
    // Cuando hay comida donada hoy: platos enfrente de cada quien, comen contentos; si no, esperan
    let firmaA = '';
    function pintarPlatosA() {
      const d = st()._donado, hoy = d && d.d === DIA() ? Math.min(COMENSALES.length, d.hoy || 0) : 0; const f = String(hoy); if (f === firmaA) return; firmaA = f; platosA.clear();
      COMENSALES.forEach((c, i) => { if (i >= hoy) return; const pl = MN.platillo('bacalao'); pl.scale.setScalar(.6); pl.position.set(c.x, 1.1, c.z); platosA.add(pl); });
    }
    M.animar((t) => {
      if (Math.abs(yo.raiz.position.x - AX) > 30 || Math.abs(yo.raiz.position.z - AZ) > 25) return;
      pintarPizarron(); pintarPlatosA(); const d = st()._donado, hoy = d && d.d === DIA() ? d.hoy || 0 : 0;
      COMENSALES.forEach((c, i) => { const come = i < hoy, u = t * 2.2 + c.fase;
        if (c.fiesta && performance.now() < c.fiesta) { c.p.brazoD.rotation.set(-2.8 + Math.sin(u * 4) * .3, 0, -.3); c.p.brazoI.rotation.set(-2.8 - Math.sin(u * 4) * .3, 0, .3); return; }
        if (come) { const s = (Math.sin(u) + 1) / 2; c.p.brazoD.rotation.set(-.6 - s * 1.2, 0, -.25 - s * .3); c.p.brazoI.rotation.set(-.6, 0, .2); if (c.p.cabeza) c.p.cabeza.rotation.x = .1 - s * .15; }
        else { c.p.brazoD.rotation.set(-.4, 0, -.15); c.p.brazoI.rotation.set(-.4, 0, .15); if (c.p.cabeza) c.p.cabeza.rotation.y = Math.sin(t * .5 + c.fase) * .4; } });
    });
    // Donar: se lleva la comida a las mesas, todos levantan los brazos de gusto
    function donarComida(remoto) {
      const n = inv().donar || 0; if (!remoto && n <= 0) return;
      if (!remoto) { gastar({ donar: -n }); const d = st()._donado || {}, mismoDia = d.d === DIA(); datos.poner('_donado', { n: (d.n || 0) + n, d: DIA(), hoy: Math.min(COMENSALES.length, (mismoDia ? d.hoy || 0 : 0) + n * 2) }); M.presencia({ vida: { acc: 'donarV' } }); progreso('donar'); }
      const av = remoto ? el : yo; llevarBandeja(av, { id: 'bacalao' }); M.sonar('campana');
      if (!remoto) { ocupado = 'dona'; irA(yo, AX, AZ + 3.2, () => { yo.raiz.rotation.y = Math.PI; M.accion(yo, 'recoge', 1); setTimeout(() => { llevarBandeja(yo, null); if (ocupado === 'dona') ocupado = null; }, 900); }); setTimeout(() => { llevarBandeja(yo, null); if (ocupado === 'dona') ocupado = null; }, 12000); }
      else setTimeout(() => llevarBandeja(el, null), 4000);
      setTimeout(() => { const fin = performance.now() + 3000; COMENSALES.forEach(c => { c.fiesta = fin; M.particulas('💞', V3(c.r.position.x, 2.4, c.r.position.z), 3, .3); }); M.sonar('listo');
        if (!remoto) M.aviso(`💞 ¡Gracias! Donaron ${n} comidas y hoy ${n * 2 > 1 ? 'varias personas comen' : 'alguien come'} gracias a ustedes 🍲`, 4500); for (const a of Object.values(fam)) if (a.p) cambiar(a.m.id, { feliz: 100 }); }, 2200);
    }

    /* ----- El supermercado ----- */
    const SX = 104, SZ = CALLE_Z - 4.4 - 11.5, SW = 30, SD = 23, SALTO = 4.8;
    const SUP = cuarto(SX, SZ, SW, SD, SALTO, new THREE.MeshLambertMaterial({ map: tAzulejo('#eef0f3', '#d9dde4', [12, 9]) }), mat('#fbfbf7'), undefined, { c: '#e3f6e8', t: '#2fa36b', n: 'Súper 🛒' });
    lucesCuarto([[SX - 9, SZ - 6], [SX - 1, SZ - 6], [SX + 7, SZ - 6], [SX - 9, SZ + 3], [SX - 1, SZ + 3], [SX + 7, SZ + 3]], SALTO, 0xffffff);
    const SECC = {
      navidad: { n: 'Navidad 🎄', items: [['Chocolates', '🍫', 25, { feliz: 1 }, '#7a3e1a', 'caja'], ['Bastones de dulce', '🍬', 12, { feliz: 1 }, '#e0263d', 'caja'], ['Ponche en lata', '🍹', 30, { platos: 2 }, '#ff8c2e', 'bote'], ['Galletas navideñas', '🍪', 28, { platos: 1, feliz: 1 }, '#1f7a45', 'caja']] },
      cereales: { n: 'Cereales 🥣', items: [['Cereal de chocolate', '🥣', 35, { platos: 2 }, '#7a3e1a', 'caja'], ['Cereal de miel', '🍯', 32, { platos: 2 }, '#f2b632', 'caja'], ['Avena', '🌾', 22, { platos: 1 }, '#d8c49a', 'bote'], ['Granola', '🥜', 38, { platos: 2 }, '#b5653a', 'caja']] },
      pan: { n: 'Panadería 🍞', items: [['Pan de caja', '🍞', 30, { platos: 2 }, '#f4d9a8', 'bolsa'], ['Conchas', '🥯', 18, { platos: 1 }, '#ff8fb8', 'bolsa'], ['Bolillos', '🥖', 12, { platos: 1 }, '#e3a85a', 'bolsa'], ['Galletas', '🍪', 18, { platos: 1 }, '#c97a3a', 'caja']] },
      despensa: { n: 'Despensa 🥫', items: [['Arroz', '🍚', 25, { ingredientes: 1 }, '#ffffff', 'bolsa'], ['Frijoles', '🫘', 22, { ingredientes: 1 }, '#6e3a1f', 'bolsa'], ['Pasta', '🍝', 15, { ingredientes: 1 }, '#f4d35e', 'bolsa'], ['Atún', '🐟', 20, { ingredientes: 1 }, '#3f6fd8', 'bote']] },
      bebes: { n: 'Bebés 👶', items: [['Pañales', '🧷', 35, { panales: 8 }, '#7fb2ec', 'caja'], ['Fórmula', '🍼', 60, { leche: 5 }, '#ffd1e6', 'bote'], ['Papilla', '🥣', 15, { platos: 1 }, '#ffe08a', 'bote'], ['Toallitas', '🧻', 18, { feliz: 1 }, '#ffffff', 'bolsa']] },
      decoracion: { n: 'Decoración navideña 🎄', items: ['arbol', 'esfR', 'esfD', 'foco', 'estrellaA', 'establo', 'maria', 'jose', 'nino', 'carrusel', 'nochebuena', 'kitJ'].map(id => { const d = DECO_ID[id]; return [d.n, d.e, d.p, { deco: id }, ['#1f7a45', '#e0263d', '#ffd34d'][id.length % 3], 'caja']; }) },
      mascotas: { n: 'Mascotas 🐾', items: [['Croquetas de perro', '🦴', 30, { croquetas: 6 }, '#d9822b', 'bolsa'], ['Comida de gato', '🐟', 25, { pescados: 3 }, '#8a5cd6', 'bote'], ['Premios', '🦴', 15, { croquetas: 2 }, '#e0263d', 'bolsa'], ['Juguete de mascota', '🎾', 20, { feliz: 1 }, '#2fbf71', 'caja']] },
      lacteos: { n: 'Lácteos 🥛', items: [['Leche', '🥛', 28, { leche: 2 }, '#ffffff', 'bote'], ['Yogur', '🍓', 12, { platos: 1 }, '#ff8fb8', 'bote'], ['Queso', '🧀', 40, { ingredientes: 1 }, '#ffd34d', 'caja'], ['Mantequilla', '🧈', 25, { ingredientes: 1 }, '#fff3c4', 'caja']] },
      carnes: { n: 'Carnes 🍗', items: [['Pollo', '🍗', 70, { ingredientes: 2 }, '#f4d9a8', 'caja'], ['Carne', '🥩', 90, { ingredientes: 2 }, '#c0392b', 'caja'], ['Huevos', '🥚', 35, { ingredientes: 1 }, '#fff4e2', 'caja'], ['Jamón', '🥓', 30, { platos: 1 }, '#ff9eb0', 'caja']] },
      frutas: { n: 'Frutas y verduras 🍎', items: [['Manzanas', '🍎', 20, { platos: 1 }, '#e0263d', 'fruta'], ['Plátanos', '🍌', 15, { platos: 1 }, '#ffd34d', 'fruta'], ['Naranjas', '🍊', 18, { platos: 1 }, '#ff8c2e', 'fruta'], ['Verduras', '🥕', 20, { ingredientes: 1 }, '#2fbf71', 'fruta']] },
    };
    // Cada producto con su etiqueta
    const texProd = (c, e, n) => texCanvas(128, 128, (x) => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(8, 30, 112, 68); x.font = '40px serif'; x.textAlign = 'center'; x.fillText(e, 64, 74); x.fillStyle = '#22264a'; x.font = '900 15px Nunito, sans-serif'; x.fillText(n.split(' ')[0].slice(0, 10), 64, 94); });
    const GEO_P = { caja: geo('caja', .5, .72, .32), bote: geo('cil', .19, .19, .5, 12), bolsa: geo('caja', .55, .5, .36), fruta: geo('esf', .14, 10, 8) };
    const instancias = {};
    const agregarProd = (sec, i, x, y, z, ry = 0) => { const k = sec + ':' + i; (instancias[k] = instancias[k] || []).push([x, y, z, ry]); };
    const spotsSuper = [];   // dónde pararse para ver cada sección
    function gondola(z, x1, x2, secSur, secNorte) {
      const g = new THREE.Group(), L = x2 - x1, cx = (x1 + x2) / 2, gris = mat('#c9ced8'), blanco = mat('#f4f6f8');
      malla(geo('caja', L, 2.6, .12), gris, 0, 1.4, 0, g); malla(geo('caja', L, .2, 1.5), blanco, 0, .1, 0, g);
      for (const y of [.35, .95, 1.55, 2.15]) for (const s of [-1, 1]) malla(geo('caja', L, .05, .68), blanco, 0, y, s * .4, g);
      for (const sx of [-1, 1]) malla(geo('caja', .1, 2.7, 1.5), '#e0263d', sx * L / 2, 1.35, 0, g);
      g.position.set(cx, 0, z); g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); S.add(g);
      bloquear(x1, z - .75, x2, z + .75, .35);
      for (const [s, sec] of [[1, secSur], [-1, secNorte]]) {
        const its = SECC[sec].items, n = Math.floor(L / .62);
        for (const [li, y] of [.38, .98, 1.58, 2.18].entries()) for (let k = 0; k < n; k++) { const i = Math.min(its.length - 1, Math.floor(k / n * its.length)); const f = its[i][5]; agregarProd(sec, i, x1 + .35 + k * .62, y + (f === 'bote' ? .25 : f === 'bolsa' ? .25 : .36), z + s * .42, s > 0 ? 0 : Math.PI); }
        spotsSuper.push({ sec, x1, x2, z: z + s * 1.9 });
        const cartel = new THREE.Mesh(geo('plano', 3.6, .7), new THREE.MeshBasicMaterial({ map: texTexto([SECC[sec].n], { w: 600, h: 120, tam: 60 }), transparent: true, side: THREE.DoubleSide })); cartel.position.set(cx, 3.1, z + s * .07); cartel.rotation.y = s > 0 ? 0 : Math.PI; S.add(cartel);
      }
    }
    gondola(SZ + 1.9, SX - 12, SX + 5, 'navidad', 'cereales');   // recorridas hacia el frente para que quepa el pasillo de los refris
    gondola(SZ - 2.7, SX - 12, SX + 5, 'pan', 'despensa');
    gondola(SZ - 7.2, SX - 12, SX + 5, 'bebes', 'mascotas');
    // Refrigeradores al fondo
    for (const [sec, x1, x2] of [['lacteos', SX - 14, SX - 2], ['carnes', SX - 1.5, SX + 10]]) {
      const L = x2 - x1, cx = (x1 + x2) / 2, z = SZ - 10.7;
      malla(geo('caja', L, 3, 1), '#e8edf5', cx, 1.5, z, S); malla(geo('caja', L, 2.4, .04), mat('#cfe6ff', { op: .35, brillo: 140 }), cx, 1.55, z + .52, S);
      malla(geo('caja', L, .3, 1.02), new THREE.MeshBasicMaterial({ color: 0xe0f4ff }), cx, 2.85, z, S, false);
      bloquear(x1, z - .5, x2, z + .55, .15);
      const its = SECC[sec].items, n = Math.floor(L / .62);
      for (const y of [.5, 1.15, 1.8]) for (let k = 0; k < n; k++) { const i = Math.min(its.length - 1, Math.floor(k / n * its.length)); agregarProd(sec, i, x1 + .35 + k * .62, y + .3, z + .15); }
      for (let k = 0; k <= L / 2; k++) malla(geo('caja', .05, 2.4, .05), '#c9ced8', x1 + k * 2, 1.55, z + .55, S);
      spotsSuper.push({ sec, x1, x2, z: z + 1.9 });
      const cartel = new THREE.Mesh(geo('plano', 3.6, .7), new THREE.MeshBasicMaterial({ map: texTexto([SECC[sec].n], { w: 600, h: 120, tam: 60 }), transparent: true })); cartel.position.set(cx, 3.5, z + .55); S.add(cartel);
    }
    // Frutas y verduras en huacales
    { const z = SZ + 6.2, its = SECC.frutas.items;
      its.forEach((it, i) => { const x = SX - 12.6 + i * 2.2; const h = new THREE.Group(); const cj = malla(geo('caja', 1.9, .7, 1.4), '#b98557', 0, .55, 0, h); cj.rotation.x = -.25; malla(geo('caja', .2, .9, 1.4), '#8a5a3c', -.95, .45, 0, h); malla(geo('caja', .2, .9, 1.4), '#8a5a3c', .95, .45, 0, h); h.position.set(x, 0, z); S.add(h); for (let k = 0; k < 18; k++) agregarProd('frutas', i, x - .7 + (k % 6) * .28, .95 + Math.floor(k / 6) * .08 - Math.floor(k / 6) * .15, z - .4 + Math.floor(k / 6) * .35); });
      bloquear(SX - 13.6, z - .8, SX - 4.8, z + .8, .3); spotsSuper.push({ sec: 'frutas', x1: SX - 13.6, x2: SX - 4.8, z: z + 2 });
      const cartel = new THREE.Mesh(geo('plano', 4, .8), new THREE.MeshBasicMaterial({ map: texTexto(['Frutas y verduras 🍎'], { w: 700, h: 130, tam: 60 }), transparent: true })); cartel.position.set(SX - 9.2, 3.2, z - .8); S.add(cartel); }
    /* ----- La juguetería por dentro ----- */
    const JX = 162, JZ = CALLE_Z - 4.4 - 9;
    const tJug = texCanvas(128, 128, (x) => { x.fillStyle = '#fff4fb'; x.fillRect(0, 0, 128, 128); x.font = '20px serif'; x.globalAlpha = .3; ['⭐', '🎈', '🧸', '💖'].forEach((e, i) => x.fillText(e, (i % 2) * 64 + 14, Math.floor(i / 2) * 64 + 40)); }, [8, 2]);
    const JUG = cuarto(JX, JZ, 22, 18, 4.4, new THREE.MeshLambertMaterial({ map: tAzulejo('#fde3ef', '#f6c9dc', [8, 7]) }), new THREE.MeshLambertMaterial({ map: tJug }), undefined, { c: '#e9ddff', t: '#8a5cd6', n: 'Juguetería 🧸' });
    lucesCuarto([[JX - 6, JZ - 3], [JX + 6, JZ - 3], [JX, JZ + 4]], 4.4, 0xfff0f6);
    Object.assign(SECC, {
      jugBebe: { n: 'Para bebé 👶', items: [['Sonaja', '🪇', 25, { juguete: 'sonaja' }, '#ffd1e6', 'caja'], ['Móvil para la cuna', '⭐', 120, { juguete: 'movil' }, '#d6e8ff', 'caja'], ['Mordedera', '🍩', 20, { juguete: 'mordedera' }, '#c9f2d8', 'caja'], ['Gimnasio de bebé', '🌈', 150, { juguete: 'gimnasio' }, '#fff3c4', 'caja']] },
      jugMunecas: { n: 'Muñecas 👧', items: [['Muñeca', '👧', 90, { juguete: 'muneca' }, '#ff8fb8', 'caja'], ['Casita de muñecas', '🏠', 250, { juguete: 'casita' }, '#c98bff', 'caja'], ['Carriola de juguete', '🛒', 110, { juguete: 'carriola' }, '#7fb2ec', 'caja'], ['Cocinita', '🍳', 220, { juguete: 'cocinita' }, '#ffb238', 'caja']] },
      jugPeluches: { n: 'Peluches 🧸', items: [['Osito de peluche', '🧸', 80, { juguete: 'oso' }, '#c98d3a', 'bolsa'], ['Unicornio', '🦄', 95, { juguete: 'unicornio' }, '#ffffff', 'bolsa'], ['Gatito de peluche', '🐱', 70, { juguete: 'gatito' }, '#8a8f9c', 'bolsa'], ['Conejito', '🐰', 70, { juguete: 'conejo' }, '#ffe3ef', 'bolsa']] },
      jugJuegos: { n: 'Juegos 🎈', items: [['Pelota', '⚽', 30, { juguete: 'pelota' }, '#e0263d', 'caja'], ['Bloques de colores', '🧱', 60, { juguete: 'bloques' }, '#2fbf71', 'caja'], ['Triciclo', '🚲', 280, { juguete: 'triciclo' }, '#3f6fd8', 'caja'], ['Caballito mecedor', '🐴', 200, { juguete: 'caballito' }, '#d9822b', 'caja']] },
    });
    gondola(JZ - 1.5, JX - 9, JX + 2, 'jugBebe', 'jugMunecas');
    gondola(JZ - 5.8, JX - 9, JX + 2, 'jugPeluches', 'jugJuegos');
    // Juguetes grandes en exhibición
    const vitrina = [['oso', JX + 7, JZ - 6], ['casita', JX + 7.5, JZ - 2.5], ['triciclo', JX + 5, JZ + 1.5], ['caballito', JX - 8, JZ + 4.5], ['unicornio', JX + 8.5, JZ + 1.5]];
    for (const [k, x, z] of vitrina) { const o = modeloJuguete(k); o.scale.multiplyScalar(1.4); o.position.set(x, 0, z); o.rotation.y = Math.PI / 2 * (x > JX ? -1 : 1); S.add(o); bloquear(x - .8, z - .8, x + .8, z + .8, .2); }
    { const c = new THREE.Mesh(geo('plano', 5.4, 1), new THREE.MeshBasicMaterial({ map: texTexto(['Juguetería 🧸 ¡Feliz Navidad!'], { w: 900, h: 150, tam: 62 }), transparent: true })); c.position.set(JX, 3.7, JZ - 8.7); S.add(c); }
    const cajaJ = [JX + 6.5, JZ + 5.4]; { const c = new THREE.Group(); malla(geo('caja', 1.1, 1.1, 3), '#ff6fa6', 0, .55, 0, c); malla(geo('caja', .5, .45, .4), '#c9ced8', 0, 1.35, -1, c); c.position.set(cajaJ[0], 0, cajaJ[1]); S.add(c); bloquear(cajaJ[0] - .55, cajaJ[1] - 1.5, cajaJ[0] + .55, cajaJ[1] + 1.5, .3); }
    npc(GENTE.jugueteria(), cajaJ[0] + 1.3, cajaJ[1] - .6, -Math.PI / 2, 'Vendedor');
    // Mesas de temporada con la decoración navideña
    { const x1 = SX + 7, x2 = SX + 13.6, z = SZ - 7.4; const its = SECC.decoracion.items;
      for (const [k, zz] of [[0, z], [1, z + 2.4]]) { malla(geo('caja', x2 - x1, .9, 1.2), '#c0263d', (x1 + x2) / 2, .45, zz, S); malla(geo('caja', x2 - x1 + .1, .08, 1.3), '#ffffff', (x1 + x2) / 2, .92, zz, S); bloquear(x1, zz - .6, x2, zz + .6, .3); for (let q = 0; q < 10; q++) agregarProd('decoracion', (q + k * 6) % its.length, x1 + .4 + q * .62, 1.32, zz); }
      spotsSuper.push({ sec: 'decoracion', x1, x2, z: z + 1.2 });
      const cartel = new THREE.Mesh(geo('plano', 4.6, .8), new THREE.MeshBasicMaterial({ map: texTexto(['Decoración navideña 🎄'], { w: 760, h: 130, tam: 60 }), transparent: true })); cartel.position.set((x1 + x2) / 2, 3.2, z - .7); S.add(cartel); }
    for (const [k, pos] of Object.entries(instancias)) {
      const [sec, i] = k.split(':'), it = SECC[sec].items[+i], f = it[5];
      const m = f === 'fruta' ? mat(it[4], { brillo: 60 }) : new THREE.MeshLambertMaterial({ map: texProd(it[4], it[1], it[0]) });
      const im = new THREE.InstancedMesh(GEO_P[f], m, pos.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      pos.forEach(([x, y, z, ry], n) => { q.setFromAxisAngle(V3(0, 1, 0), ry + (Math.random() - .5) * .1); m4.compose(V3(x, y, z), q, V3(1, 1, 1)); im.setMatrixAt(n, m4); });
      S.add(im);
    }
    // Cajas para pagar, carritos y adornos
    const CAJAS = [[SX + 8.5, SZ + 5.6], [SX + 12, SZ + 5.6]];
    for (const [x, z] of CAJAS) { const c = new THREE.Group(); malla(geo('caja', 1.1, 1.1, 3), '#3b3f5c', 0, .55, 0, c); malla(geo('caja', .9, .06, 2.6), '#22264a', 0, 1.13, 0, c); malla(geo('caja', .5, .45, .4), '#c9ced8', 0, 1.4, -1, c); malla(geo('cil', .05, .05, 1.8, 6), '#c9ced8', .5, 2, -1.3, c); const n = new THREE.Mesh(geo('plano', .9, .5), new THREE.MeshBasicMaterial({ map: texTexto(['Caja ' + (x > SX + 10 ? 2 : 1)], { w: 256, h: 140, tam: 60 }) })); n.position.set(.5, 3, -1.3); c.add(n); c.position.set(x, 0, z); S.add(c); bloquear(x - .55, z - 1.5, x + .55, z + 1.5, .3); }
    npc(GENTE.cajero(), CAJAS[0][0] + 1.3, CAJAS[0][1] - .6, -Math.PI / 2, 'Cajera');
    function carritoModelo() { const g = new THREE.Group(), m = mat('#c9ced8'); malla(geo('caja', 1, .06, 1.4), m, 0, .7, 0, g); for (const [w, h, d, x, z] of [[1, .6, .04, 0, .7], [1, .6, .04, 0, -.7], [.04, .6, 1.4, .5, 0], [.04, .6, 1.4, -.5, 0]]) malla(geo('caja', w, h, d), m, x, 1, z, g); malla(geo('cil', .03, .03, 1, 6), '#e0263d', 0, 1.45, -.85, g).rotation.z = Math.PI / 2; for (const x of [-.4, .4]) for (const z of [-.6, .6]) malla(geo('esf', .09, 8, 6), '#22264a', x, .09, z, g); return g; }
    for (let i = 0; i < 4; i++) { const c = carritoModelo(); c.position.set(SX - 13.6 + i * .45, 0, SZ + 9.6); c.rotation.y = Math.PI / 2; S.add(c); }
    bloquear(SX - 14.4, SZ + 8.8, SX - 11.6, SZ + 10.4, .2);
    const arbS = crearObjeto('arbolnav'); arbS.position.set(SX + 11, 0, SZ - 3); S.add(arbS); bloquear(SX + 10, SZ - 4, SX + 12, SZ - 2, .3);
    for (const [x, z, c] of [[SX + 10, SZ - 1.6, '#e0263d'], [SX + 12, SZ - 1.8, '#3f6fd8']]) { const r = MN.regalo(c, mat('#ffd34d'), .6); r.position.set(x, 0, z); S.add(r); }
    const bienv = new THREE.Mesh(geo('plano', 6, 1), new THREE.MeshBasicMaterial({ map: texTexto(['¡Feliz Navidad! 🎄 Súper'], { w: 900, h: 150, tam: 70 }), transparent: true })); bienv.position.set(SX, 4, SZ + 11.2); bienv.rotation.y = Math.PI; S.add(bienv);

    /* ----- La boutique (ropa) ----- */
    const BX = 190, BZ = CALLE_Z - 4.4 - 8;
    const tBou = texCanvas(128, 128, (x) => { x.fillStyle = '#fff6f9'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ffe3ec'; for (let i = 0; i < 4; i++) x.fillRect(i * 32, 0, 10, 128); }, [8, 2]);
    const BOU = cuarto(BX, BZ, 22, 16, 4.4, new THREE.MeshLambertMaterial({ map: tMadera('#e9d2b8', '#dfc5a8', [4, 3]) }), new THREE.MeshLambertMaterial({ map: tBou }), undefined, { c: '#ffe3ef', t: '#ff6fa6', n: 'Boutique 👗' });
    lucesCuarto([[BX - 5, BZ - 2], [BX + 5, BZ - 2], [BX, BZ + 3]], 4.4, 0xfff4f8);
    const PERCHAS = [['ella', BX - 6, BZ - 3.5, '👗 Para Brittybee', ['#ff9ec2', '#bfe0ff', '#ffb3d1', '#c3a6f2', '#d7263d']], ['el', BX + 6, BZ - 3.5, '🧥 Para Lalito', ['#2a2a33', '#8a8f99', '#22305a', '#c0263d', '#1f6b42']], ['ninas', BX, BZ - 5.4, '🎀 Para las niñas', ['#ff6f91', '#7fb2ec', '#ffe08a', '#c98bff', '#2fbf71']]];
    for (const [id, x, z, n, cols] of PERCHAS) {
      const r = new THREE.Group(); malla(geo('cil', .05, .05, 2.3, 8), '#c9ced8', 0, 1.15, 0, r); malla(geo('toro', 1, .04, 6, 28), '#c9ced8', 0, 2.1, 0, r).rotation.x = Math.PI / 2; malla(geo('cil', .5, .5, .06, 16), '#c9ced8', 0, .03, 0, r);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const pr = malla(geo('caja', .5, .95, .06), cols[i % cols.length], Math.cos(a) * 1, 1.55, Math.sin(a) * 1, r); pr.rotation.y = -a; }
      r.position.set(x, 0, z); S.add(r); bloquear(x - 1.1, z - 1.1, x + 1.1, z + 1.1, .25);
      const c = new THREE.Mesh(geo('plano', 3.4, .7), new THREE.MeshBasicMaterial({ map: texTexto([n], { w: 640, h: 130, tam: 58 }), transparent: true })); c.position.set(x, 3.2, z); S.add(c);
    }
    for (const [ropa, x] of [[{ top: 'vestidoGala', abajo: 'pantBlanco', zapatos: 'cristal', acc: 'corona', peinado: 'chongo' }, BX - 9.4], [{ top: 'vestidoPrincesa', abajo: 'pantBlanco', zapatos: 'flats', acc: 'diadema', peinado: 'trenzas' }, BX + 9.4]]) { const mq = crearChicaN(ropa); recolorear(mq.g, { [PIEL]: '#f1ede6', [PELO_NEGRO]: '#e9e4dc' }); mq.g.position.set(x, .25, BZ + 2.5); mq.g.rotation.y = x < BX ? Math.PI / 2 : -Math.PI / 2; S.add(mq.g); malla(geo('cil', .7, .7, .25, 20), '#ffffff', x, .12, BZ + 2.5, S); bloquear(x - .7, BZ + 1.8, x + .7, BZ + 3.2, .2); }
    { const esp = new THREE.Mesh(geo('plano', 2, 3), mat('#dff0ff', { brillo: 140 })); esp.position.set(BX - 3, 1.8, BZ - 7.8); S.add(esp); malla(geo('caja', 2.3, 3.3, .1), '#ffd34d', BX - 3, 1.8, BZ - 7.88, S);
      const prob = new THREE.Group(); malla(geo('caja', 2.4, 3, .1), '#ff6fa6', 0, 1.5, -1.2, prob); for (const sx of [-1, 1]) malla(geo('caja', .1, 3, 2.4), '#ff6fa6', sx * 1.2, 1.5, 0, prob); malla(geo('caja', 2.4, 2.4, .05), new THREE.MeshLambertMaterial({ color: 0xffd1e6, transparent: true, opacity: .85 }), 0, 1.6, 1.2, prob); prob.position.set(BX + 3.5, 0, BZ - 6.4); S.add(prob);
      const c = new THREE.Mesh(geo('plano', 2, .5), new THREE.MeshBasicMaterial({ map: texTexto(['Probador'], { w: 360, h: 100, tam: 54 }), transparent: true })); c.position.set(BX + 3.5, 3.3, BZ - 5.1); S.add(c); bloquear(BX + 2.2, BZ - 7.7, BX + 4.8, BZ - 5.1, .2); }
    npc(GENTE.boutique(), BX + 6, BZ + 3.2, Math.PI, 'Vendedora');

    /* ----- La ropa que trae puesta cada quien ----- */
    const ROPA_EL = {
      c: [['Sudadera negra', '#2a2a33', 0], ['Sudadera gris', '#8a8f99', 35], ['Sudadera azul marino', '#22305a', 35], ['Suéter rojo navideño', '#c0263d', 45], ['Suéter verde pino', '#1f6b42', 45], ['Sudadera blanca', '#f4f1ea', 35], ['Sudadera vino', '#6b1d2b', 35], ['Sudadera beige', '#d8c3a0', 35], ['Hoodie café', '#6e4426', 40], ['Sudadera mostaza', '#d9a32b', 40], ['Sudadera azul cielo', '#7fb2ec', 40], ['Sudadera lila (combina con ella)', '#c3a6f2', 45]],
      p: [['Jeans azul', '#2f5d95', 0], ['Jeans negro', '#1d1d24', 30], ['Jeans claro', '#7aa3d6', 30], ['Pantalón caqui', '#c2a878', 30], ['Pants gris', '#8a8f99', 25], ['Pantalón café', '#5a3a22', 30]],
      z: [['Tenis blancos', '#ffffff', 0], ['Tenis negros', '#1b1b22', 35], ['Tenis rojos', '#d7263d', 35], ['Botas cafés', '#6e4426', 40], ['Tenis azules', '#3f6fd8', 35]],
      acc: [['Sin bufanda', 'nada', 0], ['Bufanda roja', '#d7263d', 20], ['Bufanda verde', '#2f8a55', 20], ['Bufanda gris', '#8a8f99', 20], ['Bufanda rosa (como la de ella)', '#ff8fb8', 25]],
      gorro: [['Gorro navideño', 'nav', 25], ['Gorra negra', 'gorra', 30], ['Gorro de lana', 'lana', 25], ['Gorro de reno', 'reno', 35], ['Sin gorro', 'nada', 0]] };
    const ROPA_EL0 = { c: '#2a2a33', gorro: 'nav', p: '#2f5d95', z: '#ffffff', acc: 'nada' };
    const ROPA_NINAS = [['Rosa', '#ff6f91'], ['Azul', '#7fb2ec'], ['Amarillo', '#ffe08a'], ['Lila', '#c98bff'], ['Rojo navideño', '#d7263d'], ['Verde', '#2fbf71'], ['Blanco', '#ffffff']];
    const ROPA_ELLA0 = { top: 'sueterNav', abajo: 'jeans', zapatos: 'botas', acc: 'gorroNav', peinado: 'suelto' };
    function vestir(perfil) {
      const a = perfil === M.PERFIL ? yo : el;
      if (perfil === 'brittani') {
        const r = Object.assign({}, ROPA_ELLA0, st()._ropa_brittani || {}); delete r.t; delete r.por;
        try { localStorage.setItem('n6-ropa-brittani', JSON.stringify(r)); } catch (e) { }
        const boda = bodaHoy(), nuevo = crearChicaN(boda ? { top: 'vestidoNovia', abajo: 'jeans', zapatos: 'cristal', acc: 'diadema', peinado: 'chongo' } : r); if (boda) velo(nuevo); const viejo = a.p;
        if (viejo.g.parent) viejo.g.parent.remove(viejo.g); for (const c of [...a.raiz.children]) if (c.userData.esModelo) a.raiz.remove(c); nuevo.g.userData.esModelo = 1; a.raiz.add(nuevo.g); a.p = nuevo;
        nuevo.g.traverse(o => { if (o.isMesh) o.castShadow = true; });
        nuevo.cuerpo.add(panza); if (a === yo && primera) nuevo.g.visible = false;
      } else {
        const r = Object.assign({}, ROPA_EL0, st()._ropa_lalito || {});
        a.p.g.traverse(m => { if (m.userData.m0) { m.material = m.userData.m0; delete m.userData.m0; } }); { const fuera = []; a.p.g.traverse(m => { if (m.userData.extraBoda) fuera.push(m); }); for (const m of fuera) m.parent && m.parent.remove(m); }   // quita el traje de la boda
        try { localStorage.setItem('n6-ropa-lalito', JSON.stringify(r)); } catch (e) { }
        for (const pg of [a.p.piernaI, a.p.piernaD]) pg.traverse(m => { if (!m.isMesh) return; if (m.geometry.type === 'CylinderGeometry') m.material = mat(r.p); else if (m.geometry.type === 'SphereGeometry') m.material = mat(r.z); });
        if (a.p.bufanda) { a.p.bufanda.parent.remove(a.p.bufanda); a.p.bufanda = null; }
        if (r.acc && r.acc !== 'nada') { const cb = a.p.cabeza, b = grupo(cb.parent, cb.position.x, cb.position.y - .02, cb.position.z); const an = malla(geo('toro', .3, .09, 10, 22), r.acc, 0, 0, 0, b); an.rotation.x = Math.PI / 2; const ti = malla(geo('caja', .16, .42, .07), r.acc, .14, -.2, .28, b); ti.rotation.z = .15; for (let k = 0; k < 3; k++) malla(geo('caja', .17, .03, .075), '#ffffff', .14 - k * .01, -.05 - k * .12, .28, b); a.p.bufanda = b; }
        a.p.torso.material = mat(r.c); for (const b of [a.p.brazoI, a.p.brazoD]) b.children[0].material = mat(r.c);
        if (a.p.gorro) { a.p.cabeza.remove(a.p.gorro); a.p.gorro = null; }
        if (r.gorro === 'nav') a.p.gorro = M.gorroNavidad(a.p.cabeza);
        else if (r.gorro === 'lana') { const g = grupo(a.p.cabeza, 0, .74, 0); malla(geo('esf', .56, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#8a8f99', 0, 0, 0, g); malla(geo('toro', .52, .07, 8, 24), '#6e737c', 0, .02, 0, g).rotation.x = Math.PI / 2; malla(geo('esf', .14, 10, 8), '#ffffff', 0, .56, 0, g); a.p.gorro = g; }
        else if (r.gorro === 'reno') { const g = grupo(a.p.cabeza, 0, .74, 0); malla(geo('esf', .56, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#8a5a32', 0, 0, 0, g); for (const sx of [-1, 1]) { const cu = grupo(g, sx * .3, .42, 0); cu.rotation.z = sx * -.35; malla(geo('cil', .055, .07, .62, 8), '#b07a3e', 0, .3, 0, cu); for (const [y, l] of [[.36, .26], [.52, .2]]) { const r = malla(geo('cil', .04, .05, l, 6), '#b07a3e', sx * l * .4, y, 0, cu); r.rotation.z = sx * -1.0; } malla(geo('esf', .1, 8, 6), '#8a5a32', sx * .2, .05, 0, g).scale.set(.6, 1, .4); } malla(geo('esf', .1, 10, 8), '#e0263d', 0, -.25, .55, g); a.p.gorro = g; }
        else if (r.gorro === 'gorra' && !bodaHoy()) { const g = grupo(a.p.cabeza, 0, .78, 0); malla(geo('esf', .54, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#1b1b22', 0, 0, 0, g); const v = malla(geo('cil', .4, .4, .05, 20, false, 0, Math.PI), '#1b1b22', 0, 0, .3, g); v.rotation.x = -.1; a.p.gorro = g; }
        if (bodaHoy()) trajeNovio(a);   // el día de la boda va de traje
      }
    }
    vestir('brittani'); vestir('lalito');
    function panelRopa(quien) {
      const p = $('tienda'); p.hidden = false; const dinero = inv().dinero;
      let html = '';
      if (quien === 'ella') {
        const r = Object.assign({}, ROPA_ELLA0, st()._ropa_brittani || {});
        html = ROPA_CATS.map(([cat, n]) => `<p style="margin:10px 0 4px;font-weight:900">${n}</p><div class="lista">${ROPA[cat].map(it => `<button data-cat="${cat}" data-id="${it.id}" style="${r[cat] === it.id ? 'border-color:var(--rojo);background:#fff0f4' : ''}"><span style="display:inline-block;width:28px;height:28px;border-radius:50%;background:${it.c || '#eee'};border:2px solid var(--ink)"></span><b>${it.n}</b><small>${r[cat] === it.id ? '✓ Puesto' : it.precio ? '$' + it.precio : 'Gratis'}</small></button>`).join('')}</div>`).join('');
      } else if (quien === 'el') {
        const r = Object.assign({}, ROPA_EL0, st()._ropa_lalito || {});
        html = [['c', '🧥 Sudaderas'], ['p', '👖 Pantalones'], ['z', '👟 Tenis'], ['acc', '🧣 Bufandas'], ['gorro', '🧢 Gorros']].map(([cat, n]) => `<p style="margin:10px 0 4px;font-weight:900">${n}</p><div class="lista">${ROPA_EL[cat].map(([nn, v, pr]) => `<button data-cat="${cat}" data-id="${v}" data-p="${pr}" style="${r[cat] === v ? 'border-color:var(--rojo);background:#fff0f4' : ''}"><span style="display:inline-block;width:28px;height:28px;border-radius:50%;background:${cat !== 'gorro' && v !== 'nada' ? v : '#fff'};border:2px solid var(--ink)">${cat === 'gorro' ? ({ nav: '🎅', gorra: '🧢', lana: '🧶', reno: '🦌' }[v] || '✖️') : v === 'nada' ? '✖️' : ''}</span><b>${nn}</b><small>${r[cat] === v ? '✓ Puesto' : pr ? '$' + pr : 'Gratis'}</small></button>`).join('')}</div>`).join('');
      } else {
        const r = st()._ropaNinas || {}, ninas = Object.values(fam).filter(a => a.p);
        html = ninas.length ? ninas.map(a => `<p style="margin:10px 0 4px;font-weight:900">${nombre(a.m.id)}</p><div style="display:flex;flex-wrap:wrap;gap:6px">${ROPA_NINAS.map(([nn, c]) => `<button data-nina="${a.m.id}" data-id="${c}" title="${nn}" style="width:44px;height:44px;border-radius:50%;background:${c};border:3px solid ${(r[a.m.id] || a.m.o.ropa) === c ? 'var(--ink)' : '#d9dde4'};box-shadow:${(r[a.m.id] || a.m.o.ropa) === c ? '0 0 0 3px var(--oro)' : 'none'}"></button>`).join('')}</div>`).join('') + '<p style="font-size:12px;color:#5d6186">Cada cambio cuesta $30</p>' : '<p>Todavía no tienen niñas 💞</p>';
      }
      p.innerHTML = `<div class="caja"><h3>${{ ella: '👗 Ropa para Brittybee', el: '🧥 Ropa para Lalito', ninas: '🎀 Ropa para las niñas' }[quien]}</h3><p>💵 Tienen $${dinero} · Lo que compres se lo pone luego luego</p>${html}<button class="cerrar">Listo</button></div>`;
      p.querySelector('.cerrar').onclick = () => { p.hidden = true; };
      p.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
        const cat = b.dataset.cat, id = b.dataset.id;
        if (quien === 'ella') { const it = ROPA[cat].find(x => x.id === id), r = Object.assign({}, ROPA_ELLA0, st()._ropa_brittani || {}); if (r[cat] === id) return; if (it.precio && !gastar({ dinero: -it.precio })) { M.aviso('No alcanza el dinero 😅'); M.sonar('error'); return; } r[cat] = id; delete r.t; delete r.por; datos.poner('_ropa_brittani', r); }
        else { const pr = +b.dataset.p, r = Object.assign({}, ROPA_EL0, st()._ropa_lalito || {}); if (r[cat] === id) return; if (pr && !gastar({ dinero: -pr })) { M.aviso('No alcanza el dinero 😅'); M.sonar('error'); return; } r[cat] = id; delete r.t; delete r.por; datos.poner('_ropa_lalito', r); }
        progreso('ropa'); M.sonar('listo'); M.particulas('✨', (quien === 'ella' ? brittani : (M.PERFIL === 'lalito' ? yo : el)).raiz.position.clone().setY(2), 10, .4); panelRopa(quien);
      });
      p.querySelectorAll('[data-nina]').forEach(b => b.onclick = () => { if (!gastar({ dinero: -30 })) { M.aviso('No alcanza el dinero 😅'); return; } datos.poner('_ropaNinas', Object.assign({}, st()._ropaNinas || {}, { [b.dataset.nina]: b.dataset.id })); M.sonar('listo'); panelRopa(quien); });
    }

    /* =================== NUESTRA HISTORIA: pedida, boda, luna de miel en Tokio y regreso =================== */
    // _prologo.p: 0 pedida en el lago · 1 boda · 2 luna de miel (fotos en Tokio) · 3 regreso a casa · 4 ya viven su vida
    function pro() { return Object.assign({ p: 0, d: -1 }, st()._prologo || {}); }
    function proListo() { return pro().p === 0 || reloj().dia > pro().d; }   // cada paso es al día siguiente del anterior
    function pasoPro(p) { datos.poner('_prologo', { p, d: reloj().dia }); }
    var ropaBoda = false;   // en su primer baile siguen vestidos de novios
    // Brinca el reloj compartido a la siguiente vez que sean las h (si ya son, no hace nada)
    function saltarHora(h) {
      const ahora = ahoraJ(), c = reloj(ahora); if ((c.hora - h + 24) % 24 < .5 || (h === 2 && c.hora >= 2 && c.hora < 7)) return;
      const hh = h < 7 ? h + 24 : h, off = hh < 21 ? (hh - 7) / 14 * DIA_MS : DIA_MS + (hh - 21) / 10 * NOCHE_MS;
      let j = EPOCA + c.dia * CICLO + off; while (j <= ahora) j += CICLO; datos.poner('_reloj', { j: Math.round(j) });
    }
    function bodaHoy() { return (pro().p === 1 && proListo()) || !!ropaBoda; }
    function metaPro() {
      const { p } = pro(), ok = proListo();
      if (p === 0) return '💍 Vayan al lago: hay una sorpresa esperándolos…';
      if (p === 1) return ok ? '💒 ¡Hoy es su boda! Vayan a la iglesia del pueblo (junto a la boutique)' : '💍 ¡Se comprometieron! Mañana es su boda… 💞';
      if (p === 2) { const n = Object.keys(st()._fotosTk || {}).filter(k => k !== 't' && k !== 'por').length; return ok ? (enTokio() ? `📸 Tómense fotos en Tokio (${n}/3)` : '✈️ ¡Luna de miel! Viajen a Tokio (botón ✈️)') : '💒 ¡Recién casados! Mañana se van de luna de miel a Tokio ✈️'; }
      if (p === 3) return ok ? '🏠 Hoy regresan a casa: toca "Regresar a casa" ✈️' : '🗼 Disfruten Tokio… mañana regresan a casa 💞';
      return null;
    }
    // Si ya volvieron de Tokio (con fotos tomadas) la luna de miel ya pasó: sigue la historia aunque hayan regresado el mismo día
    function arreglarPro() { const { p } = pro(), n = Object.keys(st()._fotosTk || {}).filter(k => k !== 't' && k !== 'por').length; if ((p === 3 || (p === 2 && n > 0)) && !enTokio() && !(escena && escena.tipo === 'vuelo')) pasoPro(4); }
    { let tA = 0; M.animar((dt) => { tA += dt || .016; if (tA < 3) return; tA = 0; try { arreglarPro(); } catch (e) {} }); }
    function enTokio() { return Math.abs(yo.raiz.position.x - TK[0]) < 20 && Math.abs(yo.raiz.position.z - TK[1]) < 20; }

    /* ---------- La pedida en el lago: arcos de flores, velas, pétalos y el letrero de neón ---------- */
    const pedida = new THREE.Group();
    { const tap = new THREE.Mesh(geo('circ', 2.1, 40), mat('#c9a66b')); tap.rotation.x = -Math.PI / 2; tap.position.y = .03; pedida.add(tap);
      for (let k = 0; k < 4; k++) { const an = new THREE.Mesh(geo('toro', .5 + k * .45, .02, 4, 40), mat('#b08f55')); an.rotation.x = Math.PI / 2; an.position.y = .04; pedida.add(an); }
      for (let i = 0; i < 140; i++) { const a = i * 2.39996, r = Math.sqrt(i / 140) * 2.3; const pe = malla(geo('esf', .07, 6, 4), i % 3 ? '#fff7f2' : '#ffd1dc', Math.cos(a) * r, .05, Math.sin(a) * r, pedida, false); pe.scale.set(1, .2, .7); pe.rotation.y = i; }
      // dos columnas de flores blancas con luz cálida
      for (const sz of [-1, 1]) { const col = new THREE.Group();
        for (let i = 0; i < 46; i++) { const y = i * .065, r = .38 + Math.sin(i * .7) * .12, a = i * 2.1; malla(geo('esf', .2 + (i % 4) * .03, 10, 8), new THREE.MeshLambertMaterial({ color: i % 5 === 0 ? 0xffe2b0 : 0xfffaf2, emissive: 0x6b4a10, emissiveIntensity: .25 + (i % 3) * .08 }), Math.cos(a) * r, y, Math.sin(a) * r, col); }
        for (let i = 0; i < 9; i++) malla(geo('esf', .32, 10, 8), '#fffaf2', Math.cos(i * .7) * .55, .15, Math.sin(i * .7) * .55, col);
        for (let i = 0; i < 6; i++) { const ra = malla(geo('cil', .012, .012, .7, 4), '#6b5a40', .2, 3.1 + i * .1, .05 * i, col); ra.rotation.z = .4 - i * .1; malla(geo('esf', .06, 6, 5), '#fffaf2', .3 + i * .03, 3.4 + i * .1, .05 * i, col); }
        col.position.set(-2.4, 0, sz * 1.25); pedida.add(col); }
      // letrero de neón "Will you marry me?"
      const tN = texCanvas(1024, 512, (c) => { c.clearRect(0, 0, 1024, 512); c.textAlign = 'center'; c.lineJoin = 'round';
        const linea = (txt, y, font, borde) => { c.font = font; for (const [blur, col, a] of [[60, '#ff9a2e', .9], [34, '#ffc15e', 1], [14, '#ffe6a8', 1]]) { c.globalAlpha = a; c.shadowColor = col; c.shadowBlur = blur; c.strokeStyle = '#ffd98a'; c.lineWidth = borde; c.strokeText(txt, 512, y); c.fillStyle = '#fff4d6'; c.fillText(txt, 512, y); } c.globalAlpha = 1; c.shadowBlur = 6; c.shadowColor = '#ffffff'; c.fillStyle = '#ffffff'; c.fillText(txt, 512, y); };
        linea('¿Quieres', 150, 'italic 700 140px "Brush Script MT", "Segoe Script", cursive', 4); linea('CASARTE', 310, '700 150px "Arial Narrow", sans-serif', 8); linea('CONMIGO?', 460, '700 130px "Arial Narrow", sans-serif', 8); });
      const brillo = new THREE.Mesh(geo('plano', 3.2, 1.8), new THREE.MeshBasicMaterial({ color: 0xffb35c, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); brillo.position.set(-2.47, 2.2, 0); brillo.rotation.y = Math.PI / 2; pedida.add(brillo);
      const neon = new THREE.Mesh(geo('plano', 2.6, 1.3), new THREE.MeshBasicMaterial({ map: tN, transparent: true, depthWrite: false, side: THREE.DoubleSide })); neon.position.set(-2.45, 2.2, 0); neon.rotation.y = Math.PI / 2; pedida.add(neon);
      const luz = new THREE.PointLight(0xffc27a, 2.4, 9, 1.5); luz.position.set(-1.8, 2.2, 0); pedida.add(luz);
      // velas en vasos de vidrio
      for (let i = 0; i < 14; i++) { const a = Math.PI * .55 + i / 13 * Math.PI * .9, r = 2.35 + (i % 2) * .25, v = new THREE.Group(); malla(geo('cil', .07, .07, .22 + (i % 3) * .12, 10), '#fffaf0', 0, .12, 0, v); malla(geo('cono', .03, .07, 6), new THREE.MeshBasicMaterial({ color: 0xffc14d }), 0, .3 + (i % 3) * .12, 0, v);
        malla(geo('cil', .1, .1, .42 + (i % 3) * .12, 12, 1, true), new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: .25, shininess: 120, side: THREE.DoubleSide }), 0, .2, 0, v); v.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); pedida.add(v); }
      pedida.position.set(PED[0], 0, PED[1]); S.add(pedida);
      for (const sz of [-1, 1]) bloquear(PED[0] - 2.9, PED[1] + sz * 1.25 - .5, PED[0] - 1.9, PED[1] + sz * 1.25 + .5, .1); }

    /* ---------- La iglesia del pueblo (a un lado de la boutique) ---------- */
    const IZ = CALLE_Z - 4.4 - IGL.d / 2;
    const IGLE = cuarto(IGL.x, IZ, IGL.w, IGL.d, 7, new THREE.MeshLambertMaterial({ map: tAzulejo('#f3eee6', '#e2d9c8', [6, 9]) }), mat('#f7f1e6'), mat('#fbf6ee'), { c: '#f4ede0', t: '#c9a24a', n: 'Iglesia ⛪' });
    { const z2 = IZ + IGL.d / 2, z1 = IZ - IGL.d / 2;
      // campanario con su cruz y techo de dos aguas
      const torre = new THREE.Group(); malla(geo('caja', 4, 7, 4), '#f4ede0', 0, 3.5, 0, torre); malla(geo('caja', 4.3, .3, 4.3), '#c9a24a', 0, 7, 0, torre);
      for (const [x, z] of [[0, 2.01], [0, -2.01]]) malla(geo('caja', 1.6, 2.2, .05), '#5a3a22', x, 5.2, z, torre);
      malla(geo('cil', .7, .7, .8, 16), '#c9a24a', 0, 5.3, 1.9, torre).rotation.x = Math.PI / 2;
      const pi = malla(geo('cono', 3.1, 3.4, 4), '#8a2d2d', 0, 8.9, 0, torre); pi.rotation.y = Math.PI / 4;
      malla(geo('caja', .18, 1.6, .18), '#ffd34d', 0, 11.3, 0, torre); malla(geo('caja', .9, .18, .18), '#ffd34d', 0, 11.6, 0, torre);
      torre.position.set(IGL.x, 7, z2 - 2.2); S.add(torre);
      { const alto = 3, larg = Math.hypot(IGL.w / 2 + .6, alto), ang = Math.atan2(alto, IGL.w / 2 + .6); for (const sx of [-1, 1]) { const t = malla(geo('caja', larg, .3, IGL.d + .6), '#8a2d2d', IGL.x + sx * (IGL.w / 4 + .3), 7 + alto / 2, IZ, S); t.rotation.z = -sx * ang; }
        const fr = new THREE.Shape(); fr.moveTo(-IGL.w / 2, 0); fr.lineTo(IGL.w / 2, 0); fr.lineTo(0, alto); fr.lineTo(-IGL.w / 2, 0); for (const sz of [-1, 1]) { const fa = new THREE.Mesh(new THREE.ShapeGeometry(fr), mat('#f4ede0', { doble: true })); fa.position.set(IGL.x, 7, IZ + sz * (IGL.d / 2 - .02)); S.add(fa); } }
      // rosetón de colores sobre la puerta
      const tR = texCanvas(256, 256, (c) => { const C = ['#e0263d', '#3f6fd8', '#ffd34d', '#2fbf71', '#c98bff']; for (let i = 0; i < 12; i++) { c.fillStyle = C[i % 5]; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 120, i / 12 * 6.283, (i + 1) / 12 * 6.283); c.fill(); } c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 30, 0, 7); c.fill(); });
      const ros = new THREE.Mesh(geo('circ', 1.3, 32), new THREE.MeshBasicMaterial({ map: tR })); ros.position.set(IGL.x, 5.4, z2 + .22); S.add(ros);
      malla(geo('toro', 1.32, .1, 8, 32), '#c9a24a', IGL.x, 5.4, z2 + .24, S);
      for (let k = 0; k < 3; k++) malla(geo('caja', 6 - k * .6, .16, .6), '#d8d2c6', IGL.x, .08 + k * .16, z2 + 1.4 - k * .4, S);
      // vitrales en las paredes de los lados (por dentro)
      for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const v = new THREE.Mesh(geo('plano', 1.2, 2.6), new THREE.MeshBasicMaterial({ map: tR, side: THREE.DoubleSide })); v.position.set(IGL.x + sx * (IGL.w / 2 - .2), 3.6, z1 + 4 + k * 4.5); v.rotation.y = Math.PI / 2; S.add(v); }
      // alfombra roja, bancas a los dos lados y el altar
      const alf = new THREE.Mesh(geo('plano', 2, IGL.d - 5), mat('#b3122e')); alf.rotation.x = -Math.PI / 2; alf.position.set(IGL.x, .045, IZ + 1.5); S.add(alf);
      for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) { const b = new THREE.Group(); malla(geo('caja', 4.6, .12, .7), '#7a4a24', 0, .5, 0, b); malla(geo('caja', 4.6, .9, .1), '#6b3f1f', 0, .9, .33, b); for (const x of [-2.2, 2.2]) malla(geo('caja', .12, .9, .7), '#6b3f1f', x, .45, 0, b);
        malla(geo('esf', .16, 8, 6), '#ffffff', sx * -2.35, 1.1, 0, b); malla(geo('esf', .1, 8, 6), '#ffb3c7', sx * -2.35, 1.22, .08, b);
        const bz = z1 + 7.5 + k * 2; b.position.set(IGL.x + sx * 3.6, 0, bz); S.add(b); bloquear(IGL.x + sx * 3.6 - 2.3, bz - .3, IGL.x + sx * 3.6 + 2.3, bz + .3, .1); }
      const alt = new THREE.Group(); malla(geo('caja', 9, .4, 4), '#efe6d6', 0, .2, 0, alt); malla(geo('caja', 3, 1.1, .9), '#ffffff', 0, .95, -.8, alt); malla(geo('caja', 3.1, .08, 1), '#c9a24a', 0, 1.52, -.8, alt);
      for (const x of [-1.1, 1.1]) { malla(geo('cil', .06, .06, .5, 8), '#fff4d6', x, 1.8, -.8, alt); malla(geo('cono', .04, .1, 6), new THREE.MeshBasicMaterial({ color: 0xffc14d }), x, 2.1, -.8, alt); }
      malla(geo('caja', .3, 3.2, .2), '#c9a24a', 0, 3.6, -1.85, alt); malla(geo('caja', 1.8, .3, .2), '#c9a24a', 0, 4.4, -1.85, alt);
      for (let i = 0; i < 40; i++) { const a = Math.PI * i / 39; malla(geo('esf', .28, 8, 6), i % 4 ? '#fffaf2' : '#ffd1dc', Math.cos(a) * 3.3, .4 + Math.sin(a) * 3.6, -.2, alt); }
      alt.position.set(IGL.x, 0, z1 + 2.6); S.add(alt); bloquear(IGL.x - 1.6, z1 + 1, IGL.x + 1.6, z1 + 2.3, .1); }
    // El padre y las dos familias, muy elegantes
    const traje = (p, c) => { recolorear(p.g, { '#7fb8e6': c, '#2f5d95': c, '#ffffff': '#15151a' }); for (const b of [p.brazoI, p.brazoD]) { b.children.forEach(m => { if (m.isMesh && m.geometry.type === 'CylinderGeometry') m.material = mat(c); }); malla(geo('cil', .078, .078, .05, 10), '#ffffff', 0, -.43, 0, b); } const cam = malla(geo('cono', .13, .4, 3), '#ffffff', 0, 1.02, .28, p.cuerpo); cam.rotation.x = Math.PI; malla(geo('caja', .16, .07, .05), '#15151a', 0, 1.12, .31, p.cuerpo); };
    function invitado(tipo, o = {}) {
      let p;
      if (tipo === 'h') { p = crearChico(); p.casco.visible = false; p.martillo.visible = false; traje(p, o.c || '#22264a'); if (o.piel) recolorear(p.g, { [PIEL]: o.piel }); }
      else { p = crearChicaN({ top: o.top || 'vestidoGala', abajo: 'jeans', zapatos: 'flats', peinado: o.pei || 'chongo' }); if (o.c) recolorear(p.g, { '#ffb3d1': o.c, '#bfe0ff': o.c }); }
      const r = new THREE.Group(); r.add(p.g); r.scale.setScalar(o.esc || 1); r.userData.p = p; S.add(r); return r;
    }
    const PADRE = invitado('h', { c: '#f4f1ea' }); { const p = PADRE.userData.p; malla(geo('cil', .3, .5, 1.1, 16), '#f4f1ea', 0, .55, 0, p.cuerpo); for (const sx of [-1, 1]) malla(geo('caja', .09, .9, .04), '#7b3fa0', sx * .1, .75, .3, p.cuerpo); recolorear(p.g, { '#1b1820': '#a7a7ad' }); }
    const FAM = [
      ['Papá de Brittybee', 'h', { c: '#22264a' }], ['Mamá de Brittybee', 'm', { c: '#c3a6f2' }], ['Hermanito de Brittybee', 'h', { c: '#3b3f4a', esc: .68 }], ['Hermano de Brittybee', 'h', { c: '#5a3a22', esc: .92 }], ['Hermano de Brittybee', 'h', { c: '#2f4a3a', esc: .9 }],
      ['Papá de Lalito', 'h', { c: '#3b3f4a' }], ['Mamá de Lalito', 'm', { c: '#ffb3d1', top: 'vestidoPrincesa' }], ['Abuelita de Lalito', 'm', { c: '#8a6fb0', esc: .9, canas: true }], ['Hermano de Lalito', 'h', { c: '#22305a', esc: .9 }], ['Novia del hermano de Lalito', 'm', { c: '#7fb2ec', pei: 'suelto', esc: .9 }]].map(([n, t, o]) => { const r = invitado(t, o); r.userData.n = n; if (o.canas) { const c0 = new THREE.Color(PELO_NEGRO).getHexString(); r.traverse(m => { if (m.isMesh && m.material && m.material.color && m.material.color.getHexString() === c0) m.material = mat('#d9d9e0'); }); } return r; });
    const INV = [];
    { const z1 = IZ - IGL.d / 2, CH = ['#22264a', '#3b3f4a', '#5a3a22', '#2f4a3a', '#22305a', '#4a2a3a', '#1b1b22'], CM = ['#c3a6f2', '#ffb3d1', '#7fb2ec', '#ffd34d', '#2fbf71', '#ff8fa3', '#d8c3a0'], TOPS = ['vestidoGala', 'vestidoPrincesa', 'vestidoGala', 'blusaBlanca'];
      let n = 0; for (let fila = 2; fila <= 5; fila++) for (const sx of [-1, 1]) for (const dx of [2.0, 3.3, 4.6]) { if ((fila + dx * 10) % 3 === 0 && fila > 3) continue; const mujer = (n++ % 2) === (fila % 2);
        const r = invitado(mujer ? 'm' : 'h', mujer ? { c: CM[n % CM.length], top: TOPS[n % TOPS.length], pei: ['chongo', 'suelto', 'coleta'][n % 3] } : { c: CH[n % CH.length], esc: .94 + (n % 3) * .03 });
        r.position.set(IGL.x + sx * dx, 0, z1 + 6.9 + fila * 2); r.rotation.y = Math.PI; INV.push(r); } }
    { const z1 = IZ - IGL.d / 2;
      PADRE.position.set(IGL.x, .4, z1 + 1.15);
      // la familia de ella a la derecha y la de él a la izquierda, en las primeras bancas (de pie, como cuando entra la novia)
      // 1a fila: papá, mamá y el hermanito (o la abuelita); 2a fila: los dos hermanos (o el hermano y su novia); atrás, los invitados
      const lugar = (r, sx, fila, k) => { r.position.set(IGL.x + sx * (2.0 + k * 1.3), 0, z1 + 6.9 + fila * 2); r.rotation.y = Math.PI; };
      FAM.slice(0, 5).forEach((r, i) => lugar(r, 1, i < 3 ? 0 : 1, i < 3 ? i : i - 3));
      FAM.slice(5).forEach((r, i) => lugar(r, -1, i < 3 ? 0 : 1, i < 3 ? i : i - 3));
      for (const [sx, n] of [[1, '👰 Familia de Brittybee'], [-1, '🤵 Familia de Lalito']]) { const t = new THREE.Mesh(geo('plano', 2.4, .55), new THREE.MeshBasicMaterial({ map: texTexto([n], { w: 640, h: 140, tam: 52 }), transparent: true, side: THREE.DoubleSide })); t.position.set(IGL.x + sx * 3.6, 1.65, z1 + 7.95); S.add(t); } }
    // Ropa de novios: el vestido blanco de ella con su velo y ramo, y el traje de él
    if (typeof ROPA !== 'undefined' && !ROPA.top.some(r => r.id === 'vestidoNovia')) ROPA.top.push({ id: 'vestidoNovia', n: 'Vestido de novia', precio: 0, c: '#ffffff', vestido: 'largo', c2: '#f3e3c2' });
    function velo(p) { const v = new THREE.Group(); const t = malla(geo('esf', .62, 18, 12, Math.PI, Math.PI, 0, Math.PI * .7), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .55, side: THREE.DoubleSide }), 0, .5, -.12, v); t.scale.set(1, 1.5, 1.05);
      malla(geo('toro', .4, .035, 6, 22), '#f3e3c2', 0, .9, -.05, v).rotation.x = Math.PI / 2 - .3; for (let i = 0; i < 7; i++) malla(geo('esf', .05, 6, 5), '#ffffff', Math.cos(i) * .38, .92, -.05 + Math.sin(i) * .1, v); p.cabeza.add(v);
      const ramo = new THREE.Group(); for (let i = 0; i < 9; i++) malla(geo('esf', .07, 8, 6), i % 3 ? '#ffffff' : '#ffb3c7', Math.cos(i * 2.4) * .08, .05 + (i % 2) * .04, Math.sin(i * 2.4) * .08, ramo); malla(geo('cil', .03, .02, .22, 6), '#2f8a55', 0, -.1, 0, ramo); ramo.position.set(0, -.55, .1); p.brazoD.add(ramo); }
    function trajeNovio(a) { const p = a.p; const guarda = (m) => { if (!m.userData.m0) m.userData.m0 = m.material; }; { const fuera = []; p.g.traverse(m => { if (m.userData.extraBoda) fuera.push(m); }); for (const m of fuera) m.parent && m.parent.remove(m); } guarda(p.torso); p.torso.material = mat('#15151a'); for (const b of [p.brazoI, p.brazoD]) { b.children.forEach(m => { if (m.isMesh && m.geometry.type === 'CylinderGeometry') { guarda(m); m.material = mat('#15151a'); } }); const pu = malla(geo('cil', .078, .078, .05, 10), '#ffffff', 0, -.43, 0, b); pu.userData.extraBoda = 1; }
      for (const pg of [p.piernaI, p.piernaD]) pg.traverse(m => { if (m.isMesh) { guarda(m); m.material = mat(m.geometry.type === 'SphereGeometry' ? '#0d0d10' : '#15151a'); } });
      if (p.gorro) { p.gorro.parent && p.gorro.parent.remove(p.gorro); p.gorro = null; } if (p.bufanda) { p.bufanda.parent.remove(p.bufanda); p.bufanda = null; }
      const g = grupo(p.cuerpo, 0, 0, 0); const cam = malla(geo('cono', .14, .42, 3), '#ffffff', 0, 1.0, .3, g); cam.rotation.x = Math.PI; malla(geo('caja', .2, .08, .06), '#15151a', 0, 1.13, .33, g);
      malla(geo('esf', .06, 8, 6), '#e0263d', .17, 1.02, .3, g); p.bufanda = g; }
    const RECIEN = { top: 'vestidoNovia', abajo: 'jeans', zapatos: 'cristal', acc: 'diadema', peinado: 'chongo' };

    /* ---------- Tokio (luna de miel) ---------- */
    function torii(esc = 1) { const g = new THREE.Group(), R = '#d7263d';
      for (const sx of [-1, 1]) { malla(geo('cil', .22, .26, 4.2, 14), R, sx * 1.7, 2.1, 0, g); malla(geo('cil', .3, .3, .3, 14), '#1b1b22', sx * 1.7, .15, 0, g); }
      malla(geo('caja', 4.4, .3, .35), R, 0, 3.4, 0, g); const k = malla(geo('caja', 5.2, .32, .5), '#1b1b22', 0, 4.25, 0, g); malla(geo('caja', 5, .25, .45), R, 0, 4.0, 0, g);
      for (const sx of [-1, 1]) malla(geo('caja', .6, .22, .5), '#1b1b22', sx * 2.6, 4.38, 0, g).rotation.z = sx * .2;
      malla(geo('caja', .25, .6, .3), R, 0, 3.7, 0, g); g.scale.setScalar(esc); return g; }
    function sakura(esc = 1) { const g = new THREE.Group(); const t = malla(geo('cil', .16, .26, 2.4, 8), '#6b4a3a', 0, 1.2, 0, g); t.rotation.z = .08;
      for (let i = 0; i < 9; i++) { const a = i * 2.4; malla(geo('esf', .75 + (i % 3) * .2, 12, 10), ['#ffc0d9', '#ffd6e6', '#ffb3cf'][i % 3], Math.cos(a) * .9, 2.7 + (i % 3) * .35, Math.sin(a) * .9, g); } g.scale.setScalar(esc); return g; }
    function torreTokio(esc = 1) { const g = new THREE.Group(); const C = ['#ff5a1f', '#ffffff'];
      for (let k = 0; k < 9; k++) { const r1 = 2.4 - k * .25, r2 = 2.4 - (k + 1) * .25, h = 2.2; const s2 = malla(geo('cil', r2, r1, h, 4, 1, true), new THREE.MeshLambertMaterial({ color: C[k % 2], wireframe: k < 6, side: THREE.DoubleSide }), 0, k * h + h / 2, 0, g); s2.rotation.y = Math.PI / 4; if (k < 6) malla(geo('cil', r2 * .3, r1 * .3, h, 4), C[k % 2], 0, k * h + h / 2, 0, g).rotation.y = Math.PI / 4; }
      malla(geo('caja', 2.4, 1.2, 2.4), '#ffffff', 0, 10.5, 0, g); malla(geo('caja', 1.6, .8, 1.6), '#ffffff', 0, 15.2, 0, g); malla(geo('cil', .08, .2, 4, 6), '#ff5a1f', 0, 21.8, 0, g); g.scale.setScalar(esc); return g; }
    function pagoda(esc = 1) { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const w = 3.4 - k * .45; malla(geo('caja', w * .7, 1.1, w * .7), '#d7263d', 0, .55 + k * 1.4, 0, g); malla(geo('cono', w * .95, .55, 4), '#2b2b33', 0, 1.35 + k * 1.4, 0, g).rotation.y = Math.PI / 4; } malla(geo('cil', .05, .08, 1.6, 6), '#ffd34d', 0, 7.8, 0, g); g.scale.setScalar(esc); return g; }
    // Más allá de la orilla del mundo no se camina; solo Tokio (y se llega en avión)
    bloquear(-200, -20, -101, 80, 0); bloquear(-200, -60, UX - 11.6, -20, 0); bloquear(UX + 11.6, -60, -101, -20, 0); bloquear(UX - 11.6, -60, UX + 11.6, UZ - 9.6, 0); bloquear(UX - 11.6, UZ + 9.6, UX + 11.6, -20, 0); despejar(TK[0] - 19.8, TK[1] - 19.8, TK[0] + 19.8, TK[1] + 19.8);
    const tokioG = new THREE.Group(); S.add(tokioG);
    { const base = new THREE.Mesh(geo('plano', 130, 120), mat('#f1ebe0')); base.rotation.x = -Math.PI / 2; base.position.set(TK[0], .005, TK[1] + 5); tokioG.add(base); }   // Tokio solo se ve cuando están allá (se llega en avión)
    { const [tx, tz] = TK;
      const piso = new THREE.Mesh(geo('plano', 40, 40), new THREE.MeshLambertMaterial({ map: tAzulejo('#e3ddd3', '#cfc7ba', [10, 10]) })); piso.rotation.x = -Math.PI / 2; piso.position.set(tx, .02, tz); piso.receiveShadow = true; tokioG.add(piso); pisos.push(piso);
      const tor = torii(1.2); tor.position.set(tx, 0, tz + 6); tokioG.add(tor); for (const sx of [-1, 1]) bloquear(tx + sx * 2.04 - .3, tz + 6 - .3, tx + sx * 2.04 + .3, tz + 6 + .3, .1);
      const tt = torreTokio(1); tt.position.set(tx - 9, 0, tz - 12); tokioG.add(tt); bloquear(tx - 11.4, tz - 14.4, tx - 6.6, tz - 9.6, .2);
      const pg = pagoda(1); pg.position.set(tx + 11, 0, tz - 10); tokioG.add(pg); bloquear(tx + 9.8, tz - 11.2, tx + 12.2, tz - 8.8, .2);
      for (const [x, z, e] of [[8, 4, 1.1], [11, 8, .9], [-8, 5, 1], [-12, 9, 1.2], [5, 13, .9], [-5, 14, 1], [12, -2, 1], [-13, -3, .9], [2, -6, 1.15]]) { const sk = sakura(e); sk.position.set(tx + x, 0, tz + z); tokioG.add(sk); bloquear(tx + x - .25, tz + z - .25, tx + x + .25, tz + z + .25, .1); }
      for (let k = 0; k < 6; k++) for (const sx of [-1, 1]) { const l = new THREE.Group(); malla(geo('cil', .05, .05, 2.2, 6), '#2b2b33', 0, 1.1, 0, l); const fa = malla(geo('esf', .3, 12, 10), new THREE.MeshLambertMaterial({ color: 0xe0263d, emissive: 0x551010 }), 0, 2.1, 0, l); fa.scale.set(1, 1.3, 1); for (const y of [1.78, 2.42]) malla(geo('cil', .2, .2, .05, 12), '#1b1b22', 0, y, 0, l); l.position.set(tx + sx * 2.6, 0, tz + 3 - k * 3); tokioG.add(l); }
      const fuji = new THREE.Group(); malla(geo('cono', 30, 22, 28), '#8aa0c0', 0, 11, 0, fuji); malla(geo('cono', 9.5, 7, 28), '#ffffff', 0, 18.6, 0, fuji); fuji.position.set(tx - 40, 0, tz - 45); tokioG.add(fuji);
      const tC = texCanvas(512, 200, (c) => { c.fillStyle = '#1b1b22'; c.fillRect(0, 0, 512, 200); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '900 84px sans-serif'; c.fillText('東京 TOKIO', 256, 100); c.font = '700 42px sans-serif'; c.fillStyle = '#ffb3c7'; c.fillText('🗼 luna de miel 💞', 256, 165); });
      const le = new THREE.Group(); for (const sx of [-1, 1]) malla(geo('caja', .14, 2.6, .14), '#2b2b33', sx * 1.3, 1.3, 0, le); const tb = new THREE.Mesh(geo('caja', 3, 1.2, .1), [mat('#1b1b22'), mat('#1b1b22'), mat('#1b1b22'), mat('#1b1b22'), new THREE.MeshBasicMaterial({ map: tC }), mat('#1b1b22')]); tb.position.y = 2.6; le.add(tb); le.position.set(tx + 4, 0, tz + 15); tokioG.add(le); }
    const SPOTS = [{ k: 'tk1', n: 'el torii', x: TK[0], z: TK[1] + 9.5, r: Math.PI }, { k: 'tk2', n: 'los cerezos', x: TK[0] + 8.5, z: TK[1] + 7, r: Math.PI * .75 }, { k: 'tk3', n: 'la Torre de Tokio', x: TK[0] - 6, z: TK[1] - 6, r: -Math.PI * .25 }];
    for (const sp of SPOTS) { const m = new THREE.Group(); malla(geo('cil', .05, .05, 1.2, 6), '#2b2b33', 0, .6, 0, m); const t = new THREE.Mesh(geo('plano', .7, .7), new THREE.MeshBasicMaterial({ map: texTexto(['📸'], { w: 128, h: 128, tam: 90 }), transparent: true, side: THREE.DoubleSide })); t.position.y = 1.5; m.add(t); m.userData.t = t; m.position.set(sp.x + 1.6, 0, sp.z); tokioG.add(m); sp.m = m; }
    M.animar((t) => { for (const sp of SPOTS) sp.m.userData.t.rotation.y = t; });
    // El avión de la luna de miel: blanco con franja rosa, ventanitas, escalerita para subir
    function avionModelo() {
      const g = new THREE.Group(), B = mat('#f7f7fb', { brillo: 80 }), R = '#ff6fa6';
      const fu = malla(geo('cil', 1.25, 1.25, 12, 24), B, 0, 2.4, 0, g); fu.rotation.z = Math.PI / 2;
      const na = malla(geo('esf', 1.25, 20, 14), B, 6, 2.4, 0, g); na.scale.set(1.6, 1, 1); malla(geo('cono', 1.25, 3, 20), B, -7.5, 2.6, 0, g).rotation.z = Math.PI / 2;
      for (const sz of [-1, 1]) { const f = malla(geo('caja', 12.5, .28, .05), R, 0, 2.05, sz * 1.23, g); f.rotation.y = 0; for (let k = 0; k < 11; k++) malla(geo('caja', .34, .4, .05), '#2b3550', -4.2 + k * .85, 2.75, sz * 1.24, g); }
      malla(geo('caja', .45, .7, .05), '#2b3550', 6.6, 3.0, 1.05, g).rotation.y = -.5; malla(geo('caja', .45, .7, .05), '#2b3550', 6.6, 3.0, -1.05, g).rotation.y = .5;
      malla(geo('caja', 3.2, .22, 15), B, -.3, 1.95, 0, g); for (const sz of [-1, 1]) { const m = malla(geo('cil', .5, .45, 1.8, 14), '#c9ced8', .6, 1.45, sz * 3.6, g); m.rotation.z = Math.PI / 2; malla(geo('cil', .38, .38, .05, 14), '#22264a', 1.52, 1.45, sz * 3.6, g).rotation.z = Math.PI / 2; }
      malla(geo('caja', 1.6, .18, 5.2), B, -7.4, 2.9, 0, g); const ti = malla(geo('caja', 2.2, 2.6, .18), R, -7.6, 4.2, 0, g); ti.rotation.z = -.35;
      const tC = texCanvas(512, 96, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#d6336c'; c.font = '900 54px sans-serif'; c.textAlign = 'center'; c.fillText('Lalito 💞 Brittybee', 256, 66); });
      const nom = new THREE.Mesh(geo('plano', 4.4, .82), new THREE.MeshBasicMaterial({ map: tC })); nom.position.set(-.5, 3.35, 1.21); g.add(nom);
      const pu = malla(geo('caja', .9, 1.55, .06), '#e8e9f0', 3.6, 2.3, 1.25, g); g.userData.puerta = pu;
      for (const [x, z] of [[5, 0], [-1.2, -2.4], [-1.2, 2.4]]) { malla(geo('cil', .08, .08, 1.3, 6), '#5a5f70', x, .65, z, g); malla(geo('cil', .32, .32, .25, 12), '#1b1b22', x, .3, z, g).rotation.x = Math.PI / 2; }
      const es = new THREE.Group(); for (let k = 0; k < 9; k++) malla(geo('caja', 1.1, .1, .36), '#d9dce4', 0, .2 + k * .2, 3.95 - k * .28, es); for (const sx of [-.58, .58]) { const b = malla(geo('caja', .06, .06, 2.75), '#ff6fa6', sx, 1.95, 2.83, es); b.rotation.x = .62; for (const [y, z] of [[.2, 3.95], [1.8, 1.71]]) malla(geo('caja', .05, .9, .05), '#ff6fa6', sx, y + .45, z, es); }
      es.position.set(3.6, 0, 0); g.add(es); g.userData.escalera = es; return g; }
    const pistaM = (largo) => { const g = new THREE.Group(); const p = new THREE.Mesh(geo('plano', largo, 10), mat('#4f535f')); p.rotation.x = -Math.PI / 2; p.position.y = .03; g.add(p); for (let k = 0; k < largo / 6; k++) malla(geo('caja', 3, .02, .3), '#ffffff', -largo / 2 + 3 + k * 6, .05, 0, g, false); for (const sz of [-1, 1]) malla(geo('caja', largo, .02, .2), '#ffd34d', 0, .05, sz * 4.7, g, false); return g; };
    // Aeropuerto del pueblo (se ve solo cuando toman el avión) y la pista de Tokio
    const AERO = [45, -47], aeroG = new THREE.Group(); S.add(aeroG); aeroG.visible = false;
    { const pi = pistaM(70); pi.position.set(AERO[0], 0, AERO[1]); aeroG.add(pi); const sue = new THREE.Mesh(geo('plano', 80, 26), mat('#e9eef2')); sue.rotation.x = -Math.PI / 2; sue.position.set(AERO[0], .015, AERO[1]); aeroG.add(sue);
      const te = new THREE.Group(); malla(geo('caja', 12, 4, 5), '#eef4fb', 0, 2, 0, te); malla(geo('caja', 11.6, 2.4, .1), mat('#9cc9ef', { op: .7 }), 0, 2.1, 2.52, te); malla(geo('caja', 12.6, .3, 5.6), '#ff6fa6', 0, 4.1, 0, te);
      const tT = texCanvas(512, 96, (c) => { c.fillStyle = '#ff6fa6'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#fff'; c.font = '900 52px sans-serif'; c.textAlign = 'center'; c.fillText('✈️ Aeropuerto', 256, 66); }); const tt = new THREE.Mesh(geo('plano', 6, 1.1), new THREE.MeshBasicMaterial({ map: tT })); tt.position.set(0, 4.9, 2.6); te.add(tt);
      te.position.set(AERO[0] - 22, 0, AERO[1] - 9); aeroG.add(te); }
    const avionCasa = avionModelo(); avionCasa.position.set(AERO[0] - 28, 0, AERO[1]); aeroG.add(avionCasa);
    const TKP = [TK[0], TK[1] + 25];   // la pista de Tokio, a la orilla de la ciudad
    { const pi = pistaM(56); pi.position.set(TKP[0], 0, TKP[1]); tokioG.add(pi); const sue = new THREE.Mesh(geo('plano', 60, 12), mat('#e9eef2')); sue.rotation.x = -Math.PI / 2; sue.position.set(TKP[0], .015, TKP[1]); tokioG.add(sue); }
    const avionTk = avionModelo(); avionTk.position.set(TKP[0] - 20, 0, TKP[1]); tokioG.add(avionTk);
    /* ---------- Más detalles de Tokio: templo, estanque con koi, puestos, ciudad con neón y pétalos ---------- */
    { const [tx, tz] = TK, G = tokioG, A = (o, x, z, r = 0) => { o.position.set(tx + x, 0, tz + z); o.rotation.y = r; G.add(o); return o; };
      // caminito de piedra desde la llegada hasta el templo
      for (let k = 0; k < 16; k++) { const pz = 17 - k * 2.1; const p = new THREE.Mesh(geo('caja', 2.6, .04, 1.7), mat(k % 2 ? '#d9d2c4' : '#cfc6b6')); p.position.set(tx + (pz > 8 ? 2 : 0), .03, tz + pz); G.add(p); }
      // pasto bajo los cerezos
      for (const [x, z, r] of [[8, 4, 2.4], [11, 8, 2], [-8, 5, 2.2], [-12, 9, 2.6], [5, 13, 2], [-5, 14, 2.2], [12, -2, 2], [-13, -3, 2.2], [2, -6, 2.4]]) { const c = new THREE.Mesh(geo('circ', r, 24), mat('#a8d08d')); c.rotation.x = -Math.PI / 2; c.position.set(tx + x, .025, tz + z); G.add(c); }
      // Kaminarimon: la puerta con el farol rojo gigante
      { const g = new THREE.Group(); for (const sx of [-1, 1]) { malla(geo('caja', .5, 4, .5), '#b3122e', sx * 2.6, 2, 0, g); malla(geo('caja', .7, .3, .7), '#1b1b22', sx * 2.6, .15, 0, g); }
        malla(geo('caja', 6.6, .4, 2.2), '#b3122e', 0, 4.1, 0, g); const t1 = malla(geo('cono', 4.6, 1.4, 4), '#2b2b33', 0, 5, 0, g); t1.rotation.y = Math.PI / 4; t1.scale.set(1, 1, .55);
        const fa = malla(geo('esf', .95, 20, 14), new THREE.MeshLambertMaterial({ color: 0xd7263d, emissive: 0x4a0a0a }), 0, 2.6, 0, g); fa.scale.set(1, 1.3, 1); for (const y of [1.45, 3.75]) malla(geo('cil', .7, .7, .14, 16), '#1b1b22', 0, y, 0, g);
        const tF = texCanvas(256, 256, (c) => { c.fillStyle = '#d7263d'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#1b1b22'; c.font = '900 120px serif'; c.textAlign = 'center'; c.fillText('雷門', 128, 170); });
        const lt = new THREE.Mesh(geo('plano', 1.1, 1.1), new THREE.MeshBasicMaterial({ map: tF })); lt.position.set(0, 2.6, .99); g.add(lt);
        A(g, 0, -1); for (const sx of [-1, 1]) bloquear(tx + sx * 2.6 - .3, tz - 1.3, tx + sx * 2.6 + .3, tz - .7, .1); }
      // el templo
      { const g = new THREE.Group(); malla(geo('caja', 12, .5, 7), '#d9d2c4', 0, .25, 0, g); for (let k = 0; k < 3; k++) malla(geo('caja', 4, .18, .5), '#cfc6b6', 0, .09 + k * .18, 3.7 + (2 - k) * .45, g);
        malla(geo('caja', 10, 3.2, 5), '#b3122e', 0, 2.1, 0, g); malla(geo('caja', 10.2, .3, 5.2), '#f0e6d2', 0, 3.8, 0, g);
        for (let k = 0; k < 6; k++) malla(geo('cil', .2, .2, 3.2, 10), '#8f0f24', -4.5 + k * 1.8, 2.1, 2.6, g);
        malla(geo('caja', 2.6, 2.2, .1), '#ffd34d', 0, 1.6, 2.55, g);
        for (const [y, w, d] of [[4.6, 13, 8], [6.4, 8, 5]]) { const t = malla(geo('cono', w * .72, 1.8, 4), '#2b2b33', 0, y, 0, g); t.rotation.y = Math.PI / 4; t.scale.set(1, 1, d / w); malla(geo('caja', w * .55, .9, d * .55), '#b3122e', 0, y - .4, 0, g); }
        malla(geo('caja', 8.5, .2, .2), '#ffd34d', 0, 7.35, 0, g);
        A(g, 0, -16.5); bloquear(tx - 6, tz - 20, tx + 6, tz - 13, .1); }
      // estanque con peces koi y puente rojo
      const koi = [];
      { const [px, pz] = [-12.5, 1]; const ag = new THREE.Mesh(geo('circ', 3.2, 32), new THREE.MeshPhongMaterial({ color: 0x5fb3d9, transparent: true, opacity: .85, shininess: 120 })); ag.rotation.x = -Math.PI / 2; ag.position.set(tx + px, .06, tz + pz); G.add(ag);
        for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2; const pi = malla(geo('esf', .35 + (k % 3) * .08, 8, 6), '#9a948c', tx + px + Math.cos(a) * 3.35, .1, tz + pz + Math.sin(a) * 3.35, G); pi.scale.set(1, .55, 1); }
        for (let k = 0; k < 5; k++) { const h = malla(geo('circ', .32, 14), '#3f9a4a', tx + px + Math.cos(k * 1.7) * 1.8, .07, tz + pz + Math.sin(k * 1.7) * 1.9, G); h.rotation.x = -Math.PI / 2; if (k % 2) malla(geo('esf', .08, 8, 6), '#ffb3cf', tx + px + Math.cos(k * 1.7) * 1.8, .14, tz + pz + Math.sin(k * 1.7) * 1.9, G); }
        for (let k = 0; k < 6; k++) { const f = new THREE.Group(); const c = malla(geo('esf', .16, 10, 8), k % 3 ? '#ff7b2e' : '#ffffff', 0, 0, 0, f); c.scale.set(.6, .45, 1.6); malla(geo('esf', .07, 8, 6), k % 2 ? '#ffffff' : '#ff7b2e', 0, .05, .08, f); const co = malla(geo('cono', .1, .18, 6), '#ff9a5a', 0, 0, -.3, f); co.rotation.x = -Math.PI / 2; f.position.y = .04; G.add(f); koi.push({ f, r: .8 + (k % 3) * .7, v: .4 + k * .07, o: k, c: [tx + px, tz + pz] }); }
        const pu = new THREE.Group(); for (let k = 0; k < 9; k++) { const u = k / 8, y = Math.sin(u * Math.PI) * .7; malla(geo('caja', 1.5, .1, .8), '#b3122e', 0, .3 + y, -3.6 + u * 7.2, pu); }
        for (const sx of [-.75, .75]) for (let k = 0; k < 7; k++) { const u = k / 6, y = Math.sin(u * Math.PI) * .7; malla(geo('cil', .04, .04, .7, 6), '#b3122e', sx, .65 + y, -3.3 + u * 6.6, pu); }
        A(pu, px, pz); bloquear(tx + px - 3.4, tz + pz - 3.4, tx + px - .9, tz + pz + 3.4, 0); bloquear(tx + px + .9, tz + pz - 3.4, tx + px + 3.4, tz + pz + 3.4, 0); }
      M.animar((t) => { if (!G.visible) return; for (const k of koi) { const a = t * k.v + k.o * 1.1; k.f.position.x = k.c[0] + Math.cos(a) * k.r; k.f.position.z = k.c[1] + Math.sin(a) * k.r; k.f.rotation.y = -a; } });
      // faroles de piedra a los lados del caminito
      const toro = () => { const g = new THREE.Group(); malla(geo('caja', .6, .2, .6), '#a9a39a', 0, .1, 0, g); malla(geo('cil', .12, .16, .9, 8), '#a9a39a', 0, .65, 0, g); malla(geo('caja', .55, .45, .55), '#b8b2a8', 0, 1.3, 0, g); malla(geo('caja', .35, .3, .58), new THREE.MeshBasicMaterial({ color: 0xffd98a }), 0, 1.3, 0, g); const t = malla(geo('cono', .55, .35, 4), '#9a948c', 0, 1.7, 0, g); t.rotation.y = Math.PI / 4; malla(geo('esf', .08, 8, 6), '#9a948c', 0, 1.9, 0, g); return g; };
      for (const [x, z] of [[-1.3, 9], [5.3, 9], [-1.6, 16], [5.6, 16], [-3.8, -4], [3.8, -4], [-3.8, -10], [3.8, -10]]) { A(toro(), x, z); bloquear(tx + x - .3, tz + z - .3, tx + x + .3, tz + z + .3, .05); }
      // guirnalda de faroles de papel sobre el caminito
      for (const z of [11, 14]) { const cu = malla(geo('cil', .02, .02, 6, 4), '#2b2b33', tx + 2, 3.2, tz + z, G); cu.rotation.z = Math.PI / 2; for (let k = 0; k < 6; k++) { const f = malla(geo('esf', .22, 10, 8), new THREE.MeshLambertMaterial({ color: k % 2 ? 0xffffff : 0xe0263d, emissive: k % 2 ? 0x555544 : 0x551010 }), tx + 2 - 2.5 + k, 2.85, tz + z, G); f.scale.set(1, 1.3, 1); } for (const sx of [-1, 1]) malla(geo('cil', .06, .06, 3.3, 6), '#2b2b33', tx + 2 + sx * 3, 1.65, tz + z, G); }
      // puesto de ramen con cortinitas
      { const g = new THREE.Group(); malla(geo('caja', 3.4, 1.1, 1.4), '#8a5a32', 0, .55, 0, g); malla(geo('caja', 3.6, .1, 1.6), '#6e4426', 0, 1.15, 0, g); for (const sx of [-1.6, 1.6]) malla(geo('caja', .12, 2.4, .12), '#6e4426', sx, 1.2, -.6, g);
        malla(geo('caja', 3.8, .14, 2), '#b3122e', 0, 2.45, -.1, g).rotation.x = .2; for (let k = 0; k < 5; k++) malla(geo('caja', .62, .6, .03), '#22264a', -1.3 + k * .65, 2.05, .45, g);
        const tR = texCanvas(256, 64, (c) => { c.fillStyle = '#22264a'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#fff'; c.font = '900 44px serif'; c.textAlign = 'center'; c.fillText('ラーメン', 128, 48); }); const r = new THREE.Mesh(geo('plano', 2.4, .6), new THREE.MeshBasicMaterial({ map: tR })); r.position.set(0, 2.05, .48); g.add(r);
        for (let k = 0; k < 3; k++) { const b = malla(geo('cil', .2, .14, .16, 12), '#ffffff', -1 + k, 1.28, .2, g); malla(geo('cil', .18, .18, .02, 12), '#f2c46d', -1 + k, 1.36, .2, g); }
        for (const x of [-1, 0, 1]) malla(geo('cil', .25, .25, .6, 10), '#b3122e', x, .3, 1.2, g);
        A(g, 14.5, 12.5, -Math.PI / 2 + .3); bloquear(tx + 13.6, tz + 10.6, tx + 15.4, tz + 14.4, .1); }
      // máquinas expendedoras
      for (const [k, c] of [[0, '#e0263d'], [1, '#3f6fd8'], [2, '#ffffff']]) { const g = new THREE.Group(); malla(geo('caja', 1, 1.9, .8), c, 0, .95, 0, g); malla(geo('caja', .8, .9, .05), mat('#cfe9ff', { op: .8 }), 0, 1.25, .41, g); for (let i = 0; i < 8; i++) malla(geo('cil', .06, .06, .18, 8), ['#ff5a1f', '#2fbf71', '#ffd34d', '#c98bff'][i % 4], -.27 + (i % 4) * .18, .95 + Math.floor(i / 4) * .4, .32, g); malla(geo('caja', .7, .12, .05), '#2b2b33', 0, .35, .41, g); A(g, 18.3, -1 + k * 1.1, -Math.PI / 2); }
      bloquear(tx + 17.8, tz - 1.6, tx + 18.8, tz + 2.8, .05);
      // sombrillas japonesas con banca
      for (const [x, z, c] of [[-15, 14, '#e0263d'], [-9.5, 15.5, '#ff6fa6']]) { const g = new THREE.Group(); malla(geo('caja', 2, .12, .7), '#b3122e', 0, .5, 0, g); for (const sx of [-.85, .85]) malla(geo('caja', .1, .5, .6), '#6e4426', sx, .25, 0, g); malla(geo('caja', 2.1, .04, .75), '#ffffff', 0, .58, 0, g);
        malla(geo('cil', .04, .04, 2.6, 6), '#6e4426', .9, 1.3, -.4, g); const s = malla(geo('cono', 1.4, .6, 16, 1, true), mat(c, { doble: true }), .9, 2.6, -.4, g); A(g, x, z, .3); bloquear(tx + x - 1.1, tz + z - .4, tx + x + 1.1, tz + z + .4, .05); }
      // la ciudad alrededor: edificios con ventanitas y letreros de neón
      const tV = texCanvas(128, 256, (c) => { c.fillStyle = '#3b4a6b'; c.fillRect(0, 0, 128, 256); for (let y = 8; y < 256; y += 18) for (let x = 8; x < 128; x += 20) { c.fillStyle = Math.random() < .55 ? '#ffe3a0' : '#24304a'; c.fillRect(x, y, 12, 10); } });
      const NEON = ['東京', 'カラオケ', 'すし', 'さくら', 'ラブ💕', 'ゲーム', 'カフェ'];
      for (let k = 0; k < 22; k++) { const a = -Math.PI * .15 + k / 21 * Math.PI * 1.3, r = 34 + (k % 3) * 6, x = Math.cos(a + Math.PI / 2) * r, z = -Math.sin(a + Math.PI / 2) * r * .9 - 6; if (z > 12) continue;
        const h = 10 + ((k * 7) % 5) * 5, w = 5 + (k % 3) * 1.5, e = new THREE.Mesh(geo('caja', w, h, w), [new THREE.MeshLambertMaterial({ map: tV }), new THREE.MeshLambertMaterial({ map: tV }), mat('#2b3550'), mat('#2b3550'), new THREE.MeshLambertMaterial({ map: tV }), new THREE.MeshLambertMaterial({ map: tV })]);
        e.position.set(tx + x, h / 2, tz + z); G.add(e);
        const tN = texCanvas(256, 96, (c) => { c.fillStyle = '#1b1430'; c.fillRect(0, 0, 256, 96); c.shadowColor = ['#ff4fa3', '#4fd1ff', '#ffd34d'][k % 3]; c.shadowBlur = 18; c.fillStyle = ['#ffb3d9', '#b3ecff', '#fff1a8'][k % 3]; c.font = '900 56px sans-serif'; c.textAlign = 'center'; c.fillText(NEON[k % NEON.length], 128, 66); });
        const n = new THREE.Mesh(geo('plano', w * .8, w * .3), new THREE.MeshBasicMaterial({ map: tN })); const ang = Math.atan2(-x, -z); n.position.set(tx + x + Math.sin(ang) * (w / 2 + .05), h * .7, tz + z + Math.cos(ang) * (w / 2 + .05)); n.rotation.y = ang; G.add(n); }
      // pétalos de cerezo que caen
      const petalos = []; const mp = new THREE.MeshBasicMaterial({ color: 0xffb3cf, side: THREE.DoubleSide });
      for (let k = 0; k < 90; k++) { const p = new THREE.Mesh(geo('plano', .12, .09), mp); p.userData = { x: (Math.random() - .5) * 36, z: (Math.random() - .5) * 36, y: Math.random() * 7, v: .4 + Math.random() * .5, s: Math.random() * 6 }; G.add(p); petalos.push(p); }
      M.animar((t, dt) => { if (!G.visible) return; for (const p of petalos) { const u = p.userData; u.y -= u.v * Math.min(dt, .05); if (u.y < 0) { u.y = 6 + Math.random() * 2; u.x = (Math.random() - .5) * 36; u.z = (Math.random() - .5) * 36; } p.position.set(tx + u.x + Math.sin(t * .8 + u.s) * .6, u.y, tz + u.z + Math.cos(t * .6 + u.s) * .4); p.rotation.set(t * 1.3 + u.s, t + u.s, 0); } });
    }
    // No se puede entrar ni salir caminando de Tokio (solo en avión)
    M.animar(() => { const v = enTokio() || !!(escena && escena.tipo === 'vuelo' && escena.verTk); tokioG.visible = v; aeroG.visible = !!(escena && escena.tipo === 'vuelo' && escena.verAero); salonG.visible = !!(escena && escena.tipo === 'baile'); });
    // Los cuadros de la casa muestran las fotos de Tokio cuando ya se las tomaron
    function pintarCuadros() { const f = st()._fotosTk || {}, l = SPOTS.map(s => s.k).filter(k => f[k]); CUADROS.forEach((g, i) => ponerRetrato(g, l.length ? l[i % l.length] : 'pareja', '')); }

    const salonG = new THREE.Group(); S.add(salonG); salonG.visible = false;
    /* ---------- El salón de fiestas: pista de baile, mesas con velas y un reflector ---------- */
    { const [sx, sz] = SALON;
      const tP = texCanvas(256, 256, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#2b2b33' : '#f4f1ea'; c.fillRect(i * 32, j * 32, 32, 32); } });
      const pista = new THREE.Mesh(geo('plano', 8, 8), new THREE.MeshLambertMaterial({ map: tP })); pista.rotation.x = -Math.PI / 2; pista.position.set(sx, .03, sz); salonG.add(pista);
      const piso = new THREE.Mesh(geo('plano', 24, 20), new THREE.MeshLambertMaterial({ map: tMadera('#6e4426', '#5e3a20', [6, 5]) })); piso.rotation.x = -Math.PI / 2; piso.position.set(sx, .02, sz); salonG.add(piso);
      for (const [x, z, w, d] of [[0, -10, 24, .3], [0, 10, 24, .3], [-12, 0, .3, 20], [12, 0, .3, 20]]) malla(geo('caja', w, 4.5, d), '#3b2a3a', sx + x, 2.25, sz + z, salonG);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, x = sx + Math.cos(a) * 7.5, z = sz + Math.sin(a) * 6.5, m = new THREE.Group(); malla(geo('cil', .9, .9, .06, 20), '#ffffff', 0, .8, 0, m); malla(geo('cil', .9, .8, .78, 20, 1, true), mat('#ffffff', { doble: true }), 0, .4, 0, m);
        malla(geo('cil', .05, .05, .3, 8), '#fff4d6', 0, .98, 0, m); malla(geo('cono', .035, .08, 6), new THREE.MeshBasicMaterial({ color: 0xffc14d }), 0, 1.18, 0, m); for (let i = 0; i < 5; i++) malla(geo('esf', .08, 6, 5), i % 2 ? '#ffffff' : '#ffb3c7', Math.cos(i) * .25, .9, Math.sin(i) * .25, m); m.position.set(x, 0, z); salonG.add(m); }
      const tR = texCanvas(1024, 256, (c) => { c.clearRect(0, 0, 1024, 256); c.textAlign = 'center'; c.fillStyle = '#fff6dd'; c.shadowColor = '#ff8fb8'; c.shadowBlur = 30; c.font = 'italic 600 120px "Brush Script MT", "Segoe Script", cursive'; c.fillText('Recién casados 💕', 512, 160); });
      const rc = new THREE.Mesh(geo('plano', 6, 1.5), new THREE.MeshBasicMaterial({ map: tR, transparent: true })); rc.position.set(sx, 3, sz - 9.8); salonG.add(rc); }
    const reflector = new THREE.SpotLight(0xfff1d6, 0, 18, .32, .45, 1); reflector.position.set(SALON[0], 9, SALON[1]); reflector.target.position.set(SALON[0], 0, SALON[1]); S.add(reflector); S.add(reflector.target);
    const conoLuz = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); conoLuz.position.set(SALON[0], 4.5, SALON[1]); conoLuz.visible = false; S.add(conoLuz);
    // El carruaje blanco con dos caballos
    const carruaje = new THREE.Group(); carruaje.visible = false; S.add(carruaje);
    { const C = carruaje, B = '#ffffff', O = '#e8c35a';
      malla(geo('caja', 2.2, .7, 1.6), B, 0, .95, 0, C); malla(geo('caja', 2.3, .1, 1.7), O, 0, 1.32, 0, C); const tr = malla(geo('caja', .3, 1.2, 1.6), B, -1.05, 1.5, 0, C);
      for (const [x, z] of [[-.8, -.9], [-.8, .9], [.8, -.9], [.8, .9]]) { const w = new THREE.Group(); malla(geo('toro', .45, .05, 8, 20), O, 0, 0, 0, w); for (let k = 0; k < 6; k++) { const r = malla(geo('caja', .04, .85, .04), O, 0, 0, 0, w); r.rotation.z = k * Math.PI / 6; } w.position.set(x, .5, z); C.add(w); (C.userData.ruedas = C.userData.ruedas || []).push(w); }
      for (let k = 0; k < 8; k++) malla(geo('esf', .12, 8, 6), k % 2 ? '#ffb3c7' : '#ffffff', -1.05, 2.15, -.7 + k * .2, C);
      malla(geo('caja', .06, .06, 1.6), O, 1.6, .9, -.35, C); malla(geo('caja', .06, .06, 1.6), O, 1.6, .9, .35, C);
      // Caballos blancos de verdad: cuello y cabeza de caballo, crin, cola, herraduras, mantilla rosa y penacho (sin cuerno)
      const caballo = (z) => { const h = new THREE.Group(), PI = '#fbfaf6', SOM = '#e9e4da', CR = '#f1e2b8';
        const cu = malla(geo('esf', .5, 18, 12), PI, 0, 1.25, 0, h); cu.scale.set(1.55, .72, .62);
        const pe = malla(geo('esf', .36, 14, 10), PI, .55, 1.32, 0, h); pe.scale.set(1, 1, .9);
        const anca = malla(geo('esf', .36, 14, 10), PI, -.55, 1.3, 0, h); anca.scale.set(1, .95, .95);
        const cuello = malla(geo('cil', .17, .27, .85, 12), PI, .86, 1.72, 0, h); cuello.rotation.z = -.62;
        const cab = new THREE.Group(); cab.position.set(1.12, 2.05, 0); cab.rotation.z = -2.45; h.add(cab);
        const cr = malla(geo('cil', .13, .18, .5, 12), PI, 0, .15, 0, cab); const hoc = malla(geo('esf', .14, 12, 8), SOM, 0, .42, 0, cab); hoc.scale.set(1, .8, 1.05);
        malla(geo('esf', .19, 12, 8), PI, 0, -.08, 0, cab);
        for (const zz of [-.1, .1]) { malla(geo('cono', .05, .18, 6), PI, -.08, -.26, zz, cab).rotation.z = 2.6; malla(geo('esf', .035, 6, 4), '#2b2b33', -.1, .02, zz * 1.5, cab); }
        malla(geo('toro', .15, .02, 6, 16), '#e8c35a', 0, .25, 0, cab).rotation.x = Math.PI / 2;
        for (let k = 0; k < 3; k++) { const pen = malla(geo('esf', .07 - k * .012, 8, 6), '#ffb3c7', -.12 - k * .06, -.3 - k * .05, 0, cab); pen.scale.set(1.3, .8, .8); } malla(geo('esf', .06, 8, 6), '#e8c35a', -.03, -.24, 0, cab);
        for (let k = 0; k < 6; k++) { const m = malla(geo('esf', .09, 8, 6), CR, .62 + k * .1, 1.72 + k * .1, 0, h); m.scale.set(1, 1.3, .6); }
        const cola = new THREE.Group(); cola.position.set(-.95, 1.42, 0); h.add(cola); for (let k = 0; k < 3; k++) { const c = malla(geo('cono', .1 - k * .015, .75, 8), CR, -.05, -.32, (k - 1) * .06, cola); c.rotation.z = -2.75 + k * .1; }
        const man = malla(geo('caja', .9, .06, .8), '#ffb3c7', -.05, 1.6, 0, h); malla(geo('caja', .92, .05, .82), '#e8c35a', -.05, 1.56, 0, h); man.rotation.z = .02;
        const legs = []; for (const [x, zz] of [[-.55, -.17], [-.55, .17], [.52, -.17], [.52, .17]]) { const l = grupo(h, x, 1.05, zz);
          malla(geo('cil', .1, .07, .55, 10), PI, 0, -.28, 0, l); malla(geo('cil', .065, .06, .45, 8), PI, 0, -.72, 0, l); malla(geo('cil', .085, .08, .1, 10), '#e8c35a', 0, -.98, 0, l); legs.push(l); }
        h.userData.legs = legs; h.userData.cola = cola; h.position.set(2.6, 0, z); C.add(h); return h; };
      const hs = [caballo(-.45), caballo(.45)];
      C.userData.anim = (t) => { for (const w of C.userData.ruedas) w.rotation.z = -t * 4; hs.forEach((h, i) => { h.userData.legs.forEach((l, k) => { l.rotation.z = Math.sin(t * 9 + (k % 2 ? Math.PI : 0) + (k > 1 ? Math.PI / 2 : 0) + i) * .38; }); h.userData.cola.rotation.x = Math.sin(t * 3 + i) * .25; h.position.y = Math.abs(Math.sin(t * 9 + i)) * .04; }); }; }
    // La marcha nupcial cuando la novia entra al altar (sonido de órgano)
    function marchaNupcial() {
      try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const G = 392, C5 = 523.25, D5 = 587.33, B4 = 493.88, F5 = 698.46, E5 = 659.25;
        const notas = [[G, 1], [C5, .75], [C5, .25], [C5, 2], [G, 1], [D5, .75], [B4, .25], [C5, 2], [G, 1], [C5, .75], [F5, .25], [F5, 1], [E5, .75], [D5, .25], [C5, 1], [B4, .75], [C5, .25], [D5, 2.5]];
        let t0 = ac.currentTime + .15; const pulso = .5;
        for (const [f, d] of notas) { for (const [m, vol] of [[1, .13], [2, .05], [.5, .07]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = m === 1 ? 'triangle' : 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .04); g.gain.setValueAtTime(vol, t0 + d * pulso * .85); g.gain.exponentialRampToValueAtTime(.0001, t0 + d * pulso + .12); o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d * pulso + .15); } t0 += d * pulso; }
        setTimeout(() => ac.close(), (t0 - ac.currentTime + 1) * 1000); } catch (e) { }
    }
    function fundidoTexto(icono, txt, enMedio) {
      const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:98;background:#12102a;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 28px var(--font,sans-serif);color:#fff;opacity:0;transition:opacity .6s';
      ov.innerHTML = `<div style="font-size:64px;margin-bottom:8px">${icono}</div><div>${txt}</div>`; document.body.appendChild(ov); requestAnimationFrame(() => ov.style.opacity = '1');
      setTimeout(() => enMedio && enMedio(), 900); setTimeout(() => { ov.style.opacity = '0'; setTimeout(() => ov.remove(), 700); }, 2600);
    }
    let cancion = null;
    function musicaBaile(on) { try { if (cancion) { cancion.pause(); cancion = null; } if (on) { cancion = new Audio('musica/standbyme.mp3'); cancion.volume = .9; cancion.play().catch(() => { }); } } catch (e) { } }

    // Lo que dicen en las escenas sale como subtítulos (abajo de la pantalla, para que no se tape)
    let subT = null;
    function subtitulo(quien, txt, ms = 2600) {
      let d = document.getElementById('subtitulos');
      if (!d) { d = document.createElement('div'); d.id = 'subtitulos'; d.style.cssText = 'position:fixed;left:50%;bottom:16%;transform:translateX(-50%);max-width:84vw;background:rgba(20,16,36,.78);color:#fff;font:800 17px var(--font,sans-serif);padding:9px 18px;border-radius:16px;text-align:center;z-index:95;pointer-events:none;transition:opacity .3s;box-shadow:0 4px 14px rgba(0,0,0,.25)'; document.body.appendChild(d); }
      d.innerHTML = `<span style="color:#ffb3d1">${quien}:</span> ${txt}`; d.style.opacity = '1'; clearTimeout(subT); subT = setTimeout(() => { d.style.opacity = '0'; }, ms);
    }
    /* ---------- Las escenas: pedida, boda y fotos (se ven igual en los dos celulares) ---------- */
    let escena = null;
    const parejaAv = () => { const L = M.PERFIL === 'lalito' ? yo : el, B = M.PERFIL === 'lalito' ? el : yo; return [L, B]; };
    const pone = (av, x, z, r) => { av.raiz.position.set(x, 0, z); av.raiz.rotation.y = r; av.mirar = r; av.destino = null; };
    function anillo() { const g = new THREE.Group(); malla(geo('caja', .16, .1, .16), '#b3122e', 0, 0, 0, g); const tapa = grupo(g, 0, .05, -.08); malla(geo('caja', .16, .05, .16), '#b3122e', 0, .02, .08, tapa); const a = malla(geo('toro', .04, .012, 6, 14), mat('#ffd34d', { brillo: 120 }), 0, .08, 0, g); malla(geo('esf', .025, 8, 6), mat('#e6f6ff', { brillo: 160 }), 0, .125, 0, g); g.userData.tapa = tapa; return g; }
    function iniciarEscena(tipo, remoto, k) {
      if (escena) return; const [L, B] = parejaAv();
      if (!remoto) M.presencia({ vida: { acc: 'escenaV', tipo, k } });
      manosLibres(); parar(yo); if (corriendo) ponerCorrer(false); ocupado = 'escena';
      escena = { tipo, t0: M.reloj, L, B, k, elVis: el.raiz.visible, elPadre: el.raiz.parent, remoto: !!remoto, hecho: {} }; if (el.raiz.parent !== S) S.add(el.raiz); el.raiz.visible = true; if (el.lab) el.lab.visible = false;
      if (tipo === 'pedida') { pone(L, PED[0] + .1, PED[1] + .75, Math.PI); pone(B, PED[0] + .1, PED[1] - .75, 0); escena.caja = anillo(); escena.caja.position.set(0, -.55, .12); escena.caja.rotation.set(Math.PI * .75, 0, 0); L.p.brazoD.add(escena.caja); foco = [PED[0], 1.1, PED[1]]; M.cam.dist = 6; M.cam.yaw = Math.PI / 2; M.cam.pitch = .25; }
      if (tipo === 'boda') { marchaNupcial(); const z1 = IZ - IGL.d / 2; pone(L, IGL.x - .65, z1 + 4.6, 0); pone(B, IGL.x + .2, z1 + IGL.d - 3, Math.PI); foco = [IGL.x, 1.5, z1 + 6]; M.cam.dist = 9; M.cam.yaw = 0; M.cam.pitch = .3; M.sonar('campana'); }
      if (tipo === 'baile' || tipo === 'baileCasa') { const c = tipo === 'baile' ? [SALON[0], SALON[1]] : [yo.raiz.position.x, yo.raiz.position.z]; escena.c = c; pone(L, c[0], c[1] + .3, Math.PI); pone(B, c[0], c[1] - .3, 0); foco = [c[0], 1.3, c[1]]; M.cam.dist = tipo === 'baile' ? 5 : 4.2; M.cam.pitch = .25; musicaBaile(true); M.aviso(tipo === 'baile' ? '💃 Su primer baile como esposos… 🎶 Stand By Me' : '💃 Bailando nuestra canción 🎶', 4000);
        if (tipo === 'baile') { ropaBoda = true; vestidoBoda = true; vestir('brittani'); vestir('lalito'); reflector.intensity = 7; conoLuz.visible = true; } }
      if (tipo === 'carruaje') { carruaje.visible = true; escena.k = k; if (k === 'salon') { escena.p0 = [IGL.x - 3, CALLE_Z]; escena.dir = [-1, 0]; } else { escena.p0 = [CAMINO_X, CALLE_Z - 2]; escena.dir = [0, -1]; } M.cam.dist = k === 'salon' ? 11 : 8; M.cam.pitch = k === 'salon' ? .28 : .5; M.cam.yaw = k === 'salon' ? 1.1 : 0; }
      if (tipo === 'dormir') { foco = [CAMA_P[0] - .2, 1.1, CAMA_P[1]]; M.cam.dist = 4.2; M.cam.yaw = Math.PI / 2; M.cam.pitch = .62; }
      if (tipo === 'vuelo') { escena.dest = k; escena.dep = k === 'tokio' ? avionCasa : avionTk; escena.arr = k === 'tokio' ? avionTk : avionCasa; escena.verAero = k === 'tokio'; escena.verTk = k !== 'tokio'; escena.fase = 'sube';
        const P = escena.dep.position; foco = [P.x + 1, 2, P.z]; M.cam.dist = 15; M.cam.yaw = .5; M.cam.pitch = .22; M.aviso(k === 'tokio' ? '✈️ ¡Rumbo a Tokio! Suban al avión 💞' : '✈️ De regreso a casa…', 3000); }
      if (tipo === 'foto') { const sp = SPOTS.find(s => s.k === k); pone(L, sp.x - Math.cos(sp.r) * .62, sp.z + Math.sin(sp.r) * .62, sp.r); pone(B, sp.x + Math.cos(sp.r) * .62, sp.z - Math.sin(sp.r) * .62, sp.r); foco = [sp.x, 1.6, sp.z]; M.cam.dist = 5; M.cam.yaw = sp.r; M.cam.pitch = .15; }
    }
    function cadena(tipo, k) { if (escena && escena.tipo === tipo) return; iniciarEscena(tipo, true, k); if (escena && escena.tipo === tipo) M.presencia({ vida: { acc: 'escenaV', tipo, k, c: 1 } }); }
    function terminarEscena() {
      const e = escena; if (!e) return; escena = null; foco = null; if (ocupado === 'escena') ocupado = null;
      for (const av of [e.L, e.B]) { av.base = null; av.p.g.position.y = 0; av.p.cuerpo.rotation.set(0, 0, 0); if (av.p.cabeza) av.p.cabeza.rotation.set(0, 0, 0); }
      if (e.caja) e.caja.parent && e.caja.parent.remove(e.caja);
      if (e.elPadre !== S) { if (e.elPadre) e.elPadre.add(el.raiz); else S.remove(el.raiz); } if (!e.elVis) el.raiz.visible = false; if (el.lab) el.lab.visible = true;
      if (e.tipo === 'pedida') { if (!e.remoto) pasoPro(1); M.aviso('💍 ¡Se comprometieron! Mañana es su boda en la iglesia del pueblo 💒', 4500); }
      if (e.tipo === 'boda') { ropaBoda = true; if (!e.remoto) pasoPro(2); for (const r of FAM) r.userData.p.brazoI.rotation.set(0, 0, 0); M.aviso('💒 ¡Recién casados! El carruaje los espera 🐴💕', 3000); if (!e.salto) setTimeout(() => cadena('carruaje', 'salon'), 400); }
      if (e.tipo === 'baile' || e.tipo === 'baileCasa') { musicaBaile(false);  reflector.intensity = 0; conoLuz.visible = false; for (const av of [e.L, e.B]) { av.p.brazoI.rotation.set(0, 0, 0); av.p.brazoD.rotation.set(0, 0, 0); }
        if (e.tipo === 'baile' && !e.salto) fundidoTexto('🌙', 'Ya son las 2 de la madrugada… el carruaje los lleva a casa 💞', () => { saltarHora(2); cadena('carruaje', 'casa'); }); }
      if (e.tipo === 'carruaje') { carruaje.visible = false; for (const av of [e.L, e.B]) { av.raiz.position.y = 0; av.base = null; av.p.g.position.y = 0; } }
      if (e.tipo === 'dormir') { saltarHora(8); ropaBoda = false; vestidoBoda = null; pone(yo, CAMA_P[0] + 3.1, CAMA_P[1] + (M.PERFIL === 'lalito' ? -.7 : .7), -Math.PI / 2); for (const av of [e.L, e.B]) { av.raiz.rotation.order = 'XYZ'; av.raiz.rotation.set(0, -Math.PI / 2, 0); av.raiz.position.y = 0; } M.aviso('☀️ ¡Buenos días, esposos! Hoy se van de luna de miel a Tokio ✈️', 4500); }
      if (e.tipo === 'vuelo') { for (const av of [e.L, e.B]) { av.raiz.visible = true; av.raiz.position.y = 0; } e.dep.userData.escalera.visible = true; e.dep.position.set(e.dep.userData.p0.x, 0, e.dep.userData.p0.z); e.dep.rotation.set(0, 0, 0);
        if (e.dest === 'tokio') { pone(yo, TK[0] + (M.PERFIL === 'lalito' ? 3.4 : 4.6), TK[1] + 13, Math.PI); M.aviso('🗼 ¡Bienvenidos a Tokio! Busquen los 📸 para tomarse sus fotos de luna de miel', 4500); }
        else { pone(yo, M.PERFIL === 'lalito' ? 0 : 1.2, 16.5, Math.PI); if (pro().p >= 2 && pro().p < 4) pasoPro(4); M.aviso(pro().p >= 2 ? '🏡 ¡De regreso en casa! Ahora sí: vayan al refugio a adoptar a su perrito 🐶' : '🏡 ¡De regreso en casa!', 4500); } M.sonar('campana'); }
      if (e.tipo === 'foto') { if (!e.remoto) { const f = Object.assign({}, st()._fotosTk || {}, { [e.k]: 1 }); delete f.t; delete f.por; datos.poner('_fotosTk', f); if (SPOTS.every(s => f[s.k]) && pro().p === 2) pasoPro(3); } M.aviso(`📸 ¡Foto guardada! Ya está en los cuadros de la casa 🖼️`, 3200); }
    }
    const beso = (L, B, u) => {   // se abrazan, se acercan y se besan
      const [cx, cz] = [(L.raiz.position.x + B.raiz.position.x) / 2, (L.raiz.position.z + B.raiz.position.z) / 2], ang = Math.atan2(B.raiz.position.x - L.raiz.position.x, B.raiz.position.z - L.raiz.position.z), d = 1.4 - .16 * u;
      pone(L, cx - Math.sin(ang) * d / 2, cz - Math.cos(ang) * d / 2, ang); pone(B, cx + Math.sin(ang) * d / 2, cz + Math.cos(ang) * d / 2, ang + Math.PI);
      for (const [av, s] of [[L, 1], [B, -1]]) { av.p.brazoD.rotation.set(-1.45 * u, 0, -.25 * u); av.p.brazoI.rotation.set(-1.45 * u, 0, .25 * u); av.p.cuerpo.rotation.set(.07 * u, 0, 0); if (av.p.cabeza) av.p.cabeza.rotation.set(.12 * u, 0, s * .22 * u); }
      B.p.g.position.y = .04 * u; };
    const una = (e, id, f) => { if (!e.hecho[id]) { e.hecho[id] = 1; f(); } };
    /* ================= JUGAR CON TU PAREJA: besitos, abrazos, cargarla y llevarla a acostar ================= */
    let pareja = null;          // animación de los dos: { a: 'beso'|'abrazo', t0 }
    let cargando = false;       // yo la/lo cargo
    let cargadaPor = false;     // a mí me cargan
    const ellaEs = () => otroPerfil() === 'brittani', la = () => ellaEs() ? 'la' : 'lo';
    const cercaPareja = () => M.enLinea() && M.otro && M.otro.escena === 'vida' && el.raiz.visible && !el.enViaje && !manejando && !copi && Math.abs(el.raiz.position.y - yo.raiz.position.y) < .5 && Math.hypot(el.raiz.position.x - yo.raiz.position.x, el.raiz.position.z - yo.raiz.position.z) < 2.4;
    const LyB = () => M.PERFIL === 'lalito' ? { L: yo, B: el } : { L: el, B: yo };
    function mimo(a, remoto) {
      if (pareja) return; if (!remoto) { parar(yo); M.presencia({ vida: { acc: 'pareja', a } }); }
      pareja = { a, t0: performance.now() }; const { L, B } = LyB(); const mid = V3((L.raiz.position.x + B.raiz.position.x) / 2, 2.3, (L.raiz.position.z + B.raiz.position.z) / 2);
      M.sonar(a === 'beso' ? 'listo' : 'pop'); setTimeout(() => M.particulas(a === 'beso' ? '💋' : '🤗', mid, 4, .35), 700); setTimeout(() => M.particulas('💕', mid, 10, .5), 1300);
      if (!remoto) { const frases = a === 'beso' ? ['😘 Muak', '💋 Un besito', '😚 Te amo'] : ['🤗 Abracito', '💞 Un abrazo apapachador']; M.aviso(frases[Math.floor(Math.random() * frases.length)], 1800); }
    }
    function cargarPareja(remoto) {
      if (!remoto) { if (!cercaPareja()) return; parar(yo); M.presencia({ vida: { acc: 'pareja', a: 'cargar' } }); cargando = true; M.accion(yo, 'recoge', .6); M.sonar('pop'); M.particulas('💞', yo.raiz.position.clone().setY(2), 6, .4); M.aviso(`💞 ¡Ya ${la()} cargas! Camina para llevar${la()} a donde quieras`, 3000); }
      else { cargadaPor = true; parar(yo); ocupado = 'cargada'; M.aviso(`💞 ¡${M.NOMBRES[otroPerfil()]} te está cargando!`, 2600); }
    }
    function bajarPareja(remoto) {
      if (!remoto) M.presencia({ vida: { acc: 'pareja', a: 'bajar' } });
      yo.carga = el.carga = false;
      if (cargando) { cargando = false; const r = yo.raiz.rotation.y; el.raiz.rotation.order = 'XYZ'; el.raiz.rotation.set(0, r + Math.PI, 0); el.raiz.position.set(yo.raiz.position.x + Math.sin(r) * .9, yo.raiz.position.y, yo.raiz.position.z + Math.cos(r) * .9); el.p.g.position.y = 0; }
      if (cargadaPor) { cargadaPor = false; if (ocupado === 'cargada') ocupado = null; const r = el.raiz.rotation.y; yo.raiz.rotation.order = 'XYZ'; yo.raiz.rotation.set(0, r + Math.PI, 0); yo.raiz.position.set(el.raiz.position.x + Math.sin(r) * .9, el.raiz.position.y, el.raiz.position.z + Math.cos(r) * .9); yo.p.g.position.y = 0; yo.base = null; }
    }
    // Llevarla a acostar: se oscurece y aparecen en el cuarto; ella queda acostadita en la cama
    function llevarAcostar(remoto) {
      if (!remoto) M.presencia({ vida: { acc: 'pareja', a: 'acostar' } });
      fundido.style.opacity = 1;
      setTimeout(() => {
        yo.carga = el.carga = false;
        if (cargando) { cargando = false; parar(yo); yo.raiz.rotation.order = 'XYZ'; yo.raiz.rotation.set(0, -Math.PI / 2, 0); yo.raiz.position.set(CAMA_P[0] + 2.2, 0, CAMA_P[1] + (M.PERFIL === 'lalito' ? -.7 : .7)); M.cam.target.set(CAMA_P[0] + 1, 1.5, CAMA_P[1]); }
        if (cargadaPor) { cargadaPor = false; if (ocupado === 'cargada') ocupado = null; yo.base = null; yo.p.g.position.y = 0;
          sentado = { x: CAMA_P[0] + 1.1, z: CAMA_P[1], ry: Math.PI / 2, cama: true }; ocupado = 'sentado'; const lz = M.PERFIL === 'lalito' ? -.72 : .72;
          yo.raiz.rotation.order = 'YXZ'; yo.raiz.rotation.set(-Math.PI / 2, Math.PI / 2, 0); yo.raiz.position.set(CAMA_P[0] + .4, 1.05, CAMA_P[1] + lz); M.cam.target.set(CAMA_P[0] + 1, 1.5, CAMA_P[1]); }
        setTimeout(() => { fundido.style.opacity = 0; M.particulas('💤', V3(CAMA_P[0] - .4, 2.2, CAMA_P[1]), 4, .4); if (!remoto) M.aviso(`🛏️ Ya ${la()} acostaste 💤 Si quieres, acuéstate a su lado`, 3500); else M.aviso('🛏️ Te llevó a la camita 💤', 3000); }, 450);
      }, 400);
    }
    // Al acostarse se quitan el gorrito y al levantarse se lo vuelven a poner
    M.animar(() => { for (const av of [yo, el]) { if (!av.p) continue; const g = av.p.gorro; if (g) { const acostado = av.raiz.rotation.x < -1.2 && av.base !== 'cargada' && !(av === yo && cargadaPor) && !(av === el && cargando); if (g.visible === acostado) g.visible = !acostado; }
      if (av.p.casco && av.p.cabeza) { const pelo = !(g && g.visible) && av.raiz.rotation.x < -1.2; if (pelo && !av.p.peloSin) { const m = malla(geo('esf', .53, 26, 16, 0, Math.PI * 2, 0, Math.PI * .5), '#1b1820', 0, .47, 0, av.p.cabeza); m.rotation.x = -.45; av.p.peloSin = m; } if (av.p.peloSin && av.p.peloSin.visible !== pelo) av.p.peloSin.visible = pelo; } } });   // sin gorro se le ve su pelito
    // Poses (se registran al final para que ganen a las animaciones normales)
    setTimeout(() => M.animar(() => {
      // Cargar estilo princesa: quien carga lleva los brazos al frente; la otra persona va acostadita en sus brazos
      const carga = cargando ? { C: yo, P: el } : cargadaPor ? { C: el, P: yo } : null;
      if (carga) { const { C, P } = carga, r = C.raiz.rotation.y, f = V3(Math.sin(r), 0, Math.cos(r)), izq = V3(Math.cos(r), 0, -Math.sin(r));
        C.p.brazoD.rotation.set(-1.25, 0, -.35); C.p.brazoI.rotation.set(-1.25, 0, .35);
        C.carga = true; const cy = C.raiz.position.y + 1.02, centro = C.raiz.position.clone().addScaledVector(f, .55);
        P.destino = null; P.raiz.rotation.order = 'YXZ'; P.raiz.rotation.set(-Math.PI / 2 + .25, r + Math.PI / 2, 0);
        P.raiz.position.set(centro.x + izq.x * .95, cy, centro.z + izq.z * .95); P.p.g.position.y = 0; P.base = 'cargada';
        P.p.piernaI.rotation.set(-1.1, 0, .05); P.p.piernaD.rotation.set(-1.25, 0, -.05); P.p.brazoD.rotation.set(-2.6, 0, -.4); P.p.brazoI.rotation.set(-.4, 0, .5); if (P.p.cabeza) P.p.cabeza.rotation.set(-.35, 0, -.25);
        if (Math.random() < .015) M.particulas('💕', centro.clone().setY(cy + .9), 1, .3); }
      // Besito y abrazo
      if (pareja) { const u0 = (performance.now() - pareja.t0) / 1000, dur = pareja.a === 'beso' ? 3.2 : 3.6; if (u0 > dur) { pareja = null; for (const av of [yo, el]) { av.p.cuerpo.rotation.set(0, 0, 0); if (av.p.cabeza) av.p.cabeza.rotation.set(0, 0, 0); av.p.g.position.y = 0; } return; }
        const u = Math.min(1, u0 / .6) * Math.min(1, (dur - u0) / .5), { L, B } = LyB(); yo.destino = null;
        if (pareja.a === 'beso') beso(L, B, u);
        else { beso(L, B, u * .7); for (const av of [L, B]) { av.p.brazoD.rotation.set(-1.5 * u, 0, -.9 * u); av.p.brazoI.rotation.set(-1.5 * u, 0, .9 * u); } L.p.cuerpo.rotation.z = Math.sin(u0 * 4) * .08 * u; B.p.cuerpo.rotation.z = -Math.sin(u0 * 4) * .08 * u; } }
    }), 0);

    M.animar(() => {
      const e = escena; if (!e) return; const t = M.reloj - e.t0, { L, B } = e; yo.destino = null; if (el.raiz.parent !== S) S.add(el.raiz); el.raiz.visible = true; if (el.lab) el.lab.visible = false;
      if (e.tipo === 'pedida') {
        if (t < 1.2) { L.base = null; B.base = null; }
        else if (t < 6) { const k = Math.min(1, (t - 1.2) / .6); L.p.g.position.y = -.33 * k; L.p.piernaI.rotation.set(-1.5 * k, 0, 0); L.p.piernaD.rotation.set(.5 * k, 0, 0); L.p.brazoD.rotation.set(-1.35 * k, 0, -.1); e.caja.userData.tapa.rotation.x = -1.6 * Math.min(1, Math.max(0, (t - 2) / .5));
          if (t > 3.6) { B.p.brazoI.rotation.set(-2.5, 0, .55); B.p.brazoD.rotation.set(-2.5, 0, -.55); }
          una(e, 'p', () => subtitulo(M.NOMBRES.lalito, '¿Te quieres casar conmigo? 💍', 2600)); if (t > 3.8) una(e, 's', () => { subtitulo(M.NOMBRES.brittani, '¡¡Sí!! 😭💞', 2200); M.sonar('campana'); M.particulas('💖', B.raiz.position.clone().setY(2.4), 10, .5); }); }
        else if (t < 9) {   // le pone el anillo de compromiso
          B.p.brazoI.rotation.set(-1.3, 0, .1); B.p.brazoD.rotation.set(-.3, 0, -.2);
          una(e, 'a', () => { subtitulo(M.NOMBRES.lalito, 'Este es tu anillo de compromiso 💍', 2600); const r = new THREE.Group(); malla(geo('toro', .05, .014, 8, 16), mat('#ffd34d', { brillo: 140 }), 0, 0, 0, r); malla(geo('esf', .03, 8, 6), mat('#e6f6ff', { brillo: 160 }), 0, .05, 0, r); S.add(r); e.anillo = r; e.caja.children[2] && (e.caja.children[2].visible = false); e.caja.children[3] && (e.caja.children[3].visible = false); });
          const u = Math.min(1, Math.max(0, (t - 6.3) / 1.4)), a0 = new THREE.Vector3(), a1 = new THREE.Vector3(); e.caja.getWorldPosition(a0); B.p.brazoI.localToWorld(a1.set(0, -.47, .07));
          if (e.anillo && e.anillo.parent === S) { e.anillo.position.lerpVectors(a0, a1, u).add(V3(0, Math.sin(u * Math.PI) * .35, 0)); e.anillo.rotation.y = t * 6; }
          if (u >= 1) una(e, 'b', () => { S.remove(e.anillo); e.anillo.position.set(0, -.47, .07); e.anillo.rotation.set(Math.PI / 2, 0, 0); e.anillo.scale.setScalar(.8); B.p.brazoI.add(e.anillo); M.sonar('listo'); M.particulas('✨', a1, 10, .3); subtitulo(M.NOMBRES.brittani, '¡Está hermoso! 💍💖', 2000); });
          if (t > 8.3) { const k = Math.min(1, (t - 8.3) / .6); L.p.g.position.y = -.33 * (1 - k); L.p.piernaI.rotation.set(-1.5 * (1 - k), 0, 0); L.p.piernaD.rotation.set(.5 * (1 - k), 0, 0); L.p.brazoD.rotation.set(-1.35 * (1 - k), 0, -.1); if (k >= 1) una(e, 'c', () => e.caja.parent && e.caja.parent.remove(e.caja)); } }
        else if (t < 14) { beso(L, B, Math.min(1, (t - 9) / 1)); if (Math.floor(t * 3) !== Math.floor((t - .02) * 3)) M.particulas(Math.random() < .5 ? '💕' : '🌸', V3((L.raiz.position.x + B.raiz.position.x) / 2, 2.6, (L.raiz.position.z + B.raiz.position.z) / 2), 3, .5); una(e, 'k', () => M.sonar('listo')); }
        else terminarEscena();
      } else if (e.tipo === 'boda') {
        const z1 = IZ - IGL.d / 2, zf = z1 + 4.6, zi = z1 + IGL.d - 3, aplauso = (t < 9 || t > 21) ? Math.abs(Math.sin(t * 9)) : 0;
        for (const r of [...FAM, ...INV]) { const p = r.userData.p; p.brazoI.rotation.set(-1.4 - aplauso * .3, 0, .6 * aplauso); p.brazoD.rotation.set(-1.4 - aplauso * .3, 0, -.6 * aplauso); }
        if (t < 9) { const u = Math.min(1, t / 8.5); pone(B, IGL.x + .2 * (1 - u) + .65 * u, zi + (zf - zi) * u, Math.PI); B.base = u < 1 ? 'camina' : null; L.base = null; pone(L, IGL.x - .65, zf, u < .97 ? Math.atan2(B.raiz.position.x - L.raiz.position.x, B.raiz.position.z - L.raiz.position.z) : Math.PI); if (u >= 1) una(e, 'll', () => M.sonar('campana')); if (Math.floor(t * 2) !== Math.floor((t - .02) * 2)) M.particulas('🌸', B.raiz.position.clone().setY(1.2), 2, .6); }
        else if (t < 21) { B.base = null; una(e, 'a', () => subtitulo('Padre', 'Queridos hermanos, estamos aquí reunidos… 💒', 2600)); if (t > 11.5) una(e, 'b', () => subtitulo('Padre', '¿Lalito, aceptas a Brittybee como esposa? 💍', 2400)); if (t > 14) una(e, 'c', () => subtitulo(M.NOMBRES.lalito, 'Sí, acepto 💍', 2000));
          if (t > 15.5) una(e, 'd', () => subtitulo('Padre', '¿Brittybee, aceptas a Lalito como esposo? 💍', 2400)); if (t > 18) una(e, 'e', () => { subtitulo(M.NOMBRES.brittani, '¡Sí, acepto! 💍', 2000); M.particulas('💍', V3(IGL.x, 1.6, zf), 6, .4); }); if (t > 19.5) una(e, 'f', () => subtitulo('Padre', 'Los declaro marido y mujer. Puede besar a la novia 💋', 2600)); }
        else if (t < 25) { beso(L, B, Math.min(1, (t - 21) / 1)); una(e, 'g', () => { M.sonar('listo'); setTimeout(() => M.sonar('campana'), 700); }); if (Math.floor(t * 4) !== Math.floor((t - .02) * 4)) M.particulas(['🎉', '🌸', '💕', '✨'][Math.floor(t * 4) % 4], V3(IGL.x + (Math.random() - .5) * 6, 3, zf + Math.random() * 4), 3, .7); }
        else if (t < 35) {   // salen juntos del altar entre confeti
          const u = Math.min(1, (t - 25) / 9), z = zf + (zi + 1.5 - zf) * u; for (const av of [L, B]) { av.p.cuerpo.rotation.set(0, 0, 0); if (av.p.cabeza) av.p.cabeza.rotation.set(0, 0, 0); av.p.g.position.y = 0; }
          pone(L, IGL.x - .55, z, 0); pone(B, IGL.x + .55, z, 0); L.base = B.base = u < 1 ? 'camina' : null; L.p.brazoD.rotation.set(-.3, 0, -.5); B.p.brazoI.rotation.set(-.3, 0, .5);
          una(e, 'sal', () => { M.sonar('campana'); subtitulo('Todos', '¡Vivan los novios! 🎉💕', 3000); });
          if (Math.floor(t * 5) !== Math.floor((t - .02) * 5)) M.particulas(['🎉', '🎊', '🌸', '💕'][Math.floor(t * 5) % 4], V3(IGL.x + (Math.random() - .5) * 3, 2.6, z + 1), 3, .8); }
        else terminarEscena();
      } else if (e.tipo === 'baile' || e.tipo === 'baileCasa') {
        const [cx, cz] = e.c, a = t * .22, dx = Math.sin(a) * .62, dz = Math.cos(a) * .62, sw = Math.sin(t * 1.5);
        pone(L, cx - dx, cz - dz, a); pone(B, cx + dx, cz + dz, a + Math.PI); L.base = null; B.base = null;
        L.p.brazoD.rotation.set(-1.35, 0, -.2); L.p.brazoI.rotation.set(-1.35, 0, .2);          // él la toma de la cintura
        B.p.brazoD.rotation.set(-1.75, 0, -.12); B.p.brazoI.rotation.set(-1.75, 0, .12);          // ella lo toma de los hombros
        for (const [av, s2] of [[L, 1], [B, -1]]) { av.p.cuerpo.rotation.set(.06, 0, sw * .07 * s2); av.p.g.position.y = Math.abs(Math.sin(t * 1.5)) * .02; if (av.p.cabeza) av.p.cabeza.rotation.set(-.05, 0, s2 * .22); av.p.piernaI.rotation.set(Math.max(0, sw) * -.18, 0, 0); av.p.piernaD.rotation.set(Math.max(0, -sw) * -.18, 0, 0); }
        M.cam.yaw = t * .12;
        if (Math.floor(t * 1.2) !== Math.floor((t - .02) * 1.2)) M.particulas(Math.random() < .5 ? '💕' : (e.tipo === 'baile' ? '🌸' : '✨'), V3(cx + (Math.random() - .5), 2.5, cz + (Math.random() - .5)), 1, .5);
        if (t > 60) terminarEscena();
      } else if (e.tipo === 'carruaje') {
        const v = e.k === 'salon' ? 3.2 : 3.0, d = t * v, [x0, z0] = e.p0, [dx, dz] = e.dir, x = x0 + dx * d, z = z0 + dz * d, ang = Math.atan2(dx, dz);
        carruaje.position.set(x, 0, z); carruaje.rotation.y = ang - Math.PI / 2; carruaje.userData.anim(t);
        for (const [av, s2] of [[L, -1], [B, 1]]) { const ox = -dz * s2 * .38, oz = dx * s2 * .38; av.raiz.position.set(x - dx * .9 + ox, .95, z - dz * .9 + oz); av.raiz.rotation.y = ang; av.base = 'sentada'; av.p.g.position.y = -.1; }
        L.p.brazoD.rotation.set(-.4, 0, -.4); B.p.brazoI.rotation.set(-.4, 0, .4); foco = [x, 1.4, z];
        if (Math.floor(t * 2) !== Math.floor((t - .02) * 2)) M.particulas(e.k === 'salon' ? '🎉' : '✨', V3(x, 2.6, z), 2, .6);
        if (t > (e.k === 'salon' ? 8 : 5.2) && !e.hecho.fin) { e.hecho.fin = 1; if (e.k === 'salon') fundidoTexto('⏰', '6 horas después…', () => { terminarEscena(); cadena('baile'); }); else fundidoTexto('🏡', 'Ya en casa… a descansar 💤', () => { terminarEscena(); cadena('dormir'); }); }
      } else if (e.tipo === 'dormir') {
        for (const [av, lz] of [[L, -.72], [B, .72]]) { av.raiz.rotation.order = 'YXZ'; av.raiz.rotation.set(-Math.PI / 2, Math.PI / 2, 0); av.raiz.position.set(CAMA_P[0] + .4, 1.05, CAMA_P[1] + lz); av.base = null; av.p.g.position.y = 0; }
        if (Math.floor(t * 1.2) !== Math.floor((t - .02) * 1.2)) M.particulas(Math.random() < .5 ? '💤' : '💕', V3(CAMA_P[0] - .6, 2, CAMA_P[1]), 1, .5);
        una(e, 'bn', () => subtitulo(M.NOMBRES.lalito, 'Te amo, mi esposa 💞', 2600)); if (t > 3) una(e, 'bn2', () => subtitulo(M.NOMBRES.brittani, 'Y yo a ti, mi esposo 💕', 2600));
        if (t > 8) terminarEscena();
      } else if (e.tipo === 'vuelo') {
        const esc = (av, A, u, baja) => { const p = A.position, k = baja ? 1 - u : u; av.raiz.visible = true; pone(av, p.x + 3.6, p.z + 4.6 - 3 * k, baja ? 0 : Math.PI); av.raiz.position.y = 1.9 * k; av.base = 'camina'; };
        if (!e.dep.userData.p0) e.dep.userData.p0 = e.dep.position.clone(); if (!e.arr.userData.p0) e.arr.userData.p0 = e.arr.position.clone();
        if (e.fase === 'sube') {
          esc(B, e.dep, Math.min(1, t / 2.6), false); esc(L, e.dep, Math.min(1, Math.max(0, (t - .6) / 2.6)), false);   // primero la dama
          if (t > 3.4) { L.raiz.visible = B.raiz.visible = false; e.dep.userData.escalera.visible = false; e.fase = 'vuela'; e.t1 = t; M.sonar('listo'); }
        } else if (e.fase === 'vuela') {
          L.raiz.visible = B.raiz.visible = false; const u = t - e.t1, d = 1.6 * u * u, A = e.dep, p0 = A.userData.p0; A.position.set(p0.x + d, Math.max(0, (d - 20) * .32), p0.z); A.rotation.z = Math.min(.22, Math.max(0, (d - 20) * .02));
          foco = [A.position.x - 2, A.position.y + 2, A.position.z]; M.cam.yaw = .5 + u * .08;
          if (u > 5.2) { e.fase = 'cambio'; fundidoViaje(e.dest === 'tokio' ? 'Rumbo a Tokio 🇯🇵💞' : 'De regreso a casa 🏡', () => { e.verAero = e.dest !== 'tokio'; e.verTk = e.dest === 'tokio'; A.position.copy(p0); A.rotation.set(0, 0, 0); A.userData.escalera.visible = true; const P = e.arr.position; foco = [P.x + 3, 1.6, P.z + 2]; M.cam.yaw = .3; M.cam.dist = 11; e.fase = 'baja'; e.t2 = M.reloj - e.t0 + .4; }); }
        } else if (e.fase === 'baja') {
          const u = t - e.t2; esc(B, e.arr, Math.min(1, Math.max(0, u / 2.6)), true); esc(L, e.arr, Math.min(1, Math.max(0, (u - .6) / 2.6)), true);
          if (u > 3.6) { if (e.dest === 'casa') { e.fase = 'fin'; fundidoViaje('🏡 ¡Ya en casa!', () => terminarEscena()); } else terminarEscena(); }
        } else if (e.fase === 'cambio') { L.raiz.visible = B.raiz.visible = false; }
      } else if (e.tipo === 'foto') {
        for (const [av, s] of [[L, 1], [B, -1]]) { av.base = null; av.p.brazoD.rotation.set(s > 0 ? 0 : -2.6, 0, s > 0 ? -.95 : -.3); av.p.brazoI.rotation.set(s > 0 ? -2.6 : 0, 0, s > 0 ? .3 : .95); if (av.p.cabeza) av.p.cabeza.rotation.set(0, 0, s * -.15); }
        if (t > 1.4) una(e, 'f', () => { const fl = document.createElement('div'); fl.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:99;opacity:1;transition:opacity .6s;pointer-events:none'; document.body.appendChild(fl); setTimeout(() => fl.style.opacity = '0', 60); setTimeout(() => fl.remove(), 800); M.sonar('poner'); });
        if (t > 3) terminarEscena();
      }
    });
    // El viaje en avión (los dos viajan juntos)
    // El viaje en avión (los dos viajan juntos): suben por la escalerita, despega, y en el destino bajan
    function viajar(dest, remoto) {
      if (escena) return; if (!remoto) M.presencia({ vida: { acc: 'viajeV', dest } });
      if (trabajando(M.PERFIL)) return; if (manejando) bajarAuto(); if (copi) bajarCopiloto();
      iniciarEscena('vuelo', true, dest); if (escena) escena.ini = !remoto;
    }
    function fundidoViaje(txt, enMedio) {
      const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:98;background:linear-gradient(#8fd0ff,#ffe3ef);display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 26px var(--font,sans-serif);color:#22264a;opacity:0;transition:opacity .5s';
      ov.innerHTML = `<div style="font-size:72px;animation:avion 2.2s linear">✈️</div><div>${txt}</div><style>@keyframes avion{from{transform:translateX(-60vw) rotate(-8deg)}to{transform:translateX(60vw) rotate(8deg)}}</style>`;
      document.body.appendChild(ov); requestAnimationFrame(() => ov.style.opacity = '1');
      setTimeout(() => enMedio && enMedio(), 700); setTimeout(() => { ov.style.opacity = '0'; setTimeout(() => ov.remove(), 600); }, 2000);
    }
    // ¿El otro ya está listo? Las bodas y pedidas las pueden empezar los dos
    setTimeout(() => M.animar(() => { if (escena && ((escena.tipo === 'carruaje' && escena.k === 'casa') || escena.tipo === 'dormir')) { S.background.set(0x0b1030); S.fog.color.set(0x0b1030); M.sol.intensity = .05; M.hemi.intensity = .22; M.amb.intensity = .14; return; } if (!escena || escena.tipo !== 'baile') return; S.background.set(0x07060b); S.fog.color.set(0x07060b); M.sol.intensity = 0; M.hemi.intensity = .05; M.amb.intensity = .04; }), 0);   // el salón queda oscuro y solo los ilumina el reflector
    let vestidoBoda = null;
    M.animar((t) => { if (Math.floor(t * 2) % 4) return; const b = bodaHoy(); for (const r of [...FAM, ...INV]) r.visible = b || !!(escena && escena.tipo === 'boda'); if (b !== vestidoBoda) { vestidoBoda = b; vestir('brittani'); vestir('lalito'); } });
    pintarCuadros();

    /* ----- Entrar y salir (caminando, mundo abierto) ----- */
    const INTERIOR = { albergue: { c: ALB, n: 'Refugio Casa Esperanza 🍲' }, refugio: { c: REF, n: 'Refugio de mascotas 🐾' }, super: { c: SUP, n: 'Súper 🛒' }, jugueteria: { c: JUG, n: 'Juguetería 🧸' }, ropa: { c: BOU, n: 'Boutique 👗' }, iglesia: { c: IGLE, n: 'Iglesia ⛪' } };
    CAJAS.push([cajaJ[0], cajaJ[1]]);
    let adentro = null, salidaAuto = null, carrito = [], carroEnMano = null;
    // Para pruebas: poner a alguien dentro de una tienda
    function entrar(id) { if (manejando) bajarAuto(); const { c } = INTERIOR[id]; parar(yo); yo.raiz.position.set(c.puerta[0], 0, c.puerta[1] - 3); yo.raiz.rotation.y = Math.PI; M.cam.target.set(c.puerta[0], 1.7, c.puerta[1] - 3); M.cam.yaw = 0; }
    function salir() { if (!adentro) return; const { c } = INTERIOR[adentro]; yo.raiz.position.set(c.puerta[0], 0, c.puerta[1] + 4.5); }
    const dondeEstoy = () => { const p = yo.raiz.position; for (const [id, { c }] of Object.entries(INTERIOR)) if (p.x > c.x1 && p.x < c.x2 && p.z > c.z1 && p.z < c.z2 + .2) return id; return null; };
    M.animar(() => {
      if (manejando) return;
      const ahora = dondeEstoy(); if (ahora === adentro) return;
      if (adentro && !ahora && carrito.length) { const { c } = INTERIOR[adentro]; parar(yo); yo.raiz.position.set(c.puerta[0], 0, c.puerta[1] - .4); M.aviso('🧾 Primero paguen en la caja (o dejen todo en su lugar)', 3000); M.sonar('error'); return; }
      if (adentro && !ahora) soltarCarrito();
      adentro = ahora;
      if (!ahora) return;
      M.sonar('campana');
      if (ahora === 'albergue') M.aviso((inv().donar || 0) > 0 ? '🍲 ¡Bienvenidos a Casa Esperanza! Lleven la comida a la barra con Doña Lupita' : '🍲 Casa Esperanza: aquí comen las personas que lo necesitan. Cocinen 🐟 en casa (Comida para el refugio) y tráiganla', 4200);
      else if (ahora === 'refugio') { pintarRefugio(); M.aviso('🐾 ¡Bienvenidos al refugio! Acércate a los animalitos para conocerlos', 3500); }
      else if (ahora === 'super') M.aviso('🛒 ¡Bienvenidos al súper! Toma un carrito a la izquierda de la entrada', 3500);
      else if (ahora === 'jugueteria') { tomarCarrito(); M.aviso('🧸 ¡Bienvenidos a la juguetería! Escojan los juguetes y paguen en la caja', 3500); }
      else if (ahora === 'iglesia') M.aviso(bodaHoy() ? '💒 ¡Hoy es su boda! Sus familias ya los esperan 💞' : '⛪ La iglesia del pueblo', 3500);
      else if (ahora === 'ropa') M.aviso('👗 ¡Bienvenidos a la boutique! Acérquense a los percheros para ver la ropa', 3500);
    });
    function tomarCarrito() { if (carroEnMano) return; carroEnMano = carritoModelo(); carroEnMano.position.set(0, 0, 1.3); carroEnMano.scale.setScalar(.9); yo.raiz.add(carroEnMano); M.sonar('pop'); M.aviso('🛒 ¡Listo! Recorre los pasillos y escoge lo que quieras'); }
    function soltarCarrito() { if (carroEnMano) { yo.raiz.remove(carroEnMano); carroEnMano = null; } carrito = []; }
    function pintarCarrito() {
      if (!carroEnMano) return; for (const o of carroEnMano.children.filter(o => o.userData.prod)) carroEnMano.remove(o);
      let n = 0; for (const c of carrito) for (let k = 0; k < c.cant && n < 18; k++, n++) { const it = SECC[c.sec].items[c.i]; const b = malla(geo('caja', .28, .3, .22), it[4], -.3 + (n % 3) * .3, .9 + Math.floor(n / 9) * .3, -.45 + (Math.floor(n / 3) % 3) * .45, carroEnMano); b.userData.prod = 1; }
    }
    const totalCarrito = () => carrito.reduce((s, c) => s + SECC[c.sec].items[c.i][2] * c.cant, 0);
    function verSeccion(sec) {
      if (!carroEnMano) { M.aviso('🛒 Primero toma un carrito en la entrada'); return; }
      const S2 = SECC[sec], p = $('tienda'); p.hidden = false;
      const fila = (it, i) => { const c = carrito.find(x => x.sec === sec && x.i === i); return `<button data-i="${i}"><span>${it[1]}</span><b>${it[0]}</b><small>$${it[2]}${c ? ` · en carrito: ${c.cant}` : ''}</small></button>`; };
      p.innerHTML = `<div class="caja"><h3>${S2.n}</h3><p>🛒 ${carrito.reduce((s, c) => s + c.cant, 0)} cosas · $${totalCarrito()} · 💵 Tienen $${inv().dinero}</p><div class="lista">${S2.items.map(fila).join('')}</div><button class="cerrar">Seguir comprando</button></div>`;
      p.querySelector('.cerrar').onclick = () => { p.hidden = true; };
      p.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; const c = carrito.find(x => x.sec === sec && x.i === i); if (c) c.cant++; else carrito.push({ sec, i, cant: 1 }); M.sonar('poner'); M.accion(yo, 'recoge', .9); pintarCarrito(); verSeccion(sec); });
    }
    function pagar() {
      const p = $('tienda'), total = totalCarrito(); p.hidden = false;
      p.innerHTML = `<div class="caja"><h3>Caja 🧾</h3><p>💵 Tienen $${inv().dinero}</p><div style="font:800 14px var(--font);max-height:40vh;overflow:auto">${carrito.map(c => { const it = SECC[c.sec].items[c.i]; return `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px dashed #ddd"><span>${it[1]} ${it[0]} × ${c.cant}</span><b>$${it[2] * c.cant}</b></div>`; }).join('')}</div><p style="font-size:20px;margin-top:8px">Total: <b>$${total}</b></p><button class="cerrar" id="bPagar" style="background:var(--verde)">💳 Pagar</button><button class="cerrar" id="bVaciar" style="background:#8a8aa5">Dejar todo en su lugar</button></div>`;
      $('bVaciar').onclick = () => { carrito = []; pintarCarrito(); p.hidden = true; };
      $('bPagar').onclick = () => {
        const efectos = { dinero: -total }; let feliz = false;
        const decos = [], jugs = []; for (const c of carrito) for (const [k, v] of Object.entries(SECC[c.sec].items[c.i][3])) { if (k === 'juguete') { jugs.push([v, c.cant]); continue; } if (k === 'deco') { decos.push([v, c.cant]); continue; } if (k === 'feliz') feliz = true; else efectos[k] = (efectos[k] || 0) + v * c.cant; }
        if (!gastar(efectos)) { M.aviso('No alcanza el dinero 😅 Quita algo o Lalito puede ir a trabajar 💼', 3500); M.sonar('error'); return; }
        for (const [id, n] of decos) recibirCompra(id, n);
        for (const [k, n] of jugs) for (let q = 0; q < n; q++) datos.poner('_jug_' + M.nuevoId(), { k });
        if (jugs.length) { for (const a of Object.values(fam)) if (a.p) cambiar(a.m.id, { feliz: 100 }); setTimeout(() => M.aviso('🧸 ¡Los juguetes ya están en la casa! Las niñas los van a encontrar en su cuarto y en la sala 💞', 4500), 3200); }
        if (feliz) for (const a of Object.values(fam)) cambiar(a.m.id, { feliz: 100 });
        if (adentro === 'super') progreso('super'); if (jugs.length) progreso('juguete');
        carrito = []; pintarCarrito(); p.hidden = true; M.sonar('listo'); M.particulas('🛍️', yo.raiz.position.clone().setY(2.4), 8, .5);
        M.aviso('🛍️ ¡Gracias por su compra! Ya está todo en la casa', 3000);
      };
    }
    const PELOS = [['Café', '#a8743a'], ['Blanco', '#ffffff'], ['Negro', '#2b2b33'], ['Dorado', '#e8b55a'], ['Gris', '#8a8f9c'], ['Naranja', '#ff9a3c'], ['Crema', '#f4e0c0'], ['Chocolate', '#5a3322']];
    const MANCHAS = [['Sin manchas', ''], ['Negras', '#22264a'], ['Blancas', '#ffffff'], ['Cafés', '#6e4426'], ['Naranjas', '#e07a1a']];
    const COLLARES = [['Rojo', '#e0263d'], ['Azul', '#3f6fd8'], ['Rosa', '#ff6fa6'], ['Verde', '#2fbf71'], ['Dorado', '#ffd34d'], ['Morado', '#8a5cd6']];
    function confirmarAdopcion(tipo, look) {
      const m = mascotasRef.find(x => x.look.id === look.id && x.tipo === tipo);
      const cu = { nombre: tipo === 'perro' ? 'Scooby' : 'Michi', c: look.o.c, m: look.o.manchas || '', col: '#e0263d' };
      const p = $('tienda'), ver = () => { if (!m) return; const g = crearMascota(tipo, look.id, cu); m.w.remove(m.w.children[0]); m.w.add(g); m.w.children.unshift(m.w.children.pop()); };
      if (m) { foco = [m.x + 1.9, 1.1, m.z - 1.6]; M.cam.yaw = 0; M.cam.dist = 5.2; M.cam.pitch = .32; }
      const fila = (t, lista, k) => `<p style="margin:8px 0 4px">${t}</p><div style="display:flex;flex-wrap:wrap;gap:6px">${lista.map(([n, c]) => `<button data-k="${k}" data-v="${c}" title="${n}" style="width:40px;height:40px;border-radius:50%;border:3px solid ${cu[k] === c ? 'var(--ink)' : '#d9dde4'};background:${c || 'repeating-linear-gradient(45deg,#fff 0 6px,#eee 6px 12px)'};box-shadow:${cu[k] === c ? '0 0 0 3px var(--oro)' : 'none'}"></button>`).join('')}</div>`;
      const pintar = () => {
        p.hidden = false; p.style.background = 'transparent'; p.style.placeItems = 'center end';
        p.innerHTML = `<div class="caja" style="width:min(380px,48vw);margin-right:12px"><h3>${tipo === 'perro' ? '🐶' : '🐱'} ${look.n}</h3><p>Es ${look.d}. ¡Háganlo suyo! 💞</p>
          <p style="margin:6px 0 4px">¿Cómo se va a llamar?</p><input id="nomMascota" maxlength="14" value="${cu.nombre.replace(/"/g, '')}" style="width:100%;font:900 18px var(--font);border:3px solid var(--ink);border-radius:12px;padding:8px 12px" autocomplete="off">
          ${fila('Color del pelo', PELOS, 'c')}${fila('Manchitas', MANCHAS, 'm')}${fila('Collar', COLLARES, 'col')}
          <button class="cerrar" id="bSi" style="background:var(--verde)">💞 ¡Lo adoptamos!</button><button class="cerrar" id="bNo" style="background:#8a8aa5">Ver a los demás</button></div>`;
        $('nomMascota').oninput = (e) => { cu.nombre = e.target.value.trim() || cu.nombre; };
        p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cu[b.dataset.k] = b.dataset.v; M.sonar('pop'); ver(); pintar(); });
        $('bNo').onclick = () => { p.hidden = true; p.style.background = ''; p.style.placeItems = ''; foco = null; if (m) { const g = crearMascota(tipo, look.id); m.w.remove(m.w.children[0]); m.w.add(g); m.w.children.unshift(m.w.children.pop()); } };
        $('bSi').onclick = () => { cu.nombre = ($('nomMascota').value.trim() || cu.nombre).slice(0, 14); p.hidden = true; p.style.background = ''; p.style.placeItems = ''; foco = null; adoptar(tipo, Object.assign({}, look, { cu })); };
      };
      ver(); pintar();
    }

    /* ================= NAVIDAD EN CASA: comprar, decorar, jengibre y cocina juntos ================= */
    const sup = { piso: pisosCasa, pared: paredesCasa, mesa: [], arbol: [] };
    { const m = new THREE.Mesh(geo('plano', 3, 1.6), new THREE.MeshBasicMaterial({ visible: false })); m.rotation.x = -Math.PI / 2; m.position.set(6, 1.16, 4.2); S.add(m); sup.mesa.push(m); }
    // Escritorio con la laptop para comprar por internet
    { const d = new THREE.Group(); malla(geo('caja', 1, .1, 1.8), '#b57a46', 0, 1, 0, d); for (const z of [-.8, .8]) malla(geo('caja', .9, 1, .08), '#b57a46', 0, .5, z, d); const lap = grupo(d, -.05, 1.06, 0); malla(geo('caja', .6, .04, .9), '#c9ced8', 0, 0, 0, lap); const pant = malla(geo('caja', .04, .55, .9), '#22264a', .3, .27, 0, lap); pant.rotation.z = .2; const brillo = malla(geo('plano', .84, .5), new THREE.MeshBasicMaterial({ map: texTexto(['🛍️ Tienda'], { w: 320, h: 190, tam: 44 }) }), -.023, 0, 0, pant, false); brillo.rotation.y = -Math.PI / 2; d.position.set(2.6, 0, -2.6); d.rotation.y = -Math.PI / 2; S.add(d); bloquear(1.6, -3.1, 3.6, -2.1, .2); }
    const LAPTOP = [2.6, -3.8], PORCHE = [-4.9, 11.2];
    const decoObjs = new Map();
    const decoInv = () => Object.assign({}, (st()._decoInv || {}).v || {});
    function sumarDeco(cambios) { const v = decoInv(); for (const [k, n] of Object.entries(cambios)) { if ((v[k] || 0) + n < 0) return false; } for (const [k, n] of Object.entries(cambios)) v[k] = (v[k] || 0) + n; datos.poner('_decoInv', { v }); return true; }
    function recibirCompra(id, cant) { const d = DECO_ID[id]; if (d.ingr) { gastar({ ingredientes: d.ingr * cant }); return; } sumarDeco({ [id]: cant * (d.cant || 1) }); }
    function dibujarDeco(id, it) {
      if (decoObjs.has(id)) { const o = decoObjs.get(id); S.remove(o); decoObjs.delete(id); if (o.userData.capas) sup.arbol = sup.arbol.filter(c => !o.userData.capas.includes(c)); }
      if (id === moisesId) { moisesG = null; moisesId = null; }
      if (!it || it.borrado || !DECO_ID[it.k]) return;
      if (it.p && Math.abs(it.p[0] - 112) < 12 && Math.abs(it.p[2] + 48) < 10) { it = Object.assign({}, it, { p: [it.p[0] - 112 + UX, it.p[1], it.p[2] + 48 + UZ] }); datos.poner(id, it); }   // la planta alta se mudó
      const d = DECO_ID[it.k], o = d.id === 'arbol' ? MN.arbolGrande() : null;
      const obj = o ? o.g : d.crear();
      if (o) { obj.userData.capas = o.capas; o.capas.forEach(c => { c.userData.arbolId = id; }); sup.arbol.push(...o.capas); }
      obj.scale.multiplyScalar(d.esc || 1);
      obj.position.fromArray(it.p);
      const n = V3(...(it.n || [0, 1, 0]));
      if (n.y > .85) obj.rotation.y = it.r || 0;
      else if (d.vertical) obj.rotation.y = Math.atan2(n.x, n.z);
      else obj.quaternion.setFromUnitVectors(V3(0, 0, 1), n);
      obj.userData.decoId = id; obj.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } if (x.userData.anim) M.animar(x.userData.anim); });
      S.add(obj); decoObjs.set(id, obj);
      if (it.k === 'arbol') for (const [oid, o2] of decoObjs) { const it2 = st()[oid]; if (it2 && it2.k === 'tren' && Math.hypot(it2.p[0] - it.p[0], it2.p[2] - it.p[2]) < 3.5) o2.position.set(obj.position.x, o2.position.y, obj.position.z); }
      if (it.k === 'tren') { let mejor = null, dm = 3.5; for (const [oid, o2] of decoObjs) { const it2 = st()[oid]; if (it2 && it2.k === 'arbol') { const dd = Math.hypot(o2.position.x - it.p[0], o2.position.z - it.p[2]); if (dd < dm) { dm = dd; mejor = o2; } } } if (mejor) obj.position.set(mejor.position.x, it.p[1], mejor.position.z); }   // la vía rodea el árbol
      if (it.k === 'moises') { moisesG = obj; moisesId = id; MOISES[0] = it.p[0]; MOISES[1] = it.p[2]; MOISES[2] = it.r || 0; }
    }
    const decoItems = () => Object.entries(st()).filter(([k, v]) => k.startsWith('_deco_') && !v.borrado);
    for (const [id, it] of decoItems()) dibujarDeco(id, it);

    /* ----- Modo decorar ----- */
    let modo = null, decoSel = null, decoCat = 'arbol', decoTocado = null, clickFamilia = null;
    function salirModo() { modo = null; decoSel = null; decoTocado = null; $('abajo').hidden = true; $('tabs').hidden = true; foco = null; ponerPrimera(false); if (clickFamilia) $('bandeja').onclick = clickFamilia; $('bandeja').dataset.h = ''; }
    function modoDecorar() {
      if (modo === 'decorar') { salirModo(); return; }
      if (!CUARTOS[0] || !((yo.raiz.position.x > CASA.x1 && yo.raiz.position.x < CASA.x2 && yo.raiz.position.z > CASA.z1 && yo.raiz.position.z < CASA.z2) || arriba(yo.raiz.position.x, yo.raiz.position.z))) { M.aviso('🏠 Para decorar tienes que estar dentro de la casa'); return; }
      panelAbierto = false; modo = 'decorar'; decoSel = null; $('abajo').hidden = false; parar(yo); ponerPrimera(true, yo.raiz.rotation.y + Math.PI, .3); pintarDecorar();
      $('bandeja').onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return; M.sonar('pop');
        if (b.dataset.x === 'salir') { salirModo(); return; }
        if (b.dataset.x === 'listo') { decoTocado = null; pintarDecorar(); return; }
        if (b.dataset.x === 'vista') { ponerPrimera(!primera, M.cam.yaw, primera ? .42 : .3); return; }
        if (b.dataset.x === 'tienda') { tiendaLinea(); return; }
        if (b.dataset.x === 'girar' && decoTocado) { const it = Object.assign({}, st()[decoTocado]); it.r = +(((it.r || 0) + Math.PI / 4) % (Math.PI * 2)).toFixed(2); datos.poner(decoTocado, it); return; }
        if (b.dataset.x === 'guardar' && decoTocado) { const id = decoTocado, it = st()[id]; decoTocado = null; if (DECO_ID[it.k].grande) despejar(it.p[0] - 1.3, it.p[2] - 1.3, it.p[0] + 1.3, it.p[2] + 1.3); datos.poner(id, { borrado: true }); sumarDeco({ [it.k]: 1 }); M.aviso(`📦 ${DECO_ID[it.k].n} se guardó. Lo puedes volver a poner cuando quieras`, 2600); M.sonar('quitar'); pintarDecorar(); return; }
        if (b.dataset.d) { decoSel = decoSel === b.dataset.d ? null : b.dataset.d; decoTocado = null; pintarDecorar(); }
      };
    }
    function pintarDecorar() {
      if (modo !== 'decorar') return;
      const v = decoInv(), b = $('bandeja'), t = $('tabs'); t.hidden = false;
      t.innerHTML = CATS_DECO.filter(c => c[0] !== 'actividades').map(([id, n]) => `<button data-c="${id}" class="${id === decoCat ? 'on' : ''}">${n}</button>`).join('');
      t.querySelectorAll('button').forEach(x => x.onclick = () => { decoCat = x.dataset.c; decoSel = null; pintarDecorar(); });
      if (decoTocado && !(st()[decoTocado] && DECO_ID[st()[decoTocado].k] && !st()[decoTocado].borrado)) decoTocado = null;
      if (decoTocado) { const it = st()[decoTocado], d = DECO_ID[it.k]; $('pista').innerHTML = `<b>${d.e} ${d.n}</b> · ¿Qué hacemos con esto?`; b.innerHTML = `<button class="pieza" data-x="girar"><span class="e">↻</span><span class="n">Girar</span></button><button class="pieza" data-x="guardar"><span class="e">📦</span><span class="n">Guardarlo</span></button><button class="pieza" data-x="listo"><span class="e">✓</span><span class="n">Listo</span></button>`; return; }
      const lista = DECO.filter(d => d.cat === decoCat && !d.usar);
      $('pista').textContent = decoSel ? `Toca ${DECO_ID[decoSel].sobre.includes('arbol') ? 'el árbol' : DECO_ID[decoSel].sobre.includes('pared') && DECO_ID[decoSel].sobre.length === 1 ? 'una pared' : 'el piso'} donde lo quieres poner ${DECO_ID[decoSel].e}` : 'Escoge algo que compraste y tócalo en la casa · Toca algo ya puesto para moverlo';
      b.innerHTML = `<button class="pieza" data-x="salir"><span class="e">✓</span><span class="n">Terminar</span></button><button class="pieza" data-x="vista">${vistaBtn()}</button>` + lista.map(d => `<button class="pieza${decoSel === d.id ? ' on' : ''}" data-d="${d.id}" ${v[d.id] ? '' : 'style="opacity:.45"'}><span class="e">${d.e}</span><span class="n">${d.n} (${v[d.id] || 0})</span></button>`).join('') + `<button class="pieza" data-x="tienda"><span class="e">🛍️</span><span class="n">Comprar más</span></button>`;
    }
    function tocarDecorar(ray) {
      if (decoSel) {
        const d = DECO_ID[decoSel];
        if (!(decoInv()[decoSel] > 0)) { M.aviso(`No tienes ${d.n.toLowerCase()} 😅 Cómpralo por internet o en el súper`); return true; }
        const lista = [...new Set(d.sobre.flatMap(s => sup[s]))];
        if (d.sobre.includes('arbol') && !sup.arbol.length) { M.aviso('🎄 Primero pongan el árbol de Navidad'); return true; }
        const h = ray.intersectObjects(lista, false)[0];
        if (!h) { M.sonar('error'); M.aviso(`Eso va en ${d.sobre.includes('arbol') ? 'el árbol' : d.sobre[0] === 'pared' ? 'la pared' : 'el piso'} ${d.e}`); return true; }
        let p = h.point.clone(), n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize() : V3(0, 1, 0);
        if (d.punta) { const arb = decoObjs.get(h.object.userData.arbolId); if (arb) { p = arb.position.clone().add(V3(0, 5.75 * (DECO_ID.arbol.esc), 0)); n = V3(0, 1, 0); } }
        if (d.punta) { /* ya está en la punta */ } else if (n.y > .85) p.y = h.point.y + .01; else p.addScaledVector(n, .02);
        const r = n.y > .85 ? M.cam.yaw : 0;
        if (d.grande) bloquear(p.x - d.grande[0] / 2, p.z - d.grande[1] / 2, p.x + d.grande[0] / 2, p.z + d.grande[1] / 2, .2);
        sumarDeco({ [decoSel]: -1 });
        datos.poner('_deco_' + M.nuevoId(), { k: decoSel, p: p.toArray().map(v => +v.toFixed(3)), n: n.toArray().map(v => +v.toFixed(3)), r: +r.toFixed(2) });
        M.sonar('poner'); progreso('decorar'); M.particulas('✨', p.clone().add(V3(0, .4, 0)), 8, .3); M.accion(yo, 'recoge', 1);
        if (!(decoInv()[decoSel] > 0)) decoSel = null;
        pintarDecorar(); return true;
      }
      const h = ray.intersectObjects([...decoObjs.values()], true)[0];
      if (h) { const o = M.marcado(h.object, 'decoId'); if (o) { decoTocado = o.userData.decoId; M.sonar('pop'); pintarDecorar(); return true; } }
      return false;
    }

    /* ----- Tienda en línea y entregas ----- */
    let pedidoCarrito = {}, tiendaCat = 'arbol';
    function tiendaLinea() {
      const p = $('tienda'); p.hidden = false;
      const total = Object.entries(pedidoCarrito).reduce((s, [k, n]) => s + DECO_ID[k].p * n, 0), cuantas = Object.values(pedidoCarrito).reduce((a, b) => a + b, 0);
      const lista = DECO.filter(d => d.cat === tiendaCat);
      p.innerHTML = `<div class="caja"><h3>🛍️ Tienda Navideña en línea</h3><p>Llega a tu casa en 2 horas · 💵 Tienen $${inv().dinero} · 🛒 ${cuantas} cosas: $${total}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${CATS_DECO.map(([id, n]) => `<button data-t="${id}" style="font:800 13px var(--font);border:2px solid var(--ink);border-radius:999px;padding:5px 10px;background:${id === tiendaCat ? 'var(--oro)' : '#fff'}">${n}</button>`).join('')}</div>
        <div class="lista">${lista.map(d => `<button data-d="${d.id}"><span>${d.e}</span><b>${d.n}${d.cant ? ` (${d.cant})` : ''}</b><small>$${d.p}${pedidoCarrito[d.id] ? ` · 🛒 ${pedidoCarrito[d.id]}` : ''}</small></button>`).join('')}</div>
        ${cuantas ? `<button class="cerrar" id="bPedir" style="background:var(--verde)">📦 Hacer pedido ($${total})</button>` : ''}<button class="cerrar" id="bCerrarT">Cerrar</button></div>`;
      p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tiendaCat = b.dataset.t; tiendaLinea(); });
      p.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { pedidoCarrito[b.dataset.d] = (pedidoCarrito[b.dataset.d] || 0) + 1; M.sonar('pop'); tiendaLinea(); });
      $('bCerrarT').onclick = () => { p.hidden = true; };
      if ($('bPedir')) $('bPedir').onclick = () => {
        if (!gastar({ dinero: -total })) { M.aviso('No alcanza el dinero 😅 Quita algo o Lalito puede ir a trabajar 💼', 3500); M.sonar('error'); return; }
        datos.poner('_pedido_' + M.nuevoId(), { items: pedidoCarrito, llega: ahoraJ() + 90000 });
        pedidoCarrito = {}; p.hidden = true; M.sonar('listo'); M.aviso('📦 ¡Pedido hecho! Llega en 2 horas del juego (4 min) a la puerta de la casa', 4000);
      };
    }
    // El camión de paquetería trae los pedidos por el camino de árboles
    const paquetes = new THREE.Group(); S.add(paquetes);
    const camion = new THREE.Group(); { malla(geo('caja', 3.4, 2, 1.8), '#8a5a3c', -.4, 1.3, 0, camion); malla(geo('caja', 1.3, 1.4, 1.8), '#ffd34d', 1.5, 1, 0, camion); malla(geo('caja', .05, .6, 1.5), mat('#22264a', { op: .8 }), 2.16, 1.3, 0, camion); for (const x of [-1.4, 1.4]) for (const z of [-.9, .9]) malla(geo('cil', .38, .38, .3, 14), '#22264a', x, .38, z, camion).rotation.x = Math.PI / 2; const t = new THREE.Mesh(geo('plano', 2.6, .9), new THREE.MeshBasicMaterial({ map: texTexto(['📦 Paquetería'], { w: 512, h: 160, tam: 60 }), transparent: true, side: THREE.DoubleSide })); t.position.set(-.4, 1.5, .91); camion.add(t); }
    camion.scale.setScalar(1.3); camion.visible = false; S.add(camion);
    const vistos = new Set(); let entregaEnCurso = false;
    const pedidos = () => Object.entries(st()).filter(([k, v]) => k.startsWith('_pedido_') && !v.recogido && !v.borrado);
    function pintarPaquetes() { paquetes.clear(); pedidos().filter(([, v]) => ahoraJ() >= v.llega && vistos.has(v.llega)).forEach(([, v], i) => { const c = malla(geo('caja', .9, .7, .9), '#c98d3a', PORCHE[0] + (i % 3) * 1 - 1, .35 + Math.floor(i / 3) * .7, PORCHE[1], paquetes); malla(geo('caja', .92, .08, .2), '#e0c9a0', c.position.x, c.position.y + .36, c.position.z, paquetes); }); }
    M.animar(() => {
      for (const [, v] of pedidos()) if (ahoraJ() >= v.llega && !vistos.has(v.llega)) {
        vistos.add(v.llega);
        const cerca = yo.raiz.position.z < CALLE_Z && yo.raiz.position.x < 30;
        if (!cerca || entregaEnCurso) { pintarPaquetes(); continue; }
        // El camión entra por el camino, le da la vuelta a la glorieta (sin dar vueltas de golpe), deja los paquetes y sale
        entregaEnCurso = true; camion.visible = true; camion.position.set(CAMINO_X, 0, CALLE_Z - 2); camion.rotation.y = Math.PI / 2;
        M.aviso('🚚 ¡Llegó la paquetería por el camino!', 3000); M.sonar('campana');
        const [gx, gz] = GLORIETA, RG = 6.3; let fase = 0, th = 0;
        const girarA = (ry, dt) => { let d = ry - camion.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); camion.rotation.y += d * Math.min(1, dt * 5); };
        const f = (t, dt) => {
          if (fase === 0) { camion.position.x = gx; camion.position.z -= 8 * dt; girarA(Math.PI / 2, dt); if (camion.position.z <= gz + RG) { fase = 1; th = 0; } }
          else if (fase === 1 || fase === 3) { th += 8 / RG * dt * (fase === 1 && th > Math.PI - .5 ? Math.max(.25, (Math.PI - th) * 2) : 1);
            const fin = fase === 1 ? Math.PI : Math.PI * 2; if (th >= fin) th = fin;
            camion.position.set(gx + Math.sin(th) * RG, 0, gz + Math.cos(th) * RG); girarA(th, dt);
            if (th >= fin) { if (fase === 1) { fase = 2; pintarPaquetes(); M.particulas('📦', V3(PORCHE[0], 1.4, PORCHE[1]), 6, .5); setTimeout(() => { fase = 3; }, 1500); } else fase = 4; } }
          else if (fase === 4) { camion.position.x = gx; camion.position.z += 8 * dt; girarA(-Math.PI / 2, dt); if (camion.position.z > CALLE_Z) { fase = 5; camion.visible = false; entregaEnCurso = false; } }
        };
        M.animar(f);
      }
    });
    pintarPaquetes();
    function recogerPaquetes() {
      const ps = pedidos().filter(([, v]) => ahoraJ() >= v.llega); if (!ps.length) return;
      const bx = PORCHE[0] - 1;   // se para enfrente de las cajas, las mira y las levanta
      ocupado = 'q'; irA(yo, bx, PORCHE[1] - 1.05, () => {
        yo.raiz.rotation.y = 0; M.accion(yo, 'recoge', 1.5);
        setTimeout(() => { for (const [id, v] of ps) { for (const [k, n] of Object.entries(v.items)) recibirCompra(k, n); datos.poner(id, Object.assign({}, v, { recogido: true })); } ocupado = null; pintarPaquetes(); M.sonar('listo'); M.aviso('📦 ¡Ya tienen sus cosas! Toca "🎄 Decorar" para ponerlas', 3500); }, 1400);
      });
    }

    /* ----- Casa de jengibre en la mesa del comedor ----- */
    const J0 = V3(7.05, 1.16, 4.2), JE = .26, JK = V3(10.3, 1.41, 7.05);   // JK: en la barra de la cocina, junto al fregadero
    let casitaJ = null; const dulcesJ = new Map();
    const CAT_J = [['gomR', '🔴', '#ff4d6d'], ['gomV', '🟢', '#2fbf71'], ['gomA', '🔵', '#4d8bff'], ['gomAm', '🟡', '#ffd34d'], ['menta', '🍬'], ['estrellaG', '⭐'], ['copo', '❄️'], ['baston', '🍭']];
    function modeloDulce(k) { const c = CAT_J.find(x => x[0] === k); if (k === 'menta') { const g = MN.menta(); g.rotation.x = Math.PI / 2; const w = new THREE.Group(); w.add(g); return w; } if (k === 'estrellaG') return MN.galletaEstrella(); if (k === 'copo') { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = malla(geo('caja', .36, .03, .02), '#ffffff', 0, 0, .01, g); b.rotation.z = i * Math.PI / 3; } return g; } if (k === 'baston') return MN.bastonDulce(.6, .05); return MN.gomita(c[2], .13); }
    function pintarJengibre() {
      const j = st()._jengibre;
      if (casitaJ) { S.remove(casitaJ.grp || casitaJ.g); casitaJ = null; }
      dulcesJ.clear();
      if (!j || j.borrado || !j.etapa) return;
      // Todo va en un grupito: en la mesa mientras la hacen, y ya terminada se pone de adorno en la cocina (junto al fregadero)
      const grp = new THREE.Group(); if (j.lista) { grp.position.copy(JK); grp.rotation.y = -Math.PI / 2; } else grp.position.copy(J0); S.add(grp); grp.updateMatrixWorld(true);
      casitaJ = MN.casaJengibre(j.etapa); casitaJ.g.scale.setScalar(JE); grp.add(casitaJ.g); casitaJ.grp = grp;
      for (const [id, it] of Object.entries(st()).filter(([k, v]) => k.startsWith('_jdulce_') && !v.borrado && v.casa === j.t)) {
        const o = modeloDulce(it.k); o.scale.multiplyScalar(JE * 1.4); o.position.fromArray(it.p).sub(J0); const n = V3(...it.n);
        if (it.k.startsWith('gom')) o.quaternion.setFromUnitVectors(V3(0, 1, 0), n); else if (n.y < .85) o.quaternion.setFromUnitVectors(V3(0, 0, 1), n);
        o.userData.dulceId = id; grp.add(o); dulcesJ.set(id, o);
      }
    }
    pintarJengibre();
    let dulceSel = null;
    function modoJengibre() {
      const j = st()._jengibre;
      if (!j || j.borrado) { if (!sumarDeco({ kitJ: -1 })) { M.aviso('🍪 Necesitan un kit de casa de jengibre: pídanlo por internet o cómprenlo en el súper', 3800); return; } datos.poner('_jengibre', { etapa: 0, t: Date.now() }); }
      { const j2 = st()._jengibre; if (j2 && j2.lista) datos.poner('_jengibre', Object.assign({}, j2, { lista: false })); }   // para editarla regresa a la mesa
      panelAbierto = false; modo = 'jengibre'; dulceSel = null; $('abajo').hidden = false; $('tabs').hidden = true;
      parar(yo); yo.raiz.position.set(J0.x, 0, J0.z + 1.55); yo.raiz.rotation.y = Math.PI; ponerPrimera(true, 0, .72);
      pintarModoJ();
      $('bandeja').onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return; M.sonar('pop');
        if (b.dataset.x === 'salir') { const j2 = st()._jengibre; if (j2 && (j2.etapa || 0) >= 3) { datos.poner('_jengibre', Object.assign({}, j2, { lista: true })); M.aviso('🍪 ¡Quedó preciosa! La pusieron de adorno en la cocina, junto al fregadero ✨ (ahí mismo la pueden editar)', 4200); M.sonar('listo'); } salirModo(); return; }
        if (b.dataset.x === 'deshacer') { const mios = Object.entries(st()).filter(([k, v]) => k.startsWith('_jdulce_') && !v.borrado && v.casa === (st()._jengibre || {}).t); const ult = mios[mios.length - 1]; if (ult) { datos.poner(ult[0], { borrado: true }); M.sonar('pop'); } return; }
        if (b.dataset.x === 'quitar') { dulceSel = dulceSel === 'quitar' ? null : 'quitar'; pintarModoJ(); return; }
        if (b.dataset.x === 'vista') { ponerPrimera(!primera, 0, primera ? .45 : .72); return; }
        if (b.dataset.x === 'paso') { const j2 = st()._jengibre; datos.poner('_jengibre', Object.assign({}, j2, { etapa: (j2.etapa || 0) + 1 })); M.sonar('listo'); M.particulas('✨', J0.clone().add(V3(0, .6, 0)), 12, .3); M.accion(yo, 'cocina', 1.5); M.presencia({ vida: { acc: 'jengibre' } }); return; }
        if (b.dataset.k) { dulceSel = dulceSel === b.dataset.k ? null : b.dataset.k; pintarModoJ(); }
      };
    }
    function pintarModoJ() {
      if (modo !== 'jengibre') return;
      const j = st()._jengibre || {}, e = j.etapa || 0, b = $('bandeja');
      const pasos = ['🍪 Hornear las paredes', '🏠 Pegar el techo', '❄️ Glasear la casita'];
      if (e < 3) { $('pista').innerHTML = `<b>🍪 Casa de jengibre</b> · Paso ${e + 1} de 3 (los dos pueden ayudar)`; b.innerHTML = `<button class="pieza" data-x="salir"><span class="e">↩️</span><span class="n">Luego</span></button><button class="pieza" data-x="vista">${vistaBtn()}</button><button class="pieza grande" data-x="paso"><span class="e">${pasos[e].split(' ')[0]}</span><span class="n">${pasos[e].slice(3)}</span></button>`; return; }
      $('pista').innerHTML = dulceSel === 'quitar' ? 'Toca el dulce que quieras quitar 🧽' : dulceSel ? 'Toca la casita para pegar el dulce 🍬' : '<b>🍪 ¡Ya está armada!</b> Escojan dulces y péguenlos en la casita';
      b.innerHTML = `<button class="pieza" data-x="salir"><span class="e">✓</span><span class="n">Terminar</span></button><button class="pieza" data-x="vista">${vistaBtn()}</button><button class="pieza" data-x="deshacer"><span class="e">↩️</span><span class="n">Deshacer</span></button><button class="pieza${dulceSel === 'quitar' ? ' on' : ''}" data-x="quitar"><span class="e">🧽</span><span class="n">Quitar dulce</span></button>` + CAT_J.map(([k, e2]) => `<button class="pieza${dulceSel === k ? ' on' : ''}" data-k="${k}"><span class="e">${e2}</span><span class="n">${{ gomR: 'Gomita roja', gomV: 'Gomita verde', gomA: 'Gomita azul', gomAm: 'Gomita amarilla', menta: 'Menta', estrellaG: 'Galleta estrella', copo: 'Copo de glaseado', baston: 'Bastón' }[k]}</span></button>`).join('');
    }
    function tocarJengibre(ray) {
      if (!casitaJ || !dulceSel) return false;
      if (dulceSel === 'quitar') { const h2 = ray.intersectObjects([...dulcesJ.values()], true)[0]; if (h2) { let o = h2.object; while (o && !o.userData.dulceId) o = o.parent; if (o) { datos.poner(o.userData.dulceId, { borrado: true }); M.sonar('pop'); M.particulas('✨', h2.point, 4, .2); } } return true; }
      const h = ray.intersectObjects([...casitaJ.sup.paredes, ...casitaJ.sup.techo], false)[0]; if (!h) return true;
      const n = h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize(), p = h.point.clone().addScaledVector(n, .005);
      datos.poner('_jdulce_' + M.nuevoId(), { k: dulceSel, casa: st()._jengibre.t, p: p.toArray().map(v => +v.toFixed(3)), n: n.toArray().map(v => +v.toFixed(3)) });
      M.sonar('poner'); M.particulas('✨', p, 4, .2); return true;
    }

    /* ----- Cocinar juntos: recetas navideñas ----- */
    const RECETAS = RECETAS_V;
    function empezarReceta(r) {
      if (!gastar({ ingredientes: -2 })) { M.aviso('Necesitan 2 🥫 de despensa. Cómprenla en el súper o la despensa navideña por internet', 3800); M.sonar('error'); return; }
      datos.poner('_cocina', { r: r.id, paso: 0, toques: 0, t: Date.now() }); M.sonar('listo'); setTimeout(modoCocina, 50);
      M.aviso(`👩‍🍳 ¡A cocinar ${r.n.toLowerCase()}! Junto a la estufa, cualquiera de los dos va echando los ingredientes`, 4000);
      M.presencia({ vida: { acc: 'cocina' } });
    }
    function pasoCocina() {
      const c = st()._cocina; if (!c || c.borrado) return; const r = RECETAS.find(x => x.id === c.r);
      M.accion(yo, 'cocina', 1.2); herramienta(yo, { d: (RECETAS.find(x => x.id === c.r) || {}).sarten ? 'espatula' : 'cuchara' }, 1.2); M.sonar('poner');
      if (c.paso < r.ing.length) { M.particulas(r.ing[c.paso][0], encima(ESTUFA, 2.2), 4, .45); datos.poner('_cocina', Object.assign({}, c, { paso: c.paso + 1 })); }
      else if (c.toques < 5) { M.particulas('♨️', encima(ESTUFA, 2.2), 3, .4); datos.poner('_cocina', Object.assign({}, c, { toques: c.toques + 1 })); }
      else { progreso('receta'); datos.poner('_cocina', { borrado: true }); sumar('_basura', 1, 6); servir(r); gastar({ platos: 4 }); datos.poner('_trastes', { n: ((st()._trastes || {}).n || 0) + 2 }); M.sonar('listo'); M.aviso(`${r.e} ¡${r.n} lista! Llevando los platos a la mesa…`, 3000); }
      M.presencia({ vida: { acc: 'cocina' } });
    }
    // Cocinar en primera persona, frente a la estufa
    function modoCocina() {
      const c = st()._cocina; if (!c || c.borrado) return;
      panelAbierto = false; modo = 'cocina'; $('abajo').hidden = false; $('tabs').hidden = true;
      parar(yo); yo.raiz.position.set(ESTUFA[0] - .7, 0, ESTUFA[1] + .35); yo.raiz.rotation.y = MIRA; ponerPrimera(true, MIRA + Math.PI, .42);
      pintarModoCocina();
      $('bandeja').onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return; M.sonar('pop');
        if (b.dataset.x === 'salir') { salirModo(); return; }
        if (b.dataset.x === 'vista') { ponerPrimera(!primera, 0, primera ? .45 : .68); return; }
        if (b.dataset.x === 'paso') pasoCocina();
      };
    }
    function bandeja(r) { const g = new THREE.Group(); malla(geo('caja', .95, .04, .6), '#c98d3a', 0, 0, 0, g); for (const [x, z, id] of [[-.22, -.08, r.id], [.22, -.08, platoElla({ r: r.id, t: Date.now() })]]) { const pl = MN.platillo(id); pl.scale.setScalar(.5); pl.position.set(x, .03, z); g.add(pl); }
      if (['n1', 'n2', 'n3'].some(id => fam[id] && anios(id) >= 1 && anios(id) < 3)) { const pa = papilla(); pa.scale.setScalar(.55); pa.position.set(0, .03, .18); g.add(pa); } return g; }
    function llevarBandeja(av, r) { if (av.p.bandeja) { av.raiz.remove(av.p.bandeja); av.p.bandeja = null; } if (r) { const b = bandeja(r); b.position.set(0, 1.02, .5); av.raiz.add(b); av.p.bandeja = b; } }
    M.animar(() => { for (const av of [yo, el]) if (av.p && av.p.bandeja) { av.p.brazoD.rotation.set(-1.35, 0, -.18); av.p.brazoI.rotation.set(-1.35, 0, .18); } });
    function servir(r) {
      ocupado = 'sirve'; llevarBandeja(yo, r); M.presencia({ vida: { acc: 'sirveV', r: r.id } });
      const [ax, az] = libreCerca(6, 1.7);
      const fin = () => { llevarBandeja(yo, null); M.presencia({ vida: { acc: 'sirveV' } }); if (ocupado === 'sirve') ocupado = null; datos.poner('_mesa', { r: r.id, t: Date.now() }); M.sonar('pop'); M.particulas('✨', V3(6, 1.6, 4.2), 10, .5); M.aviso('🍽️ ¡La mesa está servida! Siéntense para comer 🪑', 3200); };
      setTimeout(() => irA(yo, ax, az, () => { yo.raiz.rotation.y = 0; M.accion(yo, 'recoge', .9); setTimeout(fin, 650); }), 250);
      setTimeout(() => { if (ocupado === 'sirve') fin(); }, 15000);
    }
    function pintarModoCocina() {
      if (modo !== 'cocina') return;
      const c = st()._cocina, b = $('bandeja');
      if (!c || c.borrado) { salirModo(); return; }
      const r = RECETAS.find(x => x.id === c.r);
      const [e, n] = c.paso < r.ing.length ? [r.ing[c.paso][0], `Echar ${r.ing[c.paso][1]}`] : c.toques < 5 ? ['🥄', `${r.paso} (${c.toques + 1}/6)`] : ['🍽️', `¡Servir ${r.n.toLowerCase()}!`];
      $('pista').innerHTML = `<b>${r.e} ${r.n}</b> · ${c.paso < r.ing.length ? `Ingrediente ${c.paso + 1} de ${r.ing.length}` : 'Ya casi…'} (los dos pueden ayudar)`;
      b.innerHTML = `<button class="pieza" data-x="salir"><span class="e">↩️</span><span class="n">Salir</span></button><button class="pieza" data-x="vista">${vistaBtn()}</button><button class="pieza grande" data-x="paso"><span class="e">${e}</span><span class="n">${n}</span></button>`;
    }
    let platilloMesa = null; const SENT_NINA = { n1: .56, n2: .6 };
    // Platos servidos en la mesa: uno para ti, otro para ella si está jugando, y uno por cada niña que esté en casa
    const LUGAR_MESA = { lalito: [5.2, 3.5], brittani: [6.8, 3.5], n1: [4.75, 4.2], n2: [7.25, 4.2], n3: [6, 4.8] };
    let firmaMesa = '';
    // A Brittybee no le gusta el pescado: su plato siempre es uno de sus favoritos
    const TAU = Math.PI * 2, PLATOS_ELLA = ['enchiladas', 'espagueti', 'quesadillas', 'taquitos', 'chilaquiles'];
    const platoElla = (m) => m.r && m.r !== 'bacalao' && m.r !== 'romeritos' ? m.r : PLATOS_ELLA[Math.abs(Math.floor((m.t || 0) / 1000)) % PLATOS_ELLA.length];
    // En qué silla está sentado alguien (o null)
    const asientoDe = (av) => av && av.raiz.visible && (av.base === 'sentada' || av.base === 'comeSentada') ? SILLAS_C.find(c => Math.hypot(av.raiz.position.x - c.sx, av.raiz.position.z - c.sz) < .45) || null : null;
    const enCasaN = (id) => fam[id] && (!(st()[id] || {}).lugar || (st()[id] || {}).lugar === 'casa');
    const otroActivo = () => !!(M.enLinea() && M.otro && M.otro.escena === 'vida' && !trabajando(otroPerfil()));
    // Platos: cada quien en su silla; las bebés con su papilla en un platito
    function quienesMesa() {
      const q = [], usadas = new Set(Object.entries(SILLA_NINA).filter(([id]) => fam[id]).map(([, k]) => k));
      const pf = [[M.PERFIL, yo], ...(otroActivo() ? [[otroPerfil(), el]] : [])];
      for (const [id, av] of pf) { const c = asientoDe(av); if (c) { q.push([id, c.i]); usadas.add(c.i); } }
      for (const [id] of pf) if (!q.some(x => x[0] === id)) { const k = [3, 5, 0, 1, 2, 4].find(k => !usadas.has(k)); q.push([id, k]); usadas.add(k); }
      for (const id of ['n1', 'n2', 'n3']) if (enCasaN(id)) q.push([id, SILLA_NINA[id]]);
      return q;
    }
    function papilla() { const g = new THREE.Group(); malla(geo('cil', .2, .14, .12, 18), '#ffffff', 0, .06, 0, g); malla(geo('cil', .2, .2, .02, 18), '#ffb8d2', 0, .12, 0, g); const pu = malla(geo('esf', 1, 14, 8, 0, TAU, 0, Math.PI / 2), '#f5a54a', 0, .1, 0, g); pu.scale.set(.17, .07, .17); const pv = malla(geo('esf', 1, 12, 8, 0, TAU, 0, Math.PI / 2), '#9fcf5a', .06, .13, .04, g); pv.scale.set(.07, .03, .07); const cu = malla(geo('caja', .03, .015, .26), '#ffd1e6', .12, .18, 0, g); cu.rotation.x = -.3; return g; }
    function pintarMesa() {
      if (platilloMesa) { S.remove(platilloMesa); platilloMesa = null; } const m = st()._mesa; firmaMesa = ''; if (!m || m.borrado) return;
      platilloMesa = new THREE.Group(); S.add(platilloMesa);
      const q = quienesMesa(); firmaMesa = JSON.stringify(q);
      for (const [id, k] of q) { if (fam[id] && anios(id) < 1) continue; const c = SILLAS_C[k], bebe = !!fam[id] && anios(id) < 3, off = Math.abs(Math.sin(c.r)) > .5 ? .55 : .95;
        const pl = bebe ? papilla() : MN.platillo(id === 'brittani' ? platoElla(m) : m.r); if (bebe) pl.position.set(c.ax + Math.sin(c.r) * .42, 1.6, c.az + Math.cos(c.r) * .42); else pl.position.set(c.x + Math.sin(c.r) * off, 1.15, c.z + Math.cos(c.r) * off); pl.scale.setScalar(bebe ? .8 : .72); platilloMesa.add(pl); }
    }
    M.animar((t) => { if (platilloMesa && Math.floor(t * 2) % 4 === 0 && JSON.stringify(quienesMesa()) !== firmaMesa) pintarMesa(); });
    pintarMesa();
    // Tenedor con un bocado en la mano derecha (para comer sentados a la mesa)
    function tenedorEn(av) {
      if (!av.p || !av.p.brazoD) return null; if (av.p.tenedor) return av.p.tenedor;
      const g = new THREE.Group(), metal = new THREE.MeshPhongMaterial({ color: '#d9dde4', shininess: 90 });
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(.02, .016, .34, 8), metal)); g.children[0].position.y = .1;   // el mango sale del puño
      malla(geo('caja', .09, .03, .014), metal, 0, .28, 0, g); for (const x of [-.033, -.011, .011, .033]) { const d = new THREE.Mesh(new THREE.BoxGeometry(.01, .11, .01), metal); d.position.set(x, .35, 0); g.add(d); }
      const bocado = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), new THREE.MeshLambertMaterial({ color: '#c8743a' })); bocado.position.set(0, .38, .03); g.add(bocado); g.userData.bocado = bocado;
      g.position.set(0, -.47, .03); g.visible = false; av.p.brazoD.add(g); av.p.tenedor = g; return g;
    }
    // Comer sentado: el brazo baja al plato, toma un bocado, lo lleva a la boca y mastica
    const suave = (x) => x * x * (3 - 2 * x);
    M.animar(() => { for (const av of [yo, ...Object.values(fam), el]) { const p = av.p, tn = p && (av.base === 'comeSentada' ? tenedorEn(av) : p.tenedor); if (!tn) continue; const comiendo = av.base === 'comeSentada' && !av.destino; tn.visible = comiendo; if (!comiendo) { if (p.cucharaB) p.cucharaB.visible = false; continue; }
      if (av.alimentada || bebeCargada(av)) { tn.visible = false; p.piernaI.rotation.set(-1.45, 0, 0); p.piernaD.rotation.set(-1.45, 0, 0);
        if (av.alimentada) { const u = (av.t * .075) % 1; p.brazoD.rotation.set(-.9, 0, -.15); p.brazoI.rotation.set(-.9, 0, .15); if (p.cabeza) p.cabeza.rotation.set(u > .2 && u < .4 ? -.12 : .05, 0, 0); }
        continue; }
      const c = (av.t * .075) % 1;   // un ciclo ≈ 2.2 s
      const f = c < .25 ? suave(c / .25) : c < .5 ? 1 : c < .72 ? 1 - suave((c - .5) / .22) : 0;
      p.piernaI.rotation.set(-1.45, 0, 0); p.piernaD.rotation.set(-1.45, 0, 0); p.cuerpo.position.y = 0; p.cuerpo.rotation.set(.06, 0, 0);
      const bb = bebeIzq(av), alimenta = bb && Math.floor(av.t * .075) % 2 === 1, lat = bb ? (bb.raiz.position.x - av.raiz.position.x) * Math.cos(av.raiz.rotation.y) - (bb.raiz.position.z - av.raiz.position.z) * Math.sin(av.raiz.rotation.y) : 0, ladoD = lat >= 0, cu = bb ? cucharaEn(av, ladoD) : p.cucharaB;
      if (cu) cu.visible = !!alimenta;
      if (alimenta) {   // le da una cucharada de papilla a la bebé que tiene a su izquierda
        tn.visible = false; const ab = Math.min(1, Math.abs(lat) / 1.4);
        if (ladoD) { p.brazoI.rotation.set(-1.05, 0, .12); p.brazoD.rotation.set(-1.25 - f * .35, 0, .1 + f * .85 * ab); } else { p.brazoD.rotation.set(-1.05, 0, -.12); p.brazoI.rotation.set(-1.25 - f * .35, 0, -.1 - f * .85 * ab); }
        if (p.cabeza) p.cabeza.rotation.set(.12, (ladoD ? -1 : 1) * f * .55 * ab, 0);
        if (c > .3 && c < .32 && !av.cuchDada) { av.cuchDada = 1; M.particulas('💞', bb.raiz.position.clone().setY(bb.raiz.position.y + .9), 2, .25); } if (c > .5) av.cuchDada = 0;
        continue; }
      p.brazoD.rotation.set(-1.2 - f * 1.45, 0, -.35 - f * .5);
      p.brazoI.rotation.set(-1.05, 0, .12);
      tn.rotation.set(-Math.PI + f * 1.85, 0, -f * .35);
      if (p.cabeza) p.cabeza.rotation.set(c >= .25 && c < .5 ? .02 + Math.abs(Math.sin(c * 75)) * .07 : .2 - f * .18, 0, 0);
      tn.userData.bocado.visible = c >= .72 || c < .27; } });
    let finCena = null;
    const ALTO_SILLITA = 1.2;
    function darBiberonMesa(a) {
      const ya = bebeCargada(yo); if (ya && ya !== a) return;
      ponerBebe(a, 'brazos', { quien: yo }); cambiar(a.m.id, { hambre: 100, feliz: 30 });
      const dale = (n) => { visualBebe(a, 'comer', yo); M.presencia({ vida: { acc: 'bebeAcc', q: a.m.id, k: 'comer' } }); if (n > 1) setTimeout(() => dale(n - 1), 4300); };
      setTimeout(() => dale(2), 300);
    }
    // A la niña de 1 a 3 años le da de comer quien de los dos esté sentado más cerca de ella
    function bebeIzq(av) { const c = asientoDe(av); if (!c) return null;
      for (const [id, k] of Object.entries(SILLA_NINA)) { const a = fam[id]; if (!(a && a.alimentada && a.base === 'comeSentada' && !a.destino)) continue;
        const sc = SILLAS_C[k], d = (q) => { const cq = asientoDe(q); return cq ? Math.hypot(cq.x - sc.x, cq.z - sc.z) : 99; };
        const yoD = d(yo), elD = d(el), mio = av === yo ? yoD <= elD : elD < yoD; if (mio) return a; } return null; }
    function cucharaEn(av, ladoD = true) { const br = ladoD ? av.p.brazoD : av.p.brazoI; if (av.p.cucharaB) { if (av.p.cucharaB.parent !== br) br.add(av.p.cucharaB); return av.p.cucharaB; } const g = new THREE.Group(); malla(geo('caja', .025, .3, .02), '#ff9ec4', 0, .12, 0, g); const b = malla(geo('esf', .045, 10, 8), '#ff9ec4', 0, .29, .01, g); b.scale.set(1, .5, 1.3); malla(geo('esf', .035, 8, 6), '#f5a54a', 0, .3, .03, g); g.position.set(0, -.47, .03); g.rotation.x = -1.2; br.add(g); av.p.cucharaB = g; return g; }
    function sentarAComer(av, x, z, ry, alto) { av.raiz.position.set(x, 0, z); av.raiz.rotation.y = ry; av.mirar = ry; av.base = 'comeSentada'; av.hasta = 0; av.p.g.position.y = alto; tenedorEn(av); }
    // ¿Ya están todos sentados? (si el otro está trabajando o no está jugando, no se le espera)
    function faltanMesa() { const f = []; if (!asientoDe(yo)) f.push(M.PERFIL); if (otroActivo() && !asientoDe(el)) f.push(otroPerfil()); return f; }
    function sentarMesa(c) {
      parar(yo); ocupado = 'sentado'; sentado = { mesa: c, x: c.x, z: c.z, ry: c.r + Math.PI }; if (corriendo) ponerCorrer(false);
      const [ax, az] = libreCerca(c.x - Math.sin(c.r) * .85, c.z - Math.cos(c.r) * .85);
      irA(yo, ax, az, () => { if (!sentado || sentado.mesa !== c) return; yo.raiz.position.set(c.sx, 0, c.sz); yo.raiz.rotation.y = c.r; yo.mirar = c.r; yo.base = 'sentada'; yo.p.g.position.y = .3; M.sonar('pop');
        const f = faltanMesa(); if (st()._mesa && !st()._mesa.borrado) M.aviso(f.length ? `🪑 Esperando a que se siente ${M.NOMBRES[f[0]]}…` : '🍽️ ¡Ya están todos! A comer 😋', 2600); });
    }
    function comerMesa(remoto) {
      const c = asientoDe(yo); if (!c || ocupado === 'comer') return;
      if (!remoto && atrasado('trastes')) { M.aviso('🧽 Para poder comer, primero laven los trastes 💞', 3500); return; }
      if (!remoto) { manosLibres('sillaAlta'); for (const a of Object.values(fam)) if (a.p && enCasaN(a.m.id)) cambiar(a.m.id, { hambre: 100, feliz: 30 }); M.presencia({ vida: { acc: 'cena2' } }); }
      const avDe = (pf) => pf === M.PERFIL ? yo : el, quienBib = 'brittani';   // de 0 a 1 año el biberón se lo da su mamá
      for (const a of Object.values(fam)) if (a.p && enCasaN(a.m.id)) { if (/^n\d$/.test(a.m.id) && anios(a.m.id) < 1) { if (quienBib === M.PERFIL) darBiberonMesa(a); } else hacer(a.m.id, 'comer', null); }
      ocupado = 'comer'; sentarAComer(yo, c.sx, c.sz, c.r, .3); M.sonar('campana'); M.aviso('🍽️ ¡Provecho, familia! 💞', 2600);
      const terminar = () => { clearTimeout(finCena); finCena = null; if (yo.base === 'comeSentada') { yo.base = 'sentada'; yo.p.g.position.y = .3; } if (ocupado === 'comer') ocupado = 'sentado'; if (!remoto) datos.poner('_mesa', { borrado: true }); M.particulas('💞', V3(6, 2.4, 4.2), 12, .5); M.aviso('😋 ¡Qué rico estuvo!', 2200); };
      finCena = setTimeout(terminar, 11000);
    }

    /* ----- Las mascotas: entrenamiento y cuidados ----- */
    const PIPI = [-13.2, 10.6], ARENERO = [10.3, -2.75], TRUCOS = [['sentarse', '🐕', 'Sentarse'], ['pata', '🐾', 'Dar la patita'], ['rodar', '🔄', 'Rodar'], ['saltar', '⬆️', 'Saltar']];
    const entr = (id) => Object.assign({ bano: 0, horario: 0, trucos: [] }, (st()[id] || {}).entr || {});
    function ponerEntr(id, c) { const e = entr(id); for (const [k, v] of Object.entries(c)) e[k] = typeof v === 'number' ? Math.max(0, Math.min(100, v)) : v; datos.poner(id, Object.assign({}, st()[id] || {}, { entr: e })); }
    // El rinconcito del baño afuera y el arenero
    { const pasto = new THREE.Mesh(geo('circ', 1.6, 20), mat('#7cbf5a')); pasto.rotation.x = -Math.PI / 2; pasto.position.set(PIPI[0], .03, PIPI[1]); S.add(pasto); }
    const arenero = new THREE.Group(); malla(geo('caja', 1.1, .3, .8), '#7fb2ec', 0, .15, 0, arenero); malla(geo('caja', 1, .05, .7), '#e8d6a8', 0, .29, 0, arenero); arenero.position.set(ARENERO[0], 0, ARENERO[1]); S.add(arenero);
    const sucioArenero = new THREE.Group(); arenero.add(sucioArenero);
    const pintarArenero = () => { arenero.visible = !!fam.gato; sucioArenero.clear(); const n = Math.min(4, (st()._arenero || {}).n || 0); for (let i = 0; i < n; i++) malla(geo('esf', .07, 8, 6), '#6e4426', -.3 + i * .2, .33, (i % 2) * .15 - .07, sucioArenero); };
    pintarArenero();
    // Trucos: animación sobre el cuerpo de la mascota
    function animTruco(a, truco, dur = 2.2) {
      const g = a.raiz.children[0] && a.raiz.children[0].children[0]; if (!g) return; const t0 = M.reloj;
      const pata = g.children.filter(o => o.isMesh && o.position.x > .2 && o.position.y < .4).sort((x, y) => y.position.z - x.position.z)[0];
      const f = () => { const u = Math.min(1, (M.reloj - t0) / dur), s2 = Math.sin(u * Math.PI);
        if (truco === 'sentarse') { g.rotation.z = .55 * s2; g.position.y = -.08 * s2; }
        else if (truco === 'pata' && pata) { g.rotation.z = .3 * s2; pata.rotation.z = 1.4 * s2; }
        else if (truco === 'rodar') { g.rotation.x = u * Math.PI * 2; g.position.y = .15 * s2; }
        else if (truco === 'saltar') { g.position.y = 1.1 * Math.abs(Math.sin(u * Math.PI * 2)); }
        if (u >= 1) { g.rotation.set(0, 0, 0); g.position.y = 0; if (pata) pata.rotation.z = 0; a.trucoF = null; } };
      a.trucoF = f; M.animar(() => { if (a.trucoF === f) f(); });
    }
    function entrenarTruco(id) {
      const a = fam[id], e = entr(id), p = $('tienda'), quedan = TRUCOS.filter(t => !e.trucos.includes(t[0]));
      if (!quedan.length) { M.aviso(`⭐ ¡${nombre(id)} ya se sabe todos los trucos!`); return; }
      p.hidden = false;
      p.innerHTML = `<div class="caja"><h3>🎓 ¿Qué le enseñamos a ${nombre(id)}?</h3><p>Cuando lo haga, dale su premio rápido 🦴 (3 veces y lo aprende)</p><div class="lista">${quedan.map(([k, e2, n]) => `<button data-t="${k}"><span>${e2}</span><b>${n}</b></button>`).join('')}</div><button class="cerrar">Luego</button></div>`;
      p.querySelector('.cerrar').onclick = () => { p.hidden = true; };
      p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { p.hidden = true; clase(id, b.dataset.t); });
    }
    function clase(id, truco) {
      const a = fam[id], panel = $('pesca'), [, e2, n] = TRUCOS.find(t => t[0] === truco); let bien = 0, ronda = 0;
      ocupado = 'truco'; parar(yo); const ap = a.raiz.position; irA(yo, ap.x + 1.6, ap.z + .6, () => { const d = V3(ap.x - yo.raiz.position.x, 0, ap.z - yo.raiz.position.z); yo.raiz.rotation.y = Math.atan2(d.x, d.z); });
      const otra = () => {
        if (ronda >= 5 || bien >= 3) {
          panel.className = ''; panel.onclick = null;
          if (bien >= 3) { ponerEntr(id, { trucos: [...entr(id).trucos, truco] }); cambiar(id, { feliz: 100 }); panel.innerHTML = `🎉 ¡${nombre(id)} aprendió a ${n.toLowerCase()}! ${e2}`; M.sonar('listo'); M.particulas('⭐', a.raiz.position.clone().setY(1.4), 10, .45); }
          else panel.innerHTML = `😅 Casi… ${nombre(id)} necesita practicar más`;
          setTimeout(() => { panel.hidden = true; ocupado = null; }, 2400); return;
        }
        ronda++; panel.hidden = false; panel.className = ''; panel.innerHTML = `🎓 ${n} · Ronda ${ronda} · Aciertos ${bien}/3<small>Dile "¡${n.toLowerCase()}!" y espera…</small>`; M.accion(yo, 'saluda', 1);
        setTimeout(() => {
          animTruco(a, truco, 1.6); M.presencia({ vida: { q: id, acc: 'trucoAnim', t: truco } });
          panel.className = 'pica'; panel.innerHTML = `🦴 ¡Lo hizo! ¡Dale su premio!`; let ok = false;
          panel.onclick = () => { if (ok) return; ok = true; bien++; M.sonar('poner'); M.particulas('💞', a.raiz.position.clone().setY(1.2), 5, .35); panel.className = ''; setTimeout(otra, 700); };
          setTimeout(() => { if (!ok) { ok = true; panel.className = ''; M.sonar('error'); setTimeout(otra, 500); } }, 1300);
        }, 1000 + Math.random() * 1600);
      };
      otra();
    }
    // Accidentes: si no sabe ir al baño y ya no aguanta, se hace en la casa
    let tAcc = 0;
    M.animar((t) => {
      if (t - tAcc < 2) return; tAcc = t;
      for (const id of ['perro', 'gato']) {
        const a = fam[id]; if (!a || a.enViaje || !a.raiz.visible) continue;
        const v = valores(id), e = entr(id);
        if (v.bano > 14) continue;
        if (e.bano >= 100) { if (!a.yendoSolo) { a.yendoSolo = true; cambiar(id, { bano: 100 }); hacer(id, 'bano', null); M.aviso(`👏 ¡${nombre(id)} fue solito al ${id === 'gato' ? 'arenero' : 'baño'}!`, 3000); setTimeout(() => { a.yendoSolo = false; }, 8000); } continue; }
        const p = a.raiz.position, k = '_tiradero_acc' + id + Math.floor(Date.now() / 60000);
        if (st()[k]) continue;
        cambiar(id, { bano: 100, feliz: -10 }, { entr: Object.assign(e, { bano: Math.max(0, e.bano - 5) }) });
        datos.poner(k, { x: +p.x.toFixed(2), z: +p.z.toFixed(2), tipo: Math.random() < .5 ? 'pipi' : 'popo', r: 0 });
        M.aviso(`😬 ¡Ay no! ${nombre(id)} se hizo en la casa… hay que limpiar y enseñarle ${id === 'gato' ? 'a usar su arenero' : 'a ir al baño afuera'}`, 4000);
      }
    });
    // Horario de comida: 8 am y 6 pm
    const HORAS_COMIDA = [8, 18];
    const aTiempo = () => { const h = reloj().hora; return HORAS_COMIDA.some(x => Math.abs(h - x) < 1.2); };

    /* ================= MISIONES DEL DÍA Y TRABAJOS ================= */
    const MISIONES = [
      { id: 'pesca', n: 'Pesca 3 pescados en el lago', e: '🎣', meta: 3, pago: 60 },
      { id: 'limpio', n: 'Recoge 4 tiraderos de la casa', e: '🧹', meta: 4, pago: 50 },
      { id: 'receta', n: 'Cocinen juntos una receta navideña', e: '👩‍🍳', meta: 1, pago: 80 },
      { id: 'kinder', n: 'Lleva a las niñas al kínder a tiempo (antes de 8:45)', e: '🎒', meta: 1, pago: 100, req: () => Object.values(fam).some(a => a.tipo === 'nina' && anios(a.m.id) >= 3) },
      { id: 'super', n: 'Hagan una compra en el súper', e: '🛒', meta: 1, pago: 40 },
      { id: 'mascota', n: 'Saca a pasear o al baño a tu mascota 2 veces', e: '🐾', meta: 2, pago: 50, req: () => !!(fam.perro || fam.gato) },
      { id: 'reparto', n: 'Termina un trabajo de repartidor', e: '📦', meta: 1, pago: 120 },
      { id: 'decorar', n: 'Pongan 5 adornos navideños', e: '🎄', meta: 5, pago: 60 },
      { id: 'banar', n: 'Baña a las niñas 2 veces', e: '🛁', meta: 2, pago: 50, req: () => Object.values(fam).some(a => a.p) },
      { id: 'trastes', n: 'Lava los trastes', e: '🧽', meta: 1, pago: 30 },
      { id: 'ropa', n: 'Estrena ropa en la boutique', e: '👗', meta: 1, pago: 40 },
      { id: 'juguete', n: 'Compra un juguete para las niñas', e: '🧸', meta: 1, pago: 40, req: () => Object.values(fam).some(a => a.p) },
    ];
    function misionesHoy() {
      const d = reloj().dia, r = azar(d * 7919 + 13), pool = MISIONES.filter(m => !m.req || m.req()), hoy = [];
      while (hoy.length < 4 && pool.length) hoy.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
      return { d, hoy };
    }
    const estMis = () => { const { d } = misionesHoy(); return Object.assign({ prog: {}, cobrado: {} }, st()['_mis_' + d] || {}); };
    function progreso(ev, n = 1) {
      const { d, hoy } = misionesHoy(), m = hoy.find(x => x.id === ev); if (!m) return;
      const e = estMis(), antes = e.prog[ev] || 0; if (antes >= m.meta) return;
      e.prog = Object.assign({}, e.prog, { [ev]: Math.min(m.meta, antes + n) }); datos.poner('_mis_' + d, { prog: e.prog, cobrado: e.cobrado });
      if (e.prog[ev] >= m.meta) { M.sonar('campana'); M.aviso(`📋 ¡Misión cumplida! ${m.e} ${m.n} · Cóbrala en "Misiones" (+$${m.pago})`, 4200); }
    }
    function panelMisiones() {
      const p = $('tienda'), { d, hoy } = misionesHoy(), e = estMis(); p.hidden = false;
      p.innerHTML = `<div class="caja"><h3>📋 Misiones de hoy</h3><p>${DIAS[(d + 2) % 7]} · Cumplan las misiones y ganen dinero 💵</p>
        ${hoy.map(m => { const v = e.prog[m.id] || 0, listo = v >= m.meta, cob = e.cobrado[m.id]; return `<div style="display:grid;grid-template-columns:36px 1fr auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px dashed #e0d6c8"><span style="font-size:26px">${m.e}</span><div><b style="font:900 14px var(--font)">${m.n}</b><div style="height:8px;border-radius:4px;background:#eee;margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:${v / m.meta * 100}%;background:${listo ? '#3cb371' : '#ffb238'}"></i></div><small style="color:#5d6186;font-weight:800">${v}/${m.meta} · $${m.pago}</small></div>${cob ? '<b style="color:#3cb371">✓ Cobrada</b>' : listo ? `<button data-c="${m.id}" style="font:900 13px var(--font);background:var(--verde);color:#fff;border:2px solid var(--ink);border-radius:999px;padding:6px 10px">Cobrar $${m.pago}</button>` : ''}</div>`; }).join('')}
        <p style="margin-top:10px;font-size:13px">🤖 Trabajos: Lalito trabaja en su empresa de robótica ($5000 por turno), y cualquiera puede hacer repartos (en la oficina del pueblo).</p><button class="cerrar">Cerrar</button></div>`;
      p.querySelector('.cerrar').onclick = () => { p.hidden = true; };
      p.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const m = MISIONES.find(x => x.id === b.dataset.c), e2 = estMis(); if (e2.cobrado[m.id]) return; e2.cobrado = Object.assign({}, e2.cobrado, { [m.id]: true }); datos.poner('_mis_' + d, { prog: e2.prog, cobrado: e2.cobrado }); gastar({ dinero: m.pago }); M.sonar('listo'); M.particulas('💵', yo.raiz.position.clone().setY(2.4), 10, .5); panelMisiones(); });
    }
    $('bMisiones').onclick = () => { menuHud(false); M.sonar('pop'); panelMisiones(); };
    // Ir a la cochera y Bailar: dentro del menú ☰ (debajo de Misiones), solo cuando se puede
    const extraBtn = (id, txt, top, k) => { const b = document.createElement('button'); b.id = id; b.textContent = txt; b.style.cssText = `position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + ${top}px);font:900 14px var(--font);background:#fff;color:var(--ink);border:3px solid var(--ink);border-radius:999px;padding:7px 12px;box-shadow:0 3px 0 var(--ink);z-index:6;display:none`;
      b.onclick = () => { menuHud(false); M.sonar('pop'); const f = menuExtra[k]; if (f) f(); }; $('bMisiones').parentNode.appendChild(b); return b; };
    const bCoch = extraBtn('bCochera', '🚗 Ir a la cochera', 192, 'cochera'), bBaile = extraBtn('bBailar', '💃 Bailar nuestra canción', 192, 'bailar');
    M.animar(() => { const abierto = document.body.classList.contains('menuHud') && !document.body.classList.contains('manejando'); let top = 192;
      for (const [b, k] of [[bCoch, 'cochera'], [bBaile, 'bailar']]) { const v = abierto && !!menuExtra[k]; b.style.display = v ? 'block' : 'none'; if (v) { b.style.top = `calc(env(safe-area-inset-top,0px) + ${top}px)`; top += 46; } } });
    function menuHud(si) { document.body.classList.toggle('menuHud', si); }
    $('bMenu').onclick = (e) => { e.stopPropagation(); menuHud(!document.body.classList.contains('menuHud')); M.sonar('pop'); };
    $('hInv').onclick = (e) => { e.stopPropagation(); $('hInv').classList.toggle('abierto'); M.sonar('pop'); };
    document.addEventListener('pointerdown', (e) => { if (!e.target.closest || !e.target.closest('#bMenu,#bFamilia,#bDecorar,#bMisiones,#bCochera,#bBailar')) menuHud(false); if (!e.target.closest || !e.target.closest('#hInv')) $('hInv').classList.remove('abierto'); });
    // Trabajo de repartidor: llevar paquetes por el pueblo (con carro o caminando)
    const DESTINOS = [['la casa azul', 52, CALLE_Z + 6.5], ['la casa rosa', 64, CALLE_Z + 6.5], ['la casa crema', 40, CALLE_Z + 6.5], ['el kínder', TIENDA.kinder.x, FRENTE_Z - 2], ['el hospital', TIENDA.hospital.x, FRENTE_Z - 2], ['el súper', SX, CALLE_Z - 2.6], ['la juguetería', JX, CALLE_Z - 2.6], ['la boutique', BX, CALLE_Z - 2.6], ['el refugio', RX, CALLE_Z - 2.6], ['Casa Esperanza', AX, CALLE_Z - 2.6], ['la entrada del bosque', CAMINO_X, CALLE_Z - 2]];
    let reparto = null;
    const marca = new THREE.Group(); { const col = new THREE.Mesh(geo('cil', 1.6, 1.6, 40, 20, true), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false })); col.position.y = 20; marca.add(col); const anillo = new THREE.Mesh(geo('toro', 1.8, .12, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd34d })); anillo.rotation.x = Math.PI / 2; anillo.position.y = .2; marca.add(anillo); const caja = new THREE.Sprite(new THREE.SpriteMaterial({ map: texEmoji('📦', 96), transparent: true })); caja.scale.setScalar(1.6); caja.position.y = 3; marca.add(caja); marca.userData.caja = caja; }
    marca.visible = false; S.add(marca);
    function iniciarReparto() {
      if (reparto) return; const r = azar(Date.now() & 0xffff), lista = DESTINOS.slice(), paradas = [];
      while (paradas.length < 3) paradas.push(lista.splice(Math.floor(r() * lista.length), 1)[0]);
      reparto = { paradas, i: 0 }; marca.visible = true; ponerMarca();
      M.sonar('campana'); M.aviso(`📦 ¡Trabajo de repartidor! Lleva el paquete a ${paradas[0][0]} (sigue la luz amarilla)`, 4500);
    }
    const ponerMarca = () => { const [, x, z] = reparto.paradas[reparto.i]; marca.position.set(x, 0, z); };
    M.animar((t) => {
      if (!reparto) return; marca.userData.caja.position.y = 3 + Math.sin(t * 3) * .3;
      const o = manejando ? V3(manejando.x, 0, manejando.z) : yo.raiz.position, [, x, z] = reparto.paradas[reparto.i];
      if (Math.hypot(o.x - x, o.z - z) > 6.5) return;
      M.sonar('listo'); M.particulas('📦', V3(x, 2, z), 8, .5);
      if (reparto.i + 1 >= reparto.paradas.length) { reparto = null; marca.visible = false; gastar({ dinero: 80 }); progreso('reparto'); M.aviso('💵 ¡Terminaste los repartos! Ganaste $160', 4000); return; }
      reparto.i++; gastar({ dinero: 40 });
      ponerMarca(); M.aviso(`📦 ¡Entregado! +$40 · Ahora a ${reparto.paradas[reparto.i][0]} (${reparto.i + 1}/3)`, 3500);
    });

    /* ================= DÍA Y NOCHE ================= */
    const cielo = new THREE.Color(), CD = new THREE.Color('#b9d3ee'), CN = new THREE.Color('#141a3a'), CA = new THREE.Color('#ffb38a');
    let ultHora = reloj().hora;
    M.animar(() => {
      const c = reloj(), h = c.hora;
      const luz = h < 6.5 || h > 20.5 ? 0 : h < 8 ? (h - 6.5) / 1.5 : h > 18.5 ? (20.5 - h) / 2 : 1;
      cielo.copy(CN).lerp(CD, luz); if (h > 17.5 && h < 20.5) cielo.lerp(CA, Math.sin((h - 17.5) / 3 * Math.PI) * .35);
      S.background.copy(cielo); S.fog.color.copy(cielo);
      M.sol.intensity = .1 + luz * .6; M.hemi.intensity = .2 + luz * .4; M.amb.intensity = .18 + luz * .14;
      for (const l of lucesCasa) l.intensity = luz > .6 ? .45 : .75;
      for (const l of farolas) l.intensity = luz < .5 ? 1.1 : 0;
      // Avisos de la hora
      const cruza = (x) => ultHora < x && h >= x;
      for (const hc of HORAS_COMIDA) if (cruza(hc)) for (const id of ['perro', 'gato']) { const a = fam[id]; if (!a || a.enViaje) continue; if (entr(id).horario >= 100) { const plM = platosMascotas[id === 'gato' ? 0 : 1]; irA(a, plM.position.x, plM.position.z - .75, () => { a.raiz.rotation.y = 0; M.burbuja(a.raiz, '¡Ya es hora! 🍽️', 3000, 1.6); }); M.aviso(`🍽️ ${nombre(id)} ya está esperando junto a su plato`, 3500); } else M.aviso(`🍽️ Son las ${hc > 12 ? hc - 12 + ' pm' : hc + ' am'}: hora de comer de ${nombre(id)}`, 3500); }
      const ninasKinder = Object.values(fam).filter(a => a.tipo === 'nina' && anios(a.m.id) >= 3);   // el kínder es desde los 3 años
      if (cruza(21) && Object.values(fam).some(a => (a.tipo === 'nina' || a.tipo === 'bebe') && !(st()[a.m.id] || {}).duerme)) { M.aviso('🌙 Ya son las 9 de la noche: hay que llevar a dormir a las niñas 😴', 5000); M.sonar('campana'); }
      if (ninasKinder.length) {
        if (cruza(KINDER_ABRE)) M.aviso('🎒 ¡Ya casi es hora del kínder! Entran a las 8:30', 4000);
        if (cruza(KINDER_SALE)) { M.aviso('🏫 ¡Ya es la 1! Hay que ir por las niñas al kínder', 4500); M.sonar('campana'); }
      }
      ultHora = h;
    });
    // La sombra del sol sigue al jugador
    M.animar(() => { const o = manejando ? V3(manejando.x, 0, manejando.z) : yo.raiz.position; M.sol.position.set(o.x + 14, 26, o.z + 18); M.sol.target.position.set(o.x, 0, o.z); });
    Object.assign(M.sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 90 }); M.sol.shadow.camera.updateProjectionMatrix();

    /* ================= LO QUE PUEDES HACER AHORITA ================= */
    const btnA = $('ctxA'), btnB = $('ctxB');
    let ctx = [];
    const menuExtra = { cochera: null, bailar: null };   // opciones que viven en el menú ☰
    function contexto() {
      const c = reloj(), e = etapa(), op = []; menuExtra.cochera = menuExtra.bailar = null;
      if (ocupado === 'sentado') {
        if (sentado && sentado.mesa && asientoDe(yo) && st()._mesa && !st()._mesa.borrado) { const f = faltanMesa(); return [f.length ? ['⏳', `Esperando a ${M.NOMBRES[f[0]]}`, () => M.aviso(`🪑 Cuando ${M.NOMBRES[f[0]]} se siente, ya pueden comer`)] : ['🍽️', '¡A comer!', () => comerMesa()], ['🧍', 'Levantarme', levantarse]]; }
        return [['🧍', 'Levantarme', levantarse]];
      }
      if (cargadaPor) return [['⬇️', 'Bájame', () => bajarPareja()]];
      const escalerasOp = () => { const q = yo.raiz.position, o = []; if (Math.hypot(q.x - ESC_ABAJO[0], q.z - ESC_ABAJO[1]) < 2.4) o.push(['⬆️', 'Subir al segundo piso', subirPiso]); if (Math.hypot(q.x - ESC_ARRIBA[0], q.z - ESC_ARRIBA[1]) < 2.4) o.push(['⬇️', 'Bajar a la planta baja', bajarPiso]); return o; };
      if (ninaCargadaPor(yo)) { const a = ninaCargadaPor(yo), n = nombre(a.m.id), fa = AUTOS.familiar, o = escalerasOp(); { const cm = a.m.cama; if (cm && Math.hypot(yo.raiz.position.x - cm[0], yo.raiz.position.z - cm[1]) < 3) o.unshift(['😴', `Acostar a ${n} en su cama`, () => { bajarNina(); cuidar(a.m.id, 'dormir'); }]); } if (!manejando && !copi && fa && Math.hypot(fa.x - yo.raiz.position.x, fa.z - yo.raiz.position.z) < 5) o.push(['🚙', `Subir a ${n} a su sillita`, sillitaNina]); o.push(['⬇️', `Bajar a ${n}`, () => bajarNina()]); return o; }
      if (cargando) return [['🛏️', `Llevar${la()} a acostar`, () => llevarAcostar()], ['⬇️', `Bajar${la()}`, () => bajarPareja()], ...escalerasOp()];
      if (trabajando(M.PERFIL) || ocupado || modo) return op;
      if (copi) return [['🚪', 'Bajarme del carro', bajarCopiloto]];
      if (!pareja && cercaPareja() && !bebeCargada(yo) && !(el.base && el.base !== 'corre')) op.push(['💋', 'Darle un besito', () => mimo('beso')], ['🤗', `Abrazar${la()}`, () => mimo('abrazo')], ['💞', `Cargar${la()}`, () => cargarPareja()]);
      if (manejando) {
        const a = manejando, idA = idDe(a), cerca = (t) => Math.abs(a.x - TIENDA[t].x) < 12 && a.z > CALLE_Z - 6 && a.z < FRENTE_Z + 2;
        const van = pasajeros(idA);
        if (cerca('kinder')) {
          const ninasEnCarro = van.filter(p => p.tipo === 'nina' && anios(p.m.id) >= 3);   // al kínder van desde los 3 años
          const esperando = Object.values(fam).filter(p => p.tipo === 'nina' && (st()[p.m.id] || {}).lugar === 'kinder');
          if (ninasEnCarro.length) op.push(c.hora >= KINDER_ABRE && c.hora < KINDER_SALE ? ['👋', 'Dejar a las niñas', () => accionKinder('dejar', ninasEnCarro.map(p => p.m.id))] : ['🔒', 'El kínder está cerrado', () => M.aviso('El kínder abre a las 8:00 y las niñas salen a la 1 🕐')]);
          else if (esperando.length) op.push(c.hora >= KINDER_SALE ? ['🎒', 'Recoger a las niñas', () => accionKinder('recoger', esperando.map(p => p.m.id))] : ['⏳', `Salen a la 1:00 pm`, () => M.aviso('Las niñas siguen en clases 📚 Salen a la 1:00 pm')]);
        }
        if (cerca('hospital') && HISTORIA[e] && HISTORIA[e].parto) op.push(['🏥', '¡Llevarla al hospital!', () => accionParto()]);
        if (cerca('oficina') && !reparto) op.push(['📦', 'Trabajo de repartidor (+$160)', iniciarReparto]);
        if (cerca('oficina') && M.PERFIL === 'lalito') op.push(c.hora >= 7 && c.hora < 18 ? ['🤖', 'Entrar a trabajar en robótica', () => entrarTrabajo()] : ['🌙', 'La oficina está cerrada', () => M.aviso('La oficina abre de 7:00 am a 6:00 pm')]);
        op.push(['🚪', 'Bajarme', bajarAuto]);
        return op;
      }
      const p = yo.raiz.position;
      if (!ninaC && !bebeCargada(yo)) for (const a of Object.values(fam)) if (a.tipo === 'nina' && a.p && a.raiz.visible && anios(a.m.id) < 8 && !(st()[a.m.id] || {}).lugar?.startsWith?.('carro') && !(juegoN && juegoN.a === a) && Math.hypot(p.x - a.raiz.position.x, p.z - a.raiz.position.z) < 2 && Math.abs(p.y - a.raiz.position.y) < .6) { op.unshift(['🤗', `Cargar a ${nombre(a.m.id)}`, () => cargarNina(a)]); break; }
      if (!adentro && HISTORIA[e] && HISTORIA[e].parto && Math.abs(p.x - TIENDA.hospital.x) < 10 && p.z > CALLE_Z + 2 && p.z < FRENTE_Z + 3) op.unshift(['🏥', '¡Entrar al hospital! Ya viene el bebé', () => accionParto()]);   // también caminando, no solo en el carro
      if (adentro) {
        const I = INTERIOR[adentro].c;
        if (adentro === 'ropa') { for (const [id, x, z, n] of PERCHAS) if (Math.hypot(p.x - x, p.z - z) < 2.6) op.push([n.split(' ')[0], n.replace(/^\S+ /, 'Ver ropa '), () => panelRopa(id)]); }
        else if (adentro === 'albergue') {
          if (Math.hypot(p.x - AX + 5.5, p.z - AZ + 4.6) < 2.6) op.push((inv().donar || 0) > 0 ? ['🥡', `Donar ${inv().donar} comidas`, () => donarComida()] : ['🐟', 'Todavía no traen comida', () => M.aviso('En casa, en la estufa, escojan 🐟 "Comida para el refugio" y tráiganla aquí', 3800)]);
        }
        else if (adentro === 'refugio') {
          for (const m of mascotasRef) if (m.w.visible && Math.hypot(p.x - m.x, p.z - m.z) < 1.8) {
            const puede = (m.tipo === 'perro' && e === 0) || (m.tipo === 'gato' && e === 1);
            op.push(puede ? ['💞', `Escoger a ${m.look.n}`, () => confirmarAdopcion(m.tipo, m.look)] : ['🐾', `Acariciar a ${m.look.n}`, () => { M.accion(yo, 'recoge', 1.4); M.particulas('💞', V3(m.x, 1.4, m.z - 1.8), 6, .4); }]);
            break;
          }
          if (Math.hypot(p.x - RX - 7, p.z - RZ - 4.6) < 2.4) op.push(['🦴', 'Comprar croquetas', () => abrirTienda(TIENDA.refugio)]);
        } else {
          if (!carroEnMano && Math.hypot(p.x - SX + 12.6, p.z - SZ - 9.6) < 3) op.push(['🛒', 'Tomar un carrito', tomarCarrito]);
          for (const sp of spotsSuper.filter(sp => p.x > sp.x1 - .5 && p.x < sp.x2 + .5 && Math.abs(p.z - sp.z) < 1.6).sort((x, y) => Math.abs(p.z - x.z) - Math.abs(p.z - y.z)).slice(0, 2)) op.push(['🛍️', `Ver ${SECC[sp.sec].n}`, () => verSeccion(sp.sec)]);
          if (carrito.length && CAJAS.some(([x, z]) => Math.abs(p.x - x + 1.3) < 1.4 && Math.abs(p.z - z) < 2.2)) op.push(['💳', `Pagar $${totalCarrito()}`, pagar]);
        }
        if (adentro === 'iglesia' && bodaHoy() && !escena) {
          const ellaAqui = M.PERFIL === 'brittani' || (M.enLinea() && M.otro && M.otro.escena === 'vida');
          if (M.PERFIL === 'lalito') { const z1 = IZ - IGL.d / 2, enAltar = Math.hypot(p.x - (IGL.x - .65), p.z - (z1 + 4.6)) < .8;
            if (!enAltar) op.unshift(['🤵', 'Esperarla en el altar', () => { parar(yo); irA(yo, IGL.x - .65, z1 + 4.6, () => { yo.raiz.rotation.y = 0; yo.mirar = 0; M.aviso(ellaAqui ? '🤵 Esperando a Brittybee en el altar… 💞' : '🤵 Esperándola en el altar 💞', 3000); }); }]);
            else op.unshift(ellaAqui ? ['⏳', 'Esperando a que entre Brittybee', () => M.aviso('👰 Cuando ella toque "Caminar al altar" empieza la boda 💒', 3000)] : ['💒', '¡Que empiece la boda!', () => iniciarEscena('boda')]); }
          else op.unshift(['👰', 'Caminar al altar', () => iniciarEscena('boda')]); }
        return op;
      }
      for (const [id, a] of Object.entries(AUTOS)) if (Math.hypot(p.x - a.x, p.z - a.z) < 4.2) {
        const nom = id === 'familiar' ? 'familiar' : 'deportivo';
        for (const pm of ['perro', 'gato']) { const m = fam[pm]; if (m && m.raiz.visible && !m.enAuto && (st()[pm] || {}).lugar !== 'carro:' + id && Math.hypot(p.x - m.raiz.position.x, p.z - m.raiz.position.z) < 5) op.push([pm === 'perro' ? '🐶' : '🐱', `Subir a ${nombre(pm)} al ${nom}`, () => { cambiar(pm, { feliz: 100 }, { lugar: 'carro:' + id }); M.sonar('pop'); M.aviso(id === 'deportivo' ? `💞 ${nombre(pm)} va en las piernas de quien vaya de copiloto` : `🐾 ${nombre(pm)} ya va en el carro`, 2600); }]); }
        if (a.conductor && a.conductor !== M.PERFIL) op.push(['💺', `Subirme de copiloto con ${M.NOMBRES[a.conductor]}`, () => subirCopiloto(id)]);
        else { op.push(['🚗', `Manejar el ${nom}`, () => subirAuto(id)]); if (!a.copiloto) op.push(['💺', `Subirme de copiloto al ${nom}`, () => subirCopiloto(id)]); }
      }
      if (Math.hypot(p.x - MUELLE[0] + 2, p.z - MUELLE[1]) < 2.6) op.push(['🎣', 'Pescar', pescar]);
      if (Math.hypot(p.x - PANDA[0], p.z - PANDA[1]) < 3.6) op.push(['🐼', 'Saludar al panda', saludarPanda]);
      { const pr = pro();
        if (pr.p === 0 && Math.hypot(p.x - PED[0], p.z - PED[1]) < 3.4) op.unshift(['💍', M.PERFIL === 'lalito' ? 'Pedirle matrimonio' : 'Ver la sorpresa 💕', () => iniciarEscena('pedida')]);
        if (adentro === 'iglesia' && bodaHoy()) op.unshift(['💒', '¡Que empiece la boda!', () => iniciarEscena('boda')]);
        if (pr.p >= 2 && p.x > CASA.x1 && p.x < CASA.x2 && p.z > CASA.z1 && p.z < CASA.z2 && M.enLinea() && M.otro && M.otro.escena === 'vida' && el.raiz.visible && Math.hypot(p.x - el.raiz.position.x, p.z - el.raiz.position.z) < 4) menuExtra.bailar = () => iniciarEscena('baileCasa');
        if ((pr.p === 2 && proListo() || pr.p === 3) && !enTokio()) op.push(['✈️', 'Viajar a Tokio (luna de miel)', () => viajar('tokio')]);
        if (enTokio()) { const f = st()._fotosTk || {}; for (const sp of SPOTS) if (!f[sp.k] && Math.hypot(p.x - sp.x, p.z - sp.z) < 2.6) op.unshift(['📸', `Tomarnos una foto en ${sp.n}`, () => iniciarEscena('foto', false, sp.k)]); op.push(['🏠', 'Regresar a casa', () => viajar('casa')]); } }
      if (Math.hypot(p.x - ESC_ABAJO[0], p.z - ESC_ABAJO[1]) < 2.4) op.push(['⬆️', 'Subir al segundo piso', subirPiso]);
      if (Math.hypot(p.x - ESC_ARRIBA[0], p.z - ESC_ARRIBA[1]) < 2.4) op.push(['⬇️', 'Bajar a la planta baja', bajarPiso]);
      const ocupada = (b) => b.cine && el.raiz.parent && el.base === 'sentada' && Math.hypot(el.raiz.position.x - b.x, el.raiz.position.z - b.z) < .5;   // en el cine, un sillón por persona
      if (Math.hypot(p.x - 6, p.z - 4.2) < 3.2) { const libres = SILLAS_C.filter(c => !Object.entries(SILLA_NINA).some(([id, k]) => k === c.i && fam[id]) && asientoDe(el) !== c).sort((u, v) => Math.hypot(p.x - u.x, p.z - u.z) - Math.hypot(p.x - v.x, p.z - v.z)); if (libres[0]) op.push(['🪑', 'Sentarse', () => sentarMesa(libres[0])]); }
      else for (const b of BANCAS.filter(b => !ocupada(b)).sort((u, v) => Math.hypot(p.x - u.x, p.z - u.z) - Math.hypot(p.x - v.x, p.z - v.z))) if (Math.hypot(p.x - b.x, p.z - b.z) < (b.cine ? 1.4 : 2.1)) {
        if (b.cine) { op.push(['🍿', 'Sentarse', () => sentarse(b)]); break; }
        // del lado que te quede más cerca (si ahí ya está sentado el otro, del otro lado)
        const lat = (p.x - b.x) * Math.cos(b.ry) - (p.z - b.z) * Math.sin(b.ry), pos = (l) => [b.x + Math.cos(b.ry) * l, b.z - Math.sin(b.ry) * l];
        const tomado = (l) => { const [x, z] = pos(l); return el.raiz.visible && el.base === 'sentada' && Math.hypot(el.raiz.position.x - x, el.raiz.position.z - z) < .4; };
        let lado = lat >= 0 ? .45 : -.45; if (tomado(lado)) lado = -lado; if (tomado(lado)) continue;
        op.push(['🪑', 'Sentarse', () => sentarse(b, lado)]); break; }
      if (Math.hypot(p.x - CAMA_P[0] - 2.6, p.z - CAMA_P[1]) < 2.6) op.push(['😴', 'Descansar en la cama', descansar]);
      if (Math.hypot(p.x - TINA[0], p.z - TINA[1] - 1.8) < 2.4) op.push(['🛁', 'Bañarme en la tina', () => banarme('tina')]);
      if (Math.hypot(p.x - TINA_P[0], p.z - TINA_P[1] + 1.8) < 2.4) op.push(['🛁', 'Bañarme en la tina', () => banarme('grande')]);
      if (Math.hypot(p.x - REGADERA[0], p.z - REGADERA[1] + 1.4) < 2) op.push(['🚿', 'Bañarme en la regadera', () => banarme('regadera')]);
      // Cuidar a las bebés de cerquita (pañal, biberón, baño, arrullar)
      { const c = bebeCargada(yo);
        if (c) { const n = nombre(c.m.id), dd = (q) => Math.hypot(p.x - q[0], p.z - q[1]);
          const extra = [['🍼', `Darle biberón a ${n}`, () => cuidar(c.m.id, 'comer')], ['🎶', `Arrullar a ${n}`, () => cuidar(c.m.id, 'jugar')], ['🧷', `Cambiarle el pañal`, () => cuidar(c.m.id, 'panal')]];
          if (dd(anios(c.m.id) < 1 ? CUNA_P : CUNA) < 3) extra.unshift(['🛏️', `Dormirla en su cuna`, () => cuidar(c.m.id, 'dormir')]);
          if (dd(TINA) < 3) extra.unshift(['🛁', `Bañar a ${n}`, () => cuidar(c.m.id, 'banar')]);
          if (moisesG && dd(MOISES) < 2.6) extra.unshift(['🧺', `Acostarla en el moisés`, () => dejarBebe(c, 'moises')]);
          { const sa = SILLAS_C[SILLA_NINA[c.m.id]]; if (Math.hypot(p.x - sa.x, p.z - sa.z) < 2.6) extra.unshift(['🪑', `Sentarla en su silla alta`, () => dejarBebe(c, 'sillaAlta')]); }
          const lugarOps = extra.filter(o => ['🛏️', '🛁', '🧺', '🪑'].includes(o[0])), cuidados = extra.filter(o => !lugarOps.includes(o));
          op.unshift(...lugarOps, ['👶', `Dejar a ${n} aquí`, () => dejarBebe(c, 'piso')], ...cuidados);
        } else for (const a of Object.values(fam)) if (a.tipo === 'bebe' && a.raiz.visible && a.bb && a.bb.m !== 'auto' && Math.hypot(p.x - dondeBebe(a).x, p.z - dondeBebe(a).z) < 2.2) {
          const n = nombre(a.m.id);
          if (a.bb.m === 'brazos') { op.unshift(['💞', `${M.NOMBRES[otroPerfil()]} está cargando a ${n}`, () => M.aviso('🤱 Pídele que te la pase 💞')]); break; }
          op.unshift(['🤱', `Cargar a ${n}`, () => cargarBebe(a)], ['🍼', `Darle biberón a ${n}`, () => cuidar(a.m.id, 'comer')], ['🧷', `Cambiarle el pañal a ${n}`, () => cuidar(a.m.id, 'panal')]); break;
        } }
      if (Math.hypot(p.x - LAVA[0] - .6, p.z + 6.9) < 2.4 && (st()._ropaSucia || {}).n) op.push(['🧺', `Lavar la ropa sucia (${(st()._ropaSucia || {}).n})`, lavarRopa]);
      const coc = st()._cocina;
      if (coc && !coc.borrado && Math.hypot(p.x - frente(ESTUFA)[0], p.z - ESTUFA[1]) < 3.2) { const r = RECETAS.find(x => x.id === coc.r); op.push(['👩‍🍳', `Cocinar ${r.n.toLowerCase()} juntos`, modoCocina]); }
      else if (Math.hypot(p.x - frente(ESTUFA)[0], p.z - ESTUFA[1]) < 2) op.push(['🍳', 'Cocinar', cocinar]);
      if (Math.hypot(p.x - LAPTOP[0], p.z - LAPTOP[1]) < 2.2) op.push(['💻', 'Comprar por internet', tiendaLinea]);
      if (pedidos().some(([, v]) => ahoraJ() >= v.llega) && Math.hypot(p.x - PORCHE[0], p.z - PORCHE[1]) < 3.4) op.push(['📦', 'Recoger paquetes', recogerPaquetes]);
      { const jj = st()._jengibre, hay = jj && !jj.borrado; if (hay && jj.lista) { if (Math.hypot(p.x - JK.x + .9, p.z - JK.z) < 2.2) op.push(['✏️', 'Editar la casa de jengibre', modoJengibre]); }
        else if (Math.hypot(p.x - J0.x, p.z - J0.z) < 2.6) op.push(['🍪', hay ? 'Seguir la casa de jengibre' : 'Hacer casa de jengibre', modoJengibre]); }
      const tr = (st()._trastes || {}).n || 0;
      if (tr && !tomadoPorOtro(st()._trastes) && Math.hypot(p.x - frente(FREGADERO)[0], p.z - FREGADERO[1]) < 2) op.push(['🧽', `Lavar trastes (${tr})`, () => quehacer('trastes')]);
      for (const [id, [bx, bz], t] of [['_basura', BOTE_C, 'del bote de la cocina'], ['_basuraP', BOTE, 'de los pañales']]) { const n = (st()[id] || {}).n || 0; if (n && !tomadoPorOtro(st()[id]) && Math.hypot(p.x - bx, p.z - bz) < 2.2) op.push(['🗑️', `Sacar la basura ${t}`, () => sacarBasura(id)]); }
      const are = (st()._arenero || {}).n || 0; if (are && fam.gato && !tomadoPorOtro(st()._arenero) && Math.hypot(p.x - ARENERO[0], p.z - ARENERO[1]) < 2.2) op.push(['🧹', `Limpiar el arenero (${are})`, () => { ocupado = 'q'; datos.poner('_arenero', Object.assign({}, st()._arenero, { tomado: M.PERFIL, tomadoT: Date.now() })); M.presencia({ vida: { acc: 'herr', h: { i: 'recogedor' }, seg: 1.8, pose: 'recoge' } }); herramienta(yo, { i: 'recogedor' }, 1.8); M.accion(yo, 'recoge', 1.8); setTimeout(() => { datos.poner('_arenero', { n: 0 }); ocupado = null; M.sonar('listo'); M.aviso('✨ ¡Arenero limpio!'); }, 1600); }]);
      for (const [id, v] of tirados()) if (!tomadoPorOtro(v) && Math.hypot(p.x - v.x, p.z - v.z) < 2.2) { const T = TIPOS.find(x => x[0] === v.tipo) || ['pipi', '🧽', 'Limpiar el pipí']; op.push([T[1], T[2], () => quehacer(id)]); break; }
      // Dentro de la casa (planta baja) siempre se puede ir a la cochera; en la cochera, volver a la casa
      const enCasaYo = p.x > CASA.x1 && p.x < CASA.x2 && p.z > CASA.z1 && p.z < CASA.z2, enCochera = p.x > COCH.x1 && p.x < COCH.x2 && p.z > COCH.z1 && p.z < COCH.z2;
      if (enCasaYo) menuExtra.cochera = () => irA(yo, 14.8, -4.4, () => { yo.raiz.rotation.y = 0; M.aviso('🚗 Ya estás en la cochera. Acércate a un carro para subirte', 2600); });
      if (enCochera) op.push(['🏠', 'Entrar a la casa', () => irA(yo, 7, -5.6)]);
      return op;
    }
    // Si hay más de dos opciones, el segundo botón abre la lista completa
    // Botones dinámicos: solo salen los de primera necesidad (puertas, escaleras, carros, entrar/salir…) cuando estás cerca;
    // lo demás (limpiar, cocinar, bañarse…) vive en el botón "⋯", que abre una lista pegada a la derecha
    const PRIMERA = /Cargar a|sillita|Bajar a |besito|Llevarla a acostar|Llevarlo a acostar|Bajarla|Bajarlo|Bájame|Cargarla|Cargarlo|puerta|Subir al segundo|Bajar a la planta|Manejar|copiloto|Bajarme|Entrar a la casa|Regresar a casa|Levantarme|hospital|Esperando|Salir|moisés|cuna|cambiador|Acostarla|Dormirla|Cargar a|Sacar la basura/i;
    const masOps = document.createElement('div'); masOps.id = 'masOps'; masOps.hidden = true;
    masOps.style.cssText = 'position:absolute;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);max-height:calc(100vh - 170px);width:min(270px,46vw);display:flex;flex-direction:column;gap:6px;z-index:30;overflow:auto;padding:8px;border-radius:18px;background:rgba(34,38,74,.4);backdrop-filter:blur(4px)';
    btnA.parentNode.appendChild(masOps);
    const bDots = document.createElement('button'); bDots.id = 'ctxMas'; bDots.textContent = '⋯'; bDots.hidden = true;
    bDots.style.cssText = 'position:absolute;right:18px;width:56px;height:56px;border-radius:50%;border:3px solid var(--ink);background:#fff;color:var(--ink);font:900 26px/1 var(--font);box-shadow:0 3px 0 var(--ink);z-index:7;padding:0';
    btnA.parentNode.appendChild(bDots);
    let opsMas = [];
    function abrirMas() {
      masOps.innerHTML = opsMas.map((o, i) => `<button class="ctx" data-i="${i}" style="position:static;min-width:0;max-width:none;width:100%;font-size:14px;padding:8px 12px;flex:0 0 auto"><span style="font-size:22px">${o[0]}</span>${o[1]}</button>`).join('') + '<button class="ctx b" data-i="-1" style="position:static;min-width:0;max-width:none;width:100%;justify-content:center;font-size:14px;padding:6px 12px;flex:0 0 auto">✕ Cerrar</button>';
      masOps.hidden = false; masOps.dataset.k = opsMas.map(o => o[1]).join('|'); btnA.hidden = btnB.hidden = bDots.hidden = true;
    }
    masOps.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); M.sonar('pop'); masOps.hidden = true; const o = opsMas[+b.dataset.i]; if (o) o[2](); pintarCtx(); };
    bDots.onclick = (e) => { e.stopPropagation(); M.sonar('pop'); abrirMas(); };
    function pintarCtx() {
      ctx = contexto();
      const todasPrimera = !!ocupado || !!modo || manejando || copi;
      const prim = ctx.filter(o => todasPrimera || PRIMERA.test(o[1])), resto = ctx.filter(o => !prim.includes(o));
      const vista = prim.slice(0, 2); opsMas = prim.slice(2).concat(resto);
      if (!masOps.hidden) { if (!opsMas.length) masOps.hidden = true; else { if (masOps.dataset.k !== opsMas.map(o => o[1]).join('|')) abrirMas(); return; } }
      for (const [i, b] of [[0, btnA], [1, btnB]]) { const o = vista[i]; b.hidden = !o; if (o) { const html = `<span>${o[0]}</span>${o[1]}`; if (b.dataset.h !== html) { b.innerHTML = html; b.dataset.h = html; } } }
      bDots.hidden = !opsMas.length; const base = document.body.classList.contains('manejando') ? 56 : 0;
      bDots.style.bottom = `calc(env(safe-area-inset-bottom,0px) + ${base + (vista.length === 0 ? 104 : vista.length === 1 ? 172 : 240)}px)`;
      ctxVista = vista;
    }
    let ctxVista = [];
    btnA.onclick = () => { M.sonar('pop'); masOps.hidden = true; ctxVista[0] && ctxVista[0][2](); pintarCtx(); };
    btnB.onclick = () => { M.sonar('pop'); masOps.hidden = true; ctxVista[1] && ctxVista[1][2](); pintarCtx(); };
    let tCtx = 0; M.animar((t) => { if (t - tCtx > .25) { tCtx = t; pintarCtx(); } });
    function accionKinder(que, ids) {
      const idA = idDe(manejando);
      if (que === 'dejar') { if (reloj().hora <= 8.75) progreso('kinder'); for (const id of ids) cambiar(id, { feliz: 15 }, { lugar: 'kinder' }); dejarEnKinder(ids, idA, true); M.aviso('🏫 Las niñas se quedan en el kínder. Las recoges a la 1:00 pm', 4000); }
      else { for (const id of ids) cambiar(id, { feliz: 100 }, { lugar: 'carro:' + idA }); recogerDelKinder(ids, idA, true); M.aviso('🎒 ¡Ya vienen las niñas! Llévalas a casa 🏠', 3500); }
      M.presencia({ vida: { acc: que === 'dejar' ? 'dejarK' : 'recogerK', q: ids, auto: idA } });
    }
    function accionParto() {
      const e = etapa(), id = HISTORIA[e].parto;
      nacimiento(id, true);
      setTimeout(() => {
        datos.poner('_historia', { e: e + 1, tj: ahoraJ() });
        const car = manejando || AUTOS.familiar, aPie = !manejando && !copi, enBrazos = aPie || (idDe(car) === 'deportivo' && car.copiloto);   // en el deportivo o caminando, mamá la lleva en brazos
        datos.poner(id, { v: Object.fromEntries(NEC.bebe.map(([k]) => [k, 95])), tv: ahoraJ(), lugar: enBrazos ? 'casa' : 'carro:' + idDe(car) });
        setTimeout(() => { const a = fam[id]; if (a && enBrazos) ponerBebe(a, 'brazos', { quien: avDe(aPie ? 'brittani' : car.copiloto) }); }, 120);
        M.aviso(enBrazos ? `👶 ${M.NOMBRES[aPie ? 'brittani' : car.copiloto]} lleva a ${nombre(id)} en brazos. ¡A casa!` : `👶 ${nombre(id)} va en su sillita del carro. ¡A casa!`, 3500);
      }, 8000);
      M.presencia({ vida: { acc: 'parto', q: id } });
    }
    function entrarTrabajo() {
      const a = manejando; bajarAuto(); yo.raiz.visible = false; yo.enViaje = true; a.x = TIENDA.oficina.x - 4; a.z = CALLE_Z + 4.4; a.ang = Math.PI / 2; ponerAuto(a);
      datos.poner('_trabajo_' + M.PERFIL, { hasta: ahoraJ() + TRABAJO_HORAS * DIA_MS / 14, cobrado: false, auto: idDe(a) });
      M.aviso(`🤖 ¡A programar robots! Sales en ${TRABAJO_HORAS} horas del juego (${Math.round(TRABAJO_HORAS * DIA_MS / 14 / 1000)} s) con $${SUELDO}`, 3500);
      M.presencia({ vida: { acc: 'trabajar' } });
    }
    function cuidar(id, k) {
      const a = fam[id]; if (!a || bloqueado() || manejando) return;
      const [, e2, , cuesta] = ACCIONES[a.tipo].find(x => x[0] === k);
      if (cuesta && !gastar({ [cuesta]: -1 })) { M.aviso(`No hay ${INV_N[cuesta]} 😅 Ve a comprar al pueblo 🚗`, 3000); M.sonar('error'); return; }
      cambiar(id, SUBE[k]); hacer(id, k, yo); M.presencia({ vida: { q: id, acc: k } }); M.sonar('listo');
      if (k === 'comer') datos.poner('_trastes', { n: ((st()._trastes || {}).n || 0) + 1 });
      M.particulas(e2, a.raiz.position.clone().setY(1.8), 5, .45);
    }
    // Sacar la basura: se saca la bolsa del bote y se lleva al contenedor de la carretera
    function llevarBolsa(av, on) { if (av.p.bolsaB) { av.raiz.remove(av.p.bolsaB); av.p.bolsaB = null; } if (!on) return; const g = new THREE.Group(); const b = malla(geo('esf', .26, 14, 10), '#2b2b33', 0, 0, 0, g); b.scale.set(1, 1.25, 1); malla(geo('cono', .07, .18, 8), '#2b2b33', 0, .36, 0, g); malla(geo('toro', .05, .012, 6, 12), '#ffd34d', 0, .42, 0, g); g.position.set(.42, .55, .12); av.raiz.add(g); av.p.bolsaB = g; }
    setTimeout(() => M.animar(() => { for (const av of [yo, el]) { if (!av.p || !av.p.bolsaB) continue;
      const ahoraS = performance.now() / 1000; if (av.alza > ahoraS) { const u = window._alzaU != null ? window._alzaU : Math.max(0, 1 - (av.alza - ahoraS) / 1.5), e = Math.min(1, u * 2.2); av.p.brazoD.rotation.set(-2.7 * e, 0, .25 * e); av.p.brazoI.rotation.set(-2.7 * e, 0, -.25 * e); av.p.bolsaB.position.set(0, .6 + 1.55 * e + (u > .75 ? (u - .75) * 3 : 0), .3 + .45 * e + (u > .75 ? (u - .75) * 5 : 0)); }
      else av.p.brazoD.rotation.set(-.15, 0, .35); } }), 0);   // al final, para que nada le cambie la pose de los brazos
    function sacarBasura(id) {
      const v = st()[id] || {}; if (!v.n) return; if (tomadoPorOtro(v)) { M.aviso(`🗑️ ${M.NOMBRES[otroPerfil()]} ya está sacando esa basura 💞`); return; }
      manosLibres(); ocupado = 'basura'; datos.poner(id, Object.assign({}, v, { tomado: M.PERFIL, tomadoT: Date.now() }));
      const cocina = id === '_basura', [bx, bz] = cocina ? BOTE_C : BOTE, [ax, az] = libreCerca(bx + (cocina ? -.8 : .8), bz + (cocina ? 0 : .3));
      const fin = () => { if (ocupado === 'basura') ocupado = null; };
      setTimeout(fin, 60000);
      irA(yo, ax, az, () => {
        yo.raiz.rotation.y = Math.atan2(bx - yo.raiz.position.x, bz - yo.raiz.position.z); if (cocina) tapaCAb = 1; else tapaAbierta = 1; M.accion(yo, 'recoge', 1);
        setTimeout(() => { if (cocina) tapaCAb = 0; else tapaAbierta = 0; llevarBolsa(yo, true); datos.poner(id, { n: 0 }); M.presencia({ vida: { acc: 'bolsaV', on: 1 } }); M.sonar('pop'); M.aviso('🗑️ Llevando la basura al contenedor de la carretera…', 2600);
          // Aparece justo en el contenedor, ya alzando la bolsa para echarla, y luego regresa a la casa
          const [cx, cz] = libreCerca(CONT[0] - 1.5, CONT[1]);
          setTimeout(() => { fundido.style.opacity = 1;
            setTimeout(() => { parar(yo); yo.raiz.position.set(cx, 0, cz); yo.raiz.rotation.y = Math.PI / 2; foco = [CONT[0] - .6, 1.4, CONT[1]]; M.cam.yaw = Math.PI / 2 + .9 + Math.PI; M.cam.dist = 6; tapaContAb = 1; yo.alza = performance.now() / 1000 + 1.5;
              M.presencia({ vida: { acc: 'alzaV' } }); fundido.style.opacity = 0;
              setTimeout(() => { llevarBolsa(yo, false); M.presencia({ vida: { acc: 'bolsaV', on: 0 } }); M.sonar('listo'); M.particulas('✨', V3(CONT[0], 2, CONT[1]), 10, .5); setTimeout(() => { tapaContAb = 0; }, 700);
                if (!((st()._basura || {}).n) && !((st()._basuraP || {}).n)) marcar('basura'); M.aviso('♻️ ¡Basura fuera! La casa quedó limpiecita', 2600);
                setTimeout(() => { fundido.style.opacity = 1; setTimeout(() => { yo.raiz.position.set(ax, 0, az); foco = null; fundido.style.opacity = 0; fin(); }, 420); }, 1300); }, 1500);
            }, 420); }, 700);
        }, 900); });
    }
    function quehacer(id) {
      manosLibres();
      if (id === 'trastes') { if (tomadoPorOtro(st()._trastes)) { M.aviso(`🧽 ${M.NOMBRES[otroPerfil()]} ya está lavando los trastes 💞`); return; } datos.poner('_trastes', Object.assign({}, st()._trastes || {}, { tomado: M.PERFIL, tomadoT: Date.now() })); ocupado = 'q'; irA(yo, ...frente(FREGADERO), () => { yo.raiz.rotation.y = MIRA; M.accion(yo, 'cocina', 2.5); herramienta(yo, { d: 'esponja', i: 'plato' }, 2.5); M.presencia({ vida: { acc: 'herr', h: { d: 'esponja', i: 'plato' }, seg: 2.5, pose: 'cocina' } }); M.particulas('🫧', encima(FREGADERO, 2), 8, .35); setTimeout(() => { datos.poner('_trastes', { n: 0, tomado: null }); marcar('trastes'); progreso('trastes'); ocupado = null; M.sonar('listo'); M.aviso('✨ ¡Trastes limpios!'); }, 2500); }); return; }
      const v = st()[id]; if (!v || v.limpio) return;
      if (tomadoPorOtro(v)) { M.aviso(`💞 ${M.NOMBRES[otroPerfil()]} ya lo está limpiando`); return; }
      datos.poner(id, Object.assign({}, v, { tomado: M.PERFIL, tomadoT: Date.now() }));
      const h = HERR_TIRADERO[v.tipo] || {}, seg = h.mueve ? 2.6 : 1.8;
      ocupado = 'q'; irA(yo, v.x + .7, v.z + .4, () => { yo.raiz.rotation.y = Math.atan2(v.x - yo.raiz.position.x, v.z - yo.raiz.position.z); M.accion(yo, h.mueve ? 'cocina' : 'recoge', seg); herramienta(yo, h, seg); if (h.cubeta) cubetaEn(v.x + 1.1, v.z - .3, seg + .3); M.presencia({ vida: { acc: 'herr', h, seg, pose: h.mueve ? 'cocina' : 'recoge' } }); setTimeout(() => { datos.poner(id, Object.assign({}, v, { limpio: true })); progreso('limpio'); ocupado = null; M.sonar('listo'); M.particulas('✨', V3(v.x, 1, v.z), 8, .35); M.presencia({ vida: { acc: 'limpio' } }); }, seg * 1000); });
    }

    /* ================= TRABAJO ================= */
    M.animar(() => {
      const w = st()['_trabajo_' + M.PERFIL], panel = $('trabajo');
      if (w && !w.cobrado) {
        const r = Math.max(0, Math.ceil((w.hasta - ahoraJ()) / 1000));
        panel.hidden = false; panel.innerHTML = `🤖 Trabajando en robótica<b>${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}</b>Sales con $${SUELDO}`;
        if (!foco) { foco = [TIENDA.oficina.x, 2.5, FRENTE_Z - 2]; M.cam.yaw = Math.PI - .55; M.cam.dist = 12; M.cam.pitch = .42; }
        if (r <= 0) {
          datos.poner('_trabajo_' + M.PERFIL, Object.assign({}, w, { cobrado: true })); gastar({ dinero: SUELDO });
          foco = null; yo.raiz.position.set(TIENDA.oficina.x - 4, 0, CALLE_Z + 7.4); yo.raiz.visible = true; yo.enViaje = false;
          M.particulas('💵', V3(TIENDA.oficina.x, 3, FRENTE_Z - 2), 14, .6); M.sonar('listo');
          M.aviso(`💵 ¡Cobraste $${SUELDO}! Súbete al carro y regresa a casa 🏠`, 3500); panel.hidden = true; M.presencia({ vida: { acc: 'cobrar' } });
        }
      } else panel.hidden = true;
    });
    if (trabajando(M.PERFIL)) { const w = st()['_trabajo_' + M.PERFIL]; yo.raiz.visible = false; yo.enViaje = true; const a = AUTOS[w.auto || 'familiar']; a.x = TIENDA.oficina.x - 4; a.z = CALLE_Z + 4.4; a.ang = Math.PI / 2; ponerAuto(a); }

    /* ================= EN TIEMPO REAL ================= */
    const verOtro = () => { const aqui = (M.enLinea() && M.otro.escena === 'vida') || !!escena; if (aqui && !el.raiz.parent) S.add(el.raiz); if (!aqui && el.raiz.parent) S.remove(el.raiz); };
    M.animar(verOtro);
    function aplicarPose(av, pz, x, z, r) {
      if (pz.f && !pescaOtro) pescar(av); else if (!pz.f && pescaOtro && pescaOtro.fin) { const p = pescaOtro; setTimeout(() => { if (pescaOtro === p) { p.fin(); pescaOtro = null; } }, 2500); }
      const anda = pz.b === 'camina' || pz.b === 'corre', quieto = !anda && (pz.y || pz.rx || pz.rz || pz.b);
      if (quieto && !pescaOtro) { av.raiz.position.set(x, pz.y || 0, z); av.destino = null; av.raiz.rotation.y = r; }
      else if (!pescaOtro) av.raiz.position.y = pz.y || 0;
      av.raiz.rotation.order = pz.o ? 'YXZ' : 'XYZ'; av.raiz.rotation.x = pz.rx || 0; av.raiz.rotation.z = pz.rz || 0;
      av.p.g.position.y = pz.gy || 0; av.base = anda ? null : (pz.b || null);
      if (pz.e) { av.estado = pz.e; av.hasta = M.reloj + 1e6; } else if (av.hasta > M.reloj + 1e5) av.hasta = 0;
      // El carrito del súper que trae (con sus cositas adentro) también se ve en el otro celular
      if (pz.k && !av.carritoV) { const c = carritoModelo(); c.position.set(0, 0, 1.3); c.scale.setScalar(.9); av.raiz.add(c); av.carritoV = c; av.carritoN = -1; }
      if (!pz.k && av.carritoV) { av.raiz.remove(av.carritoV); av.carritoV = null; }
      if (av.carritoV && av.carritoN !== pz.k - 1) { av.carritoN = pz.k - 1; const cv = av.carritoV; for (const o of cv.children.filter(o => o.userData.prod)) cv.remove(o); const cols = ['#e0263d', '#ffd34d', '#3f6fd8', '#2fa36b', '#ff8fb8', '#f4d9a8'];
        for (let n = 0; n < av.carritoN; n++) { const b = malla(geo('caja', .28, .3, .22), cols[n % cols.length], -.3 + (n % 3) * .3, .9 + Math.floor(n / 9) * .3, -.45 + (Math.floor(n / 3) % 3) * .3, cv); b.userData.prod = 1; } }
      // La bebé que trae en brazos
      const tiene = bebeCargada(av), quiere = pz.c && fam[pz.c];
      if (quiere && tiene !== quiere) ponerBebe(quiere, 'brazos', { quien: av }, false);
      if (!pz.c && tiene) { if (!av.tSuelta) av.tSuelta = setTimeout(() => { av.tSuelta = null; const b = bebeCargada(av); if (b) { const q = av.raiz.position; ponerBebe(b, 'piso', { x: q.x + Math.sin(av.raiz.rotation.y) * .8, z: q.z + Math.cos(av.raiz.rotation.y) * .8, ry: av.raiz.rotation.y + Math.PI / 2 }, false); } }, 1500); }
    }
    M.alPresencia((m) => {
      verOtro();
      if (m.pos && !escena) {
        const [x, z, r, auto] = m.pos;
        if (auto) { el.enViaje = true; const a = AUTOS[auto[0]];
          for (const b of Object.values(AUTOS)) { if (b !== a && b.conductor === M.otro.perfil) b.conductor = null; if (b !== a && b.copiloto === M.otro.perfil) b.copiloto = null; }
          if (a && auto[4] === 'c') { a.copiloto = M.otro.perfil; if (a.conductor === M.otro.perfil) a.conductor = null; }
          else if (a && a !== manejando) { if (a.copiloto === M.otro.perfil) a.copiloto = null; const nuevo = a.conductor !== M.otro.perfil; a.conductor = M.otro.perfil; a.tx = auto[1]; a.tz = auto[2]; a.tang = auto[3]; a.tv = auto[5] || 0; a.tr = performance.now(); if (nuevo || Math.hypot(a.tx - a.x, a.tz - a.z) > 12) { a.x = a.tx; a.z = a.tz; a.ang = a.tang; ponerAuto(a); } } }
        else {
          for (const a of Object.values(AUTOS)) { if (a.conductor === M.otro.perfil) { a.conductor = null; delete a.tx; } if (a.copiloto === M.otro.perfil) a.copiloto = null; }
          if (m.pos[4] === 0) { el.raiz.visible = false; el.enViaje = true; }
          else { if (el.enViaje) { el.raiz.position.set(x, 0, z); } el.enViaje = false; el.raiz.visible = true; const d = Math.hypot(x - el.raiz.position.x, z - el.raiz.position.z), pz0 = m.pos[5] || {}; el.corre = pz0.b === 'corre'; el.vel = el.corre ? 9.5 : 4.4;   // si corre, el otro la ve correr (no brincar de lugar)
            if (d > 16) { el.raiz.position.set(x, 0, z); el.destino = null; } else if (d > .05) M.caminar(el, x, z, null, r); else el.raiz.rotation.y = r;
            const pz = m.pos[5]; if (pz && typeof pz === 'object') aplicarPose(el, pz, x, z, r); }
        }
      }
      if (!m.vida) return; const { q, acc, auto } = m.vida;
      if (acc === 'dejarK') dejarEnKinder(q, auto, false);
      else if (acc === 'recogerK') recogerDelKinder(q, auto, false);
      else if (acc === 'subirK') subirNinas(q, auto);
      else if (acc === 'parto') nacimiento(q, false);
      else if (acc === 'bajar') for (const id of q || []) { const a = fam[id]; if (a && a.tipo !== 'bebe') { a.enViaje = false; a.raiz.visible = true; a.raiz.position.set(AUTOS[auto].x - 2.4, 0, AUTOS[auto].z); irA(a, a.m.casa[0], a.m.casa[1]); } }
      else if (acc === 'alzaV') el.alza = performance.now() / 1000 + 1.5;
      else if (acc === 'puertaV') abrirPuerta(PUERTAS[m.vida.i], !!m.vida.si, true);
      else if (acc === 'escenaV') { const tp = m.vida.tipo;   // si el otro ya va en otra parte de la historia, lo alcanzo
        const RANGO = (t, k) => ({ pedida: 1, boda: 2, carruaje: k === 'casa' ? 5 : 3, baile: 4, dormir: 6 })[t] || 0;
        if (escena && escena.tipo === tp && (escena.k || null) === (m.vida.k || null)) return; if (escena && RANGO(escena.tipo, escena.k) && RANGO(tp, m.vida.k) && RANGO(tp, m.vida.k) < RANGO(escena.tipo, escena.k)) return;   // nunca regresar a una parte anterior
        if (escena) { escena.salto = true; terminarEscena(); }
        if (tp === 'baile' || tp === 'carruaje' || tp === 'dormir') { ropaBoda = tp !== 'dormir'; } iniciarEscena(tp, true, m.vida.k); }
      else if (acc === 'viajeV') viajar(m.vida.dest, true);
      else if (acc === 'bolsaV') { llevarBolsa(el, !!m.vida.on); if (!m.vida.on) { tapaContAb = 1; setTimeout(() => { tapaContAb = 0; }, 1200); } }
      else if (acc === 'sirveV') { const r = RECETAS.find(x => x.id === m.vida.r); llevarBandeja(el, r || null); }
      else if (acc === 'cena2') { if (asientoDe(yo)) comerMesa(true); else for (const a of Object.values(fam)) if (a.p && enCasaN(a.m.id) && !(/^n\d$/.test(a.m.id) && anios(a.m.id) < 1)) hacer(a.m.id, 'comer', null); }
      else if (acc === 'banoV') { const reg = m.vida.d === 'regadera'; trajeBano(el, true); if (reg && m.vida.x !== undefined) vapor(true, m.vida.x, m.vida.z); setTimeout(() => { trajeBano(el, false); if (reg) vapor(false); }, reg ? 5800 : 5600); const  iv = setInterval(() => M.particulas(reg ? '💧' : '🫧', el.raiz.position.clone().setY(reg ? 2.4 : 1.2).add(V3((Math.random() - .5) * .6, 0, (Math.random() - .5) * .6)), reg ? 2 : 2, .3), 280); setTimeout(() => clearInterval(iv), reg ? 6000 : 5500); }
      else if (acc === 'lavarV') lavarRopa(true);
      else if (acc === 'adoptar' && m.vida.look) { const L = m.vida.q === 'perro' ? PERROS : GATOS, lk = L.find(x => x.id === m.vida.look); if (lk) { const w = animAdopcion(el, m.vida.q, lk, m.vida.cu || {}, true); setTimeout(() => { S.remove(w); const c = $('cine'); c.hidden = true; c.style.top = ''; if (adentro === 'refugio') foco = null; el.p.cuerpo.rotation.z = 0; }, 8000); } }
      else if (acc === 'pesca') { if (!pescaOtro) pescar(el); }
      else if (acc === 'pescaF' && pescaOtro) { if (m.vida.f === 'pica') pescaOtro.pica(); else pescaOtro.resultado(m.vida.f === 'ok'); }
      else if (acc === 'bebeLugar') recibirLugar(q, m.vida.b);
      else if (acc === 'bebeAcc' && fam[q]) visualBebe(fam[q], m.vida.k, el);
      else if (acc === 'trucoAnim' && fam[q]) animTruco(fam[q], m.vida.t, 1.6);
      else if (acc === 'herr') { M.accion(el, m.vida.pose || 'recoge', m.vida.seg || 2); herramienta(el, m.vida.h || {}, m.vida.seg || 2); }
      else if (acc === 'donarV') donarComida(true);
      else if (acc === 'ninaC') { const a = fam[m.vida.q]; if (a) { if (m.vida.on) cargarNina(a, true, M.otro.perfil); else if (ninaC && ninaC.a === a) bajarNina(true); } }
      else if (acc === 'pareja') { const a = m.vida.a; if (a === 'beso' || a === 'abrazo') mimo(a, true); else if (a === 'cargar') cargarPareja(true); else if (a === 'bajar') bajarPareja(true); else if (a === 'acostar') llevarAcostar(true); }
      else if (acc === 'cocinarV') { herramienta(el, { d: m.vida.t === 'pescado' ? 'espatula' : 'cuchara' }, 7); cocinarVisual(m.vida.t, 6); }
      else if (fam[q] && SUBE[acc]) hacer(q, acc, el);
    });
    let ultPos = '', tPos = 0, tLat = 0;
    M.animar((t) => {
      if (t - tPos < (manejando ? .08 : .2)) return; tPos = t;
      let msg, k;
      if (copi) { msg = [0, 0, 0, [idDe(copi), 0, 0, 0, 'c']]; k = 'c' + idDe(copi); }
      else if (manejando) { const a = manejando; msg = [0, 0, 0, [idDe(a), +a.x.toFixed(2), +a.z.toFixed(2), +a.ang.toFixed(3), 0, +(a.vel || 0).toFixed(2), +(a.giro || 0).toFixed(2)]]; k = msg[3].join(','); }
      else { const p = yo.raiz.position, r = yo.raiz.rotation, R = (v) => +(+v || 0).toFixed(2), bb = bebeCargada(yo);
        // La postura completa (sentado, acostado, bañándose, comiendo, cargando a la bebé…) para que el otro la vea igual
        const pz = { f: ocupado === 'pesca' ? 1 : 0, b: yo.base || 0, e: M.reloj < yo.hasta && yo.hasta - M.reloj < 60 ? yo.estado : 0, gy: R(yo.p.g.position.y), y: R(p.y), rx: R(r.x), rz: R(r.z), o: r.order === 'YXZ' ? 1 : 0, c: bb ? bb.m.id : 0, k: carroEnMano ? 1 + Math.min(18, carrito.reduce((s, c) => s + c.cant, 0)) : 0 };
        msg = [+p.x.toFixed(2), +p.z.toFixed(2), +r.y.toFixed(2), 0, yo.raiz.visible ? 1 : 0, pz]; k = JSON.stringify(msg); }
      if (k !== ultPos || t - tLat > 2) { ultPos = k; tLat = t; M.presencia({ pos: msg }); }
    });

    /* ================= LA FAMILIA (panel) ================= */
    let panelAbierto = false;
    $('bDecorar').onclick = () => { menuHud(false); M.sonar('pop'); modoDecorar(); };
    $('bFamilia').onclick = () => { menuHud(false); if (modo) salirModo(); panelAbierto = !panelAbierto; sel = null; $('abajo').hidden = !panelAbierto; M.sonar('pop'); pintarPanel(); };
    function pintarPanel() {
      if (!panelAbierto) return;
      const b = $('bandeja');
      if (!sel || !fam[sel]) {
        sel = null;
        const lista = Object.values(fam);
        $('pista').textContent = lista.length ? '¿A quién cuidamos?' : 'Todavía son solo ustedes dos 💞 Sigan la historia de arriba';
        const html = lista.map(a => { const it = st()[a.m.id] || {}, v = valores(a.m.id), peor = Math.min(...Object.values(v)), fuera = it.lugar && it.lugar !== 'casa'; return `<button class="pieza" data-m="${a.m.id}"><span class="e">${fuera ? (it.lugar === 'kinder' ? '🎒' : '🚗') : a.tipo === 'gato' ? '🐈‍⬛' : a.tipo === 'perro' ? '🐶' : a.tipo === 'bebe' ? '👶' : '👧'}</span><span class="n">${nombre(a.m.id)} ${fuera ? '' : (peor > 70 ? '😊' : peor > 40 ? '🙂' : peor > 20 ? '😟' : '😭')}</span></button>`; });
        html.push(`<button class="pieza" data-a="cerrar"><span class="e">✖️</span><span class="n">Cerrar</span></button>`);
        const nuevo = html.join(''); if (b.dataset.h !== nuevo) { b.innerHTML = nuevo; b.dataset.h = nuevo; }
        return;
      }
      const a = fam[sel], it = st()[sel] || {}, v = valores(sel), fuera = it.lugar && it.lugar !== 'casa';
      $('pista').innerHTML = `<b>${nombre(sel)}</b> · ` + (a.p ? '' : (() => { const e = entr(sel); return `🎓 Baño ${e.bano}% · Horario ${e.horario}% · Trucos ${e.trucos.length}/4 · `; })()) + NEC[a.tipo].map(([k, e]) => `${e}<span class="barra"><i style="width:${v[k]}%;background:${v[k] > 50 ? '#3cb371' : v[k] > 25 ? '#ffb238' : '#e23d52'}"></i></span>`).join(' ');
      const html = ['<button class="pieza" data-a="volver"><span class="e">↩️</span><span class="n">Familia</span></button>'];
      if (fuera) html.push(`<button class="pieza"><span class="e">${it.lugar === 'kinder' ? '🏫' : '🚗'}</span><span class="n">${it.lugar === 'kinder' ? 'Está en el kínder (sale a la 1)' : 'Va en el carro'}</span></button>`);
      else for (const [k, e, n, cuesta] of ACCIONES[a.tipo].filter(([k]) => k !== 'hacerTruco' || entr(sel).trucos.length)) html.push(`<button class="pieza" data-k="${k}"><span class="e">${e}</span><span class="n">${n}${cuesta ? ` (${INV_E[cuesta]}${inv()[cuesta]})` : ''}</span></button>`);
      const nuevo = html.join(''); if (b.dataset.h !== nuevo) { b.innerHTML = nuevo; b.dataset.h = nuevo; }
    }
    $('bandeja').onclick = (e) => {
      const btn = e.target.closest('button'); if (!btn) return;
      M.sonar('pop');
      if (btn.dataset.m) { sel = btn.dataset.m; pintarPanel(); return; }
      if (btn.dataset.a === 'volver') { sel = null; pintarPanel(); return; }
      if (btn.dataset.a === 'cerrar') { panelAbierto = false; $('abajo').hidden = true; return; }
      const k = btn.dataset.k; if (!k || !sel) return;
      if (bloqueado() || manejando) { M.aviso(manejando ? 'Primero bájate del carro 🚗' : 'Espera tantito…'); return; }
      const a = fam[sel], [, e2, , cuesta] = ACCIONES[a.tipo].find(x => x[0] === k);
      if (k === 'truco') { entrenarTruco(sel); return; }
      if (!a.p && k === 'bano') { const e = entr(sel), ganado = valores(sel).bano < 70 ? 20 : 8; ponerEntr(sel, { bano: e.bano + ganado }); M.aviso(e.bano + ganado >= 100 ? `🎓 ¡${nombre(sel)} ya aprendió! Ahora va solito` : `🎓 ${nombre(sel)} va aprendiendo (${Math.min(100, e.bano + ganado)}%)`, 3000); }
      if (!a.p && k === 'comer') { const e = entr(sel), ok = aTiempo(); ponerEntr(sel, { horario: e.horario + (ok ? 25 : -5) }); M.aviso(ok ? `⏰ ¡Justo a su hora! ${nombre(sel)} aprende su horario (${Math.min(100, e.horario + 25)}%)` : `⏰ Sus horas de comida son 8:00 am y 6:00 pm`, 3000); }
      if (k === 'kinder') {
        const c = reloj(); if (c.hora >= KINDER_SALE || c.hora < 6) { M.aviso('El kínder es de 8:30 am a 1:00 pm 🕐'); return; }
        const van = Object.values(fam).filter(x => x.tipo === 'nina' && anios(x.m.id) >= 3 && (!(st()[x.m.id] || {}).lugar || (st()[x.m.id] || {}).lugar === 'casa')).map(x => x.m.id);
        if (!van.length) { M.aviso('🎒 Las niñas van al kínder hasta que cumplen 3 años', 3000); return; }
        for (const id of van) cambiar(id, {}, { lugar: 'carro:familiar' });
        subirNinas(van, 'familiar'); M.presencia({ vida: { acc: 'subirK', q: van, auto: 'familiar' } });
        M.aviso('🎒 Las niñas se suben al carro familiar 🚐 Súbete tú también y maneja al kínder', 4000);
        panelAbierto = false; $('abajo').hidden = true; return;
      }
      if (cuesta && !gastar({ [cuesta]: -1 })) { M.aviso(`No hay ${INV_N[cuesta]} 😅 ${cuesta === 'platos' ? 'Cocina algo 🍳' : cuesta === 'pescados' ? 'Ve a pescar al lago 🎣' : 'Ve a comprar al pueblo 🚗'}`, 3000); M.sonar('error'); return; }
      cambiar(sel, SUBE[k]); hacer(sel, k, yo); M.presencia({ vida: { q: sel, acc: k } }); M.sonar('listo');
      if (!a.p && (k === 'bano' || k === 'jugar')) progreso('mascota'); if (a.p && k === 'banar') progreso('banar');
      if (k === 'comer' && a.p) datos.poner('_trastes', { n: ((st()._trastes || {}).n || 0) + 1 });
      M.particulas(e2, a.raiz.position.clone().setY(1.8), 5, .45);
    };

    clickFamilia = $('bandeja').onclick;

    /* ================= HUD: reloj, historia, cosas ================= */
    function pintarHud() {
      const c = reloj(), v = inv(), e = etapa();
      $('hReloj').innerHTML = `${c.hora >= 6 && c.hora < 19 ? '☀️' : '🌙'} ${fmtHora(c)} <small>${DIAS[(c.dia + 2) % 7]}</small>`;
      const obl = atrasado('trastes') ? '⚠️ Obligatorio: laven los trastes para poder comer 🧽' : atrasado('ropa') ? `⚠️ Obligatorio: lavar la ropa sucia (${DIA() - lavadoEl('ropa')} días) 🧺` : atrasado('basura') ? '⚠️ Obligatorio: sacar la basura al contenedor de la carretera 🗑️' : '';
      $('hMeta').classList.toggle('obligatorio', !!obl);
      $('hMeta').textContent = obl && !reparto ? obl : reparto ? `📦 Reparto: lleva el paquete a ${reparto.paradas[reparto.i][0]} (${reparto.i + 1}/3) · sigue la luz amarilla` : (metaPro() || HISTORIA[Math.min(e, HISTORIA.length - 1)].meta);
      $('hInv').innerHTML = ['dinero', 'platos', 'ingredientes', 'pescados', 'leche', 'panales', 'croquetas', ...(v.donar ? ['donar'] : [])].map(k => `<span>${INV_E[k]}${k === 'dinero' ? '$' : ''}${v[k]}</span>`).join('') + `<span>🧹${limpieza()}%</span>`;
    }
    let tHud = 0; M.animar((t) => { if (t - tHud > .5) { tHud = t; pintarHud(); if (panelAbierto) pintarPanel(); } });
    // Las niñas crecen y vienen más bebés
    M.animar(() => {
      const e = etapa(), h = HISTORIA[e]; if (!h || !h.crece) return;
      const t0 = (st()._historia || {}).tj ?? ahoraJ();
      if (ahoraJ() - t0 > CICLO * 10) { datos.poner('_historia', { e: e + 1, tj: ahoraJ() }); M.aviso(e + 1 === 4 ? '🤰 ¡Brittybee va a tener otra bebé!' : '🤰 ¡Ya viene la tercera!', 4500); M.sonar('campana'); }
    });
    // Para pruebas y para no esperar: tocar la meta 5 veces seguidas avanza la historia (secreto de Lalito)
    let toquesMeta = 0, tMeta = 0;
    $('hMeta').onclick = () => { const ahora = Date.now(); toquesMeta = ahora - tMeta < 600 ? toquesMeta + 1 : 1; tMeta = ahora; if (toquesMeta >= 5 && HISTORIA[etapa()].crece) { toquesMeta = 0; datos.poner('_historia', { e: etapa() + 1, t: Date.now() }); M.aviso('⏩ ¡Pasó el tiempo!'); } };

    // Tocar: a alguien de la familia, un tiradero o el piso para caminar
    M.alTocar = (ray) => {
      if (modo === 'decorar' && tocarDecorar(ray)) return;
      if (modo === 'jengibre') { tocarJengibre(ray); return; }
      if (manejando || bloqueado()) return;
      const vis = Object.values(fam).filter(a => a.raiz.visible).map(a => a.raiz);
      const h = ray.intersectObjects([...vis, tiradero], true)[0];
      if (h) {
        const o = M.marcado(h.object, 'miembro'); if (o) { sel = o.userData.miembro; panelAbierto = true; $('abajo').hidden = false; M.sonar('pop'); pintarPanel(); return; }
        const t = M.marcado(h.object, 'tiradero'); if (t) { quehacer(t.userData.tiradero); return; }
      }
      const hp = ray.intersectObjects([...pisos, ...muros], false)[0];
      if (!hp || !pisos.includes(hp.object)) return;
      const p = hp.point; M.particulas('✨', V3(p.x, .3, p.z), 4, .3);
      irA(yo, p.x, p.z);
    };
    VIDA._dbg = { ropaNueva, HXZ: () => [TIENDA.hospital.x, FRENTE_Z], banarme, nacimiento, J0, JK, pintarJengibre, platosMascotas, SXZ: () => [SX, SZ], jugarConNina, cargarNina, bajarNina, crearChicaN, mimo, cargarPareja, bajarPareja, llevarAcostar, set cargando(v) { cargando = v; }, donarComida, AXZ: () => [AX, AZ], RECETAS_V, empezarReceta, set decoTocado(v) { decoTocado = v; pintarDecorar(); }, decoObjs,  llevarBolsa, PUERTAS, DECO, nacimiento, accionParto, postura, SILLAS_C, get vestidoBoda() { return vestidoBoda; }, vestir, bodaHoy: () => bodaHoy(), fotoRT, get escena() { return escena; }, terminarEscena, iniciarEscena, viajar, pro, pasoPro, SPOTS, IGLE: () => IGLE, pedidaPos: () => PED, sacarBasura, atrasado, pintarCesto, DIA, CONT: () => CONT, trajeBano, vapor, banarme, get corr() { return [corriendo, corrio, quietoDesde, joy.activo, joy.x, joy.y]; }, GENTE, herramienta, cocinarVisual, pintarFogon, quehacer, irA, puntoLibre, panelRopa, panelMisiones, misionesHoy, progreso, iniciarReparto, get reparto() { return reparto; }, get adentro() { return adentro; }, jugItems, pintarJuguetes, confirmarAdopcion, entr, clase, entrenarTruco, hacer, valores, cambiar, modoCocina, get primera() { return primera; }, ponerPrimera, modoDecorar, tiendaLinea, recogerPaquetes, modoJengibre, pasoCocina, empezarReceta, sentarMesa, comerMesa, SILLAS_C, servir, asientoDe, sumarDeco, decoInv, get modo() { return modo; }, entrar, salir, tomarCarrito, verSeccion, pagar, mascotasRef, get carrito() { return carrito; }, AUTOS, fam, yo, st, datos, subirAuto, bajarAuto, ponerAuto, contexto, TIENDA, etapa, inv, reloj, get manejando() { return manejando; }, ctl, BANCAS, sentarse, levantarse, pescar, get ocupado() { return ocupado; }, escalera, subirPiso, bajarPiso, buscar, puntoLibre, lavarRopa, descansar, banarme, cuidar, cocinar, sentarAComer, cargarBebe, dejarBebe, accionBebe, ponerBebe, subirCopiloto, bajarCopiloto, FOTOS_N, foto3D, adoptar, PERROS, GATOS, ahoraJ: () => ahoraJ(), get copi() { return copi; }, set vistaDentro(v) { vistaDentro = v; vistaAuto(); }, MOISES, CAMBIADOR, BOTE, get el() { return el; }, get rep() { return reparto; }, DESTINOS, ESC_ABAJO, ESC_ARRIBA, CAMA_P, TINA, CUNA, UX, UZ };
    // Si cambió lo que dura un día, se ajustan los relojes guardados para que sigan en el mismo día y la misma hora
    (function migrarCiclo() { try {
      const viejo = st()._ciclo ? st()._ciclo.c : 6 * 60000; if (viejo === CICLO) return; datos.poner('_ciclo', { c: CICLO });
      const f = (j) => typeof j === 'number' ? Math.round(EPOCA + (j - EPOCA) * CICLO / viejo) : j;
      const R = st()._reloj; if (R && R.j) datos.poner('_reloj', Object.assign({}, R, { j: f(R.j) }));
      const H = st()._historia; if (H && H.tj) datos.poner('_historia', Object.assign({}, H, { tj: f(H.tj) }));
      for (const id of ['n1', 'n2', 'n3']) { const m = st()[id]; if (m && typeof m.nace === 'number') datos.poner(id, Object.assign({}, m, { nace: f(m.nace) })); }
      for (const pf of ['lalito', 'brittani']) { const w = st()['_trabajo_' + pf]; if (w && w.hasta) datos.poner('_trabajo_' + pf, Object.assign({}, w, { hasta: f(w.hasta) })); }
    } catch (e) { } })();
    if (!st()._moisesPuesto) { datos.poner('_moisesPuesto', { si: 1 }); if (!Object.values(st()).some(v => v && v.k === 'moises' && !v.borrado)) datos.poner('_deco_moises', { k: 'moises', p: [MOISES[0], 0, MOISES[1]], n: [0, 1, 0], r: 0 }); }
    pintarHud();
    if (!st()._historia) setTimeout(() => M.aviso('💞 Aquí empieza su historia: solo ustedes dos en su casita del bosque', 4500), 800);
    return { datos };
  }
  return { iniciar, reloj };
})();
