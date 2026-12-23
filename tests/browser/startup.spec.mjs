import { test, expect } from '@playwright/test';
import { mkdir, appendFile } from 'node:fs/promises';

const budgetMs = Number(process.env.PULSO_STARTUP_BUDGET_MS || 25_000);

test('arranca con render WebGL y recupera la escena al recargar', async ({ page }, testInfo) => {
  test.setTimeout(90000);
  const errors = [];
  page.on('console', msg => { if (msg.text().startsWith('[pulso boot]') || msg.type() === 'error') console.log(msg.text()); });
  page.on('pageerror', error => { errors.push(error.message); console.error('[pulso pageerror]', error.message); });
  async function waitForReady() {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect.poll(() => page.evaluate(() => window.__pulsoGameReady === true), {
      timeout: budgetMs,
    }).toBe(true);
    await expect(page.locator('#pulso-startup-recovery')).toHaveCount(0);
    await expect(page.locator('#loading')).toHaveClass(/hide/);
    await expect.poll(() => page.evaluate(() =>
      !!window.__game && document.querySelectorAll('canvas').length > 0
    )).toBe(true);
  }

  await waitForReady();
  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    return {
      browser: navigator.userAgent,
      startupMs: Math.round(performance.now()),
      firstContentfulPaintMs: performance.getEntriesByType('paint')
        .find(p => p.name === 'first-contentful-paint')?.startTime ?? null,
      domContentLoadedMs: navigation ? Math.round(navigation.domContentLoadedEventEnd) : null,
      resources: performance.getEntriesByType('resource').map(r => ({
        path: new URL(r.name).pathname,
        durationMs: Math.round(r.duration),
        transferBytes: r.transferSize,
        decodedBytes: r.decodedBodySize,
      })),
      canvasCount: document.querySelectorAll('canvas').length,
      gameAvailable: !!window.__game,
    };
  });
  console.log('Chrome metrics',JSON.stringify(await page.evaluate(()=>({ready:window.PulsoMetrics.readyMs,heap:performance.memory?.usedJSHeapSize,bytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0)}))));
  expect(metrics.startupMs).toBeLessThan(budgetMs);
  expect(errors, errors.join('\n')).toEqual([]);

  // Reload is the player-visible recovery route: a broken reload must fail CI.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => window.__pulsoGameReady === true), {
    timeout: budgetMs,
  }).toBe(true);
  await expect(page.locator('#pulso-startup-recovery')).toHaveCount(0);
  await expect(page.locator('#loading')).toHaveClass(/hide/);
  expect(errors, errors.join('\n')).toEqual([]);

  // Regression: repeated level changes and a shot must not break the game API.
  const interiors = await page.evaluate(() => [0,1,2,0].map(i=>{
    window.__game.level(i);
    return [document.body.classList.contains('lake-house'),window.__game.info().state];
  }));
  expect(interiors).toEqual([true,false,false,true].map(flag=>[flag,'aim']));
  // Exercise the new collection screen and Zen entry point before the campaign shot.
  await page.evaluate(() => window.__game.open('story-relics'));
  await expect(page.locator('#sheet')).toContainText('Recuerdos de la última botella');
  await page.evaluate(() => window.__game.mode('zen'));
  await expect.poll(() => page.evaluate(() => window.__game?.info()?.state)).toBe('aim');
  await page.evaluate(() => window.__game.level(0));
  await page.evaluate(() => window.__game.shot(.60, 0));
  await expect.poll(() => page.evaluate(() => {
    const state = window.__game?.info()?.state;
    return state === 'roll' || state === 'end';
  }), { timeout: 12_000 }).toBe(true);
  await page.evaluate(() => window.__game.level(0));
  await expect.poll(() => page.evaluate(() => window.__game?.info()?.state)).toBe('aim');
  expect(errors, errors.join('\\n')).toEqual([]);

  await mkdir('test-results', { recursive: true });
  // A real newline is required for machine-readable NDJSON.
  await appendFile('test-results/startup-metrics.ndjson',
    JSON.stringify({ project: testInfo.project.name, ...metrics }) + '\n');
  await testInfo.attach('startup-metrics', {
    body: JSON.stringify(metrics, null, 2),
    contentType: 'application/json',
  });
});

