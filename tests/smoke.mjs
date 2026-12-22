import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const html=readFileSync('index.html','utf8');
const parts=['engine/physics.js','data/trajectory-reference.js','engine/runtime.js','engine/scenarios.js','engine/bottles.js','engine/gameplay.js','data/thumbnail-assets.js','engine/menus.js','engine/environments.js','data/pit-campaign.js','engine/campaign.js','engine/studio.js','engine/director.js','engine/finale.js'];
const game=parts.map(p=>readFileSync(p,'utf8')).join('\n');
for (const [name,re] of [
  ['HTML document',/<!doctype html>/i],
  ['3D rendering mount',/id="gl"/],
  ['Loading state',/id="loading"/],
  ['Retry action',/id="loadretry"/],
  ['Bootstrap failure recovery',/window\.__bootFail/],
  ['Main game API',/window\.__game\s*=/],
  ['Three.js engine',/\bTHREE\b/],
  ['Mobile viewport',/name="viewport"/]
]) assert.match(html+'\n'+game,re,name);
for (const file of ['startup-guard.js','performance-and-accessibility.js','player-experience.js']) {
  assert.ok(existsSync(file),file+' must exist');
  assert.ok(html.includes('src="./'+file+'"'),file+' must be linked from index');
  const checked=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  assert.equal(checked.status,0,file+' syntax error: '+checked.stderr);
}
assert.ok(html.indexOf('src="./startup-guard.js"')<html.indexOf('src="./performance-and-accessibility.js"'),'startup guard must load before deferred helpers');
assert.ok(html.length>100000 && html.length<250000,'HTML shell must remain lightweight and complete');
assert.ok(html.includes('src="./game-loader.js"'),'modular entrypoint linked');
const loader = readFileSync('game-loader.js','utf8');
assert.match(loader,/FETCH_TIMEOUT_MS\s*=\s*8000/,'module downloads have a finite deadline');
assert.match(loader,/AbortSignal\.timeout\(FETCH_TIMEOUT_MS\)/,'download timeout is applied to each fetch');
assert.match(loader,/cache:\s*'no-cache'/,'game fragments are revalidated to prevent mixed deployments');
// The inline engine finishes before deferred helpers: the startup guard must
// detect a first frame that has already been rendered.
const guard=readFileSync('startup-guard.js','utf8');
assert.match(guard,/alreadyRendered\(\)/,'startup recovery handles late load');
assert.match(guard,/window\.__game/,'startup recovery checks game API');
const performance=readFileSync('performance-and-accessibility.js','utf8');
assert.match(performance,/hookedCanvas/,'WebGL context hooks are idempotent');
const player=readFileSync('player-experience.js','utf8');
assert.doesNotMatch(player,/firstPlayGuide/,'onboarding is handled by the in-game gesture');
assert.match(game,/window\.PulsoInsights\?\.record\('shot'/,'game records shots when insights module is available');
assert.match(game,/window\.PulsoInsights\?\.record\(kind === 'win'/,'game records final outcomes');
assert.ok(html.indexOf('src="./startup-guard.js"')<html.indexOf('let finished = false'),'guard precedes bootstrap');
assert.match(guard,/Object\.defineProperty\(window,'__bootOK'/);
assert.match(game,/audio\.stopMotion\(\); audio\.resetMotion\(\)/);
assert.match(game,/if \(!r\) return;/);
assert.doesNotMatch(game,/\bwildShot\(\);/);
assert.match(game,/PulsoCinema\?\.onFrame/);
assert.match(game,/PulsoCinema\?\.onImpact/);
assert.match(game,/const mid = \(lo \+ hi\) >>> 1/);
for(const file of ['cinematic-experience.js','desktop-experience.js']){
  assert.ok(html.includes('src="./'+file+'"'));
  const checked=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  assert.equal(checked.status,0,checked.stderr);
}
console.log('Pulso Fino smoke checks passed.');
