
const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const MAX_ANGLE = 12 * Math.PI / 180;

/* ---------- aspecto de casas y botellas ---------- */
const LOOK = {
  carpet:{wall:'#dccbb8',low:'#f3ead9',riser:'#efe6d6',trim:'#5a3522',sky:'#1b120f',sun:0xffd9ae,art:['#a4483f','#e4b363','#3f5e5a'],rev:1.0,hz:1800},
  cabin: {wall:'#c8a983',low:'#8a5f3b',riser:'#e9dcc4',trim:'#4a2c17',sky:'#17100a',sun:0xffe0b0,art:['#4f6f52','#d9a066','#7a3e2b'],rev:1.4,hz:3200},
  beach: {wall:'#cfe4e6',low:'#f8f4ea',riser:'#fbf8f0',trim:'#4d8fa8',sky:'#14202a',sun:0xfff2d6,art:['#2a9d8f','#e9c46a','#88c0d0'],rev:1.1,hz:4200},
  loft:  {wall:'#9a5d48',low:'#4a4c52',riser:'#3a3c41',trim:'#222327',sky:'#101216',sun:0xffeede,art:['#e76f51','#264653','#f4a261'],rev:2.0,hz:5200,brick:true},
  dojo:  {wall:'#efe6cf',low:'#5a3d28',riser:'#4a3526',trim:'#2a1c12',sky:'#14100c',sun:0xffe2b4,art:['#b3261e','#1f1f1f','#d9b36c'],rev:1.2,hz:2600,shoji:true},
  marble:{wall:'#e9e3da',low:'#f6f2ec',riser:'#f4f0ea',trim:'#b8933a',sky:'#14161c',sun:0xfff4e4,art:['#243b55','#d4af37','#8d99ae'],rev:2.4,hz:7000},
  castle:{wall:'#8f877b',low:'#6d665d',riser:'#766f66',trim:'#3d2b1d',sky:'#110e0c',sun:0xffc98a,art:['#7f1d1d','#c9a227','#1f3b2d'],rev:3.0,hz:4500,brick:true},
  springfield:{wall:'#f3b8b5',low:'#f6d5ce',riser:'#d86b45',trim:'#713c2e',sky:'#7eb7e8',sun:0xffe3a2,art:['#6b9b55','#f4d35e','#df6b4a'],rev:1.3,hz:2100},
  hogwarts:{wall:'#514a56',low:'#3d3745',riser:'#69606a',trim:'#c09a52',sky:'#17182c',sun:0xffc98a,art:['#8b2635','#c09a52','#254b3b'],rev:3.4,hz:3900,brick:true},
  paris:{wall:'#e8dfd1',low:'#d8c9b5',riser:'#f1e7d8',trim:'#8a6548',sky:'#25334b',sun:0xffd9a5,art:['#426a8c','#c58b54','#eee0c9'],rev:2.1,hz:6100},
  tokyo:{wall:'#eadfc8',low:'#b58b62',riser:'#c9a77c',trim:'#4d3026',sky:'#191b32',sun:0xffb9a0,art:['#bd3d43','#f0c987','#344d45'],rev:1.4,hz:2800,shoji:true},
  newyork:{wall:'#737985',low:'#4c5360',riser:'#555b66',trim:'#d4a45f',sky:'#111827',sun:0xffc58a,art:['#e2a85c','#4e6b8a','#b55b4a'],rev:2.2,hz:5300,brick:true},
  egypt:{wall:'#d7b77b',low:'#a98750',riser:'#c6a66d',trim:'#74552e',sky:'#382a20',sun:0xffd18a,art:['#d9a441','#3e6c70','#8e5b3c'],rev:2.8,hz:3600},
  rio:{wall:'#8fc8bb',low:'#e9d7b0',riser:'#f2e6c9',trim:'#287c72',sky:'#18334a',sun:0xffdf9b,art:['#e66b4e','#f4c95d','#2c9c83'],rev:1.5,hz:4100}
};
/* ---------- 30 lugares nuevos ---------- */
// id: [nombre, textura base, fricción, rebote, rodadura, impacto, precio, reverb, hz]
const NEW_PLACES = {
  marrakech:['Riad en Marrakech','marble',.5,.24,.04,.98,180,2.2,6000], versalles:['Palacio de Versalles','marble',.42,.28,.032,1.02,420,3,7000],
  pirata:['Galeón Pirata','oak',.62,.22,.05,.92,260,1.3,3200], maya:['Pirámide Maya','stone',.66,.24,.05,1.02,230,2.2,4200],
  saloon:['Saloon del Oeste','oak',.6,.23,.052,.93,160,1.3,3000], subte:['Subte de Buenos Aires','concrete',.56,.26,.043,1,120,2.6,5000],
  nave:['Nave Espacial','concrete',.5,.3,.036,.9,350,2.2,6200], cyber:['Cyberpunk 2077','concrete',.52,.28,.04,.98,330,1.8,5600],
  ovejas:['Ovejas y Lana','carpet',.78,.16,.058,.72,230,1.7,2200],
  embrujada:['Mansión Embrujada','oak',.64,.19,.056,.95,270,2.8,2600], chocolate:['Casa de Chocolate','carpet',.74,.13,.06,.8,210,1,1800],
  submarina:['Base Submarina','marble',.48,.24,.038,.96,370,3.2,3600], cristal:['Cueva de Cristal','marble',.34,.34,.026,1.04,390,3.4,8000],
  backrooms:['Backrooms · Nivel 0','carpet',.86,.09,.07,.78,250,1.6,1600], reloj:['Reloj Mecánico','concrete',.5,.3,.036,1,340,2.4,6500],
  winxp:['Error del Sistema','concrete',.54,.3,.04,.94,290,1.2,5000], pool:['Mesa de Pool','carpet',.6,.22,.042,.84,220,1.4,2400],
  gamer:['PC Gamer','concrete',.54,.28,.04,.97,310,1.4,5800], tron:['Grilla de Neón','marble',.42,.32,.03,.98,450,2.6,7200],
  medias:['Purgatorio de Medias','carpet',.72,.3,.055,.82,240,1.5,2800], piano:['Piano de Cola','marble',.46,.26,.035,.96,400,2.8,6000],
  dino:['Museo del T-Rex','stone',.6,.25,.048,1,360,3.2,4400], oro:['Bóveda de Oro','marble',.28,.3,.022,1.02,500,2.6,7600],
  tren:['Maqueta de Trenes','oak',.6,.25,.046,.9,200,1.1,3600], freezer:['Freezer','marble',.14,.22,.014,.9,300,1.8,6800],
  panqueques:['Torre de Panqueques','carpet',.8,.07,.06,.62,190,.9,1500], colchones:['Depósito de Colchones','carpet',.68,.58,.05,.66,280,1.8,1900],
  anses:['Oficina de ANSES','stone',.54,.25,.042,1.02,140,2.4,4800], rock:['Recital de Rock','concrete',.58,.4,.044,.88,320,3,4600],
  volcan:['Volcán Activo','stone',.66,.22,.052,1,410,2.6,3400], agujero:['Fin del Universo','marble',.36,.3,.026,.98,480,3.6,7400]
};
for (const [id, [name, tex, friction, restitution, roll, impact, price, rev, hz]] of Object.entries(NEW_PLACES)) {
  HOUSES[id] = { id, name, tex, friction, restitution, roll, impact, bonus:Math.round(price * 1.1) };
  LOOK[id] = { wall:'#333', low:'#444', riser:'#555', trim:'#999', sky:'#111', sun:0xffffff, art:['#f55','#5f5','#55f'], rev, hz };
}
const GLASS = {
  square:{tint:0x66ebcc,dist:3,fill:.56,cap:0x21595c,label:['#b1ebe0','#143f39','CUBO','agua'],f:[450,840,1040],dec:.21},
  rubber:{opaque:true,tint:0xfe7062,dist:2,fill:.5,cap:0x307573,label:['#fcc456','#482220','POP','goma'],f:[118,205,380],dec:.055},
  ice:{tint:0x9ddafe,dist:1.8,fill:.9,cap:0x91eefe,label:['#e3faff','#296091','GLACIAR','hielo'],f:[850,1350,1900],dec:.25},
  gold:{metal:true,tint:0xffc552,dist:3,fill:.55,cap:0x123931,label:['#123931','#ffd78a','ORO','72'],f:[700,1250,1900],dec:.4},
  ceramic:{opaque:true,tint:0x3970a4,dist:1,fill:.62,cap:0xf3d283,label:['#eee6db','#24467a','AZUL','cerámica'],f:[580,970,1620],dec:.15},
  emerald:{tint:0x0b935e,dist:1.55,fill:.57,cap:0xf5c76a,label:['#103d37','#efdb97','ESMERALDA','edición especial'],f:[820,1390,2390],dec:.32},
  kids:     {tint:0xcdeeff, dist:5, liq:0x6fdc6a, fill:.55, cap:0xffd23f, label:['#fff4c2','#e4572e','KIDS POP','limonada'], f:[420,730,1100], dec:.09},
  thermos:  {metal:true, tint:0xb9c4c9, cap:0x222428, label:['#24303a','#e8eef2','TERMO','acero 18/8'], f:[520,1430,2710], dec:.55},
  wine:     {tint:0x4f9a5c, dist:1.6, liq:0x5a0b1e, fill:.68, cap:0x7a1020, label:['#f3e6c8','#5a0b1e','Reserva','Malbec · Mendoza'], f:[920,1760,2890], dec:.35},
  champagne:{tint:0x86c48a, dist:2.2, liq:0xe8c15a, fill:.74, cap:0xd9ae3c, label:['#171410','#e5c36a','Brut','méthode traditionnelle'], f:[1280,2430,3770], dec:.4},
  beer:     {tint:0xc08434, dist:1.8, liq:0xe0a020, fill:.8, cap:0xd9b44a, label:['#f4e3b0','#6b2d0c','Porrón','cerveza artesanal'], f:[1050,2100,3300], dec:.28},
  thin:     {tint:0xdffbf4, dist:4, liq:0xf08a1c, fill:.45, cap:0xb98a5a, label:['#fffaf0','#8a5a2b','Cristal','soplado a mano'], f:[2350,4180,6350], dec:.6},
  perfume:  {tint:0xffd9e6, dist:2, liq:0xf06aa8, fill:.6, cap:0xd9b44a, label:['#fff1f5','#9d2f63','Lumière','eau de parfum'], f:[3100,5200,7400], dec:.65}
};
Object.assign(GLASS, {
  bomb:  { metal:true, tint:0xd9422b, cap:0x17110f, label:['#17110f','#ffc933','¡BOOM!','no dejar rodando'], f:[480,1300,2500], dec:.5 },
  brick: { tint:0x9fc4d8, dist:2.4, liq:0x9fd8ff, fill:.5, cap:0x55606b, label:['#2b3440','#dfe9f2','BLINDADA','vidrio de 3 cm'], f:[640,1180,1900], dec:.3 },
  wonky: { tint:0xc9a0ff, dist:2.2, liq:0x3a1608, fill:.62, cap:0x39c27a, label:['#fff1a8','#6a1b9a','LA CHUECA','va para donde quiere'], f:[1500,2900,4400], dec:.4 }
});
const SKINS = [
  {id:'classic',name:'Clásica',cost:0,desc:'La etiqueta de siempre'},
  {id:'expreso',name:'Expreso neón',milestone:5,desc:'Etiqueta turquesa y tapa fucsia',label:['#112448','#58ffe2'],cap:0xff4487},
  {id:'gold',name:'Edición oro',cost:15,desc:'Etiqueta y tapa doradas',label:['#caa13c','#2a1a05'],cap:0xe2b93b},
  {id:'night',name:'Medianoche',cost:30,desc:'Etiqueta azul noche',label:['#17213f','#a9c4ff'],cap:0x2b3a67},
  {id:'candy',name:'Caramelo',cost:50,desc:'Rosa y menta',label:['#ffc2d9','#1f6f5c'],cap:0x7ee0c3},
  {id:'tfire',name:'Estela de fuego',cost:25,desc:'Deja rastro naranja',trail:0xff7a2f},
  {id:'taurora',name:'Estela aurora',cost:60,desc:'Deja rastro turquesa',trail:0x4ff0d0}
];
let LEVELS = [
  ['Primer desliz','carpet','kids'],['Roble suave','cabin','thermos'],['Casa de madera','cabin','kids'],['Bodega del abuelo','cabin','wine'],
  ['Brindis urbano','loft','champagne'],['Cristal en el palacio','marble','thin'],['Salón de mármol','marble','wine'],['Esencia frágil','loft','perfume'],
  ['Muralla viva','castle','champagne'],['Carrara puro','marble','thin'],['Perfume real','marble','perfume'],['Maestro del pulso','castle','thin']
].map(([name, house, bottle], i) => ({ id:i+1, name, house, bottle }));

