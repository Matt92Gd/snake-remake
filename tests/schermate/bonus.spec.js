const { test, expect } = require('@playwright/test');
const { apri, unaMossa, riprendi } = require('./aiuti.js');

const tempo = (page) => page.locator('#tempo-bonus');
const colorati = (page, c) => page.evaluate(({ x, y }) => {
  const tela = document.querySelector('#campo');
  const l = tela.width / 20;
  const { data } = tela.getContext('2d').getImageData(x * l + 1, y * l + 1, l - 2, l - 2);
  const visti = new Set();
  for (let i = 0; i < data.length; i += 4) visti.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
  return visti.size;
}, c);

test('al quinto cibo compare l\'animaletto con il tempo rimasto', async ({ page }) => {
  await riprendi(page, { cibiVersoBonus: 4, cibo: { x: 11, y: 10 } });
  await expect(tempo(page)).toBeHidden();
  const p = await unaMossa(page);
  expect(p.bonus.mosseRimaste).toBe(30);
  await expect(tempo(page)).toBeVisible();
  await expect(tempo(page)).toContainText('30');
  await page.clock.runFor(32);
  expect(await colorati(page, p.bonus)).toBeGreaterThan(1);
  await unaMossa(page);
  await expect(tempo(page)).toContainText('29');
});

test('prenderlo aggiorna i punti e toglie il tempo', async ({ page }) => {
  await riprendi(page, { cibiVersoBonus: 5, bonus: { x: 11, y: 10, mosseRimaste: 10 } });
  await expect(tempo(page)).toContainText('10');
  const p = await unaMossa(page);
  expect(p.punti).toBe(29);
  expect(p.serpente).toHaveLength(3);
  await expect(page.locator('#punti')).toHaveText('29');
  await expect(tempo(page)).toBeHidden();
});

test('se scappa, sparisce senza dare punti', async ({ page }) => {
  await riprendi(page, { cibiVersoBonus: 5, bonus: { x: 1, y: 1, mosseRimaste: 2 } });
  expect((await unaMossa(page)).bonus.mosseRimaste).toBe(1);
  expect((await unaMossa(page)).bonus).toBeNull();
  await expect(tempo(page)).toBeHidden();
  await expect(page.locator('#punti')).toHaveText('0');
});

test('nei due temi serpente, cibo, animaletto e muro hanno forme diverse', async ({ page }) => {
  await apri(page);
  for (const tema of ['moderno', 'classico']) {
    const forme = await page.evaluate((t) => {
        const tela = document.createElement('canvas');
        tela.width = 800;
        tela.height = 800;
        const { muri } = globalThis.Snake.campi.trova('scatola');
        globalThis.Snake.disegno.crea(tela).disegna({
          partita: {
            campoId: 'scatola', serpente: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }],
            cibo: { x: 4, y: 4 }, bonus: { x: 14, y: 4, mosseRimaste: 9 }, stato: 'inCorso',
          },
          codaPrecedente: null, pasto: null, istante: 0, t: 1, tema: t, menoAnimazioni: true,
        });
        const penna = tela.getContext('2d');
        // Sagoma: per ogni punto della casella, se è diverso dall'angolo di una casella vuota uguale.
        const sagoma = (c, vuota) => {
          const a = penna.getImageData(c.x * 40, c.y * 40, 40, 40).data;
          const b = penna.getImageData(vuota.x * 40, vuota.y * 40, 40, 40).data;
          let s = '';
          for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) > 30 ? '#' : '.';
          return s;
        };
        return [[{ x: 8, y: 10 }, { x: 8, y: 14 }], [{ x: 4, y: 4 }, { x: 4, y: 6 }],
          [{ x: 14, y: 4 }, { x: 14, y: 6 }], [muri[4], { x: 4, y: 6 }]].map(([c, v]) => sagoma(c, v));
    }, tema);
    for (const f of forme) expect(f).toContain('#');
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) {
        const diversi = [...forme[i]].filter((v, k) => v !== forme[j][k]).length;
        expect(diversi, `${tema}: forme ${i} e ${j}`).toBeGreaterThan(160);
      }
    }
  }
});
