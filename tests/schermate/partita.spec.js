const { test, expect } = require('@playwright/test');
const { apri, leggi, unaMossa, scorri, gira, perdi, gioca } = require('./aiuti.js');

const suTelefono = (info) => info.project.name === 'telefono';

test('la pagina si apre dal disco senza errori e senza cercare internet', async ({ page }) => {
  const richieste = [];
  page.on('request', (r) => richieste.push(r.url()));
  const errori = await apri(page);
  await expect(page.getByRole('button', { name: 'Gioca', exact: true })).toBeVisible();
  expect(errori).toEqual([]);
  expect(richieste.length).toBeGreaterThan(1);
  expect(richieste.filter((u) => !u.startsWith('file:'))).toEqual([]);
});

test('"Gioca" fa partire il serpente, che si muove da solo', async ({ page }) => {
  await apri(page);
  expect(await leggi(page)).toBeNull();
  await page.getByRole('button', { name: 'Gioca', exact: true }).click();
  await expect(page.locator('#campo')).toBeVisible();
  expect((await leggi(page)).serpente[0]).toEqual({ x: 10, y: 10 });
  expect((await unaMossa(page)).serpente[0]).toEqual({ x: 11, y: 10 });
});

test('sul campo compaiono davvero serpente e cibo', async ({ page }) => {
  await apri(page);
  await page.getByRole('button', { name: 'Gioca', exact: true }).click();
  await page.clock.runFor(32);
  const colori = await page.evaluate(() => {
    const tela = document.querySelector('#campo');
    const penna = tela.getContext('2d');
    const { cibo, serpente } = globalThis.Snake.app.leggiPartita();
    const lato = tela.width / 20;
    const leggiColore = (c) => [...penna.getImageData((c.x + 0.5) * lato, (c.y + 0.55) * lato, 1, 1).data].join();
    const vuota = [...Array(400).keys()].map((i) => ({ x: i % 20, y: Math.floor(i / 20) }))
      .find((c) => Math.abs(c.y - cibo.y) > 2 && Math.abs(c.y - 10) > 2);
    return { cibo: leggiColore(cibo), corpo: leggiColore(serpente[1]), vuoto: leggiColore(vuota) };
  });
  expect(new Set(Object.values(colori)).size).toBe(3);
});

test('frecce e W A S D girano il serpente', async ({ page }, info) => {
  test.skip(suTelefono(info), 'sul telefono non c\'è la tastiera');
  for (const tasti of [['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'], ['w', 'a', 's', 'd']]) {
    await apri(page);
    await gioca(page);
    for (const [i, attesa] of ['su', 'sinistra', 'giu', 'destra'].entries()) {
      await page.keyboard.press(tasti[i]);
      expect((await unaMossa(page)).direzione).toBe(attesa);
    }
    await page.clock.resume();
  }
});

test('il dito gira il serpente e un tocco fermo non fa niente', async ({ page }, info) => {
  test.skip(!suTelefono(info), 'prova del tocco');
  await apri(page);
  await page.getByRole('button', { name: 'Gioca', exact: true }).tap();
  await scorri(page, 'su', 10);
  expect((await unaMossa(page)).direzione).toBe('destra');
  for (const d of ['su', 'sinistra', 'giu', 'destra']) {
    await scorri(page, d);
    expect((await unaMossa(page)).direzione).toBe(d);
  }
});

test('50 cambi di direzione, tutti eseguiti', async ({ page }, info) => {
  await apri(page);
  await page.getByRole('button', { name: 'Gioca', exact: true }).click();
  for (let i = 0; i < 50; i += 1) {
    const d = i % 2 ? 'destra' : 'giu';
    await gira(page, suTelefono(info), d);
    const p = await unaMossa(page);
    expect(p.stato).toBe('inCorso');
    expect(p.direzione, `cambio ${i + 1}`).toBe(d);
  }
});

test('la pagina non si sposta sotto il dito', async ({ page }, info) => {
  test.skip(!suTelefono(info), 'prova del tocco');
  await apri(page);
  await page.getByRole('button', { name: 'Gioca', exact: true }).tap();
  for (const d of ['su', 'giu', 'su']) await scorri(page, d, 300);
  const misure = await page.evaluate(() => ({
    scorsa: window.scrollY,
    zoom: window.visualViewport.scale,
    sborda: document.documentElement.scrollHeight - window.innerHeight,
    tocco: getComputedStyle(document.querySelector('#partita')).touchAction,
  }));
  expect(misure).toEqual({ scorsa: 0, zoom: 1, sborda: 0, tocco: 'none' });
});

test('il campo è quadrato e sta tutto nello schermo', async ({ page }) => {
  await apri(page);
  await page.getByRole('button', { name: 'Gioca', exact: true }).click();
  const r = await page.locator('#campo').boundingBox();
  const schermo = page.viewportSize();
  expect(Math.abs(r.width - r.height)).toBeLessThan(1);
  expect(r.x).toBeGreaterThanOrEqual(0);
  expect(r.y).toBeGreaterThanOrEqual(0);
  expect(r.x + r.width).toBeLessThanOrEqual(schermo.width);
  expect(r.y + r.height).toBeLessThanOrEqual(schermo.height);
});

test('mordersi porta alla fine, con punti e "Rigioca"', async ({ page }, info) => {
  await apri(page);
  await page.getByRole('button', { name: 'Gioca', exact: true }).click();
  const p = await perdi(page, suTelefono(info));
  expect(p.stato).toBe('persa');
  await page.clock.runFor(1500);
  await expect(page.getByRole('heading', { name: 'Partita finita' })).toBeVisible();
  await expect(page.locator('#punti-finali')).toHaveText(String(p.punti));
  await page.getByRole('button', { name: 'Rigioca' }).click();
  const nuova = await leggi(page);
  expect([nuova.stato, nuova.punti, nuova.serpente.length]).toEqual(['inCorso', 0, 3]);
});

test('dalla fine si torna al menu', async ({ page }, info) => {
  await apri(page);
  await page.getByRole('button', { name: 'Gioca', exact: true }).click();
  await perdi(page, suTelefono(info));
  await page.clock.runFor(1500);
  await page.locator('#fine').getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('button', { name: 'Gioca', exact: true })).toBeVisible();
});
