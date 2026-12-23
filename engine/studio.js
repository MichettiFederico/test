// Household props are evaluated on the fixed simulation clock. Recorded hit
// times also drive the replay, so a replay never awards points a second time.
const propsLayer=new THREE.Group();
scene.add(propsLayer);
const propList=[], waterMarks=[];
const walnut=0x96593c, teal=0x349987, butter=0xffcf69, coral=0xe6614b;
const paintBox=(g,c,x,y,z,w,h,d)=>mesh(new RoundedBoxGeometry(w,h,d,1,.012),std(c,.66),x,y,z,g,false);
function buildProps(){
  const geo=new Set(),mat=new Set();
  propsLayer.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mat.add(o.material)});
  geo.forEach(g=>g.dispose());mat.forEach(m=>m.dispose());propsLayer.clear();
  propList.length=waterMarks.length=0;
  const add=(type,x,z,r=.18)=>{
    const g=new THREE.Group(),y=surfaceY(z);
    propsLayer.add(g);g.position.set(x,y,z);
    const part=(c,X,Y,Z,w,h,d)=>paintBox(g,c,X,Y,Z,w,h,d);
    if(type==='ball'){
      mesh(new THREE.SphereGeometry(r,18,12),std(coral,.27),0,r,0,g,false);
      mesh(new THREE.TorusGeometry(r,.012,6,24),std(butter),0,r,0,g,false);
    }else if(type==='tile'){
      part(teal,0,.134,0,.14,.268,.046);
      for(let j=0;j<3;j++)part(0xffedbf,0,.06+.075*j,-.025,.024,.024,.008);
    }else if(type==='glass'){
      const glass=new THREE.MeshPhysicalMaterial({color:0x8be8ff,transparent:true,opacity:.52,roughness:.1,side:THREE.DoubleSide});
      mesh(new THREE.CylinderGeometry(.108,.075,.26,20,1,true),glass,0,.13,0,g,false);
      mesh(new THREE.TorusGeometry(.107,.009,6,20),std(0xd8ffff),0,.26,0,g,false).rotation.x=Math.PI/2;
      for(let j=0;j<9;j++){
        const chip=mesh(new THREE.TetrahedronGeometry(.055),glass,0,0,0,g,false);
        chip.visible=false;
      }
    }else if(type==='books'){
      for(let j=0;j<4;j++)part([teal,coral,butter,0x5655ab][j],0,.038+j*.074,0,.4,.074,.28).rotation.y=j*.14;
    }else if(type==='pillow'){
      mesh(new RoundedBoxGeometry(.5,.18,.37,4,.085),std(0xe69294,.96),0,.09,0,g,false);
      part(0xffdead,0,.09,0,.51,.018,.38);
    }else if(type==='box'){
      part(0xc38d59,0,.16,0,.35,.32,.34);part(0xffdd99,0,.322,0,.07,.009,.33);
    }else if(type==='plant'){
      mesh(new THREE.CylinderGeometry(.105,.07,.16,12),std(0xc86242),0,.08,0,g,false);
      for(let j=0;j<6;j++){
        const leaf=mesh(new THREE.SphereGeometry(1,8,6),std(j%2?0x94c850:teal),.08*Math.cos(j),.22,.08*Math.sin(j),g,false);
        leaf.scale.set(.045,.12,.03);leaf.rotation.z=Math.cos(j);
      }
    }else if(type==='wet'){
      const m=new THREE.MeshPhysicalMaterial({color:0x66e8ff,transparent:true,opacity:.62,roughness:.04});
      const wet=mesh(new THREE.CircleGeometry(r,24),m,0,.016,0,g,false);
      wet.rotation.x=-Math.PI/2;wet.scale.y=.69;
    }
    propList.push({type,g,r,x,y,z,at:Infinity});
  };
  const i=mode==='free'?99:mode==='level'?levelIdx:-1;
  if([1,2,6,99].includes(i)){
    const side=i===2?-1:1;
    add('ball',side*.88,BOTTOM_Z+.25,.17);
    for(let j=0;j<6;j++)add('tile',side*.88,BOTTOM_Z+.59+j*.2,.09);
    add('glass',side*.88,BOTTOM_Z+1.86,.11);
  }
  if(i===3||i===99)add('pillow',-1.01,2.79,.25);
  if(i===5||i===99)add('wet',.94,3.41,.32);
  if(i===6||i===99)add('box',-.98,4.03,.2);
  if(i===8||i===99)add('plant',1.17,1.55,.15);
  if(i===9||i===99)add('books',1.04,5.27,.22);
  if(i===99)for(const k of [2,5,8]){
    const z=(k+.5)*STEP_D,g=new THREE.Group();
    const type=save.track||'classic';if(type==='classic')break;
    propsLayer.add(g);g.position.set(0,surfaceY(z),z);
    if(type==='belt'){
      for(let j=0;j<6;j++)paintBox(g,j%2?teal:butter,0,.009,0,3.1,.015,.054);
    }else if(type==='fork'){
      paintBox(g,coral,0,.14,0,.16,.28,.45);
      paintBox(g,teal,-.81,.015,0,1.36,.02,.53);
      paintBox(g,butter,.81,.015,0,1.36,.02,.53);
    }else{
      paintBox(g,type==='lift'?teal:walnut,0,-.055,0,2.96,.11,.52);
      paintBox(g,butter,0,-.012,-.22,2.97,.025,.045);
    }
    propList.push({type,g,x:0,y:surfaceY(z),z,r:1.5,k,at:Infinity});
  }
}
function contactProps(body,b,imp){
  const [x,y,z]=body.p;
  for(let i=0;i<propList.length;i++){
    const o=propList[i];
    if(o.k!==undefined){
      if(Math.abs(z-o.z)>.27||Math.abs(x)>1.48)continue;
      if(o.type==='belt'&&body.grounded)body.v[2]+=4.7*DT;
      if(o.type==='fork'&&y<o.y+.45&&o.at===Infinity){
        o.at=body.t;
        if(Math.abs(x)<.31)body.v[0]+=(Math.sign(x)||1)*.58;
        if(x>.32)trick('Ruta dorada',125);else body.v[2]*=.93;
      }
      if(o.type==='lift'||o.type==='drop'){
        const top=o.y+platformHeight(o,body.t);
        if(y-b.r<top&&y>o.y-.05&&body.v[1]<=0){
          if(o.at===Infinity)o.at=body.t;
          body.p[1]=top+b.r;
          imp=Math.max(imp,-body.v[1]);
          body.v[1]=Math.max(0,-body.v[1]*.16);body.grounded=true;
        }
      }
      continue;
    }
    if(body.t>=o.at)continue;
    const lastProp=propList[i-1];
    const chain=(o.type==='tile'||o.type==='glass')&&lastProp&&
      ['ball','tile'].includes(lastProp.type)&&body.t>=lastProp.at+.072;
    // The first kitchen ball is linked to the pressure plate on the landing.
    const plate=mode==='level'&&levelIdx===1&&o.type==='ball'&&z>=BOTTOM_Z&&Math.abs(x)<.56;
    if(!chain&&!plate&&(Math.abs(z-o.z)>o.r+b.r||Math.abs(x-o.x)>b.len*.45+o.r||
      y<o.y-.04||y>o.y+b.r+(o.type==='wet'?.045:o.r*2+.045)))continue;
    o.at=body.t;o.direction=Math.sign(o.x-x)||1;
    body.chain=(body.chain||0)+1;
    if(!chain){
      if(o.type==='ball'&&!plate){body.v[0]-=o.direction*.24;body.v[2]*=.91}
      if(o.type==='wet'){body.v[2]*=1.08;body.w[0]*=1.08}
      if(o.type==='pillow'||o.type==='box'){body.cushion=body.t+.16;body.v[2]*=.77}
      if(o.type==='books')body.v[2]*=.84;
    }
    if(audio.ctx&&audio.on){
      const f=({glass:2620,ball:195,tile:690+i*64,books:154,wet:408,box:110,plant:480})[o.type]||96;
      audio.tone(f,audio.ctx.currentTime,.105,.065,'sine',o.x/1.6);
      if(o.type==='glass')audio.burst(audio.ctx.currentTime,.14,.12,4500,'highpass');
    }
    if(body.chain===5)trick('¡Reacción en cadena!',350);
  }
  return body.t<body.cushion?imp*.48:imp;
}
function platformHeight(o,t){
  if(o.type==='lift')return .12+.11*Math.sin(t*3.9+o.k);
  return Math.max(0,.21-Math.max(0,t-o.at-.05)**2*8);
}
function showProps(t){
  for(const o of propList){
    const {type,g,x,y,z,at,direction}=o;
    if(o.k!==undefined){
      if(type==='belt')g.children.forEach((bar,j)=>bar.position.z=(j*.09+t*.72)%.54-.27);
      if(type==='lift'||type==='drop')g.position.y=y+platformHeight(o,t);
      continue;
    }
    const a=clamp(t-at,0,2),u=Math.min(1,a*5);
    g.position.set(x,y,z);g.rotation.set(0,0,0);g.scale.setScalar(1);
    if(type==='tile')g.rotation.x=u*Math.PI/2;
    if(type==='ball'){
      g.position.z+=1.7*a;g.position.x+=(direction||0)*a*.26;
      g.position.y+=Math.abs(Math.sin(a*7))*.52*Math.exp(-a*1.8);
      g.rotation.x=a*9;
    }
    if(type==='glass')g.children.forEach((m,j)=>{
      m.visible=j<2?!a:!!a;
      if(j>=2){
        m.position.set(Math.cos(j*8)*u*.35,.03+Math.max(0,a*(2.5-6*a)),Math.sin(j*8)*u*.34);
        m.rotation.set(j*u,j*2*u,0);m.scale.y=1-.79*u;
      }
    });
    if(type==='books'||type==='plant')g.children.forEach((m,j)=>{
      if(!j)return;
      m.position.x=Math.sin(j*4)*(.08+u*.34);
      m.position.y=lerp(type==='books'?.038+j*.074:.22,.045,u)+Math.sin(u*Math.PI)*j*.05;
      m.rotation.z=u*1.4;
    });
    if(type==='box'||type==='pillow')g.scale.y=1-(type==='box'?.65*u:.72*Math.sin(u*Math.PI));
    if(type==='wet')g.scale.x=1+u*.23;
  }
  for(const m of waterMarks)m.visible=t>=m.userData.t;
}
function splashMark(broken=false){
  const content=CONTENTS[contentOf(cur.bottle)];
  if(content.color===null||content.phys==='sand'||waterMarks.length>=12)return;
  const [x,,z]=S.p;
  if(Math.abs(x)>1.5||z>END_Z||HZ&&!hzSolid(S,x,z,false))return;
  const m=mesh(new THREE.CircleGeometry(broken?.3:.062,16),
    new THREE.MeshPhysicalMaterial({color:content.color,opacity:.66,roughness:.055,transparent:true,depthWrite:false}),
    x,surfaceY(z)+.022,z,propsLayer,false);
  m.rotation.x=-Math.PI/2;m.scale.y=.68;m.userData.t=S.t;waterMarks.push(m);
}
const miloTag=mesh(new THREE.TorusGeometry(.104,.018,7,22),std(0x21877b),0,.29,0,cat,false);
miloTag.rotation.x=Math.PI/2;
const bell=mesh(new THREE.SphereGeometry(.032,12,8),std(0xffcf55,.22,.65),0,.27,-.116,cat,false);
let idleSince=0;
function miloFrame(){
  const sleeping=state==='aim'&&!drag&&clock-idleSince>12;
  const alarm=state==='end'&&integrity<=0;
  miloTag.visible=save.wins>=1;bell.visible=save.wins>=3;
  if(sleeping){
    catParts.head.rotation.x=-.48;
    catParts.eyes.forEach(e=>e.scale.y=.06);
  }
  cat.scale.y=1.35*(sleeping?.68+.018*Math.sin(clock*2):1);
  if(alarm&&!calm.matches){
    cat.position.x-=Math.min(1.85,endT*3);
    cat.position.y+=Math.max(0,.35*Math.sin(Math.min(1,endT*2)*Math.PI));
  }
}
function highlight(dist,win){
  if(S.chain>=5)return 'Caos total';
  if(!win)return '';
  if(integrity<=1)return 'Milagro';
  if(!adjusted&&dist<.01)return 'Cirujano';
  if(!adjusted&&integrity>=85&&dist<.18&&brakeLeft===BRAKE_MAX)return 'Pulso perfecto';
  if(S.savedEdge)return 'Salvación';
  if(S.flight>=4)return 'Volador';
  if(integrity===100)return 'Intocable';
  return '';
}
function advancedStep(b,h){
  if(!S.grounded){
    S.leftStep??=S.maxStep;
    S.flight=Math.max(S.flight||0,S.maxStep-S.leftStep);
  }else S.leftStep=null;
  if(Math.abs(S.p[0])>1.26)S.savedEdge=true;
  if(save.steer&&S.steerBudget>0&&Math.abs(S.turnInput||0)>.001){
    const j=clamp(S.turnInput,-.8*DT,.8*DT);
    S.v[0]+=j;S.turnInput-=j;S.steerBudget-=Math.abs(j);
  }
  if(mode==='free'){
    const fill=fillRatio();
    b.mass*=.52+.96*fill;
    h.roll*=1+.45*(fill-.5);
    h.restitution*=1.3-.6*fill;
    const ph=CONTENTS[contentOf(cur.bottle)].phys;
    if(ph==='sand')S.w[0]-=.6*Math.sin(S.t*5)*DT;
    if(ph==='fizz')h.restitution*=1+(S.pressure||0);
    if(cur.bottle==='square'&&S.grounded)S.v[2]*=1-DT*.28*Math.abs(Math.sin(S.q[0]*8));
  }
  if(S.leaking&&S.t>(S.dropAt||0)){
    S.dropAt=S.t+.145;S.spilled=Math.min(.35,(S.spilled||0)+.025);splashMark();
  }
}
function fillRatio(){
  return mode==='free'?clamp((save.fill||55)/100,.2,.9):GLASS[cur.bottle].fill;
}
function protectImpact(imp){
  if(imp>1.5&&mode==='free')S.pressure=Math.min(.48,(S.pressure||0)+.045);
  if(save.perfectBrake&&imp>1.6&&braking&&S.t-S.brakeAt<.13&&brakeLeft>0){
    S.brakeAt=-1;trick('¡Freno perfecto!',80);return imp*.75;
  }
  return imp;
}
$('gl').addEventListener('pointermove',e=>{
  if(save.steer&&state==='roll'&&!paused&&e.pointerType==='mouse'&&S.steerBudget>0)
    S.turnInput=clamp((S.turnInput||0)-e.movementX*.002,-.22,.22);
});

