// First five stages after campaign sorting. Angles in degrees, positive to the left.
// Each reference run must settle in the circle and collect all three coins.
export const opening=[
  {name:'Primer desliz',place:'Cabaña del río',house:'cabin',goal:[0,11.19],p:30,a:0,zone:[26,31],
   hint:'Soltá al llegar a la franja verde',rows:{3:'##nnnnnn##',7:'##nnnnnn##'},
   coins:[[0,-.8,1.7],[0,-2.34,4.24],[0,-3.8,6.66]],sky:0xbdd7e1,sun:0xffddb2,light:1.46,ambient:.88},
  {name:'El molino',place:'La Quinta',house:'ovejas',goal:[-.21,9.4],p:32,a:0,zone:[30,34],
   hint:'Mantené apretado para frenar',rows:{},
   coins:[[0,-.81,1.64],[0,-2.36,4.22],[0,-3.75,6.67]],sky:0xffe4b4,sun:0xffe1ac,light:2,ambient:1.16},
  {name:'Jardín de los koi',place:'Jardín de los koi',house:'dojo',goal:[.48,9.31],p:24,a:2,zone:[23,25],
   hint:'Apuntá apenas a la izquierda',rows:{5:'##nnnnnn##'},
   coins:[[.07,-.92,1.7],[.08,-1.97,4.24],[.08,-3.82,6.69]],sky:0xffc9ac,sun:0xffcebe,light:1.55,ambient:1.04},
  {name:'Torre del reloj',place:'Biblioteca del reloj',house:'castle',goal:[-.53,9.28],p:18,a:-2,zone:[17,19],
   hint:'Apuntá a la derecha y evitá el hueco',rows:{5:'..########'},
   coins:[[-.07,-.92,1.71],[-.26,-2.35,4.23],[-.42,-3.78,6.7]],sky:0x4d2933,sun:0xffd4a1,light:1.46,ambient:1.1},
  {name:'Tokio de noche',place:'Expreso de Tokio',house:'tokyo',goal:[.69,9.4],p:27,a:3,zone:[27,27],
   hint:'Seguí las monedas hacia la izquierda',rows:{4:'########..',8:'..########'},
   coins:[[.1,-.92,1.72],[.11,-2.37,4.27],[.46,-3.79,6.7]],sky:0x352043,sun:0xaccaff,light:1.78,ambient:1.36}
];
export function openingLayout(level){
  const {p,a,goal,coins,rows}=level;
  return {rows:Array.from({length:12},(_,i)=>rows[i]??'##########'),ref:{p,a,coins,target:goal},rate:null};
}
