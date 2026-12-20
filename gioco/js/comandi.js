// Trasforma tastiera, scorrimento del dito e tasti a schermo in direzioni.
(() => {
  'use strict';

  const Snake = globalThis.Snake || (globalThis.Snake = {});
  const SOGLIA = 24; // punti da percorrere perché lo scorrimento conti

  const TASTI = {
    ArrowUp: 'su', ArrowDown: 'giu', ArrowLeft: 'sinistra', ArrowRight: 'destra',
    KeyW: 'su', KeyS: 'giu', KeyA: 'sinistra', KeyD: 'destra',
  };

  // zona: dove scorre il dito. tasti: i 4 tasti a schermo. attivi: se si sta giocando, perché fuori
  // partita la tastiera serve ai menu. conDito: se si guida scorrendo. gira: riceve la direzione.
  function collega({ zona, tasti, attivi, conDito, gira }) {
    for (const tasto of tasti.querySelectorAll('[data-direzione]')) {
      // Alla pressione, senza aspettare che il dito si stacchi.
      tasto.addEventListener('pointerdown', () => {
        if (attivi()) gira(tasto.dataset.direzione);
      });
    }

    document.addEventListener('keydown', (evento) => {
      const direzione = TASTI[evento.code];
      if (!direzione || !attivi() || evento.ctrlKey || evento.altKey || evento.metaKey) return;
      evento.preventDefault();
      if (!evento.repeat) gira(direzione);
    });

    let dito = null;
    zona.addEventListener('pointerdown', (evento) => {
      if (evento.isPrimary) dito = { id: evento.pointerId, x: evento.clientX, y: evento.clientY };
    });
    zona.addEventListener('pointermove', (evento) => {
      if (!dito || evento.pointerId !== dito.id || !attivi() || !conDito()) return;
      const dx = evento.clientX - dito.x;
      const dy = evento.clientY - dito.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SOGLIA) return;
      // Si riparte da qui: così si può girare più volte senza staccare il dito.
      dito.x = evento.clientX;
      dito.y = evento.clientY;
      if (Math.abs(dx) > Math.abs(dy)) gira(dx > 0 ? 'destra' : 'sinistra');
      else gira(dy > 0 ? 'giu' : 'su');
    });
    const stacca = (evento) => {
      if (dito && evento.pointerId === dito.id) dito = null;
    };
    zona.addEventListener('pointerup', stacca);
    zona.addEventListener('pointercancel', stacca);
  }

  Snake.comandi = { collega };
})();