// A challenge carries at most 64 samples, delta time is in centiseconds.
// Positions are display-only. Never feed shared data into the simulation.
function encodeTrail(run){
  const bytes=[];
  for(let i=0;i<run.length;i+=Math.ceil(run.length/63)){
    const {p,t}=run[i],n=Math.round(t*100);
    bytes.push(n>>8,n&255,Math.round((p[0]+3)*40),Math.round((p[1]+6)*32),Math.round((p[2]+2)*16));
  }
  return btoa(String.fromCharCode(...bytes));
}
function decodeTrail(code){
  if(!code||code.length>440)return [];
  try{
    const bytes=Array.from(atob(code),c=>c.charCodeAt(0)),path=[];
    if(bytes.length%5)return [];
    for(let i=0;i<bytes.length;i+=5){
      const t=(bytes[i]*256+bytes[i+1])/100;
      if(t>15||t<=(path.at(-1)?.[0]??-1))return [];
      path.push([t,bytes[i+2]/40-3,bytes[i+3]/32-6,bytes[i+4]/16-2,Math.sin(t*6),0,0,Math.cos(t*6)]);
    }
    return path;
  }catch{return []}
}
const partyScores=()=>duel.scores.map((s,i)=>'J'+(i+1)+' · '+s).join('   /   ');
function partyStart(ids=duel?.ids||['kids','kids']){
  mode='duel';closeSheet();closeRescue();dailyContent=null;
  duel={turn:0,ids,scores:ids.map(()=>0),shots:ids.map(()=>0)};
  lastShot=null;ghost.count=0;variant=0;attempts=0;setup('cabin',ids[0]);
}
function partyPoints(win,dist,n){
  if(!win)return 0;
  const accuracy=Math.round(1000*Math.max(0,1-dist/2));
  return Math.round(integrity)*4+accuracy+n*100;
}
function bottleStyle(){
  return save.design?.active?save.design:null;
}
function menuTools(kind,el,head,sh){
  if(kind==='home'){
    const shortcuts=el('div','quick');
    for(const [key,label] of [['workshop','Taller y juego libre'],['party','Duelo local'],['preferences','Opciones'],['album','Álbum de Milo']])
      el('button','',label,shortcuts).onclick=()=>openSheet(key);
    return;
  }
  const field=(title,type,initial,choices)=>{
    const row=el('label','pf-field');el('span','',title,row);
    const input=el(type==='select'?'select':'input','','',row);
    if(choices)for(const [id,text] of choices){
      const option=el('option','','',input);option.value=id;option.textContent=text;
    }
    if(type!=='select')input.type=type;
    input.value=initial;return input;
  };
  if(kind==='party'){
    head('Duelo local');
    el('p','small','Cinco tiros por persona. Sumá hasta 1000 puntos por precisión, 400 por integridad y 100 por moneda. Cada turno empieza en la misma casa.');
    const count=field('Jugadores','select','2',[[2,'2'],[3,'3'],[4,'4']]);
    const players=Array.from({length:4},(_,i)=>field('Jugador '+(i+1),'select','kids',Object.values(BOTTLES).map(b=>[b.id,b.name])));
    count.onchange=()=>players.forEach((p,i)=>p.parentElement.hidden=i>=+count.value);
    count.onchange();
    el('button','main','Comenzar').onclick=()=>partyStart(players.slice(0,+count.value).map(p=>p.value));
  }
  if(kind==='album'){
    head('Álbum de Milo');setDen(el);
    el('p','small','Milo gana su collar con una victoria y el cascabel con tres. Se duerme si esperás un rato antes de lanzar.');
    for(const [name,goal] of [['Pulso perfecto','Tres estrellas sin frenar'],['Milagro','Llegá con 1%'],['Cirujano','A menos de 1 cm'],['Salvación','Recuperá la botella desde el borde'],['Volador','Saltá cuatro peldaños'],['Intocable','Sin daños'],['Caos total','Activá cinco objetos']]){
      const n=save.moments?.[name]||0;
      el('div','pf-field','<b>'+(n?'★ ':'☆ ')+name+'</b><small>'+goal+' · '+n+'</small>');
    }
  }
  if(kind==='workshop'){
    head('Taller y juego libre');
    const style=save.design||{};
    const bottleId=field('Botella','select',cur.bottle,Object.values(BOTTLES).map(b=>[b.id,b.name]));
    const track=field('Escalera','select',save.track||'classic',[['classic','Clásica'],['lift','Plataformas móviles'],['belt','Cintas transportadoras'],['drop','Tablas que ceden'],['fork','Doble carril · dorado con bonus']]);
    const drink=field('Contenido','select',save.content[cur.bottle]||DEFAULT_CONTENT[cur.bottle],Object.entries(CONTENTS).map(([id,c])=>[id,c.name]));
    bottleId.onchange=()=>drink.value=save.content[bottleId.value]||DEFAULT_CONTENT[bottleId.value];
    const amount=field('Llenado','range',save.fill||55);
    amount.min=20;amount.max=90;amount.step=5;amount.value=save.fill||55;
    const label=el('small','','',amount.parentElement);
    amount.oninput=()=>label.textContent=amount.value+'%';amount.oninput();
    const name=field('Etiqueta','text',style.name||'');name.maxLength=14;
    const sticker=field('Sello','select',style.sticker||'◆',['◆','★','♥','●','✦'].map(v=>[v,v]));
    const tint=field('Color del vidrio','color',style.tint||'#a4f5df');
    const cap=field('Tapa','color',style.cap||'#f8cb55');
    const ink=field('Fondo de etiqueta','color',style.ink||'#17483c');
    const finish=field('Acabado','select',style.finish||'clear',[['clear','Transparente'],['frost','Mate'],['steel','Metalizado']]);
    el('p','small','Probá todas las botellas acá. El llenado cambia el peso, el rebote y el sonido en Libre. El diseño también se usa en campaña.');
    el('button','main','Guardar y jugar').onclick=()=>{
      const id=bottleId.value;
      save.design={active:true,name:name.value.trim(),sticker:sticker.value,tint:tint.value,cap:cap.value,ink:ink.value,finish:finish.value};
      save.track=track.value;save.fill=+amount.value;save.content[id]=drink.value;persist();
      thumbs={};closeSheet();mode='free';dailyContent=null;lastShot=null;ghost.count=0;setup('cabin',id);
    };
    el('button','','Diseño original').onclick=()=>{delete save.design;persist();thumbs={};buildBottle(cur.bottle);openSheet('workshop',true)};
  }
  if(kind==='preferences'){
    head('Opciones');
    const aimOptions=el('div','quick');preference(aimOptions,'aimGuide','Ajustar tiros cercanos',true);
    el('p','small','Un tiro ajustado permite avanzar y ganar hasta dos estrellas. Para la tercera, apuntá con precisión sin corrección.');
    const playback=el('div','quick');preference(playback,'showBest','Fantasma',true);preference(playback,'autoReplay','Repetir destacados',false);
    const rate=field('Límite de FPS','select',save.fps||0,[[0,'Automático'],[30,'30'],[60,'60'],[120,'120']]);
    rate.onchange=()=>{save.fps=+rate.value;persist()};
    el('button','card','Panel de juego').onclick=()=>openSheet('stats');
    const options=el('div','quick');
    for(const [key,title] of [['progressive','Freno progresivo'],['perfectBrake','Freno perfecto'],['steer','Corregir con mouse'],['contrast','Alto contraste']])
      preference(options,key,title,false);
    el('p','small','Para un freno perfecto, presioná justo antes de tocar un escalón. La corrección lateral tiene un impulso limitado por tiro.');
    const lang=field('Idioma · Language','select',save.lang||'es',[['es','Español'],['en','English'],['pt','Português']]);
    lang.onchange=()=>{save.lang=lang.value;persist();location.reload()};
    const quality=field('Gráficos','select',QUALITY_MODE,[['auto','Automático'],['low','Rendimiento'],['high','Alta calidad']]);
    quality.onchange=()=>{localStorage.setItem('pulso_quality_mode',quality.value);location.reload()};
    const backup=el('div','quick');
    el('button','','Exportar progreso').onclick=backupProgress;
    const input=el('input','','',backup);input.type='file';input.accept='.json';input.hidden=true;
    el('button','','Importar progreso').onclick=()=>input.click();
    input.onchange=()=>importProgress(input.files[0]);
    el('button','','Informar un error').onclick=()=>window.open('https://github.com/MichettiFederico/test/issues/new','_blank','noopener');
  }
}
function backupProgress(){
  const keys=['level','unlocked','wins','xp','coins','stars','best','ownB','ownH','ownC','owned','xt2','moments'];
  const progress=Object.fromEntries(keys.map(k=>[k,save[k]]));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'pulso-1',progress})],{type:'application/json'}));
  a.download='pulso-fino-progreso.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
