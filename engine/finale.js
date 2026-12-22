const pitU = { n:{ value:0 }, r:{ value:Array.from({ length:16 }, () => new THREE.Vector4()) }, y:{ value:new Float32Array(16) } };
const pitGroup = new THREE.Group(); scene.add(pitGroup);
let pitKey = '', pitPatched = null, pitFns = [];
/* aspecto del pozo según el lugar: pared [arriba, medio, fondo], borde, superficie [base, manchas, brillos], partículas */
const PIT_THEMES = {
  dark:{ kind:'dark', wall:['#120605', '#050202', '#010101'], rim:0xff4a2a, fx:['#9a8f86', '#6b625c', '#c7b9a8'] },
  lava:{ kind:'lava', wall:['#2a0a04', '#c43a08', '#ffb52e'], rim:0xff8a2a, surf:['#7a1a02', '#ff5a0a', '#ffe066'], fx:['#ff6a1a', '#ffd23f', '#ff2a00'] },
  water:{ kind:'water', wall:['#0c3a4a', '#1c8aa8', '#8fe9ff'], rim:0x7fe9ff, surf:['#1d9ec0', '#58d3ec', '#ffffff'], fx:['#dffaff', '#8fe9ff', '#ffffff'] },
  deep:{ kind:'water', wall:['#06222c', '#0d5d6c', '#3fb8b0'], rim:0x4fe3d0, surf:['#0d5a66', '#1fa6a0', '#bff7ee'], fx:['#bff7ee', '#4fe3d0', '#ffffff'] },
  violet:{ kind:'water', wall:['#120d2e', '#3b2f8a', '#8a6cff'], rim:0xb79cff, surf:['#2d2858', '#7a5cff', '#ffd0f2'], fx:['#ffd0f2', '#b79cff', '#ffffff'] },
  choc:{ kind:'choc', wall:['#1c0a05', '#5b2a14', '#b8733a'], rim:0xffb36b, surf:['#4a210f', '#8a4a24', '#d99a5c'], fx:['#7a3e1c', '#b8733a', '#3a1a0c'] },
  syrup:{ kind:'choc', wall:['#2a1604', '#8a4b0a', '#e0a02a'], rim:0xffd23f, surf:['#8a4b0a', '#d98a1c', '#ffe08a'], fx:['#e0a02a', '#ffd23f', '#a85a0c'] },
  hole:{ kind:'hole', wall:['#05020f', '#2a1070', '#b08cff'], rim:0xb08cff, surf:['#0a0420', '#6a3cff', '#ffffff'], fx:['#ffffff', '#b08cff', '#ffb36b'] },
  ice:{ kind:'ice', wall:['#bfe8ff', '#3a86b8', '#04162e'], rim:0xbff0ff, surf:['#0a2a4a', '#2a6fa8', '#cfeeff'], fx:['#ffffff', '#cfeeff', '#8fd3ff'] },
  neon:{ kind:'neon', wall:['#06021a', '#2a0a5a', '#00e5ff'], rim:0x00e5ff, surf:['#06021a', '#ff2bd6', '#00e5ff'], fx:['#00e5ff', '#ff2bd6', '#ffe600'] },
  sand:{ kind:'sand', wall:['#4a2c10', '#a8742c', '#e0b060'], rim:0xffd28a, surf:['#9a6a28', '#d9a95a', '#fff0c0'], fx:['#e0b060', '#fff0c0', '#b8863a'] }
};
const PIT_OF = { volcan:'lava', beach:'water', rio:'water', pirata:'deep', submarina:'deep', tokyo:'violet', chocolate:'choc', panqueques:'syrup', agujero:'hole', freezer:'ice', cabin:'ice',
  cyber:'neon', tron:'neon', gamer:'neon', rock:'neon', nave:'neon', egypt:'sand', saloon:'sand', dino:'sand', maya:'sand' };
