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
for (const file of ['startup-guard.js','performance-and-accessibility.js','player-experience.js','cinematic-feedback.js']) {
  assert.ok(existsSync(file),file+' must exist');
  assert.ok(html.includes('src="./'+file+'"'),file+' must be linked from index');
  const checked=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  assert.equal(checked.status,0,file+' syntax error: '+checked.stderr);
}
assert.ok(html.indexOf('src="./startup-guard.js"')<html.indexOf('src="./performance-and-accessibility.js"'),'startup guard must load before deferred helpers');
assert.match(html,/PulsoCinematic\\?\\.onImpact/,'Impact feedback must be connected');
assert.match(html,/PulsoCinematic\\?\\.onLaunch/,'Launch feedback must be connected');
assert.doesNotMatch(html,/Math\\.random\\(\\) < \\.20/,'No random rescue on critical impacts');
assert.doesNotMatch(html,/^  wildShot\\(\\);/m,'No hidden angle modification on launch');
assert.ok(html.length>100000,'Existing full game must not be replaced by a placeholder');
console.log('Pulso Fino smoke checks passed.');
