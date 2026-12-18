/*
 * Pulso Fino — refuerzo de estabilidad, accesibilidad y rendimiento.
 * Este archivo se carga después del motor principal y no sustituye el juego.
 */
(() => {
  'use strict';
  const key = 'pulso_quality_mode';
  const quality = (() => { try { return localStorage.getItem(key) || 'auto'; } catch { return 'auto'; } })();
  let canvas, lost = false, resumeAudio = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const style = document.createElement('style');
  style.textContent = `
    #pulso-settings{position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:19;font:600 12px system-ui,sans-serif;color:#fff;background:rgba(20,19,24,.88);padding:8px 12px;border:1px solid #ffffff40;border-radius:14px;max-width:min(90vw,290px);box-shadow:0 8px 30px #0006}
    #pulso-settings select,#pulso-settings button{font:inherit;color:#fff;background:#292b39;border:1px solid #ffffff50;border-radius:8px;padding:5px 8px;cursor:pointer}
    #pulso-settings summary{cursor:pointer;list-style:none}
    #pulso-settings summary::before{content:'⚙ ';font-size:14px}
    #pulso-settings .line{display:flex;align-items:center;gap:8px;margin-top:9px;flex-wrap:wrap}
    #pulso-error{position:fixed;z-index:100;inset:auto 12px 15%;padding:18px;border-radius:16px;color:#fff;background:#312021;box-shadow:0 12px 60px #000a;font:14px system-ui,sans-serif;display:none}
    #pulso-error button{margin-top:12px;padding:10px 16px;border:0;border-radius:9px;background:#f5d38a;color:#20180e;font-weight:700}
    @media(max-width:600px){#pulso-settings{bottom:max(5px,env(safe-area-inset-bottom));right:5px;padding:6px 9px;font-size:11px}}
  `;
  document.head.appendChild(style);
  const controls = document.createElement('details');
  controls.id = 'pulso-settings';
  controls.innerHTML = '<summary aria-label="Abrir ajustes de rendimiento">Ajustes</summary><div class="line"><label for="pulso-quality">Calidad</label><select id="pulso-quality"><option value="auto">Automática</option><option value="high">Alta</option><option value="balanced">Equilibrada</option><option value="low">Rendimiento</option></select></div><div class="line"><label><input id="pulso-motion" type="checkbox"> Reducir animaciones</label></div><div class="line"><button type="button" id="pulso-restart">Reiniciar juego</button></div>';
  document.body.appendChild(controls);
  const select = document.getElementById('pulso-quality');
  select.value = ['auto','high','balanced','low'].includes(quality) ? quality : 'auto';
  select.addEventListener('change', () => { try { localStorage.setItem(key,select.value); } catch {} location.reload(); });
  document.getElementById('pulso-restart').addEventListener('click', () => location.reload());
  const motionBox = document.getElementById('pulso-motion');
  motionBox.checked = reducedMotion.matches;
  motionBox.addEventListener('change', () => {
    document.documentElement.classList.toggle('pulso-reduce-motion', motionBox.checked);
  });
  const motionCss = document.createElement('style');
  motionCss.textContent = '.pulso-reduce-motion *, .pulso-reduce-motion *::before, .pulso-reduce-motion *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}';
  document.head.appendChild(motionCss);
  document.documentElement.classList.toggle('pulso-reduce-motion',motionBox.checked);

  function error(message) {
    let box = document.getElementById('pulso-error');
    if (!box) {
      box = document.createElement('div');
      box.id = 'pulso-error'; box.setAttribute('role','alert');
      box.innerHTML = '<strong>Se interrumpió el juego</strong><div id="pulso-error-message"></div><button type="button">Volver a iniciar</button>';
      box.querySelector('button').onclick = () => location.reload();
      document.body.appendChild(box);
    }
    document.getElementById('pulso-error-message').textContent = message;
    box.style.display = 'block';
    const loading = document.getElementById('loading');
    if (loading) loading.classList.add('hide');
  }
  let hookedCanvas = null;
  function hookCanvas() {
    canvas = document.querySelector('#gl canvas');
    if(canvas && canvas === hookedCanvas) return true;
    if (!canvas) return false;
    hookedCanvas = canvas;
    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      lost = true;
      error('El dispositivo perdió la conexión gráfica. Probá reiniciar; si se repite, elegí Rendimiento en los ajustes.');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      location.reload();
    });
    return true;
  }
  if (!hookCanvas()) {
    let tries = 0;
    const poll = setInterval(() => { if (hookCanvas() || ++tries > 25) clearInterval(poll); }, 200);
  }
  // La música y los efectos continuos se suspenden al cambiar de pestaña.
  document.addEventListener('visibilitychange', () => {
    const ctx = window.__pulsoAudioContext;
    if (!ctx) return;
    if (document.hidden) {
      resumeAudio = ctx.state === 'running';
      if (resumeAudio) ctx.suspend().catch(() => {});
    } else if (resumeAudio) {
      resumeAudio = false;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    }
  });
  window.addEventListener('pagehide', () => {
    const ctx = window.__pulsoAudioContext;
    if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
  });
  const fullscreen = document.createElement('button');
  fullscreen.type = 'button';
  fullscreen.textContent = 'Pantalla completa';
  if (document.documentElement.requestFullscreen && document.fullscreenEnabled) {
    controls.querySelector('.line:last-child').append(fullscreen);
    fullscreen.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { fullscreen.textContent = 'Pantalla completa no disponible'; }
    };
    document.addEventListener('fullscreenchange', () => {
      fullscreen.textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
    });
  }
  // Avoid gameplay keyboard shortcuts while interacting with settings.
  controls.addEventListener('keydown', e => e.stopPropagation());
  // Detectar bloqueos antes de que una pantalla vacía parezca una carga eterna.
  // El guard de arranque es la única fuente de verdad: no volver a envolver
  // __bootOK aquí, porque produce una recursión entre los dos wrappers.
  let loaded = window.__pulsoGameReady === true || (!!window.__game && document.getElementById('loading')?.classList.contains('hide'));
  window.addEventListener('pulso:ready', () => { loaded = true; }, { once: true });
  setTimeout(() => {
    if (!loaded && !lost && !(window.__game && document.getElementById('loading')?.classList.contains('hide'))) {
      const loading = document.getElementById('loading');
      if (loading && !loading.classList.contains('hide')) {
        const msg = document.getElementById('loadsub');
        if (msg) msg.textContent = 'La carga está demorando. Probá reiniciar o usar el modo Rendimiento.';
        const retry = document.getElementById('loadretry');
        if (retry) retry.style.display = 'inline-block';
      }
    }
  }, 10000);
})();
