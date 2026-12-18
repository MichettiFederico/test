/* Pulso Fino — startup recovery. Never erase saved progress. */
(() => {
  'use strict';
  if (window.__pulsoStartupGuard) return;
  window.__pulsoStartupGuard = true;
  const began = performance.now();
  // The main inline engine can finish its first frame before this helper loads.
  // Its loading element is hidden only after a successful first render.
  const alreadyRendered = () => !!window.__game && document.getElementById('loading')?.classList.contains('hide');
  const clock = { warning: null, failure: null };
  let ready = false;
  let failed = false;
  const clearClocks = () => {
    clearTimeout(clock.warning);
    clearTimeout(clock.failure);
  };
  const hideLoading = () => document.getElementById('loading')?.classList.add('hide');
  function indicate(message) {
    const sub = document.getElementById('loadsub');
    if (sub) sub.textContent = message;
    const retry = document.getElementById('loadretry');
    if (retry) retry.style.display = 'inline-block';
  }
  function fallback(message, details = '') {
    if (ready || failed || !document.body) return;
    failed = true;
    clearClocks();
    hideLoading();
    const panel = document.createElement('section');
    panel.id = 'pulso-startup-recovery';
    panel.setAttribute('role', 'alert');
    panel.setAttribute('aria-live', 'assertive');
    Object.assign(panel.style, {position:'fixed',inset:'0',zIndex:'9999',display:'grid',placeItems:'center',padding:'24px',color:'#fff',background:'radial-gradient(circle at 50% 20%,#323b4e,#131722 75%)',fontFamily:'system-ui,-apple-system,sans-serif'});
    const card = document.createElement('div');
    Object.assign(card.style,{maxWidth:'440px',width:'100%',padding:'25px',border:'1px solid #ffffff44',borderRadius:'22px',background:'#ffffff0d',boxShadow:'0 24px 80px #0006',textAlign:'center'});
    const title = document.createElement('h1');
    title.textContent = 'Pulso Fino';
    const description = document.createElement('p');
    description.textContent = message;
    description.style.lineHeight = '1.5';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Volver a intentar';
    Object.assign(retry.style,{margin:'14px 0 8px',padding:'13px 22px',minHeight:'48px',border:0,borderRadius:'12px',background:'#ffe3a0',color:'#241d15',font:'700 16px system-ui',cursor:'pointer'});
    retry.addEventListener('click', () => location.reload());
    const tip = document.createElement('p');
    tip.textContent = 'Tu progreso guardado se conserva. Si el error se repite, probá el modo Rendimiento.';
    tip.style.cssText = 'opacity:.8;font-size:13px;line-height:1.5';
    card.append(title,description,retry,tip);
    if (details) {
      const small = document.createElement('small');
      small.textContent = String(details).slice(0,180);
      small.style.cssText = 'display:block;opacity:.55;overflow-wrap:anywhere';
      card.append(small);
    }
    panel.append(card);
    document.body.append(panel);
    retry.focus();
  }
  function bootReady() {
    if (ready) return;
    ready = true;
    window.__pulsoGameReady = true;
    clearClocks();
    hideLoading();
    document.getElementById('pulso-startup-recovery')?.remove();
    window.dispatchEvent(new CustomEvent('pulso:ready',{detail:{elapsedMs:Math.round(performance.now()-began)}}));
  }
  function bootFailed(reason) {
    fallback('No pudimos iniciar el escenario. Podés reintentar sin perder tu progreso.', reason);
  }
  const handlers = {ready:window.__bootOK,fail:window.__bootFail};
  const wrappedReady = (...args) => {try {handlers.ready?.(...args);} finally {window.__pulsoGameReady=true;bootReady();}};
  const wrappedFail = (...args) => {try {handlers.fail?.(...args);} finally {bootFailed(args[0]);}};
  Object.defineProperty(window,'__bootOK',{configurable:true,get:()=>wrappedReady,set:fn=>{if(typeof fn==='function'&&fn!==wrappedReady)handlers.ready=fn;}});
  Object.defineProperty(window,'__bootFail',{configurable:true,get:()=>wrappedFail,set:fn=>{if(typeof fn==='function'&&fn!==wrappedFail)handlers.fail=fn;}});
  // A prior version of the game may finish before this helper runs.
  if (window.__pulsoGameReady === true || alreadyRendered()) bootReady();
  window.addEventListener('error', event => {
    if (ready || failed || /ResizeObserver loop/i.test(String(event.message || ''))) return;
    // Asset failures aren't necessarily fatal; give the game time to recover.
    indicate('Se detectó un problema de carga. Podés volver a intentar.');
  });
  window.addEventListener('unhandledrejection', () => {
    if (!ready && !failed) indicate('Hay recursos que todavía no se pudieron cargar.');
  });
  function schedule() {
    clearClocks();
    if (ready || failed || document.hidden) return;
    if (alreadyRendered()) { bootReady(); return; }
    clock.warning = setTimeout(() => {
      if (alreadyRendered()) { bootReady(); return; }
      if (!ready && !failed && !document.hidden) indicate('La carga está tardando más de lo habitual. Podés reintentar.');
    }, 8000);
    clock.failure = setTimeout(() => {
      if (alreadyRendered()) { bootReady(); return; }
      if (!ready && !failed && !document.hidden) fallback('La carga tardó demasiado. Intentá iniciar nuevamente.');
    }, 25000);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearClocks();
    else schedule();
  });
  window.addEventListener('pulso:ready', bootReady, {once:true});
  window.addEventListener('pagehide', clearClocks);
  schedule();
})();
