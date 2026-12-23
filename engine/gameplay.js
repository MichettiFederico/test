
/* ---------- monedas, diana, estela y mano ---------- */
const coinMat = std(0xffcc4d, .22, 1, { emissive:0xb87400, emissiveIntensity:.55 });
const coins = [0, 1, 2].map(() => {
  const g = new THREE.Group();
  mesh(new THREE.TorusGeometry(.13, .025, 12, 32), coinMat, 0, 0, 0, g);
  mesh(new THREE.CylinderGeometry(.075, .075, .025, 6), coinMat, 0, 0, 0, g).rotation.x = Math.PI / 2;
  scene.add(g); return g;
});
const target = new THREE.Group(); scene.add(target);
[[.5, .55, 0x8fe3b8], [.3, .34, 0xfff1cf], [.001, .18, 0xffc966]].forEach(([a, b, c], i) => {
  const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 56), new THREE.MeshBasicMaterial({ color:c, transparent:true, opacity:.75, depthWrite:false }));
  m.rotation.x = -Math.PI / 2; m.position.y = i * .001; m.userData.noAO = true; target.add(m);
});
const trailMat = new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:.3, depthWrite:false });
const ghost = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 8, 6), trailMat, 400);
ghost.count = 0; ghost.frustumCulled = false; ghost.userData.noAO = true; scene.add(ghost);
const trail = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color:0xff7a2f, transparent:true, opacity:.65, depthWrite:false, blending:THREE.AdditiveBlending }), 24);
trail.frustumCulled = false; trail.userData.noAO = true; scene.add(trail);
let trailPts = [];
const M = new THREE.Matrix4();
function setGhost(path) { ghost.count = Math.min(400, path.length); for (let i = 0; i < ghost.count; i++) ghost.setMatrixAt(i, M.makeTranslation(...path[i])); ghost.instanceMatrix.needsUpdate = true; }

const aim = new THREE.Group(); scene.add(aim);
const aimMat = new THREE.MeshBasicMaterial({ color:0x8fe3b8, transparent:true, opacity:.85, depthWrite:false });
for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.ConeGeometry(.045 - i * .002, .09, 3), aimMat); d.rotation.x = Math.PI / 2; d.scale.z = .15; d.userData.noAO = true; aim.add(d); }

const preview = new THREE.InstancedMesh(new THREE.SphereGeometry(.036, 10, 8), new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:.9, depthWrite:false, depthTest:false }), 90);
preview.count = 0; preview.frustumCulled = false; preview.renderOrder = 5; preview.userData.noAO = true; scene.add(preview);
let previewKey = '', previewUpdatedAt = -Infinity;
const previewColor = new THREE.Color(), previewMatrix = new THREE.Matrix4(), previewVector = new THREE.Vector3();
// hasta qué escalón se adelanta la guía: cuanto más difícil, menos ayuda
const guideSteps = () => mode==="level"&&!practiceLink&&levelFails[levelIdx]>=helpAfter ? 12 : mode === 'level' ? (levelIdx < 4 ? 6 : levelIdx < 8 ? 4 : 3) : mode === 'run' ? 3 : 4;
function updatePreview() {
  if (state !== 'aim' || power < .02) { preview.count = 0; previewKey = ''; previewUpdatedAt = -Infinity; return; }
  const pw = Math.round(power * 100), deg = Math.round(angle * 360 / Math.PI) / 2, key = [pw, deg, cur.house, cur.bottle, contentOf(cur.bottle), mode, levelIdx, ORIGIN.z, zone?.lo, zone?.hi, HZ?.id].join();
  if (key === previewKey) return;
  const now = performance.now();
  if (now - previewUpdatedAt < (LOW_POWER ? 100 : 50)) return;
  previewUpdatedAt = now;
  previewKey = key;
  const { b, h } = effective(cur.house, cur.bottle, contentOf(cur.bottle)), B = newBody(b, pw / 100, wildAngle(pw, deg * Math.PI / 180)), max = guideSteps(), pts = [];
  let lx = B.p[0], lz = B.p[2], last = B.p[1];
  for (let i = 0; i < 2000 && pts.length < 90; i++) {
    const impact = physStep(B, b, h);
    if (openingOverload(B, impact)) break;
    if (B.maxStep > max || B.still > .2 || (HZ && hzFell(B))) break;
    if (Math.hypot(B.p[0] - lx, B.p[1] - last, B.p[2] - lz) > .17) { lx = B.p[0]; last = B.p[1]; lz = B.p[2]; if (lz > ORIGIN.z + .35) pts.push([lx, last + .05, lz]); }
  }
  const col = previewColor.set(zoneColor(pw)), m = previewMatrix, v = previewVector;
  pts.forEach((q, i) => { const k = 1 - .65 * i / pts.length; m.makeScale(k, k, k).setPosition(v.set(...q)); preview.setMatrixAt(i, m); });
  preview.material.color.copy(col); preview.count = pts.length; preview.instanceMatrix.needsUpdate = true;
}

const hand = new THREE.Group(); scene.add(hand);
const gloveMats = [];
const handRig = { wrist:null, fingers:[], thumb:[] };
{
  // coordenadas: muñeca en el origen, dedos hacia +z, palma hacia abajo, pulgar hacia +x
  const bones = [], caps = [], nails = [];
  const newBone = (pos, parent, parentPos) => { const b = new THREE.Bone(); b.position.set(pos[0] - (parentPos?.[0] || 0), pos[1] - (parentPos?.[1] || 0), pos[2] - (parentPos?.[2] || 0)); parent?.add(b); bones.push(b); return b; };
  const cap = (a, b, ra, rb, bone, kind = 'palm') => caps.push({ a, b, ra, rb, bone, kind });
  const wrist = handRig.wrist = newBone([0, 0, 0]);
  cap([.03, 0, -.1], [.035, 0, .04], .058, .056, 0, 'wrist'); cap([-.03, 0, -.1], [-.035, 0, .04], .058, .054, 0, 'wrist');
  [[.092, .182, .2, [.064, .05, .04], .0335], [.031, .198, .05, [.072, .056, .044], .035], [-.032, .19, -.1, [.067, .052, .042], .0335], [-.09, .166, -.27, [.053, .042, .036], .0305]].forEach(([x, z, splay, len, r]) => {
    cap([x * .42, .002, .02], [x, .004, z], .031, r * 1.08, 0);
    let pos = [x, .004, z], parent = wrist, parentPos = [0, 0, 0];
    const chain = [];
    len.forEach((l, k) => {
      const bone = newBone(pos, parent, parentPos), id = bones.length - 1, end = [pos[0] + splay * l, pos[1], pos[2] + l];
      cap(pos, end, r * [1, .99, .98][k], r * [.99, .98, .97][k], id, k === 2 ? 'tip' : 'finger');

      chain.push(bone); parent = bone; parentPos = pos; pos = end;
    });
    handRig.fingers.push(chain);
  });
  // eminencias de la palma y pulgar
  cap([.038, 0, .03], [.072, 0, .105], .046, .04, 0); cap([-.058, -.006, .025], [-.075, -.004, .13], .046, .04, 0); cap([0, 0, .03], [0, .002, .14], .06, .055, 0);
  {
    const pts = [[.082, .004, .068], [.146, .006, .106], [.19, .007, .136], [.226, .008, .162]], rad = [.035, .033, .032, .031];
    let parent = wrist, parentPos = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const bone = newBone(pts[k], parent, parentPos), id = bones.length - 1;
      cap(pts[k], pts[k + 1], rad[k], rad[k + 1], id, k === 2 ? 'tip' : 'finger');

      handRig.thumb.push(bone); parent = bone; parentPos = pts[k];
    }
  }
  const along = (px, py, pz, c) => {
    const bx = c.b[0] - c.a[0], by = c.b[1] - c.a[1], bz = c.b[2] - c.a[2], qx = px - c.a[0], qy = py - c.a[1], qz = pz - c.a[2];
    const h = clamp((qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
    return [Math.sqrt((qx - bx * h) ** 2 + (qy - by * h) ** 2 + (qz - bz * h) ** 2) - (c.ra + (c.rb - c.ra) * h), h];
  };
  // superficie continua a partir de un campo de distancias
  const N = 100, C = [.02, -.01, .12], HALF = .32, K = .009;
  const mc = new MarchingCubes(N, new THREE.MeshBasicMaterial(), false, false, 120000);
  mc.isolation = 0;
  const field = new Float32Array(N * N * N).fill(.1);
  const toCell = (v, axis) => clamp(Math.round(((v - C[axis]) / HALF + 1) * N / 2), 0, N - 1);
  for (const c of caps) {
    const m = Math.max(c.ra, c.rb) + .03;
    const lo = [0, 1, 2].map((a) => toCell(Math.min(c.a[a], c.b[a]) - m, a)), hi = [0, 1, 2].map((a) => toCell(Math.max(c.a[a], c.b[a]) + m, a));
    for (let z = lo[2]; z <= hi[2]; z++) for (let y = lo[1]; y <= hi[1]; y++) for (let x = lo[0]; x <= hi[0]; x++) {
      const i = x + N * y + N * N * z;
      const e = along(C[0] + (x / (N / 2) - 1) * HALF, C[1] + (y / (N / 2) - 1) * HALF, C[2] + (z / (N / 2) - 1) * HALF, c)[0];
      const d = field[i], h = clamp(.5 + .5 * (e - d) / K, 0, 1);
      field[i] = e + (d - e) * h - K * h * (1 - h);
    }
  }
  for (let i = 0; i < field.length; i++) mc.field[i] = -field[i] * 100;
  mc.update();
  const count = mc.geometry.drawRange.count;
  const pos = mc.geometry.attributes.position.array.slice(0, count * 3), nrm = mc.geometry.attributes.normal.array.slice(0, count * 3);
  const col = new Float32Array(count * 3), si = new Uint16Array(count * 4), sw = new Float32Array(count * 4);
  const base = new THREE.Color(0xffc400), red = new THREE.Color(0xc4695a), pale = new THREE.Color(0xd8a68a), dark = new THREE.Color(0x9c6046), tmp = new THREE.Color();
  const ds = new Float32Array(caps.length), hs = new Float32Array(caps.length), w = new Float32Array(bones.length);
  for (let v = 0; v < count; v++) {
    const x = pos[v * 3] = C[0] + pos[v * 3] * HALF, y = pos[v * 3 + 1] = C[1] + pos[v * 3 + 1] * HALF, z = pos[v * 3 + 2] = C[2] + pos[v * 3 + 2] * HALF;
    let best = 0;
    for (let k = 0; k < caps.length; k++) { [ds[k], hs[k]] = along(x, y, z, caps[k]); if (ds[k] < ds[best]) best = k; }
    w.fill(0);
    for (let k = 0; k < caps.length; k++) if (ds[k] - ds[best] < .04) w[caps[k].bone] += Math.exp(-(ds[k] - ds[best]) / .007);
    const top = Array.from(w.keys()).sort((a, b) => w[b] - w[a]).slice(0, 4), sum = top.reduce((a, b) => a + w[b], 0);
    top.forEach((b, k) => { si[v * 4 + k] = b; sw[v * 4 + k] = w[b] / sum; });
    tmp.copy(base);
    col[v * 3] = tmp.r; col[v * 3 + 1] = tmp.g; col[v * 3 + 2] = tmp.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  geo.normalizeNormals();
  const skinProps = { roughness:.3, clearcoat:.85, clearcoatRoughness:.22, envMapIntensity:.55 };
  const skin = new THREE.MeshPhysicalMaterial({ ...skinProps, color:0xffc400 });
  gloveMats.push(skin);
  const mesh3d = new THREE.SkinnedMesh(geo, skin);
  mesh3d.castShadow = mesh3d.receiveShadow = true; mesh3d.frustumCulled = false;
  mesh3d.add(wrist); mesh3d.updateMatrixWorld(true); mesh3d.bind(new THREE.Skeleton(bones));
  hand.add(mesh3d);
  const nail = new THREE.MeshPhysicalMaterial({ color:0xcf9285, roughness:.24, clearcoat:1, envMapIntensity:.6 });
  for (const q of nails) { const m = mesh(new THREE.SphereGeometry(1, 18, 12), nail, ...q.p, q.bone, false); m.scale.set(...q.s); m.rotation.y = q.yaw; }
  // antebrazo: sale hacia atrás y a la derecha, como el brazo de quien empuja
  const arm = new THREE.Group(); arm.position.set(0, 0, -.07); hand.add(arm);
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-.36, .14, -.92).normalize());
  const tube = (r0, r1, z0, z1, mat) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, z1 - z0, 40, 1, true), mat, 0, 0, -(z0 + z1) / 2, arm); m.rotation.x = Math.PI / 2; return m; };
  const forearm = new THREE.MeshPhysicalMaterial({ ...skinProps, color:0xffc400 });
  gloveMats.push(forearm);
  const a = tube(.078, .086, 0, .2, forearm); a.scale.set(1.2, 1, .82);
  mesh(new THREE.SphereGeometry(.078, 32, 20), forearm, 0, 0, 0, arm).scale.set(1.2, .82, 1);
  mesh(new THREE.SphereGeometry(.086, 32, 20), forearm, 0, 0, -.2, arm).scale.set(1.2, .82, .45);
}
// pose: inclinación de la muñeca y flexión de los dedos
function poseHand(pitch, curl) {
  handRig.wrist.rotation.x = pitch;
  handRig.fingers.forEach((f, i) => f.forEach((b, k) => { b.rotation.x = curl * [.75, 1.05, .8][k] * [.9, 1, 1.08, 1.18][i]; }));
  handRig.thumb[0].rotation.set(curl * .08, -curl * .06, 0); handRig.thumb[1].rotation.x = curl * .1; handRig.thumb[2].rotation.x = curl * .1;
}
// impulso → empujón → acompañamiento → retirada
function animateHand(clock) {
  const b = BOTTLES[cur.bottle];
  hand.visible = state === 'aim' || state === 'push' || (state === 'roll' && S.t < .7);
  if (!hand.visible) return;
  const p = power, ease = (u) => u * u * (3 - 2 * u);
  let off, lift = 0, pitch, curl;
  if (state === 'aim') { const br = Math.sin(clock * 1.8); off = -.135 - .2 * p; lift = .02 * p + br * .003; pitch = -.56 - .3 * p; curl = .36 - .24 * p + br * .012; }
  else if (state === 'push') { const u = clamp(launchT / .13, 0, 1) ** 2; off = lerp(-.135 - .2 * p, 0, u); lift = lerp(.02 * p, 0, u); pitch = lerp(-.56 - .3 * p, -.5, u); curl = lerp(.36 - .24 * p, .32, u); }
  else if (S.t < .2) { const u = 1 - (1 - S.t / .2) ** 2; off = u * (.07 + .2 * p); pitch = lerp(-.5, -.1, u); curl = lerp(.32, .02, u); }
  else { const u = ease((S.t - .2) / .5); off = lerp(.07 + .2 * p, -.55, u); lift = u * .14; pitch = lerp(-.1, -.45, u); curl = lerp(.02, .3, u); }
  poseHand(pitch, curl);
  const z = -(.72 * b.r + .17) + off, y = 1.7 * b.r - .065 + lift;
  hand.position.set(Math.sin(angle) * z, ORIGIN.y + y, ORIGIN.z + Math.cos(angle) * z);
  hand.rotation.y = angle;
}

