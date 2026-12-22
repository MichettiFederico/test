// Coordinates are metres above the finish floor. Static pieces are instanced
// by material and shape. Animated parts use small local pivots.
export function openingWorld({T,root,animate,texture,steps,rise,depth,width,landing,end,index,won,coinsTaken,react,turn=0}){
  let seed=595+index;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const room=new T.Group();room.position.y=-steps*rise;root.add(room);
  const group=(x,y,z,parent=room)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
  const plain=new T.MeshStandardMaterial({roughness:.69});
  const unlit=new T.MeshBasicMaterial({toneMapped:false});
  const bronze=new T.MeshStandardMaterial({roughness:.34,metalness:.26});
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,14,10),pole=new T.CylinderGeometry(.5,.5,1,16);
  const disc=new T.CircleGeometry(.5,48),plane=new T.PlaneGeometry(),cone=new T.ConeGeometry(.5,1,12);
  const dummy=new T.Object3D(),batches=new Map(),colour=new T.Color();
  function put(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=plain,parent=room){
    if(!batches.has(parent))batches.set(parent,new Map());
    const mats=batches.get(parent);
    if(!mats.has(m))mats.set(m,new Map());
    const shapes=mats.get(m);
    if(!shapes.has(geo))shapes.set(geo,[]);
    if(turn && parent===room && z>0 && Math.abs(x)<9 && z<20){
      const r=landing/turn,a=Math.min(z,landing)/r,extra=Math.max(0,z-landing);
      if(z<landing && geo===cube && w>=width-.01 && d>=depth-.01)d*=1+width/(2*r);
      const u=x;
      x=r+(u-r)*Math.cos(a)+extra*Math.sin(a);
      z=(r-u)*Math.sin(a)+extra*Math.cos(a);
      ry+=a;
    }
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    shapes.get(geo).push([dummy.matrix.clone(),c]);
  }
  const box=(...v)=>put(cube,...v),ball=(...v)=>put(sphere,...v),post=(...v)=>put(pole,...v);
  function line(c,x,y,z,X,Y,Z,r,m=plain,parent=room){
    const dx=X-x,dy=Y-y,dz=Z-z;
    post(c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,Math.hypot(dx,dy,dz),r,Math.atan2(dz,dy),0,-Math.atan2(dx,Math.hypot(dy,dz)),m,parent);
  }
  const mapped=(map,lit=false)=>lit?new T.MeshStandardMaterial({map,roughness:.53}):new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false,fog:false});
  const light=(c,x,y,z,i,r)=>{const o=new T.PointLight(c,i,r);o.position.set(x,y,z);room.add(o);return o};
  const falloff=texture(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'white');g.addColorStop(.25,'#ffffff77');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const layer=(a,blend)=>new T.MeshBasicMaterial({map:falloff,transparent:true,depthWrite:false,opacity:a,side:T.DoubleSide,blending:blend});
  const glow=layer(.57,T.AdditiveBlending),ao=layer(.88,T.NormalBlending);
  const halo=(c,x,y,z,w,h=w)=>put(plane,c,x,y,z,w,h,1,0,0,0,glow);
  const shadow=(x,y,z,w,d)=>put(plane,0x170e1b,x,y,z,w,d,1,-Math.PI/2,0,0,ao);
  function panorama(map,dist=32){
    const m=mapped(map);
    put(plane,0xffffff,0,7,dist,72,30,1,0,Math.PI,0,m);
    for(const s of [-1,1])put(plane,0xffffff,s*32,7,0,72,30,1,0,-s*Math.PI/2,0,m);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const motions=[];
  const move=f=>motions.push(f);
  function motes(c,n,size,drift,down){
    const p=new T.BufferGeometry(),v=new Float32Array(n*3);
    for(let i=0;i<v.length;i+=3){v[i]=random()*20-10;v[i+1]=random()*10;v[i+2]=random()*16+1}
    const attr=new T.BufferAttribute(v,3);p.setAttribute('position',attr);
    const dots=new T.Points(p,new T.PointsMaterial({map:falloff,color:c,transparent:true,opacity:.86,size,depthWrite:false}));
    dots.frustumCulled=false;room.add(dots);
    let prev=0;
    move(t=>{
      const dt=Math.min(.1,t-prev);prev=t;
      for(let i=0;i<v.length;i+=3){
        v[i]+=dt*(drift+.28*Math.sin(i+t));v[i+1]-=dt*down;
        if(v[i]>10)v[i]-=20;if(v[i+1]<0)v[i+1]+=10;if(v[i+1]>10)v[i+1]-=10;
      }
      attr.needsUpdate=true;
    });
  }
  const [farm,garden,tower,city]=[false,false,index===9,false];
  const [base,trim,rail,lamp]=[
    [0xf1ad62,0x70442c,0x804326,0xffe9a4],[0xb77a58,0x51283a,0xac2b21,0xffba54],
    [0x995333,0x351d28,0xae7136,0xffca6a],[0x485274,0x182039,0x313450,0x43ebff]
  ][[0,0,1,2,3,3,0,2,0,2][index]];
  const grain=mapped(texture(512,128,c=>{
    c.fillStyle='#e8ded1';c.fillRect(0,0,512,128);
    for(let i=0;i<620;i++){
      const y=random()*128,x=random()*490-105;
      c.strokeStyle=i%3?'#431f1820':'#fffdec6e';c.lineWidth=.25+random()*1.35;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+125,y+Math.sin(y*.1)*4,x+270,y);c.stroke();
    }
    c.fillStyle='#39170444';for(const y of [0,63,126])c.fillRect(0,y,512,2);
  }),true);
  const height=steps*rise;
  function deck(x,y,z,w,d){
    box(base,x,y-.065,z,w,.13,d,0,0,0,grain);
  }
  for(let i=0;i<8;i++)deck(0,height,-.3-i*.6,width,.599);
  for(let i=0;i<steps;i++){
    const y=height-(i+1)*rise,z=(i+.5)*depth;
    if(turn){
      // Split radial treads across their width to keep the inner edge clear.
      for(let j=0;j<24;j++){
        const u=((j+.5)/24-.5)*width;
        deck(u,y,z,width/24+.009,depth*(1-u*turn/landing)+.018);
      }
    }else deck(0,y,z,width,depth);
    box(trim,0,y+rise*.5,z-depth/2-.03,width,rise,.06);
    box(city?(i%2?lamp:0xf571bf):rail,0,y-.03,z+depth/2,width,.05,.035,0,0,0,city?unlit:bronze);
  }
  for(let i=0;i<8;i++)deck(0,0,landing+(i+.5)*(end-landing)/8,width,(end-landing)/8);
  for(const s of [-1,1]){
    if(index===8)continue;
    const x=s*(width/2+.05);
    for(let i=-3;i<=steps;i++){
      const z=i*depth,y=height-Math.max(i,0)*rise;
      box(rail,x,y+.38,z,.105,1.12,.105);
      if(i%3===0){
        box(trim,x,y+.98,z,.21,.1,.21);
        box(lamp,x,y+1.09,z,.16,.15,.16,0,0,0,unlit);
        halo(lamp,x,y+1.08,z-.1,.54);
      }
    }
    for(let j=0;j<steps;j++)line(rail,x,height+.9-j*rise,j*depth,x,height+.9-(j+1)*rise,(j+1)*depth,.145,bronze);
    line(rail,x,height+.9,-3.4,x,height+.9,0,.15,bronze);
    if(!turn)for(let i=1;i<=2;i++)line(trim,x,height+.27*i,0,x,.27*i,landing,.04);
    box(trim,x,.085,(landing+end)/2,.13,.17,end-landing);
    for(let j=0;j<4;j++)box(lamp,x,.17,landing+.55+j,.078,.02,.6,0,0,0,unlit);
  }
  const sign=(text,c,bg,x,y,z,w,h,angle=0)=>{
    const m=mapped(texture(512,128,(ctx,W,H)=>{
      ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.strokeStyle=c;ctx.lineWidth=4;ctx.strokeRect(8,8,W-16,H-16);
      ctx.font='bold 69px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(text,W/2,H*.53,W-42);
    }));
    put(plane,0xffffff,x,y,z,w,h,1,0,Math.PI+angle,0,m);
  };
  function sky(top,horizon,colors){
    panorama(texture(1536,640,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,450);g.addColorStop(0,top);g.addColorStop(1,horizon);
      c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let i=0;i<colors.length;i++){
        c.fillStyle=colors[i];
        for(let x=0;x<w;x++){
          const y=316+i*42+43*Math.sin(x*.013+i)+24*Math.sin(x*.025-i*2)+random()*5;
          c.fillRect(x,y,1,h-y);
        }
      }
    }));
  }
  function foliage(palette){
    const m=mapped(texture(256,256,c=>{
      for(let i=0;i<1550;i++){
        const a=random()*Math.PI*2,r=Math.sqrt(random())*109;
        const x=128+r*Math.sin(a),y=128+r*Math.cos(a);
        c.fillStyle=palette[Math.min(3,Math.floor(y/110+random()*1.8))];
        c.beginPath();c.ellipse(x,y,4+random()*11,3+random()*6,random()*3,0,7);c.fill();
      }
    }),true);
    m.alphaTest=.48;m.side=T.DoubleSide;
    return m;
  }
  if(index<=8){
    const storm=index===4,glass=index===5,tree=index===8;
    const wood=0x77432d,cream=0xffe8bf,green=0x366456;
    const paint=[0,0x88ae9c,0x62362e,0xd6a479,0x473743,0x496e86,0x709cb8,0x392a2b,0x608c46][index];
    sky(storm?'#252949':'#78bcd5',storm?'#8898b4':'#ffdf9e',['#91a2a2','#678e74','#466857']);
    const palette=[0xd85945,0xffc856,0x399688,0x698cc1,0xe9dcc8];
    if(!tree){
      if(!turn)box(wood,0,-.18,6,12,.31,23,0,0,0,grain);
      for(const s of [-1,1]){
        if(turn)continue;
        box(paint,5*s,4.2,6,.16,9,22);
        for(let i=0;i<12;i++){
          box(wood,4.87*s,1.21,i*1.4,.14,2.46,1.38,0,0,0,grain);
          box(trim,4.72*s,2.45,i*1.4,.2,.09,1.4);
        }
        for(let i=0;i<3;i++){
          const z=2+i*4;
          box(rail,s*4.79,4,z,.18,1.56,1.32);
          box(cream,s*4.66,4,z,.1,1.38,1.15);
          ball(palette[(i+index)%5],s*4.57,4,z,.04,.82,.82);
        }
        box(paint,s*3.96,4,14,2.36,9,.24);
        box(wood,s*2.8,3.64,13.75,.19,5.9,.34);
        for(let i=0;i<3;i++){
          const curtain=group(s*(2.33+i*.21),5.96,13.47);
          post(storm?0x556378:cream,0,-2.42,0,.31,4.87,.34,0,0,0,plain,curtain);
          move(t=>curtain.rotation.x=.033*Math.sin(1.4*t+i*.3));
        }
      }
      box(paint,0,.47,14,6,.95,.26);box(paint,0,7.2,14,6,2,.28);
      for(let i=-2;i<=2;i++)box(wood,i*1.34,3.6,13.9,.08,5.5,.23);
      for(let i=0;i<3;i++)box(wood,0,1+i*2.62,13.85,5.8,.1,.22);
      for(let i=0;i<5;i++)box(wood,0,7.65,i*3,10,.26,.29);
      const warm=light(storm?0xadcaff:0xffbd79,0,3,12,12,8);
      if(storm){
        motes(0xbadfff,950,.05,.6,6);
        move(t=>warm.intensity=7+27*Math.pow(Math.max(0,Math.sin(t*1.37)),90));
      }
    }
    if(storm){
      for(const s of [-1,1])for(let i=0;i<6;i++){
        const z=1+i*1.8;
        box(wood,2.8*s,3.9,z,.27,8,.27);
        box(cream,2.8*s,4.4,z,.32,.13,.32);
        halo(lamp,2.8*s,4.2,z,.87);
      }
    }
    if(index===1){
      box(0xd96339,3.11,1.6,8.1,.67,.49,.48);
      box(0x201922,3.11,1.85,8.1,.54,.025,.13);
      const toast=group(3.11,1.8,8.1);
      box(0xf3c17a,0,0,0,.44,.37,.075,0,0,0,plain,toast);
      move(t=>{const u=t%4;toast.position.y=1.67+Math.max(0,u*(4.8-u*6))});
      for(const s of [-1,1]){
        for(let i=0;i<6;i++){
          const z=7+i;
          box(green,s*3.68,.66,z,1.55,1.3,.98);
          box(cream,s*2.89,.68,z,.05,1.12,.91);
          ball(rail,s*2.83,1,z,.12,.1,.1);
          post(palette[i%5],s*3.34,1.62,z,.34,.46,.34);
          post(wood,s*3.34,1.87,z,.37,.07,.37);
        }
        box(cream,s*3.68,1.33,9.5,1.78,.12,6.15);
        post(wood,s*1.96,5.3,9,.036,3.6,.036);
        put(cone,0xd57239,s*1.96,3.62,9,1,.55,1);
        halo(lamp,s*1.96,3.27,9,1.9);
      }
    }
    if(index===2||index===3){
      box(wood,0,1.43,13.12,4,2.86,.83);box(0x24141a,0,1,12.67,2.56,2,.2);
      box(cream,0,2.9,13,4.5,.18,1.28);
      if(index===2){
        const flicker=light(0xff812c,0,1,12,6,5);
        for(let i=-4;i<=4;i++){
          const flame=group(.23*i,.06,12.42);
          put(cone,i%2?0xff7633:0xffdd86,0,.59,0,.54,1.26,.53,0,0,0,unlit,flame);
          move(t=>flame.scale.y=.85+.24*Math.sin(i*3+t*8));
        }
        move(t=>flicker.intensity=7+Math.sin(t*9));halo(0xff7924,0,1,12.2,4);
      }else{
        const screen=new T.MeshBasicMaterial({color:0x73b1d2});
        box(0xffffff,0,1.17,12.53,2.33,1.42,.12,0,0,0,screen);
        move(t=>screen.color.setHSL(.54+.1*Math.sin(t),.4,.45+.08*Math.cos(4*t)));
        for(let i=-2;i<=2;i++){box(rail,i*.73,3.39,13,.57,.77,.09);box(cream,i*.73,3.4,12.94,.47,.65,.05);ball(palette[i+2],i*.73,3.46,12.9,.28,.34,.05)}
      }
      for(const s of [-1,1]){
        box(green,s*3.65,.48,9,1.7,.85,3.7);box(green,s*4.36,1.1,9,.42,1.4,3.7);
        for(let j=0;j<3;j++)box(palette[j],s*3.9,1.29,7.9+j,.45,.77,.83,.12,0,-s*.35);
      }
    }
    if(glass){
      const crystal=new T.MeshPhysicalMaterial({transparent:true,opacity:.34,roughness:.07,metalness:.38,clearcoat:1});
      for(const s of [-1,1])for(let i=0;i<11;i++){
        box(0x83eaff,s*2.45,3,i*1.25,.13,6,1.23,0,0,0,crystal);
        box(0xbbffff,s*2.49,3,i*1.25,.08,6,.04,0,0,0,unlit);
        ball(0x8edfff,s*2.94,5+Math.sin(i),i*1.25,.66,.66,.66,0,0,0,bronze);
      }
    }
    if(index===6){
      const train=group(0,.22,12.15);
      for(let j=0;j<4;j++){
        box(palette[j],j*.67,0,0,.61,.32,.38,0,0,0,plain,train);
        for(const x of [-.2,.2])ball(wood,j*.67+x,-.12,-.19,.19,.19,.08,0,0,0,plain,train);
      }
      post(wood,-.19,.27,0,.14,.3,.14,0,0,0,plain,train);
      move(t=>train.position.x=3.72-t*1.4%9.6);
      for(let i=0;i<56;i++){
        const x=(i%2?1:-1)*(2.2+random()*1.9),z=3+random()*10;
        box(palette[i%5],x,.34,z,.68,.68,.68,0,random()*2,0);
        post(palette[i%5],x,.72,z,.32,.12,.32);
      }
      for(let i=-3;i<=3;i++)ball(palette[(i+3)%5],i*.72,4.6+.11*i*i,12,.59,.78,.59);
    }
    if(index===7){
      const falling=group(-2.91,4.9,7.1);
      box(0xbb413f,0,0,0,.48,.71,.17,0,0,0,plain,falling);
      box(0xffdb99,0,0,0,.49,.68,.12,0,0,0,plain,falling);
      move(t=>{const f=Math.min(1,(t%7)/1.5);
        falling.position.set(-2.91+.7*f,4.9-4.78*f*f,7.1);
        falling.rotation.x=f*4.71;
      });
      for(const s of [-1,1])for(let j=0;j<7;j++){
        box(wood,3.47*s,j*.87,7,1,.1,14);
        for(let i=0;i<54;i++){
          const h=.37+random()*.42;
          box(palette[(j+i)%5],3.42*s,j*.87+h/2,i*.256,.7,h,.226);
          box(lamp,3.06*s,j*.87+h*.75,i*.256,.025,.03,.226);
        }
      }
    }
    if(tree){
      const leaves=foliage(['#d7e981','#89b85c','#588a45','#23564b']);
      for(let i=0;i<16;i++){
        const x=(i%2?1:-1)*(4+random()*3),z=i+1;
        post(wood,x,0,z,.8,21,.8);
        const crown=group(x,0,z);
        for(let j=0;j<4;j++)put(plane,0xffffff,0,random()*12-3,0,5,5,1,0,j*.84,0,leaves,crown);
        move(t=>crown.rotation.z=.032*Math.sin(t+i));
      }
      motes(0xffe87a,180,.08,.17,-.2);
    }
    if(index===2||index===6){
      const pup=group(-2.26,0,9.9);
      const dog=(c,x,y,z,w,h,d)=>ball(c,x,y,z,w,h,d,0,0,0,plain,pup);
      dog(0xce813e,0,.31,0,.62,.61,.77);dog(0xe19c51,0,.76,-.2,.72,.66,.66);
      for(const s of [-1,1]){
        dog(wood,.33*s,.75,-.22,.21,.53,.29);dog(0x21181a,.13*s,.8,-.51,.083,.09,.07);
        dog(cream,.2*s,.1,-.3,.19,.21,.36);
      }
      dog(cream,0,.64,-.52,.36,.24,.21);dog(0x231610,0,.68,-.63,.14,.08,.09);
      move(t=>{pup.position.y=react()?.38*Math.abs(Math.sin(t*8)):0;pup.rotation.y=-.42+.13*Math.sin(t*2)});
    }
  }
  if(farm){
    sky('#78cbe9','#fff1bc',['#83afaa','#76946b','#82a652','#58854c']);
    const field=mapped(texture(512,512,c=>{
      c.fillStyle='#8fad48';c.fillRect(0,0,512,512);
      for(let i=0;i<26000;i++){
        c.fillStyle=['#2b672f77','#f4de7688','#ffb24277','#70943999'][i%4];
        c.fillRect(random()*512,random()*512,.9+random()*2.4,random()*7);
      }
    }),true);
    field.map.wrapS=field.map.wrapT=T.RepeatWrapping;field.map.repeat.set(10,10);
    box(0xffffff,0,-.25,8,62,.4,52,0,0,0,field);
    const canopy=foliage(['#c9de5e','#80b334','#558237','#27532b']);
    const hay=mapped(texture(256,256,c=>{
      c.fillStyle='#c59137';c.fillRect(0,0,256,256);
      for(let j=0;j<3500;j++){
        c.fillStyle=j%3?'#eec76588':'#6b380766';c.fillRect(random()*256,random()*256,1,random()*28);
      }
    }),true);
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const x=s*(3.4+i*.94),z=14.65+.45*i;
        shadow(x,0,z,3,2.3);
        post(0xffffff,x,.53,z,1.26,1.38,1.26,Math.PI/2,0,0,hay);
        for(const side of [-1,1])post(0x704421,x,.53,z+side*.45,1.27,.04,1.27,Math.PI/2);
      }
      for(let i=0;i<8;i++){
        const x=s*(6.96+random()*4.3),z=random()*14;
        post(0x513225,x,1.75,z,.39,3.6,.39);
        shadow(x,0,z,6,6);
        for(let j=0;j<7;j++)put(plane,0xffffff,x+random()*2.6-1.3,3+random()*2.3,z+random()*2,3.6,3.3,1,0,-s*.57,0,canopy);
      }
    }
    for(let j=0;j<27;j++){
      const x=-.074*j+.52*Math.sin(j*.54),z=12.1+j*.29;
      ball(0xd8a95c,x,-.046,z,2.68,.064,.95);
    }
    const pine=0x2e6041;
    for(let i=0;i<62;i++){
      const s=i%2?1:-1;
      const x=s*(5+random()*23),z=20+random()*10;
      put(plane,0xffffff,x,1.03+random()*1.8,z,4+random()*5,4+random()*5,1,0,0,0,canopy);
    }
    // Barn doors and weatherboards.
    const barnX=-6.7;
    box(0x943629,barnX,2.42,19,7,5,5);
    for(let i=0;i<24;i++){
      const x=(i-11.5)*.29,h=4.8+2.7*(1-Math.abs(x)/3.5);
      box(i%2?0xae3f29:0xbf4b32,barnX+x,h/2,16.4,.279,h,.21);
    }
    for(const s of [-1,1]){
      box(0x263e42,barnX+s*1.85,6.09,19,4.93,.24,6.45,0,0,-s*.66);
      box(0xffedcd,barnX+s*1.85,6.09,15.72,4.93,.24,.18,0,0,-s*.66);
      box(0x69261d,barnX+s*.86,1.65,16.17,1.69,3.3,.18);
      box(0xf5e6c5,barnX+s*1.8,1.7,16.02,.17,3.4,.18);
      box(0xf5e6c5,barnX,1.66,16,4.73,.14,.1,0,0,s*.75);
    }
    box(0xf5e6c5,barnX,3.4,16,3.83,.22,.19);
    sign('LA QUINTA','#fff1cc','#713530',barnX,4.62,16,3.75,.98);
    // A windmill with four open lattice sails.
    for(const side of [-1,1]){
      box(0xffe5bd,barnX+side*2.78,2.45,16.14,1.14,1.4,.14);
      box(0x354550,barnX+side*2.78,2.45,16.05,.97,1.25,.14);
      for(let i=0;i<2;i++)box(0xffe5bd,barnX+side*2.78,2.45,15.93,.07,1.25,.09,0,0,i*Math.PI/2);
    }
    box(0x623723,2.85,1,19.39,1.05,2,.19);
    post(0x7e492b,2.85,.12,21,3.56,.38,3.56);
    const wind=group(2.85,4.7,19.55);
    put(new T.CylinderGeometry(.99,1.73,6,24),0xffebbc,2.85,3,21,1,1,1);
    put(cone,0xa63828,2.85,6.74,21,3.23,1.9,3.23);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,dx=Math.cos(a),dy=Math.sin(a);
      for(const offset of [0,.66]){
        box(0x734124,dx*1.92-dy*offset,dy*1.92+dx*offset,0,3.83,.095,.1,0,0,a,plain,wind);
      }
      for(let j=0;j<9;j++){
        const r=1.25+j*.31;
        box(0xffedc3,dx*r-dy*.33,dy*r+dx*.33,0,.17,.77,.1,0,0,a,plain,wind);
      }
    }
    ball(0xad5628,2.85,4.7,19.42,.63,.63,.56);
    move(t=>wind.rotation.z=t*.37);
    for(const s of [-1,1]){
      for(let j=0;j<10;j++){
        const z=-1+j*1.57;
        box(0xe6cc91,s*5.6,.66,z,.19,1.57,.18);
        for(const y of [.53,1.1])box(0xf5e4b5,s*5.6,y,z,.11,.16,1.6);
      }
      for(let j=0;j<4;j++){
        const x=s*(2.48+random()*1.65),z=4.8+j*2.42+random(),wool=0xfff5d9;
        shadow(x,.001,z,2.5,1.72);
        ball(wool,x,.79,z,1.37,1.06,1.48);
        for(let k=0;k<12;k++)ball(wool,x+.51*Math.sin(k*2.4),.96+.19*Math.cos(k*1.7),z+.51*Math.cos(k*2.4),.44,.54,.47);
        for(const dx of [-.34,.34])for(const dz of [-.35,.35])post(0x3b2e2a,x+dx,.27,z+dz,.16,.57,.16);
        const head=group(x,1,z-.65);
        ball(0x43353a,0,0,0,.73,.75,.6,0,0,0,plain,head);
        ball(wool,0,.31,0,.71,.3,.52,0,0,0,plain,head);
        for(const dx of [-1,1]){
          ball(0x493735,dx*.405,.1,0,.37,.17,.18,0,0,dx*.33,plain,head);
          ball(0xfff6db,dx*.15,.035,-.274,.11,.115,.06,0,0,0,plain,head);
          ball(0x17111d,dx*.15,.033,-.308,.061,.072,.032,0,0,0,plain,head);
        }
        move(t=>{head.rotation.y=s*.58+.25*Math.sin(t+j);head.rotation.x=won()?.15*Math.sin(11*t):.36*Math.sin(t*1.4+j)});
      }
      for(let j=0;j<118;j++){
        const x=s*(1.9+random()*5.7),z=random()*15,h=.1+random()*.47;
        post(pine,x,h*.5,z,.024,h,.024);
        ball([0xffbf2e,0xfff0c4,0xff663d][j%3],x,h,z,.145,.108,.145);
      }
    }
    motes(0xfff6c7,128,.051,.32,-.19);
  }
  if(garden){
    sky('#9188bd','#ffe7bb',['#a2859a','#735d84','#494669','#2a4442']);
    const blossom=foliage(['#fff6ef','#ffc7d5','#f190a8','#bc577e']);
    const vermilion=0xb53421,bark=0x422334;
    const pond=mapped(texture(512,512,c=>{
      c.fillStyle='#286e76';c.fillRect(0,0,512,512);
      for(let i=0;i<5200;i++){
        c.fillStyle=i%2?'#ffc4ab26':'#1630562a';c.fillRect(random()*512,random()*512,random()*38+4,random()*2+.5);
      }
    }));
    pond.map.wrapS=pond.map.wrapT=T.RepeatWrapping;pond.map.repeat.set(4,6);
    put(plane,0xffffff,0,-.33,7,56,49,1,-Math.PI/2,0,0,pond);
    move(t=>pond.map.offset.x=t*.018);
    put(disc,0xffebbb,1,7.7,28,4.4,4.4,1,0,Math.PI,0,unlit);
    halo(0xffb17b,1,7.7,27.8,10);
    for(const s of [-1,1]){
      post(vermilion,s*2.03,2.85,14.2,.38,6,.38);
      post(bark,s*2.03,.54,14.2,.5,1.2,.5);
      box(bark,s*2.77,5.99,14.2,1.78,.23,.83,0,0,s*.17);
      for(let j=0;j<5;j++){
        const x=s*(4.81+random()*3.45),z=1.3+j*3.55;
        line(bark,x,0,z,x+s*.37,3.39,z,.47);
        for(let k=0;k<5;k++){
          const dx=(random()-.55)*4,h=3.57+random()*2.54,dz=random()*3-1.5;
          line(bark,x+s*.3,2.6,z,x+dx,h,z+dz,.145);
          for(let n=0;n<5;n++){
            const px=x+dx+random()*1.84-.92,py=h+random()*.95,pz=z+dz+random()*1.52-.76;
            put(plane,0xffffff,px,py,pz,1.94,1.65,1,.05,-s*.53,random()*.45,blossom);
          }
        }
        for(let k=0;k<7;k++)ball(0x4e5360,x+random()*1.7-.85,-.11,z+random()*1.8-.9,1.3,.93,1.28);
      }
      for(let i=0;i<3;i++){
        const x=s*(4.1+i*.61),z=10.7+i;
        post(0x676378,x,.25,z,.49,1.2,.49);
        box(0xffdb93,x,1,z,.55,.54,.55,0,0,0,unlit);
        put(cone,0x393444,x,1.51,z,1.3,.55,1.3);
        halo(0xff8b48,x,1,z-.32,1.7);
      }
      for(let j=0;j<6;j++){
        const x=s*2.45,z=1.1+j*2.2,y=Math.max(0,height-z*rise/depth);
        post(bark,x,(y+1)/2,z,.12,y+1.38,.12);
        ball(0xff8151,x,y+1.19,z,.55,.8,.55,0,0,0,unlit);
        halo(0xff8940,x,y+1.19,z-.28,1.64);
        for(const dy of [-.36,.36])post(bark,x,y+1.19+dy,z,.4,.1,.4);
        for(let k=0;k<4;k++)ball(0x57925c,x+random()*s*2,-.29,z+random(),.48,.033,.48);
      }
      for(let k=0;k<5;k++){
        const koi=group(s*(2.18+k*.47),-.24,0);
        ball(k%2?0xf98042:0xffefd2,0,0,0,.28,.14,.83,0,0,0,plain,koi);
        ball(0xf05229,0,.048,.12,.23,.1,.26,0,0,0,plain,koi);
        put(cone,0xffb595,0,0,-.48,.32,.34,.09,Math.PI/2,0,0,plain,koi);
        move(t=>{const a=t*.44+k*1.25;koi.position.z=8.2+4*Math.sin(a);koi.position.x=s*(3.44+1.46*Math.cos(a));koi.rotation.y=Math.atan2(-s*1.46*Math.sin(a),4*Math.cos(a))});
      }
    }
    // Arched footbridge rising over the pond behind the goal.
    for(let j=-20;j<=20;j++){
      const x=j*.41,y=1.58-.026*x*x;
      box(0x7e3431,x,y,18,.46,.27,2.65,0,0,-.052*x);
      for(const z of [16.8,19.2]){
        if(j%4===0)post(vermilion,x,y+.64,z,.18,1.5,.18);
        box(vermilion,x,y+1.22,z,.49,.11,.13,0,0,-.052*x);
        box(vermilion,x,y+.52,z,.49,.09,.09,0,0,-.052*x);
      }
    }
    box(vermilion,0,4.65,14.2,6.4,.26,.32);box(vermilion,0,5.68,14.2,6.8,.32,.6);
    box(bark,0,5.94,14.2,4.46,.24,.84);
    sign('SAKURA','#ffd296','#412138',0,5.16,13.81,2.3,.72);
    for(let j=0;j<8;j++){
      box(j%2?vermilion:bark,-7,1.05+j*.92,21,3.3-j*.24,.89,3.3-j*.24);
      put(cone,bark,-7,1.53+j*.92,21,6.5-j*.45,.87,6.5-j*.45);
      for(let i=-1;i<=1;i++)box(lamp,-7+i*.34,1.03+j*.92,19.28+j*.12,.16,.36,.04,0,0,0,unlit);
    }
    motes(0xffb8ce,400,.105,.43,.52);
    light(0xff7d48,0,2,12,7,5);
  }
  if(tower){
    const wood=0x603324,brass=0xc48a44,dark=0x221929;
    const floor=0x422229;
    box(floor,0,-.25,4,16,.43,27);
    box(dark,0,4.75,16,17,11,.4);
    const bookColours=[0x873332,0x436859,0x392f56,0x9a562e,0x28505f,0x7a3547];
    for(const s of [-1,1]){
      box(dark,s*6.54,4,6,.44,12,22);
      for(let j=0;j<8;j++){
        const y=j*1.12;
        box(wood,s*6,y,6,1.04,.12,20);
        for(let k=0;k<69;k++){
          const z=-3+k*.27,h=.55+random()*.44;
          box(bookColours[Math.floor(random()*6)],s*6,y+h/2,z,.61,h,.236);
          box(brass,s*5.684,y+h*.74,z,.024,.036,.215);
        }
      }
      for(let j=0;j<6;j++){
        const z=-2+j*3.48;
        post(wood,s*5.51,4.6,z,.48,10,.48);
        for(const y of [1.1,4.6,7.9])post(brass,s*5.51,y,z,.56,.13,.56);
        line(wood,s*5.51,6.6,z,s*3.2,8.9,z,.41);
        box(wood,0,9,z,12,.36,.54);
      }
      for(let j=0;j<5;j++){
        const z=1+j*2.95,y=1.68+Math.max(0,height-z*rise/depth);
        post(brass,s*3,(9+y)/2,z,.04,9-y,.04);
        put(cone,0x277466,s*3,y+.37,z,1.09,.71,1.09);
        ball(lamp,s*3,y+.06,z,.42,.37,.42,0,0,0,unlit);
        halo(0xffaf42,s*3,y,z-.23,1.5);
      }
      const desk=s*3.68;
      box(wood,desk,1.02,9.7,2.65,.21,3);
      shadow(desk,0,9.7,4,5);
      for(const a of [-1,1])for(const b of [-1,1])post(wood,desk+a, .5,9.7+b*1.13,.17,1,.17);
      for(let j=0;j<7;j++){
        box(bookColours[j%6],desk,1.19+.135*j,9.17,1.07,.125,.75,0,.32*Math.sin(j));
        box(0xe5bd89,desk,1.19+.135*j,9.17,1,.071,.765,0,.32*Math.sin(j));
      }
      post(brass,desk,1.56,10.5,.091,1,.091);
      ball(0xffda74,desk,2.03,10.5,.53,.86,.52,0,0,0,unlit);
      halo(lamp,desk,2.1,10.1,1.92);
      // Brass gears mesh visually with opposite directions.
      for(let j=0;j<3;j++){
        const r=j===1?1.56:1.12,x=s*(j===1?4.75:3.44),y=1.39+j*2.53;
        const wheel=group(x,y,14.6);
        put(new T.TorusGeometry(r,.12,8,36),brass,0,0,0,1,1,1,0,0,0,bronze,wheel);
        for(let i=0;i<24;i++){
          const a=i*Math.PI/12;
          box(brass,(r+.13)*Math.cos(a),(r+.13)*Math.sin(a),0,.3,.15,.21,0,0,a,bronze,wheel);
          if(i%4===0)box(brass,0,0,0,r*2,.12,.16,0,0,a,bronze,wheel);
        }
        move(t=>wheel.rotation.z=s*(j===1?-1:1)*t*.25/r);
      }
    }
    const dial=mapped(texture(512,512,c=>{
      const g=c.createRadialGradient(256,256,5,256,256,256);
      g.addColorStop(0,'#fff9d4');g.addColorStop(.86,'#ecc080');g.addColorStop(1,'#885237');
      c.fillStyle=g;c.fillRect(0,0,512,512);c.fillStyle='#381525';
      c.textAlign='center';c.textBaseline='middle';c.font='bold 43px Georgia';
      c.translate(256,256);
      for(let k=0;k<60;k++){
        const a=k*Math.PI/30;
        c.save();c.rotate(a);c.fillRect(-2,-238,4,k%5?10:23);c.restore();
        if(k%5===0)c.fillText(k/5||12,182*Math.sin(a),-182*Math.cos(a));
      }
    }));
    put(disc,0xffffff,0,5,14.12,5.1,5.1,1,0,Math.PI,0,dial);
    put(new T.TorusGeometry(2.58,.156,12,56),brass,0,5,14.12,1,1,1,0,0,0,bronze);
    for(let i=0;i<2;i++){
      const hand=group(0,5,14-i*.08);
      box(dark,0,i?.83:.52,0,i?.09:.18,i?2.23:1.71,.09,0,0,0,plain,hand);
      move(t=>hand.rotation.z=(i?.84:-1.1)+t*(i?.106:.0088));
    }
    const pendulum=group(0,2.39,13.91);
    box(brass,0,-.8,0,.085,1.68,.09,0,0,0,bronze,pendulum);
    ball(brass,0,-1.58,0,.73,.73,.31,0,0,0,bronze,pendulum);
    move(t=>pendulum.rotation.z=.45*Math.sin(t*2.46));
    light(0xffaf49,0,3,11,22,9);
    motes(0xffd791,170,.069,.11,-.13);
  }
  if(city){
    sky('#131230','#ff7e98',['#453465','#31245c','#151833']);
    const neon=0xff488f,cyan=0x44eaff,steel=0x1a203c;
    const cityMaps=[cyan,0xffac84,0xcb8dff].map(color=>mapped(texture(128,384,(c,w,h)=>{
      c.fillStyle='#161732';c.fillRect(0,0,w,h);
      for(let i=0;i<8;i++)for(let j=0;j<26;j++){
        c.fillStyle=random()<.4?'#292d55':'#'+color.toString(16);
        c.globalAlpha=.26+random()*.7;c.fillRect(i*16+2,j*15+3,10,7);
      }
    })));
    for(let j=0;j<3;j++)for(let i=-10;i<=10;i++){
      const h=3+random()*14+(2-j)*4;
      box(0xffffff,i*3.37,-6+h/2,30-j*5,3.14,h,3.8,0,0,0,cityMaps[(i+12+j)%3]);
    }
    for(const s of [-1,1]){
      for(let k=0;k<10;k++){
        const h=6+random()*14,z=3.5*k-6;
        box(0xffffff,s*(8+random()*4),h/2-7,z,3,h,3.2,0,0,0,cityMaps[k%3]);
      }
      for(let j=0;j<6;j++){
        const z=1+j*2.34;
        box(steel,s*3.5,0,z,2,.22,2.34);box(steel,s*3.6,2,z,.16,4,.16);
        box(s===1?cyan:neon,s*3.48,2.5,z,.07,2.94,.09,0,0,0,unlit);
        halo(s===1?cyan:neon,s*3.48,2.5,z-.12,1.25,5);
      }
      sign(s===1?'TOKYO  •  05':'PULSO FINO',s===1?'#6dfdff':'#ff91ce','#201234',s*4.39,4.75,12,4,1.12,s*-.22);
      light(s===1?cyan:neon,s*2,2,8,9,6);
    }
    // Lit platform and supports below the rails.
    for(const side of [-1,1]){
      box(steel,side*4.5,-.38,10,5,.68,7.3);
      for(let i=0;i<11;i++)box(i%3?cyan:neon,side*(2.3+i*.34),-.029,10,.044,.012,7.16,0,0,0,unlit);
      box(steel,side*5,-2.55,15.7,.8,8,.84);
    }
    // Elevated train, lit passenger windows and door seams.
    box(steel,0,1.33,15.8,50,.56,2.65);
    box(cyan,0,1.33,14.43,50,.052,.04,0,0,0,unlit);
    const train=group(0,1.72,15.75);
    for(let i=-1;i<=1;i++){
      const x=i*6.04;
      box(0xb6cade,x,.73,0,5.93,1.56,1.63,0,0,0,plain,train);
      box(neon,x,.31,-.83,5.93,.12,.05,0,0,0,unlit,train);
      for(let k=-4;k<=4;k++)box(k%3?0xffdd94:0xaafaff,x+k*.62,.93,-.83,.47,.62,.06,0,0,0,unlit,train);
    }
    move(t=>train.position.x=((t*4.15+21)%55)-27.5);
    const burst=new T.BufferGeometry(),stars=new Float32Array(96*3);
    const particles=new T.BufferAttribute(stars,3);burst.setAttribute('position',particles);
    const show=new T.Points(burst,new T.PointsMaterial({color:0xffe492,size:.165,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    show.frustumCulled=false;room.add(show);
    let started;
    move(t=>{
      show.visible=won()&&!reduced.matches;
      if(!show.visible){started=null;return}
      started??=t;
      const a=(t-started)%1.5;
      show.material.opacity=Math.max(0,1-a*.67);
      for(let i=0;i<96;i++){
        const r=a*(1+i%6*.34);
        particles.setXYZ(i,(i%2?4:-4)+r*Math.cos(i*2.4),4.58+r*Math.sin(i*2.4)-a*a,12);
      }
      particles.needsUpdate=true;
    });
    // Illuminated lattice tower above the train.
    for(const s of [-1,1]){
      line(neon,s*2.25,0,19,s*.18,9.65,19,.17,unlit);
      for(let j=0;j<10;j++){
        line(0xff9569,s*(2.25-j*.21),j,19,-s*(2.04-j*.21),j+1,19,.055,unlit);
      }
    }
    box(0xffd89c,0,6.3,19,2.46,.46,1.1,0,0,0,unlit);
    post(neon,0,10,19,.084,4,.084,0,0,0,unlit);
    halo(neon,0,8.4,18.6,4,8);
    motes(0x92dfff,265,.059,.3,3.3);
  }
  // Each coin lights one beacon alongside the destination.
  const lights=[];
  for(let i=0;i<3;i++){
    const lampMat=new T.MeshBasicMaterial({color:0x493e42});
    lights.push(lampMat);
    for(const s of [-1,1])ball(0xffffff,s*1.64,.23,landing+.8+i*1.3,.19,.19,.19,0,0,0,lampMat);
  }
  for(const [parent,mats] of batches)for(const [material,geometries] of mats)for(const [geometry,items] of geometries){
    const batch=new T.InstancedMesh(geometry,material,items.length);
    items.forEach(([matrix,c],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,colour.set(c))});
    batch.castShadow=batch.receiveShadow=material.isMeshStandardMaterial;
    parent.add(batch);
  }
  animate.push(t=>{
    for(const f of motions)f(reduced.matches?0:t);
    lights.forEach((m,i)=>m.color.set(won()?0x64ffd1:coinsTaken(i)?0xffda64:0x554446));
  });
}
