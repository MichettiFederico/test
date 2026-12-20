import {collection} from './curve-art.js';
import {challenge,link,score} from './curve-score.js';
import {clip} from './curve-clip.js';
const $=id=>document.getElementById(id);
export function hub({save,persist,index,track,art,practice}){
  const endpoint=document.querySelector('meta[name=ranking]')?.content;
  const rival=challenge(location.href,index);
  const total=()=>save.stars.reduce((a,b)=>a+b,0);
  const active=()=>collection[save.skin]?.[1]<=total()?save.skin:0;
  art.style(active());
  const best=()=>save.records[index]||0;
  function wardrobe(){
    const list=$('skins');
    list.replaceChildren();
    $('stars').textContent=total()+' ★';
    collection.forEach(([name,min,tint],i)=>{
      const btn=document.createElement('button');
      btn.disabled=min>total();
      btn.setAttribute('aria-pressed',String(active()===i));
      btn.innerHTML='<i style="background:#'+tint.toString(16).padStart(6,'0')+'"></i>'+name+'<b>'+(btn.disabled?min+' ★':active()===i?'Puesta':'Usar')+'</b>';
      btn.onclick=()=>{save.skin=i;persist();art.style(i);$('locker').close();$('wardrobe').blur()};
      list.append(btn);
    });
    $('records').textContent='Mejores marcas locales · '+save.records.map((n,i)=>n?(i+1)+' · '+n+' pts':'').filter(Boolean).join('  /  ');
    if(!save.records.some(Boolean))$('records').textContent='Completá un recorrido para guardar tu primera marca.';
    $('locker').showModal();
  }
  $('wardrobe').onclick=wardrobe;
  let clipURL,run,points;
  const original=$('share').textContent;
  $('share').onclick=async()=>{
    const url=link(location.href,run);
    const msg='Pulso Fino · '+track.level.name+' · '+points+' puntos. ¿Me superás?';
    try{
      if(navigator.share)await navigator.share({title:'Pulso Fino',text:msg,url});
      else {await navigator.clipboard.writeText(url);$('share').textContent='Enlace copiado'}
    }catch(e){if(e.name!=='AbortError')window.prompt('Copiá tu desafío',url)}
  };
  function clear(){
    $('rank').hidden=$('top').hidden=true;
    $('rank').disabled=false;
    if(clipURL)URL.revokeObjectURL(clipURL);
    run=null;clipURL=null;$('download').hidden=true;$('share').textContent=original;
    $('clip').textContent='Crear video';$('share').hidden=$('clip').hidden=$('score').hidden=true;
  }
  return {
    clear,rival,best,
    result(b,inputs,frames,draw){
      clear();
      run=inputs;points=score(track,b);
      if(points){
        const high=points>best();
        if(!practice&&high){save.records[index]=points;persist()}
        const outcome=rival?(points===rival?'Empate':points>rival?'¡Reto ganado!':'Rival '+rival):
          high&&!practice?'Récord personal':best()?'Mejor '+best():'Práctica';
        $('score').hidden=false;
        $('score').textContent=points+' pts · '+outcome;
        $('share').hidden=run.keys.length>150;
        $('rank').hidden=!endpoint||$('share').hidden;
        const attempt=run;
        $('rank').onclick=async()=>{
          $('rank').disabled=true;
          try{
            const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(attempt),credentials:'omit',referrerPolicy:'no-referrer'});
            if(!res.ok)throw Error();
            const {best}=await res.json();
            if(run!==attempt)return;
            $('rank').hidden=true;
            $('top').textContent='Mejores marcas · '+best.join(' · ');
          }catch{
            if(run!==attempt)return;
            $('rank').disabled=false;
            $('top').textContent='No se pudo publicar. Reintentá en unos segundos.';
          }
          $('top').hidden=false;
        };
      }
      if(!window.MediaRecorder?.isTypeSupported?.('video/webm')||!HTMLCanvasElement.prototype.captureStream)return;
      $('clip').hidden=false;
      $('clip').onclick=async()=>{
        const dialog=$('exporting'),controller=new AbortController();
        dialog.onclose=()=>controller.abort();
        dialog.showModal();
        try{
          const blob=await clip(frames,draw,track.level.name,points,controller.signal);
          if(!dialog.open)return;
          clipURL=URL.createObjectURL(blob);
          $('download').href=clipURL;$('download').download='Pulso-Fino-'+(index+1)+'.webm';
          $('download').hidden=false;$('clip').hidden=true;
        }catch{$('clip').textContent='Reintentar video'}
        finally{dialog.close()}
      };
    }
  };
}