// Campaña extendida: 72 niveles construidos únicamente con combinaciones que tienen
// datos de física y trayectorias reales en REFS. La dificultad alterna retos y respiros.
const LEVEL_CAP = 72;
const LEVEL_NAMES = [
  'Primer desliz','Madera que cruje','Casa de madera','La bodega','Brindis urbano','Cristal en la playa',
  'Salón de mármol','Esencia frágil','Muralla viva','Carrara puro','Perfume real','Maestro del pulso',
  'Pasillo secreto','La casa del gato','Noche de tormenta','Piso encerado','Vuelta de tuerca','El gran salón',
  'Escalera de caracol','Desafío de cristal','La biblioteca','Ritmo de vértigo','Puertas abiertas','Último descanso'
];
const DEFAULT_CONTENT = { square:'water', rubber:'water', ice:'water', gold:'juice', ceramic:'water', emerald:'water', bomb:'water', brick:'water', wonky:'soda', kids:'juice', thermos:'water', wine:'wine', champagne:'champ', beer:'lager', thin:'juice', perfume:'scent' };
const levelPairs = [...new Set(Object.keys(REFS).filter(k => { const [h,b,phys] = k.split('_'); return phys === CONTENTS[DEFAULT_CONTENT[b]]?.phys; }).map(k => { const a = k.split('_'); return a[0] + '_' + a[1]; }))];
const parsedPairs = levelPairs.map(k => { const [house, bottle] = k.split('_'); return {house, bottle}; }).filter(x => HOUSES[x.house] && BOTTLES[x.bottle] && !['rio','beach'].includes(x.house));
if (parsedPairs.length) {
  LEVELS = Array.from({length:LEVEL_CAP}, (_, i) => {
    const pair = parsedPairs[(i * 7 + Math.floor(i / 4)) % parsedPairs.length];
    const cycle = Math.floor(i / 12) + 1;
    const baseName = LEVEL_NAMES[i % LEVEL_NAMES.length];
    const tier = i < 12 ? 'Inicio' : i < 24 ? 'Intermedio' : i < 48 ? 'Avanzado' : i < 60 ? 'Experto' : 'Leyenda';
    return {id:i+1, name:i < LEVEL_NAMES.length ? baseName : `${baseName} ${cycle}`, house:pair.house, bottle:pair.bottle, tier, challenge:i % 4 === 3 ? 'Reto' : i % 4 === 0 ? 'Respiro' : 'Precisión'};
  });
}

