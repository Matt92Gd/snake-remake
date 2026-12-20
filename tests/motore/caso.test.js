const test = require('node:test');
const assert = require('node:assert/strict');
require('../../gioco/js/campi.js');
require('../../gioco/js/motore.js');

const { caso } = globalThis.Snake;

function sequenza(seme, quanti, limite) {
  let stato = caso.crea(seme);
  const valori = [];
  for (let i = 0; i < quanti; i += 1) {
    const esito = caso.prossimo(stato, limite);
    stato = esito.stato;
    valori.push(esito.valore);
  }
  return valori;
}

test('stesso seme, stessa sequenza', () => {
  assert.deepEqual(sequenza(42, 100, 400), sequenza(42, 100, 400));
});

test('semi diversi, sequenze diverse', () => {
  assert.notDeepEqual(sequenza(1, 20, 400), sequenza(2, 20, 400));
});

test('i valori restano nei limiti e li coprono tutti', () => {
  const valori = sequenza(7, 2000, 10);
  assert.ok(valori.every((v) => Number.isInteger(v) && v >= 0 && v < 10));
  assert.equal(new Set(valori).size, 10);
});

test('seme e limite sbagliati danno errore', () => {
  assert.throws(() => caso.crea('ciao'), /Seme non valido/);
  assert.throws(() => caso.prossimo(caso.crea(1), 0), /Limite non valido/);
});