test('tutorial, tiro con mouse, victoria y avance de campaña', async ({page})=>{
  test.setTimeout(90000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#pf-gesture[data-cue="pull"]')).toBeVisible({timeout:budgetMs});
  await expect(page.locator('#goal')).toHaveCount(0);
  await page.mouse.move(700,320);
  await page.mouse.down();
  await page.mouse.move(700,440);
  await expect(page.locator('#pval')).toHaveText('30%');
  await page.mouse.up();
  await page.waitForFunction(()=>window.__game.info().state==='roll');
  await page.evaluate(()=>window.__game.sim(7200));
  await expect(page.locator('#result.campaign-victory')).toBeVisible({timeout:20000});
  await expect(page.locator('#rstars .got')).toHaveCount(3);
  for(const id of ['rshare','rsave','rreplay','rnext'])await expect(page.locator('#'+id)).toBeVisible();
  await page.locator('#rnext').click();
  await expect(page.locator('#info')).toContainText('Cocina al amanecer');
  expect(errors).toEqual([]);
});

test('taller, cuatro jugadores y arranque sin red',async({page,context})=>{
  test.setTimeout(120000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__pulsoGameReady===true);
  const menu=page.locator('[data-open=home]');
  await menu.click();
  await page.getByRole('button',{name:'Taller y juego libre'}).click();
  await page.locator('#sheet input[type=text]').fill('Milo');
  await page.locator('#sheet select').first().selectOption('rubber');
  await page.locator('#sheet select').nth(1).selectOption('lift');
  await page.getByRole('button',{name:'Guardar y jugar'}).click();
  await expect(page.locator('#modal')).toBeHidden();
  expect(await page.evaluate(()=>window.__game.save.design.name)).toBe('Milo');
  await menu.click();
  await page.getByRole('button',{name:'Jugar con amigos'}).click();
  await page.locator('#sheet select').first().selectOption('4');
  await expect(page.locator('#sheet select:visible')).toHaveCount(5);
  await page.getByRole('button',{name:'Comenzar'}).click();
  await expect(page.locator('#info')).toContainText('J4');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  try{
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__pulsoGameReady===true);
    await expect(page.locator('#pulso-startup-recovery')).toHaveCount(0);
  }finally{await context.setOffline(false)}
  expect(errors).toEqual([]);
});

test('editor, tiro ganador de mouse y laboratorio de veinte botellas',async({page,context})=>{
  test.setTimeout(110000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/milo.html');
  await expect(page.locator('#route')).toContainText('12 escalones');
  await page.mouse.move(860,350);await page.mouse.down();await page.mouse.move(860,380);await page.mouse.up();
  await expect(page.locator('#link')).toBeEnabled({timeout:55000});
  await page.locator('#link').click();
  await expect(page.locator('#link')).toHaveText('¡Copiado!');
  const url=await page.evaluate(()=>navigator.clipboard.readText());
  await page.goto(url);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Reto privado');
  await expect(page.locator('#controls input').first()).toBeDisabled();
  await page.goto('/milo.html?lab');
  const count=page.getByLabel('Botellas',{exact:true});await count.fill('20');await count.blur();
  await page.locator('#view').click();await expect(page.locator('#view')).toHaveText('Seguir botella');
  expect(errors).toEqual([]);
});

test('galería de campaña y exportación vertical con audio del juego',async({page})=>{
  test.setTimeout(120000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__pulsoGameReady===true);
  await page.evaluate(()=>{
    window.__game.save.hd=false;
    const start=MediaRecorder.prototype.start;
    MediaRecorder.prototype.start=function(...args){
      const stream=this.stream;
      window.clipTest={audio:stream.getAudioTracks().length,...stream.getVideoTracks()[0].getSettings()};
      return start.apply(this,args);
    };
  });
  await page.mouse.move(700,320);await page.mouse.down();await page.mouse.move(700,440);await page.mouse.up();
  await expect(page.locator('#result.campaign-victory')).toBeVisible({timeout:55000});
  const coins=await page.evaluate(()=>window.__game.save.coins);
  await page.locator('#rnext').click();
  await page.locator('[data-open=home]').click();
  await page.getByRole('button',{name:'Mis videos'}).click();
  await page.getByRole('button',{name:'Lateral',exact:true}).click();
  const download=page.waitForEvent('download',{timeout:55000});
  await page.getByRole('button',{name:'Guardar video'}).click();
  const file=await download;
  expect(await file.failure()).toBeNull();
  expect(await page.evaluate(()=>window.clipTest)).toMatchObject({audio:1,width:720,height:1280});
  expect(await page.evaluate(()=>window.__game.save.coins)).toBe(coins);
  expect(errors).toEqual([]);
});

test('un tiro corregido permite avanzar y la tercera estrella queda para la puntería libre',async({page})=>{
  test.setTimeout(120000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__pulsoGameReady===true);
  const drag=async y=>{
    await page.mouse.move(700,320);await page.mouse.down();await page.mouse.move(700,y);
  };
  const finish=async()=>{
    await page.mouse.up();
    await page.waitForFunction(()=>['roll','end'].includes(window.__game.info().state));
    await page.evaluate(()=>window.__game.sim(7200));
    await expect(page.locator('#result.campaign-victory')).toBeVisible({timeout:22000});
  };
  await drag(458);
  await expect(page.locator('#pf-aligned')).toBeVisible();
  await expect(page.locator('#pval')).toHaveText('30%');
  await finish();
  await expect(page.locator('#rstars .got')).toHaveCount(2);
  await expect(page.locator('#rshare')).toBeHidden();
  expect(await page.evaluate(()=>window.__game.save.unlocked)).toBe(2);
  await page.locator('#rretry').click();
  await drag(458);await expect(page.locator('#pval')).toHaveText('35%');
  await page.mouse.move(700,440);await finish();
  await expect(page.locator('#rstars .got')).toHaveCount(3);
  await expect(page.locator('#rshare')).toBeVisible();
  expect(errors).toEqual([]);
});
