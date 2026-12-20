import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createBreak,fractureCells,fractureRandom} from '../engine/fracture.mjs';

const T=vm.runInNewContext(readFileSync('vendor/three-bundle.js','utf8')+';__3.THREE',{console});
function random(seed=14){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function fixture(changes={}){
  const V=T.Vector3;
  return {root:new T.Group(),origin:new V(0,.15,0),q:new T.Quaternion(),
    velocity:new V(.1,.55,1.7),spin:new V(9,0,0),normal:new V(0,1,0),
    offset:new V(.19,-.15,0),radius:.15,tint:0x88d9af,liquid:0xee8833,
    profile:[[.001,-.36],[.08,-.34],[.15,-.23],[.15,.28],[.13,.32],[.001,.32]],
    cap:{color:0x442316,x:-.39,r:.07,h:.07},label:{map:null,width:.18,x:.09},
    ground:(_,z)=>z<.35?0:-.36,rng:fractureRandom(14),...changes};
}
test('la fractura conserva el área del perfil desplegado incluso en la costura',()=>{
  for(const angle of [0,Math.PI,.59,-2.97]){
    const cells=fractureCells(1.11,.89,.65,angle,60,random());
    let area=0;
    for(const poly of cells)for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];
      area+=(x*v-y*u)/2;
    }
    assert.ok(Math.abs(area-1.11*.89)<1e-7);
  }
});
test('más fragmentos cerca del impacto, reinicio limpio y trabajo gráfico acotado',()=>{
  for(const low of [true,false]){
    const cfg=fixture({low});
    const fx=createBreak(T,cfg);
    const near=fx.bodies.filter(d=>d.p.y<.15&&d.p.x>0);
    const far=fx.bodies.filter(d=>d.p.y>.15&&d.p.x<0);
    assert.ok(near.length>far.length);
    assert.equal(fx.bodies.filter(d=>d.mesh).length,1);
    assert.ok(fx.group.children.length<=8);
    for(let i=0;i<100;i++)fx.update(.035);
    assert.ok(fx.bodies.every(d=>d.rest));
    assert.ok(fx.pools.some(p=>p.y===0));
    assert.ok(fx.pools.some(p=>p.y===-.36));
    for(const m of fx.group.children){
      for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
      if(m.instanceMatrix)assert.ok(m.instanceMatrix.array.every(Number.isFinite));
    }
    fx.dispose();assert.equal(cfg.root.children.length,0);
  }
});
test('vacía, arena, miel, gaseosa y acero producen restos distintos',()=>{
  for(const opts of [{liquid:null},{sand:true},{thick:true},{fizz:true},{metal:true}]){
    const fx=createBreak(T,fixture(opts));
    fx.update(2);
    assert.equal(fx.bodies.length===1,!!opts.metal);
    assert.equal(fx.spray.length===0,opts.liquid===null);
    assert.equal(fx.spray.some(d=>d.foam),!!opts.fizz);
    assert.equal(fx.pools.length===0,!!opts.sand||opts.liquid===null);
    fx.dispose();
  }
});
test('un hueco no sostiene vidrio ni líquido y la caída no genera sonidos de apoyo',()=>{
  let calls=0;
  const fx=createBreak(T,fixture({ground:()=>-Infinity,sound:()=>calls++}));
  fx.update(2);
  assert.ok(fx.bodies.every(d=>d.p.y<-6));
  assert.equal(fx.pools.length,0);assert.equal(calls,0);
  fx.dispose();
});
test('la repetición conserva los fragmentos y la alfombra amortigua más que la piedra',()=>{
  const simulate=surface=>{
    const fx=createBreak(T,fixture({surface}));
    fx.update(.36);
    const state=fx.bodies.map(d=>[...d.p.toArray(),d.v.lengthSq()]);
    fx.dispose();
    return state;
  };
  const stone=simulate(1.1),carpet=simulate(.39);
  assert.deepEqual(simulate(1.1),stone);
  const energy=rows=>rows.reduce((sum,row)=>sum+row[3],0);
  assert.ok(energy(carpet)<energy(stone));
});
