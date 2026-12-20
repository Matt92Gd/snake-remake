# Implementation Plan: Snake Remake

**Branch**: `001-snake-remake` (solo un nome, niente Git per ora) | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)

## Summary

Un solo gioco, scritto come pagina web che funziona da sola, senza librerie e senza internet.

- **Sul PC** si apre con un doppio clic su `gioco/index.html`, in Edge o Chrome.
- **Sul telefono** la stessa pagina sta dentro una piccola app Android. Si crea un file APK (il
  pacchetto di installazione) e si copia con il cavo USB. Non serve pubblicare niente.

Le regole del gioco stanno in un "motore" separato da grafica e comandi: così si provano
automaticamente e sono identiche su telefono e PC. Motivi e alternative: [research.md](./research.md).

## Technical Context

**Language/Version**: HTML, CSS e JavaScript standard (il linguaggio delle pagine web); Java 17 solo
per la piccola app Android, una sola schermata.

**Primary Dependencies**: nessuna libreria dentro il gioco. Solo strumenti per costruire e provare:

| Strumento | Versione | A cosa serve | Verifica del 2026-12-20 |
|---|---|---|---|
| Node.js | 22.14.0 | esegue i test del motore | già sul PC |
| `@playwright/test` | 1.66.0 | prova il gioco in un browser vero | npm; RepoGuard: nessun problema noto |
| Android Gradle Plugin | 8.8.0 | costruisce l'app Android | presente nell'archivio Google |
| Gradle | 8.10.2 | fa partire la costruzione | sito Gradle, codice di controllo in research.md |
| Android SDK / build-tools | 35 / 35.0.0 | strumenti Android | già sul PC |
| JDK | 17.0.13 | richiesto dalla costruzione | già sul PC |

**Storage**: memoria locale del browser o dell'app (`localStorage`), vedi
[contracts/salvataggio.md](./contracts/salvataggio.md).

**Testing**: `node --test` (già dentro Node) per il motore; Playwright con Edge già installato per
schermate e comandi; emulatore Android e telefono vero per l'app.

**Target Platform**: Windows 11 con Edge o Chrome; Android 10 o successivo (API 29+).

**Project Type**: gioco a pagina singola, più contenitore Android.

**Performance Goals**: movimento fluido a 60 immagini al secondo; mossa più rapida ogni 90 ms.

**Constraints**: nessun accesso a internet; la pagina deve partire dal disco, quindi niente moduli
JavaScript (`type="module"`), che i browser bloccano sui file locali.

**Scale/Scope**: 1 giocatore, 6 campi, 2 temi, 5 schermate.

## Constitution Check

*Controllato prima della ricerca e di nuovo a progetto finito.*

| Principio | Prima | Dopo | Come viene rispettato |
|---|---|---|---|
| I. Italiano semplice | OK | OK | Documenti e testi del gioco in italiano, termini spiegati |
| II. Ok per cose irreversibili | OK | OK | Nessuna pubblicazione prevista. Ok a parte per creare la firma dell'app e installarla |
| III. Librerie verificate | OK | OK | Zero librerie nel gioco; versioni fissate nella tabella sopra |
| IV. Test veri | OK | OK | Ogni requisito ha una prova, vedi [quickstart.md](./quickstart.md) |
| V. RepoGuard, avvisi mai zittiti | OK | OK | RepoGuard a fine lavoro, con esito riportato |

Nessuna eccezione richiesta.

## Project Structure

### Documentation (this feature)

```text
specs/001-snake-remake/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── motore.md
│   ├── comandi-e-schermate.md
│   └── salvataggio.md
└── tasks.md             # lo crea /speckit-tasks
```

### Source Code (repository root)

```text
gioco/                   # il gioco completo: basta questa cartella
├── index.html
├── stile.css
└── js/
    ├── campi.js         # campo libero e 5 labirinti
    ├── motore.js        # regole, senza grafica
    ├── salvataggio.js   # record, preferenze, partita in pausa
    ├── disegno.js       # i due temi
    ├── suoni.js         # suoni creati dal codice e vibrazione
    ├── comandi.js       # dito, tasti a schermo, tastiera
    └── app.js           # schermate, tempo, pausa

android/                 # contenitore per il telefono
├── gradlew.bat, gradle/wrapper/
├── settings.gradle, build.gradle
└── app/
    ├── build.gradle     # prende i file da ../../gioco, senza copie doppie
    └── src/main/        # manifest, icona, MainActivity.java

tests/
├── motore/              # node --test
├── schermate/           # Playwright
└── android/             # app nell'emulatore

package.json, package-lock.json, playwright.config.js, README.md, .gitignore
```

**Structure Decision**: una sola copia del gioco in `gioco/`. L'app Android la include quando viene
costruita, così PC e telefono non possono avere regole diverse.

## Ordine di costruzione

1. Motore con i suoi test, poi partita giocabile sul PC (storia 1).
2. Subito dopo, **prova breve su Android**: app minima nell'emulatore, per verificare presto salvataggio,
   dito e tasto Indietro. È il punto meno certo del piano: meglio scoprirlo all'inizio.
3. Velocità e record, temi, bonus, labirinti, pausa (storie 2-6).
4. Collaudo completo, RepoGuard, poi installazione sul telefono con l'ok di Mattia.

## Rischi

| Rischio | Rimedio |
|---|---|
| Il salvataggio si comporta in modo diverso dentro l'app Android | Prova al passo 2; riserva già scelta in research.md, punto 3 |
| Android chiude il gioco mentre è in pausa | La partita in pausa viene salvata e si ritrova |
| Si perde la firma dell'app | Si conserva fuori dal progetto e con una copia: senza, gli aggiornamenti richiedono di disinstallare e i record si perdono |
| Spostare o rinominare la cartella sul PC | I record sul PC possono ripartire da zero: si sceglie la posizione una volta sola |

## Complexity Tracking

Nessuna violazione da giustificare.
