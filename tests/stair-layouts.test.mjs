import test from 'node:test';
import assert from 'node:assert/strict';
import {stairLayout,toStepLocal,toStepWorld,containsStep} from '../engine/stair-layouts.mjs';
for(const kind of ['straight','L','U','spiral','zigzag']){
  test(kind+' layout coordinate roundtrip',()=>{
    const steps=stairLayout(kind);
    assert.equal(steps.length,12);
    for(const [i,s] of steps.entries()){
      assert.equal(s.y,-(i+1)*.18);
      const p=toStepWorld(s,.4,.1),q=toStepLocal(s,p.x,p.z);
      assert.ok(Math.abs(q.u-.4)<1e-9&&Math.abs(q.v-.1)<1e-9);
      assert.ok(containsStep(s,p.x,p.z));
      const outside=toStepWorld(s,s.width,.1);
      assert.equal(containsStep(s,outside.x,outside.z),false);
    }
    if(kind!=='straight')assert.ok(steps.some(s=>s.yaw!==0));
  });
}
test('straight layout preserves legacy axis',()=>{
  for(const [i,s] of stairLayout().entries()){
    assert.equal(s.x,0);
    assert.ok(Math.abs(s.z-(i+.5)*.42)<1e-9);
  }
});
test('invalid layouts rejected',()=>{
  assert.throws(()=>stairLayout('unknown'),RangeError);
  assert.throws(()=>stairLayout('straight',{steps:0}),RangeError);
  assert.throws(()=>stairLayout('spiral',{radius:.5}),RangeError);
});

import {curvedCorridor,corridorFrame,corridorWorld,corridorLocal,curvedTread} from '../engine/stair-layouts.mjs';
for(const turn of [-1,1]){
  test('continuous corridor roundtrip '+turn,()=>{
    const c=curvedCorridor({turn});
    for(const u of [-1.6,0,1.6])for(const d of [-2,0,1,7,25,50]){
      const p=corridorWorld(c,u,d),q=corridorLocal(c,p.x,p.z,d);
      assert.ok(Math.abs(q.u-u)<1e-9);
      assert.ok(Math.abs(q.s-d)<1e-9);
    }
  });
  test('curved tread seams '+turn,()=>{
    const c=curvedCorridor({turn});
    for(let k=0;k<11;k++){
      const a=curvedTread(c,k).vertices.slice(-6),b=curvedTread(c,k+1).vertices.slice(0,6);
      for(const j of [0,2,3,5])assert.ok(Math.abs(a[j]-b[j])<1e-9);
    }
  });
}
test('invalid curved corridor rejected',()=>{
  assert.throws(()=>curvedCorridor({radius:1,width:3.2}),RangeError);
  assert.throws(()=>curvedCorridor({turn:0}),RangeError);
});