const pitThemeFor = (h) => PIT_THEMES[PIT_OF[h]] || PIT_THEMES.dark;
function lvSync() {
  const d = mode === 'level' ? PITS[levelIdx + 1] : null;
  if (d && d.rows) { if (!HZ || HZ.id !== 'L' + (levelIdx + 1)) { HZ = { lv:true, id:'L' + (levelIdx + 1), rows:d.rows }; previewKey = ''; zoneKey = ''; } }
  else if (HZ && HZ.lv) { HZ = null; previewKey = ''; zoneKey = ''; }
}
function pitRects(rows) {
  const out = [], cw = STAIR_W / 10;
  rows.forEach((row, k) => { for (const m of row.matchAll(/\.+|n+/g)) {
    const x0 = -STAIR_W / 2 + m.index * cw, x1 = x0 + m[0].length * cw, ch = m[0][0];
    const prev = out.find((r) => r.ch === ch && r.k1 === k - 1 && r.x0 === x0 && r.x1 === x1);
    if (prev && ch === 'n') { out.push({ ch, x0, x1, k0:k, k1:k }); continue; }
    if (prev) prev.k1 = k; else out.push({ ch, x0, x1, k0:k, k1:k });
  } });
  return out;
}
function pitBuild() {
  pitGroup.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
  pitGroup.clear(); pitFns = []; let n = 0;
  if (!HZ || !HZ.lv) return;
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.userData.noAO = true; pitGroup.add(m); return m; };
  const th = pitThemeFor(cur.house);
  const grad = canvasTex(4, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, th.wall[0]); g.addColorStop(th.surf ? .15 : .35, th.wall[1]); g.addColorStop(1, th.wall[2]); c.fillStyle = g; c.fillRect(0, 0, 4, 128); });
  const rim = new THREE.MeshBasicMaterial({ color:th.rim, transparent:true, toneMapped:false, fog:false });
  pitFns.push((t) => { rim.opacity = .7 + Math.sin(t * 4) * .28; });
  for (const r of pitRects(HZ.rows)) {
    const w = r.x1 - r.x0, cx = (r.x0 + r.x1) / 2;
    if (r.ch === 'n') {
      for (let k = r.k0; k <= r.k1; k++) {
        const top = -(k + 1) * STEP_H, z = (k + .5) * STEP_D;
        const pad = add(new THREE.BoxGeometry(w - .03, .035, STEP_D - .07), new THREE.MeshStandardMaterial({ color:0x2fe07a, emissive:0x10b050, emissiveIntensity:.9, roughness:.35 }), cx, top + .02, z);
        for (let i = 0; i < 2; i++) { const a = add(new THREE.ConeGeometry(.11, .2, 4), new THREE.MeshBasicMaterial({ color:0xfff06a, toneMapped:false }), cx + (i - .5) * w * .45, top + .34, z);
          pitFns.push((t) => { a.position.y = top + .34 + Math.abs(Math.sin(t * 3 + i)) * .16; a.rotation.y = t * 2; }); }
        pitFns.push((t) => { pad.material.emissiveIntensity = .7 + Math.sin(t * 5 + k) * .4; });
      }
      continue;
    }
    const top = -(r.k0 + 1) * STEP_H, z0 = r.k0 * STEP_D, z1 = (r.k1 + 1) * STEP_D, d = z1 - z0, low = -(r.k1 + 1) * STEP_H;
    if (n < 16) { pitU.r.value[n].set(r.x0, r.x1, z0 - .075, z1 - .05); pitU.y.value[n] = top + .2; n++; }
    if (th.surf) {
      const N = 128, tex = canvasTex(N, N, (c) => {
        c.fillStyle = th.surf[0]; c.fillRect(0, 0, N, N);
        const R = Math.random;
        if (th.kind === 'neon') { c.strokeStyle = th.surf[2]; c.lineWidth = 2; for (let q = 0; q <= 8; q++) { c.beginPath(); c.moveTo(q * 16, 0); c.lineTo(q * 16, N); c.moveTo(0, q * 16); c.lineTo(N, q * 16); c.stroke(); } c.fillStyle = th.surf[1]; c.globalAlpha = .5; for (let q = 0; q < 10; q++) c.fillRect(R() * N, R() * N, 18, 18); }
        else if (th.kind === 'hole') { for (let q = 0; q < 6; q++) { c.strokeStyle = q % 2 ? th.surf[1] : th.surf[2]; c.globalAlpha = .5; c.lineWidth = 4; c.beginPath(); c.arc(N / 2, N / 2, 10 + q * 10, q, q + 4); c.stroke(); } }
        else { for (let q = 0; q < 46; q++) { c.globalAlpha = .25 + R() * .5; c.fillStyle = q % 3 ? th.surf[1] : th.surf[2]; c.beginPath(); c.ellipse(R() * N, R() * N, 6 + R() * 22, 3 + R() * 10, R() * 3, 0, 7); c.fill(); } }
      });
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(Math.max(1, w / 1.1), Math.max(1, d / 1.1));
      const sf = add(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map:tex, side:THREE.DoubleSide, toneMapped:false, fog:false }), cx, low - 1.5, z0 + d / 2);
      sf.rotation.x = -Math.PI / 2;
      const sp = th.kind === 'lava' ? .05 : th.kind === 'hole' ? .12 : .08;
      pitFns.push((t) => { tex.offset.set(t * sp, Math.sin(t * .6) * .1); });
    }
    const h = th.surf ? 1.6 : 5, wall = new THREE.MeshBasicMaterial({ map:grad, side:THREE.BackSide, fog:false }), none = new THREE.MeshBasicMaterial({ visible:false });
    add(new THREE.BoxGeometry(w, h, d), [wall, wall, none, new THREE.MeshBasicMaterial({ color:0x000000, side:THREE.BackSide, fog:false }), wall, wall], cx, low - h / 2, z0 + d / 2);
    for (let k = r.k0; k <= r.k1; k++) {
      const y = -(k + 1) * STEP_H + .015, za = k * STEP_D;
      for (const x of [r.x0, r.x1]) add(new THREE.BoxGeometry(.035, .03, STEP_D), rim, x, y, za + STEP_D / 2);
      if (k === r.k0) add(new THREE.BoxGeometry(w, .03, .035), rim, cx, y, za);
      if (k === r.k1) add(new THREE.BoxGeometry(w, .03, .035), rim, cx, y, za + STEP_D - .02);
    }
  }
  pitU.max = n;
}
function pitPatch(mat) {
  if (!mat || mat.userData.pit || mat.isShaderMaterial || !(mat.isMeshStandardMaterial || mat.isMeshBasicMaterial || mat.isMeshLambertMaterial || mat.isMeshPhongMaterial || mat.isMeshToonMaterial)) return;
  mat.userData.pit = true;
  const old = mat.onBeforeCompile.bind(mat), key = mat.customProgramCacheKey.bind(mat), base = key();
  mat.onBeforeCompile = (sh, r) => {
    old(sh, r);
    sh.uniforms.pitN = pitU.n; sh.uniforms.pitR = pitU.r; sh.uniforms.pitY = pitU.y;
    sh.vertexShader = 'varying vec3 vPitW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 pitP = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        pitP = instanceMatrix * pitP;
      #endif
      vPitW = (modelMatrix * pitP).xyz;`);
    sh.fragmentShader = 'varying vec3 vPitW;\nuniform int pitN;\nuniform vec4 pitR[16];\nuniform float pitY[16];\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      for (int i = 0; i < 16; i++) { if (i >= pitN) break;
        if (vPitW.x > pitR[i].x && vPitW.x < pitR[i].y && vPitW.z > pitR[i].z && vPitW.z < pitR[i].w && vPitW.y < pitY[i] && vPitW.y > pitY[i] - 9.0) discard; }`);
  };
  mat.customProgramCacheKey = () => base + '|pit';
  mat.needsUpdate = true;
}
function pitFrame(t) {
  const c = houseGroup.children[0];
  if (c !== pitPatched) { pitPatched = c; houseGroup.traverse((o) => { if (o.isMesh) [].concat(o.material).forEach(pitPatch); }); }
  const key = HZ && HZ.lv ? HZ.id + '|' + cur.house : '';
  if (key !== pitKey) { pitKey = key; pitU.max = 0; pitBuild(); }
  const on = !!key && !pv;
  pitGroup.visible = on; pitU.n.value = on ? pitU.max : 0;
  if (!on) return;
  pitFns.forEach((f) => f(t));
  props.forEach((g) => g.visible = false); stains.visible = false; gag.visible = false; lane.visible = false; record.visible = false;
  gems.forEach((g) => g.visible = false); scuffs.forEach((m) => m.visible = false); readable.visible = false;
}
/* orden por dificultad dentro de cada mundo (el último es el jefe) */
{
  const O = LEVELS.map((L, i) => ({ L, P:PITS[i + 1] }));
  const head = O.slice(0, 3), rest = O.slice(3).sort((a, b) => b.P.rate - a.P.rate);
  for (let w = 0; w < 7; w++) { const i = w * 9 + 5, j = i + 4; [rest[i], rest[j]] = [rest[j], rest[i]]; }
  O.splice(0, O.length, ...head, ...rest);
  O.forEach((o, i) => { LEVELS[i] = { ...o.L, id:i + 1, tier:i < 12 ? 'Inicio' : i < 24 ? 'Intermedio' : i < 48 ? 'Avanzado' : i < 60 ? 'Experto' : 'Leyenda', challenge:i % 4 === 3 ? 'Reto' : i % 4 === 0 ? 'Respiro' : 'Precisión' }; PITS[i + 1] = o.P; });
  // Tune actual displayed opening levels, after the legacy difficulty sort.
  // Preserve IDs, house/bottle pairs and existing saved progress.
  for (let i=0;i<10;i++) {
    const p=PITS[i+1];
    const budget=[0,0,1,1,1,1,2,2,2,3][i];
    let used=0;
    p.rows=p.rows.map((row,k)=>{
      if (!row.includes('.')) return row;
      if (used>=budget || k<2 || k>=10) return row.replace(/\./g,'#');
      used++;
      // Keep a broad solid route; trim the existing hole without adding new ones.
      const holes=[...row].map((c,j)=>c==='.'?j:-1).filter(j=>j>=0);
      const keep=new Set(holes.slice(0,i<6?2:3));
      return [...row].map((c,j)=>c==='.'&&!keep.has(j)?'#':c).join('');
    });
    p.rate=null; // historical estimate no longer applies
  }
  LEVELS.forEach((L, i) => { if (i < 3) return; const k = i % 9 === 8 ? 'Jefe' : null; if (k) L.challenge = 'Jefe'; });
}
opening.forEach((level,i)=>{
  Object.assign(LEVELS[i],{name:level.name,house:level.house,bottle:'kids',challenge:level.hint});
  PITS[i+1]=openingLayout(level);
});
setCampaign();
/* ---------- caída al pozo en cámara lenta ---------- */
var brakeLeft = 1.5; const BRAKE_MAX = 1.5;
let fallA = null, fallPts = null;
function fallClear() {
  if (fallPts) { scene.remove(fallPts.o); fallPts.o.geometry.dispose(); fallPts.o.material.dispose(); fallPts = null; }
  fallA = null;
}
function fallStart() {
  fallClear();
  const th = mode === 'extreme' ? PIT_THEMES.dark : pitThemeFor(cur.house);
  const rect = HZ?.lv ? pitRects(HZ.rows).find(r => r.ch !== 'n' && S.p[0] >= r.x0 && S.p[0] <= r.x1 && S.p[2] >= r.k0 * STEP_D - .075 && S.p[2] <= (r.k1 + 1) * STEP_D) : null;
  const floorY = rect ? -(rect.k1 + 1) * STEP_H - (th.surf ? 1.5 : 5) : S.p[1] - (th.surf ? 1.9 : 5);
  bottle.visible = true;
  fallA = { t:0, hit:false, th, floorY, rect, y0:S.p[1], p:[S.p[0], S.p[1], S.p[2]], v:[S.v[0] * .45, Math.min(S.v[1], 0) - .6, S.v[2] * .45], w:[rand(-7, 7), rand(-3, 3), rand(-7, 7)], q:new THREE.Quaternion(S.q[0], S.q[1], S.q[2], S.q[3]) };
  slowT = 0; timeScale = 1; audio.fall(th.kind);
}
function fallBurst(p, th) {
  const n = 90, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = [], C = new THREE.Color();
  for (let i = 0; i < n; i++) {
    pos.set(p, i * 3); C.set(th.fx[i % th.fx.length]); col.set([C.r, C.g, C.b], i * 3);
    const a = Math.random() * 6.283, s = rand(.5, 2.4), up = th.kind === 'hole' ? rand(-1, 1.2) : th.kind === 'water' ? rand(2.8, 6) : th.kind === 'lava' ? rand(2, 6.5) : rand(1.2, 4);
    vel.push([Math.cos(a) * s * .55, up, Math.sin(a) * s * .55]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  ambHaloTex ||= canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const glowy = ['lava', 'hole', 'neon', 'water', 'ice'].includes(th.kind);
  const m = new THREE.PointsMaterial({ size:th.kind === 'water' ? .2 : .26, vertexColors:true, map:ambHaloTex, transparent:true, depthWrite:false, blending:glowy ? THREE.AdditiveBlending : THREE.NormalBlending });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.userData.noAO = true; scene.add(o);
  fallPts = { o, vel, t:0, hole:th.kind === 'hole' };
}
function fallFrame(dt) {
  if (fallPts) {
    const P = fallPts; P.t += dt; const a = P.o.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { const v = P.vel[i]; if (!P.hole) v[1] -= 9 * dt; a.setXYZ(i, a.getX(i) + v[0] * dt, a.getY(i) + v[1] * dt, a.getZ(i) + v[2] * dt); }
    a.needsUpdate = true; P.o.material.opacity = Math.max(0, 1 - P.t / 1.5);
    if (P.t > 1.5) { scene.remove(P.o); P.o.geometry.dispose(); P.o.material.dispose(); fallPts = null; }
  }
  const A = fallA; if (!A) return;
  if (state !== 'end') return fallClear();
  A.t += dt;
  if (!A.hit) {
    const d = dt * (A.t < 1.2 ? .42 : .8);
    A.v[1] -= 30 * d; for (let i = 0; i < 3; i++) A.p[i] += A.v[i] * d;
    if (A.rect) {
      A.p[0] = clamp(A.p[0], A.rect.x0 + .02, A.rect.x1 - .02);
      A.p[2] = clamp(A.p[2], A.rect.k0 * STEP_D + .02, (A.rect.k1 + 1) * STEP_D - .02);
    }
    A.p[1] = Math.max(A.floorY + .12, A.p[1]);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(A.w[0] * d, A.w[1] * d, A.w[2] * d));
    A.q.premultiply(q).normalize();
    bottle.position.set(A.p[0], A.p[1], A.p[2]); bottle.quaternion.copy(A.q);
    $('vig').style.opacity = 0;
    if (A.p[1] <= A.floorY + .12) {
      A.hit = true; A.hitAt = A.t; S.p = [A.p[0], A.p[1], A.p[2]]; S.q = [A.q.x, A.q.y, A.q.z, A.q.w];
      fallBurst([A.p[0], A.p[1] + .1, A.p[2]], A.th);
      if(A.th.surf)bottle.visible=false;
      else {shatter(A);audio.shatter(cur.bottle)}
      $('sint').textContent='0%';audio.fallHit(A.th.kind);integrity=0;shake=breakReduced()?0:.045;
      $('vig').style.opacity = 0;
    }
  }
}
/* ---------- desbloqueos al ganar + guante por lugar ---------- */
const CONTENT_PRICE = { water:0, juice:0, wine:60, soda:70, milk:80, lager:90, honey:110, champ:130, scent:140, sand:160, oil:180, empty:200, glow:260 };
if (!Array.isArray(save.ownC)) save.ownC = [...new Set(['water', 'juice', ...Object.values(save.content || {})])];
if (!save.cleared || typeof save.cleared !== 'object') save.cleared = {};
const ownsContent = (id) => save.ownC.includes(id) || id === DEFAULT_CONTENT[cur.bottle];
function unlockOnWin(r) {
  if (!r.win || r.unlockDone || mode === 'duel') return [];
  r.unlockDone = true;
  const key = mode === 'level' ? 'L' + LEVELS[levelIdx].id : mode === 'extreme' ? 'X' + HZ.name : 'H' + cur.house;
  if (save.cleared[key]) return [];
  save.cleared[key] = 1;
  const out = [], locked = Object.keys(HOUSE_PRICE).filter((k) => !save.ownH.includes(k)).sort((a, b) => HOUSE_PRICE[a] - HOUSE_PRICE[b]);
  const h = mode !== 'extreme' && !save.ownH.includes(cur.house) ? cur.house : locked[0];
  if (h) { save.ownH.push(h); out.push(`Nuevo lugar desbloqueado: ${HOUSES[h].name}`); }
  const c = Object.keys(CONTENT_PRICE).filter((k) => !save.ownC.includes(k)).sort((a, b) => CONTENT_PRICE[a] - CONTENT_PRICE[b])[0];
  if (c) { save.ownC.push(c); out.push(`Nuevo contenido desbloqueado: ${CONTENTS[c].name}`); }
  persist();
  return out;
}
function endContentPreview() {
  if (!previewC) return;
  previewC = null; $('cprev').classList.add('hide'); buildBottle(cur.bottle); previewKey = ''; zoneKey = '';
}
function startContentPreview(id) {
  closeSheet(); previewC = id; buildBottle(cur.bottle); previewKey = '';
  $('cprevname').textContent = `${CONTENTS[id].name} · ${CONTENTS[id].info}`;
  $('cprevbuy').textContent = `Desbloquear · ${CONTENT_PRICE[id]} monedas`;
  $('cprev').classList.remove('hide');
}
$('cprevback').onclick = () => { endContentPreview(); openSheet('content'); };
$('cprevbuy').onclick = () => {
  const id = previewC;
  if (!buy(CONTENT_PRICE[id], save.ownC, id, CONTENTS[id].name)) return;
  previewC = null; $('cprev').classList.add('hide'); save.content[cur.bottle] = id; persist(); hud(); lastShot = null; ghost.count = 0; reset();
};
const GLOVE = { carpet:0xffc400, cabin:0xc0392b, beach:0x19b5c7, loft:0x4b5563, dojo:0xe4572e, marble:0x1d3a8a, castle:0x7b4fc9, springfield:0xffd90f, hogwarts:0x8c1c2c,
  paris:0x3b6fe0, tokyo:0xff6fa5, newyork:0xf2a900, egypt:0xd4a017, rio:0x22a447, ovejas:0xd81b60, volcan:0xe63b12, freezer:0xff6a1a, chocolate:0x7b3f1d,
  oro:0xe6b800, tron:0x00e5ff, cyber:0xe83dff, embrujada:0x6b7280, backrooms:0x4a2f9c, submarina:0x0f8b8d, nave:0xff7a00, dino:0x5b8c2a, rock:0x1f1f27, agujero:0x5b3fd1 };
const GLOVE_MORE = [0xff5d5d, 0xff9f1c, 0x2ec4b6, 0x3a86ff, 0x8338ec, 0x8ac926, 0xf15bb5, 0x00a896];
const gloveTarget = new THREE.Color();
function gloveFrame(dt) {
  if (HZ && !HZ.lv) gloveTarget.set(HZ.glove ?? 0xff9f1c);
  else gloveTarget.set(GLOVE[cur.house] ?? GLOVE_MORE[Object.keys(HOUSES).indexOf(cur.house) % GLOVE_MORE.length]);
  for (const m of gloveMats) m.color.lerp(gloveTarget, Math.min(1, dt * 6));
}
/* ---------- controles ---------- */
const gl = $('gl');
gl.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  audio.init(); audio.music();
  if (recorder || pv || paused) return;
  if(mode==='level'&&state==='end'&&pending&&!pending.win){
    showResult();intro=null;closeRescue();
  }
  if (replayT >= 0) { replayT = 1e9; return; }
  if (state === 'end' && !pending && !$('result').classList.contains('hide') && $('rstars').innerHTML === '' && !['run', 'infinite', 'duel', 'tour', 'relay'].includes(mode)) { reset(); return; }
  if (state !== 'aim') return;
  drag = { x:e.clientX, y:e.clientY }; placeMeter(e.clientX, e.clientY); $('hint').classList.add('hide'); gl.setPointerCapture(e.pointerId); gl.classList.add('drag');
});
gl.addEventListener('pointermove', (e) => {
  if (!e.isPrimary) return;
  if (!drag || state !== 'aim') return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  power = clamp((dy - 12) / (mobile ? Math.min(Math.max(220, innerHeight * .4), innerHeight * .46) : Math.max(220, innerHeight * .4)), 0, 1);
  const ax = Math.sign(dx) * Math.max(0, Math.abs(dx) - 18);
  angle = clamp(ax / 180 * MAX_ANGLE, -MAX_ANGLE, MAX_ANGLE);
  const ref=mode==='level'&&!practiceLink&&cur.bottle===LEVELS[levelIdx].bottle&&(assisted()?PITS[levelIdx+1].ref:opening[levelIdx]);
  if(ref&&Math.abs(power*100-ref.p)<=(assisted()?10:attempts>=2?2.5:1.1)&&Math.abs(angle*180/Math.PI-ref.a)<=(assisted()?5:attempts>=2?1.5:.7)){
    power=ref.p/100;angle=ref.a*Math.PI/180;
  }
  powerUI();
});
const up = (e) => { if (!e.isPrimary) return; gl.classList.remove('drag'); if (!drag) return; drag = null; if (power >= .02) shoot(); else { power = 0; powerUI(); } };
gl.addEventListener('pointerup', up);
gl.addEventListener('pointercancel', () => { drag = null; power = 0; powerUI(); gl.classList.remove('drag'); });
addEventListener('keydown', (e) => {
  audio.init();
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey || e.altKey || (k !== 'escape' && e.target?.closest?.('input,textarea,select,button,[contenteditable=true]'))) return;
  if (e.repeat && !k.startsWith('arrow')) return;
  if (!$('modal').classList.contains('hide')) { if (k === 'escape') $('modal').classList.add('hide'); return; }
  if (pv) { if (k === 'escape') exitPreview(); else if (k === 'arrowleft') pvStep(-1); else if (k === 'arrowright') pvStep(1); return; }
  if (recorder || paused) return;
  if (k === 'c' && !e.ctrlKey && !e.metaKey) { cycleCam(); return; }
  if (k === 'r' || (k === ' ' && state === 'end' && integrity === 0)) { e.preventDefault(); retry(); return; }
    if (k === 'enter' && state === 'end') { e.preventDefault(); next(); return; }
  if (state !== 'aim') return;
  if (k.startsWith('arrow') || k === ' ') {
    e.preventDefault(); placeMeter(innerWidth / 2 + 60, innerHeight * .6);
    if (power === 0 && lastShot) { power = lastShot.p / 100; angle = lastShot.a * Math.PI / 180; if (k !== ' ') { powerUI(); return; } }
    if (k === 'arrowup') power = clamp(power + .01, 0, 1);
    if (k === 'arrowdown') power = clamp(power - .01, 0, 1);
    if (k === 'arrowleft') angle = clamp(angle + Math.PI / 360, -MAX_ANGLE, MAX_ANGLE);
    if (k === 'arrowright') angle = clamp(angle - Math.PI / 360, -MAX_ANGLE, MAX_ANGLE);
    powerUI(); if (k === ' ') shoot();
  }
});
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); if (!directRender) composer.setSize(innerWidth, innerHeight); });

