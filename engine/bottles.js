/* ---------- la botella ---------- */
function profile(id, L, r) {
  const P = (x, y) => new THREE.Vector2(x * r, y * L);
  const base = [P(.001, -.45), P(.55, -.47), P(.9, -.48), P(1, -.44)];
  const mouth = [P(.36, .46), P(.44, .47), P(.44, .5), P(.001, .5)];
  if (id === 'kids') return [...base, P(1, -.28), P(.9, -.23), P(1, -.18), P(1, -.06), P(.9, -.01), P(1, .04), P(1, .19), P(.86, .27), P(.55, .33), P(.5, .4), ...mouth];
  if (id === 'thermos') return [...base, P(1, .24), P(.96, .27), P(.72, .34), P(.62, .36), P(.62, .46), P(.55, .5), P(.001, .5)];
  if (id === 'champagne') return [...base, P(1, .02), P(.95, .09), P(.72, .19), P(.45, .29), P(.35, .39), ...mouth];
  if (id === 'beer') return [...base, P(1, .06), P(.93, .13), P(.55, .22), P(.38, .3), P(.34, .45), ...mouth];
  if (id === 'thin') return [...base, P(1, .08), P(.94, .15), P(.62, .23), P(.34, .28), P(.30, .43), ...mouth];
  if (id === 'perfume') return [P(.001, -.45), P(.8, -.48), P(1, -.4), P(1, .12), P(.88, .22), P(.45, .27), P(.32, .3), P(.32, .39), ...mouth];
  return [...base, P(1, .09), P(.96, .15), P(.75, .21), P(.44, .26), P(.34, .32), P(.33, .44), ...mouth];
}
const bottle = new THREE.Group(); scene.add(bottle);
let liquid = null, glassMat = null, cracks = [], profPts = [];
const liqPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
let previewC = null;
const contentOf = (id) => previewC || (mode === 'daily' && dailyContent) || (mode === 'level' || mode === 'extreme' ? DEFAULT_CONTENT[id] : save.content[id]) || DEFAULT_CONTENT[id];
let sandTex = null;
function makeBottle(group, id, contentId, plane) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  group.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    if(o.geometry) geometries.add(o.geometry);
    if(o.material) [].concat(o.material).forEach(m=>materials.add(m));
  });
  materials.forEach(m=>{
    for(const v of Object.values(m)) if(v?.isTexture && !v.isRenderTargetTexture && v !== dew && v !== sandTex && v !== scene.environment) textures.add(v);
    m.dispose();
  });
  geometries.forEach(g=>g.dispose()); textures.forEach(t=>t.dispose());
  group.clear();
  const out = { liquid:null };
  const b = BOTTLES[id], g = GLASS[id], cont = CONTENTS[contentId], skin = SKINS.find((s) => s.id === save.skin) || SKINS[0];
  const pivot = new THREE.Group(); pivot.rotation.z = Math.PI / 2; group.add(pivot);
  const pts = out.profPts = profile(id, b.len, b.r);
  const glass = out.glassMat = g.metal
    ? new THREE.MeshPhysicalMaterial({ color:g.tint, metalness:1, roughness:.23, clearcoat:.8, envMapIntensity:1.6 })
    : new THREE.MeshPhysicalMaterial({ color:0xffffff, roughness:id === 'kids' ? .07 : .03, metalness:0, transmission:1, thickness:.08, ior:1.5, attenuationColor:new THREE.Color(g.tint), attenuationDistance:g.dist * .16, clearcoat:.42, clearcoatRoughness:.055, envMapIntensity:.72, specularIntensity:.85 });
  // Refractive glass renders the entire scene a second time. Keep the
  // liquid and highlights but skip that extra pass on CPU-rendered frames.
  if(softwareGL && group===bottle && !g.metal){
    glass.transmission=0;
    glass.transparent=true;
    glass.depthWrite=false;
    glass.color.set(g.tint);
    glass.opacity=.24;
  }
  mesh(new THREE.LatheGeometry(pts, LOW_POWER ? 28 : 56), glass, 0, 0, 0, pivot);
  if (!g.metal && cont.color !== null) {
    const inner = [new THREE.Vector2(.001,-b.len*.44),new THREE.Vector2(b.r*.875,-b.len*.44),
      ...pts.filter(p=>p.y> -b.len*.43&&p.y<b.len*.46).map(p=>new THREE.Vector2(p.x*.92,p.y)),
      new THREE.Vector2(.001,b.len*.45)];
    if(contentId==='sand'){
      if(!sandTex)sandTex=canvasTex(256,256,c=>{
        c.fillStyle='#d9bd84';c.fillRect(0,0,256,256);
        for(let i=0;i<7000;i++){
          c.fillStyle=['#a8854c','#f0ddb0','#8a6a3a'][i%3];
          c.fillRect(Math.random()*256,Math.random()*256,2,2);
        }
      });
      const grains=std(0xffffff,1,0,{map:sandTex.clone(),clippingPlanes:[plane],side:THREE.DoubleSide});
      mesh(new THREE.LatheGeometry(inner,LOW_POWER?20:40),grains,0,0,0,pivot);
      out.liquid={update(){}};
    }else out.liquid=createFluid(THREE,pivot,inner,b.r,plane,contentId,LOW_POWER);
  }
  const [bg0, fg0, title, sub] = skin.id === 'expreso' ? [...skin.label, 'NEÓN', 'TOKIO · 05'] : g.label, [bg, fg] = skin.label || [bg0, fg0];
  const lab = canvasTex(1024, 384, (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 7; c.strokeRect(20, 20, w - 40, h - 40); c.lineWidth = 2; c.strokeRect(36, 36, w - 72, h - 72);
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const x of [w * .25, w * .75]) { c.font = '800 92px Fraunces, Georgia, serif'; c.fillText(title, x, h * .43,w*.43); c.font = '700 30px Nunito, sans-serif'; c.fillText(sub, x, h * .7,w*.43); }
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(90,60,30,${Math.random() * .09})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  });
  const labLen = b.len * (id === 'perfume' ? .23 : .25);
  // Wrap the printed label around the actual silhouette instead of a floating cylinder.
  const low=-b.len*.16-labLen/2, high=low+labLen;
  function radiusAt(y){
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      if(y>=Math.min(a.y,b.y)&&y<=Math.max(a.y,b.y)&&Math.abs(b.y-a.y)>1e-7)
        return Math.max(.001,lerp(a.x,b.x,(y-a.y)/(b.y-a.y)));
    }
    return b.r;
  }
  const labelProfile=Array.from({length:17},(_,i)=>{
    const y=lerp(low,high,i/16);return new THREE.Vector2(radiusAt(y)+.0015,y);
  });
  mesh(new THREE.LatheGeometry(labelProfile,LOW_POWER?28:56),std(0xffffff,.48,0,{map:lab}),0,0,0,pivot);
  const cap = std(skin.cap ?? g.cap, .32, id === 'kids' ? 0 : .75);
  const cr = b.r * (id === 'thermos' ? .66 : .47), ch = b.len * (id === 'perfume' ? .15 : .08);
  mesh(new THREE.CylinderGeometry(cr * .94, cr, ch, 32), cap, 0, b.len * .5 + ch * .3, 0, pivot);
  const trim = std(skin.cap ?? g.cap,.22,.5);
  mesh(new THREE.CylinderGeometry(cr*.99,cr*.99,ch*.105,32),trim,0,b.len*.5-ch*.31,0,pivot);
  if(!g.metal){
    const heel=new THREE.TorusGeometry(b.r*.966,b.r*.032,6,LOW_POWER?24:48);
    mesh(heel,glass,0,-b.len*(id==='perfume'?.397:.433),0,pivot).rotation.x=Math.PI/2;
  }
  // Molded cap ridges in one draw call, with a fine tamper ring.
  if(!LOW_POWER){
    const ribs=new THREE.InstancedMesh(new THREE.BoxGeometry(cr*.055,ch*.72,cr*.055),cap,32);
    const m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3(1,1,1);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;p.set(Math.sin(a)*cr*.98,b.len*.5+ch*.3,Math.cos(a)*cr*.98);
      q.setFromAxisAngle(new THREE.Vector3(0,1,0),a);m.compose(p,q,sc);ribs.setMatrixAt(i,m);
    }
    ribs.instanceMatrix.needsUpdate=true;pivot.add(ribs);
  }
  if (id === 'champagne') mesh(new THREE.CylinderGeometry(b.r * .39, b.r * .45, b.len * .14, 32, 1, true), cap, 0, b.len * .42, 0, pivot);
  if (id === 'thermos') for (const y of [-.4, .2]) mesh(new THREE.TorusGeometry(b.r * 1.005, .006, 8, 48), std(0x222428, .5), 0, y * b.len, 0, pivot).rotation.x = Math.PI / 2;
  return out;
}
let dew = null;
function dewTex() {
  if (dew) return dew;
  dew = canvasTex(512, 512, (c) => {
    c.fillStyle = 'rgb(128,128,255)'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 700; i++) { const x = rand(0, 512), y = rand(0, 512), r = Math.pow(Math.random(), 3) * 7 + 1.5;
      const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, 'rgb(60,190,220)'); g.addColorStop(.5, 'rgb(128,128,255)'); g.addColorStop(1, 'rgb(195,65,220)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  });
  dew.colorSpace = THREE.NoColorSpace; dew.wrapS = dew.wrapT = THREE.RepeatWrapping; dew.repeat.set(3, 1);
  return dew;
}
function buildBottle(id) {
  const o = makeBottle(bottle, id, contentOf(id), liqPlane);
  if (roomRT) {
    bottle.traverse((m) => { if (m.isMesh && (m.material.metalness > .5 || m.material.transmission > 0)) { m.material.envMap = roomRT.texture; m.material.envMapIntensity = m.material.transmission > 0 ? 1 : 1.5; } });
    coinMat.envMap = roomRT.texture; coinMat.envMapIntensity = 1.6; coinMat.needsUpdate = true;
  }
  // gotitas de condensación en las bebidas frías con gas
  if (CONTENTS[contentOf(id)].phys === 'fizz' && !GLASS[id].metal) { o.glassMat.normalMap = dewTex(); o.glassMat.normalScale.set(.5, .5); o.glassMat.roughness = .07; }
  liquid = o.liquid; glassMat = o.glassMat; profPts = o.profPts; cracks = [];
}
function addCrack() {
  if (GLASS[cur.bottle].metal || cracks.length >= (LOW_POWER ? 5 : 9)) return;
  const b = BOTTLES[cur.bottle];
  const damage = clamp((100-integrity)/100,0,1);
  const x0 = rand(-.12,.25)*b.len, a0=rand(0,Math.PI*2), pts=[];
  const branches=3+Math.floor(damage*4), segments=4+Math.floor(damage*4);
  // Sample the actual bottle profile so fractures follow the shoulder and body.
  function radiusAt(x) {
    const y=-x;
    for(let i=1;i<profPts.length;i++){
      const p=profPts[i-1],q=profPts[i];
      if(y>=Math.min(p.y,q.y)&&y<=Math.max(p.y,q.y)&&Math.abs(q.y-p.y)>.00001)
        return Math.max(.001,lerp(p.x,q.x,(y-p.y)/(q.y-p.y)))*1.018;
    }
    return b.r*1.018;
  }
  const point=(x,a)=>{const r=radiusAt(x);return new THREE.Vector3(x,Math.cos(a)*r,Math.sin(a)*r);};
  for(let br=0;br<branches;br++){
    let x=x0,a=a0;const dir=br*Math.PI*2/branches+rand(-.2,.2);
    for(let i=0;i<segments;i++){
      pts.push(point(x,a));
      x=clamp(x+Math.cos(dir)*(.012+damage*.014)+rand(-.004,.004),-b.len*.28,b.len*.40);
      a+=Math.sin(dir)*(.09+damage*.10)+rand(-.025,.025);
      pts.push(point(x,a));
    }
  }
  const l=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xe9f4ff,transparent:true,opacity:.48+damage*.4,depthWrite:false}));
  bottle.add(l);cracks.push(l);
}

