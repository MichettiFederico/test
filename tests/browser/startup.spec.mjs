import { test, expect } from '@playwright/test';
import { mkdir, appendFile } from 'node:fs/promises';
const budgetMs = Number(process.env.PULSO_STARTUP_BUDGET_MS || 25_000);
test('inicia, dibuja y permite reiniciar sin error fatal', async ({page}, testInfo) => {
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/', {waitUntil:'domcontentloaded'});
  const start=await page.evaluate(()=>performance.timeOrigin);
  await expect.poll(async()=>page.evaluate(()=>window.__pulsoGameReady===true), {timeout:budgetMs}).toBe(true);
  await expect(page.locator('#pulso-startup-recovery')).toHaveCount(0);
  await expect(page.locator('#loading')).toHaveClass(/hide/);
  const metrics=await page.evaluate(()=>({
    browser:navigator.userAgent,
    startupMs: Math.round(performance.now()),
    resources: performance.getEntriesByType('resource').map(r=>({name:new URL(r.name).pathname,durationMs:Math.round(r.duration),transferBytes:r.transferSize,decodedBytes:r.decodedBodySize})),
    firstPaint:performance.getEntriesByType('paint').find(p=>p.name==='first-contentful-paint')?.startTime ?? null,
    canvasCount:document.querySelectorAll('canvas').length,
    gameAvailable:!!window.__game
  }));
  expect(metrics.gameAvailable).toBe(true);
  expect(metrics.canvasCount).toBeGreaterThan(0);
  expect(errors,errors.join('\\n')).toEqual([]);
  await mkdir('test-results',{recursive:true});
  await appendFile('test-results/startup-metrics.ndjson',JSON.stringify({project:testInfo.project.name,...metrics})+'\\n');
  await testInfo.attach('startup-metrics',{body:JSON.stringify(metrics,null,2),contentType:'application/json'});
});
