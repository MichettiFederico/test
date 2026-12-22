import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// El navegador ejecuta los fragmentos concatenados como un único módulo
// (game-loader.js). Verificar cada archivo por separado no basta: hay que
// comprobar la sintaxis del resultado combinado, en el orden del cargador.
const loader = readFileSync('game-loader.js', 'utf8');
const match = loader.match(/const sources = \[([\s\S]*?)\];/);
assert.ok(match, 'game-loader.js must declare a sources list');
const sources = [...match[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map(m => (m[1] || m[2]).replace(/^\.\//, ''));

assert.equal(sources.length, 14, 'loader must list the 14 engine/data fragments');
assert.equal(new Set(sources).size, sources.length, 'loader sources must be unique');
for (const file of sources) assert.ok(existsSync(file), `loader source missing: ${file}`);

// El resto de la suite asume este orden; si cambia, debe cambiar a propósito.
assert.equal(sources[0], 'engine/physics.js', 'physics must load first');
assert.equal(sources.at(-1), 'engine/finale.js', 'finale must load last');

// El arranque debe tolerar fallos de red puntuales sin mostrar la pantalla de error.
assert.match(loader, /FETCH_ATTEMPTS/, 'loader retries transient fetch failures');
assert.match(loader, /window\.__bootFail/, 'loader must still report permanent failures');

const combined = sources.map(file => readFileSync(file, 'utf8')).join('\n');
const dir = mkdtempSync(join(tmpdir(), 'pulso-bundle-'));
try {
  const target = join(dir, 'combined.mjs');
  writeFileSync(target, combined);
  const check = spawnSync(process.execPath, ['--check', target], { encoding: 'utf8' });
  assert.equal(check.status, 0, `combined game module has a syntax error:\n${check.stderr}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log('Pulso Fino combined bundle checks passed.');
