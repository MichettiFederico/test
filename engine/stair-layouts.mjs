// Pure geometry foundation; not yet connected to the legacy straight-axis solver.
export function stairLayout(kind='straight',{steps=12,depth=.42,height=.18,width=2.4,radius=3}={}){
  if(!Number.isInteger(steps)||steps<1||steps>200||![depth,height,width,radius].every(v=>Number.isFinite(v)&&v>0))throw new RangeError('Invalid stair dimensions');
  if(!['straight','L','U','spiral','zigzag'].includes(kind))throw new RangeError('Unknown stair layout');
  if(kind==='spiral'&&radius<=width/2)throw new RangeError('Spiral radius must exceed half width');
  const result=[];let x=0,z=0;
  for(let i=0;i<steps;i++){
    let yaw=0;
    if(kind==='L')yaw=i>=Math.ceil(steps/2)?Math.PI/2:0;
    if(kind==='U')yaw=i>=Math.ceil(steps*2/3)?Math.PI:i>=Math.ceil(steps/3)?Math.PI/2:0;
    if(kind==='zigzag')yaw=(Math.floor(i/3)%2?1:-1)*Math.PI/6;
    if(kind==='spiral')yaw=i*depth/radius;
    const tx=Math.sin(yaw),tz=Math.cos(yaw);
    result.push({index:i,x:x+tx*depth/2,y:-(i+1)*height,z:z+tz*depth/2,yaw,depth,width});
    x+=tx*depth;z+=tz*depth;
  }
  return result;
}
export function toStepLocal(step,x,z){
  const dx=x-step.x,dz=z-step.z,c=Math.cos(step.yaw),s=Math.sin(step.yaw);
  return {u:dx*c-dz*s,v:dx*s+dz*c};
}
export function toStepWorld(step,u,v){
  const c=Math.cos(step.yaw),s=Math.sin(step.yaw);
  return {x:step.x+u*c+v*s,z:step.z-u*s+v*c};
}
export function containsStep(step,x,z){
  const {u,v}=toStepLocal(step,x,z);
  return Math.abs(u)<=step.width/2+1e-9&&Math.abs(v)<=step.depth/2+1e-9;
}

/* Continuous circular corridor: s is distance along the centerline, u is lateral offset.
 * This is a geometry primitive, not a replacement for world-space rigid-body physics.
 */
export function curvedCorridor({radius=4,width=3.2,turn=1}={}){
  if(!Number.isFinite(radius)||!Number.isFinite(width)||width<=0||radius<=width/2||![-1,1].includes(turn))throw new RangeError('Invalid curved corridor');
  return {radius,width,turn};
}
export function corridorFrame(c,s){
  const a=s/c.radius;
  return {x:c.turn*c.radius*(1-Math.cos(a)),z:c.radius*Math.sin(a),yaw:c.turn*a};
}
export function corridorWorld(c,u,s){
  const f=corridorFrame(c,s);
  return {x:f.x+u*Math.cos(f.yaw),z:f.z-u*Math.sin(f.yaw)};
}
export function corridorLocal(c,x,z,near=0){
  const dx=c.radius-c.turn*x;
  let a=Math.atan2(z,dx);
  a+=Math.round((near/c.radius-a)/(2*Math.PI))*2*Math.PI;
  return {u:c.turn*(c.radius-Math.hypot(dx,z)),s:c.radius*a};
}
// Shared annular boundaries eliminate gaps between consecutive curved treads.
export function curvedTread(c,index,{depth=.62,height=.36,segments=8}={}){
  if(!Number.isInteger(index)||index<0||!Number.isInteger(segments)||segments<1||segments>128||!Number.isFinite(depth)||depth<=0||!Number.isFinite(height)||height<=0)throw new RangeError('Invalid tread');
  const vertices=[],indices=[];
  for(let j=0;j<=segments;j++){
    const s=(index+j/segments)*depth;
    for(const u of [-c.width/2,c.width/2]){
      const p=corridorWorld(c,u,s);vertices.push(p.x,-(index+1)*height,p.z);
    }
    if(j<segments){const k=j*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
  }
  return {vertices,indices};
}

// World-space contact primitives for an annular stair corridor.
// near selects the correct revolution on a spiral.
export function corridorContacts(c,x,y,z,{near=0,steps=12,depth=.62,height=.36,radius=.1,left=true,right=true}={}){
  const {u,s}=corridorLocal(c,x,z,near),f=corridorFrame(c,s);
  const contacts=[];
  const nx=Math.cos(f.yaw),nz=-Math.sin(f.yaw);
  if(s>=0&&s<steps*depth){
    const k=Math.floor(s/depth),top=-(k+1)*height;
    if(Math.abs(u)<=c.width/2&&y-radius<top&&y>=top-radius)
      contacts.push({kind:'tread',normal:[0,1,0],depth:top-y+radius});
    for(const side of [-1,1]){
      if(side<0?!left:!right)continue;
      const penetration=side*u+radius-c.width/2;
      if(penetration>0&&y>=top-radius&&y<=top+.65)
        contacts.push({kind:'wall',normal:[-side*nx,0,-side*nz],depth:penetration});
    }
    // Riser plane is radial, not perpendicular to the global Z axis.
    const boundary=k*depth,edge=corridorFrame(c,boundary);
    const tx=Math.sin(edge.yaw),tz=Math.cos(edge.yaw);
    const along=(x-edge.x)*tx+(z-edge.z)*tz;
    if(Math.abs(u)<=c.width/2&&along>=0&&along<radius&&y>top&&y<top+height)
      contacts.push({kind:'riser',normal:[tx,0,tz],depth:radius-along});
  }
  return contacts;
}

// Adapter for the rigid-body solver: sample the bottle's axial rings in world space.
export function curvedBodyContacts(c,position,axis,rings,options={}){
  const out=[];
  for(const [offset,radius] of rings){
    const center=position.map((v,i)=>v+axis[i]*offset);
    for(const hit of corridorContacts(c,...center,{...options,radius})){
      const n=hit.normal, projection=n.reduce((v,x,i)=>v+x*axis[i],0);
      const radial=n.map((v,i)=>v-projection*axis[i]);
      const length=Math.hypot(...radial);
      if(length<1e-8)continue;
      const support=radius*length;
      const penetration=hit.depth-radius+support;
      if(penetration<=0)continue;
      const r=axis.map((v,i)=>v*offset-radius*radial[i]/length);
      out.push({r,n,depth:penetration,kind:hit.kind});
    }
  }
  return out;
}
