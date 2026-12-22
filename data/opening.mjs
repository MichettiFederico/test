// First ten stages after campaign sorting. Angles in degrees, positive to the left.
// Each reference run must settle in the circle and collect all three coins.
export const opening=[
  {name:'Primer desliz',place:'Cabaña del río',house:'cabin',goal:[0,11.38],p:30,a:0,zone:[26,31],
   hint:'Soltá al llegar a la franja verde',rows:{3:'##nnnnnn##',7:'##nnnnnn##'},
   coins:[[0,-.8,1.7],[0,-2.34,4.24],[0,-3.8,6.66]],sky:0xbdd7e1,sun:0xffddb2,light:1.46,ambient:.88},
  {"name":"Cocina al amanecer","place":"Cocina al amanecer","house":"cabin","hint":"Mantené el clic derecho para frenar","a":0,"turn":0,"surfaces":{},"rows":{},"sky":16770228,"sun":16772039,"light":1.65,"ambient":1.05,"goal":[0,9.695],"p":27,"zone":[23,30],"coins":[[0,-0.937,1.728],[0,-2.368,4.267],[0,-3.807,6.73]]},
  {"name":"Junto a la chimenea","place":"Junto a la chimenea","house":"dojo","hint":"Esquivá la media violeta","a":-2,"turn":0,"surfaces":{"4":"sock"},"rows":{},"sky":16763545,"sun":16772039,"light":1.65,"ambient":1.05,"goal":[-0.204,9.878],"p":33,"zone":[33,33],"coins":[[-0.095,-0.838,1.72],[-0.162,-2.328,4.228],[-0.219,-3.809,6.715]]},
  {"name":"Casa de los abuelos","place":"Casa de los abuelos","house":"cabin","hint":"La alfombra te frena","a":2,"turn":0,"surfaces":{"3":"carpet","7":"carpet"},"rows":{},"sky":16768172,"sun":16772039,"light":1.65,"ambient":1.05,"goal":[0.112,9.246],"p":29,"zone":[28,29],"coins":[[0.086,-0.877,1.733],[0.117,-2.367,4.285],[0.103,-3.808,6.733]]},
  {"name":"Cabaña en la tormenta","place":"Cabaña en la tormenta","house":"cabin","hint":"Compensá la curva hacia la izquierda","a":3,"turn":0.82,"surfaces":{},"rows":{},"sky":5400193,"sun":12442367,"light":1.65,"ambient":1.05,"goal":[0.435,9.654],"p":28,"zone":[28,28],"coins":[[0.118,-0.851,1.686],[0.174,-2.362,4.259],[0.12,-3.816,6.67]]},
  {"name":"Mansión de cristal","place":"Mansión de cristal","house":"marble","hint":"El vidrio resbala, frená antes","a":-3,"turn":0,"surfaces":{"2":"wax","5":"wax","8":"wax"},"rows":{},"sky":13168639,"sun":16772039,"light":1.65,"ambient":1.05,"goal":[1.015,10.088],"p":18,"zone":[18,18],"coins":[[-0.044,-0.777,1.683],[-0.595,-2.193,4.258],[-0.21,-3.479,6.716]]},
  {"name":"Cuarto de juguetes","place":"Cuarto de juguetes","house":"cabin","hint":"Esquivá el robot en movimiento","a":3,"turn":0,"surfaces":{"5":"robot"},"rows":{},"sky":16764072,"sun":16772039,"light":1.65,"ambient":1.05,"goal":[0.075,9.628],"p":28,"zone":[28,28],"coins":[[0.126,-0.851,1.686],[0.199,-2.367,4.264],[0.213,-3.818,6.663]]},
  {"name":"Biblioteca en L","place":"Biblioteca en L","house":"castle","hint":"Apuntá hacia el interior del giro","a":4,"turn":1.5707963267948966,"surfaces":{},"rows":{},"sky":10052184,"sun":16772039,"light":1.65,"ambient":1.05,"goal":[-0.72,9.618],"p":22,"zone":[22,23],"coins":[[0.021,-0.809,1.692],[-0.169,-2.361,4.263],[-0.301,-3.808,6.695]]},
  {"name":"Casa del árbol","place":"Casa del árbol","house":"dojo","hint":"Cuidado con los bordes abiertos","a":-4,"turn":0,"surfaces":{},"rows":{"6":"########.."},"sky":10214378,"sun":16772039,"light":1.65,"ambient":1.05,"goal":[0.109,8.923],"p":29,"zone":[28,29],"coins":[[-0.119,-0.887,1.707],[0.018,-2.373,4.251],[0.23,-3.808,6.708]]},
  {"name":"Mansión del reloj","place":"Mansión del reloj","house":"castle","hint":"Esquivá los huecos y buscá el centro","a":5,"turn":0,"surfaces":{"2":"wax","8":"lip"},"rows":{"3":"..########","6":"########..","9":"...#######"},"sky":5388362,"sun":16772039,"light":1.65,"ambient":1.05,"goal":[-0.64,9.301],"p":23,"zone":[22,23],"coins":[[0.096,-0.845,1.662],[-0.256,-2.32,4.263],[-0.833,-3.708,6.696]]}
];
export function openingLayout(level){
  const {p,a,goal,coins,rows}=level;
  return {rows:Array.from({length:12},(_,i)=>rows[i]??'##########'),ref:{p,a,coins,target:goal},rate:null};
}
