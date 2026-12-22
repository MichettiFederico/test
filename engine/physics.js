
const { THREE, RoomEnvironment, RoundedBoxGeometry, EffectComposer, RenderPass, GTAOPass, UnrealBloomPass, ShaderPass, MarchingCubes, OutputPass } = window.__3;
const HOUSES = {
  carpet: { id:'carpet', name:'Residencia Alfombra', tex:'carpet', friction:0.9, restitution:0.08, roll:0.075, impact:0.74, bonus:80 },
  cabin:  { id:'cabin',  name:'Cabaña de Roble',     tex:'oak',    friction:0.6, restitution:0.22, roll:0.050, impact:0.93, bonus:120 },
  beach:  { id:'beach',  name:'Villa de Playa',      tex:'beach',  friction:0.65,restitution:0.20, roll:0.058, impact:0.88, bonus:150 },
  loft:   { id:'loft',   name:'Loft Industrial',     tex:'concrete',friction:0.55,restitution:0.28,roll:0.040, impact:1.02, bonus:190 },
  marble: { id:'marble', name:'Mansión Mármol',      tex:'marble', friction:0.38,restitution:0.32, roll:0.026, impact:1.08, bonus:240 },
  dojo:   { id:'dojo',   name:'Casa Japonesa',       tex:'tatami',  friction:0.7, restitution:0.16, roll:0.052, impact:0.90, bonus:170 },
  castle: { id:'castle', name:'Castillo de Piedra',  tex:'stone',  friction:0.6, restitution:0.28, roll:0.046, impact:1.08, bonus:280 },
  springfield: { id:'springfield', name:'Casa de Springfield', tex:'carpet', friction:0.82, restitution:0.12, roll:0.066, impact:0.78, bonus:320 },
  hogwarts: { id:'hogwarts', name:'Castillo de Hogwarts', tex:'stone', friction:0.58, restitution:0.27, roll:0.044, impact:1.04, bonus:360 },
  paris: { id:'paris', name:'París · Torre Eiffel', tex:'marble', friction:0.4, restitution:0.3, roll:0.03, impact:1.02, bonus:340 },
  tokyo: { id:'tokyo', name:'Tokio · Japón', tex:'tatami', friction:0.68, restitution:0.18, roll:0.05, impact:0.91, bonus:330 },
  newyork: { id:'newyork', name:'Nueva York · Manhattan', tex:'concrete', friction:0.53, restitution:0.25, roll:0.042, impact:1.0, bonus:350 },
  egypt: { id:'egypt', name:'Egipto · Pirámides', tex:'stone', friction:0.62, restitution:0.22, roll:0.05, impact:0.98, bonus:370 },
  rio: { id:'rio', name:'Río de Janeiro', tex:'beach', friction:0.64, restitution:0.2, roll:0.056, impact:0.9, bonus:330 }
};
const BOTTLES = {
  square:{id:'square',name:'Cuadrada',mass:.85,r:.15,len:.62,brk:7.9},
  rubber:{id:'rubber',name:'Goma',mass:.55,r:.15,len:.65,brk:12.1},
  ice:{id:'ice',name:'Glaciar',mass:1.4,r:.16,len:.68,brk:8},
  gold:{id:'gold',name:'Dorada',mass:.42,r:.145,len:.60,brk:9},
  ceramic:{id:'ceramic',name:'Cerámica azul',mass:1.32,r:.16,len:.65,brk:7.4},
  emerald:{id:'emerald',name:'Esmeralda',mass:.78,r:.15,len:.69,brk:8.7},
  kids:     { id:'kids',     name:'Plástico · Kids',    mass:0.42, r:0.145, len:0.60, brk:9.0 },
  thermos:  { id:'thermos',  name:'Térmica de Acero',mass:0.90, r:0.150, len:0.68, brk:9.5 },
  wine:     { id:'wine',     name:'Vino Reserva',    mass:1.08, r:0.155, len:0.78, brk:6.9 },
  champagne:{ id:'champagne',name:'Champagne',       mass:1.20, r:0.165, len:0.80, brk:7.0 },
  thin:     { id:'thin',     name:'Vidrio Fino',     mass:0.46, r:0.135, len:0.66, brk:6.2 },
  beer:     { id:'beer',     name:'Clásica',mass:0.60,r:0.130, len:0.76, brk:6.6 },
  perfume:  { id:'perfume',  name:'Frasco de Perfume',mass:0.64,r:0.125, len:0.54, brk:6.1 }
};
Object.assign(BOTTLES, {
  bomb:  { id:'bomb',  name:'Termo Bomba',      mass:0.88, r:0.150, len:0.66, brk:9.4 },
  brick: { id:'brick', name:'Vidrio Blindado',  mass:2.10, r:0.172, len:0.70, brk:15.5 },
  wonky: { id:'wonky', name:'La Chueca',        mass:0.62, r:0.140, len:0.68, brk:8.2, wobble:1.5 }
});
const PHYS = {
  water: { vk:1.00, rest:1.00, roll:1.00, imp:1.00 },
  fizz:  { vk:1.00, rest:1.08, roll:1.00, imp:1.07 },
  milk:  { vk:0.97, rest:0.85, roll:1.15, imp:0.97 },
  honey: { vk:0.93, rest:0.55, roll:1.60, imp:0.90 },
  sand:  { vk:0.90, rest:0.45, roll:1.75, imp:1.04 },
  oil:   { vk:0.99, rest:0.72, roll:0.78, imp:0.95 },
  empty: { vk:1.07, rest:1.30, roll:0.82, imp:0.86 }
};
const CONTENTS = {
  water: { name:'Agua',      phys:'water', color:0x9fd8ff, info:'Equilibrada' },
  wine:  { name:'Vino',      phys:'water', color:0x5a0b1e, info:'Equilibrada' },
  juice: { name:'Jugo',      phys:'water', color:0xf08a1c, info:'Equilibrada' },
  soda:  { name:'Gaseosa',   phys:'fizz',  color:0x3a1608, info:'Con gas: rebota y es más delicada' },
  milk:  { name:'Leche',     phys:'milk',  color:0xf7f2e6, info:'Rebota poco' },
  honey: { name:'Miel',      phys:'honey', color:0xe09a12, info:'Lenta y amortiguada' },
  sand:  { name:'Arena',     phys:'sand',  color:0xd9bd84, info:'Pesada: frena mucho' },
  champ: { name:'Champagne', phys:'fizz',  color:0xe8c15a, info:'Con gas: rebota y es más delicada' },
  lager: { name:'Cerveza',   phys:'fizz',  color:0xd98f12, info:'Con gas: rebota y es más delicada' },
  scent: { name:'Perfume',   phys:'water', color:0xf06aa8, info:'Equilibrada' },
  oil:   { name:'Aceite',    phys:'oil',   color:0xc9b51c, info:'Resbalosa: rueda más' },
  glow:  { name:'Luminoso',  phys:'water', color:0x39ff9a, glow:true, info:'Brilla en la oscuridad' },
  empty: { name:'Vacía',     phys:'empty', color:null,     info:'Liviana: rueda y rebota más' }
};

