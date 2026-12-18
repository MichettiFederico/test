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
  for (const key of ['sessions','shots','wins','fails','streak','bestStreak']) {
    if (!Number.isSafeInteger(data[key]) || data[key] < 0) data[key] = 0;
  }
  if (!data.levels || typeof data.levels !== 'object' || Array.isArray(data.levels)) data.levels = {};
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
    if (kind === 'win' && detail.mode === 'level' && Number.isInteger(detail.level) && detail.level > 0 && detail.level <= 10000) {
      data.levels[detail.level] = true;
    }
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
    get: () => ({...data, levels:{...data.levels}}),
    reset: () => {
      Object.assign(data,{sessions:0,shots:0,wins:0,fails:0,lastPlay:'',streak:0,bestStreak:0,levels:{},startedAt:Date.now()});
      save();
      window.dispatchEvent(new CustomEvent('pulso:progress',{detail:{kind:'reset'}}));
    }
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
  // Optional, non-blocking first-play guide. Never intercept gameplay input.
  function firstPlayGuide() {
    // PC has a dedicated guide: do not stack two tutorials over gameplay.
    if (matchMedia('(min-width:901px) and (pointer:fine)').matches) return;
    if (data.shots > 0 || document.getElementById('pulso-first-play')) return;
    const guide = document.createElement('aside');
    guide.id = 'pulso-first-play';
    guide.setAttribute('aria-label','Controles de Pulso Fino');
    guide.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:18;width:min(300px,calc(100vw - 32px));box-sizing:border-box;background:#171b25ee;color:#fff;border:1px solid #ffffff44;border-radius:16px;padding:14px;font:14px/1.5 system-ui;box-shadow:0 8px 24px #0005';
    const title = document.createElement('strong');
    title.textContent = 'Tu primer lanzamiento';
    const instructions = document.createElement('p');
    instructions.textContent = 'Arrastrá hacia abajo para dar potencia, hacia los lados para apuntar y soltá. También podés usar las flechas y Espacio.';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Entendido';
    close.style.cssText = 'font:inherit;color:#171b25;background:#ffe3a0;border:0;border-radius:8px;padding:8px 14px;cursor:pointer';
    const dismiss = () => { guide.remove(); window.removeEventListener('pulso:progress', onProgress); };
    const onProgress = e => { if (e.detail?.kind === 'shot') dismiss(); };
    close.onclick = dismiss;
    guide.addEventListener('keydown', e => e.stopPropagation());
    guide.append(title,instructions,close);
    document.body.append(guide);
    window.addEventListener('pulso:progress',onProgress);
  }
  window.addEventListener('pulso:ready',firstPlayGuide,{once:true});
  if (document.getElementById('loading')?.classList.contains('hide') && window.__game) firstPlayGuide();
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
      const completed = Object.keys(s.levels).length;
      const rate = s.wins+s.fails ? Math.round(100*s.wins/(s.wins+s.fails))+'%' : '—';
      stats.textContent = 'Tiros: '+s.shots+' · Victorias: '+s.wins+' · Niveles superados: '+completed+' · Éxito: '+rate;
    };
    const share = document.createElement('button');
    share.textContent='Compartir mi progreso';
    const invite = document.createElement('button');
    invite.type = 'button';
    invite.textContent = 'Invitar a un amigo';
    invite.onclick = async () => {
      const url = new URL(location.href);
      url.search = '';
      url.hash = '';
      try {
        if (navigator.share) await navigator.share({title:'Pulso Fino',text:'¿Podés hacer llegar la botella intacta?',url:url.href});
        else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url.href);
          invite.textContent = 'Enlace copiado';
        } else {
          const field = document.createElement('input');
          field.readOnly = true;
          field.value = url.href;
          field.setAttribute('aria-label','Enlace para compartir');
          field.style.cssText = 'position:fixed;right:16px;bottom:62px;z-index:20;width:260px';
          invite.after(field);
          field.select();
        }
      } catch (error) {
        if (error.name !== 'AbortError') invite.textContent = 'No se pudo compartir';
      }
    };
    share.onclick = async () => {
      const s = window.PulsoInsights.get();
      const message = 'Juego Pulso Fino: '+s.wins+' victorias en '+s.shots+' tiros. ¿Podés superarme?';
      try {
        if (navigator.share) await navigator.share({title:'Pulso Fino',text:message,url:location.href});
        else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(message+' '+location.href); share.textContent='¡Copiado!'; }
      } catch (error) { if (error.name!=='AbortError') console.warn('Compartir:',error); }
    };
    const help = document.createElement('details');
    const helpTitle = document.createElement('summary');
    helpTitle.textContent = 'Cómo jugar en PC';
    const instructions = document.createElement('p');
    instructions.textContent = 'Arrastrá el mouse hacia abajo para ajustar la potencia y hacia los lados para apuntar. Soltá para lanzar. Con teclado: flechas para ajustar, Espacio para lanzar, R para reintentar, C para cambiar cámara y Enter para continuar al terminar.';
    instructions.style.lineHeight = '1.6';
    help.append(helpTitle,instructions);
    const erase = document.createElement('button');
    erase.type = 'button';
    erase.textContent = 'Borrar estadísticas locales';
    erase.onclick = () => {
      if (confirm('¿Borrar solo las estadísticas? Tus niveles y compras del juego se conservan.')) window.PulsoInsights.reset();
    };
    invite.id = 'pulso-invite';
    invite.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:19;padding:10px 15px;border:1px solid #ffffff40;border-radius:999px;background:#171b25e8;color:#fff;font:600 12px system-ui;cursor:pointer';
    invite.addEventListener('keydown', e => e.stopPropagation());
    document.body.appendChild(invite);
    box.append(heading,stats,share,help,erase);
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
