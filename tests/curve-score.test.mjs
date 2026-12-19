import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {ranking} from '../scripts/curve-ranking.mjs';
import {link,challenge,verify} from '../engine/curve-score.js';

const shot={v:1,i:0,p:.42,a:0,keys:[]};
test('Desafíos reproducibles sin puntaje ni parámetros ajenos',()=>{
  const url=link('https://example.org/curvas.html?old=1#7',shot);
  assert.equal(new URL(url).hash,'#1');
  assert.ok(!url.includes('old='));
  assert.equal(challenge(url,0),1596);
  assert.equal(challenge(url,2),0);
  assert.equal(challenge('https://example.org/?reto=bad',0),0);
  assert.ok(verify({...shot,keys:[1,2]})>0);
  for(const edit of [{p:9},{i:20},{keys:[3,3]},{keys:[0]},{keys:[2600]},{a:NaN},{v:0}]){
    assert.equal(verify({...shot,...edit}),0);
  }
});
test('El servidor recalcula, deduplica y persiste marcas por recorrido',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'pulso-')),file=join(dir,'ranking.json');
  let handler=ranking(file);
  const server=createServer((req,res)=>handler(req,res));
  t.after(()=>{server.close();rmSync(dir,{recursive:true,force:true})});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const send=run=>fetch('http://127.0.0.1:'+server.address().port+'/api/curves',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(run)
  });
  assert.equal((await send({mark:99999})).status,422);
  assert.equal((await send({msg:'x'.repeat(1700)})).status,413);
  assert.deepEqual(await (await send({...shot,mark:99999})).json(),{mark:1596,best:[1596]});
  handler=ranking(file);
  assert.deepEqual((await (await send(shot)).json()).best,[1596]);
  const next=await (await send({...shot,i:5,a:-.06})).json();
  assert.deepEqual(next.best,[next.mark]);
});