async function importProgress(file){
  if(!file)return;
  try{
    if(file.size>200000)throw Error();
    const {format,progress:p}=JSON.parse(await file.text());
    if(format!=='pulso-1'||!Number.isInteger(p.unlocked)||p.unlocked<1||p.unlocked>LEVEL_CAP)throw Error();
    const next=structuredClone(save);
    for(const key of ['unlocked','wins','xp','coins']){
      if(!Number.isSafeInteger(p[key])||p[key]<0||p[key]>1e9)throw Error();
      next[key]=Math.max(next[key],p[key]);
    }
    if(p.unlocked>save.unlocked)next.level=clamp(Number.isInteger(p.level)?p.level:1,1,p.unlocked);
    for(const [key,ids] of [['ownB',Object.keys(BOTTLES)],['ownH',HOUSE_IDS],['ownC',Object.keys(CONTENTS)],['owned',SKINS.map(s=>s.id)]])
      next[key]=[...new Set([...next[key],...p[key].filter(v=>ids.includes(v))])];
    for(let i=1;i<=LEVEL_CAP;i++){
      if(p.stars[i])next.stars[i]=[0,1,2].map(j=>+(!!next.stars[i]?.[j]||p.stars[i][j]===1));
      if(Number.isSafeInteger(p.best[i]))next.best[i]=Math.max(next.best[i]||0,p.best[i]);
    }
    for(const l of XT_LEVELS)if(p.xt2?.[l.name])next.xt2[l.name]=1;
    next.moments??={};
    for(const key of ['Pulso perfecto','Milagro','Cirujano','Salvación','Volador','Intocable','Caos total']){
      if(Number.isSafeInteger(p.moments?.[key]))next.moments[key]=Math.max(next.moments[key]||0,p.moments[key]);
    }
    localStorage.setItem(KEY,JSON.stringify(next));location.reload();
  }catch{toast('No se pudo importar el progreso')}
}
const studioStyle=document.createElement('style');
studioStyle.textContent=`
#sheet .pf-field:not([hidden]){display:flex;align-items:center;justify-content:space-between;gap:12px;background:#163c35;border:1px solid #ffe6b326;color:#ffeecf;padding:10px 14px;border-radius:14px;margin:7px 0;flex-wrap:wrap}
.pf-field select,.pf-field input{max-width:100%;accent-color:#ffda94;background:#fff3cf;color:#173b34;border:0;padding:6px;border-radius:8px;font:600 14px system-ui}
.pf-field input[type=color]{padding:1px;width:70px;height:32px}
.pf-field input[type=range]{flex:1}
body.pf-contrast #sweet{background:repeating-linear-gradient(45deg,#fff,#fff 4px,#151515 4px,#151515 8px)!important;border:2px solid #fff}
body.pf-contrast #brkf{background:#ffda00!important}
body.pf-contrast #aval,body.pf-contrast #pval{background:#000!important;color:#fff!important}
`;
document.head.append(studioStyle);
function contrastMode(){
  document.body.classList.toggle('pf-contrast',!!save.contrast);
  target.children.forEach((o,i)=>o.material.color.set((save.contrast?[0x20bfff,0xffffff,0xffd100]:[0x8fe3b8,0xfff1cf,0xffc966])[i]));
}
contrastMode();

