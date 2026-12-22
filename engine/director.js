const worldTitles=['Hogar dulce hogar','Vacaciones de invierno','La gran mansión','La ciudad dormida','El bosque encantado','El mundo de los juguetes','Las alturas','El último descenso'];
function setCampaign(){
  const plans=[
{"house":"cabin","bottle":"thermos","rows":["##########","##########","####....##","####....##","##########","##########","##########","###....###","##########","##########","##########","##########"],"ref":{"p":49,"a":4,"coins":[[0.082,-0.655,1.722],[0.022,-2.358,4.222],[0.288,-3.54,6.66]],"target":[-1.039,9.192]}},
{"house":"freezer","bottle":"emerald","rows":["##########","##########","###...####","###...####","##########","##########","##########","##########","##########","##########","##########","##########"],"ref":{"p":25,"a":1.5,"coins":[[0.006,-0.712,1.676],[-1.101,-2.207,4.208],[0.844,-3.81,6.689]],"target":[0.908,9.286]}},
{"house":"dojo","bottle":"thin","rows":["##########","##########","####...###","####...###","##########","##########","######....","##########","##########","##########","##########","##########"],"ref":{"p":52,"a":0,"coins":[[0,-0.761,1.733],[0.825,-2.256,4.22],[0.899,-3.696,6.719]],"target":[0.871,11.454]}},
{"house":"tren","bottle":"ceramic","rows":["##########","##########","####....##","####....##","##########","##########","##########","######....","######....","##########","##########","##########"],"ref":{"p":45,"a":4,"coins":[[-0.134,-0.663,1.719],[-0.794,-2.074,4.247],[-1.248,-3.526,6.711]],"target":[-0.837,10.274]}},
{"house":"cabin","bottle":"kids","rows":["##########","##########","####....##","####....##","##########","######....","##########","##########","##########","##########","##########","##########"],"ref":{"p":50,"a":-4,"coins":[[-0.205,-0.751,1.669],[0.793,-2.375,4.173],[0.997,-3.625,6.74]],"target":[0.132,9.03]}},
{"house":"freezer","bottle":"kids","rows":["##########","##########","###....###","###....###","##########","....######","##########","##########","##########","##########","##########","##########"],"ref":{"p":45,"a":2,"coins":[[0.103,-0.737,1.68],[0.653,-2.328,4.214],[0.019,-3.663,6.656]],"target":[0.86,11.416]}},
{"house":"cristal","bottle":"thermos","rows":["##########","##########","##########","####....##","##########","##########","##.....###","##.....###","##########","####....##","####....##","##########"],"ref":{"p":44,"a":-2,"coins":[[0.051,-0.576,1.689],[0.661,-2.203,4.205],[-0.368,-3.543,6.685]],"target":[-0.991,8.381]}},
{"house":"cabin","bottle":"brick","rows":["##########","##########","###....###","###....###","##########","####...###","####...###","##########","##########","##########","##########","##########"],"ref":{"p":50,"a":3,"coins":[[0.117,-0.66,1.761],[0.279,-2.419,4.151],[-0.862,-3.789,6.726]],"target":[-0.849,11.522]}},
{"house":"marble","bottle":"kids","rows":["##########","##########","##########","##.....###","##.....###","##########","...#######","...#######","##########","##########","###...####","##########"],"ref":{"p":34,"a":5,"coins":[[0.202,-0.921,1.695],[-0.468,-2.266,4.204],[-1.176,-3.726,6.713]],"target":[-0.774,9.361]}},
{"house":"castle","bottle":"kids","rows":["##########","##########","##.....###","##.....###","##########","##########","##########","...#######","##########","##########","##########","##########"],"ref":{"p":50,"a":4,"coins":[[0.291,-0.659,1.686],[0.402,-2.18,4.185],[0.714,-3.422,6.754]],"target":[0.902,11.53]}},
{"house":"piano","bottle":"emerald","rows":["##########","##########","##.....###","##.....###","##########","##########","###....###","###....###","##########","##########","##########","##########"],"ref":{"p":54,"a":-3.5,"coins":[[-0.182,-0.674,1.749],[-0.376,-2.087,4.207],[0.494,-3.726,6.695]],"target":[-0.93,9.668]}},
{"house":"versalles","bottle":"kids","rows":["##########","##########","##.....###","##.....###","##########","######....","##########","....######","....######","##########","##########","##########"],"ref":{"p":55,"a":1.5,"coins":[[0.075,-0.618,1.679],[0.13,-2.363,4.185],[0.408,-3.5,6.64]],"target":[0.823,9.64]}},
{"house":"reloj","bottle":"kids","rows":["##########","##########","###.....##","###.....##","##########","####....##","####....##","##########","##########","#####.....","#####.....","##########"],"ref":{"p":30,"a":2,"coins":[[0.055,-0.782,1.706],[-1.234,-2.335,4.245],[-1.136,-3.544,6.685]],"target":[-1.043,10.916]}},
{"house":"marble","bottle":"kids","rows":["##########","##########","####....##","####....##","##########","###.....##","###.....##","##########","#####.....","#####.....","##########","##########"],"ref":{"p":47,"a":-4,"coins":[[-0.205,-0.648,1.682],[0.852,-2.1,4.186],[1.232,-3.657,6.705]],"target":[1.008,9.285]}},
{"house":"versalles","bottle":"kids","rows":["##########","##########","##.....###","##########","##########","##.....###","##.....###","##########","##########","######....","######....","##########"],"ref":{"p":44,"a":-1,"coins":[[0.117,-0.617,1.658],[0.42,-2.445,4.188],[-0.694,-3.483,6.684]],"target":[-0.896,10.709]}},
{"house":"castle","bottle":"thermos","rows":["##########","##########","###.....##","###.....##","##########","###.....##","###.....##","##########","##########","###......#","###......#","##########"],"ref":{"p":53,"a":-4,"coins":[[-0.205,-0.643,1.669],[-0.249,-2.586,4.182],[1.203,-3.305,6.751]],"target":[0.658,9.657]}},
{"house":"oro","bottle":"brick","rows":["##########","##########","##########","##.....###","##.....###","##########","#####.....","#####.....","##########","###.....##","###.....##","##########"],"ref":{"p":39,"a":-3,"coins":[[-0.051,-0.893,1.705],[-0.002,-2.211,4.234],[0.677,-4.052,6.714]],"target":[-0.896,10.358]}},
{"house":"loft","bottle":"thermos","rows":["##########","##########","##########","##########","##########","##########","##########","##########","..########","..########","##########","##########"],"ref":{"p":22,"a":1,"coins":[[0.047,-0.925,1.738],[0.071,-2.36,4.22],[0.046,-3.81,6.665]],"target":[0.314,9.372]}},
{"house":"newyork","bottle":"thermos","rows":["##########","##########","##.....###","##.....###","##########","##########","......####","......####","##########","##########","#####.....","##########"],"ref":{"p":54,"a":1,"coins":[[0.052,-0.686,1.726],[0.097,-2.288,4.162],[-1.377,-3.554,6.728]],"target":[0.349,8.804]}},
{"house":"subte","bottle":"emerald","rows":["##########","##########","##.....###","##.....###","##########","##########","##.....###","##.....###","##########","##########","######....","##########"],"ref":{"p":32,"a":1.5,"coins":[[0.032,-0.748,1.722],[-1.077,-2.315,4.215],[-0.765,-3.787,6.687]],"target":[-0.754,8.468]}},
{"house":"tokyo","bottle":"kids","rows":["##########","##########","###......#","###......#","##########","##########","##.....###","##.....###","##########","####......","####......","##########"],"ref":{"p":51,"a":-2.5,"coins":[[-0.115,-0.775,1.709],[-0.106,-2.148,4.155],[-1.146,-3.436,6.697]],"target":[-0.755,10.061]}},
{"house":"tren","bottle":"ceramic","rows":["##########","##########","##########","####...###","####...###","##########","##########","...#######","##########","##########","##########","##########"],"ref":{"p":32,"a":2.5,"coins":[[0.099,-0.71,1.687],[1.151,-2.351,4.217],[0.975,-3.792,6.725]],"target":[0.215,9.148]}},
{"house":"loft","bottle":"kids","rows":["##########","##########","##......##","##......##","##########","###......#","###......#","##########","##########","......####","......####","##########"],"ref":{"p":56,"a":-3.5,"coins":[[-0.176,-0.618,1.67],[-0.325,-2.53,4.162],[-1.108,-3.93,6.711]],"target":[0.62,9.895]}},
{"house":"cyber","bottle":"kids","rows":["##########","##########","##......##","##......##","##########","......####","##########","##......##","##......##","##########","##......##","##########"],"ref":{"p":53,"a":2,"coins":[[0.102,-0.66,1.702],[-0.099,-2.353,4.199],[-0.702,-3.887,6.745]],"target":[1.031,9.634]}},
{"house":"newyork","bottle":"thermos","rows":["##########","##########","####....##","####....##","##########","##########","######....","######....","##########","##########","##########","##########"],"ref":{"p":56,"a":-1,"coins":[[-0.05,-0.635,1.67],[1.141,-2.169,4.208],[0.111,-3.409,6.699]],"target":[-0.861,8.411]}},
{"house":"tokyo","bottle":"brick","rows":["##########","##########","##.....###","##.....###","##########","##########","##.....###","##.....###","##########","##########",".....#####","##########"],"ref":{"p":47,"a":4,"coins":[[-0.089,-0.62,1.66],[-0.352,-2.192,4.253],[-0.128,-3.797,6.682]],"target":[-0.982,8.113]}},
{"house":"ovejas","bottle":"kids","rows":["##########","##########",".....#####","##########","##.....###","##.....###","##########","##########","###....###","##########","##########","##########"],"ref":{"p":35,"a":-1,"coins":[[0.052,-0.698,1.674],[0.241,-2.375,4.168],[0.241,-3.631,6.701]],"target":[0.392,10.807]}},
{"house":"dojo","bottle":"thermos","rows":["##########","##########","##########","##########","##########","......##..","##########","##########","......###.","........##","##########","##########"],"ref":{"p":47,"a":2,"coins":[[-0.073,-0.618,1.664],[-0.636,-2.359,4.223],[-1.172,-3.79,6.718]],"target":[-0.266,9.489]}},
{"house":"maya","bottle":"emerald","rows":["##########","##########","##########","......##..","##########",".......###","##########","......##..","##########","....##....","##########","##########"],"ref":{"p":30,"a":-3,"coins":[[-0.005,-0.747,1.701],[-0.685,-2.33,4.162],[-1.135,-3.771,6.654]],"target":[-0.605,10.089]}},
{"house":"cabin","bottle":"thin","rows":["##########","##########","##########","##########","##########","..##......","##########","##########","..##......","..###.....","##########","##########"],"ref":{"p":33,"a":2.5,"coins":[[0.127,-0.768,1.739],[-0.085,-2.368,4.235],[0.001,-3.603,6.714]],"target":[0.567,11.477]}},
{"house":"dino","bottle":"ceramic","rows":["##########","##########","##########","...###....","##########",".##.......","##########","##........","##########","##........","##########","##########"],"ref":{"p":37,"a":-1.5,"coins":[[-0.049,-0.896,1.701],[-0.057,-2.361,4.219],[-0.037,-3.8,6.705]],"target":[-0.04,8.439]}},
{"house":"ovejas","bottle":"wine","rows":["##########","##########","##########","####....##","####....##","##########","##########","######....","##########","##########","##########","##########"],"ref":{"p":49,"a":2,"coins":[[-0.046,-0.77,1.723],[0.883,-2.143,4.233],[0.687,-3.779,6.701]],"target":[0.509,9.029]}},
{"house":"maya","bottle":"kids","rows":["##########","##########","....######","....######","##########","###.....##","###.....##","##########",".....#####",".....#####","##########","##########"],"ref":{"p":26,"a":-4,"coins":[[-0.168,-0.873,1.671],[0.56,-2.493,4.22],[0.884,-3.578,6.732]],"target":[0.005,11.164]}},
{"house":"dojo","bottle":"thermos","rows":["##########","##########","##......##","##......##","##########","##########",".....#####",".....#####","##########","#####.....","#####.....","##########"],"ref":{"p":46,"a":-2,"coins":[[-0.002,-0.654,1.667],[0.248,-2.37,4.179],[0.645,-3.725,6.75]],"target":[0.244,10.899]}},
{"house":"embrujada","bottle":"brick","rows":["##########","##########","#####.....","#####.....","##########","##########","##########","##########","##########","##########","##########","##########"],"ref":{"p":30,"a":-4,"coins":[[-0.172,-0.894,1.723],[-0.227,-2.347,4.231],[-0.16,-3.788,6.729]],"target":[-0.135,9.13]}},
{"house":"gamer","bottle":"kids","rows":["##########","##########","###.....##","###.....##","##########","##########","###.....##","###.....##","##########","###......#","###......#","##########"],"ref":{"p":43,"a":2,"coins":[[-0.158,-0.595,1.757],[-0.854,-2.066,4.245],[-1.116,-3.595,6.685]],"target":[-0.974,8.912]}},
{"house":"chocolate","bottle":"thermos","rows":["##########","##########","##########","####....##","####....##","##########","##########","##########","...#######","##########","##########","##########"],"ref":{"p":44,"a":-3,"coins":[[-0.03,-0.909,1.726],[0.314,-2.11,4.199],[0.534,-3.586,6.663]],"target":[0.811,10.923]}},
{"house":"colchones","bottle":"emerald","rows":["##########","##########","##########","...#######","...#######","##########","#####.....","#####.....","##########","##########","##########","##########"],"ref":{"p":37,"a":3.5,"coins":[[0.062,-0.826,1.723],[0.419,-1.81,4.149],[1.126,-3.081,6.662]],"target":[0.22,9.076]}},
{"house":"medias","bottle":"kids","rows":["##########","##########","##########","###....###","###....###","##########","##########","##.....###","##.....###","##########","##########","##########"],"ref":{"p":33,"a":-2,"coins":[[-0.047,-0.747,1.708],[0.208,-2.345,4.218],[0.349,-3.616,6.683]],"target":[0.818,11.015]}},
{"house":"panqueques","bottle":"ceramic","rows":["##########","##########","##########",".....#####",".....#####","##########","##########","##########","##########","##########","##########","##########"],"ref":{"p":56,"a":1.5,"coins":[[0.046,-0.71,1.706],[-0.115,-2.173,4.209],[0.025,-3.537,6.652]],"target":[-0.847,11.264]}},
{"house":"pool","bottle":"wine","rows":["##########","##########","##########","###....###","###....###","##########","##########",".....#####",".....#####","##########","##.....###","##########"],"ref":{"p":35,"a":-1,"coins":[[-0.03,-0.817,1.654],[0.088,-2.194,4.241],[-0.257,-3.536,6.649]],"target":[-0.986,8.248]}},
{"house":"gamer","bottle":"kids","rows":["##########","##########","####...###","####...###","##########","##########","##########","##########","##########","##########","##########","##########"],"ref":{"p":47,"a":1.5,"coins":[[0.078,-0.759,1.736],[0.465,-2.32,4.197],[-0.562,-3.732,6.68]],"target":[-1.046,9.943]}},
{"house":"chocolate","bottle":"thermos","rows":["##########","##########","##########","######....","##########","....######","##########","######....","######....","##########","##########","##########"],"ref":{"p":51,"a":2,"coins":[[0.098,-0.701,1.657],[-0.069,-2.136,4.217],[-0.261,-3.553,6.646]],"target":[-0.69,10.499]}},
{"house":"piano","bottle":"brick","rows":["##########","##########","#######...","#######...","##########","##########","##########","####....##","####....##","##########","##########","##########"],"ref":{"p":37,"a":4,"coins":[[0.121,-0.901,1.667],[0.149,-2.274,4.185],[0.348,-3.687,6.756]],"target":[1.017,9.988]}},
{"house":"cristal","bottle":"kids","rows":["##########","##########","##########","###.....##","###.....##","##########","......####","......####","##########","##......##","##......##","##########"],"ref":{"p":41,"a":-3.5,"coins":[[0.168,-0.578,1.737],[1.426,-1.932,4.179],[0.117,-4.086,6.67]],"target":[-0.769,9.999]}},
{"house":"newyork","bottle":"kids","rows":["##########","##########","##########","###.....##","###.....##","##########","###.....##","##########","##########","##########","##########","##########"],"ref":{"p":44,"a":3,"coins":[[-0.219,-0.642,1.709],[0.448,-2.025,4.167],[1.104,-3.625,6.722]],"target":[1.031,8.252]}},
{"house":"nave","bottle":"emerald","rows":["##########","##########","##########","#######...","##########","##########","##########","....######","....######","##########","##########","##########"],"ref":{"p":16,"a":-1.5,"coins":[[-0.045,-0.926,1.7],[-0.032,-2.36,4.19],[0.146,-3.789,6.7]],"target":[0.449,9.525]}},
{"house":"loft","bottle":"thin","rows":["##########","##########",".....#####",".....#####","##########","##########","##########","######....","######....","##########","##########","##########"],"ref":{"p":19,"a":4,"coins":[[0.141,-0.931,1.731],[-0.599,-2.378,4.165],[-0.511,-3.809,6.731]],"target":[-0.29,9.587]}},
{"house":"paris","bottle":"ceramic","rows":["##########","##########","##########","....######","....######","##########","##########","######....","######....","##########","##########","##########"],"ref":{"p":15,"a":-2.5,"coins":[[-0.089,-0.917,1.717],[-0.068,-2.338,4.2],[-0.158,-3.778,6.672]],"target":[-0.36,9.809]}},
{"house":"cristal","bottle":"kids","rows":["##########","##########","##########",".....#####",".....#####","##########","##.....###","##.....###","##########","....######","....######","##########"],"ref":{"p":44,"a":2,"coins":[[0.024,-0.564,1.678],[-1.24,-2.123,4.223],[-1.25,-3.682,6.686]],"target":[-0.65,10.207]}},
{"house":"tron","bottle":"kids","rows":["##########","##########","##########","###.....##","##########","#####.....","#####.....","##########","##########","##########","##########","##########"],"ref":{"p":34,"a":-4,"coins":[[-0.183,-0.907,1.718],[-0.316,-2.103,4.171],[-0.448,-3.646,6.735]],"target":[0.988,9.342]}},
{"house":"newyork","bottle":"thermos","rows":["##########","##########","#####.....","#####.....","##########","##########","##########",".....#####",".....#####","##########","##########","##########"],"ref":{"p":54,"a":2,"coins":[[0.104,-0.683,1.723],[1.241,-2.158,4.243],[1.115,-3.47,6.727]],"target":[1.044,8.646]}},
{"house":"nave","bottle":"brick","rows":["##########","##########","......####","##########","#####.....","#####.....","##########","###.....##","###.....##","##########","##########","##########"],"ref":{"p":36,"a":-3,"coins":[[-0.122,-0.985,1.682],[-0.994,-2.025,4.142],[0.181,-3.638,6.703]],"target":[-0.958,10.591]}},
{"house":"reloj","bottle":"kids","rows":["##########","##########","##########","####...###","##########","###...####","##########","##########","######....","######....","##########","##########"],"ref":{"p":16,"a":3,"coins":[[0.116,-0.931,1.692],[-0.396,-2.372,4.227],[-0.824,-3.58,6.691]],"target":[0.238,11.527]}},
{"house":"volcan","bottle":"thermos","rows":["##########","##########","##.....###","##.....###","##########","##########","##.....###","##.....###","##########","##########","###.....##","##########"],"ref":{"p":52,"a":-3.5,"coins":[[-0.181,-0.759,1.727],[-1.246,-2.267,4.224],[-0.919,-3.78,6.676]],"target":[-0.673,8.053]}},
{"house":"maya","bottle":"emerald","rows":["##########","##########","#####.....","##########","......####","......####","##########","###.....##","###.....##","##########",".....#####","##########"],"ref":{"p":53,"a":1,"coins":[[0.051,-0.681,1.662],[-0.302,-2.317,4.231],[-1.194,-3.577,6.68]],"target":[-0.243,10.783]}},
{"house":"cyber","bottle":"thin","rows":["##########","##########","######....","######....","##########",".....#####",".....#####","##########","#####.....","#####.....","##########","##########"],"ref":{"p":17,"a":-2.5,"coins":[[-0.096,-0.943,1.699],[-0.035,-2.405,4.188],[-0.923,-3.808,6.732]],"target":[-1.037,8.947]}},
{"house":"oro","bottle":"thermos","rows":["##########","##########","##########","##########","##########","##########","##########","##########","##########","########..","########..","##########"],"ref":{"p":27,"a":1.5,"coins":[[0.059,-0.844,1.732],[-0.071,-2.347,4.169],[-0.338,-3.785,6.709]],"target":[0.658,9.584]}},
{"house":"submarina","bottle":"thermos","rows":["##########","##########","##########","########.#","########.#","##########","########..","########..","##########","##########","..########","##########"],"ref":{"p":25,"a":-1.5,"coins":[[-0.059,-0.879,1.737],[-0.085,-2.317,4.236],[-0.111,-3.757,6.724]],"target":[-0.148,10.145]}},
{"house":"tron","bottle":"kids","rows":["##########","##########","##########",".....#####",".....#####","##########","##########","##.....###","##.....###","##########","###.....##","##########"],"ref":{"p":30,"a":1.5,"coins":[[0.092,-0.927,1.668],[0.174,-2.264,4.221],[1.28,-3.485,6.686]],"target":[0.924,8.256]}},
{"house":"nave","bottle":"thermos","rows":["##########","##########","##########","###....###","###....###","##########","##########","##########","###....###","##########","##########","##########"],"ref":{"p":34,"a":-1,"coins":[[-0.043,-0.869,1.695],[-0.268,-2.311,4.19],[0.205,-3.616,6.684]],"target":[0.183,11.023]}},
{"house":"agujero","bottle":"brick","rows":["##########","##########","##########","##########","##########","......##..","##########","##########",".......###",".......##.","##########","##########"],"ref":{"p":47,"a":2,"coins":[[0.101,-0.645,1.689],[-0.174,-2.277,4.228],[-0.364,-3.681,6.698]],"target":[0.999,8.693]}}
  ];
  plans.forEach(({house,bottle,rows,ref},k)=>{
    const i=k+10;
    Object.assign(LEVELS[i],{house,bottle,name:HOUSES[house].name+' · '+(i%9+1),challenge:worldTitles[Math.floor(i/9)]});
    PITS[i+1]={rows,ref,rate:null};
  });
}
const coaching=document.createElement('div');
coaching.id='pf-coach';document.body.append(coaching);
let assistIndex=-1, demoPath=null;
const assisted=()=>mode==='level'&&!practiceLink&&assistIndex===levelIdx;
function coach(){
  coaching.innerHTML='';demoPath=null;
  const n=levelFails[levelIdx]||0;
  if(mode!=='level'||practiceLink||n<3)return;
  const button=(s,f)=>{const a=document.createElement('button');a.textContent=s;a.onclick=f;coaching.append(a)};
  if(n>=3)button('Guía extendida · '+n+' intentos',()=>toast('La línea ahora muestra más escalones'));
  if(n>=4)button('Otra botella',offerRescue);
  if(n>=5)button('Ver ejemplo',()=>{
    if(demoPath){demoPath=null;return}
    if(cur.bottle!==LEVELS[levelIdx].bottle){delete levelBottle[levelIdx];loadLevel(levelIdx)}
    const {b,h}=effective(cur.house,cur.bottle,contentOf(cur.bottle)),ref=PITS[levelIdx+1].ref;
    demoPath={start:clock,points:simulate(b,h,ref.p/100,ref.a*Math.PI/180,true).path};
    toast('Seguí la botella · '+ref.p+'% · '+ref.a+'° · sin frenar');
  });
  if(n>=7)button(assisted()?'Desactivar ayuda':'Activar ayuda',()=>{
    if(cur.bottle!==LEVELS[levelIdx].bottle){delete levelBottle[levelIdx];loadLevel(levelIdx)}
    assistIndex=assisted()?-1:levelIdx;
    coach();toast(assisted()?'Ayuda activa · ajustamos los tiros cercanos. Sin retos.':'Ayuda desactivada');
  });
  if(n>=10)button('Practicar otro nivel',()=>{
    const i=levelIdx===0?1:levelIdx-1;
    location.assign('?reto='+(i+1)+'-'+LEVELS[i].bottle+'-550');
  });
}
function directorFrame(){
  const menuOpen=!$('modal').classList.contains('hide');
  coaching.hidden=menuOpen||state!=='aim'||practiceLink||mode!=='level'||!!drag;
  if(demoPath){
    const point=demoPath.points[Math.floor((clock-demoPath.start)*30)];
    if(!point||coaching.hidden)demoPath=null;
    else {pacer.visible=true;pacer.position.set(...point);pacer.rotation.x=(clock-demoPath.start)*7}
  }
  if(menuOpen&&currentSheet==='home'&&!calm.matches){
    camera.position.x+=Math.sin(clock*.35)*.24;camera.lookAt(camLook);
  }
}
const design=document.createElement('style');
design.textContent=`
#sheet{background:linear-gradient(138deg,#163c35f7,#0a2420fa)!important;color:#fff2d3!important;border:1px solid #e8c17066!important;box-shadow:0 26px 100px #03120ecc!important}
#sheet .card,#sheet .quick button,#pf-coach button{background:#163c35!important;border:1px solid #78e4af44!important;color:#fff2d3!important}
#sheet .card:hover,#sheet button:hover,#pf-coach button:hover{border-color:#e8c170!important;color:#e8c170!important}
#sheet small,#sheet .small,#sheet .worldh small{color:#bddbd1!important}
#sheet .main,#sheet .main:hover{background:#e8c170!important;color:#0a2420!important}
#sheet .on{border-color:#78e4af!important}#sheet h2,#sheet .worldh{color:#e8c170!important}
#sheet .pf-main{display:grid;gap:8px;grid-template-columns:1fr 1fr;margin:12px 0}
#sheet .pf-main button{text-align:center;font-size:17px;padding:15px;border-radius:16px}
#sheet .pf-main .main{grid-column:span 2;font-size:23px;letter-spacing:2px}
#pf-coach{position:fixed;left:50%;transform:translateX(-50%);bottom:14%;z-index:15;text-align:center;width:min(840px,90vw)}
#pf-coach button{border-radius:24px;margin:3px;padding:9px 14px;font:600 14px system-ui;cursor:pointer}
#pulso-story-intro{animation:pf-intro 2.95s both;background:#0a2420ed!important;border-color:#e8c17088!important}
@keyframes pf-intro{0%,100%{opacity:0;translate:0 12px}16%,82%{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){#pulso-story-intro{animation:none}}
`;
document.head.append(design);
function frontDoor(el){
  const i=Math.min(71,save.unlocked-1),nav=el('div','pf-main');
  el('button','main','JUGAR · '+(i+1),nav).onclick=()=>{closeSheet();loadLevel(i)};
  for(const [name,key] of [['Niveles','levels'],['Mis botellas','shop'],['Jugar con amigos','party'],['Configuración','preferences']])
    el('button','card',name,nav).onclick=()=>{if(key==='shop')tab='bottles';openSheet(key)};
  const more=el('div','quick');
  for(const [title,url] of [['Crear nivel','./milo.html'],['Laboratorio de Milo','./milo.html?lab']])el('button','',title,more).onclick=()=>location.assign(url);
  for(const [s,key] of [['Taller y juego libre','workshop'],['Álbum de Milo','album'],['Mis videos','cinema'],['Más opciones','extras']])
    el('button','',s,more).onclick=()=>openSheet(key);
}
const views=['Clásica','Lateral','Último escalón','Desde el piso','Habitación','Cenital','Rotura lenta','Fragmento','Órbita'];
let reel=null,hitTrack=[],soundIndex=0,loops=0,recordBus=null;
const reelKey='pulso.reels.1';
function reels(){
  try{const list=JSON.parse(localStorage.getItem(reelKey));return Array.isArray(list)?list.slice(0,6):[]}catch{return []}
}
function rememberRun(r){
  if(practiceLink||mode!=='level'||frames.length<2||reel||(!r.win&&!S.breakEnergy))return;
  const row={i:levelIdx,id:cur.bottle,energy:S.breakEnergy,seed:S.fractureSeed,hits:hitTrack,offset:S.hitOffset,normal:S.hitNormal,v:S.v,w:S.w,
    title:r.moment||(r.win?'En el círculo':'Rotura'),score:r.pts||0,
    path:frames.filter((_,i)=>!(i%2)||i===frames.length-1).map(f=>[f.t,...f.p,...f.q].map(x=>Math.round(x*10000)/10000))};
  const list=[row,...reels()].slice(0,6);
  while(list.length){try{localStorage.setItem(reelKey,JSON.stringify(list));return}catch{list.pop()}}
}
function watch(row,exportVideo){
  if(!LEVELS[row.i]||!Object.hasOwn(BOTTLES,row.id)||!row.path?.length)return;
  closeSheet();reel={home:levelIdx,score:row.score};
  const previous=save.level;
  levelIdx=row.i;mode='level';setup(LEVELS[row.i].house,row.id);save.level=previous;
  state='end';pending=null;intro=null;
  frames=row.path.map(a=>({t:a[0],p:a.slice(1,4),q:a.slice(4,8)}));hitTrack=row.hits;
  Object.assign(S,{breakEnergy:row.energy,fractureSeed:row.seed,hitOffset:row.offset,hitNormal:row.normal,v:row.v,w:row.w,p:frames.at(-1).p,q:frames.at(-1).q});
  if(exportVideo){startClip();if(!recorder)finishMovie()}else startReplay();
}
function finishMovie(){
  if(recorder&&loops>0){loops--;startReplay();replayT=Math.max(0,frames.at(-1).t-5);return}
  replayT=-1;
  if(recorder?.state==='recording')recorder.stop();
  if(!reel){$('result').classList.remove('hide');return}
  const {home}=reel;reel=null;loadLevel(home);openSheet('cinema');
}
function filmMenu(el,head){
  head('Mis videos');
  el('p','small','Últimas seis llegadas y roturas de la campaña. Solo en este navegador. Hacé clic sobre la escena para volver.');
  const options=el('div','quick');
  for(const [i,label] of views.entries())el('button',i===(save.view||0)?'main':'',label,options).onclick=()=>{save.view=i;persist();openSheet('cinema')};
  const settings=el('div','quick');
  preference(settings,'hd','1080 × 1920',!LOW_POWER);
  preference(settings,'scoreClip','Puntaje',true);preference(settings,'loopClip','Dos vueltas',false);
  for(const row of reels()){
    const line=el('div','pf-field');
    el('b','','',line).textContent='Nivel '+(row.i+1)+' · '+row.title;
    el('button','','▶ Ver',line).onclick=()=>watch(row,false);
    el('button','','Guardar video',line).onclick=()=>watch(row,true);
  }
  el('button','','Borrar videos locales').onclick=()=>{localStorage.removeItem(reelKey);openSheet('cinema')};
}
function filmCamera(p){
  if(replayT<0||!save.view)return;
  const t=replayT,z=p.z,y=p.y;
  wantL.copy(p);
  switch(save.view){
    case 1:wantP.set(1.45,y+.42,z-.12);break;
    case 2:wantP.set(-1.18,surfaceY(BOTTOM_Z)+.68,BOTTOM_Z+1.2);break;
    case 3:wantP.set(p.x*.5,y+.04,z+1.22);break;
    case 4:wantP.set(-1.45,y+1.8,z+2.3);break;
    case 5:wantP.set(p.x,y+3,z-.1);break;
    case 6:wantP.set(p.x+.6,y+.41,z-.72);break;
    case 7:wantL.copy(fracture?.bodies?.[0]?.p||p);wantP.copy(wantL).add(new THREE.Vector3(.45,.21,-.48));break;
    case 8:wantP.set(p.x+Math.sin(t)*1.2,y+.52,z-Math.cos(t)*1.2);
  }
}
function replayAudio(){
  while(soundIndex<hitTrack.length&&hitTrack[soundIndex][0]<=replayT){
    const [t,f,x]=hitTrack[soundIndex++];
    if(replayT-t<.12)audio.hit(cur.bottle,cur.house,f,x,contentOf(cur.bottle));
  }
}
const stats={replays:0,shares:0,errors:0,level:0,step:0,shots:0,won:false,bottles:{},ms:0};
const logKey='pulso.local.sessions.1';
function historyRows(){
  try{const a=JSON.parse(localStorage.getItem(logKey));return Array.isArray(a)?a.slice(-199):[]}catch{return []}
}
let sessions=historyRows();
function logSession(){
  stats.ms=Math.round(measurements.activeMs);
  if(state==='roll')stats.step=S.maxStep;
  try{localStorage.setItem(logKey,JSON.stringify([...sessions,stats]))}catch{}
}
addEventListener('error',()=>stats.errors++);
addEventListener('unhandledrejection',()=>stats.errors++);
addEventListener('pagehide',logSession);
document.addEventListener('visibilitychange',()=>{if(document.hidden)logSession()});
addEventListener('pulso:progress',e=>{
  if(e.detail.kind==='reset'){sessions=[];localStorage.removeItem(logKey)}
});
addEventListener('pulso:shot',()=>{
  if(practiceLink)return;
  stats.shots++;stats.step=0;stats.bottles[cur.bottle]=(stats.bottles[cur.bottle]||0)+1;
  if(mode==='level')stats.level=Math.max(stats.level,1+levelIdx);
});
addEventListener('pulso:result',e=>{
  if(practiceLink)return;
  if(e.detail.win&&mode==='level'&&levelIdx===0)stats.won=true;
  stats.step=e.detail.win?null:e.detail.steps;logSession();
});
function dashboard(el,head){
  head('Panel de juego');logSession();
  const rows=[...sessions,stats],rate=f=>Math.round(100*rows.filter(f).length/rows.length)+'%';
  const sum=k=>rows.reduce((s,r)=>s+(r[k]||0),0),data=window.PulsoInsights?.get()||{};
  el('p','small','Últimas '+rows.length+' sesiones de este navegador. Los porcentajes son por sesión. El retorno se cuenta desde el primer tiro local.');
  const exits={},usage={};
  for(const r of sessions)if(r.step!=null&&r.shots)exits[r.step]=(exits[r.step]||0)+1;
  for(const r of rows)for(const [k,n] of Object.entries(r.bottles))usage[k]=(usage[k]||0)+n;
  const top=obj=>Object.keys(obj).sort((a,b)=>obj[b]-obj[a])[0];
  for(const [title,value] of Object.entries({'Primer tiro':rate(r=>r.shots),'Victoria en nivel 1':rate(r=>r.won),'Llegada al 5':rate(r=>r.level>=5),'Llegada al 10':rate(r=>r.level>=10),'Minutos activos':(sum('ms')/60000/rows.length).toFixed(1),'Retorno día 1 / 7':[data.return1,data.return7].map(x=>x?'Sí':'Sin registro').join(' / '),'Sin errores':rate(r=>!r.errors),'Compartidos':sum('shares'),'Repeticiones':sum('replays'),'Último escalón más frecuente al abandonar':top(exits)??'—','Botella más usada':BOTTLES[top(usage)]?.name||'—','Inicio / reintento (ms)':measurements.readyMs+' / '+measurements.retryMs,'FPS':measurements.fps,'Memoria JS (MB)':performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):'—'})){
    const row=el('div','pf-field');el('span','','',row).textContent=title;el('b','','',row).textContent=value;
  }
}

