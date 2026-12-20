const test = require('node:test');
const assert = require('node:assert/strict');
require('../../gioco/js/campi.js');
require('../../gioco/js/motore.js');
require('../../gioco/js/salvataggio.js');

const { motore, campi, salvataggio } = globalThis.Snake;
const GIRI = ['su', 'destra', 'giu', 'destra'];
const nuova = (campoId = 'libero') => motore.nuovaPartita({ campoId, velocita: 5, seme: 11 });

function gioca(partita, mosse, daMossa = 0) {
  let p = partita;
  for (let i = daMossa; i < daMossa + mosse; i += 1) {
    if (i % 3 === 0) p = motore.comanda(p, GIRI[(i / 3) % 4]);
    p = motore.avanza(p).partita;
  }
  return p;
}

test('una partita salvata e riletta prosegue identica', () => {
  const meta = gioca(nuova(), 30);
  const riletta = JSON.parse(JSON.stringify(meta));
  assert.equal(motore.partitaValida(riletta), true);
  assert.deepEqual(gioca(riletta, 60, 30), gioca(meta, 60, 30));
});

test('ogni partita vera è valida, in tutti i campi e a ogni mossa', () => {
  for (const { id } of campi.tutti()) {
    let p = nuova(id);
    for (let i = 0; i < 200 && p.stato === 'inCorso'; i += 1) {
      assert.equal(motore.partitaValida(p), true, `${id}, mossa ${i}`);
      p = gioca(p, 1, i);
    }
  }
});

test('partite rovinate o impossibili vengono rifiutate', () => {
  const p = nuova();
  const [testa, collo, coda] = p.serpente;
  const guasti = {
    campo: { campoId: 'luna' }, velocita: { velocita: 10 }, finita: { stato: 'persa' },
    corto: { serpente: [testa, collo] }, staccato: { serpente: [testa, collo, { x: 1, y: 1 }] },
    fuori: { serpente: [testa, collo, { x: -1, y: 10 }] }, doppio: { serpente: [testa, collo, testa] },
    vuoto: { serpente: [testa, collo, null] }, testo: { serpente: 'ciao' },
    direzione: { direzione: 'boh' }, direzioneStorta: { direzione: 'su' },
    comandi: { comandi: ['su', 'sinistra', 'giu'] }, comandoOpposto: { comandi: ['sinistra'] },
    ciboSulSerpente: { cibo: coda }, senzaCibo: { cibo: null },
    punti: { punti: -1 }, puntiStorti: { punti: 1.5 }, caso: { caso: -3 }, conteggio: { cibiVersoBonus: 6 },
    bonusSulCibo: { cibiVersoBonus: 5, bonus: { ...p.cibo, mosseRimaste: 3 } },
    bonusScaduto: { cibiVersoBonus: 5, bonus: { x: 0, y: 1, mosseRimaste: 0 } },
    senzaConteggio: { cibiVersoBonus: 2, bonus: { x: 0, y: 1, mosseRimaste: 3 } },
  };
  for (const [nome, guasto] of Object.entries(guasti)) {
    assert.equal(motore.partitaValida({ ...p, ...guasto }), false, nome);
  }
  for (const dato of [null, undefined, 7, 'x', [], {}]) assert.equal(motore.partitaValida(dato), false);
  assert.equal(motore.partitaValida({ ...nuova('scatola'), cibo: { x: 0, y: 0 } }), false, 'cibo nel muro');
});

test('la partita in pausa si salva, si ritrova e si cancella', () => {
  const voci = new Map();
  const memoria = {
    getItem: (k) => voci.get(k) ?? null, setItem: (k, v) => voci.set(k, v), removeItem: (k) => voci.delete(k),
  };
  const p = gioca(nuova(), 10);
  const s = salvataggio.crea(memoria);
  assert.equal(s.partita(), null);
  assert.equal(s.salvaPartita(p), true);
  assert.deepEqual(salvataggio.crea(memoria).partita(), p);
  assert.equal(s.cancellaPartita(), true);
  assert.equal(salvataggio.crea(memoria).partita(), null);
  for (const testo of ['{rotto', '{"campoId":"libero"}']) {
    voci.set('snake.partita.v1', testo);
    const riaperto = salvataggio.crea(memoria);
    assert.equal(riaperto.partita(), null);
    assert.equal(riaperto.datiRovinati, true);
    assert.equal(salvataggio.crea(memoria).datiRovinati, false, 'viene ripulita');
  }
});

test('senza memoria la partita in pausa resta finché il gioco è aperto', () => {
  const s = salvataggio.crea(null);
  assert.equal(s.salvaPartita(nuova()), false);
  assert.deepEqual(s.partita(), nuova());
});
