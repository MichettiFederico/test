/* ---------- la casa ---------- */
const houseGroup = new THREE.Group(); scene.add(houseGroup);
const obstacleGroup = new THREE.Group(); scene.add(obstacleGroup);
let activeObstacles = [];
function clearObstacles(){ obstacleGroup.traverse(o=>{ if(o!==obstacleGroup){o.geometry?.dispose(); if(o.material) o.material.dispose();} }); obstacleGroup.clear(); activeObstacles=[]; }
function spawnObstacles(difficulty=1){
  clearObstacles(); if(mode!=='infinite') return;
  const count=Math.min(5,1+Math.floor(difficulty/2));
  const palette=[0xff8a55,0x65d6c4,0xf5c451,0xb69cff];
  for(let i=0;i<count;i++){
    const z=1.1+Math.random()*(BOTTOM_Z-1.8), x=(Math.random()>.5?1:-1)*(0.55+Math.random()*.62), type=Math.random()<.55?'spinner':'block';
    const mat=std(palette[(i+difficulty)%palette.length],.35,.15,{emissive:palette[(i+difficulty)%palette.length],emissiveIntensity:.18});
    const obj= type==='spinner' ? mesh(new THREE.TorusGeometry(.22,.055,10,24),mat,x,surfaceY(z)+.22,z,obstacleGroup,false) : mesh(new THREE.BoxGeometry(.34,.34,.34),mat,x,surfaceY(z)+.2,z,obstacleGroup,false);
    obj.rotation.x=Math.PI/2; obj.userData.baseY=obj.position.y;
    activeObstacles.push({obj,x,z,r:type==='spinner'?.31:.34,type,hit:false,phase:Math.random()*6.28});
  }
}
let builtHouse = null, roomRT = null, scuffs = [];
const cubeRT = !FULL_EFFECTS ? null : new THREE.WebGLCubeRenderTarget(96, { type:THREE.HalfFloatType });
const cubeCam = cubeRT ? new THREE.CubeCamera(.1, 30, cubeRT) : null;
if (cubeCam) cubeCam.position.set(0, .7, -.2);
function captureRoom() {
  // El entorno procedural base alcanza para reflejos en equipos modestos;
  // evitamos seis renderizados extra al iniciar en PCs de pocos recursos.
  if (!FULL_EFFECTS || !cubeCam || !pm) { roomRT = null; return; }
  const hidden = scene.children.filter((o) => o !== houseGroup && !o.isLight && o.visible);
  hidden.forEach((o) => o.visible = false);
  try { cubeCam.update(renderer, scene); }
  finally { hidden.forEach((o) => o.visible = true); }
  roomRT?.dispose(); roomRT = pm.fromCubemap(cubeRT.texture);
}
const std = (color, roughness = .7, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = houseGroup, cast = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
const box = (w, h, d, mat, x, y, z, parent, cast) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent, cast);
const flames = [];
function decorate(id, floorY) {
  flames.length = 0;
  const led = { carpet:0xffd58a, cabin:0xffb35c, beach:0x7ff0e0, loft:0xff4fa3, marble:0xffe7b0, castle:0xff9a3c, dojo:0xffc27a, springfield:0xffd34e, hogwarts:0xffb45c, paris:0xffe0ad, tokyo:0xff6a72, newyork:0xffc15e, egypt:0xffd18a, rio:0x5ce0c1 }[id];
  const ledMat = std(led, .5, 0, { emissive:led, emissiveIntensity:id === 'loft' ? 1.6 : 1.05 });
  for (let i = 0; i < NUM_STEPS; i++) box(STAIR_W - .16, .008, .022, ledMat, 0, -i * STEP_H + .006, i * STEP_D - .016, houseGroup, false).userData.noAO = true;
  renderer.toneMappingExposure = id === 'marble' ? .8 : id === 'beach' ? 1 : 1.08;
  const W = STAIR_W, yAt = (z) => -clamp(z, 0, BOTTOM_Z) * STEP_H / STEP_D;
  const glow = (c, k = 2.6) => std(c, .5, 0, { emissive:c, emissiveIntensity:k });
  const wood = std(0x4a2c17, .55), gold = std(0xd4af37, .25, .95);
  // guirnaldas de luces a los dos lados
  const lights = { carpet:[0xffc97a], cabin:[0xffb45c], beach:[0xff7b72, 0xffd166, 0x6ee7c8, 0x8ab6ff], loft:[0xffe2b0], marble:[0xfff0d8] }[id];
  if (lights) for (const sd of [-1, 1]) {
    const pts = [];
    for (let z = -1.2, i = 0; z < END_Z - .2; z += .3, i++) pts.push(new THREE.Vector3(sd * (W / 2 - .05), yAt(z) + 2.12 - Math.abs(Math.sin(z * 2.1)) * .14, z));
    const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color:0x2a1c12 })); wire.userData.noAO = true; houseGroup.add(wire);
    const geo = new THREE.SphereGeometry(.027, 10, 8), mats = lights.map((c) => glow(c, 2.4));
    pts.forEach((q, i) => mesh(geo, mats[i % mats.length], q.x - sd * .01, q.y - .035, q.z, houseGroup, false));
  }
  const onWall = (sd, z, y, w, h, mat, d = .03) => box(d, h, w, mat, sd * (W / 2 - d / 2), yAt(z) + y, z, houseGroup, false);
  if (id === 'carpet') { // reloj y molduras
    for (const sd of [-1, 1]) for (let z = .5; z < END_Z - 1; z += 1.5) { onWall(sd, z, .34, 1.1, .018, gold, .012); onWall(sd, z, -.02, 1.1, .018, gold, .012); }
    const face = mesh(new THREE.CylinderGeometry(.3, .3, .05, 40), std(0xf6efe0, .5), -(W / 2 - .04), yAt(7.6) + 1.75, 7.6, houseGroup, false); face.rotation.z = Math.PI / 2;
    mesh(new THREE.TorusGeometry(.3, .03, 10, 40), gold, -(W / 2 - .07), yAt(7.6) + 1.75, 7.6).rotation.y = Math.PI / 2;
    onWall(-1, 7.6, 1.83, .025, .19, wood, .1); onWall(-1, 7.54, 1.75, .14, .025, wood, .1);
  }
  if (id === 'cabin') { // vigas y hogar
    for (let z = BOTTOM_Z + .9; z < END_Z - 1; z += 1.7) box(W, .13, .13, wood, 0, floorY + 3.35, z, houseGroup, false);
    for (const sd of [-1, 1]) for (let z = .3; z < BOTTOM_Z; z += 1.86) box(.07, 2.3, .12, wood, sd * (W / 2 - .035), yAt(z) + 1.05, z, houseGroup, false);
    const x = W / 2 - .13, z = BOTTOM_Z + 2;
    box(.26, .9, 1.1, std(0x8a6f5c, .95), x, floorY + .45, z); box(.02, .48, .62, std(0x140b06, 1), x - .135, floorY + .3, z); box(.34, .09, 1.3, wood, x - .02, floorY + .94, z);
    for (let i = 0; i < 6; i++) { const f = mesh(new THREE.ConeGeometry(.06, .26, 8), glow(i % 2 ? 0xff7a1a : 0xffc23a, 2.8), x - .15, floorY + .2, z - .22 + i * .088, houseGroup, false); flames.push(f); }
  }
  if (id === 'castle') { // antorchas y estandartes
    for (const sd of [-1, 1]) for (const z of [.6, 3.2, 5.8, 8.4]) {
      const y = yAt(z) + 1.45;
      mesh(new THREE.CylinderGeometry(.03, .018, .34, 10), wood, sd * (W / 2 - .09), y, z).rotation.z = sd * .3;
      const f = mesh(new THREE.ConeGeometry(.07, .24, 10), glow(0xff8a1f, 3.2), sd * (W / 2 - .15), y + .28, z, houseGroup, false); flames.push(f);
    }
    for (const sd of [-1, 1]) for (const z of [1.9, 7.1]) { onWall(sd, z, 1.5, .5, 1.1, std(sd > 0 ? 0x7f1d1d : 0x1f3b6d, .9)); onWall(sd, z, 2.08, .62, .05, gold, .06); onWall(sd, z, 1.55, .18, .18, gold, .04); }
  }
  if (id === 'dojo') { // faroles de papel y rama de cerezo
    for (const sd of [-1, 1]) for (let z = .2; z < END_Z - .5; z += 2.1) {
      const y = yAt(z) + 1.9, lantern = mesh(new THREE.SphereGeometry(.15, 20, 14), glow(sd > 0 ? 0xffcf8a : 0xff6a55, 1.5), sd * (W / 2 - .18), y, z, houseGroup, false); lantern.scale.y = 1.25;
      for (const dy of [-.19, .19]) mesh(new THREE.CylinderGeometry(.07, .07, .03, 16), wood, sd * (W / 2 - .18), y + dy, z);
    }
    const petal = std(0xffb7cc, .7, 0, { emissive:0xff8fb0, emissiveIntensity:.25 }), pg = new THREE.SphereGeometry(.045, 8, 6);
    for (let i = 0; i < 150; i++) { const t = Math.random(); mesh(pg, petal, -(W / 2) + t * 1.5 + rand(-.14, .14), floorY + 2.55 - t * .45 + rand(-.17, .17), END_Z - .22 + rand(-.1, .08), houseGroup, false); }
  }
  if (id === 'beach') { // tablas de surf
    [[-1, 1.6, 0xff6f61], [1, 4.4, 0x2ec4b6], [-1, 7.4, 0xffca3a]].forEach(([sd, z, c]) => {
      const b = mesh(new THREE.SphereGeometry(.5, 32, 20), std(c, .25), sd * (W / 2 - .05), yAt(z) + 1.45, z, houseGroup, false); b.scale.set(.07, 1.5, .42); b.rotation.x = sd * .22;
      const st = mesh(new THREE.SphereGeometry(.5, 24, 16), std(0xffffff, .3), sd * (W / 2 - .09), yAt(z) + 1.45, z, houseGroup, false); st.scale.set(.02, 1.42, .08); st.rotation.x = sd * .22;
    });
  }
  if (id === 'loft') { // carteles de neón
    const neon = (text, color, x, y, z, ry, w) => {
      const t = canvasTex(512, 160, (c) => { c.font = '800 92px Fraunces, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = color; c.shadowBlur = 30; c.strokeStyle = color; c.lineWidth = 7; c.strokeText(text, 256, 82); c.strokeText(text, 256, 82); c.fillStyle = '#fff'; c.fillText(text, 256, 82); });
      const m = mesh(new THREE.PlaneGeometry(w, w * .3125), new THREE.MeshBasicMaterial({ map:t, transparent:true, depthWrite:false, color:new THREE.Color(1.6, 1.6, 1.6) }), x, y, z, houseGroup, false); m.rotation.y = ry; m.userData.noAO = true;
      const l = new THREE.PointLight(new THREE.Color(color), 2, 4, 1.6); l.position.set(x * .7, y, z - .3); houseGroup.add(l);
    };
    neon('PULSO', '#ff3d9a', 0, floorY + 2.8, END_Z - .04, Math.PI, 1.8);
    neon('cheers', '#3df2ff', W / 2 - .04, yAt(3.4) + 1.6, 3.4, -Math.PI / 2, 1.2);
  }
  if (id === 'marble') { // columnas y araña de cristal
    const stone = std(0xe8e2d6, .3);
    for (const sd of [-1, 1]) for (const z of [.4, 3, 5.6, 8.2]) { mesh(new THREE.CylinderGeometry(.075, .085, 2.5, 20), stone, sd * (W / 2 - .07), yAt(z) + 1.2, z); for (const y of [.02, 2.45]) box(.18, .08, .22, gold, sd * (W / 2 - .09), yAt(z) + y, z); }
    const cy = floorY + 2.75, cz = BOTTOM_Z + 1.8;
    mesh(new THREE.TorusGeometry(.45, .022, 8, 40), gold, 0, cy, cz).rotation.x = Math.PI / 2;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; mesh(new THREE.OctahedronGeometry(.045), glow(0xfff3d0, i % 2 ? 2.8 : .9), Math.cos(a) * .45, cy - (i % 2 ? .07 : .17), cz + Math.sin(a) * .45, houseGroup, false); }
    box(.02, .7, .02, gold, 0, cy + .35, cz);
  }
  // cortinas a los lados del ventanal
  const drape = std({ carpet:0x8d2f36, cabin:0x6b7f4a, beach:0x2f8fb3, loft:0x25262b, marble:0x243b55, dojo:0x7a2e22, castle:0x4a1020 }[id], .85);
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.055, .085, 1.95, 10), drape, sd * (1.07 + i * .1), floorY + 1.5, END_Z - .09);
  box(2.95, .05, .05, gold, 0, floorY + 2.52, END_Z - .09);
}
/* ---------- escenarios a medida: casa de dibujito y castillo con escaleras móviles ---------- */
let houseAnim = [];
const yStair = (z) => -clamp(z, 0, BOTTOM_Z) * STEP_H / STEP_D;
function balustrade(mat, x, parent = houseGroup, h = .72, knob = null) {
  const slope = Math.atan2(STEP_H, STEP_D), len = Math.hypot(BOTTOM_Z, NUM_STEPS * STEP_H), fy = -NUM_STEPS * STEP_H;
  box(.11, .08, len, mat, x, fy / 2 + h, BOTTOM_Z / 2, parent).rotation.x = slope;
  box(.11, .08, LAND_D, mat, x, h, -LAND_D / 2, parent);
  box(.11, .08, FLOOR_D, mat, x, fy + h, BOTTOM_Z + FLOOR_D / 2, parent);
  for (let z = -LAND_D + .15; z < END_Z - .1; z += STEP_D / 2) { const b = z < 0 ? 0 : surfaceY(z); box(.055, yStair(z) + h - b, .055, mat, x, (yStair(z) + h + b) / 2, z, parent); }
  for (const z of [0, BOTTOM_Z]) {
    box(.17, h + .3, .17, mat, x, yStair(z) + (h + .3) / 2, z, parent);
    if (knob) mesh(new THREE.SphereGeometry(.14, 24, 16), knob, x, yStair(z) + h + .42, z, parent);
  }
}
function buildToonHouse() {
  scene.background = new THREE.Color(0xe9619a); scene.fog = new THREE.Fog(0xe9619a, 20, 42);
  sun.color.set(0xfff0e4); sun.intensity = 1.7; hemi.intensity = 1.05;
  const grad = new THREE.DataTexture(new Uint8Array([120, 185, 255]), 3, 1, THREE.RedFormat); grad.needsUpdate = true;
  const toon = (c) => new THREE.MeshToonMaterial({ color:c, gradientMap:grad });
  const wall = toon(0xf08ab6), wall2 = toon(0xe8569a), purple = toon(0x9a55c8), dark = toon(0x6d3a9e), tread = toon(0x6470c4), runner = toon(0x8791e0), wood = toon(0x9b4b35), line = toon(0x3b1830);
  const W = STAIR_W, fy = -NUM_STEPS * STEP_H, run = LAND_D + BOTTOM_Z + FLOOR_D, cz = -LAND_D + run / 2;
  box(W, .09, LAND_D + 1.8, tread, 0, -.045, -(LAND_D + 1.8) / 2);
  for (let k = 0; k < NUM_STEPS; k++) {
    const top = -(k + 1) * STEP_H, z = k * STEP_D;
    box(W, STEP_H - .085, .05, dark, 0, -k * STEP_H - .09 - (STEP_H - .09) / 2, z - .045);
    box(W, .09, STEP_D + .025, tread, 0, top - .045, z + STEP_D / 2 - .0125);
    box(W * .66, .012, STEP_D - .05, runner, 0, top + .006, z + STEP_D / 2);
    box(W, .03, .035, line, 0, -k * STEP_H - .03, z + .012);
  }
  box(W, .2, FLOOR_D, toon(0xc9548c), 0, fy - .1, BOTTOM_Z + FLOOR_D / 2);
  for (const s of [-1, 1]) {
    box(.3, 12, run, s < 0 ? wall2 : wall, s * (W / 2 + .15), -2, cz, houseGroup, false);
    balustrade(purple, s * (W / 2 - .08), houseGroup, .68, purple);
  }
  box(W, 9, .3, wall2, 0, fy + 4, END_Z + .15, houseGroup, false);
  // puerta en arco al pie de la escalera
  const arch = (w, h) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, h); sh.absarc(0, h, w / 2, Math.PI, 0, true); sh.lineTo(w / 2, 0); return new THREE.ShapeGeometry(sh, 32); };
  mesh(arch(1.22, 1.72), line, .55, fy, END_Z - .008, houseGroup, false).rotation.y = Math.PI;
  mesh(arch(1.1, 1.69), wood, .55, fy, END_Z - .016, houseGroup, false).rotation.y = Math.PI;
  mesh(new THREE.SphereGeometry(.065, 20, 14), purple, .15, fy + 1, END_Z - .06);
  // cuadros: paisajes simples
  const scenes = [['#7ed4e6', '#58a55c', '#ffe066'], ['#ffd1a1', '#3c78b4', '#fff'], ['#b9e59b', '#d9534f', '#7a3e9d'], ['#a8d8ff', '#e6c27a', '#ff8c42'], ['#ffe9f2', '#4b8f8c', '#f25f5c']];
  [[-1, .9], [1, 2.5], [-1, 4.2], [1, 5.9], [-1, 8.6], [1, 9.6]].forEach(([s, z], i) => {
    const c3 = scenes[i % 5], tex = canvasTex(256, 320, (c) => {
      c.fillStyle = c3[0]; c.fillRect(0, 0, 256, 320);
      c.fillStyle = c3[2]; c.strokeStyle = '#2b1020'; c.lineWidth = 7; c.beginPath(); c.arc(180, 85, 42, 0, 7); c.fill(); c.stroke();
      c.fillStyle = c3[1]; c.beginPath(); c.moveTo(-10, 330); c.lineTo(-10, 210); c.quadraticCurveTo(100, 110, 266, 230); c.lineTo(266, 330); c.fill(); c.stroke();
    });
    const y = yStair(z) + 1.65, x = s * (W / 2 - .025), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = 0; houseGroup.add(g);
    box(.05, .86, .68, line, 0, 0, 0, g, false); box(.07, .8, .62, wood, 0, 0, 0, g, false);
    const p = mesh(new THREE.PlaneGeometry(.48, .66), new THREE.MeshBasicMaterial({ map:tex }), -s * .041, 0, 0, g, false); p.rotation.y = -s * Math.PI / 2;
  });
  // el señor en pijama que sube la escalera
  const man = new THREE.Group(); houseGroup.add(man);
  const skin = toon(0xb9785a), pj = toon(0x49a078), pj2 = toon(0xf4f1de), hair = toon(0x2d2a32);
  const part = (geo, mat, x, y, z, parent = man) => mesh(geo, mat, x, y, z, parent);
  part(new THREE.CapsuleGeometry(.19, .34, 6, 16), pj, 0, .83, 0);
  for (let i = 0; i < 3; i++) part(new THREE.SphereGeometry(.028, 10, 8), pj2, 0, .72 + i * .13, .19);
  const head = new THREE.Group(); head.position.y = 1.31; man.add(head);
  part(new THREE.SphereGeometry(.17, 24, 18), skin, 0, 0, 0, head);
  part(new THREE.SphereGeometry(.05, 12, 10), skin, 0, -.02, .18, head);
  part(new THREE.TorusGeometry(.065, .028, 8, 16, Math.PI), hair, 0, -.085, .155, head);
  for (const s of [-1, 1]) part(new THREE.BoxGeometry(.055, .014, .02), line, s * .065, .05, .16, head);
  const cap = part(new THREE.ConeGeometry(.175, .42, 20), pj2, .04, .27, -.02, head); cap.rotation.z = -.5;
  part(new THREE.SphereGeometry(.06, 12, 10), pj, .27, .43, -.02, head);
  const limb = (x, y, len, r, mat, end) => { const g = new THREE.Group(); g.position.set(x, y, 0); man.add(g); part(new THREE.CapsuleGeometry(r, len, 4, 10), mat, 0, -len / 2, 0, g); part(new THREE.SphereGeometry(r * 1.2, 12, 10), end, 0, -len - r, end === skin ? 0 : .06, g); return g; };
  const legs = [-1, 1].map((s) => limb(s * .1, .54, .38, .075, pj, pj2)), arms = [-1, 1].map((s) => limb(s * .26, 1.03, .36, .062, pj, skin));
  man.rotation.y = Math.PI;
  houseAnim.push((t) => {
    const u = (t / 17) % 1, z = lerp(BOTTOM_Z + 1.6, -1.9, u), ph = z / STEP_D * Math.PI;
    const k = z / STEP_D, f = k - Math.floor(k), e = clamp((.45 - f) / .45, 0, 1);
    const y = z < 0 ? 0 : z >= BOTTOM_Z ? fy : lerp(surfaceY(z), surfaceY(z - STEP_D), e * e * (3 - 2 * e));
    man.position.set(1.15, y + Math.abs(Math.sin(ph)) * .035, z);
    legs.forEach((l, i) => l.rotation.x = Math.sin(ph + i * Math.PI) * .7);
    arms.forEach((a, i) => a.rotation.x = -.55 + Math.sin(ph + (1 - i) * Math.PI) * .45);
    head.rotation.z = Math.sin(t * 1.3) * .14; head.rotation.x = .12;
    man.scale.setScalar(Math.min(1, u * 25, (1 - u) * 25));
  });
}
function buildMagicCastle() {
  scene.background = new THREE.Color(0x0d0a08); scene.fog = new THREE.Fog(0x0d0a08, 13, 34);
  sun.color.set(0xffc98a); sun.intensity = 1.9; hemi.intensity = .65;
  const T = makeTex('stone');
  const tread = std(0xcbb89a, .9, 0, { map:T.map, normalMap:T.normalMap }), stone = std(0x9d8b70, .92), dark = std(0x5b4e3d, .95), gold = std(0xc09a52, .3, .9);
  const W = STAIR_W, fy = -NUM_STEPS * STEP_H;
  box(W, .35, LAND_D + 1.8, tread, 0, -.175, -(LAND_D + 1.8) / 2);
  for (let k = 0; k < NUM_STEPS; k++) {
    const top = -(k + 1) * STEP_H, z = k * STEP_D;
    box(W, .62, STEP_D + .025, tread, 0, top - .31, z + STEP_D / 2 - .0125);
    box(W, .025, .035, dark, 0, -k * STEP_H - .015, z + .012);
  }
  box(W, .5, FLOOR_D, tread, 0, fy - .25, BOTTOM_Z + FLOOR_D / 2);
  for (const s of [-1, 1]) balustrade(stone, s * (W / 2 + .06), houseGroup, .72, stone);
  // la torre: cuatro paredes altas llenas de cuadros
  const X = 10.5, Z0 = -7, Z1 = 19, wallMat = std(0x6f6049, .97);
  for (const s of [-1, 1]) box(.4, 34, Z1 - Z0, wallMat, s * X, -3, (Z0 + Z1) / 2, houseGroup, false);
  box(2 * X, 34, .4, wallMat, 0, -3, Z1, houseGroup, false);
  const paints = ['#3b2a2a', '#22332c', '#2b2b40', '#4a3820'].map((bg) => new THREE.MeshBasicMaterial({ map:canvasTex(128, 160, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, 128, 160);
    const g = c.createRadialGradient(64, 65, 5, 64, 75, 85); g.addColorStop(0, 'rgba(255,215,150,.5)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.fillRect(0, 0, 128, 160);
    c.fillStyle = 'rgba(15,10,8,.75)'; c.beginPath(); c.arc(64, 62, 25, 0, 7); c.fill(); c.beginPath(); c.ellipse(64, 150, 52, 58, 0, 0, 7); c.fill();
  }) }));
  let n = 0;
  const hang = (x, y, z, ry) => {
    const w = .8 + (n % 3) * .35, h = w * 1.28, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; houseGroup.add(g);
    box(w + .16, h + .16, .08, gold, 0, 0, 0, g, false);
    mesh(new THREE.PlaneGeometry(w, h), paints[n++ % 4], 0, 0, .05, g, false);
  };
  for (let row = 0; row < 5; row++) {
    for (let z = -4; z < 18; z += 2.3) for (const s of [-1, 1]) hang(s * (X - .25), -8 + row * 2.6 + (n % 2) * .5, z, -s * Math.PI / 2);
    for (let x = -8.5; x < 9; x += 2.3) hang(x, -8 + row * 2.6 + (n % 2) * .5, Z1 - .25, Math.PI);
  }
  // escaleras que giran sobre su pivote: se detienen, giran, se detienen
  const flight = (x, y, z, base, swing, period, offset, rise) => {
    const g = new THREE.Group(); g.position.set(x, y, z); houseGroup.add(g);
    const N = 14, d = .36, h = rise / N, len = N * d, sl = Math.atan2(rise, len), L = Math.hypot(len, rise);
    for (let i = 0; i < N; i++) box(1.25, Math.abs(h) + .28, d + .01, stone, 0, i * h - .14, i * d, g);
    for (const s of [-1, 1]) {
      box(.12, .1, L, stone, s * .68, rise / 2 + .7, len / 2, g).rotation.x = -sl;
      for (let i = 0; i < N; i++) box(.07, .7, .07, stone, s * .68, i * h + .35, i * d, g);
    }
    box(1.6, .3, 1.1, dark, 0, -.15, -.55, g);
    mesh(new THREE.CylinderGeometry(.5, .35, 12, 16), dark, 0, -6.2, -.55, g);
    houseAnim.push((t) => {
      const c = (t + offset) / period, i = Math.floor(c), f = clamp((c - i - .42) / .58, 0, 1), e = f * f * (3 - 2 * f);
      g.rotation.y = base + swing * (i % 2 ? 1 - e : e);
    });
  };
  flight(-7.35, -1.2, -.5, .15, 1.15, 7, 0, 2.3);
  flight(7.35, -2.6, 2.4, -.1, -1.25, 8, 2.5, 2.6);
  flight(-7.35, -4.4, 6.6, .9, 1.3, 9, 4, -2.1);
  flight(7.35, -.4, 8.2, -2.3, 1.2, 7.5, 1.2, 2.2);
  flight(-7.35, .9, 12.6, 2.6, -1.1, 8.5, 5.5, 1.9);
  flight(7.35, -5.2, 13.6, 2.4, 1.2, 10, 3.3, 2.4);
  // velas flotando
  const wax = std(0xf3ead2, .8), fire = new THREE.MeshBasicMaterial({ color:0xffb84d });
  const candles = [];
  for (let i = 0; i < 46; i++) {
    const g = new THREE.Group(), side = i % 3 ? (i % 2 ? 1 : -1) * rand(1.9, 7.5) : rand(-1.5, 1.5), z = rand(-.5, 16);
    g.userData = { y:yStair(z) + rand(2.3, 5), ph:rand(0, 7) }; g.position.set(side, g.userData.y, z); houseGroup.add(g);
    mesh(new THREE.CylinderGeometry(.035, .035, .26, 8), wax, 0, 0, 0, g, false);
    mesh(new THREE.SphereGeometry(.045, 8, 6), fire, 0, .19, 0, g, false).scale.y = 1.8;
    candles.push(g);
  }
  houseAnim.push((t) => { for (const g of candles) g.position.y = g.userData.y + Math.sin(t * 1.1 + g.userData.ph) * .14; });
  for (const [z, s] of [[1.5, -1], [6, 1], [10, -1]]) { const l = new THREE.PointLight(0xffaa55, 5, 8, 1.5); l.position.set(s * 2.2, yStair(z) + 2.2, z); houseGroup.add(l); }
}
/* ---------- mundos ambientados: la escalera en medio de cada lugar ---------- */
function world({ sky, fog = [20, 58], sunC = 0xffe0b0, sunI = 2.1, amb = .75, ground, step, rail, gy = -10 }) {
  scene.background = new THREE.Color(sky); scene.fog = new THREE.Fog(sky, fog[0], fog[1]);
  sun.color.set(sunC); sun.intensity = sunI; hemi.intensity = amb;
  const flat = (c, extra = {}) => std(c, .85, 0, { flatShading:true, ...extra });
  const glow = (c) => new THREE.MeshBasicMaterial({ color:c });
  const W = STAIR_W, fy = -NUM_STEPS * STEP_H, T = makeTex(step.tex);
  const tread = std(step.color, .75, 0, { map:T.map, normalMap:T.normalMap }), side = std(step.side, .9), rm = std(rail, .6);
  box(W, .4, LAND_D + 1.8, tread, 0, -.2, -(LAND_D + 1.8) / 2);
  for (let k = 0; k < NUM_STEPS; k++) {
    const top = -(k + 1) * STEP_H, z = k * STEP_D;
    box(W, .62, STEP_D + .025, tread, 0, top - .31, z + STEP_D / 2 - .0125);
    box(W, .025, .035, rm, 0, -k * STEP_H - .015, z + .012);
  }
  box(W, .5, FLOOR_D, tread, 0, fy - .25, BOTTOM_Z + FLOOR_D / 2);
  const edges = openEdges(builtHouse);
  for (const s of [-1, 1]) if (!(s < 0 ? edges.left : edges.right)) balustrade(rm, s * (W / 2 + .06), houseGroup, .6, rm);
  if (!edges.end) box(W, .6, .18, rm, 0, fy + .3, END_Z + .09);
  for (const z of [-1.5, 2.5, 6, 10]) { const y = (z < 0 ? 0 : surfaceY(z)) - .5; box(W * .8, y - gy, .7, side, 0, (y + gy) / 2, z, houseGroup, false); }
  if (ground != null) { const g = mesh(new THREE.PlaneGeometry(160, 160), std(ground, 1), 0, gy, 12, houseGroup, false); g.rotation.x = -Math.PI / 2; g.castShadow = false; }
  const add = (geo, mat, x, y, z, p = houseGroup) => mesh(geo, mat, x, y, z, p, false);
  const B = (w, h, d, c, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), c.isMaterial ? c : flat(c), x, y, z, p);
  const C = (r1, r2, h, n, c, x, y, z, p) => add(new THREE.CylinderGeometry(r1, r2, h, n), c.isMaterial ? c : flat(c), x, y, z, p);
  const S = (r, c, x, y, z, p) => add(new THREE.SphereGeometry(r, 16, 12), c.isMaterial ? c : flat(c), x, y, z, p);
  const G = (x = 0, y = 0, z = 0, p = houseGroup) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const anim = (f) => houseAnim.push(f);
  const fall = (n, c, size, speed, sway) => {
    const a = new Float32Array(n * 3), seed = Array.from({ length:n }, () => [rand(-12, 12), rand(0, 14), rand(-4, 24)]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color:c, size, transparent:true, opacity:.9, depthWrite:false }));
    pts.frustumCulled = false; pts.userData.noAO = true; houseGroup.add(pts);
    anim((t) => { seed.forEach(([x, y, z], i) => { a[i * 3] = x + Math.sin(t + i) * sway; a[i * 3 + 1] = gy + (((y - t * speed) % 14) + 14) % 14; a[i * 3 + 2] = z; }); geo.attributes.position.needsUpdate = true; });
  };
  const palm = (x, z, h = 4.5) => { const g = G(x, gy, z); C(.12, .2, h, 7, 0x8a6238, 0, h / 2, 0, g);
    const top = G(0, h, 0, g); for (let i = 0; i < 7; i++) { const l = G(0, 0, 0, top); l.rotation.y = i * .9; const b = B(.42, .06, 2, 0x3f8f3a, 0, -.3, .95, l); b.rotation.x = .38; }
    anim((t) => top.rotation.z = Math.sin(t * 1.2 + x) * .07); };
  return { flat, glow, fy, gy, add, B, C, S, G, anim, fall, palm };
}
const WORLDS = {
  egypt() {
    const w = world({ sky:0xf0b86e, sunC:0xffc070, sunI:2.6, ground:0xdcae62, step:{ tex:'stone', color:0xf0d193, side:0xb98d4b }, rail:0xc79a52 });
    const { B, C, S, G, gy } = w;
    [[-9, 19, 7.5], [1.5, 26, 9.5], [11, 20, 6.5], [-17, 8, 6], [16, 7, 5]].forEach(([x, z, h]) => {
      w.add(new THREE.ConeGeometry(h * .95, h, 4), w.flat(0xd9a85b), x, gy + h / 2, z).rotation.y = Math.PI / 4;
      w.add(new THREE.ConeGeometry(h * .19, h * .2, 4), std(0xffd75e, .25, .9), x, gy + h * .905, z).rotation.y = Math.PI / 4; });
    for (let i = 0; i < 16; i++) { const s = S(1, 0xcf9d52, rand(-24, 24), gy - .2, rand(-6, 32)); if (Math.abs(s.position.x) < 4) s.position.x += 9; s.scale.set(rand(2, 5), rand(.5, 1.2), rand(2, 4)); }
    const sp = G(6.2, gy, 11.5); sp.rotation.y = -2.5; const c = 0xc9974f;
    B(1.6, 1.3, 4, c, 0, .65, 0, sp); B(.45, .5, 2, c, -.55, .25, 2.7, sp); B(.45, .5, 2, c, .55, .25, 2.7, sp); B(1.1, 2.3, 1.1, c, 0, 1.9, 1.6, sp); B(1.8, 1.6, .7, 0x2f5f8a, 0, 2.6, 1.35, sp);
    for (const s of [-1, 1]) { C(.32, .5, 6.5, 4, 0xb98d4b, s * 3, gy + 3.25, 3); w.palm(s * 5, 4.5, 5); w.palm(s * 7, 14, 4); }
    for (let i = 0; i < 4; i++) { const g = G(); const k = 0xa8743c;
      B(.55, .6, 1.4, k, 0, 1.25, 0, g); S(.32, k, 0, 1.75, 0, g); B(.22, 1, .25, k, 0, 1.75, .85, g).rotation.x = .5; B(.25, .25, .55, k, 0, 2.2, 1.25, g); B(.6, .08, .6, [0xc0392b, 0x2980b9, 0x27ae60, 0x8e44ad][i], 0, 1.58, -.45, g);
      const L = [[-.2, .5], [.2, .5], [-.2, -.5], [.2, -.5]].map(([x, z]) => { const l = G(x, 1, z, g); B(.14, 1, .14, k, 0, -.5, 0, l); return l; });
      w.anim((t) => { const u = ((t * .03 + i * .065) % 1); g.position.set(lerp(-22, 22, u), gy, 14.5); g.rotation.y = Math.PI / 2; L.forEach((l, j) => l.rotation.x = Math.sin(t * 3 + j * 1.6 + i) * .35); }); }
  },
  tokyo() {
    const w = world({ sky:0x1b1440, fog:[18, 55], sunC:0xc9a8ff, sunI:1.5, amb:.95, ground:0x25203f, step:{ tex:'tatami', color:0xe9d9b0, side:0x4a2630 }, rail:0xc8302c });
    const { B, C, S, G, gy, glow } = w;
    w.add(new THREE.ConeGeometry(17, 9.5, 48), w.flat(0x5b5b9a), 0, gy + 4.75, 33);
    w.add(new THREE.ConeGeometry(5.4, 3.05, 48), w.flat(0xf4f1ff), 0, gy + 8.02, 33);
    for (const z of [1.4, 4.8, 8.6, 11.6]) { const y = surfaceY(z), r = 0xd7342e;
      for (const s of [-1, 1]) C(.09, .11, 2.75, 12, r, s * 1.9, y + 1.2, z);
      B(4.6, .17, .24, 0x17110f, 0, y + 2.65, z); B(4.1, .13, .17, r, 0, y + 2.3, z);
      for (const s of [-1, 1]) { const l = S(.17, glow(0xffb05a), s * 1.55, y + 1.95, z); l.scale.y = 1.3; w.anim((t) => l.position.x = s * 1.55 + Math.sin(t * 1.5 + z) * .05); } }
    const neon = [0xff3fa4, 0x3df2ff, 0xffe14d, 0x9d6bff];
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * rand(5.5, 19), z = rand(-3, 21), h = rand(3, 8.5);
      B(rand(1.6, 2.8), h, rand(1.6, 2.8), 0x2d2858, x, gy + h / 2, z);
      for (let k = 0; k < 3; k++) { const n = B(.12, rand(.8, 2), rand(.3, .8), glow(neon[(i + k) % 4]), x - s * 1.45, gy + rand(1.5, h - .8), z + rand(-.7, .7)); if (k === 0) w.anim((t) => n.visible = Math.sin(t * 2 + i * 3) > -.85); } }
    const p = G(-4.4, gy, 7.5); for (let k = 0; k < 5; k++) { B(2.2 - k * .25, 1, 2.2 - k * .25, 0xa8322d, 0, .7 + k * 1.45, 0, p); w.add(new THREE.ConeGeometry(2.5 - k * .28, .75, 4), w.flat(0x2b2b33), 0, 1.55 + k * 1.45, 0, p).rotation.y = Math.PI / 4; }
    for (const [x, z] of [[2.9, .8], [-2.9, 3], [3.2, 6], [3.4, 11.5], [-3, 12]]) { const y = (z < BOTTOM_Z ? surfaceY(z) : w.fy); C(.12, .2, y - gy + 1.6, 7, 0x4d3026, x, (y + gy + 1.6) / 2, z); for (let k = 0; k < 6; k++) S(rand(.55, .9), k % 2 ? 0xffa6c9 : 0xff7fb0, x + rand(-.8, .8), y + 1.9 + rand(-.3, .7), z + rand(-.8, .8)); }
    w.fall(520, 0xffb3d1, .13, .9, .7);
  },
  paris() {
    const w = world({ sky:0xf2a393, fog:[22, 62], sunC:0xffb080, sunI:2.2, ground:0x6f8f58, step:{ tex:'marble', color:0xf1e7d8, side:0xb9a58c }, rail:0x2f2a2a });
    const { B, C, S, G, gy, glow } = w, iron = w.flat(0x6b4a3a), t0 = G(0, gy, 20.5); t0.scale.setScalar(.54);
    for (const [a, b, r0, r1] of [[0, 3.2, 5, 2.6], [3.2, 6.3, 2.6, 1.3], [6.3, 10.6, 1.3, .12]]) w.add(new THREE.CylinderGeometry(r1, r0, b - a, 4, 1, true), std(0x6b4a3a, .5, .6, { side:THREE.DoubleSide }), 0, (a + b) / 2, 0, t0).rotation.y = Math.PI / 4;
    B(5.3, .35, 5.3, iron, 0, 3.2, 0, t0); B(2.8, .28, 2.8, iron, 0, 6.3, 0, t0);
    const lights = Array.from({ length:70 }, () => { const y = rand(.3, 10.3), r = (y < 3.2 ? lerp(5, 2.6, y / 3.2) : y < 6.3 ? lerp(2.6, 1.3, (y - 3.2) / 3.1) : lerp(1.3, .12, (y - 6.3) / 4.3)) * .72, s = Math.random() * 4 | 0, u = rand(-r, r); return S(.075, glow(0xfff1a8), [u, r, u, -r][s], y, [-r, u, r, u][s], t0); });
    w.anim((t) => lights.forEach((l, i) => l.visible = Math.sin(t * 5 + i * 7.3) > .1));
    for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, x = s * (6 + (i % 3) * 4.5), z = -2 + (i >> 1) * 2.5, h = rand(2.6, 4);
      B(3.4, h, 2.2, 0xead9bd, x, gy + h / 2, z); B(3.5, .9, 2.3, 0x56616e, x, gy + h + .45, z);
      for (let k = -1; k < 2; k++) B(.08, .65, .4, glow(0xffd27a), x - s * 1.73, gy + h * .6, z + k * .7); }
    for (const s of [-1, 1]) for (const z of [-1, 3.2, 7.4, 11.3]) { const y = z < 0 ? 0 : z < BOTTOM_Z ? surfaceY(z) : w.fy; C(.04, .06, 2, 8, 0x222222, s * 1.95, y + 1, z); S(.16, glow(0xffdf8f), s * 1.95, y + 2.1, z); }
    const bl = G(); S(1.5, 0xe4572e, 0, 0, 0, bl).scale.y = 1.2; w.add(new THREE.TorusGeometry(1.5, .12, 8, 32), w.flat(0xf3c969), 0, 0, 0, bl).rotation.x = Math.PI / 2; B(.6, .5, .6, 0x8a5a2b, 0, -2.6, 0, bl);
    w.anim((t) => bl.position.set(-7.5 + Math.sin(t * .12) * 2.5, -3.6 + Math.sin(t * .5) * .6, 14 + Math.cos(t * .12) * 4));
  },
  newyork() {
    const w = world({ sky:0x0c1226, fog:[20, 58], sunC:0x9db8ff, sunI:1.5, amb:.95, ground:0x2a2e38, step:{ tex:'concrete', color:0xc7ccd4, side:0x444a57 }, rail:0xf2b32c });
    const { B, C, S, G, gy, glow } = w;
    const win = canvasTex(128, 256, (c) => { c.fillStyle = '#1b2233'; c.fillRect(0, 0, 128, 256); for (let y = 8; y < 250; y += 20) for (let x = 8; x < 120; x += 22) { c.fillStyle = Math.random() < .65 ? ['#ffd978', '#fff1b8', '#9fd8ff'][Math.random() * 3 | 0] : '#111726'; c.fillRect(x, y, 13, 12); } });
    const fac = new THREE.MeshBasicMaterial({ map:win });
    for (let i = 0; i < 38; i++) { const s = i % 2 ? 1 : -1, x = s * rand(6, 24), z = rand(-4, 25), h = rand(4, 10); B(rand(2, 3.6), h, rand(2, 3.6), fac, x, gy + h / 2, z); }
    for (let i = 0; i < 9; i++) { const h = rand(5, 10); B(2.6, h, 2.6, fac, -12 + i * 3, gy + h / 2, 29); }
    B(3, 9, 3, fac, 0, gy + 4.5, 23); B(2, 2, 2, fac, 0, gy + 10, 23); C(.05, .35, 3, 8, glow(0xff5a5a), 0, gy + 12.3, 23);
    B(160, .06, 4.4, 0x15181e, 0, gy + .03, 16.5); for (let x = -40; x < 40; x += 3) B(1.4, .08, .16, glow(0xf2d24a), x, gy + .06, 16.5);
    for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, g = G(); B(1.9, .55, .95, 0xf7b500, 0, .5, 0, g); B(1, .45, .88, 0xf7b500, -.1, 1, 0, g); B(.1, .15, .7, glow(0xfff6c0), d * 1, .55, 0, g); B(.1, .15, .7, glow(0xff3030), -d, .55, 0, g);
      w.anim((t) => { const u = (t * (.06 + (i % 3) * .015) + i * .13) % 1; g.position.set(d * lerp(-28, 28, u), gy, 16.5 + d); }); }
    const he = G(); B(1.6, .7, .7, 0xc0392b, 0, 0, 0, he); B(1.5, .2, .2, 0xc0392b, -1.4, .1, 0, he); const rotor = B(4.2, .05, .2, 0xdddddd, 0, .55, 0, he);
    w.anim((t) => { const a = t * .25; he.position.set(Math.cos(a) * 8, -1.6 + Math.sin(t) * .3, 13 + Math.sin(a) * 6); he.rotation.y = -a - Math.PI / 2; rotor.rotation.y = t * 25; });
    w.fall(380, 0xffffff, .09, .8, .35);
  },
  rio() {
    const w = world({ sky:0x86d3ee, fog:[26, 68], sunC:0xfff0b0, sunI:2.5, amb:.9, ground:0x1f9fb8, step:{ tex:'beach', color:0xfff0c8, side:0xd9b77d }, rail:0x1c9c5b });
    const { B, C, S, G, gy, glow } = w;
    B(13, .5, 40, 0xf3dc9b, 0, gy + .1, 7);
    S(2.6, 0x2f8f3e, -3.9, gy - 1.6, 16.5);
    const cr = G(-3.9, gy + .85, 16.5), wh = w.flat(0xf5f3ea); cr.scale.setScalar(.8); B(.9, .8, .9, wh, 0, .4, 0, cr); B(.5, 2.5, .42, wh, 0, 2, 0, cr); B(3.3, .36, .36, wh, 0, 2.75, 0, cr); S(.3, wh, 0, 3.5, 0, cr);
    S(4.5, 0x8d7b68, 12, gy, 24).scale.set(.8, 2, .8); S(3.5, 0x3d8b45, 5.5, gy, 25);
    B(6.6, .05, .05, 0x333333, 8.6, gy + 6.4, 24.3).rotation.z = .42;
    const car = G(); B(1, .8, .7, 0xe63946, 0, -.6, 0, car); B(.08, .5, .08, 0x333333, 0, 0, 0, car);
    w.anim((t) => { const u = .5 + .5 * Math.sin(t * .35); car.position.set(lerp(5.7, 11.5, u), gy + lerp(5.1, 7.7, u), 24.3); });
    for (const s of [-1, 1]) for (const z of [0, 5, 10, 15]) w.palm(s * (3.6 + (z % 2)), z, 5.5);
    const cols = [0xe63946, 0xffb703, 0x2a9d8f, 0xff70a6, 0x3a86ff];
    for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, x = s * 5.6, z = -1 + (i >> 1) * 3.2; C(.04, .04, 1.8, 6, 0xffffff, x, gy + 1.2, z); w.add(new THREE.ConeGeometry(1.2, .55, 10), w.flat(cols[i % 5]), x, gy + 2.3, z); }
    for (let i = 0; i < 6; i++) { const k = S(.45, cols[i % 5], 0, 0, 0); k.scale.set(.8, 1, .15); w.anim((t) => { k.position.set(Math.sin(t * .4 + i * 2) * 3 + (i % 2 ? 6 : -6), -2.4 + Math.sin(t * .9 + i) * .7, 7 + i * 2); k.rotation.z = Math.sin(t + i) * .4; }); }
    w.fall(300, 0xffe14d, .12, 1.1, .9);
  },
  beach() {
    const w = world({ sky:0xa5e1f2, fog:[26, 66], sunC:0xfff2c0, sunI:2.5, amb:.9, ground:0xf1dda0, step:{ tex:'beach', color:0xffffff, side:0x6aa9bd }, rail:0x2f86a6 });
    const { B, C, S, G, gy } = w;
    B(160, .3, 60, std(0x18a7c0, .15, .3), 0, gy + .1, 45);
    for (let i = 0; i < 6; i++) { const f = B(70, .25, .5, 0xffffff, 0, gy + .22, 15); w.anim((t) => { const u = (t * .09 + i / 6) % 1; f.position.z = lerp(27, 14.5, u); f.scale.set(1, 1, Math.sin(u * Math.PI) * 1.6 + .05); }); }
    for (const s of [-1, 1]) for (const z of [-1, 3.5, 9]) w.palm(s * 4.2, z, 5.5);
    const boat = G(); B(2.6, .6, 1, 0xc0392b, 0, .4, 0, boat); C(.05, .05, 3.6, 6, 0x6b4a2a, 0, 2.3, 0, boat); w.add(new THREE.ConeGeometry(1.3, 3, 3), w.flat(0xffffff), .7, 2.5, 0, boat).scale.z = .1;
    w.anim((t) => { boat.position.set(Math.sin(t * .08) * 14, gy + Math.sin(t * 1.3) * .15, 22); boat.rotation.z = Math.sin(t * 1.3) * .08; });
    for (let i = 0; i < 6; i++) { const g = G(), ws = [-1, 1].map((s) => { const p = G(0, 0, 0, g); B(.7, .04, .25, 0xffffff, s * .35, 0, 0, p); return p; }); S(.14, 0xffffff, 0, 0, 0, g);
      w.anim((t) => { const a = t * .35 + i; g.position.set(Math.cos(a) * (5 + i), -2.6 + Math.sin(t + i) * .5, 12 + Math.sin(a) * 5); g.rotation.y = -a; ws[0].rotation.z = -Math.sin(t * 7 + i) * .6; ws[1].rotation.z = Math.sin(t * 7 + i) * .6; }); }
    const cr = G(); B(.7, .3, .5, 0xe8552d, 0, .35, 0, cr); for (const s of [-1, 1]) S(.2, 0xe8552d, s * .55, .55, .25, cr);
    w.anim((t) => cr.position.set(3 + Math.sin(t * .7) * 2.2, gy + Math.abs(Math.sin(t * 8)) * .06, 11));
  },
  cabin() {
    const w = world({ sky:0x0b1a2e, fog:[18, 56], sunC:0xbcd8ff, sunI:1.8, amb:.95, ground:0xe8f0f8, step:{ tex:'oak', color:0xffffff, side:0x5a3b22 }, rail:0x6b4224 });
    const { B, C, S, G, gy, glow } = w;
    [[-12, 27, 10], [2, 32, 12], [15, 26, 9]].forEach(([x, z, h]) => { w.add(new THREE.ConeGeometry(h, h, 6), w.flat(0x56697f), x, gy + h / 2, z); w.add(new THREE.ConeGeometry(h * .36, h * .36, 6), w.flat(0xffffff), x, gy + h * .825, z); });
    for (let i = 0; i < 55; i++) { let x = rand(-22, 22); if (Math.abs(x) < 2.8) x += x < 0 ? -3 : 3; const z = rand(-3, 23), h = rand(2.5, 5.5); for (let k = 0; k < 3; k++) w.add(new THREE.ConeGeometry(h * (.38 - k * .09), h * .5, 7), w.flat(k === 2 ? 0xdfeee6 : 0x1f4d38), x, gy + h * (.3 + k * .25), z); }
    const h = G(-6.2, gy, 9); B(4, 2.4, 3.2, 0x7a4a26, 0, 1.2, 0, h); w.add(new THREE.ConeGeometry(3.4, 1.8, 4), w.flat(0xf4f8ff), 0, 3.3, 0, h).rotation.y = Math.PI / 4; B(.1, .8, 1, glow(0xffc24d), 2.03, 1.3, .6, h); B(.5, 1.6, .5, 0x777777, -1, 3.6, 0, h);
    for (let i = 0; i < 7; i++) { const p = S(.35, new THREE.MeshBasicMaterial({ color:0xdde4ee, transparent:true, opacity:.5, depthWrite:false }), 0, 0, 0, h); w.anim((t) => { const u = (t * .14 + i / 7) % 1; p.position.set(-1 + u * 1.6, 4.5 + u * 3.5, Math.sin(u * 5 + i) * .4); p.scale.setScalar(.6 + u * 2); p.material.opacity = .55 * (1 - u); }); }
    [0x3dffb0, 0x6ad8ff, 0xb77bff].forEach((c, i) => { const a = w.add(new THREE.PlaneGeometry(46, 3.5, 32, 1), new THREE.MeshBasicMaterial({ color:c, transparent:true, opacity:.22, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, fog:false }), 0, -.5 + i * .9, 38 + i); const p = a.geometry.attributes.position; w.anim((t) => { for (let j = 0; j < p.count; j++) p.setY(j, (j < p.count / 2 ? 1.75 : -1.75) + Math.sin(p.getX(j) * .25 + t * .6 + i * 2)); p.needsUpdate = true; }); });
    w.fall(700, 0xffffff, .1, .65, .5);
  },
  dojo() {
    const w = world({ sky:0x10241f, fog:[18, 54], sunC:0xffe2a0, sunI:1.8, amb:.95, ground:0x3f6b3a, step:{ tex:'tatami', color:0xffffff, side:0x3d2a1c }, rail:0x4a2c17 });
    const { B, C, S, G, gy, glow } = w;
    for (let i = 0; i < 90; i++) { let x = rand(-18, 18); if (Math.abs(x) < 2.7) x += x < 0 ? -3 : 3; const h = rand(5, 9.5), b = C(.07, .1, h, 6, i % 3 ? 0x6f9b3c : 0x88b04b, x, gy + h / 2, rand(-3, 25)); w.anim((t) => b.rotation.z = Math.sin(t * .9 + i) * .035); }
    C(5.5, 5.5, .12, 48, std(0x2b8c94, .1, .4), 0, gy + .08, 18.5);
    for (let i = 0; i < 9; i++) { const k = S(.32, [0xff6b1a, 0xffffff, 0xffb000][i % 3], 0, 0, 0); k.scale.set(.5, .3, 1.7); w.anim((t) => { const a = t * (.25 + (i % 3) * .08) + i, r = 1.4 + (i % 4); k.position.set(Math.cos(a) * r, gy + .22, 18.5 + Math.sin(a) * r); k.rotation.y = -a; }); }
    for (const s of [-1, 1]) for (const z of [0, 5.5, 10.5]) { const x = s * 3.1; C(.18, .24, 2, 6, 0x8d9290, x, gy + 1, z); B(.8, .7, .8, glow(0xffc766), x, gy + 2.35, z); w.add(new THREE.ConeGeometry(.9, .6, 4), w.flat(0x6d7270), x, gy + 3, z).rotation.y = Math.PI / 4; }
    for (let i = 0; i < 70; i++) { const f = S(.055, glow(0xe8ff6a), 0, 0, 0), x = rand(-9, 9), y = rand(-7, .5), z = rand(0, 19); w.anim((t) => { f.position.set(x + Math.sin(t * .6 + i), y + Math.sin(t + i * 2) * .5, z + Math.cos(t * .5 + i)); f.visible = Math.sin(t * 2 + i * 5) > -.5; }); }
  },
  castle() {
    const w = world({ sky:0x171026, fog:[20, 60], sunC:0xaab4ff, sunI:1.6, amb:.95, ground:0x2e3b2c, step:{ tex:'stone', color:0xcfc8bd, side:0x5b554d }, rail:0x77716a });
    const { B, C, S, G, gy, glow } = w;
    for (const [x, z, h] of [[-9, 22, 9], [9, 22, 9], [0, 27, 11], [-12, 7, 7], [12, 7, 7]]) { C(2, 2.2, h, 12, 0x8b857b, x, gy + h / 2, z); w.add(new THREE.ConeGeometry(2.6, 3, 12), w.flat(0x7f1d1d), x, gy + h + 1.5, z); for (let k = 0; k < 3; k++) B(.5, .8, .2, glow(0xffb347), x, gy + h * (.4 + k * .2), z - 2.15); }
    B(18, 5.5, 1.2, 0x7b756c, 0, gy + 2.75, 22); for (let x = -8; x <= 8; x += 1.6) B(.8, .7, 1.2, 0x7b756c, x, gy + 5.85, 22);
    for (const s of [-1, 1]) for (const z of [-.8, 3.5, 7.4, 11.4]) { const y = z < 0 ? 0 : z < BOTTOM_Z ? surfaceY(z) : w.fy; C(.05, .05, 1.5, 6, 0x3d2b1d, s * 1.95, y + .9, z); const f = w.add(new THREE.ConeGeometry(.16, .5, 8), glow(0xff8a1f), s * 1.95, y + 1.9, z); w.anim((t) => f.scale.set(1, 1 + Math.sin(t * 13 + z * 3 + s) * .25, 1)); }
    const d = G(), green = w.flat(0x3f8f4a); B(.9, .7, 2.6, green, 0, 0, 0, d); B(.6, .6, 1.1, green, 0, .45, 1.75, d); w.add(new THREE.ConeGeometry(.3, 2.6, 6), green, 0, 0, -2.5, d).rotation.x = -Math.PI / 2;
    for (const s of [-1, 1]) S(.1, glow(0xffee00), s * .3, .62, 2.1, d);
    const fire = w.add(new THREE.ConeGeometry(.55, 2.6, 10), new THREE.MeshBasicMaterial({ color:0xff7a1a, transparent:true, opacity:.85, depthWrite:false }), 0, .3, 3.6, d); fire.rotation.x = -Math.PI / 2;
    const wings = [-1, 1].map((s) => { const p = G(s * .4, .3, 0, d); B(3.2, .07, 1.5, 0x2c6b35, s * 1.6, 0, 0, p); return p; });
    w.anim((t) => { const a = t * .3; d.position.set(Math.cos(a) * 9, -2.2 + Math.sin(t * .8) * .8, 13 + Math.sin(a) * 7); d.rotation.y = Math.atan2(-Math.sin(a) * 9, Math.cos(a) * 7); wings[0].rotation.z = -Math.sin(t * 3.5) * .55; wings[1].rotation.z = Math.sin(t * 3.5) * .55; fire.visible = t % 5 < 1.4; });
  },
  loft() {
    const w = world({ sky:0x1a0b2e, fog:[18, 58], sunC:0xff7bd5, sunI:1.7, amb:.9, ground:0x120822, step:{ tex:'concrete', color:0xb9bcc4, side:0x3a3c41 }, rail:0xe76f51 });
    const { B, C, S, G, gy, glow } = w;
    for (let x = -30; x <= 30; x += 2.5) B(.07, .06, 70, glow(0xff3fd0), x, gy + .04, 15);
    for (let i = 0; i < 24; i++) { const l = B(64, .06, .08, glow(0x3df2ff), 0, gy + .04, 0); w.anim((t) => l.position.z = -6 + ((i * 2.2 - t * 1.6) % 53 + 53) % 53); }
    const gear = (r, x, y, z, c, v) => { const g = G(x, y, z), m = w.flat(c); C(r, r, .6, 32, m, 0, 0, 0, g).rotation.x = Math.PI / 2; C(r * .28, r * .28, .75, 16, 0x1a0b2e, 0, 0, 0, g).rotation.x = Math.PI / 2; const n = Math.round(r * 6); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = B(.55, .55, .6, m, Math.cos(a) * (r + .2), Math.sin(a) * (r + .2), 0, g); b.rotation.z = a; } w.anim((t) => g.rotation.z = t * v / r); };
    gear(4.5, -7.5, -6.2, 19, 0xe76f51, 1); gear(2.8, -.1, -7.3, 19, 0xf4a261, -1); gear(3.6, 6.6, -6.5, 19, 0x2a9d8f, 1);
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * rand(5, 15), z = rand(-2, 15), h = rand(1.5, 6), b = B(1.3, 1, 1.3, glow([0xff3fd0, 0x3df2ff, 0x9d6bff][i % 3]), x, gy, z); w.anim((t) => { const k = h * (.55 + .45 * Math.abs(Math.sin(t * 2.4 + i))); b.scale.y = k; b.position.y = gy + k / 2; }); }
  },
  marble() {
    const w = world({ sky:0xbfe0ff, fog:[24, 64], sunC:0xfff0c8, sunI:2, amb:.9, ground:0xeef6ff, step:{ tex:'marble', color:0xe4dfd8, side:0xcfc8bd }, rail:0xc9a33f });
    const { B, C, S, G, gy, glow } = w, mb = w.flat(0xf3efe8);
    for (const s of [-1, 1]) for (let z = -1; z < 14; z += 2.8) { const y = (z < 0 ? 0 : z < BOTTOM_Z ? surfaceY(z) : w.fy) + 2.3; C(.28, .32, y - gy, 16, mb, s * 2.5, (y + gy) / 2, z); B(.85, .25, .85, 0xd4af37, s * 2.5, y + .12, z); }
    for (let x = -6; x <= 6; x += 2.4) C(.42, .48, 5.2, 16, mb, x, gy + 2.6, 21);
    B(15, .7, 3, mb, 0, gy + 5.55, 21); w.add(new THREE.ConeGeometry(8.6, 2.6, 4), w.flat(0xf3efe8), 0, gy + 7.2, 21).rotation.y = Math.PI / 4;
    for (let i = 0; i < 34; i++) { const g = G(); for (let k = 0; k < 3; k++) S(rand(.9, 1.7), 0xffffff, k * 1.3 - 1.3, rand(-.2, .4), rand(-.5, .5), g).scale.y = .55; const x = rand(-28, 28), y = gy + rand(.2, 3), z = rand(-4, 30), v = rand(.3, .9); w.anim((t) => g.position.set(((x + t * v + 30) % 60) - 30, y, Math.abs(((x + t * v + 30) % 60) - 30) < 4.5 ? z + 40 : z)); }
    for (let i = 0; i < 7; i++) { const o = w.add(new THREE.OctahedronGeometry(.45), std(0xffd75e, .2, .9, { emissive:0x8a6500 }), 0, 0, 0), s = i % 2 ? 1 : -1; w.anim((t) => { o.position.set(s * (4.2 + i * .5), -2.5 + Math.sin(t + i) * .6, 2 + i * 2); o.rotation.y = t + i; }); }
  },
  carpet() {
    const w = world({ sky:0x171244, fog:[20, 60], sunC:0xffd79a, sunI:1.9, amb:.95, ground:0x6e4a78, step:{ tex:'carpet', color:0xffffff, side:0xb78658 }, rail:0xd4af37 });
    const { B, C, S, G, gy, glow } = w;
    const palace = (x, z, r, h, c) => { C(r, r, h, 20, 0xf0ddba, x, gy + h / 2, z); S(r * 1.18, c, x, gy + h + r * .55, z); w.add(new THREE.ConeGeometry(r * .3, r * 1.2, 10), std(0xffd75e, .2, .9), x, gy + h + r * 2.1, z); B(.3, .9, .2, glow(0xffc24d), x, gy + h * .6, z - r - .02); };
    palace(0, 24, 2.8, 5, 0x2a9d8f); palace(-6.5, 21, 1.7, 4, 0xe76f51); palace(6.5, 21, 1.7, 4, 0xe76f51); palace(-11, 12, 1.3, 4.5, 0x9d6bff); palace(11, 12, 1.3, 4.5, 0x9d6bff); palace(-6, 4, 1, 3, 0xe9c46a); palace(6, 4, 1, 3, 0x2a9d8f);
    const tex = canvasTex(128, 192, (c) => { c.fillStyle = '#8e1f2f'; c.fillRect(0, 0, 128, 192); c.strokeStyle = '#e9c46a'; c.lineWidth = 9; c.strokeRect(10, 10, 108, 172); c.beginPath(); c.moveTo(64, 40); c.lineTo(104, 96); c.lineTo(64, 152); c.lineTo(24, 96); c.closePath(); c.stroke(); });
    for (let i = 0; i < 7; i++) { const m = w.add(new THREE.PlaneGeometry(1.5, 2.3, 4, 12), new THREE.MeshBasicMaterial({ map:tex, side:THREE.DoubleSide }), 0, 0, 0), p = m.geometry.attributes.position, s = i % 2 ? 1 : -1;
      w.anim((t) => { for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(p.getY(j) * 2.6 + t * 4 + i) * .18); p.needsUpdate = true; m.position.set(s * (4.6 + Math.sin(t * .3 + i) * 1.4), -2.8 + Math.sin(t * .7 + i * 2) * 1.1, 1 + i * 2.3 + Math.cos(t * .3 + i) * 1.5); m.rotation.set(-Math.PI / 2, 0, Math.sin(t * .4 + i) * .5); }); }
    for (let i = 0; i < 45; i++) { const l = S(.16, glow([0xffb347, 0xff7a59, 0xffe08a][i % 3]), 0, 0, 0), x = rand(-13, 13), z = rand(0, 22), y0 = rand(0, 10); l.scale.y = 1.35; w.anim((t) => l.position.set(x + Math.sin(t * .4 + i) * .5, gy + (y0 + t * .35) % 10, Math.abs(x) < 2.6 ? z + 16 : z)); }
  }
};
function extras(w) {
  const { B, C, S, G, add, anim, glow, flat, gy, fy } = w;
  const topOf = (k) => k < 0 ? 0 : k >= NUM_STEPS ? fy : -(k + 1) * STEP_H;
  const zOf = (k) => k < 0 ? -1.3 : k >= NUM_STEPS ? BOTTOM_Z + FLOOR_D / 2 : k * STEP_D + STEP_D / 2;
  const top = (k, mat, wd = STAIR_W, d = STEP_D - .05, x = 0) => B(wd, .012, d, mat, x, topOf(k) + .007, zOf(k));
  const side = (z) => z < 0 ? 0 : z < BOTTOM_Z ? surfaceY(z) : fy;
  const cone = (r, h, n, c, x, y, z, p) => add(new THREE.ConeGeometry(r, h, n), c.isMaterial ? c : flat(c), x, y, z, p);
  const torus = (r, t, c, x, y, z, p, arc = Math.PI * 2) => add(new THREE.TorusGeometry(r, t, 10, 48, arc), c.isMaterial ? c : flat(c), x, y, z, p);
  const plane = (wd, h, mat, x, y, z, p) => { const m = add(new THREE.PlaneGeometry(wd, h), mat, x, y, z, p); m.rotation.y = Math.PI; return m; };
  const label = (lines, bg, fg, wd, h, x, y, z, p) => plane(wd, h, new THREE.MeshBasicMaterial({ side:THREE.DoubleSide, map:canvasTex(512, Math.round(512 * h / wd), (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    const fs = Math.min(H / (lines.length + .7), W / Math.max(...lines.map((l) => l.length)) * 1.6); c.font = `900 ${fs}px system-ui`;
    lines.forEach((l, i) => c.fillText(l, W / 2, H * (i + 1) / (lines.length + 1))); }) }), x, y, z, p);
  const touch = (cb) => { let was = null; anim((t) => {
    if (typeof state === 'undefined' || state !== 'roll' || !S0()) { was = null; return; }
    const s = S0(); if (!s.grounded) return;
    const k = s.p[2] < 0 ? -1 : Math.min(NUM_STEPS, Math.floor(s.p[2] / STEP_D));
    if (k !== was) { was = k; cb(k, t); } }); };
  const each = (n, f) => Array.from({ length:n }, (_, i) => f(i, i % 2 ? 1 : -1));
  return { ...w, topOf, zOf, top, side, cone, torus, plane, label, touch, each };
}
const S0 = () => S;
const mk = (opts, f) => () => f(extras(world(opts)));
Object.assign(WORLDS, {
  marrakech: mk({ sky:0xe98f6b, sunC:0xffb070, ground:0xb5583a, step:{ tex:'marble', color:0xf3e3c8, side:0xa84a2f }, rail:0x1d6f73 }, (w) => {
    const tile = new THREE.MeshStandardMaterial({ roughness:.35, map:canvasTex(512, 96, (c, W, H) => { const p = ['#0e7c86', '#e9b949', '#b3342d', '#1f3a68']; c.fillStyle = '#f5ead3'; c.fillRect(0, 0, W, H); for (let i = 0; i < 11; i++) { c.save(); c.translate(i * 48 + 24, H / 2); for (let r = 0; r < 2; r++) { c.fillStyle = p[(i + r) % 4]; const s = 36 - r * 16; c.fillRect(-s / 2, -s / 2, s, s); c.rotate(Math.PI / 4); c.fillRect(-s / 2, -s / 2, s, s); } c.restore(); } }) });
    for (let k = 0; k < 12; k++) w.top(k, tile, STAIR_W, .2);
    for (const [z, sc] of [[14.5, 1], [17.5, 1.25]]) for (let x = -2; x <= 2; x++) { const g = w.G(x * 3.1 * sc, w.gy, z); for (const s of [-1, 1]) w.B(.45, 3.4, .5, 0xd98b64, s * 1.3, 1.7, 0, g); w.torus(1.3, .24, 0xe9b949, 0, 3.4, 0, g, Math.PI); }
    w.C(3, 3.2, .5, 8, 0x0e7c86, -6.5, w.gy + .25, 6); w.C(2.7, 2.7, .55, 8, w.glow(0x5fe0d8), -6.5, w.gy + .3, 6);
    w.each(26, (i) => { const d = w.S(.12, w.glow(0x9ff5ef), 0, 0, 0); w.anim((t) => { const u = (t * .6 + i / 26) % 1, a = i * 2.4; d.position.set(-6.5 + Math.cos(a) * u * 2.2, w.gy + .6 + Math.sin(u * Math.PI) * 3.4, 6 + Math.sin(a) * u * 2.2); }); });
    w.palm(6, 3, 5.5); w.palm(7.5, 10, 6); w.each(9, (i, s) => { const l = w.S(.24, w.glow([0xffc04d, 0xff6b4a, 0x5fe0d8][i % 3]), s * 2.3, 0, i * 1.5 - 1); l.scale.y = 1.5; w.anim((t) => l.position.y = w.side(i * 1.5 - 1) + 2 + Math.sin(t + i) * .1); });
  }),
  versalles: mk({ sky:0xf3e2e6, fog:[24, 62], sunC:0xfff0d0, ground:0x86a86b, step:{ tex:'marble', color:0xf0b9c1, side:0xc98d98 }, rail:0xd4af37 }, (w) => {
    const gold = std(0xe7bd45, .2, 1);
    w.B(20, 5.5, 3, 0xf1e3c2, 0, w.gy + 2.75, 23); w.B(21, .7, 3.4, gold, 0, w.gy + 5.8, 23);
    for (let x = -9; x <= 9; x += 2) { w.B(1, 2.4, .2, std(0xcfe8f5, .05, 1), x, w.gy + 3, 21.4); w.torus(.55, .1, gold, x, w.gy + 4.2, 21.35, undefined, Math.PI); }
    for (const s of [-1, 1]) for (let z = 0; z < 17; z += 2.6) { w.cone(.8, 2.6, 8, 0x2f6b3a, s * 4.6, w.gy + 1.3, z); w.S(.75, 0x3f8a48, s * 7.4, w.gy + .9, z + 1.2); }
    for (const s of [-1, 1]) for (const z of [-.5, 4, 8, 11.6]) { const y = w.side(z), g = w.G(s * 2.1, y + 2.2, z); w.C(.05, .08, 2.2, 8, gold, 0, -1.1, 0, g); w.torus(.38, .04, gold, 0, 0, 0, g).rotation.x = Math.PI / 2; for (let j = 0; j < 6; j++) w.S(.09, w.glow(0xfff3b0), Math.cos(j) * .38, .15, Math.sin(j) * .38, g); }
    w.fall(260, 0xffe27a, .09, .35, .6);
  }),
  pirata: mk({ sky:0x243a5e, fog:[22, 60], sunC:0xffd9a0, amb:.95, ground:0x14556e, step:{ tex:'oak', color:0xb98b5c, side:0x4a2d18 }, rail:0x5b3519 }, (w) => {
    const ship = w.G(0, w.gy, 19);
    w.B(13, 2.6, 4.5, 0x5b3519, 0, 1.1, 0, ship); w.B(3, 1.6, 4.5, 0x70431f, 5.2, 3, 0, ship);
    for (const x of [-3.5, .5, 4]) { w.C(.12, .16, 5, 8, 0x3b2413, x, 4.6, 0, ship); const sail = w.B(2.8, 2.5, .08, 0xf1e8d2, x, 4.6, -.25, ship); w.anim((t) => sail.scale.z = 1 + Math.sin(t * 2 + x) * 2); }
    w.label(['☠'], '#111', '#fff', 1.2, .8, .5, 7.4, 0, ship);
    w.anim((t) => { ship.rotation.z = Math.sin(t * .7) * .06; ship.position.y = w.gy + Math.sin(t * .9) * .3; });
    w.each(8, (i) => { const f = w.B(70, .2, .45, 0x9fe4ef, 0, w.gy + .15, i * 2.6); w.anim((t) => f.position.z = -3 + ((i * 2.6 + t * .8) % 21)); });
    w.each(8, (i, s) => w.C(.38, .38, .85, 10, 0x8a5a2b, s * 2.35, w.side(i * 1.4) + .15, i * 1.4));
    for (const s of [-1, 1]) { const c = w.G(s * 4.8, w.gy + .9, 7); w.B(1.6, 1, 1.1, 0x6b3f1c, 0, 0, 0, c); for (let j = 0; j < 9; j++) w.C(.2, .2, .07, 12, std(0xffcc33, .2, 1), (j % 3 - 1) * .4, .58, ((j / 3 | 0) - 1) * .3, c); c.rotation.z = s * .12; w.anim((t) => c.position.y = w.gy + .8 + Math.sin(t * 1.3 + s) * .25); }
  }),
  maya: mk({ sky:0xa8d5a2, fog:[18, 56], sunC:0xfff0a8, ground:0x2e6b2e, step:{ tex:'stone', color:0xc9c3a5, side:0x7d7a62 }, rail:0x6d7a55 }, (w) => {
    for (let j = 0; j < 7; j++) w.B(17 - j * 2, .95, 11 - j * 1.2, j % 2 ? 0xa59f82 : 0xbab395, 0, w.gy + .47 + j * .95, 25);
    const eye = w.S(.55, w.glow(0x39ff9a), 0, w.gy + 7.2, 23); w.anim((t) => eye.scale.setScalar(1 + Math.sin(t * 2) * .2));
    w.each(40, (i, s) => { const x = s * w.gy * -rand(.38, 1.9), z = rand(-3, 17), h = rand(3, 6.5); w.C(.14, .22, h, 6, 0x5b4024, x, w.gy + h / 2, z); w.S(rand(1.2, 2.1), [0x1f5c24, 0x2f7d2f, 0x4a9a35][i % 3], x, w.gy + h + .5, z); });
    w.each(6, (i) => { const g = w.G(), c = [0xe63946, 0x1d9bf0, 0xffb703][i % 3]; w.B(.55, .2, .25, c, 0, 0, 0, g); const wg = [-1, 1].map((q) => { const p = w.G(0, 0, 0, g); w.B(.35, .04, .7, c, 0, 0, q * .4, p); return p; }); w.anim((t) => { const a = t * .4 + i * 1.1; g.position.set(Math.cos(a) * 6, -2.2 + Math.sin(t + i) * .5, 10 + Math.sin(a) * 7); g.rotation.y = -a - Math.PI / 2; wg.forEach((p, j) => p.rotation.x = Math.sin(t * 9 + i) * (j ? -.8 : .8)); }); });
  }),
  saloon: mk({ sky:0xf2a65a, fog:[22, 62], sunC:0xffa040, sunI:2.5, ground:0xc98b4f, step:{ tex:'oak', color:0xa9743f, side:0x5a3718 }, rail:0x6b4220 }, (w) => {
    w.B(15, 5, 3.5, 0x8b5a2b, 0, w.gy + 2.5, 22); w.label(['SALOON'], '#3b200c', '#f4d58d', 6, 1.2, 0, w.gy + 4.3, 20.2);
    for (const s of [-1, 1]) for (const z of [4, 9, 14]) { const t = w.G(s * 4.4, w.gy, z); w.C(1.15, 1.15, .12, 24, 0x1f6b3a, 0, 1.3, 0, t); w.C(.15, .35, 1.3, 8, 0x3b200c, 0, .65, 0, t); for (let j = 0; j < 5; j++) w.B(.28, .03, .4, 0xffffff, Math.cos(j * 1.3) * .7, 1.39, Math.sin(j * 1.3) * .7, t).rotation.y = j; }
    w.each(8, (i, s) => { const x = s * rand(7.5, 17), z = rand(0, 20); w.C(.32, .36, 3.2, 8, 0x3d7a3a, x, w.gy + 1.6, z); for (const [q, y] of [[-1, 1.6], [1, 2.2]]) { w.B(.75, .34, .34, 0x3d7a3a, x + q * .55, w.gy + y, z); w.C(.19, .19, 1.1, 8, 0x3d7a3a, x + q * .88, w.gy + y + .45, z); } });
    w.each(4, (i) => { const b = w.add(new THREE.IcosahedronGeometry(.8, 1), std(0x9a7b3f, 1, 0, { wireframe:true }), 0, 0, 0); w.anim((t) => { const u = (t * .07 + i * .27) % 1; b.position.set(lerp(-20, 20, u), w.gy + .9 + Math.abs(Math.sin(t * 3 + i)) * 1.2, 17 - i * 1.3); b.rotation.z = -t * 3; }); });
  }),
  subte: mk({ sky:0x171a1f, fog:[17, 50], sunC:0xeef6ff, sunI:1.9, amb:1.05, ground:0x3b3f46, step:{ tex:'concrete', color:0xb9bcc0, side:0x5d6167 }, rail:0x2a62b8 }, (w) => {
    for (let k = 0; k < 12; k++) w.B(STAIR_W, .012, .09, 0xffd000, 0, w.topOf(k) + .007, (k + 1) * STEP_D - .07);
    w.B(46, 6.5, .5, 0xf2f2ec, 0, w.gy + 3.25, 23); w.label(['LÍNEA A', 'PLAZA DE MAYO'], '#2a62b8', '#fff', 7, 1.9, 0, w.gy + 4.6, 22.7);
    const tr = w.G(); for (let c = 0; c < 4; c++) { const g = w.G(c * 8.3, 0, 0, tr); w.B(8, 2.9, 2.4, 0xd9a520, 0, 1.75, 0, g); for (let q = 0; q < 5; q++) w.B(1.05, .9, 2.5, w.glow(0xfff6cf), -3 + q * 1.5, 2.3, 0, g); }
    w.anim((t) => { const u = (t % 11) / 11, e = u < .35 ? (1 - Math.pow(1 - u / .35, 3)) * .5 : u < .65 ? .5 : .5 + Math.pow((u - .65) / .35, 3) * .5; tr.position.set(lerp(30, -55, e), w.gy + .1, 17.5); });
    for (const s of [-1, 1]) for (let z = -1; z < 14; z += 3.6) { w.B(.6, 7, .6, 0x2a62b8, s * 3.3, w.gy + 3.5, z); w.label([['ALFAJORES'], ['FERNET'], ['YERBA'], ['PIZZA']][(z + 1) / 3.6 | 0] || ['MATE'], ['#e63946', '#1b4332', '#588157', '#f77f00'][(z + 1) / 3.6 | 0], '#fff', 2.3, 1.4, s * 5.2, w.gy + 2.4, z + 1); }
  }),
  nave: mk({ sky:0x03050d, fog:[24, 66], sunC:0xcfe6ff, amb:.95, step:{ tex:'concrete', color:0xdfe6ee, side:0x39414d }, rail:0x8fa0b5 }, (w) => {
    for (let k = -1; k <= 12; k++) for (const s of [-1, 1]) { const l = w.top(k, w.glow(0xffffff), .09, STEP_D - .08, s * 1.45); w.anim((t) => l.visible = Math.sin(t * 4 - k * .7) > -.7); }
    for (let z = 0; z < 18; z += 3.5) { const r = w.torus(3.3, .16, w.glow(z % 7 ? 0x6fe9ff : 0xffffff), 0, w.side(z) + .4, z); w.anim((t) => r.rotation.z = t * .1); }
    const p = w.S(7, 0xd9784b, -9, w.gy - 3, 28), ring = w.torus(10, .7, 0xe9c58f, -9, w.gy - 3, 28); ring.rotation.x = 1.9; w.anim((t) => p.rotation.y = t * .05);
    w.each(260, () => { let x = rand(-30, 30); w.S(rand(.04, .12), w.glow(0xffffff), x, rand(-24, -1), rand(8, 45)); });
    const sh = w.G(); w.cone(.7, 2.8, 6, 0xe63946, 0, 0, 0, sh).rotation.z = -Math.PI / 2; w.cone(.4, 2, 8, w.glow(0x66d9ff), -2.2, 0, 0, sh).rotation.z = Math.PI / 2;
    w.anim((t) => { const u = (t * .1) % 1; sh.position.set(lerp(-28, 28, u), -5 + Math.sin(u * 6) * 1.2, 16); });
  }),
  cyber: mk({ sky:0x12031f, fog:[16, 52], sunC:0xb07bff, sunI:1.6, amb:1, ground:0x0b0714, step:{ tex:'concrete', color:0x8b86a5, side:0x2a2038 }, rail:0x00e5ff }, (w) => {
    for (let k = 0; k < 12; k++) w.B(STAIR_W, .014, .05, w.glow(k % 2 ? 0xc44dff : 0x00e5ff), 0, w.topOf(k) + .008, (k + 1) * STEP_D - .05);
    w.each(26, (i, s) => { const x = s * rand(5, 20), z = rand(-2, 24), h = rand(4, 10); w.B(2.4, h, 2.4, 0x1c1230, x, w.gy + h / 2, z); w.B(2.5, .12, 2.5, w.glow([0xff2bd6, 0x00e5ff, 0xc44dff][i % 3]), x, w.gy + h * rand(.45, .95), z); });
    const holo = w.label(['未来', '2077'], '#2b0040', '#00f6ff', 6.5, 4, 0, w.gy + 3.4, 20); holo.material.transparent = true; w.anim((t) => holo.material.opacity = Math.sin(t * 9) > .93 ? .25 : .85);
    for (let j = 0; j < 7; j++) { const c = w.torus(2.4, .035, 0x111111, 0, w.side(j * 2) + 2.6, j * 2, undefined, Math.PI); c.rotation.z = Math.PI; c.scale.y = .28; }
    w.each(5, (i) => { const d = w.G(); w.B(.9, .25, .9, 0x9aa0b0, 0, 0, 0, d); const e = w.S(.14, w.glow(0xff2b2b), 0, -.2, 0, d); w.anim((t) => { d.position.set(Math.sin(t * .35 + i * 2) * 8, -2 + Math.sin(t + i) * .6, 5 + i * 3); e.visible = Math.sin(t * 6 + i) > 0; }); });
    w.fall(800, 0x8fd8ff, .07, 6, .05);
  }),
  embrujada: mk({ sky:0x0d0b14, fog:[15, 48], sunC:0x9fb0ff, sunI:1.5, amb:.8, ground:0x1d241b, step:{ tex:'oak', color:0x7d7264, side:0x241d18 }, rail:0x3a302a }, (w) => {
    w.B(13, 5.5, 4, 0x2b2433, 0, w.gy + 2.75, 22); w.cone(9.5, 3.6, 4, 0x17111d, 0, w.gy + 7.2, 22).rotation.y = Math.PI / 4;
    const win = [-4, 0, 4].map((x) => w.B(1.2, 1.7, .15, new THREE.MeshBasicMaterial({ color:0xffc14d }), x, w.gy + 3, 19.9));
    w.anim((t) => { const u = t % 6.3, f = u < .12 || (u > .3 && u < .38); scene.background.setHex(f ? 0x8d93c9 : 0x0d0b14); scene.fog.color.copy(scene.background); hemi.intensity = f ? 2.6 : .8; win.forEach((m, i) => m.visible = Math.sin(t * 1.7 + i * 2) > -.6); });
    w.each(22, (i, s) => { const x = s * rand(3.5, 14), z = rand(-1, 17); w.B(.75, 1.2, .2, 0x8b9096, x, w.gy + .6, z).rotation.z = rand(-.25, .25); });
    w.each(7, (i) => { const g = w.G(), m = new THREE.MeshBasicMaterial({ color:0xdff2ff, transparent:true, opacity:.55, depthWrite:false }); w.S(.55, m, 0, 0, 0, g); w.cone(.6, 1.5, 12, m, 0, -.75, 0, g); for (const q of [-1, 1]) w.S(.09, w.glow(0x000000), q * .2, .1, -.5, g); w.anim((t) => { const a = t * .25 + i * .9, s = i % 2 ? 1 : -1; g.position.set(s * (4.2 + Math.sin(a) * 1.5), -3.2 + Math.sin(t * .8 + i) * 1.2, 2 + i * 2 + Math.cos(a) * 1.5); }); });
    for (const s of [-1, 1]) for (const z of [0, 6, 11]) for (let r = 1; r < 5; r++) w.torus(r * .09, .006, w.glow(0x8b93a6), s * 1.72, w.side(z) + 1.05, z);
  }),
  ovejas: mk({ sky:0xbfe6ff, fog:[24, 66], sunC:0xfff3d6, sunI:2.2, amb:1, ground:0x8ed16a, step:{ tex:'marble', color:0xfff6e6, side:0xe9d9bd }, rail:0xb98555 }, (w) => {
    const wool = [0xffffff, 0xffd6e7, 0xd9ecff, 0xfff1b8, 0xe3d7ff];
    const sheep = (x, y, z, sc, c = 0xffffff) => {
      const g = w.G(x, y, z), body = w.G(0, .55, 0, g);
      for (const [a, b, d, r] of [[0,0,0,.42],[.3,.1,0,.32],[-.3,.08,0,.34],[0,.28,.1,.3],[.1,.05,.28,.3],[-.1,.05,-.28,.3],[.2,.28,-.15,.24],[-.25,.25,.15,.24]]) w.S(r, c, a, b, d, body);
      const head = w.G(.66, .78, 0, g);
      w.S(.21, 0x3b3430, 0, 0, 0, head).scale.set(1.2, 1, .9); w.S(.15, c, -.05, .2, 0, head);
      for (const s of [-1, 1]) { w.S(.045, w.glow(0xffffff), .18, .07, s * .11, head); w.S(.024, w.glow(0x000000), .215, .07, s * .115, head); w.S(.09, 0x3b3430, -.02, .06, s * .24, head).scale.set(.7, .45, 1.3); }
      for (const lx of [-.28, .28]) for (const lz of [-.18, .18]) w.C(.055, .05, .42, 8, 0x3b3430, lx, .2, lz, g);
      g.scale.setScalar(sc);
      return { g, body, head };
    };
    // flecos de lana en los bordes de cada escalón
    for (let k = -1; k <= NUM_STEPS; k++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
      w.S(rand(.09, .15), wool[(k + i + 6) % 5], s * rand(1.42, 1.55), w.topOf(k) + .06, w.zOf(k) + (i - 1) * .19);
    for (let k = 0; k < NUM_STEPS; k++) w.top(k, std(k % 2 ? 0xffe4ef : 0xfffaf0, 1), STAIR_W - .5, .07);
    // ovillos con agujas
    w.each(8, (i, s) => { const r = rand(.38, .7), x = s * rand(2.6, 4.6), z = i * 1.6, y = w.side(z) - 1 + r;
      const g = w.G(x, y, z), c = [0xff5d8f, 0x3a86ff, 0xffb703, 0x8338ec][i % 4]; w.S(r, c, 0, 0, 0, g);
      for (let j = 0; j < 5; j++) w.torus(r * 1.01, .03, 0xffffff, 0, 0, 0, g).rotation.set(j * .7, j * 1.1, j * .4);
      if (i % 2) for (const q of [-1, 1]) w.C(.025, .025, r * 3.2, 6, 0xd9a066, 0, 0, 0, g).rotation.z = q * .75;
      w.anim((t) => g.rotation.y = Math.sin(t * .5 + i) * .4); });
    // rebaño pastando
    w.each(16, (i, s) => { const x = s * rand(4.2, 13), z = rand(0, 19), o = sheep(x, w.gy, z, rand(1.1, 1.7), i % 5 ? 0xffffff : wool[1 + i % 4]);
      o.g.rotation.y = rand(0, 6.28);
      w.anim((t) => { o.head.rotation.z = -.55 + Math.sin(t * 1.3 + i * 2) * .45; o.body.scale.y = 1 + Math.sin(t * 2 + i) * .03; }); });
    // ovejas saltando la cerca
    for (let i = 0; i < 3; i++) { const o = sheep(0, 0, 0, 1.25, wool[i]);
      w.anim((t) => { const u = ((t * .22 + i / 3) % 1), x = -7 + u * 14; o.g.position.set(x, -4.2 + Math.abs(Math.sin(u * Math.PI * 3)) * 2.2, 15.5); o.g.rotation.z = Math.cos(u * Math.PI * 3) * .25; }); }
    for (let x = -7; x <= 7; x += 1.4) w.B(.16, 1.3, .16, 0xb98555, x, -4, 16.6);
    for (const y of [-3.7, -4.2]) w.B(14.4, .14, .1, 0xb98555, 0, y, 16.6);
    // lomas, sol y nubes de lana
    for (const [x, r, c] of [[-14, 9, 0x6fbf4f], [0, 12, 0x7ccb5a], [15, 10, 0x5fae43]]) w.S(r, c, x, w.gy - r * .35, 26);
    w.S(1.6, w.glow(0xffe066), 9, 4.5, 26);
    w.each(7, (i) => { const g = w.G(); for (let j = 0; j < 5; j++) w.S(rand(.7, 1.2), 0xffffff, j * .9 - 1.8, Math.sin(j) * .35, 0, g); w.anim((t) => g.position.set(((t * .35 + i * 5) % 36) - 18, 1.5 + i % 3 * 1.4, 18 + i)); });
  }),
  chocolate: mk({ sky:0xffd3e6, fog:[24, 62], sunC:0xfff0d8, amb:.95, ground:0xa8e6cf, step:{ tex:'oak', color:0x6b3720, side:0x4a2314 }, rail:0xe63946 }, (w) => {
    for (let k = 0; k < 12; k++) for (let i = 1; i < 6; i++) w.B(.035, .012, STEP_D - .04, 0x351509, -1.6 + i * .533, w.topOf(k) + .007, w.zOf(k));
    for (let k = 0; k < 12; k++) w.B(STAIR_W, .012, .035, 0x351509, 0, w.topOf(k) + .007, w.zOf(k));
    w.B(8, 4, 4, 0xc98a4b, 0, w.gy + 2, 22); w.cone(7, 3.4, 4, 0xfff8f0, 0, w.gy + 5.7, 22).rotation.y = Math.PI / 4;
    for (let i = 0; i < 9; i++) w.S(.32, [0xff5d8f, 0xffc933, 0x5de0ff][i % 3], -3.6 + i * .9, w.gy + 3.8, 19.8);
    for (const s of [-1, 1]) for (let z = -1; z < 15; z += 2.4) { const g = w.G(s * 2.5, w.gy, z), h = w.side(z) - w.gy + 1.9; for (let j = 0; j < 12; j++) w.C(.13, .13, h / 12, 10, j % 2 ? 0xffffff : 0xe63946, 0, (j + .5) * h / 12, 0, g); w.torus(.3, .13, 0xe63946, -s * .3, h, 0, g, Math.PI); }
    w.each(10, (i, s) => { const x = s * rand(5, 13), z = rand(0, 18), h = rand(2.5, 4.5); w.C(.08, .08, h, 6, 0xffffff, x, w.gy + h / 2, z); const l = w.C(1, 1, .28, 28, [0xff5d8f, 0xb48cff, 0x5de0ff, 0xffc933][i % 4], x, w.gy + h + .9, z); l.rotation.x = Math.PI / 2; w.anim((t) => l.rotation.y = t * .6 + i); });
    w.fall(350, 0xffffff, .12, .7, .5);
  }),
  submarina: mk({ sky:0x032a3a, fog:[14, 50], sunC:0x7ff5e6, sunI:1.8, amb:1.05, ground:0x0b3f4a, step:{ tex:'marble', color:0xd9b56a, side:0x5a4420 }, rail:0xb8862f }, (w) => {
    for (let z = 0; z < 18; z += 3) w.torus(3.6, .14, std(0xd4a640, .25, 1), 0, w.side(z), z, undefined, Math.PI);
    const fish = (i, c, sc, sp, r, y, z0) => { const g = w.G(); w.S(.35, c, 0, 0, 0, g).scale.set(1.7, .85, .55); const tail = w.cone(.32, .55, 4, c, -.82, 0, 0, g); tail.rotation.z = -Math.PI / 2; g.scale.setScalar(sc); w.anim((t) => { const a = t * sp + i; g.position.set(Math.cos(a) * r, y + Math.sin(t + i) * .35, z0 + Math.sin(a) * r * .8); g.rotation.y = -a - Math.PI / 2; tail.rotation.y = Math.sin(t * 8 + i) * .5; }); };
    w.each(26, (i) => fish(i, [0xff8c42, 0xffe14d, 0xff5d8f, 0x5de0ff][i % 4], .8, .3 + (i % 5) * .07, 4.5 + i % 6, -6.5 + (i % 7) * .8, 9));
    w.each(3, (i) => fish(i * 2.1, 0x8fa3b0, 3.6, .16, 9 + i, -5.2 + i, 14));
    w.each(34, (i, s) => { const x = s * rand(3, 16), h = rand(1.2, 3.6), k = w.C(.06, .2, h, 6, [0x2fae66, 0xff6f91, 0xb48cff][i % 3], x, w.gy + h / 2, rand(-2, 22)); w.anim((t) => k.rotation.z = Math.sin(t + i) * .18); });
    w.fall(400, 0xbdf6ff, .1, -.7, .25);
  }),
  cristal: mk({ sky:0x0a0618, fog:[16, 54], sunC:0xcbb0ff, sunI:1.7, amb:1, ground:0x150c2b, step:{ tex:'marble', color:0xc9b8ff, side:0x3c2a6b }, rail:0x7a5ad1 }, (w) => {
    w.each(70, (i, s) => { const h = rand(1.5, 7), c = [0x9d6bff, 0x5de0ff, 0xff7de0][i % 3], m = std(c, .08, .2, { flatShading:true, emissive:c, emissiveIntensity:.5, transparent:true, opacity:.88 }); const x = s * rand(2.6, 18), z = rand(-3, 25); const q = w.C(0, h * .2, h, 6, m, x, w.gy + h / 2, z); q.rotation.z = rand(-.45, .45); q.rotation.x = rand(-.3, .3); w.anim((t) => m.emissiveIntensity = .45 + Math.sin(t * 1.5 + i) * .35); });
    const core = w.add(new THREE.OctahedronGeometry(2.6), std(0xffffff, .05, .3, { emissive:0xb48cff, emissiveIntensity:1.2, flatShading:true }), 0, w.gy + 4, 21); w.anim((t) => { core.rotation.y = t * .4; core.position.y = w.gy + 4 + Math.sin(t) * .5; });
  }),
  backrooms: mk({ sky:0xa99b4f, fog:[9, 34], sunC:0xfff6a8, sunI:1.5, amb:1.15, ground:0x8d7f3a, gy:-6.5, step:{ tex:'carpet', color:0xe2d06a, side:0x9d8f42 }, rail:0xc7b95e }, (w) => {
    const paper = new THREE.MeshStandardMaterial({ roughness:1, map:canvasTex(256, 256, (c) => { c.fillStyle = '#d5c664'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#c3b351'; for (let x = 0; x < 256; x += 32) c.fillRect(x, 0, 9, 256); }) });
    for (let i = 0; i < 46; i++) { let x = rand(-17, 17); if (Math.abs(x) < 3.4) x += x < 0 ? -4 : 4; const h = rand(2.4, 4.6); const b = w.B(rand(1.5, 4.5), h, .35, paper, x, w.gy + h / 2, rand(-3, 26)); if (i % 2) b.rotation.y = Math.PI / 2; }
    w.each(24, (i, s) => { const l = w.B(1.4, .08, .55, new THREE.MeshBasicMaterial({ color:0xfffde0 }), s * rand(2.6, 9), w.gy + rand(4, 5.2), rand(0, 22)); w.anim((t) => l.visible = !(Math.sin(t * (7 + i % 5) + i * 9) > .96)); });
    w.label(['SALIDA ?'], '#0b3b12', '#54ff7a', 3, .9, 0, w.gy + 4, 17);
    const who = w.B(.55, 2.3, .3, 0x050505, 0, 0, 0); w.anim((t) => { const u = t % 13; who.visible = u < 3.2; who.position.set([-6, 7, -4.5][(t / 13 | 0) % 3], w.gy + 1.15, 14); });
  }),
  reloj: mk({ sky:0x2a1c0e, fog:[20, 58], sunC:0xffc870, amb:.95, step:{ tex:'concrete', color:0xd8a94e, side:0x6b4a17 }, rail:0x8a6420 }, (w) => {
    const brass = [std(0xc8922e, .3, .9, { flatShading:true }), std(0xa86f1f, .35, .9, { flatShading:true }), std(0xe4b95b, .25, .9, { flatShading:true })];
    const gear = (r, x, y, z, v, m, flatOn) => { const g = w.G(x, y, z); w.torus(r, r * .11, m, 0, 0, 0, g); for (let j = 0; j < 5; j++) w.B(r * 2, r * .12, .25, m, 0, 0, 0, g).rotation.z = j * Math.PI / 5; const n = Math.round(r * 7); for (let j = 0; j < n; j++) { const a = j / n * 6.283; w.B(.45, .45, .35, m, Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.13, 0, g).rotation.z = a; } w.anim((t) => g.rotation.z = t * v / r); };
    gear(4.2, -6.5, -7.5, 19, .8, brass[0]); gear(2.6, .5, -8, 19.5, -.8, brass[1]); gear(3.4, 6.8, -7, 19, .8, brass[2]); gear(2, -5.5, -6, 6, .6, brass[2]); gear(2.4, 6, -6.8, 9, -.6, brass[1]);
    for (const s of [-1, 1]) { const p = w.G(s * 4, 1.5, 12); w.B(.14, 6.5, .14, brass[1], 0, -3.25, 0, p); w.C(1.1, 1.1, .25, 32, brass[2], 0, -6.8, 0, p).rotation.x = Math.PI / 2; w.anim((t) => p.rotation.z = Math.sin(t * 1.4 + s) * .38); }
  }),
  winxp: mk({ sky:0x1b5fd1, fog:[26, 68], sunC:0xffffff, amb:1.1, ground:0x3f9b2f, gy:-12, step:{ tex:'concrete', color:0xece9d8, side:0x0a48b8 }, rail:0x0a48b8 }, (w) => {
    for (let k = 0; k < 12; k++) { w.B(STAIR_W, .012, .13, 0x0a5bef, 0, w.topOf(k) + .007, k * STEP_D + .09); w.B(.16, .016, .1, 0xe0432a, 1.45, w.topOf(k) + .009, k * STEP_D + .09); }
    const msgs = [['⚠ No responde'], ['Error fatal'], ['¿Finalizar tarea?'], ['404 botella'], ['Aceptar'], ['Se rompió todo']];
    w.each(26, (i, s) => { const g = w.G(); w.label(msgs[i % 6], i % 3 ? '#ece9d8' : '#ffdede', '#111', 3.2, 1.5, 0, 0, 0, g); const bar = w.label(['✕'], '#0a5bef', '#fff', 3.2, .4, 0, .95, 0, g); const x = s * rand(3.2, 13), z = rand(2, 24), y0 = rand(0, 12), v = rand(.5, 1.3); w.anim((t) => { g.position.set(x, w.gy + 1 + (((y0 - t * v) % 12) + 12) % 12, z); g.rotation.z = Math.sin(t * .6 + i) * .15; }); });
    w.label([':('], '#0a48b8', '#fff', 8, 4.6, 0, w.gy + 3.6, 24);
  }),
  pool: mk({ sky:0x1a0f0b, fog:[20, 56], sunC:0xfff0c0, amb:.95, ground:0x0f6b3a, step:{ tex:'carpet', color:0x3fae69, side:0x5b3218 }, rail:0x6b3a1a }, (w) => {
    const cols = [0xf5c518, 0x1f4fd1, 0xd62828, 0x6a1b9a, 0xf77f00, 0x1b7f3b, 0x8a1538, 0x111111];
    w.each(16, (i, s) => { const r = .75, b = w.S(r, std(cols[i % 8], .12, .1), 0, 0, 0); w.S(.3, w.glow(0xffffff), 0, r * .86, 0, b); const x = s * (3.4 + (i % 4) * 2.3), ph = i * .7; w.anim((t) => { const z = 2 + (i >> 1) * 2.6 + Math.sin(t * .35 + ph) * 2; b.position.set(x, w.gy + r, z); b.rotation.x = z / r; }); });
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const c = w.C(.1, .2, 17, 10, [0xe7c58f, 0xc89455, 0x8a5a2b][j], s * (2.05 + j * .42), -2.6 - j * .5, 5.5); c.rotation.x = Math.PI / 2 + Math.atan2(STEP_H, STEP_D); }
    w.B(1.5, 1.5, 1.5, 0x2f7fd6, -5.5, w.gy + .75, 19).rotation.y = .5; w.B(1.5, 1.5, 1.5, 0x2f7fd6, 6, w.gy + .75, 20).rotation.y = -.4;
    w.C(2.4, 2.4, .1, 40, w.glow(0x000000), 0, w.gy + .06, 20);
  }),
  gamer: mk({ sky:0x05060a, fog:[18, 54], sunC:0xbfd0ff, sunI:1.7, amb:.95, ground:0x0b3d24, step:{ tex:'concrete', color:0x3f9b68, side:0x14281e }, rail:0x222831 }, (w) => {
    const rgb = Array.from({ length:12 }, () => new THREE.MeshBasicMaterial());
    for (let k = 0; k < 12; k++) w.B(STAIR_W, .014, .07, rgb[k], 0, w.topOf(k) + .008, (k + 1) * STEP_D - .06);
    w.anim((t) => rgb.forEach((m, k) => m.color.setHSL((t * .12 + k / 12) % 1, 1, .58)));
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) { w.B(.3, 3.6, 8, 0x1a1d23, s * (3.6 + j * 1.1), w.gy + 1.8, 7); w.B(.34, .3, 8, rgb[j * 3], s * (3.6 + j * 1.1), w.gy + 3.75, 7); }
    for (const x of [-5.2, 0, 5.2]) { const f = w.G(x, w.gy + 3, 21); w.torus(2.3, .16, rgb[x ? 4 : 8], 0, 0, 0, f); const bl = w.G(0, 0, 0, f); for (let j = 0; j < 7; j++) { const p = w.G(0, 0, 0, bl); p.rotation.z = j * .898; w.B(.75, 1.9, .08, 0x2b313c, 0, 1.15, 0, p).rotation.y = .5; } w.S(.55, 0x11151c, 0, 0, 0, f); w.anim((t) => bl.rotation.z = -t * 4); }
  }),
  tron: mk({ sky:0x000308, fog:[20, 60], sunC:0x66e0ff, sunI:.7, amb:.55, step:{ tex:'marble', color:0x07131f, side:0x030910 }, rail:0x00c8ff }, (w) => {
    const pads = []; for (let k = -1; k <= 12; k++) { const m = new THREE.MeshBasicMaterial({ color:0x00e5ff, transparent:true, opacity:.08, blending:THREE.AdditiveBlending, depthWrite:false }); w.top(k, m); pads.push(m); w.B(STAIR_W, .014, .035, w.glow(0x00e5ff), 0, w.topOf(k) + .008, k < 0 ? -.03 : k >= 12 ? END_Z - .05 : (k + 1) * STEP_D - .03); }
    w.touch((k) => { pads[k + 1].opacity = 1; });
    let last = 0; w.anim((t) => { const dt = Math.min(.1, t - last); last = t; pads.forEach((m) => m.opacity = Math.max(.08, m.opacity - dt * .8)); });
    for (let x = -30; x <= 30; x += 2.5) w.B(.05, .05, 70, w.glow(0x0077aa), x, w.gy, 15);
    w.each(22, (i) => { const l = w.B(62, .05, .06, w.glow(0x0077aa), 0, w.gy, 0); w.anim((t) => l.position.z = -6 + ((i * 2.4 + t * 2) % 52)); });
    w.each(2, (i, s) => { const r = w.torus(4.6, .12, w.glow(s > 0 ? 0xff8a00 : 0x00e5ff), s * 6.5, w.gy + 4.6, 21); w.anim((t) => r.rotation.y = t * .6 * s); });
  }),
  medias: mk({ sky:0xcdb8e8, fog:[20, 58], sunC:0xfff0ff, amb:1, ground:0x8d7fa8, step:{ tex:'carpet', color:0xe8e4ef, side:0x9aa0ab }, rail:0x7d8794 }, (w) => {
    for (let i = 0; i < 46; i++) { let x = rand(-19, 19); if (Math.abs(x) < 3.2) x += x < 0 ? -3.6 : 3.6; const n = 1 + (i % 3), z = rand(-2, 25); for (let j = 0; j < n; j++) { const g = w.G(x, w.gy + j * 2, z); w.B(1.9, 1.95, 1.9, 0xf2f4f7, 0, .98, 0, g); const d = w.torus(.6, .12, 0x6b7280, 0, 1, -.99, g); w.C(.55, .55, .05, 24, w.glow(0x7ec8ff), 0, 1, -.97, g).rotation.x = Math.PI / 2; } }
    w.each(38, (i) => { const g = w.G(), c = [0xe63946, 0xffb703, 0x2a9d8f, 0xff70a6, 0x3a86ff, 0x111111][i % 6]; w.B(.3, .85, .22, c, 0, .3, 0, g); w.B(.65, .28, .22, c, .2, -.25, 0, g); w.B(.32, .12, .24, 0xffffff, 0, .72, 0, g); const x = (i % 2 ? 1 : -1) * rand(2.4, 11), z = rand(0, 20), y0 = rand(0, 11); w.anim((t) => { g.position.set(x + Math.sin(t * .5 + i), w.gy + (y0 + t * .5) % 11, z); g.rotation.set(t * .4 + i, t * .3, t * .5 + i); }); });
  }),
  piano: mk({ sky:0x2b0a12, fog:[20, 56], sunC:0xffe2b0, amb:1, ground:0x5a1420, step:{ tex:'marble', color:0xfbf8f0, side:0x0d0d0f }, rail:0x111114 }, (w) => {
    const keys = [];
    for (let k = -1; k <= 12; k++) { const m = new THREE.MeshBasicMaterial({ color:0xffc933, transparent:true, opacity:0, depthWrite:false }); w.top(k, m); keys.push(m);
      if (k >= 0 && k < 12) for (let i = 1; i < 7; i++) { w.B(.022, .012, STEP_D - .04, 0x222222, -1.6 + i * .457, w.topOf(k) + .007, w.zOf(k)); if (i !== 3) w.B(.24, .016, .3, 0x0b0b0d, -1.6 + i * .457, w.topOf(k) + .009, k * STEP_D + .17); } }
    const scale = [1046.5, 987.8, 880, 784, 698.5, 659.3, 587.3, 523.3, 493.9, 440, 392, 349.2, 329.6, 261.6];
    w.touch((k) => { keys[k + 1].opacity = .65; const c = audio.ctx; if (!audio.on || !c) return; const t = c.currentTime;
      for (const [mul, vol] of [[1, .16], [2, .05], [3, .02]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = scale[k + 1] * mul; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + 1.4); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1.5); } });
    let last = 0; w.anim((t) => { const dt = Math.min(.1, t - last); last = t; keys.forEach((m) => m.opacity = Math.max(0, m.opacity - dt * 1.3)); });
    w.B(15, 2.2, 6, std(0x08080a, .1, .5), 0, w.gy + 2.4, 22); const lid = w.B(15, .2, 6, std(0x08080a, .1, .5), 0, w.gy + 5, 23.5); lid.rotation.x = -.55;
    w.each(24, (i) => { const g = w.G(), m = w.glow([0xffc933, 0xff7de0, 0x7ee0ff][i % 3]); w.S(.22, m, 0, 0, 0, g).scale.y = .75; w.B(.06, .9, .06, m, .19, .45, 0, g); w.B(.35, .1, .06, m, .33, .85, 0, g); const x = (i % 2 ? 1 : -1) * rand(2.5, 10), z = rand(1, 19), y0 = rand(0, 10); w.anim((t) => { g.position.set(x + Math.sin(t + i) * .5, w.gy + (y0 + t * .8) % 10, z); g.rotation.z = Math.sin(t * 2 + i) * .3; }); });
  }),
  dino: mk({ sky:0x39424e, fog:[20, 58], sunC:0xfff2d6, amb:1, ground:0xb9ad98, step:{ tex:'stone', color:0xe5dccb, side:0x756b5c }, rail:0x8b6f3e }, (w) => {
    const bone = w.flat(0xf1e7cf), rex = w.G(.8, w.gy + .7, 15.5); rex.scale.setScalar(.64);
    for (let j = 0; j < 18; j++) { const u = j / 17, x = lerp(-10, 5, u), y = 2.6 + Math.sin(u * 2.6) * 1.7; w.S(.42 - Math.max(0, .4 - u) * .6, bone, x, y, 0, rex); if (u > .42 && u < .82) w.torus(1.35, .11, bone, x, y - 1.25, 0, rex).rotation.y = Math.PI / 2; }
    const head = w.G(6.2, 3.9, 0, rex); w.B(2.7, 1.15, 1.3, bone, .8, .35, 0, head); const jaw = w.G(0, -.2, 0, head); w.B(2.4, .45, 1.1, bone, 1, -.35, 0, jaw);
    for (let q = 0; q < 6; q++) { w.cone(.13, .45, 5, bone, .2 + q * .37, -.4, -.55, head).rotation.x = Math.PI; w.cone(.12, .38, 5, bone, .2 + q * .37, .05, -.5, jaw); }
    w.S(.22, w.glow(0xff3b1f), .9, .65, -.66, head); w.anim((t) => { const o = Math.max(0, Math.sin(t * .8)) ** 3; jaw.rotation.z = -o * .65; head.rotation.z = o * .2; });
    for (const x of [-1.5, 1.6]) { w.B(.45, 3, .45, bone, x, 1.4, -.8, rex); w.B(1.5, .3, .6, bone, x + .4, .15, -.8, rex); }
    for (const s of [-1, 1]) for (let z = 0; z < 15; z += 3.5) { w.C(.1, .1, 1.2, 8, 0xc9a33f, s * 2.6, w.gy + .6, z); w.B(.1, .14, 3.5, 0x9b1c2c, s * 2.6, w.gy + 1.1, z + 1.75); w.B(1.6, 1.5, 1.6, 0x4b5563, s * 5, w.gy + .75, z); w.S(.6, std(0xd99a2b, .2, .2, { transparent:true, opacity:.75 }), s * 5, w.gy + 2.2, z); }
  }),
  oro: mk({ sky:0x171310, fog:[18, 54], sunC:0xffe08a, amb:1.05, ground:0x2b2825, step:{ tex:'marble', color:0xffd35a, side:0x8a6a10 }, rail:0x9aa0a8 }, (w) => {
    const au = std(0xffc82e, .18, 1, { emissive:0x5a3d00 }), steel = std(0x9aa3ad, .25, .9);
    for (let k = 0; k < 12; k++) for (let i = 1; i < 4; i++) w.B(.03, .012, STEP_D - .04, 0x7a5a00, -1.6 + i * .8, w.topOf(k) + .007, w.zOf(k));
    for (const s of [-1, 1]) for (let z = -1; z < 17; z += 2.3) { const n = 3 + ((z + 9) | 0) % 4; for (let j = 0; j < n; j++) for (let q = 0; q < n - j; q++) w.B(.72, .32, 1.5, au, s * (3 + q * .78 + j * .39), w.gy + .16 + j * .33, z); }
    const door = w.G(0, w.gy + 3, 21.5); w.C(3.2, 3.2, .7, 48, steel, 0, 0, 0, door).rotation.x = Math.PI / 2; const wheel = w.G(0, 0, -.6, door); w.torus(1.4, .15, au, 0, 0, 0, wheel); for (let j = 0; j < 3; j++) w.B(2.8, .18, .18, au, 0, 0, 0, wheel).rotation.z = j * 1.047;
    w.anim((t) => wheel.rotation.z = Math.sin(t * .5) * 2.4);
    w.each(12, (i, s) => { const l = w.B(.04, .04, 16, w.glow(0xff2020), s * (4 + i * .35), 0, 9); w.anim((t) => { l.position.y = -5 + Math.sin(t * .9 + i) * 2.4; l.rotation.y = Math.sin(t * .4 + i) * .4; }); });
  }),
  tren: mk({ sky:0xbfe3ff, fog:[24, 62], sunC:0xfff4d0, amb:.95, ground:0x6fae4f, step:{ tex:'oak', color:0xe7c99a, side:0x8f7b62 }, rail:0xb5493a }, (w) => {
    for (let k = 0; k < 12; k++) { for (const x of [-1.45, 1.45]) w.B(.035, .014, STEP_D, 0x6b7280, x, w.topOf(k) + .008, w.zOf(k)); }
    w.each(30, (i, s) => { const x = s * rand(2.5, 15), z = rand(-2, 23), h = rand(1.2, 2.6); w.C(.09, .12, h * .4, 6, 0x6b4224, x, w.gy + h * .2, z); w.cone(h * .42, h, 7, 0x2f7d32, x, w.gy + h * .85, z); });
    w.each(6, (i, s) => { const x = s * 4.6, z = 1 + (i >> 1) * 4.5; w.B(1.8, 1.4, 1.6, [0xffe3a3, 0xffc2c2, 0xcfe8ff][i % 3], x, w.gy + .7, z); w.cone(1.6, 1, 4, 0xc0392b, x, w.gy + 1.9, z).rotation.y = Math.PI / 4; });
    const R = 7.5, cz = 18; w.torus(R, .1, 0x555555, 0, w.gy + .1, cz).rotation.x = Math.PI / 2;
    const tun = w.torus(1.5, 1.1, 0x8d8477, -R, w.gy, cz, undefined, Math.PI);
    w.each(5, (i) => { const g = w.G(), c = [0x111827, 0xe63946, 0xffb703, 0x2a9d8f, 0x3a86ff][i]; w.B(1.5, .95, .85, c, 0, .75, 0, g); if (!i) { w.C(.17, .22, .65, 10, 0x111111, .45, 1.5, 0, g); for (let j = 0; j < 5; j++) { const p = w.S(.3, new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, depthWrite:false }), 0, 0, 0, g); w.anim((t) => { const u = (t * .6 + j / 5) % 1; p.position.set(.45 - u * 2.5, 2 + u * 2, 0); p.material.opacity = .8 * (1 - u); p.scale.setScalar(.6 + u * 1.6); }); } }
      w.anim((t) => { const a = t * .38 - i * .235; g.position.set(Math.cos(a) * R, w.gy + .1, cz + Math.sin(a) * R); g.rotation.y = -a - Math.PI / 2; }); });
  }),
  freezer: mk({ sky:0xdff3ff, fog:[16, 50], sunC:0xe6f6ff, amb:1.1, ground:0xcfeaf7, step:{ tex:'marble', color:0xbfe8fb, side:0x8cc7e0 }, rail:0x6aaecb }, (w) => {
    const ice = std(0xbfeaff, .06, .1, { transparent:true, opacity:.72, flatShading:true });
    w.each(34, (i, s) => { const k = rand(1.1, 2.8), b = w.B(k, k, k, ice, s * rand(3, 15), w.gy + k / 2, rand(-2, 23)); b.rotation.y = rand(0, 1.5); });
    w.each(5, (i, s) => { const g = w.G(s * 5.6, w.gy + 2.6, 3 + i * 3.6); w.C(1.1, 1.1, 2.6, 24, [0xff70a6, 0x8b5a2b, 0xfff1a8, 0x9be58b, 0xb48cff][i], 0, 0, 0, g); w.C(1.18, 1.18, .5, 24, 0xffffff, 0, 1.5, 0, g); });
    const pz = w.G(0, w.gy, 20); w.S(1.3, 0x111827, 0, 1.6, 0, pz).scale.y = 1.35; w.S(1.05, 0xffffff, 0, 1.45, -.5, pz).scale.y = 1.3; w.S(.85, 0x111827, 0, 4, 0, pz); w.cone(.22, .7, 6, 0xff9f1c, 0, 3.9, -1.05, pz).rotation.x = -Math.PI / 2; for (const q of [-1, 1]) w.S(.13, w.glow(0xffffff), q * .32, 4.3, -.75, pz);
    w.anim((t) => { pz.rotation.z = Math.sin(t * 2.2) * .13; });
    w.fall(500, 0xffffff, .1, .5, .45);
  }),
  panqueques: mk({ sky:0xffe4b8, fog:[24, 62], sunC:0xffe2a0, amb:.95, ground:0x8ec5d6, step:{ tex:'carpet', color:0xf0b45f, side:0xc98632 }, rail:0x8a4b17 }, (w) => {
    for (let k = 0; k < 12; k++) w.B(STAIR_W, .014, .12, std(0x8a4b10, .2), 0, w.topOf(k) + .008, (k + 1) * STEP_D - .09);
    const stack = (x, z, n, r) => { for (let j = 0; j < n; j++) { w.C(r, r, .38, 32, 0xe9a84c, x, w.gy + .2 + j * .5, z); w.C(r * .97, r * .97, .13, 32, std(0x7a3e0b, .15), x, w.gy + .45 + j * .5, z); } w.B(r * .55, .35, r * .55, 0xfff3a0, x, w.gy + n * .5 + .2, z); };
    stack(0, 21, 10, 4); stack(-6, 9, 6, 2.2); stack(6, 6, 7, 2.2); stack(6.8, 15, 9, 2.4); stack(-7.5, 17, 8, 2.3); stack(-4.6, 1.5, 4, 1.6);
    w.each(16, (i) => { const b = w.S(.4, i % 3 ? 0xe63946 : 0x4a3f9b, 0, 0, 0), x = (i % 2 ? 1 : -1) * rand(2.6, 10), z = rand(0, 19); w.anim((t) => { const u = (t * .25 + i / 16) % 1; b.position.set(x, lerp(1, w.gy + .4, u * u), z); }); });
  }),
  colchones: mk({ sky:0x5b6472, fog:[18, 54], sunC:0xfff0c8, amb:1.05, ground:0x777e89, step:{ tex:'carpet', color:0xdfe6f3, side:0x7f91b3 }, rail:0xd9a520 }, (w) => {
    for (let k = 0; k < 12; k++) for (let i = 0; i < 7; i++) w.B(.07, .012, STEP_D - .04, 0x5b7fd1, -1.38 + i * .46, w.topOf(k) + .007, w.zOf(k));
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (3.7 + (i % 3) * 4), z = -1 + (i >> 1) * 2.4, n = 2 + i % 5; for (let j = 0; j < n; j++) { const m = w.B(3.2, .55, 2, [0xf2c9d4, 0xcfe0f5, 0xf5eccb, 0xd4ecd7][(i + j) % 4], x, w.gy + .3 + j * .58, z); m.rotation.y = rand(-.18, .18); } }
    w.each(7, (i, s) => { const g = w.G(), c = w.flat(0xffffff); w.S(.7, c, 0, 0, 0, g); w.S(.42, c, 0, .9, -.25, g); w.anim((t) => { const u = Math.abs(Math.sin(t * 1.5 + i * 1.3)); g.position.set(s * (3.7 + (i % 3) * 4), w.gy + 4 + u * 3.2, 1 + i * 2.6); g.scale.set(1 + (1 - u) * .35, 1 - (1 - u) * .3, 1 + (1 - u) * .35); g.rotation.z = Math.sin(t + i) * .4; }); });
  }),
  anses: mk({ sky:0xb9c2bd, fog:[18, 54], sunC:0xf4fff4, amb:1.1, ground:0x9ba39e, step:{ tex:'stone', color:0xc3c6c3, side:0x70756f }, rail:0x4b6b8f }, (w) => {
    w.B(36, 6.5, .5, 0xdde5de, 0, w.gy + 3.25, 23);
    w.label(['VUELVA MAÑANA'], '#12395e', '#fff', 8, 1.5, 0, w.gy + 5, 22.7);
    let n = 4; const turno = w.label(['TURNO 0004'], '#0b0b0b', '#ff3b3b', 4.4, 1.2, 0, w.gy + 3.2, 22.7);
    for (const s of [-1, 1]) for (let j = 0; j < 9; j++) { const g = w.G(s * 3.2, w.gy, j * 1.75), c = [0x2a9d8f, 0xe76f51, 0x6d597a, 0x3a86ff, 0xbc6c25][(j + (s > 0 ? 2 : 0)) % 5]; w.C(.32, .38, 1.5, 10, c, 0, .75, 0, g); w.S(.3, [0xe0a98c, 0xc98f6b, 0xf0c3a5][j % 3], 0, 1.85, 0, g); w.anim((t) => { g.rotation.z = Math.sin(t * .9 + j * 2 + s) * .07; g.position.y = w.gy + (Math.sin(t * .5 + j * 3 + s) > .97 ? .15 : 0); }); }
    const sign = w.G(1.95, w.fy, BOTTOM_Z + 1.2); w.cone(.34, .8, 4, 0xffd000, 0, .4, 0, sign);
    w.label(['PISO', 'MOJADO'], '#ffd000', '#111', 1.3, .85, 0, 1.35, 0, sign);
    for (const s of [-1, 1]) for (let z = 2; z < 20; z += 4) { w.B(2.6, 1.1, 1.4, 0x8a6b4a, s * 6.6, w.gy + .55, z); w.B(.9, .7, .15, 0x222222, s * 6.6, w.gy + 1.5, z); w.B(.7, .9, .9, 0xf5f0dc, s * 7.3, w.gy + 1.55, z); }
  }),
  rock: mk({ sky:0x07030b, fog:[18, 56], sunC:0xffd0ff, sunI:1.4, amb:.85, ground:0x140d19, step:{ tex:'concrete', color:0x4a4750, side:0x0d0b10 }, rail:0xb8bcc4 }, (w) => {
    for (let k = 0; k < 12; k++) w.B(STAIR_W, .014, .05, 0xd9b44a, 0, w.topOf(k) + .008, (k + 1) * STEP_D - .05);
    const cones = [];
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) { const g = w.G(i * 2.5, w.gy + j * 2.05, 21); w.B(2.35, 1.95, 1.4, 0x111111, 0, 1, 0, g); w.B(2.2, .2, .1, 0xd9b44a, 0, 1.82, -.72, g); for (const q of [-1, 1]) { const c = w.C(.45, .45, .12, 20, 0x3b3b3b, q * .55, .85, -.75, g); c.rotation.x = Math.PI / 2; cones.push(c); } }
    w.anim((t) => { const b = 1 + Math.pow(Math.abs(Math.sin(t * 4.2)), 6) * .3; cones.forEach((c) => c.scale.set(b, 1, b)); });
    w.each(8, (i, s) => { const p = w.G(s * (3.5 + (i >> 1) * 1.6), 2, 14), m = new THREE.MeshBasicMaterial({ color:[0xff2bd6, 0x2bd9ff, 0xffe12b, 0x7dff2b][i % 4], transparent:true, opacity:.2, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide }); w.add(new THREE.ConeGeometry(2.3, 13, 24, 1, true), m, 0, -6.5, 0, p); w.anim((t) => { p.rotation.z = Math.sin(t * .9 + i) * .55; p.rotation.x = Math.sin(t * .6 + i * 2) * .4; }); });
    w.each(90, (i, s) => { const x = s * rand(2.6, 15), z = rand(-2, 17), h = w.S(.3, 0x241c2b, x, 0, z); const l = i % 3 ? null : w.S(.09, w.glow(0xfff7c0), x + .3, 0, z); w.anim((t) => { const y = w.gy + 1.2 + Math.abs(Math.sin(t * 4.2 + i)) * .45; h.position.y = y; if (l) l.position.y = y + .75; }); });
  }),
  volcan: mk({ sky:0x1c0503, fog:[18, 56], sunC:0xff7a30, sunI:2.2, amb:.8, step:{ tex:'stone', color:0x5b5560, side:0x161014 }, rail:0x2b2226 }, (w) => {
    for (let k = 0; k < 12; k++) w.B(STAIR_W, .014, .035, w.glow(0xff5a0a), 0, w.topOf(k) + .008, (k + 1) * STEP_D - .04);
    const tex = canvasTex(256, 256, (c) => { c.fillStyle = '#ff5a00'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { c.fillStyle = ['#ffb000', '#8a1500', '#ffdd55', '#3a0700'][i % 4]; c.beginPath(); c.ellipse(rand(0, 256), rand(0, 256), rand(8, 38), rand(5, 18), rand(0, 3), 0, 7); c.fill(); } });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(9, 9);
    const lava = w.add(new THREE.PlaneGeometry(140, 140), new THREE.MeshBasicMaterial({ map:tex }), 0, w.gy, 15); lava.rotation.x = -Math.PI / 2;
    w.anim((t) => tex.offset.set(t * .012, t * .03));
    w.each(30, (i, s) => { const h = rand(1.5, 6.5); w.cone(rand(.9, 2.4), h, 5, 0x17090a, s * rand(3.2, 19), w.gy + h / 2, rand(-3, 26)); });
    w.cone(12, 7, 24, 0x241012, 0, w.gy + 3.5, 28); w.S(2.2, w.glow(0xffa020), 0, w.gy + 7, 28);
    w.each(45, (i) => { const b = w.S(rand(.12, .3), w.glow(i % 2 ? 0xffb000 : 0xff4a00), 0, 0, 0), x = rand(-16, 16), z = rand(3, 26); w.anim((t) => { const u = (t * (.25 + (i % 5) * .06) + i * .137) % 1; b.position.set(Math.abs(x) < 2.6 ? x + 6 : x, w.gy + Math.sin(u * Math.PI) * rand(4.4, 4.6), z); }); });
  }),
  agujero: mk({ sky:0x000000, fog:[26, 72], sunC:0xffc890, sunI:1.7, amb:.75, step:{ tex:'marble', color:0xcfe6ff, side:0x25304a }, rail:0x8fb6ff }, (w) => {
    const c = w.G(0, -10.5, 25);
    w.S(3.8, w.glow(0x000000), 0, 0, 0, c);
    const halo = w.torus(4.05, .12, w.glow(0xfff0c8), 0, 0, 0, c);
    [[5.2, 0xfff2b0], [6.4, 0xffb347], [7.8, 0xff6a3d], [9.4, 0xb4307a], [11.2, 0x4b2a9b]].forEach(([r, col], j) => { const d = w.torus(r, .55 + j * .1, new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:.75 - j * .1, blending:THREE.AdditiveBlending, depthWrite:false }), 0, 0, 0, c); d.rotation.x = 1.28; d.scale.z = .2; });
    w.each(420, () => { w.S(rand(.04, .13), w.glow(0xffffff), rand(-36, 36), rand(-28, -1), rand(5, 50)); });
    w.each(30, (i) => { const b = w.add(i % 3 ? new THREE.IcosahedronGeometry(rand(.25, .6)) : new THREE.BoxGeometry(.6, .6, .6), w.flat([0xff70a6, 0x8fe3b8, 0xffc966, 0x8fb6ff][i % 4]), 0, 0, 0); w.anim((t) => { const u = (t * .06 + i / 30) % 1, a = i * 2.4 + u * 7, r = lerp(14, 2, u * u); b.position.set(Math.cos(a) * r, lerp(-1.5, -10.5, u) + Math.sin(a) * r * .25, lerp(1, 25, u)); b.scale.setScalar(Math.max(.05, 1 - u ** 3)); b.rotation.set(t + i, t * .7, 0); }); });
  })
});
let openingIndex=-1;
function featuredStage(id){
  const i=state==='preview'?pv?.stage:mode==='level'?levelIdx:-1;
  return opening[i]?.house===id?i:-1;
}
function buildHouse(id) {
  const stage=featuredStage(id);
  if(stage!==openingIndex)builtHouse=null;
  openingIndex=stage;
  document.body.classList.toggle('lake-house',stage===0);
  document.body.classList.toggle('opening-stage',stage>=0);
  const was = builtHouse;
  if (was !== id) {
    // Dispose textures once, before disposing the materials in buildHouseBase.
    const textures = new Set();
    houseGroup.traverse((o) => {
      if (!o.material) return;
      for (const m of [].concat(o.material)) {
        for (const value of Object.values(m)) {
          if (value?.isTexture && !value.isRenderTargetTexture) textures.add(value);
        }
      }
    });
    textures.forEach((texture) => texture.dispose());
  }
  buildHouseBase(id); if (was !== id && openingIndex<0) ambBuild(id);
}
function buildHouseBase(id) {
  audio.room(id);
  if (builtHouse === id) return; builtHouse = id;
  const geometries = new Set(), materials = new Set();
  houseGroup.traverse((o) => { if(o.isInstancedMesh)o.dispose(); if (o.geometry) geometries.add(o.geometry); if (o.material) [].concat(o.material).forEach(m => materials.add(m)); });
  geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose());
  houseGroup.clear(); houseAnim = [];
  const custom = { springfield:buildToonHouse, hogwarts:buildMagicCastle, ...WORLDS }[id];
  dust.visible = id === 'hogwarts';
  if(openingIndex>=0){
    const plan=opening[openingIndex];
    flames.length=0;scuffs=[];
    scene.background=new THREE.Color(plan.sky);scene.fog=new THREE.Fog(plan.sky,19,48);
    sun.color.set(plan.sun);sun.intensity=plan.light;hemi.intensity=plan.ambient;
    renderer.toneMappingExposure=1.07;
    const draw=openingIndex===0?lakeHouse:openingWorld;
    draw({T:THREE,Round:RoundedBoxGeometry,root:houseGroup,animate:houseAnim,texture:canvasTex,
      steps:NUM_STEPS,rise:STEP_H,depth:STEP_D,width:STAIR_W,landing:BOTTOM_Z,end:END_Z,
      index:openingIndex,turn:plan.turn,react:()=>state==='end'&&(campaignTargetReached||integrity<=0),won:()=>state==='end'&&campaignTargetReached,coinsTaken:i=>got[i]});
    houseAnim.forEach(f=>f(0));captureRoom();return;
  }
  if (custom) { flames.length = 0; custom(); houseAnim.forEach((f) => f(0)); scuffs = []; captureRoom(); return; }
  const L = LOOK[id], T = makeTex(HOUSES[id].tex);
  scene.background = new THREE.Color(L.sky); scene.fog = new THREE.Fog(L.sky, 15, 32);
  sun.color.set(L.sun); sun.intensity = id === 'marble' ? 1.7 : 2.3; hemi.intensity = id === 'marble' ? .4 : .55;
  const rough = { carpet:1, oak:.56, tatami:.85, beach:.6, concrete:.55, marble:.45, stone:.85 }[HOUSES[id].tex];
  const tread = new THREE.MeshPhysicalMaterial({ color:id === 'marble' ? 0x8e8a86 : 0xffffff, map:T.map, normalMap:T.normalMap, roughness:rough, metalness:0, clearcoat:id === 'marble' ? .1 : id === 'cabin' ? .12 : 0, clearcoatRoughness:.15, envMapIntensity:id === 'marble' ? .4 : .7 });
  const riser = std(L.riser, .6), trim = std(L.trim, .35, id === 'marble' ? .8 : id === 'loft' ? .7 : .05);
  const slab = (w, h, d, x, y, z, mat = tread, r = .012) => {
    const g = new RoundedBoxGeometry(w, h, d, 2, r); const pos = new THREE.Vector3(x, y, z);
    worldUV(g, pos); return mesh(g, mat, x, y, z);
  };
  const W = STAIR_W;
  slab(W, .09, LAND_D + 1.8, 0, -.045, -(LAND_D + 1.8) / 2);
  for (let k = 0; k < NUM_STEPS; k++) {
    const top = -(k + 1) * STEP_H, z = k * STEP_D;
    box(W, STEP_H - .085, .05, riser, 0, -k * STEP_H - .09 - (STEP_H - .09) / 2, z - .045);
    slab(W, .09, STEP_D + .025, 0, top - .045, z + STEP_D / 2 - .0125);
    box(W, .025, .03, trim, 0, -k * STEP_H - .097, z - .012);
    if (id === 'carpet') mesh(new THREE.CylinderGeometry(.011, .011, W - .06, 10), std(0xd4af37, .25, .95), 0, top + .009, z + .012).rotation.z = Math.PI / 2;
  }
  const floorY = -NUM_STEPS * STEP_H;
  slab(W, .2, FLOOR_D, 0, floorY - .1, BOTTOM_Z + FLOOR_D / 2);

  // paredes, zócalos, paneles y pasamanos
  const wallTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = L.wall; c.fillRect(0, 0, w, h);
    if (L.shoji) { c.fillStyle = '#4a3221'; for (let x = 0; x <= w; x += 128) c.fillRect(x - 2, 0, 4, h); for (let y = 0; y <= h; y += 170) c.fillRect(0, y - 2, w, 4); }
    else if (L.brick) for (let r = 0; r < 16; r++) for (let i = -1; i < 6; i++) {
      c.fillStyle = `rgba(${Math.random() > .5 ? '255,235,215' : '30,15,10'},${rand(.04, .2)})`; c.fillRect(i * 102 + (r % 2) * 51 + 3, r * 32 + 3, 96, 26);
    } else for (let x = 0; x < w; x += 64) { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x, 0, 26, h); }
    for (let i = 0; i < (LOW_POWER ? 650 : 1500); i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .06})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  const wall = std('#ffffff', .9, 0, { map:wallTex }), low = std(L.low, .55);
  const run = LAND_D + BOTTOM_Z + FLOOR_D, cz = -LAND_D + run / 2;
  const slope = Math.atan2(STEP_H, STEP_D), railLen = Math.hypot(BOTTOM_Z, NUM_STEPS * STEP_H);
  for (const s of [-1, 1]) {
    const wg = new THREE.BoxGeometry(.3, 10, run); worldUV(wg, new THREE.Vector3(0, -2, cz), .5);
    mesh(wg, wall, s * (W / 2 + .15), -2, cz, houseGroup, false);
    // zócalo escalonado
    const sh = new THREE.Shape(); sh.moveTo(-LAND_D, -8); sh.lineTo(-LAND_D, .5);
    sh.lineTo(0, .5); sh.lineTo(BOTTOM_Z, floorY + .5); sh.lineTo(BOTTOM_Z + FLOOR_D, floorY + .5); sh.lineTo(BOTTOM_Z + FLOOR_D, -8);
    const panel = mesh(new THREE.ShapeGeometry(sh), low, s * (W / 2 - .004), 0, 0, houseGroup, false);
    panel.rotation.y = -Math.PI / 2; if (s < 0) panel.material = low.clone(), panel.material.side = THREE.BackSide; else panel.material.side = THREE.FrontSide;
    box(.03, .045, railLen, trim, s * (W / 2 - .018), floorY / 2 + .52, BOTTOM_Z / 2).rotation.x = slope;
    box(.03, .045, LAND_D, trim, s * (W / 2 - .018), .52, -LAND_D / 2);
    box(.03, .045, FLOOR_D, trim, s * (W / 2 - .018), floorY + .52, BOTTOM_Z + FLOOR_D / 2);
    const rail = mesh(new THREE.CylinderGeometry(.038, .038, railLen, 16), trim, s * (W / 2 - .11), floorY / 2 + 1.05, BOTTOM_Z / 2);
    rail.rotation.x = Math.PI / 2 + slope;
    for (let k = 1; k < NUM_STEPS; k += 3) box(.09, .025, .05, trim, s * (W / 2 - .05), -k * STEP_H + 1.02, k * STEP_D);
  }
  // cuadros
  [[-1, 1.4], [1, 3.0], [-1, 4.7], [1, 6.2], [-1, 9]].forEach(([s, z], i) => {
    const y = -Math.min(z, BOTTOM_Z) * STEP_H / STEP_D + 1.55, w = .55 + (i % 3) * .14, h = .72;
    const art = canvasTex(256, 320, (c) => {
      c.fillStyle = '#efe6d5'; c.fillRect(0, 0, 256, 320);
      for (let n = 0; n < 7; n++) { c.fillStyle = L.art[n % 3]; c.globalAlpha = rand(.5, .95); c.beginPath(); if (n % 2) c.arc(rand(50, 200), rand(70, 260), rand(20, 70), 0, 7); else c.rect(rand(30, 140), rand(40, 220), rand(40, 110), rand(20, 90)); c.fill(); }
    });
    box(.05, h + .1, w + .1, trim, s * (W / 2 - .025), y, z);
    const p = mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, .5, 0, { map:art }), s * (W / 2 - .052), y, z, houseGroup, false);
    p.rotation.y = -s * Math.PI / 2;
  });
  // apliques de luz
  [[-1, 2.2], [1, 7.6]].forEach(([s, z]) => {
    const y = -Math.min(z, BOTTOM_Z) * STEP_H / STEP_D + 1.5;
    mesh(new THREE.CylinderGeometry(.07, .12, .2, 18, 1, true), std(0xfff0d0, .6, 0, { emissive:0xffb45c, emissiveIntensity:2.2, side:THREE.DoubleSide }), s * (W / 2 - .14), y, z, houseGroup, false);
    const pl = new THREE.PointLight(0xffb366, 1.6, 4.5, 1.6); pl.position.set(s * (W / 2 - .28), y, z); houseGroup.add(pl);
  });
  // pared del fondo con ventanal
  const ez = END_Z + .15;
  box(W, 6, .3, wall, 0, floorY + 3, ez, houseGroup, false);
  const view = canvasTex(512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, id === 'castle' || id === 'loft' ? '#2b3560' : '#8fd0f0'); g.addColorStop(.65, '#ffd9a0'); g.addColorStop(1, '#ff9d6c');
    c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(360, 290, 44, 0, 7); c.fill();
    c.fillStyle = id === 'beach' ? '#2b8ca8' : id === 'loft' ? '#242038' : '#3c5a43'; c.beginPath(); c.moveTo(0, 512);
    for (let x = 0; x <= 512; x += 16) c.lineTo(x, id === 'loft' ? 300 + perm[x % 511] * 130 : id === 'beach' ? 390 : 370 + Math.sin(x * .02) * 28 + perm[x % 511] * 14);
    c.lineTo(512, 512); c.fill();
    // Siluetas reconocibles de destinos famosos, vistas desde el ventanal.
    c.save(); c.translate(0, 0);
    if (id === 'paris') { c.fillStyle='#283447'; c.beginPath(); c.moveTo(300,390); c.lineTo(338,185); c.lineTo(350,185); c.lineTo(366,390); c.fill(); c.fillRect(330,180,28,8); c.fillRect(320,245,50,8); c.fillRect(310,315,70,8); c.fillRect(340,130,8,55); }
    else if (id === 'tokyo') { c.fillStyle='#d94d52'; c.fillRect(352,245,12,170); c.fillRect(335,265,46,8); c.fillRect(342,220,32,8); c.fillRect(348,195,20,8); c.fillStyle='#f3d7a1'; c.fillRect(354,165,8,30); c.fillStyle='#33445d'; c.fillRect(20,345,90,90); c.fillRect(112,310,65,125); }
    else if (id === 'newyork') { c.fillStyle='#28374d'; [[35,300,65,150],[110,250,78,200],[205,210,78,240],[300,280,70,170],[390,240,80,210]].forEach(a=>c.fillRect(...a)); c.fillStyle='#e8bd70'; for(let x=45;x<460;x+=24) for(let y=275;y<410;y+=28) c.fillRect(x,y,7,10); }
    else if (id === 'egypt') { c.fillStyle='#b78b4b'; c.beginPath(); c.moveTo(65,420); c.lineTo(170,215); c.lineTo(275,420); c.fill(); c.beginPath(); c.moveTo(245,420); c.lineTo(345,260); c.lineTo(445,420); c.fill(); c.fillStyle='#365d5d'; c.fillRect(0,420,512,92); }
    else if (id === 'rio') { c.fillStyle='#426b55'; c.beginPath(); c.moveTo(70,420); c.quadraticCurveTo(140,240,220,360); c.quadraticCurveTo(290,180,380,420); c.fill(); c.fillStyle='#eee2ce'; c.fillRect(300,260,8,105); c.fillRect(270,278,68,7); c.fillRect(295,235,18,28); c.fillStyle='#2b8ca8'; c.fillRect(0,425,512,87); }
    else if (id === 'hogwarts') { c.fillStyle='#343044'; c.fillRect(80,300,350,150); c.fillRect(125,220,65,230); c.fillRect(220,170,75,280); c.fillRect(325,245,60,205); c.fillStyle='#252337'; [[125,220],[220,170],[325,245]].forEach(([x,y])=>{c.beginPath();c.moveTo(x-12,y);c.lineTo(x+30,y-75);c.lineTo(x+77,y);c.fill();}); c.fillStyle='#e3b96d'; for(let x=145;x<390;x+=42)c.fillRect(x,330,9,20); }
    else if (id === 'springfield') { c.fillStyle='#5b874d'; c.fillRect(0,410,512,102); c.fillStyle='#f0c84d'; c.fillRect(70,300,130,115); c.fillStyle='#b84b3e'; c.beginPath(); c.moveTo(55,305); c.lineTo(135,245); c.lineTo(215,305); c.fill(); c.fillStyle='#6d8eb5'; c.fillRect(105,335,28,34); c.fillRect(155,335,28,34); c.fillStyle='#e7d6ad'; c.fillRect(285,325,115,90); c.fillStyle='#b84b3e'; c.beginPath(); c.moveTo(270,327); c.lineTo(342,270); c.lineTo(415,327); c.fill(); }
    c.restore();
  });
  const win = mesh(new THREE.PlaneGeometry(1.9, 1.7), new THREE.MeshBasicMaterial({ map:view }), 0, floorY + 1.55, END_Z - .005, houseGroup, false);
  win.rotation.y = Math.PI;
  for (const x of [-.98, 0, .98]) box(.07, 1.82, .06, trim, x, floorY + 1.55, END_Z - .03);
  for (const y of [.66, 1.55, 2.44]) box(2.03, .07, .06, trim, 0, floorY + y, END_Z - .03);
  const wl = new THREE.PointLight(0xffc58a, id === 'marble' ? .3 : 2, 7, 1.5); wl.position.set(0, floorY + 1.5, END_Z - .7); houseGroup.add(wl);
  // rayos de luz que entran por el ventanal
  const shaftTex = canvasTex(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,225,170,.55)'); g.addColorStop(1, 'rgba(255,225,170,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 256);
    const e = c.createLinearGradient(0, 0, 64, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(.5, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = e; c.fillRect(0, 0, 64, 256); });
  for (const x of [-.55, .15, .7]) {
    const sh = mesh(new THREE.PlaneGeometry(.42, 3.4), new THREE.MeshBasicMaterial({ map:shaftTex, transparent:true, opacity:id === 'marble' ? .008 : .055, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide }), x, floorY + 1.15, END_Z - 1.45, houseGroup, false);
    sh.rotation.x = -1.12; sh.receiveShadow = false; sh.userData.noAO = true;
  }
  decorate(id, floorY, ez);
  // planta
  const px = W / 2 - .24, pz = END_Z - .28;
  mesh(new THREE.CylinderGeometry(.18, .13, .34, 24), std(0xb0603a, .75), px, floorY + .17, pz);
  const leaf = std(0x3d7a52, .6, 0, { side:THREE.DoubleSide });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, m = mesh(new THREE.SphereGeometry(.09, 10, 8), leaf, px + Math.cos(a) * rand(.03, .17), floorY + rand(.42, .9), pz + Math.sin(a) * rand(.03, .17));
    m.scale.set(.6, .12, 1.3); m.rotation.set(rand(-.7, .7), a, rand(-.5, .5));
  }
  // Detalles temáticos de los escenarios especiales.
  const yAt = (z) => -clamp(z, 0, BOTTOM_Z) * STEP_H / STEP_D;
  const sign = (label, color, z=2.2) => {
    const plate = box(1.05,.38,.055,std(color,.45),0,yAt(z)+2.15,z,houseGroup,false);
    const canvas = canvasTex(512,180,(c)=>{ c.fillStyle=color; c.fillRect(0,0,512,180); c.fillStyle='#fff4dc'; c.font='bold 62px system-ui'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(label,256,92); });
    const face=mesh(new THREE.PlaneGeometry(.96,.29),new THREE.MeshBasicMaterial({map:canvas}),0,yAt(z)+2.15,z-.033,houseGroup,false); face.rotation.y=Math.PI;
  };
  if (id === 'springfield') { sign('SPRINGFIELD','#b94d3e',2.5); for(const sd of [-1,1]) { const aw=box(.12,.55,.12,std(0x6d8b55),sd*1.35,1.9,4.1,houseGroup,false); aw.rotation.z=sd*.18; } }
  if (id === 'hogwarts') { sign('HOGWARTS','#473b54',2.5); for(const sd of [-1,1]) { const torch=mesh(new THREE.ConeGeometry(.075,.22,8),std(0xff9b36,.3,0,{emissive:0xff6a16,emissiveIntensity:2.5}),sd*1.25,yAt(5)+1.85,5,houseGroup,false); flames.push(torch); } }
  if (id === 'paris') sign('PARIS · FRANCE','#6c5545',2.5);
  if (id === 'tokyo') sign('東京 · TOKYO','#9e3338',2.5);
  if (id === 'newyork') sign('NEW YORK','#26374f',2.5);
  if (id === 'egypt') sign('EGYPT · GIZA','#8d6636',2.5);
  if (id === 'rio') sign('RIO DE JANEIRO','#247e70',2.5);
  scuffs = [];
  captureRoom();
}

/* polvo en la luz */
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(Array.from({ length:600 }, (_, i) => i % 3 === 0 ? rand(-1.5, 1.5) : i % 3 === 1 ? rand(-4, 1.5) : rand(-1, 11))), 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color:0xffe9c0, size:.01, transparent:true, opacity:.5, depthWrite:false }));
dust.userData.noAO = true; scene.add(dust);

