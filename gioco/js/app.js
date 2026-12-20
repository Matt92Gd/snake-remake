// Mette insieme tutto: schermate, tempo e partita.
(() => {
  'use strict';

  const { Snake } = globalThis;
  const { motore } = Snake;
  const ATTESA_FINE = 700; // millisecondi per vedere com'è finita, prima della schermata finale
  const SECONDI_CONTO = 3;

  const cerca = (selettore) => document.querySelector(selettore);
  const schermate = [...document.querySelectorAll('.schermata')];
  const domanda = cerca('#domanda');
  const disegno = Snake.disegno.crea(cerca('#campo'));
  const menoAnimazioni = matchMedia('(prefers-reduced-motion: reduce)');
  const dati = Snake.salvataggio.crea(memoriaDelDispositivo());
  const suoni = Snake.suoni.crea(dati.preferenze);

  let partita = null;
  let fase = 'ferma'; // ferma, conto, gioco, pausa, fine
  let codaPrecedente = null;
  let pasto = null;
  let accumulo = 0;
  let ultimoIstante = null;
  let prossimoFotogramma = 0;
  let orologioConto = 0;

  // In alcuni casi il browser vieta anche solo di nominare la memoria.
  function memoriaDelDispositivo() {
    try {
      return globalThis.localStorage;
    } catch {
      return null;
    }
  }

  // --- Scritte e scelte ---

  function avvisa(testo) {
    cerca('#avviso').textContent = testo;
  }

  function controllaSalvato(salvato) {
    avvisa(salvato ? '' : 'Non riesco a salvare su questo dispositivo.');
  }

  function aggiornaScelte() {
    const scelte = dati.preferenze();
    const record = dati.record(scelte.campoId);
    document.documentElement.dataset.tema = scelte.tema;
    cerca('#velocita').value = String(scelte.velocita);
    cerca('#valore-velocita').textContent = String(scelte.velocita);
    for (const r of document.querySelectorAll('input[type="radio"]')) r.checked = scelte[r.name] === r.value;
    for (const c of document.querySelectorAll('input[type="checkbox"]')) c.checked = scelte[c.id];
    cerca('#tasti').hidden = scelte.comandi !== 'tasti';
    cerca('#nome-campo').textContent = Snake.campi.trova(scelte.campoId).nome;
    cerca('#record-menu').textContent = record
      ? `Record ${record.punti}, a velocità ${record.velocita}` : 'Nessun record';
    cerca('#aiuto-dito').textContent = scelte.comandi === 'dito' ? 'Scorri il dito per girare' : 'Gira con i 4 tasti';
    // Con una partita in pausa il tasto principale è "Riprendi".
    const inPausa = dati.partita() !== null;
    cerca('#riprendi').hidden = !inPausa;
    cerca('#riprendi').toggleAttribute('data-primo', inPausa);
    cerca('#gioca').toggleAttribute('data-primo', !inPausa);
    cerca('#gioca').classList.toggle('principale', !inPausa);
  }

  function cambia(nuove) {
    controllaSalvato(dati.cambia(nuove));
    aggiornaScelte();
  }

  function aggiornaTabellone() {
    const { punti, bonus, campoId } = partita;
    const record = dati.record(campoId);
    cerca('#punti').textContent = String(punti);
    cerca('#record-partita').textContent = String(record ? record.punti : 0);
    // Il tempo dell'animaletto prende il posto del record: così il campo non si sposta.
    cerca('#riga-record').hidden = bonus !== null;
    cerca('#tempo-bonus').hidden = bonus === null;
    cerca('#tempo-bonus strong').textContent = bonus ? String(bonus.mosseRimaste) : '';
  }

  function oggi() {
    const d = new Date();
    const due = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
  }

  // --- Schermate ---

  function aFuoco(elemento) {
    if (elemento) elemento.focus({ preventScroll: true });
    else if (document.activeElement) document.activeElement.blur();
  }

  function mostra(id) {
    for (const s of schermate) s.hidden = s.id !== id;
    if (id === 'campi') riempiCampi();
    aFuoco(cerca(`#${id} [data-primo]`));
  }

  function riempiCampi() {
    const { campoId, tema } = dati.preferenze();
    const carte = Snake.campi.tutti().map((campo) => {
      const carta = document.createElement('button');
      const anteprima = document.createElement('canvas');
      const nome = document.createElement('strong');
      const scritta = document.createElement('span');
      const record = dati.record(campo.id);
      anteprima.width = 160;
      anteprima.height = 160;
      anteprima.setAttribute('aria-hidden', 'true');
      Snake.disegno.anteprima(anteprima, campo, tema);
      nome.textContent = campo.nome;
      scritta.textContent = record ? `Record ${record.punti}` : 'Nessun record';
      carta.append(anteprima, nome, scritta);
      carta.setAttribute('aria-pressed', String(campo.id === campoId));
      carta.toggleAttribute('data-primo', campo.id === campoId);
      carta.addEventListener('click', () => {
        cambia({ campoId: campo.id });
        mostra('menu');
      });
      return carta;
    });
    cerca('#elenco-campi').replaceChildren(...carte);
  }

  function chiedi(titolo, testo, si, azione) {
    cerca('#titolo-domanda').textContent = titolo;
    cerca('#testo-domanda').textContent = testo;
    cerca('#si').textContent = si;
    cerca('#si').onclick = () => {
      domanda.close();
      azione();
    };
    domanda.showModal();
  }

  // Un passo indietro. Restituisce falso se si è già nel menu: allora l'app può uscire.
  function indietro() {
    if (domanda.open) domanda.close();
    else if (fase === 'gioco' || fase === 'conto') pausa();
    else if (fase === 'pausa') tornaAlMenu();
    else if (fase === 'ferma' && cerca('#menu').hidden) mostra('menu');
    else return fase === 'fine';
    return true;
  }

  function tornaAlMenu() {
    fase = 'ferma';
    aggiornaScelte();
    mostra('menu');
  }

  // --- Partita ---

  // I test possono fissare il seme dall'indirizzo, per esempio ?seme=1
  function scegliSeme() {
    const scelto = new URLSearchParams(location.search).get('seme');
    if (scelto !== null && /^\d{1,9}$/.test(scelto)) return Number(scelto);
    return Math.floor(Math.random() * 2 ** 32);
  }

  function apriPartita(nuova) {
    partita = nuova;
    codaPrecedente = null;
    pasto = null;
    accumulo = 0;
    avvisa('');
    cerca('#pausa').hidden = true;
    cerca('#conto').hidden = true;
    aggiornaTabellone();
    mostra('partita');
  }

  function corri() {
    fase = 'gioco';
    ultimoIstante = null;
    prossimoFotogramma = requestAnimationFrame(fotogramma);
  }

  function nuovaPartita() {
    const { campoId, velocita } = dati.preferenze();
    dati.cancellaPartita();
    apriPartita(motore.nuovaPartita({ campoId, velocita, seme: scegliSeme() }));
    corri();
  }

  function gioca() {
    if (dati.partita() === null) nuovaPartita();
    else chiedi('Nuova partita?', 'Quella in pausa andrà persa.', 'Sì, nuova partita', nuovaPartita);
  }

  function pausa() {
    if (fase !== 'gioco' && fase !== 'conto') return;
    fase = 'pausa';
    cancelAnimationFrame(prossimoFotogramma);
    clearTimeout(orologioConto);
    controllaSalvato(dati.salvaPartita(partita));
    cerca('#conto').hidden = true;
    cerca('#pausa').hidden = false;
    aFuoco(cerca('#continua'));
  }

  function riprendi() {
    cerca('#pausa').hidden = true;
    aFuoco(null);
    avvisa('');
    fase = 'conto';
    disegnaPartita(0);
    conta(SECONDI_CONTO);
  }

  function conta(secondi) {
    cerca('#conto').hidden = secondi === 0;
    cerca('#conto').textContent = String(secondi);
    if (secondi === 0) corri();
    else orologioConto = setTimeout(() => conta(secondi - 1), 1000);
  }

  function abbandona() {
    dati.cancellaPartita();
    tornaAlMenu();
  }

  function concludi() {
    fase = 'fine';
    const { campoId, velocita, punti, stato } = partita;
    const { nuovoRecord, salvato } = dati.registra({ campoId, velocita, punti, data: oggi() });
    dati.cancellaPartita();
    if (stato === 'persa') suoni.suona('fine');
    setTimeout(() => {
      controllaSalvato(salvato);
      const record = dati.record(campoId);
      cerca('#nuovo-record').hidden = !nuovoRecord;
      cerca('#record-finale').textContent = String(record ? record.punti : 0);
      cerca('#titolo-fine').textContent = stato === 'vinta' ? 'Hai vinto!' : 'Partita finita';
      cerca('#punti-finali').textContent = String(punti);
      if (nuovoRecord) suoni.suona('record');
      fase = 'ferma';
      aggiornaScelte();
      mostra('fine');
    }, ATTESA_FINE);
  }

  function unaMossa() {
    const coda = partita.serpente[partita.serpente.length - 1];
    const lunghezza = partita.serpente.length;
    const { partita: dopo, eventi } = motore.avanza(partita);
    partita = dopo;
    pasto = null;
    for (const [evento, tipo] of [['cibo', 'cibo'], ['bonusPreso', 'bonus']]) {
      if (eventi.includes(evento)) {
        pasto = { ...partita.serpente[0], tipo };
        suoni.suona(tipo);
      }
    }
    if (partita.stato === 'persa') return;
    codaPrecedente = partita.serpente.length === lunghezza ? coda : null;
    aggiornaTabellone();
  }

  function disegnaPartita(istante) {
    const finita = partita.stato !== 'inCorso';
    disegno.disegna({
      partita,
      codaPrecedente,
      pasto,
      istante,
      t: finita ? 1 : accumulo / motore.millisecondiPerMossa(partita.velocita),
      tema: dati.preferenze().tema,
      menoAnimazioni: menoAnimazioni.matches,
    });
  }

  // Il tempo fa avanzare il motore a mosse fisse; il disegno riempie gli spazi tra una e l'altra.
  function fotogramma(istante) {
    const durata = motore.millisecondiPerMossa(partita.velocita);
    // Dopo un'interruzione non si recuperano le mosse perse.
    if (ultimoIstante !== null) accumulo += Math.min(istante - ultimoIstante, durata);
    ultimoIstante = istante;
    if (accumulo >= durata) {
      accumulo -= durata;
      unaMossa();
    }
    disegnaPartita(istante);
    if (partita.stato === 'inCorso') prossimoFotogramma = requestAnimationFrame(fotogramma);
    else concludi();
  }

  // --- Tastiera nei menu e tasti di servizio ---

  // Le voci raggiungibili adesso: quelle della domanda, della pausa o della schermata aperta.
  function voci() {
    const zona = domanda.open ? domanda : fase === 'pausa' ? cerca('#pausa') : cerca('.schermata:not([hidden])');
    return [...zona.querySelectorAll('button, input')]
      .filter((e) => e.checkVisibility() && (e.type !== 'radio' || e.checked));
  }

  function spostaFuoco(evento) {
    const verso = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[evento.code];
    if (!verso) return;
    const { activeElement: attuale } = document;
    const laterale = evento.code === 'ArrowLeft' || evento.code === 'ArrowRight';
    // Sinistra e destra cambiano il valore di velocità e scelte: ci pensa già il browser.
    if (laterale && ['range', 'radio'].includes(attuale.type)) return;
    evento.preventDefault();
    const elenco = voci();
    const posto = elenco.indexOf(attuale);
    const nuovo = posto < 0 ? 0 : (posto + verso + elenco.length) % elenco.length;
    elenco[nuovo].focus();
  }

  document.addEventListener('keydown', (evento) => {
    if (evento.ctrlKey || evento.altKey || evento.metaKey) return;
    const inPartita = fase === 'gioco' || fase === 'conto';
    if (evento.code === 'Escape') {
      if (!domanda.open && !evento.repeat) indietro(); // la domanda si chiude già da sola
    } else if (domanda.open || !(inPartita || fase === 'pausa')) {
      if (fase === 'ferma' || domanda.open) spostaFuoco(evento);
    } else if (evento.code === 'KeyP' || (evento.code === 'Space' && inPartita)) {
      evento.preventDefault();
      if (evento.repeat) return;
      if (inPartita) pausa();
      else riprendi();
    } else if (fase === 'pausa') {
      spostaFuoco(evento);
    }
  });

  // --- Collegamenti ---

  Snake.comandi.collega({
    zona: cerca('#partita'),
    tasti: cerca('#tasti'),
    attivi: () => fase === 'gioco',
    conDito: () => dati.preferenze().comandi === 'dito',
    gira: (direzione) => { partita = motore.comanda(partita, direzione); },
  });

  const alTocco = (id, azione) => cerca(id).addEventListener('click', azione);
  alTocco('#gioca', gioca);
  alTocco('#rigioca', gioca);
  alTocco('#riprendi', () => {
    apriPartita(dati.partita());
    riprendi();
  });
  alTocco('#metti-pausa', pausa);
  alTocco('#continua', riprendi);
  alTocco('#pausa-menu', tornaAlMenu);
  alTocco('#abbandona', () => chiedi('Abbandonare la partita?', 'I punti fatti andranno persi.', 'Sì, abbandona', abbandona));
  alTocco('#annulla', () => domanda.close());
  alTocco('#azzera', () => chiedi('Azzerare i record?', 'Non si può tornare indietro.', 'Sì, azzera', () => {
    controllaSalvato(dati.azzeraRecord());
    aggiornaScelte();
  }));
  for (const b of document.querySelectorAll('[data-vai]')) {
    b.addEventListener('click', () => mostra(b.dataset.vai));
  }

  cerca('#velocita').addEventListener('input', (e) => cambia({ velocita: Number(e.target.value) }));
  for (const r of document.querySelectorAll('input[type="radio"]')) {
    r.addEventListener('change', () => cambia({ [r.name]: r.value }));
  }
  for (const c of document.querySelectorAll('input[type="checkbox"]')) {
    c.addEventListener('change', () => cambia({ [c.id]: c.checked }));
  }

  // Interruzioni: altra app, altra finestra, schermo spento, telefono ruotato.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') pausa();
  });
  globalThis.addEventListener('blur', pausa);
  globalThis.addEventListener('resize', () => {
    pausa();
    if (fase === 'pausa') disegnaPartita(0);
  });

  aggiornaScelte();
  if (dati.datiRovinati) avvisa('Alcuni dati salvati erano rovinati e sono stati scartati.');
  mostra('menu');

  Snake.app = {
    pausa, indietro, leggiPartita: () => structuredClone(partita), contaEffetti: disegno.contaEffetti,
  };
})();
