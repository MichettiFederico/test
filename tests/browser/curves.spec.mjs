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

test('El mapa admite progreso anterior y práctica sin desbloqueos',async({page})=>{
  await page.setViewportSize({width:390,height:740});
  await page.goto('/curvas.html');
  await page.evaluate(()=>localStorage.setItem('pulso.curves.v1',JSON.stringify({stars:[3,2,1],coins:238})));
  await page.reload();
  await expect(page.locator('#name')).toContainText('Bosque');
  await page.click('#map');
  await expect(page.locator('nav button')).toHaveCount(10);
  await page.locator('nav button').last().click();
  await expect(page.locator('#name')).toContainText('Práctica');
  await expect(page.locator('#stats')).toContainText('238');
  await page.click('#map');
  await page.keyboard.press('Escape');
  await expect(page.locator('#routes')).toBeHidden();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('pulso.curves.v1')).stars)).toEqual([3,2,1]);
});

test('Cambiar de botella devuelve el control de Espacio al lanzamiento',async({page})=>{
  await page.setViewportSize({width:960,height:580});
  await page.addInitScript(()=>localStorage.setItem('pulso.curves.v1',JSON.stringify({stars:[3]})));
  await page.goto('/curvas.html#1');
  await page.click('#wardrobe');
  await page.getByRole('button',{name:/Soda de cereza/}).click();
  await page.keyboard.press('Space');
  await expect(page.locator('#locker')).toBeHidden();
  await expect(page.locator('#hint')).toContainText('Soltá para seguir');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('pulso.curves.v1')).skin)).toBe(1);
});

test('soltar durante la pausa gráfica conserva el tiro',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:960,height:580});
  await page.goto('/curvas.html');
  const canvas=page.locator('canvas').first();
  await expect(page.locator('#meter')).toContainText('42%');
  await page.mouse.move(490,302);
  await page.mouse.down();
  await page.mouse.move(490,390);
  await canvas.evaluate(c=>c.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
  await page.mouse.up();
  await expect(page.getByText('Recuperando gráficos… El tiro queda en pausa.')).toBeVisible();
  await canvas.evaluate(c=>c.dispatchEvent(new Event('webglcontextrestored')));
  await expect(page.locator('#title')).toContainText('superada',{timeout:30000});
});