// A single particle buffer and two translucent shafts for the river windows.
const sunRoom=new THREE.Group();scene.add(sunRoom);
const motes=new THREE.Points(new THREE.BufferGeometry().setFromPoints(
  Array.from({length:152},(_,i)=>new THREE.Vector3(2.4*Math.sin(71*i),((i*3.17)%4)-1.5-i/34,i*.074-1))),
  new THREE.PointsMaterial({color:0xffe5ae,size:.012,transparent:true,opacity:.5,depthWrite:false}));
sunRoom.add(motes);
const rayTexture=canvasTex(128,128,c=>{
 const g=c.createLinearGradient(0,0,128,0);
 for(const [x,a] of [[0,0],[.27,.24],[.42,.48],[.48,.31],[.65,.4],[1,0]])g.addColorStop(x,'rgba(255,225,158,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);
});
for(const z of [1.7,5.4]){
 const shaft=new THREE.Mesh(new THREE.PlaneGeometry(2.1,11),new THREE.MeshBasicMaterial({map:rayTexture,transparent:true,opacity:.105,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
 shaft.rotation.z=-1;shaft.position.set(0,-.15*z,z);sunRoom.add(shaft);
}
const buddy=new THREE.Group();scene.add(buddy);
const perch=mesh(new THREE.SphereGeometry(.087,12,8),std(0xf7ca67),0,0,0,buddy,false);
perch.scale.y=.84;
mesh(new THREE.SphereGeometry(.055,10,8),std(0xffdf88),-.043,.068,0,buddy,false);
mesh(new THREE.SphereGeometry(.011,8,6),std(0x132920),-.06,.079,-.048,buddy,false);
const wing=mesh(new THREE.SphereGeometry(.05,9,6),std(0xe6824a),.025,0,-.06,buddy,false);
const hat=mesh(new THREE.ConeGeometry(.114,.2,14),std(0x479d87),0,.185,0,catParts.head,false);
const cushion=mesh(new THREE.CylinderGeometry(.39,.4,.072,26),std(0xa25f40),0,0,0,scene,false);
const ears=catParts.head.children.filter(o=>o!==hat&&o.geometry?.type==='ConeGeometry');
function setDen(el){
 const bar=el('div','quick');
 for(const [key,label] of [['catHat','Gorro'],['catHide','Escondite'],['catFriend','Pajarito']])preference(bar,key,label,key!=='catHat');
 for(const [i,label] of ['Rincón de miel','Rincón de bosque','Rincón de mora'].entries())
   el('button',save.den===i?'main':'',label,bar).onclick=()=>{save.den=i;persist();openSheet('album')};
}
function lifeFrame(dt){
 sunRoom.visible=openingIndex===0&&perf.level<2&&!LOW_POWER;
 if(sunRoom.visible)motes.position.set(.14*Math.sin(clock*.28),.25*Math.sin(clock*.42),.09*Math.cos(clock*.28));
 if(openingIndex===0)renderer.toneMappingExposure=lerp(renderer.toneMappingExposure,1.03+.09*clamp(camera.position.z/9,0,1),1-Math.exp(-2*dt));
 film.uniforms.motion.value=!calm.matches&&state==='roll'&&perf.level===0?clamp(Math.abs(S.v[2])*.0009,0,.008):0;
 const win=state==='end'&&campaignTargetReached&&mode==='level'&&!reel;
 hat.visible=!!save.catHat;
 cushion.visible=cat.visible;cushion.position.set(-STAIR_W/2+.42,-NUM_STEPS*STEP_H+.013,END_Z-.65);
 cushion.material.color.setHex([0xca8340,0x26866b,0x984976][save.den]||0xca8340);
 miloTag.material.color.copy(cushion.material.color);
 buddy.visible=cat.visible&&save.catFriend!==false;
 const t=calm.matches?0:clock;
 buddy.position.copy(cushion.position);buddy.position.x+=.58+.12*Math.sin(t);
 buddy.position.y+=.17+Math.max(0,Math.sin(t*2))*(win?.7:.14);
 wing.rotation.z=Math.sin(t*16);wing.scale.x=1.38;
 if(state==='aim'&&!drag&&clock-idleSince>4&&clock-idleSince<8&&buddy.visible)catParts.head.rotation.y=-.85;
 for(const e of ears)e.rotation.z=-e.position.x*4+Math.sin(t*9)*Math.pow(Math.max(0,Math.cos(t*1.3)),9)*.31;
 if(!calm.matches&&win)cat.position.y+=Math.abs(Math.sin(endT*6))*.32;
 if(save.catHide!==false&&state==='roll'&&S.p[2]>9&&S.p[0]<-.65)cat.position.x-=.84;
 if(bottle.userData.cut){
   const plane=bottle.userData.cut;
   plane.normal.set(1,0,0).applyQuaternion(bottle.quaternion);
   plane.constant=BOTTLES[cur.bottle].len*.36-plane.normal.dot(bottle.position);
 }
}
function chipNeck(b){
 if(bottle.userData.cut||GLASS[cur.bottle].opaque)return;
 S.leaking=true;
 const cut=bottle.userData.cut=new THREE.Plane();
 bottle.traverse(o=>{
   if(!o.material)return;
   o.material.clippingPlanes=[...(o.material.clippingPlanes||[]),cut];o.material.needsUpdate=true;
 });
 const m=new THREE.Group();fx.add(m);
 mesh(new THREE.CylinderGeometry(b.r*.41,b.r*.46,b.len*.15,16,1,true),std(0x9ed9cc,.14),0,0,0,m,false);
 mesh(new THREE.CylinderGeometry(b.r*.46,b.r*.46,b.len*.065,16),std(0xe8c170,.26),0,b.len*.094,0,m,false);
 m.position.set(-b.len*.43,0,0).applyQuaternion(bottle.quaternion).add(bottle.position);
 m.quaternion.copy(bottle.quaternion);m.rotateZ(Math.PI/2);
 debris.push({m,v:new THREE.Vector3(...S.v).multiplyScalar(.65).add(new THREE.Vector3(-.62,1,.3)),w:new THREE.Vector3(5,1,7)});
}
