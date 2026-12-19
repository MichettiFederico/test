// Diagnostics stay in this browser. Day offsets use UTC, not a player identifier.
export function metrics(level){
  const day=Math.floor(Date.now()/86400000),key='pulso.curves.stats.v1';
  const data={first:day,attempts:0,wins:0,highest:0,d1:0,d7:0};
  try{
    const old=JSON.parse(localStorage.getItem(key));
    for(const k in data)if(Number.isSafeInteger(old?.[k])&&old[k]>=0)data[k]=old[k];
  }catch{}
  if(day-data.first===1)data.d1=1;
  if(day-data.first===7)data.d7=1;
  function store(){try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
  store();
  let ready,firstShot,resetAt,retry,frames=0,duration=0,last;
  document.querySelector('#locker details').ontoggle=()=>{
    const ms=x=>x==null?'—':Math.round(x)+' ms';
    document.getElementById('metrics').textContent=[
      'Primer cuadro '+ms(ready),'Primer tiro desde la apertura '+ms(firstShot),
      'Reinicio '+ms(retry),duration?Math.round(1000*frames/duration)+' FPS en juego':'FPS pendientes',
      'Victorias '+data.wins+' / Intentos '+data.attempts,'Mayor nivel jugado '+(data.highest||'—'),
      'Regreso a 1 / 7 días '+[data.d1,data.d7].map(v=>v?'sí':'—').join(' / '),
      'Solo en este navegador. Incluye prácticas.'
    ].join(' · ');
  };
  return {
    shot(){firstShot??=performance.now();data.attempts++;data.highest=Math.max(level,data.highest);store()},
    win(){data.wins++;store()},
    reset(){if(ready)resetAt=performance.now()},
    frame(active){
      const now=performance.now();
      ready??=now;
      if(resetAt){retry=now-resetAt;resetAt=null}
      if(active&&last){duration+=now-last;frames++}
      last=active?now:null;
    }
  };
}
