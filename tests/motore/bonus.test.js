const test = require('node:test');
const assert = require('node:assert/strict');
require('../../gioco/js/campi.js');
require('../../gioco/js/motore.js');

const { motore } = globalThis.Snake;
const base = (modifiche = {}) => ({
  ...motore.nuovaPartita({ campoId: 'libero', velocita: 4, seme: 3 }), cibo: { x: 0, y: 0 }, ...modifiche,
});
const animaletto = (x, y, mosseRimaste) => ({ x, y, mosseRimaste });
const uguale = (a, b) => a.x === b.x && a.y === b.y;

// Serpente che riempie il campo tranne le caselle indicate: testa in (1,0), poi a zig zag.
function quasiPieno(vuote) {
  const giro = [];
  for (let y = 0; y < 20; y += 1) {
    for (let i = 0; i < 20; i += 1) giro.push({ x: y % 2 ? 19 - i : i, y });
  }
  return giro.filter((c) => !vuote.some((v) => uguale(v, c)));
}

test('compare al quinto cibo, non prima, in una casella libera', () => {
  let p = base();
  for (let n = 1; n <= 5; n += 1) {
    const testa = p.serpente[0];
    const { partita, eventi } = motore.avanza({ ...p, cibo: { x: (testa.x + 1) % 20, y: testa.y } });
    p = partita;
    assert.equal(eventi.includes('bonusComparso'), n === 5, `cibo ${n}`);
    assert.equal(p.bonus !== null, n === 5);
  }
  assert.equal(p.bonus.mosseRimaste, 30);
  assert.ok(!uguale(p.bonus, p.cibo));
  assert.ok(!p.serpente.some((c) => uguale(c, p.bonus)));
});

test('preso alla prima mossa vale 5 volte la velocità più 29, senza allungare', () => {
  const p = base({ bonus: animaletto(11, 10, 30), cibiVersoBonus: 5 });
  const { partita, eventi } = motore.avanza(p);
  assert.deepEqual(eventi, ['bonusPreso']);
  assert.equal(partita.punti, 5 * 4 + 29);
  assert.equal(partita.serpente.length, 3);
  assert.equal(partita.bonus, null);
  assert.equal(partita.cibiVersoBonus, 0);
  assert.equal(p.bonus.mosseRimaste, 30, 'la partita ricevuta non cambia');
});

test('preso all\'ultima mossa utile vale ancora 5 volte la velocità', () => {
  const { partita, eventi } = motore.avanza(base({ bonus: animaletto(11, 10, 1), cibiVersoBonus: 5 }));
  assert.deepEqual(eventi, ['bonusPreso']);
  assert.equal(partita.punti, 20);
});

test('sparisce dopo 30 mosse esatte e il conteggio riparte', () => {
  let p = base({ bonus: animaletto(5, 5, 30), cibiVersoBonus: 5 });
  for (let mossa = 1; mossa <= 30; mossa += 1) {
    const esito = motore.avanza(p);
    p = esito.partita;
    assert.deepEqual(esito.eventi, mossa === 30 ? ['bonusSparito'] : [], `mossa ${mossa}`);
  }
  assert.equal(p.bonus, null);
  assert.equal(p.cibiVersoBonus, 0);
  assert.equal(p.punti, 0);
});

test('ce n\'è uno solo alla volta: con l\'animaletto in campo i cibi non contano', () => {
  const p = base({ bonus: animaletto(5, 5, 20), cibiVersoBonus: 5, cibo: { x: 11, y: 10 } });
  const { partita, eventi } = motore.avanza(p);
  assert.deepEqual(eventi, ['cibo']);
  assert.deepEqual(partita.bonus, animaletto(5, 5, 19));
  assert.equal(partita.cibiVersoBonus, 5);
});

test('se resta libera solo la sua casella, lascia il posto al cibo', () => {
  const cibo = { x: 0, y: 0 };
  const bonus = animaletto(19, 19, 9);
  const p = base({
    serpente: quasiPieno([cibo, bonus]), direzione: 'sinistra', cibo, bonus, cibiVersoBonus: 5,
  });
  const { partita, eventi } = motore.avanza(p);
  assert.deepEqual(eventi, ['cibo', 'bonusSparito']);
  assert.deepEqual(partita.cibo, { x: 19, y: 19 });
  assert.equal(partita.bonus, null);
  assert.equal(partita.cibiVersoBonus, 0);
  assert.equal(partita.stato, 'inCorso');
});

test('se non c\'è posto per l\'animaletto non compare e si riparte da zero', () => {
  const cibo = { x: 0, y: 0 };
  const p = base({ serpente: quasiPieno([cibo, { x: 19, y: 19 }]), direzione: 'sinistra', cibo, cibiVersoBonus: 4 });
  const { partita, eventi } = motore.avanza(p);
  assert.deepEqual(eventi, ['cibo']);
  assert.equal(partita.bonus, null);
  assert.equal(partita.cibiVersoBonus, 0);
  assert.equal(partita.stato, 'inCorso');
});
