const { test, expect } = require('@playwright/test');
const { simula } = require('./simula.js');
const { APP, APK, trovaDispositivo, comando, apriApp, chiudiApp } = require('./aiuti.js');

let dispositivo;

test.beforeAll(async () => {
  dispositivo = await trovaDispositivo();
  await dispositivo.installApk(APK);
  await comando(dispositivo, `pm clear ${APP}`);
});

test.afterAll(async () => {
  if (!dispositivo) return;
  await comando(dispositivo, `pm clear ${APP}`); // via il record finto di questo test
  await dispositivo.close();
});

test('tema, velocità e record restano dopo la chiusura completa', async () => {
  let pagina = await apriApp(dispositivo);
  await pagina.locator('#velocita').fill('8');
  await pagina.locator('[data-vai="opzioni"]').click();
  await pagina.locator('input[value="classico"]').check();
  await pagina.evaluate(() => localStorage.setItem(
    'snake.record.v1', JSON.stringify({ libero: { punti: 88, velocita: 8, data: '2026-12-20' } }),
  ));
  // Chiusura brusca, un secondo dopo l'ultima scelta.
  await new Promise((r) => { setTimeout(r, 1000); });
  await chiudiApp(dispositivo);
  pagina = await apriApp(dispositivo);
  await expect(pagina.locator('#velocita')).toHaveValue('8');
  await expect(pagina.locator('#record-menu')).toContainText('88');
  expect(await pagina.evaluate(() => document.documentElement.dataset.tema)).toBe('classico');
  await expect(pagina.locator('#avviso')).toBeHidden();
});

test('stesse mosse, stessa partita sul PC e sul telefono', async () => {
  require('../../gioco/js/campi.js');
  require('../../gioco/js/motore.js');
  const pagina = await apriApp(dispositivo);
  const sulTelefono = await pagina.evaluate(simula);
  expect(sulTelefono).toEqual(simula());
  expect(sulTelefono.length).toBe(6);
  expect(Math.max(...sulTelefono.map((p) => p.punti))).toBeGreaterThan(0);
});
