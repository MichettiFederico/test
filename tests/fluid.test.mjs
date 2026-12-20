import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';
import {createFluid} from '../engine/fluid.mjs';

const T=runInThisContext(readFileSync('vendor/three-bundle.js','utf8')+';__3.THREE');
function sample(kind,low=false){
  const vessel=new T.Group(),pivot=new T.Group();
  vessel.add(pivot);
  pivot.rotation.z=Math.PI/2;
  const plane=new T.Plane(new T.Vector3(0,-1,0),.02);
  const profile=[[-.3,.001],[-.28,.1],[.22,.1],[.27,.04],[.28,.001]].map(([y,r])=>new T.Vector2(r,y));
  return {vessel,pivot,plane,...createFluid(T,pivot,profile,.1,plane,kind,low)};
}
test('El nivel del líquido se mantiene horizontal al rodar y sigue el plano al frenar',()=>{
  const {vessel,pivot,plane,lid,update}=sample('water');
  vessel.position.set(2,-3,7);
  for(const angle of [0,.5,1.4,Math.PI,5]){
    vessel.rotation.x=angle;
    plane.normal.set(.06,-1,angle*.02).normalize();
    plane.constant=-plane.normal.dot(vessel.position)+.02;
    update(angle);
    const a=lid.geometry.attributes.position;
    let inside=0;
    for(let i=0;i<a.count;i++){
      const point=new T.Vector3().fromBufferAttribute(a,i);
      assert.ok(point.length()<.4);
      if(Math.abs(point.y)>.21)continue;
      const d=plane.distanceToPoint(point.applyMatrix4(pivot.matrixWorld));
      assert.ok(d>=-.00301&&d<.00001);
      inside++;
    }
    assert.ok(inside>30);
  }
});
test('Burbujas y color cambian al cambiar de bebida sin recrear la geometría',()=>{
  const {setStyle,update,beads,volume}=sample('milk',true);
  const attr=volume.geometry.attributes.color;
  const milk=attr.array.slice();
  assert.equal(beads.count,0);
  setStyle('cherry');update(.25);
  assert.ok(beads.count>=12);
  assert.equal(attr,volume.geometry.attributes.color);
  assert.notDeepEqual(attr.array,milk);
  const count=beads.count;
  setStyle('honey');update(.5);
  assert.ok(beads.count<count);
  assert.ok(beads.instanceMatrix.array.every(Number.isFinite));
});
