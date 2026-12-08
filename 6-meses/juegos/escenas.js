/* Nuestra Navidad 3D · juegos de decorar (nacimiento, casa de jengibre, nuestra casa) y la cocina */
'use strict';
const ESCENAS = (() => {
  const { $, V3 } = M;
  const Y = V3(0, 1, 0);
  const BRITT = M.PERFIL !== 'lalito';

  /* =========================================================
     DECORADOR: escoge algo de la bandeja y tócalo donde va
     ========================================================= */
  function decorador(cfg) {
    M.limpiar(); M.entrarEscena(cfg.id); M.ESCENA = null; $('selGirar').hidden = false;
    const S = M.scene; cfg.ambiente(S);
    M.ponerCamara(cfg.camara);
    const base = cfg.construir(S);              // { superficies: [mallas con userData.sup] }
    let superficies = base.superficies;
    const objetos = new Map();                  // id -> Object3D
    let elegido = null, seleccion = null;
    const CAT = Object.fromEntries(cfg.catalogo.map(c => [c.id, c]));

    // Avatares
    const yo = M.crearAvatar(M.PERFIL), el = M.crearAvatar(M.otro.perfil);
    M.avatares.length = 0; M.avatares.push(yo, el);
    const lugar = (a, k) => { const [x, z, r] = cfg.lugares[k]; a.raiz.position.set(x, 0, z); a.raiz.rotation.y = r; };
    lugar(yo, M.PERFIL); lugar(el, M.otro.perfil); S.add(yo.raiz);
    const verOtro = () => { const aqui = M.enLinea() && M.otro.escena === cfg.id; if (aqui && !el.raiz.parent) { S.add(el.raiz); M.particulas('✨', el.raiz.position.clone().setY(1.4), 10); } if (!aqui && el.raiz.parent) S.remove(el.raiz); };
    M.alPresencia((m) => { verOtro(); if (m.puso && CAT[m.puso]) { M.accion(el, 'recoge', 1.2); M.burbuja(el.raiz, CAT[m.puso].e + ' ¡Listo!', 1600); } if (m.corazon) { M.particulas('💞', el.raiz.position.clone().setY(2.3), 8); M.burbuja(el.raiz, '💞', 1600); M.sonar('campana'); } });
    M.animar(verOtro);

    // Dibujar lo compartido
    const datos = M.compartido(cfg.id, (ids, st) => {
      for (const id of ids) {
        if (id.startsWith('_')) { if (cfg.meta) { superficies = cfg.meta(id, st.items[id], S) || superficies; } continue; }
        const it = st.items[id];
        if (objetos.has(id)) { S.remove(objetos.get(id)); objetos.delete(id); if (seleccion === id) deseleccionar(); }
        if (!it.borrado && CAT[it.k]) dibujar(id, it, it.por !== M.PERFIL);
      }
      contar();
    });
    function dibujar(id, it, efecto) {
      const c = CAT[it.k], o = c.crear();
      o.position.fromArray(it.p);
      const n = V3(...(it.n || [0, 1, 0]));
      if (c.plano || n.y > .85) o.rotation.y = it.r || 0;
      else if (c.vertical) o.rotation.y = Math.atan2(n.x, n.z);
      else { o.quaternion.setFromUnitVectors(c.eje === 'y' ? Y : V3(0, 0, 1), n); if (c.eje === 'y') o.rotateY(it.r || 0); else o.rotateZ(it.r || 0); }
      o.userData.itemId = id;
      o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
      S.add(o); objetos.set(id, o);
      if (o.userData.anim) M.animar(o.userData.anim);
      o.traverse(x => { if (x !== o && x.userData.anim) M.animar(x.userData.anim); });
      if (efecto) { M.particulas('✨', o.position.clone().add(V3(0, .4, 0)), 8, .35); }
    }
    // Lo que ya estaba guardado
    for (const [id, it] of Object.entries(datos.st.items)) {
      if (id.startsWith('_')) { if (cfg.meta) superficies = cfg.meta(id, it, S) || superficies; }
      else if (!it.borrado && CAT[it.k]) dibujar(id, it, false);
    }
    if (cfg.alIniciar) cfg.alIniciar(datos, S, (s) => { superficies = s; });

    // Bandeja
    const bandeja = $('bandeja'); bandeja.innerHTML = '';
    const cats = cfg.categorias || [['todo', '']];
    let catAct = cats[0][0];
    const tabs = $('tabs'); tabs.innerHTML = ''; tabs.hidden = cats.length < 2;
    for (const [id, n] of cats) { const b = document.createElement('button'); b.textContent = n; b.className = id === catAct ? 'on' : ''; b.onclick = () => { catAct = id; [...tabs.children].forEach(x => x.className = ''); b.className = 'on'; pintarBandeja(); }; tabs.append(b); }
    function pintarBandeja() {
      bandeja.innerHTML = '';
      for (const c of cfg.catalogo) {
        if (catAct !== 'todo' && c.cat !== catAct) continue;
        if (c.requiere && !c.requiere(datos.st)) continue;
        const b = document.createElement('button'); b.className = 'pieza' + (elegido === c.id ? ' on' : '');
        b.innerHTML = `<span class="e">${c.e}</span><span class="n">${c.n}</span>`;
        b.onclick = () => {
          M.sonar('pop');
          if (c.fijo) { ponerFijo(c); return; }
          elegido = elegido === c.id ? null : c.id; deseleccionar(); pintarBandeja();
          pista(elegido ? `Toca ${c.donde || 'donde lo quieres poner'} ${c.e}` : 'Escoge algo de abajo 👇');
        };
        bandeja.append(b);
      }
    }
    pintarBandeja();
    M.ESCENA = { repintar: pintarBandeja };
    function ponerFijo(c) {
      const ya = datos.vivos().find(([, it]) => it.k === c.id);
      if (ya) { datos.quitar(ya[0]); M.sonar('quitar'); M.aviso(`Quitaste ${c.n.toLowerCase()} ${c.e}`); return; }
      datos.poner(M.nuevoId(), { k: c.id, p: c.fijo.p, n: c.fijo.n || [0, 1, 0], r: 0 });
      festejar(c, V3(...c.fijo.p));
    }
    function festejar(c, pos) {
      M.sonar('poner'); M.particulas('✨', pos.clone().add(V3(0, .3, 0)), 10, .35);
      M.accion(yo, 'recoge', 1.1); M.presencia({ puso: c.id });
    }
    function pista(t) { $('pista').textContent = t; }
    pista(cfg.pista || 'Escoge algo de abajo y tócalo donde lo quieres poner 👇');

    // Tocar la escena
    M.alTocar = (ray) => {
      if (elegido) {
        const c = CAT[elegido];
        const hits = ray.intersectObjects(superficies, true);
        const h = hits.find(x => { const s = M.marcado(x.object, 'sup'); return s && c.sobre.includes(s.userData.sup); });
        if (!h) { M.sonar('error'); M.aviso(`Eso va ${c.donde || 'en otro lugar'} ${c.e}`); return; }
        const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld).normalize() : Y.clone();
        const p = h.point.clone().addScaledVector(n, c.hundir ? -c.hundir : .01);
        const r = n.y > .85 ? M.cam.yaw + (c.giro || 0) : 0;
        datos.poner(M.nuevoId(), { k: c.id, p: p.toArray().map(v => +v.toFixed(3)), n: n.toArray().map(v => +v.toFixed(3)), r: +r.toFixed(2) });
        festejar(c, p);
        if (!c.repetir) { /* se queda elegido para poner varios */ }
        return;
      }
      const hits = ray.intersectObjects([...objetos.values()], true);
      if (hits.length) { const o = M.marcado(hits[0].object, 'itemId'); if (o) { seleccionar(o.userData.itemId); return; } }
      deseleccionar();
    };
    function seleccionar(id) {
      deseleccionar(); seleccion = id; const o = objetos.get(id); if (!o) return;
      const c = CAT[datos.st.items[id].k];
      $('selNombre').textContent = `${c.e} ${c.n}`; $('selBar').hidden = false; M.sonar('pop');
      o.userData.esc0 = o.scale.x; o.scale.multiplyScalar(1.15);
    }
    function deseleccionar() { if (seleccion && objetos.get(seleccion)) { const o = objetos.get(seleccion); o.scale.setScalar(o.userData.esc0 || 1); } seleccion = null; $('selBar').hidden = true; }
    $('selGirar').onclick = () => { if (!seleccion) return; const it = Object.assign({}, datos.st.items[seleccion]); it.r = +(((it.r || 0) + Math.PI / 4) % (Math.PI * 2)).toFixed(2); const id = seleccion; deseleccionar(); datos.poner(id, it); M.sonar('pop'); seleccionar(id); };
    $('selQuitar').onclick = () => { if (!seleccion) return; const id = seleccion; deseleccionar(); datos.quitar(id); M.sonar('quitar'); };
    $('selListo').onclick = deseleccionar;
    function contar() { if (cfg.alContar) cfg.alContar(datos); }
    contar();
    return { datos, yo, el };
  }

  // Cielo de noche con estrellas
  function cieloNoche(S, c1 = '#0f1435', c2 = '#3a3f7a') {
    const t = texCanvas(16, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 16, 256); });
    S.background = t;
    const n = 300, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI * .45; pos[i * 3] = Math.cos(a) * Math.cos(b) * 80; pos[i * 3 + 1] = Math.sin(b) * 80 + 4; pos[i * 3 + 2] = Math.sin(a) * Math.cos(b) * 80; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    S.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: false })));
  }
  function suelo(S, color, r = 16, sup = 'suelo', tex) {
    const m = new THREE.Mesh(geo('circ', r, 48), tex ? new THREE.MeshLambertMaterial({ map: tex }) : mat(color));
    m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.sup = sup; S.add(m); return m;
  }
  const texMusgo = () => texCanvas(256, 256, (x) => { x.fillStyle = '#4f8f3a'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1600; i++) { x.fillStyle = ['#5fa646', '#3f7a2e', '#6bb34e', '#8a6a3a'][i % 4]; x.globalAlpha = .5; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 0, 7); x.fill(); } }, [6, 6]);

  /* ---------- 1. El nacimiento ---------- */
  const FIG = MN.figura;
  function nacimiento() {
    const catalogo = [
      { id: 'maria', n: 'Virgen María', e: '🙏', cat: 'sagrada', sobre: ['suelo', 'heno'], crear: () => FIG({ tunica: '#f4ead2', manto: '#3f6fd8', velo: '#3f6fd8', rodillas: true }) },
      { id: 'jose', n: 'San José', e: '🧔', cat: 'sagrada', sobre: ['suelo', 'heno'], crear: () => FIG({ tunica: '#8a5a3c', manto: '#c58b4a', pelo: '#3b2a20', barba: '#3b2a20', baculo: true }) },
      { id: 'nino', n: 'Niño Dios', e: '👶', cat: 'sagrada', sobre: ['suelo', 'heno'], crear: () => MN.ninoDios(), requiere: () => true },
      { id: 'angel', n: 'Ángel', e: '😇', cat: 'sagrada', sobre: ['suelo', 'heno', 'techo'], crear: () => FIG({ tunica: '#ffffff', alas: true, aureola: true, pelo: '#f2c94c', esc: .8 }) },
      { id: 'estrella', n: 'Estrella de Belén', e: '⭐', cat: 'sagrada', fijo: { p: [0, 5.2, .8] }, crear: () => MN.estrellaBelen() },
      { id: 'melchor', n: 'Melchor', e: '👑', cat: 'reyes', sobre: ['suelo'], crear: () => FIG({ tunica: '#7b3fb0', manto: '#ffd34d', barba: '#e8e8e8', corona: true, joya: '#e0263d', regalo: '#ffd34d' }) },
      { id: 'gaspar', n: 'Gaspar', e: '👑', cat: 'reyes', sobre: ['suelo'], crear: () => FIG({ tunica: '#1f7a45', manto: '#e0263d', pelo: '#8a5a3c', barba: '#8a5a3c', corona: true, joya: '#3f6fd8', regalo: '#8a5a3c' }) },
      { id: 'baltasar', n: 'Baltasar', e: '👑', cat: 'reyes', sobre: ['suelo'], piel: '#8a5a3c', crear: () => FIG({ tunica: '#e0263d', manto: '#3f6fd8', piel: '#8d5a3a', turbante: '#ffffff', regalo: '#c0c0c0' }) },
      { id: 'camello', n: 'Camello', e: '🐪', cat: 'reyes', sobre: ['suelo'], crear: () => MN.cuadrupedo({ c: '#d9a066', joroba: true, cuello: true, esc: 1.3 }) },
      { id: 'pastor', n: 'Pastorcito', e: '🧑‍🌾', cat: 'pastores', sobre: ['suelo'], crear: () => FIG({ tunica: '#a0784a', manto: '#6b8e4e', paliacate: '#e0263d', baculo: true, esc: .85 }) },
      { id: 'pastora', n: 'Pastorcita', e: '👧', cat: 'pastores', sobre: ['suelo'], crear: () => FIG({ tunica: '#ff9ec2', manto: '#ffffff', pelo: '#1b1820', borrego: true, esc: .85 }) },
      { id: 'borrego', n: 'Borreguito', e: '🐑', cat: 'animales', sobre: ['suelo', 'heno'], crear: () => MN.cuadrupedo({ c: '#ffffff', cab: '#3b3240', lana: true, esc: .65 }) },
      { id: 'burro', n: 'Burrito', e: '🫏', cat: 'animales', sobre: ['suelo', 'heno'], crear: () => MN.cuadrupedo({ c: '#9a9aa5', orejas: 'largas', hocico: '#e8e8e8', esc: 1 }) },
      { id: 'buey', n: 'Buey', e: '🐂', cat: 'animales', sobre: ['suelo', 'heno'], crear: () => MN.cuadrupedo({ c: '#8a5a3c', cuernos: true, hocico: '#f4c9a8', esc: 1.1 }) },
      { id: 'gallo', n: 'Gallito', e: '🐓', cat: 'animales', sobre: ['suelo', 'heno'], crear: () => { const g = new THREE.Group(); const c = malla(geo('esf', .22, 14, 10), '#ffffff', 0, .35, 0, g); c.scale.set(1, .9, .8); malla(geo('esf', .13, 12, 8), '#ffffff', .15, .6, 0, g); malla(geo('cono', .06, .1, 6), '#e0263d', .15, .76, 0, g); malla(geo('cono', .04, .1, 6), '#ffa53b', .3, .6, 0, g).rotation.z = -Math.PI / 2; for (const z of [-.06, .06]) malla(geo('cil', .02, .02, .2, 6), '#ffa53b', 0, .1, z, g); const k = malla(geo('cono', .14, .3, 8), '#1f7a45', -.25, .45, 0, g); k.rotation.z = .8; return g; } },
      { id: 'gato', n: 'Gatito', e: '🐈‍⬛', cat: 'animales', sobre: ['suelo', 'heno'], crear: () => MN.gato() },
      { id: 'palmera', n: 'Palmera', e: '🌴', cat: 'paisaje', sobre: ['suelo'], crear: () => MN.palmera() },
      { id: 'lago', n: 'Lago de papel aluminio', e: '💧', cat: 'paisaje', sobre: ['suelo'], crear: () => MN.lago() },
      { id: 'casita', n: 'Casita', e: '🏠', cat: 'paisaje', sobre: ['suelo'], crear: () => MN.casita() },
      { id: 'fogata', n: 'Fogata', e: '🔥', cat: 'paisaje', sobre: ['suelo'], crear: () => MN.fogata() },
      { id: 'nochebuena', n: 'Nochebuena', e: '🌺', cat: 'paisaje', sobre: ['suelo', 'heno'], crear: () => MN.nochebuena(1.3) },
      { id: 'piedra', n: 'Piedrita', e: '🪨', cat: 'paisaje', sobre: ['suelo'], crear: () => { const g = new THREE.Group(); const p = malla(geo('dode', .35), '#9aa0aa', 0, .2, 0, g); p.scale.y = .7; return g; } },
      { id: 'luces', n: 'Serie de luces', e: '💡', cat: 'paisaje', sobre: ['techo', 'pared'], crear: () => MN.serieLuces(10, 2) },
    ];
    let pantalla = null;
    return decorador({
      id: 'nacimiento', titulo: 'Nuestro nacimiento',
      categorias: [['sagrada', '✨ Sagrada familia'], ['reyes', '👑 Reyes'], ['pastores', '🧑‍🌾 Pastores'], ['animales', '🐑 Animalitos'], ['paisaje', '🌴 Paisaje']],
      catalogo,
      lugares: { brittani: [-2.9, 3.6, .5], lalito: [2.9, 3.6, -.5] },
      camara: { target: V3(0, 1.4, 0), yaw: 0, pitch: .38, dist: 13, min: 5, max: 22 },
      pista: 'Escoge una figura y toca el musgo donde la quieres poner 👇',
      ambiente(S) { cieloNoche(S); M.hemi.intensity = .55; M.sol.intensity = .55; M.sol.color.set(0xd8e0ff); const l = new THREE.PointLight(0xffd08a, .9, 12); l.position.set(0, 2.6, .4); S.add(l); },
      construir(S) {
        const piso = suelo(S, '', 13, 'suelo', texMusgo());
        const est = MN.establo(); S.add(est);
        const heno = new THREE.Mesh(geo('caja', 5.2, .08, 2.8), mat('#d8b25a')); heno.position.y = .06; heno.userData.sup = 'heno'; heno.visible = false; S.add(heno);
        const techo = est.children.find(c => c.isGroup); techo.traverse(x => { if (x.isMesh) x.userData.sup = 'techo'; });
        const paredes = []; est.traverse(x => { if (x.isMesh && !x.userData.sup && x.position.z === -1.5) { x.userData.sup = 'pared'; paredes.push(x); } });
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; const c = MN.casita(); c.position.set(Math.cos(a) * 10, 0, Math.sin(a) * 10 - 2); c.lookAt(0, 0, 0); c.scale.setScalar(.9); if (Math.sin(a) < .3) S.add(c); }
        return { superficies: [piso, heno, techo, ...paredes] };
      },
      alContar(d) { const n = d.vivos().length; $('contador').textContent = n ? `${n} figura${n === 1 ? '' : 's'}` : ''; },
    });
  }

  /* ---------- 2. Casa de jengibre ---------- */
  function jengibre() {
    let casa = null, etapa = 0, sup = [];
    const G = (f) => () => f();
    const D = (c, r) => G(() => MN.gomita(c, r));
    const catalogo = [
      { id: 'gomR', eje: 'y', n: 'Gomita roja', e: '🔴', cat: 'dulces', sobre: ['pared', 'techo', 'tabla'], crear: D('#ff4d6d') },
      { id: 'gomV', eje: 'y', n: 'Gomita verde', e: '🟢', cat: 'dulces', sobre: ['pared', 'techo', 'tabla'], crear: D('#2fbf71') },
      { id: 'gomA', eje: 'y', n: 'Gomita azul', e: '🔵', cat: 'dulces', sobre: ['pared', 'techo', 'tabla'], crear: D('#4d8bff') },
      { id: 'gomM', eje: 'y', n: 'Gomita morada', e: '🟣', cat: 'dulces', sobre: ['pared', 'techo', 'tabla'], crear: D('#a66bff') },
      { id: 'gomAm', eje: 'y', n: 'Gomita amarilla', e: '🟡', cat: 'dulces', sobre: ['pared', 'techo', 'tabla'], crear: D('#ffd34d') },
      { id: 'menta', n: 'Menta', e: '🍬', cat: 'dulces', sobre: ['pared', 'techo', 'tabla'], plano: false, crear: () => { const g = MN.menta(); g.rotation.x = Math.PI / 2; const w = new THREE.Group(); w.add(g); return w; } },
      { id: 'chispas', n: 'Chispitas', e: '🎊', cat: 'dulces', sobre: ['pared', 'techo', 'tabla'], crear: () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const c = malla(geo('cil', .018, .018, .09, 6), ['#ff4d6d', '#ffd34d', '#4d8bff', '#2fbf71', '#ffffff'][i % 5], (Math.random() - .5) * .35, (Math.random() - .5) * .35, .02, g); c.rotation.set(Math.random() * 3, 0, Math.random() * 3); } return g; } },
      { id: 'lunetas', n: 'Lunetas', e: '🟠', cat: 'dulces', sobre: ['pared', 'techo', 'tabla'], crear: () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const d = malla(geo('cil', .06, .06, .03, 12), ['#ff4d6d', '#ffd34d', '#4d8bff', '#2fbf71'][i], (i % 2 - .5) * .16, (Math.floor(i / 2) - .5) * .16, .015, g); d.rotation.x = Math.PI / 2; } return g; } },
      { id: 'estrellaG', n: 'Galleta estrella', e: '⭐', cat: 'galletas', sobre: ['pared', 'techo'], crear: () => MN.galletaEstrella() },
      { id: 'corazon', n: 'Corazón de caramelo', e: '❤️', cat: 'galletas', sobre: ['pared', 'techo'], crear: () => { const s = new THREE.Shape(); s.moveTo(0, -.15); s.bezierCurveTo(-.3, .05, -.12, .25, 0, .1); s.bezierCurveTo(.12, .25, .3, .05, 0, -.15); const g = new THREE.Group(); const m = malla(new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }), mat('#ff4d6d', { brillo: 100, op: .9 }), 0, 0, 0, g); return g; } },
      { id: 'copo', n: 'Copo de glaseado', e: '❄️', cat: 'galletas', sobre: ['pared', 'techo'], crear: () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = malla(geo('caja', .36, .03, .02), '#ffffff', 0, 0, .01, g); b.rotation.z = i * Math.PI / 3; } return g; } },
      { id: 'tejas', n: 'Tejitas de chocolate', e: '🍫', cat: 'galletas', sobre: ['techo'], crear: () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) malla(geo('caja', .22, .14, .04), '#5a3322', (i - 1) * .24, 0, .02, g); return g; } },
      { id: 'baston', n: 'Bastón de dulce', e: '🍭', cat: 'jardin', sobre: ['tabla'], crear: () => MN.bastonDulce(.9, .06) },
      { id: 'paleta', n: 'Paleta', e: '🍭', cat: 'jardin', sobre: ['tabla'], crear: () => MN.paleta() },
      { id: 'arbolG', n: 'Arbolito de gomita', e: '🌲', cat: 'jardin', sobre: ['tabla'], crear: () => MN.arbolGomita() },
      { id: 'hombre', n: 'Hombrecito de jengibre', e: '🧑‍🍳', cat: 'jardin', sobre: ['tabla'], crear: () => MN.hombreJengibre(1) },
      { id: 'muneco', n: 'Muñeco de malvavisco', e: '⛄', cat: 'jardin', sobre: ['tabla'], crear: () => MN.munecoNieve(.6) },
      { id: 'cerca', n: 'Cerquita de galleta', e: '🪵', cat: 'jardin', sobre: ['tabla'], crear: () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) malla(geo('caja', .08, .35, .05), MN.JENGIBRE, (i - 1.5) * .18, .17, 0, g); malla(geo('caja', .62, .06, .05), '#ffffff', 0, .26, .02, g); return g; } },
      { id: 'camino', n: 'Caminito de chocolate', e: '🟫', cat: 'jardin', sobre: ['tabla'], crear: () => { const g = new THREE.Group(); malla(geo('cil', .14, .14, .04, 10), '#5a3322', 0, .02, 0, g); return g; } },
    ];
    let ctl;
    const cfg = {
      id: 'jengibre', titulo: 'Casa de jengibre', catalogo,
      categorias: [['dulces', '🍬 Dulces'], ['galletas', '⭐ Galletas'], ['jardin', '🍭 Jardín']],
      lugares: { brittani: [-3.3, 1.2, .9], lalito: [3.3, 1.2, -.9] },
      camara: { target: V3(0, 1.6, 0), yaw: .15, pitch: .42, dist: 11.5, min: 4, max: 16 },
      ambiente(S) { S.background = new THREE.Color('#ffe9f2'); S.fog = new THREE.Fog('#ffe9f2', 18, 40); M.nieve(250, 24, 10); },
      construir(S) {
        const mesa = suelo(S, '#f7e4d4', 14, 'mesa'); mesa.userData.sup = 'nada';
        const tabla = new THREE.Mesh(geo('cil', 3.6, 3.6, .2, 40), mat('#ffffff', { brillo: 30 })); tabla.position.y = .1; tabla.receiveShadow = true; tabla.userData.sup = 'tabla'; S.add(tabla);
        malla(geo('toro', 3.6, .08, 8, 48), '#ff8fb8', 0, .2, 0, S).rotation.x = Math.PI / 2;
        sup = [tabla];
        return { superficies: sup };
      },
      meta(id, it, S) {
        if (id !== '_etapa') return;
        etapa = it.v || 0;
        if (casa) S.remove(casa.g);
        casa = MN.casaJengibre(etapa); casa.g.position.y = .2; S.add(casa.g);
        casa.g.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
        pintarPasos();
        return [sup[0], ...casa.sup.paredes, ...casa.sup.techo];
      },
      alIniciar(d) { ctl = d; if (!d.st.items._etapa) pintarPasos(); },
    };
    const PASOS = [['🍪 Hornear las paredes', 'paredes'], ['🏠 Poner el techo', 'techo'], ['❄️ Glasear la casita', 'glaseado']];
    function pintarPasos() {
      const p = $('pasos'); p.innerHTML = ''; p.hidden = etapa >= 3;
      if (etapa < 3) {
        const [t] = PASOS[etapa]; const b = document.createElement('button'); b.className = 'paso'; b.textContent = t + ` (${etapa + 1}/3)`;
        b.onclick = () => { ctl.poner('_etapa', { v: etapa + 1 }); M.sonar('listo'); M.particulas('✨', V3(0, 2, 0), 18, .5); M.accion(M.avatares[0], 'martillo', 1.8); M.presencia({ puso: 'baston' }); };
        p.append(b);
      }
      $('pista').textContent = etapa < 1 ? 'Primero horneen las paredes de la casita 🍪' : etapa < 3 ? 'Sigan armando la casita 🏠' : 'Toca un dulce y luego la casita para pegarlo 🍬';
      if (M.ESCENA) M.ESCENA.repintar();
    }
    for (const c of catalogo) if (c.sobre.some(s => s !== 'tabla')) c.requiere = () => etapa >= 1;
    for (const c of catalogo) { const s = c.sobre; c.donde = s.includes('techo') && s.includes('pared') ? 'la casita o la base' : s.includes('techo') ? 'el techo' : 'la base de glaseado'; }
    const r = decorador(cfg);
    if (etapa === 0) pintarPasos();
    return r;
  }

  /* ---------- 3. Adornar nuestra casa ---------- */
  function casa() {
    let noche = false;
    const C = (f) => f;
    const catalogo = [
      { id: 'esfR', vertical: true, n: 'Esfera roja', e: '🔴', cat: 'arbol', sobre: ['arbol'], donde: 'el árbol', crear: () => MN.esfera('#e0263d') },
      { id: 'esfD', vertical: true, n: 'Esfera dorada', e: '🟡', cat: 'arbol', sobre: ['arbol'], donde: 'el árbol', crear: () => MN.esfera('#ffd34d') },
      { id: 'esfA', vertical: true, n: 'Esfera azul', e: '🔵', cat: 'arbol', sobre: ['arbol'], donde: 'el árbol', crear: () => MN.esfera('#3f6fd8') },
      { id: 'esfP', vertical: true, n: 'Esfera rosa', e: '🩷', cat: 'arbol', sobre: ['arbol'], donde: 'el árbol', crear: () => MN.esfera('#ff8fb8') },
      { id: 'esfB', vertical: true, n: 'Esfera plateada', e: '⚪', cat: 'arbol', sobre: ['arbol'], donde: 'el árbol', crear: () => MN.esfera('#e8eef5') },
      { id: 'focoA', vertical: true, n: 'Foquito', e: '💡', cat: 'arbol', sobre: ['arbol', 'pared'], donde: 'el árbol o la pared', crear: () => MN.foco(['#ff4d6d', '#ffd34d', '#4dd2ff', '#7be37b', '#c98bff'][Math.floor(Math.random() * 5)]) },
      { id: 'monoA', n: 'Moño', e: '🎀', cat: 'arbol', sobre: ['arbol', 'pared'], donde: 'el árbol o la pared', crear: () => MN.mono() },
      { id: 'bastonA', n: 'Bastoncito', e: '🍭', cat: 'arbol', sobre: ['arbol'], donde: 'el árbol', vertical: true, crear: () => MN.bastonDulce(.35, .03) },
      { id: 'estrellaA', n: 'Estrella', e: '⭐', cat: 'arbol', fijo: { p: [-3.2, 5.75, -2.2] }, crear: () => { const g = MN.estrella(.42); return g; } },
      { id: 'regaloR', n: 'Regalo rojo', e: '🎁', cat: 'piso', sobre: ['piso'], crear: () => MN.regalo('#e0263d', mat('#ffd34d'), .55) },
      { id: 'regaloA', n: 'Regalo azul', e: '🎁', cat: 'piso', sobre: ['piso'], crear: () => MN.regalo('#3f6fd8', mat('#ffffff'), .45) },
      { id: 'regaloV', n: 'Regalo verde', e: '🎁', cat: 'piso', sobre: ['piso'], crear: () => MN.regalo('#1f7a45', mat('#e0263d'), .6) },
      { id: 'nochebuenaC', n: 'Nochebuena', e: '🌺', cat: 'piso', sobre: ['piso'], crear: () => MN.nochebuena(1.5) },
      { id: 'munecoC', n: 'Muñeco de nieve', e: '⛄', cat: 'piso', sobre: ['piso'], crear: () => MN.munecoNieve(1) },
      { id: 'tren', n: 'Trenecito', e: '🚂', cat: 'piso', sobre: ['piso'], crear: () => MN.trenecito() },
      { id: 'sofa', n: 'Sillón', e: '🛋️', cat: 'muebles', sobre: ['piso'], giro: Math.PI, crear: () => crearObjeto('sofa') },
      { id: 'alfombra', n: 'Alfombra', e: '🟥', cat: 'muebles', sobre: ['piso'], crear: () => crearObjeto('alfombra') },
      { id: 'mesita', n: 'Mesita', e: '🪑', cat: 'muebles', sobre: ['piso'], crear: () => crearObjeto('mesa') },
      { id: 'lampara', n: 'Lámpara', e: '🪔', cat: 'muebles', sobre: ['piso'], crear: () => crearObjeto('lampara') },
      { id: 'chimenea', n: 'Chimenea', e: '🔥', cat: 'muebles', sobre: ['piso'], giro: Math.PI, crear: () => MN.chimenea() },
      { id: 'velas', n: 'Velitas', e: '🕯️', cat: 'muebles', sobre: ['piso'], crear: () => MN.velas() },
      { id: 'tele', n: 'Tele', e: '📺', cat: 'muebles', sobre: ['piso'], giro: Math.PI, crear: () => crearObjeto('tele') },
      { id: 'corona', n: 'Corona', e: '🎄', cat: 'pared', sobre: ['pared'], donde: 'la pared', crear: () => MN.corona() },
      { id: 'calcetinR', n: 'Calcetín de Brittybee', e: '🧦', cat: 'pared', sobre: ['pared'], donde: 'la pared', crear: () => { const g = MN.calcetin('#ff6fa6'); return g; } },
      { id: 'calcetinA', n: 'Calcetín de Lalito', e: '🧦', cat: 'pared', sobre: ['pared'], donde: 'la pared', crear: () => MN.calcetin('#3f6fd8') },
      { id: 'guirnalda', n: 'Guirnalda', e: '🌿', cat: 'pared', sobre: ['pared'], donde: 'la pared', crear: () => MN.guirnalda() },
      { id: 'serie', n: 'Serie de luces', e: '✨', cat: 'pared', sobre: ['pared'], donde: 'la pared', crear: () => MN.serieLuces(12, 2.6) },
      { id: 'cuadro', n: 'Cuadrito', e: '🖼️', cat: 'pared', sobre: ['pared'], donde: 'la pared', crear: () => crearObjeto('cuadro') },
    ];
    return decorador({
      id: 'casa', titulo: 'Adornar nuestra casa', catalogo,
      categorias: [['arbol', '🎄 Árbol'], ['pared', '🖼️ Pared'], ['piso', '🎁 Piso'], ['muebles', '🛋️ Muebles']],
      lugares: { brittani: [1.2, 3.2, -.3], lalito: [2.6, 3.4, -.5] },
      camara: { target: V3(0, 2, 0), yaw: .35, pitch: .35, dist: 13, min: 4, max: 17, pmax: 1.05 },
      pista: 'Adornen su casita: escoge algo y tócalo donde va 🎄',
      ambiente(S) { S.background = new THREE.Color('#2b2f5e'); const l = new THREE.PointLight(0xffd9a0, .6, 18); l.position.set(0, 5.5, 2); S.add(l); M.luzCasa = l; },
      construir(S) {
        const tex = texCanvas(256, 256, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#c99566' : '#b98557'; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect((i * 70) % 256, i * 32, 3, 32); } }, [4, 4]);
        const piso = new THREE.Mesh(geo('plano', 12, 10), new THREE.MeshLambertMaterial({ map: tex })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; piso.userData.sup = 'piso'; S.add(piso);
        const tp = texCanvas(128, 128, (x) => { x.fillStyle = '#fbe9d7'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#f3d6c0'; for (let i = 0; i < 4; i++) x.fillRect(i * 32, 0, 14, 128); }, [6, 3]);
        const mp = new THREE.MeshLambertMaterial({ map: tp });
        const fondo = new THREE.Mesh(geo('plano', 12, 6.5), mp); fondo.position.set(0, 3.25, -5); fondo.receiveShadow = true; fondo.userData.sup = 'pared'; S.add(fondo);
        const izq = new THREE.Mesh(geo('plano', 10, 6.5), mp); izq.position.set(-6, 3.25, 0); izq.rotation.y = Math.PI / 2; izq.receiveShadow = true; izq.userData.sup = 'pared'; S.add(izq);
        const zoclo = mat('#ffffff'); malla(geo('caja', 12, .3, .1), zoclo, 0, .15, -4.95, S); malla(geo('caja', .1, .3, 10), zoclo, -5.95, .15, 0, S);
        const v = MN.ventanaNieve(); v.position.set(1.8, 3.4, -4.95); S.add(v);
        const v2 = MN.ventanaNieve(); v2.position.set(-5.95, 3.4, 1); v2.rotation.y = Math.PI / 2; S.add(v2);
        const ar = MN.arbolGrande(); ar.g.position.set(-3.2, 0, -2.2); S.add(ar.g);
        ar.g.traverse(x => { if (x.isMesh) x.castShadow = true; });
        return { superficies: [piso, fondo, izq, ...ar.capas] };
      },
      alIniciar() {
        const b = $('extra'); b.hidden = false; b.textContent = '🌙 Apagar la luz';
        b.onclick = () => { noche = !noche; b.textContent = noche ? '💡 Prender la luz' : '🌙 Apagar la luz'; M.hemi.intensity = noche ? .12 : .75; M.sol.intensity = noche ? .05 : .75; M.amb.intensity = noche ? .05 : .25; M.luzCasa.intensity = noche ? .35 : .6; M.sonar('campana'); };
      },
    });
  }

  /* =========================================================
     4. COCINA: comida para Navidad
     ========================================================= */
  const RECETAS = [
    { id: 'ponche', n: 'Ponche navideño', e: '🍹', ing: [['💧', 'Agua'], ['🟫', 'Piloncillo'], ['🪵', 'Canela'], ['🟠', 'Tejocotes'], ['🍐', 'Guayaba'], ['🎋', 'Caña'], ['🍎', 'Manzana']], paso: 'Hervir a fuego lento', olla: true },
    { id: 'romeritos', n: 'Romeritos', e: '🌿', ing: [['🌿', 'Romeritos'], ['🫙', 'Mole'], ['🥔', 'Papitas'], ['🦐', 'Tortitas de camarón'], ['🌵', 'Nopales']], paso: 'Cocinar en el mole', olla: true },
    { id: 'bacalao', n: 'Bacalao', e: '🐟', ing: [['🐟', 'Bacalao'], ['🍅', 'Jitomate'], ['🧅', 'Cebolla'], ['🧄', 'Ajo'], ['🫒', 'Aceitunas'], ['🌶️', 'Chiles güeros'], ['🥔', 'Papas']], paso: 'Guisar', olla: true },
    { id: 'pavo', n: 'Pavo navideño', e: '🦃', ing: [['🦃', 'Pavo'], ['🧈', 'Mantequilla'], ['🧄', 'Ajo'], ['🌿', 'Hierbas'], ['🍊', 'Naranja'], ['🍍', 'Piña']], paso: 'Hornear', horno: true },
    { id: 'tamales', n: 'Tamales', e: '🫔', ing: [['🌽', 'Hojas de maíz'], ['🫓', 'Masa'], ['🍗', 'Pollo'], ['🟢', 'Salsa verde'], ['🔴', 'Salsa roja']], paso: 'Cocer al vapor', olla: true },
    { id: 'pozole', n: 'Pozole', e: '🍲', ing: [['🌽', 'Maíz pozolero'], ['🍖', 'Carne'], ['🌶️', 'Chile guajillo'], ['🧄', 'Ajo'], ['🥬', 'Lechuga'], ['🔴', 'Rábano']], paso: 'Hervir', olla: true },
    { id: 'ensalada', n: 'Ensalada de manzana', e: '🍎', ing: [['🍎', 'Manzana'], ['🥛', 'Crema'], ['🍍', 'Piña'], ['🥜', 'Nuez'], ['🍇', 'Pasitas'], ['🍬', 'Azúcar']], paso: 'Revolver y enfriar' },
    { id: 'bunuelos', n: 'Buñuelos', e: '🥮', ing: [['🌾', 'Harina'], ['🥚', 'Huevo'], ['🧈', 'Mantequilla'], ['🍯', 'Miel de piloncillo'], ['🍬', 'Azúcar con canela']], paso: 'Freír', olla: true },
    { id: 'galletas', n: 'Galletas de jengibre', e: '🍪', ing: [['🌾', 'Harina'], ['🫚', 'Jengibre'], ['🪵', 'Canela'], ['🍯', 'Miel'], ['🥚', 'Huevo'], ['🤍', 'Glaseado']], paso: 'Hornear', horno: true },
    { id: 'chocolate', n: 'Chocolate caliente', e: '☕', ing: [['🥛', 'Leche'], ['🍫', 'Chocolate de mesa'], ['🪵', 'Canela'], ['☁️', 'Bombones']], paso: 'Batir con el molinillo', olla: true },
  ];
  const ASIENTOS = [[-1.8, -.55], [-.6, -.55], [.6, -.55], [1.8, -.55], [-1.8, .55], [-.6, .55], [.6, .55], [1.8, .55], [-1.2, 0], [1.2, 0]];
  function cocina() {
    M.limpiar(); M.entrarEscena('cocina');
    const S = M.scene;
    S.background = new THREE.Color('#fbe9d7');
    M.ponerCamara({ target: V3(0, 1.4, 0), yaw: 0, pitch: .5, dist: 12, min: 5, max: 18 });
    const piso = new THREE.Mesh(geo('plano', 14, 12), new THREE.MeshLambertMaterial({ map: texCanvas(128, 128, (x) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f4ead2' : '#c0263d'; x.fillRect(i * 32, j * 32, 32, 32); } }, [7, 6]) }));
    piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; S.add(piso);
    const pared = new THREE.Mesh(geo('plano', 30, 14), mat('#fbe9d7')); pared.position.set(0, 7, -6); S.add(pared);
    const v = MN.ventanaNieve(); v.position.set(-3.5, 3.4, -5.95); S.add(v);
    const g1 = MN.guirnalda(); g1.position.set(3, 4.6, -5.9); S.add(g1);
    const est = MN.estufa(); est.position.set(1.5, 0, -4.9); S.add(est);
    const olla = MN.olla('#7a8590'); olla.position.set(.8, 1.38, -4.9); S.add(olla);
    const cuchara = malla(geo('cil', .03, .03, .9, 6), '#8a5a3c', .8, 1.9, -4.9, S); cuchara.rotation.z = .3;
    const mesa = MN.mesaLarga(); S.add(mesa);
    for (const [x, z, r] of [[-1.8, -1.5, 0], [0, -1.5, 0], [1.8, -1.5, 0], [-1.8, 1.5, Math.PI], [0, 1.5, Math.PI], [1.8, 1.5, Math.PI]]) { const s = MN.silla(); s.position.set(x, 0, z); s.rotation.y = r; S.add(s); }
    const vapor = []; for (let i = 0; i < 6; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texSuave(), transparent: true, opacity: 0, depthWrite: false })); sp.scale.setScalar(.6); S.add(sp); vapor.push(sp); }
    let cocinando = 0;
    M.animar((t, dt) => { vapor.forEach((s, i) => { const f = (t * .5 + i / 6) % 1; s.position.set(.8 + Math.sin(i * 2 + t) * .15, 1.8 + f * 1.6, -4.9); s.material.opacity = cocinando > 0 ? (1 - f) * .6 : 0; }); cuchara.rotation.y = cocinando > 0 ? t * 4 : 0; cocinando = Math.max(0, cocinando - dt); });

    const yo = M.crearAvatar(M.PERFIL), el = M.crearAvatar(M.otro.perfil);
    M.avatares.length = 0; M.avatares.push(yo, el);
    const pos = { brittani: [-.4, -3.6, Math.PI], lalito: [-1.6, -3.4, Math.PI] };
    const sentar = { brittani: [0, -1.5], lalito: [0, 1.5] };
    yo.raiz.position.set(pos[M.PERFIL][0], 0, pos[M.PERFIL][1] + 2.5); S.add(yo.raiz);
    el.raiz.position.set(pos[M.otro.perfil][0], 0, pos[M.otro.perfil][1] + 2.5);
    const irEstufa = (a, k) => M.caminar(a, pos[k][0], pos[k][1], null, Math.PI);
    irEstufa(yo, M.PERFIL);
    const verOtro = () => { const aqui = M.enLinea() && M.otro.escena === 'cocina'; if (aqui && !el.raiz.parent) { S.add(el.raiz); irEstufa(el, M.otro.perfil); } if (!aqui && el.raiz.parent) S.remove(el.raiz); };
    M.animar(verOtro);
    M.alPresencia((m) => {
      verOtro();
      if (m.cocina) { el.base = 'cocina'; if (m.cocina === 'listo') { el.base = null; M.burbuja(el.raiz, '¡Ya quedó! 😋', 2000); } else M.burbuja(el.raiz, m.cocina, 1500); }
      if (m.cenar) cenar(false);
    });

    // Platillos sobre la mesa (compartidos)
    const platos = new Map();
    const datos = M.compartido('cocina', (ids, st) => { for (const id of ids) pintarPlato(id, st.items[id], true); contar(); });
    function pintarPlato(id, it, nuevo) {
      if (platos.has(id)) { S.remove(platos.get(id)); platos.delete(id); }
      if (!it || it.borrado) return;
      const p = MN.platillo(it.k); const [x, z] = ASIENTOS[it.s % ASIENTOS.length]; p.position.set(x, 1.24, z);
      p.traverse(o => { if (o.isMesh) o.castShadow = true; }); p.userData.itemId = id; S.add(p); platos.set(id, p);
      if (nuevo) M.particulas('✨', p.position.clone().setY(1.6), 10, .35);
    }
    for (const [id, it] of Object.entries(datos.st.items)) pintarPlato(id, it, false);
    function contar() { const n = datos.vivos().length; $('contador').textContent = n ? `${n} platillo${n === 1 ? '' : 's'} en la mesa` : ''; }
    contar();

    // Tocar un platillo de la mesa para quitarlo
    M.alTocar = (ray) => {
      const h = ray.intersectObjects([...platos.values()], true)[0]; if (!h) return;
      const o = M.marcado(h.object, 'itemId'); const it = datos.st.items[o.userData.itemId]; const r = RECETAS.find(x => x.id === it.k);
      $('selNombre').textContent = `${r.e} ${r.n}`; $('selBar').hidden = false; $('selGirar').hidden = true;
      $('selQuitar').onclick = () => { datos.quitar(o.userData.itemId); $('selBar').hidden = true; M.sonar('quitar'); };
      $('selListo').onclick = () => { $('selBar').hidden = true; };
    };

    // Recetario en la bandeja
    $('tabs').hidden = true; $('pasos').hidden = true;
    let receta = null, paso = 0;
    function recetario() {
      receta = null; $('pista').textContent = '¿Qué cocinamos hoy? Escoge un platillo 👇';
      const b = $('bandeja'); b.innerHTML = '';
      for (const r of RECETAS) { const x = document.createElement('button'); x.className = 'pieza'; x.innerHTML = `<span class="e">${r.e}</span><span class="n">${r.n}</span>`; x.onclick = () => empezar(r); b.append(x); }
    }
    function empezar(r) {
      receta = r; paso = 0; M.sonar('pop'); irEstufa(yo, M.PERFIL);
      M.presencia({ cocina: `Cocinando ${r.n.toLowerCase()} ${r.e}` });
      pintarIngredientes();
    }
    function pintarIngredientes() {
      const b = $('bandeja'); b.innerHTML = '';
      const atras = document.createElement('button'); atras.className = 'pieza'; atras.innerHTML = '<span class="e">↩️</span><span class="n">Otra receta</span>'; atras.onclick = recetario; b.append(atras);
      if (paso < receta.ing.length) {
        const [e, n] = receta.ing[paso];
        $('pista').innerHTML = `<b>${receta.e} ${receta.n}</b> · Agrega: ${e} ${n} (${paso + 1}/${receta.ing.length})`;
        const opciones = [receta.ing[paso], ...RECETAS.flatMap(r => r.ing).filter(x => !receta.ing.some(y => y[1] === x[1])).sort(() => Math.random() - .5).slice(0, 3)].sort(() => Math.random() - .5);
        for (const [e2, n2] of opciones) {
          const x = document.createElement('button'); x.className = 'pieza'; x.innerHTML = `<span class="e">${e2}</span><span class="n">${n2}</span>`;
          x.onclick = () => {
            if (n2 !== n) { M.sonar('error'); x.classList.add('mal'); M.aviso(`Ese no va en ${receta.n.toLowerCase()} 😅`); return; }
            M.sonar('poner'); M.particulas(e2, V3(.8, 2.6, -4.9), 4, .5); M.accion(yo, 'cocina', 1.2); cocinando = 1;
            paso++; pintarIngredientes();
          };
          b.append(x);
        }
      } else {
        $('pista').innerHTML = `<b>${receta.e} ${receta.n}</b> · ¡Ya están todos los ingredientes! Ahora: ${receta.paso}`;
        const x = document.createElement('button'); x.className = 'pieza grande'; x.innerHTML = `<span class="e">${receta.horno ? '♨️' : '🥄'}</span><span class="n">${receta.paso} (toca varias veces)</span>`;
        let toques = 0;
        x.onclick = () => {
          toques++; M.sonar('pop'); cocinando = 1.5; M.accion(yo, 'cocina', 1); yo.base = 'cocina';
          x.querySelector('.n').textContent = `${receta.paso} ${'⭐'.repeat(toques)}${'☆'.repeat(Math.max(0, 6 - toques))}`;
          if (toques >= 6) terminar();
        };
        b.append(x);
      }
    }
    function terminar() {
      yo.base = null; M.sonar('listo');
      const usados = new Set(datos.vivos().map(([, it]) => it.s));
      let s = 0; while (usados.has(s) && s < ASIENTOS.length) s++;
      datos.poner(M.nuevoId(), { k: receta.id, s: s % ASIENTOS.length });
      M.burbuja(yo.raiz, `¡${receta.e} listo!`, 2000); M.presencia({ cocina: 'listo' });
      M.aviso(`${receta.e} ¡${receta.n} ya está en la mesa!`, 2600);
      recetario();
    }
    recetario();

    // Cenar juntos
    const bx = $('extra'); bx.hidden = false; bx.textContent = '🍽️ Cenar juntos';
    function cenar(avisar) {
      if (!datos.vivos().length) { M.aviso('Primero cocinen algo 🍳'); return; }
      if (avisar) M.presencia({ cenar: true });
      for (const a of [yo, el]) {
        if (!a.raiz.parent) continue; const [x, z] = sentar[a.perfil];
        M.caminar(a, x, z * 1.6, () => { a.raiz.position.set(x, .25, z); a.raiz.rotation.y = z < 0 ? 0 : Math.PI; a.base = 'comeSentada'; }, z < 0 ? 0 : Math.PI);
      }
      M.sonar('campana'); M.aviso('🍽️ ¡Provecho, mi amor! 💞', 2800);
      setTimeout(() => M.particulas('💞', V3(0, 2.5, 0), 12, .5), 2000);
    }
    bx.onclick = () => cenar(true);
    return { datos };
  }

  return { nacimiento, jengibre, casa, cocina, RECETAS };
})();
