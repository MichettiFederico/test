/* Pulso Fino — inicio fiable y recuperación progresiva, sin telemetría remota. */
(() => {
  'use strict';
  if (window.__pulsoStartupGuard) return;
  window.__pulsoStartupGuard = true;
  const started = performance.now();
  let ready = false;
  let failure = false;
  const loading = () => document.getElementById('loading');
  const hideLoading = () => {
    const node = loading();
    if (node) node.classList.add('hide');
  };
  const showFallback = (message, details = '') => {
    if (ready || failure) return;
    failure = true;
    hideLoading();
    const panel = document.createElement('section');
    panel.id = 'pulso-startup-recovery';
    panel.setAttribute('role', 'alert');
    panel.setAttribute('aria-live','assertive');
    Object.assign(panel.style, {
      position:'fixed',inset:'0',zIndex:'9999',display:'grid',placeItems:'center',
      padding:'max(20px, env(safe-area-inset-top)) 20px max(20px, env(safe-area-inset-bottom))',
      color:'#fff',background:'radial-gradient(circle at 50% 20%,#323b4e,#131722 75%)',
      fontFamily:'system-ui,-apple-system,sans-serif'
    });
    const card = document.createElement('div');
    Object.assign(card.style,{maxWidth:'440px',width:'100%',padding:'25px',border:'1px solid #ffffff44',borderRadius:'22px',background:'#ffffff0d',boxShadow:'0 24px 80px #0006',textAlign:'center'});
    const heading = document.createElement('h1'); heading.textContent = 'Pulso Fino';
    heading.style.margin = '0 0 12px';
    const explanation = document.createElement('p');
    explanation.textContent = message;
    explanation.style.lineHeight = '1.5';
    const retry = document.createElement('button');
    retry.type = 'button';retry.textContent = 'Volver a intentar';
    Object.assign(retry.style,{margin:'14px 0 8px',padding:'13px 22px',minHeight:'48px',border:0,borderRadius:'12px',background:'#ffe3a0',color:'#241d15',font:'700 16px system-ui',cursor:'pointer'});
    retry.addEventListener('click', () => location.reload());
    const tip = document.createElement('p');
    tip.style.cssText = 'opacity:.8;font-size:13px;line-height:1.5';
    tip.textContent = 'Si vuelve a ocurrir, abrí el juego en Chrome o Safari actualizado y probá el modo Rendimiento.';
    card.append(heading, explanation, retry, tip);
    if (details) { const small = document.createElement('small');small.textContent=String(details).slice(0,240);small.style.cssText='display:block;opacity:.55;overflow-wrap:anywhere';card.append(small); }
    panel.append(card);document.body.append(panel);retry.focus();
  };
  const oldReady = window.__bootOK;
  window.__bootOK = (...args) => {
    ready = true;
    try { oldReady?.(...args); } finally {
      hideLoading();
      window.dispatchEvent(new CustomEvent('pulso:ready',{detail:{elapsedMs:Math.round(performance.now()-started)}}));
    }
  };
  const oldFail = window.__bootFail;
  window.__bootFail = (...args) => {
    try { oldFail?.(...args); } finally { showFallback('No pudimos iniciar el escenario. Podés reiniciar sin perder tu progreso.', args[0]); }
  };
  window.addEventListener('error', event => {
    if (ready) return;
    const msg = String(event.message || '');
    if (/ResizeObserver loop/i.test(msg)) return;
    showFallback('Se produjo un error durante la carga.',msg);
  });
  window.addEventListener('unhandledrejection',event => {
    if (!ready) showFallback('Hubo un problema cargando los gráficos.',event.reason?.message || event.reason);
  });
  let timeout = setTimeout(() => {
    if (ready || failure || document.hidden) return;
    const sub = document.getElementById('loadsub');
    if (sub) sub.textContent = 'Esto está tardando más de lo normal. Podés reintentar.';
    const retry = document.getElementById('loadretry');
    if (retry) retry.style.display = 'inline-block';
  },8000);
  let hardTimeout = setTimeout(() => {
    if (!ready && !failure && !document.hidden) showFallback('La carga tardó demasiado. Intentá abrir el juego nuevamente.');
  },22000);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) {clearTimeout(timeout);clearTimeout(hardTimeout);}
  });
})();
