import {renderQueue} from './render-queue.mjs';
import {metrics} from './curve-metrics.js';
import {details,grain,events} from './curve-art.js';
import {impact} from './curve-sound.js';
import {hub} from './curve-hub.js';
import {bindMap,unlockedIndex,navigate} from './curve-map.js';
import {forest} from './curve-forest.js';
import {levels} from '../data/levels.config.js';
import {route,launch,advance,depth,rise,half,radius,dt} from './curve-run.js';
const T=window.__3.THREE, $=id=>document.getElementById(id);
const key='pulso.curves.v1';
let save={skin:0,records:levels.map(()=>0),coins:0,best:0,stars:levels.map(()=>0),muted:false};
try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data){
    for(const k of ['coins','best'])if(Number.isSafeInteger(data[k])&&data[k]>=0)save[k]=data[k];
    save.stars=levels.map((_,i)=>[1,2,3].includes(data.stars?.[i])?data.stars[i]:0);
    save.skin=Number.isInteger(data.skin)?data.skin:0;
    save.records=levels.map((_,i)=>Number.isInteger(data.records?.[i])&&data.records[i]>0&&data.records[i]<=1720?data.records[i]:0);
    save.muted=data.muted===true;
  }
}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
const unlocked=unlockedIndex(save.stars);
const requested=Number(location.hash.slice(1))-1;
const index=Number.isInteger(requested)&&levels[requested]?requested:unlocked;
const stats=metrics(index+1);
const practice=index>unlocked;
bindMap($('routes'),$('map'),save,index);
const l=levels[index], track=route(l), {point,end}=track;
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power'});
renderer.localClippingEnabled=true;
document.body.append(renderer.domElement);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(50,1,.03,70);
const renderGate=renderQueue(renderer);
let quality=Math.min(devicePixelRatio,1);
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=camera.aspect<.85?70:50;
  camera.updateProjectionMatrix();
  const limit=renderGate.software?Math.sqrt(196000/(innerWidth*innerHeight)):1;
  renderer.setPixelRatio(Math.min(quality,limit));
  renderer.setSize(innerWidth,innerHeight);
}
resize();addEventListener('resize',resize);
scene.background=new T.Color([0x936581,0x344c67,0x192944,0xffbe86,0x96b9dc,0x925e4e,0x87c9b9,0x362852,0xf59252,0x272038][index]);
scene.fog=new T.FogExp2(scene.background,.063);
const sky=new T.HemisphereLight(0xffebdc,0x7886b8,1.85);
const sun=new T.DirectionalLight(0xffdda8,2.1);
sun.position.set(-4,8,3);scene.add(sky,sun);
const warm=new T.PointLight(0xff9c46,7,5);scene.add(warm);
const glow=color=>new T.MeshBasicMaterial({color});
const mat=color=>new T.MeshStandardMaterial({color,roughness:.46});
function mesh(parent,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
}
const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,24,16);
function shape(parent,g,m,x,y,z,w,h,d){
  const o=mesh(parent,g,m,x,y,z);o.scale.set(w,h,d);return o;
}
function place(o,u,s,y){
  const p=point(u,s);o.position.set(p.x,y,p.z);o.rotation.y=p.yaw;return o;
}
function group(parent=scene){const o=new T.Group();parent.add(o);return o}
const gold=mat(0xffb62f), amber=glow(0xffde90), dark=mat(0x292436), trim=mat(0x624139);
const wood=mat(l.wood), carpet=mat(0xb43255), wax=mat(0x50babc);
wax.roughness=.08;grain(wood);
// Curved solid slabs with shared radial edges. Batch by material.
const fixed=new Map(),falling=new Map(),bridge=group();
let batches=fixed;
function slab(a,b,lo,hi,y,h,m){
  if(!batches.has(m))batches.set(m,[]);
  const arr=batches.get(m), n=Math.ceil((b-a)/.13);
  function corner(u,s,v){const p=point(u,s);return [p.x,v,p.z]}
  function quad(A,B,C,D){arr.push(...A,...B,...C,...A,...C,...D)}
  for(let k=0;k<n;k++){
    const s=a+(b-a)*k/n,t=a+(b-a)*(k+1)/n;
    const A=corner(lo,s,y),B=corner(lo,t,y),C=corner(hi,t,y),D=corner(hi,s,y);
    const [E,F,G,H]=[A,B,C,D].map(([x,v,z])=>[x,v-h,z]);
    quad(A,B,C,D);quad(E,H,G,F);quad(A,E,F,B);quad(D,C,G,H);
    if(!k)quad(A,D,H,E);
    if(k===n-1)quad(B,F,G,C);
  }
}
const lamps=[];
for(let i=0;i<=l.steps+1;i++){
  const j=Math.min(i,l.steps),y=-j*rise,a=i?(i-1)*depth:-2,b=i>l.steps?end+2.4:i*depth;
  const [lo,hi]=track.bounds(j);
  batches=l.event==='drop'&&i>=6&&i<=8?falling:fixed;
  slab(a,b,lo,hi,y,l.event==="drop"?.09:.19,({carpet,wax})[l.special[i]]||wood);
  slab(b-.035,b,lo,hi,y+.003,.025,gold);
  for(const side of [-1,1]){
    const edge=side*half;
    if(side>0?l.wallLeft:l.wallRight){
      slab(a,b,edge-.05,edge+.05,y+.48,.67,trim);
      slab(a,b,edge-.065,edge+.065,y+.5,.03,gold);
    }
    if(i%4===1&&side===(i%8===1?1:-1)){
      const lamp=place(group(),edge+side*.18,a,y);lamps.push(lamp);
      shape(lamp,cube,dark,0,.38,0,.09,.85,.09);
      shape(lamp,cube,amber,0,.94,0,.17,.28,.17);
      shape(lamp,cube,trim,0,1.1,0,.24,.05,.24);
    }
  }
}
if(l.wallEnd)slab(end+2.4,end+2.5,-half,half,-rise*l.steps+.5,.7,trim);
for(const [batch,parent] of [[fixed,scene],[falling,bridge]])for(const [m,v] of batch){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  if(m===wood){
    const uv=[];
    for(let i=0;i<v.length;i+=3)uv.push(v[i]/2.4,v[i+2]/1.2);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  }
  mesh(parent,g,m);
}
// One draw call for the rain or the lights drifting around the tower.
const weatherGeometry=new T.BufferGeometry();
const drops=new Float32Array(3*(l.weather==='snow'?1400:l.weather==='storm'?850:125));
for(let i=0;i<drops.length;i++)drops[i]=Math.sin(i*329.14)*10;
weatherGeometry.setAttribute('position',new T.BufferAttribute(drops,3));
if(l.weather==='snow'){
  for(let i=2;i<drops.length;i+=3)drops[i]+=8;
}
const weather=new T.Points(weatherGeometry,new T.PointsMaterial({
  color:l.weather==='snow'?0xffffff:l.weather==='storm'?0x9acbff:0xffdc79,size:l.weather==='storm'?.032:.055,transparent:true,opacity:.76
}));
if(index)scene.add(weather);
if(['snow','autumn','garden'].includes(l.weather)){
  forest(T,scene,track,l.weather==='snow');
}else{
const buildings=new T.InstancedMesh(cube,mat(0x24253e),84);
const windows=new T.InstancedMesh(cube,amber,84*8), dummy=new T.Object3D();
for(let i=0;i<84;i++){
  const a=i*2.4,r=10+i%17,h=6+Math.sin(i*43)*4,x=r*Math.cos(a),z=r*Math.sin(a);
  dummy.position.set(x,h/2-10,z);dummy.scale.set(1.6,h,1.6);dummy.updateMatrix();buildings.setMatrixAt(i,dummy.matrix);
  for(let j=0;j<8;j++){
    dummy.position.set(x+(j%2-.5)*.64,h-10.6-Math.floor(j/2)*.63,z-Math.sign(z)*.81);
    dummy.scale.set(.32,.25,.03);dummy.updateMatrix();windows.setMatrixAt(i*8+j,dummy.matrix);
  }
}
scene.add(buildings,windows);
}
const floor=-l.steps*rise;
const ring=place(group(),l.goal,end+1.18,floor+.015);
mesh(ring,new T.RingGeometry(.55,.6,64),glow(0x75ffce)).rotation.x=-Math.PI/2;
const fox=place(group(),l.goal,end+2.03,floor), fur=mat(0xe27330), cream=mat(0xfff0ca);
shape(fox,ball,fur,0,.24,0,.2,.26,.18);
shape(fox,ball,fur,0,.54,0,.28,.23,.22);
shape(fox,ball,cream,0,.46,-.15,.19,.105,.105);
for(const side of [-1,1]){
  mesh(fox,new T.ConeGeometry(.112,.26,4),fur,side*.16,.76,0);
  shape(fox,ball,dark,side*.107,.56,-.2,.032,.042,.024);
}
shape(fox,ball,dark,0,.49,-.26,.04,.026,.03);
const bottle=group(), roll=group(bottle);
const glass=new T.MeshPhysicalMaterial({color:0x68e9d4,roughness:.13,clearcoat:1,transparent:true,opacity:.64});
const profile=[[0,-.477],[.083,-.478],[.113,-.492],[.141,-.489],[.156,-.47],[.16,-.44],
  [.16,.143],[.158,.186],[.15,.214],[.129,.243],[.092,.277],[.071,.31],[.061,.352],
  [.06,.433],[.071,.442],[.071,.45],[.06,.458],[.076,.466],[.076,.49],[0,.49]];
