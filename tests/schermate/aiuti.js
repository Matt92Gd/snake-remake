const path = require('node:path');
const { pathToFileURL } = require('node:url');

const PAGINA = pathToFileURL(path.join(__dirname, '../../gioco/index.html')).href;
const MOSSA = 195; // durata di una mossa a velocità 4
const FRECCE = { su: 'ArrowUp', giu: 'ArrowDown', sinistra: 'ArrowLeft', destra: 'ArrowRight' };
const PASSI = { su: [0, -1], giu: [0, 1], sinistra: [-1, 0], destra: [1, 0] };
const OPPOSTE = { su: 'giu', giu: 'su', sinistra: 'destra', destra: 'sinistra' };

// Apre il gioco con l'orologio comandato dal test: le mosse avvengono solo quando lo decide lui.
async function apri(page, seme = 1) {
  const errori = [];
  page.on('pageerror', (e) => errori.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errori.push(m.text()); });
  await page.clock.install({ time: 0 });
  await page.goto(`${PAGINA}?seme=${seme}`);
  await page.clock.pauseAt(1000);
  return errori;
}

const leggi = (page) => page.evaluate(() => globalThis.Snake.app.leggiPartita());

// Fa passare il tempo finché il serpente compie una mossa (o la partita finisce).
async function unaMossa(page) {
  const prima = JSON.stringify((await leggi(page)).serpente);
  for (let i = 0; i < MOSSA / 10 + 4; i += 1) {
    await page.clock.runFor(16);
    const p = await leggi(page);
    if (p.stato !== 'inCorso' || JSON.stringify(p.serpente) !== prima) return p;
  }
  throw new Error('Il serpente non si è mosso');
}

// Scorrimento vero del dito, con gli eventi di tocco del browser.
async function scorri(page, direzione, lunghezza = 60) {
  const cdp = await page.context().newCDPSession(page);
  const [dx, dy] = PASSI[direzione];
  const centro = { x: 200, y: 450 };
  const punto = (q) => [{ x: centro.x + dx * lunghezza * q, y: centro.y + dy * lunghezza * q }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: punto(0) });
  for (const q of [0.25, 0.5, 0.75, 1]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: punto(q) });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

const gira = (page, telefono, direzione) => (
  telefono ? scorri(page, direzione) : page.keyboard.press(FRECCE[direzione]));

// Direzione sicura che avvicina al cibo.
function versoIlCibo(p) {
  const testa = p.serpente[0];
  const occupata = (x, y) => p.serpente.slice(0, -1).some((c) => c.x === x && c.y === y);
  return Object.keys(PASSI)
    .filter((d) => d !== OPPOSTE[p.direzione])
    .map((d) => ({ d, x: (testa.x + PASSI[d][0] + 20) % 20, y: (testa.y + PASSI[d][1] + 20) % 20 }))
    .filter((c) => !occupata(c.x, c.y))
    .sort((a, b) => (Math.abs(a.x - p.cibo.x) + Math.abs(a.y - p.cibo.y))
      - (Math.abs(b.x - p.cibo.x) + Math.abs(b.y - p.cibo.y)))[0].d;
}

// Mangia fino a essere abbastanza lungo, poi gira in tondo finché si morde.
async function perdi(page, telefono) {
  let p = await leggi(page);
  while (p.serpente.length < 6) {
    const d = versoIlCibo(p);
    if (d !== p.direzione) await gira(page, telefono, d);
    p = await unaMossa(page);
  }
  const giro = { su: 'destra', destra: 'giu', giu: 'sinistra', sinistra: 'su' };
  for (let i = 0; i < 8 && p.stato === 'inCorso'; i += 1) {
    await gira(page, telefono, giro[p.direzione]);
    p = await unaMossa(page);
  }
  return p;
}

// Mette un dato nella memoria prima che il gioco si apra (non lo rimette a ogni ricarica).
const metti = (page, voce, valore) => page.addInitScript(
  ([v, t]) => {
    if (sessionStorage.getItem(`messo ${v}`)) return;
    sessionStorage.setItem(`messo ${v}`, 'si');
    localStorage.setItem(v, t);
  },
  [voce, typeof valore === 'string' ? valore : JSON.stringify(valore)],
);

// Una partita in pausa pronta da riprendere: serpente al centro, verso destra.
const partitaPronta = (modifiche = {}) => ({
  campoId: 'libero',
  velocita: 4,
  serpente: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }],
  direzione: 'destra',
  comandi: [],
  cibo: { x: 2, y: 2 },
  bonus: null,
  cibiVersoBonus: 0,
  punti: 0,
  caso: 1,
  stato: 'inCorso',
  ...modifiche,
});

// Apre il gioco e riprende la partita indicata, passando dal conto di 3 secondi.
async function riprendi(page, modifiche) {
  await metti(page, 'snake.partita.v1', partitaPronta(modifiche));
  const errori = await apri(page);
  await page.locator('#riprendi').click();
  await page.clock.runFor(3000);
  return errori;
}

const premiGioca = (page) => page.getByRole('button', { name: 'Gioca', exact: true }).click();

// Inizia una partita nuova, confermando se ce n'è una in pausa (succede dopo una ricarica).
async function gioca(page) {
  await premiGioca(page);
  const si = page.getByRole('button', { name: 'Sì, nuova partita' });
  if (await si.isVisible()) await si.click();
}

module.exports = {
  apri, leggi, unaMossa, scorri, gira, perdi, metti, partitaPronta, riprendi, premiGioca, gioca,
};
