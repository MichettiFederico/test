// Short resonant modes plus a filtered noise transient, synthesized locally.
export function impact(ctx,surface,force,base,destination=ctx.destination){
  const soft=surface==='carpet',crash=surface==='glass';
  const t=ctx.currentTime,f=soft?102:surface==='wax'?640:surface==='robot'?275:base;
  const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.13),ctx.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let j=0;j<samples.length;j++)samples[j]=(Math.random()-.5)*Math.exp(-j/samples.length*6);
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
  src.buffer=buffer;filter.frequency.value=crash?7200:soft?340:f*2;
  src.connect(filter).connect(destination);src.start(t);
  for(let i=0;i<(crash?14:4);i++){
    const osc=ctx.createOscillator(),gain=ctx.createGain(),at=t+(crash?i*.021:i*.002);
    osc.frequency.value=crash?1050+Math.random()*3400:f*[.44,1,2.71,4.18][i];
    gain.gain.setValueAtTime((soft?.015:.033)*Math.min(force/2,1.35)/(1+i*.18),at);
    gain.gain.exponentialRampToValueAtTime(.0001,at+(soft?.07:.31));
    osc.connect(gain).connect(destination);osc.start(at);osc.stop(at+.34);
  }
}
