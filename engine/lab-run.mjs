// Local coordinates follow the centerline. z measures travel along the flight.
export const fields={
 steps:['Escalones',6,36,12],height:['Altura · cm',16,40,27],depth:['Profundidad · cm',50,90,66],
 shape:['Recorrido',['Recto','Imperial · dos rutas','Caracol','Descansos en L','Escalera mecánica','Derrumbe','Suspendida','Entre habitaciones','Bifurcación por potencia']],
 mat:['Material',['Roble','Vidrio','Alfombra','Hielo']],wall:['Paredes',['Ambas','Izquierda','Derecha','Sin paredes']],
 block:['Obstáculo',['Libre','Tope izquierdo','Tope derecho','Rodillo']],fragile:['Objetos rompibles',['Ninguno','Vasijas','Dominó']],
 where:['Peldaño del obstáculo',1,36,6],goal:['Círculo · cm',-95,95,0],light:['Iluminación',['Atardecer','Luna','Mediodía']],
 sky:['Clima',['Despejado','Nieve','Lluvia']],bottle:['Botella',['Esmeralda','Ámbar','Acero']],
 count:['Botellas',1,20,1],gravity:['Gravedad · %',25,200,100],strength:['Resistencia · %',20,250,100],
 fill:['Líquido · %',0,100,55],speed:['Velocidad · %',25,200,100],grip:['Fricción · %',10,200,100]
};
export const defaults=()=>Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f[3]??0]));
const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
export function valid(c){
 return c&&Object.entries(fields).every(([k,[,lo,hi]])=>Array.isArray(lo)?int(c[k],0,lo.length-1):int(c[k],lo,hi))&&c.where<=c.steps;
}
export const dt=1/120;
export function floor(c,i){
 i=Math.max(0,Math.min(c.steps,i));
 return -(i-(c.shape===3?Math.floor(i/6):0))*c.height/100;
}
export const branch=c=>c.shape===1||c.shape===8;
export function at(c,s,side=1){
 const d=c.depth/100;
 let x=0,z=0,yaw=0;
 const theta=i=>c.shape===2?i*Math.PI/8:c.shape===3?Math.floor(i/6)*Math.PI/2:0;
 const whole=Math.max(0,Math.min(c.steps,Math.floor(s)));
 for(let i=0;i<whole;i++){x+=Math.sin(theta(i))*d;z+=Math.cos(theta(i))*d}
 yaw=theta(Math.min(whole,c.steps-1));x+=Math.sin(yaw)*(s-whole)*d;z+=Math.cos(yaw)*(s-whole)*d;
 if(branch(c)){
   const u=Math.min(1,Math.max(0,s/c.steps));
   x+=side*2.04*Math.sin(Math.PI*u)**2;
   yaw=Math.atan(side*2.04*Math.PI*Math.sin(2*Math.PI*u)/(c.steps*d));
 }
 return {x,z,yaw};
}
export function start(c,p,a){
 const side=(c.shape===8?p>=55:a>0)?1:-1;
 const balls=Array.from({length:c.count},(_,i)=>({
  x:c.count===1?0:(i%3-1)*.86,y:.15,z:-.58-Math.floor(i/3)*.42,
  vx:a*.022,v:1+p*.038+(i%4)*.055,vy:0,spin:0,health:100,air:false,done:false,still:0
 }));
 return {c,balls,side,tick:0,broken:[],over:false,win:false,collisions:0,bonus:0};
}
export function advance(r,brake){
 if(r.over)return;
 const {balls,c}=r,d=c.depth/100,end=d*c.steps;
 r.tick++;
 for(const b of balls){
  if(b.done)continue;
  b.x+=b.vx*dt;b.z+=b.v*dt;b.spin+=b.v*dt/.15;
  b.vy-=9.81*c.gravity/100*dt;b.y+=b.vy*dt;
  const i=Math.max(0,Math.ceil(b.z/d)),base=floor(c,i)+.15;
  if(Math.abs(b.x)>1.24){
    if(c.wall===0||c.wall===(b.x>0?1:2)){b.vx*=-.52;b.x=Math.sign(b.x)*1.238}
    else b.fall=true;
  }
  if(b.z>end+4||b.z< -4)b.fall=true;
  if(b.fall){if(b.y<floor(c,c.steps)-3)b.done=true;continue}
  if(b.y<=base){
   const hit=-b.vy*(1+c.fill*.002)/(c.strength/100*[1,.84,1.75][c.bottle]);
   if(hit>4)b.health-=Math.min(100,(hit-4)*67);
   if(b.health<=0){b.done=true;continue}
   b.y=base;b.vy=b.vy<-.75?-b.vy*[.16,.32,.03,.12][c.mat]:0;
   b.vx*=.984;
   if(i>0&&i<=c.steps&&b.air)b.v+=.13;
   b.air=false;
   const friction=[1,.74,1.65,.53][c.mat]*c.grip/100;
   const loss=(brake?8:0)+friction*(i>c.steps?2.1:i===0?.15:.52);
   b.v=Math.max(0,b.v-loss*dt);
   if(c.shape===4&&i<=c.steps)b.v+=(2.6-b.v)*dt*3;
   if(branch(c)&&r.side===1&&i===Math.floor(c.steps/2)&&!b.gold){b.gold=true;b.v+=.48;r.bonus+=3}
  }else b.air=true;
  if(i===c.where&&c.block&&!b.bump&&Math.abs(b.x-(c.block===3?Math.sin(r.tick/60):c.block===1?.65:-.65))<.56){
    b.bump=true;b.v*=.6;b.vx+=b.x>0?-1:1;b.vy=1.5;
  }
  if(c.fragile)for(let j=0;j<3;j++)if(!r.broken[j]&&Math.abs(b.z-(end*.7+j*.32))<.18&&Math.abs(b.x)<.5){
    r.broken[j]=r.tick;b.v*=.93;
  }
  b.still=b.v<.04&&Math.abs(b.vx)<.05&&!b.air?b.still+1:0;
  if(b.still>38){b.done=true;b.win=Math.hypot(b.x-c.goal/100,b.z-end-2)<.62;r.win||=!!b.win}
 }
 for(let i=0;i<balls.length;i++)for(let j=0;j<i;j++){
   const a=balls[i],b=balls[j];
   if(a.done||b.done||a.fall||b.fall||Math.abs(a.x-b.x)>.71||Math.abs(a.y-b.y)>.27)continue;
   const gap=a.z-b.z;
   if(Math.abs(gap)>=.31)continue;
   const dir=gap<0?-1:1,move=(.31-Math.abs(gap))*.5*dir;
   a.z+=move;b.z-=move;
   if((a.v-b.v)*dir<0){
     const impulse=(b.v-a.v)*.82;a.v+=impulse;b.v-=impulse;r.collisions++;
   }
 }
 r.over=balls.every(b=>b.done)||r.tick>=2400;
}
export function verify(data){
 if(!Array.isArray(data)||data.length!==4)return false;
 const [c,p,a,brakes]=data;
 if(!valid(c)||Object.keys(c).length!==Object.keys(fields).length||c.count!==1||!int(p,1,100)||!int(a,-30,30)||!Array.isArray(brakes)||brakes.length>120||!brakes.every((x,i)=>int(x,0,2399)&&(!i||x>brakes[i-1])))return false;
 const r=start(c,p,a);let n=0;
 while(!r.over){if(brakes[n]===r.tick)n++;advance(r,!!(n%2))}
 return r.win&&n===brakes.length;
}
