const worldTitles=['Hogar dulce hogar','Vacaciones de invierno','La gran mansión','La ciudad dormida','El bosque encantado','El mundo de los juguetes','Las alturas','El último descenso'];
function setCampaign(){
  worldPlans.forEach(({house,bottle,rows,ref},k)=>{
    const i=k+10;
    Object.assign(LEVELS[i],{house,bottle,name:HOUSES[house].name+' · '+(i%9+1),challenge:worldTitles[Math.floor(i/9)]});
    PITS[i+1]={rows,ref,rate:null};
  });
}
const coaching=document.createElement('div');
coaching.id='pf-coach';document.body.append(coaching);
let assistIndex=-1, demoPath=null, adjusted=false, freeAim=-1;
const correctionLabel=document.createElement('div');
correctionLabel.id='pf-aligned';correctionLabel.hidden=true;
correctionLabel.textContent='Tiro ajustado · hasta ★★';document.body.append(correctionLabel);
const guideAllowed=()=>mode==='level'&&!practiceLink&&cur.bottle===LEVELS[levelIdx].bottle;
function alignInput(){
  adjusted=false;
  if(guideAllowed()&&(assisted()||(save.aimGuide!==false&&freeAim!==levelIdx))){
    const r=guidedAim(levelIdx+1,levelFails[levelIdx]||0,PITS[levelIdx+1].ref,
      Math.round(power*100),Math.round(angle*360/Math.PI)/2,assisted());
    if(r.corrected){power=r.p/100;angle=r.a*Math.PI/180;adjusted=true}
  }
  correctionLabel.hidden=!adjusted;
}
function clearGuidance(){
  adjusted=false;correctionLabel.hidden=true;
  if(!levelFails[levelIdx]||!guideAllowed())assistIndex=-1;
  coach();
}
const assisted=()=>mode==='level'&&!practiceLink&&assistIndex===levelIdx;
function coach(){
  coaching.innerHTML='';demoPath=null;
  const n=levelFails[levelIdx]||0;
  if(mode!=='level'||practiceLink)return;
  const ref=PITS[levelIdx+1].ref;
  if(guideAllowed()&&(n||freeAim===levelIdx)){
    const tip=document.createElement('span');
    tip.textContent=(freeAim===levelIdx?'Puntería libre · ':'')+ref.p+'% · '+(ref.a?(ref.a>0?'↖ ':'↗ ')+Math.abs(ref.a)+'°':'recto')+' · sin frenar';
    coaching.append(tip);
  }
  const button=(s,f)=>{const a=document.createElement('button');a.textContent=s;a.onclick=f;coaching.append(a)};
  if(freeAim===levelIdx&&n<helpAfter&&save.aimGuide!==false)button('Volver a la guía',()=>{freeAim=-1;coach()});
  if(n>=helpAfter&&guideAllowed())button('Ver ejemplo',()=>{
    if(demoPath){demoPath=null;return}

    const {b,h}=effective(cur.house,cur.bottle,contentOf(cur.bottle)),ref=PITS[levelIdx+1].ref;
    demoPath={start:clock,points:simulate(b,h,ref.p/100,ref.a*Math.PI/180,true).path};
    toast('Seguí la botella · '+ref.p+'% · '+ref.a+'° · sin frenar');
  });
  if(n>=helpAfter&&guideAllowed())button(assisted()?'Desactivar ayuda':'Activar ayuda',()=>{

    assistIndex=assisted()?-1:levelIdx;
    freeAim=assisted()?-1:levelIdx;
    coach();toast(assisted()?'Ayuda activa · hasta dos estrellas si se corrige el tiro':'Puntería libre');
  });
  if(n>=4&&rescueOptions().length&&!assisted())button('Otra botella',offerRescue);
  if(!guideAllowed()&&levelBottle[levelIdx])button('Botella original',()=>{delete levelBottle[levelIdx];loadLevel(levelIdx)});
  if(n>=10)button('Practicar otro nivel',()=>{
    const i=levelIdx===0?1:levelIdx-1;
    location.assign('?reto='+(i+1)+'-'+LEVELS[i].bottle+'-550');
  });
}
function directorFrame(){
  const menuOpen=!$('modal').classList.contains('hide');
  coaching.hidden=!coaching.childElementCount||menuOpen||state!=='aim'||practiceLink||mode!=='level'||!!drag;
  if(demoPath){
    const point=demoPath.points[Math.floor((clock-demoPath.start)*30)];
    if(!point||coaching.hidden)demoPath=null;
    else {
      pacer.visible=true;pacer.position.set(...point);pacer.rotation.x=(clock-demoPath.start)*7;
      camera.position.set(point[0]*.5,point[1]+1.55,point[2]-2.15);
      camera.lookAt(point[0],point[1]-.35,point[2]+.8);
    }
  }
  if(menuOpen&&currentSheet==='home'&&!calm.matches){
    camera.position.x+=Math.sin(clock*.35)*.24;camera.lookAt(camLook);
  }
}
const design=document.createElement('style');
design.textContent=`
#sheet{background:linear-gradient(138deg,#163c35f7,#0a2420fa)!important;color:#fff2d3!important;border:1px solid #e8c17066!important;box-shadow:0 26px 100px #03120ecc!important}
#sheet .card,#sheet .quick button,#pf-coach button{background:#163c35!important;border:1px solid #78e4af44!important;color:#fff2d3!important}
#sheet .card:hover,#sheet button:hover,#pf-coach button:hover{border-color:#e8c170!important;color:#e8c170!important}
#sheet small,#sheet .small,#sheet .worldh small{color:#bddbd1!important}
#sheet .main,#sheet .main:hover{background:#e8c170!important;color:#0a2420!important}
#sheet .on{border-color:#78e4af!important}#sheet h2,#sheet .worldh{color:#e8c170!important}
#sheet .pf-cover{position:relative;height:clamp(80px,15vh,148px);overflow:hidden;display:flex;align-items:end;border-radius:16px;background:#0a2420}
#sheet .pf-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.84}
#sheet .pf-cover strong{position:relative;background:linear-gradient(transparent,#081e1bee);width:100%;padding:28px 16px 12px;color:#fff2d3;text-align:left}
@media(prefers-reduced-motion:no-preference){#sheet .pf-cover img{animation:pf-pan 13s ease-in-out infinite alternate}}
@keyframes pf-pan{from{transform:scale(1.04)}to{transform:scale(1.19) translateY(-3%)}}
#sheet .pf-main{display:grid;gap:8px;grid-template-columns:1fr 1fr;margin:12px 0}
#sheet .pf-main button{text-align:center;font-size:17px;padding:15px;border-radius:16px}
#sheet .pf-main .main{grid-column:span 2;font-size:23px;letter-spacing:2px}
#pf-aligned,#pf-coach span{background:#0a2420ed;border:1px solid #78e4af77;color:#fff2d3;font:700 14px system-ui;padding:9px 14px;border-radius:22px}
#pf-aligned{position:fixed;top:15%;left:50%;transform:translateX(-50%);pointer-events:none;z-index:13}
#pf-coach span{display:inline-block;margin:3px}
#pf-coach{pointer-events:none;position:fixed;left:50%;transform:translateX(-50%);bottom:14%;z-index:15;text-align:center;width:min(840px,90vw)}
#pf-coach button{pointer-events:auto;border-radius:24px;margin:3px;padding:9px 14px;font:600 14px system-ui;cursor:pointer}
#pulso-story-intro{animation:pf-intro 2.95s both;background:#0a2420ed!important;border-color:#e8c17088!important}
@keyframes pf-intro{0%,100%{opacity:0;translate:0 12px}16%,82%{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){#pulso-story-intro{animation:none}}
`;
document.head.append(design);
function frontDoor(el){
  const i=clamp(save.unlocked-1,0,LEVEL_CAP-1),stage=LEVELS[i];
  const cover=el('div','pf-cover'),image=el('img','','',cover);
  image.alt='';image.src=houseThumb(stage.house);
  el('strong','','',cover).textContent=worldTitles[Math.floor(i/9)]+' · '+stage.name;
  const nav=el('div','pf-main');
  el('button','main','JUGAR · '+(i+1),nav).onclick=()=>{closeSheet();loadLevel(i)};
  for(const [name,key] of [['Niveles','levels'],['Mis botellas','shop'],['Jugar con amigos','party'],['Configuración','preferences']])
    el('button','card',name,nav).onclick=()=>{if(key==='shop')tab='bottles';openSheet(key)};
  const more=el('div','quick');
  for(const [title,url] of [['Crear nivel','./milo.html'],['Laboratorio de Milo','./milo.html?lab']])el('button','',title,more).onclick=()=>location.assign(url);
  for(const [s,key] of [['Taller y juego libre','workshop'],['Álbum de Milo','album'],['Mis videos','cinema'],['Más opciones','extras']])
    el('button','',s,more).onclick=()=>openSheet(key);
}
const views=['Clásica','Lateral','Último escalón','Desde el piso','Habitación','Cenital','Rotura lenta','Fragmento','Órbita'];
let reel=null,hitTrack=[],soundIndex=0,loops=0,recordBus=null;
const reelKey='pulso.reels.1';
function reels(){
  try{const list=JSON.parse(localStorage.getItem(reelKey));return Array.isArray(list)?list.slice(0,6):[]}catch{return []}
}
function rememberRun(r){
  if(practiceLink||mode!=='level'||frames.length<2||reel||(!r.win&&!S.breakEnergy))return;
  const row={i:levelIdx,id:cur.bottle,energy:S.breakEnergy,seed:S.fractureSeed,props:propList.map(o=>[Number.isFinite(o.at)?o.at:null,o.direction]),hits:hitTrack,offset:S.hitOffset,normal:S.hitNormal,v:S.v,w:S.w,
    title:r.moment||(r.win?'En el círculo':'Rotura'),score:r.pts||0,
    path:frames.filter((_,i)=>!(i%2)||i===frames.length-1).map(f=>[f.t,...f.p,...f.q].map(x=>Math.round(x*10000)/10000))};
  const list=[row,...reels()].slice(0,6);
  while(list.length){try{localStorage.setItem(reelKey,JSON.stringify(list));return}catch{list.pop()}}
}
function watch(row,exportVideo){
  if(recorder||replayT>=0)return;
  if(!LEVELS[row.i]||!Object.hasOwn(BOTTLES,row.id)||!row.path?.length)return;
  closeSheet();reel={home:levelIdx,score:row.score};
  const previous=save.level;
  levelIdx=row.i;mode='level';setup(LEVELS[row.i].house,row.id);save.level=previous;
  state='end';pending=null;intro=null;
  for(const [i,[t,direction]] of (row.props||[]).entries())if(propList[i])Object.assign(propList[i],{at:t??Infinity,direction});
  frames=row.path.map(a=>({t:a[0],p:a.slice(1,4),q:a.slice(4,8)}));hitTrack=row.hits;
  Object.assign(S,{breakEnergy:row.energy,fractureSeed:row.seed,hitOffset:row.offset,hitNormal:row.normal,v:row.v,w:row.w,p:frames.at(-1).p,q:frames.at(-1).q});
  if(exportVideo){startClip();if(!recorder)finishMovie()}else startReplay();
}
function finishMovie(){
  if(recorder&&loops>0){loops--;startReplay();replayT=Math.max(0,frames.at(-1).t-5);return}
  replayT=-1;
  if(recorder?.state==='recording')recorder.stop();
  if(!reel){$('result').classList.remove('hide');return}
  const {home}=reel;reel=null;loadLevel(home);openSheet('cinema');
}
function filmMenu(el,head){
  head('Mis videos');
  el('p','small','Últimas seis llegadas y roturas de la campaña. Solo en este navegador. Hacé clic sobre la escena para volver.');
  const options=el('div','quick');
  for(const [i,label] of views.entries())el('button',i===(save.view||0)?'main':'',label,options).onclick=()=>{save.view=i;persist();openSheet('cinema')};
  const settings=el('div','quick');
  preference(settings,'hd','1080 × 1920',!LOW_POWER);
  preference(settings,'scoreClip','Puntaje',true);preference(settings,'loopClip','Dos vueltas',false);
  for(const row of reels()){
    const line=el('div','pf-field');
    el('b','','',line).textContent='Nivel '+(row.i+1)+' · '+row.title;
    el('button','','▶ Ver',line).onclick=()=>watch(row,false);
    el('button','','Guardar video',line).onclick=()=>watch(row,true);
  }
  el('button','','Borrar videos locales').onclick=()=>{localStorage.removeItem(reelKey);openSheet('cinema')};
}
function filmCamera(p){
  if(replayT<0||!save.view)return;
  const t=replayT,z=p.z,y=p.y;
  wantL.copy(p);
  switch(save.view){
    case 1:wantP.set(1.45,y+.42,z-.12);break;
    case 2:wantP.set(-1.18,surfaceY(BOTTOM_Z)+.68,BOTTOM_Z+1.2);break;
    case 3:wantP.set(p.x*.5,y+.04,z+1.22);break;
    case 4:wantP.set(-1.45,y+1.8,z+2.3);break;
    case 5:wantP.set(p.x,y+3,z-.1);break;
    case 6:wantP.set(p.x+.6,y+.41,z-.72);break;
    case 7:wantL.copy(fracture?.bodies?.[0]?.p||p);wantP.copy(wantL).add(new THREE.Vector3(.45,.21,-.48));break;
    case 8:wantP.set(p.x+Math.sin(t)*1.2,y+.52,z-Math.cos(t)*1.2);
  }
}
function replayAudio(){
  while(soundIndex<hitTrack.length&&hitTrack[soundIndex][0]<=replayT){
    const [t,f,x]=hitTrack[soundIndex++];
    if(replayT-t<.12)audio.hit(cur.bottle,cur.house,f,x,contentOf(cur.bottle));
  }
}
const stats={replays:0,shares:0,errors:0,level:0,step:0,shots:0,won:false,bottles:{},ms:0};
const logKey='pulso.local.sessions.1';
function historyRows(){
  try{const a=JSON.parse(localStorage.getItem(logKey));return Array.isArray(a)?a.slice(-199):[]}catch{return []}
}
let sessions=historyRows();
function logSession(){
  stats.ms=Math.round(measurements.activeMs);
  if(state==='roll')stats.step=S.maxStep;
  try{localStorage.setItem(logKey,JSON.stringify([...sessions,stats]))}catch{}
}
addEventListener('error',()=>stats.errors++);
addEventListener('unhandledrejection',()=>stats.errors++);
addEventListener('pagehide',logSession);
document.addEventListener('visibilitychange',()=>{if(document.hidden)logSession()});
addEventListener('pulso:progress',e=>{
  if(e.detail.kind==='reset'){sessions=[];localStorage.removeItem(logKey)}
});
addEventListener('pulso:shot',()=>{
  if(practiceLink)return;
  stats.shots++;stats.step=0;stats.bottles[cur.bottle]=(stats.bottles[cur.bottle]||0)+1;
  if(mode==='level')stats.level=Math.max(stats.level,1+levelIdx);
});
addEventListener('pulso:result',e=>{
  if(practiceLink)return;
  if(e.detail.win&&mode==='level'&&levelIdx===0)stats.won=true;
  stats.step=e.detail.win?null:e.detail.steps;logSession();
});
function dashboard(el,head){
  head('Panel de juego');logSession();
  const rows=[...sessions,stats],rate=f=>Math.round(100*rows.filter(f).length/rows.length)+'%';
  const sum=k=>rows.reduce((s,r)=>s+(r[k]||0),0),data=window.PulsoInsights?.get()||{};
  el('p','small','Últimas '+rows.length+' sesiones de este navegador. Los porcentajes son por sesión. El retorno se cuenta desde el primer tiro local.');
  const exits={},usage={};
  for(const r of sessions)if(r.step!=null&&r.shots)exits[r.step]=(exits[r.step]||0)+1;
  for(const r of rows)for(const [k,n] of Object.entries(r.bottles))usage[k]=(usage[k]||0)+n;
  const top=obj=>Object.keys(obj).sort((a,b)=>obj[b]-obj[a])[0];
  for(const [title,value] of Object.entries({'Primer tiro':rate(r=>r.shots),'Victoria en nivel 1':rate(r=>r.won),'Llegada al 5':rate(r=>r.level>=5),'Llegada al 10':rate(r=>r.level>=10),'Minutos activos':(sum('ms')/60000/rows.length).toFixed(1),'Retorno día 1 / 7':[data.return1,data.return7].map(x=>x?'Sí':'Sin registro').join(' / '),'Sin errores':rate(r=>!r.errors),'Compartidos':sum('shares'),'Repeticiones':sum('replays'),'Último escalón más frecuente al abandonar':top(exits)??'—','Botella más usada':BOTTLES[top(usage)]?.name||'—','Inicio / reintento (ms)':measurements.readyMs+' / '+measurements.retryMs,'FPS':measurements.fps,'Memoria JS (MB)':performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):'—'})){
    const row=el('div','pf-field');el('span','','',row).textContent=title;el('b','','',row).textContent=value;
  }
}

