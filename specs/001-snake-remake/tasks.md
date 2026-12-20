---

description: "Elenco dei lavori per Snake Remake"
---

# Tasks: Snake Remake

**Input**: documenti in `specs/001-snake-remake/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: obbligatori, li chiede il Principio IV della costituzione. Si scrivono prima del codice e si
controlla che falliscano; poi si scrive il codice che li fa passare.

**Organization**: i lavori sono divisi per storia, così ogni parte si può provare da sola.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: si può fare insieme ad altri, perché tocca file diversi
- **[US1]...[US6]**: la storia di spec.md a cui appartiene
- **🔒 OK**: ci si ferma e si chiede a Mattia prima di procedere

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: preparare cartelle e strumenti

- [X] T001 Creare `package.json` con `"private": true`, senza `"type": "module"`, con gli script `test:motore`, `test:schermate` e `test:android` e la sola dipendenza di sviluppo `@playwright/test` fissata a 1.66.0 esatta; ricontrollarla con `repoguard --check-package npm:@playwright/test@1.66.0`, poi `npm install` per creare `package-lock.json`
- [X] T002 [P] Creare `.gitignore` con `node_modules/`, risultati dei test, cartelle di costruzione Android, `local.properties`, `*.jks`, `*.keystore`, `*.apk`, `.env*`
- [X] T003 [P] Creare `playwright.config.js` con due progetti che usano l'Edge installato (`channel: 'msedge'`, nessun browser da scaricare): `pc` per la tastiera e `telefono` con tocco e schermo verticale; i test aprono `gioco/index.html` dal disco. Un terzo progetto, `android`, legge `tests/android/` e parte solo con `npm run test:android`
- [X] T004 [P] Creare `README.md` in italiano: a cosa serve, come si gioca sul PC, come si prova, rimando a `specs/001-snake-remake/quickstart.md` per il telefono

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: la base che serve a tutte le storie

**⚠️ CRITICAL**: le storie iniziano solo quando questa fase è finita

- [X] T005 [P] Scrivere `tests/motore/campi.test.js` per il campo libero: 20 × 20, nessun muro, partenza valida secondo data-model.md `Campo.partenza`
- [X] T006 [P] Scrivere `tests/motore/caso.test.js`: stesso seme uguale sequenza, semi diversi sequenze diverse, valori sempre nei limiti
- [X] T007 Creare `gioco/js/campi.js` con `Snake.campi.tutti` e il campo `libero`, secondo data-model.md `Campo.id`, `Campo.nome`, `Campo.muri` e `Campo.partenza`
- [X] T008 Creare `gioco/js/motore.js` con l'oggetto globale `Snake`, il generatore casuale con seme (data-model.md `Partita.caso`) e gli errori chiari per valori inesistenti richiesti da `contracts/motore.md`
- [X] T009 Creare `gioco/index.html` e `gioco/stile.css`: struttura delle 5 schermate di `contracts/comandi-e-schermate.md`, testi in italiano, script normali e non moduli, nessun indirizzo internet, regola di sicurezza della pagina (CSP) che vieta collegamenti esterni

**Checkpoint**: la pagina si apre con doppio clic senza errori e i test della base passano

---

## Phase 3: User Story 1 - Giocare una partita (Priority: P1) 🎯 MVP

**Goal**: giocare una partita intera sul campo libero, su PC e telefono

**Independent Test**: da "Gioca" a "Rigioca", una volta sul PC e una sul telefono

### Tests for User Story 1 ⚠️

- [X] T010 [P] [US1] Scrivere `tests/motore/partita.test.js`: partenza con 3 caselle, movimento, bordi, inversione ignorata, 2 comandi in attesa, cibo e crescita, cibo sempre su casella libera, morso al corpo, casella lasciata dalla coda, campo pieno con vittoria, partita finita che non cambia più, dati ricevuti mai modificati
- [X] T011 [P] [US1] Scrivere `tests/motore/ripetibile.test.js`: stesso seme e stesse 500 mosse danno la stessa partita e gli stessi punti (SC-007)
- [X] T012 [P] [US1] Scrivere `tests/schermate/partita.spec.js`: "Gioca", frecce e W A S D, scorrimento del dito, 50 cambi di direzione tutti eseguiti (SC-003), pagina che non si sposta sotto il dito, schermata di fine e "Rigioca"

### Implementation for User Story 1

- [X] T013 [US1] Completare `gioco/js/motore.js` con `nuovaPartita`, `comanda`, `avanza` e `millisecondiPerMossa` nell'ordine di mosse di data-model.md, rispettando data-model.md `Partita.campoId`, `Partita.velocita`, `Partita.serpente`, `Partita.direzione`, `Partita.comandi`, `Partita.cibo`, `Partita.punti` e `Partita.stato`
- [X] T014 [P] [US1] Creare `gioco/js/comandi.js`: frecce, W A S D e scorrimento del dito con la soglia di `contracts/comandi-e-schermate.md`
- [X] T015 [P] [US1] Creare `gioco/js/disegno.js` con una prima grafica moderna semplice: campo, serpente fluido tra una mossa e l'altra, cibo; nitida su schermi ad alta definizione
- [X] T016 [US1] Creare `gioco/js/app.js`: passaggio tra Menu, Partita e Fine, mosse a tempo fisso indipendenti dallo schermo, punti, "Rigioca"; seme impostabile dall'indirizzo (`?seme=`) e `Snake.app.leggiPartita()` in sola lettura per i test

### Prova breve su Android (il punto meno certo del piano)

- [X] T017 [P] [US1] Creare la base di `android/`: `settings.gradle`, `build.gradle` con Android Gradle Plugin 8.8.0, `gradlew.bat` e `gradle/wrapper/gradle-wrapper.properties` con Gradle 8.10.2 e il codice di controllo scritto in research.md, punto 4
- [X] T018 [US1] Creare `android/app/build.gradle`: minSdk 29, compileSdk e targetSdk 35, file del gioco presi da `gioco/` senza copie, versione di prova con identificativo diverso (`.prova`), così non tocca mai l'app definitiva e i suoi record
- [X] T019 [US1] Creare `android/app/src/main/AndroidManifest.xml`, icona originale in `android/app/src/main/res/` e `android/app/src/main/java/app/snakeremake/MainActivity.java` secondo "Contenitore Android" di `contracts/comandi-e-schermate.md`: solo file interni, solo permesso di vibrazione, rotazione senza riavvio
- [X] T020 [US1] Scrivere ed eseguire `tests/android/avvio.spec.js` nell'emulatore: l'app si apre, si gioca con il dito, un dato salvato resta dopo la chiusura completa, il permesso internet non c'è. Se il salvataggio non regge, applicare la riserva di research.md, punto 3, e ripetere
- [ ] T021 [US1] 🔒 OK Installare la versione di prova sul telefono collegato con `adb install` e provare una partita in modalità aereo; annotare l'esito in `specs/001-snake-remake/collaudo.md`

**Checkpoint**: si gioca davvero su PC e telefono. Mattia prova e dice se il movimento gli piace

---

## Phase 4: User Story 2 - Scegliere la velocità e battere il record (Priority: P2)

**Goal**: 9 velocità e record che resta salvato

**Independent Test**: due partite a velocità diverse, poi chiudere e riaprire

### Tests for User Story 2 ⚠️

- [X] T022 [P] [US2] Scrivere `tests/motore/velocita.test.js`: 9 livelli sempre più rapidi secondo la tabella di data-model.md, punti del cibo uguali al livello
- [X] T023 [P] [US2] Scrivere `tests/motore/salvataggio.test.js` con una memoria finta: lettura, valori mancanti, dati rovinati scartati solo in parte, scrittura non riuscita, record battuto, pari e inferiore
- [X] T024 [P] [US2] Scrivere `tests/schermate/record.spec.js`: scelta velocità, "Nuovo record", record e scelte ancora presenti dopo 10 riaperture (SC-005), avviso se non si può salvare, azzeramento con conferma

### Implementation for User Story 2

- [X] T025 [US2] Creare `gioco/js/salvataggio.js` secondo `contracts/salvataggio.md`, con data-model.md `Record.punti`, `Record.velocita`, `Record.data`, `Preferenze.velocita`, `Preferenze.campoId`, `Preferenze.tema`, `Preferenze.suoni`, `Preferenze.vibrazione` e `Preferenze.comandi`
- [X] T026 [US2] Aggiungere in `gioco/index.html`, `gioco/stile.css` e `gioco/js/app.js` la scelta della velocità, il record nel Menu e in Partita, "Nuovo record", gli avvisi di salvataggio e "Azzera record" con conferma nelle Opzioni

**Checkpoint**: storie 1 e 2 funzionano

---

## Phase 5: User Story 3 - Scegliere l'aspetto: moderno o classico (Priority: P2)

**Goal**: i due temi, con le stesse regole

**Independent Test**: una partita per tema, cambia solo l'aspetto

### Tests for User Story 3 ⚠️

- [X] T027 [P] [US3] Scrivere `tests/schermate/temi.spec.js`: moderno al primo avvio, classico che resta dopo la riapertura, stessi comandi e stesso seme con stessi punti nei due temi, contrasto dei testi almeno 4,5 a 1, meno animazioni se richiesto dal dispositivo

### Implementation for User Story 3

- [X] T028 [US3] Completare il tema moderno in `gioco/js/disegno.js` e `gioco/stile.css` con le forme di `contracts/comandi-e-schermate.md` ed effetti che si spengono con "meno animazioni"
- [X] T029 [US3] Aggiungere il tema classico in `gioco/js/disegno.js` e `gioco/stile.css`: verde, quadratini, nessuna sfumatura, movimento a scatti
- [X] T030 [US3] Aggiungere la scelta del tema nelle Opzioni in `gioco/index.html` e `gioco/js/app.js`, applicata subito e salvata
- [X] T031 [US3] Fotografare le schermate nei due temi, su misura PC e telefono, e mostrarle a Mattia per la conferma di SC-008; annotare l'esito in `specs/001-snake-remake/collaudo.md`

**Checkpoint**: il remake ha il suo aspetto

---

## Phase 6: User Story 4 - Catturare gli animaletti bonus (Priority: P3)

**Goal**: un animaletto a tempo ogni 5 cibi

**Independent Test**: mangiare 5 cibi, poi prenderlo una volta e lasciarlo scappare un'altra

### Tests for User Story 4 ⚠️

- [X] T032 [P] [US4] Scrivere `tests/motore/bonus.test.js`: comparsa al quinto cibo, 30 mosse, punti giusti alla prima e all'ultima mossa utile, nessuna crescita, sparizione, conteggio che riparte, uno solo alla volta, campo quasi pieno
- [X] T033 [P] [US4] Scrivere `tests/schermate/bonus.spec.js`: animaletto e tempo rimasto visibili, punti aggiornati

### Implementation for User Story 4

- [X] T034 [US4] Aggiungere l'animaletto in `gioco/js/motore.js` secondo data-model.md `Partita.bonus` e `Partita.cibiVersoBonus`, compresi i casi limite descritti lì
- [X] T035 [US4] Disegnare animaletto e tempo rimasto nei due temi in `gioco/js/disegno.js` e `gioco/js/app.js`

**Checkpoint**: il bonus funziona in entrambi i temi

---

## Phase 7: User Story 5 - Giocare nei labirinti (Priority: P3)

**Goal**: 5 labirinti, ognuno con il suo record

**Independent Test**: aprire ogni labirinto, sbattere contro un muro, controllare il record separato

### Tests for User Story 5 ⚠️

- [X] T036 [P] [US5] Estendere `tests/motore/campi.test.js` ai 5 labirinti: caselle libere tutte collegate, nessun vicolo cieco, 5 caselle libere davanti, `scatola` chiusa sui quattro lati, campi tutti diversi; aggiungere la fine contro un muro e il passaggio dalle aperture
- [X] T037 [P] [US5] Scrivere `tests/schermate/campi.spec.js`: 6 anteprime, scelta con dito e tastiera, record separato per campo

### Implementation for User Story 5

- [X] T038 [US5] Disegnare i 5 labirinti originali in `gioco/js/campi.js` secondo data-model.md `Campo.id`, `Campo.muri` e `Campo.partenza`
- [X] T039 [US5] Aggiungere la schermata Campi con anteprime e record in `gioco/index.html`, `gioco/stile.css` e `gioco/js/app.js`, e i muri nei due temi in `gioco/js/disegno.js`

**Checkpoint**: 6 campi giocabili

---

## Phase 8: User Story 6 - Fermarsi e riprendere (Priority: P3)

**Goal**: non perdere la partita quando si viene interrotti

**Independent Test**: bloccare il telefono o cambiare finestra durante una partita, poi riprendere

### Tests for User Story 6 ⚠️

- [X] T040 [P] [US6] Scrivere `tests/motore/partita-valida.test.js`: una partita salvata e riletta prosegue identica; partite rovinate o impossibili vengono rifiutate
- [X] T041 [P] [US6] Scrivere `tests/schermate/pausa.spec.js`: tasto, Spazio, P, Esc, finestra in secondo piano, misura cambiata, conto 3-2-1, interruzione durante il conto, nessuna mossa recuperata, "Riprendi" dopo la riapertura, conferma prima di una nuova partita
- [X] T042 [P] [US6] Scrivere `tests/android/pausa.spec.js`: tasto Home e ritorno, rotazione, tasto Indietro, app chiusa dal sistema e riaperta

### Implementation for User Story 6

- [X] T043 [US6] Aggiungere `partitaValida` in `gioco/js/motore.js` e la voce `snake.partita.v1` in `gioco/js/salvataggio.js`
- [X] T044 [US6] Aggiungere pausa, conto di 3 secondi, "Riprendi" e abbandono in `gioco/index.html`, `gioco/stile.css` e `gioco/js/app.js`
- [X] T045 [US6] Collegare secondo piano e tasto Indietro in `android/app/src/main/java/app/snakeremake/MainActivity.java`

**Checkpoint**: tutte le storie funzionano

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: rifiniture comuni e collaudo finale

- [X] T046 [P] Scrivere `tests/schermate/suoni.spec.js`: il suono giusto per cibo, bonus, fine e nuovo record; niente suoni o vibrazione se spenti; il gioco va avanti se l'audio non è disponibile
- [X] T047 [P] Scrivere `tests/schermate/menu.spec.js`: tutti i menu con la sola tastiera e con il solo tocco, 4 tasti direzione a schermo, tasti grandi almeno 48 punti, partita avviata con al massimo 2 tocchi (SC-001), nessuna richiesta verso internet
- [X] T048 Creare `gioco/js/suoni.js` con suoni originali e vibrazione e collegarlo in `gioco/index.html` e `gioco/js/app.js`, con gli interruttori nelle Opzioni
- [X] T049 Aggiungere i 4 tasti direzione in `gioco/js/comandi.js`, `gioco/index.html` e `gioco/stile.css`, attivabili nelle Opzioni secondo data-model.md `Preferenze.comandi`
- [X] T050 Eseguire `npm run test:motore`, `npm run test:schermate` e `npm run test:android`, più il controllo `lint` di Android in `android/`; correggere le cause, senza saltare test né zittire avvisi
- [X] T051 Eseguire `repoguard .` sulla cartella del progetto, correggere e ripetere; riportare l'esito in `specs/001-snake-remake/collaudo.md`
- [X] T052 🔒 OK Creare la firma definitiva fuori dal progetto, in `%USERPROFILE%\.android\snake-remake\`, senza mostrare la password, e farla leggere da `android/app/build.gradle`; ricordare a Mattia di farne una copia. Confermare prima nome dell'app e identificativo `app.snakeremake`, che poi non si cambia più
- [X] T053 Costruire l'app definitiva `SnakeRemake.apk` da `android/` e controllarne firma, permessi e versione
- [X] T054 🔒 OK Installare `SnakeRemake.apk` sul telefono collegato e, con un ok a parte, togliere la versione di prova
- [ ] T055 Fare con Mattia le prove a mano di `specs/001-snake-remake/quickstart.md` (SC-001, SC-002, SC-003, SC-004, SC-005, SC-006, SC-008) e scrivere in `specs/001-snake-remake/collaudo.md` cosa è riuscito e cosa non è stato provato
- [X] T056 [P] Aggiornare `README.md` con lo stato finale e la nota del progetto nel second brain

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: subito. **Foundational**: dopo Setup, blocca tutte le storie.
- **Storia 1**: dopo Foundational. È la base giocabile per tutte le altre.
- **Storie 2-6**: dopo la storia 1.
- **Rifiniture**: dopo tutte le storie.

```text
Setup -> Base -> US1 -> US2 -> US3 -> US4 -> US5 -> US6 -> Rifiniture
```

### User Story Dependencies

- **US2** usa solo US1.
- **US3** usa US2 per ricordare il tema scelto.
- **US4** usa US1; l'animaletto va disegnato nei temi di US3.
- **US5** usa US2 per i record e US3 per disegnare i muri.
- **US6** usa US2 per salvare la partita. Salva anche l'animaletto, quindi conviene farla dopo US4.

### Within Each User Story

- Prima i test, che devono fallire; poi il codice; poi il controllo della storia da sola.
- I lavori 🔒 OK non partono senza la risposta di Mattia. Se manca, si va avanti con quelli che non ne
  dipendono.

### Parallel Opportunities

- T002, T003 e T004; T005 e T006.
- I test di ogni storia tra loro: T010-T012, T022-T024, T032-T033, T036-T037, T040-T042, T046-T047.
- In US1: T014 e T015, e la base Android T017 mentre si fa il gioco.
- Più storie insieme **non** conviene: toccano quasi tutte `app.js` e `disegno.js`.

---

## Parallel Example: User Story 1

```text
Insieme: T010 tests/motore/partita.test.js
         T011 tests/motore/ripetibile.test.js
         T012 tests/schermate/partita.spec.js
Poi:     T013 gioco/js/motore.js
Insieme: T014 gioco/js/comandi.js
         T015 gioco/js/disegno.js
         T017 base di android/
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

Si fanno T001-T021 e ci si ferma: c'è già uno Snake giocabile su PC e telefono. Mattia lo prova e può
correggere la rotta prima del resto.

### Incremental Delivery

Dopo ogni storia si rifanno tutti i test già scritti e il gioco resta sempre giocabile.

---

## Notes

- Il telefono collegato il 2026-12-20 ha Android 17, compatibile con il piano (minimo Android 10), ed è
  già autorizzato a ricevere app dal PC. Non è stato installato niente.
- La cartella non usa Git: i salvataggi di versione si aggiungono solo se Mattia lo chiede.
- Nessun lavoro pubblica qualcosa online.
