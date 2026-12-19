import {levels} from '../data/levels.config.js';
import {route} from './curve-run.js';

export function unlockedIndex(stars){
  const first=levels.findIndex((_,i)=>!stars[i]);
  return first<0?levels.length-1:first;
}
function preview(level){
  const {point,end}=route(level);
  const dots=Array.from({length:81},(_,k)=>point(0,end*k/80));
  const xs=dots.map(p=>-p.x),ys=dots.map(p=>-p.z);
  const x=Math.min(...xs),y=Math.min(...ys);
  const scale=42/Math.max(Math.max(...xs)-x,Math.max(...ys)-y);
  const path=xs.map((v,i)=>[7+(v-x)*scale,7+(ys[i]-y)*scale]);
  const [cx,cy]=path.at(-1);
  return `<svg viewBox="0 0 56 56" aria-hidden="true"><polyline points="${path.join(' ')}" stroke="#f8cb82" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4" fill="#64f3c5"/></svg>`;
}
export function bindMap(dialog,button,save,index){
  const list=dialog.querySelector('nav');
  button.onclick=()=>{
    list.replaceChildren();
    const unlocked=unlockedIndex(save.stars);
    levels.forEach((level,i)=>{
      const row=document.createElement('button');
      row.type='button';
      const stars=save.stars[i];
      const label=i>unlocked?'Practicar':stars?'★'.repeat(stars):'Jugar';
      row.innerHTML=preview(level)+'<span>'+level.name+'<small>'+level.geometry+' · '+level.steps+' peldaños</small></span><b>'+label+'</b>';
      if(i===index)row.setAttribute('aria-current','true');
      row.onclick=()=>{if(i===index)dialog.close();else navigate(i)};
      list.append(row);
    });
    dialog.showModal();
  };
}
export function navigate(i){
  const url=new URL(location.href);
  url.search='';url.hash=String(i+1);
  location.replace(url);
  if(location.href===url.href)location.reload();
}
