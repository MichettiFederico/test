import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const html=readFileSync('index.html','utf8');
for (const [name,re] of [
  ['HTML document',/<!doctype html>/i],
  ['3D rendering mount',/id="gl"/],
  ['Loading state',/id="loading"/],
  ['Retry action',/id="loadretry"/],
  ['Bootstrap failure recovery',/window\.__bootFail/],
  ['Main game API',/window\.__game\s*=/],
  ['Three.js engine',/\bTHREE\b/],
  ['Mobile viewport',/name="viewport"/]
]) assert.match(html,re,name);
for (const file of ['startup-guard.js','performance-and-accessibility.js','player-experience.js']) {
  assert.ok(existsSync(file),file+' must exist');
  assert.ok(html.includes('src="./'+file+'"'),file+' must be linked from index');
  const checked=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  assert.equal(checked.status,0,file+' syntax error: '+checked.stderr);
}
assert.ok(html.indexOf('src="./startup-guard.js"')<html.indexOf('src="./performance-and-accessibility.js"'),'startup guard must load before deferred helpers');
assert.ok(html.length>100000,'Existing full game must not be replaced by a placeholder');
// The inline engine finishes before deferred helpers: the startup guard must
// detect a first frame that has already been rendered.
const guard=readFileSync('startup-guard.js','utf8');
assert.match(guard,/alreadyRendered\(\)/,'startup recovery handles late load');
assert.match(guard,/window\.__game/,'startup recovery checks game API');
const performance=readFileSync('performance-and-accessibility.js','utf8');
assert.match(performance,/hookedCanvas/,'WebGL context hooks are idempotent');
const player=readFileSync('player-experience.js','utf8');
assert.match(player,/pointer:fine/,'PC does not stack onboarding tutorials');
assert.match(html,/window\.PulsoInsights\?\.record\('shot'/,'game records shots when insights module is available');
assert.match(html,/window\.PulsoInsights\?\.record\(kind === 'win'/,'game records final outcomes');
console.log('Pulso Fino smoke checks passed.');