mesh(roll,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),56),glass).rotation.z=-Math.PI/2;
const tube=(p,r,w,x,m)=>{const o=mesh(p,new T.CylinderGeometry(r,r,w,48),m,x);o.rotation.z=-Math.PI/2;return o};
const metal=mat(0xffbf48);metal.metalness=.68;metal.roughness=.23;
tube(roll,.079,.071,.492,metal);
tube(roll,.078,.012,.438,metal);
const label=tube(roll,.161,.158,-.156,cream.clone());
for(const x of [-.236,-.076])tube(roll,.162,.007,x,metal);
for(const x of [-.442,-.423])mesh(roll,new T.TorusGeometry(.158,.004,6,48),glass,x).rotation.y=Math.PI/2;
const art=details({scene,roll,glass,bottle,metal,label,glow,track,profile});
const animateEvent=events({l,track,group,mesh,shape,place,ball,cube,cream,dark,glow,mat,fox});
const tools=hub({save,persist,index,track,art,practice});
const hand=group(),purple=mat(0x9c5aec);
shape(hand,ball,purple,0,0,0,.215,.11,.22);
for(let i=0;i<4;i++)shape(hand,ball,purple,(i-1.5)*.102,0,.17,.058,.075,.19-.02*Math.abs(i-1));
shape(hand,ball,purple,.195,-.025,.04,.085,.084,.155).rotation.y=.5;
const arrow=group(),ink=glow(0x56f5bc);
shape(arrow,cube,ink,0,0,.38,.045,.018,.76);
mesh(arrow,new T.ConeGeometry(.115,.23,4),ink,0,0,.85).rotation.x=Math.PI/2;
// Sample the same path as the bottle, without predicting impacts or the result.
const guide=new T.InstancedMesh(new T.CircleGeometry(.05,16),ink,6);
const marker=new T.Object3D();
marker.rotation.x=-Math.PI/2;
guide.frustumCulled=false;
scene.add(guide);
let lastAngle;
function aimGuide(){
  if(lastAngle===angle)return;
  lastAngle=angle;
  let u=.85*Math.tan(angle);
  guide.count=0;
  for(let i=0;i<6;i++){
    const s=(i+.5)*depth;
    u+=(i?depth:depth/2)*Math.tan(angle)*(1-u*track.curvature(s));
    const [lo,hi]=track.bounds(i+1);
    if(u<lo||u>hi)break;
    const p=point(u,s);
    marker.position.set(p.x,-(i+1)*rise+.012,p.z);
    marker.updateMatrix();
    guide.setMatrixAt(guide.count++,marker.matrix);
  }
  guide.instanceMatrix.needsUpdate=true;
}
const shadow=mesh(scene,new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x271638,transparent:true,opacity:.38}));
shadow.scale.set(.54,.18,1);shadow.rotation.x=-Math.PI/2;
const balloons=[.27,.54,.82].map((k,i)=>{
  const o=place(group(),[.29,-.19,.12][i]+l.goal*k*.56,end*k,0);
  shape(o,ball,mat([0xff5579,0x8461ff,0xffae26][i]),0,0,0,.17,.21,.17);
  shape(o,cube,cream,0,-.28,0,.007,.16,.007);
  return {o,s:end*k,u:[.29,-.19,.12][i]+l.goal*k*.56};
});
let b,drag,braking,power=.42,angle=0,ctx,elapsed=0,acc=0,lost=false;
const canvas=renderer.domElement;
const historyFrames=Array.from({length:240},()=>({}));
let count=0,replay=0,inputs,stepNumber=0;
const poses=Array.from({length:80},()=>({}));
let poseCount=0,clipHits=[];
function remember(){
  const pose=poses[poseCount++%poses.length];
  pose.sounds=clipHits;clipHits=[];pose.s=b.s;pose.u=b.u;pose.y=b.y;pose.v=b.v;pose.spin=b.spin;pose.hp=b.hp;
  pose.elapsed=b.elapsed;pose.state=b.state;pose.falling=b.falling;
  pose.hidden=balloons.reduce((mask,item,i)=>mask|(+!item.o.visible<<i),0);
}
function recordFrame(){
  const f=historyFrames[count++%240];
  f.hp=b.hp;f.s=b.s;f.u=b.u;f.y=b.y;f.spin=b.spin;f.v=b.v;f.elapsed=b.elapsed;
  f.hidden=balloons.reduce((mask,item,i)=>mask|(+!item.o.visible<<i),0);
}
function replayTick(){
  const f=historyFrames[(count-replay)%240];
  Object.assign(b,f);
  balloons.forEach(({o},i)=>o.visible=!(f.hidden&(1<<i)));
  if(!--replay){
    b.state='broken';finish();
  }
}

