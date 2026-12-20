# Contratto: salvataggio

Tre voci separate nella memoria locale: se una si rovina, le altre restano buone.

| Voce | Contenuto |
|---|---|
| `snake.record.v1` | un record per campo |
| `snake.preferenze.v1` | le ultime scelte |
| `snake.partita.v1` | l'eventuale partita in pausa |

Ogni voce è testo JSON (un formato semplice per i dati). `v1` permette di cambiare formato in futuro
senza confondere i dati vecchi. I contenuti sono descritti in [data-model.md](../data-model.md).

## Regole

- **Lettura**: ogni dato viene controllato. Se manca si usa il valore iniziale; se è rovinato si scarta
  solo quella parte e si avvisa.
- **Scrittura non riuscita**: si continua a giocare con i dati in memoria e compare "Non riesco a
  salvare su questo dispositivo".
- **Record**: si salva appena la partita finisce.
- **Partita in pausa**: si salva quando scatta la pausa e si cancella quando la partita finisce, viene
  abbandonata o se ne inizia una nuova.
- **Azzera record**: cancella solo `snake.record.v1`, dopo conferma.
- Nessun dato personale e nessun invio.
