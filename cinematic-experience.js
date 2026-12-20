/* Pulso Fino — cinematic presentation layer.
 * Non-invasive enhancement; never changes physics or game progress.
 * Uses only lightweight DOM/CSS and optional Web Audio.
 */
(() => {
  'use strict';
  if (window.PulsoCinema) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const saved = (() => { try { return JSON.parse(localStorage.getItem('pulso_cinema_v1') || '{}'); } catch { return {}; } })();
  const settings = { effects: saved?.effects !== false, sound: saved?.sound !== false, hud: saved?.hud !== false, haptics: saved?.haptics !== false };
  const persist = () => { try { localStorage.setItem('pulso_cinema_v1',JSON.stringify(settings)); } catch {} };
  const css = document.createElement('style');
  css.textContent = `
    :root{--pf-gold:#f6d9a0;--pf-ink:#101521}
    #pulso-cinema-overlay{position:fixed;inset:0;pointer-events:none;z-index:8;overflow:hidden;contain:layout paint;opacity:1}
    #pulso-cinema-overlay .pf-cinema-top,#pulso-cinema-overlay .pf-cinema-bottom{position:absolute;left:0;right:0;height:0;background:#070b14;transition:height .25s ease}
    #pulso-cinema-overlay .pf-cinema-top{top:0}#pulso-cinema-overlay .pf-cinema-bottom{bottom:0}
    #pulso-cinema-overlay.active .pf-cinema-top,#pulso-cinema-overlay.active .pf-cinema-bottom{height:4.8vh}
    #pulso-cinema-flash{position:absolute;inset:0;background:radial-gradient(circle at center,#fff7d6aa,transparent 58%);opacity:0}
    #pulso-cinema-overlay.flash #pulso-cinema-flash{animation:pf-flash .3s ease-out both}
    #pulso-cinema-caption{position:absolute;top:12%;left:50%;transform:translateX(-50%);font:800 clamp(18px,3vw,32px)/1.1 system-ui,sans-serif;letter-spacing:.17em;text-shadow:0 3px 20px #000;white-space:nowrap;color:var(--pf-gold);opacity:0;text-transform:uppercase}
    #pulso-cinema-overlay.active #pulso-cinema-caption{animation:pf-caption 1.2s ease both}
    #pulso-cinema-particles{position:absolute;inset:0;overflow:hidden}
    .pf-shard{position:absolute;left:50%;top:48%;width:var(--w);height:var(--h);background:linear-gradient(135deg,#e8fdffdb,#9fdce477 45%,#f8fafc12);border:1px solid #fff9;clip-path:polygon(50% 0%,100% 65%,15% 100%,0 28%);opacity:0;animation:pf-shard var(--duration) cubic-bezier(.15,.65,.42,1) both;animation-delay:var(--delay)}
    @keyframes pf-shard{0%{opacity:0;transform:translate(-50%,-50%) rotate(0deg) scale(.45)}12%{opacity:.95}90%{opacity:.8}100%{opacity:0;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--r)) scale(.25)}}
    @keyframes pf-flash{from{opacity:.7}to{opacity:0}}
    @keyframes pf-caption{0%,100%{opacity:0;transform:translate(-50%,-9px)}20%,75%{opacity:1;transform:translate(-50%,0)}}
    #pulso-material-chip{position:fixed;top:76px;left:50%;transform:translateX(-50%);z-index:7;pointer-events:none;background:#111824b8;border:1px solid #ffffff35;border-radius:999px;padding:6px 15px;color:#f4e3bd;font:700 11px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;backdrop-filter:blur(9px)}
    @media(max-width:700px){#pulso-material-chip{top:118px;font-size:10px;padding:5px 10px}}
    @media(prefers-reduced-motion:reduce){#pulso-cinema-overlay *,#pulso-cinema-overlay *::before{animation:none!important;transition:none!important}#pulso-cinema-overlay.active .pf-cinema-top,#pulso-cinema-overlay.active .pf-cinema-bottom{height:0}}
  `;
  document.head.appendChild(css);
  const overlay = document.createElement('div');
  overlay.id = 'pulso-cinema-overlay';
  overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML = '<div class="pf-cinema-top"></div><div class="pf-cinema-bottom"></div><div id="pulso-cinema-flash"></div><div id="pulso-cinema-caption"></div><div id="pulso-cinema-particles"></div>';
  document.body.append(overlay);
  const caption = overlay.querySelector('#pulso-cinema-caption');
  const particles = overlay.querySelector('#pulso-cinema-particles');
  const chip = document.createElement('div');
  chip.id = 'pulso-material-chip';
  chip.setAttribute('aria-hidden','true');
  chip.hidden = true;
  document.body.append(chip);
  const precision=document.createElement('div');
  precision.id='pf-precision-hud';precision.setAttribute('aria-hidden','true');
  precision.style.cssText='position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:7;pointer-events:none;color:#ffe5ad;background:#101521b8;padding:6px 12px;border-radius:10px;font:600 12px system-ui';
  precision.hidden=true;document.body.append(precision);
  let lastImpact=0,lastFrame=0;
  function onFrame({state,power,angle,step,totalSteps,integrity}){
    const now=performance.now();if(now-lastFrame<100)return;lastFrame=now;
    precision.hidden=!settings.hud||!['aim','roll'].includes(state);
    if(!precision.hidden)precision.textContent=state==='aim'?Math.round(power*100)+'% potencia · '+(angle*180/Math.PI).toFixed(1)+'°':step+'/'+totalSteps+' escalones · '+Math.max(0,Math.round(integrity))+'%';
  }
  function onImpact(strength){const now=performance.now();if(now-lastImpact<250||strength<.55)return;lastImpact=now;if(settings.haptics&&!reduce.matches)try{navigator.vibrate?.(strength>.85?18:8)}catch{};}
  let timer = 0, previousState = null, previousIntegrity = 100, lastShot = 0;
  function clearEffect() {
    clearTimeout(timer);
    overlay.classList.remove('active','flash');
    particles.replaceChildren();
  }
  function sound(kind) {
    if (!settings.sound || document.hidden) return;
    const ctx = window.__pulsoAudioContext;
    // Reuse the engine's audio context only. Never instantiate or loop audio sources.
    if (!ctx || ctx.state !== 'running') return;
    try {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
      const variant = kind === 'break' ? [480,175,.19,'triangle'] : kind === 'land' ? [210,110,.12,'sine'] : [540,320,.1,'sine'];
      osc.type = variant[3]; osc.frequency.setValueAtTime(variant[0],now);
      osc.frequency.exponentialRampToValueAtTime(variant[1],now+variant[2]);
      gain.gain.setValueAtTime(.0001,now);
      gain.gain.exponentialRampToValueAtTime(kind==='break'?.045:.025,now+.01);
      gain.gain.exponentialRampToValueAtTime(.0001,now+variant[2]);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);osc.stop(now+variant[2]+.015);
      osc.onended = () => {osc.disconnect();gain.disconnect();};
    } catch {}
  }
  function effect(kind='impact',strength=1) {
    if (!settings.effects || reduce.matches || document.documentElement.classList.contains('pulso-reduce-motion') || document.hidden) return;
    clearEffect();
    const shatter = kind === 'break';
    overlay.classList.add('active','flash');
    caption.textContent = shatter?'CRISTAL ROTO':kind==='land'?'ATERRIZAJE':'IMPACTO';
    const amount = shatter ? 22 : 9;
    const fragment = document.createDocumentFragment();
    for (let i=0;i<amount;i++) {
      const shard = document.createElement('i');
      shard.className='pf-shard';
      const angle = Math.random()*Math.PI*2, dist = (65+Math.random()*210)*Math.min(1.4,Math.max(.45,strength));
      shard.style.setProperty('--x',Math.cos(angle)*dist+'px');
      shard.style.setProperty('--y',Math.sin(angle)*dist+'px');
      shard.style.setProperty('--r',(Math.random()*600-300)+'deg');
      shard.style.setProperty('--w',(3+Math.random()*8)+'px');
      shard.style.setProperty('--h',(9+Math.random()*21)+'px');
      shard.style.setProperty('--duration',(.5+Math.random()*.55)+'s');
      shard.style.setProperty('--delay',(Math.random()*.08)+'s');
      fragment.append(shard);
    }
    particles.append(fragment);
    sound(kind);
    timer=setTimeout(clearEffect,1350);
  }
  function getInfo() {
    try {
      const game = window.__game;
      if (!game || typeof game.info !== 'function') return null;
      const info = game.info();
      return info && typeof info === 'object' ? info : null;
    } catch { return null; }
  }
  function poll() {
    if (document.hidden) return;
    const info = getInfo();
    if (!info) return;
    const state = String(info.state || '');
    const integrity = Number(info.integrity);
    if (previousState === null) { previousState=state; if(Number.isFinite(integrity))previousIntegrity=integrity; return; }
    if (state === 'roll' && previousState !== 'roll') { lastShot=Date.now(); clearEffect(); }
    // WebGL owns the fracture. Keep its point of impact visible through the HUD.
    if (info.breaking || state==='aim' || integrity<=0) {
      if(overlay.classList.contains('active'))clearEffect();
    } else if (previousState === 'roll' && state === 'end') {
      if(Date.now()-lastShot>300) effect('land',.8);
    } else if (state==='roll' && Number.isFinite(integrity) && previousIntegrity-integrity>=10) effect('impact',(previousIntegrity-integrity)/25);
    previousState=state;
    if(Number.isFinite(integrity)) previousIntegrity=integrity;
  }
  // Low-frequency monitoring, independent of the game's render loop.
  const clock=setInterval(poll,120);
  window.addEventListener('pagehide',()=>{clearInterval(clock);clearEffect();},{once:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearEffect();});
  function addSettings() {
    const settingsPanel=document.getElementById('pulso-settings');
    if(!settingsPanel)return false;
    if(settingsPanel.querySelector('#pulso-cinema-controls'))return true;
    const wrap=document.createElement('div');
    wrap.id='pulso-cinema-controls';
    wrap.className='line';
    const fx=document.createElement('label'), toggle=document.createElement('input');
    toggle.type='checkbox';toggle.checked=settings.effects;
    fx.append(toggle,document.createTextNode(' Efectos cinematográficos'));
    toggle.onchange=()=>{settings.effects=toggle.checked;persist();if(!settings.effects)clearEffect();};
    const audio=document.createElement('label'), audioCheck=document.createElement('input');
    audioCheck.type='checkbox';audioCheck.checked=settings.sound;
    audio.append(audioCheck,document.createTextNode(' Audio de impactos extra'));
    audioCheck.onchange=()=>{settings.sound=audioCheck.checked;persist();};
    wrap.append(fx,audio);
    for(const [key,label] of [['hud',' HUD de precisión'],['haptics',' Vibración de impactos']]){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=settings[key];i.onchange=()=>{settings[key]=i.checked;persist();};l.append(i,document.createTextNode(label));wrap.append(l);}
    settingsPanel.append(wrap);return true;
  }
  if(!addSettings())window.addEventListener('pulso:ready',addSettings,{once:true});
  window.PulsoCinema=Object.freeze({play:effect,clearEffect,onFrame,onImpact,settings:()=>({...settings})});
})();