// ===== FÍSICA PROPIA: rodado exacto sobre la escalera, determinista =====
const NUM_STEPS = 12, STEP_D = 0.62, STEP_H = 0.36, STAIR_W = 3.2;
const LAND_D = 2.4, FLOOR_D = 4.4, GRAV = 16, DT = 1 / 480;
const BOTTOM_Z = NUM_STEPS * STEP_D, END_Z = BOTTOM_Z + FLOOR_D;
const START_Z = -1.35;
const ORIGIN = { y:0, z:START_Z };

function surfaceY(z) {
  if (z < 0) return 0;
  return -Math.min(NUM_STEPS, Math.floor(z / STEP_D) + 1) * STEP_H;
}

function newBody(b, power, angle) {
  const speed = (1.9 + power * 3.4) * (b.vk || 1);          // power 0..1
  const yaw = angle;                         // rad, + hacia +x
  const axis = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const dir = [Math.sin(yaw), 0, Math.cos(yaw)];
  const half = yaw / 2;
  return {
    launchPower:power,
    p: [0, ORIGIN.y + b.r + 0.001, ORIGIN.z],
    q: [0, Math.sin(half), 0, Math.cos(half)],
    v: [dir[0] * speed, 0, dir[2] * speed],
    w: [axis[0] * speed / b.r, 0, axis[2] * speed / b.r],
    t: 0, still: 0, air: false, grounded: true, maxStep: 0, path: null, hz: HZ ? new Float32Array(NUM_STEPS * 10).fill(-1) : null
  };
}

function rings(b) {
  if (b._rings) return b._rings;
  const L = b.len, r = b.r;
  return (b._rings = [
    [0.495 * L, r * 0.93], [0.43 * L, r], [0.22 * L, r], [0.0, r],
    [-0.22 * L, r], [-0.43 * L, r], [-0.495 * L, r * 0.93]
  ]);
}

