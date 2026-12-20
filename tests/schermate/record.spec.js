const { test, expect } = require('@playwright/test');
const { apri, leggi, unaMossa, perdi, gioca } = require('./aiuti.js');

const suTelefono = (info) => info.project.name === 'telefono';
const metti = (page, voce, valore) => page.addInitScript(
  ([v, t]) => { if (!localStorage.getItem(v)) localStorage.setItem(v, t); },
  [voce, typeof valore === 'string' ? valore : JSON.stringify(valore)],
);
const record = (punti) => ({ libero: { punti, velocita: 4, data: '2026-12-01' } });

test('la velocità scelta cambia davvero il passo', async ({ page }) => {
  await apri(page);
  const scelta = page.getByLabel('Velocità');
  await expect(scelta).toHaveValue('4');
  const mosse = {};
  for (const v of ['1', '9']) {
    await scelta.fill(v);
    await expect(page.locator('#valore-velocita')).toHaveText(v);
    await gioca(page);
    expect((await leggi(page)).velocita).toBe(Number(v));
    const x = (await leggi(page)).serpente[0].x;
    await page.clock.runFor(650);
    mosse[v] = (await leggi(page)).serpente[0].x - x;
    await page.reload();
    await page.clock.runFor(50);
  }
  expect(mosse[1]).toBe(2);
  expect(mosse[9]).toBeGreaterThanOrEqual(6);
});

test('la velocità si cambia anche con la sola tastiera', async ({ page }, info) => {
  test.skip(suTelefono(info), 'sul telefono non c\'è la tastiera');
  await apri(page);
  await page.getByLabel('Velocità').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#valore-velocita')).toHaveText('5');
});

test('superare il record mostra "Nuovo record" e lo salva', async ({ page }, info) => {
  await metti(page, 'snake.record.v1', record(3));
  await apri(page);
  await expect(page.locator('#record-menu')).toContainText('3');
  await gioca(page);
  await expect(page.locator('#record-partita')).toHaveText('3');
  const p = await perdi(page, suTelefono(info));
  await page.clock.runFor(1500);
  await expect(page.locator('#nuovo-record')).toBeVisible();
  await expect(page.locator('#record-finale')).toHaveText(String(p.punti));
  await page.reload();
  await expect(page.locator('#record-menu')).toContainText(String(p.punti));
});

test('sotto il record non compare "Nuovo record"', async ({ page }, info) => {
  await metti(page, 'snake.record.v1', record(9999));
  await apri(page);
  await gioca(page);
  await perdi(page, suTelefono(info));
  await page.clock.runFor(1500);
  await expect(page.locator('#titolo-fine')).toBeVisible();
  await expect(page.locator('#nuovo-record')).toBeHidden();
  await expect(page.locator('#record-finale')).toHaveText('9999');
});

test('record e scelte restano dopo 10 riaperture', async ({ page }) => {
  await metti(page, 'snake.record.v1', record(77));
  await apri(page);
  await page.getByLabel('Velocità').fill('7');
  for (let i = 0; i < 10; i += 1) {
    await page.reload();
    await expect(page.getByLabel('Velocità')).toHaveValue('7');
    await expect(page.locator('#record-menu')).toContainText('77');
  }
});

test('se non si può salvare avvisa e lascia giocare', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('piena'); }; });
  await apri(page);
  await page.getByLabel('Velocità').fill('6');
  await expect(page.getByRole('status')).toHaveText('Non riesco a salvare su questo dispositivo.');
  await gioca(page);
  expect((await unaMossa(page)).velocita).toBe(6);
});

test('dati rovinati: avvisa e riparte', async ({ page }) => {
  await metti(page, 'snake.record.v1', '{rotto');
  const errori = await apri(page);
  await expect(page.getByRole('status')).toContainText('rovinati');
  await expect(page.locator('#record-menu')).toHaveText('Nessun record');
  expect(errori).toEqual([]);
});

test('azzerare i record chiede conferma', async ({ page }) => {
  await metti(page, 'snake.record.v1', record(42));
  await apri(page);
  await page.getByRole('button', { name: 'Opzioni' }).click();
  await page.getByRole('button', { name: 'Azzera i record' }).click();
  await page.getByRole('button', { name: 'Annulla' }).click();
  await page.locator('#opzioni').getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#record-menu')).toContainText('42');
  await page.getByRole('button', { name: 'Opzioni' }).click();
  await page.getByRole('button', { name: 'Azzera i record' }).click();
  await page.getByRole('button', { name: 'Sì, azzera' }).click();
  await page.locator('#opzioni').getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#record-menu')).toHaveText('Nessun record');
});
