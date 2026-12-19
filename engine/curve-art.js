import {crossing,depth,rise} from './curve-run.js';
const T=window.__3.THREE;
export const collection=[
  ['Agua de glaciar',0,0x83eadb,0x007987,0xfcebc4],
  ['Soda de cereza',2,0xffacbc,0xad144e,0xffe2d1],
  ['Cristal de luna',5,0xa4d2ff,0x2c4cba,0xd9eeff],
  ['Miel dorada',10,0xffe184,0xcd6506,0x3a2540],
  ['Nebulosa',17,0xc9a0ff,0x7138d2,0x302958],
  ['Aurora boreal',25,0x8affad,0x008565,0x193560]
];

export function grain(wood){
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#f6e8d8';ctx.fillRect(0,0,256,256);
  for(let i=0;i<470;i++){
    ctx.strokeStyle=i%3?'#84471e1c':'#ffffff66';
    ctx.lineWidth=.3+(i%11)*.07;ctx.beginPath();
    const y=i*71%256;
    ctx.moveTo(0,y);ctx.bezierCurveTo(88,y+Math.sin(i)*6,166,y-Math.sin(i)*6,256,y);ctx.stroke();
  }
  for(let i=0;i<256;i+=64){ctx.fillStyle='#63382755';ctx.fillRect(0,i,256,1)}
  const map=new T.CanvasTexture(cv);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;wood.map=map;
}

export function details({scene,roll,glass,bottle,liquid,label,mesh,group,ball,mat,glow}){
  // A small studio reflection map keeps highlights readable even on the night routes.
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;
  const c=cv.getContext('2d');c.fillStyle='#455575';c.fillRect(0,0,256,128);
  c.fillStyle='#fff8df';for(const x of [12,80,103,186])c.fillRect(x,26,12,67);
  const env=new T.CanvasTexture(cv);env.mapping=T.EquirectangularReflectionMapping;
  glass.envMap=env;glass.envMapIntensity=1.45;glass.opacity=.47;glass.side=T.DoubleSide;
  const flecks=new T.InstancedMesh(ball,glow(0xe2fffa),38),dummy=new T.Object3D();
  bottle.add(flecks);
  const flaws=new T.BufferGeometry(), v=[];
  for(let j=0;j<4;j++){
    let x=j%2?.06:-.36,a=j*1.57;
    for(let k=0;k<12;k++){
      v.push(x,.163*Math.cos(a),.163*Math.sin(a));
      x+=.008+.018*Math.sin(k*32+j);a+=.17;
      v.push(x,.163*Math.cos(a),.163*Math.sin(a));
    }
  }
  flaws.setAttribute('position',new T.Float32BufferAttribute(v,3));
  const cracks=new T.LineSegments(flaws,new T.LineBasicMaterial({color:0xf7ffff}));
  roll.add(cracks);
  const chips=new T.InstancedMesh(new T.TetrahedronGeometry(1),mat(0xb6ecff),42);
  const drops=new T.InstancedMesh(ball,liquid.material,42);
  scene.add(chips,drops);
  const puddle=mesh(scene,new T.CircleGeometry(1,32),liquid.material);
  puddle.rotation.x=-Math.PI/2;
  let start=null,tilt=0;
  return {
    style(i){
      const [,,tint,fluid,band]=collection[i];
      glass.color.set(tint);liquid.material.color.set(fluid);label.material.color.set(band);
    },
    impact(force){tilt=Math.min(.055,force*.015)},
    frame(b,t,delta,y,reduced){
      if(b.state==='aim'){start=null;tilt=0}
      const broken=b.state==='broken';
      chips.visible=drops.visible=puddle.visible=broken;
      cracks.visible=b.hp<80;flaws.setDrawRange(0,b.hp<40?96:48);
      tilt*=Math.exp(-3*delta);
      liquid.rotation.z=-Math.PI/2+(reduced?0:(.012+tilt)*Math.sin(14*b.elapsed));
      for(let i=0;i<38;i++){
        const dew=i>=15,a=i*2.39+(dew?b.spin:0);
        const size=dew?.009:.006+.004*Math.sin(i*38);
        dummy.position.set(-.426+(i*37%60)*.01,dew?.162*Math.cos(a):-.11+((i*.17+t*.065)%.16),dew?.162*Math.sin(a):.052*Math.cos(a));
        dummy.scale.setScalar(size);dummy.updateMatrix();flecks.setMatrixAt(i,dummy.matrix);
      }
      flecks.instanceMatrix.needsUpdate=true;
      if(!broken){start=null;return}
      start??=t;
      const age=reduced?1.4:Math.max(0,Math.min(1.4,t-start));
      puddle.position.copy(bottle.position);puddle.position.y=y+.009;
      puddle.scale.set(.51*Math.min(1,age*3),.24*Math.min(1,age*3),1);
      for(let i=0;i<42;i++){
        const a=i*2.4+b.spin, k=.35+(i%8)*.12, time=Math.min(.72,age);
        dummy.position.copy(bottle.position);
        dummy.position.x+=Math.sin(a)*k*time;dummy.position.z+=Math.cos(a)*time*k;
        dummy.position.y=Math.max(y+.024,b.y+time*(1.2+k*1.5)-4.9*time*time);
        dummy.rotation.set(a,time*9,a*4);dummy.scale.set(.045,.016,.084);
        dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix);
        dummy.position.y-=.04;dummy.position.x+=.11*Math.cos(a);
        dummy.scale.setScalar(.026);dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);
      }
      chips.instanceMatrix.needsUpdate=drops.instanceMatrix.needsUpdate=true;
    }
  };
}

