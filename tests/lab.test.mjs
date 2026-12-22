import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,valid,verify,start,advance,at} from '../engine/lab-run.mjs';
test('enlaces privados exigen un tiro ganador, parámetros acotados y frenadas en orden',()=>{
 const c=defaults();
 assert.ok(verify([c,10,0,[]]));
 for(const bad of [[c,100,0,[]],[c,10,0,[5,2]],[c,10,0,[0]], [{...c,steps:200},10,0,[]],[{...c,name:'txt'},10,0,[]],[{...c,count:2},10,0,[]]])assert.equal(verify(bad),false);
});
test('las dos ramas se separan y vuelven a unirse',()=>{
 const c={...defaults(),shape:1};
 for(const step of [0,12])assert.ok(Math.abs(at(c,step,1).x-at(c,step,-1).x)<1e-6);
 assert.ok(at(c,6,1).x-at(c,6,-1).x>4);
});
test('20 botellas colisionan y todos los recorridos terminan',()=>{
 for(let shape=0;shape<9;shape++){
   const c={...defaults(),count:20,shape,block:3,fragile:2};
   assert.ok(valid(c));const r=start(c,32,0);
   for(let i=0;i<2401&&!r.over;i++)advance(r,false);
   assert.ok(r.over&&r.collisions>0);assert.ok(r.balls.every(b=>Number.isFinite(b.y+b.z+b.x)));
 }
});
