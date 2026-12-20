<div align="center">

<img src="docs/immagini/copertina.png" alt="Snake Remake: il serpente dei vecchi telefoni, rifatto per oggi" width="100%">

<br><br>

![Versione 1.0.0](https://img.shields.io/badge/versione-1.0.0-3ddc97?style=for-the-badge&labelColor=0b1220)
![Android 10 o successivo](https://img.shields.io/badge/Android-10%2B-3ddc97?style=for-the-badge&logo=android&logoColor=white&labelColor=0b1220)
![Windows 11](https://img.shields.io/badge/Windows-11-3ddc97?style=for-the-badge&labelColor=0b1220)
![Funziona senza internet](https://img.shields.io/badge/internet-non_serve-3ddc97?style=for-the-badge&labelColor=0b1220)

### [⬇ Scarica l'app per Android](https://github.com/Matt92Gd/snake-remake/releases/latest)

[Il gioco](#il-gioco) · [Schermate](#schermate) · [Installazione](#installazione) · [Comandi](#comandi) · [Sviluppo](#sviluppo)

</div>

## Il gioco

Mangia, cresci, non morderti. Le regole sono quelle di una volta; grafica, comandi e suoni sono nuovi.

<div align="center">
<img src="docs/immagini/partita.gif" alt="La stessa partita nei due temi, moderno e classico" width="720">
<br>
<sub>La stessa partita nei due temi: moderno a sinistra, classico a destra.</sub>
</div>

<br>

| | |
|---|---|
| **Due temi** | Moderno, con movimento fluido, oppure classico, a quadratini su schermo verde |
| **Sei campi** | Campo libero, Scatola, Croce, Corridoi, Stanze e Isole, ognuno con il suo record |
| **Nove velocità** | Più vai veloce, più punti vale ogni boccone |
| **Animaletti bonus** | Ne compare uno ogni 5 bocconi e resta per 30 mosse: prima lo prendi, più vale |
| **Pausa sicura** | Se esci o arriva un'interruzione, la partita si ferma e la ritrovi dove l'avevi lasciata |
| **Rispetta la privacy** | Niente account, pubblicità o internet. Su Android chiede solo il permesso di vibrare |

## Schermate

<div align="center">

| Menu | Campi | Partita | Pausa |
|:---:|:---:|:---:|:---:|
| <img src="docs/immagini/moderno-menu.png" alt="Menu, tema moderno" width="190"> | <img src="docs/immagini/moderno-campi.png" alt="Scelta del campo, tema moderno" width="190"> | <img src="docs/immagini/moderno-partita.png" alt="Partita, tema moderno" width="190"> | <img src="docs/immagini/moderno-pausa.png" alt="Pausa, tema moderno" width="190"> |

| Menu classico | Campi classici | Partita classica | Opzioni |
|:---:|:---:|:---:|:---:|
| <img src="docs/immagini/classico-menu.png" alt="Menu, tema classico" width="190"> | <img src="docs/immagini/classico-campi.png" alt="Scelta del campo, tema classico" width="190"> | <img src="docs/immagini/classico-partita.png" alt="Partita, tema classico" width="190"> | <img src="docs/immagini/classico-opzioni.png" alt="Opzioni, tema classico" width="190"> |

<br>

<img src="docs/immagini/pc.png" alt="Il gioco sul PC, campo Isole" width="760">
<br>
<sub>Sul PC, nel campo Isole.</sub>

</div>

## Installazione

### Android

1. Dal telefono apri l'[ultima versione](https://github.com/Matt92Gd/snake-remake/releases/latest) e scarica `SnakeRemake.apk`.
2. Apri il file scaricato e, se il telefono lo chiede, consenti l'installazione da questa fonte.
3. Tocca **Installa**.

Serve Android 10 o successivo.

### Windows

1. In questa pagina premi **Code**, poi **Download ZIP**, ed estrai la cartella.
2. Fai doppio clic su `gioco\index.html`.

Si apre nel browser e non c'è niente da installare.

## Comandi

| Azione | PC | Telefono |
|---|---|---|
| Girare | <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> oppure <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Scorri il dito, oppure usa i 4 tasti a schermo |
| Pausa | <kbd>Spazio</kbd> o <kbd>P</kbd> | Tasto pausa |
| Tornare indietro | <kbd>Esc</kbd> | Tasto Indietro |

I 4 tasti a schermo si attivano dalle Opzioni.

## Sviluppo

Il gioco è fatto in HTML, CSS e JavaScript, senza librerie. L'app Android contiene gli stessi file del PC.

- [Guida allo sviluppo](docs/sviluppo.md): prove automatiche e costruzione dell'app
- [Descrizione del gioco](specs/001-snake-remake/spec.md) e [piano tecnico](specs/001-snake-remake/plan.md)
- [Risultati del collaudo](specs/001-snake-remake/collaudo.md)

---

<div align="center">
<sub>Omaggio indipendente agli Snake dei vecchi telefoni, non collegato ai loro produttori. Grafica e suoni sono originali.</sub>
</div>
