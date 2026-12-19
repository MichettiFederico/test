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
   weather:'night', camera:1.1, audio:620, goal:-.72, wood:0x9f6048}
];
