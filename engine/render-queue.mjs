// Software WebGL can stall the event loop if several whole scenes queue up.
// Poll one fence without waiting. Physics and input continue between draws.
export function renderQueue(renderer,automatic=true){
  const gl=renderer.getContext(),debug=automatic&&gl.getExtension('WEBGL_debug_renderer_info');
  const software=!!debug&&/SwiftShader|llvmpipe|Basic Render Driver|WARP|softpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  let fence=null;
  if(software)renderer.domElement.addEventListener('webglcontextlost',()=>{fence=null});
  return {
    software,
    ready(){
      if(!fence)return true;
      if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false;
      gl.deleteSync(fence);fence=null;
      return true;
    },
    submitted(){
      if(!software||!gl.fenceSync||gl.isContextLost())return;
      fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      gl.flush();
    }
  };
}