/* ---------- polvo y marcas que dejan los golpes ---------- */
const puffTex = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const puffs = Array.from({ length:40 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:puffTex, transparent:true, opacity:0, depthWrite:false })); sp.userData.noAO = true; sp.visible = false; scene.add(sp); return { sp, life:0, v:new THREE.Vector3() }; });
let puffI = 0;
const PUFF = { carpet:0xd9b4a0, oak:0xd8b48a, beach:0xf0e2c0, concrete:0xc4c6cc, marble:0xffffff, stone:0xb5ab9a, tatami:0xd8d2a0 };
function impactFx(k) {
  if (!S.hitOffset || !S.hitNormal) return;
  const x = S.p[0] + S.hitOffset[0], y = S.p[1] + S.hitOffset[1], z = S.p[2] + S.hitOffset[2], color = PUFF[HOUSES[cur.house].tex];
  for (let i = 0; i < 3 + k * 8; i++) {
    const q = puffs[puffI++ % puffs.length];
    q.sp.position.set(x + rand(-.22, .22), y + .02, z + rand(-.06, .06)); q.sp.material.color.setHex(color); q.sp.visible = true; q.life = 1; q.k = k;
    q.v.set(rand(-.5, .5), rand(.1, .5), rand(-.3, .5));
  }
  if (S.hitNormal[1] > .9 && k > .35) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(.06, 14), new THREE.MeshBasicMaterial({ color:0x1a0f08, transparent:true, opacity:Math.min(.4, k * .35), depthWrite:false }));
    m.rotation.x = -Math.PI / 2; m.scale.set(rand(1.6, 2.6), rand(.35, .6), 1); m.position.set(x, surfaceY(z) + .004, z); m.userData.noAO = true; houseGroup.add(m); scuffs.push(m);
    if (scuffs.length > 30) { const old = scuffs.shift(); houseGroup.remove(old); old.geometry.dispose(); old.material.dispose(); }
  }
}
function updatePuffs(dt) {
  for (const q of puffs) {
    if (!q.sp.visible) continue;
    q.life -= dt * 1.7; if (q.life <= 0) { q.sp.visible = false; continue; }
    q.sp.position.addScaledVector(q.v, dt); q.v.multiplyScalar(1 - dt * 2);
    q.sp.scale.setScalar(.08 + (1 - q.life) * .38); q.sp.material.opacity = q.life * Math.min(.45, .15 + q.k * .3);
  }
}

/* ---------- globos para reventar ---------- */
const BALLOON_COLORS = [0xff5d73, 0x4fc3ff, 0xffd23f, 0x7ee08a];
const balloons = BALLOON_COLORS.map((c) => {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ color:c, roughness:.18, clearcoat:1, emissive:c, emissiveIntensity:.12 });
  mesh(new THREE.SphereGeometry(.115, 28, 20), mat, 0, 0, 0, g, false).scale.y = 1.18;
  mesh(new THREE.ConeGeometry(.025, .045, 10), mat, 0, -.15, 0, g, false);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -.17, 0), new THREE.Vector3(.02, -.27, 0), new THREE.Vector3(-.01, -.36, 0)]), new THREE.LineBasicMaterial({ color:0xfdf6ea }));
  line.userData.noAO = true; g.add(line); g.visible = false; scene.add(g); return { g, y:0, color:c };
});
function placeBalloons(ref) {
  const pts = [[0, .16, .05], ...ref.coins, [ref.target[0], surfaceY(ref.target[1]) + .16, ref.target[1]]];
  balloons.forEach((b, i) => {
    const a = pts[i], c = pts[i + 1], side = (i % 2 ? 1 : -1) * (i === 1 || i === 2 ? .04 : .3);
    b.g.position.set(clamp((a[0] + c[0]) / 2 + side, -1.4, 1.4), 0, (a[2] + c[2]) / 2);
    b.homeX=b.g.position.x;
    b.y = surfaceY(b.g.position.z) + .34; b.g.position.y = b.y; b.g.visible = true;
  });
}
function updateBalloons(clock) {
  balloons.forEach((b, i) => {
    if (!b.g.visible) return;
    b.g.position.y = b.y + Math.sin(clock * 2 + i * 1.7) * .03; b.g.rotation.z = Math.sin(clock * 1.3 + i) * .12;
    const p = b.g.position;
    if(fracture&&!breakReduced()&&Math.abs(p.z-S.p[2])<1.1&&Math.abs(b.homeX-S.p[0])<.6){
      const push=1-Math.exp(-endT*6);
      p.x=b.homeX+Math.sign(b.homeX-S.p[0]||1)*push*.55;
      p.y+=push*.47;
    }
    if (state === 'roll' && Math.hypot(S.p[0] - p.x, S.p[1] - p.y, S.p[2] - p.z) < .42) popBalloon(b);
  });
}
function popBalloon(b) {
  b.g.visible = false;
  const mat = std(b.color, .4, 0, { emissive:b.color, emissiveIntensity:.3, side:THREE.DoubleSide }), geo = new THREE.PlaneGeometry(.05, .035);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(geo, mat); m.position.copy(b.g.position); fx.add(m); debris.push({ m, v:new THREE.Vector3(rand(-1.6, 1.6), rand(.2, 2.6), rand(-1.2, 2)), w:new THREE.Vector3(rand(-12, 12), rand(-12, 12), rand(-12, 12)) }); }
  if (audio.ctx && audio.on) { const t = audio.ctx.currentTime; audio.burst(t, .07, .5, 1800, 'highpass'); audio.tone(300 + rand(0, 80), t, .09, .2); }
  trick('¡Globo!', 70); mission('balloon');
}

/* ---------- el gato de la casa ---------- */
const cat = new THREE.Group(); scene.add(cat);
const catParts = { tail:[], head:null, eyes:[] };
{
  const fur = std(0xe08a34, .95), dark = std(0xb4611f, .95), white = std(0xfff2e0, .95), black = std(0x1a120c, .3), pink = std(0xf08f8f, .7);
  const ball = (r, mat, x, y, z, parent = cat, sx = 1, sy = 1, sz = 1) => { const m = mesh(new THREE.SphereGeometry(r, 24, 18), mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; };
  ball(.15, fur, 0, .17, .02, cat, .95, 1.15, 1.05); ball(.11, white, 0, .18, -.075, cat, .8, 1.15, .7);
  for (const x of [-.065, .065]) { ball(.042, white, x, .035, -.13, cat, 1, .8, 1.3); ball(.085, fur, x * 1.6, .085, .05, cat, .8, 1, 1.15); }
  const head = catParts.head = new THREE.Group(); head.position.set(0, .39, -.05); cat.add(head);
  ball(.115, fur, 0, 0, 0, head, 1.08, .94, .95); ball(.05, white, 0, -.035, -.09, head, 1.3, .8, .8);
  ball(.014, pink, 0, -.012, -.13, head);
  for (const x of [-.047, .047]) { const e = ball(.026, std(0x8fe36a, .2, 0, { emissive:0x3a6a20, emissiveIntensity:.6 }), x, .022, -.095, head); ball(.012, black, x, .022, -.118, head, .7, 1.4, 1); catParts.eyes.push(e); }
  for (const x of [-.072, .072]) { const ear = mesh(new THREE.ConeGeometry(.048, .095, 16), fur, x, .112, 0, head); ear.rotation.z = -x * 4; const inner = mesh(new THREE.ConeGeometry(.026, .06, 12), pink, x, .108, -.022, head); inner.rotation.z = -x * 4; }
  for (const y of [.08, .055]) ball(.03, dark, 0, y, -.082, head, 2, .22, .5);
  for (let i = 0; i < 9; i++) catParts.tail.push(ball(.042 - i * .0022, i > 6 ? white : i % 2 ? dark : fur, 0, 0, 0));
  cat.scale.setScalar(1.35);
}
const catState = { jump:0, mood:0 };
function meow(happy) {
  if (!audio.ctx || !audio.on) return;
  const c = audio.ctx, t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 5;
  o.frequency.setValueAtTime(happy ? 520 : 700, t); o.frequency.linearRampToValueAtTime(happy ? 760 : 900, t + .12); o.frequency.exponentialRampToValueAtTime(happy ? 430 : 300, t + .5);
  f.frequency.setValueAtTime(1100, t); f.frequency.linearRampToValueAtTime(happy ? 1900 : 2600, t + .15); f.frequency.linearRampToValueAtTime(900, t + .5);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .04); g.gain.exponentialRampToValueAtTime(.001, t + .55);
  o.connect(f); f.connect(g); g.connect(audio.out); g.connect(audio.verb); o.start(t); o.stop(t + .6);
}
function updateCat(dt, clock) {
  const floorY = -NUM_STEPS * STEP_H, b = bottle.position;
  if (state === 'roll' && !catState.jump && Math.hypot(b.x - cat.position.x, b.z - cat.position.z) < .8) { catState.jump = .001; meow(false); }
  let h = 0;
  if (catState.jump) { catState.jump += dt / .65; if (catState.jump >= 1) catState.jump = 0; else h = Math.sin(catState.jump * Math.PI) * .75; }
  catState.mood = Math.max(0, catState.mood - dt);
  if (catState.mood > 0 && !catState.jump) h = Math.abs(Math.sin(clock * 9)) * .12;
  cat.position.set(-STAIR_W / 2 + .42, floorY + h, END_Z - .65);
  catParts.head.rotation.set(Math.sin(clock * .7) * .06, clamp(Math.atan2(cat.position.x - b.x, cat.position.z - b.z) * .7, -.7, .7), Math.sin(clock * .5) * .08);
  const blink = (clock % 3.7) < .12 ? .12 : 1; catParts.eyes.forEach((e) => e.scale.y = blink);
  catParts.tail.forEach((m, i) => { const k = i / 8; m.position.set(.11 + k * .17 + Math.sin(clock * 2.4 + k * 2.5) * .05 * k, .05 + k * k * .3, .09 - k * .08); });
}