function soundLabel(){$('sound').textContent=save.muted?'Sin audio':'Audio ✓'}
soundLabel();
$('sound').onclick=()=>{save.muted=!save.muted;soundLabel();persist();if(save.muted)ctx?.suspend();else ctx?.resume()};
function note(freq){
  if(save.muted||!ctx)return;
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.frequency.value=freq;gain.gain.setValueAtTime(.055,ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.17);
  osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.18);
}
let revealAt=0;
function reset(){
  revealAt=0;
  stats.reset();tools.clear();clipHits=[];poseCount=stepNumber=0;
  document.activeElement?.blur();count=replay=0;$('meter').hidden=false;b=launch(power,angle);b.state='aim';b.v=0;acc=0;drag=null;braking=false;
  $('result').hidden=true;
  $('hint').textContent=(tools.rival?'Reto · Superá '+tools.rival+' pts · ':'')+(['Arrastrá hacia abajo y soltá · Mantené el derecho para frenar','Deslizá a la izquierda · Evitá el borde abierto','Frená antes del último giro','Seguí la guía hacia la izquierda','Cuidado con los huecos de la derecha','El gato se asoma en la curva','Esquivá la pelota roja','Cuidado con la aspiradora','Cruzá los tramos flotantes','Última espiral · Frená en el círculo'][index]);
  $('name').textContent=(practice?'Práctica · ':'')+(index+1)+' / '+levels.length+' · '+l.name;
  $('mark').textContent='Pulso Fino  ·  '+l.name;
  for(const {o} of balloons)o.visible=true;
  for(const o of sparks)o.visible=false;
  hud();
}
function hud(){
  $('stats').textContent='♥ '+Math.ceil(b.hp)+'%   ·   Racha ×'+b.combo+'   ·   ◉ '+(save.coins+(b.state==='roll'&&!practice?b.bonus:0));
  $('meter').textContent=b.state==='aim'?Math.round(power*100)+'%   /   '+(angle*180/Math.PI).toFixed(1)+'°   ·   '+(l.goal>0?'Meta a la izquierda':l.goal<0?'Meta a la derecha':'Frená en el círculo'):braking?'Frenando':b.falling?'Caída':b.near.size?'¡Al límite! +10':'Dejá la botella dentro del círculo';
}
function finish(){
  $('meter').hidden=true;
  const win=b.state==='win',stars=1+Number(b.hp>=75)+Number(b.hp>=95&&b.popped.size===3);
  if(win)stats.win();
  if(win&&!practice){
    save.stars[index]=Math.max(save.stars[index],stars);save.coins+=50+b.bonus;
    save.best=Math.max(save.best,b.best||0);persist();note(990);
  }
  $('title').textContent=win?'¡Curva superada! '+ '★'.repeat(stars):({short:'Fuera del círculo',long:'Te pasaste',fall:'Caíste al vacío',broken:'Se rompió la botella'})[b.state];
  const dx=l.goal-b.u, ds=end+1.18-b.s;
  const lateral=Math.abs(dx)>Math.abs(ds)&&['short','long'].includes(b.state);
  if(lateral)$('title').textContent='A un lado del círculo';
  $('detail').textContent=lateral?(dx>0?'Apuntá un poco más a la izquierda.':'Apuntá un poco más a la derecha.'):win&&practice?'Práctica completada · Sin premios':win?'+'+(50+b.bonus)+' monedas · Mejor racha ×'+save.best:({short:'Ajustá la dirección y soltá el freno antes.',long:'Frená al llegar al último escalón.',fall:'Apuntá hacia el centro del camino.',broken:'Probá con menos fuerza.'})[b.state];
  if(b.state==='broken'&&!save.muted&&ctx)impact(ctx,'glass',3,l.audio);
  const frames=Array.from({length:Math.min(poseCount,poses.length)},(_,i)=>poses[(Math.max(0,poseCount-poses.length)+i)%poses.length]);
  for(let i=0;i<18;i++)frames.push({...frames.at(-1),state:b.state,
    sounds:!i&&!save.muted&&b.state==='broken'?[['glass',3,l.audio]]:[]});
  let clipClock=0;
  tools.result(b,inputs,frames,(pose,i)=>{
    if(!i)clipClock=elapsed;
    const mask=balloons.map(item=>item.o.visible);
    balloons.forEach(({o},k)=>o.visible=!(pose.hidden&(1<<k)));
    draw(pose,clipClock+i*.05,.05,true);
    balloons.forEach(({o},k)=>o.visible=mask[k]);
    return canvas;
  });
  revealAt=b.state==='broken'&&!reduced?elapsed+1.1:0;
  $('result').hidden=!!revealAt;$('again').hidden=false;$('next').hidden=!win;
  $('next').textContent=practice?'Volver al circuito':index===levels.length-1?'Volver a la primera':'Siguiente curva →';
  $('hint').textContent=win?'Circuito · '+save.stars.reduce((a,b)=>a+b,0)+' / '+levels.length*3+' ★':'R para reintentar';
  hud();
}
$('next').onclick=()=>navigate(practice?unlocked:(index+1)%levels.length);
$('reset').onclick=$('again').onclick=reset;
function photo(){
  const active=document.body.classList.toggle('photo');
  release();
  if(active){
    arrow.visible=guide.visible=false;
    if(!lost&&renderGate.ready()){
      renderer.render(scene,camera);
      renderGate.submitted();
    }
  }
}
$('photo').onclick=photo;
function release(){
  drag=null;
  braking=false;
  hud();
}
$('routes').addEventListener('close',()=>document.activeElement?.blur());
function shoot(){
  // Record input immediately. The simulation clock waits for the renderer.
  if(b.state!=='aim')return;
  if(!save.muted&&window.AudioContext){ctx??=new AudioContext();ctx.resume()}
  stats.shot();
  inputs={v:1,i:index,p:power,a:angle,keys:[]};
  b=launch(power,angle);note(240);$('hint').textContent='Mantené el botón derecho para frenar · Soltá para seguir';hud();
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
  if(document.body.classList.contains('photo')){photo();return}
  if(!e.isPrimary||e.button!==(b.state==='roll'?2:0))return;
  document.activeElement?.blur();
  canvas.setPointerCapture(e.pointerId);
  if(b.state==='aim')drag={x:e.clientX,y:e.clientY};
  else if(b.state==='roll'){braking=true;hud()}
};
canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return;
  power=Math.round(100*T.MathUtils.clamp((e.clientY-drag.y)/Math.min(245,innerHeight*.36),.02,1))/100;
  angle=T.MathUtils.clamp((drag.x-e.clientX)/Math.min(780,innerWidth*1.6),-.24,.24);hud();
};
canvas.onpointerup=e=>{if(!e.isPrimary)return;if(drag&&e.clientY-drag.y>6)shoot();release()};
canvas.onpointercancel=canvas.onlostpointercapture=release;
addEventListener('blur',release);
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'&&document.body.classList.contains('photo'))return photo();
  if(document.body.classList.contains('photo')||e.target.closest('a,button')&&e.key==='Enter')return;
  if(e.code==='Space'&&e.target.closest('a,button')&&e.target.matches(':focus-visible'))return;
  if(e.code==='Space'){
    e.preventDefault();if(e.repeat)return;
    if(b.state==='aim')shoot();else {braking=true;hud()}
  }
  if(e.code==='KeyR')reset();
  if(b.state==='aim'){
    power=T.MathUtils.clamp(power+.02*((e.key==='ArrowUp')-(e.key==='ArrowDown')),.02,1);
    angle=T.MathUtils.clamp(angle+.005*((e.key==='ArrowLeft')-(e.key==='ArrowRight')),-.24,.24);
  }
  hud();
});
addEventListener('keyup',e=>{if(e.code==='Space')release()});
const recovery=document.createElement('div');
recovery.setAttribute('role','status');
recovery.style.cssText='position:fixed;z-index:50;top:20%;left:50%;transform:translateX(-50%);border-radius:14px;background:#0a2420ed;color:#fff2d3;padding:14px 22px;pointer-events:none';
recovery.textContent='Recuperando gráficos… El tiro queda en pausa.';
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();lost=true;
  document.body.append(recovery);
});
canvas.addEventListener('webglcontextrestored',()=>{
  lost=false;quality=.75;resize();prev=performance.now();recovery.remove();
  if(document.body.classList.contains('photo'))renderer.render(scene,camera);
});
const sparks=Array.from({length:18},()=>shape(scene,ball,amber,0,0,0,.041,.055,.018));
function tick(){
  if(Boolean(inputs.keys.length%2)!==braking)inputs.keys.push(stepNumber);
  stepNumber++;
  advance(track,b,braking,(surface,force)=>{
    art.impact(force);
    if(!save.muted&&clipHits.length<4)clipHits.push([surface,force,l.audio]);
    if(!save.muted&&ctx)impact(ctx,surface,force,l.audio);
  });
  b.best=Math.max(b.best||0,b.combo);
  balloons.forEach(({o,u,s},i)=>{
    if(o.visible&&!b.falling&&Math.abs(b.s-s)<.21&&Math.abs(b.u-u)<.64&&Math.abs(b.y-o.position.y)<.39){
      b.popped.add(i);o.visible=false;b.bonus+=10;note(1200);
      sparks.slice(i*6,i*6+6).forEach(p=>{p.visible=true;p.position.copy(o.position);p.userData.time=elapsed});
    }
  });
  recordFrame();
  if(stepNumber%6===0||b.state!=='roll')remember();
  if(b.state==='broken'&&!reduced){
    replay=Math.min(240,count);b.state='replay';
    $('hint').textContent='Repetición · Últimos dos segundos';
    $('meter').hidden=true;
    for(const o of sparks)o.visible=false;
  }else if(b.state!=='roll')finish();
  else if(b.elapsed%0.1<dt)hud();
}
let prev=performance.now(),slow=0,fast=0;
const dialogs=Array.from(document.querySelectorAll('dialog'));

