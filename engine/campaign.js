// The solver stores lateral offset and distance along the track. Convert only
// for display so previews, replay samples and contact tests use the same units.
function trackPoint(p,turn){
  const s=clamp(p.z,0,BOTTOM_Z), yaw=turn*s/BOTTOM_Z, r=BOTTOM_Z/turn;
  const x=p.x,z=p.z-s;
  p.x=r*(1-Math.cos(yaw))+x*Math.cos(yaw)+z*Math.sin(yaw);
  p.z=(r-x)*Math.sin(yaw)+z*Math.cos(yaw);
  return yaw;
}
const vertical=new THREE.Vector3(0,1,0);
function alignTrack(turn){
  const restore=[];
  const bend=o=>{
    const p=o.position.clone(),q=o.quaternion.clone();
    o.rotateOnWorldAxis(vertical,trackPoint(o.position,turn));
    restore.push(()=>{o.position.copy(p);o.quaternion.copy(q)});
  };
  for(const o of scene.children){
    if(!o.visible||o===houseGroup||o.isLight||o===openingArt||o.isInstancedMesh)continue;
    if(o.position.z>0)bend(o);
    else if(o.isGroup && o.position.lengthSq()===0)
      for(const child of o.children)if(child.position.z>0)bend(child);
  }
  const m=new THREE.Matrix4(),v=new THREE.Vector3();
  for(const o of [preview,ghost,trail]){
    if(!o.visible||!o.count)continue;
    const original=o.instanceMatrix.array.slice(0,o.count*16);
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);v.setFromMatrixPosition(m);trackPoint(v,turn);
      o.setMatrixAt(i,m.setPosition(v));
    }
    o.instanceMatrix.needsUpdate=true;
    restore.push(()=>{o.instanceMatrix.array.set(original);o.instanceMatrix.needsUpdate=true});
  }
  const look=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(pv?4:3).add(camera.position);
  trackPoint(look,turn);trackPoint(camera.position,turn);camera.lookAt(look);
  return ()=>restore.forEach(f=>f());
}

const calm=matchMedia('(prefers-reduced-motion: reduce)');
const precisionKey=()=>levelIdx+'-'+cur.bottle;
const cm=m=>(100*m).toFixed(1).replace('.',',')+' cm';
if(!save.accuracy||typeof save.accuracy!=='object')save.accuracy={};
let bestPath=[],newPrecision=false,paused=false,clip=null;
const pacer=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.58,20),
  new THREE.MeshBasicMaterial({color:0x91ffdb,transparent:true,opacity:.27,depthWrite:false}));
