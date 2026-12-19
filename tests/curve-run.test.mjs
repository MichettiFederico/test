import {test} from 'node:test';
import assert from 'node:assert/strict';
import {levels} from '../data/levels.config.js';
import {route,launch,advance,dt,half,depth} from '../engine/curve-run.js';

function play(i,power,angle,brake=()=>false){
  const track=route(levels[i]), b=launch(power,angle);
  for(let j=0;j<24/dt&&b.state==='roll';j++) advance(track,b,brake(b));
  assert.notEqual(b.state,'roll');
  assert.ok([b.y,b.u,b.s,b.hp].every(Number.isFinite));
  return b;
}

for(const [i,l] of levels.entries()){
  test(l.geometry+' admite una victoria estable con controles de teclado',()=>{
    const b=play(i,.42,[0,.055,-.03,.06,-.035,-.06,.045,-.09,.05,-.03][i]);
    assert.equal(b.state,'win');
    assert.equal(b.v,0);
    assert.ok(Math.hypot(b.u-l.goal,b.s-route(l).end-1.18)<=.6);
    assert.ok(b.settle>=.45);
  });
  test(l.geometry+' termina con ángulos extremos y freno sostenido',()=>{
    for(const power of [.02,.4,.8,1])for(const angle of [-.24,0,.24]){
      play(i,power,angle);
      assert.notEqual(play(i,power,angle,()=>true).state,'win');
    }
  });
}
test('El borde final abierto deja caer y el cerrado detiene',()=>{
  assert.equal(play(0,1,0).state,'long');
  assert.equal(play(1,1,0).state,'fall');
  assert.equal(play(2,1,0).state,'broken');
});
test('Un hueco no conserva la colisión de la baranda',()=>{
  const t=route(levels[1]),b=launch(.4,0);
  b.s=6*depth-.001;b.u=-half+.55;
  advance(t,b,false);
  assert.equal(b.falling,true);
});
test('Sin pared lateral, caer es irreversible y reiniciar limpia el intento',()=>{
  const b=play(2,.42,.24);
  assert.equal(b.state,'fall');
  b.popped.add(2);b.near.add(1);
  const next=launch(.42,0);
  assert.equal(next.popped.size+next.near.size+next.bonus,0);
  assert.equal(next.hp,100);
});

test('Los dos bordes son continuos al entrar y salir de las curvas',()=>{
  for(const l of levels.filter(l=>l.segments)){
    const track=route(l);
    let s=0,yaw=0;
    for(const [n,angle] of l.segments){
      s+=n*depth;
      yaw+=angle*Math.PI/180;
      for(const u of [-half,0,half]){
        const a=track.point(u,s-1e-6),b=track.point(u,s+1e-6);
        assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.000005);
        assert.ok(Math.abs(a.yaw-yaw)<.000001);
        assert.ok(Math.abs(b.yaw-yaw)<.000001);
      }
    }
  }
});
test('Rechaza tramos que se pliegan sobre el borde o no cubren el recorrido',()=>{
  assert.throws(()=>route({steps:1,segments:[[1,90]]}),RangeError);
  assert.throws(()=>route({steps:9,segments:[[4,0],[4,60]]}),RangeError);
});
