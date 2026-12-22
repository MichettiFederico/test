import {readFileSync,existsSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const source=readFileSync('engine/studio.js','utf8');
const {encodeTrail,decodeTrail,partyPoints}=new Function('integrity',source.slice(source.indexOf('function encodeTrail'),source.indexOf('function bottleStyle'))+';return {encodeTrail,decodeTrail,partyPoints}')(100);
test('el enlace lleva una trayectoria acotada y rechaza muestras inválidas',()=>{
  const frames=Array.from({length:860},(_,i)=>({t:i/60,p:[.5,-2.5,i*.012]}));
  const token=encodeTrail(frames);
  const path=decodeTrail(token);
  assert.ok(token.length<=440&&path.length>40&&path.length<=64);
  assert.ok(path.every(p=>p.every(Number.isFinite)&&p[1]===.5));
  for(const bad of ['%',null,'a'.repeat(999),btoa('abcdefghij')]) assert.deepEqual(decodeTrail(bad),[]);
});
test('la puntuación local premia precisión, integridad y monedas',()=>{
  assert.equal(partyPoints(false,0,3),0);
  assert.equal(partyPoints(true,0,3),1700);
  assert.ok(partyPoints(true,.2,1)>partyPoints(true,.5,1));
});
test('el paquete local incluye todos los componentes del motor',()=>{
  const files=JSON.parse(readFileSync('offline.js','utf8').match(/const shell=(\[[^;]+\]);/)[1]);
  const sources=JSON.parse(readFileSync('game-loader.js','utf8').match(/const sources = (\[[^;]+\]);/)[1]);
  for(const path of files)assert.ok(existsSync(path),path);
  for(const src of sources)assert.ok(files.includes(src.slice(2)),src);
});
