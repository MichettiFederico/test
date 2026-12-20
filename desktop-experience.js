/* Pulso Fino — PC-first launch experience (progressive, no engine modifications).
 * All listeners and UI are non-blocking; gameplay remains authoritative.
 */
(() => {
  'use strict';
  if (window.PulsoDesktop) return;
  const KEY='pulso_desktop_preferences_v1';
  const read=()=>{try{const value=JSON.parse(localStorage.getItem(KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}};
  const prefs={showGuide:read().showGuide!==false,showShortcuts:read().showShortcuts!==false};
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}};
  const css=document.createElement('style');
  css.textContent=`
    #pf-desktop-coach{position:fixed;z-index:17;left:20px;bottom:20px;max-width:320px;width:calc(100vw - 40px);box-sizing:border-box;padding:18px;border:1px solid #f9e6bb55;border-radius:18px;background:linear-gradient(160deg,#202939f2,#111520f5);color:#f8f3eb;font:14px/1.55 system-ui,sans-serif;box-shadow:0 14px 55px #0008}
    @media(max-width:900px),(pointer:coarse){
      body.opening-stage #pulso-first-play,body.opening-stage #pf-precision-hud{display:none}
      body.opening-stage:has(#meter:not(.hide)) #hint{display:none}
    }
    body.opening-stage #meter #aval{display:block;white-space:nowrap;background:#10191ac9;border-radius:8px;padding:3px 5px}
    @media(max-width:600px){
      body.opening-stage:not(.previewing) #chips{display:flex!important;max-width:calc(100vw - 64px);top:calc(108px + env(safe-area-inset-top))}
      body.opening-stage #chips span{background:#102523e6;color:#fff}
    }
    body.opening-stage #hint{top:auto;bottom:12px;max-width:calc(100vw - 28px);width:max-content;white-space:nowrap;font-size:13px;padding:8px 13px;background:#28150edb;border:1px solid #f4d6ad55}
    body.opening-stage #hint br,body.opening-stage #hint .small,body.opening-stage:has(#pf-desktop-coach) #hint{display:none}
    @media(max-width:740px){body.opening-stage #hint{bottom:calc(58px + env(safe-area-inset-bottom));font-size:12px}}
    body.lake-house #pf-desktop-coach{background:linear-gradient(150deg,#432719ee,#23140cf5);border-color:#efbb784d}
    @media(max-width:900px),(max-height:540px){body.lake-house #pf-desktop-coach{display:none}body.lake-house:has(#pf-desktop-coach) #hint:not(.hide){display:block}}
    #pf-desktop-coach h2{margin:0 0 8px;font-size:18px;color:#ffe0a0}
    #pf-desktop-coach p{margin:0 0 12px}
    #pf-desktop-coach button{font:700 13px system-ui;cursor:pointer;padding:9px 12px;border-radius:9px;border:1px solid #ffffff44;background:#eed49a;color:#252014}
    #pf-desktop-coach .pf-muted{background:transparent;color:#e1d9cc;margin-left:8px}
    #pf-desktop-coach kbd{display:inline-block;background:#ffffff19;border:1px solid #ffffff32;border-radius:5px;padding:0 5px;font:600 12px ui-monospace,monospace}
    #pf-desktop-shortcuts{position:fixed;top:16px;right:16px;z-index:6;padding:7px 12px;border:1px solid #ffffff29;background:#0c1219a8;border-radius:999px;color:#ece4d5;font:600 11px system-ui,sans-serif;pointer-events:none}
    #pf-desktop-notice{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:22;max-width:calc(100vw - 32px);padding:10px 17px;border-radius:11px;background:#161f2bef;border:1px solid #fff5;color:#fff;font:600 13px system-ui;pointer-events:none}
    @media (max-width:900px),(pointer:coarse){#pf-desktop-shortcuts{display:none}#pf-desktop-coach{bottom:68px;max-width:290px}}
    @media(prefers-reduced-motion:reduce){#pf-desktop-coach *,#pf-desktop-shortcuts{animation:none!important;transition:none!important}}
  `;
  document.head.append(css);
  const desktop=matchMedia('(min-width:901px) and (pointer:fine)');
  const shortcut=document.createElement('aside');
  shortcut.id='pf-desktop-shortcuts';
  shortcut.setAttribute('aria-label','Atajos de teclado');
  shortcut.textContent='← → apuntar · ↑ ↓ potencia · Espacio lanzar · R reintentar · C cámara · F pantalla completa';
  // Keyboard shortcuts remain active; the overlay is intentionally hidden.
  const hasPlayed=()=>{try{return Number(window.PulsoInsights?.get()?.shots||0)>0}catch{return false}};
  function dismissCoach(permanent=false){
    document.getElementById('pf-desktop-coach')?.remove();
    if(permanent){prefs.showGuide=false;save();}
  }
  function coach(){
    if(!desktop.matches||!prefs.showGuide||hasPlayed()||document.getElementById('pf-desktop-coach'))return;
    document.getElementById('pulso-first-play')?.remove();
    const panel=document.createElement('section');panel.id='pf-desktop-coach';panel.setAttribute('aria-label','Guía para comenzar');
    panel.innerHTML='<h2>Tu primera bajada</h2><p>La botella es la protagonista. Ajustá la fuerza y el ángulo para llegar intacto al final de la escalera.</p><p><kbd>←</kbd> <kbd>→</kbd> ángulo &nbsp; <kbd>↑</kbd> <kbd>↓</kbd> potencia<br><kbd>Espacio</kbd> lanzar &nbsp; <kbd>R</kbd> repetir</p>';
    const start=document.createElement('button');start.textContent='¡A jugar!';start.onclick=()=>dismissCoach();
    const never=document.createElement('button');never.textContent='No volver a mostrar';never.className='pf-muted';never.onclick=()=>dismissCoach(true);
    panel.append(start,never);
    panel.addEventListener('keydown',e=>e.stopPropagation());
    document.body.append(panel);
  }
  let ready=false;
  function initialize(){if(ready)return;ready=true;window.setTimeout(coach,700);}
  window.addEventListener('pulso:ready',initialize,{once:true});
  if(window.__pulsoGameReady||document.getElementById('loading')?.classList.contains('hide'))initialize();
  window.addEventListener('pulso:progress',e=>{if(e.detail?.kind==='shot')dismissCoach()});
  function notice(message){
    document.getElementById('pf-desktop-notice')?.remove();
    const el=document.createElement('div');el.id='pf-desktop-notice';el.setAttribute('role','status');el.textContent=message;document.body.append(el);
    setTimeout(()=>el.remove(),2500);
  }
  // Don't hijack keystrokes while players are typing or any menu is visible.
  document.addEventListener('keydown',async e=>{
    if(e.key.toLowerCase()!=='f'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!desktop.matches)return;
    const target=e.target;
    if(target?.closest?.('input,textarea,select,button,[contenteditable="true"],details[open]'))return;
    if(document.querySelector('#pulso-startup-recovery,#pulso-error'))return;
    if(document.querySelector('#loading:not(.hide)'))return;
    if(!document.fullscreenEnabled){notice('Pantalla completa no disponible en este navegador.');return;}
    e.preventDefault();e.stopPropagation();
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
    catch{notice('No se pudo activar pantalla completa.');}
  },true);
  function attachSettings(){
    const target=document.getElementById('pulso-settings');if(!target)return false;
    if(target.querySelector('#pf-desktop-options'))return true;
    const options=document.createElement('div');options.id='pf-desktop-options';options.className='line';
    const label=document.createElement('label');const box=document.createElement('input');box.type='checkbox';box.checked=prefs.showShortcuts;
    label.append(box,document.createTextNode(' Mostrar atajos de PC'));options.append(label);
    box.addEventListener('change',()=>{prefs.showShortcuts=box.checked;save();shortcut.remove();});
    const guide=document.createElement('button');guide.type='button';guide.textContent='Ver tutorial PC';
    guide.onclick=()=>{prefs.showGuide=true;save();coach();target.open=false;};
    options.append(guide);target.append(options);return true;
  }
  if(!attachSettings()){
    window.addEventListener('pulso:ready',attachSettings,{once:true});
    // Guard against a late settings mount without polling forever.
    const observer=new MutationObserver(()=>{if(attachSettings())observer.disconnect();});
    observer.observe(document.body,{childList:true,subtree:true});
    window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
  }
  window.PulsoDesktop=Object.freeze({getSettings:()=>({...prefs}),showGuide:()=>{prefs.showGuide=true;save();coach();}});
})();
