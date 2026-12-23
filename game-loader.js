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
  "./engine/campaign.js",
  "./engine/studio.js",
  "./engine/director.js",
  "./engine/finale.js"
];
const bootStage = (stage) => { performance.mark('pulso:' + stage); console.info('[pulso boot]', stage, Math.round(performance.now())); };
bootStage('fetch-start');
// Una red inestable o un 5xx puntual no deben dejar al jugador en la pantalla de error:
// se reintenta con espera creciente. Un 4xx (salvo 408/429) no se arregla reintentando.
const FETCH_ATTEMPTS = 3;
const FETCH_TIMEOUT_MS = 8000;
const retryable = (error) => !error.status || error.status >= 500 || error.status === 408 || error.status === 429;
const fetchSource = async (url) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), cache: 'no-cache' });
      if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}: ${url}`), { status: response.status });
      return await response.text();
    } catch (error) {
      if (attempt >= FETCH_ATTEMPTS || !retryable(error)) throw error;
      console.warn(`[pulso boot] reintento ${attempt}/${FETCH_ATTEMPTS - 1}: ${url}`, error?.message || error);
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
    }
  }
};
try {
  window.pulsoThumbs=async out=>{
    try{
      const data=await fetchSource('./data/thumbnail-assets.js');
      Object.assign(out,JSON.parse(data.slice(data.indexOf('{'),data.lastIndexOf('}')+1)));
    }catch{ /* El menú también genera miniaturas locales. */ }
  };
  const parts = await Promise.all(sources.map(path=>path.endsWith('thumbnail-assets.js')
    ? "const THUMBS={};window.addEventListener('pulso:ready',()=>requestIdleCallback(()=>window.pulsoThumbs(THUMBS)),{once:true});"
    : fetchSource(path)));
  bootStage('fetch-complete');
  const layoutURL = new URL('./engine/stair-layouts.mjs', import.meta.url).href;
  const layoutImport = 'import * as stairGeometry from ' + JSON.stringify(layoutURL) + ';\n';
  const fluidURL = new URL('./engine/fluid.mjs', import.meta.url).href;
  const fluidImport = 'import {createFluid} from ' + JSON.stringify(fluidURL) + ';\n';
  const lakeURL = new URL('./engine/lake-house.mjs', import.meta.url).href;
  const lakeImport = 'import {lakeHouse} from ' + JSON.stringify(lakeURL) + ';\n';
  const openingImport = 'import {opening,openingLayout} from ' + JSON.stringify(new URL('./data/opening.mjs',import.meta.url).href) + ';\n'
    + 'import {openingWorld} from ' + JSON.stringify(new URL('./engine/opening-worlds.mjs',import.meta.url).href) + ';\n';
  const fractureImport = 'import {createBreak,fractureRandom} from ' + JSON.stringify(new URL('./engine/fracture.mjs',import.meta.url).href) + ';\n';
  const queueImport = 'import {renderQueue} from ' + JSON.stringify(new URL('./engine/render-queue.mjs',import.meta.url).href) + ';\n';
  const guideImport = 'import {guidedAim,helpAfter} from ' + JSON.stringify(new URL('./engine/guidance.mjs',import.meta.url).href) + ';\n';
  const blob = new Blob([guideImport,queueImport,fractureImport, layoutImport, fluidImport, lakeImport, openingImport, parts.join('\n')], {type: 'text/javascript'});
  const url = URL.createObjectURL(blob);
  try { bootStage('module-start'); await import(url); bootStage('module-complete'); }
  finally { URL.revokeObjectURL(url); }
} catch (error) {
  console.error('Pulso Fino: falló la carga modular', error);
  window.__bootFail?.('No se pudieron cargar los módulos del juego.', error?.message || error);
}

// Registration runs after the first playable frame and never blocks startup.
if ('serviceWorker' in navigator && window.isSecureContext) {
  const manifest=document.createElement('link');
  manifest.rel='manifest';manifest.href='./app.webmanifest';document.head.append(manifest);
  const enableOffline=()=>navigator.serviceWorker.register('./offline.js').catch(e=>console.warn('Sin caché local',e));
  if(window.__pulsoGameReady)enableOffline();
  else window.addEventListener('pulso:ready',enableOffline,{once:true});
}
