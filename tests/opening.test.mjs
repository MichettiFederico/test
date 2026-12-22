import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {opening,openingLayout} from '../data/opening.mjs';

// Load the same engine fragments as the game without a WebGL surface.
const source=file=>readFileSync(new URL('../engine/'+file,import.meta.url),'utf8');
const runtime=source('runtime.js');
const shot=new Function('opening',source('physics.js').replace(/^const .*window.__3;/m,'')+'\nconst LOOK={};\n'+
  runtime.slice(runtime.indexOf('const NEW_PLACES'),runtime.indexOf('const GLASS'))+`
  ${runtime.match(/const DEFAULT_CONTENT = [^;]+;/)[0]}
  let levelIdx=0,mode='level',mod=null;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
  return (i,layout,house,p,a,gameMode="level",id="kids")=>{
    mode=gameMode;
    levelIdx=i;HZ={...layout,lv:true};
    const {b,h}=effective(house,id,DEFAULT_CONTENT[id]);
    return simulate(b,h,p/100,a*Math.PI/180,true);
  };`)(opening);
for(const [i,l] of opening.entries())test(l.name+' · recorrido inicial',()=>{
  const layout=openingLayout(l);
  assert.equal(layout.rows.length,12);
  assert.ok(layout.rows.every(row=>row.length===10));
  assert.ok(l.zone[0]<=l.p&&l.p<=l.zone[1]);
  for(let p=l.zone[0];p<=l.zone[1];p++){
    const run=shot(i,layout,l.house,p,l.a);
    assert.ok(run.ok&&run.t<14,'llegada '+p);
    assert.ok(Math.hypot(run.end[0]-l.goal[0],run.end[2]-l.goal[1])<=.55,'círculo '+p);
    if(p!==l.p)continue;
    assert.equal(run.integrity,100);
    assert.equal(l.coins.length,3);
    for(const [x,y,z] of l.coins)
      assert.ok(run.path.some(([a,b,c])=>Math.hypot(x-a,y-b,z-c)<.36),'moneda '+z);
  }
});

for(const [i,l] of opening.slice(0,5).entries())test(l.name+' · al 100% se rompe al impactar en la escalera',()=>{
  const layout=openingLayout(l);
  for(let a=-12;a<=12;a+=.5){
    const result=shot(i,layout,l.house,100,a);
    assert.ok(result.broke&&result.step>0&&result.path.length>1,'ángulo '+a);
  }
  assert.ok(shot(i,layout,l.house,100,0,'level','brick').broke);
});

test('la rotura obligatoria solo rige al máximo y en los cinco primeros niveles de campaña',()=>{
  const l=opening[0],layout=openingLayout(l);
  assert.equal(shot(0,layout,l.house,99,0).broke,false);
  assert.equal(shot(5,layout,l.house,100,0).broke,false);
  assert.equal(shot(0,layout,l.house,100,0,'free').broke,false);
});

test('diez escenarios y referencias de tres estrellas',()=>{
  assert.equal(opening.length,10);
  assert.equal(new Set(opening.map(l=>l.place)).size,10);
  assert.equal(opening[7].turn,Math.PI/2);
  assert.ok(opening[4].turn>0);
  for(const [i,l] of opening.entries()){
    const run=shot(i,openingLayout(l),l.house,l.p,l.a);
    assert.ok(Math.hypot(run.end[0]-l.goal[0],run.end[2]-l.goal[1])<.18);
    assert.ok(run.integrity>=85);
  }
});

const layouts=readFileSync(new URL('../data/pit-campaign.js',import.meta.url),'utf8');
const worlds=JSON.parse(layouts.split('const worldPlans=')[1].trim().slice(0,-1));
assert.equal(worlds.length,62);
for(const [k,plan] of worlds.entries())test('Nivel '+(11+k)+' · tres estrellas con su botella original',()=>{
  const {house,bottle,rows,ref}=plan;
  const r=shot(k+10,{rows},house,ref.p,ref.a,'level',bottle);
  assert.ok(r.ok&&r.integrity>=85&&r.t<14);
  assert.ok(Math.hypot(r.end[0]-ref.target[0],r.end[2]-ref.target[1])<.18);
  for(const [x,y,z] of ref.coins)assert.ok(r.path.some(([a,b,c])=>Math.hypot(x-a,y-b,z-c)<.36));
});
