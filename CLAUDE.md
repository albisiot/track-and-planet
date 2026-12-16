# TRACK & PLANET — istruzioni di progetto

Gioco da tavolo di Alberto, implementazione digitale + generatore dei fogli stampabili.
**`SPEC.md` è la fonte di verità.** Leggilo prima di scrivere codice e, se una richiesta lo
contraddice, segnalalo invece di improvvisare.

## Regole di lavoro

- **I dati stanno nei JSON.** `data/planets.json`, `data/cards.json`, `data/tracks.json` e
  `data/icons.json` sono l'unica definizione di pianeti, carte, tracciati e simboli. Non duplicarli
  nel codice e non scriverli a mano in un componente: il motore, l'interfaccia e il generatore di
  stampa leggono tutti da lì. Aggiungere una carta deve voler dire toccare un solo file.
- **Il motore non conosce React.** Tutto ciò che sta in `src/engine/` deve girare in Node senza DOM:
  funzioni pure su uno stato serializzabile. Se ti serve un `window` o un `document` dentro il motore,
  hai sbagliato il confine.
- **Il motore rifiuta le mosse illegali.** L'interfaccia disabilita i pulsanti per cortesia, ma la
  legalità si decide nel motore. Un comando illegale non deve mai modificare lo stato.
- **Ogni effetto di carta deve terminare.** Un effetto senza bersagli validi scrive una riga di log e
  prosegue. Un effetto che non chiude blocca il turno per sempre e non si vede finché non ci giochi.
- **Niente `localStorage`** per lo stato di partita.
- **Testi in italiano**, tutti quelli visibili all'utente: interfaccia, log, regolamento, carte.
- **Casualità con seed.** Ogni sorgente casuale passa dal generatore in `src/engine/rng.ts`, così le
  partite sono riproducibili e i test deterministici.

## Comandi

```bash
npm run dev      # sviluppo
npm test         # tutti i test del motore, senza browser
npm run print    # genera il PDF print & play in print/out/
```

## Ordine di costruzione

Segui le milestone della §15 di SPEC.md. In particolare: **l'interfaccia viene dopo il bot.**
Quando il gioco riesce a giocare 12 partite complete con soli bot senza errori e senza violazioni
delle regole, allora il motore è pronto e si può disegnare sopra.

## Prima di dire che hai finito

- `npm test` verde, inclusi i test di partita completa
- ogni carta SUBITO esercitata almeno una volta dai test
- nessun pianeta duplicato, nessun giocatore con più di 2 armate su una tessera, nessuna violazione
  del divieto d'inversione fuori dalla carta Rivoluzione
- il PDF di stampa si genera e ha 22 pagine (lo stesso numero di `src/ui/pagineStampa.ts`)
