# Snake Remake

Un omaggio moderno allo Snake dei vecchi telefoni. Si gioca sul PC e su Android, senza internet e senza
account. Il nome è provvisorio.

**Stato**: gioco completo, versione 1.0.0. Sei campi, velocità da 1 a 9, animaletti bonus, record, pausa, suoni e
due temi. L'app Android definitiva è `SnakeRemake.apk`.

## Giocare sul PC

Doppio clic su `gioco\index.html`. Si usano le frecce oppure W, A, S, D; Spazio o P per la pausa,
Esc per tornare indietro.

## Giocare sul telefono

I passi sono in [quickstart.md](specs/001-snake-remake/quickstart.md). Si scorre il dito per girare,
oppure si attivano i 4 tasti nelle Opzioni.

## Provare il codice

Servono Node.js 22 ed Edge. Per l'app Android servono anche JDK 17 e Android SDK 35.

| Comando | Cosa prova |
|---|---|
| `npm ci` | prepara gli strumenti, solo la prima volta |
| `npm run test:motore` | le regole del gioco |
| `npm run test:schermate` | schermate e comandi, in Edge |
| `npm run test:android` | l'app nell'emulatore Android |

Per provare su un telefono vero collegato, invece che nell'emulatore, in PowerShell:
`$env:SNAKE_TELEFONO_VERO='1'; npm run test:android`. Azzera i dati della sola app di prova.

## Costruire l'app di prova

In PowerShell, dalla cartella `android`:

```powershell
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"; .\gradlew.bat assembleDebug
```

Il file nasce in `android\app\build\outputs\apk\debug`. Non serve `local.properties`.

## Costruire l'app definitiva

Come sopra, ma con `assembleRelease`. Il file nasce in `android\app\build\outputs\apk\release`. Per ogni
aggiornamento bisogna aumentare `versionCode` in `android\app\build.gradle`.

La firma sta fuori dal progetto, in `%USERPROFILE%\.android\snake-remake`. Contiene anche la password: non va
condivisa né messa online. Serve una copia di tutta la cartella, perché senza non si può più aggiornare l'app.

## Dove sono le cose

- `gioco/`: il gioco completo. L'app Android usa questi stessi file.
- `android/`: il contenitore per il telefono.
- `tests/`: le prove automatiche.
- `specs/001-snake-remake/`: descrizione, piano ed elenco dei lavori.
