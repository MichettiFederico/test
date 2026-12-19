import {levels} from '../data/levels.config.js';
import {route,advance,launch} from './curve-run.js';

export function score(track,b){
  if(b.state!=='win')return 0;
  const error=Math.hypot(b.u-track.level.goal,b.s-track.end-1.18);
  return Math.round(b.hp*10+500*Math.max(0,1-error/.6)+Math.max(0,220-b.elapsed*10));
}
// Share inputs rather than trusting a score supplied by a URL or a client.
export function verify(run){
  if(!run||run.v!==1||!Number.isInteger(run.i)||!levels[run.i]||
    !Number.isFinite(run.p)||run.p<.02||run.p>1||
    !Number.isFinite(run.a)||Math.abs(run.a)>.24||
    !Array.isArray(run.keys)||run.keys.length>150||
    !run.keys.every((n,j)=>Number.isInteger(n)&&n>=0&&n<2641&&(!j||n>run.keys[j-1])))return 0;
  const track=route(levels[run.i]),b=launch(run.p,run.a);
  let k=0;
  for(let j=0;j<2641&&b.state==='roll';j++){
    if(run.keys[k]===j)k++;
    advance(track,b,k%2===1);
  }
  return k===run.keys.length?score(track,b):0;
}
export function challenge(url,i){
  try{
    const raw=new URL(url).searchParams.get('reto');
    if(!raw||raw.length>1200)return 0;
    const run=JSON.parse(raw);
    return run.i===i?verify(run):0;
  }catch{return 0}
}
export function link(url,run){
  const out=new URL(url);
  out.search='';out.hash=String(run.i+1);
  if(verify(run))out.searchParams.set('reto',JSON.stringify(run));
  return out.href;
}
