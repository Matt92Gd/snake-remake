// Suoni originali, creati al momento senza file audio, e vibrazione.
// Sono un di più: se il dispositivo non li permette, il gioco va avanti lo stesso.
(() => {
  'use strict';

  const Snake = globalThis.Snake || (globalThis.Snake = {});
  const VOLUME = 0.08;

  // Ogni nota: altezza (hertz) e durata (secondi). "vibra" è in millisecondi: acceso, spento, acceso...
  const MELODIE = {
    cibo: { note: [[520, 0.05], [780, 0.07]], vibra: 15 },
    bonus: { note: [[660, 0.06], [880, 0.06], [1175, 0.12]], vibra: [20, 30, 20] },
    fine: { note: [[330, 0.12], [247, 0.12], [165, 0.25]], vibra: 120 },
    record: { note: [[523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.25]], vibra: [30, 40, 30, 40, 60] },
  };

  // "preferenze" restituisce le scelte attuali: { suoni, vibrazione }.
  function crea(preferenze) {
    let audio = null;

    function nota(altezza, durata, inizio) {
      const voce = audio.createOscillator();
      const volume = audio.createGain();
      voce.type = 'square';
      voce.frequency.setValueAtTime(altezza, inizio);
      volume.gain.setValueAtTime(VOLUME, inizio);
      volume.gain.exponentialRampToValueAtTime(0.001, inizio + durata);
      voce.connect(volume);
      volume.connect(audio.destination);
      voce.start(inizio);
      voce.stop(inizio + durata);
    }

    function suona(nome) {
      const { note, vibra } = MELODIE[nome];
      const { suoni, vibrazione } = preferenze();
      if (vibrazione && typeof navigator.vibrate === 'function') navigator.vibrate(vibra);
      if (!suoni) return;
      try {
        audio = audio || new AudioContext();
        if (audio.state === 'suspended') audio.resume().catch(() => {});
        let inizio = audio.currentTime;
        for (const [altezza, durata] of note) {
          nota(altezza, durata, inizio);
          inizio += durata;
        }
      } catch {
        audio = null; // audio non disponibile: si riprova al prossimo suono
      }
    }

    return { suona };
  }

  Snake.suoni = { crea, melodie: MELODIE };
})();
