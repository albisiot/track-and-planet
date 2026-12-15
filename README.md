# TRACK & PLANET

Gioco da tavolo di politica galattica, giocabile nel browser: **https://albisiot.github.io/track-and-planet/**

Sei tracciati politici condivisi, un solo indicatore per ciascuno, comune a tutti i giocatori. Ogni pianeta
chiede una certa Configurazione della galassia: quando gli indicatori la soddisfano, puoi colonizzarlo. Il guaio
è che, muovendo gli indicatori verso ciò che serve a te, li muovi anche per gli avversari.

- 2-4 giocatori, contro i bot o fra persone sullo stesso dispositivo (con la schermata «passa il dispositivo»)
- regolamento completo e catalogo di pianeti e carte dentro il sito
- [print & play](https://albisiot.github.io/track-and-planet/track-and-planet-print-and-play.pdf): PDF A4 di 13
  pagine con regolamento, aiuti giocatore, plancia, 36 tessere, 46 carte e segnalini
- partite riproducibili: con lo stesso seed e le stesse scelte la partita si ripete identica

## Sviluppo

```bash
npm install
npm run dev      # sviluppo, su http://localhost:5173/track-and-planet/
npm test         # test del motore, senza browser
npm run build    # sito statico in dist/
npm run print    # PDF print & play in print/out/ (serve Chrome o Edge installato)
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
src/ai/bot.ts    avversario artificiale, usa solo informazioni pubbliche
src/ui/          interfaccia React
print/           generatore del print & play (React → HTML in millimetri → PDF con Playwright)
tests/           regole, 28 carte SUBITO, punteggio, 12 partite complete fra bot, determinismo
```

Il motore espone un'API a comandi (`applyCommand(stato, comando)`) e rifiuta le mosse illegali senza toccare lo
stato. Le scelte degli effetti delle carte sono esposte come stato (`sceltaInSospeso`), così il bot risponde con
la stessa API dell'umano.