/* ---------- estado ---------- */
const camPos = new THREE.Vector3(0, 2.55, -3.05), camLook = new THREE.Vector3(0, -1.35, 1.8);
let S = null, state = 'aim', cur = { house:'rio', bottle:'kids' };
let mode = 'level', levelIdx = clamp((save.level || 1) - 1, 0, LEVEL_CAP - 1), run = null;
let power = 0, angle = 0, lastShot = null, integrity = 100, armed = 0, got = [false, false, false], attempts = 0;
let victoryImpacts = 0, victoryMultiplier = 1;
/* ---------- botella de rescate: si un nivel se pone difícil se puede comprar otra y usarla solo en ese nivel ---------- */
const RESCUE_AFTER = 4;          // fallos seguidos en el mismo nivel antes de ofrecerla
const levelBottle = {};          // índice de nivel -> botella elegida solo para ese nivel (no se guarda en el progreso)
const levelFails = {};           // índice de nivel -> fallos seguidos
const bottleOf = (i) => levelBottle[i] || LEVELS[i].bottle;
const closeRescue = () => document.getElementById('pulso-rescue')?.remove();
function rescueOptions() {
  const now = BOTTLES[cur.bottle];
  return Object.keys(BOTTLE_PRICE)
    .filter((id) => id !== cur.bottle && id !== 'bomb' && !BOTTLES[id].wobble && BOTTLES[id].brk > now.brk)
    .sort((a, b) => BOTTLES[b].brk - BOTTLES[a].brk).slice(0, 3);
}
function useRescueBottle(id) {
  closeRescue();
  levelBottle[levelIdx] = id; levelFails[levelIdx] = 0;
  setup(LEVELS[levelIdx].house, id);
  toast(`Ahora jugás con ${BOTTLES[id].name}`, '#8fe3b8');
}
function offerRescue() {
  closeRescue();
  if (mode !== 'level') return;
  const opts = rescueOptions();
  if (!opts.length) return;
  const card = document.createElement('div');
  card.id = 'pulso-rescue'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Otra botella para este nivel');
  card.style.cssText = 'position:fixed;top:22%;left:50%;transform:translateX(-50%);z-index:12;text-align:center;color:#fff;font:700 15px system-ui;width:min(92vw,420px);background:#20334af2;padding:14px 16px;border:2px solid #ffffff80;border-radius:20px;box-shadow:0 5px 18px #0004';
  const title = document.createElement('div'); title.textContent = '¿Se puso difícil?'; title.style.cssText = 'font-size:22px;color:#ffe29a;margin-bottom:4px';
  const text = document.createElement('div'); text.textContent = `Podés comprar otra botella más resistente y usarla solo en este nivel (${BOTTLES[cur.bottle].name} ahora).`; text.style.marginBottom = '10px';
  card.append(title, text);
  const btnCss = 'display:block;width:100%;margin:6px 0 0;padding:9px 10px;font:800 14px system-ui;border-radius:12px;border:2px solid #ffffff66;background:#ffffff1f;color:#fff;cursor:pointer';
  for (const id of opts) {
    const own = save.ownB.includes(id), b = document.createElement('button');
    b.type = 'button'; b.style.cssText = btnCss;
    b.textContent = `${BOTTLES[id].name} · ${own ? 'Usar (ya la tenés)' : `Comprar por ${BOTTLE_PRICE[id]} monedas`}`;
    b.onclick = () => { if (!own && !buy(BOTTLE_PRICE[id], save.ownB, id, BOTTLES[id].name)) return; useRescueBottle(id); };
    card.append(b);
  }
  const no = document.createElement('button'); no.type = 'button'; no.textContent = `Seguir con ${BOTTLES[cur.bottle].name}`;
  no.style.cssText = btnCss + ';background:transparent;border-color:#ffffff33;font-weight:700';
  no.onclick = closeRescue;
  card.append(no); document.body.append(card);
}
let goldenCount = 0, speedCombo = 1, lastStepAt = 0, hitstop = 0, nearMissUsed = false, cleanStop = false, lastStressCue = -1;
let timeScale = 1, slowT = 0, shake = 0, accum = 0, endT = 0, frames = [], replayT = -1, variant = 0, newRound = false, launchT = 0, drag = null, hiStep = 0;

const entry = (h, b) => REFS[h + '_' + b + '_' + CONTENTS[contentOf(b)].phys] || REFS['carpet_' + b + '_' + CONTENTS[contentOf(b)].phys] || REFS['carpet_kids_water'];
const refOf = (h, b) => { if(mode==='duel')return PITS[1].ref; if (mode === 'level' && PITS[levelIdx + 1]) return PITS[levelIdx + 1].ref; const oy = ORIGIN.y, oz = ORIGIN.z, hz = HZ; ORIGIN.y = 0; ORIGIN.z = START_Z; HZ = null; let list; try { list = entry(h, b).list; } finally { ORIGIN.y = oy; ORIGIN.z = oz; HZ = hz; } return list[mode === 'level' ? (Math.floor(levelIdx / 3) % list.length) : variant % list.length]; };
while (save.missions.length < 3) save.missions.push(newMission(save.missions.map((m) => m.id)));
let style = { pts:0, chain:0, last:-9, air:0, from:0, wall:-9, walls:0, turned:false, list:[] };
const resetStyle = () => { style = { pts:0, chain:0, last:-9, air:0, from:0, wall:-9, walls:0, turned:false, list:[] }; $('trick').className = ''; };
function mission(id, k = 1) {
  if (mode === 'level') return;
  for (const [i, m] of save.missions.entries()) {
    if (m.id !== id) continue;
    m.v += k;
    if (m.v >= m.n) {
      save.coins += m.pay; save.done++; banner(`Misión cumplida · +${m.pay} monedas`); audio.chime([659, 880, 1175, 1760], .07);
      save.missions[i] = newMission(save.missions.map((q) => q.id));
    }
    persist();
    return;
  }
}
function banner(text) { const b = document.createElement('div'); b.className = 'banner panel'; b.textContent = text; document.body.appendChild(b); setTimeout(() => b.remove(), 2600); }
// puntos por jugadas, en vivo: encadenarlas multiplica
function trick(name, pts) {
  style.chain = S.t - style.last < 1.6 ? style.chain + 1 : 1; style.last = S.t;
  const got = Math.min(pts * Math.min(3, style.chain), 1500 - style.pts); if (got <= 0) return; style.pts += got;
  const el = $('trick'); el.innerHTML = `<b>+${got}</b> ${name}${style.chain > 1 ? ` <em>×${Math.min(3, style.chain)}</em>` : ''}<small>Estilo ${style.pts}</small>`;
  el.className = ''; void el.offsetWidth; el.className = 'on';
  audio.chime([520 + Math.min(8, style.chain) * 110], 0, .07);
}
function watchTricks(eff, brk) {
  if (!S.grounded) { if (!style.air) style.from = Math.floor(S.p[2] / STEP_D); style.air += DT; }
  else {
    if (style.air > .13) { const n = Math.floor(S.p[2] / STEP_D) - style.from; if (n >= 2 && integrity > 0) { trick(`Salto de ${n} escalones`, n * 40); mission('jump'); } }
    style.air = 0;
  }
  if (eff && S.hitNormal && Math.abs(S.hitNormal[0]) > .9 && S.t - style.wall > .5 && style.walls < 3) { style.wall = S.t; style.walls++; trick('Rebote en pared', 90); mission('wall'); }
  if (eff / brk > .84 && eff < brk) { trick('Por un pelo', 150); mission('close'); }
  const ax = Math.abs(1 - 2 * (S.q[1] * S.q[1] + S.q[2] * S.q[2]));
  if (!style.turned && ax < .45 && S.p[2] > 0) { style.turned = true; trick('Trompo', 120); }
}
const today = () => new Date().toLocaleDateString('sv');
const seedOf = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const comboKeys = Object.keys(REFS).filter((k) => k.endsWith('_water') && !k.startsWith('carpet_')).sort((a, b) => REFS[b].win - REFS[a].win);
const rankNames = ['Aprendiz', 'Mano tibia', 'Pulso firme', 'Equilibrista', 'Sommelier de escaleras', 'Cristalero', 'Leyenda del pulso'];