$('goal').addEventListener('click', () => $('goal').remove());
addEventListener('keydown', (e) => { const g = $('goal'); if (!g) return; e.stopImmediatePropagation(); if ([' ', 'Enter', 'Escape'].includes(e.key)) { e.preventDefault(); g.remove(); } }, true);
/* ---------- interfaz sin emojis ---------- */
{
  const RX = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|🁢)(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic})\uFE0F?|\uFE0F|\u20E3|[\u{1F3FB}-\u{1F3FF}])*[ \u00A0]?/gu;
  const NAMES = { camBtn:'Cámara', photoBtn:'Foto', brake:'Freno' };
  const clean = (n) => {
    let t = n.data;
    const p = n.parentElement;
    if (!p || p.closest('script,style')) return;
    if (p.closest('#puffN')) t = t.replace(/💨/gu, '●');
    if (p.closest('.medals')) t = t.replace(RX, '★');
    t = t.replace(RX, '');
    if (!t.trim()) { const b = p.closest('button'); if (b && NAMES[b.id] && !b.textContent.replace(RX, '').trim()) t = NAMES[b.id]; }
    if (t !== n.data) n.data = t;
  };
  const walk = (root) => {
    if (root.nodeType === 3) return clean(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), all = [];
    while (w.nextNode()) all.push(w.currentNode);
    all.forEach(clean);
  };
  walk(document.body);
  new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') clean(m.target); else m.addedNodes.forEach(walk); } })
    .observe(document.body, { subtree:true, childList:true, characterData:true });
}
$('brake').style.fontSize = '11px';
/* ---------- bucle ---------- */
const wantP = new THREE.Vector3(), wantL = new THREE.Vector3();
const slosh = { a:0, v:0, pz:0, ax:0, vx:0, px:0, body:null };
function updateCamera(dt) {
  const p = bottle.position, portrait = camera.aspect < .8;
  camera.fov = portrait ? 68 : 50;
  if(openingIndex>=0 && (state==='aim'||state==='push')){
    wantP.set(0,portrait?3.48:2.98,portrait?-3.86:-4.11);
    wantL.set(0,portrait?-1.45:-1.33,3.55);
  }
  else if (state === 'aim' || state === 'push') { wantP.set(0, portrait ? 3.15 : 2.16, portrait ? -3.05 : -2.96); wantL.set(0, portrait ? -3 : -1.9, portrait ? 2.95 : 1.72); if (portrait) camera.fov = 70; wantP.y += ORIGIN.y; wantL.y += ORIGIN.y; wantP.z += ORIGIN.z - START_Z; wantL.z += ORIGIN.z - START_Z; if (HZ) { wantP.y += portrait ? .72 : .85; wantP.z -= .42; wantL.y -= .55; } }
  else if (state === 'end' && $('result').classList.contains('campaign-victory') && !$('result').classList.contains('hide') && integrity > 0 && replayT < 0) {
    // A restrained cinematic dolly around the actual winning bottle and house.
    const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.sin(endT * .22);
    camera.fov = portrait ? 65 : 48;
    wantP.set(p.x + .65 + motion * .24, p.y + 1.25, p.z + 2.4);
    wantL.set(p.x, p.y + .18, p.z - .65);
  }
  else if (fallA) { if (!fallA.hit) { wantP.set(p.x, p.y + 1.35, p.z - 1.65); wantL.set(p.x, p.y, p.z); } else { wantP.set(p.x, p.y + 1.6, p.z - 1.8); wantL.set(p.x, p.y, p.z); } }
  else if ((doom || state==='end' && fracture) && replayT<0 && !breakReduced()) {
    const lead=clamp(S.v[2]*.12,-.22,.52),side=clamp(p.x,-1,1);
    wantP.set(side*.78,p.y+(portrait?1.6:1.09),p.z-(portrait?1.43:1.04));
    wantL.set(p.x*.94,p.y-.10,p.z+lead*.73);
  }
  else if (camMode === 1) { wantP.set(p.x < 0 ? 1.3 : -1.3, p.y + 1.05, p.z - .75); wantL.set(p.x, p.y - .1, p.z + .35); }
  else if (camMode === 2) { wantP.set(p.x * .9, p.y + .62, p.z - 1.05); wantL.set(p.x, p.y - .2, p.z + 1.2); }
  else { const dangerZoom = state==='roll'&&!calm.matches ? (integrity<25?.72:1-.17*clamp((p.z-BOTTOM_Z+1)/2,0,1)):1; wantP.set(p.x * .45 * dangerZoom, p.y + 1.55 * dangerZoom, p.z - 2.15 * dangerZoom); wantL.set(p.x * .7, p.y - .35, p.z + .8); }
  const k = 1 - Math.pow(state === 'aim' ? .02 : .006, dt);
  filmCamera(p);camPos.lerp(wantP, k); camLook.lerp(wantL, 1 - Math.pow(.001, dt));
  camera.position.copy(camPos);
  if (shake > .001) { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.x += rand(-shake, shake); camera.position.y += rand(-shake, shake); } shake *= Math.pow(.004, dt); }
  camera.lookAt(camLook); if (camera.userData.lastFov !== camera.fov) { camera.updateProjectionMatrix(); camera.userData.lastFov = camera.fov; }
}
function updateLiquid(dt) {
  if (!liquid) return;
  const active = state === 'roll' && replayT < 0;
  const vx = active ? S.v[0] : 0, vz = active ? S.v[2] : 0;
  if (slosh.body !== S || state === 'aim') {
    Object.assign(slosh,{body:S,a:0,v:0,ax:0,vx:0,px:vx,pz:vz});
  }
  const accX = clamp((vx-slosh.px)/Math.max(dt,.001),-30,30);
  const accZ = clamp((vz-slosh.pz)/Math.max(dt,.001),-30,30);
  slosh.px=vx; slosh.pz=vz;
  const ph = CONTENTS[contentOf(cur.bottle)].phys;
  const [spring,damping,response] = ph === 'honey' ? [30,11,.06] : ph === 'sand' ? [20,14,.03] : ph === 'oil' ? [48,8,.14] : ph === 'milk' ? [90,5,.24] : [90,3.5,.28];
  // Substeps keep the visual oscillator stable during fast-forward and frame spikes.
  const n=Math.max(1,Math.ceil(dt/.012)), h=dt/n;
  for(let i=0;i<n;i++){
    slosh.v+=(-spring*slosh.a-damping*slosh.v+accZ*response)*h;
    slosh.vx+=(-spring*slosh.ax-damping*slosh.vx+accX*response)*h;
    slosh.a=clamp(slosh.a+slosh.v*h,-.45,.45);
    slosh.ax=clamp(slosh.ax+slosh.vx*h,-.45,.45);
  }
  const b = BOTTLES[cur.bottle];
  liqPlane.normal.set(slosh.ax,-1,slosh.a).normalize();
  const level = bottle.position.y + b.r * (Math.max(.03,fillRatio()-(S.spilled||0)) * 2 - 1) * .8;
  liqPlane.constant = -(liqPlane.normal.x * bottle.position.x + liqPlane.normal.y * level + liqPlane.normal.z * bottle.position.z);
  liquid.update(clock);
}