pacer.geometry.rotateZ(Math.PI/2);pacer.visible=false;scene.add(pacer);
function restoreBest(){
  const body=BOTTLES[cur.bottle];
  if(pacer.userData.id!==body.id){
    pacer.geometry.dispose();
    pacer.geometry=new THREE.LatheGeometry(profile(body.id,body.len,body.r),16);
    pacer.geometry.rotateZ(Math.PI/2);pacer.userData.id=body.id;
  }
  newPrecision=false;
  bestPath=inDuelLink()&&challenge.path.length>1?challenge.path:mode==='level' ? save.accuracy[precisionKey()]?.path||[] : [];
  if(mode==='level')setGhost(save.showBest===false?[]:bestPath.map(f=>f.slice(1,4)));
}
function keepBest(dist){
  const key=precisionKey();
  if(save.accuracy[key]?.dist<=dist)return;
  newPrecision=true;
  // Cap saved replays to protect localStorage on long campaigns.
  const keys=Object.keys(save.accuracy);
  if(keys.length>=90&&!save.accuracy[key]){
    const old=keys.find(k=>save.accuracy[k].path?.length);
    if(old)delete save.accuracy[old].path;
  }
  const path=frames.filter((_,i)=>i%Math.max(1,Math.ceil(frames.length/140))===0)
    .map(f=>[f.t,...f.p,...f.q].map(v=>+v.toFixed(3)));
  path.push([S.t,...S.p,...S.q]);
  save.accuracy[key]={dist,path};
}
function guideFrame(){
  pacer.visible=state==='roll'&&mode==='level'&&bestPath.length>1&&save.showBest!==false;
  if(pacer.visible){
    const i=bestPath.findIndex(f=>f[0]>=S.t);
    const a=bestPath[i<0?bestPath.length-1:Math.max(0,i-1)],b=bestPath[i]||a;
    const u=clamp((S.t-a[0])/(b[0]-a[0]||1),0,1);
    pacer.position.set(lerp(a[1],b[1],u),lerp(a[2],b[2],u),lerp(a[3],b[3],u));
    pacer.quaternion.fromArray(a,4).slerp(new THREE.Quaternion().fromArray(b,4),u);
  }
  const rolling=state==='roll';
  document.body.classList.toggle('pf-rolling',rolling);
  const enabled=mode==='level'&&!pv&&$('modal').classList.contains('hide')&&!paused;
  const show=enabled && window.PulsoDesktop?.getSettings()?.showGuide!==false && levelIdx<2 && !save.stars[levelIdx+1]?.[0] && attempts<3;
  const cue=show && state==='aim'&&!drag&&!power?'pull':
    show && rolling && S.maxStep>=8 && brakeLeft>0 && !braking && S.p[2]<target.position.z ?'hold':'';
  if(lesson.dataset.cue!==cue)lesson.dataset.cue=cue;
  pauseButton.hidden=!rolling||!!doom;
  const status=(paused?'▶ Seguir':'Ⅱ Pausa')+' · '+Math.round(integrity)+'%';
  if(rolling&&pauseButton.textContent!==status)pauseButton.textContent=status;
}
const lesson=document.createElement('div');
lesson.id='pf-gesture';
lesson.setAttribute('aria-label','Arrastrá hacia abajo con el botón izquierdo y soltá. Mantené el derecho para frenar.');
lesson.innerHTML='<svg width="74" height="95" viewBox="0 0 74 95" fill="#fff4d5" stroke="#173832" stroke-width="3" stroke-linejoin="round"><rect x="7" y="3" width="39" height="56" rx="19"/><path class="left" d="M8 25V21Q8 5 26 4V25Z"/><path class="right" d="M27 4Q45 5 45 21V25H27Z"/><path d="M27 78L14 57Q13 48 21 51L27 58V30Q31 22 36 30V48Q39 41 45 47Q51 43 55 51Q64 48 65 59L61 78L58 89H32Z"/></svg>';
document.body.append(lesson);
const pauseButton=document.createElement('button');
pauseButton.id='pf-pause';pauseButton.hidden=true;
pauseButton.onclick=()=>{paused=!paused;braking=false;audio.stopMotion();guideFrame()};
document.body.append(pauseButton);
const cssCampaign=document.createElement('style');
cssCampaign.textContent=`
body:has(#pf-gesture[data-cue=pull]) #pulso-welcome,.pf-rolling :is(#pulso-welcome,#pulso-material-chip,#pf-desktop-coach,#info .small,#info .stars){display:none!important}
body.opening-stage:not(.pf-rolling) #stats{display:none}
#pf-gesture{position:fixed;pointer-events:none;display:none;z-index:9;top:44%;left:calc(50% + 65px);filter:drop-shadow(0 3px 7px #14211f88)}
#pf-gesture[data-cue=pull]{display:block;animation:pfPull 2.3s ease-in-out infinite}
#pf-gesture[data-cue=hold]{display:block;left:48px;top:auto;bottom:66px;animation:pfHold .85s ease-in-out infinite alternate}
#pf-gesture[data-cue=pull] .left,#pf-gesture[data-cue=hold] .right{fill:#2beaa6}
#pf-gesture[data-cue=pull]:before{content:'↓';position:absolute;top:45px;left:-35px;color:white;font:700 44px system-ui}
@keyframes pfPull{0%,15%{opacity:0;transform:translateY(0)}23%{opacity:1}75%{transform:translateY(14vh);opacity:1}90%,100%{transform:translateY(14vh);opacity:0}}
@keyframes pfHold{to{transform:scale(.91)}}
@media(prefers-reduced-motion:reduce){#pf-gesture{animation:none!important}}
body:has(#pf-gesture[data-cue=pull]) #hint,body:has(#pf-gesture[data-cue=pull]) #chips,
.pf-rolling :is(#actions,#leftcol,#trick,#chips,#pf-precision-hud,#pf-desktop-shortcuts,#bottom,#puff,#midretry){display:none!important}
#pf-pause{position:fixed;z-index:12;right:16px;top:16px;border:1px solid #ffe9ae55;border-radius:18px;padding:10px 16px;background:#102d29df;color:#fff2ce;cursor:pointer}
#pf-pause[hidden]{display:none!important}
#result.campaign-victory .row button:is(#rsave,#rshare,#rreplay):not(.hide){display:inline-block;font:600 13px system-ui;padding:8px 12px;color:#fcefcc;background:#123632ca;border:1px solid #dfc18366;border-radius:18px}
#result.campaign-victory{overflow-y:auto}
#pf-case{width:min(100%,420px);margin:auto;touch-action:none;cursor:grab;display:block;border-radius:20px;background:radial-gradient(ellipse,#417663,#0a2420)}
.pf-route{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:14px 0}
.pf-route button{border-radius:100%;width:42px;height:42px;padding:0;background:#284c43;color:#fbe4b5}
.pf-route button:disabled{opacity:.5}
`;
document.head.append(cssCampaign);
function preference(parent,key,title,initial){
  const b=document.createElement('button');
  const draw=()=>{const on=save[key]??initial;b.textContent=title+(on?' · Sí':' · No');b.setAttribute('aria-pressed',String(on))};
  b.onclick=()=>{save[key]=!(save[key]??initial);persist();draw();if(key==='showBest')restoreBest();if(key==='contrast')contrastMode()};
  draw();parent.append(b);
}
function displayCase(sh){
  const holder=document.createElement('div'),caption=document.createElement('p'),controls=document.createElement('div');
  caption.className='small';controls.className='quick';holder.style.textAlign='center';
  sh.append(holder);
  let idx=0;
  const list=Object.values(BOTTLES);
  bottleThumb('kids');
  const canvas=thumbR.domElement;canvas.id='pf-case';
  const paint=()=>thumbR.render(thumbScene,thumbCam);
  const select=delta=>{
    idx=(idx+delta+list.length)%list.length;
    const b=list[idx];
    makeBottle(thumbGroup,b.id,contentOf(b.id),new THREE.Plane(new THREE.Vector3(0,-1,0),b.r*.35));
    thumbGroup.rotation.set(.12,.27,0);
    caption.textContent=b.name+' · '+Math.round(b.mass*1000)+' g · Resistencia '+b.brk+' · Arrastrá para girar';
    paint();
  };
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    thumbGroup.rotation.y+=e.movementX*.018;thumbGroup.rotation.x+=e.movementY*.018;paint();
  };
  for(const [label,d] of [['‹ Anterior',-1],['Usar en este nivel',0],['Siguiente ›',1]]){
    const button=document.createElement('button');button.textContent=label;
    button.onclick=()=>{
      if(d)return select(d);
      const id=list[idx].id;
      if(!save.ownB.includes(id)){toast('Desbloqueala con monedas en la colección');return}
      closeSheet();useRescueBottle(id);
    };
    if(!d)button.disabled=mode!=='level'||!!challenge;
    controls.append(button);
  }
  holder.append(canvas,caption,controls);select(0);
  const grid=sh.querySelector('.grid');if(grid)sh.insertBefore(holder,grid);
}
function routeMap(sh){
  const nav=document.createElement('div');nav.className='pf-route';
  for(let i=0;i<LEVELS.length;i+=9){
    const b=document.createElement('button');b.textContent=String(i/9+1);
    b.title=opening[i]?.place||HOUSES[LEVELS[i].house].name;
    b.disabled=i>=save.unlocked;
    b.onclick=()=>sh.querySelectorAll('.worldh')[i/9]?.scrollIntoView({block:'start'});
    nav.append(b);
  }
  sh.append(nav);
}
function readChallenge(){
  const token=new URL(location.href).searchParams.get('reto')||'';
  const m=/^(\d{1,2})-([a-z]{1,12})-(\d{1,3})$/.exec(token);
  if(!m||+m[1]<1||+m[1]>LEVEL_CAP||!Object.hasOwn(BOTTLES,m[2])||+m[3]>550)return null;
  return {i:+m[1]-1,id:m[2],mm:+m[3],path:decodeTrail(new URL(location.href).searchParams.get('sombra'))};
}
let challenge=readChallenge();
const inDuelLink=()=>challenge&&mode==='level'&&challenge.i===levelIdx;
function exitLink(){
  const url=new URL(location.href);url.searchParams.delete('reto');url.searchParams.delete('sombra');location.replace(url.href);
}
async function shareRun(){
  if(assisted())return toast('Los tiros con ayuda no participan en retos');
  if(mode!=='level')return shareDaily();
  const url=new URL(location.href),dist=Math.hypot(S.p[0]-target.position.x,S.p[2]-target.position.z);
  url.searchParams.set('reto',[levelIdx+1,cur.bottle,Math.round(dist*1000)].join('-'));
  url.searchParams.set('sombra',encodeTrail(frames));
  const text='Frené a '+cm(dist)+' del centro en Pulso Fino. ¿Podés superarlo?';
  try{
    if(navigator.share){await navigator.share({title:'Pulso Fino',text,url:url.href});stats.shares++;return}
    await navigator.clipboard.writeText(text+' '+url.href);stats.shares++;toast('Desafío copiado');
  }catch(e){if(e.name!=='AbortError')prompt('Copiá el enlace del desafío',url.href)}
}
function startClip(){
  if(!frames.length||recorder||replayT>=0)return;
  const canvas=document.createElement('canvas');const hd=save.hd??!LOW_POWER;canvas.width=hd?1080:720;canvas.height=hd?1920:1280;
  if(!window.MediaRecorder||!canvas.captureStream)return toast('Grabación no disponible');
  const type=['video/webm;codecs=vp9','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
  if(!type)return toast('Formato no compatible');
  let stream;
  try{
    const chunks=[];
    stream=canvas.captureStream(30);
    clip=canvas.getContext('2d');clip.scale(canvas.width/720,canvas.height/1280);
    loops=save.loopClip?1:0;
    audio.init();
    if(audio.ctx&&audio.out){
      if(!recordBus){recordBus=audio.ctx.createMediaStreamDestination();audio.out.connect(recordBus)}
      stream.addTrack(recordBus.stream.getAudioTracks()[0].clone());
    }
    recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:hd?8e6:4e6});
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());clip=null;recorder=null;
      if(!chunks.length)return toast('No se pudo grabar el video');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob(chunks,{type}));a.download='pulso-fino-vertical.'+(type.includes('mp4')?'mp4':'webm');
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    };
    recorder.start();startReplay();replayT=Math.max(0,frames.at(-1).t-5);
  }catch{stream?.getTracks().forEach(t=>t.stop());clip=null;recorder=null;toast('No se pudo iniciar la grabación')}
}
function drawClip(){
  if(!clip)return;
  const c=renderer.domElement,w=Math.min(c.width,c.height*9/16),h=w*16/9;
  const pos=bottle.position.clone().project(camera);
  const x=clamp((pos.x+1)*c.width/2-w/2,0,c.width-w);
  clip.drawImage(c,x,(c.height-h)/2,w,h,0,0,720,1280);
  clip.fillStyle='#09251ee0';clip.fillRect(0,1196,720,84);
  clip.textAlign='center';clip.fillStyle='#fff2d3';clip.font='bold 23px system-ui';
  clip.fillText(location.host+location.pathname,360,1246,665);
  if(save.scoreClip!==false)clip.fillText((reel?.score||save.best[levelIdx+1]||0)+' pts',360,149);
  clip.fillStyle='#09251ee0';clip.fillRect(0,0,720,98);
  clip.textAlign='center';clip.fillStyle='#ffe7ae';clip.font='bold 34px system-ui';
  clip.fillText('PULSO FINO  ·  '+(mode==='level'?'Nivel '+(levelIdx+1):BOTTLES[cur.bottle].name),360,61);
}

// Count submitted draws, excluding background tabs, paused time and long gaps.
const measurements=window.PulsoMetrics={readyMs:0,activeMs:0,fps:0,retryMs:0};
let previousDraw=null,sampleTime=0,samples=0,lossAt=0;
function measureDraw(now){
  if(previousDraw===null)measurements.readyMs=Math.round(performance.now());
  const dt=now-previousDraw;
  if(previousDraw!==null&&dt>0&&dt<500){
    sampleTime+=dt;samples++;
    if(!pv&&$('modal').classList.contains('hide')&&state!=='end')measurements.activeMs+=dt;
    if(sampleTime>=2000){
      measurements.fps=Math.round(samples*1000/sampleTime);samples=0;sampleTime=0;
    }
  }
  if(state==='aim'&&lossAt){measurements.retryMs=Math.round(performance.now()-lossAt);lossAt=0}
  previousDraw=now;
}