[['Primer desliz','cabin','kids'],['Entre ovejas','ovejas','kids'],['Noche en Tokio','tokyo','kids']].forEach(([name, house, bottle], i) => Object.assign(LEVELS[i], { name, house, bottle }));
{ const sub = ['paris','egypt','chocolate','versalles','cabin','marrakech','maya']; let k = 0; LEVELS.forEach((L) => { if (L.house === 'carpet') L.house = sub[k++ % sub.length]; }); }

/* ---------- guardado ---------- */
const KEY = 'pulso_fino_v4';
const save = { stars:{}, best:{}, unlocked:1, level:1, coins:0, xp:0, owned:['classic'], ownH:['cabin'], ownB:['kids'], content:{}, skin:'classic', trail:null, ach:[], wins:0, breaks:0, streak:0, bestRun:0, bestInf:0, daily:{}, houses:[], seen:false, missions:[], done:0, chest:0, rec:{} };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) {}
for (const k of ['missions','ach','ownH','ownB','owned','houses']) if (!Array.isArray(save[k])) save[k] = [];
for (const k of ['stars','best','content','daily','rec']) if (!save[k] || typeof save[k] !== 'object' || Array.isArray(save[k])) save[k] = {};
save.ownH = save.ownH.filter(h => !['carpet','rio','beach'].includes(h)); if (!save.ownH.includes('cabin')) save.ownH.unshift('cabin');
save.unlocked = Math.max(1, Math.min(72, Number(save.unlocked) || 1)); save.level = Math.max(1, Math.min(72, Number(save.level) || 1));
function unlockExpress(){
  if(save.unlocked<=5 || save.owned.includes('expreso'))return false;
  save.owned.push('expreso');
  return true;
}
unlockExpress();
const HOUSE_PRICE = { carpet:0, cabin:30, beach:50, loft:80, dojo:110, marble:150, castle:200, springfield:260, hogwarts:320, paris:300, tokyo:280, newyork:310, egypt:340, rio:290 };
const BOTTLE_PRICE = { square:120, rubber:140, ice:160, ceramic:105, emerald:180, bomb:220, brick:300, wonky:190, kids:0, thermos:25, wine:40, champagne:70, beer:90, thin:130, perfume:170 };
for (const [id, v] of Object.entries(NEW_PLACES)) HOUSE_PRICE[id] = v[6];
delete HOUSE_PRICE.carpet; delete HOUSE_PRICE.rio; delete HOUSE_PRICE.beach; HOUSE_PRICE.cabin = 0;
const HOUSE_IDS = Object.keys(HOUSES).filter(h => !['carpet','rio','beach'].includes(h));
let dailyContent = null;
const MISSIONS = {
  jump:   { t:'Hacé {n} saltos de 2+ escalones', n:[3, 5, 8],  pay:[20, 30, 45] },
  wall:   { t:'Rebotá {n} veces en la pared',    n:[2, 4, 7],  pay:[25, 35, 55] },
  close:  { t:'Salvate por un pelo {n} veces',   n:[1, 3, 5],  pay:[25, 45, 60] },
  win:    { t:'Bajá {n} veces',                  n:[3, 6, 10], pay:[20, 40, 60] },
  diana:  { t:'Frená en la diana {n} veces',     n:[1, 2, 4],  pay:[30, 50, 80] },
  rings:  { t:'Juntá {n} aros dorados',          n:[5, 10, 18],pay:[20, 35, 55] },
  thick:  { t:'Bajá con miel o arena {n} veces', n:[1, 3, 5],  pay:[30, 55, 80] },
  balloon:{ t:'Reventá {n} globos',              n:[6, 12, 24],pay:[25, 40, 60] },
  intact: { t:'Bajá {n} veces sin un rasguño',   n:[2, 4, 6],  pay:[25, 45, 65] }
};
function newMission(skip) {
  const pool = Object.keys(MISSIONS).filter((k) => !skip.includes(k)), id = pool[Math.floor(Math.random() * pool.length)];
  const tier = Math.min(2, Math.floor((save.done || 0) / 5));
  return { id, n:MISSIONS[id].n[tier], pay:MISSIONS[id].pay[tier], v:0 };
}
let practiceLink=false;
const persist = () => { if(practiceLink)return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) {} };

