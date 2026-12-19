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

import {corridorContacts} from '../engine/stair-layouts.mjs';
const H=.36,D=.62,R=.1;
const opts={steps:12,depth:D,height:H,radius:R};
const kinds=(list)=>list.map(c=>c.kind).sort();
for(const turn of [-1,1]){
  test('corridor contacts: tread under ball '+turn,()=>{
    const c=curvedCorridor({turn}),s=D*2.5,p=corridorWorld(c,0,s),top=-3*H;
    const hits=corridorContacts(c,p.x,top+R/2,p.z,opts);
    const tread=hits.find(h=>h.kind==='tread');
    assert.ok(tread,'ball sinking into a tread must report a tread contact');
    assert.deepEqual(tread.normal,[0,1,0]);
    assert.ok(Math.abs(tread.depth-R/2)<1e-9);
    assert.equal(corridorContacts(c,p.x,top+R+.2,p.z,opts).some(h=>h.kind==='tread'),false,'ball above the tread has no contact');
  });
  test('corridor contacts: walls push toward the centerline '+turn,()=>{
    const c=curvedCorridor({turn}),s=D*2.5,top=-3*H,y=top+.3;
    for(const side of [-1,1]){
      const u=side*(c.width/2-R/2),p=corridorWorld(c,u,s);
      const wall=corridorContacts(c,p.x,y,p.z,opts).find(h=>h.kind==='wall');
      assert.ok(wall,'ball touching side '+side+' must report a wall contact');
      assert.ok(Math.abs(wall.depth-R/2)<1e-9);
      // Moving along the normal by the penetration depth must reduce |u|.
      const q=corridorLocal(c,p.x+wall.normal[0]*wall.depth,p.z+wall.normal[2]*wall.depth,s);
      assert.ok(Math.abs(q.u)<Math.abs(u),'wall normal must point inward');
      assert.ok(Math.abs(Math.abs(q.u)-(c.width/2-R))<1e-6,'pushing out resolves penetration exactly');
    }
  });
  test('corridor contacts: wall flags and clear centerline '+turn,()=>{
    const c=curvedCorridor({turn}),s=D*2.5,y=-3*H+.3;
    const p=corridorWorld(c,c.width/2,s);
    assert.equal(corridorContacts(c,p.x,y,p.z,{...opts,right:false,left:false}).some(h=>h.kind==='wall'),false);
    const mid=corridorWorld(c,0,s);
    assert.deepEqual(corridorContacts(c,mid.x,y,mid.z,opts),[],'free-floating ball on the centerline touches nothing');
  });
  test('corridor contacts: radial riser faces along the corridor '+turn,()=>{
    const c=curvedCorridor({turn}),k=4,top=-(k+1)*H;
    for(const u of [-1,0,1]){
      // Just past the radial plane that starts tread k, at riser height.
      const p=corridorWorld(c,u,k*D+R/2),hits=corridorContacts(c,p.x,top+H/2,p.z,opts);
      const riser=hits.find(h=>h.kind==='riser');
      assert.ok(riser,'riser contact expected at u='+u);
      // The plane is radial: its distance from a point grows with the point's radius.
      const rp=c.radius-c.turn*u,expected=R-rp*Math.sin((R/2)/c.radius);
      assert.ok(Math.abs(riser.depth-expected)<1e-9,'penetration measured to the radial plane, got '+riser.depth+' expected '+expected);
      // Normal must be the corridor tangent at the riser's angular position.
      const f=corridorFrame(c,k*D);
      assert.ok(Math.abs(riser.normal[0]-Math.sin(f.yaw))<1e-9&&Math.abs(riser.normal[2]-Math.cos(f.yaw))<1e-9);
    }
  });
}
test('corridor contacts: nothing outside the staircase',()=>{
  const c=curvedCorridor();
  const before=corridorWorld(c,0,-1),after=corridorWorld(c,0,12*D+1);
  assert.deepEqual(corridorContacts(c,before.x,0,before.z,opts),[]);
  assert.deepEqual(corridorContacts(c,after.x,-12*H,after.z,opts),[]);
});
