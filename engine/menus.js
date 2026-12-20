let thumbR = null, thumbScene, thumbCam, thumbGroup, thumbs = {};
function bottleThumb(id) {
  const key = id + save.skin + contentOf(id);
  if (thumbs[key]) return thumbs[key];
  if (!thumbR) {
    thumbR = new THREE.WebGLRenderer({ antialias:true, alpha:true, preserveDrawingBuffer:true }); thumbR.setSize(320, 180); thumbR.localClippingEnabled = true; thumbR.toneMapping = THREE.ACESFilmicToneMapping;
    thumbScene = new THREE.Scene(); thumbScene.environment = new THREE.PMREMGenerator(thumbR).fromScene(new RoomEnvironment(), .03).texture; thumbScene.environmentIntensity = 1.6;
    const l = new THREE.DirectionalLight(0xfff0dd, 3); l.position.set(1, 3, 2); thumbScene.add(l);
    thumbCam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 10); thumbCam.position.set(0, .34, 1.12); thumbCam.lookAt(0, 0, 0);
    thumbGroup = new THREE.Group(); thumbScene.add(thumbGroup);
  }
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), BOTTLES[id].r * .35);
  makeBottle(thumbGroup, id, contentOf(id), plane); thumbGroup.rotation.y = .25;
  thumbR.render(thumbScene, thumbCam);
  return (thumbs[key] = thumbR.domElement.toDataURL());
}
function houseThumb(id) {
  if (THUMBS[id]) return THUMBS[id];
  if (thumbs['h' + id]) return thumbs['h' + id];
  const L = LOOK[id], cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const c = cv.getContext('2d');
  c.fillStyle = L.wall; c.fillRect(0, 0, 320, 180);
  const tex = makeTex(HOUSES[id].tex).map.image;
  for (let i = 0; i < 6; i++) { const y = 40 + i * 24, w = 110 + i * 40, x = 160 - w / 2; c.drawImage(tex, 0, i * 60, 512, 110, x, y, w, 16); c.fillStyle = L.riser; c.fillRect(x, y + 16, w, 8); c.fillStyle = L.trim; c.fillRect(x, y + 14, w, 3); }
  c.strokeStyle = L.trim; c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(160 + s * 50, 10); c.lineTo(160 + s * 165, 135); c.stroke(); }
  return (thumbs['h' + id] = cv.toDataURL());
}
const sheetHistory = [];
let currentSheet = null;
const closeSheet = () => { $('modal').classList.add('hide'); sheetHistory.length = 0; currentSheet = null; };
function backSheet() { const previous = sheetHistory.pop(); if (previous) openSheet(previous, true); else closeSheet(); }
let tab = 'houses';
function buy(price, list, id, name) {
  if (save.coins < price) { toast(`Te faltan ${price - save.coins} monedas`, '#ffc966'); return false; }
  save.coins -= price; list.push(id); persist(); audio.chime([523, 659, 784, 1047, 1319], .07); confetti(); toast(`¡${name} desbloqueado!`, '#8fe3b8'); return true;
}
function openSheet(kind, goingBack = false) {
  if (state === 'roll' || state === 'push') return;
  if (!goingBack && currentSheet && currentSheet !== kind && !$('modal').classList.contains('hide')) sheetHistory.push(currentSheet);
  currentSheet = kind;
  const sh = $('sheet'); sh.innerHTML = '';
  const el = (tag, cls, html, parent = sh) => { const e = document.createElement(tag); e.className = cls || ''; e.innerHTML = html || ''; parent.appendChild(e); return e; };
  endContentPreview();
  const head = (t) => { { const bk = el('button', 'backbtn', '‹ Volver'); bk.onclick = backSheet; } const h = el('h2', '', `<span>${t}</span>`); const r = el('span', 'hr', `<span class="chip">● ${save.coins}</span>`, h); const x = el('button', '', '✕', r); x.onclick = closeSheet; };
  const grid = () => el('div', 'grid');
  const card = (g, title, text, on, fn, dis, img, locked) => { const b = el('button', 'card' + (on ? ' on' : '') + (locked ? ' locked' : ''), `${img ? `<img src="${img}" alt="">` : ''}<b>${title}</b><small>${text}</small>`, g); b.disabled = !!dis; b.onclick = fn; return b; };
  if (kind === 'extreme') {
    head(`Niveles extremos · ${Object.keys(save.xt2).length}/${XT_LEVELS.length}`);
    XT_TIERS.forEach(([name, desc], t) => {
      el('h3', '', `${name} <span class="small">${desc}</span>`);
      const g = grid();
      XT_LEVELS.forEach((L, i) => { if (L.tier !== t) return; const open = xtOpen(i), hex = (c) => '#' + c.toString(16).padStart(6, '0');
        const b = card(g, `${L.id}. ${L.name}`, save.xt2[L.name] ? '✓ Superado' : open ? [L.rain && 'Lluvia', L.snow && 'Nieve', (L.wind || L.gust) && 'Viento', L.open && 'Sin baranda'].filter(Boolean).join(' · ') || 'Jugar' : 'Pasá el anterior', mode === 'extreme' && xtI === i, () => { closeSheet(); xtLoad(i); }, !open);
        b.style.borderTop = `6px solid ${hex(L.look[0])}`; b.style.boxShadow = `inset 0 3px 0 ${hex(L.look[1])}`; });
    });
    sh.classList.remove('hide'); document.body.classList.add('sheet');
  }
  if (kind === 'story-relics') {
    const owned = Array.isArray(save.storyRelics) ? save.storyRelics : [];
    head('Recuerdos de la última botella');
    el('div','small', 'Completá un descenso de cada capítulo con al menos 90% de integridad. · '+owned.length+'/5');
    const g = grid();
    ['Corcho de medianoche','Etiqueta de la mudanza','Sello de la abuela','Recuerdo del brindis','Corcho dorado'].forEach((name,i)=>{
      card(g,(owned.includes(i)?'✦ ':'🔒 ')+name,storyChapter(Math.ceil(i*LEVELS.length/5))[0],owned.includes(i),()=>{},true);
    });
  }
  if (kind === 'home') {
    head('Pulso Fino');
    const curves = el('button', 'card', '<b>Circuito de curvas</b><small>10 recorridos · Botellas, retos y videos</small>');
    curves.style.cssText = 'width:100%;margin:8px 0';
    curves.onclick = () => location.assign('./curvas.html');
    const lv = Math.floor(Math.sqrt(save.xp / 250)) + 1, lo = 250 * (lv - 1) ** 2, hi = 250 * lv ** 2;
    el('div', 'small', `Nivel ${lv} · ${rankNames[Math.min(rankNames.length - 1, Math.floor((lv - 1) / 2))]}<div class="mini"><i style="width:${(save.xp - lo) / (hi - lo) * 100}%"></i></div>`);
    const first = el('button', 'card', `<b>Colección</b><small>Lugares, botellas y estilos · ${save.ownH.length}/${HOUSE_IDS.length} lugares</small>`);
    first.style.cssText = 'width:100%;margin:10px 0 8px'; first.onclick = () => openSheet('shop');
    const memories = el('button','card','<b>✦ Recuerdos de la campaña</b><small>'+ (Array.isArray(save.storyRelics)?save.storyRelics.length:0) +'/5 encontrados</small>'); memories.style.cssText='width:100%;margin-bottom:8px'; memories.onclick=()=>openSheet('story-relics');
    const c = CONTENTS[contentOf(cur.bottle)], quick = el('div', 'quick');
    const bc = el('button', '', `<i class="sw" style="background:${c.color === null ? 'transparent' : '#' + c.color.toString(16).padStart(6, '0')}"></i>Contenido: ${c.name}`, quick);
    bc.disabled = mode === 'daily'; bc.onclick = () => openSheet('content');
    el('button', '', SND[snd], quick).onclick = () => { toggleSound(); openSheet('home'); };
    const g = grid(); g.classList.add('big');
    card(g, '🏆 Niveles', `${LEVEL_CAP} niveles · ${totalStars()}/${LEVEL_CAP * 3} ★ · desbloqueado ${Math.min(save.unlocked, LEVEL_CAP)}/${LEVEL_CAP}`, mode === 'level', () => openSheet('levels'));
    card(g, '💀 Niveles extremos', `40 niveles, de fácil a extremo<br>${Object.keys(save.xt2).length}/${XT_LEVELS.length} superados`, mode === 'extreme', () => openSheet('extreme'));
    card(g, '🌿 Zen', 'Practicá a tu ritmo · sin daño por impactos ni presión por puntos', mode === 'zen', () => { closeSheet(); startMode('zen'); });
    card(g, '🏠 Libre', `Ganá monedas con tus casas y botellas<br>${save.ownH.length}/${HOUSE_IDS.length} casas · ${save.ownB.length}/${Object.keys(BOTTLES).length} botellas`, mode === 'free', () => { closeSheet(); startMode('free'); });
    card(g, '🔥 Racha', `3 vidas, monedas extra. Récord ${save.bestRun}`, mode === 'run', () => { closeSheet(); startMode('run'); });
    card(g, '♾️ Modo infinito', `Obstáculos aleatorios, dificultad creciente y récord: ${save.bestInf} pts`, mode === 'infinite', () => { closeSheet(); startMode('infinite'); });
    card(g, '🌍 Gira Mundial', `Conquistá los ${TOUR.length} lugares<br>🛂 ${save.stamps.length}/${TOUR.length} sellos`, mode === 'tour', () => { closeSheet(); startMode('tour'); });
    card(g, '⚔️ Duelo', `2 jugadores, mismo aparato<br>${DUEL_N} tiros cada uno`, mode === 'duel', () => { closeSheet(); startMode('duel'); });
    card(g, '🏃 Relevos', `Si se queda en la escalera, sigue otra botella desde ahí<br>3 botellas`, mode === 'relay', () => { closeSheet(); startMode('relay'); });
    const d = save.daily[today()];
    card(g, '📅 Desafío del día', d ? `${5 - d.used} tiros · mejor ${d.best}` : '5 tiros, una sola combinación', mode === 'daily', () => { closeSheet(); startMode('daily'); }, d && d.used >= 5);
    card(g, '⭐ Logros', `${save.ach.length}/${Object.keys(ACH).length}`, false, () => openSheet('ach'));
    el('h3', '', `Misiones <span class="small">(Libre, Racha y Desafío)</span>`);
    el('div', 'missions', save.missions.map((m) => `<div class="m"><span>${MISSIONS[m.id].t.replace('{n} veces', m.n === 1 ? '1 vez' : m.n + ' veces').replace('{n}', m.n)}</span><b>+${m.pay}</b><div class="mini"><i style="width:${Math.min(100, m.v / m.n * 100)}%"></i></div></div>`).join(''));
    el('div', 'chestline', `🎁 Caja de premio ${'●'.repeat(save.chest)}${'○'.repeat(Math.max(0, 5 - save.chest))}`);
  } else if (kind === 'levels') {
    var curG; head(`Niveles · ${totalStars()}/${LEVEL_CAP * 3} ★`); el('p', 'small', 'En cada nivel: ★ llegar abajo · ★ juntar las 3 monedas · ★ frenar en la diana'); const g = grid();
    sh.removeChild(g); const WN = ["Primeros pasos", "Calentando", "Pulso firme", "Sin red", "Vértigo", "Cuerda floja", "Maestría", "Leyenda"];
    LEVELS.forEach((L, i) => { const st = save.stars[L.id] || [0, 0, 0], open = L.id <= save.unlocked, boss = L.id % 9 === 0;
      if (i % 9 === 0) { const w = i / 9, got = LEVELS.slice(w * 9, w * 9 + 9).reduce((n, q) => n + (save.stars[q.id] || []).filter(Boolean).length, 0), wh = document.createElement('div');
        wh.className = 'worldh' + (w * 9 + 1 > save.unlocked ? ' lock' : ''); wh.innerHTML = `<span>Mundo ${w + 1} · ${WN[w]}</span><small>${got}/27 ★ · jefe: nivel ${w * 9 + 9}</small>`; sh.appendChild(wh); curG = grid(); sh.appendChild(curG); }
      card(curG, `${boss ? '👑 ' : ''}${L.id}. ${L.name}`, open ? `${st.map((s) => s ? '★' : '☆').join('')} ${save.best[L.id] || ''}<br>${boss ? 'JEFE DEL MUNDO' : (L.tier || 'Campaña') + ' · ' + (L.challenge || 'Precisión')}<br>${(opening[i]?.place||HOUSES[L.house].name)} · ${BOTTLES[L.bottle].name}` : `🔒 ${(opening[i]?.place||HOUSES[L.house].name)}<br>👁 Ver el lugar`, mode === 'level' && i === levelIdx, () => { if (!open) return openPreview(L.house, 'levels',i); closeSheet(); loadLevel(i); }, false, open ? null : houseThumb(L.house), !open); });
  } else if (kind === 'content') {
    head('Contenido de la botella'); el('p', 'small', GLASS[cur.bottle].metal ? 'El termo es opaco: no se ve, pero cambia cómo rueda.' : 'Cambia cómo rueda, rebota y se rompe.'); const g = grid();
    el('p', 'small', 'Se desbloquea uno cada vez que pasás un nivel o un lugar nuevo, o con monedas.');
    if (mode === 'level' || mode === 'extreme') el('p', 'small', 'En los niveles y los extremos se usa siempre el líquido original: así todos se pueden ganar. Este contenido vale en Libre y en los otros modos.');
    sh.appendChild(g);
    Object.entries(CONTENTS).forEach(([id, c]) => card(g, `<i class="sw" style="background:${c.color === null ? 'transparent' : '#' + c.color.toString(16).padStart(6, '0')}"></i>${c.name}`, ownsContent(id) ? c.info : `Bloqueado · ${CONTENT_PRICE[id]} monedas · Ver`, contentOf(cur.bottle) === id, () => {
      if (!ownsContent(id)) return startContentPreview(id);
      save.content[cur.bottle] = id; persist(); closeSheet(); lastShot = null; ghost.count = 0; reset();
    }));
  } else if (kind === 'shop') {
    head('Colección'); const top = el('div', 'quick');
    el('button', '', 'Niveles', top).onclick = () => openSheet('levels');
    el('button', '', 'Modos y más', top).onclick = () => openSheet('home');
    const tabs = el('div', 'row tabs');
    [['houses', 'Casas'], ['bottles', 'Botellas'], ['styles', 'Estilos']].forEach(([k, n]) => { const b = el('button', tab === k ? 'on' : '', n, tabs); b.onclick = () => { tab = k; openSheet('shop'); }; });
    el('p', 'small', 'Cada nivel o lugar que pasás por primera vez te desbloquea otro. También podés comprarlos con monedas.'); const g = grid();
    if (tab === 'houses') HOUSE_IDS.map((id) => HOUSES[id]).sort((a, b) => save.ownH.includes(b.id) - save.ownH.includes(a.id) || HOUSE_PRICE[a.id] - HOUSE_PRICE[b.id]).forEach((h) => { const own = save.ownH.includes(h.id);
      card(g, h.name, own ? 'Jugar en Libre' : `🔒 ${HOUSE_PRICE[h.id]} monedas · 👁 Ver`, mode === 'free' && cur.house === h.id, () => {
        if (!own) { openPreview(h.id, 'shop'); return; }
        closeSheet(); mode = 'free'; dailyContent = null; setup(h.id, save.ownB.includes(cur.bottle) ? cur.bottle : 'kids');
      }, false, houseThumb(h.id), !own); });
    else if (tab === 'bottles') Object.values(BOTTLES).forEach((b) => { const own = save.ownB.includes(b.id);
      card(g, b.name, `${b.brk > 8 ? 'Resistente' : b.brk > 6.5 ? 'Delicada' : 'Muy frágil'} · ${own ? 'Jugar' : `🔒 ${BOTTLE_PRICE[b.id]}`}`, mode === 'free' && cur.bottle === b.id, () => {
        if (!own) { if (buy(BOTTLE_PRICE[b.id], save.ownB, b.id, b.name)) { hud(); openSheet('shop'); } return; }
        closeSheet(); mode = 'free'; dailyContent = null; setup(save.ownH.includes(cur.house) ? cur.house : 'rio', b.id);
      }, false, bottleThumb(b.id), !own); });
    else SKINS.forEach((s) => { const own = save.owned.includes(s.id), on = s.trail ? save.trail === s.id : save.skin === s.id;
      card(g, s.name, `${s.desc}<br>${on ? 'En uso' : own ? 'Usar' : s.milestone ? 'Completá el nivel 5' : '🔒 ' + s.cost}`, on, () => {
        if (!own && s.milestone) { toast('Ganalo al completar Tokio de noche'); return; }
        if (!own && !buy(s.cost, save.owned, s.id, s.name)) return;
        if (s.trail) save.trail = on ? null : s.id; else save.skin = s.id;
        persist(); hud(); if (state === 'aim') buildBottle(cur.bottle); openSheet('shop');
      }, false, null, !own); });
  } else {
    head(`Logros · ${save.ach.length}/${Object.keys(ACH).length}`); const g = grid();
    Object.entries(ACH).forEach(([k, [t, d]]) => card(g, (save.ach.includes(k) ? '★ ' : '') + t, d, save.ach.includes(k), null));
    el('p', 'small', `Bajadas: ${save.wins} · Botellas rotas: ${save.breaks}`);
  }
  $('modal').classList.remove('hide');
}
document.querySelectorAll('[data-open]').forEach((b) => b.onclick = () => { audio.init(); audio.music(); if (b.dataset.open === 'home') { tab = 'houses'; openSheet('shop'); } else openSheet(b.dataset.open); });
$('modal').onclick = (e) => { if (e.target === $('modal')) closeSheet(); };
const SND = ['🔊 Sonido y música', '🔉 Solo efectos', '🔇 Silencio'];
let snd = [0,1,2].includes(save.snd) ? save.snd : 0;
function applySound() { audio.on = snd < 2; audio.songOn = snd === 0; if (audio.ambG) audio.ambG.gain.value = snd === 0 ? 1 : 0; }
applySound();
function toggleSound() { audio.init(); audio.music(); snd = (snd + 1) % 3; save.snd = snd; persist(); applySound(); }
$('rretry').onclick = retry; $('rnext').onclick = next;
$('victory-levels').onclick = (event) => { event.stopPropagation(); $('result').classList.add('hide'); openSheet(mode === 'extreme' ? 'extreme' : mode === 'level' ? 'levels' : 'home'); };
$('result').addEventListener('click', (event) => {
  const panel = $('result'), button = $('rnext');
  if (!panel.classList.contains('campaign-victory') || panel.classList.contains('hide') || button.classList.contains('hide') || event.target.closest('button, a, input, select, textarea')) return;
  event.preventDefault(); event.stopPropagation(); next();
});
$('rreplay').onclick = () => { if (frames.length) startReplay(); };

