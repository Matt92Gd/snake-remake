# Dati del gioco: Snake Remake

## Campo

Griglia di **20 × 20** caselle, uguale ovunque. `x` va da sinistra a destra, `y` dall'alto in basso, da 0 a 19.

| Dato | Contenuto |
|---|---|
| `id` | `libero`, `scatola`, `croce`, `corridoi`, `stanze`, `isole` |
| `nome` | Campo libero, Scatola, Croce, Corridoi, Stanze, Isole |
| `muri` | elenco di caselle |
| `partenza` | casella della testa e direzione |

**Regole** (FR-013, FR-014): `libero` non ha muri; `scatola` è chiuso sui quattro lati. In ogni campo le
caselle libere sono tutte collegate e ciascuna ha almeno 2 vicine libere, contando il passaggio dai
bordi. Il serpente iniziale non tocca muri e ha almeno 5 caselle libere davanti.

## Partita

| Dato | Contenuto |
|---|---|
| `campoId`, `velocita` | campo scelto e numero da 1 a 9 |
| `serpente` | caselle, dalla testa alla coda; 3 all'inizio |
| `direzione` | `su`, `giu`, `sinistra`, `destra` |
| `comandi` | al massimo 2 direzioni in attesa |
| `cibo` | una casella |
| `bonus` | vuoto, oppure casella e `mosseRimaste` |
| `cibiVersoBonus` | da 0 a 5; fermo mentre c'è un animaletto |
| `punti` | numero intero |
| `caso` | stato del generatore casuale |
| `stato` | `inCorso`, `persa`, `vinta` |

La pausa appartiene alle schermate, non al motore: in pausa il motore non riceve mosse.

### Cosa succede a ogni mossa, in ordine

1. Si prende il primo comando in attesa, se c'è.
2. Se c'è un animaletto, `mosseRimaste` cala di 1.
3. Si calcola la nuova casella della testa, rientrando dal lato opposto se si esce.
4. Muro: partita persa. Corpo: partita persa, tranne la casella che la coda sta lasciando.
5. **Cibo**: +`velocita` punti, il serpente si allunga, nuovo cibo. Al quinto cibo compare l'animaletto
   con 30 mosse.
6. **Animaletto**: +5 × `velocita` + `mosseRimaste` punti, senza allungarsi; il conteggio riparte.
7. Se `mosseRimaste` è 0 e non è stato preso, l'animaletto sparisce e il conteggio riparte.

**Casi limite**: se l'unica casella libera è occupata dall'animaletto, questo sparisce e lascia il posto
al cibo. Se non c'è nessuna casella libera per il cibo, la partita è vinta. Se non c'è posto per
l'animaletto, non compare e il conteggio riparte.

### Comandi in attesa

Una nuova direzione si confronta con l'ultima in attesa, o con quella attuale se non ce ne sono. Se è
uguale o opposta viene ignorata; se ce ne sono già 2 in attesa, anche.

### Passaggi di stato

```text
inCorso -> persa    (muro o corpo)
inCorso -> vinta    (campo pieno)
```

## Velocità

| Livello | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Millisecondi per mossa | 300 | 260 | 225 | 195 | 170 | 145 | 125 | 105 | 90 |

## Record

Uno per campo: `punti` (maggiore di 0), `velocita`, `data` (AAAA-MM-GG). Si sostituisce solo se i nuovi
punti sono **superiori**; a pari punti resta il vecchio.

## Preferenze

| Dato | Valori | All'inizio |
|---|---|---|
| `velocita` | 1-9 | 4 |
| `campoId` | uno dei 6 | `libero` |
| `tema` | `moderno`, `classico` | `moderno` |
| `suoni` | acceso, spento | acceso |
| `vibrazione` | accesa, spenta | accesa |
| `comandi` | `dito`, `tasti` | `dito` |
