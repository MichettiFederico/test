import {renderQueue} from '../engine/render-queue.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

test('el dibujo por software no encola cuadros mientras la GPU está ocupada',()=>{
  let busy=true,lost,deleted=0;
  const gl={getExtension:()=>({}),getParameter:()=>'SwiftShader',TIMEOUT_EXPIRED:7,
    isContextLost:()=>false,flush(){},fenceSync:()=>({}),deleteSync(){deleted++},
    clientWaitSync(_,flags,timeout){assert.equal(timeout,0);return busy?7:8}};
  const renderer={getContext:()=>gl,domElement:{addEventListener(_,handler){lost=handler}}};
  const queue=renderQueue(renderer);
  assert.ok(queue.ready());
  queue.submitted();assert.equal(queue.ready(),false);
  busy=false;assert.ok(queue.ready());assert.equal(deleted,1);
  busy=true;queue.submitted();lost();assert.ok(queue.ready());
  assert.equal(renderQueue(renderer,false).software,false);
  gl.getParameter=()=>'NVIDIA';assert.equal(renderQueue(renderer).software,false);
});