/* ---------- ajuste fino, cámaras y video ---------- */
document.querySelectorAll('[data-tune]').forEach((b) => b.onclick = () => {
  if (state !== 'end' || !lastShot || replayT >= 0) return;
  const p = clamp(lastShot.p + +b.dataset.tune, 2, 100), a = lastShot.a;
  b.blur(); reset();
  if (state !== 'aim') return;
  power = p / 100; angle = a * Math.PI / 180; shoot();
});
const CAMS = ['Clásica'];
let camMode = 0; save.cam = 0;
function cycleCam() { camMode = 0; }
$('camBtn').textContent = '🎥 ' + CAMS[camMode];
$('camBtn').onclick = (e) => { e.currentTarget.blur(); cycleCam(); };
let recorder = null;
function startReplay() { replayT = 0; $('result').classList.add('hide'); clearFx(); buildBottle(cur.bottle); bottle.visible = true; }
$('rsave').onclick = () => {
  if (!frames.length || recorder || replayT >= 0) return;
  const cv = renderer.domElement;
  if (!window.MediaRecorder || !cv.captureStream) { toast('Tu navegador no permite grabar video'); return; }
  const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const chunks = [], stream = cv.captureStream(30);
  recorder = new MediaRecorder(stream, { mimeType:type, videoBitsPerSecond:6e6 });
  recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = () => {
    stream.getTracks().forEach((t) => t.stop()); recorder = null;
    const url = URL.createObjectURL(new Blob(chunks, { type })), a = document.createElement('a');
    a.href = url; a.download = 'pulso-fino.' + (type.includes('mp4') ? 'mp4' : 'webm'); a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000); toast('Video guardado', '#8fe3b8');
  };
  recorder.start(); startReplay();
};

