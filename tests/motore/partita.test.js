const test = require('node:test');
const assert = require('node:assert/strict');
require('../../gioco/js/campi.js');
require('../../gioco/js/motore.js');

const { motore } = globalThis.Snake;
const nuova = (extra = {}) => motore.nuovaPartita({ campoId: 'libero', velocita: 4, seme: 1, ...extra });
const casella = (x, y) => ({ x, y });
const LONTANO = casella(0, 0);

function congela(valore) {
  if (valore && typeof valore === 'object') {
    Object.values(valore).forEach(congela);
    Object.freeze(valore);
  }
  return valore;
}

test('si parte con 3 caselle, verso destra, a zero punti', () => {
  const p = nuova();
  assert.deepEqual(p.serpente, [casella(10, 10), casella(9, 10), casella(8, 10)]);
  assert.equal(p.direzione, 'destra');
  assert.equal(p.punti, 0);
  assert.equal(p.stato, 'inCorso');
});

test('avanza di una casella per mossa', () => {
  const { partita, eventi } = motore.avanza({ ...nuova(), cibo: LONTANO });
  assert.deepEqual(partita.serpente, [casella(11, 10), casella(10, 10), casella(9, 10)]);
  assert.deepEqual(eventi, []);
});

test('esce da ogni bordo e rientra dal lato opposto', () => {
  const casi = [
    ['destra', casella(19, 5), casella(0, 5)],
    ['sinistra', casella(0, 5), casella(19, 5)],
    ['su', casella(5, 0), casella(5, 19)],
    ['giu', casella(5, 19), casella(5, 0)],
  ];
  for (const [direzione, testa, attesa] of casi) {
    const { partita } = motore.avanza({ ...nuova(), direzione, serpente: [testa], cibo: casella(10, 10) });
    assert.deepEqual(partita.serpente[0], attesa, direzione);
  }
});

test('gira alla mossa successiva e ignora inversione e doppioni', () => {
  const p = nuova();
  assert.deepEqual(motore.comanda(p, 'sinistra').comandi, []);
  assert.deepEqual(motore.comanda(p, 'destra').comandi, []);
  const girata = motore.avanza(motore.comanda(p, 'su')).partita;
  assert.equal(girata.direzione, 'su');
  assert.deepEqual(girata.serpente[0], casella(10, 9));
});

test('ricorda 2 comandi ravvicinati, uno per mossa, e ignora il terzo', () => {
  let p = { ...nuova(), cibo: LONTANO };
  for (const d of ['su', 'sinistra', 'giu']) p = motore.comanda(p, d);
  assert.deepEqual(p.comandi, ['su', 'sinistra']);
  p = motore.avanza(p).partita;
  assert.deepEqual(p.serpente[0], casella(10, 9));
  p = motore.avanza(p).partita;
  assert.deepEqual(p.serpente[0], casella(9, 9));
  assert.equal(p.stato, 'inCorso');
});

test('il cibo allunga di una casella e dà punti pari alla velocità', () => {
  for (const velocita of [1, 4, 9]) {
    const { partita, eventi } = motore.avanza({ ...nuova({ velocita }), cibo: casella(11, 10) });
    assert.equal(partita.serpente.length, 4);
    assert.equal(partita.punti, velocita);
    assert.deepEqual(eventi, ['cibo']);
  }
});

test('il nuovo cibo non compare mai sul serpente', () => {
  for (let seme = 0; seme < 300; seme += 1) {
    const { partita } = motore.avanza({ ...nuova({ seme }), cibo: casella(11, 10) });
    const { cibo, serpente } = partita;
    assert.ok(!serpente.some((c) => c.x === cibo.x && c.y === cibo.y));
    assert.ok(cibo.x >= 0 && cibo.x < 20 && cibo.y >= 0 && cibo.y < 20);
  }
});

test('mordersi fa perdere la partita', () => {
  const serpente = [casella(5, 5), casella(5, 6), casella(6, 6), casella(6, 5), casella(6, 4), casella(5, 4)];
  const { partita, eventi } = motore.avanza({ ...nuova(), serpente, direzione: 'destra', cibo: LONTANO });
  assert.equal(partita.stato, 'persa');
  assert.deepEqual(eventi, ['persa']);
});

test('si può entrare nella casella che la coda sta lasciando', () => {
  const serpente = [casella(5, 5), casella(5, 6), casella(6, 6), casella(6, 5)];
  const { partita } = motore.avanza({ ...nuova(), serpente, direzione: 'destra', cibo: LONTANO });
  assert.equal(partita.stato, 'inCorso');
  assert.deepEqual(partita.serpente[0], casella(6, 5));
});

test('riempire il campo fa vincere', () => {
  const percorso = [];
  for (let y = 0; y < 20; y += 1) {
    for (let i = 0; i < 20; i += 1) percorso.push(casella(y % 2 ? 19 - i : i, y));
  }
  const cibo = percorso.pop();
  const { partita, eventi } = motore.avanza({
    ...nuova(), serpente: percorso.reverse(), direzione: 'sinistra', cibo,
  });
  assert.equal(partita.serpente.length, 400);
  assert.equal(partita.stato, 'vinta');
  assert.equal(partita.cibo, null);
  assert.deepEqual(eventi, ['cibo', 'vinta']);
});

test('una partita finita non cambia più', () => {
  for (const stato of ['persa', 'vinta']) {
    const p = { ...nuova(), stato };
    assert.deepEqual(motore.avanza(p), { partita: p, eventi: [] });
    assert.deepEqual(motore.comanda(p, 'su'), p);
  }
});

test('la partita ricevuta non viene mai modificata', () => {
  const p = congela({ ...nuova(), cibo: casella(11, 10) });
  motore.avanza(motore.comanda(p, 'su'));
  motore.avanza(p);
  assert.equal(p.serpente.length, 3);
});

test('valori inesistenti danno errori chiari', () => {
  assert.throws(() => nuova({ campoId: 'luna' }), /Campo inesistente/);
  for (const velocita of [0, 10, 2.5, '4']) assert.throws(() => nuova({ velocita }), /Velocità non valida/);
  assert.throws(() => motore.comanda(nuova(), 'diagonale'), /Direzione inesistente/);
  assert.throws(() => motore.millisecondiPerMossa(10), /Velocità non valida/);
});
