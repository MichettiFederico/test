/* Pulso Fino — guardia de inicio instalada antes del motor. */
(() => {
  'use strict';
  if (window.__pulsoStartupGuard) return;
  window.__pulsoStartupGuard = true;
  const started = performance.now();
  const handlers = { ready: null, fail: null };
  let ready = false, failure = false;
  const get = id => document.getElementById(id);
  const hideLoading = () => get('loading')?.classList.add('hide');
  const showFallback = (message, details = '') => {
    if (ready || failure) return;
    failure = true;
    hideLoading();
    const panel = document.createElement('section');
    panel.id = 'pulso-startup-recovery';
    panel.setAttribute('role','alert');
    panel.setAttribute('aria-live','assertive');
    panel.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 50% 20%,#323b4e,#131722 75%);color:white;font-family:system-ui,sans-serif';
    const card = document.createElement('div');
    card.style.cssText = 'max-width:440px;width:100%;padding:25px;border:1px solid #ffffff44;border-radius:22px;background:#ffffff0d;box-shadow:0 24px 80px #0006;text-align:center';
    const title = document.createElement('h1');
    title.textContent = 'Pulso Fino';
    const explanation = document.createElement('p');
    explanation.textContent = message;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Volver a intentar';
    retry.style.cssText = 'padding:13px 22px;min-height:48px;border:0;border-radius:12px;background:#ffe3a0;color:#241d15;font:700 16px system-ui;cursor:pointer';
    retry.addEventListener('click', () => location.reload());
    const tip = document.createElement('p');
    tip.textContent = 'Usá Chrome o Edge actualizado. Si vuelve a ocurrir, probá el modo Rendimiento en Ajustes.';
    tip.style.cssText = 'opacity:.8;font-size:13px;line-height:1.5';
    card.append(title, explanation, retry, tip);
    if (details) {
      const small = document.createElement('small');
      small.textContent = String(details).slice(0,240);
      small.style.cssText = 'display:block;opacity:.55;overflow-wrap:anywhere';
      card.append(small);
    }
    panel.append(card);
    document.body.append(panel);
    retry.focus();
  };
  // El bootstrap del HTML asigna __bootOK y __bootFail después.
  // Los setters conservan nuestras envolturas y evitan perder el evento ready.
  const bootReady = (...args) => {
    if (ready) return;
    ready = true;
    clearTimeout(softTimeout);
    clearTimeout(hardTimeout);
    try { handlers.ready?.(...args); } finally {
      hideLoading();
      window.dispatchEvent(new CustomEvent('pulso:ready', {
        detail: { elapsedMs: Math.round(performance.now() - started) }
      }));
    }
  };
  const bootFail = (...args) => {
    try { handlers.fail?.(...args); } finally {
      showFallback('No pudimos iniciar el escenario. Podés reiniciar sin perder tu progreso.', args[0]);
    }
  };
  Object.defineProperty(window, '__bootOK', {
    configurable: true,
    get: () => bootReady,
    set: fn => { if (typeof fn === 'function' && fn !== bootReady) handlers.ready = fn; }
  });
  Object.defineProperty(window, '__bootFail', {
    configurable: true,
    get: () => bootFail,
    set: fn => { if (typeof fn === 'function' && fn !== bootFail) handlers.fail = fn; }
  });
  window.addEventListener('error', e => {
    if (!ready && !/ResizeObserver loop/i.test(String(e.message || ''))) showFallback('Se produjo un error durante la carga.', e.message);
  });
  window.addEventListener('unhandledrejection', e => {
    if (!ready) showFallback('Hubo un problema cargando los gráficos.', e.reason?.message || e.reason);
  });
  const softTimeout = setTimeout(() => {
    if (ready || failure || document.hidden) return;
    const msg = get('loadsub'), retry = get('loadretry');
    if (msg) msg.textContent = 'La carga está tardando más de lo normal. Podés reintentar.';
    if (retry) retry.style.display = 'inline-block';
  },8000);
  const hardTimeout = setTimeout(() => {
    if (!ready && !failure && !document.hidden) showFallback('La carga tardó demasiado. Probá abrir el juego nuevamente.');
  },22000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(softTimeout); clearTimeout(hardTimeout); }
  });
})();