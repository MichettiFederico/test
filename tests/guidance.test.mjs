import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guidedAim,tolerance,helpAfter} from '../engine/guidance.mjs';
const ref={p:30,a:0};
test('la guía preserva un tiro exacto y la potencia máxima',()=>{
 for(let level=1;level<=72;level++)for(const f of [0,1,2,5,30]){
   const exact=guidedAim(level,f,ref,30,0,true);
   assert.equal(exact.corrected,false);
   assert.deepEqual(guidedAim(level,f,{p:92,a:1},100,1,true),{p:100,a:1,corrected:false});
   assert.equal(guidedAim(level,f,ref,0,0,true).p,0);
 }
});
test('la ayuda adicional necesita dos fallos y se limita a tiros cercanos',()=>{
 assert.equal(helpAfter,2);
 assert.equal(guidedAim(20,1,ref,39,4,true).corrected,false);
 assert.equal(guidedAim(20,2,ref,39,4,false).corrected,false);
 assert.equal(guidedAim(20,2,ref,39,4,true).corrected,true);
 assert.equal(guidedAim(20,2,ref,39,6,true).corrected,false);
 assert.equal(guidedAim(20,5,ref,39,6,true).corrected,true);
});
test('el inicio pierde tolerancia gradualmente y los tramos críticos tienen margen propio',()=>{
 assert.deepEqual(tolerance(1,0),[8,4]);
 assert.deepEqual(tolerance(5,0),[4,2]);
 for(const i of [11,12,22,27,48,55,63])assert.ok(tolerance(i,0)[0]>=3);
 assert.deepEqual(tolerance(40,0),[1,.5]);
});
