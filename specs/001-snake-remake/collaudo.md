# Collaudo: Snake Remake

## Prima parte (T001-T021), 2026-12-20

| Prova | Esito |
|---|---|
| Regole del gioco (22 test) | superata |
| Schermate e comandi in Edge, misura PC e telefono (17 test, 3 non adatti al tipo di schermo) | superata |
| App sul telefono vero, Android 17 (4 test): dito, Indietro, permessi, uscita verso internet bloccata | superata |
| **Salvataggio dentro l'app dopo la chiusura completa** (il punto meno certo del piano) | superata, la riserva non serve |
| Controllo `lint` di Android | 0 errori, 1 avviso |
| RepoGuard | PASS: 0 gravi, 2 lievi e 3 informativi, tutti sulla privacy |

**Avviso rimasto visibile**: l'app è pensata per Android 15 (API 35), il massimo degli strumenti scelti nel
piano. Su Android 17 funziona in modalità compatibile. Da valutare se aggiornare gli strumenti.

**Cambiamento rispetto al piano**: i test dell'app dovevano girare nell'emulatore, ma sul PC manca il suo
file di sistema (`system.img`). Sono stati fatti sul telefono, toccando solo l'app di prova.

**Non ancora provato**

- Modalità aereo: il test c'è ma sul telefono vero viene saltato, per non cambiare le impostazioni.
  Lo prova Mattia (T021).
- Android 10-16: nessun dispositivo o emulatore disponibile.

**Parere di Mattia sul movimento** (2026-12-20): va bene così.

**RepoGuard**: al primo giro bloccava per `android/local.properties`, un file con il solo percorso degli
strumenti Android. È stato tolto: il percorso si passa al momento della costruzione (vedi README). Gli
avvisi rimasti chiedono informativa e cancellazione dell'account: il gioco non ha account e non raccoglie
dati. Restano visibili, li valuta Mattia.

## Seconda parte: velocità, record e temi (T022-T031), 2026-12-20

| Prova | Esito |
|---|---|
| Regole e salvataggio (33 test) | superata |
| Schermate in Edge, misura PC e telefono (44 test, 4 non adatti al tipo di schermo) | superata |
| App 0.2.0 sul telefono vero (5 test): anche tema, velocità e record dopo la chiusura completa | superata |
| Controllo `lint` di Android | 0 errori, lo stesso avviso di prima |
| RepoGuard | PASS: 2 lievi e 5 informativi, tutti sulla privacy |

**Tema classico** (2026-12-20): Mattia conferma che ricorda lo schermo del 3310 (T031, SC-008 superato).

**Ancora aperto**: modalità aereo (T021).

**Da sapere**: i test sul telefono azzerano i dati dell'app di prova, quindi anche i record fatti lì.
Nelle Opzioni il tasto Indietro del telefono esce dall'app invece di tornare al Menu: si sistema con T045.

## Terza parte: bonus, labirinti, pausa, suoni (T032-T051, T056), 2026-12-20

| Prova | Esito |
|---|---|
| Regole, 6 campi, bonus, salvataggio (51 test) | superata |
| Schermate in Edge, misura PC e telefono (105 test, 7 non adatti al tipo di schermo) | superata |
| App 1.0.0 di prova sul telefono vero (8 test): Home, Indietro, chiusura dal sistema, stessa partita del PC | superata |
| Fluidità a velocità 9 sul telefono, 20 secondi | metà dei fotogrammi entro 8,3 ms, 99% entro 8,4, il peggiore 41,7 |
| Controllo `lint` di Android | 0 errori, lo stesso avviso di prima |
| RepoGuard | PASS: 2 lievi e 7 informativi, tutti sulla privacy |

**Non provato in automatico**: modalità aereo e rotazione sul telefono vero (cambierebbero le impostazioni;
la rotazione è provata in Edge); ascolto dei suoni e vibrazione reali; 10 minuti di fila a velocità 9;
Android 10-16.

**Ancora aperti**: T021 (modalità aereo), T052-T054 (firma, app definitiva, installazione: serve l'ok di
Mattia), T055 (prove a mano con Mattia).

## App definitiva (T052-T054), 2026-12-20

| Prova | Esito |
|---|---|
| Firma creata fuori dal progetto e riaperta con la sua password | superata |
| `SnakeRemake.apk`: firma valida, `app.snakeremake` 1.0.0, unico permesso la vibrazione, nessun file della firma dentro | superata |
| Installata sul telefono con l'ok di Mattia; menu, partita, dito e Indietro provati, nessun errore | superata |
| Versione di prova tolta dal telefono con l'ok di Mattia; l'app definitiva è rimasta | superata |
| RepoGuard dopo la firma | PASS, stessi avvisi |

Impronta della firma (SHA-256): `7878471ff7f49a1efc1ef3e46bb174cf7ffb06106c87e43caf17204eb7f94241`.

**Ancora aperti**: copia della cartella della firma (la fa Mattia); modalità aereo (T021) e prove a mano (T055).