/* ---------- audio: síntesis modal + reverberación ---------- */
const audio = {
  on:true, ctx:null, motionStopped:false, shatterPlayed:false,
  breakSources:new Set(),
  trackBreak(node){
    this.breakSources.add(node);
    node.onended=()=>this.breakSources.delete(node);
  },
  resetMotion() {
    for(const node of this.breakSources)node.stop();
    this.breakSources.clear();
    this.motionStopped=false;this.shatterPlayed=false;
  },
  stopMotion() {
    this.motionStopped = true;
    if (!this.ctx || !this.rg) return;
    const t = this.ctx.currentTime;
    this.rg.gain.cancelScheduledValues(t);
    this.rg.gain.setValueAtTime(0, t);
  },
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C(); window.__pulsoAudioContext = c;
    this.out = c.createDynamicsCompressor(); this.out.connect(c.destination);
    this.verb = c.createConvolver(); this.wet = c.createGain(); this.wet.gain.value = .3;
    this.verb.connect(this.wet); this.wet.connect(this.out);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = this.noise; src.loop = true;
    this.rf = c.createBiquadFilter(); this.rf.type = 'bandpass'; this.rf.Q.value = 1.4;
    this.rg = c.createGain(); this.rg.gain.value = 0;
    src.connect(this.rf); this.rf.connect(this.rg); this.rg.connect(this.out); src.start();
    this.room(this.house || 'carpet');
  },
  ambient(id) {
    const c = this.ctx;
    this.amb?.forEach((n) => { try { n.stop(); } catch (_) {} }); clearInterval(this.ambT); this.amb = [];
    this.ambG ??= (() => { const g = c.createGain(); g.gain.value = this.songOn && this.on ? 1 : 0; g.connect(this.out); return g; })();
    const bed = (type, freq, vol, rate, depth, q = .7) => {
      const src = c.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = c.createGain(); g.gain.value = vol;
      const lfo = c.createOscillator(), amt = c.createGain(); lfo.frequency.value = rate; amt.gain.value = vol * depth;
      lfo.connect(amt); amt.connect(g.gain); src.connect(f); f.connect(g); g.connect(this.ambG); src.start(); lfo.start(); this.amb.push(src, lfo);
    };
    const every = (ms, fn) => { this.ambT = setInterval(() => { if (this.on && this.songOn && !document.hidden) fn(c.currentTime); }, ms); };
    if (id === 'beach') bed('lowpass', 520, .05, .13, .85);
    else if (id === 'castle') bed('bandpass', 330, .05, .09, .7, 2);
    else if (id === 'loft') bed('lowpass', 140, .07, .3, .2);
    else if (id === 'cabin') { bed('lowpass', 260, .022, .5, .3); every(140, (t) => { if (Math.random() < .22) this.burst(t, rand(.008, .03), rand(.01, .05), rand(1500, 4500), 'bandpass', -.5); }); }
    else if (id === 'dojo') { bed('lowpass', 420, .018, .07, .8); every(2600, (t) => { if (Math.random() < .4) [1760, 2217, 2637].forEach((f, i) => this.tone(f * rand(.99, 1.01), t + i * rand(.08, .3), 1.8, .008, 'sine', .5)); }); }
    else if (id === 'carpet' || id === 'springfield') { bed('lowpass', 200, .016, .2, .2); every(1000, (t) => this.burst(t, .018, .022, 2600, 'bandpass', .55)); }
    else if (id === 'tokyo') { bed('lowpass', 420, .018, .07, .8); every(3100, (t) => { if (Math.random() < .3) [1760,2217].forEach((f,i)=>this.tone(f,t+i*.16,.8,.007,'sine')); }); }
    else if (id === 'paris' || id === 'newyork') bed('lowpass', 280, .022, .12, .3);
    else {
      const chirp = (t, f0) => { this.tone(f0, t, .09, .012, 'sine', rand(-.6, .6)); this.tone(f0 * 1.25, t + .11, .08, .01, 'sine', rand(-.6, .6)); };
      const sw = { rio:'waves', pirata:'ship', submarina:'bubbles', egypt:'wind', maya:'jungle', freezer:'wind', saloon:'wind', dino:'jungle', volcan:'fire', hogwarts:'fire', reloj:'fire',
        embrujada:'ghost', cyber:'neon', tron:'neon', gamer:'neon', rock:'neon', nave:'space', agujero:'space', cristal:'chime', chocolate:'chime', piano:'chime', medias:'chime', oro:'coins',
        ovejas:'sheep', versalles:'birds', marrakech:'souk', subte:'subway', backrooms:'buzz', anses:'buzz', winxp:'chime', colchones:'buzz', panqueques:'chime', pool:'buzz', tren:'subway', marble:'birds' }[id];
      if (sw === 'waves') { bed('lowpass', 520, .05, .13, .85); every(2400, (t) => { if (Math.random() < .5) chirp(t, rand(1900, 2600)); }); }
      else if (sw === 'ship') { bed('lowpass', 420, .055, .11, .8); every(2300, (t) => { if (Math.random() < .5) this.tone(rand(85, 130), t, .6, .012, 'sawtooth', rand(-.4, .4)); }); }
      else if (sw === 'bubbles') { bed('lowpass', 220, .045, .1, .5); every(260, (t) => { if (Math.random() < .5) this.tone(rand(500, 1500), t, .09, .012, 'sine', rand(-.6, .6)); }); }
      else if (sw === 'wind') bed('bandpass', 700, .045, .08, .9, .8);
      else if (sw === 'jungle') { bed('lowpass', 300, .03, .1, .4); every(900, (t) => { if (Math.random() < .5) chirp(t, rand(2100, 3400)); }); }
      else if (sw === 'fire') { bed('lowpass', id === 'volcan' ? 95 : 190, id === 'volcan' ? .09 : .05, .2, .4); every(90, (t) => { if (Math.random() < .35) this.burst(t, rand(.01, .04), rand(.02, .07), rand(1500, 5200), 'highpass', rand(-.7, .7)); }); }
      else if (sw === 'ghost') { bed('bandpass', 420, .04, .06, .9, 3); every(4200, (t) => { if (Math.random() < .5) this.tone(rand(180, 260), t, 1.6, .012, 'sine', rand(-.6, .6)); }); }
      else if (sw === 'neon') { bed('lowpass', 120, .05, .5, .3); every(480, (t) => { if (Math.random() < .5) this.tone([440, 554, 659, 880][Math.floor(Math.random() * 4)], t, .12, .012, 'square', rand(-.5, .5), false); }); }
      else if (sw === 'space') { bed('lowpass', 90, .08, .06, .5); every(3400, (t) => { if (Math.random() < .5) this.tone(rand(900, 1500), t, 2.2, .006, 'sine', rand(-.7, .7)); }); }
      else if (sw === 'chime') { bed('lowpass', 240, .012, .1, .3); every(1700, (t) => { if (Math.random() < .55) [1568, 2093, 2637, 3136].slice(0, 1 + Math.floor(Math.random() * 3)).forEach((f, i) => this.tone(f, t + i * .17, .9, .01, 'sine', rand(-.5, .5))); }); }
      else if (sw === 'coins') { bed('lowpass', 260, .02, .1, .3); every(1900, (t) => { if (Math.random() < .5) { this.tone(2637, t, .25, .012, 'triangle'); this.tone(3322, t + .07, .3, .01, 'triangle'); } }); }
      else if (sw === 'sheep') { bed('lowpass', 240, .02, .12, .3); every(2500, (t) => { if (Math.random() < .45) { this.tone(rand(280, 340), t, .5, .008, 'sawtooth', rand(-.5, .5)); chirp(t + .7, rand(2200, 3000)); } }); }
      else if (sw === 'birds') { bed('lowpass', 260, .02, .1, .3); every(1600, (t) => { if (Math.random() < .5) chirp(t, rand(2200, 3200)); }); }
      else if (sw === 'souk') { bed('bandpass', 500, .025, .1, .5); every(3200, (t) => { if (Math.random() < .5) [392, 440, 523].forEach((f, i) => this.tone(f, t + i * .2, .5, .01, 'triangle', .3)); }); }
      else if (sw === 'subway') { bed('lowpass', 160, .045, .3, .5); every(7000, (t) => this.burst(t, 2.5, .06, 130, 'lowpass')); }
      else if (sw === 'buzz') { bed('lowpass', 100, .03, .1, .1); bed('highpass', 3400, .005, 3, .1); }
      else bed('lowpass', 300, .018, .1, .3);
    }
  },
  fall(kind) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(980, t); o.frequency.exponentialRampToValueAtTime(110, t + 1.25);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .06); g.gain.exponentialRampToValueAtTime(.0004, t + 1.3);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + 1.35);
    if (kind === 'hole') { const o2 = c.createOscillator(), g2 = c.createGain(); o2.type = 'sawtooth'; o2.frequency.setValueAtTime(60, t); o2.frequency.exponentialRampToValueAtTime(380, t + 1.2); g2.gain.setValueAtTime(.02, t); g2.gain.exponentialRampToValueAtTime(.0004, t + 1.3); o2.connect(g2); g2.connect(this.out); o2.start(t); o2.stop(t + 1.35); }
  },
  fallHit(kind) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(70, t, .5, .22, 'sine', 0, false);
    if (kind === 'water') { this.burst(t, .7, .22, 2200, 'lowpass'); this.burst(t + .08, .5, .12, 5000, 'highpass'); }
    else if (kind === 'lava') { this.burst(t, 1.1, .12, 3600, 'bandpass'); this.burst(t, .4, .2, 300, 'lowpass'); }
    else if (kind === 'choc') { this.tone(150, t, .35, .12, 'sine'); this.tone(100, t + .12, .35, .1, 'sine'); this.burst(t, .3, .14, 500, 'lowpass'); }
    else if (kind === 'hole') { this.tone(40, t, 1.2, .2, 'sine', 0, false); this.burst(t, .9, .08, 1200, 'bandpass'); }
    else if (kind === 'neon') { this.tone(1900, t, .4, .05, 'square'); this.burst(t, .25, .15, 4000, 'highpass'); }
    else if (kind === 'ice') { this.burst(t, .35, .2, 6000, 'highpass'); this.tone(1400, t, .5, .05, 'triangle'); }
    else this.burst(t, .5, .2, 800, 'lowpass');
  },
  surface(house, v, pan) {
    const t = this.ctx.currentTime, tex = HOUSES[house].tex;
    const M = { oak:[[176, 415, 790], .1], beach:[[150, 360, 700], .12], marble:[[1850, 3420, 5100], .055], stone:[[132, 910, 2300], .07], concrete:[[108, 620, 1450], .06], tatami:[[88, 230], .08], carpet:[[70], .09] }[tex];
    M[0].forEach((f, i) => this.tone(f * rand(.96, 1.04), t, M[1] * (1 + v * .5), v * .16 / (i + 1), i ? 'sine' : 'triangle', pan));
  },
  room(id) {
    this.house = id; if (!this.ctx) return;
    this.ambient(id);
    const c = this.ctx, len = Math.floor(c.sampleRate * LOOK[id].rev * .7), b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    this.verb.buffer = b;
  },
  tone(f, t, dur, vol, type = 'sine', pan = 0, wet = true, breaking = false) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner();
    o.type = type; o.frequency.value = f; p.pan.value = pan;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .003); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
    o.connect(g); g.connect(p); p.connect(this.out); if (wet) p.connect(this.verb);
    if(breaking)this.trackBreak(o);
    o.start(t); o.stop(t + dur + .02);
  },
  burst(t, dur, vol, freq, type = 'lowpass', pan = 0, breaking = false) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; p.pan.value = pan;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
    s.connect(f); f.connect(g); g.connect(p); p.connect(this.out); p.connect(this.verb);
    if(breaking)this.trackBreak(s);
    s.start(t, Math.random()); s.stop(t + dur + .02);
  },
  music() {
    if (this.musicT) return;
    const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3], chords = [[130.8, 196, 329.6], [110, 164.8, 261.6], [87.3, 174.6, 220], [98, 146.8, 246.9]];
    let step = 0;
    this.musicT = setInterval(() => {
      if (!this.on || !this.songOn || !this.ctx || document.hidden) return;
      if (this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      if (mode === 'zen') {
        // Original, slow pentatonic soundscape; no external audio assets.
        const notes = [261.63,293.66,329.63,392,440,523.25];
        if (step % 16 === 0) [130.81,196,261.63].forEach((f,i)=>this.tone(f,t+i*.12,5.5,.009,'sine'));
        if (step % 4 === 0) this.tone(notes[(Math.floor(step/4)+Math.floor(step/16))%notes.length],t,2.8,.012,'sine',Math.sin(step*.3)*.25);
        step = (step + 1) % 32;
        return;
      }
      if(state==="roll" && S.maxStep>=9)return;
      if(mode==='level'){
        const w=Math.floor(levelIdx/9),key=[1,1.122,.84,.749,1.26,1.498,1.335,.667][w];
        if(step%8===0)chords[((step>>3)+w)%4].forEach(f=>this.tone(f*key,t,3.4,.013));
        if(step%2===0)this.tone(key*scale[((step>>1)*(1+2*w)+w)%8],t,1.8,.014,w%2?'triangle':'sine');
        step=(step+1)%32;return;
      }
      if (step % 8 === 0) chords[(step / 8) % 4].forEach((f) => this.tone(f, t, 3.6, .018, 'sine'));
      if (Math.random() < .55) this.tone(scale[Math.floor(Math.random() * scale.length)], t + .02, 1.1, .022, 'triangle', rand(-.4, .4));
      step = (step + 1) % 32;
    }, 430);
  },
  songOn:true,
  hit(bottle, house, k, pan, content) {
    if (!this.on || !this.ctx) return;
    const ph = CONTENTS[content].phys, ring = ph === 'empty' ? 1.7 : ph === 'honey' || ph === 'sand' ? .4 : 1;
    const t = this.ctx.currentTime, g = GLASS[bottle], v = clamp(k, .08, 1.1);
    const soft = (house === 'carpet' ? .35 : house === 'dojo' ? .55 : 1) * (mode === 'zen' ? .55 : 1);
    this.surface(house, v, pan);
    const resonance=mode==='free'?1.22-fillRatio()*.4:1;
    if(v>.32){
      const echo=house==='castle'||house==='marble'?.14:.055;
      this.tone(g.f[0]*resonance,t+echo,.22,.038*v*soft,'sine',-pan*.55);
    }
    g.f.forEach((f, i) => this.tone(f * resonance * rand(.985, 1.015), t, g.dec * ring / (i + 1) * (.5 + v * .6), v * .2 * soft / (i + 1), 'sine', pan));
    this.burst(t, .07 + (1 - soft) * .08, v * .55, house === 'carpet' ? 350 : LOOK[house].hz, 'lowpass', pan);
    this.tone(95, t, .12, v * .3, 'sine', pan, false);
    if (ph !== 'empty' && ph !== 'sand' && v > .3) this.burst(t + .03, .18, v * .12, 700, 'bandpass', pan);
  },
  roll(speed, grounded, bottle, house) {
    if (!this.ctx || !this.rg) return;
    if (this.motionStopped) { const t=this.ctx.currentTime; this.rg.gain.cancelScheduledValues(t); this.rg.gain.setTargetAtTime(0,t,.006); return; }
    const t = this.ctx.currentTime, k = !this.motionStopped && this.on && grounded ? Math.min(1, speed / 5) : 0;
    this.rg.gain.cancelScheduledValues(t);
    this.rg.gain.setTargetAtTime(k * (house === 'carpet' ? .09 : .22), t, .018);
    this.rf.frequency.setTargetAtTime((house === 'carpet' ? 180 : GLASS[bottle].metal ? 900 : 420) + speed * 90, t, .05);
  },
  stress(k = 1) {
    if (!this.on || !this.ctx || this.motionStopped) return;
    const t = this.ctx.currentTime, v = clamp(k, .1, 1);
    this.tone(2600 + v * 900, t, .12, .035 + v * .035, 'sine', 0, false);
    this.tone(3900 + v * 1200, t + .035, .16, .025 + v * .035, 'triangle', 0, false);
  },
  shatter(bottle) {
    if (!this.on || !this.ctx || this.shatterPlayed) return;
    this.shatterPlayed = true; this.stopMotion();
    const g=GLASS[bottle],t=this.ctx.currentTime,pan=clamp(S.p[0]/1.7,-.8,.8);
    const pitch=lastBreakPitch,level=clamp(S.breakEnergy||1,.7,1.35);
    this.tone(132*pitch,t,.095,.17*level,'sine',pan,false,true);
    if(g.metal){
      this.burst(t,.09,.23,1050,'bandpass',pan,true);
      g.f.forEach((f,i)=>this.tone(f*pitch,t,.24,.085/(i+1),'sine',pan,true,true));
    }else{
      this.burst(t,.055,.34*level,1750,'bandpass',pan,true);
      this.burst(t+.009,.125,.27,3350,'highpass',pan,true);
      for(let i=0;i<11;i++){
        const delay=.005+Math.random()**2*.088;
        this.tone(rand(2150,7900)*pitch,t+delay,rand(.027,.094),.033,'sine',clamp(pan+rand(-.36,.36),-1,1),false,true);
      }
    }
    const drink=CONTENTS[contentOf(bottle)];
    if(drink.color!==null){
      this.burst(t+.046,.18,.105,drink.phys==='fizz'?4250:670,'bandpass',pan,true);
    }
  },
  chime(notes, gap = .08, vol = .13) { if (!this.on || !this.ctx) return; const t = this.ctx.currentTime; notes.forEach((f, i) => this.tone(f, t + i * gap, .45, vol, 'triangle')); },
  whoosh(p) { if (this.on && this.ctx) this.burst(this.ctx.currentTime, .22, .15 + p * .25, 700 + p * 900, 'bandpass'); }
};

