const test = require('node:test');
const assert = require('node:assert/strict');
require('../../gioco/js/campi.js');
require('../../gioco/js/motore.js');

const { motore } = globalThis.Snake;

// Va verso il cibo, prima in orizzontale e poi in verticale: abbastanza per mangiare più volte.
function scegli(p) {
  const testa = p.serpente[0];
  if (p.cibo.x !== testa.x) return p.cibo.x > testa.x ? 'destra' : 'sinistra';
  return p.cibo.y > testa.y ? 'giu' : 'su';
}

function gioca(seme, mosse) {
  let p = motore.nuovaPartita({ campoId: 'libero', velocita: 4, seme });
  for (let i = 0; i < mosse && p.stato === 'inCorso'; i += 1) {
    p = motore.avanza(motore.comanda(p, scegli(p))).partita;
  }
  return p;
}

test('stesso seme e stesse 500 mosse danno la stessa partita', () => {
  for (let seme = 1; seme <= 20; seme += 1) {
    const prima = gioca(seme, 500);
    assert.deepEqual(prima, gioca(seme, 500));
    assert.ok(prima.punti > 0, `seme ${seme}: deve aver mangiato`);
  }
});

test('semi diversi danno partite diverse', () => {
  assert.notDeepEqual(gioca(1, 100), gioca(2, 100));
});
