// Re-render a bounded pose buffer only on demand. No screen or microphone access.
export async function clip(frames,draw,name,score,signal){
  const out=document.createElement('canvas');out.width=540;out.height=960;
  const c=out.getContext('2d'),stream=out.captureStream(24),pieces=[];
  try{
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:2400000});
    recorder.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};
    let error;
    recorder.onerror=e=>error=e.error;
    recorder.start();
    for(let i=0;i<frames.length;i++){
      if(signal.aborted)throw new Error('Cancelado');
      if(error)throw error;
      const source=draw(frames[i],i);
      c.fillStyle='#101826';c.fillRect(0,0,540,960);
      const ratio=Math.max(540/source.width,716/source.height);
      const w=source.width*ratio,h=source.height*ratio;
      c.drawImage(source,(540-w)/2,(960-h)/2,w,h);
      c.fillStyle='#101826';c.fillRect(0,0,540,122);c.fillRect(0,838,540,122);
      c.textAlign='center';c.font='bold 26px system-ui';c.fillStyle='#ffd491';
      c.fillText('P U L S O   F I N O',270,46);c.fillStyle='white';
      c.fillText(name,270,91,500);
      c.fillText(score?score+' puntos  ·  ¿Me superás?':'¡Tan cerca!',270,900);
      c.fillStyle='#64efd2';c.fillRect(0,834,540*(i+1)/frames.length,4);
      await new Promise(r=>setTimeout(r,49));
    }
    await new Promise(resolve=>{recorder.onstop=resolve;recorder.stop()});
    if(!pieces.length||error)throw new Error('Grabación no disponible');
    return new Blob(pieces,{type:'video/webm'});
  }finally{stream.getTracks().forEach(t=>t.stop())}
}
