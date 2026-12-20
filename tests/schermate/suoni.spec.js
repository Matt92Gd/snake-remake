const { test, expect } = require('@playwright/test');
const { apri, unaMossa, metti, riprendi } = require('./aiuti.js');

// Registra note e vibrazioni al posto dell'altoparlante.
const ascolta = (page) => page.addInitScript(() => {
  globalThis.note = [];
  globalThis.vibrazioni = [];
  const parametro = (segna) => ({
    setValueAtTime: (v) => segna(v), exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {},
  });
  globalThis.AudioContext = class {
    constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; }

    resume() { return Promise.resolve(); }

    createGain() { return { gain: parametro(() => {}), connect() {} }; }

    createOscillator() {
      return { frequency: parametro((v) => globalThis.note.push(v)), connect() {}, start() {}, stop() {} };
    }
  };
  Object.defineProperty(navigator, 'vibrate', { value: (v) => globalThis.vibrazioni.push(v) });
});
const sentito = (page) => page.evaluate(() => {
  const nomi = Object.entries(globalThis.Snake.suoni.melodie)
    .filter(([, m]) => m.note.map((n) => n[0]).join() === globalThis.note.join()).map(([n]) => n);
  const esito = { nomi, note: globalThis.note.length, vibrazioni: globalThis.vibrazioni.length };
  globalThis.note = [];
  globalThis.vibrazioni = [];
  return esito;
});
const CASI = {
  cibo: { cibo: { x: 11, y: 10 } },
  bonus: { cibiVersoBonus: 5, bonus: { x: 11, y: 10, mosseRimaste: 9 } },
  fine: { campoId: 'scatola', serpente: [{ x: 18, y: 10 }, { x: 17, y: 10 }, { x: 16, y: 10 }] },
};

for (const [nome, partita] of Object.entries(CASI)) {
  test(`suono e vibrazione giusti: ${nome}`, async ({ page }) => {
    await ascolta(page);
    await riprendi(page, partita);
    await sentito(page);
    await unaMossa(page);
    const s = await sentito(page);
    expect(s.nomi).toEqual([nome]);
    expect(s.vibrazioni).toBe(1);
  });
}

test('il nuovo record ha il suo suono', async ({ page }) => {
  await ascolta(page);
  await riprendi(page, { ...CASI.fine, punti: 8 });
  await unaMossa(page);
  await sentito(page);
  await page.clock.runFor(1500);
  expect((await sentito(page)).nomi).toEqual(['record']);
});

test('spenti nelle Opzioni, restano spenti anche dopo la riapertura', async ({ page }) => {
  await ascolta(page);
  await metti(page, 'snake.preferenze.v1', { suoni: false, vibrazione: false });
  await riprendi(page, CASI.cibo);
  await unaMossa(page);
  expect(await sentito(page)).toEqual({ nomi: [], note: 0, vibrazioni: 0 });
});

test('gli interruttori salvano la scelta', async ({ page }, info) => {
  await apri(page);
  await page.locator('#vai-opzioni').click();
  await page.getByRole('checkbox', { name: 'Suoni' }).uncheck();
  if (info.project.name === 'telefono') await page.getByRole('checkbox', { name: 'Vibrazione' }).uncheck();
  await page.reload();
  const p = await page.evaluate(() => JSON.parse(localStorage.getItem('snake.preferenze.v1')));
  expect([p.suoni, p.vibrazione]).toEqual([false, info.project.name !== 'telefono']);
  await page.locator('#vai-opzioni').click();
  await expect(page.getByRole('checkbox', { name: 'Suoni' })).not.toBeChecked();
});

test('senza audio e vibrazione il gioco va avanti', async ({ page }) => {
  await page.addInitScript(() => {
    globalThis.AudioContext = class { constructor() { throw new Error('niente audio'); } };
    Object.defineProperty(navigator, 'vibrate', { value: undefined });
  });
  const errori = await riprendi(page, CASI.cibo);
  expect((await unaMossa(page)).punti).toBe(4);
  expect((await unaMossa(page)).stato).toBe('inCorso');
  expect(errori).toEqual([]);
});
