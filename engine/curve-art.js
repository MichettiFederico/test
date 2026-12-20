import {createBreak,fractureRandom} from './fracture.mjs';
import {createFluid} from './fluid.mjs';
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

export function details({scene,roll,glass,bottle,metal,label,glow,track,profile}){
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const c=cv.getContext('2d'),sky=c.createLinearGradient(0,0,0,256);
  for(const [p,col] of [[0,'#fff7e3'],[.4,'#acdbff'],[.52,'#2a2543'],[1,'#785940']])sky.addColorStop(p,col);
  c.fillStyle=sky;c.fillRect(0,0,512,256);
  c.fillStyle='#ffffff';
  for(const x of [16,39,170,337,402])c.fillRect(x,38,x===170?34:9,135);
  const env=new T.CanvasTexture(cv);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;
  metal.envMap=glass.envMap=env;metal.envMapIntensity=1.55;
  glass.envMapIntensity=1.25;glass.opacity=.24;glass.depthWrite=false;
  glass.roughness=.085;glass.clearcoatRoughness=.055;glass.side=T.DoubleSide;
  const dummy=new T.Object3D(),ribs=new T.InstancedMesh(new T.BoxGeometry(.053,.004,.006),metal,36);
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18;
    dummy.position.set(.492,.079*Math.cos(a),.079*Math.sin(a));dummy.rotation.x=a;
    dummy.updateMatrix();ribs.setMatrixAt(i,dummy.matrix);
  }
  roll.add(ribs);dummy.rotation.x=0;
  const seal=document.createElement('canvas');seal.width=768;seal.height=128;
  const ink=seal.getContext('2d'),texture=new T.CanvasTexture(seal);
  texture.wrapS=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;label.material.map=texture;
  const flecks=new T.InstancedMesh(new T.SphereGeometry(1,8,6),glow(0xe2fffa),26);
  for(let i=0;i<26;i++){
    const x=-.398+(i*37%100)*.00535,a=i*2.39;
    dummy.position.set(x,.16*Math.cos(a),.16*Math.sin(a));
    dummy.scale.setScalar(.002+i%5*.00096);dummy.updateMatrix();flecks.setMatrixAt(i,dummy.matrix);
  }
  roll.add(flecks);
  const core=new T.Group();core.rotation.z=-Math.PI/2;bottle.add(core);
  const plane=new T.Plane(new T.Vector3(0,-1,0),.04);
  const inner=[[.001,-.459],[.125,-.457],[.147,-.433],[.147,.156],[.139,.201],[.118,.233],
    [.081,.266],[.057,.304],[.047,.35],[.046,.435],[.001,.442]].map(([r,y])=>new T.Vector2(r,y));
  const fluid=createFluid(T,core,inner,.16,plane,'water');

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
  let brokenGlass=null,tilt=0,style=0,previous=0,velocity=0,impulse=0;
  function breakBottle(b){
    const yaw=bottle.rotation.y,origin=bottle.position.clone(),s0=b.s;
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    const forward=new T.Vector3(sin,0,cos),axle=new T.Vector3(cos,0,-sin);
    function ground(x,z){
      // Project onto the local arc near the strike, keeping different turns separate.
      let s=s0+(x-origin.x)*sin+(z-origin.z)*cos;
      for(let j=0;j<2;j++){
        const p=track.point(0,s);
        s+=(x-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw);
      }
      const frame=track.point(0,s),step=track.step(s);
      const u=(x-frame.x)*Math.cos(frame.yaw)-(z-frame.z)*Math.sin(frame.yaw);
      const [left,right]=track.bounds(step);
      return u<left||u>right?-Infinity:-step*rise;
    }
    const speed=b.v||0;
    const material=track.level.special[track.step(b.s)];
    const surface=material==='carpet'?.39:material==='wax'?1.08:.92;
    return createBreak(T,{root:scene,surface,rng:fractureRandom(Math.floor(s0*1e6+b.spin*1e5)),origin,q:bottle.quaternion.clone().multiply(roll.quaternion),
      offset:new T.Vector3(0,-.16,0),normal:new T.Vector3(0,1,0),
      velocity:forward.multiplyScalar(speed),spin:axle.multiplyScalar(speed/.16),
      profile,radius:.16,tint:collection[style][2],liquid:collection[style][3],
      cap:{color:metal.color,x:.492,h:.071,r:.079},label:{map:texture,x:-.156,width:.158},
      thick:style===3,fizz:style===1,energy:Math.max(.85,speed*.24),env,ground,
      gravity:9.81,low:navigator.hardwareConcurrency<=4});
  }
  return {
    style(i){
      style=i;
      const [,,tint,color,band]=collection[i];
      fluid.setStyle(['water','cherry','moon','honey','nebula','glow'][i]);
      glass.color.set(tint);
      metal.color.set([0xeab451,0xdc314b,0xbce4ff,0xf1ac31,0xc091ff,0x68efbb][i]);
      label.material.color.set(0xffffff);
      ink.fillStyle='#'+band.toString(16).padStart(6,'0');ink.fillRect(0,0,768,128);
      ink.fillStyle=i<3?'#'+color.toString(16).padStart(6,'0'):'#ffe29c';
      ink.font='bold 92px sans-serif';ink.textAlign='center';ink.textBaseline='middle';
      for(let j=0;j<4;j++)ink.fillText(['❄','●','☾','⬢','✦','✧'][i],96+j*192,68);
      ink.fillRect(0,7,768,4);ink.fillRect(0,117,768,4);texture.needsUpdate=true;
      flecks.count=[26,22,12,0,8,16][i];
    },
    impact(force){impulse=Math.min(1,force*.21)},
    frame(b,t,delta,y,reduced){
      const honey=style===3;
      if(b.state==='aim'||reduced||b.elapsed<previous){
        tilt=velocity=impulse=0;
      }
      previous=b.elapsed;
      const broken=b.state==='broken';

      cracks.visible=b.hp<80;flaws.setDrawRange(0,b.hp<40?96:48);
      const step=Math.min(.05,delta)/4;
      for(let k=0;k<4;k++){
        velocity+=step*(-(honey?34:100)*tilt-(honey?10:4)*velocity);
        tilt+=velocity*step;
      }
      velocity+=impulse*(honey?.18:.86);impulse=0;
      plane.normal.set(tilt,-1,tilt*1.7).applyQuaternion(bottle.quaternion).normalize();
      plane.constant=-plane.normal.dot(bottle.position)+[.024,.046,.018,.042,.035,.03][style];
      fluid.update(reduced?0:t);
      if(!broken){brokenGlass?.dispose();brokenGlass=null;return}
      if(!brokenGlass){
        brokenGlass=breakBottle(b);brokenGlass.startTime=t;
        if(reduced)brokenGlass.update(1.5);
      }
      brokenGlass.update(delta*(t-brokenGlass.startTime<.46?.48:1));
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
