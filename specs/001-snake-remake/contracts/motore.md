# Contratto: motore del gioco

Il motore contiene solo le regole: non conosce schermo, suoni, orologio o salvataggio.

I file sono script normali che aggiungono le funzioni all'oggetto globale `Snake`. Così la stessa copia
funziona nella pagina aperta dal disco, nell'app Android e nei test con Node.

| Funzione | Riceve | Restituisce |
|---|---|---|
| `Snake.motore.nuovaPartita` | `{ campoId, velocita, seme }` | una partita `inCorso` |
| `Snake.motore.comanda` | partita, direzione | partita con il comando in attesa, o uguale se ignorato |
| `Snake.motore.avanza` | partita | `{ partita, eventi }` dopo una mossa |
| `Snake.motore.millisecondiPerMossa` | velocità 1-9 | durata di una mossa |
| `Snake.motore.partitaValida` | dati qualsiasi | vero o falso (per una partita riletta dal salvataggio) |
| `Snake.campi.tutti` | niente | i 6 campi |

**Eventi**: `cibo`, `bonusComparso`, `bonusPreso`, `bonusSparito`, `persa`, `vinta`. Grafica e suoni
reagiscono a questi.

**Garanzie**

- Le funzioni non modificano la partita ricevuta: ne restituiscono una nuova.
- Stesso seme e stessi comandi danno sempre la stessa partita (SC-007).
- `avanza` su una partita finita la restituisce uguale, senza eventi.
- Campo, velocità o direzione inesistenti producono un errore chiaro, mai un valore inventato.
- La partita è fatta di dati semplici, che si possono salvare e rileggere.

Le regole precise sono in [data-model.md](../data-model.md).
