import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

// Ejecuta el código real de la "botella de rescate" (engine/gameplay.js) con las botellas
// y precios reales del juego, sustituyendo solo el DOM y las funciones de escena.
const gameplay = readFileSync('engine/gameplay.js', 'utf8');
const physics = readFileSync('engine/physics.js', 'utf8');
const runtime = readFileSync('engine/runtime.js', 'utf8');

const start = gameplay.indexOf('/* ---------- botella de rescate');
const endMarker = 'card.append(no); document.body.append(card);\n}';
const end = gameplay.indexOf(endMarker, start) + endMarker.length;
assert.ok(start > 0 && end > start, 'bloque de botella de rescate presente en gameplay.js');

const bottlesStart = physics.indexOf('const BOTTLES = {');
const bottlesEnd = physics.indexOf('const PHYS = {');
const priceLine = runtime.split('\n').find((l) => l.startsWith('const BOTTLE_PRICE'));

function makeEl() {
  const el = { style: {}, children: [], attrs: {}, removed: false, textContent: '' };
  el.append = (...c) => { el.children.push(...c); };
  el.setAttribute = (k, v) => { el.attrs[k] = v; };
  el.remove = () => { el.removed = true; if (env.document.card === el) env.document.card = null; };
  return el;
}
let env;
function load({coins = 1000, own = ['kids'], bottle = 'wine', levelBottle = 'wine'} = {}) {
  const document = {
    card: null,
    createElement: () => makeEl(),
    getElementById: (id) => (id === 'pulso-rescue' ? document.card : null),
    body: { append: (el) => { document.card = el; } }
  };
  const calls = { setup: [], toast: [] };
  env = {
    document, calls,
    save: { coins, ownB: [...own] },
    mode: 'level', levelIdx: 0, cur: { house: 'cabin', bottle },
    LEVELS: [{ house: 'cabin', bottle: levelBottle }],
    setup: (h, b) => { calls.setup.push([h, b]); env.cur = { house: h, bottle: b }; },
    toast: (m) => calls.toast.push(m),
    buy: (price, list, id) => { if (env.save.coins < price) return false; env.save.coins -= price; list.push(id); return true; }
  };
  const ctx = vm.createContext(env);
  vm.runInContext(`${physics.slice(bottlesStart, bottlesEnd)}\n${priceLine}\n${gameplay.slice(start, end)}\n` +
    'globalThis.api = { RESCUE_AFTER, levelBottle, levelFails, bottleOf, rescueOptions, offerRescue, useRescueBottle, BOTTLES, BOTTLE_PRICE };', ctx);
  return { api: env.api, env };
}
const buttons = (env) => env.document.card.children.filter((c) => c.onclick);

test('se ofrece después de 3 fallos seguidos', () => {
  const { api } = load();
  assert.equal(api.RESCUE_AFTER, 4);
});

test('solo ofrece botellas más resistentes, sin la bomba ni la chueca, máximo 3', () => {
  const { api } = load({ bottle: 'wine' });
  const opts = api.rescueOptions();
  assert.ok(opts.length >= 1 && opts.length <= 3);
  for (const id of opts) {
    assert.ok(api.BOTTLES[id].brk > api.BOTTLES.wine.brk, `${id} es más resistente que la actual`);
    assert.notEqual(id, 'bomb');
    assert.ok(!api.BOTTLES[id].wobble, `${id} no es la botella que se tambalea`);
  }
  assert.equal(opts[0], 'brick', 'la más resistente va primera');
});

test('con la botella más resistente no hay nada que ofrecer', () => {
  const { api, env } = load({ bottle: 'brick' });
  assert.equal(api.rescueOptions().length, 0);
  api.offerRescue();
  assert.equal(env.document.card, null);
});

test('comprar descuenta monedas, la deja en propiedad y se usa solo en ese nivel', () => {
  const { api, env } = load({ coins: 500, bottle: 'wine' });
  api.offerRescue();
  assert.ok(env.document.card, 'aparece la tarjeta');
  const brick = buttons(env).find((b) => b.textContent.includes('Vidrio Blindado'));
  assert.match(brick.textContent, /Comprar por 300 monedas/);
  brick.onclick();
  assert.equal(env.save.coins, 200);
  assert.ok(env.save.ownB.includes('brick'));
  assert.equal(api.levelBottle[0], 'brick');
  assert.equal(api.bottleOf(0), 'brick');
  assert.deepEqual(env.calls.setup.at(-1), ['cabin', 'brick']);
  assert.equal(env.document.card, null, 'la tarjeta se cierra');
});

test('sin monedas suficientes no cambia la botella ni cobra', () => {
  const { api, env } = load({ coins: 10, bottle: 'wine' });
  api.offerRescue();
  buttons(env).find((b) => b.textContent.includes('Vidrio Blindado')).onclick();
  assert.equal(env.save.coins, 10);
  assert.ok(!env.save.ownB.includes('brick'));
  assert.equal(api.levelBottle[0], undefined);
  assert.equal(api.bottleOf(0), 'wine');
  assert.equal(env.calls.setup.length, 0);
  assert.ok(env.document.card, 'la oferta sigue visible para elegir otra');
});

test('una botella que ya se tiene se usa gratis', () => {
  const { api, env } = load({ coins: 0, own: ['kids', 'thermos'], bottle: 'wine' });
  api.offerRescue();
  const t = buttons(env).find((b) => b.textContent.includes('Térmica de Acero'));
  assert.match(t.textContent, /Usar \(ya la tenés\)/);
  t.onclick();
  assert.equal(env.save.coins, 0);
  assert.equal(api.bottleOf(0), 'thermos');
});

test('"Seguir con la actual" cierra y conserva el acceso a las siguientes ayudas', () => {
  const { api, env } = load();
  api.levelFails[0] = 4;
  api.offerRescue();
  const keep = buttons(env).at(-1);
  assert.match(keep.textContent, /^Seguir con /);
  keep.onclick();
  assert.equal(api.levelFails[0], 4);
  assert.equal(env.document.card, null);
});

test('fuera de la campaña no se ofrece', () => {
  const { api, env } = load();
  env.mode = 'free';
  api.offerRescue();
  assert.equal(env.document.card, null);
});

test('el código de gameplay.js engancha la oferta en los lugares correctos', () => {
  assert.match(gameplay, /levelFails\[levelIdx\] === RESCUE_AFTER\) offerRescue\(\)/, 'se ofrece tras fallar en campaña');
  assert.match(gameplay, /setup\(L\.house, bottleOf\(i\)\)/, 'loadLevel respeta la botella elegida');
  assert.match(gameplay, /if \(i !== levelIdx\) \{ delete levelBottle\[levelIdx\]/, 'al salir del nivel vuelve la botella original');
  assert.match(gameplay, /closeRescue\(\); lastShot = /, 'la tarjeta se cierra al tirar');
});
