// Percent power and degrees. Keep the same quantization as shoot().
export const helpAfter=2;
const narrow=new Map([[11,[4,2]],[12,[4,2]],[15,[3,2]],[17,[3,1.5]],[19,[3,1.5]],[22,[3,2]],[27,[3,2]],[48,[3,2]],[55,[3,1.5]],[63,[3,1.5]],[72,[2,1.5]]]);
export function tolerance(level,failures,help=false){
 if(help&&failures>=helpAfter)return failures>=5?[14,7]:[10,5];
 const gentle=Math.max(0,Math.min(1,(21-level)/16));
 const [p,a]=narrow.get(level)||[0,0];
 const extra=failures>0?1:0;
 const start=level<=4?9-level:4;
 return [Math.max(p,Math.round(start*gentle),1)+extra,
   Math.max(a,Math.round(start*gentle)*.5,.5)+extra*.5];
}
export function guidedAim(level,failures,ref,p,a,help=false){
 const [dp,da]=tolerance(level,failures,help);
 const near=p>=2&&p<100&&Math.abs(p-ref.p)<=dp&&Math.abs(a-ref.a)<=da;
 return near?{p:ref.p,a:ref.a,corrected:p!==ref.p||a!==ref.a}:{p,a,corrected:false};
}
