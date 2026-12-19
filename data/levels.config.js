// Unidades en metros. El giro se mide sobre la línea central.
export const levels = [
  {name:'Terraza de cobre', geometry:'Abanico', steps:10, turn:90,
   wallLeft:true, wallRight:true, wallEnd:true, broken:[], special:{4:'carpet',5:'carpet'},
   weather:'dusk', camera:1.4, audio:480, goal:0, wood:0xcc8050},
  {name:'Mirador de lluvia', geometry:'Media vuelta', steps:17, turn:-180,
   wallLeft:false, wallRight:true, wallEnd:false, broken:[7], special:{3:'wax',11:'carpet',12:'carpet'},
   weather:'storm', camera:1.2, audio:350, goal:.72, wood:0x69869b},
  {name:'Torre de las luciérnagas', geometry:'Caracol', steps:32, turn:360,
   wallLeft:false, wallRight:false, wallEnd:false, broken:[8,22], special:{4:'wax',14:'carpet',15:'carpet',26:'wax'},
   weather:'night', camera:1.1, audio:620, goal:-.72, wood:0x9f6048},
  {name:'Bosque de ámbar', geometry:'L', steps:19, segments:[[6,0],[7,90],[6,0]],
   wallLeft:true, wallRight:false, wallEnd:false, broken:[5,14], special:{6:'wax',12:'carpet',13:'carpet'},
   weather:'autumn', camera:1.6, audio:410, goal:.86, wood:0xb56739},
  {name:'Paso de nieve', geometry:'Zigzag', steps:28, segments:[[3,0],[5,-55],[9,110],[5,-55],[6,0]],
   wallLeft:false, wallRight:false, wallEnd:false, broken:[6,12,17], special:{3:'wax',10:'wax',18:'carpet',19:'carpet'},
   weather:'snow', camera:1.65, audio:720, goal:-.78, wood:0x55698a}
];
