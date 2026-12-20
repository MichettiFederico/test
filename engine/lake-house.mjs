// Primer desliz. The room uses the campaign floor as its local zero.
export function lakeHouse({T,Round,root,animate,texture,steps,rise,depth,width,landing,end}){
  const floor=-steps*rise,back=end+2.56;
  const room=new T.Group();room.position.y=floor;root.add(room);
  let seed=97;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const surface=(color,map,roughness=.72)=>new T.MeshStandardMaterial({color,map:map||null,roughness});
  const flat=color=>new T.MeshBasicMaterial({color});
  const cube=new T.BoxGeometry(),soft=new Round(1,1,1,3,.15);
  const pole=new T.CylinderGeometry(.5,.51,1,18),shade=new T.CylinderGeometry(.29,.52,1,24);
  const orb=new T.SphereGeometry(.5,14,10),stone=new T.DodecahedronGeometry(.55);
  const groups=new Map(),dummy=new T.Object3D();
  function add(geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0,color=0xffffff){
    if(!groups.has(mat))groups.set(mat,new Map());
    const set=groups.get(mat);
    if(!set.has(geo))set.set(geo,[]);
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);
    dummy.updateMatrix();set.get(geo).push([dummy.matrix.clone(),color]);
  }
  const box=(...args)=>add(cube,...args);
  function timber(vertical){
    return texture(512,512,c=>{
      if(vertical){c.translate(512,0);c.rotate(Math.PI/2)}
      c.fillStyle='#ad6336';c.fillRect(0,0,512,512);
      for(let i=0;i<1700;i++){
        const y=rng()*512,x=rng()*700-350;
        c.strokeStyle=i%3?'#491c0c22':'#ffc78544';c.lineWidth=.2+rng()**5*5;
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+180,y+9*Math.sin(y*.049),x+287,y-6,x+560,y+2);c.stroke();
      }
      for(let i=0;i<4;i++){
        const x=rng()*512,y=rng()*512;
        for(let j=1;j<10;j++){
          c.strokeStyle='#471a0870';c.beginPath();c.ellipse(x,y,j*3,j*.76,0,0,7);c.stroke();
        }
      }
    });
  }
  const oak=surface(0xffffff,timber(false),.46),log=surface(0xffd2a4,timber(true),.55);
  const walnut=surface(0x955236,timber(false),.38),iron=surface(0x281916),linen=surface(0xffe2ba);
  const cream=surface(0xd2ae84),red=surface(0x952429),brass=surface(0xc38235,null,.29);
  const parchment=surface(0xd88848);parchment.emissive.set(0xff6f19);parchment.emissiveIntensity=.65;
  const beam=(x,y,z,r,h,angle=0,rx=0)=>add(pole,log,x,y,z,r,h,r,rx,0,angle);
  const glowTex=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,1,64,64,64);
    g.addColorStop(0,'white');g.addColorStop(.28,'#ffffff99');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const pool=(color,opacity,light=false)=>new T.MeshBasicMaterial({color,map:glowTex,transparent:true,opacity,depthWrite:false,blending:light?T.AdditiveBlending:T.NormalBlending});
  const glow=pool(0xff8a25,.52,true),shadow=pool(0x190903,.85),plane=new T.PlaneGeometry();
  const patch=(mat,x,y,z,w,d)=>add(plane,mat,x,y,z,w,d,1,-Math.PI/2);
  // Lake, successive mountain ridges, evergreen shoreline and reflected light.
  const view=texture(1536,768,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    for(const [at,col] of [[0,'#7096bd'],[.45,'#fff2c9'],[.54,'#ffd7a1'],[.541,'#a3d5dd'],[1,'#316d82']])sky.addColorStop(at,col);
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    for(let k=0;k<4;k++){
      c.fillStyle=['#9baec0','#7e95a3','#597974','#305b54'][k];
      for(let x=0;x<w;x++){
        const y=255+k*46+Math.sin(x*.012+k)*37+Math.cos(x*.028-k)*11+rng()*7;
        const top=Math.min(y,414);
        c.fillRect(x,top,1,416-top);
        if(k===3&&x%3===0){
          const height=6+rng()*28;c.beginPath();c.moveTo(x,top-height);c.lineTo(x-5,top+4);c.lineTo(x+5,top+4);c.fill();
        }
      }
    }
    for(let k=0;k<3900;k++){
      c.fillStyle=k%2?'#fffbd640':'#25576b20';c.fillRect(rng()*w,418+rng()*350,4+rng()*38,1+rng()*2);
    }
  });
  const outside=new T.MeshBasicMaterial({map:view,side:T.DoubleSide,toneMapped:false});
  add(plane,outside,0,3.95,back+.65,23,10,1,0,Math.PI);
  for(const s of [-1,1])add(plane,outside,s*7.55,3.95,4.7,21.6,10,1,0,-s*Math.PI/2);
  // Dark parquet, individually shaded boards and polished stair noses.
  box(walnut,0,-.13,4,15,.2,22);
  for(let i=0;i<55;i++){
    const z=-5+i*.36;
    for(let j=-1;j<=1;j++)box(oak,j*5+(i%3-1)*.72,-.045,z,4.992,.09,.355,0,0,0,[0xb88d79,0xd9aa91,0xad8173,0x996852][(i+j+5)%4]);
  }
  const top=-floor;
  box(walnut,0,top-.13,-2.4,width,.235,4.8);
  for(let i=0;i<12;i++)box(oak,0,top-.033,-.2-i*.4,width,.066,.396,0,0,0,i%2?0xffeada:0xe8d2be);
  for(let i=0;i<steps;i++){
    const y=top-(i+1)*rise,z=(i+.5)*depth;
    box(walnut,0,y+rise/2,z-depth/2-.04,width,rise,.076);
    box(oak,0,y-.057,z,width,.113,depth);
    box(oak,0,y-.021,z+depth/2,width,.038,.048,0,0,0,0xffd2a1);
    for(const s of [-1,1]){
      const x=s*(width/2+.035);
      beam(x,y+.53,z,.079,1.28);
      box(walnut,x,y-.05,z,.115,.36,depth);
      if(i%3===0)box(parchment,x,y+.21,z,.095,.094,.095);
    }
  }
  for(const s of [-1,1]){
    const x=s*(width/2+.035);
    beam(x,top/2+.99,landing/2,.144,Math.hypot(top,landing)+.16,0,-Math.atan2(landing,top));
    for(const z of [-3.3,-1.9,-.6,0,landing])beam(x,(z<=0?top:0)+.54,z,.18,1.17);
    beam(x,top+1,-1.72,.14,3.55,0,Math.PI/2);
    box(walnut,x,top+.08,-1.8,.1,.18,3.6);
    box(walnut,x,.08,(landing+end)/2,.105,.16,end-landing);
    // Log frame and window mullions.
    for(let i=0;i<11;i++){
      const z=-4+i*1.92;
      beam(s*6.88,4.3,z,i%3===0?.43:.16,8.6);
    }
    for(const y of [.34,3.4,6.3,8.55])beam(s*6.88,y,4.5,.27,20,0,Math.PI/2);
    for(let i=0;i<4;i++)beam(s*(2.14+i*1.56),4.35,back,i===0?.5:.22,8.7);
    beam(s*2.56,4.37,back-1.4,.43,8.74);
    beam(s*3.32,5.43,back-1.4,.23,2.35,-s*.77);
    beam(s*4.8,6.92,back-.6,.32,6.7,s*1.07);
    for(let i=0;i<4;i++)beam(s*6.36,.11+i*.27,4.5,.3,20,0,Math.PI/2);
    for(const z of [1,6.5,11.35]){
      beam(s*5.48,4.2,z,.42,8.4);
      beam(s*4.74,7.54,z,.26,2.45,s*.76);
    }
    for(let i=0;i<17;i++)beam(s*(i*.422+.18),9.91-i*.116,4.5,.46,20,0,Math.PI/2);
    for(const z of [1,6.5,11.35])beam(s*3.48,8.78,z,.42,7.5,s*1.3);
  }
  for(const y of [.39,3.42,6.42,8.6])beam(0,y,back,.33,14,Math.PI/2);
  // Irregular fieldstone chimney with a tapered breast, open firebox and mantel.
  const granite=texture(256,256,c=>{
    c.fillStyle='#eee7e0';c.fillRect(0,0,256,256);
    for(let i=0;i<13000;i++){
      const r=rng()**6*8+1;
      c.fillStyle=i%2?'#4636312d':'#fff9ea35';c.fillRect(256*rng(),256*rng(),r,r);
    }
  });
  const rock=surface(0xffffff,granite),mortar=surface(0x5b493e);
  const shades=[0x755c50,0x9e8c7e,0xbca089,0x756a60,0x927563,0x66574c];
  const face=back-1.5;
  box(iron,0,1.2,face+.35,3.68,2.4,.72);
  for(let row=0;row<24;row++){
    const y=.2+row*.397,r=Math.max(.86,1.93-Math.max(0,y-2.65)*.28);
    if(row>=6)box(mortar,0,y,face+.38,r*2,.4,.71);
    for(let x=-r;x<r-.03;){
      const w=Math.min(.46+rng()*.54,r-x),cx=x+w/2;
      if(row===0||row>=5||Math.abs(cx)>1.19){
        add(stone,rock,cx,y,face-.013,w*1.15,.48,.33,.14*rng(),.18*rng(),rng()*.36-.18,shades[Math.floor(rng()*6)]);
      }
      x+=w;
    }
  }
  box(mortar,0,.17,face-.26,4.12,.34,1.04);
  beam(0,2.55,face-.27,.41,4.45,Math.PI/2);
  box(walnut,0,2.77,face-.22,4.54,.13,.74);
  for(let i=0;i<5;i++)beam(0,.42+i*.076,face-.38,.16,1.85,i%2?1.44:1.69);
  for(let i=-4;i<=4;i++)add(pole,iron,i*.234,.59,face-.82,.028,.52,.028);
  for(const y of [.39,.83])box(iron,0,y,face-.82,1.98,.038,.04);
  const flameTex=texture(128,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#ff450000');g.addColorStop(.45,'#ff6700');g.addColorStop(.78,'#ffdc5f');g.addColorStop(1,'#ffffdf');
    c.fillStyle=g;c.beginPath();c.moveTo(64,0);c.bezierCurveTo(16,100,133,98,117,205);c.bezierCurveTo(97,301,-32,230,36,142);c.quadraticCurveTo(73,102,64,0);c.fill();
  });
  const fireMat=new T.SpriteMaterial({map:flameTex,opacity:.74,depthWrite:false,blending:T.AdditiveBlending});
  const fire=Array.from({length:17},(_,i)=>{
    const sp=new T.Sprite(fireMat);room.add(sp);sp.position.set((i-8)*.112,1,face-.55+rng()*.23);return sp;
  });
  const ember=new T.PointLight(0xff7226,8,5);ember.position.set(0,1.15,face-1);room.add(ember);
  patch(glow,0,.012,face-1.17,3.1,2.9);
  add(plane,glow,0,1.1,face-.63,3.85,3.6,1,0,Math.PI);
  animate.push(t=>{
    ember.intensity=9+1.2*Math.sin(t*9)+.7*Math.sin(t*18);
    fireMat.rotation=.07*Math.sin(t*4);
    fire.forEach((sp,i)=>{
      const h=.42+(1-Math.abs(i-8)/10)*(.84+.3*Math.sin(t*8+i*3)+.16*Math.sin(t*13+i));
      sp.scale.set(.24+.1*Math.sin(t*7+i),h,1);sp.position.y=.54+h*.5;sp.position.x=(i-8)*.108+.062*Math.sin(i+t*5);
    });
  });
  const weave=texture(256,256,c=>{
    c.fillStyle='#922d21';c.fillRect(0,0,256,256);c.strokeStyle='#e19c67';c.lineWidth=4;
    for(let y=0;y<280;y+=64)for(let x=0;x<280;x+=64){
      c.beginPath();c.ellipse(x,y,20,27,0,0,7);c.stroke();c.beginPath();c.arc(x,y,10,0,7);c.stroke();
    }
  });
  const cushion=surface(0xffffff,weave);
  const carpet=surface(0xf7c87e,texture(512,512,c=>{
    c.fillStyle='#ad825d';c.fillRect(0,0,512,512);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      c.strokeStyle='#dfb47b';c.lineWidth=6;c.strokeRect(20+i*120,20+j*120,112,112);
      c.lineWidth=2;c.strokeRect(30+i*120,30+j*120,92,92);
    }
    c.strokeStyle='#754229';c.lineWidth=8;c.strokeRect(6,6,500,500);
    for(let i=0;i<15000;i++){c.fillStyle='#53261022';c.fillRect(rng()*512,rng()*512,2,3)}
  }),.99);
  for(const s of [-1,1]){
    const z=s<0?9.46:8.94,x=s*4.27;
    patch(carpet,s*3.56,.009,z,3.68,4.65);
    patch(shadow,x,.016,z,2.9,5.6);
    add(soft,cream,x,.34,z,1.59,.46,4.37);
    add(soft,linen,x+s*.65,.93,z,.38,1.49,4.3,0,0,-s*.09);
    for(const side of [-1,1])add(soft,linen,x,.71,z+side*2,1.68,1.01,.42);
    for(let i=-1;i<2;i++){
      add(soft,linen,x-s*.15,.65,z+i*1.18,1.27,.32,1.15);
      add(soft,linen,x+s*.37,1.2,z+i*1.18,.43,.97,1.19,0,0,-s*.21);
      if(i||s===1)add(soft,i?cushion:red,x+s*.026,1.11,z+i*1.32,.33,.69,.72,i*.37,0,-s*.35);
    }
    const tx=s*2.78;
    patch(shadow,tx,.022,z,2.16,3.16);
    box(oak,tx,.69,z,1.32,.14,2.05);
    box(walnut,tx,.25,z,1.13,.065,1.87);
    for(const a of [-1,1])for(const b of [-1,1])box(walnut,tx+a*.51,.34,z+b*.87,.14,.64,.14);
    add(pole,cream,tx,.785,z,.62,.052,.62);
    for(let i=-1;i<2;i++)add(orb,i?red:brass,tx+i*.155,.89,z+.07*i*i,.18,.18,.18);
    for(let i=0;i<2;i++)box(i?cream:iron,tx,.797+i*.07,z-.58,.52,.07,.32,0,i*.21);
    const lx=s*4.45,lz=z+2.63;
    add(pole,iron,lx,.068,lz,.65,.12,.65);
    beam(lx,1.3,lz,.046,2.6);
    add(shade,parchment,lx,2.42,lz,.91,.7,.91);
    add(plane,glow,lx,2.36,lz-.48,2,2,1,0,Math.PI);
    // Potted indoor foliage.
    add(pole,walnut,s*3.33,.38,11.68,.65,.77,.65);
    const leaf=surface(0x4e6a35);
    for(let j=0;j<19;j++){
      const a=j*2.4;
      add(orb,leaf,s*3.33+.29*Math.cos(a),1.22+rng()*.57,11.68+.3*Math.sin(a),.21,1.4,.093,.63*Math.sin(a),0,-.7*Math.cos(a));
    }
  }
  // Wrought iron chandelier kept above the player's sightline.
  beam(0,7.34,8,.046,3.6);
  add(new T.TorusGeometry(1.32,.035,6,48),iron,0,5.75,8,1,1,1,Math.PI/2);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a)*1.32,z=8+Math.sin(a)*1.32;
    add(pole,iron,x,5.96,z,.045,.46,.045);
    add(shade,parchment,x,6.22,z,.55,.42,.55);
    add(plane,glow,x,6.21,z-.3,1.05,1.05,1,0,Math.PI);
    if(i%2===0)beam(x*.5,6.6,8+(z-8)*.5,.026,2.18,Math.cos(a)*.66,-Math.sin(a)*.66);
  }
  // Looping wrought iron arms join the stem to the candle cups.
  const arm=new T.CatmullRomCurve3([[0,6.38],[.32,5.73],[.8,5.45],[1.23,5.55],[1.32,5.95]].map(([r,y])=>new T.Vector3(r,y,0)));
  const scroll=new T.TubeGeometry(arm,16,.024,5,false);
  for(let i=0;i<8;i++)add(scroll,iron,0,0,8,1,1,1,0,i*Math.PI/4);
  const lantern=new T.PointLight(0xffb768,27,9);lantern.position.set(0,5.45,8);room.add(lantern);
  for(const [material,geometries] of groups)for(const [geometry,items] of geometries){
    const batch=new T.InstancedMesh(geometry,material,items.length);
    items.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,new T.Color(color))});
    batch.castShadow=!material.transparent&&!material.isMeshBasicMaterial;
    batch.receiveShadow=batch.castShadow;room.add(batch);
  }
}
