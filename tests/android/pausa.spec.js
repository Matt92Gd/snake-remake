const { test, expect } = require('@playwright/test');
const {
  APP, APK, TELEFONO_VERO, trovaDispositivo, comando, controllaInPrimoPiano, apriApp, leggi,
} = require('./aiuti.js');

let dispositivo;
const attendi = (ms) => new Promise((r) => { setTimeout(r, ms); });
const inPrimoPiano = async () => (await comando(dispositivo, 'dumpsys window | grep mCurrentFocus')).includes(`${APP}/`);

async function tasto(nome) {
  await controllaInPrimoPiano(dispositivo);
  await comando(dispositivo, `input keyevent ${nome}`);
}

async function inizia() {
  const pagina = await apriApp(dispositivo);
  await pagina.locator('#gioca').click();
  await expect.poll(async () => (await leggi(pagina)).serpente[0].x).toBeGreaterThan(10);
  return pagina;
}

test.beforeAll(async () => {
  dispositivo = await trovaDispositivo();
  await dispositivo.installApk(APK);
});

test.beforeEach(async () => {
  await comando(dispositivo, `pm clear ${APP}`);
});

test.afterAll(async () => {
  if (!dispositivo) return;
  await comando(dispositivo, `pm clear ${APP}`);
  await dispositivo.close();
});

test('Home e ritorno: partita in pausa, poi conto e si riparte', async () => {
  const pagina = await inizia();
  await tasto('KEYCODE_HOME');
  await expect.poll(inPrimoPiano).toBe(false);
  await attendi(500);
  const ferma = await leggi(pagina);
  await apriApp(dispositivo);
  await expect(pagina.locator('#pausa')).toBeVisible();
  await attendi(700);
  expect(await leggi(pagina)).toEqual(ferma);
  await pagina.locator('#continua').click();
  await expect(pagina.locator('#conto')).toBeVisible();
  await expect.poll(async () => (await leggi(pagina)).serpente[0]).not.toEqual(ferma.serpente[0]);
});

test('Indietro: pausa, menu, poi secondo piano', async () => {
  const pagina = await inizia();
  await tasto('KEYCODE_BACK');
  await expect(pagina.locator('#pausa')).toBeVisible();
  await tasto('KEYCODE_BACK');
  await expect(pagina.locator('#riprendi')).toBeVisible();
  await pagina.locator('#vai-opzioni').click();
  await tasto('KEYCODE_BACK');
  await expect(pagina.locator('#menu')).toBeVisible();
  expect(await inPrimoPiano()).toBe(true);
  await tasto('KEYCODE_BACK');
  await expect.poll(inPrimoPiano).toBe(false);
});

test('chiusa dal sistema in secondo piano, la partita si riprende', async () => {
  let pagina = await inizia();
  await tasto('KEYCODE_HOME');
  await expect.poll(inPrimoPiano).toBe(false);
  await attendi(1500);
  const ferma = await leggi(pagina);
  await comando(dispositivo, `am kill ${APP}`);
  await expect.poll(() => comando(dispositivo, `pidof ${APP} || echo chiusa`)).toBe('chiusa');
  pagina = await apriApp(dispositivo);
  await pagina.locator('#riprendi').click();
  expect(await leggi(pagina)).toEqual(ferma);
});

test('ruotare il telefono mette in pausa senza riavviare', async () => {
  test.skip(TELEFONO_VERO, 'sul telefono vero non si cambiano le impostazioni: si prova a mano');
  const pagina = await inizia();
  await comando(dispositivo, 'cmd window user-rotation lock 1');
  try {
    await expect(pagina.locator('#pausa')).toBeVisible();
    expect((await leggi(pagina)).stato).toBe('inCorso');
  } finally {
    await comando(dispositivo, 'cmd window user-rotation free');
  }
});
