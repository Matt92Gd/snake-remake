// Record, preferenze e partita in pausa nella memoria del dispositivo. Se qualcosa va storto si continua a giocare.
(() => {
  'use strict';

  const Snake = globalThis.Snake || (globalThis.Snake = {});
  const VOCE_RECORD = 'snake.record.v1';
  const VOCE_PREFERENZE = 'snake.preferenze.v1';
  const VOCE_PARTITA = 'snake.partita.v1';

  const esisteCampo = (id) => Snake.campi.tutti().some((c) => c.id === id);
  const unoTra = (...valori) => (v) => valori.includes(v);
  const velocitaValida = (v) => Number.isInteger(v) && v >= 1 && v <= 9;

  const PREFERENZE = {
    velocita: { iniziale: 4, valida: velocitaValida },
    campoId: { iniziale: 'libero', valida: esisteCampo },
    tema: { iniziale: 'moderno', valida: unoTra('moderno', 'classico') },
    suoni: { iniziale: true, valida: unoTra(true, false) },
    vibrazione: { iniziale: true, valida: unoTra(true, false) },
    comandi: { iniziale: 'dito', valida: unoTra('dito', 'tasti') },
  };

  const oggetto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const recordValido = (r) => oggetto(r) && Number.isInteger(r.punti) && r.punti > 0
    && velocitaValida(r.velocita) && typeof r.data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.data);

  function crea(memoria) {
    let datiRovinati = false;

    // Restituisce un oggetto, vuoto se la voce manca o non si può leggere.
    function leggi(voce) {
      let testo;
      try {
        testo = memoria.getItem(voce);
      } catch {
        return {}; // memoria non disponibile: l'avviso arriva al primo salvataggio
      }
      if (testo === null) return {};
      try {
        const dati = JSON.parse(testo);
        if (oggetto(dati)) return dati;
      } catch {
        // testo illeggibile: si tratta come gli altri dati rovinati
      }
      datiRovinati = true;
      return {};
    }

    function scrivi(voce, dati) {
      try {
        memoria.setItem(voce, JSON.stringify(dati));
        return true;
      } catch {
        return false;
      }
    }

    function togli(voce) {
      try {
        memoria.removeItem(voce);
        return true;
      } catch {
        return false;
      }
    }

    const preferenze = {};
    const lette = leggi(VOCE_PREFERENZE);
    for (const [nome, { iniziale, valida }] of Object.entries(PREFERENZE)) {
      const presente = Object.hasOwn(lette, nome);
      const buona = presente && valida(lette[nome]);
      if (presente && !buona) datiRovinati = true;
      preferenze[nome] = buona ? lette[nome] : iniziale;
    }

    const record = {};
    for (const [campoId, r] of Object.entries(leggi(VOCE_RECORD))) {
      if (esisteCampo(campoId) && recordValido(r)) {
        record[campoId] = { punti: r.punti, velocita: r.velocita, data: r.data };
      } else {
        datiRovinati = true;
      }
    }

    let partita = leggi(VOCE_PARTITA);
    const partitaPresente = Object.keys(partita).length > 0;
    if (!partitaPresente || !Snake.motore.partitaValida(partita)) {
      if (partitaPresente) datiRovinati = true;
      partita = null;
    }

    if (datiRovinati) {
      if (!partita) togli(VOCE_PARTITA);
      scrivi(VOCE_PREFERENZE, preferenze);
      scrivi(VOCE_RECORD, record);
    }

    return {
      datiRovinati,
      preferenze: () => ({ ...preferenze }),
      record: (campoId) => (record[campoId] ? { ...record[campoId] } : null),

      // Restituisce vero se il salvataggio è riuscito.
      cambia(nuove) {
        for (const [nome, valore] of Object.entries(nuove)) {
          if (!Object.hasOwn(PREFERENZE, nome) || !PREFERENZE[nome].valida(valore)) {
            throw new Error(`Preferenza non valida: ${nome}`);
          }
        }
        Object.assign(preferenze, nuove);
        return scrivi(VOCE_PREFERENZE, preferenze);
      },

      registra({ campoId, punti, velocita, data }) {
        const migliore = record[campoId] ? record[campoId].punti : 0;
        if (punti <= migliore) return { nuovoRecord: false, salvato: true };
        record[campoId] = { punti, velocita, data };
        return { nuovoRecord: true, salvato: scrivi(VOCE_RECORD, record) };
      },

      azzeraRecord() {
        for (const campoId of Object.keys(record)) delete record[campoId];
        return togli(VOCE_RECORD);
      },

      // Le partite non vengono mai modificate sul posto, quindi si possono passare senza copiarle.
      partita: () => partita,
      salvaPartita(nuova) {
        partita = nuova;
        return scrivi(VOCE_PARTITA, partita);
      },
      cancellaPartita() {
        partita = null;
        return togli(VOCE_PARTITA);
      },
    };
  }

  Snake.salvataggio = { crea };
})();