/* ---------- vista previa de lugares bloqueados ---------- */
let pv = null;
function showPreview(id) {
  pv.id = id; pv.t = 0; pv.dir = 1; pv.hold = 0;
  buildHouse(id);
  const h = HOUSES[id], own = save.ownH.includes(id), price = HOUSE_PRICE[id];
  $('pvname').textContent = opening[openingIndex]?.place||h.name;
  $('pvinfo').textContent = `${h.friction < .5 ? 'Piso resbaloso' : h.friction > .75 ? 'Piso que frena mucho' : 'Agarre medio'} · ${h.restitution < .17 ? 'rebota poco' : h.restitution > .26 ? 'rebota bastante' : 'rebote medio'} · ` + (own ? 'ya es tuya' : `tenés ${save.coins} de ${price} monedas`);
  $('pvbuy').textContent = own ? 'Jugar en Libre' : `🔓 Desbloquear · ${price}`;
}
function openPreview(id, from, stage=-1) {
  if (pv || state === 'roll' || state === 'push' || replayT >= 0 || recorder) return;
  pv = { from, stage, state, house:cur.house, drag:null };
  state = 'preview'; closeSheet();
  document.body.classList.add('previewing'); $('pv').classList.remove('hide');
  showPreview(id);
}
function exitPreview(reopen = true) {
  if (!pv) return;
  const { from } = pv; state = pv.state; buildHouse(pv.house); pv.hidden.forEach(([o, v]) => o.visible = v); pv = null;
  document.body.classList.remove('previewing'); $('pv').classList.add('hide');
  if (reopen) openSheet(from);
}
function previewFrame(dt) {
  if (!pv.hidden) pv.hidden = [bottle, ...coins, target, ghost, preview, trail, hand, ...balloons.map((b) => b.g || b.obj || b.mesh || b), ...activeObstacles.map((o) => o.obj)].filter((o) => o && o.isObject3D).map((o) => [o, o.visible]);
  pv.hidden.forEach(([o]) => o.visible = false);
  if (pv.hold > 0) pv.hold -= dt;
  else if (!pv.drag) { pv.t += pv.dir * dt / 9; if (pv.t >= 1 || pv.t <= 0) { pv.t = clamp(pv.t, 0, 1); pv.dir *= -1; pv.hold = .8; } }
  const e = pv.t * pv.t * (3 - 2 * pv.t), z = lerp(-2.9, BOTTOM_Z + .9, e);
  const slopeY = (v) => -clamp(v / STEP_D, 0, NUM_STEPS) * STEP_H;
  camera.fov = camera.aspect < .8 ? 70 : 55;
  camera.position.set(Math.sin(pv.t * Math.PI * 2) * .45, slopeY(z) + 2.35, z);
  camera.lookAt(0, slopeY(z + 4) + .75, z + 4.2); camera.updateProjectionMatrix();
}
$('pvexit').onclick = () => exitPreview();
const pvStep = (d) => { const ids = HOUSE_IDS; showPreview(ids[(ids.indexOf(pv.id) + d + ids.length) % ids.length]); };
$('pvprev').onclick = () => pvStep(-1); $('pvnext').onclick = () => pvStep(1);
$('pvbuy').onclick = () => {
  const id = pv.id;
  if (save.ownH.includes(id)) { exitPreview(false); mode = 'free'; dailyContent = null; setup(id, save.ownB.includes(cur.bottle) ? cur.bottle : 'kids'); return; }
  if (buy(HOUSE_PRICE[id], save.ownH, id, HOUSES[id].name)) { hud(); showPreview(id); }
};
$('gl').addEventListener('pointerdown', (e) => { if (pv) { pv.drag = { x:e.clientX, y:e.clientY, t:pv.t }; $('gl').setPointerCapture(e.pointerId); } });
$('gl').addEventListener('pointermove', (e) => { if (pv?.drag) pv.t = clamp(pv.drag.t + ((e.clientX - pv.drag.x) - (e.clientY - pv.drag.y)) / 500, 0, 1); });
for (const ev of ['pointerup', 'pointercancel']) $('gl').addEventListener(ev, () => { if (pv) pv.drag = null; });

/* ---------- fuegos artificiales, entrada de cine, x3 y foto ---------- */
let intro = null, ff = false, rockets = [];
function introFrame(dt) {
  if (!intro) return;
  if (state !== 'aim' || drag || power > 0) { intro = null; return; }
  if(openingIndex>=0){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){intro=null;return}
    if(!$('goal')){
      intro.start??=performance.now();
      intro.t=(performance.now()-intro.start)/(openingIndex?1800:2800);
    }
    const u=clamp((intro.t-.2)/.8,0,1),f=u*u*(3-2*u);
    camera.position.set(-1.52*(1-f),lerp(1.25,camPos.y,f)+Math.sin(u*Math.PI)*.56,lerp(1.55,camPos.z,f));
    camera.lookAt(0,lerp(-1.78,camLook.y,f),lerp(11.9,camLook.z,f));
    if(intro.t>=1)intro=null;
    return;
  }
  intro.t += dt / 2.8;
  if (intro.t >= 1) { intro = null; return; }
  const e = 1 - Math.pow(1 - intro.t, 3), k = 1 - e;
  camera.position.set(camPos.x + Math.sin(k * 2.2) * 4.5 * k, camPos.y + 3.2 * k, lerp(camPos.z, BOTTOM_Z * .75, k));
  camera.lookAt(camLook.x, lerp(camLook.y, -4.5, k), lerp(camLook.z, END_Z + 8, k));
}
function fireworks(n) {
  const cols = [0xffc966, 0xff5d8f, 0x5de0ff, 0x8fe3b8, 0xb48cff];
  for (let r = 0; r < n; r++) {
    const N = 140, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(rand(1.6, 3.4)); vel.set([v.x, v.y, v.z], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color:cols[r % 5], size:.11, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, fog:false }));
    p.position.set(S.p[0] + rand(-2.4, 2.4), S.p[1] + rand(1.2, 3), S.p[2] + rand(-2.5, 1.5));
    p.frustumCulled = false; p.visible = false; p.userData.noAO = true; scene.add(p);
    rockets.push({ p, vel, t:-r * .32 });
  }
}
function updateFireworks(dt) {
  rockets = rockets.filter((f) => {
    f.t += dt;
    if (f.t < 0) return true;
    if (f.t > 1.9 || state === 'aim') { scene.remove(f.p); f.p.geometry.dispose(); f.p.material.dispose(); return false; }
    f.p.visible = true;
    const a = f.p.geometry.attributes.position, d = (1 - Math.exp(-2.4 * f.t)) / 2.4;
    for (let i = 0; i < a.count; i++) a.setXYZ(i, f.vel[i * 3] * d, f.vel[i * 3 + 1] * d - .7 * f.t * f.t, f.vel[i * 3 + 2] * d);
    a.needsUpdate = true; f.p.material.opacity = Math.min(1, (1.9 - f.t) * 1.2);
    return true;
  });
}
let braking = false;
$('gl').addEventListener('pointerdown', () => { intro = null; if (state === 'roll') { braking = true; if (brakeLeft > 0) navigator.vibrate?.(15); } });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { braking = false; });
addEventListener('keydown', (e) => { if (state === 'roll' && ['s', 'arrowdown'].includes(e.key.toLowerCase())) braking = true; });
addEventListener('keyup', (e) => { if (['s', 'arrowdown'].includes(e.key.toLowerCase())) braking = false; });
function brakeStep() {
  if (!braking || doom || brakeLeft <= 0) return;
  brakeLeft = Math.max(0, brakeLeft - DT);
  fx3.helped = true;
  const k = Math.exp(-2.6 * DT);
  S.v[0] *= k; S.v[2] *= k; S.w = S.w.map((q) => q * k);
}
$('photoBtn').onclick = (e) => {
  e.currentTarget.blur();
  if (pv || recorder) return;
  try { if (FULL_EFFECTS) composer.render(); else renderer.render(scene, camera); } catch (err) { console.error('Error de renderizado', err); window.__bootFail?.('Error al dibujar la escena', err?.message || err); return; }
  renderer.domElement.toBlob(async (blob) => {
    if (!blob) { toast('No se pudo sacar la foto'); return; }
    const file = new File([blob], `pulso-fino-${cur.house}.png`, { type:'image/png' });
    if (mobile && navigator.canShare?.({ files:[file] })) {
      try { await navigator.share({ files:[file] }); return; } catch (err) { if (err.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    toast('📷 Foto guardada', '#8fe3b8');
  }, 'image/png');
};

/* ---------- enganche: tensión, control fino, eventos, desafíos, entorno ---------- */
let doom = null, mod = null, fx2 = null, lostAt = 0, zone = null, zoneKey = '';
const puff = { n:2, cd:0, slosh:0, dir:0, t:9, glug:0 };
const MODS = {
  wind:   { label:'🌬️ Viento cruzado' },
  wax:    { label:'✨ Escalones encerados' },
  heavy:  { label:'🏋️ Botella más pesada' },
  double: { label:'💰 Doble de monedas' },
  gust:   { label:'🌪️ Ráfagas' },
  moon:   { label:'🌙 Gravedad lunar a mitad de escalera' },
  fragile:{ label:'💠 Cristal frágil, monedas x3' }
};
const SLOSHY = { water:1, fizz:1.15, milk:.8, honey:.3, sand:0, empty:0, oil:.65 };
const CHALS = [
  { id:'rail',   txt:'Bajá sin tocar la baranda',        ok:(f) => !f.wall },
  { id:'bounce', txt:'Hacé 3 rebotes seguidos',          ok:(f) => f.bestBounce >= 3 },
  { id:'safe',   txt:'Llegá con más de 80% de integridad', ok:() => integrity > 80 }
];
const juice = new THREE.Group(); scene.add(juice);
const lane = new THREE.Group(); juice.add(lane);
const LANE = { x:1.08, w:.78, from:4, to:9, side:1 };
const laneMat = new THREE.MeshBasicMaterial({ color:0x7fe3ff, transparent:true, opacity:.3, depthWrite:false });
for (let k = LANE.from; k < LANE.to; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(LANE.w, .008, STEP_D - .06), laneMat); m.position.set(LANE.x, -(k + 1) * STEP_H + .006, k * STEP_D + STEP_D / 2); m.userData.noAO = true; lane.add(m); }
const gemMat = std(0x45f0ff, .12, .6, { emissive:0x13b9d6, emissiveIntensity:1.3, flatShading:true });
const gems = [5, 6, 8].map((k) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.14), gemMat); m.position.set(LANE.x, -(k + 1) * STEP_H + .3, k * STEP_D + STEP_D / 2); lane.add(m); return m; });
const inLane = () => { const x = S.p[0] * LANE.side; return x > LANE.x - LANE.w / 2 && x < LANE.x + LANE.w / 2 && S.p[2] > LANE.from * STEP_D && S.p[2] < LANE.to * STEP_D; };
// objetos que se caen si les pasás cerca
const props = [[1, -1.42], [3, 1.42], [5, -1.42], [7, -1.42], [9, 1.42], [10, -1.42], [2, 1.42], [8, 1.42]].map(([k, x], i) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.075, .085, .3, 14), std([0xff5d5d, 0xffc933, 0x4fd18b, 0x4f8dff][i % 4], .35, .3));
  body.position.y = .15; body.castShadow = true; g.add(body);
  g.userData = { home:[x, -(k + 1) * STEP_H, k * STEP_D + STEP_D * .55], v:null };
  juice.add(g); return g;
});
function standProps() { props.forEach((g) => { g.position.set(...g.userData.home); g.rotation.set(0, 0, 0); g.userData.v = null; }); }
// manchas que quedan durante la partida
const stains = new THREE.Group(); juice.add(stains);
let stainHouse = null;
// línea de récord personal
if (!save.far || typeof save.far !== 'object') save.far = {};
if (!save.chal || typeof save.chal !== 'object') save.chal = {};
if (!save.bestStreak) save.bestStreak = save.streak || 0;
const record = new THREE.Group(); juice.add(record);
{ const bar = new THREE.Mesh(new THREE.BoxGeometry(STAIR_W, .012, .045), new THREE.MeshBasicMaterial({ color:0xff3df0, transparent:true, opacity:.85 })); record.add(bar);
  const tex = canvasTex(512, 128, (c) => { c.clearRect(0, 0, 512, 128); c.fillStyle = 'rgba(30,5,30,.75)'; c.beginPath(); c.roundRect(4, 14, 504, 100, 50); c.fill(); c.fillStyle = '#ff8af6'; c.font = '900 58px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TU RÉCORD', 256, 66); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:tex, depthWrite:false })); sp.scale.set(.68, .17, 1); sp.position.set(-1.22, .32, 0); record.add(sp); }
