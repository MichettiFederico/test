// Pulso Fino: carga ordenada del motor (mismo ámbito léxico que el original).
const sources = [
  "./engine/physics.js",
  "./data/trajectory-reference.js",
  "./engine/runtime.js",
  "./engine/scenarios.js",
  "./engine/bottles.js",
  "./engine/gameplay.js",
  "./data/thumbnail-assets.js",
  "./engine/menus.js",
  "./engine/environments.js",
  "./data/pit-campaign.js",
  "./engine/finale.js"
];
const bootStage = (stage) => { performance.mark('pulso:' + stage); console.info('[pulso boot]', stage, Math.round(performance.now())); };
bootStage('fetch-start');
try {
  const parts = await Promise.all(sources.map(async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
    return response.text();
  }));
  bootStage('fetch-complete');
  const blob = new Blob([parts.join('\n')], {type: 'text/javascript'});
  const url = URL.createObjectURL(blob);
  try { bootStage('module-start'); await import(url); bootStage('module-complete'); }
  finally { URL.revokeObjectURL(url); }
} catch (error) {
  console.error('Pulso Fino: falló la carga modular', error);
  window.__bootFail?.('No se pudieron cargar los módulos del juego.', error?.message || error);
}