/* ---------- restos: astillas de la botella real, gotas y charco ---------- */
let debris = [], drops = [], puddles = [], glints = [], glintTex = null, webs = [], shardDust = [];
const fx = new THREE.Group(); scene.add(fx);
function clearFx() { const gs=new Set(),ms=new Set(); fx.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)[].concat(o.material).forEach(m=>ms.add(m));});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());fx.clear();debris=[];drops=[];puddles=[];glints=[];webs=[];shardDust=[]; }
function shatter() {
  const g = GLASS[cur.bottle];
  // vidrio roto: translúcido y sin transmisión, para que no encandile con el bloom
  if (g.metal) { $('sint').textContent = '0%'; spill(1); return; }
  // cada rotura es distinta: el azar cambia la forma de las astillas, el golpe, la red de grietas, el polvo, el líquido y el tono
  const roll = {
    jit: rand(.12, .34), fling: rand(.7, 1.35), drift: new THREE.Vector3(rand(-.7, .7), 0, rand(-.7, .7)),
    rays: LOW_POWER ? 6 : Math.floor(rand(7, 13)), reach: rand(.6, 1.3), impact: rand(.3, .7),
    dust: rand(.5, 1.4), spill: rand(1.1, 2.6), pitch: rand(.82, 1.22), tint: rand(-.08, .08)
  };
  lastBreakPitch = roll.pitch;
  const mat = new THREE.MeshStandardMaterial({ color:new THREE.Color(g.tint).multiplyScalar(.95).offsetHSL(0, 0, roll.tint), roughness:.06, metalness:.05, transparent:true, opacity:.72, envMapIntensity:1.3 });
  mat.side = THREE.DoubleSide; $('sint').textContent = '0%';
  const toLocal = (p, a) => new THREE.Vector3(-p.y, p.x * Math.cos(a), p.x * Math.sin(a));
  const pts = [];
  for (let i = 0; i < profPts.length - 1; i++) { const a = profPts[i], c = profPts[i + 1], n = Math.max(1, Math.ceil(a.distanceTo(c) / (LOW_POWER ? .18 : .1))); for (let k = 0; k < n; k++) pts.push(a.clone().lerp(c, k / n)); }
  pts.push(profPts[profPts.length - 1]);
  const SEG = LOW_POWER ? 7 : 13, jit = pts.map(() => Array.from({ length:SEG }, () => rand(-roll.jit, roll.jit)));
  const bq = bottle.quaternion;
  for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < SEG; s++) {
    const step = Math.PI * 2 / SEG, ang = (row, k) => k * step + jit[row][k % SEG];
    const v = [toLocal(pts[i], ang(i, s)), toLocal(pts[i], ang(i, s + 1)), toLocal(pts[i + 1], ang(i + 1, s + 1)), toLocal(pts[i + 1], ang(i + 1, s))];
    for (const tri of [[0, 1, 2], [0, 2, 3]]) {
      const t = tri.map((k) => v[k]);
      const c = t[0].clone().add(t[1]).add(t[2]).divideScalar(3);
      if (new THREE.Triangle(...t).getArea() < .0004) continue;
      const geo = new THREE.BufferGeometry().setFromPoints(t.map((p) => p.clone().sub(c))); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat); m.position.copy(c).applyQuaternion(bq).add(bottle.position); m.quaternion.copy(bq); m.castShadow = FULL_EFFECTS; fx.add(m);
      const out = new THREE.Vector3(0, c.y, c.z).applyQuaternion(bq).normalize();
      // cada astilla sale despedida desde el punto de impacto, con giro propio
      debris.push({ m, v:new THREE.Vector3(S.v[0] * .5 + roll.drift.x + out.x * rand(.4, 1.5) * roll.fling, Math.abs(S.v[1]) * .2 + out.y * .45 + rand(.08, .7), S.v[2] * .55 + roll.drift.z + out.z * rand(.4, 1.5) * roll.fling), w:new THREE.Vector3(rand(-9, 9), rand(-9, 9), rand(-9, 9)) });
    }
  }
  // destellos: la luz de la sala enciende las astillas un instante al salir volando
  if (!glintTex) {
    // brillo redondo y suave (no un cuadrado): se ve como reflejo de vidrio
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); glintTex = new THREE.CanvasTexture(cv);
  }
  const glintMat = new THREE.MeshBasicMaterial({ color:0xffffff, map:glintTex, transparent:true, opacity:.9, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide });
  const glintGeo = new THREE.PlaneGeometry(.04, .04);
  for (let i = 0; i < (LOW_POWER ? 8 : 20); i++) {
    const m = new THREE.Mesh(glintGeo, glintMat);
    m.position.copy(bottle.position).add(new THREE.Vector3(rand(-.18, .18), rand(-.05, .22), rand(-.18, .18)));
    m.userData.t = 0; m.userData.ph = rand(0, 6); m.visible = false; fx.add(m); glints.push(m);
  }
  chipBudget = LOW_POWER ? 20 : 60;
  // grietas que crecen desde el punto de impacto y se extienden sobre el vidrio, en todas direcciones
  {
    const bq2 = bottle.quaternion, rays = roll.rays, S2 = 7, bl = BOTTLES[cur.bottle];
    const k0 = Math.floor(profPts.length * roll.impact), P0 = profPts[k0] || profPts[0];
    const u0 = clamp(-P0.y, -bl.len * .4, bl.len * .4), th0 = rand(0, Math.PI * 2), R0 = Math.max(.02, P0.x) * 1.012;
    const phis = Array.from({ length:rays }, (_, r) => r * Math.PI * 2 / rays + rand(-.22, .22));
    const reach = Array.from({ length:rays }, () => rand(.7, 1.25) * roll.reach);
    const pos = new Float32Array(rays * S2 * 6), w = new THREE.Vector3();
    const at = (r, d) => {
      const f = reach[r] * d, ph = phis[r];
      const u = clamp(u0 + Math.cos(ph) * f, -bl.len * .48, bl.len * .48), th = th0 + Math.sin(ph) * f / R0;
      return new THREE.Vector3(u, R0 * Math.cos(th), R0 * Math.sin(th));
    };
    for (let s = 0; s < S2; s++) for (let r = 0; r < rays; r++) {
      const idx = (s * rays + r) * 6;
      const a = at(r, s * .03), c = at(r, (s + 1) * .03);
      [a, c].forEach((v, j) => { w.copy(v).applyQuaternion(bq2).add(bottle.position); pos[idx + j * 3] = w.x; pos[idx + j * 3 + 1] = w.y; pos[idx + j * 3 + 2] = w.z; });
    }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); wg.setDrawRange(0, 0);
    const web = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color:0xeef8ff, transparent:true, opacity:.95, depthWrite:false }));
    fx.add(web); webs.push({ o:web, t:0, n:rays * S2 });
  }
  // polvo de vidrio: partículas diminutas que salen disparadas y se apagan
  {
    const dm = new THREE.MeshBasicMaterial({ color:new THREE.Color(g.tint).lerp(new THREE.Color(0xffffff), .5), map:glintTex || null, transparent:true, opacity:.85, depthWrite:false, blending:THREE.AdditiveBlending });
    const dg = new THREE.PlaneGeometry(.012, .012);
    for (let i = 0; i < Math.round((LOW_POWER ? 20 : 70) * roll.dust); i++) {
      const m = new THREE.Mesh(dg, dm);
      m.position.copy(bottle.position).add(new THREE.Vector3(rand(-.08, .08), rand(-.08, .12), rand(-.08, .08)));
      m.visible = true; fx.add(m);
      shardDust.push({ m, t:0, life:rand(.4, .85), v:new THREE.Vector3(S.v[0] * .3 + rand(-1.8, 1.8), rand(.3, 2.4), S.v[2] * .3 + rand(-1.8, 1.8)) });
    }
  }
  spill(roll.spill);
  bottle.visible = false;
}
function spill(k) {
  const id = contentOf(cur.bottle), c = CONTENTS[id];
  if (c.color === null) return;
  const sand = id === 'sand', thick = id === 'honey';
  const dm = std(c.color, sand ? 1 : .1, 0, { emissive:c.color, emissiveIntensity:sand ? .03 : .15 }), dg = new THREE.SphereGeometry(sand ? .009 : thick ? .026 : .011, 8, 6);
  const n = Math.max(1,Math.round((sand ? 260 : thick ? 30 : 90) * k * (LOW_POWER ? .4 : 1))), v = thick ? .35 : sand ? .6 : 1;
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(dg, dm); m.position.copy(bottle.position); fx.add(m); drops.push({ m, v:new THREE.Vector3(S.v[0] * .4 + rand(-1.5, 1.5) * v, rand(.1, 1.1) * v, S.v[2] * .4 + rand(-1.5, 1.8) * v) }); }
  if (c.phys === 'fizz') { const fm = std(0xfff8e8, .9), fg = new THREE.SphereGeometry(.022, 6, 5); for (let i = 0; i < (LOW_POWER ? 24 : 60); i++) { const m = new THREE.Mesh(fg, fm); m.position.copy(bottle.position); fx.add(m); drops.push({ m, v:new THREE.Vector3(rand(-1, 1), rand(1.5, 4), rand(-.8, 1.5)) }); } }
  if (!sand) addPuddle(bottle.position.x, bottle.position.z, c.color, .3 * k * (thick ? .7 : 1));
}
function addPuddle(x, z, color, size) {
  // borde irregular y orgánico, como un líquido que se extiende sobre el piso (no un disco perfecto)
  const geo = new THREE.CircleGeometry(size, 56), p = geo.attributes.position, f1 = rand(0, 6.3), f2 = rand(0, 6.3), f3 = rand(0, 6.3);
  for (let i = 1; i < p.count; i++) {
    const th = Math.atan2(p.getY(i), p.getX(i)), rr = Math.hypot(p.getX(i), p.getY(i));
    const k = 1 + .2 * Math.sin(3 * th + f1) + .09 * Math.sin(5 * th + f2) + .05 * Math.sin(9 * th + f3) + rand(-.03, .03);
    p.setXY(i, Math.cos(th) * rr * k * 1.3, Math.sin(th) * rr * k * .8);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color, roughness:.02, clearcoat:1, transparent:true, opacity:.82, depthWrite:false }));
  // recortado al escalón donde cayó
  const k = Math.floor(z / STEP_D), z0 = z < 0 ? -LAND_D : k * STEP_D, z1 = z < 0 ? 0 : k >= NUM_STEPS - 1 ? END_Z : (k + 1) * STEP_D;
  m.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -z0), new THREE.Plane(new THREE.Vector3(0, 0, -1), z1)];
  m.rotation.x = -Math.PI / 2; m.position.set(x, surfaceY(z) + .006, clamp(z, z0 + .08, z1 - .08)); m.scale.set(.2, .2, 1); m.userData.noAO = true; fx.add(m); puddles.push(m);
}
let shardSoundCooldown = 0, chipBudget = 0, chipGeo = null, lastBreakPitch = 1;
// Un trozo que pega fuerte contra el piso se astilla en pedazos más chicos, como en la vida real.
function spawnChips(p, src) {
  if (!chipGeo) chipGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.018, .004, .006), new THREE.Vector3(.004, .012, -.01)]);
  chipGeo.computeVertexNormals(); // sin normales el astilla que se apoya rompe al quedar en reposo
  for (let k = 0; k < 2 && chipBudget > 0; k++, chipBudget--) {
    const m = new THREE.Mesh(chipGeo, src.material);
    m.position.copy(p).add(new THREE.Vector3(rand(-.02, .02), .012, rand(-.02, .02))); fx.add(m);
    debris.push({ m, chipped:true, v:new THREE.Vector3(src.v.x * .3 + rand(-.9, .9), rand(.5, 1.6), src.v.z * .3 + rand(-.9, .9)), w:new THREE.Vector3(rand(-18, 18), rand(-18, 18), rand(-18, 18)) });
  }
}
function updateFx(dt) {
  shardSoundCooldown = Math.max(0, shardSoundCooldown - dt);
  for (const g of glints) {
    const u = g.userData; u.t += dt;
    if (u.t > 1.1) { g.visible = false; continue; }
    // parpadeo irregular que se apaga: el vidrio refleja la luz al girar
    const k = Math.max(0, Math.sin((u.t + u.ph) * 22)) * (1 - u.t / 1.1);
    g.visible = k > .02; g.scale.setScalar(k * 1.1 + .001);
    g.quaternion.copy(camera.quaternion);
  }
  for (const w of webs) {
    w.t += dt;
    // en vidrio real la grieta viaja a unos 1.500 m/s: aparece casi al instante y después se desvanece
    w.o.geometry.setDrawRange(0, Math.floor(Math.min(1, w.t / .05) * w.n) * 2);
    if (w.t > .6) w.o.material.opacity = Math.max(0, .95 * (1 - (w.t - .6) / .6));
    if (w.t > 1.2) w.o.visible = false;
  }
  for (let i = shardDust.length - 1; i >= 0; i--) {
    const d = shardDust[i]; d.t += dt;
    if (d.t > d.life) { d.m.visible = false; shardDust.splice(i, 1); continue; }
    d.v.y -= GRAV * .5 * dt; d.m.position.addScaledVector(d.v, dt); d.v.multiplyScalar(Math.max(0, 1 - 2.5 * dt));
    d.m.scale.setScalar(1 - d.t / d.life); d.m.quaternion.copy(camera.quaternion);
  }
  for (const list of [debris, drops]) for (const d of list) {
    if (d.rest) continue;
    const p = d.m.position, py = p.y;
    d.v.y -= GRAV * dt; p.addScaledVector(d.v, dt);
    const fy = surfaceY(p.z) + .008;
    if (p.y < fy) {
      if (py < fy - .12) { p.z -= d.v.z * dt; d.v.z *= -.3; }
      else {
        p.y = fy;
        if (list === drops) { d.rest = true; d.m.scale.set(1.6, .25, 1.6); continue; }
        if (list === debris && !d.chipped && d.v.y < -2 && chipBudget > 0 && Math.random() < .5) { d.chipped = true; spawnChips(p, d); }
        if (d.v.y < -1.0 && shardSoundCooldown === 0 && audio.on && audio.ctx?.state === 'running' && Math.random() < .35) {
          audio.tone(rand(3000,9000),audio.ctx.currentTime,.07,.035 * Math.min(1, -d.v.y / 3));
          shardSoundCooldown = .05;
        }
        d.v.y *= -.12; d.v.x *= .45; d.v.z *= .45; d.w.multiplyScalar(.6);
        if (d.v.lengthSq() < .08) { d.rest = true; d.m.rotation.set(-Math.PI / 2, 0, d.m.rotation.z); d.m.updateMatrix(); const n = d.m.geometry.attributes.normal; d.m.quaternion.setFromUnitVectors(new THREE.Vector3(n.getX(0), n.getY(0), n.getZ(0)), new THREE.Vector3(0, 1, 0)); }
      }
    }
    if (Math.abs(p.x) > STAIR_W / 2 - .02) { p.x = Math.sign(p.x) * (STAIR_W / 2 - .02); d.v.x *= -.4; }
    if (list === debris && !d.rest) { d.m.rotation.x += d.w.x * dt; d.m.rotation.y += d.w.y * dt; d.m.rotation.z += d.w.z * dt; }
  }
  for (const m of puddles) { if (m.scale.x >= 1.499) continue; const s = lerp(m.scale.x, 1.5, 1 - Math.pow(.2, dt)); m.scale.set(s, s, 1); }
}
