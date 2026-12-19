import {test,expect} from '@playwright/test';

test('Circuito: foto, arrastre, victoria, reinicio y desbloqueo',async ({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:960,height:580});
  await page.goto('/curvas.html');
  await expect(page.locator('#meter')).toContainText('42%');
  await page.click('#photo');
  await expect(page.locator('header')).toBeHidden();
  await page.click('canvas');
  await page.mouse.move(490,302);
  await page.mouse.down();
  await page.mouse.move(490,390);
  await page.mouse.up();
  await expect(page.locator('#title')).toContainText('superada',{timeout:25000});
  const progress=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulso.curves.v1')));
  const saved=await progress();
  expect(saved.coins).toBeGreaterThanOrEqual(50);
  await page.click('#again');
  await expect(page.locator('#stats')).toContainText('100%');
  await expect(page.locator('#result')).toBeHidden();
  await page.reload();
  await expect(page.locator('#name')).toContainText('Mirador');
  expect(await progress()).toEqual(saved);
  expect(errors).toEqual([]);
});
