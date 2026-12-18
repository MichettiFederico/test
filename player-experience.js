/* Pulso Fino — instrumentación local y experiencia de retorno.
   Sin cookies de terceros, sin rastreo remoto ni permisos extra. */
(() => {
  'use strict';
  const KEY = 'pulso_fino_insights_v1';
  const read = () => {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || '{}');
      return data && typeof data === 'object' ? data : {};
    } catch { return {}; }
  };
  const data = Object.assign({ sessions:0, shots:0, wins:0, fails:0, lastPlay:'', streak:0, bestStreak:0, startedAt:Date.now() },read());
  const save = () => { try { localStorage.setItem(KEY,JSON.stringify(data)); } catch {} };
  const localDay = () => {
    const d = new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  };
  const dayDiff = (a,b) => {
    const t = s => Date.parse(s+'T12:00:00Z');
    return Math.round((t(b)-t(a))/86400000);
  };
  const record = (kind,detail={}) => {
    if (kind === 'shot') data.shots++;
    if (kind === 'win') data.wins++;
    if (kind === 'fail') data.fails++;
    if (kind === 'win' || kind === 'shot') {
      const now = localDay();
      if (data.lastPlay !== now) {
        data.streak = dayDiff(data.lastPlay,now) === 1 ? data.streak+1 : 1;
        data.lastPlay = now;
        data.bestStreak = Math.max(data.bestStreak,data.streak);
      }
    }
    save();
    window.dispatchEvent(new CustomEvent('pulso:progress',{detail:{kind,...detail}}));
  };
  data.sessions++;
  save();
  window.PulsoInsights = Object.freeze({
    record,
    get: () => ({...data}),
    reset: () => { try { localStorage.removeItem(KEY); } catch {} }
  });
  const css = document.createElement('style');
  css.textContent = `
    #pulso-welcome{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);z-index:5;max-width:calc(100vw - 24px);width:max-content;background:rgba(20,18,22,.84);color:#ffe8bc;padding:7px 13px;border:1px solid #ffffff33;border-radius:999px;font:700 12px system-ui,sans-serif;pointer-events:none;box-shadow:0 4px 18px #0005}
    #pulso-insights{font:600 12px system-ui,sans-serif;color:#fff}
    #pulso-insights summary{cursor:pointer;padding:8px 0}
    #pulso-insights .stats{line-height:1.8;color:#e6d8c1}
    #pulso-insights button{margin-top:7px;font:inherit;padding:7px 10px;border-radius:8px;background:#2b2c35;border:1px solid #ffffff50;color:white}
    @media(max-width:600px){#pulso-welcome{top:calc(62px + env(safe-area-inset-top));font-size:11px}}
  `;
  document.head.appendChild(css);
  const welcome = document.createElement('div');
  welcome.id = 'pulso-welcome';
  welcome.setAttribute('role','status');
  welcome.textContent = data.sessions === 1 ? 'Pulso Fino · ¡Tu primera partida!' : '¡Qué bueno verte de nuevo! · '+ data.sessions + ' sesiones';
  document.body.appendChild(welcome);
  setTimeout(() => welcome.remove(),4200);
  function addStats() {
    const parent = document.getElementById('pulso-settings');
    if (!parent || document.getElementById('pulso-insights')) return !!parent;
    const box = document.createElement('details');
    box.id='pulso-insights';
    const heading = document.createElement('summary');
    heading.textContent='Mi progreso';
    const stats = document.createElement('div');
    stats.className='stats';
    const refresh = () => {
      const s = window.PulsoInsights.get();
      stats.textContent = 'Partidas iniciadas: '+s.shots+' · Victorias: '+s.wins+' · Racha diaria: '+s.streak+' · Mejor racha: '+s.bestStreak;
    };
    const share = document.createElement('button');
    share.textContent='Compartir mi progreso';
    share.onclick = async () => {
      const s = window.PulsoInsights.get();
      const message = 'Juego Pulso Fino: '+s.wins+' victorias en '+s.shots+' tiros. ¿Podés superarme?';
      try {
        if (navigator.share) await navigator.share({title:'Pulso Fino',text:message,url:location.href});
        else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(message+' '+location.href); share.textContent='¡Copiado!'; }
      } catch (error) { if (error.name!=='AbortError') console.warn('Compartir:',error); }
    };
    box.append(heading,stats,share);
    parent.appendChild(box);
    box.addEventListener('toggle',refresh);
    window.addEventListener('pulso:progress',refresh);
    refresh();
    return true;
  }
  if (!addStats()) {
    let attempts=0;
    const interval=setInterval(()=>{ if (addStats() || ++attempts>25) clearInterval(interval); },200);
  }
})();