function axisOf(q) {
  const [x, y, z, w] = q;
  return [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)];
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* ---------- niveles extremos: datos ---------- */
const XT_TIERS = [['Fácil','Para agarrarle la mano.'],['Medio','Ya hay que pensar el tiro.'],['Difícil','Fuerza y ángulo justos.'],['Extremo','Para sufrir.']];
const XT_LEVELS = [{"name": "Vidrio templado", "desc": "Si caés fuerte sobre el vidrio, se rompe.", "look": [13625855, 15265266, 9413560, 7045017, "city", 3835647], "rows": ["##########", "##########", "##########", "iiiiiiiiii", "iiiiiiiiii", "##########", "##########", "iiiiiiiiii", "iiiiiiiiii", "##########", "##########", "##########"]}, {"name": "Muelle viejo", "desc": "Los tablones podridos ceden al pisarlos.", "look": [10475752, 11041615, 6177065, 1928320, "water", 3065014], "rows": ["##########", "##########", "##########", "##cccccc##", "##cccccc##", "##cccccc##", "##########", "cccc######", "cccc######", "##########", "##########", "##########"]}, {"name": "Cornisa", "desc": "Sin baranda y con brisa hacia el vacío.", "look": [16761760, 14144200, 9077112, 5988464, "city", 16735581], "rows": ["##########", "##########", ".########.", ".########.", ".########.", ".########.", ".########.", ".########.", ".########.", "##########", "##########", "##########"], "open": 1, "wind": 0.45}, {"name": "Trampillas", "desc": "Los resortes te tiran para arriba.", "look": [16638631, 10776904, 5978654, 8101465, "grass", 2270279], "rows": ["##########", "##########", "##########", "##nnnnnn##", "##......##", "##########", "nnnn######", "##########", "######nnnn", "##########", "##########", "##########"]}, {"name": "Galletitas", "desc": "El piso se desmigaja si caés con todo.", "look": [16770031, 15251575, 10251055, 16757703, "clouds", 16735631], "rows": ["##########", "##########", "iiiiiiiiii", "iiiiiiiiii", "##########", "..iiiiii..", "..iiiiii..", "##########", "iiii..iiii", "iiii..iiii", "##########", "##########"]}, {"name": "Balancines", "desc": "Se bambolea todo.", "look": [13494976, 14711391, 8010542, 6986062, "grass", 16752412], "rows": ["##########", "##########", ".########.", ".########.", ".########.", ".########.", ".########.", ".########.", ".########.", "##########", "##########", "##########"], "open": 1, "shake": 2.6}, {"name": "Ladrillos flojos", "desc": "Faltan ladrillos. Elegí por dónde pasar.", "look": [16767416, 13000511, 8270883, 8823647, "grass", 14964526], "rows": ["##########", "##########", "##..####..", "##..####..", "##########", "..####..##", "..####..##", "##########", "####..####", "####..####", "##########", "##########"]}, {"name": "Termitas", "desc": "Está todo agujereado.", "look": [16050901, 10187844, 5585949, 6060606, "grass", 9095462], "rows": ["##########", "###..#####", "##########", "#####..###", "#..#######", "##########", "###...####", "######..##", "##########", "##..######", "##########", "##########"]}, {"name": "Acantilado", "desc": "El mar está ahí abajo.", "look": [8900331, 12166282, 7232584, 1471136, "water", 1684935], "rows": ["##########", ".########.", ".########.", "..######..", "..######..", "..#######.", "..######..", "..######..", ".########.", ".########.", "##########", "##########"], "open": 1, "wind": -0.3}, {"name": "Sobre las nubes", "desc": "No hay nada a los costados.", "look": [9422847, 16775920, 13221806, 15398655, "clouds", 16761856], "rows": ["##########", "##########", ".########.", ".########.", "..######..", "..######..", "..######..", "..######..", ".########.", ".########.", "##########", "##########"], "open": 1, "wind": 0.25}, {"name": "Lago congelado", "desc": "Pisás el hielo y se quiebra todo el paño.", "look": [1846085, 14411763, 7307926, 662576, "water", 9430015], "rows": ["##########", "##########", "cccccccccc", "cccccccccc", "cccccccccc", "##########", "cccccccccc", "cccccccccc", "cccccccccc", "##########", "##########", "##########"], "snow": 1}, {"name": "Mina abandonada", "desc": "Madera podrida sobre un foso negro.", "look": [1511949, 8019000, 3482898, 197122, "void", 13218904], "rows": ["##########", ".########.", ".cccc####.", ".cccc####.", "..######..", "..........", "..######..", ".####cccc.", ".####cccc.", ".########.", "##########", "##########"], "open": 1}, {"name": "Rejilla oxidada", "desc": "Faltan tramos enteros y no hay baranda.", "look": [15182199, 10115890, 5189147, 3879726, "city", 16752412], "rows": ["##########", ".########.", ".########.", ".########.", "..######..", "..######..", "..........", "..######..", ".########.", ".########.", "##########", "##########"], "open": 1}, {"name": "Puente colgante", "desc": "El viento viene en ráfagas.", "look": [12575680, 10254925, 5192482, 3107642, "grass", 2270279], "rows": ["##########", "##########", "..######..", "..######..", "..######..", "..######..", "..######..", "..######..", "..######..", "..######..", "##########", "##########"], "open": 1, "gust": 1.5}, {"name": "Cuerda y tablones", "desc": "Tablones atados que se sueltan.", "look": [12116178, 11569512, 6177065, 3112815, "water", 12597547], "rows": ["##########", ".########.", ".cccccccc.", ".cccccccc.", ".cccccccc.", ".########.", ".cccccccc.", ".cccccccc.", ".cccccccc.", ".########.", "##########", "##########"], "open": 1, "wind": 0.3}, {"name": "Cartón mojado", "desc": "Llueve y el cartón no aguanta.", "look": [8226707, 13213802, 8413498, 5069392, "grass", 15902976], "rows": ["##########", "##########", "cccc..cccc", "cccc..cccc", "##########", "##cccccc##", "##cccccc##", "##cccccc##", "##########", "cccccccccc", "##########", "##########"], "rain": 1}, {"name": "Antena", "desc": "Peldaños con huecos y ráfagas.", "look": [3885675, 12109014, 4937059, 791072, "stars", 12109014], "rows": ["##########", ".########.", "..######..", "..######..", "..........", "..######..", "..######..", "..######..", "..######..", ".########.", "##########", "##########"], "open": 1, "gust": 1.0}, {"name": "Terremoto", "desc": "Todo tiembla mientras bajás.", "look": [13219740, 10195074, 5196355, 7103063, "city", 14964526], "rows": ["##########", ".########.", ".########.", ".###..###.", ".########.", "..######..", "..######..", ".########.", ".##..####.", ".########.", "##########", "##########"], "open": 1, "shake": 3.6}, {"name": "Cascada", "desc": "Piso mojado, lluvia y caída.", "look": [10471894, 9412768, 4149330, 2064281, "water", 1018765], "rows": ["##########", ".########.", "..######..", "..######..", "..#######.", "...######.", "...######.", "..#######.", "..######..", ".########.", "##########", "##########"], "open": 1, "rain": 1, "wind": -0.55}, {"name": "Ilusión óptica", "desc": "Lo que titila en violeta no existe.", "look": [2825034, 14273791, 7166632, 1182244, "stars", 8599788], "rows": ["##########", "##########", "##########", "fffff#####", "fffff#####", "##########", "##########", "#####fffff", "#####fffff", "##########", "##########", "##########"]}, {"name": "Río de lava", "desc": "Piedra negra sobre lava.", "look": [2755336, 4932426, 2367012, 16734730, "lava", 15088402], "rows": ["##########", ".########.", ".########.", ".##....##.", ".########.", "..######..", "..######..", "..##..##..", "..######..", ".########.", "##########", "##########"], "open": 1, "embers": 1}, {"name": "Escombros", "desc": "Cráteres por todos lados.", "look": [9146262, 10723482, 4538941, 3420718, "city", 7041664], "rows": ["##########", "##..######", "##..######", "##########", "#####...##", "#####...##", "##########", "#...######", "#...######", "##########", "####..####", "##########"]}, {"name": "Deshielo", "desc": "Se va achicando. Y nieva.", "look": [12045280, 15332607, 8361902, 1192009, "water", 3835647], "rows": ["##########", ".########.", "..######..", "..cccccc..", "..cccccc..", "..######..", "...####...", "...cccc...", "..######..", ".########.", "##########", "##########"], "open": 1, "snow": 1}, {"name": "Baldosas sobre el pozo", "desc": "Las baldosas claras se caen.", "look": [3028032, 12107980, 5002858, 724242, "void", 8962256], "rows": ["##########", "##########", "cccc..####", "cccc..####", "cccc..####", "##########", "####..cccc", "####..cccc", "####..cccc", "##########", "##########", "##########"]}, {"name": "Plataformas flotantes", "desc": "Suben y bajan de a turnos.", "look": [16763101, 12443902, 7114431, 16772853, "clouds", 8599788], "rows": ["##########", ".########.", ".pppp####.", ".pppp####.", ".########.", ".####qqqq.", ".####qqqq.", ".########.", ".pppp####.", ".pppp####.", "##########", "##########"], "open": 1}, {"name": "Tormenta eléctrica", "desc": "Lo amarillo da descargas y te desvía.", "look": [2961730, 10134961, 4081494, 1448486, "city", 16769357], "rows": ["##########", ".########.", ".##zz####.", ".########.", "..######..", "..####zz..", "..######..", "..zz####..", ".########.", ".########.", "##########", "##########"], "open": 1, "rain": 1}, {"name": "Techo de tejas", "desc": "Llueve y las tejas patinan.", "look": [6713469, 12603706, 7285277, 3752250, "city", 15088402], "rows": ["##########", ".########.", ".########.", "..######..", "..######..", "...####...", "...####...", "..######..", "..######..", ".########.", "##########", "##########"], "open": 1, "rain": 1}, {"name": "Obra en construcción", "desc": "Andamios, vigas y caída libre.", "look": [16769162, 14725946, 5593699, 8093574, "city", 15902976], "rows": ["##########", ".########.", "..######..", "..######..", "..####....", "..#####...", "...#####..", "....####..", "..######..", ".########.", "##########", "##########"], "open": 1}, {"name": "Torniquetes", "desc": "Cada lado aparece en un momento distinto.", "look": [3808346, 16765286, 9067008, 1706032, "stars", 15817653], "rows": ["##########", "##########", "pppppqqqqq", "pppppqqqqq", "##########", "qqqqqppppp", "qqqqqppppp", "##########", "pppppqqqqq", "pppppqqqqq", "##########", "##########"]}, {"name": "Pistones", "desc": "Los escalones entran y salen. Medí el tiempo.", "look": [2304309, 11187394, 5265770, 856087, "void", 58879], "rows": ["##########", "##########", "##########", "pppppppppp", "pppppppppp", "##########", "##########", "qqqqqqqqqq", "qqqqqqqqqq", "##########", "##########", "##########"]}, {"name": "Depósito caído", "desc": "Cedió el piso. Abajo hay una lona.", "look": [14208445, 10259315, 5063219, 3025445, "void", 15902976], "rows": ["##########", ".########.", ".########.", "..........", ".nnnnnnnn.", ".########.", ".###..###.", ".###..###.", ".########.", ".########.", "##########", "##########"], "open": 1}, {"name": "Casa incendiada", "desc": "Las vigas quemadas se parten.", "look": [3869958, 3813420, 1511695, 16742936, "lava", 16752412], "rows": ["##########", "##########", "ccc...cccc", "ccc...cccc", "##########", "##cccccc##", "##cccccc##", "##cccccc##", "##########", "...cccc...", "##########", "##########"], "embers": 1}, {"name": "Cinta cortada", "desc": "Las cintas te frenan y terminan en el aire.", "look": [14080992, 4147024, 2040873, 7041664, "city", 16761856], "rows": ["##########", "bbbbbbbbbb", "bbbbbbbbbb", "##########", "..........", "..........", "##########", "bbbbbbbbbb", "bbbbbbbbbb", "##########", "##########", "##########"], "belt": -1.1}, {"name": "Galeón en tormenta", "desc": "El barco se mece y hay bodegas abiertas.", "look": [4543071, 9069120, 4402200, 1194575, "water", 1684935], "rows": ["##########", ".########.", ".########.", ".##....##.", ".##....##.", ".########.", "..######..", "..######..", ".########.", ".########.", "##########", "##########"], "open": 1, "rain": 1, "shake": 2.2}, {"name": "Parque oxidado", "desc": "Tramos que faltan, viento y partes que titilan.", "look": [16034244, 11887946, 5909282, 5983098, "clouds", 16735631], "rows": ["##########", ".########.", "..######..", "..pppp##..", "..pppp##..", "..######..", "..........", "..######..", "..##qqqq..", ".########.", "##########", "##########"], "open": 1, "gust": 0.9}, {"name": "Desfiladero", "desc": "Angosto, con precipicio a los dos lados.", "look": [15906432, 13601364, 8078630, 4858900, "void", 13934615], "rows": ["##########", ".########.", "..######..", "...####...", "...####...", "...####...", "...####...", "...####...", "...####...", "..######..", "##########", "##########"], "open": 1}, {"name": "Tribuna rota", "desc": "Faltan butacas y medio escalón.", "look": [10211839, 13093324, 6975093, 3120708, "grass", 2270279], "rows": ["##########", ".########.", ".#..##..#.", ".########.", ".##..##...", ".##..##...", ".########.", "...##..##.", "...##..##.", ".########.", "##########", "##########"], "open": 1, "wind": 0.4}, {"name": "Holograma", "desc": "Parpadea. Cruzá cuando está.", "look": [135962, 4388323, 745059, 4115, "stars", 58879], "rows": ["##########", "##########", "pppppppppp", "pppppppppp", "pppppppppp", "##########", "qqqqqqqqqq", "qqqqqqqqqq", "qqqqqqqqqq", "##########", "##########", "##########"]}, {"name": "Puente levadizo", "desc": "Un tramo está levantado: hay un corte seco.", "look": [16237983, 9279918, 4016732, 2846607, "water", 4937059], "rows": ["##########", "##########", "##########", "##########", "..........", "..........", "..........", "##########", "##########", "##########", "##########", "##########"]}, {"name": "Dominó", "desc": "Caen en cadena: no te quedes.", "look": [2042167, 16643818, 7039851, 724758, "void", 16735581], "rows": ["##########", "##########", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "##########", "##########", "##########"]}].map((l, i) => ({ ...l, id:i + 1, house:'marble', ico:'', tier:i / 10 | 0, wname:XT_TIERS[i / 10 | 0][0], glove:l.look[5] }));
let HZ = null;
const CRACK_T = .27, BLINK_P = 1.5;
function hzSolid(S, x, z, touch) {
  const k = Math.floor(z / STEP_D);
  if (k < 0 || k >= NUM_STEPS) return !(HZ.open && k >= 0 && Math.abs(x) > STAIR_W / 2);
  const c = Math.floor((x + STAIR_W / 2) / (STAIR_W / 10));
  if (c < 0 || c > 9) return !HZ.open;
  const ch = HZ.rows[k][c], i = k * 10 + c;
  switch (ch) {
    case '.': case 'f': return false;
    case 'p': return S.t % BLINK_P < BLINK_P * .62;
    case 'q': return (S.t + BLINK_P / 2) % BLINK_P < BLINK_P * .62;
    case 'b': if (touch) S.belt = true; return true;
    case 'n': if (touch) S.net = true; return true;
    case 'z': if (touch && S.hz[i] < 0) { S.hz[i] = S.t; S.zap = c < 5 ? 1 : -1; } return true;
    case 'i':
      if (S.hz[i] >= 0) return S.t - S.hz[i] < .05;
      if (touch && S.v[1] < -2.55) {
        for (let r = Math.max(0, k - 1); r <= Math.min(NUM_STEPS - 1, k + 1); r++)
          for (let j = Math.max(0, c - 2); j <= Math.min(9, c + 2); j++) if (HZ.rows[r][j] === 'i' && S.hz[r * 10 + j] < 0) S.hz[r * 10 + j] = S.t;
      }
      return true;
    case 'c':
      if (S.hz[i] < 0) {
        if (touch) {
          const ice = (r) => r >= 0 && r < NUM_STEPS && HZ.rows[r].includes('c');
          let a = k, b = k; while (ice(a - 1)) a--; while (ice(b + 1)) b++;
          for (let r = a; r <= b; r++) for (let j = 0; j < 10; j++) if (HZ.rows[r][j] === 'c') S.hz[r * 10 + j] = S.t;
        }
        return true;
      }
      return S.t - S.hz[i] < CRACK_T;
  }
  return true;
}
function hzForces(S) {
  if (S.p[2] <= 0 || S.p[2] >= BOTTOM_Z) return;
  let ax = HZ.wind || 0;
  if (HZ.gust) ax += HZ.gust * Math.sin(S.t * 2.3) ** 3;
  if (HZ.shake) ax += HZ.shake * Math.sin(S.t * 11);
  S.v[0] += ax * DT;
  if (S.belt) { S.v[2] += (HZ.belt || 0) * DT; S.belt = false; }
  if (S.net) { if (S.v[1] < 1) { S.v[1] = 2.3; S.v[2] += .5; } S.net = false; }
  if (S.zap) { S.v[0] += S.zap * 1.1; S.v[1] += 1.3; S.zap = 0; }
}
const hzFell = (S) => S.p[1] < surfaceY(clamp(S.p[2], -1, END_Z)) - .55 || Math.abs(S.p[0]) > 2.6;
// Open boundaries are shared by scenery and physics.
function openEdges(id) {
  if(mode==='level' && levelIdx===8)return {left:true,right:true,end:false};
  return { left:id==='rio', right:id==='rio'||id==='beach', end:['egypt','rio','beach','paris'].includes(id) };
}
function gatherContacts(S, b, h) {
  const edges = openEdges(h?.id);
  const solidX = x => x >= -STAIR_W/2 && x <= STAIR_W/2;
  const a = axisOf(S.q), ax = a[0], ay = a[1], az = a[2], P = S.p, out = [];
  const add = (x, y, z, nx, ny, nz, depth) => out.push({ r: [x - P[0], y - P[1], z - P[2]], n: [nx, ny, nz], depth });
  // factores del punto más profundo de un aro contra cada eje
  const lx = Math.sqrt(Math.max(0, 1 - ax * ax)), ly = Math.sqrt(Math.max(0, 1 - ay * ay)), lz = Math.sqrt(Math.max(0, 1 - az * az));
  const R = rings(b);
  for (let i = 0; i < R.length; i++) {
    const s = R[i][0], rad = R[i][1];
    const cx = P[0] + ax * s, cy = P[1] + ay * s, cz = P[2] + az * s;
    // huellas
    const ky = ly > 1e-5 ? rad / ly : 0;
    const px = cx + ky * ay * ax, py = cy - ky * (1 - ay * ay), pz = cz + ky * ay * az;
    if (pz > -LAND_D && pz < END_Z && solidX(px)) {
      const y = surfaceY(pz);
      if (py < y && py > y - 0.2 && (!HZ || hzSolid(S, px, pz, true))) add(px, py, pz, 0, 1, 0, y - py);
    }
    // narices y contrahuellas cercanas
    const k0 = Math.floor(cz / STEP_D);
    for (let k = Math.max(0, k0 - 1), kMax = Math.min(NUM_STEPS - 1, k0 + 1); k <= kMax; k++) {
      const ez = k * STEP_D, ey = -k * STEP_H;
      if (cz > ez && cy > ey) {
        const dy = ey - cy, dz = ez - cz, da = dy * ay + dz * az;
        const qx = -da * ax, qy = dy - da * ay, qz = dz - da * az;
        const l = Math.sqrt(qx * qx + qy * qy + qz * qz);
        if (l < rad && l > 1e-5 && solidX(cx + qx) && (!HZ || hzSolid(S, cx + qx, ez - .01, true))) add(cx + qx, cy + qy, cz + qz, -qx / l, -qy / l, -qz / l, rad - l);
      }
      if (cz - rad < ez && cz > ez - rad - 0.16) {
        const kz = lz > 1e-5 ? rad / lz : 0;
        const bx = cx + kz * az * ax, by = cy + kz * az * ay, bz = cz - kz * (1 - az * az);
        if (bz < ez && bz > ez - 0.16 && by < ey && by > ey - STEP_H && solidX(bx) && (!HZ || hzSolid(S, bx, ez - .01, false))) add(bx, by, bz, 0, 0, 1, ez - bz);
      }
    }
    // Each boundary is independent: a missing wall must never emit an impulse.
    if (!(HZ && HZ.open && cz > 0 && cz < BOTTOM_Z)) {
      for (const sg of [-1, 1]) {
        if (sg < 0 ? edges.left : edges.right) continue;
        const ex = cx + sg * rad * lx, depth = sg * ex - STAIR_W / 2;
        if (depth > 0) {
          const kx = lx > 1e-5 ? rad / lx : 0;
          add(ex, cy - sg * kx * ax * ay, cz - sg * kx * ax * az, -sg, 0, 0, depth);
        }
      }
    }
    for (const sg of [-1, 1]) {
      if (sg > 0 && edges.end) continue;
      const ez2 = cz + sg * rad * lz;
      const depth = sg > 0 ? ez2 - END_Z : -LAND_D - ez2;
      if (depth > 0) {
        const kz = lz > 1e-5 ? rad / lz : 0;
        add(cx - sg * kz * az * ax, cy - sg * kz * az * ay, ez2, 0, 0, -sg, depth);
      }
    }
  }
  return out;
}

