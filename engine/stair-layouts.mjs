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
