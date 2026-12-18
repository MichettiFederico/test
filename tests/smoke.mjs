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
  ['PC viewport',/name="viewport"/],
  ['PC-only controller',/desktop-experience\.js/],
]) assert.match(html,re,name);
for(const file of ['startup-guard.js','performance-and-accessibility.js','player-experience.js','desktop-experience.js']) {
  assert.ok(existsSync(file),file+' must exist');
  assert.ok(html.includes('src="./'+file+'"'),file+' must be linked from index');
}
const start=html.indexOf('src="./startup-guard.js"');
const engine=html.indexOf('<script>/* three.js r164');
assert.ok(start>=0 && engine>=0 && start<engine,'Startup guard must run before engine');
assert.ok(html.indexOf('src="./desktop-experience.js"')>engine,'Desktop enhancements loaded after engine');
assert.ok(html.length>100000,'Full 3D game must not be replaced by a placeholder');
console.log('Pulso Fino PC smoke checks passed.');
