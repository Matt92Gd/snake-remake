const test = require('node:test');
const assert = require('node:assert/strict');
require('../../gioco/js/campi.js');
require('../../gioco/js/salvataggio.js');

const { salvataggio } = globalThis.Snake;
const RECORD = 'snake.record.v1';
const PREFERENZE = 'snake.preferenze.v1';
const INIZIALI = {
  velocita: 4, campoId: 'libero', tema: 'moderno', suoni: true, vibrazione: true, comandi: 'dito',
};

function memoriaFinta(dati = {}) {
  const voci = new Map(Object.entries(dati));
  return {
    voci,
    getItem: (k) => (voci.has(k) ? voci.get(k) : null),
    setItem: (k, v) => voci.set(k, String(v)),
    removeItem: (k) => voci.delete(k),
  };
}

test('memoria vuota: valori iniziali e nessun avviso', () => {
  const s = salvataggio.crea(memoriaFinta());
  assert.deepEqual(s.preferenze(), INIZIALI);
  assert.equal(s.record('libero'), null);
  assert.equal(s.datiRovinati, false);
});

test('preferenze e record si ritrovano alla riapertura', () => {
  const memoria = memoriaFinta();
  const prima = salvataggio.crea(memoria);
  assert.equal(prima.cambia({ velocita: 9, tema: 'classico' }), true);
  prima.registra({ campoId: 'libero', punti: 50, velocita: 9, data: '2026-12-20' });
  const dopo = salvataggio.crea(memoria);
  assert.deepEqual(dopo.preferenze(), { ...INIZIALI, velocita: 9, tema: 'classico' });
  assert.deepEqual(dopo.record('libero'), { punti: 50, velocita: 9, data: '2026-12-20' });
});

test('il record cambia solo se superato', () => {
  const s = salvataggio.crea(memoriaFinta());
  const gioca = (punti, data) => s.registra({ campoId: 'libero', punti, velocita: 4, data }).nuovoRecord;
  assert.equal(gioca(0, '2026-12-01'), false);
  assert.equal(s.record('libero'), null);
  assert.equal(gioca(50, '2026-12-02'), true);
  assert.equal(gioca(50, '2026-12-03'), false);
  assert.equal(gioca(40, '2026-12-04'), false);
  assert.equal(s.record('libero').data, '2026-12-02');
  assert.equal(gioca(60, '2026-12-05'), true);
  assert.equal(s.record('libero').punti, 60);
});

test('si scarta solo la parte rovinata', () => {
  const memoria = memoriaFinta({
    [PREFERENZE]: JSON.stringify({ ...INIZIALI, velocita: 99, tema: 'classico', suoni: 'boh' }),
    [RECORD]: JSON.stringify({ libero: { punti: 70, velocita: 5, data: '2026-12-01' }, luna: { punti: 1 } }),
  });
  const s = salvataggio.crea(memoria);
  assert.equal(s.datiRovinati, true);
  assert.deepEqual(s.preferenze(), { ...INIZIALI, tema: 'classico' });
  assert.equal(s.record('libero').punti, 70);
  // I dati vengono ripuliti: alla riapertura non c'è più niente da segnalare.
  assert.equal(salvataggio.crea(memoria).datiRovinati, false);
});

test('testo illeggibile in una voce non tocca l\'altra', () => {
  for (const testo of ['{rotto', 'null', '[]', '7']) {
    const s = salvataggio.crea(memoriaFinta({
      [RECORD]: testo, [PREFERENZE]: JSON.stringify({ ...INIZIALI, velocita: 7 }),
    }));
    assert.equal(s.datiRovinati, true, testo);
    assert.equal(s.record('libero'), null);
    assert.equal(s.preferenze().velocita, 7);
  }
});

test('record impossibili vengono scartati', () => {
  const buono = { punti: 10, velocita: 4, data: '2026-12-01' };
  for (const guasto of [{ punti: 0 }, { punti: -5 }, { punti: 1.5 }, { velocita: 10 }, { data: 'ieri' }]) {
    const s = salvataggio.crea(memoriaFinta({ [RECORD]: JSON.stringify({ libero: { ...buono, ...guasto } }) }));
    assert.equal(s.record('libero'), null, JSON.stringify(guasto));
    assert.equal(s.datiRovinati, true);
  }
});

test('se non si può salvare si gioca lo stesso, e lo si viene a sapere', () => {
  const guasta = () => { throw new Error('piena'); };
  for (const memoria of [null, { getItem: guasta, setItem: guasta, removeItem: guasta }]) {
    const s = salvataggio.crea(memoria);
    assert.equal(s.cambia({ velocita: 8 }), false);
    assert.equal(s.preferenze().velocita, 8);
    assert.deepEqual(
      s.registra({ campoId: 'libero', punti: 30, velocita: 8, data: '2026-12-20' }),
      { nuovoRecord: true, salvato: false },
    );
    assert.equal(s.record('libero').punti, 30);
  }
});

test('azzerare i record lascia le preferenze', () => {
  const memoria = memoriaFinta();
  const s = salvataggio.crea(memoria);
  s.cambia({ velocita: 2 });
  s.registra({ campoId: 'libero', punti: 30, velocita: 2, data: '2026-12-20' });
  assert.equal(s.azzeraRecord(), true);
  assert.equal(s.record('libero'), null);
  assert.equal(memoria.voci.has(RECORD), false);
  assert.equal(salvataggio.crea(memoria).preferenze().velocita, 2);
});

test('una preferenza non valida dà errore e non viene salvata', () => {
  const s = salvataggio.crea(memoriaFinta());
  assert.throws(() => s.cambia({ velocita: 12 }), /Preferenza non valida: velocita/);
  assert.throws(() => s.cambia({ colore: 'blu' }), /Preferenza non valida: colore/);
  assert.deepEqual(s.preferenze(), INIZIALI);
});