let last = performance.now(), clock = 0, firstFrameRendered = false;
document.addEventListener('visibilitychange', () => { last = performance.now(); accum = 0; });
const perf = { t:0, n:0, level:0, warm:2 };
const directRender = DIRECT_RENDER || !FULL_EFFECTS;
function autoQuality(dt) {
  if (document.hidden || dt > .5 || perf.level >= 3 || recorder || QUALITY_MODE !== 'auto') return;
  if (perf.warm > 0) { perf.warm -= dt; return; }
  perf.t += dt; perf.n++;
  if (perf.t < 3) return;
  if (perf.n / perf.t < (save.fps===30?25:38)) {
    perf.level++;
    const r = Math.min(renderer.getPixelRatio(), [0.85, 0.7, 0.6][perf.level - 1]);
    renderer.setPixelRatio(r); if (!directRender) composer.setPixelRatio(r);
    if (perf.level >= 2) renderer.shadowMap.enabled = false;
    perf.warm = 1.5;
  }
  perf.t = 0; perf.n = 0;
}
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || paused) { last = now; accum = 0; return; }
  if(save.fps&&now-last<1000/save.fps-1)return;
  autoQuality((now - last) / 1000);
  const raw = Math.min((now - last) / 1000, softwareGL?.12:.05); last = now; clock += raw;
  if (slowT > 0) { slowT -= raw; if (slowT <= 0) timeScale = 1; }
  const dt = raw * timeScale * (ff && state === 'roll' ? 3 : 1);
  if (hitstop > 0) hitstop = Math.max(0, hitstop - raw);

  if (state === 'push') { launchT += raw; if (launchT > .13) launch(); }
  if (state === 'roll') {
    accum += dt;
    let physicsSteps = 0;const maxTicks=softwareGL?58:24;
    while (accum >= DT && state === 'roll' && !doom && hitstop <= 0 && physicsSteps++ < maxTicks) { accum -= DT; simStep(); }
    if (physicsSteps >= maxTicks) accum = 0;
    if (!doom) syncBottle();
    if (!frames.length || S.t - frames[frames.length - 1].t >= 1/60) {
      frames.push({ t:S.t, p:S.p.slice(), q:S.q.slice() });
      // Avoid unbounded recording if a shot remains active unusually long.
      if (frames.length > 1800) frames.shift();
    }
    if (state === 'roll' && !doom) audio.roll(Math.hypot(...S.v), S.grounded, cur.bottle, cur.house); else audio.stopMotion();
    $('sstep').textContent = Math.min(NUM_STEPS, S.maxStep) + '/' + NUM_STEPS;
    if (S.maxStep > hiStep) { const nowStep = performance.now(); speedCombo = Math.min(2.5, speedCombo + (lastStepAt && nowStep - lastStepAt < 850 ? .12 : .03)); lastStepAt = nowStep; hiStep = S.maxStep; if (hiStep === NUM_STEPS && integrity > 0) { slowT = .35; timeScale = .45; toast('¡Abajo!', '#8fe3b8'); } }
  }
  if (replayT >= 0 && frames.length) {
    replayT += raw * (save.view===6&&S.breakEnergy&&replayT>frames.at(-1).t-.28?.18:.55);replayAudio();
    let lo = 0, hi = frames.length - 1; while (lo < hi) { const mid = (lo + hi) >>> 1; if (frames[mid].t < replayT) lo = mid + 1; else hi = mid; } const i = lo;
    bottle.position.set(...frames[i].p); bottle.quaternion.set(...frames[i].q);
    if(replayT>=frames.at(-1).t&&S.breakEnergy&&!fracture){shatter();audio.shatter(cur.bottle)}
    if (replayT > frames[frames.length - 1].t + .5) finishMovie();
  }
  if (state === 'end') { endT += raw; if (pending && endT > pending.delay && (!fallA || (fallA.hit && fallA.t - fallA.hitAt >= .65))) showResult(); }

  fallFrame(raw); juiceFrame(raw, clock); gagFrame(dt); readableFrame(clock); xtFrame(raw, clock); gloveFrame(raw);
  updateFx(dt); updatePuffs(dt); updateLiquid(Math.max(dt, .001));
  activeObstacles.forEach((o,i)=>{ if(!o.hit){ o.obj.rotation.y += raw*(o.type==='spinner'?2.8:0.7); o.obj.position.y=o.obj.userData.baseY+Math.sin(clock*2.2+o.phase)*.045; } else { o.obj.visible=false; } });
  if (state === 'roll') { $('tension').style.opacity = .95; $('tensionFill').style.transform = `scaleX(${clamp((100-integrity)/100,0,1)})`; $('danger').style.opacity = integrity < 25 ? .35 + Math.sin(clock*18)*.25 : 0; }
  else if (state !== 'end') { $('tension').style.opacity = 0; $('danger').style.opacity = 0; }
  const b = BOTTLES[cur.bottle];
  animateHand(clock);
  updateBalloons(clock);updateCat(raw,clock);miloFrame();showProps(replayT>=0?replayT:S.t+(state==='end'?endT:0));
  for (const f of houseAnim) f(clock);
  flames.forEach((f, i) => f.scale.set(1 + Math.sin(clock * 17 + i) * .12, 1 + Math.sin(clock * 23 + i * 2.3) * .25 + rand(-.08, .08), 1));
  updatePreview(); aim.visible = false;
  if (aim.visible) {
  aim.position.set(0, .012, START_Z); aim.rotation.y = angle;
  aimMat.color.setHSL(lerp(.4, 0, power), .8, .65);
  aim.children.forEach((d, i) => { d.position.z = b.r + .12 + ((i + (clock * 2) % 1) * .1) * (.4 + power * .9); d.visible = i < 2 + power * 7; });
  }
  if (state === 'aim') bottle.quaternion.set(0, Math.sin(angle / 2), 0, Math.cos(angle / 2));

  coins.forEach((c, i) => { c.rotation.y = clock * 2 + i; });
  target.scale.setScalar(1 + Math.sin(clock * 3) * .03);
  const sk = SKINS.find((s) => s.id === save.trail);
  const burning = mode !== 'level' && mode !== 'zen' && save.streak >= 3, tc = mode === 'zen' ? null : burning ? 0xff5a14 : sk?.trail;
  trail.visible = !!tc;
  if (tc) {
    trail.material.color.set(tc);
    if (state === 'roll') { trailPts.unshift(S.p.slice()); trailPts.length = Math.min(trailPts.length, 24); } else trailPts.pop();
    trail.count = trailPts.length;
    trailPts.forEach((p, i) => trail.setMatrixAt(i, M.makeScale(1 - i / 26, 1 - i / 26, 1 - i / 26).setPosition(...p)));
    trail.instanceMatrix.needsUpdate = true;
  }
  if (dust.visible) {
  const d = dustGeo.attributes.position;
  for (let i = 0; i < d.count; i++) { let y = d.getY(i) + raw * .05; if (y > 1.5) y = -4; d.setY(i, y); d.setX(i, d.getX(i) + Math.sin(clock + i) * raw * .02); }
  d.needsUpdate = true;
  }

  if (pv) previewFrame(raw); else { updateCamera(raw); introFrame(raw); }
  if(openingIndex===6){
    const toy=oddProps.getObjectByName('toy');
    if(toy)toy.position.x=toyX(replayT>=0?replayT:S.t);
  }
  updateFireworks(raw);
  $('ff').classList.add('hide');
  if (state !== 'roll') braking = false;
  $('brk').classList.toggle('on', state === 'roll'); $('brk').classList.toggle('low', brakeLeft < .45); $('brkf').style.width = (brakeLeft / BRAKE_MAX * 100) + '%';
  $('midretry').classList.toggle('hide', !canMidRetry());
  pitFrame(clock);
  film.uniforms.time.value = clock % 10;
  guideFrame();directorFrame();lifeFrame(raw);
  if(renderGate.ready()){
    const turn=opening[openingIndex]?.turn;
    const restore=turn && alignTrack(turn);
    try{ if (directRender) renderer.render(scene, camera); else composer.render();drawClip(); }
    finally{if(restore)restore()}
    renderGate.submitted();measureDraw(now);
  }
  window.PulsoCinema?.onFrame?.({state,power,angle,step:S.maxStep,totalSteps:NUM_STEPS,integrity});
  if (!firstFrameRendered) { firstFrameRendered = true; window.__bootOK?.(); }
}

