/* Pulso Fino — feedback cinematográfico sin modificar la física.
   Todos los efectos son opcionales y no alteran las colisiones ni el puntaje. */
(() => {
  'use strict';
  if (window.PulsoCinematic) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'pulso_cinematic_settings_v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
  const options = {
    fx: saved.fx !== false,
    sound: saved.sound !== false,
    haptics: saved.haptics !== false,
    cinematic: saved.cinematic !== false
  };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(options)); } catch {} };
  const style = document.createElement('style');
  style.textContent = `
    #pulso-cine-hud{position:fixed;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(390px,calc(100vw - 36px));z-index:8;pointer-events:none;color:#fff;text-align:center;font:600 12px/1.4 system-ui,sans-serif;letter-spacing:.11em;text-shadow:0 2px 18px #000c;opacity:0;transition:opacity .22s ease}
    #pulso-cine-hud.active{opacity:1}
    #pulso-cine-hud strong{display:block;font-size:10px;font-weight:700;letter-spacing:.3em;text-transform:uppercase;color:#fee5ae}
    #pulso-cine-hud .bar{height:2px;margin:9px auto 0;width:min(220px,100%);overflow:hidden;background:#ffffff37;border-radius:4px}
    #pulso-cine-hud .fill{width:100%;height:100%;transform-origin:left;background:linear-gradient(90deg,#8ce4dd,#fce6a6);transition:transform .12s linear}
    #pulso-cine-flash{position:fixed;inset:0;z-index:7;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,#fff7d157,transparent 68%);transition:opacity .24s ease}
    #pulso-cine-flash.show{opacity:1;transition:opacity .02s ease}
    #pulso-cine-label{position:fixed;top:39%;left:50%;transform:translate(-50%,-50%) scale(.96);z-index:9;pointer-events:none;opacity:0;text-align:center;font:800 clamp(20px,3.7vw,46px)/1.15 system-ui,sans-serif;letter-spacing:.06em;color:#fff5db;text-shadow:0 5px 35px #000c;transition:opacity .15s,transform .18s}
    #pulso-cine-label.visible{opacity:1;transform:translate(-50%,-50%) scale(1)}
    #pulso-cine-vignette{position:fixed;inset:0;z-index:6;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 55%,#150f178a 100%);transition:opacity .22s}
    #pulso-cine-controls{font:600 12px/1.8 system-ui,sans-serif;color:#fff;border-top:1px solid #ffffff2e;margin-top:9px;padding-top:6px}
    #pulso-cine-controls label{display:block;cursor:pointer}
    #pulso-cine-controls input{accent-color:#e9c57e}
    .pulso-reduce-motion #pulso-cine-flash,.pulso-reduce-motion #pulso-cine-vignette{display:none!important}
    @media(max-width:600px){#pulso-cine-hud{top:calc(44px + env(safe-area-inset-top));width:min(270px,calc(100vw - 32px))}#pulso-cine-label{top:33%}}
  `;
  document.head.append(style);
  const hud = document.createElement('div');
  hud.id = 'pulso-cine-hud';
  hud.setAttribute('aria-hidden','true');
  hud.innerHTML = '<strong>Precisión</strong><span id="pulso-cine-detail">Ajustá tu lanzamiento</span><div class="bar"><div class="fill"></div></div>';
  const flash = document.createElement('div'); flash.id = 'pulso-cine-flash';
  const label = document.createElement('div'); label.id = 'pulso-cine-label';
  label.setAttribute('aria-live','off');
  const vignette = document.createElement('div'); vignette.id = 'pulso-cine-vignette';
  document.body.append(hud,flash,label,vignette);
  const detail = hud.querySelector('#pulso-cine-detail'), fill = hud.querySelector('.fill');
  let labelTimer = 0, flashTimer = 0, impactAt = -Infinity, lastCue = -Infinity, shot = false;
  let context = null, lastFrame = 0, finishLock = false;
  const canAnimate = () => options.fx && !reducedMotion.matches && !document.documentElement.classList.contains('pulso-reduce-motion');
  function pulse(message,duration=750) {
    if (!canAnimate()) return;
    label.textContent = message;
    label.classList.add('visible');
    clearTimeout(labelTimer);
    labelTimer = setTimeout(() => label.classList.remove('visible'),duration);
  }
  function light(strength) {
    if (!canAnimate()) return;
    flash.style.opacity = String(Math.min(.55,Math.max(.08,strength*.4)));
    flash.classList.add('show');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {flash.classList.remove('show');flash.style.opacity='';},64);
  }
  function vibrate(pattern) {
    if (!options.haptics || reducedMotion.matches || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch {}
  }
  function sound(strength,metal=false) {
    if (!options.sound || document.hidden) return;
    // Usa el contexto del juego para no crear bucles de sonido ni autoplay adicional.
    const c = window.__pulsoAudioContext;
    if (!c || c.state !== 'running') return;
    const t = c.currentTime, duration = .045 + Math.min(strength,.95)*.09;
    const osc = c.createOscillator(), gain = c.createGain(), filter = c.createBiquadFilter();
    osc.type = metal ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime((metal ? 1300 : 420) + strength*360,t);
    osc.frequency.exponentialRampToValueAtTime((metal ? 530 : 140) + strength*90,t+duration);
    filter.type='lowpass'; filter.frequency.value=metal?2700:950;
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.015 + strength*.022,t+.007);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(filter);filter.connect(gain);gain.connect(c.destination);
    osc.start(t);osc.stop(t+duration+.01);
    osc.onended=()=>{try{osc.disconnect();filter.disconnect();gain.disconnect();}catch{}};
  }
  function onLaunch({power,angle}) {
    shot = true; finishLock=false; lastCue=-Infinity; impactAt=-Infinity;
    if (canAnimate()) pulse(power >= .85 ? 'LANZAMIENTO POTENTE' : 'LANZAMIENTO',560);
    vibrate(12);
    if (options.sound) sound(Math.max(.08,power)*.3);
    detail.textContent = Math.round(power*100)+'% · '+(angle*180/Math.PI).toFixed(1)+'°';
  }
  function onImpact({strength=0,speed=0,material=''}) {
    const now=performance.now();
    if (now-impactAt<95) return; // anti-spam de audio y vibración
    impactAt=now;
    if (!Number.isFinite(strength)) return;
    if (strength>.3) {
      light(strength);
      vibrate(strength>.85?[16,35,18]:strength>.55?14:6);
      sound(Math.min(strength,1.3),/metal|can|alum/i.test(material));
    }
    if (strength>.84 && now-lastCue>950) {lastCue=now;pulse(strength>=1?'IMPACTO CRÍTICO':'¡POR MUY POCO!',610);}
  }
  function onFinish({kind,integrity}) {
    if (finishLock) return;
    finishLock=true;shot=false;
    if (kind==='win') {pulse(integrity>=90?'ATERRIZAJE PERFECTO':'LO CONSEGUISTE',1050);vibrate([16,35,16]);}
    else if (kind==='broke') {pulse('CRISTAL ROTO',820);vibrate([24,65,24]);}
    else pulse('INTENTÁ DE NUEVO',650);
  }
  function onReset() {
    shot=false;finishLock=false;impactAt=-Infinity;
    hud.classList.remove('active');vignette.style.opacity='0';
    label.classList.remove('visible');flash.classList.remove('show');
    clearTimeout(labelTimer);clearTimeout(flashTimer);
  }
  function onFrame({state,integrity,power,angle,step,totalSteps,speed}) {
    if (!Number.isFinite(power)) return;
    const now=performance.now();
    if (now-lastFrame<60) return;
    lastFrame=now;
    const active=state==='aim'||state==='roll';
    hud.classList.toggle('active',active && options.cinematic);
    if (state==='aim') {
      hud.querySelector('strong').textContent='Precisión de lanzamiento';
      detail.textContent=Math.round(power*100)+'% potencia · '+(angle*180/Math.PI).toFixed(1)+'° dirección';
      fill.style.transform='scaleX('+Math.min(1,Math.max(0,power))+')';
    } else if (state==='roll') {
      hud.querySelector('strong').textContent='En movimiento';
      detail.textContent=(step||0)+' / '+(totalSteps||12)+' escalones · '+Math.max(0,integrity||0)+'% integridad';
      fill.style.transform='scaleX('+Math.max(0,Math.min(1,integrity/100))+')';
    }
    if (canAnimate() && options.cinematic && state==='roll') vignette.style.opacity=String(Math.max(0,Math.min(.55,(55-integrity)/100)));
    else vignette.style.opacity='0';
  }
  function addSettings() {
    const parent=document.getElementById('pulso-settings');
    if (!parent || document.getElementById('pulso-cine-controls')) return !!parent;
    const box=document.createElement('div');box.id='pulso-cine-controls';
    const title=document.createElement('strong');title.textContent='Experiencia cinematográfica';box.append(title);
    for (const [name,text] of [['cinematic','HUD minimalista'],['fx','Efectos visuales'],['sound','Detalles sonoros'],['haptics','Vibración']]) {
      const line=document.createElement('label'), input=document.createElement('input');
      input.type='checkbox';input.checked=options[name];input.addEventListener('change',()=>{options[name]=input.checked;persist();});
      line.append(input,document.createTextNode(' '+text));box.append(line);
    }
    parent.append(box);return true;
  }
  if (!addSettings()) {let tries=0;const timer=setInterval(()=>{if(addSettings()||++tries>30)clearInterval(timer);},200);}
  window.PulsoCinematic=Object.freeze({onLaunch,onImpact,onFinish,onReset,onFrame});
})();
