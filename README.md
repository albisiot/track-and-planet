# TRACK & PLANET

Gioco da tavolo di politica galattica, giocabile nel browser: **https://albisiot.github.io/track-and-planet/**

Sei tracciati politici condivisi, un solo indicatore per ciascuno, comune a tutti i giocatori. Ogni pianeta
chiede una certa Configurazione della galassia: quando gli indicatori la soddisfano, puoi colonizzarlo. Il guaio
è che, muovendo gli indicatori verso ciò che serve a te, li muovi anche per gli avversari.

- 2-4 giocatori, contro i bot (facile, normale o difficile) o fra persone sullo stesso dispositivo (con la schermata
  «passa il dispositivo»)
- regolamento completo e catalogo di pianeti e carte dentro il sito
- [print & play](https://albisiot.github.io/track-and-planet/track-and-planet-print-and-play.pdf): PDF A4 di 13
  pagine con regolamento, aiuti giocatore, plancia, 36 tessere, 46 carte e segnalini
- partite riproducibili: con lo stesso seed e le stesse scelte la partita si ripete identica
- si gioca bene anche su telefono e tablet: nessuno zoom involontario, riquadri nell'ordine in cui servono
- anteprima delle mosse sotto ogni tessera e tasto per annullare i movimenti del turno
- tre varianti facoltative contro il vantaggio di chi comincia, nel sito e nel regolamento stampabile
- [analisi di bilanciamento](analisi/): 45.000 partite simulate fra bot, con conclusioni e proposte

## Novità

**16 dicembre 2026**

- **Livello dei bot.** Nella schermata iniziale scegli quanto devono essere forti i bot (vale per tutti i bot
  della partita e resta lo stesso nella rivincita):
  - **Facile:** sbaglia spesso le mosse, per le prime partite;
  - **Normale** (scelto all'inizio): gioca bene per sé, ma non bada ai pianeti che lascia a portata degli altri;
  - **Difficile:** il bot completo, che quando colonizza ti sbarra la strada e sfrutta ogni carta.

  Nelle partite simulate a 2 giocatori il difficile batte il normale 7 volte su 10 e il normale batte il facile 8
  volte su 10. Il facile resta un avversario vero: contro chi muove a caso vince 98 volte su 100. Durante la
  partita il livello scelto compare accanto al seed.
- **Variante: compensazione per l'ordine di turno.** Chi comincia è avvantaggiato: a 2 giocatori, fra bot
  difficili, il primo vince il 57% delle partite. Nelle opzioni avanzate puoi dare a fine partita +1 o +2 PV per
  ogni posto dopo il primo (con +1: il 2º prende 1 PV, il 3º 2, il 4º 3).
  - È spenta se non la scegli. Quando è attiva lo dicono il titolo delle opzioni avanzate, la barra della partita
    e il diario, e in classifica è una voce a parte.
  - Nelle partite simulate +1 PV per posto rende la partita quasi pari a 2 giocatori (52 / 48) e a 3
    (33 / 32 / 35); a 4 favorisce un poco l'ultimo. A 2 giocatori si può provare anche +2.
  - Il regolamento, anche nel print & play, la descrive come variante facoltativa: si può provare anche dal vivo.
- **Variante: chi comincia ruota.** Sempre nelle opzioni avanzate: a ogni round comincia il giocatore successivo
  (a 2 giocatori chi chiude un round apre anche il successivo). Allo spareggio conta l'ordine dell'ultimo round.
  Il diario dice chi comincia ogni round e il pannello giocatori li elenca nell'ordine del round in corso.
- **Variante: carte di partenza.** Sempre nelle opzioni avanzate: il 2º giocatore parte con 1 carta Storia, il 3º
  con 2, il 4º con 3. Si possono rivelare già nel primo turno.
- **Quale variante scegliere.** Le simulazioni le hanno messe a confronto:

  | Giocatori | Nessuna | Chi comincia ruota | +1 PV per posto | Carte di partenza |
  |---|---|---|---|---|
  | 2 | 57 / 43 | **51 / 49** | 52 / 48 | 55 / 45 |
  | 3 | 42 / 31 / 27 | 38 / 34 / 28 | **33 / 32 / 35** | 35 / 32 / 34 |
  | 4 | 34 / 25 / 21 / 20 | 28 / 28 / 26 / 18 | 22 / 22 / 24 / 32 | **21 / 23 / 27 / 29** |

  (vittorie per posto, in percentuale). A 2 giocatori conviene la rotazione, che funziona allo stesso modo con
  giocatori bravi o meno e rende anche le partite più ricche; a 3 la compensazione (o quasi altrettanto le carte);
  a 4 le carte di partenza. La schermata iniziale dà il consiglio giusto per il numero di giocatori scelto e
  avvisa se ne scegli più di una. Dettagli in [analisi/](analisi/README.md).

**15 dicembre 2026, sera**

- **Bot più forte** (oggi è il livello Difficile).
  - Quando colonizza, sceglie i movimenti che non ti lasciano a portata un pianeta migliore. Quando invece non può
    prendere nulla, non perde il turno a sbarrarti la strada: così anche le partite fra soli bot restano vivaci.
  - Usa tutte le carte, comprese le cinque che prima non giocava mai (Trasferimento di truppe, Spionaggio,
    Sussidi, Riforma, Vertice galattico). Rivela una carta solo se nel turno gli rende più del punto che vale
    tenerla coperta.
  - Sceglie pianeti e armate anche in base alle carte FINE PARTITA che ha in mano.
  - Gestisce meglio la mano: al limite di mano scarta la carta che vale meno da qui a fine partita. Prima
    sacrificava sempre una SUBITO (1 PV sicuro), anche per tenere una FINE PARTITA che non poteva più fare punti.
  - Contro il bot di prima vince l'86% delle partite a 2 giocatori, il 61% a 3 e il 46% a 4 (a parità di forza
    sarebbero il 50, il 33 e il 25%). Con avversari più forti conta di più chi comincia: per compensarlo ora c'è
    una variante (vedi sopra).
- **Anteprima delle mosse.** Durante la Fase A ogni tessera del Mercato dice con quali movimenti di questo turno
  puoi colonizzarla (per esempio «Combacia con ▲ ECO ▼ DIP»), oppure che è fuori portata. Dal round 3 lo stesso
  vale per i pianeti in gioco dove potrai schierare. Al computer, passando il mouse su una freccia, le tessere che
  quella mossa fa combaciare si contornano di verde. Si spegne con la casella «Anteprima delle mosse».
- **Annulla movimento.** Finché hai solo mosso gli indicatori puoi tornare indietro, un movimento alla volta, anche
  quando è già cominciata la Fase B (al computer anche con Ctrl+Z).
- **Analisi di bilanciamento** in [analisi/](analisi/): 36.000 partite fra bot, con conclusioni e proposte (rifatta
  col bot nuovo).

**15 dicembre 2026**

- **Print & play.** Il sito offre il PDF da stampare, generato dagli stessi dati del gioco: se cambia una carta o
  un pianeta, il PDF si aggiorna da solo alla pubblicazione successiva. Il link è nella pagina iniziale e in fondo
  al regolamento.
- **Telefono e tablet.**
  - Toccare un campo o fare doppio tocco sulle frecce non ingrandisce più la pagina.
  - Frecce e pulsanti sono più grandi al tocco.
  - Su telefono i riquadri seguono l'ordine di gioco: tracciati, Mercato, pianeti in gioco, mano, giocatori,
    diario.
- **Meno scorrimento.**
  - Il diario non scorre più dentro la pagina su telefono: mostra le ultime righe, le altre a richiesta.
  - Le scelte da fare (per esempio lo scarto per il limite di mano) e la classifica finale tornano in vista da
    sole se erano fuori schermo.
  - Con più giocatori sullo stesso dispositivo, chi prende il telefono parte dall'inizio della pagina e la pagina
    dietro «passa il dispositivo» resta ferma.

## Stampare il print & play

Il [PDF](https://albisiot.github.io/track-and-planet/track-and-planet-print-and-play.pdf) ha 13 pagine A4:

| Pagine | Contenuto |
|---|---|
| 1 | regolamento, con la spiegazione di come si legge una tessera e la variante di compensazione |
| 2 | due aiuti giocatore da ritagliare |
| 3 | plancia, in orizzontale |
| 4-6 | 36 tessere Pianeta (58 × 68 mm) |
| 7-12 | 46 carte Storia (63 × 88 mm) |
| 13 | segnalini: omini, armate, indicatori dei tracciati e segnalino round |

- Stampa **al 100%**, senza «adatta alla pagina»: le tessere arrivano a 8 mm dal bordo del foglio.
- Le carte e le tessere non hanno retro: stampa su carta spessa o incolla i fogli su cartoncino prima di
  ritagliare.
- Sulle tessere i requisiti non sono scritti: c'è una miniatura dei sei tracciati. Le caselle colorate sono i
  livelli giusti, quelle bianche i livelli sbagliati, le colonne grigie i tracciati che il pianeta ignora.

## Come sono state lette le regole ambigue

Dove la specifica lasciava margine, il gioco digitale fa così:

- **Controllo di un pianeta:** se due giocatori diversi dal fondatore sono pari in testa, il pianeta resta al
  fondatore.
- **Riforma:** se hai passato la Fase B senza agire e la Riforma apre un abbinamento, ottieni 2 azioni.
- **Embargo:** salta solo la pesca normale di fine turno; le 2 carte di Sussidi si pescano comunque.
- **Momento della rivelazione:** nella versione digitale le carte SUBITO si rivelano all'inizio del turno, prima
  di muovere (SPEC §5.3). Il regolamento stampato lo dice in una nota.

## Sviluppo

```bash
npm install
npm run dev      # sviluppo, su http://localhost:5173/track-and-planet/
npm test         # test del motore, senza browser
npm run build    # sito statico in dist/
npm run print    # PDF print & play in print/out/ (serve Chrome o Edge installato)
npm run bilanciamento   # 45.000 partite fra bot (circa 20 minuti), tabelle in analisi/risultati.md
```

`npm run print -- --anteprime` salva anche un PNG per ogni foglio in `print/out/anteprime/`. Il generatore si
ferma con un errore se un testo esce dal suo riquadro o se il numero di pagine non torna.

Ogni push su `main` fa girare i test, costruisce il sito, genera il PDF e pubblica tutto su GitHub Pages
(`.github/workflows/deploy.yml`).

## Com'è fatto

`SPEC.md` è la fonte di verità del gioco; `CLAUDE.md` contiene le regole di lavoro.

```
data/            pianeti, carte, tracciati e simboli (unica definizione dei dati)
src/engine/      motore: funzioni pure su uno stato serializzabile, senza React né DOM
src/ai/bot.ts    avversario artificiale a tre livelli, usa solo informazioni pubbliche
src/ui/          interfaccia React (una colonna su telefono, tre sul computer); anteprima.ts calcola l'anteprima
print/           generatore del print & play (React → HTML in millimetri → PDF con Playwright)
analisi/         analisi di bilanciamento: partite simulate fra bot, risultati e conclusioni
tests/           regole, 28 carte SUBITO, punteggio e variante, bot e livelli, 12 partite complete fra bot,
                 determinismo, anteprima
```

Il motore espone un'API a comandi (`applyCommand(stato, comando)`) e rifiuta le mosse illegali senza toccare lo
stato. Le scelte degli effetti delle carte sono esposte come stato (`sceltaInSospeso`), così il bot risponde con
la stessa API dell'umano.