// invierte el tensor de inercia (simetría axial) aplicado a un vector
function invI(S, b, a, v) {
  const Ia = 0.72 * b.mass * b.r * b.r;
  const It = b.mass * (b.r * b.r / 2 + b.len * b.len / 12);
  const d = dot(v, a);
  return [
    v[0] / It + a[0] * d * (1 / Ia - 1 / It),
    v[1] / It + a[1] * d * (1 / Ia - 1 / It),
    v[2] / It + a[2] * d * (1 / Ia - 1 / It)
  ];
}

// Avanza un paso DT. Devuelve la velocidad del golpe (0 si no hubo golpe nuevo)
// Deterministic household hazards; shared by trajectory preview and live physics.
const oddStepTypes = ['wax','carpet','spring','drum','slope','sock','wet','wind','robot','cable','split','lip'];
const toyX=t=>.85*Math.sin(t*3.8);
function oddStepKind(k) {
  if(mode==='level' && levelIdx<10)
    return opening[levelIdx]?.surfaces?.[k] || null;
  if (mode !== 'level' || levelIdx < 3 || k < 0 || k >= NUM_STEPS) return null;
  // Special surfaces must never bridge or alter a hazard-grid tile.
  if (HZ && HZ.rows[k] && !/^#{10}$/.test(HZ.rows[k])) return null;
  if (k === NUM_STEPS - 1 && levelIdx >= 8) return 'lip';
  if (k !== 2 && k !== 5 && k !== 8) return null;
  return oddStepTypes[(levelIdx + k * 2) % oddStepTypes.length];
}
function oddSurface(k, x) {
  const kind = oddStepKind(k);
  if (kind === 'wax' || kind === 'wet') return { friction:.12, roll:.12, rest:1 };
  if (kind === 'carpet' || (kind === 'split' && x < 0)) return { friction:1.5, roll:2.8, rest:.35 };
  if (kind === 'spring') return { friction:1, roll:1, rest:1.45 };
  return { friction:1, roll:1, rest:1 };
}
function oddForces(S,b,k) {
  const kind = oddStepKind(k);
  if (!kind) return;
  if (kind === 'wind') S.v[0] += .35 * Math.sin(S.t*2) * DT / Math.max(.15,b.mass);
  if (!S.grounded || S.oddLast === k) return;
  S.oddLast = k;
  const x = S.p[0];
  if (kind === 'spring') S.v[1] += .22;
  if (kind === 'slope') S.v[2] *= .91;
  if (kind === 'sock' && Math.abs(x-.35)<.32) { S.v[0] -= .25; S.w[1] += .7; }
  if (kind === 'robot' && Math.abs(x-(levelIdx===6?toyX(S.t):-.35))<.35) { S.v[0] += .32; S.v[2] *= .8; }
  if (kind === 'cable' || kind === 'lip') { S.v[2] *= .88; S.v[1] += .12; }
}
function physStep(S, b, h) {
  // Intrinsic track coordinates. Lateral drift increases with speed on bends.
  const turn=mode==='level' && opening[levelIdx]?.turn;
  if(turn && S.p[2]>0 && S.p[2]<BOTTOM_Z)
    S.v[0]-=S.v[2]**2*turn/BOTTOM_Z*.15*DT;
  const oddK = Math.floor(S.p[2] / STEP_D);
  const odd = oddSurface(oddK,S.p[0]);
  oddForces(S,b,oddK);
  S.v[1] -= GRAV * DT;
  if (HZ) hzForces(S);
  const a = axisOf(S.q);
  const cs = gatherContacts(S, b, h);
  let impact = 0, hit = null;
  const pointVel = (r) => { const t = cross(S.w, r); return [S.v[0] + t[0], S.v[1] + t[1], S.v[2] + t[2]]; };
  const impulse = (r, J) => {
    S.v[0] += J[0] / b.mass; S.v[1] += J[1] / b.mass; S.v[2] += J[2] / b.mass;
    const dw = invI(S, b, a, cross(r, J));
    S.w[0] += dw[0]; S.w[1] += dw[1]; S.w[2] += dw[2];
  };
  const effMass = (r, n) => 1 / (1 / b.mass + dot(cross(invI(S, b, a, cross(r, n)), r), n));
  for (const c of cs) {
    const vn = dot(pointVel(c.r), c.n);
    c.m = effMass(c.r, c.n);
    c.target = vn < -1.0 ? -vn * Math.min(.8,h.restitution * odd.rest) : 0;
    c.jn = 0;
    if (-vn > impact) { impact = -vn; hit = c; }
  }
  const v0 = S.v.slice(), w0 = S.w.slice(), passes = cs.length > 1 ? 2 : 1;
  let vA = null, wA = null;
  for (let pass = 0; pass < passes; pass++) {
  if (pass) { vA = S.v.slice(); wA = S.w.slice(); for (let j = 0; j < 3; j++) { S.v[j] = v0[j]; S.w[j] = w0[j]; } for (const c of cs) c.jn = 0; }
  for (let it = 0; it < 6; it++) {
    for (let i = 0; i < cs.length; i++) {
      const c = cs[(it + pass) & 1 ? cs.length - 1 - i : i];
      let vn = dot(pointVel(c.r), c.n);
      const jOld = c.jn;
      c.jn = Math.max(0, c.jn + (c.target - vn) * c.m);
      const dj = c.jn - jOld;
      if (dj) impulse(c.r, [c.n[0] * dj, c.n[1] * dj, c.n[2] * dj]);
      // rozamiento de Coulomb
      const pv = pointVel(c.r); vn = dot(pv, c.n);
      const t = [pv[0] - vn * c.n[0], pv[1] - vn * c.n[1], pv[2] - vn * c.n[2]];
      const tl = Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2]);
      if (tl > 1e-5 && c.jn > 0) {
        const tn = [t[0] / tl, t[1] / tl, t[2] / tl];
        const jt = Math.min(tl * effMass(c.r, tn), h.friction * odd.friction * c.jn) * 0.8;
        impulse(c.r, [-tn[0] * jt, -tn[1] * jt, -tn[2] * jt]);
      }
    }
  }
  }
  if (vA) for (let j = 0; j < 3; j++) { S.v[j] = (S.v[j] + vA[j]) / 2; S.w[j] = (S.w[j] + wA[j]) / 2; }
  // corrección de penetración sin inyectar energía
  let cx = 0, cy = 0, cz = 0;
  for (const c of cs) {
    const d = Math.max(0, c.depth - 0.0015) * 0.3;
    if (Math.abs(c.n[0] * d) > Math.abs(cx)) cx = c.n[0] * d;
    if (Math.abs(c.n[1] * d) > Math.abs(cy)) cy = c.n[1] * d;
    if (Math.abs(c.n[2] * d) > Math.abs(cz)) cz = c.n[2] * d;
  }
  S.p[0] += cx; S.p[1] += cy; S.p[2] += cz;
  S.grounded = cs.some(c => c.n[1] > .5);
  if (S.grounded) {
    if (HZ && HZ.rain) { S.v[0] *= 1.00012; S.v[2] *= 1.00012; }
    if (b.wobble) S.v[0] += b.wobble * Math.sin(S.t * 3.1) * DT;
    // resistencia a la rodadura según superficie (alfombra frena, mármol no)
    const sp = Math.sqrt(S.v[0] * S.v[0] + S.v[2] * S.v[2]);
    const dec = h.roll * odd.roll * GRAV * DT * (S.p[2] > BOTTOM_Z ? 1.6 : 1);
    const f = sp > dec ? (sp - dec) / sp : 0;
    S.v[0] *= f; S.v[2] *= f;
    S.w[0] *= f; S.w[1] *= 0.994; S.w[2] *= f;
  }
  S.p[0] += S.v[0] * DT; S.p[1] += S.v[1] * DT; S.p[2] += S.v[2] * DT;
  const [wx, wy, wz] = S.w, [qx, qy, qz, qw] = S.q, k = DT / 2;
  S.q[0] += k * (wx * qw + wy * qz - wz * qy);
  S.q[1] += k * (wy * qw + wz * qx - wx * qz);
  S.q[2] += k * (wz * qw + wx * qy - wy * qx);
  S.q[3] += k * (-wx * qx - wy * qy - wz * qz);
  const ql = Math.sqrt(S.q[0] * S.q[0] + S.q[1] * S.q[1] + S.q[2] * S.q[2] + S.q[3] * S.q[3]);
  S.q[0] /= ql; S.q[1] /= ql; S.q[2] /= ql; S.q[3] /= ql;
  S.t += DT;
  S.maxStep = Math.max(S.maxStep, Math.min(NUM_STEPS, Math.max(0, Math.floor(S.p[2] / STEP_D) + (S.p[2] > 0 ? 1 : 0))));
  const moving = Math.sqrt(S.v[0] * S.v[0] + S.v[1] * S.v[1] + S.v[2] * S.v[2]);
  S.still = S.grounded && moving < 0.12 ? S.still + DT : 0;
  S.hitNormal = hit ? hit.n : null;
  S.hitOffset = hit ? hit.r : null;
  return impact > 0.7 ? impact : 0;
}