function placeRecord() {
  const z = save.far[cur.house];
  record.visible = !!z && z > .2;
  if (record.visible) record.position.set(0, surfaceY(Math.min(z, END_Z - .2)) + .014, Math.min(z, END_Z - .2));
}
function chalFor() {
  if (['duel', 'relay', 'extreme'].includes(mode)) return null;
  return CHALS[(mode === 'level' ? LEVELS[levelIdx].id - 1 : Object.keys(HOUSES).indexOf(cur.house) + variant) % 3];
}
function rollMod() {
  if (!['free', 'run', 'infinite', 'tour'].includes(mode) || Math.random() > .5) return null;
  const ids = Object.keys(MODS), id = ids[Math.random() * ids.length | 0];
  return { id, dir:Math.random() < .5 ? -1 : 1 };
}
function modPhys(b, h) {
  if (mod?.id === 'wax') { h.friction *= .62; h.roll *= .6; }
  if (mod?.id === 'heavy') { b.mass *= 1.35; h.impact *= 1.1; }
  if (mod?.id === 'fragile') b.brk *= .86;
  if (lane.visible && inLane()) { h.friction *= .45; h.roll *= .4; }
}
function chips() {
  const c = chalFor(), out = [];
  if (mod) out.push(`<b>${MODS[mod.id].label}${mod.id === 'wind' ? (mod.dir > 0 ? ' ←' : ' →') : ''}</b>`);
  if (c) out.push(`🎯 ${c.txt}${mode === 'level' && save.chal[LEVELS[levelIdx].id] ? ' ✓' : ''}`);
  out.push(`🔥 Mejor racha: ${save.bestStreak}`);
  if(mode==='level'&&opening[levelIdx])out.splice(0,out.length,attempts>=2?openingRetry(opening[levelIdx]):opening[levelIdx].hint);
  $('chips').innerHTML = out.map((t) => `<span>${t}</span>`).join('');
}
// zonas de la barra de fuerza, calculadas con la física real de este lugar y esta botella
function calcZones() {
  if (mode === 'extreme') { zoneKey = 'xt'; zone = null; paintZones(); return; }
  if(mode==='level'&&opening[levelIdx]){
    const [lo,hi]=opening[levelIdx].zone;
    zoneKey='first-'+levelIdx;zone={lo:lo-.5,hi:hi+.5};paintZones();powerUI();return;
  }
  const key = [cur.house, cur.bottle, contentOf(cur.bottle), ORIGIN.z].join('|');
  if (key === zoneKey) return;
  zoneKey = key; zone = null; paintZones();
  const e = effective(cur.house, cur.bottle, contentOf(cur.bottle)), res = [];
  let q = 2;
  const work = () => {
    if (key !== zoneKey) return;
    const t0 = performance.now(), keep = lane.visible, km = mod; lane.visible = false; mod = null;
    while (q <= 100 && performance.now() - t0 < 7) { const r = simulate(e.b, e.h, q / 100, 0); res.push([q, r.ok, r.integrity]); q++; }
    lane.visible = keep; mod = km;
    if (q <= 100) return void setTimeout(work, 16);
    // el tramo continuo más largo que llega abajo (primero casi sin daño; si no hay, llegando como sea)
    const longest = (good) => {
      let best = [], run = [];
      for (const r of res) { if (good(r)) { run.push(r[0]); if (run.length > best.length) best = run.slice(); } else run = []; }
      return best;
    };
    let best = longest((r) => r[1] && r[2] >= 90);
    if (!best.length) best = longest((r) => r[1]);
    if (best.length > 35) { const cut = (best.length - 35) >> 1; best = best.slice(cut, cut + 35); }
    zone = best.length ? { lo:best[0], hi:best[best.length - 1] } : null;
    paintZones(); previewKey = ''; if (state === 'aim') powerUI();
  };
  setTimeout(work, 60);
}
function paintZones() {
  const z = $('zones');
  z.style.background = zone ? `linear-gradient(0deg, rgba(120,150,255,.55) 0 ${zone.lo}%, rgba(80,230,140,.55) ${zone.lo}% ${zone.hi}%, rgba(255,60,60,.6) ${zone.hi}% 100%)` : 'none';
}
const zoneColor = (p) => !zone ? '#ffffff' : (p = Math.round(p)) < zone.lo ? '#7fa2ff' : p > zone.hi ? '#ff5a5a' : '#3fe08a';
function zoneUI() { $('meter').style.setProperty('--zc', zoneColor(power * 100)); }
const FAIR_MODES = ['level', 'daily', 'duel', 'extreme'];
function wildAngle(pct, a) {
  if (!zone || pct <= zone.hi || FAIR_MODES.includes(mode)) return a;
  const over = (pct - zone.hi) / Math.max(6, 100 - zone.hi);
  return a + (a < 0 ? -1 : 1) * (1 + over * 3.5) * Math.PI / 180;
}
function wildShot() {
  const a = wildAngle(Math.round(power * 100), angle);
  if (a === angle) return;
  angle = a; toast('¡Sin control!', '#ff7b7b'); shake = .06;
}
function doPuff(dir) {
  if (state !== 'roll' || doom || puff.n <= 0 || puff.cd > 0) return false;
  puff.n--; puff.cd = .7; fx3.helped = true; puff.dir = dir; puff.t = 0;
  puff.slosh = SLOSHY[PHYS_KEY()] ?? 1;
  S.v[0] += dir * .62; S.w[1] += dir * 1.1;
  audio.whoosh(.15); navigator.vibrate?.(15); puffUI();
  return true;
}
const PHYS_KEY = () => CONTENTS[contentOf(cur.bottle)].phys;
function puffUI() {
  const show = false;
  $('puff').classList.add('hide');
  if (!show) return;
  $('puffN').textContent = '💨'.repeat(puff.n) || '—';
  for (const b of $('puff').querySelectorAll('button[data-dir]')) b.disabled = puff.n <= 0 || puff.cd > 0;
  $('brake').disabled = brakeN <= 0;
}
function creak(k) {
  if (!audio.on || !audio.ctx) return;
  const t = audio.ctx.currentTime, n = 3 + Math.round(k * 5);
  for (let i = 0; i < n; i++) { const d = i * rand(.035, .09); audio.tone(rand(4200, 7600), t + d, rand(.03, .08), .03 + k * .045, 'triangle', rand(-.3, .3), false); }
  audio.burst(t, .09, .06 + k * .08, 5200, 'highpass');
}
function glug(k) {
  const c = audio.ctx; if (!audio.on || !c || audio.motionStopped) return;
  const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = rand(190, 330);
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * rand(1.8, 2.5), t + .11);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.025 + k * .065, t + .025); g.gain.exponentialRampToValueAtTime(.0001, t + .15);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .17);
}
function impactSound(eff, brk) {
  const c = audio.ctx; if (!audio.on || !c) return;
  const t = c.currentTime, k = clamp(eff / brk, 0, 1.2), edge = Math.abs(S.hitNormal?.[1] ?? 1) < .93;
  if (k < .28) audio.burst(t, .16, .035 + k * .12, 1500 + k * 2000, 'bandpass');                 // roce
  else if (edge) { audio.tone(1500 + k * 2600, t, .07, .05 + k * .11, 'square', 0, false); audio.burst(t, .045, .09 + k * .2, 3800, 'highpass'); }   // golpe seco en el canto
  else audio.tone(150 + k * 90, t, .16, .06 + k * .16, 'sine', 0, false);                        // golpe de plano
}
function startDoom() {
  if (doom) return;
  doom = { t:.8, dur:.8 }; integrity = 1; $('sint').textContent = '1%';
  if (!GLASS[cur.bottle].metal) addCrack();
  creak(1); navigator.vibrate?.([30, 60, 30]);
  $('danger').style.opacity = .9; audio.roll(0, false, cur.bottle, cur.house);
}
function juiceReset() {
  doom = null; puff.n = 2; puff.cd = 0; puff.slosh = 0; puff.t = 9;
  fx2 = { edge:0, edgeStep:-2, edges:0, slow:false, wall:false, bounce:0, bestBounce:0, wasAir:false, gems:0, lastCrack:-9 };
  mod = rollMod();
  LANE.side = (variant + Object.keys(HOUSES).indexOf(cur.house)) % 2 ? -1 : 1;
  lane.scale.x = LANE.side;
  lane.visible = !['level', 'daily', 'duel'].includes(mode);
  gems.forEach((g) => g.visible = true);
  ideasReset();
  standProps(); placeRecord(); chips(); calcZones();
}
function bonus(text, pts, coins) {
  trick(text, pts);
  if (coins && mode !== 'level' && mode !== 'duel') { save.coins += coins; hud(); }
}
// corre en cada paso de física
function juiceStep(eff, b) {
  const sp = Math.hypot(S.v[0], S.v[2]);
  if (mod?.id === 'wind') S.v[0] += mod.dir * .42 * DT;
  if (puff.slosh && puff.t < 2.2) {           // el líquido se va para el otro lado y vuelve
    puff.t += DT;
    S.v[0] -= puff.dir * puff.slosh * 1.5 * Math.sin(puff.t * 9) * Math.exp(-puff.t * 2.4) * DT;
  }
  if (eff) {
    impactSound(eff, b.brk);
    if (eff / b.brk > .58 && S.t - fx2.lastCrack > .4 && !GLASS[cur.bottle].metal && cracks.length < 9) { fx2.lastCrack = S.t; addCrack(); creak(clamp(eff / b.brk, 0, 1)); }
  }
  if (S.hitNormal && S.grounded && Math.abs(S.hitNormal[0]) > .9) fx2.wall = true;
  if (Math.abs(S.p[0]) > STAIR_W / 2 - b.len * .5) fx2.wall = true;
  if (!S.grounded) fx2.wasAir = fx2.wasAir || 1e-9;
  if (!S.grounded && fx2.wasAir) fx2.wasAir += DT;
  if (eff && fx2.wasAir) { if (fx2.wasAir > .06) { fx2.bounce++; fx2.bestBounce = Math.max(fx2.bestBounce, fx2.bounce); } fx2.wasAir = false; }
  if (S.grounded && sp < .25) fx2.bounce = 0;
  // ¡al límite!: se queda colgada en el canto y después sigue
  const k = Math.floor(S.p[2] / STEP_D), toEdge = (k + 1) * STEP_D - S.p[2];
  if (S.p[2] > 0 && k < NUM_STEPS) {
    if (S.grounded && sp < .75 && toEdge < .13) { fx2.edge += DT; fx2.edgeStep = k; }
    else if (fx2.edgeStep >= -1 && k > fx2.edgeStep) {
      if (fx2.edge > .1 && fx2.edges < 3) { fx2.edges++; bonus('¡AL LÍMITE!', 250, 6); audio.chime([784, 1175, 1568], .06); }
      fx2.edge = 0; fx2.edgeStep = -2;
    }
  }
  // cámara lenta cuando pierde el eje
  if (!fx2.slow && S.t > .35 && S.p[2] > STEP_D && S.p[2] < BOTTOM_Z) {
    const ax = axisOf(S.q);
    if (Math.abs(ax[1]) > .6 || Math.abs(ax[2]) > .72) { fx2.slow = true; slowT = Math.max(slowT, .75); timeScale = .32; toast('😬', '#ffc966'); }
  }
  if (lane.visible) gems.forEach((g) => {
    if (g.visible && Math.hypot(S.p[0] - g.position.x * LANE.side, S.p[1] - g.position.y, S.p[2] - g.position.z) < .42) { g.visible = false; fx2.gems++; bonus('💎 Atajo', 200, 8); audio.chime([1319, 1760], .06); }
  });
  for (const g of props) if (!g.userData.v && Math.hypot(S.p[0] - g.position.x, S.p[1] - g.position.y - .15, S.p[2] - g.position.z) < .5)
    g.userData.v = { x:S.v[0] + Math.sign(g.position.x) * rand(.4, 1), y:rand(1.6, 2.6), z:S.v[2] * .7 + .5, r:rand(5, 10) };
}
// corre en cada cuadro
function juiceFrame(raw, clk) {
  puff.cd = Math.max(0, puff.cd - raw);
  puffUI();
  if (doom) {
    doom.t -= raw;
    const k = 1 - doom.t / doom.dur, a = .006 + k * .026;
    syncBottle(); bottle.position.x += rand(-a, a); bottle.position.y += rand(0, a);
    if (Math.random() < raw * 7) { creak(k); if (!GLASS[cur.bottle].metal && cracks.length < 14) addCrack(); }
    if (doom.t <= 0) { doom = null; integrity = 0; finish('broke'); }
  } else if (state === 'roll') {
    if (integrity < 45) { const a = (45 - integrity) / 45 * .007; bottle.position.x += Math.sin(clk * 61) * a; bottle.position.y += Math.abs(Math.sin(clk * 47)) * a; }
    const slosh01 = Math.min(1, Math.abs(slosh.v) * .45 + Math.abs(slosh.a) * 1.3), ph = PHYS_KEY();
    puff.glug -= raw;
    if (puff.glug <= 0 && ph !== 'empty' && ph !== 'sand' && !GLASS[cur.bottle].metal && slosh01 > .12 && Math.hypot(...S.v) > .3) { glug(slosh01); puff.glug = lerp(.42, .12, slosh01) * (ph === 'honey' ? 2 : 1); }
  }
  if (state === 'aim' && power > .9 && zone && power * 100 > zone.hi) bottle.position.x = S.p[0] + Math.sin(clk * 70) * .012;
  gems.forEach((g, i) => { g.rotation.y = clk * 2 + i; });
  for (const g of props) { const v = g.userData.v; if (!v || v.done) continue;
    v.y -= GRAV * raw; g.position.x += v.x * raw; g.position.y += v.y * raw; g.position.z += v.z * raw; g.rotation.z -= v.r * raw * Math.sign(v.x || 1); g.rotation.x += v.r * .5 * raw;
    const fl = (g.position.z < 0 ? 0 : surfaceY(g.position.z)) + .08;
    g.position.x = clamp(g.position.x, -1.52, 1.52); g.position.z = Math.min(g.position.z, END_Z - .2);
    if (g.position.y < fl && v.y < 0) { g.position.y = fl; if (v.y > -1.4) { v.done = true; g.rotation.set(0, v.r, Math.PI / 2); } else { v.y *= -.35; v.x *= .5; v.z *= .5; v.r *= .5; } }
  }
}
function juiceFinish(kind, win) {
  const out = [];
  if (kind === 'broke') addStain();
  const far = Math.min(S.p[2], END_Z - .2);
  if (!['duel', 'relay'].includes(mode) && far > (save.far[cur.house] || 0) + .05) { if (save.far[cur.house] && !win) out.push('📍 ¡Llegaste más lejos que nunca acá!'); save.far[cur.house] = far; }
  if (save.streak > save.bestStreak) { save.bestStreak = save.streak; if (save.streak > 1) out.push(`🔥 Nueva mejor racha: ${save.streak}`); }
  const c = chalFor();
  if (win && c && c.ok(fx2)) {
    if (mode === 'level') { const id = LEVELS[levelIdx].id; if (!save.chal[id]) { save.chal[id] = 1; save.coins += 15; out.push(`🎯 Desafío cumplido: ${c.txt} (+15 monedas)`); } else out.push('🎯 Desafío cumplido'); }
    else { save.coins += 10; out.push(`🎯 Desafío cumplido: ${c.txt} (+10 monedas)`); }
  }
  lostAt = win ? 0 : performance.now();
  chips();
  return out;
}
function quickRetry() {
  if (state !== 'end' || !lostAt || replayT >= 0 || recorder || pv || performance.now() - lostAt < 650) return false;
  if (mode === 'duel' || (mode === 'relay' && pending)) return false;
  lostAt = 0; pending = null;
  if (mode === 'relay') { relayNext(); return true; }
  if (mode === 'run' || mode === 'infinite') next(); else reset();
  return true;
}
$('puff').querySelectorAll('button[data-dir]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); doPuff(+b.dataset.dir); }));
addEventListener('keydown', (e) => {
  if (!$('modal').classList.contains('hide') || pv || recorder || e.repeat) return;
  const k = e.key.toLowerCase();
  if (state === 'end' && lostAt && (k === ' ' || k === 'r') && quickRetry()) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
$('gl').addEventListener('pointerdown', (e) => { if (quickRetry()) e.stopImmediatePropagation(); }, true);
$('gl').parentElement.addEventListener('pointerdown', (e) => { if (e.target.closest('#gl') && quickRetry()) e.stopPropagation(); }, true);

/* ---------- freno, dominó, medallas, relevos, cicatrices, legibilidad ---------- */
let brakeN = 1, relay = null, FUSE = 6.5, fx3 = null;
const RELAY_BOTTLES = ['kids', 'wine', 'thermos'];
function doBrake() {
  if (state !== 'roll' || doom || brakeN <= 0) return false;
  brakeN--; fx3.helped = true;
  S.v[0] *= .5; S.v[2] *= .5; if (S.v[1] < 0) S.v[1] *= .6;
  S.w = S.w.map((q) => q * .5);
  audio.whoosh(.35); navigator.vibrate?.(25); shake = .04; toast('✋ ¡Freno!', '#9fd8ff'); puffUI();
  return true;
}
// vaso suelto + fila de dominós
const gag = new THREE.Group(); scene.add(gag);
const cup = new THREE.Mesh(new THREE.CylinderGeometry(.085, .065, .22, 20), new THREE.MeshStandardMaterial({ color:0xbfeaff, roughness:.08, metalness:.2, transparent:true, opacity:.7 }));
cup.castShadow = true; gag.add(cup);
const tiles = Array.from({ length:9 }, () => {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(.2, .34, .055), std(0xfdf6ea, .4));
  m.position.y = .17; m.castShadow = true; g.add(m);
  const dot = new THREE.Mesh(new THREE.BoxGeometry(.055, .055, .065), std(0x17110f, .5)); dot.position.y = .24; g.add(dot);
  gag.add(g); return g;
});
function gagReset() {
  gag.visible = !['level', 'daily', 'duel', 'relay'].includes(mode);
  const k = 3 + (variant + Object.keys(HOUSES).indexOf(cur.house)) % 5, side = k % 2 ? 1 : -1;
  cup.userData = { v:null };
  cup.position.set(side * .48, -(k + 1) * STEP_H + .11, k * STEP_D + STEP_D * .6); cup.rotation.set(0, 0, 0);
  tiles.forEach((t, i) => { t.position.set(-1.28, -NUM_STEPS * STEP_H, BOTTOM_Z + .45 + i * .25); t.rotation.set(0, 0, 0); t.userData.a = null; });
  fx3.chain = false; fx3.chainT = -1;
}
function gagStep() {
  if (!gag.visible || cup.userData.v) return;
  if (Math.hypot(S.p[0] - cup.position.x, S.p[1] - cup.position.y, S.p[2] - cup.position.z) < .4) {
    const side = Math.sign(S.p[0] - cup.position.x) || 1;
    S.v[0] += side * .7; S.v[2] *= .86; S.w[1] += side * 2.5;
    cup.userData.v = { x:-side * 1.6, y:2.6, z:S.v[2] + 1.2 };
    fx3.chainT = .75; shake = .05; toast('¡El vaso!', '#9fd8ff');
    if (audio.on && audio.ctx) audio.tone(2900, audio.ctx.currentTime, .25, .09, 'sine', 0, false);
  }
}
function gagFrame(dt) {
  const v = cup.userData.v;
  if (v && !v.done) {
    v.y -= GRAV * dt; cup.position.x = clamp(cup.position.x + v.x * dt, -1.5, 1.5); cup.position.y += v.y * dt; cup.position.z = Math.min(END_Z - .2, cup.position.z + v.z * dt);
    cup.rotation.z += 9 * dt; cup.rotation.x += 6 * dt;
    const fl = surfaceY(cup.position.z) + .085;
    if (cup.position.y < fl && v.y < 0) { cup.position.y = fl; if (v.y > -1.6) { v.done = true; cup.rotation.set(0, 0, Math.PI / 2); } else { v.y *= -.4; v.x *= .5; v.z *= .6; } }
    for (const g of props) if (!g.userData.v && g.position.distanceTo(cup.position) < .55) g.userData.v = { x:v.x * .6, y:2, z:v.z * .6, r:8 };
  }
  if (fx3.chainT > 0) { fx3.chainT -= dt; if (fx3.chainT <= 0) tiles[0].userData.a = 0; }
  tiles.forEach((t, i) => {
    if (t.userData.a === null && gag.visible && state === 'roll' && Math.hypot(S.p[0] - t.position.x, S.p[2] - t.position.z) < .36 && S.p[1] < t.position.y + .6) t.userData.a = 0;
    if (t.userData.a === null || t.userData.a >= 1.32) return;
    t.userData.a = Math.min(1.32, t.userData.a + dt * (2.5 + t.userData.a * 7)); t.rotation.x = t.userData.a;
    if (t.userData.a > .72 && tiles[i + 1] && tiles[i + 1].userData.a === null) { tiles[i + 1].userData.a = 0; if (audio.on && audio.ctx) audio.tone(900 + i * 130, audio.ctx.currentTime, .08, .07, 'triangle', 0, false); }
    if (i === tiles.length - 1 && !fx3.chain && t.userData.a > .72) {
      fx3.chain = true;
      if (!save.domino || save.domino.day !== today()) save.domino = { day:today(), houses:[] };
      if (save.domino.houses.includes(cur.house)) banner('🁢 ¡Efecto dominó!');
      else { save.domino.houses.push(cur.house); banner('🁢 ¡Efecto dominó! +15 monedas'); save.coins += 15; persist(); hud(); }
      if (state === 'roll') trick('Efecto dominó', 400);
    }
  });
}
// sombra bajo la botella y borde del próximo escalón
const readable = new THREE.Group(); scene.add(readable);
const blobTex = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 10, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.7, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map:blobTex, transparent:true, depthWrite:false }));
blob.rotation.order = 'YXZ'; blob.userData.noAO = true; readable.add(blob);
const edge = new THREE.Mesh(new THREE.BoxGeometry(STAIR_W, .022, .035), new THREE.MeshBasicMaterial({ color:0xfff3a0, transparent:true, opacity:.6, depthWrite:false }));
edge.userData.noAO = true; readable.add(edge);
function readableFrame(clk) {
  const on = !pv && replayT < 0 && (state === 'aim' || state === 'push' || (state === 'roll' && !doom));
  readable.visible = on;
  if (!on) return;
  const b = BOTTLES[cur.bottle], p = bottle.position, fl = p.z < 0 ? 0 : surfaceY(p.z), h = Math.max(0, p.y - b.r - fl);
  const ax = axisOf(bottle.quaternion.toArray()), flatLen = Math.hypot(ax[0], ax[2]);
  blob.position.set(p.x, fl + .016, p.z); blob.rotation.set(-Math.PI / 2, Math.atan2(-ax[2], ax[0]), 0);
  blob.scale.set((b.len * flatLen + b.r * 1.6) * (1 + h * .35), b.r * 3 * (1 + h * .35), 1);
  blob.material.opacity = clamp(.95 - h * .4, .3, .95);
  const k = p.z < 0 ? 0 : Math.floor(p.z / STEP_D) + 1;
  edge.visible = k < NUM_STEPS;
  edge.position.set(0, (k === 0 ? 0 : -k * STEP_H) + .014, k * STEP_D - .02);
  edge.material.opacity = .45 + Math.sin(clk * 5) * .2;
}
// medallas de maestría
if (!save.medals || typeof save.medals !== 'object') save.medals = {};
const MEDALS = [
  { id:'intact', ico:'💎', txt:'Llegá al 100% de integridad', ok:() => integrity === 100 },
  { id:'fast',   ico:'⏱️', txt:'Bajá en menos de 5 segundos', ok:() => S.t < 5 },
  { id:'heavy',  ico:'🏋️', txt:'Bajá con una botella pesada', ok:() => BOTTLES[cur.bottle].mass >= 1 },
  { id:'pure',   ico:'🧘', txt:'Bajá sin frenar',   ok:() => !fx3.helped }
];
function medalFinish(win) {
  if (!win || ['duel', 'relay'].includes(mode)) return [];
  const had = save.medals[cur.house] || (save.medals[cur.house] = []), out = [];
  for (const m of MEDALS) if (!had.includes(m.id) && m.ok()) { had.push(m.id); save.coins += 25; out.push(`${m.ico} Medalla: ${m.txt} (+25)`); }
  return out;
}
// cicatrices guardadas por escenario
if (!save.scars || typeof save.scars !== 'object') save.scars = {};
function drawScar([x, y, z, c, sx, sz]) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(.35, 28), new THREE.MeshBasicMaterial({ color:c, transparent:true, opacity:.55, depthWrite:false }));
  m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, y + stains.children.length * .0002, z); m.userData.noAO = true; stains.add(m);
}
function addStain() {
  const z = S.p[2], list = save.scars[cur.house] || (save.scars[cur.house] = []);
  const s = [+clamp(S.p[0], -1.3, 1.3).toFixed(2), +((z < 0 ? 0 : surfaceY(z)) + .011).toFixed(3), +z.toFixed(2), CONTENTS[contentOf(cur.bottle)].color ?? 0xcfe8ee, +rand(.85, 1.35).toFixed(2), +rand(.6, 1).toFixed(2)];
  list.push(s); drawScar(s);
  if (list.length > 25) { list.shift(); const o = stains.children[0]; stains.remove(o); o.geometry.dispose(); o.material.dispose(); }
}
function loadScars() {
  while (stains.children.length) { const o = stains.children[0]; stains.remove(o); o.geometry.dispose(); o.material.dispose(); }
  (save.scars[cur.house] || []).forEach(drawScar);
}
// relevos
function relayStart() {
  const ids = Object.keys(HOUSES);
  relay = { i:0, origin:{ y:0, z:START_Z }, next:null, house:ids[Math.random() * ids.length | 0] };
  lastShot = null; ghost.count = 0; setup(relay.house, RELAY_BOTTLES[0]);
}
function relayFinish(kind, win) {
  if (mode !== 'relay') return null;
  if (win) { relay.over = true; return { title:'🏁 ¡Relevo completado!', lines:[`Lo lograron con ${relay.i + 1} ${relay.i ? 'botellas' : 'botella'}`] }; }
  if (relay.i >= RELAY_BOTTLES.length - 1) { relay.over = true; return { title:'Se acabaron las botellas', lines:[`Llegaron hasta el escalón ${S.maxStep} de 12`] }; }
  relay.next = { ...relay.origin };
  if (kind === 'short' && S.p[2] > 0) { const k = Math.min(NUM_STEPS - 1, Math.floor(S.p[2] / STEP_D)), z = k * STEP_D + STEP_D * .45; if (z > relay.origin.z) relay.next = { y:surfaceY(z), z }; }
  const where = relay.next.z < 0 ? 'desde arriba' : `desde el escalón ${Math.floor(relay.next.z / STEP_D) + 1}`;
  return { title:kind === 'broke' ? '¡Se rompió! Relevo' : '¡Relevo!', lines:[`Sigue ${BOTTLES[RELAY_BOTTLES[relay.i + 1]].name} ${where}`] };
}
function relayNext() {
  if (state !== 'end' || pending) return;
  if (relay.over) return relayStart();
  relay.i++; relay.origin = relay.next; lastShot = null; ghost.count = 0; setup(relay.house, RELAY_BOTTLES[relay.i]);
}
function syncOrigin() {
  const o = mode === 'relay' && relay ? relay.origin : { y:0, z:START_Z };
  ORIGIN.y = o.y; ORIGIN.z = o.z;
}
// el "casi"
function nearUI(r) {
  const el = $('rnear');
  if (r.win) { el.innerHTML = medalRow(); return; }
  const step = Math.min(NUM_STEPS, S.maxStep), left = NUM_STEPS - step, missed = got.filter((g) => !g).length;
  const rec = save.far[cur.house] ? clamp((Math.floor(save.far[cur.house] / STEP_D) + 1) / NUM_STEPS * 100, 0, 100) : null;
  el.innerHTML = `<div class="track"><i style="width:${step / NUM_STEPS * 100}%"></i>${rec !== null ? `<u style="left:${rec}%"></u>` : ''}<em>🏁</em></div>
    <b>${left === 0 ? '¡Ya estabas abajo!' : left <= 2 ? `😫 ¡A ${left} ${left === 1 ? 'escalón' : 'escalones'} del final!` : `Te faltaron ${left} escalones`}</b>${missed ? ` · dejaste pasar ${missed} ${missed === 1 ? 'moneda' : 'monedas'}` : ''}`;
}
function medalRow() {
  if (mode === 'duel' || mode === 'relay') return '';
  const had = save.medals[cur.house] || [];
  return `<div class="medals">${MEDALS.map((m) => `<span class="${had.includes(m.id) ? 'on' : ''}" title="${m.txt}">${m.ico}</span>`).join('')}</div><span class="small">${had.length < 4 ? 'Próxima: ' + MEDALS.find((m) => !had.includes(m.id)).txt : '¡Lugar dominado!'}</span>`;
}
async function shareDaily() {
  const d = save.daily[today()], [y, m, dd] = today().split('-');
  const text = `🍾 Pulso Fino · Desafío del ${dd}/${m}\n📍 ${HOUSES[cur.house].name}\n🏆 Hice ${d.best} puntos en ${d.used} ${d.used === 1 ? 'tiro' : 'tiros'}. ¿Me ganás?`;
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('Copiado, pegalo en WhatsApp', '#8fe3b8'); } catch (_) { prompt('Copiá tu resultado:', text); }
}
$('rshare').onclick = shareDaily;
function ideasReset() {
  brakeN = 1; fx3 = { helped:false, chain:false, chainT:-1 };
  gagReset(); loadScars();
}
function ideasStep(b) {
  gagStep();
  if (mod?.id === 'gust') S.v[0] += mod.dir * Math.max(0, Math.sin(S.t * 2.6)) ** 2 * 1.5 * DT;
  if (mod?.id === 'moon' && S.p[2] > 3 * STEP_D && S.p[2] < 9 * STEP_D) S.v[1] += GRAV * .42 * DT;
  if (cur.bottle === 'bomb' && S.t > FUSE && !doom) { toast('💥 ¡Se recalentó!', '#ff7b4a'); startDoom(); }
}
$('brake').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); doBrake(); });
addEventListener('keydown', (e) => {
  if (!$('modal').classList.contains('hide') || pv || recorder || e.repeat || state !== 'roll') return;
  const k = e.key.toLowerCase();
  if (k === 'arrowdown') e.preventDefault();
}, true);

