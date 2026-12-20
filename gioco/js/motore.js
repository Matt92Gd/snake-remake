// Le regole del gioco. Niente schermo, suoni o orologio: solo dati che entrano e dati che escono.
(() => {
  'use strict';

  const Snake = globalThis.Snake || (globalThis.Snake = {});
  const LUNGHEZZA_INIZIALE = 3;
  const MASSIMO_COMANDI = 2;
  const CIBI_PER_BONUS = 5;
  const MOSSE_BONUS = 30;
  const MILLISECONDI = [300, 260, 225, 195, 170, 145, 125, 105, 90];

  const PASSI = {
    su: { x: 0, y: -1 },
    giu: { x: 0, y: 1 },
    sinistra: { x: -1, y: 0 },
    destra: { x: 1, y: 0 },
  };
  const OPPOSTE = { su: 'giu', giu: 'su', sinistra: 'destra', destra: 'sinistra' };

  // --- Caso con seme: stesso seme, stessa sequenza (generatore "mulberry32") ---

  function creaCaso(seme) {
    if (!Number.isInteger(seme)) throw new Error(`Seme non valido: ${seme}`);
    return seme >>> 0;
  }

  function prossimo(stato, limite) {
    if (!Number.isInteger(limite) || limite < 1) throw new Error(`Limite non valido: ${limite}`);
    const nuovo = (stato + 0x6d2b79f5) >>> 0;
    let t = nuovo;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const frazione = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return { stato: nuovo, valore: Math.floor(frazione * limite) };
  }

  // --- Controlli e caselle ---

  function controllaVelocita(velocita) {
    if (!Number.isInteger(velocita) || velocita < 1 || velocita > MILLISECONDI.length) {
      throw new Error(`Velocità non valida: ${velocita}`);
    }
  }

  function controllaDirezione(direzione) {
    if (!Object.hasOwn(PASSI, direzione)) throw new Error(`Direzione inesistente: ${direzione}`);
  }

  const uguali = (a, b) => a.x === b.x && a.y === b.y;
  const contiene = (caselle, c) => caselle.some((altra) => uguali(altra, c));

  function spostata(casella, direzione) {
    const { lato } = Snake.campi;
    const passo = PASSI[direzione];
    return { x: (casella.x + passo.x + lato) % lato, y: (casella.y + passo.y + lato) % lato };
  }

  function caselleLibere(occupate) {
    const { lato } = Snake.campi;
    const piene = new Set(occupate.map((c) => c.y * lato + c.x));
    const libere = [];
    for (let i = 0; i < lato * lato; i += 1) {
      if (!piene.has(i)) libere.push({ x: i % lato, y: Math.floor(i / lato) });
    }
    return libere;
  }

  // Una casella libera a caso, oppure null se non ce ne sono.
  function scegliCasella(occupate, caso) {
    const libere = caselleLibere(occupate);
    if (libere.length === 0) return { casella: null, caso };
    const { stato, valore } = prossimo(caso, libere.length);
    return { casella: libere[valore], caso: stato };
  }

  // --- Partita ---

  function nuovaPartita({ campoId, velocita, seme }) {
    const campo = Snake.campi.trova(campoId);
    controllaVelocita(velocita);
    const { x, y, direzione } = campo.partenza;
    const serpente = [{ x, y }];
    while (serpente.length < LUNGHEZZA_INIZIALE) {
      serpente.push(spostata(serpente[serpente.length - 1], OPPOSTE[direzione]));
    }
    const { casella: cibo, caso } = scegliCasella([...campo.muri, ...serpente], creaCaso(seme));
    return {
      campoId,
      velocita,
      serpente,
      direzione,
      comandi: [],
      cibo,
      bonus: null,
      cibiVersoBonus: 0,
      punti: 0,
      caso,
      stato: 'inCorso',
    };
  }

  function comanda(partita, direzione) {
    controllaDirezione(direzione);
    const { comandi } = partita;
    if (partita.stato !== 'inCorso' || comandi.length >= MASSIMO_COMANDI) return partita;
    const ultima = comandi.length ? comandi[comandi.length - 1] : partita.direzione;
    if (direzione === ultima || direzione === OPPOSTE[ultima]) return partita;
    return { ...partita, comandi: [...comandi, direzione] };
  }

  // Le prossime due funzioni completano "mossa", la copia che avanza sta preparando.
  function togliBonus(mossa) {
    mossa.bonus = null;
    mossa.cibiVersoBonus = 0;
  }

  function mangiaCibo(mossa, campo) {
    const eventi = ['cibo'];
    mossa.punti += mossa.velocita;
    const occupate = [...campo.muri, ...mossa.serpente];
    let scelta = scegliCasella(mossa.bonus ? [...occupate, mossa.bonus] : occupate, mossa.caso);
    if (!scelta.casella && mossa.bonus) {
      togliBonus(mossa);
      eventi.push('bonusSparito');
      scelta = scegliCasella(occupate, mossa.caso);
    } else if (!mossa.bonus) {
      mossa.cibiVersoBonus += 1;
    }
    mossa.cibo = scelta.casella;
    mossa.caso = scelta.caso;
    if (!mossa.cibo) {
      mossa.stato = 'vinta';
      return [...eventi, 'vinta'];
    }
    if (!mossa.bonus && mossa.cibiVersoBonus === CIBI_PER_BONUS) {
      const { casella, caso } = scegliCasella([...occupate, mossa.cibo], mossa.caso);
      mossa.caso = caso;
      if (casella) {
        mossa.bonus = { ...casella, mosseRimaste: MOSSE_BONUS };
        eventi.push('bonusComparso');
      } else {
        mossa.cibiVersoBonus = 0;
      }
    }
    return eventi;
  }

  function avanza(partita) {
    if (partita.stato !== 'inCorso') return { partita, eventi: [] };

    const campo = Snake.campi.trova(partita.campoId);
    const [direzione = partita.direzione, ...comandi] = partita.comandi;
    const mossa = { ...partita, direzione, comandi };
    if (partita.bonus) mossa.bonus = { ...partita.bonus, mosseRimaste: partita.bonus.mosseRimaste - 1 };
    const testa = spostata(partita.serpente[0], direzione);
    const mangia = partita.cibo !== null && uguali(testa, partita.cibo);
    // La coda lascia la sua casella, tranne quando il serpente si allunga.
    const corpo = mangia ? partita.serpente : partita.serpente.slice(0, -1);

    if (contiene(campo.muri, testa) || contiene(corpo, testa)) {
      return { partita: { ...mossa, stato: 'persa' }, eventi: ['persa'] };
    }

    mossa.serpente = [testa, ...corpo];
    const eventi = mangia ? mangiaCibo(mossa, campo) : [];
    if (mossa.bonus && uguali(testa, mossa.bonus)) {
      mossa.punti += 5 * mossa.velocita + mossa.bonus.mosseRimaste;
      togliBonus(mossa);
      eventi.push('bonusPreso');
    } else if (mossa.bonus && mossa.bonus.mosseRimaste === 0) {
      togliBonus(mossa);
      eventi.push('bonusSparito');
    }
    return { partita: mossa, eventi };
  }

  // --- Controllo di una partita riletta dal salvataggio ---

  const intero = (n, minimo, massimo) => Number.isInteger(n) && n >= minimo && n <= massimo;

  function casellaValida(c) {
    const ultimo = Snake.campi.lato - 1;
    return c !== null && typeof c === 'object' && intero(c.x, 0, ultimo) && intero(c.y, 0, ultimo);
  }

  function comandiValidi(direzione, comandi) {
    if (!Array.isArray(comandi) || comandi.length > MASSIMO_COMANDI) return false;
    return comandi.every((d, i) => {
      const prima = i ? comandi[i - 1] : direzione;
      return Object.hasOwn(PASSI, d) && d !== prima && d !== OPPOSTE[prima];
    });
  }

  function serpenteValido(serpente, direzione) {
    if (!Array.isArray(serpente) || serpente.length < LUNGHEZZA_INIZIALE) return false;
    if (!serpente.every(casellaValida) || !Object.hasOwn(PASSI, direzione)) return false;
    if (!uguali(spostata(serpente[1], direzione), serpente[0])) return false;
    return serpente.every((c, i) => i === 0
      || Object.keys(PASSI).some((d) => uguali(spostata(serpente[i - 1], d), c)));
  }

  function bonusValido({ bonus, cibiVersoBonus }) {
    if (bonus === null) return intero(cibiVersoBonus, 0, CIBI_PER_BONUS - 1);
    return casellaValida(bonus) && intero(bonus.mosseRimaste, 1, MOSSE_BONUS) && cibiVersoBonus === CIBI_PER_BONUS;
  }

  function partitaValida(p) {
    if (p === null || typeof p !== 'object') return false;
    const campo = Snake.campi.tutti().find((c) => c.id === p.campoId);
    if (!campo || p.stato !== 'inCorso' || !intero(p.velocita, 1, MILLISECONDI.length)) return false;
    if (!serpenteValido(p.serpente, p.direzione) || !comandiValidi(p.direzione, p.comandi)) return false;
    if (!casellaValida(p.cibo) || !bonusValido(p)) return false;
    if (!intero(p.punti, 0, Number.MAX_SAFE_INTEGER) || !intero(p.caso, 0, 2 ** 32 - 1)) return false;
    // Niente può stare sopra qualcos'altro.
    const tutte = [...campo.muri, ...p.serpente, p.cibo, ...(p.bonus ? [p.bonus] : [])];
    return new Set(tutte.map((c) => `${c.x},${c.y}`)).size === tutte.length;
  }

  function millisecondiPerMossa(velocita) {
    controllaVelocita(velocita);
    return MILLISECONDI[velocita - 1];
  }

  Snake.caso = { crea: creaCaso, prossimo };
  Snake.motore = { nuovaPartita, comanda, avanza, millisecondiPerMossa, partitaValida };
})();