// Al 100% en el tramo inicial, el primer golpe fuerte en la bajada rompe
// la botella. No se modifica el impulso, la trayectoria ni el punto de contacto.
function openingOverload(body, impact) {
  return impact >= 2 && body.launchPower >= 1 && body.maxStep > 0 &&
    mode === 'level' && levelIdx >= 0 && levelIdx < 5;
}
function impactLoad(body, b, h, impact) {
  const load = impact * h.impact;
  return openingOverload(body, impact) ? Math.max(load, b.brk) : load;
}

// Simula un tiro completo (sirve para calibrar monedas y diana de cada nivel)
function simulate(b, h, power, angle, record) {
  const S = newBody(b, power, angle);
  let maxImpact = 0, dmg = 0, armed = 0, path = [], n = 0;
  while (S.t < 14) {
    const imp = physStep(S, b, h);
    if (imp && S.t > armed) {
      armed = S.t + 0.05;
      const eff = impactLoad(S,b,h,imp);
      maxImpact = Math.max(maxImpact, eff);
      if (eff >= b.brk) return { ok: false, broke: true, maxImpact, step: S.maxStep, path };
      dmg += damageFor(eff, b.brk);
      if (dmg >= 100) return { ok: false, broke: true, maxImpact, step: S.maxStep, path };
    }
    if (record && (n++ % 16) === 0) path.push([S.p[0], S.p[1], S.p[2]]);
    if ((HZ || Object.values(openEdges(h.id)).some(Boolean)) && hzFell(S)) return { ok: false, fell: true, maxImpact, step: S.maxStep, path };
    if (S.still > 0.45) break;
  }
  const ok = S.p[2] >= BOTTOM_Z;
  return { ok, broke: false, maxImpact, integrity: Math.round(100 - dmg), step: S.maxStep, end: S.p.slice(), t: S.t, path };
}

function damageFor(eff, brk) {
  const x = eff / brk;
  return x < 0.68 ? 0 : Math.round((x - 0.68) * 130);
}

// el contenido cambia de verdad cómo rueda, rebota y se rompe la botella
function effective(houseId, bottleId, contentId) {
  const h = HOUSES[houseId], c = PHYS[CONTENTS[contentId].phys];
  return {
    b: { ...BOTTLES[bottleId], vk: c.vk },
    h: { ...h, restitution: h.restitution * c.rest * (bottleId==='rubber'?1.85:bottleId==='ice'?.65:1), roll: h.roll * c.roll, impact: h.impact * c.imp }
  };
}

