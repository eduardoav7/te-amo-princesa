/* Nuestra Navidad 3D · modelos navideños hechos con figuras */
'use strict';
const MN = (() => {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const TAU = Math.PI * 2;
  function cilAbierto(rt, rb, h, ini, largo, color) {
    return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20, 1, true, ini, largo), mat(color, { doble: true }));
  }
  // Cabeza redonda con la carita del Reino de Dulce
  function cabeza(padre, y, s = .5, piel = PIEL) {
    const cab = grupo(padre, 0, y, 0); const c = V3(0, .46, 0);
    malla(geo('esf', .5, 24, 18), piel, 0, .46, 0, cab);
    cara(cab, c, {});
    cab.scale.setScalar(s);
    return cab;
  }

  /* ---------- Nacimiento ---------- */
  function figura(o = {}) {
    const g = new THREE.Group(), s = o.esc || 1;
    const tun = malla(geo('cil', .22, .42, 1.15, 18), o.tunica || '#d9c7a3', 0, .58, 0, g);
    if (o.manto) { const m = cilAbierto(.27, .47, 1.1, Math.PI * .2, Math.PI * 1.6, o.manto); m.position.y = .6; m.rotation.y = Math.PI; g.add(m); }
    if (o.cinto) malla(geo('cil', .235, .235, .08, 18), o.cinto, 0, .85, 0, g);
    for (const sx of [-1, 1]) {
      const b = grupo(g, sx * .25, 1.05, .05); b.rotation.x = -.9; b.rotation.z = sx * .15;
      malla(geo('cil', .08, .1, .45, 10), o.manto || o.tunica || '#d9c7a3', 0, -.2, 0, b);
      malla(geo('esf', .07, 10, 8), o.piel || PIEL, 0, -.44, 0, b);
    }
    const cab = cabeza(g, 1.12, .5, o.piel);
    if (o.pelo) { const p = malla(geo('esf', .53, 22, 14, 0, TAU, 0, Math.PI * .55), o.pelo, 0, .47, -.03, cab); p.rotation.x = -.35; }
    if (o.barba) { const b = malla(geo('esf', .36, 16, 12, 0, TAU, Math.PI * .45, Math.PI * .55), o.barba, 0, .42, .12, cab); b.scale.set(1, 1.2, .9); }
    if (o.velo) { const v = malla(geo('esf', .58, 22, 14, 0, TAU, 0, Math.PI * .62), mat(o.velo, { doble: true }), 0, .48, -.06, cab); v.rotation.x = -.5; const c2 = cilAbierto(.5, .62, .7, Math.PI * .25, Math.PI * 1.5, o.velo); c2.position.set(0, .05, -.1); c2.rotation.y = Math.PI; cab.add(c2); }
    if (o.corona) { const c = grupo(cab, 0, .9, 0); malla(geo('cil', .3, .3, .18, 18, true), mat('#ffd34d', { brillo: 90, doble: true }), 0, 0, 0, c); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; malla(geo('cono', .07, .18, 6), mat('#ffd34d', { brillo: 90 }), Math.sin(a) * .28, .16, Math.cos(a) * .28, c); } if (o.joya) malla(geo('esf', .05, 8, 6), mat(o.joya, { brillo: 100 }), 0, 0, .3, c); }
    if (o.turbante) { const t = malla(geo('esf', .56, 20, 12, 0, TAU, 0, Math.PI * .5), o.turbante, 0, .55, 0, cab); t.scale.y = 1.1; malla(geo('esf', .07, 8, 6), mat('#ff4d6d', { brillo: 100 }), 0, .85, .45, cab); }
    if (o.paliacate) { const t = malla(geo('esf', .54, 20, 12, 0, TAU, 0, Math.PI * .45), o.paliacate, 0, .5, 0, cab); }
    if (o.aureola) { const a = malla(geo('toro', .32, .035, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffe27a }), 0, 1.1, -.05, cab); a.rotation.x = Math.PI / 2 - .2; }
    if (o.alas) for (const sx of [-1, 1]) { const a = malla(geo('esf', 1, 16, 10), '#ffffff', sx * .32, 1.05, -.32, g); a.scale.set(.18, .5, .08); a.rotation.z = -sx * .5; a.rotation.y = sx * .4; }
    if (o.baculo) { const b = grupo(g, .42, 0, .25); malla(geo('cil', .03, .03, 1.7, 8), '#8a5a3c', 0, .85, 0, b); const h = malla(geo('toro', .12, .03, 6, 12, Math.PI), '#8a5a3c', -.12, 1.7, 0, b); }
    if (o.regalo) { const r = grupo(g, 0, .95, .45); malla(geo('caja', .28, .22, .22), mat(o.regalo, { brillo: 80 }), 0, 0, 0, r); malla(geo('cil', .06, .1, .1, 10), mat('#ffd34d', { brillo: 90 }), 0, .15, 0, r); }
    if (o.borrego) { const b = cuadrupedo({ c: '#ffffff', cab: '#3b3240', lana: true, esc: .4 }); b.position.set(0, 1.1, .1); b.rotation.y = Math.PI / 2; g.add(b); }
    if (o.rodillas) { g.children.forEach(ch => { }); tun.scale.y = .7; tun.position.y = .4; }
    // Detalles: orilla bordada, cuello, sandalias, manos juntas al rezar y tonos más suaves (como figuras de barro pintadas)
    { const cl = new THREE.Color(o.tunica || '#d9c7a3'), orilla = '#' + cl.clone().lerp(new THREE.Color('#ffe9a8'), .55).getHexString();
      const yb = o.rodillas ? .02 : .03; const h = malla(geo('toro', o.rodillas ? .4 : .41, .035, 8, 28), orilla, 0, yb + .02, 0, g); h.rotation.x = Math.PI / 2;
      const cu = malla(geo('toro', .21, .03, 8, 20), o.manto ? '#' + new THREE.Color(o.manto).lerp(new THREE.Color('#ffe9a8'), .5).getHexString() : orilla, 0, o.rodillas ? .78 : 1.13, 0, g); cu.rotation.x = Math.PI / 2;
      if (o.manto) { const bo = malla(geo('toro', .46, .025, 6, 28, Math.PI * 1.6), '#e8c35a', 0, .08, 0, g); bo.rotation.set(Math.PI / 2, 0, Math.PI * .7); }
      if (!o.alas) for (const sx of [-1, 1]) { const sa = malla(geo('esf', .09, 10, 8), '#7a4a2a', sx * .12, .03, .36, g); sa.scale.set(1, .45, 1.5); }
      if (o.rodillas) g.children.filter(ch => ch.isGroup && Math.abs(ch.position.x) === .25).forEach(b => { b.rotation.set(-1.25, 0, Math.sign(b.position.x) * -.5); b.position.y = .78; }); }
    g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    g.scale.setScalar(s);
    return g;
  }
  function ninoDios() {
    const g = new THREE.Group();
    const madera = '#a8693f';
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = malla(geo('caja', .08, .7, .08), madera, sx * .45, .3, sz * .22, g); p.rotation.x = sz * .25; }
    malla(geo('caja', 1, .25, .5), madera, 0, .55, 0, g);
    for (let i = 0; i < 14; i++) { const h = malla(geo('cil', .012, .012, .5, 4), '#e8c35a', (Math.random() - .5) * .9, .7, (Math.random() - .5) * .4, g, false); h.rotation.z = Math.PI / 2 + (Math.random() - .5); h.rotation.y = Math.random() * 3; }
    malla(geo('caja', .9, .08, .42), '#e8c35a', 0, .7, 0, g); const cob = malla(geo('caja', .55, .06, .36), '#ffffff', .12, .78, 0, g); malla(geo('caja', .55, .065, .04), '#7fb2ec', .12, .78, .17, g); malla(geo('caja', .55, .065, .04), '#7fb2ec', .12, .78, -.17, g);
    const luz = malla(geo('esf', .32, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: .18 }), 0, .85, 0, g, false);
    const b = grupo(g, 0, .78, 0); b.rotation.z = Math.PI / 2;
    const cuerpo = malla(geo('esf', 1, 16, 12), '#fffaf0', 0, -.12, 0, b); cuerpo.scale.set(.17, .3, .15);
    const cab = cabeza(b, .1, .32); cab.rotation.z = -Math.PI / 2; cab.position.set(0, .12, 0);
    const a = malla(geo('toro', .2, .02, 8, 24), new THREE.MeshBasicMaterial({ color: 0xffe27a }), 0, .3, 0, b); a.rotation.y = Math.PI / 2;
    return g;
  }
  // Versión tierna para perritos y gatitos: cabeza grande, ojos con brillito, cachetes, patitas redondas
  function tierno(o) {
    const g = new THREE.Group(), c = o.c, gato = o.orejas === 'gato' && !o.perro;
    const cu = malla(geo('esf', 1, 20, 14), c, -.02, .5, 0, g); cu.scale.set(.42, .3, .28);
    const pecho = malla(geo('esf', 1, 14, 10), o.hocico || c, .2, .5, 0, g); pecho.scale.set(.15, .2, .2);
    if (o.manchas) for (let i = 0; i < 3; i++) { const m = malla(geo('esf', .1, 10, 8), o.manchas, -.24 + i * .17, .72, i % 2 ? .13 : -.13, g); m.scale.set(1.2, .45, 1); }
    const pata = o.pata || o.cab || c, patas = [];
    for (const x of [-.24, .24]) for (const z of [-.14, .14]) { const pg = grupo(g, x, .36, z); malla(geo('cil', .075, .07, .28, 10), pata, 0, -.14, 0, pg); const pz = malla(geo('esf', .085, 10, 8), pata, .025, -.3, 0, pg); pz.scale.set(1.25, .65, 1); patas.push(pg); }
    g.userData.patas = patas;
    const cab = grupo(g, .42, .92, 0);
    const h = malla(geo('esf', 1, 20, 16), o.cab || c, 0, 0, 0, cab); h.scale.set(.3, .28, .31);
    let hoc;
    if (gato) { hoc = malla(geo('esf', 1, 14, 10), o.hocico || o.cab || c, .21, -.08, 0, cab); hoc.scale.set(.1, .08, .13); }
    else {
      h.scale.set(.31, .29, .33);
      for (const z of [-.065, .065]) { const b = malla(geo('esf', 1, 14, 10), o.hocico || o.cab || c, .24, -.09, z, cab); b.scale.set(.1, .085, .085); }
      const bar = malla(geo('esf', 1, 12, 8), o.hocico || o.cab || c, .22, -.15, 0, cab); bar.scale.set(.07, .05, .07);
      const son = malla(geo('toro', .035, .008, 6, 12, Math.PI), '#3b2a2a', .315, -.12, 0, cab, false); son.rotation.y = Math.PI / 2; son.rotation.z = Math.PI;
      for (const z of [-1, 1]) { const ce = malla(geo('esf', 1, 8, 6), o.ceja || o.hocico || '#f4e0c0', .235, .15, z * .1, cab, false); ce.scale.set(.02, .018, .035); }
      if (o.mechon !== false) for (let i = 0; i < 3; i++) { const m = malla(geo('esf', .06, 10, 8), o.cab || c, .02 + i * .05, .26 - i * .015, (i - 1) * .05, cab); m.scale.y = .8; }
      // pecho esponjadito
      for (let i = 0; i < 4; i++) { const f = malla(geo('esf', .085, 10, 8), o.hocico || c, .3, .58 - i * .06, (i % 2 ? .05 : -.05), g); f.scale.x = .7; }
      if (o.peludo) for (let i = 0; i < 9; i++) { const f = malla(geo('esf', .11, 10, 8), c, -.3 + (i % 5) * .13, .68 + (i > 4 ? .05 : 0), (i % 2 ? .12 : -.12) * (i > 4 ? .3 : 1), g); f.scale.y = .7; }
      // pañuelito al cuello
      if (o.panuelo) { const pa = grupo(g, .3, .7, 0); const t = malla(geo('cono', .16, .2, 3), o.panuelo, .06, -.08, 0, pa); t.rotation.z = Math.PI; t.rotation.y = Math.PI / 2; t.scale.set(1, 1, .35); const b = malla(geo('toro', .17, .03, 6, 16), o.panuelo, 0, 0, 0, pa); b.rotation.y = Math.PI / 2; b.rotation.x = .4; }
    }
    const nar = malla(geo('esf', gato ? .03 : .05, 12, 8), mat(gato ? '#ff8fb8' : '#2b1f33', { brillo: 140 }), gato ? .3 : .33, gato ? -.04 : -.045, 0, cab); if (!gato) { nar.scale.set(.8, .75, 1.1); malla(geo('esf', .014, 6, 4), '#ffffff', .365, -.028, .01, cab, false); }
    for (const z of [-.12, .12]) { const e = malla(geo('esf', .068, 14, 10), mat('#1b1622', { brillo: 140 }), .24, .05, z, cab); e.scale.set(.6, 1.12, 1); malla(geo('esf', .024, 8, 6), '#ffffff', .285, .095, z - .018, cab, false); malla(geo('esf', .011, 6, 4), '#ffffff', .29, .02, z + .02, cab, false); }
    for (const z of [-.19, .19]) { const m = malla(geo('esf', .055, 10, 8), mat('#ff9fbf', { op: .7 }), .2, -.07, z, cab, false); m.scale.set(.4, .6, 1); }
    if (!gato) { const l = malla(geo('esf', 1, 10, 8), '#ff6f91', .29, -.18, .02, cab); l.scale.set(.045, .03, .04); }
    else for (const s2 of [-1, 1]) for (const k of [-1, 1]) { const b = malla(geo('caja', .008, .008, .22), '#ffffff', .29, -.08 + k * .025, s2 * .17, cab, false); b.rotation.x = k * .12; b.rotation.y = s2 * .25; }
    for (const z of [-1, 1]) {
      if (o.orejas === 'gato') { const e = malla(geo('cono', gato ? .1 : .13, gato ? .2 : .26, 4), o.cab || c, -.03, gato ? .27 : .3, z * (gato ? .15 : .17), cab); e.rotation.x = z * (gato ? .3 : .5); const i = malla(geo('cono', .055, .12, 4), '#ffb3cf', -.005, .25, z * .15, cab, false); i.rotation.x = z * .3; }
      else { const og = grupo(cab, -.02, .17, z * .27); const e = malla(geo('esf', 1, 14, 10), o.oreja || o.cab || c, 0, -.12, 0, og); e.scale.set(.11, .22, .06); const ei = malla(geo('esf', 1, 10, 8), o.orejaIn || o.hocico || '#f4d9c0', .015, -.13, -z * .02, og, false); ei.scale.set(.07, .16, .03); og.rotation.x = -z * .5; og.rotation.z = -.1; g.userData.orejas = (g.userData.orejas || []).concat(og); }
    }
    const t = grupo(g, -.4, .6, 0); malla(geo('cil', .035, .05, o.colaLarga ? .5 : .24, 8), o.colaC || c, 0, o.colaLarga ? .25 : .12, 0, t); if (!o.colaLarga) { const pc = malla(geo('esf', o.peludo ? .11 : .075, 10, 8), o.colaC || c, 0, .26, 0, t); pc.scale.set(.85, 1.25, .85); malla(geo('esf', .04, 8, 6), o.hocico || c, 0, .36, 0, t, false); }
    t.rotation.z = o.colaArriba ? (o.colaLarga ? .35 : .7) : 2.4; g.userData.cola = t;
    g.userData.cabeza = cab; g.userData.tierno = gato ? 'gato' : 'perro';
    g.scale.setScalar(o.esc || 1);
    return g;
  }
  function cuadrupedo(o) {
    if (o.tierno) return tierno(o);
    const g = new THREE.Group(), c = o.c;
    if (o.lana) { for (let i = 0; i < 9; i++) malla(geo('esf', .26, 12, 10), c, (i % 3 - 1) * .25, .62 + (i > 5 ? .12 : 0), (Math.floor(i / 3) - 1) * .2, g); }
    else { const cu = malla(geo('esf', 1, 18, 12), c, 0, .6, 0, g); cu.scale.set(.55, .32, .3); }
    if (o.manchas) for (let i = 0; i < 3; i++) { const m = malla(geo('esf', .12, 10, 8), o.manchas, -.2 + i * .2, .78, (i % 2 ? .2 : -.2), g); m.scale.set(1.2, .5, 1); }
    const pata = o.pata || o.cab || c;
    for (const x of [-.32, .32]) for (const z of [-.15, .15]) malla(geo('cil', .07, .06, .48, 8), pata, x, .25, z, g);
    const cab = grupo(g, .55, .82, 0);
    const h = malla(geo('esf', 1, 16, 12), o.cab || c, 0, 0, 0, cab); h.scale.set(.25, .22, .2);
    const hocico = malla(geo('esf', 1, 12, 8), o.hocico || o.cab || c, .2, -.06, 0, cab); hocico.scale.set(.14, .11, .13);
    malla(geo('esf', .02, 6, 4), '#2b1f33', .33, -.03, 0, cab, false);
    for (const z of [-.09, .09]) malla(geo('esf', .035, 8, 6), '#2b1f33', .14, .06, z, cab, false);
    for (const z of [-1, 1]) {
      let e;
      if (o.orejas === 'largas') { e = malla(geo('cono', .07, .45, 8), o.cab || c, -.05, .3, z * .1, cab); e.rotation.x = z * .35; }
      else if (o.orejas === 'gato') { e = malla(geo('cono', .08, .16, 4), o.cab || c, -.02, .2, z * .12, cab); e.rotation.x = z * .25; }
      else if (o.orejas === 'perro') { e = malla(geo('esf', 1, 10, 8), o.oreja || o.cab || c, -.05, .02, z * .2, cab); e.scale.set(.08, .17, .05); e.rotation.x = z * .3; }
      else { e = malla(geo('esf', 1, 10, 8), o.cab || c, -.05, .12, z * .2, cab); e.scale.set(.06, .05, .12); }
      if (o.cuernos) { const k = malla(geo('cono', .04, .22, 8), '#f4ead2', -.05, .2, z * .16, cab); k.rotation.x = -z * .9; }
    }
    if (o.joroba) { const j = malla(geo('esf', .28, 14, 10), c, 0, .92, 0, g); j.scale.y = .8; }
    if (o.cola !== false) { const t = grupo(g, -.55, .7, 0); const k = malla(geo('cil', .03, .045, o.colaLarga ? .55 : .3, 8), o.colaC || c, 0, .15, 0, t); t.rotation.z = o.colaArriba ? .5 : 2.4; }
    if (o.cuello) { cab.position.set(.62, 1.25, 0); const cu = malla(geo('cil', .1, .14, .6, 10), c, .55, .98, 0, g); cu.rotation.z = -.5; }
    g.userData.cabeza = cab;
    g.scale.setScalar(o.esc || 1);
    return g;
  }
  function establo() {
    const g = new THREE.Group(), madera = '#9a6237', oscura = '#6e4426';
    for (const [x, z, h] of [[-2.6, -1.4, 3.2], [2.6, -1.4, 3.2], [-2.6, 1.4, 2.5], [2.6, 1.4, 2.5]]) malla(geo('caja', .22, h, .22), madera, x, h / 2, z, g);
    for (let i = 0; i < 9; i++) malla(geo('caja', .62, 2.9, .1), i % 2 ? madera : oscura, -2.5 + i * .62, 1.45, -1.5, g);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) malla(geo('caja', .1, .14, 2.8), oscura, sx * 2.65, .6 + i * .7, 0, g);
    const techo = grupo(g, 0, 3.05, 0); techo.rotation.x = .24;
    for (let i = 0; i < 12; i++) malla(geo('caja', .5, .1, 3.6), i % 2 ? '#b57a46' : '#a56d3d', -2.85 + i * .52, 0, 0, techo);
    for (let i = 0; i < 40; i++) { const p = malla(geo('cil', .015, .015, .6, 4), '#e8c35a', (Math.random() - .5) * 5.6, .1, (Math.random() - .5) * 2.8, g, false); p.rotation.z = Math.PI / 2; p.rotation.y = Math.random() * 3; }
    malla(geo('caja', 5.4, .06, 3), '#d8b25a', 0, .03, 0, g);
    return g;
  }
  function palmera() {
    const g = new THREE.Group(); let y = 0;
    for (let i = 0; i < 7; i++) { const s = malla(geo('cil', .13 - i * .008, .16 - i * .008, .45, 10), i % 2 ? '#8a5a3c' : '#9e6b46', Math.sin(i * .5) * .1, y + .22, 0, g); y += .42; }
    for (let i = 0; i < 7; i++) { const h = grupo(g, Math.sin(3) * .1, y, 0); h.rotation.y = i / 7 * TAU; const f = malla(geo('esf', 1, 12, 8), '#3f9e4d', .7, -.15, 0, h); f.scale.set(.8, .07, .22); f.rotation.z = -.35; }
    return g;
  }
  function lago() {
    const g = new THREE.Group();
    const l = malla(geo('circ', 1, 30), mat('#cfe3f5', { brillo: 140, spec: 0xffffff }), 0, .03, 0, g, false); l.rotation.x = -Math.PI / 2; l.scale.set(1.4, .9, 1);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; malla(geo('dode', .1), '#9aa0aa', Math.cos(a) * 1.45, .06, Math.sin(a) * .95, g); }
    const p = grupo(g, .2, .05, 0); const cu = malla(geo('esf', 1, 12, 8), '#ffffff', 0, .1, 0, p); cu.scale.set(.16, .1, .1); malla(geo('esf', .07, 10, 8), '#ffffff', .14, .2, 0, p); malla(geo('cono', .03, .08, 6), '#ffa53b', .23, .2, 0, p).rotation.z = -Math.PI / 2;
    return g;
  }
  function casita() {
    const g = new THREE.Group();
    malla(geo('caja', .9, .7, .8), '#fff4e2', 0, .35, 0, g);
    const t = malla(geo('cono', .75, .5, 4), '#c8553d', 0, .95, 0, g); t.rotation.y = Math.PI / 4;
    malla(geo('caja', .22, .35, .02), '#7a4a2a', 0, .18, .41, g);
    malla(geo('caja', .18, .18, .02), matLuz('#ffd77a', .8), .28, .42, .41, g);
    return g;
  }
  function fogata() {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) { const l = malla(geo('cil', .05, .05, .6, 6), '#7a4a2a', 0, .06, 0, g); l.rotation.z = Math.PI / 2; l.rotation.y = i / 5 * TAU; }
    const f = malla(geo('cono', .2, .5, 8), new THREE.MeshBasicMaterial({ color: 0xffa53b, transparent: true, opacity: .9 }), 0, .3, 0, g, false);
    const f2 = malla(geo('cono', .11, .32, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a }), 0, .22, 0, g, false);
    g.userData.anim = (t) => { f.scale.y = 1 + Math.sin(t * 9) * .15; f2.scale.y = 1 + Math.cos(t * 11) * .2; };
    return g;
  }
  function estrellaForma(r1 = .3, r2 = .13, prof = .08) {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = i / 10 * TAU + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); }
    const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }); g.center(); return g;
  }
  function estrella(r = .4, color = '#ffd34d') {
    const g = new THREE.Group();
    malla(estrellaForma(r, r * .45), new THREE.MeshPhongMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: .55, shininess: 100 }), 0, 0, 0, g);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texSuave(), color: 0xfff1b0, transparent: true, opacity: .8, depthWrite: false })); halo.scale.setScalar(r * 4); g.add(halo);
    return g;
  }
  function estrellaBelen() {
    const g = new THREE.Group(); g.add(estrella(.45));
    const cola = malla(geo('cono', .14, 1.4, 10), new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: .55 }), .55, -.55, 0, g, false); cola.rotation.z = Math.PI * .75;
    g.userData.anim = (t) => { g.rotation.y = Math.sin(t) * .3; };
    return g;
  }
  function nochebuena(esc = 1) {
    const g = new THREE.Group();
    malla(geo('cil', .22, .17, .32, 14), '#c08a5a', 0, .16, 0, g);
    malla(geo('cil', .2, .2, .04, 14), '#4a3020', 0, .31, 0, g);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const h = malla(geo('esf', 1, 10, 6), '#2f7d3f', Math.cos(a) * .22, .38, Math.sin(a) * .22, g); h.scale.set(.18, .04, .1); h.rotation.y = -a; }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; const h = malla(geo('esf', 1, 10, 6), '#d7263d', Math.cos(a) * .15, .46, Math.sin(a) * .15, g); h.scale.set(.15, .03, .07); h.rotation.y = -a; h.rotation.z = .25; }
    malla(geo('esf', .04, 8, 6), '#ffd34d', 0, .49, 0, g);
    g.scale.setScalar(esc); return g;
  }
  function serieLuces(n = 9, ancho = 2.4, alto = .4) {
    const g = new THREE.Group(), C = ['#ff4d6d', '#ffd34d', '#4dd2ff', '#7be37b', '#c98bff'], bulbs = [];
    const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(V3((u - .5) * ancho, -Math.sin(u * Math.PI) * alto, 0)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1f4a2a })));
    for (let i = 0; i < n; i++) { const u = (i + .5) / n; const m = new THREE.MeshBasicMaterial({ color: C[i % 5] }); const b = malla(geo('esf', 1, 10, 8), m, (u - .5) * ancho, -Math.sin(u * Math.PI) * alto - .07, 0, g, false); b.scale.set(.06, .09, .06); bulbs.push(m); }
    g.userData.anim = (t) => bulbs.forEach((m, i) => { m.color.set(C[(i + Math.floor(t * 2)) % 5]); });
    return g;
  }

  /* ---------- Dulces (casa de jengibre) ---------- */
  const JENGIBRE = '#b9733b';
  function texJengibre() {
    return texCanvas(256, 256, (x) => { x.fillStyle = JENGIBRE; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${90 + Math.random() * 60},${50 + Math.random() * 30},20,.25)`; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } }, [2, 2]);
  }
  function bastonDulce(h = .7, r = .05) {
    const g = new THREE.Group(), m = new THREE.MeshPhongMaterial({ map: texRayas('#ffffff', '#e0263d', 5), shininess: 90 });
    malla(geo('cil', r, r, h, 12), m, 0, h / 2, 0, g);
    const t = malla(geo('toro', h * .22, r, 10, 18, Math.PI), m, h * .22, h, 0, g);
    return g;
  }
  function gomita(c, r = .14) { const g = new THREE.Group(); const m = malla(geo('esf', r, 16, 10, 0, TAU, 0, Math.PI / 2), mat(c, { brillo: 90, op: .9 }), 0, 0, 0, g); for (let i = 0; i < 8; i++) malla(geo('esf', .012, 4, 3), '#ffffff', (Math.random() - .5) * r * 1.2, r * .5 + Math.random() * r * .4, (Math.random() - .5) * r * 1.2, g, false); return g; }
  function disco(c, r = .1, h = .04) { const g = new THREE.Group(); const d = malla(geo('cil', r, r, h, 16), mat(c, { brillo: 90 }), 0, h / 2, 0, g); return g; }
  function menta() { const g = new THREE.Group(); const d = malla(geo('cil', .14, .14, .05, 24), new THREE.MeshPhongMaterial({ map: texEspiral('#ffffff', '#e0263d'), shininess: 100 }), 0, .025, 0, g); return g; }
  function paleta() { const g = new THREE.Group(); malla(geo('cil', .015, .015, .45, 6), '#ffffff', 0, .22, 0, g); const d = malla(geo('cil', .17, .17, .05, 24), new THREE.MeshPhongMaterial({ map: texEspiral('#ff8fb8', '#ffffff'), shininess: 100 }), 0, .55, 0, g); d.rotation.x = Math.PI / 2; return g; }
  function galletaEstrella() { const g = new THREE.Group(); const s = malla(estrellaForma(.2, .09, .05), JENGIBRE, 0, 0, 0, g); malla(estrellaForma(.17, .07, .01), '#ffffff', 0, 0, .04, g); return g; }
  function hombreJengibre(esc = 1) {
    const g = new THREE.Group();
    const s = new THREE.Shape(); s.absarc(0, .62, .17, 0, TAU);
    const forma = (w, h, y) => malla(geo('esf', 1, 14, 10), JENGIBRE, 0, y, 0, g);
    const cu = forma(); cu.scale.set(.2, .26, .06); cu.position.y = .32;
    const ca = malla(geo('esf', .16, 14, 10), JENGIBRE, 0, .68, 0, g); ca.scale.z = .4;
    for (const sx of [-1, 1]) { const b = malla(geo('esf', 1, 10, 8), JENGIBRE, sx * .24, .42, 0, g); b.scale.set(.14, .06, .05); b.rotation.z = sx * -.4; const p = malla(geo('esf', 1, 10, 8), JENGIBRE, sx * .1, .06, 0, g); p.scale.set(.07, .14, .05); }
    for (const sx of [-1, 1]) malla(geo('esf', .02, 6, 4), '#2b1f33', sx * .05, .71, .065, g, false);
    for (let i = 0; i < 3; i++) malla(geo('esf', .025, 6, 4), ['#e0263d', '#3cb371', '#ffd34d'][i], 0, .42 - i * .1, .07, g, false);
    const b = malla(geo('toro', .04, .01, 4, 10, Math.PI), '#ffffff', 0, .66, .065, g, false); b.rotation.z = Math.PI;
    g.scale.setScalar(esc); return g;
  }
  function arbolGomita() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) malla(geo('cono', .3 - i * .07, .35, 12), mat('#2fbf71', { brillo: 80, op: .92 }), 0, .2 + i * .22, 0, g); malla(geo('esf', .05, 8, 6), '#ffd34d', 0, .9, 0, g); return g; }
  function munecoNieve(esc = 1) {
    const g = new THREE.Group();
    malla(geo('esf', .3, 16, 12), '#ffffff', 0, .3, 0, g); malla(geo('esf', .22, 16, 12), '#ffffff', 0, .72, 0, g);
    const c = grupo(g, 0, 1.06, 0); malla(geo('esf', .16, 14, 10), '#ffffff', 0, 0, 0, c);
    for (const sx of [-1, 1]) malla(geo('esf', .02, 6, 4), '#2b1f33', sx * .06, .04, .14, c, false);
    malla(geo('cono', .03, .14, 8), '#ff8c2e', 0, 0, .21, c).rotation.x = Math.PI / 2;
    malla(geo('cil', .12, .12, .18, 14), '#2b2b33', 0, .2, 0, c); malla(geo('cil', .18, .18, .02, 14), '#2b2b33', 0, .11, 0, c);
    malla(geo('toro', .15, .04, 8, 18), '#e0263d', 0, .9, 0, g).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) malla(geo('esf', .025, 6, 4), '#2b1f33', 0, .82 - i * .12 + (i > 0 ? -.05 : 0), .21 + (i ? .05 : 0), g, false);
    g.scale.setScalar(esc); return g;
  }
  function casaJengibre(etapa) {
    const g = new THREE.Group(), tex = texJengibre(), mj = new THREE.MeshLambertMaterial({ map: tex });
    const sup = { paredes: [], techo: [] };
    if (etapa >= 1) {
      for (const [x, z, w, d] of [[0, -1.1, 3, .18], [0, 1.1, 3, .18], [-1.5, 0, .18, 2.38], [1.5, 0, .18, 2.38]]) { const m = malla(geo('caja', w, 2, d), mj, x, 1, z, g); m.userData.sup = 'pared'; sup.paredes.push(m); }
      for (const z of [-1.1, 1.1]) { const s = new THREE.Shape(); s.moveTo(-1.5, 0); s.lineTo(1.5, 0); s.lineTo(0, 1.25); s.closePath(); const m = malla(new THREE.ExtrudeGeometry(s, { depth: .18, bevelEnabled: false }), mj, 0, 2, z - .09, g); m.userData.sup = 'pared'; sup.paredes.push(m); }
    }
    if (etapa >= 2) {
      for (const sx of [-1, 1]) { const t = malla(geo('caja', 2.15, .16, 2.8), mj, sx * .82, 2.62, 0, g); t.rotation.z = -sx * Math.atan2(1.25, 1.5); t.userData.sup = 'techo'; sup.techo.push(t); }
    }
    if (etapa >= 3) {
      const gl = mat('#ffffff', { brillo: 40 });
      for (const sx of [-1, 1]) { const b = malla(geo('caja', 2.2, .1, .14), gl, sx * .82, 2.72, 1.45, g); b.rotation.z = -sx * Math.atan2(1.25, 1.5); const b2 = b.clone(); b2.position.z = -1.45; g.add(b2); }
      for (let i = 0; i < 14; i++) { const x = -1.6 + i * .25; const d = malla(geo('cono', .06, .2, 6), gl, x, 1.95 - (i % 2) * .04, 1.48, g); d.rotation.x = Math.PI; const d2 = d.clone(); d2.position.z = -1.48; g.add(d2); }
      const puerta = malla(geo('caja', .7, 1.1, .05), '#6e3a1f', 0, .55, 1.22, g); malla(geo('toro', .35, .04, 6, 16, Math.PI), gl, 0, 1.1, 1.24, g);
      for (const sx of [-1, 1]) { malla(geo('caja', .5, .5, .04), matLuz('#ffd77a', .7), sx * .95, 1.25, 1.21, g); malla(geo('caja', .56, .06, .06), gl, sx * .95, 1.25, 1.24, g); malla(geo('caja', .06, .56, .06), gl, sx * .95, 1.25, 1.24, g); }
      for (let i = 0; i < 8; i++) malla(geo('esf', .07, 8, 6), '#ffffff', -1.5 + (i % 2) * 3, .1 + Math.floor(i / 2) * .6, (i % 4 < 2 ? 1 : -1) * 1.2, g);
      malla(geo('cil', .2, .2, .5, 12), mj, .9, 3.1, -.4, g); malla(geo('cil', .22, .22, .08, 12), gl, .9, 3.37, -.4, g);
    }
    return { g, sup };
  }

  /* ---------- Árbol y adornos de la casa ---------- */
  function arbolGrande() {
    const g = new THREE.Group(), capas = [];
    malla(geo('cil', .55, .45, .6, 16), '#c0392b', 0, .3, 0, g); malla(geo('cil', .58, .58, .08, 16), '#ffd34d', 0, .6, 0, g);
    malla(geo('cil', .16, .2, .6, 10), '#7a4a2a', 0, .85, 0, g);
    const verdes = ['#1f7a45', '#228b4c', '#279657', '#2ea362'];
    for (let i = 0; i < 4; i++) { const c = malla(geo('cono', 1.9 - i * .38, 1.7, 26), verdes[i], 0, 1.85 + i * .95, 0, g); c.userData.sup = 'arbol'; capas.push(c); }
    return { g, capas, punta: V3(0, 5.35, 0) };
  }
  function esfera(c, r = .14) { const g = new THREE.Group(); malla(geo('esf', r, 16, 12), mat(c, { brillo: 120, spec: 0xffffff }), 0, r, 0, g); malla(geo('cil', .03, .03, .05, 8), '#d9d9d9', 0, r * 2 + .01, 0, g); return g; }
  function foco(c) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: c }); const b = malla(geo('esf', 1, 10, 8), m, 0, .09, 0, g, false); b.scale.set(.06, .1, .06); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: texSuave(), color: new THREE.Color(c), transparent: true, opacity: .7, depthWrite: false })); h.scale.setScalar(.45); h.position.y = .09; g.add(h); const f = Math.random() * 6; g.userData.anim = (t) => { h.material.opacity = .45 + Math.sin(t * 3 + f) * .3; }; return g; }
  function mono(c = '#e0263d') { const g = new THREE.Group(); for (const sx of [-1, 1]) { const l = malla(geo('esf', 1, 10, 8), mat(c, { brillo: 60 }), sx * .1, .12, 0, g); l.scale.set(.11, .07, .04); } malla(geo('esf', .04, 8, 6), c, 0, .12, 0, g); for (const sx of [-1, 1]) { const t = malla(geo('caja', .04, .16, .02), c, sx * .05, .0, 0, g); t.rotation.z = sx * .3; } return g; }
  function calcetin(c = '#e0263d') { const g = new THREE.Group(); malla(geo('caja', .3, .5, .12), c, 0, -.1, 0, g); malla(geo('caja', .42, .2, .12), c, .08, -.36, 0, g); malla(geo('caja', .36, .14, .14), '#ffffff', 0, .18, 0, g); return g; }
  function corona() { const g = new THREE.Group(); const t = malla(geo('toro', .4, .13, 10, 26), '#1f7a45', 0, 0, 0, g); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; malla(geo('esf', .05, 8, 6), '#e0263d', Math.cos(a) * .42, Math.sin(a) * .42, .1, g); } const m = mono(); m.position.set(0, -.42, .1); m.scale.setScalar(1.6); g.add(m); return g; }
  function guirnalda() { const g = new THREE.Group(); for (let i = 0; i < 16; i++) { const u = i / 15; const b = malla(geo('esf', .12, 8, 6), '#1f7a45', (u - .5) * 2.6, -Math.sin(u * Math.PI) * .45, 0, g); if (i % 3 === 0) malla(geo('esf', .06, 8, 6), '#e0263d', (u - .5) * 2.6, -Math.sin(u * Math.PI) * .45 - .1, .08, g); } return g; }
  function regalo(c, lazo, s = .5) { const g = new THREE.Group(); malla(geo('caja', s, s * .8, s), mat(c, { brillo: 40 }), 0, s * .4, 0, g); malla(geo('caja', s + .01, s * .8 + .01, s * .16), lazo, 0, s * .4, 0, g); malla(geo('caja', s * .16, s * .8 + .01, s + .01), lazo, 0, s * .4, 0, g); const m = mono(lazo); m.position.y = s * .8; m.scale.setScalar(s * 2); g.add(m); return g; }
  function chimenea() {
    const g = new THREE.Group(), lad = texCanvas(128, 128, (x) => { x.fillStyle = '#b5553c'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#e8d6c8'; x.lineWidth = 3; for (let r = 0; r < 8; r++) { x.beginPath(); x.moveTo(0, r * 16); x.lineTo(128, r * 16); x.stroke(); for (let c = 0; c < 4; c++) { const xx = c * 32 + (r % 2) * 16; x.beginPath(); x.moveTo(xx, r * 16); x.lineTo(xx, r * 16 + 16); x.stroke(); } } }, [2, 2]);
    const ml = new THREE.MeshLambertMaterial({ map: lad });
    malla(geo('caja', 2.4, 2, .7), ml, 0, 1, 0, g); malla(geo('caja', 2.7, .18, .9), '#f4ead2', 0, 2.05, 0, g);
    malla(geo('caja', 1.2, 1, .2), '#2b1f1a', 0, .6, .3, g);
    const f = fogata(); f.position.set(0, .15, .3); f.scale.setScalar(1.3); g.add(f); g.userData.anim = f.userData.anim;
    const luz = new THREE.PointLight(0xffa04a, .8, 6); luz.position.set(0, .8, 1); g.add(luz);
    return g;
  }
  function velas() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { malla(geo('cil', .07, .07, .3 + i * .12, 12), '#fff4e2', -.18 + i * .18, .15 + i * .06, 0, g); const f = malla(geo('cono', .035, .1, 8), new THREE.MeshBasicMaterial({ color: 0xffc34d }), -.18 + i * .18, .36 + i * .12, 0, g, false); } malla(geo('cil', .38, .38, .04, 18), '#1f7a45', 0, .02, 0, g); return g; }
  function ventanaNieve() {
    const g = new THREE.Group();
    const t = texCanvas(256, 256, (x) => { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#1b2050'); gr.addColorStop(1, '#4a5a9a'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { x.globalAlpha = Math.random(); x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, Math.random() * 2.5 + .5, 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#eef4ff'; x.beginPath(); x.ellipse(128, 260, 200, 50, 0, 0, 7); x.fill(); x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(200, 50, 16, 0, 7); x.fill(); });
    malla(geo('plano', 2, 1.6), new THREE.MeshBasicMaterial({ map: t }), 0, 0, 0, g, false);
    const mm = mat('#ffffff');
    for (const [w, h, x, y] of [[2.2, .1, 0, .85], [2.2, .1, 0, -.85], [.1, 1.8, -1.05, 0], [.1, 1.8, 1.05, 0], [.06, 1.6, 0, 0], [2, .06, 0, 0]]) malla(geo('caja', w, h, .1), mm, x, y, .04, g);
    malla(geo('caja', 2.4, .12, .3), mm, 0, -.93, .12, g);
    return g;
  }
  function trenecito() {
    const g = new THREE.Group();
    malla(geo('caja', .5, .35, .3), '#e0263d', 0, .3, 0, g); malla(geo('cil', .15, .15, .4, 12), '#1f7a45', .35, .28, 0, g).rotation.z = Math.PI / 2;
    malla(geo('cil', .05, .07, .2, 8), '#2b2b33', .45, .55, 0, g);
    for (const x of [-.15, .15, .45]) for (const z of [-.16, .16]) malla(geo('cil', .09, .09, .04, 12), '#ffd34d', x, .1, z, g).rotation.x = Math.PI / 2;
    return g;
  }

  /* ---------- Comida navideña ---------- */
  function plato(c = '#ffffff') { const g = new THREE.Group(); malla(geo('cil', .42, .32, .06, 26), mat(c, { brillo: 60 }), 0, .03, 0, g); malla(geo('toro', .4, .025, 6, 28), '#d4af37', 0, .06, 0, g).rotation.x = Math.PI / 2; return g; }
  function montoncito(g, c, r = .28, h = .12, y = .06) { const m = malla(geo('esf', r, 16, 10, 0, TAU, 0, Math.PI / 2), c, 0, y, 0, g); m.scale.y = h / r; return m; }
  function salpicar(g, colores, n, r = .25, y = .14, tam = .03, forma = 'esf') { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r; const m = malla(forma === 'caja' ? geo('caja', tam * 1.4, tam, tam * 1.4) : geo('esf', tam, 8, 6), colores[i % colores.length], Math.cos(a) * d, y + (1 - d / r) * .04, Math.sin(a) * d, g, false); m.rotation.y = a; } }
  function olla(c = '#a0522d') { const g = new THREE.Group(); malla(geo('esf', .38, 18, 12, 0, TAU, Math.PI * .25, Math.PI * .75), mat(c, { doble: true }), 0, .32, 0, g); for (const sx of [-1, 1]) malla(geo('toro', .08, .025, 6, 12), c, sx * .38, .44, 0, g).rotation.y = Math.PI / 2; return g; }
  function platillo(id) {
    const g = new THREE.Group();
    switch (id) {
      case 'ponche': { const o = olla('#b5653a'); g.add(o); const l = malla(geo('cil', .3, .3, .02, 20), '#c76a3a', 0, .5, 0, g); salpicar(g, ['#ffb347', '#e05a3a', '#f4d35e', '#7a4a2a'], 12, .24, .52, .05); const c = malla(geo('cil', .02, .02, .5, 6), '#8a5a3c', .1, .6, 0, g); c.rotation.z = .6; for (let i = 0; i < 2; i++) { const t = malla(geo('cil', .06, .045, .14, 12), '#b5653a', -.55 + i * .25, .07, .3, g); } break; }
      case 'romeritos': { g.add(plato()); montoncito(g, '#3e2a1f', .3, .12); salpicar(g, ['#3f7d3a', '#2f6a2e'], 40, .26, .13, .022, 'caja'); salpicar(g, ['#f2d27a'], 6, .22, .15, .05); salpicar(g, ['#e88b6a'], 4, .2, .17, .045); break; }
      case 'bacalao': { g.add(plato()); montoncito(g, '#e05a3a', .3, .12); salpicar(g, ['#f4ead2'], 14, .24, .14, .04, 'caja'); salpicar(g, ['#4b6b2a'], 6, .22, .16, .035); salpicar(g, ['#f4d35e'], 3, .2, .17, .045); break; }
      case 'pavo': { g.add(plato('#f4ead2')); const c = malla(geo('esf', 1, 18, 12), mat('#a65d23', { brillo: 50 }), 0, .2, 0, g); c.scale.set(.3, .17, .22); for (const sz of [-1, 1]) { const p = malla(geo('esf', 1, 12, 8), mat('#a65d23', { brillo: 50 }), .2, .2, sz * .14, g); p.scale.set(.15, .07, .07); malla(geo('cil', .02, .02, .08, 6), '#ffffff', .36, .2, sz * .14, g).rotation.z = Math.PI / 2; } salpicar(g, ['#3f9e4d', '#ffb347'], 10, .4, .08, .04); break; }
      case 'tamales': { g.add(plato()); for (let i = 0; i < 4; i++) { const t = grupo(g, (i % 2 - .5) * .26, .12, (Math.floor(i / 2) - .5) * .24); const h = malla(geo('esf', 1, 12, 8), '#e9d79c', 0, 0, 0, t); h.scale.set(.18, .07, .09); const m = malla(geo('esf', 1, 10, 8), '#f6e3a8', .02, .04, 0, t); m.scale.set(.12, .04, .06); t.rotation.y = i * .6; } break; }
      case 'bunuelos': { g.add(plato()); for (let i = 0; i < 3; i++) { const d = malla(geo('cil', .3 - i * .02, .3 - i * .02, .03, 20), '#e3a85a', 0, .08 + i * .035, 0, g); d.rotation.z = (Math.random() - .5) * .1; } salpicar(g, ['#ffffff'], 30, .26, .19, .012); malla(geo('cil', .3, .3, .005, 20), mat('#a0522d', { op: .6 }), 0, .2, 0, g); break; }
      case 'ensalada': { const t = grupo(g); malla(geo('esf', .36, 18, 12, 0, TAU, Math.PI / 2, Math.PI / 2), mat('#ffffff', { brillo: 60, doble: true }), 0, .36, 0, t); montoncito(g, '#fbe8f0', .3, .1, .3); salpicar(g, ['#e05a3a', '#f4d35e', '#8a5a3c', '#3b2a40'], 18, .24, .36, .03); break; }
      case 'galletas': { g.add(plato('#e8f4ff')); for (let i = 0; i < 5; i++) { const s = galletaEstrella(); s.rotation.x = -Math.PI / 2; s.position.set(Math.cos(i * 1.3) * .2, .1 + i * .02, Math.sin(i * 1.3) * .2); g.add(s); } const h = hombreJengibre(.45); h.position.set(0, .12, 0); h.rotation.x = -1.2; g.add(h); break; }
      case 'chocolate': { for (let i = 0; i < 2; i++) { const t = grupo(g, (i - .5) * .42, 0, 0); malla(geo('cil', .14, .11, .26, 16), '#e0263d', 0, .13, 0, t); malla(geo('cil', .125, .125, .01, 16), '#5a3322', 0, .25, 0, t); salpicar(t, ['#ffffff', '#ffd1e6'], 4, .07, .27, .03, 'caja'); malla(geo('toro', .06, .018, 6, 12), '#e0263d', .15, .14, 0, t); } break; }
      case 'enchiladas': {   // enchiladas suizas: tres tortillas enrolladas con salsa verde, crema y queso gratinado
        g.add(plato()); for (let i = 0; i < 3; i++) { const e = malla(geo('cil', .075, .075, .5, 14), '#f1d9a0', 0, .12, (i - 1) * .15, g); e.rotation.z = Math.PI / 2; }
        const sal = malla(geo('esf', 1, 18, 10, 0, TAU, 0, Math.PI / 2), '#6fa83c', 0, .1, 0, g); sal.scale.set(.3, .1, .26);
        const crema = malla(geo('esf', 1, 18, 10, 0, TAU, 0, Math.PI / 2), '#fbf6ea', 0, .16, 0, g); crema.scale.set(.24, .06, .2);
        salpicar(g, ['#f6d04d', '#f2c13a'], 18, .2, .21, .025); salpicar(g, ['#ffffff'], 6, .22, .22, .03, 'caja'); salpicar(g, ['#e0263d'], 3, .18, .23, .03); break; }
      case 'espagueti': {   // espagueti en salsa verde con milanesa
        g.add(plato()); const sp = grupo(g, -.1, .1, 0);
        for (let i = 0; i < 7; i++) { const t = malla(geo('toro', .07 + i * .022, .016, 5, 20), '#8fbf4f', 0, i * .006, 0, sp); t.rotation.x = Math.PI / 2; t.rotation.y = i * .4; }
        salpicar(sp, ['#5d8f2c'], 8, .16, .06, .02); salpicar(sp, ['#ffffff'], 6, .14, .08, .02, 'caja');
        const mil = malla(geo('cil', .16, .16, .04, 14), '#c48a3a', .17, .1, .03, g); mil.scale.set(1, 1, .8); mil.rotation.z = .08; salpicar(mil, ['#a46b28', '#d9a456'], 14, .13, .025, .018);
        malla(geo('caja', .1, .015, .04), '#f6e66b', .2, .13, -.1, g).rotation.y = .4; break; }
      case 'quesadillas': {   // quesadillas doraditas con queso que se sale
        g.add(plato()); for (let i = 0; i < 3; i++) { const q = grupo(g, Math.cos(i * 2.1) * .13, .08, Math.sin(i * 2.1) * .13); q.rotation.y = i * 2.1 + .6;
          const m = malla(geo('cil', .17, .17, .04, 18, 1, false, 0, Math.PI), '#e9c77a', 0, 0, 0, q); malla(geo('caja', .3, .02, .03), '#fff1a8', 0, .01, .01, q); salpicar(q, ['#c9963f'], 5, .12, .025, .02); }
        malla(geo('cil', .07, .06, .05, 12), '#2f7d3a', .22, .1, .2, g); malla(geo('cil', .07, .06, .05, 12), '#c0392b', -.22, .1, .2, g); break; }
      case 'taquitos': {   // taquitos dorados con crema, lechuga y queso
        g.add(plato()); for (let i = 0; i < 4; i++) { const t = malla(geo('cil', .045, .045, .46, 12), '#d9a24a', 0, .1, (i - 1.5) * .1, g); t.rotation.z = Math.PI / 2; t.rotation.y = (i - 1.5) * .06; }
        salpicar(g, ['#7fbf4a', '#9bd164'], 20, .22, .15, .02, 'caja'); for (let i = 0; i < 4; i++) { const c = malla(geo('caja', .4, .015, .03), '#fbf6ea', 0, .16, (i - 1.5) * .1, g); c.rotation.y = .05 * i; }
        salpicar(g, ['#ffffff'], 10, .2, .18, .018, 'caja'); salpicar(g, ['#e0263d'], 3, .18, .18, .03); break; }
      case 'chilaquiles': {   // chilaquiles verdes con pollo, crema y cebolla
        g.add(plato()); for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * .24; const tri = malla(geo('cil', .07, .07, .015, 3), i % 3 ? '#e6b85a' : '#d6a347', Math.cos(a) * d, .09 + Math.random() * .06, Math.sin(a) * d, g); tri.rotation.set(Math.random() * .8, Math.random() * 3, Math.random() * .8); }
        const sal = malla(geo('esf', 1, 16, 8, 0, TAU, 0, Math.PI / 2), mat('#6fa83c', { op: .8 }), 0, .08, 0, g); sal.scale.set(.27, .08, .27);
        salpicar(g, ['#fbf6ea'], 8, .18, .17, .035); salpicar(g, ['#f3e7ff'], 6, .18, .18, .02, 'caja'); salpicar(g, ['#f6efe0'], 6, .16, .17, .03); break; }
      case 'pizza': {   // pizza de pepperoni con queso derretido
        malla(geo('cil', .44, .44, .04, 28), '#b07a45', 0, .02, 0, g); malla(geo('cil', .38, .38, .05, 28), '#e7b25e', 0, .06, 0, g);
        malla(geo('cil', .34, .34, .02, 28), '#c8402a', 0, .09, 0, g); malla(geo('cil', .32, .32, .02, 28), mat('#f7d56a', { brillo: 30 }), 0, .1, 0, g);
        for (let i = 0; i < 9; i++) { const a = i * 2.39, r = .08 + (i % 3) * .085; malla(geo('cil', .045, .045, .015, 14), '#b3263a', Math.cos(a) * r, .115, Math.sin(a) * r, g); }
        salpicar(g, ['#3f8a3a', '#2f7d3a'], 10, .26, .115, .02, 'caja'); salpicar(g, ['#7a5236'], 6, .26, .115, .022);
        for (let i = 0; i < 4; i++) { const c = malla(geo('caja', .7, .006, .008), '#9a6a35', 0, .122, 0, g); c.rotation.y = i * Math.PI / 4; } break; }
      case 'hamburguesas': {   // dos hamburguesas con papitas
        g.add(plato()); for (let i = 0; i < 2; i++) { const h = grupo(g, (i - .5) * .3, .06, -.04);
          malla(geo('cil', .12, .11, .05, 18), '#d99a4a', 0, .025, 0, h); malla(geo('cil', .125, .125, .045, 18), '#5a3320', 0, .07, 0, h);
          const q = malla(geo('caja', .2, .012, .2), '#f6c93a', 0, .097, 0, h); q.rotation.y = .7; malla(geo('cil', .13, .13, .012, 14), '#6fbf4a', 0, .11, 0, h);
          malla(geo('cil', .1, .1, .015, 14), '#d93a2a', 0, .122, 0, h); const t = malla(geo('esf', .125, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e3a24a', { brillo: 40 }), 0, .13, 0, h); t.scale.y = .7;
          salpicar(h, ['#fff4d6'], 7, .08, .2, .012); }
        for (let i = 0; i < 9; i++) { const f = malla(geo('caja', .025, .025, .16), '#f2c94a', .05 + (i % 3) * .05, .09 + Math.floor(i / 3) * .02, .2, g); f.rotation.y = (i - 4) * .12; } break; }
      case 'banderillas': {   // banderillas (salchicha empanizada en palito) con cátsup y mostaza
        g.add(plato()); for (let i = 0; i < 3; i++) { const b = grupo(g, 0, .09, (i - 1) * .14); b.rotation.y = .25 - i * .25;
          const c = malla(geo('cil', .05, .05, .3, 14), '#c98a3a', 0, 0, 0, b); c.rotation.z = Math.PI / 2; for (const sx of [-1, 1]) malla(geo('esf', .05, 12, 8), '#c98a3a', sx * .15, 0, 0, b);
          const pa = malla(geo('cil', .01, .01, .22, 6), '#ecd9a8', -.28, 0, 0, b); pa.rotation.z = Math.PI / 2;
          for (let k = 0; k < 5; k++) { const z = malla(geo('caja', .05, .012, .012), k % 2 ? '#f2c12e' : '#d7263d', -.11 + k * .055, .05, 0, b); z.rotation.y = k % 2 ? .6 : -.6; } } break; }
      case 'chocolatePan': {   // chocolate caliente con conchas
        const ch = platillo('chocolate'); ch.position.z = -.12; g.add(ch); const pl = plato(); pl.scale.setScalar(.6); pl.position.set(0, 0, .22); g.add(pl);
        for (const [x, c] of [[-.1, '#f7d0d8'], [.1, '#fff2df']]) { const b = malla(geo('esf', .09, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e3a85a', x, .04, .22, g); b.scale.y = .8; const t = malla(geo('esf', .092, 16, 10, 0, Math.PI * 2, 0, Math.PI / 3), c, x, .045, .22, g); t.scale.y = .8; } break; }
      case 'atole': {   // atole de cajeta en jarritos con tamales
        const ta = platillo('tamales'); ta.scale.setScalar(.75); ta.position.z = .14; g.add(ta);
        for (const x of [-.2, .2]) { const j = grupo(g, x, 0, -.2); malla(geo('cil', .1, .08, .2, 16), mat('#a8532a', { brillo: 20 }), 0, .1, 0, j); malla(geo('cil', .09, .09, .01, 16), '#c98a4a', 0, .195, 0, j); malla(geo('toro', .05, .014, 6, 10), '#a8532a', .11, .11, 0, j); } break; }
      case 'aguaJamaica': case 'aguaLimon': case 'aguaHorchata': {   // jarra de agua fresca con dos vasos y hielos
        const col = { aguaJamaica: '#9b1b3a', aguaLimon: '#c9e86a', aguaHorchata: '#f3ead8' }[id], vid = mat('#dff0ff', { op: .3, brillo: 90 });
        malla(geo('cil', .13, .11, .36, 18), vid, 0, .18, -.05, g); malla(geo('cil', .12, .1, .28, 18), mat(col, { op: .85 }), 0, .15, -.05, g); malla(geo('toro', .07, .015, 6, 12), vid, .15, .22, -.05, g);
        for (const x of [-.22, .22]) { malla(geo('cil', .07, .06, .18, 14), vid, x, .09, .14, g); malla(geo('cil', .062, .055, .14, 14), mat(col, { op: .85 }), x, .075, .14, g); for (let k = 0; k < 2; k++) malla(geo('caja', .04, .04, .04), mat('#ffffff', { op: .7 }), x + (k - .5) * .04, .15, .14, g); }
        if (id === 'aguaHorchata') salpicar(g, ['#a86a3a'], 6, .08, .3, .012); if (id === 'aguaLimon') { const l = malla(geo('esf', .05, 10, 8), '#7dbb3a', .22, .2, .14, g); l.scale.z = .4; } if (id === 'aguaJamaica') salpicar(g, ['#6d0f26'], 3, .06, .3, .02); break; }
      case 'tacosChorizo': {   // tacos de chorizo con papa, cebolla, cilantro y limón
        g.add(plato()); for (let i = 0; i < 4; i++) { const t = grupo(g, (i - 1.5) * .13, .1, 0); t.rotation.y = .15;
          const tor = malla(geo('esf', 1, 16, 10, 0, Math.PI), mat('#efd9a0', { doble: true }), 0, 0, 0, t); tor.scale.set(.06, .1, .2); tor.rotation.z = Math.PI;
          const rel = grupo(t, 0, .07, 0); rel.scale.set(.5, 1, 1.6); salpicar(rel, ['#b3402a', '#9a3020', '#c8502e'], 12, .07, 0, .028, 'caja'); salpicar(rel, ['#e8c06a'], 4, .06, .01, .03, 'caja'); salpicar(rel, ['#ffffff'], 4, .06, .03, .016, 'caja'); salpicar(rel, ['#3f8a3a'], 6, .06, .035, .014); }
        for (const x of [-.25, .25]) { const l = malla(geo('esf', .045, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#7dbb3a', x, .06, .25, g); l.scale.set(1, .6, 1); } break; }
      case 'pozole': { g.add(olla('#c0392b')); malla(geo('cil', .3, .3, .02, 20), '#c0392b', 0, .5, 0, g); salpicar(g, ['#fff4d6'], 16, .25, .52, .035); salpicar(g, ['#6fbf4a', '#e05a7a'], 8, .2, .53, .03, 'caja'); break; }
    }
    return g;
  }

  /* ---------- Mesa y cocina ---------- */
  function mesaLarga() {
    const g = new THREE.Group(), madera = '#9a6237';
    malla(geo('caja', 5.2, .14, 2.2), madera, 0, 1.15, 0, g);
    malla(geo('caja', 5.3, .02, 2.3), '#c0263d', 0, 1.23, 0, g);
    malla(geo('caja', 5.32, .021, .5), '#f4ead2', 0, 1.235, 0, g);
    for (const x of [-2.4, 2.4]) for (const z of [-.9, .9]) malla(geo('cil', .07, .06, 1.1, 8), madera, x, .55, z, g);
    const v = velas(); v.position.set(0, 1.24, 0); v.scale.setScalar(.8); g.add(v);
    return g;
  }
  function silla() { const g = new THREE.Group(), m = '#b57a46'; malla(geo('caja', .7, .1, .7), m, 0, .7, 0, g); malla(geo('caja', .7, .9, .08), m, 0, 1.15, -.31, g); for (const x of [-.3, .3]) for (const z of [-.3, .3]) malla(geo('cil', .04, .04, .7, 6), m, x, .35, z, g); malla(geo('caja', .6, .08, .6), '#c0263d', 0, .78, 0, g); return g; }
  function estufa() {
    const g = new THREE.Group();
    malla(geo('caja', 2.6, 1.3, 1.1), '#f4ead2', 0, .65, 0, g); malla(geo('caja', 2.7, .08, 1.2), '#7a8590', 0, 1.34, 0, g);
    malla(geo('caja', 1, .7, .02), '#2b2b33', -.6, .6, .56, g);
    for (const [x, z] of [[-.7, -.2], [.2, -.2], [-.7, .25], [.2, .25]]) malla(geo('toro', .16, .025, 6, 16), '#2b2b33', x, 1.39, z, g).rotation.x = Math.PI / 2;
    malla(geo('caja', 1.2, .9, .9), '#e7dccb', -.0 + 1.9, .45, 0, g);
    return g;
  }

  /* ---------- Familia y mascotas (vida real) ---------- */
  function nina(o = {}) {
    const g = new THREE.Group(), p = { g };
    const cuerpo = grupo(g); p.cuerpo = cuerpo;
    const ropa = o.ropa || '#ff9ec2', piel = PIEL;
    for (const s of [-1, 1]) { const pi = grupo(cuerpo, s * .1, .42, 0); malla(geo('cil', .07, .065, .34, 10), o.mallas || piel, 0, -.17, 0, pi); const z = malla(geo('esf', 1, 10, 8), o.zapato || '#ff6fa3', 0, -.36, .04, pi); z.scale.set(.09, .07, .14); p[s < 0 ? 'piernaI' : 'piernaD'] = pi; }
    malla(geo('cono', .32, .55, 18), ropa, 0, .62, 0, cuerpo);
    if (o.panal) { const pa = malla(geo('esf', .2, 14, 10), '#ffffff', 0, .42, 0, cuerpo); pa.scale.set(1, .7, .9); }
    for (const s of [-1, 1]) { const br = grupo(cuerpo, s * .2, .78, 0); br.rotation.z = s * .2; malla(geo('cil', .06, .055, .32, 8), ropa, 0, -.14, 0, br); malla(geo('esf', .06, 8, 6), piel, 0, -.32, 0, br); p[s < 0 ? 'brazoI' : 'brazoD'] = br; }
    const cab = cabeza(cuerpo, .82, .78); p.cabeza = cab;
    const peloM = mat(o.pelo || '#1b1820');
    const casco = malla(geo('esf', .53, 22, 14, 0, TAU, 0, Math.PI * .55), peloM, 0, .47, -.02, cab); casco.rotation.x = -.4;
    if (o.peinado === 'coletas') for (const s of [-1, 1]) { const c = malla(geo('esf', .16, 12, 10), peloM, s * .5, .55, -.1, cab); c.scale.set(.8, 1.3, .8); malla(geo('esf', .07, 8, 6), o.mono || '#ff6fa3', s * .45, .72, -.08, cab); }
    else if (o.peinado === 'chongo') { malla(geo('esf', .2, 14, 10), peloM, 0, 1, -.15, cab); malla(geo('toro', .14, .04, 6, 14), o.mono || '#7fb2ec', 0, .9, -.13, cab).rotation.x = Math.PI / 2; }
    else if (o.peinado === 'bebe') { malla(geo('esf', .06, 8, 6), peloM, 0, .98, .05, cab); const m = mono(o.mono || '#ff8fb8'); m.position.set(.2, .9, .1); m.scale.setScalar(1.3); cab.add(m); }
    else { const t = malla(geo('esf', 1, 14, 10), peloM, 0, .25, -.3, cab); t.scale.set(.45, .45, .2); }
    g.scale.setScalar(o.esc || 1);
    g.traverse(x => { if (x.isMesh) x.castShadow = true; });
    return p;
  }
  function gato() { const g = cuadrupedo({ tierno: true, c: '#3b3240', cab: '#3b3240', hocico: '#ffffff', orejas: 'gato', colaLarga: true, colaArriba: true, manchas: '#ffffff', pata: '#ffffff', esc: .55 }); return g; }
  function perro() { const g = cuadrupedo({ tierno: true, c: '#d9a066', cab: '#d9a066', hocico: '#f4e0c0', orejas: 'perro', oreja: '#8a5a3c', colaArriba: true, esc: .65 }); return g; }
  function cuna() { const g = new THREE.Group(), m = '#ffffff'; malla(geo('caja', 1.4, .1, .8), m, 0, .5, 0, g); malla(geo('caja', 1.3, .12, .7), '#ffd1e6', 0, .58, 0, g); for (const z of [-.4, .4]) for (let i = 0; i < 9; i++) malla(geo('cil', .02, .02, .5, 6), m, -.64 + i * .16, .78, z, g); for (const x of [-.7, .7]) malla(geo('caja', .06, 1.1, .82), m, x, .55, 0, g); for (const z of [-.4, .4]) malla(geo('caja', 1.4, .05, .05), m, 0, 1.05, z, g); return g; }
  function tina() { const g = new THREE.Group(); malla(geo('cil', .7, .55, .5, 22, false), mat('#ffffff', { brillo: 80, doble: true }), 0, .45, 0, g); const agua = malla(geo('cil', .66, .66, .02, 22), mat('#9fd8ff', { op: .8, brillo: 120 }), 0, .62, 0, g); for (let i = 0; i < 10; i++) malla(geo('esf', .08 + Math.random() * .06, 8, 6), mat('#ffffff', { op: .9 }), (Math.random() - .5) * .9, .66, (Math.random() - .5) * .9, g); for (const x of [-.4, .4]) for (const z of [-.3, .3]) malla(geo('esf', .07, 8, 6), '#d4af37', x, .17, z, g); const pato = grupo(g, .3, .66, 0); malla(geo('esf', .08, 10, 8), '#ffd34d', 0, 0, 0, pato); malla(geo('esf', .055, 10, 8), '#ffd34d', .05, .08, 0, pato); malla(geo('cono', .025, .06, 6), '#ff8c2e', .12, .08, 0, pato).rotation.z = -Math.PI / 2; return g; }
  function camita(c = '#ffd1e6') { const g = new THREE.Group(); malla(geo('caja', 1, .3, 1.6), '#ffffff', 0, .2, 0, g); malla(geo('caja', .95, .12, 1.5), c, 0, .41, .05, g); malla(geo('caja', .6, .1, .3), '#ffffff', 0, .48, -.6, g); malla(geo('caja', 1, .7, .08), '#ffffff', 0, .45, -.8, g); return g; }
  function carro(c = '#e0263d') {
    const g = new THREE.Group();
    malla(geo('caja', 2.6, .6, 1.3), mat(c, { brillo: 80 }), 0, .6, 0, g); malla(geo('caja', 1.5, .55, 1.2), mat(c, { brillo: 80 }), -.15, 1.15, 0, g);
    malla(geo('caja', 1.4, .45, 1.22), mat('#bfe0ff', { brillo: 120, op: .8 }), -.15, 1.17, 0, g);
    for (const x of [-.85, .85]) for (const z of [-.66, .66]) malla(geo('cil', .26, .26, .2, 16), '#22264a', x, .3, z, g).rotation.x = Math.PI / 2;
    for (const z of [-.45, .45]) malla(geo('esf', .08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 1.31, .65, z, g, false);
    const m = mono('#ffd34d'); m.position.set(-.15, 1.45, 0); m.scale.setScalar(2.2); g.add(m);
    return g;
  }
  // Casas y locales del pueblo: techo de dos aguas con nieve, chimenea, ventanas con marco, macetas, puerta con corona y luces
  function edificio(txt, color, techo, w = 3.2, h = 2.6) {
    const g = new THREE.Group(), D = 2.4, fz = D / 2, claro = new THREE.Color(color).lerp(new THREE.Color('#ffffff'), .5).getStyle(), oscuro = new THREE.Color(techo).multiplyScalar(.7).getStyle();
    malla(geo('caja', w, h, D), color, 0, h / 2, 0, g);
    malla(geo('caja', w + .08, .35, D + .08), oscuro, 0, .175, 0, g);                         // zócalo
    malla(geo('caja', w + .16, .14, D + .16), '#ffffff', 0, h + .02, 0, g);                    // cornisa
    for (const sx of [-1, 1]) malla(geo('caja', .14, h, .14), claro, sx * (w / 2 - .02), h / 2, fz, g);   // esquineros
    // Techo de dos aguas con nieve
    const alto = Math.min(1.6, w * .22), larg = Math.hypot(w / 2 + .3, alto), ang = Math.atan2(alto, w / 2 + .3);
    for (const sx of [-1, 1]) { const t = malla(geo('caja', larg, .14, D + .5), techo, sx * (w / 4 + .075), h + alto / 2 + .06, 0, g); t.rotation.z = -sx * ang; const n = malla(geo('caja', larg * .96, .07, D + .45), '#ffffff', sx * (w / 4 + .06), h + alto / 2 + .17, 0, g); n.rotation.z = -sx * ang; }
    const fr = new THREE.Shape(); fr.moveTo(-w / 2, 0); fr.lineTo(w / 2, 0); fr.lineTo(0, alto); fr.lineTo(-w / 2, 0);
    for (const sz of [-1, 1]) { const fa = new THREE.Mesh(new THREE.ShapeGeometry(fr), mat(color, { doble: true })); fa.position.set(0, h + .08, sz * (D / 2 - .01)); g.add(fa); }
    malla(geo('caja', .5, 1.1, .5), '#b0573a', w * .28, h + alto * .7, -.3, g); malla(geo('caja', .6, .12, .6), '#ffffff', w * .28, h + alto * .7 + .58, -.3, g);   // chimenea
    // Ventanas con marco, cruz, postigos y macetas con nochebuenas
    const pisos = h > 4.2 ? 2 : 1, cols = Math.max(2, Math.floor(w / 2.1)), pasoX = w / cols;
    for (let fila = 0; fila < pisos; fila++) for (let c = 0; c < cols; c++) {
      const x = -w / 2 + pasoX * (c + .5), y = pisos === 2 ? (fila === 0 ? h * .3 : h * .7) : h * .58;
      if (fila === 0 && Math.abs(x) < .9) continue;   // ahí va la puerta
      malla(geo('caja', .86, .86, .06), '#ffffff', x, y, fz + .02, g);
      malla(geo('caja', .7, .7, .05), matLuz('#ffe2a0', .55), x, y, fz + .05, g);
      malla(geo('caja', .05, .7, .02), '#ffffff', x, y, fz + .08, g); malla(geo('caja', .7, .05, .02), '#ffffff', x, y, fz + .08, g);
      for (const sx of [-1, 1]) malla(geo('caja', .3, .86, .04), techo, x + sx * .6, y, fz + .03, g);
      malla(geo('caja', .92, .16, .24), '#8a5a32', x, y - .53, fz + .12, g);
      for (let k = 0; k < 4; k++) malla(geo('esf', .09, 8, 6), k % 2 ? '#e0263d' : '#2f8a55', x - .3 + k * .2, y - .4, fz + .14, g);
      malla(geo('caja', .98, .06, .14), '#ffffff', x, y + .47, fz + .07, g);   // nieve en el marco
    }
    // Puerta con marco, tejadito, escalón y corona
    const dy = 1.35;
    malla(geo('caja', 1.08, dy + .14, .06), '#ffffff', 0, dy / 2, fz + .02, g);
    malla(geo('caja', .9, dy, .06), '#6e3a1f', 0, dy / 2, fz + .05, g);
    malla(geo('esf', .05, 8, 6), '#ffd34d', .3, dy * .5, fz + .1, g);
    malla(geo('caja', 1.5, .12, .14), '#c9ccd6', 0, .06, fz + .3, g);
    const tj = malla(geo('caja', 1.5, .08, .6), techo, 0, dy + .28, fz + .3, g); tj.rotation.x = .25; malla(geo('caja', 1.5, .05, .55), '#ffffff', 0, dy + .34, fz + .3, g).rotation.x = .25;
    const co = malla(geo('toro', .2, .06, 8, 18), '#2f8a55', 0, dy * .72, fz + .12, g); malla(geo('esf', .06, 8, 6), '#e0263d', 0, dy * .72 - .2, fz + .15, g);
    // Luces en el alero
    const lu = serieLuces(Math.max(8, Math.round(w * 2.2)), w + .2, .25); lu.position.set(0, h - .05, fz + .14); g.add(lu); g.userData.anim = lu.userData.anim;
    if (txt) { const l = new THREE.Mesh(geo('plano', Math.min(w * .8, 4.2), .9), new THREE.MeshBasicMaterial({ map: texTexto([txt], { w: 768, h: 160, tam: 64 }), transparent: true })); l.position.set(0, h - .62, fz + .1); const tb = malla(geo('caja', Math.min(w * .8, 4.2) + .2, 1.0, .06), '#ffffff', 0, h - .62, fz + .05, g); g.add(l); }
    return g;
  }

  return { figura, ninoDios, cuadrupedo, establo, palmera, lago, casita, fogata, estrella, estrellaBelen, nochebuena, serieLuces, bastonDulce, gomita, disco, menta, paleta, galletaEstrella, hombreJengibre, arbolGomita, munecoNieve, casaJengibre, arbolGrande, esfera, foco, mono, calcetin, corona, guirnalda, regalo, chimenea, velas, ventanaNieve, trenecito, plato, platillo, olla, mesaLarga, silla, estufa, nina, gato, perro, cuna, tina, camita, carro, edificio, JENGIBRE };
})();
