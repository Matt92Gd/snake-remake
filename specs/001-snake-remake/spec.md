# Feature Specification: Snake Remake

**Feature Branch**: `001-snake-remake` (solo un nome: la cartella per ora non usa Git)

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "voglio creare un giochino che sia simile allo snake per il vecchio nokia 3310, rimodernizzato, come se fosse un remake dello stesso"

**Scelte fatte da Mattia il 2026-12-20**:

- Si gioca sia sul telefono sia sul PC.
- Aspetto moderno, più un tema verde a quadratini come lo schermo del 3310.
- Contenuto come lo Snake del 3310: velocità a scelta, labirinti, animaletti bonus a tempo, bordi da
  attraversare e record salvato.

## User Scenarios & Testing *(mandatory)*

Le priorità indicano l'ordine di costruzione. Tutte le storie fanno parte della prima versione.

### User Story 1 - Giocare una partita (Priority: P1)

Apro il gioco sul telefono o sul PC, premo "Gioca" e guido il serpente. Mangio il cibo, il serpente
si allunga e faccio punti. Se mi mordo la coda la partita finisce, vedo il punteggio e posso
ricominciare subito.

**Why this priority**: è il gioco. Senza questa parte il resto non ha senso; da sola è già uno Snake
completo e divertente.

**Independent Test**: si gioca una partita intera sul campo libero, una volta sul telefono e una sul
PC, dal tasto "Gioca" fino a "Rigioca".

**Acceptance Scenarios**:

1. **Dato** il menu iniziale, **Quando** premo "Gioca", **Allora** compaiono il campo, un serpente
   lungo 3 caselle e un cibo, e il serpente si muove da solo.
2. **Dato** il serpente in movimento, **Quando** scorro il dito sul telefono o premo una freccia sul
   PC, **Allora** il serpente gira in quella direzione alla mossa successiva.
3. **Dato** il serpente che va a destra, **Quando** chiedo di andare a sinistra, **Allora** il
   comando viene ignorato e il serpente prosegue.
4. **Dato** un cibo davanti al serpente, **Quando** la testa lo raggiunge, **Allora** il serpente si
   allunga di una casella, i punti aumentano e un nuovo cibo compare in una casella libera.
5. **Dato** il campo libero, **Quando** il serpente esce da un bordo, **Allora** rientra dal bordo
   opposto nella stessa riga o colonna.
6. **Dato** un serpente abbastanza lungo, **Quando** la testa tocca il corpo, **Allora** la partita
   finisce e vedo il punteggio e il tasto "Rigioca".

---

### User Story 2 - Scegliere la velocità e battere il record (Priority: P2)

Prima di giocare scelgo una velocità da 1 a 9. Più è alta, più il gioco è difficile e più punti vale
ogni cibo. Il mio record resta salvato e il gioco mi avvisa quando lo supero.

**Why this priority**: è ciò che fa venire voglia di rigiocare, come sul 3310.

**Independent Test**: si gioca a due velocità diverse, si controlla la differenza di punti e si
verifica che il record ci sia ancora dopo aver chiuso e riaperto il gioco.

**Acceptance Scenarios**:

1. **Dato** il menu, **Quando** scelgo la velocità 5, **Allora** ogni cibo mangiato vale 5 punti.
2. **Dato** due partite a velocità 1 e 9, **Quando** le confronto, **Allora** la seconda è
   chiaramente più veloce.
3. **Dato** un record di 50 punti, **Quando** finisco con 60, **Allora** vedo "Nuovo record" e il
   record diventa 60.
4. **Dato** un record salvato, **Quando** chiudo e riapro il gioco, **Allora** il record e l'ultima
   velocità scelta ci sono ancora.

---

### User Story 3 - Scegliere l'aspetto: moderno o classico (Priority: P2)

Gioco con una grafica moderna, colorata e fluida. Se ho nostalgia, passo al tema classico: schermo
verde, quadratini scuri, niente effetti, come sul vecchio telefono.

