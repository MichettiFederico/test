import { curvedCorridor, corridorWorld, corridorFrame } from './stair-layouts.mjs';

export const dt=1/120, radius=.16, half=1.55, depth=.68, rise=.18;
export function route(level){
  const end=level.steps*depth, turn=Math.sign(level.turn);
  const c=curvedCorridor({radius:end*180/Math.abs(level.turn)/Math.PI,width:2*half,turn});
  // Tangent extensions for the launch deck and the landing.
  function point(u,s){
    const t=Math.max(0,Math.min(s,end)), f=corridorFrame(c,t);
    const p=corridorWorld(c,u,t);
    return {x:p.x+(s-t)*Math.sin(f.yaw),z:p.z+(s-t)*Math.cos(f.yaw),yaw:f.yaw};
  }
  const step=s=>Math.max(0,Math.min(level.steps,Math.floor(s/depth)+1));
  const bounds=i=>[level.broken.includes(i)?-.65:-half,half];
  return {level,end,point,step,bounds};
}
export function launch(power,angle){
  return {s:-.85,u:0,y:radius,vy:0,v:1+power*5,slope:Math.tan(angle),spin:0,
    elapsed:0,hp:100,combo:0,bonus:0,settle:0,state:'roll',popped:new Set(),near:new Set()};
}
export function advance(track,b,brake,hit=()=>{}){
  if(b.state!=='roll') return;
  const {level:l,end,step,bounds}=track;
  b.elapsed+=dt;
  if(b.elapsed>22){b.state='short';return;}
  b.v=Math.max(0,b.v-dt*(brake?5.6:.09));
  // Arcade rolling in local coordinates. Offset changes arc length.
  const scale=b.s>0&&b.s<end?1-b.u*l.turn*Math.PI/(180*end):1;
  b.s+=dt*b.v/scale;
  b.u+=dt*b.v*b.slope;
  b.spin+=dt*b.v/radius;
  const i=step(b.s), floor=-i*rise;
  const [lo,hi]=bounds(i);
  const width=.49;
  if(l.wallLeft&&b.u>hi-width){b.u=hi-width;b.slope=-Math.abs(b.slope)*.5;}
  if(l.wallRight&&lo===-half&&b.u<lo+width){b.u=lo+width;b.slope=Math.abs(b.slope)*.5;}
  if(l.wallEnd&&b.s>end+2.4-radius){b.s=end+2.4-radius;b.v=0;}
  if(b.u<lo||b.u>hi||b.s>end+2.4)b.falling=true;
  if(b.falling){
    b.v=0;
    b.y+=(b.vy-=9.81*dt)*dt;
    if(b.y<floor-4)b.state='fall';
    return;
  }
  b.y+=(b.vy-=9.81*dt)*dt;
  if(b.y<=floor+radius){
    b.y=floor+radius;
    const surface=l.special[i];
    if(b.vy< -1){
      const impact=Math.hypot(b.vy,b.v*.52);
      b.hp=Math.max(0,b.hp-Math.max(0,impact-2.9)*10);
      hit(surface,impact);
      if(!b.hp){b.state='broken';return;}
      b.combo=impact<2.9?b.combo+1:0;
      if(b.combo)b.bonus+=2;
      b.v*=surface==='carpet'&&!b.carpet?.68:surface==='wax'?1.08:.995;
      b.carpet=surface==='carpet';
      b.vy*=-.23;
      const edge=Math.min(l.wallLeft?Infinity:hi-b.u,l.wallRight&&lo===-half?Infinity:b.u-lo);
      if(edge<.28&&!b.near.has(i)){b.near.add(i);b.bonus+=10;}
    }else b.vy=0;
    if(b.s>=0&&b.s<end&&!brake)b.v=Math.max(1.54,b.v+.009);
    if(b.s>=end)b.v=Math.max(0,b.v-2.2*dt);
  }
  if(b.v<.01&&b.y===floor+radius){
    if(b.s<end&&brake)return;
    b.settle+=dt;
    if(b.settle>.45){
      const ds=b.s-end-1.18;
      b.state=Math.hypot(ds,b.u-l.goal)<=.6?'win':ds>0?'long':'short';
    }
  }else b.settle=0;
}
