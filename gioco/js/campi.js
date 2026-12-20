// I campi di gioco: una griglia di 20 x 20 caselle, con eventuali muri.
(() => {
  'use strict';

  const Snake = globalThis.Snake || (globalThis.Snake = {});
  const LATO = 20;

  // Muri scritti come rettangoli: [sinistra, alto, destra, basso], estremi compresi.
  const RETTANGOLI = {
    libero: [],
    scatola: [[0, 0, 19, 0], [0, 19, 19, 19], [0, 1, 0, 18], [19, 1, 19, 18]],
    croce: [[9, 4, 10, 15], [4, 9, 8, 10], [11, 9, 15, 10]],
    corridoi: [[3, 3, 16, 3], [3, 7, 16, 7], [3, 12, 16, 12], [3, 16, 16, 16]],
    // Quattro stanze, con porte larghe 3 caselle in ogni parete.
    stanze: [0, 10].flatMap((r) => [
      [0, r, 3, r], [7, r, 13, r], [17, r, 19, r],
      [r, 1, r, 3], [r, 7, r, 9], [r, 11, r, 13], [r, 17, r, 19],
    ]),
    isole: [[3, 3, 5, 5], [14, 3, 16, 5], [3, 14, 5, 16], [14, 14, 16, 16], [8, 8, 11, 11]],
  };

  function muri(id) {
    const caselle = [];
    for (const [x1, y1, x2, y2] of RETTANGOLI[id]) {
      for (let y = y1; y <= y2; y += 1) for (let x = x1; x <= x2; x += 1) caselle.push({ x, y });
    }
    return caselle;
  }

  const campo = (id, nome, x, y) => ({ id, nome, muri: muri(id), partenza: { x, y, direzione: 'destra' } });
  const CAMPI = [
    campo('libero', 'Campo libero', 10, 10),
    campo('scatola', 'Scatola', 8, 10),
    campo('croce', 'Croce', 6, 2),
    campo('corridoi', 'Corridoi', 6, 10),
    campo('stanze', 'Stanze', 4, 5),
    campo('isole', 'Isole', 6, 1),
  ];

  function trova(id) {
    const trovato = CAMPI.find((c) => c.id === id);
    if (!trovato) throw new Error(`Campo inesistente: ${id}`);
    return trovato;
  }

  Snake.campi = { lato: LATO, tutti: () => [...CAMPI], trova };
})();
