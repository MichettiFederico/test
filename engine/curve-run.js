export const dt=1/120, radius=.16, half=1.55, depth=.68, rise=.18;
export function route(level){
  // Integrate each straight or circular span from the previous exit pose.
  // Positive lateral offsets point to screen left when facing downhill.
  let end=0, origin={x:0,z:0,yaw:0};
  function pose(span,u,d){
    const {x,z,yaw}=span.origin, a=yaw+span.k*d;
    const dx=span.k?(Math.cos(yaw)-Math.cos(a))/span.k:d*Math.sin(yaw);
    const dz=span.k?(Math.sin(a)-Math.sin(yaw))/span.k:d*Math.cos(yaw);
    return {x:x+dx+u*Math.cos(a),z:z+dz-u*Math.sin(a),yaw:a};
  }
  const spans=(level.segments??[[level.steps,level.turn]]).map(([steps,degrees])=>{
    const length=steps*depth, k=degrees*Math.PI/(180*length);
    if(!Number.isInteger(steps)||steps<1||!Number.isFinite(k)||Math.abs(k)*half>=1)
      throw new RangeError('Tramo inválido o radio insuficiente');
    const span={origin,start:end,k};
    origin=pose(span,0,length);
    end+=length;
    return span;
  });
  if(!spans.length||Math.abs(end-level.steps*depth)>1e-8)
    throw new RangeError('La suma de los tramos no coincide con la escalera');
  end=level.steps*depth;
  const entry={origin:spans[0].origin,start:0,k:0}, exit={origin,start:end,k:0};
  function spanAt(s){
    if(s<=0)return entry;
    if(s>=end)return exit;
    for(let j=spans.length-1;j>0;j--)if(s>=spans[j].start)return spans[j];
    return spans[0];
  }
  function point(u,s){
    const span=spanAt(s);
    return pose(span,u,s-span.start);
  }
  const step=s=>Math.max(0,Math.min(level.steps,Math.floor(s/depth)+1));
  const bounds=i=>[level.broken.includes(i)?-.65:-half,half];
  return {level,end,point,step,bounds,curvature:s=>spanAt(s).k};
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
  const scale=1-b.u*track.curvature(b.s);
  b.s+=dt*b.v/scale;
  b.u+=dt*b.v*b.slope;
  b.spin+=dt*b.v/radius;
  const i=step(b.s), floor=-i*rise;
  const [lo,hi]=bounds(i);
  // One predictable crossing per run. The ball and cleaner have different masses.
  if(!b.crossed&&l.event&&['robot','ball'].includes(l.event)&&b.s>=end*.48){
    b.crossed=true;
    const offset=b.u-crossing(l,b.elapsed);
    if(Math.abs(offset)<.64&&b.y-floor<.64){
      b.slope+=Math.sign(offset||1)*(l.event==='robot'?.068:.04);
      b.v*=.91;
      b.combo=0;
      hit(l.event,1.6);
    }
  }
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

export function crossing(level,time){
  return 1.22*Math.sin(time*(level.event==='robot'?2.2:3.1));
}
