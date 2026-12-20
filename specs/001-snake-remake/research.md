# Ricerca e scelte: Snake Remake

Verifiche fatte il 2026-12-20. Nessun punto resta da chiarire.

## 1. Come è fatto il gioco

- **Decision**: pagina web con HTML, CSS e JavaScript, senza librerie e senza passaggi di costruzione.
- **Rationale**: lo stesso codice gira su PC e telefono. Uno Snake non ha bisogno di un motore di gioco;
  meno pezzi vuol dire meno aggiornamenti e meno problemi di sicurezza.
- **Alternatives considered**: motori come Godot o Unity (enormi per questo gioco); due programmi
  separati (doppio lavoro e regole che rischiano di diventare diverse).

## 2. Come si apre sul PC

- **Decision**: doppio clic su `gioco/index.html`.
- **Rationale**: nessuna installazione. **Provato** con una paginetta di test in Edge: aperta due volte
  dal disco, il dato salvato la prima volta c'era ancora la seconda.
- **Conseguenza**: si usano script normali e non moduli, che i browser bloccano sui file locali.
- **Alternatives considered**: programma `.exe` (pesante); piccolo server sul PC (da avviare ogni volta).

## 3. Come si porta sul telefono

- **Decision**: piccola app Android con una sola schermata che mostra la pagina contenuta al suo
  interno (`file:///android_asset/index.html`), da installare con un file APK.
- **Rationale**: non si pubblica niente, funziona in modalità aereo dal primo avvio. L'app non chiede il
  permesso di usare internet, quindi non può inviare dati. Gli strumenti Android sono già sul PC. La
  documentazione Android conferma che i file interni all'app restano accessibili in questo modo.
- **Da provare presto**: il salvataggio dentro l'app. Non è ancora stato provato.
- **Riserva**: se non bastasse, l'app consegna gli stessi file alla pagina da un indirizzo interno
  (`shouldInterceptRequest`), sempre senza internet e senza librerie.
- **Alternatives considered**:

| Alternativa | Perché no |
|---|---|
| Copiare la pagina sul telefono e aprirla | Android la apre in modi diversi e i record non sono garantiti |
| Sito installabile dal browser (PWA) | Codice più semplice, ma va messo online: serve l'ok di Mattia. Resta possibile in futuro |
| Capacitor 9.2.0 | Fa la stessa cosa, ma aggiunge librerie per una sola schermata |

## 4. Versioni degli strumenti Android

- **Decision**: Android Gradle Plugin 8.8.0, Gradle 8.10.2, API 35, build-tools 35.0.0, JDK 17.
- **Rationale**: è la stessa coppia usata in altri progetti Android su questo PC, quindi già collaudata.
  Google indica per la 8.8 proprio Gradle 8.10.2, JDK 17 e API 35 come massimo.
- **Codice di controllo di Gradle** (da mettere nel progetto, blocca file alterati):
  `31c55713e40233a8303827ceb42ca48a47267a0ad4bab9177123121e71524c26`
- **Alternatives considered**: la serie più recente (9.5.3 con Gradle 9.9.4): nessun vantaggio per
  una sola schermata e nuovi scaricamenti da collaudare.

## 5. Test

- **Decision**: `node --test` per le regole e `@playwright/test` 1.66.0 per schermate e comandi, usando
  l'Edge già installato.
- **Rationale**: il primo è già dentro Node. Il secondo muove davvero tasti e dito in un browser. La
  1.66.1 è uscita da 2 giorni e RepoGuard consiglia di aspettare; sulla 1.66.0 non trova problemi.
- **Alternatives considered**: Vitest 5.1.2 (una libreria in più per ciò che Node fa già).

## 6. Movimento uguale ovunque

- **Decision**: il motore avanza a mosse fisse; la grafica riempie gli spazi tra una mossa e l'altra.
  Il caso (posizione del cibo) parte da un numero, il "seme": stesso seme e stesse mosse danno la stessa
  partita.
- **Rationale**: un telefono lento non cambia le regole, e i test possono ripetere partite identiche.
- **Alternatives considered**: legare il movimento alla velocità dello schermo (cambierebbe da un
  dispositivo all'altro).

## 7. Suoni, vibrazione e grafica

- **Decision**: suoni generati dal codice, grafica disegnata dal codice, vibrazione del dispositivo.
- **Rationale**: tutto originale, nessun file da scaricare e nessun problema di diritti.
- **Alternatives considered**: file audio e immagini (servono licenze e pesano di più).

## 8. Firma dell'app

- **Decision**: durante i lavori si usa la firma di prova. Per l'app da tenere sul telefono si crea una
  firma propria, fuori dal progetto, in `%USERPROFILE%\.android\snake-remake\`.
- **Rationale**: Android accetta un aggiornamento solo con la stessa firma. Crearla richiede l'ok di
  Mattia; la password non va mai in chat né in Git.
- **Alternatives considered**: usare sempre la firma di prova (legata a questo PC, facile da perdere).

## Fonti

- [Note di Android Gradle Plugin 8.8](https://developer.android.com/build/releases/past-releases/agp-8-8-0-release-notes)
- [WebSettings, documentazione Android](https://developer.android.com/reference/android/webkit/WebSettings)
- [Codice di controllo di Gradle 8.10.2](https://services.gradle.org/distributions/gradle-8.10.2-bin.zip.sha256)
- [Playwright Test su npm](https://www.npmjs.com/package/@playwright/test)
