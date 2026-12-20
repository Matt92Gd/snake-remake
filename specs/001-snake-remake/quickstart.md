# Guida alle prove: Snake Remake

Vale a gioco costruito. I comandi si scrivono in PowerShell, nella cartella `Snake Remake`.

## Giocare sul PC

Doppio clic su `gioco\index.html`.

## Portare il gioco sul telefono

1. Claude costruisce il file `SnakeRemake.apk`.
2. Collega il telefono al PC con il cavo USB e, sul telefono, scegli "Trasferimento file".
3. Da Esplora file copia `SnakeRemake.apk` nella cartella `Download` del telefono.
4. Sul telefono apri l'app dei file, vai in `Download` e tocca `SnakeRemake.apk`.
5. Android chiede di permettere l'installazione da quell'app: consenti solo per questa volta e poi
   ridisattiva il permesso. È normale, perché l'app non arriva dal Play Store.
6. Tocca Installa, poi apri il gioco.

Per aggiornarlo si ripetono gli stessi passi: i record restano, se **non** disinstalli l'app.

## Prove automatiche

Preparazione, solo la prima volta:

```powershell
npm ci
```

Regole del gioco:

```powershell
npm run test:motore
```

Schermate e comandi, in Edge:

```powershell
npm run test:schermate
```

App Android nell'emulatore:

```powershell
npm run test:android
```

Controllo finale:

```powershell
repoguard .
```

Risultato atteso: tutti i test passano e RepoGuard dà PASS.

## Cosa si prova e dove

| Prova | Requisiti | Motore | Schermate | Android |
|---|---|---|---|---|
| Movimento, bordi, inversione, 2 comandi ravvicinati | FR-001-004, FR-007 | sì | sì | |
| Cibo, punti, crescita, coda, muri, vittoria | FR-005, FR-006, FR-008 | sì | | |
| Fine partita e "Nuovo record" | FR-009 | | sì | |
| 9 velocità, animaletto preso e perso | FR-010-012 | sì | sì | |
| 6 campi corretti e anteprime | FR-013, FR-014 | sì | sì | |
| Dito, tasti a schermo, tastiera, menu | FR-015-017 | | sì | sì |
| Pausa, secondo piano, rotazione, conto di 3 | FR-018 | | sì | sì |
| Temi, forme diverse, meno animazioni | FR-019, FR-020, FR-022 | | sì | |
| Suoni e vibrazione, accesi e spenti | FR-021 | | sì | sì |
| Grafica originale e testi in italiano | FR-023, FR-024 | | controllo a vista | |
| Salvataggio, dati rovinati, azzeramento | FR-025, FR-026 | sì | sì | sì |
| Nessun invio di dati, uso senza internet | FR-027, FR-028 | | sì | sì |
| Stessa partita, stesso punteggio ovunque | SC-007 | sì | sì | sì |

## Prove a mano

1. **SC-001**: dal tocco sull'icona alla partita in meno di 10 secondi, con al massimo 2 tocchi.
2. **SC-002**: 3 persone nuove mangiano il primo cibo entro 30 secondi senza spiegazioni.
3. **SC-003**: 50 cambi di direzione sul telefono vero, tutti eseguiti.
4. **SC-004**: 10 minuti a velocità 9 senza scatti.
5. **SC-005**: chiudere e riaprire 10 volte; record e scelte ci sono sempre.
6. **SC-006**: modalità aereo, una partita in ognuno dei 6 campi.
7. **SC-008**: Mattia conferma che il tema classico ricorda lo schermo del 3310.