/* ---------- renderer y escena ---------- */
const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const cores = navigator.hardwareConcurrency || 8;
const memoryGB = Number(navigator.deviceMemory || 8);
// En equipos de pocos núcleos/RAM se prioriza que el juego arranque fluido.
// En celulares: siempre calidad completa. Solo si el teléfono llegó a cortar WebGL por memoria, se baja la resolución (no los efectos).
let gpuSafe = false; try { gpuSafe = Date.now() - (+localStorage.getItem('pulso_gpu_safe') || 0) < 864e5; } catch (_) {}
const QUALITY_MODE = (() => { try { return localStorage.getItem('pulso_quality_mode') || 'auto'; } catch { return 'auto'; } })();
const LOW_POWER = QUALITY_MODE === 'low' || (QUALITY_MODE === 'auto' && (cores <= 4 || memoryGB <= 4 || gpuSafe));
const FULL_EFFECTS = QUALITY_MODE === 'high';
const DIRECT_RENDER = LOW_POWER;
const renderer = new THREE.WebGLRenderer({ antialias:FULL_EFFECTS, powerPreference:LOW_POWER ? 'low-power' : 'high-performance' });
// Limit fill rate on software rasterizers only. Explicit quality choices prevail.
const renderGate=renderQueue(renderer,QUALITY_MODE==='auto');
const softwareGL=renderGate.software;
const initialRatio = softwareGL ? Math.min(.8, Math.sqrt(320000 / (innerWidth * innerHeight)))
  : QUALITY_MODE === 'low' ? .8 : LOW_POWER ? .85 : FULL_EFFECTS ? 1.5 : 1;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, initialRatio));