/* ---------- niveles extremos: escena y modo ---------- */
let xtI = 0, xtCells = [], xtAnim = null, xtBuilt = -1;
if (!save.xt || typeof save.xt !== 'object') save.xt = {};
const xtGroup = new THREE.Group(); xtGroup.visible = false; scene.add(xtGroup);
function xtBuild() {
  if (xtBuilt === xtI) return; xtBuilt = xtI;
  xtGroup.traverse((o) => { o.geometry?.dispose(); if (o.material) o.material.dispose(); });
  xtGroup.clear(); xtCells = []; xtAnim = null;
  const L = XT_LEVELS[xtI], [sky, tread, sideC, belowC, kind] = L.look, W = STAIR_W, cw = W / 10, fns = [];
  const wet = L.rain ? .25 : .7;
  const top = std(tread, wet), top2 = std(new THREE.Color(tread).multiplyScalar(.86), wet), side = std(sideC, .85);
  const add = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; xtGroup.add(m); return m; };
  const put = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.userData.noAO = true; xtGroup.add(m); return m; };
  add(W, .3, LAND_D, 0, -.15, -LAND_D / 2, top);
  add(W, .3, FLOOR_D, 0, -NUM_STEPS * STEP_H - .15, BOTTOM_Z + FLOOR_D / 2, top);
  add(W, 1.3, .2, 0, -NUM_STEPS * STEP_H + .65, END_Z + .1, side);
  // bandera de llegada
  add(.07, 2.4, .07, W / 2 - .15, -NUM_STEPS * STEP_H + 1.2, END_Z - .2, std(0xdddddd, .3, .6));
  const flag = put(new THREE.PlaneGeometry(.9, .55, 12, 1), new THREE.MeshBasicMaterial({ side:THREE.DoubleSide, map:canvasTex(128, 80, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 16, j * 16, 16, 16); } }) }), W / 2 - .62, -NUM_STEPS * STEP_H + 2.1, END_Z - .2);
  fns.push((t) => { const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6 + t * 5) * .07); p.needsUpdate = true; });
  const holeMat = new THREE.MeshBasicMaterial({ color:new THREE.Color(1, .12, .1), transparent:true, opacity:.4, depthWrite:false, side:THREE.DoubleSide });
  fns.push((t) => { holeMat.opacity = .36 + Math.sin(t * 3.5) * .12; });
  const special = {
    c: () => new THREE.MeshPhysicalMaterial({ color:0x9fe4ff, roughness:.06, clearcoat:1, transparent:true, opacity:.82, emissive:0x2aa8e0, emissiveIntensity:.45 }),
    i: () => new THREE.MeshPhysicalMaterial({ color:0xd8fff4, roughness:.03, clearcoat:1, transparent:true, opacity:.55, emissive:0x35d6b0, emissiveIntensity:.35 }),
    f: () => new THREE.MeshStandardMaterial({ color:0xb46bff, transparent:true, opacity:.42, emissive:0x8a2be2, emissiveIntensity:1 }),
    p: () => new THREE.MeshStandardMaterial({ color:0x39e6ff, transparent:true, opacity:.9, emissive:0x00a8c8, emissiveIntensity:.8 }),
    q: () => new THREE.MeshStandardMaterial({ color:0xff8ad8, transparent:true, opacity:.9, emissive:0xd0208f, emissiveIntensity:.8 }),
    n: () => new THREE.MeshStandardMaterial({ color:0x3ddc6b, roughness:.5, emissive:0x1b9c43, emissiveIntensity:.7 }),
    z: () => new THREE.MeshStandardMaterial({ color:0xffe14d, roughness:.3, emissive:0xffc400, emissiveIntensity:1.4 }),
    b: () => new THREE.MeshStandardMaterial({ roughness:.8, map:canvasTex(64, 128, (c) => { c.fillStyle = '#2b2f35'; c.fillRect(0, 0, 64, 128); c.fillStyle = '#ffc933'; for (let y = 0; y < 128; y += 32) { c.beginPath(); c.moveTo(8, y + 26); c.lineTo(32, y + 4); c.lineTo(56, y + 26); c.lineTo(32, y + 16); c.fill(); } }) })
  };
  const mats = {}, shared = (ch) => mats[ch] || (mats[ch] = special[ch]());
  L.rows.forEach((row, k) => {
    for (let c = 0; c < 10; c++) {
      const ch = row[c], x = -W / 2 + (c + .5) * cw, ty = -(k + 1) * STEP_H, z = (k + .5) * STEP_D;
      if (ch === '.' || ch === 'f' || ch === 'n') { const w = put(new THREE.PlaneGeometry(cw - .03, STEP_D - .03), holeMat, x, ty - (ch === 'n' ? .2 : 0), z); w.rotation.x = -Math.PI / 2; if (ch === '.') continue; }
      const own = ch === 'c' || ch === 'i';
      const mat = ch === '#' ? (k % 2 ? top2 : top) : own ? special[ch]() : shared(ch);
      const h = ch === 'n' ? .07 : STEP_H + .04, m = add(cw - .018, h, STEP_D - .018, x, ty - h / 2, z, mat);
      if ('cipq'.includes(ch)) xtCells.push({ m, ch, i:k * 10 + c, y:m.position.y, v:0, e:mat.emissiveIntensity });
    }
  });
  if (mats.f) fns.push((t) => { mats.f.opacity = .3 + Math.sin(t * 4) * .18; });
  if (mats.z) fns.push((t) => { mats.z.emissiveIntensity = 1 + Math.abs(Math.sin(t * 9) * Math.sin(t * 2.3)) * 2.5; });
  if (mats.b) fns.push((t) => { mats.b.map.offset.y = t * .8; mats.b.map.wrapT = THREE.RepeatWrapping; });
  if (!L.open) for (const s of [-1, 1]) for (let z = 0; z <= BOTTOM_Z; z += STEP_D) {
    const y = z === 0 ? 0 : surfaceY(z - .01); add(.09, .75, .09, s * (W / 2 + .06), y + .37, z, side);
    if (z < BOTTOM_Z) { const r = add(.07, .07, Math.hypot(STEP_D, STEP_H), s * (W / 2 + .06), y + .72 - STEP_H / 2, z + STEP_D / 2, side); r.rotation.x = Math.atan2(STEP_H, STEP_D); }
  }
  // fondo de cada lugar
  const liquid = kind === 'water' || kind === 'lava';
  const belowMat = new THREE.MeshStandardMaterial({ color:belowC, emissive:belowC, emissiveIntensity:kind === 'lava' ? 1.5 : .08, roughness:kind === 'water' ? .15 : .95, metalness:.1 });
  const below = put(new THREE.PlaneGeometry(160, 160, liquid ? 60 : 1, liquid ? 60 : 1), belowMat, 0, -7.2, 8);
  below.rotation.x = -Math.PI / 2;
  if (liquid) { const p = below.geometry.attributes.position; fns.push((t) => { for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .9 + t * 1.6) * .12 + Math.cos(p.getY(i) * .7 + t) * .1); p.needsUpdate = true; if (kind === 'lava') belowMat.emissiveIntensity = 1.5 + Math.sin(t * 2) * .35; }); }
  const side2 = (i) => (i % 2 ? 1 : -1);
  if (kind === 'clouds') {
    const cm = std(0xffffff, 1), list = [];
    for (let i = 0; i < 46; i++) { const m = put(new THREE.SphereGeometry(rand(.6, 1.7), 14, 10), cm, side2(i) * rand(2.6, 11), rand(-7, -2.5), rand(-2, 24)); m.scale.y = .5; list.push(m); }
    fns.push((t) => list.forEach((m, i) => m.position.x += Math.sin(t * .3 + i) * .002));
  } else if (kind === 'city') {
    const bm = [0, 1, 2].map((j) => std(new THREE.Color(sideC).offsetHSL(0, 0, j * .07), .8)), wm = new THREE.MeshBasicMaterial({ color:0xffdf8a });
    for (let i = 0; i < 34; i++) { const h = rand(3, 10), x = side2(i) * rand(4, 16), z = rand(-2, 26); add(rand(1.4, 2.8), h, rand(1.4, 2.8), x, -7.2 + h / 2, z, bm[i % 3]); for (let j = 0; j < 4; j++) put(new THREE.BoxGeometry(.3, .4, .06), wm, x + rand(-.5, .5), -7 + rand(.8, h - .5), z - 1.42); }
  } else if (kind === 'grass') {
    const tr = std(0x6b4a2b, .9), lf = [0x2f7d32, 0x4c9a2a, 0x79b829].map((c) => std(c, .9));
    for (let i = 0; i < 36; i++) { const x = side2(i) * rand(3, 15), z = rand(-2, 26), h = rand(2.5, 5.5); add(.22, h, .22, x, -7.2 + h / 2, z, tr); put(new THREE.ConeGeometry(rand(.9, 1.6), rand(2.2, 4), 7), lf[i % 3], x, -7.2 + h + 1, z); }
  } else if (kind === 'water') {
    const rk = std(sideC, .95);
    for (let i = 0; i < 18; i++) { const m = put(new THREE.DodecahedronGeometry(rand(.6, 2)), rk, side2(i) * rand(3.5, 15), -7, rand(-2, 26)); m.rotation.set(rand(0, 3), rand(0, 3), 0); }
  } else if (kind === 'stars') {
    const n = 500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = rand(-30, 30); pos[i * 3 + 1] = rand(-7, 14); pos[i * 3 + 2] = rand(-5, 42); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color:0xffffff, size:.12, fog:false })); pts.userData.noAO = true; xtGroup.add(pts);
    for (let i = 0; i < 6; i++) { const m = put(new THREE.IcosahedronGeometry(rand(.6, 1.4)), new THREE.MeshStandardMaterial({ color:tread, emissive:tread, emissiveIntensity:.5, flatShading:true }), side2(i) * rand(5, 12), rand(-4, 3), 3 + i * 3.4); fns.push((t) => { m.rotation.y = t * .3 + i; m.rotation.x = t * .2; }); }
  } else if (kind === 'lava' || kind === 'void') {
    const rk = std(sideC, .95);
    for (let i = 0; i < 26; i++) { const h = rand(3, 9); put(new THREE.ConeGeometry(rand(.6, 1.6), h, 6), rk, side2(i) * rand(3.5, 15), -7.2 + h / 2, rand(-2, 26)); }
    if (kind === 'lava') { const l = new THREE.PointLight(0xff6a1a, 30, 22, 1.4); l.position.set(0, -5, 4); xtGroup.add(l); }
  }
  // clima
  const sky2 = (n, mat, make, step) => {
    const list = Array.from({ length:n }, () => { const m = make(mat); m.position.set(rand(-7, 7), rand(-6, 6), rand(-3, 16)); return m; });
    fns.push((t, dt) => list.forEach((m, i) => step(m, i, t, dt)));
  };
  if (L.rain) sky2(260, new THREE.MeshBasicMaterial({ color:0xcfe6ff, transparent:true, opacity:.5, depthWrite:false }), (m) => put(new THREE.BoxGeometry(.012, .42, .012), m, 0, 0, 0), (m, i, t, dt) => { m.position.y -= dt * 11; if (m.position.y < -6) m.position.y = 6; });
  if (L.snow) sky2(200, new THREE.MeshBasicMaterial({ color:0xffffff }), (m) => put(new THREE.OctahedronGeometry(.035), m, 0, 0, 0), (m, i, t, dt) => { m.position.y -= dt * 1.1; m.position.x += Math.sin(t + i) * dt * .5; if (m.position.y < -6) m.position.y = 6; });
  if (L.embers) sky2(70, new THREE.MeshBasicMaterial({ color:new THREE.Color(2.5, .8, .1) }), (m) => put(new THREE.OctahedronGeometry(.06), m, 0, 0, 0), (m, i, t, dt) => { m.position.y += dt * .9; if (m.position.y > 5) m.position.y = -6; });
  if (L.wind || L.gust) sky2(60, new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:.38, depthWrite:false }), (m) => put(new THREE.BoxGeometry(.7, .012, .012), m, 0, 0, 0), (m, i, t, dt) => {
    const v = L.gust ? Math.sin(t * 2.3) ** 3 * 8 : Math.sign(L.wind) * 4.5; m.position.x += v * dt; m.scale.x = .2 + Math.abs(v) * .16; if (m.position.x > 7) m.position.x = -7; if (m.position.x < -7) m.position.x = 7; });
  ambXt(L, xtGroup, fns);
  xtAnim = (t, dt) => fns.forEach((f) => f(t, dt));
}
function xtStyle() {
  const L = XT_LEVELS[xtI], c = L.look[0];
  scene.background = new THREE.Color(c); scene.fog = new THREE.Fog(c, 17, 42);
}
let xtOn = false;
function xtSync() {
  if (mode !== 'extreme' && HZ && !HZ.lv) { HZ = null; builtHouse = null; buildHouse(cur.house); previewKey = ''; zoneKey = ''; }
  xtOn = !!HZ && !HZ.lv;
  ambGrade(builtHouse);
  xtGroup.visible = xtOn; houseGroup.visible = !xtOn;
  if (xtOn) { xtBuild(); xtStyle(); for (const c of xtCells) { c.m.visible = true; c.m.position.y = c.y; c.m.rotation.set(0, 0, 0); c.m.material.emissiveIntensity = c.e; c.v = 0; } }
}
function xtHide() {
  coins.forEach((c) => c.visible = false); balloons.forEach((b) => b.g.visible = false);
  lane.visible = false; record.visible = false; gag.visible = false; stains.visible = false;
  props.forEach((g) => g.visible = false); gems.forEach((g) => g.visible = false);
  scuffs.forEach((m) => m.visible = false); target.visible = false;
}
let xtWas = false;
function xtFrame(dt, t) {
  if (xtOn !== xtWas) {
    xtWas = xtOn;
    if (!xtOn) { balloons.forEach((b) => b.g.visible = true); stains.visible = true; props.forEach((g) => g.visible = true); target.visible = true; }
  }
  if (!xtOn) return;
  xtHide(); readable.visible = false;
  xtAnim?.(t, dt);
  const live = state === 'roll' || state === 'end', now = live ? S.t : 0;
  for (const c of xtCells) {
    if (c.ch === 'p' || c.ch === 'q') {
      const ph = (now + (c.ch === 'q' ? BLINK_P / 2 : 0)) % BLINK_P, on = ph < BLINK_P * .62;
      c.m.material.opacity = on ? (ph > BLINK_P * .47 ? .55 + Math.sin(t * 30) * .25 : .92) : .13;
      continue;
    }
    const at = live ? S.hz?.[c.i] ?? -1 : -1;
    if (at < 0) continue;
    const u = (S.t - at) / (c.ch === 'i' ? .05 : CRACK_T) + (state === 'end' ? endT : 0);
    if (u < 1) { c.m.material.emissiveIntensity = c.e + u * 2.2; c.m.position.y = c.y + Math.sin(t * 70 + c.i) * .012; }
    else { c.v += GRAV * .5 * dt; c.m.position.y -= c.v * dt; c.m.rotation.x += dt * (1 + c.i % 3); if (c.m.position.y < -8) c.m.visible = false; }
  }
}
function xtLoad(i) {
  xtI = i; mode = 'extreme'; HZ = XT_LEVELS[i]; attempts = 0; dailyContent = null;
  lastShot = null; ghost.count = 0; histKey = ''; previewKey = '';
  setup(HZ.house, 'kids'); intro = null;
  banner(HZ.desc);
}
if (!save.xt2 || typeof save.xt2 !== 'object') save.xt2 = {};
const xtOpen = (i) => i % 10 === 0 || !!save.xt2[XT_LEVELS[i - 1].name];   // el primero de cada mundo está abierto
function xtFinish(kind) {
  state = 'end'; endT = 0;
  if (lastShot) { hist.push({ p:lastShot.p, kind }); hist = hist.slice(-12); renderHist(); }
  audio.stopMotion(); audio.roll(0, false, cur.bottle, cur.house);
  const win = kind === 'win', L = XT_LEVELS[xtI]; let gain = 0, lines = [], title;
  if (kind === 'broke') { shatter(); audio.shatter(cur.bottle); flash(); shake = .12; slowT = .9; timeScale = .28; save.breaks++; }
  if (win) {
    title = integrity === 100 ? '¡Llegó intacta!' : '¡Llegó sin romperse!';
    if (!save.xt2[L.name]) { save.xt2[L.name] = true; gain = 60; save.coins += gain; }
    lines = [`${L.name} superado · entera al ${integrity}%`];
    if (Object.keys(save.xt2).length === XT_LEVELS.length) lines.push('🏆 ¡Completaste todos los extremos!');
    audio.chime([523, 659, 784, 1047]); confetti();
  } else {
    title = kind === 'fell' ? '¡Se cayó al vacío!' : kind === 'broke' ? '¡Se hizo añicos!' : 'Se quedó corta';
    lines = [kind === 'fell' ? L.desc : `Llegó al escalón ${S.maxStep} de 12`];
  }
  lostAt = win ? 0 : performance.now();
  newRound = false; persist(); hud();
  pending = { win, title, pts:0, lines, stars:win ? [1, integrity >= 75 ? 1 : 0, integrity >= 99 ? 1 : 0] : [0, 0, 0], gain, perfect:false, delay:kind === 'fell' ? 2.3 : .25 };
}
