/* Nuestra vida · estilo más real
   Materiales con luz física y personajes con proporciones humanas.
   Se carga después de reino-dulce/modelos.js y reemplaza mat(), crearChica() y crearChico()
   solo en este juego. */
'use strict';

/* ---------- Materiales con luz más real ---------- */
(() => {
  const cache = new Map();
  window.mat = function (color, o = {}) {
    const k = color + JSON.stringify(o);
    if (cache.has(k)) return cache.get(k);
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: o.brillo ? Math.max(.18, .62 - o.brillo / 300) : (o.rugoso ?? .86),
      metalness: o.metal || 0,
      transparent: !!o.op, opacity: o.op || 1,
      emissive: o.em || 0x000000,
      side: o.doble ? THREE.DoubleSide : THREE.FrontSide,
      map: o.map || null,
    });
    cache.set(k, m);
    return m;
  };
})();

/* ---------- Personas con proporciones reales ---------- */
const REAL = (() => {
  const PIEL_R = '#e3a882', PIEL_SOMBRA = '#cf9270';
  const lathe = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const _g = new Map();
  const geoL = (k, pts, seg) => { if (!_g.has(k)) _g.set(k, lathe(pts, seg)); return _g.get(k); };
  const elip = (padre, c, rx, ry, rz, x, y, z, seg = 16) => { const m = malla(geo('esf', 1, seg, Math.max(8, seg * .7 | 0)), c, x, y, z, padre); m.scale.set(rx, ry, rz); return m; };
  // miembro afilado de largo L que cuelga hacia abajo desde el pivote
  const miembro = (padre, c, r1, r2, L, y0 = 0) => { const m = malla(geo('cil', r1, r2, L, 16), c, 0, y0 - L / 2, 0, padre); return m; };

  // Texturas de tela
  const texTela = {};
  function tejido(c, tipo) {
    const k = c + tipo; if (texTela[k]) return texTela[k];
    return texTela[k] = texCanvas(256, 256, (x, w, h) => {
      x.fillStyle = c; x.fillRect(0, 0, w, h);
      if (tipo === 'mezclilla') { for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .08})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 3); } x.strokeStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < w; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); } }
      else if (tipo === 'navidad') {
        x.fillStyle = '#ffffff';
        for (const yy of [40, 216]) x.fillRect(0, yy, w, 10);
        for (let i = 0; i < 8; i++) { const cx = 16 + i * 32; x.beginPath(); x.moveTo(cx, 60); x.lineTo(cx + 9, 74); x.lineTo(cx, 88); x.lineTo(cx - 9, 74); x.fill(); }
        x.strokeStyle = '#ffffff'; x.lineWidth = 3;
        for (let i = 0; i < 4; i++) { const cx = 32 + i * 64, cy = 140 + (i % 2) * 22; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.beginPath(); x.moveTo(cx - Math.cos(a) * 12, cy - Math.sin(a) * 12); x.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12); x.stroke(); } }
        for (let i = 0; i < 8; i++) { x.fillStyle = '#2f7d4a'; x.fillRect(i * 32 + 6, 196, 20, 8); x.fillStyle = '#ffffff'; }
      } else if (tipo === 'punto') { for (let yy = 0; yy < h; yy += 6) for (let xx = 0; xx < w; xx += 6) { x.fillStyle = `rgba(0,0,0,${.03 + ((xx + yy) % 12 ? 0 : .04)})`; x.fillRect(xx, yy, 5, 5); } }
      else { for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .05})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
    }, [2, 2]);
  }
  const tela = (c, tipo = 'algodon') => mat(c + '', { map: tejido(c, tipo), rugoso: tipo === 'mezclilla' ? .95 : .9 });

  /* Cara con ojos pequeños, cejas, nariz y labios */
  function rostro(cab, o) {
    const R = o.cab, cy = R.cy;
    const zEn = (x, y, extra = 0) => R.rz * Math.sqrt(Math.max(0, 1 - (x / R.rx) ** 2 - ((y - cy) / R.ry) ** 2)) + extra;
    for (const s of [-1, 1]) {
      const ex = s * R.rx * .38, ey = cy + R.ry * .08;
      const ojo = elip(cab, mat('#fbf7f2', { brillo: 40 }), R.rx * .2, R.ry * .1, R.rx * .1, ex, ey, zEn(ex, ey, -R.rx * .06));
      const iris = elip(cab, mat(o.ojos || '#4a2c1c', { brillo: 90 }), R.rx * .11, R.rx * .11, R.rx * .05, ex, ey, zEn(ex, ey, -R.rx * .015));
      elip(cab, '#120c0a', R.rx * .055, R.rx * .055, R.rx * .03, ex, ey, zEn(ex, ey, .0));
      elip(cab, mat('#ffffff', { brillo: 200 }), R.rx * .022, R.rx * .022, R.rx * .015, ex + R.rx * .035, ey + R.rx * .04, zEn(ex, ey, .003));
      // párpado y pestañas
      const yP = ey + R.ry * .1;
      const lin = malla(geo('caja', R.rx * (o.pestanas ? .42 : .38), R.rx * (o.pestanas ? .04 : .025), R.rx * .03), '#1b1210', ex + s * R.rx * .02, yP, zEn(ex, yP, R.rx * .0), cab); lin.rotation.z = s * -.1;
      // ceja
      const cx = s * R.rx * .4, cyy = cy + R.ry * .27;
      const ceja = malla(geo('caja', R.rx * .34, R.rx * (o.pestanas ? .045 : .07), R.rx * .05), o.pelo, cx, cyy, zEn(cx, cyy, -R.rx * .01), cab); ceja.rotation.z = s * (o.pestanas ? -.16 : -.06);
      // oreja
      elip(cab, o.piel, R.rx * .13, R.ry * .2, R.rx * .2, s * R.rx * .98, cy + R.ry * .02, -R.rz * .05);
      // chapitas suaves
      const mej = new THREE.Mesh(geo('circ', 1, 18), mat('#f08a8a', { op: .22 })); mej.scale.set(R.rx * .2, R.rx * .13, 1);
      const mx = s * R.rx * .52, my = cy - R.ry * .2; mej.position.set(mx, my, zEn(mx, my, .002)); mej.rotation.y = s * .55; cab.add(mej);
    }
    // nariz
    const ny = cy - R.ry * .12;
    const nar = elip(cab, PIEL_SOMBRA, R.rx * .1, R.ry * .17, R.rx * .12, 0, ny, zEn(0, ny, -R.rx * .05)); nar.rotation.x = -.25;
    elip(cab, o.piel, R.rx * .12, R.rx * .08, R.rx * .1, 0, ny - R.ry * .1, zEn(0, ny - R.ry * .1, -R.rx * .04));
    // labios
    const ly = cy - R.ry * .42;
    const labio = elip(cab, mat(o.labios || '#c26a6a', { brillo: o.pestanas ? 70 : 20 }), R.rx * .24, R.ry * .045, R.rx * .08, 0, ly, zEn(0, ly, -R.rx * .05));
    elip(cab, mat(o.labios || '#c26a6a', { brillo: o.pestanas ? 70 : 20 }), R.rx * .2, R.ry * .05, R.rx * .08, 0, ly - R.ry * .07, zEn(0, ly - R.ry * .07, -R.rx * .055));
    const boca = new THREE.Group(); boca.position.set(0, ly, zEn(0, ly)); cab.add(boca);
    return { boca };
  }

  /* Pelo */
  function pelo(cab, o, estilo) {
    const R = o.cab, cy = R.cy, m = mat(o.pelo, { brillo: 45 });
    const cascoG = geo('esf', 1, 28, 18, 0, Math.PI * 2, 0, Math.PI * .52);
    const casco = malla(cascoG, m, 0, cy + R.ry * .02, -R.rz * .02, cab); casco.scale.set(R.rx * 1.07, R.ry * 1.06, R.rz * 1.08); casco.rotation.x = -.55;
    if (o.mujer) {
      // fleco de lado
      const fl = elip(cab, m, R.rx * .7, R.ry * .2, R.rz * .35, R.rx * .25, cy + R.ry * .62, R.rz * .62); fl.rotation.z = -.35; fl.rotation.x = -.5;
      // mechones que enmarcan la cara
      for (const s of [-1, 1]) { const me = elip(cab, m, R.rx * .2, R.ry * (estilo === 'suelto' ? .95 : .55), R.rz * .3, s * R.rx * .92, cy - R.ry * (estilo === 'suelto' ? .45 : .15), R.rz * .25); me.rotation.z = s * .08; }
      if (estilo === 'suelto') {
        const largo = malla(geoL('peloLargo', [[.001, 0], [.6, .03], [.95, .25], [1.02, .55], [.98, .8], [.85, 1]], 22), m, 0, cy - R.ry * 2.6, -R.rz * .32, cab);
        largo.scale.set(R.rx * 1.12, R.ry * 2.65, R.rz * .72);
      } else if (estilo === 'coleta' || estilo === 'coletas') {
        const n = estilo === 'coletas' ? [-1, 1] : [0];
        for (const s of n) {
          const x = s * R.rx * .85, y = cy + R.ry * (estilo === 'coletas' ? .35 : .45), z = -R.rz * (estilo === 'coletas' ? .4 : 1);
          malla(geo('toro', R.rx * .14, R.rx * .05, 6, 12), o.lazo || '#ff6fa3', x, y, z, cab).rotation.x = Math.PI / 2 - .4;
          const co = elip(cab, m, R.rx * .22, R.ry * 1.05, R.rx * .22, x * 1.15, y - R.ry * .95, z - R.rz * .2); co.rotation.x = .3;
        }
      } else if (estilo === 'chongo') {
        elip(cab, m, R.rx * .45, R.rx * .38, R.rx * .45, 0, cy + R.ry * .92, -R.rz * .45);
        malla(geo('toro', R.rx * .36, R.rx * .06, 6, 16), o.lazo || '#ff6fa3', 0, cy + R.ry * .78, -R.rz * .42, cab).rotation.x = Math.PI / 2 - .5;
      } else if (estilo === 'trenzas') {
        for (const s of [-1, 1]) {
          for (let i = 0; i < 7; i++) elip(cab, m, R.rx * (.17 - i * .008), R.rx * .2, R.rx * (.17 - i * .008), s * R.rx * (.85 + i * .02), cy - R.ry * (.25 + i * .32), -R.rz * .15 + i * R.rz * .03);
          elip(cab, o.lazo || '#ff6fa3', R.rx * .12, R.rx * .08, R.rx * .12, s * R.rx * .99, cy - R.ry * 2.5, -R.rz * .02);
        }
      } else if (estilo === 'bebe') {
        const r = elip(cab, m, R.rx * .18, R.rx * .2, R.rx * .18, 0, cy + R.ry * 1.05, R.rz * .1); r.rotation.z = .4;
      }
    } else {
      // corte corto con volumen arriba
      const top = elip(cab, m, R.rx * .9, R.ry * .38, R.rz * .9, 0, cy + R.ry * .72, R.rz * .03); top.rotation.x = -.15;
      const copete = elip(cab, m, R.rx * .55, R.ry * .2, R.rz * .4, R.rx * .1, cy + R.ry * .78, R.rz * .55); copete.rotation.x = -.6; copete.rotation.z = -.2;
      for (const s of [-1, 1]) elip(cab, m, R.rx * .18, R.ry * .35, R.rz * .5, s * R.rx * .93, cy + R.ry * .25, -R.rz * .15);
      elip(cab, m, R.rx * .85, R.ry * .55, R.rz * .4, 0, cy + R.ry * .05, -R.rz * .7);
    }
  }

  /* Gorros y accesorios en la cabeza */
  function sombreros(cab, o, tipo, color) {
    const R = o.cab, cy = R.cy, top = cy + R.ry;
    const g = grupo(cab);
    if (tipo === 'nav' || tipo === 'gorroNav') {
      const gr = grupo(g, 0, top - R.ry * .18, -R.rz * .05); gr.rotation.x = -.22;
      const bo = malla(geo('toro', R.rx * .98, R.rx * .13, 10, 26), mat('#fbfbf7', { rugoso: 1 }), 0, 0, 0, gr); bo.rotation.x = Math.PI / 2; bo.scale.y = R.rz / R.rx;
      const cono = malla(geoL('gorroNav', [[1, 0], [.95, .25], [.7, .6], [.35, .85], [.08, 1]], 22), tela(color || '#c8202f', 'algodon'), 0, 0, 0, gr);
      cono.scale.set(R.rx * 1.02, R.ry * 1.4, R.rz * 1.02); cono.rotation.z = -.5; cono.position.x = R.rx * .25;
      elip(gr, mat('#fbfbf7', { rugoso: 1 }), R.rx * .2, R.rx * .2, R.rx * .2, R.rx * .95, R.ry * 1.0, 0);
    } else if (tipo === 'gorra') {
      const c = malla(geo('esf', 1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#18181d', { rugoso: .8 }), 0, cy + R.ry * .2, 0, g); c.scale.set(R.rx * 1.08, R.ry * .95, R.rz * 1.1);
      const v = malla(geo('cil', 1, 1, .1, 22, false), mat('#18181d', { rugoso: .8 }), 0, cy + R.ry * .22, R.rz * .9, g); v.scale.set(R.rx * .85, R.rx * .2, R.rz * .65); v.rotation.x = .12;
      elip(g, '#2a2a32', R.rx * .1, R.rx * .06, R.rx * .1, 0, cy + R.ry * 1.13, 0);
    } else if (tipo === 'mono') {
      const m = grupo(g, R.rx * .6, top - R.ry * .15, R.rz * .1); m.rotation.z = -.5;
      for (const s of [-1, 1]) { const l = malla(geo('cono', R.rx * .22, R.rx * .45, 12), mat(color || '#ff6fa3', { brillo: 50 }), s * R.rx * .22, 0, 0, m); l.rotation.z = s * Math.PI / 2; }
      elip(m, color || '#ff6fa3', R.rx * .1, R.rx * .1, R.rx * .1, 0, 0, 0);
    } else if (tipo === 'diadema') {
      const d = malla(geo('toro', R.rx * 1.04, R.rx * .05, 6, 26, Math.PI), '#ff8fb8', 0, cy + R.ry * .1, R.rz * .15, g); d.rotation.y = Math.PI / 2; d.rotation.x = -.35; d.scale.y = R.ry / R.rx;
      const cols = ['#ffd1e6', '#fff3a3', '#cfe9ff', '#ffd1e6', '#e6d1ff'];
      for (let i = 0; i < 5; i++) { const a = .55 + i * .5; elip(g, cols[i], R.rx * .1, R.rx * .1, R.rx * .08, Math.cos(a) * R.rx * 1.02, cy + R.ry * .1 + Math.sin(a) * R.ry * 1.02, R.rz * .2); }
    } else if (tipo === 'sombrero') {
      const so = grupo(g, 0, top - R.ry * .1, -R.rz * .03); so.rotation.x = -.15;
      malla(geo('cil', R.rx * 2.1, R.rx * 2.1, .012, 28), mat(color || '#e8cf98'), 0, 0, 0, so);
      malla(geo('cil', R.rx * .95, R.rx * 1.05, R.ry * .55, 22), mat(color || '#e8cf98'), 0, R.ry * .27, 0, so);
      malla(geo('cil', R.rx * 1.06, R.rx * 1.06, R.ry * .14, 22), '#ff8fb8', 0, R.ry * .08, 0, so);
    } else if (tipo === 'corona') {
      const co = grupo(g, 0, top - R.ry * .05, -R.rz * .05); co.rotation.x = -.15;
      const oro = mat('#e8c14a', { brillo: 140, metal: .7 });
      malla(geo('cil', R.rx * .55, R.rx * .6, R.ry * .25, 20, true), oro, 0, 0, 0, co);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; malla(geo('cono', R.rx * .1, R.ry * .28, 6), oro, Math.sin(a) * R.rx * .55, R.ry * .24, Math.cos(a) * R.rx * .55, co); elip(co, mat(i % 2 ? '#ff3f7f' : '#7fd3ff', { brillo: 160 }), R.rx * .06, R.rx * .06, R.rx * .06, Math.sin(a) * R.rx * .6, 0, Math.cos(a) * R.rx * .6); }
    }
    return g;
  }

  /* El cuerpo completo. o: { mujer, nina, piel, pelo, peinado, top:{c,tipo,manga,vestido,c2}, abajo:{c,tipo}, zapatos:{c,tipo}, acc } */
  function persona(o) {
    const g = new THREE.Group(), p = { g };
    o.piel = o.piel || PIEL_R;
    const nina = !!o.nina, mujer = !!o.mujer;
    // medidas (en metros) — niña: cabeza más grande y piernas más cortas
    const D = nina
      ? { cadera: .74, muslo: .37, pierna: .34, cint: .1, pecho: .125, homb: .14, torso: .46, cuello: .055, rx: .125, ry: .138, rz: .13, brazo: .27, ante: .24, anchoH: .17 }
      : mujer
        ? { cadera: .9, muslo: .45, pierna: .42, cint: .11, pecho: .145, homb: .155, torso: .5, cuello: .07, rx: .108, ry: .13, rz: .118, brazo: .3, ante: .27, anchoH: .19 }
        : { cadera: .94, muslo: .47, pierna: .44, cint: .135, pecho: .17, homb: .19, torso: .54, cuello: .075, rx: .112, ry: .132, rz: .122, brazo: .32, ante: .28, anchoH: .225 };
    const cuerpo = grupo(g); p.cuerpo = cuerpo;
    const top = o.top || { c: '#d7263d' }, abajo = o.abajo || { c: '#3f5f9a', tipo: 'jeans' }, zap = o.zapatos || { c: '#ffffff' };
    const vestido = top.vestido;
    const matTop = tela(top.c, top.tipo === 'sueterNav' ? 'navidad' : top.tipo === 'sueter' ? 'punto' : 'algodon');
    const matAbajo = tela(abajo.c, abajo.tipo === 'jeans' ? 'mezclilla' : 'algodon');
    const matZap = zap.brillo ? mat(zap.c, { brillo: 160, op: .85 }) : mat(zap.c, { brillo: zap.tipo === 'botas' ? 40 : 20 });
    const pierna = abajo.largo && !vestido;
    p.mangas = []; p.topMats = [];

    // Piernas (pivote en la cadera)
    for (const s of [-1, 1]) {
      const conFalda = vestido || abajo.falda;
      const pi = grupo(cuerpo, s * D.anchoH * (conFalda ? .38 : .48), D.cadera, 0);
      const cMuslo = pierna ? matAbajo : (o.mallas ? mat(o.mallas) : mat(o.piel));
      miembro(pi, cMuslo, D.cint * (conFalda ? .6 : .78), D.cint * .5, D.muslo, conFalda ? -.03 : 0);
      elip(pi, pierna ? matAbajo : mat(o.piel), D.cint * .48, D.cint * .5, D.cint * .48, 0, -D.muslo, 0, 12);
      const corta = !pierna && !abajo.falda && !vestido;
      if (corta) miembro(pi, matAbajo, D.cint * .84, D.cint * .74, D.muslo * .38, .02);
      miembro(pi, pierna ? matAbajo : (o.mallas ? mat(o.mallas) : mat(o.piel)), D.cint * .48, D.cint * .34, D.pierna, -D.muslo);
      // zapato
      const yZ = -D.muslo - D.pierna;
      if (zap.tipo === 'botas') miembro(pi, matZap, D.cint * .45, D.cint * .43, D.pierna * .45, yZ + D.pierna * .45);
      const z = elip(pi, matZap, D.cint * .42, D.cint * .32, D.cint * 1.05, 0, yZ - D.cint * .12, D.cint * .35, 14);
      if (zap.tipo === 'tenis') { const su = elip(pi, mat('#f4f4f0'), D.cint * .44, D.cint * .12, D.cint * 1.08, 0, yZ - D.cint * .38, D.cint * .35); }
      p[s < 0 ? 'piernaI' : 'piernaD'] = pi;
    }
    // Cadera
    const yC = D.cadera;
    const cad = malla(lathe([[D.anchoH * .5, 0], [D.anchoH * .58, D.cint * .35], [D.anchoH * .56, D.cint * .7], [D.cint * 1.12, D.cint * 1.05]], 22), vestido ? matTop : matAbajo, 0, yC - D.cint * .55, 0, cuerpo); cad.scale.z = .72;
    // Torso (cintura, pecho y hombros)
    const t0 = yC + D.cint * .3, T = D.torso;
    const prof = mujer
      ? [[D.cint * 1.15, 0], [D.cint * 1.0, T * .22], [D.pecho * .95, T * .5], [D.pecho, T * .66], [D.homb * .97, T * .84], [D.homb * .85, T * .92], [D.homb * .6, T * .97], [D.cuello * .6, T]]
      : [[D.cint * 1.08, 0], [D.cint * 1.05, T * .25], [D.pecho, T * .55], [D.homb, T * .8], [D.homb * .9, T * .9], [D.homb * .65, T * .97], [D.cuello * .6, T]];
    const torso = malla(lathe(prof, 22), matTop, 0, t0, 0, cuerpo); torso.scale.z = .66; p.torso = torso; p.topMats.push(torso);
    if (mujer && !nina) for (const s of [-1, 1]) { const b = elip(cuerpo, matTop, D.pecho * .34, D.pecho * .28, D.pecho * .2, s * D.pecho * .38, t0 + T * .64, D.pecho * .5); p.topMats.push(b); }
    // Detalles de la ropa de arriba
    if (top.tipo === 'sudadera' || top.tipo === 'sueterNav' || top.tipo === 'sueter') {
      const pu = malla(geo('cil', D.cint * 1.12, D.cint * 1.12, .05, 22), matTop, 0, t0 + .01, 0, cuerpo); pu.scale.z = .7; p.topMats.push(pu);
    }
    if (top.tipo === 'sudadera') {
      const cap = malla(geo('toro', D.cuello * 1.25, D.cuello * .45, 8, 18), matTop, 0, t0 + T * .93, -D.cuello * .5, cuerpo); cap.rotation.x = Math.PI / 2 + .35; cap.scale.y = .9; p.topMats.push(cap);
      for (const s of [-1, 1]) malla(geo('cil', .006, .006, .14, 6), '#e8e8e8', s * .035, t0 + T * .78, D.pecho * .62, cuerpo);
      const bol = malla(geo('caja', D.pecho * 1.1, T * .2, .01), matTop, 0, t0 + T * .25, D.cint * .75, cuerpo); p.topMats.push(bol);
    }
    if (top.c2 && top.tipo !== 'sueterNav') malla(geo('toro', D.cuello * .95, .012, 6, 16), top.c2, 0, t0 + T * .97, 0, cuerpo).rotation.x = Math.PI / 2;
    // Falda o vestido
    if (vestido || abajo.falda) {
      const largo = vestido === 'largo' ? yC + D.cint * .2 : vestido === 'corto' ? D.muslo * .95 : D.muslo * .7;
      const ancho = vestido === 'largo' ? D.anchoH * 2.4 : D.anchoH * 1.25;
      const f = malla(lathe([[ancho, 0], [ancho * .97, largo * .1], [D.anchoH * .82, largo * .68], [D.anchoH * .66, largo * .86], [D.cint * 1.1, largo]], 24), vestido ? matTop : matAbajo, 0, yC + D.cint * .3 - largo, 0, cuerpo);
      f.scale.z = .85; p.falda = f;
      if (vestido && top.c2) { const or = malla(geo('toro', ancho * .985, .018, 6, 32), mat(top.c2, { brillo: 60 }), 0, yC + D.cint * .3 - largo + .01, 0, cuerpo); or.rotation.x = Math.PI / 2; or.scale.y = .85; }
    } else malla(geo('cil', D.cint * 1.14, D.cint * 1.14, .035, 22), mat('#3a2a20', { brillo: 30 }), 0, yC + D.cint * .48, 0, cuerpo).scale.z = .74;   // cinturón
    // Brazos (pivote en el hombro). children[0] es la manga
    const manga = top.manga || 'larga';
    for (const s of [-1, 1]) {
      const br = grupo(cuerpo, s * (D.homb * .92 + .02), t0 + T * .86, 0); br.rotation.z = s * .08;
      const r1 = D.cint * .4, r2 = D.cint * .32;
      const hom = elip(br, manga === 'sin' ? mat(o.piel) : matTop, r1 * 1.08, r1 * 1.0, r1 * 1.05, 0, -r1 * .55, 0, 14); if (manga !== 'sin') p.mangas.push(hom);
      const m0 = miembro(br, manga === 'sin' ? mat(o.piel) : matTop, r1 * 1.08, r2 * 1.05, D.brazo, 0); p.mangas.push(m0);
      elip(br, manga === 'larga' ? matTop : mat(o.piel), r2 * 1.02, r2 * 1.05, r2 * 1.02, 0, -D.brazo, 0, 12);
      const m1 = miembro(br, manga === 'larga' ? matTop : mat(o.piel), r2, r2 * .8, D.ante, -D.brazo); if (manga === 'larga') p.mangas.push(m1);
      if (manga === 'corta') { const ma = miembro(br, matTop, r1 * 1.18, r1 * 1.12, D.brazo * .45, .01); p.mangas.push(ma); }
      // mano
      const yM = -D.brazo - D.ante;
      const mano = elip(br, o.piel, r2 * .75, r2 * 1.25, r2 * .45, 0, yM - r2 * 1.1, 0, 12);
      const pul = elip(br, o.piel, r2 * .25, r2 * .5, r2 * .25, s * -r2 * .55, yM - r2 * .7, r2 * .35, 8);
      p[s < 0 ? 'brazoI' : 'brazoD'] = br;
    }
    p.manoY = -D.brazo - D.ante - D.cint * .4;
    // Cuello y cabeza
    malla(geo('cil', D.cuello * .4, D.cuello * .45, D.cuello * 1.3, 12), o.piel, 0, t0 + T + D.cuello * .3, -.005, cuerpo);
    const cab = grupo(cuerpo, 0, t0 + T + D.cuello * .55, 0); p.cabeza = cab;
    const R = { rx: D.rx, ry: D.ry, rz: D.rz, cy: D.ry * .95 };
    o.cab = R;
    const craneo = elip(cab, mat(o.piel, { rugoso: .7 }), R.rx, R.ry, R.rz, 0, R.cy, 0, 30);
    Object.assign(p, rostro(cab, o));
    pelo(cab, o, o.peinado || (mujer ? 'suelto' : 'corto'));
    p.ponerGorro = (tipo, color) => { if (p.gorro) { cab.remove(p.gorro); p.gorro = null; } if (tipo && tipo !== 'nada') p.gorro = sombreros(cab, o, tipo, color); return p.gorro; };
    if (o.acc && o.acc.id && o.acc.id !== 'nada') p.ponerGorro(o.acc.id, o.acc.c);
    p.pintarTop = (c) => { const m = tela(c, 'algodon'); for (const x of p.topMats.concat(p.mangas)) x.material = m; };
    p.anclaPanza = [0, t0 + T * .15, D.cint * .75];
    p.altura = t0 + T + D.cuello * .55 + R.cy + R.ry;
    // compatibilidad con el modelo anterior
    p.casco = new THREE.Group(); p.martillo = new THREE.Group();
    g.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
    return p;
  }

  const TIPO_TOP = { blusaRosa: ['algodon', 'corta'], blusaBlanca: ['algodon', 'corta'], sudaderaLila: ['sudadera', 'larga'], sueterNav: ['sueterNav', 'larga'], vestidoFresa: ['vestido', 'corta'], vestidoPrincesa: ['vestido', 'sin'], vestidoGala: ['vestido', 'sin'] };
  function chica(ropa) {
    const R = (cat) => ROPA[cat].find(r => r.id === ropa[cat]) || ROPA[cat][0];
    const top = R('top'), abajo = R('abajo'), zap = R('zapatos'), acc = R('acc');
    const [tipo, manga] = TIPO_TOP[top.id] || ['algodon', 'corta'];
    return persona({
      mujer: true, pelo: PELO_ELLA_R, peinado: ropa.peinado || 'suelto', pestanas: true, ojos: '#4a2c1c', labios: '#c9666f',
      top: { c: top.c, c2: top.c2, tipo, manga, vestido: top.vestido },
      abajo: { c: abajo.c, tipo: abajo.largo ? 'jeans' : '', largo: abajo.largo, falda: abajo.falda },
      zapatos: { c: zap.c, tipo: zap.id === 'botas' ? 'botas' : zap.id === 'tenis' ? 'tenis' : '', brillo: zap.brillo },
      acc,
    });
  }
  const PELO_ELLA_R = '#3e2416';
  function chico() {
    const p = persona({ mujer: false, pelo: '#17141a', ojos: '#3a2416', labios: '#b77566', top: { c: '#2a2a33', tipo: 'sudadera', manga: 'larga' }, abajo: { c: '#2f4f86', tipo: 'jeans', largo: true }, zapatos: { c: '#f2f2f2', tipo: 'tenis' } });
    p.g.scale.setScalar(1.02);
    return p;
  }
  // Niñas y bebés (o: ropa, pelo, peinado, mono, esc, panal)
  function nina(o = {}) {
    const bebe = o.panal;
    const p = persona({
      mujer: true, nina: true, pelo: o.pelo || '#2a1b14', pestanas: true, peinado: o.peinado === 'coletas' ? 'coletas' : o.peinado === 'chongo' ? 'chongo' : o.peinado === 'bebe' ? 'bebe' : 'coleta', lazo: o.mono,
      ojos: '#3a2416', labios: '#e08a8a',
      top: bebe ? { c: o.ropa || '#ffd1e6', tipo: 'algodon', manga: 'corta' } : { c: o.ropa || '#ff9ec2', tipo: 'vestido', manga: 'corta', vestido: 'corto', c2: '#ffffff' },
      abajo: bebe ? { c: '#ffffff', tipo: '' } : { c: '#ffffff', tipo: '' },
      zapatos: { c: o.zapato || '#ff6fa3' },
      mallas: o.mallas,
    });
    if (bebe) { const pa = elip(p.cuerpo, mat('#ffffff', { rugoso: 1 }), .12, .09, .1, 0, .74, 0); }
    // la altura del modelo anterior era ~1.75 a escala 1; este mide lo mismo
    p.g.scale.setScalar((o.esc || 1) * 1.75 / p.altura * (bebe ? .95 : 1));
    if (o.mono && !bebe) p.ponerGorro('mono', o.mono);
    return p;
  }
  return { persona, chica, chico, nina, tela };
})();

