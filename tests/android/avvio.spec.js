const { test, expect } = require('@playwright/test');
const {
  APP, APK, TELEFONO_VERO, trovaDispositivo, comando, controllaInPrimoPiano, apriApp, chiudiApp, leggi,
} = require('./aiuti.js');

let dispositivo;

test.beforeAll(async () => {
  dispositivo = await trovaDispositivo();
  await dispositivo.installApk(APK);
});

test.beforeEach(async () => {
  await comando(dispositivo, `pm clear ${APP}`);
});

test.afterAll(async () => {
  if (dispositivo) await dispositivo.close();
});

// Dito vero, dal sistema Android: si parte dal centro dello schermo.
async function scorri(dx, dy) {
  await controllaInPrimoPiano(dispositivo);
  const [, l, a] = /(\d+)x(\d+)/.exec(await comando(dispositivo, 'wm size'));
  const x = Math.round(l / 2);
  const y = Math.round(a / 2);
  await comando(dispositivo, `input swipe ${x} ${y} ${x + dx} ${y + dy} 60`);
}

test('si apre e si gioca con il dito', async () => {
  const pagina = await apriApp(dispositivo);
  await pagina.locator('#gioca').click();
  expect((await leggi(pagina)).stato).toBe('inCorso');
  for (const [direzione, dx, dy] of [['su', 0, -300], ['sinistra', -300, 0], ['giu', 0, 300], ['destra', 300, 0]]) {
    await scorri(dx, dy);
    await expect.poll(async () => (await leggi(pagina)).direzione).toBe(direzione);
  }
});

test('un dato salvato resta dopo la chiusura completa', async () => {
  let pagina = await apriApp(dispositivo);
  await pagina.evaluate(() => localStorage.setItem('prova', 'resto qui'));
  await controllaInPrimoPiano(dispositivo);
  await comando(dispositivo, 'input keyevent KEYCODE_HOME');
  await new Promise((r) => { setTimeout(r, 1000); });
  await chiudiApp(dispositivo);
  expect(await comando(dispositivo, `pidof ${APP} || echo chiusa`)).toBe('chiusa');
  pagina = await apriApp(dispositivo);
  expect(await pagina.evaluate(() => localStorage.getItem('prova'))).toBe('resto qui');
});

test('unico permesso la vibrazione, niente internet', async () => {
  const dati = await comando(dispositivo, `dumpsys package ${APP}`);
  const richiesti = /requested permissions:\s*\n([\s\S]*?)\n\s*install permissions:/.exec(dati)[1];
  expect(richiesti.split('\n').map((r) => r.trim().split(':')[0])).toEqual(['android.permission.VIBRATE']);
  const pagina = await apriApp(dispositivo);
  const uscita = await pagina.evaluate(() => fetch('https://example.com').then(() => 'uscito', () => 'bloccato'));
  expect(uscita).toBe('bloccato');
});

test('funziona anche in modalità aereo', async () => {
  test.skip(TELEFONO_VERO, 'sul telefono vero non si cambiano le impostazioni: si prova a mano');
  await comando(dispositivo, 'cmd connectivity airplane-mode enable');
  try {
    const pagina = await apriApp(dispositivo);
    await pagina.locator('#gioca').click();
    await expect.poll(async () => (await leggi(pagina)).serpente[0].x).toBeGreaterThan(11);
  } finally {
    await comando(dispositivo, 'cmd connectivity airplane-mode disable');
  }
});