**Why this priority**: è la parte "remake". Senza, sarebbe uno Snake come tanti.

**Independent Test**: si cambia tema dal menu, si gioca una partita con ciascuno e si verifica che
cambi solo l'aspetto.

**Acceptance Scenarios**:

1. **Dato** il primo avvio, **Quando** si apre il gioco, **Allora** vedo il tema moderno.
2. **Dato** il menu, **Quando** scelgo il tema classico, **Allora** menu e campo diventano verdi a
   quadratini e la scelta resta al prossimo avvio.
3. **Dato** lo stesso campo e la stessa velocità, **Quando** gioco con i due temi, **Allora** regole,
   velocità e punti sono identici.

---

### User Story 4 - Catturare gli animaletti bonus (Priority: P3)

Ogni tanto compare un animaletto che resta poco. Se lo prendo in tempo guadagno molti più punti, ma
rischio di chiudermi da solo per inseguirlo.

**Why this priority**: aggiunge scelta e rischio, ed è un tratto tipico dello Snake del 3310.

**Independent Test**: si mangiano 5 cibi, si verifica che compaia l'animaletto, poi si prova una
volta a prenderlo e una volta a lasciarlo scappare.

**Acceptance Scenarios**:

1. **Dato** che ho mangiato 5 cibi, **Quando** mangio il quinto, **Allora** compare un animaletto in
   una casella libera, con un conto alla rovescia visibile.
2. **Dato** l'animaletto presente, **Quando** lo raggiungo, **Allora** guadagno più punti di un cibo
   normale, tanti di più quanto prima arrivo, e il serpente non si allunga.
3. **Dato** l'animaletto presente, **Quando** il conto arriva a zero, **Allora** sparisce senza
   togliermi punti.

---

### User Story 5 - Giocare nei labirinti (Priority: P3)

Scelgo il campo libero oppure uno di 5 labirinti con muri disposti in modo diverso. Se sbatto contro
un muro la partita finisce. Ogni campo ha il suo record.

**Why this priority**: dà varietà e durata, ma si appoggia su tutto il resto.

**Independent Test**: si apre ogni labirinto, si controlla che i muri facciano finire la partita e
che il cibo sia sempre raggiungibile.

**Acceptance Scenarios**:

1. **Dato** il menu, **Quando** apro la scelta del campo, **Allora** vedo il campo libero e 5
   labirinti, ciascuno con un'anteprima e il suo record.
2. **Dato** un labirinto, **Quando** la testa tocca un muro, **Allora** la partita finisce.
3. **Dato** un labirinto con aperture sul bordo, **Quando** il serpente esce da un'apertura,
   **Allora** rientra dal lato opposto.

---

### User Story 6 - Fermarsi e riprendere (Priority: P3)

Se arriva una chiamata, cambio finestra o devo scendere dalla metro, la partita va in pausa da sola.
Quando torno riprendo da dove ero.

**Why this priority**: sul telefono le interruzioni sono normali e perdere la partita è frustrante.

**Independent Test**: durante una partita si blocca il telefono o si cambia finestra sul PC, poi si
torna al gioco.

**Acceptance Scenarios**:

1. **Dato** una partita in corso, **Quando** premo pausa, **Allora** tutto si ferma, compreso il
   conto dell'animaletto.
2. **Dato** una partita in corso, **Quando** il gioco non è più in primo piano, **Allora** va in
   pausa da solo.
3. **Dato** una partita in pausa, **Quando** premo "Riprendi", **Allora** parte un conto di 3 secondi
   e poi il gioco continua con lo stesso serpente e gli stessi punti.

### Edge Cases

- **Due comandi velocissimi** (per esempio su e poi subito sinistra): vengono eseguiti in ordine, uno
  per mossa, senza far girare il serpente su sé stesso.
- **Testa sulla casella che la coda sta lasciando**: è permesso, la partita continua.
- **Campo tutto pieno**: non c'è più posto per il cibo; la partita finisce con una schermata di
  vittoria e il punteggio vale per il record.
