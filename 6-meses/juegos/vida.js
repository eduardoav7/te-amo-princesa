/* Nuestra Navidad 3D · Nuestra vida: las 3 niñas, el gatito y el perrito */
'use strict';
const VIDA = (() => {
  const { $, V3 } = M;
  const H = 3600000, MIN = 60000;
  const KINDER_MIN = 3, TRABAJO_MIN = 2, SUELDO = 150;
  const MIEMBROS = [
    { id: 'n1', tipo: 'nina', nombre: 'Niña mayor', edad: 'kinder', casa: [-1.2, 1.2], cama: [2.2, -2.6], o: { ropa: '#ff6f91', peinado: 'coletas', mono: '#ffffff', esc: 1 } },
    { id: 'n2', tipo: 'nina', nombre: 'Niña de en medio', edad: 'kinder', casa: [0, 1.6], cama: [3.6, -2.6], o: { ropa: '#7fb2ec', peinado: 'chongo', mono: '#ff8fb8', esc: .88 } },
    { id: 'n3', tipo: 'bebe', nombre: 'Bebita', edad: 'bebe', casa: [1.2, 1.2], cama: [4.4, -.6], o: { ropa: '#ffe08a', peinado: 'bebe', panal: true, esc: .7 } },
    { id: 'gato', tipo: 'gato', nombre: 'Michi', casa: [-3, 2.2] },
    { id: 'perro', tipo: 'perro', nombre: 'Firulais', casa: [3, 2.4] },
  ];
  const NEC = {
    nina: [['hambre', '🍽️ Comida', 10], ['limpio', '🛁 Limpieza', 5], ['sueno', '😴 Sueño', 7], ['feliz', '🧸 Felicidad', 9]],
    bebe: [['hambre', '🍼 Comida', 14], ['panal', '🧷 Pañal', 16], ['limpio', '🛁 Limpieza', 6], ['sueno', '😴 Sueño', 9], ['feliz', '🧸 Felicidad', 10]],
    gato: [['hambre', '🐟 Comida', 8], ['feliz', '💞 Cariño', 8]],
    perro: [['hambre', '🦴 Comida', 9], ['feliz', '🎾 Paseo', 10]],
  };
  const ACCIONES = {
    nina: [['comer', '🍽️', 'Darle de comer', 10], ['banar', '🛁', 'Bañarla', 0], ['dormir', '😴', 'Dormirla', 0], ['jugar', '🧸', 'Jugar con ella', 0], ['kinder', '🎒', 'Llevar al kínder', 0], ['recoger', '🚗', 'Recoger del kínder', 0]],
    bebe: [['comer', '🍼', 'Darle su biberón', 8], ['panal', '🧷', 'Cambiar el pañal', 3], ['banar', '🛁', 'Bañarla', 0], ['dormir', '😴', 'Arrullarla', 0], ['jugar', '🧸', 'Jugar con ella', 0]],
    gato: [['comer', '🐟', 'Darle pescadito', 5], ['jugar', '💞', 'Acariciarlo', 0]],
    perro: [['comer', '🦴', 'Darle croquetas', 5], ['jugar', '🎾', 'Sacarlo a pasear', 0]],
  };
  const SUBE = { comer: { hambre: 100, feliz: 10 }, banar: { limpio: 100, feliz: 5 }, dormir: { sueno: 100 }, jugar: { feliz: 100 }, panal: { panal: 100, feliz: 10 } };
  const CARA = (v) => v > 70 ? '😊' : v > 40 ? '🙂' : v > 20 ? '😟' : '😭';

  function iniciar() {
    M.limpiar(); M.entrarEscena('vida'); M.ESCENA = null;
    const S = M.scene;
    S.background = new THREE.Color('#9fc4e8'); S.fog = new THREE.Fog('#9fc4e8', 34, 70);
    M.ponerCamara({ target: V3(0, 1.2, 0), yaw: .25, pitch: .62, dist: 17, min: 6, max: 38, pmax: 1.3 });
    M.nieve(500, 50, 16);
    $('tabs').hidden = true; $('pasos').hidden = true;

    /* ---------- El pueblito ---------- */
    const nieveSuelo = new THREE.Mesh(geo('plano', 90, 60), mat('#f3f7ff')); nieveSuelo.rotation.x = -Math.PI / 2; nieveSuelo.receiveShadow = true; S.add(nieveSuelo);
    const calle = new THREE.Mesh(geo('plano', 60, 3), mat('#6b6f80')); calle.rotation.x = -Math.PI / 2; calle.position.set(0, .01, 6.5); S.add(calle);
    for (let i = -14; i <= 14; i++) malla(geo('caja', .8, .02, .12), '#ffffff', i * 2, .02, 6.5, S, false);
    // Casa (de muñecas, abierta para ver adentro)
    const tex = texCanvas(128, 128, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#d7a77a' : '#c8956a'; x.fillRect(0, i * 16, 128, 16); } }, [5, 4]);
    const piso = new THREE.Mesh(geo('caja', 11, .2, 8), new THREE.MeshLambertMaterial({ map: tex })); piso.position.set(0, .1, -.5); piso.receiveShadow = true; S.add(piso);
    const mp = mat('#fbe3ea');
    malla(geo('caja', 11, 3.2, .2), mp, 0, 1.7, -4.4, S); malla(geo('caja', .2, 3.2, 8), mp, -5.4, 1.7, -.5, S);
    malla(geo('caja', .2, 3.2, 3.4), mat('#fff4e2'), .9, 1.7, -2.8, S); malla(geo('caja', .2, 3.2, 3.4), mat('#fff4e2'), -2.6, 1.7, -2.8, S);
    const letrero = new THREE.Mesh(geo('plano', 4.4, .8), new THREE.MeshBasicMaterial({ map: texTexto(['Casa de Brittybee y Lalito 💞'], { w: 1100, h: 200, tam: 54 }), transparent: true })); letrero.position.set(0, 3.7, -4.28); S.add(letrero);
    const g1 = MN.guirnalda(); g1.position.set(-1.5, 3.1, -4.28); S.add(g1); const g2 = MN.serieLuces(12, 3); g2.position.set(3.3, 3.2, -4.28); S.add(g2); M.animar(g2.userData.anim);
    const ar = MN.arbolGrande(); ar.g.scale.setScalar(.5); ar.g.position.set(-4.4, .2, .8); S.add(ar.g);
    const es = MN.estrella(.25); es.position.set(-4.4, 3.05, .8); S.add(es);
    for (const [c, x] of [['#e0263d', -3.8], ['#3f6fd8', -4.9]]) { const r = MN.regalo(c, mat('#ffd34d'), .4); r.position.set(x, .2, 1.6); S.add(r); }
    const tina = MN.tina(); tina.position.set(-4, .2, -3); S.add(tina);
    malla(geo('caja', 1.2, 1, .6), '#ffffff', -1.6, .7, -3.9, S);
    const cuna = MN.cuna(); cuna.position.set(4.4, .2, -.6); cuna.rotation.y = Math.PI / 2; S.add(cuna);
    for (const [x, c] of [[2.2, '#ffd1e6'], [3.6, '#d6e8ff']]) { const k = MN.camita(c); k.position.set(x, .2, -3); S.add(k); }
    const mesa = crearObjeto('mesa'); mesa.position.set(0, .2, -.4); S.add(mesa);
    const sofa = crearObjeto('sofa'); sofa.position.set(-1.8, .2, -3.4); S.add(sofa);
    const plato = MN.platillo('pozole'); plato.position.set(0, 1.1, -.4); plato.scale.setScalar(.6); plato.visible = false; S.add(plato);
    // Kínder y trabajo
    const kinder = MN.edificio('Kínder 🎒', '#fff1a8', '#ff8fb8'); kinder.position.set(-16, 0, 2.5); S.add(kinder);
    const oficina = MN.edificio('Trabajo 💼', '#d6e8ff', '#3f6fd8', 3.4, 3.6); oficina.position.set(16, 0, 2.5); S.add(oficina);
    for (const x of [-9, -22, 9, 22]) { const a = MN.arbolGrande(); a.g.scale.setScalar(.6); a.g.position.set(x, 0, -3); S.add(a.g); }
    for (const x of [-8, 8]) { const m = MN.munecoNieve(1.2); m.position.set(x, 0, 3.5); S.add(m); }
    const auto = MN.carro('#ff6fa6'); auto.position.set(4, 0, 6.5); S.add(auto);

    /* ---------- Personajes ---------- */
    const yo = M.crearAvatar(M.PERFIL), el = M.crearAvatar(M.otro.perfil);
    M.avatares.length = 0; M.avatares.push(yo, el);
    const lugarAdulto = { brittani: [-.8, -1.8], lalito: [.8, -1.8] };
    yo.raiz.position.set(...[lugarAdulto[M.PERFIL][0], 0, lugarAdulto[M.PERFIL][1]]); S.add(yo.raiz);
    el.raiz.position.set(lugarAdulto[M.otro.perfil][0], 0, lugarAdulto[M.otro.perfil][1]);
    for (const a of [yo, el]) a.raiz.position.y = .2;
    const fam = {};
    for (const m of MIEMBROS) {
      const raiz = new THREE.Group(); let p = null;
      if (m.tipo === 'nina' || m.tipo === 'bebe') { p = MN.nina(m.o); raiz.add(p.g); }
      else raiz.add(m.tipo === 'gato' ? MN.gato() : MN.perro());
      raiz.position.set(m.casa[0], .2, m.casa[1]);
      const lab = M.etiqueta(m.nombre, m.tipo !== 'perro'); lab.position.y = m.tipo === 'nina' || m.tipo === 'bebe' ? 1.95 * (m.o.esc || 1) : 1.15; lab.scale.multiplyScalar(.8); raiz.add(lab);
      raiz.userData.miembro = m.id; S.add(raiz);
      const a = { perfil: m.id, p, raiz, lab, estado: 'quieta', hasta: 0, t: Math.random() * 9, destino: null, vel: m.tipo === 'bebe' ? 1.2 : 2 };
      fam[m.id] = Object.assign(a, { m }); M.avatares.push(a);
    }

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
      const prev = st()[id] || {};
      datos.poner(id, Object.assign({}, prev, { v: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.round(x)])), tv: Date.now() }, extra));
    }
    const dinero = () => (st()._dinero && st()._dinero.v) ?? 300;
    function pagar(n) { if (dinero() < n) { M.aviso(`No alcanza el dinero 😅 Hay que ir a trabajar 💼 ($${dinero()})`); M.sonar('error'); return false; } datos.poner('_dinero', { v: dinero() - n }); return true; }
    function nombre(id) { const n = st()._nombres; return (n && n[id]) || fam[id].m.nombre; }
    function aplicar(id) {
      if (id === '_nombres') { for (const k of Object.keys(fam)) { const a = fam[k]; a.raiz.remove(a.lab); a.lab = M.etiqueta(nombre(k), a.m.tipo !== 'perro'); a.lab.position.y = a.p ? 1.95 * (a.m.o.esc || 1) : 1.15; a.lab.scale.multiplyScalar(.8); a.raiz.add(a.lab); } return; }
      const a = fam[id], it = st()[id] || {};
      const fuera = it.lugar === 'kinder';
      a.raiz.visible = !fuera;
    }
    for (const id of Object.keys(fam)) aplicar(id); aplicar('_nombres');

    /* ---------- Animaciones de cada acción ---------- */
    function hacer(quien, acc, actor, remoto) {
      const a = fam[quien], m = a.m, adulto = actor;
      const casa = () => M.caminar(a, m.casa[0], m.casa[1], () => { a.base = null; });
      const junto = (x, z, fin) => { if (adulto && adulto.raiz.parent) M.caminar(adulto, x + .9, z + .4, () => { M.accion(adulto, acc === 'jugar' ? 'baila' : 'recoge', 2.4); if (fin) fin(); }); else if (fin) fin(); };
      if (acc === 'comer') {
        if (a.p) { M.caminar(a, .6 * (m.id === 'n1' ? -1 : m.id === 'n2' ? 0 : 1), .5, () => { a.raiz.rotation.y = Math.PI; plato.visible = true; M.accion(a, 'come', 3); setTimeout(() => { plato.visible = false; casa(); }, 3000); }); junto(0, .8); }
        else { junto(a.raiz.position.x, a.raiz.position.z, () => { M.particulas(m.tipo === 'gato' ? '🐟' : '🦴', a.raiz.position.clone().setY(.8), 4, .4); }); }
        M.particulas('😋', a.raiz.position.clone().setY(1.6), 3, .45);
      } else if (acc === 'banar') {
        M.caminar(a, -4, -3, () => { a.raiz.position.y = .45; M.accion(a, 'brinca', 3); const iv = setInterval(() => M.particulas('🫧', V3(-4, 1, -3), 3, .35), 300); setTimeout(() => { clearInterval(iv); a.raiz.position.y = .2; casa(); M.particulas('✨', a.raiz.position.clone().setY(1.2), 8, .3); }, 3200); });
        junto(-4, -3);
      } else if (acc === 'dormir') {
        const [x, z] = m.cama; M.caminar(a, x, z, () => { a.raiz.position.y = m.id === 'n3' ? .75 : .65; a.raiz.rotation.set(-Math.PI / 2, 0, 0); a.raiz.position.z = z + .2; const iv = setInterval(() => M.particulas('💤', V3(x, 1.4, z), 1, .5), 600); setTimeout(() => { clearInterval(iv); a.raiz.rotation.set(0, 0, 0); a.raiz.position.y = .2; casa(); }, 4500); });
        junto(x, z);
      } else if (acc === 'jugar') {
        if (m.tipo === 'perro') { M.caminar(a, 6, 4.5, () => M.caminar(a, -6, 4.5, () => casa())); if (adulto && adulto.raiz.parent) M.caminar(adulto, 6.5, 4.8, () => M.caminar(adulto, -5.5, 4.8, () => M.caminar(adulto, ...lugarAdulto[adulto.perfil]))); }
        else { M.accion(a, a.p ? 'baila' : 'quieta', 3); junto(a.raiz.position.x, a.raiz.position.z); }
        M.particulas('💞', a.raiz.position.clone().setY(1.5), 8, .4);
      } else if (acc === 'panal') {
        M.caminar(a, 4.4, .6, () => { M.accion(a, 'brinca', 2); M.particulas('🧷', a.raiz.position.clone().setY(1), 4, .35); setTimeout(casa, 2200); }); junto(4.4, .6);
      }
      if (adulto && !['kinder', 'recoger'].includes(acc)) setTimeout(() => { if (adulto.raiz.parent && !adulto.destino && !adulto.oculto) M.caminar(adulto, ...lugarAdulto[adulto.perfil]); }, 6500);
    }
    // Viaje en carro al kínder
    let viaje = null;
    function manejar(destX, fin) { viaje = { x: destX, fin }; }
    M.animar((t, dt) => {
      if (!viaje) return; const dx = viaje.x - auto.position.x;
      if (Math.abs(dx) < .1) { const f = viaje.fin; viaje = null; if (f) f(); return; }
      auto.position.x += Math.sign(dx) * Math.min(Math.abs(dx), 7 * dt); auto.rotation.y = dx < 0 ? Math.PI : 0;
    });
    function alKinder(ninas, actor) {
      for (const id of ninas) M.caminar(fam[id], 4 + (id === 'n2' ? .8 : 0), 5.2, () => { fam[id].raiz.visible = false; });
      if (actor && actor.raiz.parent) M.caminar(actor, 3.2, 5.4, () => { actor.raiz.visible = false; });
      setTimeout(() => manejar(-13, () => {
        M.particulas('🎒', V3(-16, 2, 4), 6, .5);
        setTimeout(() => manejar(4, () => { if (actor) { actor.raiz.visible = true; M.caminar(actor, ...lugarAdulto[actor.perfil]); } }), 900);
      }), 1800);
    }
    function delKinder(ninas, actor) {
      if (actor && actor.raiz.parent) M.caminar(actor, 3.2, 5.4, () => { actor.raiz.visible = false; });
      setTimeout(() => manejar(-13, () => setTimeout(() => manejar(4, () => {
        if (actor) { actor.raiz.visible = true; M.caminar(actor, ...lugarAdulto[actor.perfil]); }
        for (const id of ninas) { const a = fam[id]; a.raiz.position.set(4, .2, 5.2); a.raiz.visible = true; M.caminar(a, ...a.m.casa); M.burbuja(a.raiz, '¡Aprendí mucho! 🎨', 2200, 2); }
      }), 900)), 1200);
    }
    // Ir a trabajar
    function aTrabajar(actor) { if (!actor || !actor.raiz.parent) return; M.caminar(actor, 4.5, 5.4, () => M.caminar(actor, 16, 5.4, () => M.caminar(actor, 16, 3.8, () => { actor.raiz.visible = false; actor.oculto = true; }))); }
    function deTrabajar(actor) { if (!actor || !actor.raiz.parent) return; actor.raiz.visible = true; actor.oculto = false; actor.raiz.position.set(16, .2, 3.8); M.particulas('💵', V3(16, 2.5, 4), 10, .5); M.caminar(actor, 16, 5.4, () => M.caminar(actor, 1, 5.4, () => M.caminar(actor, ...lugarAdulto[actor.perfil]))); }

    // Mostrar al otro cuando está aquí
    const verOtro = () => { const aqui = M.enLinea() && M.otro.escena === 'vida'; if (aqui && !el.raiz.parent) { S.add(el.raiz); el.raiz.visible = !trabajando(el.perfil); } if (!aqui && el.raiz.parent) S.remove(el.raiz); };
    M.animar(verOtro);
    M.alPresencia((m) => {
      verOtro();
      if (!m.vida) return; const { q, acc } = m.vida;
      if (acc === 'trabajar') aTrabajar(el); else if (acc === 'cobrar') deTrabajar(el);
      else if (acc === 'kinder') alKinder(q, el); else if (acc === 'recoger') delKinder(q, el);
      else if (fam[q]) hacer(q, acc, el, true);
    });

    /* ---------- Trabajo y kínder (tiempos) ---------- */
    const trabajando = (perfil) => { const w = st()['_trabajo_' + perfil]; return !!(w && !w.cobrado); };
    const ninasKinder = () => ['n1', 'n2'].filter(id => (st()[id] || {}).lugar === 'kinder');
    if (trabajando(M.PERFIL)) { yo.raiz.visible = false; yo.oculto = true; }
    M.animar(() => {
      const w = st()['_trabajo_' + M.PERFIL];
      if (w && !w.cobrado && Date.now() >= w.hasta) {
        datos.poner('_trabajo_' + M.PERFIL, Object.assign({}, w, { cobrado: true }));
        datos.poner('_dinero', { v: dinero() + SUELDO });
        deTrabajar(yo); M.presencia({ vida: { acc: 'cobrar' } }); M.sonar('listo');
        M.aviso(`💵 ¡Cobraste $${SUELDO}! Ya vas de regreso a casa 🏠`, 3000);
      }
    });

    /* ---------- Bandeja: la familia y lo que se puede hacer ---------- */
    let tPintar = 0;
    M.animar((t) => { if (t - tPintar > 1) { tPintar = t; pintar(); } });
    function pintar() {
      $('contador').textContent = `💵 $${dinero()}`;
      const b = $('bandeja');
      if (!sel) {
        $('pista').textContent = '¿A quién cuidamos? Toca a alguien de la familia 👇';
        const html = [];
        const w = st()['_trabajo_' + M.PERFIL];
        const rest = w && !w.cobrado ? Math.max(0, Math.ceil((w.hasta - Date.now()) / 1000)) : 0;
        html.push(`<button class="pieza" data-a="trabajar"><span class="e">${rest ? '⏳' : '💼'}</span><span class="n">${rest ? `Trabajando… ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : `Ir a trabajar (+$${SUELDO})`}</span></button>`);
        for (const m of MIEMBROS) {
          const it = st()[m.id] || {}, v = valores(m.id), peor = Math.min(...Object.values(v));
          const fuera = it.lugar === 'kinder';
          html.push(`<button class="pieza" data-m="${m.id}"><span class="e">${fuera ? '🎒' : m.tipo === 'gato' ? '🐈‍⬛' : m.tipo === 'perro' ? '🐶' : m.tipo === 'bebe' ? '👶' : '👧'}</span><span class="n">${nombre(m.id)} ${fuera ? '(kínder)' : CARA(peor)}</span></button>`);
        }
        html.push(`<button class="pieza" data-a="nombres"><span class="e">✏️</span><span class="n">Ponerles nombre</span></button>`);
        const nuevo = html.join(''); if (b.dataset.h !== nuevo) { b.innerHTML = nuevo; b.dataset.h = nuevo; }
        return;
      }
      const a = fam[sel], m = a.m, it = st()[sel] || {}, v = valores(sel), fuera = it.lugar === 'kinder';
      const kRest = fuera ? Math.max(0, Math.ceil((it.hasta - Date.now()) / 1000)) : 0;
      $('pista').innerHTML = `<b>${nombre(sel)}</b> · ` + NEC[m.tipo].map(([k, n]) => `${n.split(' ')[0]}<span class="barra"><i style="width:${v[k]}%;background:${v[k] > 50 ? '#3cb371' : v[k] > 25 ? '#ffb238' : '#e23d52'}"></i></span>`).join(' ');
      const html = ['<button class="pieza" data-a="volver"><span class="e">↩️</span><span class="n">Familia</span></button>'];
      for (const [k, e, n, costo] of ACCIONES[m.tipo]) {
        if (k === 'kinder' && fuera) continue;
        if (k === 'recoger' && !fuera) continue;
        if (fuera && k !== 'recoger') continue;
        let txt = n + (costo ? ` ($${costo})` : '');
        if (k === 'recoger' && kRest) txt = `En clases… ${Math.floor(kRest / 60)}:${String(kRest % 60).padStart(2, '0')}`;
        html.push(`<button class="pieza" data-k="${k}"><span class="e">${e}</span><span class="n">${txt}</span></button>`);
      }
      const nuevo = html.join(''); if (b.dataset.h !== nuevo) { b.innerHTML = nuevo; b.dataset.h = nuevo; }
    }
    $('bandeja').onclick = (e) => {
      const btn = e.target.closest('button'); if (!btn) return;
      M.sonar('pop');
      if (btn.dataset.m) { sel = btn.dataset.m; const p = fam[sel].raiz.position; M.cam.target.set(p.x, 1, p.z); pintar(); return; }
      if (btn.dataset.a === 'volver') { sel = null; M.cam.target.set(0, 1.2, 0); pintar(); return; }
      if (btn.dataset.a === 'nombres') { ponerNombres(); return; }
      if (btn.dataset.a === 'trabajar') {
        if (trabajando(M.PERFIL)) { M.aviso('Todavía estás trabajando 💼 Ya mero sales'); return; }
        datos.poner('_trabajo_' + M.PERFIL, { hasta: Date.now() + TRABAJO_MIN * MIN, cobrado: false });
        aTrabajar(yo); M.presencia({ vida: { acc: 'trabajar' } });
        M.aviso(`💼 ¡A trabajar! Regresas en ${TRABAJO_MIN} minutos con $${SUELDO}`, 3000); pintar(); return;
      }
      const k = btn.dataset.k; if (!k || !sel) return;
      const a = fam[sel], m = a.m, [, e2, , costo] = ACCIONES[m.tipo].find(x => x[0] === k);
      if (trabajando(M.PERFIL)) { M.aviso('Estás en el trabajo 💼 Espera a regresar a casa'); return; }
      if (k === 'kinder') {
        const van = ['n1', 'n2'].filter(id => (st()[id] || {}).lugar !== 'kinder');
        for (const id of van) datos.poner(id, Object.assign({}, st()[id] || { v: valores(id), tv: Date.now() }, { lugar: 'kinder', hasta: Date.now() + KINDER_MIN * MIN }));
        alKinder(van, yo); M.presencia({ vida: { q: van, acc: 'kinder' } });
        M.aviso(`🎒 Las niñas se van al kínder. Las recoges en ${KINDER_MIN} minutos`, 3000); sel = null; M.cam.target.set(0, 1.2, 0); pintar(); return;
      }
      if (k === 'recoger') {
        const it = st()[sel] || {}; if (Date.now() < it.hasta) { M.aviso('Todavía están en clases 📚'); return; }
        const van = ninasKinder();
        for (const id of van) cambiar(id, { feliz: 100 }, { lugar: 'casa' });
        delKinder(van, yo); M.presencia({ vida: { q: van, acc: 'recoger' } }); sel = null; M.cam.target.set(0, 1.2, 0); pintar(); return;
      }
      if (costo && !pagar(costo)) return;
      cambiar(sel, SUBE[k]); hacer(sel, k, yo); M.presencia({ vida: { q: sel, acc: k } }); M.sonar('listo');
      M.particulas(e2, a.raiz.position.clone().setY(1.6), 5, .45);
    };
    M.alTocar = (ray) => {
      const h = ray.intersectObjects(Object.values(fam).map(a => a.raiz), true)[0]; if (!h) return;
      const o = M.marcado(h.object, 'miembro'); if (!o) return; sel = o.userData.miembro; M.sonar('pop'); pintar();
    };
    function ponerNombres() {
      const n = Object.assign({}, st()._nombres || {});
      for (const m of MIEMBROS) { const x = prompt(`¿Cómo se llama ${m.tipo === 'gato' ? 'el gatito' : m.tipo === 'perro' ? 'el perrito' : 'la ' + m.nombre.toLowerCase()}?`, nombre(m.id)); if (x === null) break; if (x.trim()) n[m.id] = x.trim().slice(0, 16); }
      datos.poner('_nombres', n);
    }
    pintar();
    return { datos };
  }
  return { iniciar };
})();
