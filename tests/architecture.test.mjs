import { test } from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('desktop browser coverage and budgets are configurable',()=>{
 const config=readFileSync('playwright.config.mjs','utf8');
 const spec=readFileSync('tests/browser/startup.spec.mjs','utf8');
 assert.match(config,/channel: 'chrome'/);
 assert.deepEqual([...config.matchAll(/channel: '(.*?)'/g)].map(m=>m[1]),['chrome']);
 assert.match(spec,/PULSO_STARTUP_BUDGET_MS/);
 assert.match(spec,/startup-metrics.ndjson/);
 assert.match(spec,/__pulsoGameReady/);
});
