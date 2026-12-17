/* Nuestra Navidad 3D · motor compartido
   Usa los modelos del Reino de Dulce (modelos.js) y su nube (nube.js). */
'use strict';
const M = (() => {
  const $ = (id) => document.getElementById(id);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const PERFIL = localStorage.getItem('n6-perfil') || 'brittani';
  const NOMBRES = { brittani: 'Brittybee', lalito: 'Lalito' };
  const MI_ID = Math.random().toString(36).slice(2, 10);

  /* ---------- Escena, cámara y luces ---------- */
  const canvas = $('lienzo');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, .1, 300);
  const hemi = new THREE.HemisphereLight(0xfff4e6, 0x6a5a7a, .75); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff0dd, .75);
  sol.position.set(8, 14, 10); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
  scene.add(sol, sol.target);
  const amb = new THREE.AmbientLight(0xffffff, .25); scene.add(amb);
  const FIJOS = new Set([hemi, sol, sol.target, amb]);

  const cam = { target: V3(0, 1, 0), yaw: 0, pitch: .45, dist: 12, min: 4, max: 22, pmin: .08, pmax: 1.25 };
  function ponerCamara(o) { Object.assign(cam, o); if (o.target) cam.target = o.target.clone(); }
  function actualizarCamara() {
    const c = Math.cos(cam.pitch);
    camera.position.set(cam.target.x + Math.sin(cam.yaw) * c * cam.dist, cam.target.y + Math.sin(cam.pitch) * cam.dist, cam.target.z + Math.cos(cam.yaw) * c * cam.dist);
    if (cam.ajuste) cam.ajuste(camera.position, cam.target);
    camera.lookAt(cam.target);
  }
  function ajustar() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w < h ? 58 : 46; camera.updateProjectionMatrix();
  }
  addEventListener('resize', ajustar); ajustar();

  /* ---------- Toques: girar, acercar y tocar ---------- */
  const ptrs = new Map(); let arrastre = null, pellizco = null, alTocar = null, inicio = null;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) { arrastre = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; inicio = { x: e.clientX, y: e.clientY, t: performance.now() }; }
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pellizco = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.dist }; arrastre = null; inicio = null; }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pellizco && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); cam.dist = Math.min(cam.max, Math.max(cam.min, pellizco.dist * pellizco.d / Math.max(d, 1))); }
    else if (arrastre) {
      const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
      cam.yaw = arrastre.yaw - dx * .008; cam.pitch = Math.min(cam.pmax, Math.max(cam.pmin, arrastre.pitch + dy * .006));
      if (cam.yawMin !== undefined) cam.yaw = Math.min(cam.yawMax, Math.max(cam.yawMin, cam.yaw));
    }
  });
  const soltar = (e) => {
    ptrs.delete(e.pointerId);
    if (inicio && ptrs.size === 0 && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 10 && performance.now() - inicio.t < 450) tocar(e.clientX, e.clientY);
    if (ptrs.size < 2) pellizco = null; if (ptrs.size === 0) { arrastre = null; inicio = null; }
  };
  canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.dist = Math.min(cam.max, Math.max(cam.min, cam.dist * (1 + Math.sign(e.deltaY) * .1))); }, { passive: false });
  const ray = new THREE.Raycaster();
  function tocar(x, y) {
    if (!alTocar) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, camera);
    alTocar(ray);
  }
  // Busca el primer objeto marcado (userData[clave]) subiendo por sus padres
  function marcado(o, clave) { while (o) { if (o.userData && o.userData[clave] !== undefined) return o; o = o.parent; } return null; }

  /* ---------- Bucle ---------- */
  let animados = [], reloj = 0, ult = performance.now();
  function bucle(ahora) {
    const dt = Math.min(.05, (ahora - ult) / 1000); ult = ahora; reloj += dt;
    for (const f of animados.slice()) { try { f(reloj, dt); } catch (e) { console.error(e); } }
    actualizarCamara(); renderer.render(scene, camera);
    requestAnimationFrame(bucle);
  }
  requestAnimationFrame(bucle);
  function limpiar() {
    for (const o of scene.children.slice()) if (!FIJOS.has(o)) scene.remove(o);
    animados = []; alTocar = null; scene.fog = null; cam.yawMin = cam.yawMax = undefined; cam.ajuste = null; cam.pmin = .08; cam.pmax = 1.25;
    Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); sol.shadow.camera.updateProjectionMatrix(); sol.position.set(8, 14, 10); sol.target.position.set(0, 0, 0);
    hemi.intensity = .75; sol.intensity = .75; amb.intensity = .25;
    animados.push(animarAvatares, moverParticulas);
  }

  /* ---------- Partículas y nieve ---------- */
  const _texE = {};
  function texE(e) { return _texE[e] || (_texE[e] = texEmoji(e, 96)); }
  let parts = [];
  function particulas(e, pos, n = 10, s = .5) {
    for (let i = 0; i < n; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texE(e), transparent: true, depthWrite: false }));
      sp.position.copy(pos); sp.scale.setScalar(s * (.6 + Math.random() * .6)); scene.add(sp);
      parts.push({ sp, v: V3((Math.random() - .5) * 2.4, 1.4 + Math.random() * 2, (Math.random() - .5) * 2.4), vida: 1.1 + Math.random() * .5 });
    }
  }
  function moverParticulas(t, dt) {
    parts = parts.filter(p => { p.vida -= dt; p.sp.position.addScaledVector(p.v, dt); p.v.y -= 2.2 * dt; p.sp.material.opacity = Math.min(1, p.vida * 1.5); if (p.vida <= 0) { scene.remove(p.sp); return false; } return true; });
  }
  function nieve(n = 400, area = 30, alto = 14, centro = V3(0, 0, 0)) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) { pos[i * 3] = centro.x + (Math.random() - .5) * area; pos[i * 3 + 1] = Math.random() * alto; pos[i * 3 + 2] = centro.z + (Math.random() - .5) * area; vel.push(.5 + Math.random() * .8); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .14, map: texSuave(), transparent: true, depthWrite: false }));
    scene.add(pts);
    animados.push((t, dt) => { for (let i = 0; i < n; i++) { pos[i * 3 + 1] -= vel[i] * dt; pos[i * 3] += Math.sin(t + i) * dt * .2; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = alto; } g.attributes.position.needsUpdate = true; });
    return pts;
  }

  /* ---------- Sonidos ---------- */
  let ac = null;
  function sonar(tipo) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const notas = { pop: [[880, .07]], poner: [[660, .07], [990, .1]], quitar: [[440, .08], [330, .1]], campana: [[1318, .18], [1760, .25]], listo: [[523, .1], [659, .1], [784, .1], [1047, .25]], error: [[220, .15]] }[tipo] || [[600, .08]];
      let t0 = ac.currentTime;
      for (const [f, d] of notas) {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo === 'campana' ? 'sine' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.18, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .12);
        o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + .15); t0 += d * .8;
      }
    } catch (e) { }
  }

  /* ---------- Avisos ---------- */
  let tAviso = null;
  function aviso(txt, ms = 2400) { const a = $('aviso'); a.textContent = txt; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), ms); }

  /* ---------- Avatares (Brittybee y Lalito, con ropa navideña) ---------- */
  // Gorrito de Santa bien puesto: abraza la cabeza, la punta cae hacia atrás con su pompón
  function gorroNavidad(padre, y = .84) {
    const g = grupo(padre, 0, y, -.05); g.rotation.x = -.2;
    const borde = malla(geo('toro', .5, .1, 10, 28), '#ffffff', 0, 0, 0, g); borde.rotation.x = Math.PI / 2;
    const base = malla(geo('cil', .46, .5, .2, 24), '#d7263d', 0, .12, 0, g);
    // Cuerpo del gorro: sube y se dobla hacia un lado (segmentos que se van adelgazando), con su borla colgando
    const P0 = new THREE.Vector3(0, .16, 0), P1 = new THREE.Vector3(0, .66, -.04), P2 = new THREE.Vector3(.3, .46, -.16), N = 10, Y = new THREE.Vector3(0, 1, 0);
    const pt = (u) => new THREE.Vector3().addScaledVector(P0, (1 - u) * (1 - u)).addScaledVector(P1, 2 * u * (1 - u)).addScaledVector(P2, u * u), rad = (u) => .46 * (1 - u) + .04 * u;
    for (let k = 0; k < N; k++) {
      const a = pt(k / N), b = pt((k + 1) / N), d = b.clone().sub(a), L = d.length();
      const sg = malla(geo('cil', rad((k + 1) / N), rad(k / N), L * 1.04, 22), '#d7263d', (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, g);
      sg.quaternion.setFromUnitVectors(Y, d.normalize());
      if (k) malla(geo('esf', rad(k / N), 18, 12), '#d7263d', a.x, a.y, a.z, g);
    }
    { const t = P2.clone().sub(P1).normalize(), bp = P2.clone().addScaledVector(t, .13); bp.y -= .05; malla(geo('esf', .1, 14, 12), '#ffffff', bp.x, bp.y, bp.z, g); }   // la borla cuelga separada de la punta
    return g;
  }
  // Acomoda el gorrito de Brittybee (el de su ropa) a la misma altura
  function ajustarGorro(p) {
    const cab = p.cabeza; if (!cab) return;
    for (const ch of cab.children) if (ch.isGroup && ch.children.some(m => m.geometry && m.geometry.type === 'ConeGeometry') && ch !== p.gorro) { cab.remove(ch); p.gorro = gorroNavidad(cab); break; }
  }
  function crearAvatar(perfil) {
    let p;
    if (perfil === 'lalito') {
      p = crearChico(); p.casco.visible = false; p.martillo.visible = false;
      p.torso.material = mat('#2a2a33'); // le gusta la ropa negra
      for (const b of [p.brazoI, p.brazoD]) b.children[0].material = mat('#2a2a33');
      p.gorro = gorroNavidad(p.cabeza);
    } else {
      p = crearChica({ top: 'sueterNav', abajo: 'jeans', zapatos: 'botas', acc: 'gorroNav', peinado: 'suelto' }); ajustarGorro(p);
      const c0 = new THREE.Color(PELO_ELLA).getHexString(); p.g.traverse(m => { if (m.isMesh && m.material && m.material.color && !m.material.map && m.material.color.getHexString() === c0) m.material = mat('#141418'); });   // pelo negro
    }
    const raiz = new THREE.Group(); raiz.add(p.g);
    const lab = etiqueta(NOMBRES[perfil], perfil !== 'lalito'); lab.position.y = 2.75; raiz.add(lab);
    return { perfil, p, raiz, lab, estado: 'quieta', hasta: 0, t: Math.random() * 9, destino: null, vel: 2.6 };
  }
  function etiqueta(txt, ella) {
    const t = texCanvas(256, 64, (x) => { x.fillStyle = ella ? '#ff6fa6' : '#3f6fd8'; redondo(x, 4, 6, 248, 52, 26); x.fill(); x.fillStyle = '#fff'; x.font = '900 32px Nunito, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 33); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(1.7, .42, 1); return sp;
  }
  const avatares = [];
  function animarAvatares(t, dt) {
    for (const a of avatares) {
      if (!a.raiz.parent) continue;
      a.t += dt * ((a.base === 'corre' && !a.destino) || (a.corre && a.destino) ? 11 : 6);   // al correr las piernas van más rápido
      if (a.destino) {
        const d = V3(a.destino.x - a.raiz.position.x, 0, a.destino.z - a.raiz.position.z), L = d.length();
        if (L < .08) { a.raiz.position.x = a.destino.x; a.raiz.position.z = a.destino.z; const fin = a.destino.fin; a.destino = null; if (a.destino === null && a.mirar !== undefined) a.raiz.rotation.y = a.mirar; if (fin) fin(); }
        else { d.normalize(); a.raiz.position.addScaledVector(d, Math.min(L, a.vel * dt)); let dr = Math.atan2(d.x, d.z) - a.raiz.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); a.raiz.rotation.y += dr * Math.min(1, dt * 14); }
      }
      if (!a.p) { const h = a.raiz.children[0]; if (h) h.position.y = a.destino ? Math.abs(Math.sin(a.t * 1.4)) * .12 : Math.max(0, Math.sin(a.t * .5)) * .02; continue; }
      const P = a.p, partes = [P.piernaI, P.piernaD, P.brazoI, P.brazoD, P.cuerpo, P.cabeza].filter(Boolean), antes = partes.map(o => [o.rotation.x, o.rotation.y, o.rotation.z]), yAntes = P.cuerpo.position.y;
      let e = a.destino ? (a.carga ? 'lleva' : a.corre ? 'corre' : 'camina') : (reloj < a.hasta ? a.estado : (a.base || 'quieta'));
      if (e === 'quieta') { animarPersona(a.p, 'saluda', 0); a.p.brazoD.rotation.set(Math.sin(a.t * .21) * .05, 0, -.14); a.p.brazoI.rotation.x = -Math.sin(a.t * .21) * .05; a.p.cuerpo.position.y = Math.sin(a.t * .35) * .018; a.p.cuerpo.rotation.z = Math.sin(a.t * .17) * .025; if (a.p.cabeza) { a.p.cabeza.rotation.y = Math.sin(a.t * .11) * .35 * Math.max(0, Math.sin(a.t * .05)); a.p.cabeza.rotation.x = Math.sin(a.t * .23) * .04; } }
      else if (e === 'corre') {   // correr: pasos más largos, brazos doblados y el cuerpo inclinado
        animarPersona(a.p, 'camina', a.t);
        const p = a.p, sn = Math.sin(a.t);
        p.piernaI.rotation.x = sn * 1.05; p.piernaD.rotation.x = -sn * 1.05; p.brazoI.rotation.x = -sn * 1.1; p.brazoD.rotation.x = sn * 1.1;
        p.cuerpo.position.y = Math.abs(Math.cos(a.t)) * .16; p.cuerpo.rotation.x = .18;
      }
      else animarPersona(a.p, e, a.t);
      if (e !== 'corre' && a.p.cuerpo.rotation.x) a.p.cuerpo.rotation.x = 0;
      if (e === 'camina' || e === 'lleva') { P.cuerpo.rotation.z = Math.sin(a.t) * .04; P.cuerpo.position.y += Math.abs(Math.sin(a.t)) * .05; }
      // Mezcla suave con la postura anterior (ya no cambia de golpe)
      const k = Math.min(1, dt * (e === 'corre' ? 18 : 13));
      partes.forEach((o, i) => { const [x, y, z] = antes[i]; o.rotation.set(x + (o.rotation.x - x) * k, y + (o.rotation.y - y) * k, z + (o.rotation.z - z) * k); });
      P.cuerpo.position.y = yAntes + (P.cuerpo.position.y - yAntes) * Math.min(1, k * 1.3);
    }
  }
  function accion(a, estado, seg = 1.6) { a.estado = estado; a.hasta = reloj + seg; }
  function caminar(a, x, z, fin, mirar) { a.destino = { x, z, fin }; a.mirar = mirar; }
  function burbuja(padre, txt, ms = 2200, y = 2.9) {
    const t = texCanvas(512, 128, (x) => { x.fillStyle = '#fff'; x.strokeStyle = '#22264a'; x.lineWidth = 6; redondo(x, 6, 6, 500, 100, 40); x.fill(); x.stroke(); x.fillStyle = '#22264a'; x.font = '800 46px Nunito, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 58); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(3, .75, 1); sp.position.y = y; padre.add(sp);
    setTimeout(() => padre.remove(sp), ms);
  }

  /* ---------- Juntos en tiempo real ---------- */
  const SALA = window.NUBE ? NUBE.SALA + '/n6' : null;
  let escenaAct = 'menu', escuchaPres = [];
  const otro = { perfil: PERFIL === 'lalito' ? 'brittani' : 'lalito', escena: null, ult: 0 };
  const enLinea = () => Date.now() - otro.ult < 7000;
  function presencia(extra = {}) { if (SALA) NUBE.publicar(SALA + '/presencia', Object.assign({ de: MI_ID, perfil: PERFIL, escena: escenaAct }, extra)); }
  if (SALA) NUBE.suscribir(SALA + '/presencia', (m) => {
    if (!m || m.de === MI_ID || m.perfil === PERFIL) return;
    const antes = enLinea(), antesEsc = otro.escena;
    otro.ult = Date.now(); otro.escena = m.escena;
    if (!antes || antesEsc !== m.escena) { pintarEnLinea(); if (!antes) { aviso(`💞 ${NOMBRES[otro.perfil]} está conectad${otro.perfil === 'lalito' ? 'o' : 'a'}`, 3000); sonar('campana'); presencia(); } }
    for (const f of escuchaPres) f(m);
  });
  setInterval(() => { presencia(); pintarEnLinea(); }, 2500);
  function pintarEnLinea() {
    const el = $('enLinea'); if (!el) return;
    const on = enLinea(), n = NOMBRES[otro.perfil];
    el.hidden = !on;
    if (on) el.textContent = otro.escena === escenaAct ? `👥 ${n} está aquí contigo` : `🟢 ${n} está en línea`;
  }
  function entrarEscena(id) { escenaAct = id; escuchaPres = []; presencia(); pintarEnLinea(); }
  function alPresencia(f) { escuchaPres.push(f); }

  // Estado compartido: cada cosa con su hora; siempre gana la más nueva (así no se pisan los dos)
  function compartido(nombre, alCambiar) {
    const clave = 'n6-' + nombre, tema = SALA ? SALA + '/' + nombre : null;
    let st; try { st = JSON.parse(localStorage.getItem(clave) || 'null'); } catch (e) { }
    st = st && st.items ? st : { items: {} };
    let tPub = null;
    const guardarLocal = () => { try { localStorage.setItem(clave, JSON.stringify(st)); } catch (e) { } };
    const publicar = () => { clearTimeout(tPub); tPub = setTimeout(() => { if (tema) NUBE.publicarRetenido(tema, st); }, 250); };
    function mezclar(r) {
      if (!r || !r.items) return;
      const cambios = []; let faltan = false;
      for (const [id, it] of Object.entries(r.items)) { const a = st.items[id]; if (!a || it.t > a.t) { st.items[id] = it; cambios.push(id); } }
      for (const [id, it] of Object.entries(st.items)) { const b = r.items[id]; if (!b || b.t < it.t) faltan = true; }
      if (cambios.length) { guardarLocal(); alCambiar(cambios, st); }
      if (faltan) publicar();
    }
    if (tema) NUBE.suscribir(tema, mezclar);
    return {
      get st() { return st; },
      poner(id, it) { it.t = Date.now(); it.por = PERFIL; st.items[id] = it; guardarLocal(); publicar(); alCambiar([id], st); },
      quitar(id) { if (!st.items[id]) return; st.items[id] = { borrado: true, t: Date.now() }; guardarLocal(); publicar(); alCambiar([id], st); },
      vivos() { return Object.entries(st.items).filter(([, it]) => !it.borrado); },
    };
  }
  function nuevoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  return { $, V3, PERFIL, NOMBRES, MI_ID, scene, camera, renderer, sol, hemi, amb, cam, ponerCamara, limpiar, marcado, particulas, nieve, sonar, aviso, crearAvatar, etiqueta, avatares, accion, caminar, burbuja, gorroNavidad, ajustarGorro, otro, enLinea, presencia, entrarEscena, alPresencia, compartido, nuevoId,
    tocarEn: tocar, set alTocar(f) { alTocar = f; }, get reloj() { return reloj; }, get arrastrando() { return !!arrastre || !!pellizco; }, animar(f) { animados.push(f); } };
})();
