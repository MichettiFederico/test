/* Pulso Fino — guardia de arranque para PC, instalada antes del motor 3D.
   El inicio se confirma únicamente cuando el motor renderiza su primer cuadro. */
(() => {
  'use strict';
  if (window.__pulsoStartupGuard) return;
  window.__pulsoStartupGuard = true;
  const started = performance.now();
  let ready = false, failed = false;
  const loading = () => document.getElementById('loading');
  function recovery(message, details='') {
    if (ready || failed) return;
    failed = true;
    clearTimeout(timer); clearTimeout(hard);
    loading()?.classList.add('hide');
    document.getElementById('pulso-startup-recovery')?.remove();
    const screen = document.createElement('section');
    screen.id = 'pulso-startup-recovery';
    screen.setAttribute('role','alert');
    screen.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 50% 20%,#30384b,#12151c 80%);font:16px system-ui;color:white';
    const card = document.createElement('div');
    card.style.cssText='max-width:470px;width:100%;padding:28px;border:1px solid #ffffff44;border-radius:20px;background:#ffffff0b;text-align:center;box-shadow:0 24px 70px #0007';
    const title = document.createElement('h1');title.textContent='Pulso Fino';
    const msg = document.createElement('p');msg.textContent=message;msg.style.margin='16px 0';
    const retry = document.createElement('button');retry.textContent='Reiniciar juego';
    retry.style.cssText='padding:12px 20px;border:0;border-radius:10px;background:#ffce78;color:#25170b;font:800 15px system-ui;cursor:pointer';
    retry.onclick=()=>location.reload();
    const tip = document.createElement('p');tip.textContent='Usá Chrome o Edge actualizado y activá la aceleración por hardware. Si el problema persiste, elegí Calidad: Rendimiento.';
    tip.style.cssText='font-size:13px;line-height:1.5;opacity:.8;margin:18px 0 0';
    card.append(title,msg,retry,tip);
    if (details) {const line=document.createElement('small');line.textContent=String(details).slice(0,240);line.style.cssText='display:block;opacity:.6;overflow-wrap:anywhere;margin-top:12px';card.append(line);}
    screen.append(card);document.body.append(screen);retry.focus();
  }
  // El index original instala sus propios callbacks más adelante. Encadenamos
  // sus funciones cada vez que cambian, en lugar de depender del orden de scripts.
  let underlyingOk, underlyingFail;
  const ok = (...args) => {
    if (ready || failed) return;
    ready = true; clearTimeout(timer); clearTimeout(hard);
    try { underlyingOk?.(...args); } finally {
      loading()?.classList.add('hide');
      window.dispatchEvent(new CustomEvent('pulso:ready',{detail:{elapsedMs:Math.round(performance.now()-started)}}));
    }
  };
  const fail = (...args) => {
    if (ready || failed) return;
    try { underlyingFail?.(...args); } finally {
      recovery('No se pudo iniciar el juego. Tu progreso local no se borró.', args.filter(Boolean).join(' · '));
    }
  };
  Object.defineProperty(window,'__bootOK',{configurable:true,get:()=>ok,set:fn=>{if (fn !== ok) underlyingOk=fn;}});
  Object.defineProperty(window,'__bootFail',{configurable:true,get:()=>fail,set:fn=>{if (fn !== fail) underlyingFail=fn;}});
  window.addEventListener('error',e=>{if(!ready && !failed && !/ResizeObserver loop/i.test(String(e.message||'')))fail('Error de JavaScript',e.message||'');},true);
  window.addEventListener('unhandledrejection',e=>{if(!ready && !failed)fail('Error de inicialización',e.reason?.message||String(e.reason||''));});
  let timer = setTimeout(()=>{
    if (ready || failed || document.hidden) return;
    const msg = document.getElementById('loadsub');
    if(msg)msg.textContent='La carga está tardando más de lo esperado.';
    const retry=document.getElementById('loadretry');if(retry)retry.style.display='inline-block';
  },9000);
  // No forzamos una falsa falla por tiempo si la pestaña quedó en segundo plano.
  const hard=setTimeout(()=>{if(!ready && !failed && !document.hidden)fail('Tiempo de carga agotado');},25000);
  window.addEventListener('pulso:ready',()=>clearTimeout(hard),{once:true});
})();