function toast(msg, color = '#fdf6ea') {
  const t = $('toast'); t.textContent = msg; t.style.color = color; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1200);
}
function nextUnlock() {
  const list = [...Object.keys(HOUSE_PRICE).filter((k) => !save.ownH.includes(k)).map((k) => [HOUSES[k].name, HOUSE_PRICE[k]]), ...Object.keys(BOTTLE_PRICE).filter((k) => !save.ownB.includes(k)).map((k) => [BOTTLES[k].name, BOTTLE_PRICE[k]])].sort((a, b) => a[1] - b[1]);
  return list[0];
}
function hud() {
  $('wallet').textContent = save.coins;
  let html;
  if (mode === 'level') {
    const L = LEVELS[levelIdx], st = save.stars[L.id] || [0, 0, 0];
    html = `<b>${L.id}. ${L.name}</b><div class="stars">${st.map((s) => s ? '★' : '☆').join('')}</div><div class="small">Frená dentro del redondel${levelBottle[levelIdx] ? ` · 🍾 ${BOTTLES[levelBottle[levelIdx]].name}` : ''}</div>`;
    if(inDuelLink())html+='<div>Reto · superá '+cm(challenge.mm/1000)+'</div>';
    $('s3l').textContent = 'Intento'; $('s3').textContent = attempts + 1;
  } else if (mode === 'run' || mode === 'infinite') { html = mode === 'infinite' ? `<b>♾️ Modo infinito</b><div class="small">Récord ${save.bestInf} · ${run.score} pts</div>` : `<b>Racha</b> ${'♥'.repeat(run.lives)}${'♡'.repeat(3 - run.lives)}<div class="small">${run.score} pts</div>`; $('s3l').textContent = mode === 'infinite' ? 'Nivel' : 'Racha'; $('s3').textContent = run.count + 1; }
  else if (mode === 'tour') { html = `<b>🌍 Gira Mundial</b><div class="small">${HOUSES[cur.house].name} · ${save.stamps.length}/${TOUR.length} sellos</div>`; $('s3l').textContent = 'Intento'; $('s3').textContent = attempts + 1; }
  else if (mode === 'extreme') { const L = XT_LEVELS[xtI]; html = `<b>${L.id}. ${L.name}</b><div class="small">${[L.wname, L.rain && 'lluvia', L.snow && 'nieve', L.wind && 'viento ' + (L.wind > 0 ? '←' : '→'), L.gust && 'ráfagas'].filter(Boolean).join(' · ')}</div>`; $('s3l').textContent = 'Intento'; $('s3').textContent = attempts + 1; }
  else if (mode === 'relay') { html = `<b>🏃 Relevos</b><div class="small">${BOTTLES[cur.bottle].name}</div>`; $('s3l').textContent = 'Botella'; $('s3').textContent = (relay.i + 1) + '/' + RELAY_BOTTLES.length; }
  else if (mode === 'duel') { html = `<b>⚔️ Turno: Jugador ${duel.turn + 1}</b><div class="small">${partyScores()}</div>`; $('s3l').textContent = 'Tiro'; $('s3').textContent = Math.min(DUEL_N, duel.shots[duel.turn] + 1) + '/' + DUEL_N; }
  else if (mode === 'daily') { html = `<b>Desafío del día</b><div class="small">Mejor: ${save.daily[today()].best} pts</div>`; $('s3l').textContent = 'Tiros'; $('s3').textContent = 5 - save.daily[today()].used; }
  else { html = `<b>${mode === 'zen' ? 'Zen' : 'Libre'}</b><div class="small">${HOUSES[cur.house].name}</div>`; $('s3l').textContent = 'Racha'; $('s3').textContent = save.streak; }
  $('info').innerHTML = html;
  document.body.classList.toggle('fire', mode !== 'level' && save.streak >= 3);
}
let tickAt = 0, hist = [], histKey = '';
const HIST_COLOR = { fell:'#b36bff', win:'#3ddc84', short:'#ffc933', broke:'#ff4545' };
function syncHist() {
  const k = [mode, mode === 'level' ? levelIdx : mode === 'extreme' ? xtI : variant, cur.house, cur.bottle, contentOf(cur.bottle)].join('|');
  if (k !== histKey) { histKey = k; hist = []; }
  renderHist();
}
function renderHist() {
  $('pbar').querySelectorAll('.hmark').forEach((e) => e.remove());
  for (const h of hist) { const e = document.createElement('i'); e.className = 'hmark'; e.style.cssText = `position:absolute;left:0;right:0;height:3px;z-index:2;bottom:${h.p}%;background:${HIST_COLOR[h.kind]};box-shadow:0 0 0 1px #000a`; $('pbar').appendChild(e); }
  $('hist').innerHTML = hist.slice(-6).map((h) => `<span><i style="background:${HIST_COLOR[h.kind]}"></i>${h.p}%</span>`).join('');
  $('hist').classList.toggle('hide', !hist.length);
}
function placeMeter() {}
const precision = (e) => document.body.classList.toggle('precision', e.shiftKey);
addEventListener('keydown', precision); addEventListener('keyup', precision);
function powerUI() {
  const on = state === 'aim' && power > 0;
  $('meter').classList.toggle('hide', !on);
  const step = Math.floor(power * 20);
  if (on && step !== tickAt) { tickAt = step; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(6); }
  const guidance=mode==='level'&&opening[levelIdx];
  const p = Math.round(power * 100), a = guidance ? Math.round(angle*360/Math.PI)/2 : +(angle * 180 / Math.PI).toFixed(1);
  $('aval').style.color=guidance ? (a===guidance.a?'#77ffad':'#ffe4ac') : '';
  $('sweet').style.display = zone ? '' : 'none';
  if (zone) { $('sweet').style.bottom = zone.lo + '%'; $('sweet').style.height = (zone.hi - zone.lo) + '%'; }
  zoneUI(); $('pval').textContent = p + '%'; $('aval').textContent = (a > 0 ? '+' : '') + a + '°'; $('pfill').style.height = p + '%';
  $('plast').classList.toggle('hide', !lastShot);
  if (lastShot) { $('plast').style.bottom = lastShot.p + '%'; $('plasttxt').textContent = `Anterior ${lastShot.p}% · ${lastShot.a}°`; } $('plasttxt').classList.toggle('hide', !lastShot);
}
function setup(house, bottleId) {
  clearObstacles();
  if (house !== cur.house || bottleId !== cur.bottle) { lastShot = null; ghost.count = 0; attempts = 0; }
  const arrive = builtHouse !== house || featuredStage(house)!==openingIndex;
  cur = { house, bottle:bottleId }; buildHouse(house); reset();
  intro=arrive && state==='aim' && openingIndex<0 ? {t:0} : null;
}
const oddProps = new THREE.Group();
scene.add(oddProps);
function buildOddProps() {
  oddProps.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  oddProps.clear();
  const colors = {wax:0x99e5ec,carpet:0xb85d43,spring:0xc9a06a,drum:0x8a969e,slope:0xe0b46a,sock:0x9d70ca,wet:0x64b7d9,wind:0xd2e8ef,robot:0x424b58,cable:0x29282a,split:0x72ac83,lip:0xd6a04c};
  for(let k=0;k<NUM_STEPS;k++){
    const kind=oddStepKind(k); if(!kind)continue;
    const z=(k+.5)*STEP_D,y=surfaceY(z);
    const mat=std(colors[kind],kind==='wax'||kind==='wet'?.12:.85);
    const w=kind==='split'?STAIR_W*.48:STAIR_W*.85;
    if(kind==='robot') mesh(new THREE.CylinderGeometry(.17,.17,.07,16),mat,-.35,y+.035,z,oddProps,false).name='toy';
    else if(kind==='sock') mesh(new THREE.CapsuleGeometry(.065,.16,3,8),mat,.35,y+.055,z,oddProps,false).rotation.z=Math.PI/2;
    else if(kind==='cable'||kind==='lip') box(w,.012,.025,mat,0,y+.006,z,oddProps,false);
    else box(w,.006,STEP_D*.75,mat,kind==='split'?-STAIR_W*.25:0,y+.004,z,oddProps,false);
  }
}
// Stable per-level target: varied positions without moving the goal on retries.
function campaignTarget(ref) {
  if(opening[levelIdx])return opening[levelIdx].goal;
  if (ref?.target) return ref.target;
  const i = levelIdx;
  const lanes = [0,-.48,.48,-.72,.72,0,.85,-.85,.38,-.38];
  const xLimit = Math.min(STAIR_W/2-.65, i<3?.48:i<10?.85:.95);
  const x = clamp(lanes[i%lanes.length] + (i>=10 ? .12*Math.sin(i*2.39996) : 0),-xLimit,xLimit);
  const depths = [.82,.72,.91,.58,.78,.44,.67,.86,.53,.95];
  const z = BOTTOM_Z+.65+(FLOOR_D-1.30)*depths[i%depths.length];
  return [x,z];
}
// Opening chapter art: independent of house cache and physical collision geometry.
const openingArt = new THREE.Group();
scene.add(openingArt);
function refreshOpeningArt() {
  const gs=new Set(), ms=new Set();
  openingArt.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);});
  gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());openingArt.clear();
  if(mode!=='level')return;
  if(opening[levelIdx]?.turn)return;
  const palettes=[
    [0xffd19a,0x81583b,0xe8c89b],
    [0xa6e8e2,0x375c63,0xb6d8d3],
    [0xffdf78,0x82652b,0xf5e5b5],
    [0xc9b5ff,0x51466e,0xd9d0ec],
    [0xb9e69a,0x496344,0xdce6ba],
    [0xffad8e,0x824d46,0xf3c6ae],
    [0x77d9ff,0x315b82,0xc0e6f6] , // Ocean
    [0xffc16e,0x8e5341,0xffe0b2] , // Sunset
    [0xf4a8c3,0x79455f,0xf7dce6] , // Rose
    [0x65e2ad,0x285e4d,0xb9ead4] , // Emerald
    [0xe5e9f5,0x626c86,0xf6f3ed] , // Pearl
    [0xe9a273,0x704d37,0xeac7aa] , // Copper
    [0x83aaff,0x354e87,0xc7d7ff] , // Sapphire
    [0xffcb62,0x79551f,0xffe7a3] , // Amber
    [0xa5f2ce,0x386d60,0xd8f6e7] , // Mint
    [0xd8a0e5,0x68436e,0xeed5f2] , // Plum
    [0xe9ce93,0x86704d,0xf5e6c7] , // Sand
    [0xa1e9ff,0x416b83,0xd7f4ff] , // Glacier
    [0xff919b,0x873c4c,0xf9cdd0] , // Cherry
    [0xc7d888,0x58623b,0xe6ebc5] , // Olive
    [0xb9c6f0,0x484e78,0xe4e8fc] , // Moon
    [0xf4b95f,0x82572c,0xfbe0a9] , // Honey
    [0x64dfd2,0x246b70,0xb4f1e8] , // Lagoon
    [0xe3a5fa,0x754a89,0xf3d7fc] , // Orchid
    [0xff9c82,0x874d41,0xffd9c9] , // Coral
    [0x8bd1a0,0x365c43,0xd3ebc9] , // Pine
    [0xa6b8cf,0x455569,0xdbe3ef] , // Steel
    [0xf9dcb2,0x8a7154,0xfff1d9] , // Champagne
    [0x9b9df5,0x424477,0xd5d5ff] , // Indigo
    [0xd3e977,0x62712d,0xeff5c2] , // Lime
    [0xed8293,0x793747,0xf7c5cc] , // Ruby
    [0x82e4f1,0x336d7b,0xc6f4f7] , // Aqua
    [0xc8a9ef,0x60507d,0xe9d9fa] , // Lilac
    [0xeab27f,0x805339,0xf7ddbf] , // Maple
    [0x9fd58b,0x47623b,0xdbeec7] , // Fern
    [0x7caff5,0x344f80,0xc6dfff] , // Cobalt
    [0xffc0a0,0x956453,0xffe2d0] , // Peach
    [0xe2c5db,0x786276,0xf5e7ef] , // Quartz
    [0x6bc6be,0x315f60,0xbde8df] , // Teal
    [0xd6a06b,0x735034,0xeed0ab] , // Bronze
    [0xb6dafa,0x506c8b,0xe1f0fc] , // Frost
    [0xe39abf,0x794260,0xf6d2e5] , // Berry
    [0xa9c78b,0x4d6041,0xdbe7c8] , // Moss
    [0xffad69,0x914e32,0xffdbad] , // Flame
    [0xc0e7e0,0x527977,0xe7f7f1] , // Opal
    [0xa9a6db,0x4c496d,0xe1dff5] , // Twilight
    [0xf6dc7e,0x857033,0xfff0bd] , // Citrine
    [0x72b9df,0x315c79,0xc5e4f4] , // Marine
    [0xf2b7d2,0x89546d,0xfce1ec] , // Lotus
    [0xc4df9a,0x647a43,0xeaf4d4] , // Bamboo
    [0xc5d2df,0x596879,0xeaf0f6] , // Silver
    [0xe6a38b,0x865749,0xf5d3c6] , // Clay
    [0xba9be7,0x604579,0xe5d2fa] , // Amethyst
    [0x83c9b3,0x38685a,0xcceadd] , // Spruce
    [0xffd68a,0x91682e,0xfff0c8] , // Solar
    [0xa7e2ed,0x416c7a,0xd9f5f8] , // Arctic
    [0xf28d82,0x823e3b,0xffd3ca] , // Crimson
    [0xb8df8d,0x536e38,0xe5f3cd] , // Meadow
    [0xaab4ed,0x495582,0xdce2ff] , // Dusk
    [0xe5b27b,0x795536,0xf5dfc2] , // Caramel
    [0x77e4ce,0x286b62,0xc4f5e8] , // Turquoise
    [0xd3a9d5,0x6c5071,0xefdaf0] , // Heather
    [0xffbc85,0x8d5d40,0xffe2bd] , // Apricot
    [0x83d7a8,0x35654b,0xd0f0dc] , // Jade
    [0xb7c5d8,0x4e5b72,0xe5ebf4] , // Titanium
    [0xf1e2b7,0x8b7955,0xfff7df] , // Ivory
    [0xb6a2ff,0x54447e,0xe5dbff] , // Nebula
    [0x9df5d8,0x3b756a,0xd6fff0] , // Aurora
    [0x9cb7ff,0x3c528a,0xd5e0ff] , // Royal
    [0xf7b9a8,0x8c5c58,0xffe2d9] , // Rose gold
    [0xd4f3ff,0x597b91,0xf1fbff] , // Diamond
    [0xffe09a,0x8a652e,0xfff4d4] // Final gold
  ];
  const playful=[
    [0xffc857,0x956339,0xffe9b5],[0x55d6be,0x367e83,0xd1f8ef],
    [0xff91b6,0x945274,0xffe0ec],[0xa99aff,0x6256a2,0xe8e0ff],
    [0x9bdd72,0x537d42,0xe5f7ce],[0xff9e68,0xa45e42,0xffe3c9],
    [0x6dcaff,0x3b709a,0xd9f3ff],[0xffd66e,0x8d733b,0xfff2c9],
    [0x72d9cc,0x377e78,0xd7f8f2],[0xd6a0ff,0x7956a0,0xf2e1ff]
  ];
  const [accent,base,detail]=levelIdx<10?playful[levelIdx]:palettes[levelIdx % palettes.length];
  const trim=new THREE.MeshBasicMaterial({color:accent});
  const dark=std(base,.82);
  const pale=std(detail,.88);
  const geo=new THREE.BoxGeometry(.12,.014,.16);
  const marks=new THREE.InstancedMesh(geo,trim,NUM_STEPS*2);
  const matrix=new THREE.Matrix4();let n=0;
  for(let k=0;k<NUM_STEPS;k++)for(const side of [-1,1]){
    // Never decorate a missing or special tread cell.
    const row=HZ?.rows?.[k], cell=side<0?0:9;
    if(row && row[cell]!=='#')continue;
    matrix.makeTranslation(side*(STAIR_W/2-.13),-(k+1)*STEP_H+.025,(k+.75)*STEP_D);
    marks.setMatrixAt(n++,matrix);
  }
  marks.count=n;marks.instanceMatrix.needsUpdate=true;openingArt.add(marks);
  const y=-NUM_STEPS*STEP_H;
  // Flush decorative inlay, outside the target and playable contact surface.
  for(const side of [-1,1]){
    box(.055,.012,FLOOR_D-.18,dark,side*(STAIR_W/2-.12),y+.018,BOTTOM_Z+FLOOR_D/2,openingArt,false);
    for(let j=0;j<4;j++){
      const tile=box(.12,.012,.12,pale,side*(STAIR_W/2-.24),y+.022,BOTTOM_Z+.22+j*(FLOOR_D-.44)/3,openingArt,false);
      tile.rotation.y=Math.PI/4;
    }
  }
  if(levelIdx>=5){
    // Flat ornamental motifs on the final landing, away from the goal.
    const style=levelIdx%6;
    const motif=style===4?new THREE.RingGeometry(.045,.095,12):new THREE.CircleGeometry(style===2?.095:.075,[8,5,6,4,12,3][style]);
    for(const side of [-1,1])for(let j=0;j<5;j++){
      const m=mesh(motif,trim,side*(STAIR_W/2-.20),y+.032,BOTTOM_Z+.48+j*.78,openingArt,false);
      m.rotation.x=-Math.PI/2;
      if(style===5)m.rotation.z=side*Math.PI/2;
      else if(levelIdx>=6)m.rotation.z=(levelIdx%5)*Math.PI/10;
    }
  }
  // Architectural detailing: batch the tread inlays, landing border and riser panels.
  // All pieces are flush visual overlays, never colliders or artificial walls.
  const chapter=Math.floor(levelIdx/12), pattern=levelIdx%6;
  const panels=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),dark,NUM_STEPS*10+8);
  const accents=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),pale,NUM_STEPS*20+16);
  const q=new THREE.Quaternion(), p=new THREE.Vector3(), scale=new THREE.Vector3();
  let pn=0,an=0;
  function inset(batch,index,x,yy,z,w,h,d){
    p.set(x,yy,z);scale.set(w,h,d);matrix.compose(p,q,scale);batch.setMatrixAt(index,matrix);
  }
  const cw=STAIR_W/10;
  for(let k=0;k<NUM_STEPS;k++){
    const row=HZ?.rows?.[k]||'##########', top=-(k+1)*STEP_H;
    for(let j=0;j<10;j++){
      if(row[j]!=='#')continue;
      const x=-STAIR_W/2+(j+.5)*cw;
      inset(panels,pn++,x,top+.012,(k+.12)*STEP_D,cw-.018,.008,.045);
      if((j+pattern)%3===0){
        inset(accents,an++,x,top+.016,(k+.12)*STEP_D,.055,.009,.047);
      }
      if(chapter>=2 && (j===0||j===9)){
        inset(accents,an++,x,top+.016,(k+.48)*STEP_D,.025,.009,.19);
      }
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      inset(panels,pn++,side*(STAIR_W/2-.075),y+.012,BOTTOM_Z+(j+.5)*FLOOR_D/4,.085,.008,FLOOR_D/4-.045);
      inset(accents,an++,side*(STAIR_W/2-.075),y+.017,BOTTOM_Z+(j+.5)*FLOOR_D/4,.035,.008,.16);
    }
  }
  panels.count=pn;accents.count=an;
  panels.instanceMatrix.needsUpdate=true;accents.instanceMatrix.needsUpdate=true;
  openingArt.add(panels,accents);
  // Recessed jewel-like accents at the launch area, with no geometry across the lane.
  const launchTiles=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,.012,.12),pale,16);
  for(let j=0;j<16;j++){
    const side=j<8?-1:1, k=j%8;
    p.set(side*(STAIR_W/2-.15),.016,-LAND_D+.18+k*(LAND_D-.36)/7);
    q.setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/4);
    scale.set(1,1,1);matrix.compose(p,q,scale);launchTiles.setMatrixAt(j,matrix);
  }
  launchTiles.instanceMatrix.needsUpdate=true;openingArt.add(launchTiles);
  // Subtle local fill lights give the glass and landing a sense of depth.
  // No shadows or extra postprocessing passes; omit lights on low quality.
  if(FULL_EFFECTS){
    const fill=new THREE.PointLight(accent,1.1,4.5,2);
    fill.position.set(0,y+1.45,BOTTOM_Z+FLOOR_D*.5);openingArt.add(fill);
  }
  // Goal is a readable, exact-radius disc with a restrained outer accent.
  const disc=new THREE.Mesh(new THREE.CircleGeometry(.55,64),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}));
  disc.rotation.x=-Math.PI/2;disc.position.set(target.position.x,y+.009,target.position.z);openingArt.add(disc);
  const ticks=new THREE.InstancedMesh(new THREE.BoxGeometry(.025,.008,.045),trim,12);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    p.set(target.position.x+Math.sin(a)*.53,y+.023,target.position.z+Math.cos(a)*.53);
    q.setFromAxisAngle(new THREE.Vector3(0,1,0),a);scale.set(1,1,1);matrix.compose(p,q,scale);ticks.setMatrixAt(j,matrix);
  }
  ticks.instanceMatrix.needsUpdate=true;openingArt.add(ticks);
  // A soft concentric halo reinforces the actual target without changing its radius.
  const halo=new THREE.Mesh(new THREE.RingGeometry(.535,.55,64),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide}));
  halo.rotation.x=-Math.PI/2;halo.position.set(target.position.x,y+.028,target.position.z);openingArt.add(halo);
}
function reset() {
  paused=false; braking=false;clearGuidance();restoreBest();idleSince=clock;
  campaignTargetReached = false;
  audio.stopMotion(); audio.resetMotion();
  if (mode === 'daily' && save.daily[today()].used >= 5) { toast('Volvé mañana por otro desafío', '#ffc966'); mode = 'level'; loadLevel(levelIdx); return; }
  lvSync();
  if (mode !== 'extreme' && HZ && !HZ.lv) xtSync();
  syncOrigin(); state = 'aim'; replayT = -1; integrity = 100; armed = 0; got = [false, false, false]; hiStep = 0;
  victoryImpacts = 0; victoryMultiplier = 1;
  goldenCount = 0; speedCombo = 1; lastStepAt = 0; hitstop = 0; nearMissUsed = false; cleanStop = false; lastStressCue = -1;
  timeScale = 1; slowT = 0; accum = 0; endT = 0; frames = []; trailPts = []; pending = null; drag = null; power = 0; angle = 0; launchT = 0;
  clearFx(); buildBottle(cur.bottle); bottle.visible = true; resetStyle();
  S = newBody(BOTTLES[cur.bottle], 0, 0); S.v = [0, 0, 0]; S.w = [0, 0, 0]; syncBottle();
  // las monedas y la diana solo cambian después de una bajada exitosa
  if (newRound && !['level', 'daily', 'duel', 'tour', 'relay'].includes(mode)) { variant += 1 + Math.floor(Math.random() * 4); ghost.count = 0; }
  newRound = false;
  const ref = refOf(cur.house, cur.bottle);
  coins.forEach((c, i) => { c.visible = mode !== 'zen'; c.position.set(...ref.coins[i]); c.userData.golden = !(mode === 'level' && levelIdx < 10) && Math.random() < .15; if (c.material?.color) c.material.color.setHex(c.userData.golden ? 0xffd700 : 0xffc966); });
  const goal = mode === 'level' ? campaignTarget(ref) : ref.target;
  target.position.set(goal[0], surfaceY(goal[1]) + .012, goal[1]);
  refreshOpeningArt();
  $('result').classList.add('hide'); $('bottom').classList.remove('hide'); $('tension').style.opacity = 0; $('danger').style.opacity = 0; $('sstep').textContent = '0/12'; $('sint').textContent = '100%';
  buildOddProps();buildProps();
  syncHist(); powerUI(); hud();
  placeBalloons({...ref, target:goal}); catState.mood = 0; catState.jump = 0;
  juiceReset(); lostAt = 0; xtSync();
  camPos.set(0, 3.9, -3.05); camLook.set(0, -2.45, 2.7); shake = 0;
}
function syncBottle() { bottle.position.set(...S.p); bottle.quaternion.set(...S.q); }
const storyChapters = [
  ['La cocina de madrugada','03:14 AM — No hagas ruido','La alfombra del living te espera.'],
  ['El departamento en mudanza','Última caja — No te quedes atrás','El camión está por salir.'],
  ['La casona de la abuela','La reliquia — Que nadie se entere','Hasta el reloj contiene la respiración.'],
  ['La terraza de la fiesta','Falta un minuto para el brindis','La fiesta te espera abajo.'],
  ['La bodega subterránea','La última botella — Hacé historia','El estante dorado te espera.']
];
function storyChapter(i) { return storyChapters[Math.min(4, Math.floor(i * 5 / Math.max(1, LEVELS.length)))]; }
let storyTimer;
const openingLessons = [
  ['Primer descenso','Arrastrá y soltá. ¡Llegá al círculo!'],
  ['Un poco de calma','Mantené apretado para frenar.'],
  ['El camino dorado','Probá recoger las tres monedas sin perder el control.'],
  ['El primer borde','Apuntá hacia la parte sólida de los escalones.'],
  ['Un toque de precisión','Probá apuntar un poquito hacia un lado.'],
  ['Encontrá tu ritmo','Probá una fuerza distinta si la botella se queda corta.'],
  ['Rebotes con estilo','Controlá la velocidad antes de los impactos.'],
  ['El salto','Observá la trayectoria antes de cruzar el hueco.'],
  ['Tu mejor descenso','Buscá la diana y mejorá tus estrellas.'],
  ['Dominio del pulso','¡Apuntá, soltá y frená!']
];
function storyIntro(i) {
  clearTimeout(storyTimer);
  document.getElementById('pulso-story-intro')?.remove();
  if(openingIndex>=0&&i!==9)return;
  const [name,line] = i%9===0?[worldTitles[i/9],'Mundo '+(1+i/9)+' · '+HOUSES[cur.house].name]:[worldTitles[Math.floor(i/9)],LEVELS[i].name];
  const card = document.createElement('div');
  card.id = 'pulso-story-intro';
  card.setAttribute('role','status');
  card.style.cssText = 'position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:12;pointer-events:none;text-align:center;color:#fff;text-shadow:none;font:700 17px system-ui;max-width:80vw;background:#20334aeb;padding:12px 22px;border:2px solid #ffffff80;border-radius:20px;box-shadow:0 5px 18px #0003';
  const title = document.createElement('div'); title.textContent = name; title.style.cssText='font-size:25px;color:#ffe29a;margin-bottom:4px';
  const subtitle = document.createElement('div'); subtitle.textContent = line;
  card.append(title,subtitle); document.body.append(card);
  storyTimer = setTimeout(()=>card.remove(),levelIdx<10?4500:3000);
}
function loadLevel(i) { i = Math.max(0, Math.min(LEVELS.length - 1, Number.isFinite(+i) ? Math.trunc(+i) : 0)); closeRescue(); if (i !== levelIdx) { delete levelBottle[levelIdx]; assistIndex=freeAim=-1; delete levelFails[levelIdx]; lastShot=null; } mode = 'level'; levelIdx = i; save.level = i + 1; persist(); attempts = 0; const L = LEVELS[i]; dailyContent = null; setup(L.house, bottleOf(i)); storyIntro(i); }
function nextRun() {
  // la dificultad sube con la racha
  const n = comboKeys.length, lo = Math.min(n - 8, run.count * 3), k = comboKeys[lo + Math.floor(Math.random() * 8)].split('_');
  setup(k[0], k[1]);
  if(mode==='infinite') spawnObstacles(1+run.count);
}
function startMode(m) {
  closeRescue(); mode = m; attempts = 0; dailyContent = null;
  if (m === 'relay') relayStart();
  else if (m === 'tour') { const i = tourNext(-1); setup(TOUR[i < 0 ? 0 : i], 'kids'); }
  else if (m === 'duel') partyStart();
  else if (m === 'run') { run = { lives:3, count:0, score:0 }; nextRun(); }
  else if (m === 'infinite') { run = { lives:1, count:0, score:0 }; nextRun(); }
  else if (m === 'daily') {
    save.daily = { [today()]:save.daily[today()] || { used:0, best:0 } }; persist();
    const seed = seedOf(today()), k = comboKeys[6 + seed % (comboKeys.length - 12)].split('_');
    dailyContent = Object.keys(CONTENTS)[seed % Object.keys(CONTENTS).length];
    variant = seed % 50; lastShot = null; ghost.count = 0; cur = { house:k[0], bottle:k[1] }; buildHouse(k[0]); reset();
  } else setup(save.ownH.includes(cur.house) ? cur.house : 'rio', save.ownB.includes(cur.bottle) ? cur.bottle : 'kids');
}

