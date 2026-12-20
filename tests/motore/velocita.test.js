const test = require('node:test');
const assert = require('node:assert/strict');
require('../../gioco/js/campi.js');
require('../../gioco/js/motore.js');

const { motore } = globalThis.Snake;

test('9 livelli, ognuno più rapido del precedente', () => {
  const tempi = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(motore.millisecondiPerMossa);
  assert.deepEqual(tempi, [300, 260, 225, 195, 170, 145, 125, 105, 90]);
  for (let i = 1; i < tempi.length; i += 1) assert.ok(tempi[i] < tempi[i - 1]);
});

test('un cibo vale quanto la velocità, a tutti i livelli', () => {
  for (let velocita = 1; velocita <= 9; velocita += 1) {
    const p = { ...motore.nuovaPartita({ campoId: 'libero', velocita, seme: 1 }), cibo: { x: 11, y: 10 } };
    const dopo = motore.avanza(p).partita;
    assert.equal(dopo.punti, velocita);
    assert.equal(dopo.velocita, velocita);
  }
});