- **Nessuna casella libera per l'animaletto**: non compare e il gioco prosegue.
- **Cibo e animaletto**: non compaiono mai sul serpente, su un muro o uno sopra l'altro.
- **Telefono ruotato o finestra ridimensionata**: il gioco va in pausa e si adatta, senza tagliare il
  campo.
- **Record non salvabile o rovinato**: si può giocare lo stesso e un messaggio semplice avvisa che il
  record non è stato salvato o letto.
- **Senza internet**: dopo la prima apertura riuscita il gioco funziona per intero.
- **Scorrimento del dito sul telefono**: durante la partita non deve spostare o ricaricare la
  schermata.

## Requirements *(mandatory)*

### Functional Requirements

**Partita**

- **FR-001**: Il gioco DEVE svolgersi su un campo a caselle con le stesse dimensioni su telefono e
  PC, così i record sono confrontabili.
- **FR-002**: Il serpente DEVE partire lungo 3 caselle e muoversi da solo, una casella per mossa.
- **FR-003**: Il gioco DEVE accettare le quattro direzioni e ignorare l'inversione diretta.
- **FR-004**: Il gioco DEVE ricordare fino a due comandi ravvicinati ed eseguirli uno per mossa.
- **FR-005**: Ogni cibo mangiato DEVE allungare il serpente di una casella e dare tanti punti quanto
  la velocità scelta (da 1 a 9).
- **FR-006**: DEVE esserci sempre un cibo sul campo durante la partita, in una casella libera.
- **FR-007**: Dove non c'è un muro, il serpente che esce da un bordo DEVE rientrare dal lato opposto.
- **FR-008**: La partita DEVE finire quando la testa tocca il corpo o un muro. Se il campo è tutto
  pieno, DEVE finire con una schermata di vittoria.
- **FR-009**: A fine partita il gioco DEVE mostrare punteggio, record del campo e i tasti "Rigioca" e
  "Menu". Se il punteggio supera il record, DEVE mostrare anche "Nuovo record".

**Velocità, bonus e labirinti**

- **FR-010**: Il giocatore DEVE poter scegliere una velocità da 1 a 9; ogni livello DEVE essere più
  veloce del precedente e restare uguale per tutta la partita.
- **FR-011**: Un animaletto bonus DEVE comparire ogni 5 cibi mangiati e restare al massimo 30 mosse.
  Ce n'è uno solo alla volta e il conteggio dei 5 cibi riparte quando viene preso o sparisce.
  Il tempo rimasto DEVE essere visibile.
- **FR-012**: L'animaletto DEVE dare 5 volte i punti di un cibo, più un punto per ogni mossa rimasta,
  senza allungare il serpente.
- **FR-013**: Il gioco DEVE offrire un campo libero e 5 labirinti diversi, uno dei quali
  completamente chiuso dai muri sui quattro lati. La scelta DEVE mostrare anteprima e record di
  ogni campo.
- **FR-014**: In ogni labirinto tutte le caselle libere DEVONO essere raggiungibili e senza vicoli
  ciechi (almeno due caselle libere vicine), e la partenza DEVE lasciare almeno 5 caselle libere
  davanti al serpente.

**Comandi**

- **FR-015**: Sul telefono il serpente DEVE guidarsi scorrendo il dito; il giocatore DEVE poter
  attivare in alternativa quattro tasti direzione sullo schermo.
- **FR-016**: Sul PC il serpente DEVE guidarsi con le frecce o con W, A, S, D.
- **FR-017**: Tutti i menu DEVONO essere usabili sia con il dito sia con la sola tastiera.
- **FR-018**: Il giocatore DEVE poter mettere in pausa, riprendere o abbandonare la partita. La pausa
  DEVE scattare da sola quando il gioco non è in primo piano o lo schermo cambia forma. Alla ripresa
  DEVE esserci un conto di 3 secondi.

**Aspetto e suoni**