renderer.domElement.addEventListener('webglcontextlost', () => {
  if (!mobile || gpuSafe) return;
  try { localStorage.setItem('pulso_gpu_safe', Date.now()); if (localStorage.getItem('pulso_gpu_safe')) location.reload(); } catch (_) {}
});
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = FULL_EFFECTS; renderer.shadowMap.type = FULL_EFFECTS ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
renderer.localClippingEnabled = true;
$('gl').appendChild(renderer.domElement);
const ANISO = Math.min(LOW_POWER ? 2 : 6, renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .1, 80);
const pm = FULL_EFFECTS ? new THREE.PMREMGenerator(renderer) : null;
if (pm) scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
scene.environmentIntensity = .5;
const hemi = new THREE.HemisphereLight(0xfff1dc, 0x3b2a1e, .55); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0b0, 2.3);
sun.position.set(2.6, 6.5, 6.5); sun.target.position.set(0, -2.2, 3.6);
sun.castShadow = true; sun.shadow.mapSize.setScalar(FULL_EFFECTS ? 2048 : 1024);
Object.assign(sun.shadow.camera, { left:-6, right:6, top:7, bottom:-7, near:.5, far:20 });
sun.shadow.bias = -.0003; sun.shadow.normalBias = .015; sun.shadow.radius = 4;
scene.add(sun, sun.target);