try {
  document.fonts?.ready.then(() => { if (state === 'aim') buildBottle(cur.bottle); }).catch((e) => console.warn('Fuentes opcionales:', e));
  if(challenge){
    practiceLink=true;levelIdx=challenge.i;levelBottle[levelIdx]=challenge.id;
    document.querySelector('[data-open="home"]').textContent='Salir del reto';
  }
  loadLevel(levelIdx);
  $('goal')?.remove();
  if (save.seen) $('hint').classList.add('hide');
  window.__game = { shot:(p, a = 0) => { power = p; angle = a; shoot(); }, ref:() => refOf(cur.house, cur.bottle), info:() => ({ state, breaking:!!(doom||fracture||fallA), integrity, got, end:S.p, step:S.maxStep }), level:(i) => { closeSheet(); loadLevel(i); }, save, mode:(m) => { closeSheet(); startMode(m); }, content:(c) => { save.content[cur.bottle] = c; reset(); }, open:openSheet, setup:(h, b) => { closeSheet(); mode = 'free'; setup(h, b); }, sim:(k) => { for (let i = 0; i < k && state === 'roll'; i++) simStep(); syncBottle(); }, hud };
  requestAnimationFrame(frame);
} catch (err) {
  console.error('Error al armar la escalera:', err);
  window.__bootFail?.('No se pudo armar este escenario.', err?.message || err);
}

