/* Pulso Fino — optimización de la experiencia de escritorio.
   Complementa los controles existentes sin alterar las físicas ni el progreso. */
(() => {
  'use strict';
  if (window.__pulsoDesktop) return;
  window.__pulsoDesktop = true;
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);
  const css = document.createElement('style');
  css.textContent = `
    #pulso-desktop-help{position:fixed;left:16px;bottom:16px;z-index:18;padding:12px 14px;
      background:rgba(18,20,29,.9);color:#f8efe0;border:1px solid #ffffff33;border-radius:14px;
      box-shadow:0 12px 36px #0007;font:600 12px/1.65 system-ui,sans-serif;max-width:360px;backdrop-filter:blur(12px)}
    #pulso-desktop-help h3{font:800 14px system-ui;margin:0 0 4px;color:#ffcf83}
    #pulso-desktop-help kbd{font:700 11px system-ui;background:#ffffff18;border:1px solid #ffffff33;
      border-radius:5px;padding:2px 5px;white-space:nowrap}
    #pulso-desktop-help button{margin:8px 0 0;padding:6px 10px;font:700 12px system-ui;cursor:pointer}
    #pulso-desktop-open{position:fixed;left:16px;bottom:16px;z-index:18;background:#25232c;color:#fff;
      padding:9px 13px;border:1px solid #ffffff44;border-radius:11px;cursor:pointer;font:700 12px system-ui}
    #pulso-desktop-only{position:fixed;inset:0;z-index:10000;display:none;place-items:center;
      padding:24px;background:radial-gradient(circle at 50% 20%,#383d4d,#11131a 75%);color:#fff;
      font:16px/1.55 system-ui;text-align:center}
    #pulso-desktop-only article{max-width:440px}
    #pulso-desktop-only h1{font:800 28px system-ui;color:#ffd28d;margin-bottom:14px}
    #pulso-desktop-only p{margin:0 0 12px}
    #pulso-desktop-help[hidden],#pulso-desktop-open[hidden]{display:none!important}
  `;
  document.head.appendChild(css);
  if (mobile) {
    const block = document.createElement('div');
    block.id = 'pulso-desktop-only';
    block.style.display = 'grid';
    block.innerHTML = '<article><h1>Pulso Fino · Edición PC</h1><p>Esta versión está diseñada exclusivamente para computadoras con teclado y mouse.</p><p>Abrila desde Chrome, Edge o Firefox en una PC.</p></article>';
    document.body.appendChild(block);
    return;
  }
  const help = document.createElement('aside');
  help.id = 'pulso-desktop-help';
  help.setAttribute('aria-label','Ayuda de controles de PC');
  help.innerHTML = '<h3>Controles de PC</h3><div><kbd>Arrastrar mouse</kbd> Apuntar y lanzar</div><div><kbd>↑</kbd> <kbd>↓</kbd> Potencia · <kbd>←</kbd> <kbd>→</kbd> Ángulo</div><div><kbd>Espacio</kbd> Lanzar · <kbd>R</kbd> Reintentar · <kbd>C</kbd> Cámara</div><div><kbd>Shift</kbd> Precisión · <kbd>F1</kbd> Mostrar ayuda</div><button type="button">Ocultar ayuda</button>';
  const open = document.createElement('button');
  open.id = 'pulso-desktop-open';
  open.type = 'button';
  open.textContent = '⌨ Controles · F1';
  const key = 'pulso_desktop_help_hidden';
  let hidden = false;
  try { hidden = localStorage.getItem(key) === '1'; } catch {}
  const setHidden = value => {
    hidden = value; help.hidden = value; open.hidden = !value;
    try { localStorage.setItem(key,value ? '1' : '0'); } catch {}
  };
  help.querySelector('button').addEventListener('click',()=>setHidden(true));
  open.addEventListener('click',()=>setHidden(false));
  setHidden(hidden);
  document.body.append(help,open);
  const isEditing = target => !!target?.closest?.('input,textarea,select,[contenteditable="true"]');
  window.addEventListener('keydown',e => {
    if (e.key === 'F1') { e.preventDefault(); setHidden(!hidden); return; }
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key) && !isEditing(e.target)) {
      e.preventDefault();
    }
  }, {capture:true});
  // El modo pantalla completa se habilita solo desde un gesto del usuario.
  const fullscreen = document.createElement('button');
  fullscreen.type = 'button';
  fullscreen.textContent = 'Pantalla completa';
  fullscreen.title = 'Entrar o salir de pantalla completa';
  fullscreen.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
    else document.documentElement.requestFullscreen?.().catch(()=>{});
  });
  const settings = document.getElementById('pulso-settings');
  if (settings) {
    const line = document.createElement('div');
    line.className = 'line';
    line.appendChild(fullscreen);
    settings.appendChild(line);
  }
  window.addEventListener('pulso:ready',()=>document.body.classList.add('pulso-running'),{once:true});
})();
