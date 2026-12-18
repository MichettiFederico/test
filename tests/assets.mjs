import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const html = readFileSync('index.html', 'utf8');
const bundle = readFileSync('vendor/three-bundle.js','utf8');
const vendorTag = '<script src="./vendor/three-bundle.js"></script>';
assert.ok(html.includes(vendorTag),'Local Three.js bundle must be linked');
assert.ok(html.indexOf(vendorTag)<html.indexOf('<script type="module" src="./game-loader.js">'),'3D vendor must run before the game');
assert.match(bundle,/three\.module\.js/,'Three.js license must remain in the vendor bundle');
assert.match(bundle,/\b__3\s*=\s*\(/,'Vendor exposes the same engine global');
assert.ok(statSync('index.html').size < 250_000,'HTML should stay below 1.7 MB after extraction');
assert.ok(!html.includes('var __3=(()=>'),'Avoid embedding the 3D engine in HTML again');
const check=spawnSync(process.execPath,['--check','vendor/three-bundle.js'],{encoding:'utf8'});
assert.equal(check.status,0,check.stderr);
console.log('Pulso Fino asset split checks passed.');
