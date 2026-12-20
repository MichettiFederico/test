// Voronoi fracture in developed glass coordinates (profile length, circumference).
// Each cell wraps across the seam and remains a single rigid body at the shoulder.
const tau=2*Math.PI;
function cut(poly,a,b,c){
  const out=[];
  if(!poly.length)return out;
  let p=poly.at(-1), d=a*p[0]+b*p[1]-c;
  for(const q of poly){
    const e=a*q[0]+b*q[1]-c;
    if((e>0)!==(d>0)){
      const k=d/(d-e);
      out.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]);
    }
    if(e<=0)out.push(q);
    p=q;d=e;
  }
  return out;
}
export function fractureCells(length,wrap,hit,angle,count,rng=Math.random){
  const seeds=Array.from({length:count},(_,i)=>{
    if(i>=count*.35)return [rng()*length,rng()*wrap];
    const r=(.03+.24*rng())*wrap,a=rng()*tau;
    return [Math.max(0,Math.min(length,hit+r*Math.cos(a))),wrap*(angle/tau+1)+r*Math.sin(a)];
  });
  return seeds.map(([x,y])=>{
    let cell=[[0,y-wrap/2],[length,y-wrap/2],[length,y+wrap/2],[0,y+wrap/2]];
    for(const [u,v] of seeds){
      const dx=u-x, dy=v-y-wrap*Math.round((v-y)/wrap);
      if(!dx&&!dy)continue;
      for(const h of [dy,dy-Math.sign(dy||1)*wrap])
        cell=cut(cell,dx,h,dx*x+h*y+(dx*dx+h*h)/2);
    }
    return cell;
  });
}

