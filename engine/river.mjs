// A continuous river outside the lodge, in room coordinates. One static
// panorama supplies both the mountains and their distorted reflection.
export function river({T,room,texture,animate,add,plane,stone,rng}){
  const panorama=texture(2048,768,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#5983ad');sky.addColorStop(.52,'#ffedc6');sky.addColorStop(1,'#aecbd1');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    const ridge=(x,i)=>Math.sin(.009*x+i*2.7)*61+Math.sin(.024*x+i*1.2)*19+
      Math.sin(.058*x+i*.7)*8+Math.sin(.112*x+i)*4+Math.sin(.29*x)*2;
    // Compress the wooded slopes near the horizon, leaving sky above.
    c.save();c.translate(0,h*.5);c.scale(1,.5);
    for(let i=0;i<4;i++){
      for(let x=0;x<w;x++){
        const y=330+i*102+ridge(x,i)+rng()*5;
        c.fillStyle=['#9aafbd','#738e9c','#547375','#395b53'][i];c.fillRect(x,y,1,h-y);
        if(!i&&y<315){
          c.fillStyle='#f1e8d6';c.fillRect(x,y,1,(315-y)*(.22+rng()*.28)+rng()*3);
        }
        if(i>1){
          c.fillStyle='rgba(29,54,53,'+rng()*.22+')';c.fillRect(x,y-rng()*17,1,h-y+20);
        }
      }
    }
    for(let row=0;row<3;row++){
      for(let i=0;i<380;i++){
        const x=rng()*w,y=699+row*27+8*Math.sin(x*.03),height=28+rng()**2*122;
        c.fillStyle=['#385957','#294945','#193e3b','#315544'][Math.floor(rng()*4)];
        c.fillRect(x-1,y-height,2,height);
        c.beginPath();
        for(let j=0;j<22;j++){
          const t=j/22,Y=y-height+t*height;
          const a=height*(.012+t*.16)*(.45+rng()*.55);
          c.moveTo(x,Y-4);c.lineTo(x+a,Y+height*.085);c.lineTo(x,Y+height*.06);c.lineTo(x-a,Y+height*.087);
        }
        c.fill();
      }
    }
    c.restore();
    c.fillStyle='#4d5744';c.fillRect(0,749,w,19);
    for(let i=0;i<3000;i++){
      c.fillStyle=rng()<.5?'#839078':'#243938';c.fillRect(rng()*w,748+rng()*20,2+rng()*7,1+rng()*4);
    }
  });
  const landscape=new T.MeshBasicMaterial({map:panorama,side:T.DoubleSide,toneMapped:false,fog:false});
  const waterY=-.6,shore=32;
  add(plane,landscape,0,waterY+9,shore,84,18,1,0,Math.PI);
  for(const s of [-1,1])add(plane,landscape,s*42,waterY+9,0,64,18,1,0,-s*Math.PI/2);

  // Draw a wake field once, then advect the fine foam through it on the GPU.
  const rocks=new T.MeshStandardMaterial({color:0x615e56,roughness:.5,fog:false});
  const field=texture(1024,512,(c,w,h)=>{
    c.fillStyle='black';c.fillRect(0,0,w,h);
    for(const side of [-1,1])for(const [X,Z,r] of [[6.7,24,.76],[8.15,23.4,.43],[11.7,26,.94],[16,19,.73],[12,9,.88],[19,12,1.3],[24,23,.9],[28,8,.67]]){
      const x=X*side,z=Z+(side>0?.45:-.4);
      add(stone,rocks,x,waterY,z,r*2,r*1.35,r*1.6,rng(),rng(),rng(),side>0?0xced2b2:0xe9dec8);
      c.save();c.translate((x+42)*w/84,(z+10)*h/42);c.scale(r*w/84,r*h/42);
      const g=c.createLinearGradient(-1,0,5,0);
      g.addColorStop(0,'#aaa');g.addColorStop(.2,'white');g.addColorStop(1,'black');
      c.strokeStyle=g;c.lineWidth=.65;
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(-.92,0);c.quadraticCurveTo(-.52,s*1,1,s*.85);c.lineTo(5,s*1.65);c.stroke();
      }
      c.restore();
    }
    for(let i=0;i<145;i++){
      const x=rng()*82-41;
      add(stone,rocks,x,waterY,shore-rng()*1.8,.5+rng()*2,.38+rng()*.74,1.3,rng(),rng(),rng());
    }
  });
  field.colorSpace=T.NoColorSpace;field.flipY=false;
  const phase={value:0};
  const mat=new T.ShaderMaterial({
    uniforms:{phase,sky:{value:panorama},wake:{value:field}},
    vertexShader:`
      varying vec3 world;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 world;
      uniform sampler2D sky,wake;
      uniform float phase;
      float hash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float noise(vec2 p){
        vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
        return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),
                   mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
      }
      void main(){
        vec2 p=world.xz;
        float mask=texture2D(wake,(p+vec2(42.,10.))/vec2(84.,42.)).r;
        vec2 flow=p-vec2(phase*1.72,0.);
        float swell=noise(flow*vec2(.63,2.8));
        flow.y+=swell*.18+sin(p.x*.65+p.y)*.12;
        float rip=noise(flow*vec2(1.7,13.)+vec2(.46*phase,swell));
        float glint=noise(flow*vec2(4.,32.)-vec2(phase*.8,0.));
        vec3 v=normalize(world-cameraPosition);
        float farZ=(32.-p.y)/max(v.z,.001);
        float farX=(42.-sign(v.x)*p.x)/max(abs(v.x),.001);
        vec2 bank=p+v.xz*min(farZ,farX);
        vec2 uv=vec2(farZ<farX?.5-bank.x/84.:.5+sign(v.x)*bank.y/64.,-min(farZ,farX)*v.y/18.);
        uv+=vec2(.026,.089)*(rip-.5)+vec2(.012,.056)*(swell-.5);
        vec3 reflection=texture2D(sky,clamp(uv,0.,1.)).rgb;
        vec3 base=mix(vec3(.013,.11,.14),vec3(.064,.32,.34),swell*.58+rip*.38);
        vec3 water=mix(base,reflection,clamp(.82+v.y*1.22,.18,.79));
        float streaks=noise(vec2(flow.x*.42,flow.y*4.6+swell*.55));
        float white=smoothstep(.72,.965,.58*rip+.42*glint);
        water+=vec3(.37,.56,.63)*smoothstep(.64,.94,streaks)*(.4+.6*rip);
        water+=vec3(.72,.86,.91)*white;
        float foam=smoothstep(.35,1.,mask*.72+rip*.28+glint*.32);
        water=mix(water,vec3(.87,.96,.98),foam*min(1.,mask*2.));
        gl_FragColor=vec4(water,1.);
        #include <colorspace_fragment>
      }`
  });
  const river=new T.Mesh(new T.PlaneGeometry(84,42),mat);
  river.name='Corriente del río';river.position.set(0,waterY,11);river.rotation.x=-Math.PI/2;
  // Test depth against opaque walls before shading the water.
  river.renderOrder=2;room.add(river);
  mat.addEventListener('dispose',()=>field.dispose());
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // The simulation clamps long frames for physics. Keep the river at
  // its own constant speed even when a device renders fewer frames.
  const start=performance.now();
  animate.push(()=>{if(!reduced.matches)phase.value=(performance.now()-start)*.001});
}
