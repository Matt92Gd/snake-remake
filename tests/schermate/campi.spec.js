const { test, expect } = require('@playwright/test');
const { apri, leggi, metti, gioca, riprendi, unaMossa } = require('./aiuti.js');

const suTelefono = (info) => info.project.name === 'telefono';
const NOMI = ['Campo libero', 'Scatola', 'Croce', 'Corridoi', 'Stanze', 'Isole'];
const carte = (page) => page.locator('#elenco-campi button');

test('6 anteprime diverse, con nome e record di ogni campo', async ({ page }) => {
  await metti(page, 'snake.record.v1', { croce: { punti: 61, velocita: 5, data: '2026-12-01' } });
  await apri(page);
  await page.locator('#scegli-campo').click();
  await expect(carte(page)).toHaveCount(6);
  for (const [i, nome] of NOMI.entries()) {
    await expect(carte(page).nth(i)).toContainText(nome);
    await expect(carte(page).nth(i)).toContainText(nome === 'Croce' ? 'Record 61' : 'Nessun record');
  }
  const disegni = await page.evaluate(() => [...document.querySelectorAll('#elenco-campi canvas')].map((c) => c.toDataURL()));
  expect(new Set(disegni).size).toBe(6);
});

test('il campo scelto si usa, si ricorda e mostra il suo record', async ({ page }, info) => {
  await metti(page, 'snake.record.v1', { libero: { punti: 9, velocita: 1, data: '2026-12-01' } });
  await apri(page);
  await expect(page.locator('#record-menu')).toContainText('9');
  await page.locator('#scegli-campo').click();
  if (suTelefono(info)) await carte(page).nth(1).tap();
  else {
    // Solo tastiera: si parte dal campo attuale e si va al successivo.
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('#scegli-campo')).toContainText('Scatola');
  await expect(page.locator('#record-menu')).toHaveText('Nessun record');
  await page.reload();
  await expect(page.locator('#scegli-campo')).toContainText('Scatola');
  await gioca(page);
  expect((await leggi(page)).campoId).toBe('scatola');
});

test('contro un muro si perde e il record va solo a quel campo', async ({ page }) => {
  await riprendi(page, {
    campoId: 'scatola', punti: 12, serpente: [{ x: 18, y: 10 }, { x: 17, y: 10 }, { x: 16, y: 10 }],
  });
  expect((await unaMossa(page)).stato).toBe('persa');
  await page.clock.runFor(1500);
  await expect(page.locator('#nuovo-record')).toBeVisible();
  const salvati = await page.evaluate(() => JSON.parse(localStorage.getItem('snake.record.v1')));
  expect(Object.keys(salvati)).toEqual(['scatola']);
  expect(salvati.scatola.punti).toBe(12);
});

test('tutti i campi si possono giocare', async ({ page }) => {
  await apri(page);
  for (let i = 0; i < 6; i += 1) {
    await page.locator('#scegli-campo').click();
    await carte(page).nth(i).click();
    await gioca(page);
    for (let m = 0; m < 4; m += 1) expect((await unaMossa(page)).stato, NOMI[i]).toBe('inCorso');
    await page.reload();
    await page.clock.runFor(50);
  }
});