// Three moving buffers for the entire shell, exposed edges and torn paper.
export function fractureRandom(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export function createBreak(T,options){
  const {root,origin,q,offset,normal,velocity,spin,profile,radius:R,tint,cap,liquid,
    label,low=false,ground,sound,energy=1,thick=false,fizz=false,sand=false,metal=false,
    gravity=16,wall,surface=1,thickness=.006,env=null,rng=Math.random}=options;
  const V=T.Vector3, up=new V(0,1,0), tmp=new V(), deltaQ=new T.Quaternion();
  const group=new T.Group();root.add(group);
  const bodies=[],spray=[],pools=[],buffers=[];
  const r=(a,b)=>a+(b-a)*rng();
  const local=offset.clone().applyQuaternion(q.clone().invert());
  const wrap=tau*R, len=[0];
  let hit=0,nearest=Infinity;
  profile.forEach(([rad,x],i)=>{
    if(i)len.push(len[i-1]+Math.hypot(rad-profile[i-1][0],x-profile[i-1][1]));
    const dist=Math.hypot(rad-Math.hypot(local.y,local.z),x-local.x);
    if(dist<nearest){nearest=dist;hit=len[i]}
    if(i&&Math.abs(x-profile[i-1][1])>.2&&local.x<=x&&local.x>=profile[i-1][1]){
      hit=len[i-1]+(local.x-profile[i-1][1])/(x-profile[i-1][1])*(len[i]-len[i-1]);nearest=0;
    }
  });
  const angle=Math.atan2(local.z,local.y);
  const speed=Math.min(1.65,Math.max(.65,energy));
  function motion(center,small){
    const arm=center.clone().applyQuaternion(q);
    const radial=arm.clone().sub(offset),near=Math.exp(-radial.length()/(2*R));
    const v=velocity.clone().multiplyScalar(.52).addScaledVector(tmp.crossVectors(spin,arm).clampLength(0,3),.47);
    v.addScaledVector(radial.normalize(),speed*(.25+near)*r(.45,1.7));
    v.addScaledVector(normal,speed*r(.22,1.3)*(.5+near));
    v.addScaledVector(tmp.set(r(-1,1),r(0,1),r(-1,1)),small?.73:.26);
    const body={p:origin.clone().add(arm),q:q.clone(),v,w:spin.clone().multiplyScalar(.42)
      .add(new V(r(-1,1),r(-1,1),r(-1,1)).multiplyScalar(small?24:10)),rest:false,
      axis:new V(0,center.y,center.z).normalize(),height:thickness,bounces:0};
    bodies.push(body);return body;
  }
  function batch(material){
    const data={vertices:[],uv:[],owners:[],material};buffers.push(data);return data;
  }
  const common={side:T.DoubleSide,flatShading:true,envMap:env,envMapIntensity:1.25};
  const pane=batch(new T.MeshStandardMaterial({...common,color:tint,roughness:.095,metalness:.12,
    transparent:true,opacity:.53,depthWrite:false}));
  const rim=batch(new T.MeshStandardMaterial({...common,color:new T.Color(tint).lerp(new T.Color(0xf5ffff),.45),
    roughness:.14,metalness:.24,emissive:tint,emissiveIntensity:.32}));
  const paper=label&&batch(new T.MeshStandardMaterial({side:T.DoubleSide,flatShading:true,map:label.map,roughness:.68,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  function tri(buf,body,center,...points){
    for(const p of points){
      buf.vertices.push(p.x-center.x,p.y-center.y,p.z-center.z);
      buf.owners.push(body);
      if(buf===paper)buf.uv.push(p.u,p.v);
    }
  }
  const cells=metal?[]:fractureCells(len.at(-1),wrap,hit,angle,Math.round((low?28:51)*speed),rng);
  for(const cell of cells){
    if(cell.length<3)continue;
    const faces=[],center=new V();
    let area=0;
    for(let i=1;i<len.length;i++){
      const lo=len[i-1],hi=len[i];
      if(hi-lo<1e-6)continue;
      const poly=cut(cut(cell,-1,0,-lo),1,0,hi);
      if(poly.length<3)continue;
      const [a,x]=profile[i-1],[b,y]=profile[i];
      function point([s,t]){
        const k=(s-lo)/(hi-lo),rad=a+(b-a)*k,theta=t/R;
        const p=new V(x+(y-x)*k,rad*Math.cos(theta),rad*Math.sin(theta));
        p.u=label?.reverse ? .25-t/wrap : .25+t/wrap;p.v=label?(label.reverse?-1:1)*(p.x-label.x)/label.width+.5:0;
        return p;
      }
      const face=poly.map(point);
      for(let j=2;j<face.length;j++){
        const [p,u,v]=[face[0],face[j-1],face[j]];
        const w=new T.Triangle(p,u,v).getArea();
        center.addScaledVector(p,w/3).addScaledVector(u,w/3).addScaledVector(v,w/3);area+=w;
      }
      faces.push({face,poly,lo,hi});
    }
    if(area<1e-6)continue;
    center.divideScalar(area);
    const body=motion(center,area<.009);
    body.size=Math.sqrt(area);
    body.support=faces.flatMap(({face})=>face.map(p=>p.clone().sub(center)));
    if(Math.abs(center.x-profile[0][1])<.045)body.axis.set(1,0,0);
    for(const {face,poly,lo,hi} of faces){
      for(let j=2;j<face.length;j++){
        const pts=[face[0],face[j-1],face[j]];
        tri(pane,body,center,...pts);
        if(paper){
          // Clip the paper band independently, but keep it attached to the glass.
          let band=pts;
          for(const sign of [-1,1]){
            const next=[];
            let p=band.at(-1);
            for(const u of band){
              const d=sign*(p.v-.5)-.5,e=sign*(u.v-.5)-.5;
              if((d>0)!==(e>0)){
                const f=d/(d-e),v=p.clone().lerp(u,f);
                v.u=p.u+f*(u.u-p.u);v.v=sign>0?1:0;next.push(v);
              }
              if(e<=0)next.push(u);
              p=u;
            }
            band=next;
          }
          for(let k=2;k<band.length;k++)tri(paper,body,center,band[0],band[k-1],band[k]);
        }
      }
      for(let j=0;j<face.length;j++){
        const k=(j+1)%face.length;
        if([lo,hi].some(s=>Math.abs(poly[j][0]-s)<1e-7&&Math.abs(poly[k][0]-s)<1e-7))continue;
        const p=face[j],u=face[k],a=p.clone().addScaledVector(body.axis,-thickness),b=u.clone().addScaledVector(body.axis,-thickness);
        tri(rim,body,center,p,u,b);tri(rim,body,center,p,b,a);
      }
    }
  }
  for(const buf of buffers){
    if(!buf.vertices.length)continue;
    const geo=new T.BufferGeometry();
    buf.position=new T.BufferAttribute(new Float32Array(buf.vertices.length),3).setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',buf.position);
    if(buf.uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(buf.uv,2));
    const mesh=new T.Mesh(geo,buf.material);mesh.frustumCulled=false;group.add(mesh);
  }
  if(cap){
    const lid=motion(new V(cap.x,0,0),false);
    lid.axis.set(1,0,0);lid.height=cap.h/2;lid.size=cap.r*2;
    lid.mesh=new T.Mesh(new T.CylinderGeometry(cap.r,cap.r,cap.h,20).rotateZ(Math.PI/2),
      new T.MeshStandardMaterial({color:cap.color,roughness:.33,metalness:.32,envMap:env}));
    group.add(lid.mesh);
  }
  // A fan of connected jets. Droplets stretch along velocity until contact.
  const dummy=new T.Object3D(), liquidColor=new T.Color(liquid??0xffffff);
  function instances(geo,mat,count){
    const m=new T.InstancedMesh(geo,mat,count);
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m);return m;
  }
  const count=liquid==null?0:Math.round((low?.45:1)*(sand?220:thick?55:fizz?156:115));
  const drops=count&&instances(new T.SphereGeometry(1,low?5:8,low?4:6),
    new T.MeshStandardMaterial({roughness:sand?.96:.05,envMap:env,envMapIntensity:1.65,transparent:!sand,opacity:thick||sand?.94:.66}),count);
  // Deposit fluid on a height field. Equal-height patches join, while an
  // absent step, a riser or a hole cuts the index buffer at its boundary.
  function wetSurface(){
    const n=low?68:116,cell=3.4/n,total=n*n;
    const xyz=new T.BufferAttribute(new Float32Array(total*3),3);
    const normal=new T.BufferAttribute(new Float32Array(total*3),3);
    const rgba=new T.BufferAttribute(new Float32Array(total*4),4);
    const field=new Float32Array(total),indices=new T.BufferAttribute(new Uint16Array(total*6),1);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',xyz);geo.setAttribute('normal',normal);
    geo.setAttribute('color',rgba);geo.setIndex(indices);geo.setDrawRange(0,0);
    const mat=new T.MeshPhysicalMaterial({color:liquidColor,vertexColors:true,roughness:.095,
      envMap:env,clearcoat:1,clearcoatRoughness:.07,transparent:true,alphaTest:.21,depthWrite:false});
    const sheet=new T.Mesh(geo,mat);sheet.frustumCulled=false;group.add(sheet);
    const x0=origin.x-1.7,z0=origin.z-1.25;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=x0+i*cell,z=z0+j*cell,y=ground(x,z);
      xyz.setXYZ(j*n+i,x,Number.isFinite(y)?y+.006:origin.y-20,z);
    }
    let timer=0;
    return dt=>{
      timer+=dt;
      if(!pools.length||timer<1/32)return;
      timer=0;field.fill(0);
      for(const o of pools){
        const cx=(o.x-x0)/cell,cz=(o.z-z0)/cell,rad=o.size/cell;
        const reach=Math.ceil(rad*1.4);
        for(let j=Math.max(1,Math.floor(cz)-reach);j<=Math.min(n-2,cz+reach);j++)
          for(let i=Math.max(1,Math.floor(cx)-reach);i<=Math.min(n-2,cx+reach);i++){
            const k=j*n+i;
            if(Math.abs(xyz.getY(k)-o.y)>.02)continue;
            const dx=(i-cx)/rad,dz=(j-cz)/(rad*o.stretch);
            const w=1-(dx*dx+dz*dz)*.64;
            if(w>0)field[k]+=w*w;
          }
      }
      let count=0;
      for(let k=n+1;k<total-n-1;k++){
        const f=field[k];
        const a=Math.min(1,f*1.75),c=.9+.14*a;
        rgba.setXYZW(k,c,c,c,a*(thick?.9:.69));
        tmp.set(field[k-1]-field[k+1],1.55,field[k-n]-field[k+n]).normalize();
        normal.setXYZ(k,tmp.x,tmp.y,tmp.z);
        if(!(f||field[k+1]||field[k+n]||field[k+n+1]))continue;
        const y=xyz.getY(k);
        if(xyz.getY(k+1)!==y||xyz.getY(k+n)!==y||xyz.getY(k+n+1)!==y)continue;
        const ix=indices.array;
        ix[count++]=k;ix[count++]=k+n;ix[count++]=k+1;
        ix[count++]=k+1;ix[count++]=k+n;ix[count++]=k+n+1;
      }
      indices.needsUpdate=rgba.needsUpdate=normal.needsUpdate=true;geo.setDrawRange(0,count);
    };
  }
  const wet=count&&!sand&&wetSurface();
  const jets=Array.from({length:thick?5:11},(_,i)=>{
    const a=i*2.4, k=(thick?.38:sand?.58:1)*speed;
    const v=new V(Math.cos(a)*r(.65,1.85),r(.28,2.85),Math.sin(a)*r(.65,1.85))
      .multiplyScalar(k).addScaledVector(velocity,.58).addScaledVector(normal,.32);
    const p=new V(r(profile[0][1]*.7,profile.at(-1)[1]*.65),0,0).applyQuaternion(q).add(origin);
    return {v,p};
  });
  for(let i=0;i<count;i++){
    const jet=jets[i%jets.length],foam=fizz&&i%3===0;
    const p=jet.p.clone().add(new V(r(-.055,.055),r(-.075,.025),r(-.05,.05)));
    const v=jet.v.clone().multiplyScalar(r(.42,1.21)).add(new V(r(-.18,.18),r(-.15,.2),r(-.22,.22)));
    if(foam)v.y+=r(.4,1.65);
    if(!thick&&!sand)v.x+=r(-.52,.52);
    spray.push({p,v,foam,size:sand?r(.004,.009):thick?r(.013,.038):r(.004,.022)});
    drops.setColorAt(i,foam?new T.Color(0xfffae9):liquidColor.clone().multiplyScalar(r(.72,1.18)));
  }
  function splash(d,y){
    if(!wet||d.foam)return;
    const {x,z}=d.p;
    let pool=pools.find(o=>Math.abs(o.y-y)<.001&&Math.hypot(o.x-x,o.z-z)<.145);
    if(!pool&&pools.length<(low?14:35)){
      pool={x,z,y,size:.009,target:.025,stretch:r(.58,.9)};
      pools.push(pool);
    }
    if(pool)pool.target=Math.min(.36,Math.hypot(pool.target,d.size*(thick?1.55:3.85)));
  }
  const contact=bodies.length&&instances(new T.CircleGeometry(1,10),
    new T.MeshBasicMaterial({color:0x1b1010,transparent:true,depthWrite:false,opacity:.22}),bodies.length);
  const flecks=metal?null:instances(new T.TetrahedronGeometry(1),
    new T.MeshStandardMaterial({color:0xdaf8ff,envMap:env,metalness:.48,roughness:.09,emissive:0x394b56}),low?32:85);
  const chips=[];
  function chip(p,amount){
    if(!flecks)return;
    for(let i=0;i<amount&&chips.length<flecks.instanceMatrix.count;i++){
      chips.push({p:p.clone(),v:new V(r(-1.8,1.8),r(.4,2.8),r(-1.7,1.7)),
        scale:r(.002,.011),angle:r(0,tau)});
    }
  }
  chip(origin.clone().add(offset),low?20:55);
  // Resolve impacts in small steps. The envelope follows the actual shard rotation.
  let age=0,nextSound=0,finished=false;
  function step(d,dt,drop){
    if(d.rest)return;
    const {p,v}=d,oldX=p.x,oldZ=p.z,oldY=p.y;
    v.y-=gravity*dt;p.addScaledVector(v,dt);
    if(wall)wall(p,v);
    if(!drop){
      const w=d.w.length();
      if(w>.001)d.q.premultiply(deltaQ.setFromAxisAngle(tmp.copy(d.w).divideScalar(w),w*dt)).normalize();
    }
    let y=ground(p.x,p.z);
    if(y>oldY+.08&&ground(oldX,oldZ)<y-.08){
      p.z=oldZ;v.z*=-.33;
      if(ground(p.x,p.z)>oldY+.08){p.x=oldX;v.x*=-.33}
      y=ground(p.x,p.z);
    }
    if(p.y<origin.y-7){d.rest=true;return}
    let height=drop ? .003 : d.height;
    if(!drop&&!d.aligned){
      const cos=Math.abs(tmp.copy(d.axis).applyQuaternion(d.q).y);
      height+=Math.sqrt(Math.max(0,1-cos*cos))*d.size*.32;
    }
    if(p.y>y+height)return;
    p.y=y+height;
    if(drop){d.rest=true;splash(d,y);return}
    if(v.y>0)return;
    const hit=-v.y;
    if(hit>1.05&&age>=nextSound){
      sound?.(d,hit);nextSound=age+.035;
    }
    if(!d.bounces&&hit>2.2&&d.size>.11)chip(d.p,3);
    d.bounces++;
    const slide=.64*surface;
    v.y=hit*(d.mesh?.33:.19)*surface;v.x*=slide;v.z*=slide;d.w.multiplyScalar(.57*surface);
    if(hit<.56||d.bounces>=6){
      tmp.copy(d.axis).applyQuaternion(d.q);
      if(tmp.y<0)tmp.negate();
      d.q.premultiply(deltaQ.setFromUnitVectors(tmp,up)).normalize();
      // Settle on the lowest edge, including curved shoulder and base pieces.
      if(d.support&&!d.aligned){
        for(const vertex of d.support)d.height=Math.max(d.height,-tmp.copy(vertex).applyQuaternion(d.q).y+thickness);
        d.aligned=true;
      }
      p.y=y+d.height;
      v.y=0;d.w.setScalar(0);
      if(v.lengthSq()<.025)d.rest=true;
    }
  }
  function draw(dt){
    if(contact){
      contact.count=0;
      for(const b of bodies){
        const {x,y,z}=b.p,h=ground(x,z);
        if(y-h>.17||!Number.isFinite(h))continue;
        const w=b.size*.48*Math.max(0,1-(y-h)*4);
        dummy.position.set(x,h+.003,z);dummy.rotation.set(-Math.PI/2,0,0);
        dummy.scale.set(w,w*.65,1);dummy.updateMatrix();contact.setMatrixAt(contact.count++,dummy.matrix);
      }
      contact.instanceMatrix.needsUpdate=true;
    }
    if(flecks){
      flecks.count=chips.length;
      chips.forEach(({p,angle,scale,rest},i)=>{
        dummy.position.copy(p);dummy.rotation.set(rest?0:angle+age*13,angle,rest?0:age*20);
        dummy.scale.set(scale*1.7,scale*.4,scale);dummy.updateMatrix();flecks.setMatrixAt(i,dummy.matrix);
      });
      flecks.instanceMatrix.needsUpdate=true;
    }
    for(const b of bodies)if(b.mesh){b.mesh.position.copy(b.p);b.mesh.quaternion.copy(b.q)}
    for(const {position,vertices,owners} of buffers){
      if(!position)continue;
      for(let i=0;i<owners.length;i++){
        const d=owners[i];
        tmp.fromArray(vertices,i*3).applyQuaternion(d.q).add(d.p).toArray(position.array,i*3);
      }
      position.needsUpdate=true;
    }
    spray.forEach(({p,v,size,rest,foam},i)=>{
      dummy.position.copy(p);
      if(rest){
        dummy.quaternion.identity();
        if(foam)dummy.scale.setScalar(0);
        else if(sand)dummy.scale.setScalar(size);
        else dummy.scale.set(size*1.55,.003,size*1.55);
      }else{
        dummy.quaternion.setFromUnitVectors(up,tmp.copy(v).normalize());
        const k=foam||sand?1:Math.min(3.2,1+v.length()*.54);
        dummy.scale.set(size/Math.sqrt(k),size*k,size/Math.sqrt(k));
      }
      dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);
    });
    if(drops)drops.instanceMatrix.needsUpdate=true;
    if(wet){
      for(const o of pools)o.size+=(o.target-o.size)*(1-Math.exp(-dt*(thick?4.5:13)));
      wet(dt);
    }
  }
  draw(0);
  return {group,bodies,spray,pools,update(dt){
    if(finished||dt<=0)return;
    const n=Math.ceil(dt*120),h=dt/n;
    for(let j=0;j<n;j++){
      age+=h;
      for(const d of bodies)step(d,h,false);
      for(const d of spray)step(d,h,true);
      for(const d of chips)if(!d.rest){
        d.v.y-=gravity*h;d.p.addScaledVector(d.v,h);if(wall)wall(d.p,d.v);
        const floor=ground(d.p.x,d.p.z);
        if(d.p.y<=floor+.005){d.p.y=floor+.005;d.rest=true}
      }
    }
    draw(dt);
    finished=age>3.5||age>1.4&&bodies.every(d=>d.rest)&&spray.every(d=>d.rest)&&pools.every(o=>o.target-o.size<.001);
  },dispose(){
    root.remove(group);
    group.children.forEach(o=>{if(o.isInstancedMesh)o.dispose();o.geometry.dispose()});
    const materials=new Set([...buffers.map(b=>b.material),...group.children.map(o=>o.material)]);
    materials.forEach(m=>m.dispose());
    group.clear();
  }};
}