const composer = FULL_EFFECTS ? new EffectComposer(renderer) : null;
composer?.addPass(new RenderPass(scene, camera));
let ao = null;
if (FULL_EFFECTS) {
  ao = new GTAOPass(scene, camera, innerWidth, innerHeight);
  ao.updateGtaoMaterial({ radius:.22, distanceExponent:1.5, thickness:1, scale:1.0, samples:8 });
  const hideAO = ao.overrideVisibility.bind(ao);
  ao.overrideVisibility = function () { hideAO(); this.scene.traverse((o) => { if (o.userData.noAO) o.visible = false; }); };
  composer.addPass(ao);
}
const bloom = !FULL_EFFECTS ? null : new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .18, .4, .98);
if (bloom) composer.addPass(bloom);
if (composer) composer.addPass(new OutputPass());
const film = new ShaderPass({
  uniforms:{ motion:{value:0}, tDiffuse:{ value:null }, time:{ value:0 }, tint:{ value:new THREE.Color(1, 1, 1) }, sat:{ value:1 } },
  vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader:`uniform sampler2D tDiffuse; uniform float time, sat, motion; uniform vec3 tint; varying vec2 vUv;
    void main(){ vec2 d = vUv - .5; float r = dot(d, d); vec2 o = d * r * .006;
      vec3 c = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
      if(motion>0.0){
        vec2 dir=d*motion;
        c=mix(c,(texture2D(tDiffuse,vUv-dir).rgb+texture2D(tDiffuse,vUv+dir).rgb)*.5,smoothstep(.02,.24,r)*.58);
      }
      c = mix(vec3(dot(c, vec3(.299, .587, .114))), c, sat) * tint;
      c = mix(c, c * c * (3.0 - 2.0 * c), .22);
      c *= 1.0 - smoothstep(.2, .66, r) * .42;
      c += (fract(sin(dot(vUv * 913.7 + time, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .028;
      gl_FragColor = vec4(c, 1.0); }`
});
if (FULL_EFFECTS) composer.addPass(film);