- **FR-019**: Il gioco DEVE offrire un tema moderno (predefinito) e un tema classico verde a
  quadratini; il tema NON DEVE cambiare regole, velocità o punti.
- **FR-020**: In entrambi i temi serpente, cibo, animaletto e muri DEVONO distinguersi anche per
  forma, non solo per colore.
- **FR-021**: Il gioco DEVE avere suoni brevi per cibo, bonus, fine partita e nuovo record, e una
  vibrazione sul telefono quando è disponibile. Suoni e vibrazione DEVONO potersi spegnere.
- **FR-022**: Se il dispositivo chiede di ridurre le animazioni, il gioco DEVE togliere gli effetti
  non necessari.
- **FR-023**: Grafica, suoni e labirinti DEVONO essere originali: niente logo, nome del marchio o file
  presi dal telefono o dal gioco di allora.
- **FR-024**: Tutti i testi DEVONO essere in italiano.

**Dati**

- **FR-025**: Il gioco DEVE salvare sul dispositivo un record per ogni campo, con la velocità a cui è
  stato fatto, e le ultime scelte (velocità, campo, tema, suoni, comandi).
  Se il salvataggio non riesce o i dati sono rovinati, DEVE avvisare e lasciar giocare lo stesso.
- **FR-026**: Il giocatore DEVE poter azzerare i record, dopo una richiesta di conferma.
- **FR-027**: Il gioco NON DEVE chiedere account né raccogliere o inviare dati personali.
- **FR-028**: Dopo la prima apertura il gioco DEVE funzionare per intero senza internet.

### Key Entities

- **Partita**: campo, velocità, serpente, cibo, eventuale animaletto, punti, stato (in corso, in
  pausa, persa, vinta).
- **Campo**: nome, disposizione dei muri, punto e direzione di partenza.
- **Record**: miglior punteggio di un campo, velocità usata e data. Uno per campo.
- **Preferenze**: ultima velocità, ultimo campo, tema, suoni, vibrazione, tipo di comandi sul
  telefono.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Dall'apertura del gioco si comincia a giocare in meno di 10 secondi e con al massimo 2
  tocchi.
- **SC-002**: Almeno 3 persone su 3 che non l'hanno mai visto riescono a mangiare il primo cibo entro
  30 secondi, senza spiegazioni.
- **SC-003**: Su 50 cambi di direzione validi, tutti e 50 vengono eseguiti, sia sul telefono sia sul
  PC.
- **SC-004**: Una partita di 10 minuti alla velocità 9 si svolge senza blocchi o scatti visibili.
- **SC-005**: Chiudendo e riaprendo il gioco 10 volte, record e preferenze ci sono ancora tutte e 10.
- **SC-006**: Con il telefono in modalità aereo si gioca una partita completa in ognuno dei 6 campi.
- **SC-007**: La stessa serie di mosse nelle stesse condizioni dà lo stesso punteggio su telefono e
  PC, con entrambi i temi.
- **SC-008**: Mattia, provando il tema classico, conferma che ricorda lo schermo del 3310.

## Assumptions

- Il riferimento è lo Snake del Nokia 3310, quello con labirinti, bonus e bordi attraversabili. È un
  omaggio con regole simili, non una copia esatta: numeri e punteggi sono scelti per questo gioco.
- I dispositivi da garantire sono un telefono Android recente e un PC con Windows 11. Altri
  dispositivi possono funzionare ma non vengono promessi.
- Gioca una persona alla volta. I record restano sul singolo dispositivo: telefono e PC hanno record
  separati.
- "Snake Remake" è un nome provvisorio, da confermare prima di un'eventuale pubblicazione.
- Il modo di portare il gioco sul telefono si decide nel piano. Se richiede di metterlo online, serve
  prima l'ok esplicito di Mattia.
- **Fuori dalla prima versione**: poteri speciali, sfide tra più giocatori, classifica online, record
  condivisi tra dispositivi, account, pubblicità, acquisti, negozi di app.
