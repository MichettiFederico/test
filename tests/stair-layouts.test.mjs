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