/* ---------- texturas procedurales (color + relieve) ---------- */
const perm = Array.from({ length:512 }, () => Math.random());
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (a, b) => perm[((a & 31) * 17 + (b & 31) * 131) & 511];
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}
const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.7, y * 2.7) * .3 + vnoise(x * 7.1, y * 7.1) * .15;
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const texCache = {};
function makeTex(kind) {
  if (texCache[kind]) return texCache[kind];
  const S = LOW_POWER ? 256 : 384, col = new ImageData(S, S), hgt = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S; let c, h = .5;
    if (kind === 'oak' || kind === 'beach') {
      const plank = Math.floor(v * 5), off = perm[plank] * 7, joint = (v * 5) % 1;
      const g = fbm(u * 3 + off, v * 60 + fbm(u * 4 + off, v * 9) * 5), ring = Math.abs(Math.sin((g * 7 + v * 26) * 3.14));
      const pal = kind === 'oak' ? [hex('#b47a45'), hex('#6f431f')] : [hex('#e6d5b4'), hex('#b59a72')];
      c = mix(pal[0], pal[1], clamp(g * 1.2 - .25 + ring * .18, 0, 1));
      const tint = .86 + perm[plank + 40] * .26; c = c.map((q) => q * tint);
      h = .5 + g * .12;
      if (joint < .025 || Math.abs(u - perm[plank + 80]) < .002) { c = c.map((q) => q * .45); h = .2; }
    } else if (kind === 'marble') {
      const n = fbm(u * 3, v * 3), vein = Math.pow(1 - Math.abs(Math.sin(u * 7 + v * 4 + n * 9)), 9), fine = Math.pow(1 - Math.abs(Math.sin(u * 3 - v * 11 + fbm(u * 11, v * 11) * 7)), 16);
      c = mix(mix(hex('#efece6'), hex('#d6d2cc'), n), hex('#6f6a68'), clamp(vein * .55 + fine * .25, 0, 1));
    } else if (kind === 'carpet') {
      const n = Math.random(), m = fbm(u * 24, v * 24);
      c = mix(hex('#8d3b3b'), hex('#5a2226'), m); c = c.map((q) => q * (.8 + n * .4)); h = n;
      if ((v > .07 && v < .11) || (v > .89 && v < .93)) c = mix(c, hex('#d9b36c'), .8);
    } else if (kind === 'concrete') {
      const n = fbm(u * 6, v * 6), s = Math.random();
      c = mix(hex('#8d9096'), hex('#60636a'), n); h = .5 + n * .3;
      if (s > .985) { c = c.map((q) => q * .6); h = .15; }
    } else if (kind === 'tatami') {
      const cell = Math.floor(u * 2), eu = (u * 2) % 1, weave = Math.sin(v * 420) * .5 + .5, n = fbm(u * 8 + cell * 3, v * 40);
      c = mix(hex('#b9b27a'), hex('#8f8a52'), clamp(n * .8 + weave * .25, 0, 1)); h = .5 + weave * .25;
      if (eu < .045) { c = hex('#2f3b2a'); if (Math.sin(v * 190) * Math.sin(u * 380) > .5) c = hex('#8c8450'); h = .7; }
    } else {
      const row = Math.floor(v * 4), bx = (u * 3 + (row % 2) * .5), jx = bx % 1, jy = (v * 4) % 1, n = fbm(u * 14, v * 14);
      const t = .8 + perm[(row * 7 + Math.floor(bx)) & 511] * .35;
      c = mix(hex('#8b857b'), hex('#5e584f'), n).map((q) => q * t); h = .55 + n * .45;
      if (jx < .02 || jy < .035) { c = hex('#3b362f'); h = .05; }
      if (fbm(u * 5 + 9, v * 5) > .66) c = mix(c, hex('#4c6a2a'), .35);
    }
    const i = (y * S + x) * 4; col.data[i] = c[0]; col.data[i + 1] = c[1]; col.data[i + 2] = c[2]; col.data[i + 3] = 255;
    hgt[y * S + x] = h;
  }
  const nrm = new ImageData(S, S), k = { carpet:2.5, stone:5, concrete:2, tatami:2, oak:2.5, beach:2.5, marble:0 }[kind];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const H = (a, b) => hgt[((b + S) % S) * S + ((a + S) % S)];
    const nx = (H(x - 1, y) - H(x + 1, y)) * k, ny = (H(x, y + 1) - H(x, y - 1)) * k, l = Math.hypot(nx, ny, 1), i = (y * S + x) * 4;
    nrm.data[i] = (nx / l * .5 + .5) * 255; nrm.data[i + 1] = (ny / l * .5 + .5) * 255; nrm.data[i + 2] = (1 / l * .5 + .5) * 255; nrm.data[i + 3] = 255;
  }
  const tex = (data, srgb) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').putImageData(data, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  return (texCache[kind] = { map:tex(col, true), normalMap:tex(nrm, false) });
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
// UV en coordenadas de mundo para que la textura no se estire
function worldUV(geo, pos, scale = .7) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + pos.x, y = p.getY(i) + pos.y, z = p.getZ(i) + pos.z;
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, x * scale, z * scale); else if (ax >= az) uv.setXY(i, z * scale, y * scale); else uv.setXY(i, x * scale, y * scale);
  }
  return geo;
}

