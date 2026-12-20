const test = require('node:test');
const assert = require('node:assert/strict');
require('../../gioco/js/campi.js');

const { campi } = globalThis.Snake;

test('il campo libero è di 20 per 20 e non ha muri', () => {
  assert.equal(campi.lato, 20);
  const libero = campi.trova('libero');
  assert.equal(libero.nome, 'Campo libero');
  assert.deepEqual(libero.muri, []);
});

test('ogni campo ha una partenza valida', () => {
  assert.ok(campi.tutti().length >= 1);
  for (const campo of campi.tutti()) {
    const { x, y, direzione } = campo.partenza;
    assert.ok(Number.isInteger(x) && x >= 0 && x < campi.lato, campo.id);
    assert.ok(Number.isInteger(y) && y >= 0 && y < campi.lato, campo.id);
    assert.ok(['su', 'giu', 'sinistra', 'destra'].includes(direzione), campo.id);
  }
});

test('un campo inesistente dà un errore chiaro', () => {
  assert.throws(() => campi.trova('luna'), /Campo inesistente: luna/);
});

const { lato } = campi;
const PASSI = { su: [0, -1], giu: [0, 1], sinistra: [-1, 0], destra: [1, 0] };
const numero = (x, y) => ((y + lato) % lato) * lato + ((x + lato) % lato);
const vicine = (n) => Object.values(PASSI).map(([dx, dy]) => numero((n % lato) + dx, Math.floor(n / lato) + dy));

test('ci sono 6 campi, tutti diversi', () => {
  const tutti = campi.tutti();
  assert.deepEqual(tutti.map((c) => c.id), ['libero', 'scatola', 'croce', 'corridoi', 'stanze', 'isole']);
  assert.deepEqual(tutti.map((c) => c.nome), ['Campo libero', 'Scatola', 'Croce', 'Corridoi', 'Stanze', 'Isole']);
  const disegni = tutti.map((c) => c.muri.map((m) => numero(m.x, m.y)).sort((a, b) => a - b).join());
  assert.equal(new Set(disegni).size, 6);
});

test('muri dentro il campo e senza doppioni', () => {
  for (const { id, muri } of campi.tutti()) {
    for (const { x, y } of muri) assert.ok(x >= 0 && x < lato && y >= 0 && y < lato, id);
    assert.equal(new Set(muri.map((m) => numero(m.x, m.y))).size, muri.length, id);
  }
});

test('caselle libere tutte collegate e senza vicoli ciechi', () => {
  for (const { id, muri } of campi.tutti()) {
    const pieni = new Set(muri.map((m) => numero(m.x, m.y)));
    const libere = [...Array(lato * lato).keys()].filter((n) => !pieni.has(n));
    const viste = new Set([libere[0]]);
    for (const n of viste) for (const v of vicine(n)) if (!pieni.has(v)) viste.add(v);
    assert.equal(viste.size, libere.length, `${id}: caselle irraggiungibili`);
    for (const n of libere) {
      assert.ok(vicine(n).filter((v) => !pieni.has(v)).length >= 2, `${id}: vicolo cieco in ${n % lato},${Math.floor(n / lato)}`);
    }
  }
});

test('alla partenza serpente e 5 caselle davanti sono liberi', () => {
  for (const { id, muri, partenza } of campi.tutti()) {
    const pieni = new Set(muri.map((m) => numero(m.x, m.y)));
    const [dx, dy] = PASSI[partenza.direzione];
    for (let i = -2; i <= 5; i += 1) assert.ok(!pieni.has(numero(partenza.x + dx * i, partenza.y + dy * i)), `${id}: ${i}`);
  }
});

test('la scatola è chiusa sui quattro lati, gli altri campi hanno aperture', () => {
  const bordo = [...Array(lato * lato).keys()].filter((n) => [0, lato - 1].includes(n % lato) || [0, lato - 1].includes(Math.floor(n / lato)));
  for (const { id, muri } of campi.tutti()) {
    const pieni = new Set(muri.map((m) => numero(m.x, m.y)));
    assert.equal(bordo.every((n) => pieni.has(n)), id === 'scatola', id);
  }
});

test('contro un muro si perde, dalle aperture si passa', () => {
  require('../../gioco/js/motore.js');
  const { motore } = globalThis.Snake;
  const vai = (campoId, serpente, direzione) => motore.avanza({
    ...motore.nuovaPartita({ campoId, velocita: 1, seme: 1 }), serpente, direzione, cibo: { x: 1, y: 18 },
  }).partita;
  const scontro = vai('scatola', [{ x: 18, y: 5 }, { x: 17, y: 5 }, { x: 16, y: 5 }], 'destra');
  assert.equal(scontro.stato, 'persa');
  const passaggio = vai('stanze', [{ x: 19, y: 5 }, { x: 18, y: 5 }, { x: 17, y: 5 }], 'destra');
  assert.equal(passaggio.stato, 'inCorso');
  assert.deepEqual(passaggio.serpente[0], { x: 0, y: 5 });
});
