// Re-render a bounded pose buffer only on demand. No screen or microphone access.
import {impact} from './curve-sound.js';
export async function clip(frames,draw,name,score,signal){
  const out=document.createElement('canvas');let prefs={};
  try{prefs=JSON.parse(localStorage.getItem('pulso_fino_v4'))||{}}catch{}
  const hd=prefs.hd??(navigator.hardwareConcurrency>=6);
  out.width=hd?1080:720;out.height=hd?1920:1280;
  const c=out.getContext('2d'),stream=out.captureStream(24),pieces=[];
  c.scale(out.width/540,out.width/540);
  let audio,bus;
  try{
    if(frames.some(p=>p.sounds?.length)){
      audio=new AudioContext();bus=audio.createMediaStreamDestination();
      stream.addTrack(bus.stream.getAudioTracks()[0]);await audio.resume();
    }
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:hd?8000000:4000000});
    recorder.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};
    let error;
    recorder.onerror=e=>error=e.error;
    recorder.start();
    for(let pass=0;pass<(prefs.loopClip?2:1);pass++)for(let i=0;i<frames.length;i++){
      if(signal.aborted)throw new Error('Cancelado');
      if(error)throw error;
      if(bus)for(const [surface,force,base] of frames[i].sounds||[])impact(audio,surface,force,base,bus);
      const source=draw(frames[i],i);
      c.fillStyle='#101826';c.fillRect(0,0,540,960);
      const ratio=Math.max(540/source.width,716/source.height);
      const w=source.width*ratio,h=source.height*ratio;
      c.drawImage(source,(540-w)/2,(960-h)/2,w,h);
      c.fillStyle='#101826';c.fillRect(0,0,540,122);c.fillRect(0,838,540,122);
      c.textAlign='center';c.font='bold 26px system-ui';c.fillStyle='#ffd491';
      c.fillText('P U L S O   F I N O',270,46);c.fillStyle='white';
      c.fillText(name,270,91,500);
      if(prefs.scoreClip!==false)c.fillText(score?score+' puntos  ·  ¿Me superás?':'¡Tan cerca!',270,900);
      c.font='18px system-ui';c.fillText(location.host+location.pathname,270,938,510);
      c.fillStyle='#64efd2';c.fillRect(0,834,540*(i+1)/frames.length,4);
      await new Promise(r=>setTimeout(r,65));
    }
    await new Promise(resolve=>{recorder.onstop=resolve;recorder.stop()});
    if(!pieces.length||error)throw new Error('Grabación no disponible');
    return new Blob(pieces,{type:'video/webm'});
  }finally{audio?.close();stream.getTracks().forEach(t=>t.stop())}
}
