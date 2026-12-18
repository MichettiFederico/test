import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
for(const [name,re] of [
  ['HTML document',/<!doctype html>/i],
  ['3D rendering mount',/id="gl"/],
  ['Loading state',/id="loading"/],
  ['Retry action',/id="loadretry"/],
  ['Bootstrap failure recovery',/window\.__bootFail/],
  ['Main game API',/window\.__game\s*=/],
  ['Three.js engine',/\bTHREE\b/],
  ['Mobile viewport',/name="viewport"/],
]) assert.match(html,re,name);
for(const file of ['startup-guard.js','performance-and-accessibility.js','player-experience.js']) {
  assert.ok(existsSync(file),file+' must exist');
  assert.ok(html.includes('src="./'+file+'"'),file+' must be linked from index');
}
assert.ok(html.indexOf('src="./startup-guard.js"') < html.indexOf('let finished = false, timer = null'), 'startup guard must run before the HTML bootstrap');
assert.ok(html.indexOf('src="./startup-guard.js"') < html.indexOf('<script type="module">'), 'startup guard must run before the main game module');
assert.equal((html.match(/src="\.\/startup-guard\.js"/g) || []).length, 1, 'startup guard must be loaded exactly once');
const guard = readFileSync('startup-guard.js', 'utf8');
assert.match(guard, /Object\.defineProperty\(window, '__bootOK'/, 'late boot assignments should be captured');
assert.match(guard, /pulso:ready/, 'readiness event must be emitted');
assert.ok(html.length>100000,'Existing full game must not be replaced by a placeholder');
console.log('Pulso Fino smoke checks passed.');
