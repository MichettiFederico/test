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
let breakLabel=null, liquid = null, glassMat = null, cracks = [], profPts = [];
const liqPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
let previewC = null;
const contentOf = (id) => previewC || (mode === 'daily' && dailyContent) || (mode === 'level' || mode === 'extreme' || mode === 'duel' ? DEFAULT_CONTENT[id] : save.content[id]) || DEFAULT_CONTENT[id];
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
  const glass = out.glassMat = g.opaque ? new THREE.MeshPhysicalMaterial({color:g.tint,roughness:.25,clearcoat:.75}) : g.metal
    ? new THREE.MeshPhysicalMaterial({ color:g.tint, metalness:1, roughness:.23, clearcoat:.8, envMapIntensity:1.6 })
    : new THREE.MeshPhysicalMaterial({ color:0xffffff, roughness:id === 'kids' ? .07 : .03, metalness:0, transmission:1, thickness:.08, ior:1.5, attenuationColor:new THREE.Color(g.tint), attenuationDistance:g.dist * .16, clearcoat:.42, clearcoatRoughness:.055, envMapIntensity:.72, specularIntensity:.85 });
  // Refractive glass renders the entire scene a second time. Keep the
  // liquid and highlights but skip that extra pass on CPU-rendered frames.
  if(softwareGL && group===bottle && !g.metal && !g.opaque){
    glass.transmission=0;
    glass.transparent=true;
    glass.depthWrite=false;
    glass.color.set(g.tint);
    glass.opacity=.24;
  }
  const design=bottleStyle();
  if(design){
    glass.color.set(design.tint);
    if(design.finish==='steel'){glass.transmission=0;glass.metalness=.76;glass.opacity=1}
    if(design.finish==='frost')glass.roughness=.78;
  }
  mesh(new THREE.LatheGeometry(pts,id==='square'?4:LOW_POWER ? 28 : 56), glass, 0, 0, 0, pivot);
  if (!g.opaque && !g.metal && cont.color !== null) {
    const inner = [new THREE.Vector2(.001,-b.len*.44),new THREE.Vector2(b.r*(id==='square'?.65:.875),-b.len*.44),
      ...pts.filter(p=>p.y> -b.len*.43&&p.y<b.len*.46).map(p=>new THREE.Vector2(p.x*(id==='square'?.68:.92),p.y)),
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
    c.fillStyle = design?.ink||bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 7; c.strokeRect(20, 20, w - 40, h - 40); c.lineWidth = 2; c.strokeRect(36, 36, w - 72, h - 72);
    c.fillStyle = design?'#fffde7':fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const x of [w * .25, w * .75]) { c.font = '800 92px Fraunces, Georgia, serif'; c.fillText(design?.name||title, x, h * .43,w*.43); c.font = '700 30px Nunito, sans-serif'; c.fillText(design?.sticker||sub, x, h * .7,w*.43); }
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(90,60,30,${Math.random() * .09})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  });
  const labLen = b.len * (id === 'perfume' ? .23 : .25);
  if(group===bottle){
    lab.wrapS=THREE.RepeatWrapping;
    breakLabel={map:lab,width:labLen,x:b.len*.16,reverse:true};
  }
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
  mesh(new THREE.LatheGeometry(labelProfile,id==='square'?4:LOW_POWER?28:56),std(0xffffff,.48,0,{map:lab}),0,0,0,pivot);
  const cap = std(design?.cap ?? skin.cap ?? g.cap, .32, id === 'kids' ? 0 : .75);
  const cr = b.r * (id === 'thermos' ? .66 : .47), ch = b.len * (id === 'perfume' ? .15 : .08);
  mesh(new THREE.CylinderGeometry(cr * .94, cr, ch, 32), cap, 0, b.len * .5 + ch * .3, 0, pivot);
  const trim = std(design?.cap ?? skin.cap ?? g.cap,.22,.5);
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
    c.strokeStyle='rgba(92,146,235,.52)';c.lineWidth=.55;
    for(let i=0;i<83;i++){const x=rand(0,512),y=rand(0,512);c.beginPath();c.moveTo(x,y);c.lineTo(x+rand(2,24),y+rand(-3,3));c.stroke()}
    for (let i = 0; i < 700; i++) { const x = rand(0, 512), y = rand(0, 512), r = Math.pow(Math.random(), 3) * 7 + 1.5;
      const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, 'rgb(60,190,220)'); g.addColorStop(.5, 'rgb(128,128,255)'); g.addColorStop(1, 'rgb(195,65,220)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  });
  dew.colorSpace = THREE.NoColorSpace; dew.wrapS = dew.wrapT = THREE.RepeatWrapping; dew.repeat.set(3, 1);
  return dew;
}
function buildBottle(id) {
  bottle.userData.cut=null;
  const o = makeBottle(bottle, id, contentOf(id), liqPlane);
  if (roomRT) {
    bottle.traverse((m) => { if (m.isMesh && (m.material.metalness > .5 || m.material.transmission > 0)) { m.material.envMap = roomRT.texture; m.material.envMapIntensity = m.material.transmission > 0 ? 1 : 1.5; } });
    coinMat.envMap = roomRT.texture; coinMat.envMapIntensity = 1.6; coinMat.needsUpdate = true;
  }
  // gotitas de condensación en las bebidas frías con gas
  if (!GLASS[id].opaque && !GLASS[id].metal) { o.glassMat.normalMap = dewTex(); o.glassMat.normalScale.set(.22, .22); if(!bottleStyle())o.glassMat.roughness = .07; }
  liquid = o.liquid; glassMat = o.glassMat; profPts = o.profPts; cracks = [];
}
function addCrack() {
  if (GLASS[cur.bottle].metal || cracks.length >= (LOW_POWER ? 5 : 9)) return;
  const b = BOTTLES[cur.bottle];
  const damage = clamp((100-integrity)/100,0,1);
  const contact=S.hitOffset&&new THREE.Vector3(...S.hitOffset).applyQuaternion(bottle.quaternion.clone().invert());
  const x0=contact?clamp(contact.x,-.43*b.len,.45*b.len):rand(-.12,.25)*b.len;
  const a0=contact?Math.atan2(contact.z,contact.y):rand(0,Math.PI*2), pts=[];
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
  if(x0>b.len*.32){
    for(let j=0;j<32;j++)pts.push(point(b.len*.425,j*Math.PI/16),point(b.len*.425,(j+1)*Math.PI/16));
  }else if(x0< -b.len*.29&&integrity<=65)chipNeck(b);
  else for(let j=0;j<15;j++){
    const u=j/15,v=(j+1)/15;
    pts.push(point(b.len*(u*.52-.28),a0+.08*Math.sin(j*4)),point(b.len*(v*.52-.28),a0+.08*Math.sin((j+1)*4)));
  }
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
let debris=[],fracture=null,lastBreakPitch=1;
const fx=new THREE.Group();scene.add(fx);
function clearFx(){
  fracture?.dispose();fracture=null;
  const gs=new Set(),ms=new Set();
  fx.traverse(o=>{
    if(o.geometry)gs.add(o.geometry);
    if(o.material)[].concat(o.material).forEach(m=>ms.add(m));
  });
  gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());fx.clear();debris=[];
}
function breakReduced(){
  return window.PulsoCinema?.settings?.().effects===false||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('pulso-reduce-motion');
}
function shatter(fall=null){
  const id=cur.bottle,b=BOTTLES[id],g=GLASS[id],content=contentOf(id),drink=CONTENTS[content];
  const V=THREE.Vector3,edges=openEdges(cur.house);
  const height=b.len*(id==='perfume'?.15:.08);
  const hard=id==='brick',energy=fall?1.42:S.breakEnergy||1;
  const tex=HOUSES[cur.house].tex;
  const surface=fall?1:tex==='carpet'?.39:tex==='tatami'?.68:tex==='oak'?.92:1.1;
  S.fractureSeed??=Math.floor(Math.random()*4294967296);
  const rng=fractureRandom(S.fractureSeed);
  lastBreakPitch=(.94+.12*rng())*clamp(.15/b.r,.75,1.22)*(hard?.8:1);
  const ground=(x,z)=>{
    if(fall)return fall.floorY;
    if(z>END_Z||Math.abs(x)>STAIR_W/2||HZ&&!hzSolid(S,x,z,false))return -Infinity;
    return surfaceY(z);
  };
  function wall(p,v){
    if(fall)return;
    const side=STAIR_W/2-.014;
    if(Math.abs(p.x)>side&&!(HZ?.open&&p.z>0&&p.z<BOTTOM_Z)&&!(p.x<0?edges.left:edges.right)){
      p.x=Math.sign(p.x)*side;v.x*=-.34;
    }
    if(p.z>END_Z-.02&&!edges.end&&!HZ?.open){p.z=END_Z-.02;v.z*=-.3}
  }
  fracture?.dispose();
  fracture=createBreak(THREE,{
    root:fx,surface,rng,origin:bottle.position.clone(),q:bottle.quaternion.clone(),
    offset:new V(...(!fall&&S.hitOffset||[0,-b.r,0])),
    normal:new V(...(!fall&&S.hitNormal||[0,1,0])),
    velocity:fall?new V(fall.v[0],1.1,fall.v[2]):new V(...S.v),spin:new V(...(fall?fall.w:S.w)),
    profile:profPts.map(p=>[p.x,-p.y]).reverse(),radius:b.r,tint:g.tint,
    cap:{x:-b.len*.5-height*.3,h:height,r:b.r*(id==='thermos'?.66:.47),
      color:SKINS.find(s=>s.id===save.skin)?.cap??g.cap},
    label:breakLabel,env:roomRT?.texture,liquid:drink.color,energy,metal:!!g.metal,
    thick:content==='honey',fizz:drink.phys==='fizz',sand:content==='sand',
    thickness:hard?.014:id==='thin'?.0035:.0065,low:LOW_POWER,gravity:GRAV,ground,wall,
    sound(d,hit){
      if(!audio.on||audio.ctx?.state!=='running'||replayT>=0)return;
      const pan=clamp(d.p.x/1.6,-.85,.85),f=d.mesh?925:clamp(590/d.size,1500,8600)*lastBreakPitch;
      audio.tone(f,audio.ctx.currentTime,.08+d.size*.28,Math.min(.042,hit*.012)*surface,'sine',pan,false,true);
    }
  });
  // A steel vessel keeps its shell. Only its lid and contents come loose.
  if(g.metal){
    bottle.traverse(o=>{if(o.geometry?.type==='CylinderGeometry'||o.isInstancedMesh)o.visible=false});
  }else bottle.visible=false;
  $('sint').textContent='0%';
}
function breakImpact(){
  shatter();audio.shatter(cur.bottle);save.breaks++;
  $('danger').style.opacity=0;
  const reduced=breakReduced();
  shake=reduced?0:.042;slowT=reduced?0:.48;timeScale=reduced?1:.36;
  if(!reduced&&window.PulsoCinema?.settings?.().haptics!==false)navigator.vibrate?.([18,25,8]);
}
function updateFx(dt){
  fracture?.update(dt);
  // Fragments of popped balloons remain independent of the bottle.
  for(const d of debris){
    if(d.rest)continue;
    const p=d.m.position;
    d.v.y-=GRAV*dt;p.addScaledVector(d.v,dt);
    d.m.rotation.x+=d.w.x*dt;d.m.rotation.y+=d.w.y*dt;d.m.rotation.z+=d.w.z*dt;
    if(p.y<surfaceY(p.z)+.008){p.y=surfaceY(p.z)+.008;d.rest=true}
  }
}
