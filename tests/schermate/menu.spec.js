const { test, expect } = require('@playwright/test');
const { apri, leggi, unaMossa, metti, partitaPronta, scorri, gioca } = require('./aiuti.js');

const suTelefono = (info) => info.project.name === 'telefono';
const aFuoco = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.value || document.activeElement.textContent);

test('un solo tocco o un solo tasto per iniziare', async ({ page }, info) => {
  await apri(page);
  if (suTelefono(info)) await page.locator('#gioca').tap();
  else await page.keyboard.press('Enter');
  expect((await unaMossa(page)).stato).toBe('inCorso');
});

test('tutti i menu con la sola tastiera', async ({ page }, info) => {
  test.skip(suTelefono(info), 'sul telefono non c\'è la tastiera');
  await apri(page);
  // Con le frecce si arriva a ogni voce del menu e si fa il giro.
  const viste = [];
  for (let i = 0; i < 4; i += 1) {
    viste.push(await aFuoco(page));
    await page.keyboard.press('ArrowDown');
  }
  expect(viste).toEqual(['gioca', 'velocita', 'scegli-campo', 'vai-opzioni']);
  expect(await aFuoco(page)).toBe('gioca');
  // Tab funziona come sempre.
  await page.keyboard.press('Tab');
  expect(await aFuoco(page)).toBe('velocita');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#velocita')).toHaveValue('5');
  // Opzioni: tema, suoni, azzera con conferma e ritorno con Esc.
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('#opzioni')).toBeVisible();
  for (let i = 0; i < 10 && (await aFuoco(page)) !== 'moderno'; i += 1) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  expect(await page.evaluate(() => document.documentElement.dataset.tema)).toBe('classico');
  await page.keyboard.press('ArrowDown');
  expect(await aFuoco(page)).toBe('suoni');
  await page.keyboard.press('Space');
  await expect(page.locator('#suoni')).not.toBeChecked();
  await page.keyboard.press('ArrowDown');
  expect(await aFuoco(page)).toBe('azzera');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('#opzioni')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeVisible();
});

test('i 4 tasti a schermo girano il serpente al posto del dito', async ({ page }, info) => {
  test.skip(!suTelefono(info), 'opzione del telefono');
  await apri(page);
  await page.locator('#vai-opzioni').tap();
  await page.getByRole('radio', { name: 'Tasti' }).check();
  await page.locator('#opzioni').getByRole('button', { name: 'Menu' }).tap();
  await expect(page.locator('#aiuto-dito')).toHaveText('Gira con i 4 tasti');
  await gioca(page);
  for (const [nome, direzione] of [['Su', 'su'], ['Sinistra', 'sinistra'], ['Giù', 'giu'], ['Destra', 'destra']]) {
    await page.getByRole('button', { name: nome, exact: true }).tap();
    expect((await unaMossa(page)).direzione).toBe(direzione);
  }
  await scorri(page, 'su');
  expect((await unaMossa(page)).direzione).toBe('destra');
  // Campo e tasti stanno tutti nello schermo e non si coprono.
  const campo = await page.locator('#campo').boundingBox();
  const tasti = await page.locator('#tasti').boundingBox();
  expect(tasti.y).toBeGreaterThanOrEqual(campo.y + campo.height);
  expect(tasti.y + tasti.height).toBeLessThanOrEqual(892);
  // Anche con il telefono in orizzontale.
  await page.setViewportSize({ width: 892, height: 412 });
  const c = await page.locator('#campo').boundingBox();
  const t = await page.locator('#tasti').boundingBox();
  expect(c.width).toBeGreaterThan(250);
  expect(t.x).toBeGreaterThanOrEqual(c.x + c.width);
  expect(t.y + t.height).toBeLessThanOrEqual(412);
});

test('con il dito i 4 tasti non ci sono', async ({ page }) => {
  await apri(page);
  await gioca(page);
  await expect(page.locator('#tasti')).toBeHidden();
});

test('tutto ciò che si tocca è grande almeno 48 punti', async ({ page }) => {
  await metti(page, 'snake.partita.v1', partitaPronta());
  await metti(page, 'snake.preferenze.v1', { comandi: 'tasti' });
  await apri(page);
  const piccoli = () => page.evaluate(() => [...document.querySelectorAll('button, input')]
    .filter((e) => e.checkVisibility()).map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter(({ r }) => Math.min(r.width, r.height) < 47.5).map(({ e, r }) => `${e.id || e.textContent} ${r.width}x${r.height}`));
  expect(await piccoli()).toEqual([]);
  for (const vai of ['#scegli-campo', '#vai-opzioni']) {
    await page.locator(vai).click();
    expect(await piccoli()).toEqual([]);
    await page.evaluate(() => globalThis.Snake.app.indietro());
  }
  await page.locator('#riprendi').click();
  expect(await piccoli()).toEqual([]);
  await page.locator('#metti-pausa').click();
  expect(await piccoli()).toEqual([]);
});

test('nessuna richiesta verso internet in tutto il gioco', async ({ page }) => {
  const fuori = [];
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) fuori.push(r.url()); });
  await apri(page);
  for (const vai of ['#scegli-campo', '#vai-opzioni']) {
    await page.locator(vai).click();
    await page.evaluate(() => globalThis.Snake.app.indietro());
  }
  await gioca(page);
  await unaMossa(page);
  await page.locator('#metti-pausa').click();
  expect((await leggi(page)).stato).toBe('inCorso');
  expect(fuori).toEqual([]);
});
