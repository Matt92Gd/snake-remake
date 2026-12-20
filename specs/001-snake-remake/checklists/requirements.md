# Specification Quality Checklist: Snake Remake

**Purpose**: controllare che la descrizione sia completa e chiara prima di passare al piano
**Created**: 2026-12-20
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] Nessun dettaglio tecnico di realizzazione (linguaggi, strumenti, librerie)
- [x] Al centro c'è ciò che serve a chi gioca
- [x] Comprensibile da chi non è un programmatore
- [x] Tutte le sezioni obbligatorie sono compilate

## Requirement Completeness

- [x] Nessun punto [NEEDS CLARIFICATION] rimasto
- [x] Requisiti verificabili e senza ambiguità
- [x] Criteri di successo misurabili
- [x] Criteri di successo senza dettagli tecnici
- [x] Scenari di accettazione definiti per ogni storia
- [x] Casi limite individuati
- [x] Confini chiari, con l'elenco di ciò che resta fuori
- [x] Dipendenze e ipotesi dichiarate

## Feature Readiness

- [x] Ogni requisito ha un modo chiaro per essere accettato
- [x] Le storie coprono i percorsi principali
- [x] I risultati attesi sono collegati ai criteri di successo
- [x] Nessun dettaglio tecnico è finito nella descrizione

## Notes

- Primo controllo: alcuni comportamenti delle storie e dei casi limite mancavano tra i requisiti
  (vittoria, "Nuovo record", tempo del bonus visibile, anteprime, conto alla ripresa, errore di
  salvataggio). Aggiunti a FR-008, FR-009, FR-011, FR-013, FR-018 e FR-025. In FR-014 aggiunto il
  divieto di vicoli ciechi.
- Secondo controllo: tutto superato.
- SC-002 e SC-008 richiedono persone vere: si verificano a gioco pronto, non con un test automatico.
