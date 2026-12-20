const { test, expect } = require('@playwright/test');
const { apri, leggi, unaMossa, gira, perdi, gioca } = require('./aiuti.js');

const suTelefono = (info) => info.project.name === 'telefono';
const tema = (page) => page.evaluate(() => document.documentElement.dataset.tema);

async function scegli(page, nome) {
  await page.getByRole('button', { name: 'Opzioni' }).click();
  await page.getByRole('radio', { name: nome }).check();
  await page.locator('#opzioni').getByRole('button', { name: 'Menu' }).click();
}

// Colori diversi presenti sul campo.
const colori = (page) => page.evaluate(() => {
  const tela = document.querySelector('#campo');
  const { data } = tela.getContext('2d').getImageData(0, 0, tela.width, tela.height);
  const visti = new Set();
  for (let i = 0; i < data.length; i += 4) visti.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
  return visti.size;
});

test('moderno al primo avvio; il classico resta dopo la riapertura', async ({ page }) => {
  await apri(page);
  expect(await tema(page)).toBe('moderno');
  await scegli(page, 'Classico');
  expect(await tema(page)).toBe('classico');
  await page.reload();
  expect(await tema(page)).toBe('classico');
  await scegli(page, 'Moderno');
  expect(await tema(page)).toBe('moderno');
});

test('il classico usa solo due colori, senza sfumature', async ({ page }) => {
  await apri(page);
  await scegli(page, 'Classico');
  await gioca(page);
  await unaMossa(page);
  await page.clock.runFor(60);
  expect(await colori(page)).toBe(2);
});

test('nel classico il serpente va a scatti, nel moderno scorre', async ({ page }) => {
  const foto = () => page.evaluate(() => document.querySelector('#campo').toDataURL());
  await apri(page);
  for (const [nome, uguali] of [['Moderno', false], ['Classico', true]]) {
    await scegli(page, nome);
    await gioca(page);
    await unaMossa(page);
    const prima = await foto();
    await page.clock.runFor(64);
    expect((await foto()) === prima, nome).toBe(uguali);
    await page.reload();
    await page.clock.runFor(50);
  }
});

test('stesse mosse, stessi punti nei due temi', async ({ page }, info) => {
  const esiti = [];
  await apri(page, 5);
  for (const nome of ['Moderno', 'Classico']) {
    await scegli(page, nome);
    await gioca(page);
    esiti.push(await perdi(page, suTelefono(info)));
    await page.reload();
    await page.clock.runFor(50);
  }
  expect(esiti[0].punti).toBeGreaterThan(0);
  expect(esiti[1]).toEqual(esiti[0]);
});

test('testi leggibili: contrasto di almeno 4,5 a 1', async ({ page }) => {
  await apri(page);
  for (const nome of ['Moderno', 'Classico']) {
    await scegli(page, nome);
    const deboli = await page.evaluate(() => {
      const numeri = (c) => c.match(/[\d.]+/g).map(Number);
      const luce = (c) => {
        const [r, g, b] = numeri(c).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const fondo = (e) => {
        for (let n = e; n; n = n.parentElement) {
          const c = getComputedStyle(n).backgroundColor;
          const v = numeri(c);
          if (v.length === 3 || v[3] === 1) return c;
        }
        return 'rgb(255, 255, 255)';
      };
      const conTesto = [...document.body.querySelectorAll('*')].filter((e) => !['SCRIPT', 'CANVAS'].includes(e.tagName)
        && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
      if (conTesto.length < 15) return ['troppi pochi testi controllati'];
      return conTesto.map((e) => {
        const [a, b] = [luce(getComputedStyle(e).color), luce(fondo(e))].sort((x, y) => y - x);
        return { testo: e.textContent.trim().slice(0, 30), contrasto: (a + 0.05) / (b + 0.05) };
      }).filter((r) => r.contrasto < 4.5);
    });
    expect(deboli, nome).toEqual([]);
  }
});

test('gli effetti spariscono se il dispositivo chiede meno animazioni', async ({ page }, info) => {
  for (const [scelta, attesi] of [['no-preference', true], ['reduce', false]]) {
    await page.emulateMedia({ reducedMotion: scelta });
    if (scelta === 'no-preference') await apri(page);
    else { await page.reload(); await page.clock.runFor(50); }
    await gioca(page);
    let visti = 0;
    let p = await leggi(page);
    for (let i = 0; i < 60 && p.punti === 0; i += 1) {
      const testa = p.serpente[0];
      const d = p.cibo.y !== testa.y ? (p.cibo.y > testa.y ? 'giu' : 'su') : (p.cibo.x > testa.x ? 'destra' : 'sinistra');
      await gira(page, suTelefono(info), d);
      p = await unaMossa(page);
    }
    expect(p.punti).toBeGreaterThan(0);
    for (let i = 0; i < 10; i += 1) {
      await page.clock.runFor(16);
      visti = Math.max(visti, await page.evaluate(() => globalThis.Snake.app.contaEffetti()));
    }
    expect(visti > 0, scelta).toBe(attesi);
  }
});