/* ---------- gira mundial y duelo ---------- */
const TOUR = ['cabin','beach','dojo','loft','marble','castle','springfield','tokyo','rio','paris','newyork','egypt','hogwarts', ...Object.keys(NEW_PLACES)];
const DUEL_N = 5;
let duel = null;
if (!Array.isArray(save.stamps)) save.stamps = [];
function tourNext(from) {
  for (let k = 1; k <= TOUR.length; k++) { const i = (from + k + TOUR.length) % TOUR.length; if (!save.stamps.includes(TOUR[i])) return i; }
  return -1;
}
const duelOver = () => duel && duel.shots.every(n=>n>=DUEL_N);

/* ---------- tiro ---------- */
function shoot() {
  if (state !== 'aim' || power < .005) return;
  const p = Math.round(power * 100), deg = Math.round(angle * 360 / Math.PI) / 2;
  power = p / 100; angle = deg * Math.PI / 180;
  if(p>=90&&!calm.matches)shake=.065;
  closeRescue(); lastShot = { p, a:deg, adjusted }; attempts++; if(!practiceLink)window.PulsoInsights?.record('shot',{mode,level:levelIdx+1});
  // Player-selected angle and power are authoritative.
  window.dispatchEvent(new CustomEvent('pulso:shot',{detail:{mode,level:levelIdx+1}}));
  state = 'push'; launchT = 0; $('hint').classList.add('hide');
  if (!save.seen) { save.seen = true; persist(); }
  if (mode === 'daily') { save.daily[today()].used++; persist(); }
  powerUI(); hud();
}
function launch() {
  hitTrack=[];
  S = newBody(effective(cur.house, cur.bottle, contentOf(cur.bottle)).b, power, angle); state = 'roll'; S.steerBudget=.64; brakeLeft = BRAKE_MAX; audio.whoosh(power);
}
let campaignTargetReached = false;
function campaignOnTarget() {
  return integrity > 0 && S.grounded && S.still > .45 && Math.hypot(S.p[0]-target.position.x,S.p[2]-target.position.z) <= .55 && Math.abs(S.p[1]-target.position.y) < BOTTLES[cur.bottle].r + .15;
}
function simStep() {
  const { b, h } = effective(cur.house, cur.bottle, contentOf(cur.bottle));
  modPhys(b, h);
  brakeStep();
  advancedStep(b,h);
  const imp = protectImpact(contactProps(S,b,physStep(S,b,h)));
  const edges = openEdges(h.id);
  if ((HZ || edges.left || edges.right || edges.end) && hzFell(S)) return finish('fell');
  if (edges.end && S.p[2] > END_Z + b.len) return finish('fell');
  const eff = imp && S.t > armed ? impactLoad(S, b, h, imp) : 0;
  juiceStep(eff, b);
  ideasStep(b);
  // Obstáculos del modo infinito: golpe único por objeto, con desvío y daño controlado.
  if (mode === 'infinite') for (const ob of activeObstacles) {
    if (ob.hit) continue;
    const dx=S.p[0]-ob.x, dz=S.p[2]-ob.z, dy=S.p[1]-(surfaceY(ob.z)+.2);
    if (dx*dx+dz*dz < ob.r*ob.r && Math.abs(dy)<.42) {
      ob.hit=true; const side=dx===0?(Math.random()<.5?-1:1):Math.sign(dx);
      S.v[0]+=side*(1.1+Math.random()*.65); S.v[2]*=.82; S.w[1]+=side*4;
      integrity=Math.max(1,integrity-(ob.type==='block'?12:8)); addCrack(); shake=.12; impactFx(.62);
      toast(ob.type==='block'?'¡OBSTÁCULO!':'¡ESQUIVÁ EL ARO!', '#ffb36b');
      if(audio.on&&audio.ctx) audio.burst(audio.ctx.currentTime,.09,.12,950,'bandpass');
    }
  }
  let hard = 0;
  if (imp && S.t > armed) {
    victoryImpacts++;
    armed = S.t + .05;
    const dmg = damageFor(eff, b.brk);
    window.PulsoCinema?.onImpact?.(eff / b.brk);
    hard = eff; impactFx(Math.min(1.2, eff / b.brk));
    audio.hit(cur.bottle, cur.house, eff / b.brk, clamp(S.p[0] / 1.6, -1, 1), contentOf(cur.bottle));
    shake = Math.max(shake, Math.max(0, eff / b.brk - .3) * .09);
    const stress = eff / b.brk;hitTrack.push([S.t,stress,clamp(S.p[0]/1.6,-1,1)]);
    if (mode !== 'zen' && stress >= .90 && stress < 1.02 && S.t - lastStressCue > .45) { lastStressCue = S.t; audio.stress(stress); $('vig').style.opacity = .42; setTimeout(() => { if (state === 'roll') $('vig').style.opacity = 0; }, 110); }
    if (mode !== 'zen' && (eff >= b.brk || integrity - dmg <= 0)) { return startDoom(stress); }
    else if (mode !== 'zen' && dmg > 0) {
      integrity -= dmg;
      if(integrity<=65&&!GLASS[cur.bottle].metal&&!GLASS[cur.bottle].opaque)S.leaking=true; if (!GLASS[cur.bottle].metal) addCrack();
      flash(); slowT = .5; timeScale = .3;
      toast(stress >= .9 ? '¡CASI SE ROMPE!' : 'Se rajó…', '#ffc966');
    }
    if (mode !== 'zen' && stress >= .9) { $('danger').style.opacity = .8; slowT = Math.max(slowT, .3); timeScale = .35; }
    hitstop = Math.max(hitstop, stress > .65 ? .038 : .014);
    $('sint').textContent = integrity + '%';
  }
  if (mode !== 'zen') watchTricks(hard, b.brk);
  coins.forEach((c, i) => {
    if (c.visible && Math.hypot(S.p[0] - c.position.x, S.p[1] - c.position.y, S.p[2] - c.position.z) < .36) {
      c.visible = false; got[i] = true; if (c.userData.golden) goldenCount++; mission('rings');
      const n = got.filter(Boolean).length; audio.chime([[988, 1319], [1175, 1568], [1319, 1760, 2093]][n - 1], .06);
      toast(n === 3 ? '¡Las 3 monedas!' : `Moneda ${n}/3`, '#ffc966');
    }
  });
  if (S.still > .45 || S.t > 14) finish(mode === 'level' ? (campaignOnTarget() ? 'win' : 'miss') : (S.p[2] >= BOTTOM_Z ? 'win' : 'short'));
}
function flash() { $('vig').style.opacity = 1; setTimeout(() => $('vig').style.opacity = 0, 180); navigator.vibrate?.(40); }

