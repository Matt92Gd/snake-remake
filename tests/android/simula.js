// Gioca da solo una partita per campo, sempre con le stesse mosse. Gira uguale in Node e nell'app,
// quindi usa solo l'oggetto globale Snake.
function simula() {
  const { motore, campi } = globalThis.Snake;
  return campi.tutti().map(({ id }) => {
    let p = motore.nuovaPartita({ campoId: id, velocita: 9, seme: 77 });
    for (let i = 0; i < 2000 && p.stato === 'inCorso'; i += 1) {
      // Prova le direzioni che avvicinano al cibo e sceglie la prima che non fa perdere.
      const t = p.serpente[0];
      const verso = [p.cibo.x > t.x ? 'destra' : 'sinistra', p.cibo.y > t.y ? 'giu' : 'su', 'su', 'destra', 'giu', 'sinistra'];
      if (p.cibo.x === t.x) verso.reverse();
      const buona = verso.map((d) => motore.comanda(p, d)).find((q) => motore.avanza(q).partita.stato !== 'persa');
      p = motore.avanza(buona || p).partita;
    }
    return p;
  });
}

module.exports = { simula };