// A single particle buffer and two translucent shafts for the river windows.
const sunRoom=new THREE.Group();scene.add(sunRoom);
const motes=new THREE.Points(new THREE.BufferGeometry().setFromPoints(
  Array.from({length:152},(_,i)=>new THREE.Vector3(2.4*Math.sin(71*i),((i*3.17)%4)-1.5-i/34,i*.074-1))),
  new THREE.PointsMaterial({color:0xffe5ae,size:.012,transparent:true,opacity:.5,depthWrite:false}));
sunRoom.add(motes);
const rayTexture=canvasTex(128,128,c=>{
 const g=c.createLinearGradient(0,0,128,0);
 for(const [x,a] of [[0,0],[.27,.24],[.42,.48],[.48,.31],[.65,.4],[1,0]])g.addColorStop(x,'rgba(255,225,158,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);
});
for(const z of [1.7,5.4]){
 const shaft=new THREE.Mesh(new THREE.PlaneGeometry(2.1,11),new THREE.MeshBasicMaterial({map:rayTexture,transparent:true,opacity:.105,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
 shaft.rotation.z=-1;shaft.position.set(0,-.15*z,z);sunRoom.add(shaft);
}
const buddy=new THREE.Group();scene.add(buddy);
const perch=mesh(new THREE.SphereGeometry(.087,12,8),std(0xf7ca67),0,0,0,buddy,false);
perch.scale.y=.84;
mesh(new THREE.SphereGeometry(.055,10,8),std(0xffdf88),-.043,.068,0,buddy,false);
mesh(new THREE.SphereGeometry(.011,8,6),std(0x132920),-.06,.079,-.048,buddy,false);
const wing=mesh(new THREE.SphereGeometry(.05,9,6),std(0xe6824a),.025,0,-.06,buddy,false);
const hat=mesh(new THREE.ConeGeometry(.114,.2,14),std(0x479d87),0,.185,0,catParts.head,false);
const cushion=mesh(new THREE.CylinderGeometry(.39,.4,.072,26),std(0xa25f40),0,0,0,scene,false);
const ears=catParts.head.children.filter(o=>o!==hat&&o.geometry?.type==='ConeGeometry');
function setDen(el){
 const bar=el('div','quick');
 for(const [key,label] of [['catHat','Gorro'],['catHide','Escondite'],['catFriend','Pajarito']])preference(bar,key,label,key!=='catHat');
 for(const [i,label] of ['Rincón de miel','Rincón de bosque','Rincón de mora'].entries())
   el('button',save.den===i?'main':'',label,bar).onclick=()=>{save.den=i;persist();openSheet('album')};
}
function lifeFrame(dt){
 sunRoom.visible=openingIndex===0&&perf.level<2&&!LOW_POWER;
 if(sunRoom.visible)motes.position.set(.14*Math.sin(clock*.28),.25*Math.sin(clock*.42),.09*Math.cos(clock*.28));
 if(openingIndex===0)renderer.toneMappingExposure=lerp(renderer.toneMappingExposure,1.03+.09*clamp(camera.position.z/9,0,1),1-Math.exp(-2*dt));
 film.uniforms.motion.value=!calm.matches&&state==='roll'&&perf.level===0?clamp(Math.abs(S.v[2])*.0009,0,.008):0;
 const win=state==='end'&&campaignTargetReached&&mode==='level'&&!reel;
 hat.visible=!!save.catHat;
 cushion.visible=cat.visible;cushion.position.set(-STAIR_W/2+.42,-NUM_STEPS*STEP_H+.013,END_Z-.65);
 cushion.material.color.setHex([0xca8340,0x26866b,0x984976][save.den]||0xca8340);
 miloTag.material.color.copy(cushion.material.color);
 buddy.visible=cat.visible&&save.catFriend!==false;
 const t=calm.matches?0:clock;
 buddy.position.copy(cushion.position);buddy.position.x+=.58+.12*Math.sin(t);
 buddy.position.y+=.17+Math.max(0,Math.sin(t*2))*(win?.7:.14);
 wing.rotation.z=Math.sin(t*16);wing.scale.x=1.38;
 if(state==='aim'&&!drag&&clock-idleSince>4&&clock-idleSince<8&&buddy.visible)catParts.head.rotation.y=-.85;
 for(const e of ears)e.rotation.z=-e.position.x*4+Math.sin(t*9)*Math.pow(Math.max(0,Math.cos(t*1.3)),9)*.31;
 if(!calm.matches&&win)cat.position.y+=Math.abs(Math.sin(endT*6))*.32;
 if(save.catHide!==false&&state==='roll'&&S.p[2]>9&&S.p[0]<-.65)cat.position.x-=.84;
 if(bottle.userData.cut){
   const plane=bottle.userData.cut;
   plane.normal.set(1,0,0).applyQuaternion(bottle.quaternion);
   plane.constant=BOTTLES[cur.bottle].len*.36-plane.normal.dot(bottle.position);
 }
}
function chipNeck(b){
 if(bottle.userData.cut||GLASS[cur.bottle].opaque)return;
 S.leaking=true;
 const cut=bottle.userData.cut=new THREE.Plane();
 bottle.traverse(o=>{
   if(!o.material)return;
   o.material.clippingPlanes=[...(o.material.clippingPlanes||[]),cut];o.material.needsUpdate=true;
 });
 const m=new THREE.Group();fx.add(m);
 mesh(new THREE.CylinderGeometry(b.r*.41,b.r*.46,b.len*.15,16,1,true),std(0x9ed9cc,.14),0,0,0,m,false);
 mesh(new THREE.CylinderGeometry(b.r*.46,b.r*.46,b.len*.065,16),std(0xe8c170,.26),0,b.len*.094,0,m,false);
 m.position.set(-b.len*.43,0,0).applyQuaternion(bottle.quaternion).add(bottle.position);
 m.quaternion.copy(bottle.quaternion);m.rotateZ(Math.PI/2);
 debris.push({m,v:new THREE.Vector3(...S.v).multiplyScalar(.65).add(new THREE.Vector3(-.62,1,.3)),w:new THREE.Vector3(5,1,7)});
}