// Localize interface text only, never filenames, personal labels or level IDs.
const translations=[
 ['Taller y juego libre','Workshop & free play','Oficina e jogo livre'],
 ['Duelo local','Local match','Duelo local'],['Opciones','Options','Opções'],
 ['Álbum de Milo','Milo’s album','Álbum do Milo'],['Menú principal','Main menu','Menu principal'],
 ['Menú','Menu','Menu'],['Niveles extremos','Extreme levels','Níveis extremos'],
 ['Niveles','Levels','Níveis'],['Nivel','Level','Nível'],['Colección','Collection','Coleção'],
 ['Botellas','Bottles','Garrafas'],['Estilos','Styles','Estilos'],['Casas','Houses','Casas'],
 ['Circuito de curvas','Curved stairs','Circuito de curvas'],['Volver','Back','Voltar'],
 ['Recuerdos de la campaña','Campaign keepsakes','Lembranças da campanha'],
 ['Contenido','Contents','Conteúdo'],['Frená dentro del redondel','Stop inside the circle','Pare dentro do círculo'],
 ['Tocá,','Click,','Clique,'],['arrastrá hacia atrás','drag down','arraste para baixo'],
 ['y soltá.','and release.','e solte.'],['Freno · mantené apretado','Hold to brake','Segure para frear'],
 ['Mantené el clic derecho para frenar','Hold right click to brake','Segure o botão direito para frear'],
 ['Soltá al llegar a la franja verde','Release in the green zone','Solte na faixa verde'],
 ['Pausa','Pause','Pausa'],['Seguir','Continue','Continuar'],['Reintentar','Retry','Tentar de novo'],
 ['Repetición','Replay','Replay'],['Desafiar','Challenge','Desafiar'],['¡NIVEL SUPERADO!','LEVEL CLEARED!','NÍVEL CONCLUÍDO!'],
 ['SIGUIENTE NIVEL','NEXT LEVEL','PRÓXIMO NÍVEL'],['Clic en cualquier lugar','Click anywhere','Clique em qualquer lugar'],
 ['Centro','Center','Centro'],['Nuevo récord','New best','Novo recorde'],['Mejor','Best','Melhor'],
 ['Jugadores','Players','Jogadores'],['Jugador','Player','Jogador'],['Comenzar','Start','Começar'],
 ['Botella','Bottle','Garrafa'],['Llenado','Fill','Volume'],['Etiqueta','Label','Rótulo'],['Sello','Stamp','Selo'],
 ['Color del vidrio','Glass color','Cor do vidro'],['Tapa','Cap','Tampa'],['Fondo de etiqueta','Label color','Cor do rótulo'],
 ['Acabado','Finish','Acabamento'],['Guardar y jugar','Save and play','Salvar e jogar'],['Diseño original','Original design','Design original'],
 ['Freno progresivo','Progressive braking','Freio progressivo'],['Freno perfecto','Perfect brake','Freio perfeito'],
 ['Corregir con mouse','Mouse steering','Correção com mouse'],['Alto contraste','High contrast','Alto contraste'],
 ['Gráficos','Graphics','Gráficos'],['Exportar progreso','Export progress','Exportar progresso'],
 ['Importar progreso','Import progress','Importar progresso'],['Informar un error','Report a bug','Relatar erro'],
 ['Fantasma','Ghost','Fantasma'],['Repetir dianas perfectas','Replay bullseyes','Repetir acertos perfeitos'],
 ['Sí','Yes','Sim'],['No','No','Não'],['Invitar a un amigo','Invite a friend','Convidar um amigo']
];
function localizeUI(){
  const lang=save.lang==='en'?1:save.lang==='pt'?2:0;if(!lang)return;
  document.documentElement.lang=save.lang;
  const lookup=new Map(translations.map(row=>[row[0],row[lang]]));
  function translate(node){
    if(node.nodeType===3){
      if(node.parentElement?.closest('script,style,textarea'))return;
      const raw=node.data.trim();
      const txt=lookup.get(raw)||raw.replace(/^(‹ |Ⅱ |▶ )?(Jugador|Nivel|Niveles|Pausa|Seguir|Centro|Mejor|Volver|Contenido|Fantasma|Freno progresivo|Freno perfecto|Corregir con mouse|Alto contraste|Repetir dianas perfectas)(?= |$)/,
        (_,prefix,word)=>(prefix||'')+lookup.get(word)).replace(/ · (Sí|No)$/,(_,word)=>' · '+lookup.get(word));
      if(raw&&txt!==raw)node.data=node.data.replace(raw,txt);
    }else if(node.nodeType===1)for(const c of node.childNodes)translate(c);
  }
  translate(document.body);
  new MutationObserver(records=>{
    for(const r of records)if(r.type==='characterData')translate(r.target);else for(const n of r.addedNodes)translate(n);
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
}
localizeUI();