export function events({l,track,group,mesh,shape,place,ball,cube,cream,dark,glow,mat,fox}){
  const {event}=l, s=track.end*.48, y=-track.step(s)*rise;
  const item=group(),pink=mat(0xfb5772);
  if(event==='robot'){
    mesh(item,new T.CylinderGeometry(.26,.26,.13,32),dark,0,.07,0);
    mesh(item,new T.CylinderGeometry(.23,.23,.03,32),cream,0,.15,0);
    shape(item,ball,glow(0x38ffd2),0,.18,0,.064,.02,.064);
  }
  if(event==='ball'){
    shape(item,ball,pink,0,.18,0,.18,.18,.18);
    mesh(item,new T.TorusGeometry(.18,.013,6,24),cream,0,.18,0);
  }
  let hinge;
  if(event==='cat'){
    const beam=mat(0x553326),panel=mat(0xaa5938),brass=glow(0xffce64);
    const door=place(group(),0,s-1.6,-track.step(s-1.6)*rise);
    for(const side of [-1,1]){
      shape(door,cube,beam,side*1.63,1.65,0,.16,3.3,.22);
      shape(door,cube,beam,side*.84,3.68,0,2.05,.18,.22).rotation.z=-side*.57;
    }
    hinge=group(door);hinge.position.x=-1.54;
    shape(hinge,cube,panel,1.52,1.55,0,3.04,3.1,.085);
    for(const x of [.8,2.23])shape(hinge,cube,beam,x,1.62,-.06,1.2,2.57,.06);
    shape(hinge,ball,brass,2.77,1.28,-.15,.095,.095,.095);
    place(item,1.23,s,y);
    shape(item,ball,dark,0,.24,0,.2,.28,.16);
    shape(item,ball,dark,0,.54,0,.24,.2,.2);
    for(const side of [-1,1]){
      mesh(item,new T.ConeGeometry(.09,.2,4),dark,.15*side,.72,0);
      shape(item,ball,glow(0xfed661),.09*side,.56,-.18,.035,.043,.02);
    }
    shape(item,ball,cream,-.19,.3,-.15,.06,.08,.15);
  }
  const guests=[];
  if(event==='party'){
    for(let i=0;i<8;i++){
      const person=place(group(),(i%2?1:-1)*1.98,track.end-2+i*.53,-l.steps*rise);
      const shirt=mat([0x49cdca,0xff6955,0xfec046,0xb363ee][i%4]);
      shape(person,cube,dark,0,-.18,0,.55,.36,.6);
      shape(person,ball,shirt,0,.35,0,.16,.36,.14);
      shape(person,ball,mat(i%2?0xcd8251:0xffc397),0,.81,0,.155,.175,.15);
      for(const sign of [-1,1]){
        shape(person,ball,dark,.06*sign,.82,-.14,.018,.024,.014);
        shape(person,ball,shirt,.2*sign,.55,0,.05,.22,.05).rotation.z=-sign*.65;
      }
      guests.push(person);
    }
  }
  return (b,t,reduced)=>{
    if(event==='ball'||event==='robot'){
      place(item,crossing(l,b.elapsed),s,y);
      if(event==='ball')item.rotation.z=5*b.elapsed;
    }
    if(hinge)hinge.rotation.y=-1.68*(reduced?1:Math.min(1,Math.max(0,(b.s-s+5)/2.65)));
    if(event==='cat')item.rotation.z=Math.abs(b.s-s)<1?.6:.06*Math.sin(t);
    if(!reduced)guests.forEach((o,i)=>o.position.y=-l.steps*rise+(b.state==='win'?.22*Math.abs(Math.sin(t*6+i)):0));
    fox.rotation.y=track.point(0,track.end).yaw+Math.atan2(l.goal-b.u,Math.max(1,track.end+2-b.s));
  };
}