const ACH = {
  first:['Primera bajada', 'Llegá abajo una vez'], ten:['Con oficio', '10 bajadas'], perfect:['Ojo de halcón', 'Frená en el centro de la diana'],
  coins:['Cazamonedas', 'Las 3 monedas en un tiro'], clean:['Guante de seda', 'Bajá Vidrio Fino al 100%'], streak5:['Encendido', 'Racha de 5'],
  streak10:['Imparable', 'Racha de 10'], break25:['Cliente del vidriero', 'Rompé 25 botellas'], stars18:['Media escalera', '18 estrellas'],
  stars36:['Pulso perfecto', 'Las 216 estrellas'], tour:['Trotamundos', `Bajá en los ${Object.keys(HOUSES).length} lugares`]
};
const totalStars = () => Object.values(save.stars).reduce((a, s) => a + s[0] + s[1] + s[2], 0);
function checkAch(x) {
  const c = { first:save.wins >= 1, ten:save.wins >= 10, perfect:x.perfect, coins:x.coins === 3, clean:x.win && cur.bottle === 'thin' && integrity === 100,
    streak5:save.streak >= 5, streak10:save.streak >= 10, break25:save.breaks >= 25, stars18:totalStars() >= 18, stars36:totalStars() >= LEVEL_CAP * 3, tour:save.houses.length >= Object.keys(HOUSES).length };
  return Object.keys(c).filter((k) => c[k] && !save.ach.includes(k)).map((k) => { save.ach.push(k); save.coins += 5; return ACH[k][0]; });
}

