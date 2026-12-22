import {renderQueue} from './render-queue.mjs';
import {fields,defaults,valid,at,branch,start,advance,verify,floor,dt} from './lab-run.mjs';
const T=window.__3.THREE,$=id=>document.getElementById(id),stage=$('stage'),lab=location.search==='?lab';
let c=defaults(),locked=false,proof=null,run,drag=null,power=0,angle=0,braking=false,keys=[],active=false,overview=false,elapsed=0;
const key=lab?'pf.sandbox':'pf.creator';
try{
 const old=JSON.parse(localStorage.getItem(key));
 if(valid(old)&&(lab||old.count===1))c=old;
 if(location.hash&&location.hash.length<5000){
   const data=JSON.parse(atob(location.hash.slice(1)));
   if(!verify(data))throw Error();
   c=data[0];locked=true;proof=data;
 }
}catch{if(location.hash)$('message').textContent='Enlace inválido · Probá tu propio nivel'}
$('title').textContent=locked?'Reto privado':lab?'Laboratorio de Milo':'Editor de niveles';
const controls={};
for(const [k,[title,lo,hi]] of Object.entries(fields)){
 if(!lab&&k==='count')continue;
 if(['steps','block','light','count','gravity'].includes(k)&&!(k==='gravity'&&lab)){
   const h=document.createElement('h2');h.textContent=({steps:'Escalera',block:'Peligros y meta',light:'Ambiente',count:'Experimento',gravity:'Física'})[k];$('controls').append(h);
 }
 const row=document.createElement('label');row.textContent=title;
 const input=controls[k]=document.createElement(Array.isArray(lo)?'select':'input');
 if(Array.isArray(lo))lo.forEach((s,i)=>input.add(new Option(s,i)));
 else {input.type='number';input.min=lo;input.max=hi}
 input.value=c[k];input.disabled=locked;
 input.onchange=()=>{
   c[k]=Math.max(+input.min||0,Math.min(+input.max||input.length-1,Math.round(+input.value||0)));
   c.where=Math.min(c.where,c.steps);input.value=c[k];controls.where.value=c.where;
   proof=null;try{localStorage.setItem(key,JSON.stringify(c))}catch{}
   reset();
 };
 row.append(input);$('controls').append(row);
}
$('clear').hidden=locked;$('clear').onclick=()=>{try{localStorage.removeItem(key)}catch{}location.reload()};
$('link').hidden=lab&&!locked;
const renderer=new T.WebGLRenderer({canvas:stage,antialias:true});
const gate=renderQueue(renderer);
renderer.setPixelRatio(gate.software?.54:Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=!gate.software;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.025,130);
const sun=new T.DirectionalLight(0xffebc2,2.5);
sun.position.set(8,13,-6);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:65});sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;
const sky=new T.HemisphereLight(0xfff5e3,0x73675a,1.7),root=new T.Group();scene.add(sun,sky,root);
let objects=[],steps=[],vases=[],obstacle,particles,center,extent;
function item(geo,color,parent=root,alpha=1){
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.38,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));
 o.castShadow=o.receiveShadow=true;parent.add(o);return o;
}
const box=(g,w,h,d,color,x,y,z,alpha)=>{const o=item(new T.BoxGeometry(w,h,d),color,g,alpha);o.position.set(x,y,z);return o};
function place(o,s,y,x=0,side=run.side){
 const a=at(c,s,side);
 o.position.set(a.x+x*Math.cos(a.yaw),y,a.z-x*Math.sin(a.yaw));o.rotation.y=a.yaw;
}
function build(){
 root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});root.clear();
 steps=[];objects=[];vases=[];obstacle=particles=null;
 const d=c.depth/100,n=c.steps;
 scene.background=new T.Color([0xf2b983,0x12233c,0x9bcfdb][c.light]);scene.fog=new T.FogExp2(scene.background,.028);
 sun.intensity=[2.5,1.25,3][c.light];sky.intensity=c.light===1?.85:1.6;
 const plank=[0x995432,0x80dbdc,0x8a3345,0xcceaf2][c.mat];
 for(let i=0;i<=n+1;i++)for(const side of branch(c)&&i>0&&i<=n?[-1,1]:[1]){
   const g=new T.Group();root.add(g);
   const s=!i?-2/d:i>n?n+2/d:i-.5,len=i===0||i>n?4:d;
   place(g,s,floor(c,i),0,side);
   const w=c.shape===2?2.72:3.2;
   const tile=box(g,w,.18,len+.025,plank,0,-.09,0,c.mat===1?.56:1);
   steps.push({g,i,y:g.position.y,tile,side});
   box(g,w,.035,.04,side===1&&branch(c)?0xe8c170:0xffe3b9,0,-.025,-len/2);
   for(const dir of [-1,1]){
     if(c.wall===0||c.wall===(dir===1?1:2)){
       box(g,.06,.73,len,0x245c55,dir*w/2,.32,0,.5);
       box(g,.092,.055,len,0xffd480,dir*w/2,.7,0);
     }
     if(c.shape===6)box(g,.025,4,.025,0x2d3839,dir*1.52,2,0);
   }
   if(c.shape===7&&i%6===0){
     const paint=[0x407769,0x995d45,0x496894][i/6%3];
     for(const dir of [-1,1]){
       box(g,.25,5,6*d,paint,dir*2,1.2,d*2);
       box(g,.35,1.4,1.6,0xffdaa1,dir*1.94,1.1,d*2);
     }
     box(g,4,.2,6*d,paint,0,3.6,2*d);
   }
   if(c.shape===4)for(let j=-6;j<=6;j++)box(g,.01,.012,len,0x203632,j*.23,0,0);
 }
 const ring=item(new T.RingGeometry(.51,.62,64),0xffdf65);
 place(ring,n+2/d,floor(c,n)+.012,c.goal/100);ring.rotateX(-Math.PI/2);ring.material.emissive.setHex(0x946411);
 if(c.block)obstacle=item(new T.SphereGeometry(.24,16,14),0xef796a);
 if(c.fragile)for(let j=0;j<3;j++){
   const s=n*.7+j*.32/d;
   const o=item(c.fragile===1?new T.CylinderGeometry(.115,.16,.38,14):new T.BoxGeometry(.42,.42,.09),[0xffca59,0xdb735c,0x39ae8e][j]);
   place(o,s,floor(c,Math.ceil(s))+.2);vases.push(o);
 }
 const bounds=new T.Box3().setFromObject(root);center=bounds.getCenter(new T.Vector3());extent=bounds.getSize(new T.Vector3()).length();
 if(c.sky){
   const pts=Array.from({length:750},()=>center.clone().add(new T.Vector3((Math.random()-.5)*24,Math.random()*24-12,(Math.random()-.5)*30)));
   particles=new T.Points(new T.BufferGeometry().setFromPoints(pts),new T.PointsMaterial({color:0xffffff,size:c.sky===1?.05:.022}));
   root.add(particles);
 }
 for(const b of run.balls){
   const g=new T.Group(),spin=new T.Group();root.add(g);g.add(spin);
   const color=[0x2aa783,0xca7b2c,0xbacdd7][c.bottle];
   const shell=item(new T.LatheGeometry([[0,-.34],[.12,-.34],[.15,-.31],[.15,.14],[.14,.19],[.065,.26],[.065,.34],[0,.34]].map(p=>new T.Vector2(...p)),28),color,spin,c.bottle===2?1:.64);
   shell.rotation.z=Math.PI/2;
   const cap=item(new T.CylinderGeometry(.07,.07,.06,16),0xffcb66,spin);cap.rotation.z=Math.PI/2;cap.position.x=-.35;
   const label=item(new T.CylinderGeometry(.152,.152,.14,28),0xffedc3,spin);label.rotation.z=Math.PI/2;
   const fill=item(new T.CylinderGeometry(.132,.132,.44,24),0x165249,g);fill.rotation.z=Math.PI/2;fill.position.x=.08;fill.scale.z=c.fill/100;fill.position.y=-.132*(1-c.fill/100);
   objects.push({g,spin});
 }
}
function reset(){
 active=false;drag=null;braking=false;power=angle=elapsed=0;keys=[];
 run=start(c,0,0);build();$('link').disabled=!proof;$('link').textContent=proof?'Copiar enlace privado':'Superá el nivel para compartir';
 $('route').textContent=fields.shape[1][c.shape]+' · '+c.steps+' escalones'+(branch(c)?c.shape===1?' · Apuntá a la izquierda para el bonus':' · 55% o más para el bonus':'');
 $('message').textContent='Arrastrá hacia abajo y soltá';
}
$('retry').onclick=reset;
$('view').onclick=()=>{overview=!overview;$('view').textContent=overview?'Seguir botella':'Vista general'};
$('link').onclick=async()=>{
 if(!proof||!verify(proof))return;
 const url=new URL('milo.html',location.href);url.hash=btoa(JSON.stringify(proof));
 try{await navigator.clipboard.writeText(url.href);$('link').textContent='¡Copiado!'}catch{prompt('Copiá tu enlace',url.href)}
};
stage.oncontextmenu=e=>e.preventDefault();
stage.onpointerdown=e=>{
 if(e.button===2){braking=true;return}
 if(e.button!==0||active)return;
 if(run.over)reset();
 drag=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
 if(active){braking=!!(e.buttons&2);return}
 if(!drag)return;
 power=Math.min(100,Math.max(0,Math.round((e.clientY-drag[1])/3)));
 angle=Math.min(30,Math.max(-30,Math.round((e.clientX-drag[0])/6)));
 $('message').textContent=power+'% · '+angle+'°';
};
stage.onpointerup=e=>{
 if(e.button===2){braking=false;return}
 if(!drag)return;drag=null;if(!power)return;
 active=true;run=start(c,power,angle);overview=false;$('view').textContent='Vista general';build();
};
window.addEventListener('pointerup',()=>braking=false);
window.addEventListener('blur',()=>{braking=false;drag=null});
function finish(){
 active=false;
 $('message').textContent=(run.win?'¡En el círculo!':run.balls[0].health<=0?'Se rompió':run.balls[0].z>c.steps*c.depth/100+2?'Te pasaste':'Probá con más fuerza')+' · '+run.collisions+' choques · +'+run.bonus;
 const data=[c,power,angle,keys];
 if(run.win&&!lab&&verify(data)){proof=data;$('link').disabled=false;$('link').textContent='Copiar enlace privado'}
}
function resize(){
 const {clientWidth:w,clientHeight:h}=stage.parentElement;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
}
let last=0;
function frame(now){
 const delta=Math.min(.08,(now-last)/1000);last=now;
 if(active){
   elapsed+=delta*c.speed/100;
   while(elapsed>=dt&&!run.over){
     if(braking!==!!(keys.length%2))keys.push(run.tick);
     advance(run,braking);elapsed-=dt;
   }
   if(run.over)finish();
 }
 const d=c.depth/100,lead=run.balls.findIndex(b=>!b.done),j=Math.max(0,lead),b=run.balls[j];
 for(const [i,{g,spin}] of objects.entries()){
   const ball=run.balls[i];place(g,ball.z/d,ball.y,ball.x);spin.rotation.x=ball.spin;g.visible=ball.health>0;
 }
 for(const {g,i,y,tile} of steps){
   if(c.shape===5&&i&&i<=c.steps)g.position.y=y-Math.max(0,b.z-i*d-.45)**2;
   if(c.shape===4)tile.material.color.setHSL(.1,.4,.4+.08*Math.cos(i*1.5-now*.006));
 }
 if(obstacle)place(obstacle,c.where-.5,floor(c,c.where)+.24,c.block===3?Math.sin(run.tick/60):c.block===1?.65:-.65);
 vases.forEach((v,i)=>{if(run.broken[i]){v.rotation.x=Math.min(1.55,(run.tick-run.broken[i])*.08);if(c.fragile===1)v.scale.setScalar(Math.max(0,1-v.rotation.x))}});
 if(particles){const p=particles.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)-delta*(c.sky===1?.65:6);p.setY(i,y<center.y-12?y+24:y)}p.needsUpdate=true}
 const pos=objects[j].g.position,yaw=at(c,b.z/d).yaw;
 if(overview){camera.position.copy(center).add(new T.Vector3(.63,.62,-.87).multiplyScalar(extent/Math.min(1,camera.aspect)));camera.lookAt(center)}
 else{
   camera.position.set(pos.x-2.45*Math.sin(yaw),pos.y+1.95,pos.z-2.45*Math.cos(yaw));
   camera.lookAt(pos.x+Math.sin(yaw),pos.y-.4,pos.z+Math.cos(yaw));
 }
 if(gate.ready()){renderer.render(scene,camera);gate.submitted()}requestAnimationFrame(frame);
}
reset();resize();window.addEventListener('resize',resize);requestAnimationFrame(frame);