// Reemplaza los modelos de personas del Reino de Dulce en este juego
window.crearChica = REAL.chica;
window.crearChico = REAL.chico;
window.REAL = REAL;

// Farolas de hierro (en vez de las paletas del Reino de Dulce)
(() => {
  const orig = window.crearObjeto;
  function farolReal() {
    const g = new THREE.Group(), hierro = mat('#1f2328', { brillo: 60, metal: .6 });
    malla(geo('cil', .2, .26, .3, 12), hierro, 0, .15, 0, g);
    malla(geo('cil', .05, .07, 2.5, 10), hierro, 0, 1.55, 0, g);
    malla(geo('toro', .09, .025, 6, 12), hierro, 0, 2.7, 0, g).rotation.x = Math.PI / 2;
    const caja = grupo(g, 0, 2.95, 0);
    malla(geo('cil', .16, .12, .05, 4), hierro, 0, -.22, 0, caja).rotation.y = Math.PI / 4;
    malla(geo('cil', .15, .15, .38, 4, true), matLuz('#ffe6b0', .6), 0, 0, 0, caja).rotation.y = Math.PI / 4;
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; malla(geo('caja', .025, .4, .025), hierro, Math.cos(a) * .15, 0, Math.sin(a) * .15, caja); }
    const techo = malla(geo('cono', .24, .22, 4), hierro, 0, .3, 0, caja); techo.rotation.y = Math.PI / 4;
    malla(geo('esf', .04, 8, 6), hierro, 0, .44, 0, caja);
    return g;
  }
  window.crearObjeto = (id, extra) => id === 'farol' ? farolReal() : orig(id, extra);
})();