let pending = null;
function finish(kind) {
  if (state !== 'roll') return;
  if (mode === 'level') {
    if (kind === 'win' && !campaignOnTarget()) kind = 'miss';
    campaignTargetReached = kind === 'win';
    if(!campaignTargetReached)lossAt=0;
  }
  if (kind === 'fell') fallStart();
  if (mode === 'extreme') return xtFinish(kind);
  if (mode === 'zen') {
    state = 'end'; endT = 0; audio.stopMotion(); audio.roll(0,false,cur.bottle,cur.house);
    pending = {win:kind==='win',title:kind==='win'?'Un momento de calma':'A tu ritmo',pts:0,lines:['Respirá tranquilo. Podés volver a intentarlo cuando quieras.'],stars:[0,0,0],gain:0,perfect:false,delay:kind==='fell'?2.3:.25};
    return;
  }
  state = 'end'; endT = 0; if (lastShot) { hist.push({ p:lastShot.p, kind }); hist = hist.slice(-12); renderHist(); } audio.stopMotion(); audio.roll(0, false, cur.bottle, cur.house);
  if (mode!=='level' && frames.length) setGhost(frames.filter((_, i) => i % 3 === 0).map((f) => f.p));
  if(!practiceLink)window.PulsoInsights?.record(kind === 'win' ? 'win' : 'fail',{mode,level:levelIdx+1,reason:kind});
  const win = kind === 'win', n = got.filter(Boolean).length;
  const ref = refOf(cur.house, cur.bottle);
  const dist = Math.hypot(S.p[0] - target.position.x, S.p[2] - target.position.z);
  const inT = win && dist <= .55, perfect = win && dist < .18 && !adjusted;
  cleanStop = win && S.grounded && Math.abs(S.v[0]) + Math.abs(S.v[2]) < .12 && Math.abs((S.p[2] % STEP_D) - .02) < .02;
  if (kind === 'broke') {breakImpact();splashMark(true)}
  let gain = 0, pts = 0, lines = [], stars = [0, 0, 0], title;
  if (win) {
    save.wins++; save.streak++;
    if (!save.houses.includes(cur.house)) save.houses.push(cur.house);
    const onFire = mode !== 'level' && save.streak >= 3;
    const mult = (1 + Math.min(10, save.streak - 1) * .1) * speedCombo, a = integrity * 5, hb = HOUSES[cur.house].bonus, cb = n * 150 * (goldenCount ? 3 : 1), tb = perfect ? 1000 : inT ? 500 : 0;
    victoryMultiplier = mult;
    if (goldenCount) lines.push(`✨ Escalón dorado ×3 (${goldenCount})`);
    if (cleanStop) { pts += 250; lines.push('🛬 Aterrizaje limpio +250'); }
    pts = Math.round((a + hb + cb + tb + style.pts + (cleanStop ? 250 : 0)) * mult);
    lines = [`Entera ${integrity}%: ${a}`, `Casa: ${hb}`, style.pts ? `Estilo: ${style.pts}` : '', n ? `Monedas: ${cb}` : '', tb ? `${perfect ? '¡Diana perfecta!' : 'Diana'}: ${tb}` : `Diana a ${dist.toFixed(1)} m`, cleanStop ? '🛬 Aterrizaje limpio: +250' : '', goldenCount ? `✨ Moneda dorada: recompensa ×3 (${goldenCount})` : '', mult > 1 ? `Multiplicador ×${mult.toFixed(1)}` : ''].filter(Boolean);
    stars = mode==='level' ? [1, +(integrity>=85), +(integrity>=85 && perfect)] : [1, n === 3 ? 1 : 0, inT ? 1 : 0];
    if(mode==='level'){
      if(!adjusted)keepBest(dist);
      if(perfect||!save.stars[levelIdx+1]?.[0]&&levelIdx===0){
        fireworks(8);audio.chime([784,988,1175,1568,1976],.095);
      }
    }
    title = perfect ? '¡PERFECTO!' : inT ? '¡En la diana!' : integrity === 100 ? '¡Intacta!' : integrity < 30 ? '¡Sobrevivió de milagro!' : '¡Llegó!';
    save.xp += Math.round(pts / 10);
    if (!['level', 'duel', 'relay'].includes(mode)) { gain = Math.round((6 + n * 4 + (perfect ? 20 : inT ? 10 : 0)) * mult + Math.min(15, style.pts / 60)) * (onFire ? 2 : 1); save.coins += gain;
      if (onFire) lines.push('🔥 En llamas: monedas ×2');
      mission('win'); if (inT) mission('diana'); if (integrity === 100) mission('intact');
      if (['honey', 'sand'].includes(CONTENTS[contentOf(cur.bottle)].phys)) mission('thick');
      save.chest++;
      const key = cur.house + '_' + cur.bottle, rec = save.rec[key] || 0;
      if (pts > rec) { save.rec[key] = pts; if (rec) lines.push('¡Récord en esta casa!'); } else lines.push(`A ${rec - pts} pts de tu récord acá`);
    }
    audio.chime(perfect ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047]);
  } else {
    save.streak = 0;
    const left = NUM_STEPS - Math.min(NUM_STEPS, S.maxStep);
    title = kind === 'fell' ? '¡Se cayó al pozo!' : kind === 'broke' ? '¡Se hizo añicos!' : 'Se quedó corta';
    lines = [kind === 'fell' ? 'Esquivá el pozo: cambiá el ángulo o la fuerza' : left <= 0 ? 'Se rompió ya en la planta baja. ¡Casi!' : left <= 3 ? `¡A solo ${left} escalones de abajo!` : `Llegó al escalón ${S.maxStep} de 12`];
    if (kind === 'miss') { title = 'Fuera de la diana'; lines = [`Terminá dentro del redondel para avanzar. Distancia al centro: ${dist.toFixed(2)} m.`, 'Mantené presionado para frenar.']; }
    const d = (lastShot?.p ?? ref.p) - ref.p;
    if (mode === 'level' && levelIdx < 10 && kind === 'fell') lines.push('Probá apuntar hacia el centro de la zona sólida.');
    else if (attempts >= (mode === 'level' && levelIdx < 10 ? 1 : 4)) lines.push(Math.abs(d) <= 5 ? 'Estás muy cerca de la fuerza justa' : d > 0 ? 'Pista: probá con menos fuerza' : 'Pista: probá con más fuerza');
  }
  if (!win && !['level', 'duel', 'relay'].includes(mode)) { gain = Math.floor(S.maxStep / 3); if (kind === 'broke' && S.maxStep >= Math.ceil(NUM_STEPS * .75)) { const rescue = 8 + Math.floor(S.maxStep / 2); gain += rescue; lines.push(`💎 Rotura espectacular: +${rescue} monedas`); } save.coins += gain; }
  let gift=false;
  if (mode === 'level') {
    const id = LEVELS[levelIdx].id;
    if (win) {
      delete levelFails[levelIdx];
      const old = save.stars[id] || [0, 0, 0]; save.stars[id] = old.map((s, i) => s || stars[i]);
      if (!adjusted && pts > (save.best[id] || 0)) { if (save.best[id]) lines.push('¡Nuevo récord del nivel!'); save.best[id] = pts; }
      save.unlocked = Math.max(save.unlocked, Math.min(LEVEL_CAP, id + 1));
      gift=unlockExpress();
      if(id%9===0||id===10){
        const reward=id===10?'emerald':['ceramic','thermos','thin','wine','beer','champagne','perfume','brick'][id/9-1];
        if(reward&&!save.ownB.includes(reward)){save.ownB.push(reward);gift=BOTTLES[reward].name}
      }
      if (id % 9 === 0 && !old.some(Boolean)) { save.coins += 100; gain += 100; lines.push(`👑 ¡Mundo ${id / 9} completado! +100 monedas`); }
      if (id===LEVEL_CAP&&!save.ownB.includes('gold')){save.ownB.push('gold');gift='Dorada'}
      if (id === LEVEL_CAP) lines.push('🏆 ¡Completaste los 72 niveles! La campaña queda disponible para perfeccionar estrellas y récords.');
    }
  } else if (mode === 'run' || mode === 'infinite') {
    if (win) { run.count++; run.score += pts; } else run.lives--;
    if (!run.lives && run.count) { save.coins += run.count * (mode === 'infinite' ? 5 : 3); gain += run.count * (mode === 'infinite' ? 5 : 3); }
    const recKey = mode === 'infinite' ? 'bestInf' : 'bestRun'; if (run.score > save[recKey]) save[recKey] = run.score;
    lines.push(run.lives ? `Total de la racha: ${run.score}` : mode === 'infinite' ? `Fin del infinito: ${run.count} niveles, ${run.score} pts` : `Fin de la racha: ${run.count} bajadas, ${run.score} pts`);
  } else if (mode === 'daily') {
    const d = save.daily[today()]; d.best = Math.max(d.best, pts); lines.push(`Te quedan ${5 - d.used} tiros · mejor: ${d.best}`);
  }
  if (mode === 'tour' && win && !save.stamps.includes(cur.house)) {
    save.stamps.push(cur.house);
    lines.push(save.stamps.length === TOUR.length ? '🏆 ¡Diste la vuelta al mundo!' : `🛂 Sello conseguido: ${save.stamps.length}/${TOUR.length}`);
  }
  if (mode === 'duel') {
    pts=partyPoints(win,dist,n);
    duel.scores[duel.turn]+=pts;duel.shots[duel.turn]++;
    const bestScore=Math.max(...duel.scores);
    if(duelOver())title=duel.scores.filter(v=>v===bestScore).length>1?'¡Empate!':'Ganó J'+(duel.scores.indexOf(bestScore)+1);
    lines=[partyScores()];
  }
  if (win && (inT || mode === 'tour' || (mode === 'level' && levelIdx < 10 && integrity === 100))) fireworks(perfect ? 9 : 5);
  if (mod?.id === 'double' && gain) { save.coins += gain; gain *= 2; lines.push('💰 Doble de monedas'); }
  if (mod?.id === 'fragile' && win && gain) { save.coins += gain * 2; gain *= 3; lines.push('💠 Monedas x3'); }
  lines.push(...medalFinish(win));
  const rel = relayFinish(kind, win); if (rel) { title = rel.title; lines = rel.lines; }
  lines.push(...juiceFinish(kind, win));
  const fresh = checkAch({ win, perfect, coins:n });
  if (fresh.length) lines.push(`Logro: ${fresh.join(', ')} (+${fresh.length * 5} monedas)`);
  newRound = win;
  if (win) { catState.mood = 2.5; setTimeout(() => { if (state === 'end' && pending?.win) meow(true); }, 450); }
  if (mode !== 'level' && save.streak === 3) banner('🔥 ¡En llamas! Monedas ×2 hasta que falles');
  persist(); hud();
  const moment=highlight(dist,win);
  if(moment){
    save.moments??={};save.moments[moment]=(save.moments[moment]||0)+1;persist();
    audio.chime([440+moment.length*17,880,1320],.065,.06);
  }
  pending = { kind, dist, moment, win, gift, title, pts, lines, stars, gain, perfect, delay:kind === 'fell' ? 2.3 : kind === 'broke' ? 1.28 : mode === 'level' && !win ? .24 : .25 };
}
function openingRetry(level){
  if(lastShot?.p===100 && integrity<=0 && attempts<2)return 'Al 100% se rompe. Probá con '+level.p+'% de potencia.';
  if(attempts>=2)return 'Probá '+level.p+'% · '+(level.a?(level.a>0?'+':'')+level.a+'° a la '+(level.a>0?'izquierda':'derecha'):'recto')+' · sin frenar';
  if(integrity<=0)return 'El golpe fue fuerte. Bajá la potencia.';
  if(S.p[1]<surfaceY(S.p[2])-.4)return 'Buscá la madera entre los bordes iluminados.';
  if(Math.abs(S.p[0]-target.position.x)>.55)return level.hint;
  if(lastShot?.p<level.zone[0])return 'Te faltó fuerza. Llegá a la franja verde.';
  return S.p[2]>target.position.z?'Te pasaste. Frená un poco antes.':'Faltó recorrido. Probá soltar el freno antes.';
}
function showResult() {
  const r = pending; pending = null;
  if (!r) return;
  if(mode==='level'&&!r.win)lossAt=performance.now();
  rememberRun(r);
  window.dispatchEvent(new CustomEvent('pulso:result',{detail:{win:!!r.win,mode,level:levelIdx+1,steps:S.maxStep,integrity:Math.max(0,integrity),points:Number(r.pts)||0}}));
  // Campaign failures restart through the normal reset path, without a modal.
  if (mode === 'level' && !r.win) {
    const level=cur.bottle===LEVELS[levelIdx].bottle&&opening[levelIdx];
    const ref=PITS[levelIdx+1].ref;
    const hint=practiceLink?'Probá otra vez':level?openingRetry(level):attempts>=2?
      ((lastShot?.p>ref.p?'Menos fuerza':lastShot?.p<ref.p?'Más fuerza':'Ajustá la dirección')+' · '+ref.p+'% · '+ref.a+'°'):
      integrity<=0?'El impacto fue fuerte':S.p[1]<target.position.y-.5?'Caíste por un hueco':S.p[2]>target.position.z?'Te pasaste del círculo':'Te faltó recorrido';
    levelFails[levelIdx] = (levelFails[levelIdx] || 0) + 1;
    reset();
    $('result').classList.remove('campaign-victory');
    toast(r.kind==='miss' && r.dist>.55 && r.dist<1.55 ? 'A '+cm(r.dist-.55)+' del borde · '+hint : hint, '#8fe3b8');
    if (!practiceLink && !assisted() && levelFails[levelIdx] === RESCUE_AFTER) offerRescue();
    return;
  }
  $('rtitle').textContent = r.title; $('rtitle').style.color = r.win ? '#8fe3b8' : '#ff8a8a';
  $('rstars').innerHTML = r.win && ['level','extreme','free','tour','daily','run','infinite'].includes(mode) ? r.stars.map((s, i) => `<span class="${s ? 'got' : ''}" style="animation-delay:${i * .22}s">★</span>`).join('') : '';
  $('rlines').innerHTML = r.lines.join(' · ');
  if (mode === 'level') { const line = document.createElement('div'); line.textContent = r.win ? (integrity >= 99 ? 'Impecable. Ni una gota de drama.' : 'Casi… todavía sirve.') : 'La última botella merece otra oportunidad.'; $('rlines').append(line); }
  if (mode === 'level' && r.win && integrity >= 90) {
    const chapter = Math.min(4, Math.floor(levelIdx * 5 / Math.max(1, LEVELS.length)));
    if (!Array.isArray(save.storyRelics)) save.storyRelics = [];
    if (!save.storyRelics.includes(chapter)) {
      save.storyRelics.push(chapter);
      persist();
      const relics = ['Corcho de medianoche','Etiqueta de la mudanza','Sello de la abuela','Recuerdo del brindis','Corcho dorado'];
      const note = document.createElement('div');
      note.className = 'unlock';
      note.textContent = '✦ Recuerdo encontrado: ' + relics[chapter] + ' · ' + save.storyRelics.length + '/5';
      $('rlines').append(note);
    }
  }
  const nu = nextUnlock();
  $('rcoins').innerHTML = r.gain ? `<b>+${r.gain}</b> monedas${nu ? `<div class="mini"><i style="width:${Math.min(100, save.coins / nu[1] * 100)}%"></i></div><span class="small">${save.coins >= nu[1] ? `¡Ya podés desbloquear ${nu[0]}!` : `Faltan ${nu[1] - save.coins} para ${nu[0]}`}</span>` : ''}` : '';
  if (r.gain) flyCoins(Math.min(12, r.gain));
  if (mode !== 'zen' && save.chest >= 5 && !(mode === 'level' && r.win && campaignTargetReached)) setTimeout(openChest, 900);
  if (r.win && (r.perfect || r.stars.every(Boolean))) confetti();
  const el = $('rpts'); el.textContent = '';
  if (r.win && mode !== 'zen') { const t0 = performance.now(); const tick = (t) => { const k = clamp((t - t0) / 700, 0, 1); el.textContent = '+' + Math.round(r.pts * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  const nx = $('rnext');
  nx.classList.toggle('hide', !((mode === 'extreme' && r.win && xtI + 1 < XT_LEVELS.length) || mode === 'duel' || mode === 'relay' || (mode === 'tour' && r.win) || (mode === 'level' && r.win && campaignTargetReached && save.unlocked > LEVELS[levelIdx].id && levelIdx + 1 < LEVELS.length) || mode === 'run' || mode === 'infinite'));
  nx.textContent = mode === 'relay' ? (relay.over ? 'Otro relevo ▶' : 'Siguiente botella ▶') : mode === 'duel' ? (duelOver() ? 'Revancha ▶' : `Le toca al Jugador ${(duel.turn+1)%duel.ids.length+1} ▶`) : mode === 'tour' ? (tourNext(TOUR.indexOf(cur.house)) < 0 ? 'Gira completa 🏆' : 'Próximo destino ✈️') : (mode === 'run' || mode === 'infinite') ? (run.lives ? 'Seguir ▶' : mode === 'infinite' ? 'Nuevo récord ♾️' : 'Nueva racha') : (levelIdx === LEVELS.length - 1 ? 'Campaña completa' : 'Siguiente ▶');
  $('rretry').classList.toggle('hide', ['run', 'infinite', 'duel', 'relay'].includes(mode));
  $('rshare').classList.toggle('hide', !(mode === 'daily' && save.daily[today()].best > 0));
  if (mode === 'extreme' || mode === 'zen') $('rnear').innerHTML = ''; else nearUI(r);
  for (const t of (mode === 'zen' ? [] : unlockOnWin(r))) { const d = document.createElement('div'); d.className = 'unlock'; d.textContent = t; $('rlines').appendChild(d); }
  const again = mode === 'zen' || (r.win && mode === 'free');
  $('rretry').textContent = again ? 'Otra ronda ▶' : 'Reintentar (R)'; $('rretry').classList.toggle('main', again);
  $('rtune').classList.toggle('hide', !lastShot || ['run', 'infinite', 'duel', 'relay'].includes(mode) || (mode === 'daily' && save.daily[today()].used >= 5));
  const campaignVictory = r.win && (mode !== 'level' || campaignTargetReached) && !['zen','duel','relay'].includes(mode);
  const result = $('result');
  result.classList.toggle('campaign-victory', campaignVictory);
  if (campaignVictory) {
    $('rtitle').textContent = ['level','extreme'].includes(mode) ? '¡NIVEL SUPERADO!' : '¡BOTELLA A SALVO!';
    $('victory-place').textContent = (mode==='level'&&opening[levelIdx]?.place||HOUSES[cur.house].name) + (mode === 'level' ? ' · Nivel ' + (levelIdx + 1) : mode === 'extreme' ? ' · Extremo ' + (xtI + 1) : '');
    if(r.gift)$('victory-place').textContent=typeof r.gift==='string'?'¡Desbloqueaste '+r.gift+'!':'¡Ganaste Expreso neón! · Menú → Estilos';
    else if(mode==='level'&&levelIdx<4&&!save.owned.includes('expreso'))
      $('victory-place').textContent=opening[levelIdx].place+' · '+(levelIdx+1)+'/5 para Expreso neón';
    const seconds = Math.max(0, Math.floor(S.t || 0));
    $('victory-badge').textContent = '◉ +' + r.gain + ' monedas · ' + (integrity >= 99 ? 'Botella intacta' : 'Integridad ' + Math.round(integrity) + '%');
    $('victory-time').textContent = '◷ Tiempo: ' + String(Math.floor(seconds / 60)).padStart(2,'0') + ':' + String(seconds % 60).padStart(2,'0');
    $('victory-impacts').textContent = r.moment||('Impactos: ' + victoryImpacts);
    $('victory-bonus').textContent = 'Bonus: ×' + victoryMultiplier.toFixed(1);
    if(mode==='level'){
      $('victory-time').textContent='Centro · '+cm(r.dist);
      $('victory-bonus').textContent=adjusted?'Sin récord':newPrecision?'Nuevo récord':'Mejor · '+cm(save.accuracy[precisionKey()].dist);
      $('rshare').classList.remove('hide');$('rshare').textContent='Desafiar';
      if(adjusted){$('rshare').classList.add('hide');$('victory-badge').textContent='Tiro ajustado · ★★★ con puntería libre'}
      if(inDuelLink()){
        $('rtitle').textContent=Math.round(1000*r.dist)<challenge.mm?'¡SUPERASTE EL RETO!':'¡LLEGASTE!';
        $('victory-place').textContent='Reto · '+cm(challenge.mm/1000);
        $('victory-badge').textContent='Práctica · sin alterar tu campaña';
        nx.classList.add('hide');
      }
    }
    $('rsave').textContent='Video 9∶16';$('rreplay').textContent='Repetición';
    $('rretry').textContent = adjusted?'Probar sin ayuda':'Reintentar';
    $('victory-levels').textContent = practiceLink?'Salir del reto':mode === 'extreme' ? 'Extremos' : mode === 'level' ? 'Niveles' : 'Menú';
    $('victory-hint').style.visibility = nx.classList.contains('hide') ? 'hidden' : 'visible';
    if (!nx.classList.contains('hide') && ['level','extreme'].includes(mode)) nx.textContent = mode==='level'&&opening[levelIdx+1]?'Seguir · '+opening[levelIdx+1].name+' ▶':'SIGUIENTE NIVEL ▶';
  }
  $('result').classList.remove('hide'); $('bottom').classList.add('hide');
  if (campaignVictory && !nx.classList.contains('hide')) nx.focus({preventScroll:true});
  if(mode==='level'&&r.win&&(r.perfect||r.moment)&&save.autoReplay&&frames.length&&!calm.matches){
    startReplay();replayT=Math.max(0,frames.at(-1).t-1.5);
  }
}
function openChest() {
  if (save.chest < 5) return;
  save.chest = 0;
  const roll = Math.random(), prize = roll < .06 ? 150 : roll < .3 ? 60 : 30;
  save.coins += prize; persist();
  const o = document.createElement('div'); o.id = 'chest';
  o.innerHTML = `<div class="box">🎁</div><h2>¡Caja de premio!</h2><p>Tocá para abrirla</p>`;
  document.body.appendChild(o);
  let opened = false;
  o.onclick = () => {
    if (opened) { o.remove(); return; }
    opened = true; audio.chime([523, 659, 784, 1047, 1319, 1568], .08); confetti();
    o.innerHTML = `<div class="prize">+${prize}</div><h2>monedas</h2><p>${prize === 150 ? '¡PREMIO GORDO!' : 'Tocá para seguir'}</p>`; hud(); flyCoins(12);
  };
}
function flyCoins(n) {
  const to = $('walletbox').getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div'); c.className = 'fly'; document.body.appendChild(c);
    c.animate([{ transform:`translate(${innerWidth / 2 + rand(-60, 60)}px,${innerHeight * .65 + rand(-40, 40)}px) scale(1.2)` }, { transform:`translate(${to.left + 8}px,${to.top + 6}px) scale(.7)` }], { duration:650, delay:i * 55, easing:'cubic-bezier(.5,-.3,.6,1)', fill:'both' }).onfinish = () => { c.remove(); audio.chime([1568 + i * 40], 0, .05); };
  }
}
function confetti() {
  for (let i = 0; i < 90; i++) {
    const c = document.createElement('div'); c.className = 'conf'; c.style.background = ['#ffc966', '#8fe3b8', '#ff8a8a', '#9fc4ff', '#fdf6ea'][i % 5]; document.body.appendChild(c);
    const x = rand(0, innerWidth);
    c.animate([{ transform:`translate(${x}px,-20px) rotate(0)` }, { transform:`translate(${x + rand(-120, 120)}px,${innerHeight + 30}px) rotate(${rand(-900, 900)}deg)` }], { duration:rand(1500, 2900), delay:rand(0, 350), easing:'cubic-bezier(.3,.2,.7,1)', fill:'both' }).onfinish = () => c.remove();
  }
}
function next() {
  if (mode === 'relay') return relayNext();
  if (mode === 'extreme') { if (state === 'end' && !pending && xtI + 1 < XT_LEVELS.length && xtOpen(xtI + 1)) xtLoad(xtI + 1); return; }
  if (mode === 'duel') {
    if (state !== 'end' || pending) return;
    if (duelOver()) return startMode('duel');
    duel.turn=(duel.turn+1)%duel.ids.length; lastShot=null;ghost.count=0;histKey='';setup('cabin',duel.ids[duel.turn]); toast(`Jugador ${duel.turn + 1}, es tu turno`, '#ffc966'); return;
  }
  if (mode === 'tour') {
    const i = tourNext(TOUR.indexOf(cur.house));
    if (i < 0) { openSheet('home'); return; }
    if (save.stamps.includes(cur.house)) setup(TOUR[i], 'kids'); else reset();
    return;
  }
  if (practiceLink)return;
  if (mode === 'level') { if (state === 'end' && !pending && campaignTargetReached && save.unlocked > LEVELS[levelIdx].id && levelIdx + 1 < LEVELS.length) loadLevel(levelIdx + 1); }
  else if (mode === 'run' || mode === 'infinite') { if (run.lives) nextRun(); else startMode(mode); }
  else reset();
}
const canMidRetry = () => state === 'roll' && S.t > .25 && !pv && !recorder && replayT < 0 &&
  (['level', 'free', 'tour', 'extreme'].includes(mode) || (mode === 'daily' && save.daily[today()].used < 5));
function midRetry() {
  if (!canMidRetry()) return false;
  save.streak = 0; persist();   // abandonar cuenta como tiro perdido
  audio.stopMotion(); audio.roll(0, false, cur.bottle, cur.house);
  reset(); return true;
}
$('midretry').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); midRetry(); });
function retry() { if (state === 'roll' || state === 'push') { midRetry(); return; } if (mode === 'relay') { if (state === 'end') next(); return; } if (mode === 'duel') { if (state === 'end') next(); return; } if (mode === 'run' || mode === 'infinite') { if (state === 'end') next(); return; } if (state === 'roll') { attempts = Math.max(0, attempts); } reset(); }

/* ---------- menús ---------- */
