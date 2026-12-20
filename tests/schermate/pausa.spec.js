const { test, expect } = require('@playwright/test');
const { apri, leggi, unaMossa, metti, partitaPronta, riprendi, premiGioca, gioca } = require('./aiuti.js');

const suTelefono = (info) => info.project.name === 'telefono';
const pannello = (page) => page.locator('#pausa');
const conto = (page) => page.locator('#conto');
const salvata = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('snake.partita.v1')));
const indietro = (page) => page.evaluate(() => globalThis.Snake.app.indietro());
const nascondi = (page) => page.evaluate(() => {
  Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
  document.dispatchEvent(new Event('visibilitychange'));
});

async function ferma(page) {
  await expect(pannello(page)).toBeVisible();
  const prima = await leggi(page);
  await page.clock.runFor(4000);
  expect(await leggi(page)).toEqual(prima);
  return prima;
}

test('il tasto Pausa ferma tutto, anche il tempo dell\'animaletto, e si riprende dopo 3, 2, 1', async ({ page }) => {
  await riprendi(page, { cibiVersoBonus: 5, bonus: { x: 1, y: 1, mosseRimaste: 20 } });
  await unaMossa(page);
  await page.locator('#metti-pausa').click();
  const p = await ferma(page);
  expect(p.bonus.mosseRimaste).toBe(19);
  expect(await salvata(page)).toEqual(p);
  await pannello(page).getByRole('button', { name: 'Riprendi' }).click();
  await expect(pannello(page)).toBeHidden();
  for (const n of ['3', '2', '1']) {
    await expect(conto(page)).toHaveText(n);
    expect(await leggi(page)).toEqual(p);
    await page.clock.runFor(1000);
  }
  await expect(conto(page)).toBeHidden();
  // Nessuna mossa recuperata: si riparte da una sola.
  expect((await unaMossa(page)).bonus.mosseRimaste).toBe(18);
});

test('Spazio, P ed Esc mettono in pausa; Spazio e P riprendono', async ({ page }, info) => {
  test.skip(suTelefono(info), 'sul telefono non c\'è la tastiera');
  await apri(page);
  await gioca(page);
  for (const tasto of ['Space', 'p', 'Escape']) {
    await page.keyboard.press(tasto);
    await ferma(page);
    await page.keyboard.press(tasto === 'Escape' ? 'p' : tasto);
    await expect(conto(page)).toBeVisible();
    await page.clock.runFor(3000);
    expect((await unaMossa(page)).stato).toBe('inCorso');
  }
});

test('in secondo piano va in pausa da solo', async ({ page }) => {
  await apri(page);
  await gioca(page);
  await nascondi(page);
  expect(await salvata(page)).toEqual(await ferma(page));
});

test('anche cambiando finestra', async ({ page }) => {
  await apri(page);
  await gioca(page);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await ferma(page);
});

test('se lo schermo cambia forma va in pausa e il campo resta intero', async ({ page }, info) => {
  await apri(page);
  await gioca(page);
  const misura = suTelefono(info) ? { width: 892, height: 412 } : { width: 700, height: 500 };
  await page.setViewportSize(misura);
  await ferma(page);
  const r = await page.locator('#campo').boundingBox();
  expect(Math.abs(r.width - r.height)).toBeLessThan(1);
  expect(r.y).toBeGreaterThanOrEqual(0);
  expect(r.x + r.width).toBeLessThanOrEqual(misura.width);
  expect(r.y + r.height).toBeLessThanOrEqual(misura.height);
  const tela = await page.evaluate(() => {
    const t = document.querySelector('#campo');
    return Math.abs(t.width - t.clientWidth * devicePixelRatio);
  });
  expect(tela).toBeLessThanOrEqual(1);
});

test('interrotto durante il conto, torna in pausa', async ({ page }) => {
  await metti(page, 'snake.partita.v1', partitaPronta());
  await apri(page);
  await page.locator('#riprendi').click();
  await page.clock.runFor(1500);
  await expect(conto(page)).toHaveText('2');
  await nascondi(page);
  await expect(conto(page)).toBeHidden();
  await ferma(page);
});

test('"Riprendi" dopo aver chiuso e riaperto il gioco', async ({ page }) => {
  await apri(page);
  await expect(page.locator('#riprendi')).toBeHidden();
  await gioca(page);
  await unaMossa(page);
  await page.locator('#metti-pausa').click();
  const p = await leggi(page);
  await page.reload();
  await page.clock.runFor(50);
  await expect(page.locator('#riprendi')).toBeFocused();
  await page.locator('#riprendi').click();
  // Il numero non copre il campo.
  expect(await conto(page).evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  expect(await leggi(page)).toEqual(p);
  await page.clock.runFor(3000);
  expect((await unaMossa(page)).serpente[0].x).toBe(p.serpente[0].x + 1);
});

test('una nuova partita chiede conferma se ce n\'è una in pausa', async ({ page }) => {
  const pronta = partitaPronta({ punti: 40 });
  await metti(page, 'snake.partita.v1', pronta);
  await apri(page);
  await premiGioca(page);
  await page.getByRole('button', { name: 'Annulla' }).click();
  expect(await salvata(page)).toEqual(pronta);
  await premiGioca(page);
  await page.getByRole('button', { name: 'Sì, nuova partita' }).click();
  expect((await leggi(page)).punti).toBe(0);
  expect(await salvata(page)).toBeNull();
});

test('abbandonare chiede conferma e cancella la partita', async ({ page }) => {
  await apri(page);
  await gioca(page);
  await page.locator('#metti-pausa').click();
  await page.getByRole('button', { name: 'Abbandona' }).click();
  await page.getByRole('button', { name: 'Sì, abbandona' }).click();
  await expect(page.locator('#gioca')).toBeVisible();
  await expect(page.locator('#riprendi')).toBeHidden();
  expect(await salvata(page)).toBeNull();
});

test('finita la partita non c\'è più niente da riprendere', async ({ page }) => {
  await riprendi(page, {
    campoId: 'scatola', serpente: [{ x: 18, y: 10 }, { x: 17, y: 10 }, { x: 16, y: 10 }],
  });
  await unaMossa(page);
  expect(await salvata(page)).toBeNull();
  await page.clock.runFor(1500);
  await page.locator('#fine').getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#riprendi')).toBeHidden();
});

test('Indietro: partita, pausa, menu, uscita; dalle altre schermate al menu', async ({ page }) => {
  await apri(page);
  await gioca(page);
  expect(await indietro(page)).toBe(true);
  await expect(pannello(page)).toBeVisible();
  expect(await indietro(page)).toBe(true);
  await expect(page.locator('#riprendi')).toBeVisible();
  expect(await indietro(page)).toBe(false);
  for (const [tasto, schermata] of [['#scegli-campo', '#campi'], ['#vai-opzioni', '#opzioni']]) {
    await page.locator(tasto).click();
    await expect(page.locator(schermata)).toBeVisible();
    expect(await indietro(page)).toBe(true);
    await expect(page.locator('#menu')).toBeVisible();
  }
  await premiGioca(page);
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await indietro(page)).toBe(true);
  await expect(page.getByRole('dialog')).toBeHidden();
});
