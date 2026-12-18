/* Pulso Fino — desktop session tools.
 * Optional interface only: never changes physics or reward probabilities.
 * All data is local, no analytics endpoint or personal identifiers.
 */
(() => {
  'use strict';
  if (window.PulsoSession) return;
  const KEY = 'pulso_session_v1';
  const storage = {
    get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } },
    set(value) { try { localStorage.setItem(KEY, JSON.stringify(value)); } catch {} }
  };
  const cached = storage.get();
  let personalBest = Number.isSafeInteger(cached.best) && cached.best >= 0 ? cached.best : 0;
  const session = {shots: 0, wins: 0, fails: 0, started: Date.now(), streak: 0, best: 0};
  let popupTimer = null, root = null, summary = null, toast = null;
  const format = n => new Intl.NumberFormat('es-AR').format(n);
  const isDesktop = () => matchMedia('(min-width:901px) and (pointer:fine)').matches;
  function build() {
    if (root || !document.body) return;
    const style = document.createElement('style');
    style.textContent = `
      #pf-session{position:fixed;left:16px;top:76px;z-index:6;width:196px;box-sizing:border-box;border:1px solid #f5d8a248;border-radius:15px;padding:11px 13px;color:#fff6e6;background:#111a26cf;box-shadow:0 8px 28px #0006;backdrop-filter:blur(10px);font:600 12px/1.45 system-ui,sans-serif;pointer-events:none}
      #pf-session strong{display:block;color:#ffe0a0;font-size:12px;letter-spacing:.04em;margin-bottom:4px}
      #pf-session .pf-stat-row{display:flex;justify-content:space-between;gap:10px;padding:2px 0}
      #pf-session .pf-stat-row b{font-variant-numeric:tabular-nums;color:white}
      #pf-session-message{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:10;max-width:calc(100vw - 30px);border:1px solid #ffe2ae66;border-radius:13px;background:#141a24ee;color:#ffe3b5;padding:10px 17px;text-align:center;box-shadow:0 8px 30px #0006;font:700 14px system-ui;pointer-events:none}
      @media(max-width:900px),(pointer:coarse){#pf-session{display:none}}
      @media(prefers-reduced-motion:reduce){#pf-session-message{transition:none!important}}
    `;
    document.head.append(style);
    root = document.createElement('aside');
    root.id = 'pf-session';
    root.setAttribute('aria-label', 'Estadísticas de esta sesión');
    root.innerHTML = '<strong>ESTA SESIÓN</strong><div class="pf-stat-row"><span>Tiros</span><b data-stat="shots">0</b></div><div class="pf-stat-row"><span>Victorias</span><b data-stat="wins">0</b></div><div class="pf-stat-row"><span>Precisión</span><b data-stat="accuracy">—</b></div><div class="pf-stat-row"><span>Mejor racha</span><b data-stat="streak">0</b></div>';
    summary = Object.fromEntries(Array.from(root.querySelectorAll('[data-stat]')).map(el => [el.dataset.stat,el]));
    document.body.append(root);
    paint();
  }
  function paint() {
    if (!summary) return;
    summary.shots.textContent = format(session.shots);
    summary.wins.textContent = format(session.wins);
    const attempts = session.wins + session.fails;
    summary.accuracy.textContent = attempts ? Math.round(session.wins / attempts * 100) + '%' : '—';
    summary.streak.textContent = format(Math.max(session.best,personalBest));
  }
  function notify(message) {
    if (!isDesktop() || document.hidden) return;
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'pf-session-message';
      toast.setAttribute('role','status');
      document.body.append(toast);
    }
    toast.textContent = message;
    clearTimeout(popupTimer);
    popupTimer = setTimeout(() => {toast?.remove();toast = null;},2600);
  }
  function record(kind) {
    if (kind === 'shot') session.shots++;
    else if (kind === 'win') {
      session.wins++;
      session.streak++;
      session.best = Math.max(session.best,session.streak);
      if (session.best > personalBest) {
        personalBest = session.best;
        storage.set({best:personalBest});
        if (session.best >= 2) notify('¡Nuevo récord personal! ' + session.best + ' victorias seguidas');
      } else if (session.streak === 2) notify('¡Dos victorias consecutivas!');
    } else if (kind === 'fail') {session.fails++;session.streak=0;}
    else return;
    paint();
  }
  window.addEventListener('pulso:progress', event => {
    const kind = event.detail?.kind;
    if (kind === 'reset') {personalBest = 0;storage.set({best:0});}
    else record(kind);
  });
  // The session HUD never intercepts pointer or keyboard input.
  build();
  window.addEventListener('pagehide', () => {clearTimeout(popupTimer);toast?.remove();},{once:true});
  window.PulsoSession = Object.freeze({
    get: () => ({...session,personalBest}),
    explain: () => 'La precisión se calcula sobre victorias y derrotas finalizadas, sin contar tiros aún en curso.'
  });
})();