function adapt(delta){
  if(delta>.032){slow++;fast=0}
  else if(delta<.019){fast++;slow=Math.max(0,slow-1)}
  if(slow>24||fast>240){
    const next=Math.max(.75,Math.min(devicePixelRatio,1,quality+(slow>24?-.25:.25)));
    fast=slow=0;
    if(next!==quality){quality=next;resize()}
  }
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function frame(t){
  requestAnimationFrame(frame);
  const delta=Math.min(renderGate.software?.25:.1,(t-prev)/1000);prev=t;
  if(lost||dialogs.some(d=>d.open)||document.hidden||document.body.classList.contains('photo'))return;
  adapt(delta);
  elapsed+=delta;acc+=replay?delta*.7:delta;
  while(acc>=dt){if(b.state==='roll')tick();else if(replay)replayTick();acc-=dt}
  if(revealAt&&elapsed>=revealAt){revealAt=0;$('result').hidden=false}
  draw(b,elapsed,delta,false);
  stats.frame(b.state==='roll');
}
function draw(b,elapsed,delta,exporting){
  const y=-track.step(b.s)*rise, aiming=b.state==='aim';
  place(bottle,b.u,b.s,b.y);roll.rotation.x=b.spin;bottle.visible=b.state!=='broken';
  art.frame(b,elapsed,delta,y,reduced);
  animateEvent(b,elapsed,reduced);
  bridge.position.y=reduced?0:-Math.min(16,Math.max(0,b.s-depth*8-.35)**2);
  if(l.event==='party'&&!reduced){
    const dim=Math.exp(-((b.s-end*.48)**2));
    sun.intensity=2.1-1.95*dim;
    sky.intensity=1.8-1.52*dim;
  }
  shadow.visible=!b.falling&&bottle.visible;
  shadow.position.set(bottle.position.x,y+.008,bottle.position.z);shadow.rotation.order='YXZ';shadow.rotation.y=bottle.rotation.y;
  hand.visible=aiming||b.elapsed<.22;place(hand,0,-1.29-(aiming?power*.21:b.elapsed*2),.23);
  guide.visible=aiming;
  if(aiming)aimGuide();
  arrow.visible=aiming;place(arrow,0,-.58,.033);arrow.rotation.y=angle;arrow.scale.z=.34+power*.26;
  ink.color.set(power<.45?0x56f5bc:power<.75?0xffdb42:0xff514b);
  balloons.forEach(({o,s},i)=>{o.position.y=-track.step(s)*rise+.39+.05*Math.sin(elapsed*2+i)});
  if(!exporting)sparks.forEach((o,i)=>{if(o.visible){
    const age=elapsed-o.userData.time;o.visible=age<.5;
    o.position.x+=delta*Math.cos(i*2);o.position.z+=delta*Math.sin(i*2);o.position.y+=delta*(2-6*age);
  }});
  fox.position.y=floor+(b.state==='win'?.32*Math.abs(Math.sin(elapsed*6)):0);
  fox.rotation.z=b.falling?.45:.08*Math.sin(elapsed*2);
  const lamp=lamps[Math.min(lamps.length-1,Math.floor(track.step(b.s)/4))];
  warm.position.copy(lamp.position);warm.position.y+=1.1;
  warm.intensity=reduced?7:7+.55*Math.sin(elapsed*11);
  if(!reduced&&l.weather==='storm'&&l.event!=='party')sky.intensity=1.7+.85*Math.pow(Math.max(0,Math.cos(elapsed*.95)),120);
  const path=Math.min(end,Math.max(0,b.s)), follow=b.falling?b.y:-path*rise/depth;
  const p=point(b.u*.48,b.s), lead=path+l.camera*.52;
  // Smooth the camera across straight-to-arc transitions.
  const heading=(point(0,lead-.55).yaw+2*point(0,lead).yaw+point(0,lead+.55).yaw)/4;
  const dist=camera.aspect<.85?3.45:2.85;
  camera.position.set(p.x-dist*Math.sin(heading),follow+2.45,p.z-dist*Math.cos(heading));
  const look=point(b.u*.48,b.s+l.camera);
  camera.lookAt(look.x,follow-.18,look.z);
  if(b.state==='broken'&&!reduced){
    const k=Math.min(1,Math.max(0,1-(revealAt-elapsed-.82)/.28));
    const f=point(b.u,b.s+Math.min(.95,(b.v||0)*Math.max(0,elapsed-revealAt+1.1)*.28));
    camera.position.lerp(new T.Vector3(f.x-1.25*Math.sin(f.yaw),b.y+1.28,f.z-1.25*Math.cos(f.yaw)),k);
    camera.lookAt(look.x+(f.x-look.x)*k,follow-.18+(b.y-follow+.04)*k,look.z+(f.z-look.z)*k);
  }
  if(index&&!reduced&&!exporting){
    for(let i=1;i<drops.length;i+=3){
      drops[i]-=delta*(l.weather==='snow'?1.4:l.weather==='storm'?6:.23);
      if(drops[i]<-10)drops[i]+=20;
    }
    weatherGeometry.attributes.position.needsUpdate=true;
  }
  if(exporting||renderGate.ready()){
    renderer.render(scene,camera);
    if(!exporting)renderGate.submitted();
  }
}
reset();requestAnimationFrame(frame);
