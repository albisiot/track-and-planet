# Bilanciamento: risultati delle partite fra bot

Generato da `npm run bilanciamento -- --partite 2000` (seed fissi: rilanciando con lo stesso numero si ottengono gli
stessi numeri). Le percentuali hanno accanto, fra parentesi, il margine di errore al 95%. Le conclusioni sono in
[README.md](README.md).

Dove non è detto altro: tutti i posti sono il bot del gioco, mazzo ridotto, round secondo la regola (8 con 2 giocatori,
6 con 3, 5 con 4, 4 da 5 in su).

## Punteggi

«Partite povere»: il vincitore chiude con 5 PV o meno.

|  | Partite | PV del vincitore | min | 10% | mediana | 90% | max | PV medi a giocatore | Distacco 1º-2º | Decise dallo spareggio | Partite povere |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 19,6 | 5 | 12 | 19 | 28 | 39 | 17,2 | 4,8 | 6,6% | 0,1% |
| 3 giocatori | 2000 | 16,4 | 5 | 10 | 16 | 23 | 33 | 13,1 | 3,4 | 10,8% | 0,1% |
| 4 giocatori | 2000 | 14,6 | 4 | 9 | 14 | 20 | 28 | 10,7 | 2,9 | 12,6% | 0,5% |
| 5 giocatori | 2000 | 12,7 | 4 | 8 | 12 | 17 | 25 | 8,6 | 2,4 | 13,9% | 0,8% |
| 6 giocatori | 2000 | 12,7 | 3 | 9 | 13 | 17 | 25 | 8,3 | 2,3 | 16,1% | 0,5% |
| 7 giocatori | 2000 | 13,0 | 3 | 9 | 13 | 17 | 25 | 8,1 | 2,3 | 16,3% | 0,1% |
| 8 giocatori | 2000 | 13,1 | 5 | 9 | 13 | 17 | 24 | 7,9 | 2,2 | 17,2% | 0,5% |
| 2 giocatori, tutti senza difesa | 1000 | 25,8 | 6 | 17 | 26 | 33 | 44 | 23,0 | 5,6 | 5,6% | 0,0% |
| 3 giocatori, tutti senza difesa | 1000 | 20,6 | 6 | 14 | 21 | 27 | 37 | 17,0 | 3,7 | 8,5% | 0,0% |
| 4 giocatori, tutti senza difesa | 1000 | 17,6 | 3 | 12 | 18 | 23 | 30 | 13,5 | 3,0 | 13,0% | 0,2% |
| 5 giocatori, tutti senza difesa | 1000 | 14,9 | 4 | 10 | 15 | 20 | 26 | 10,7 | 2,5 | 14,1% | 0,3% |
| 6 giocatori, tutti senza difesa | 1000 | 15,2 | 5 | 11 | 15 | 20 | 25 | 10,6 | 2,4 | 17,1% | 0,2% |
| 7 giocatori, tutti senza difesa | 1000 | 15,3 | 5 | 11 | 15 | 20 | 26 | 10,3 | 2,3 | 16,1% | 0,1% |
| 8 giocatori, tutti senza difesa | 1000 | 15,5 | 6 | 11 | 15 | 20 | 26 | 10,1 | 2,2 | 18,1% | 0,0% |

## Quanto conta giocare bene

Un giocatore «diverso» contro gli altri, con il suo posto che ruota a ogni partita. Se non facesse differenza,
vincerebbe 1/n delle partite.

- **casuale**: muove gli indicatori a caso (ma colonizza e schiera quando può).
- **senza difesa**: il bot del gioco con la difesa spenta: quando colonizza sceglie le mosse pensando solo a sé,
  senza guardare quali pianeti lascia a portata del giocatore successivo.

|  | Partite | Atteso | Vittorie del giocatore diverso | Suoi PV medi | PV medi degli altri |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori: 1 bot contro 1 casuale | 1000 | 50,0% | 100,0% (±0,0) | 22,8 | 3,7 |
| 3 giocatori: 1 bot contro 2 casuali | 1000 | 33,3% | 99,3% (±0,5) | 18,2 | 3,0 |
| 4 giocatori: 1 bot contro 3 casuali | 1000 | 25,0% | 99,3% (±0,5) | 14,8 | 2,6 |
| 5 giocatori: 1 bot contro 4 casuali | 1000 | 20,0% | 95,9% (±1,2) | 12,3 | 2,5 |
| 6 giocatori: 1 bot contro 5 casuali | 1000 | 16,7% | 96,5% (±1,1) | 12,1 | 2,4 |
| 7 giocatori: 1 bot contro 6 casuali | 1000 | 14,3% | 95,1% (±1,3) | 12,1 | 2,5 |
| 8 giocatori: 1 bot contro 7 casuali | 1000 | 12,5% | 92,2% (±1,7) | 11,5 | 2,4 |
| 2 giocatori: 1 bot contro 1 senza difesa | 1000 | 50,0% | 65,7% (±2,9) | 21,9 | 19,3 |
| 3 giocatori: 1 bot contro 2 senza difesa | 1000 | 33,3% | 40,8% (±3,0) | 16,8 | 15,6 |
| 4 giocatori: 1 bot contro 3 senza difesa | 1000 | 25,0% | 30,5% (±2,9) | 13,6 | 12,9 |

## Ordine di turno

Quota di vittorie per posto. Senza vantaggi ogni posto vincerebbe 1/n delle partite. Lo spareggio premia chi gioca
più tardi. Varianti provate: il giocatore al posto k (contando da 0) parte con k carte Storia; il primo giocatore
muove un solo indicatore nel suo primo turno; chi comincia ruota a ogni round (SPEC §5.5: il posto è quello del
primo round, e allo spareggio conta l'ordine dell'ultimo).

|  | Partite | Atteso | 1º posto | 2º posto | 3º posto | 4º posto | 5º posto | 6º posto | 7º posto | 8º posto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 50,0% | 59,5% (±2,2) | 40,6% (±2,2) | — | — | — | — | — | — |
| 2 giocatori, tutti senza difesa | 1000 | 50,0% | 52,5% (±3,1) | 47,5% (±3,1) | — | — | — | — | — | — |
| 2 giocatori, il posto k parte con k carte | 2000 | 50,0% | 56,0% (±2,2) | 44,0% (±2,2) | — | — | — | — | — | — |
| 2 giocatori, primo turno con 1 mossa | 2000 | 50,0% | 43,2% (±2,2) | 56,8% (±2,2) | — | — | — | — | — | — |
| 2 giocatori, chi comincia ruota | 2000 | 50,0% | 51,2% (±2,2) | 48,8% (±2,2) | — | — | — | — | — | — |
| 2 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 50,0% | 51,6% (±3,1) | 48,4% (±3,1) | — | — | — | — | — | — |
| 2 giocatori, Mercato che si rinnova | 1000 | 50,0% | 72,4% (±2,8) | 27,6% (±2,8) | — | — | — | — | — | — |
| 2 giocatori, mazzo completo | 1000 | 50,0% | 59,3% (±3,0) | 40,7% (±3,0) | — | — | — | — | — | — |
| 3 giocatori | 2000 | 33,3% | 44,5% (±2,2) | 29,3% (±2,0) | 26,1% (±1,9) | — | — | — | — | — |
| 3 giocatori, tutti senza difesa | 1000 | 33,3% | 34,5% (±2,9) | 33,9% (±2,9) | 31,6% (±2,9) | — | — | — | — | — |
| 3 giocatori, il posto k parte con k carte | 2000 | 33,3% | 34,9% (±2,1) | 32,3% (±2,0) | 32,8% (±2,1) | — | — | — | — | — |
| 3 giocatori, primo turno con 1 mossa | 2000 | 33,3% | 29,5% (±2,0) | 38,3% (±2,1) | 32,2% (±2,0) | — | — | — | — | — |
| 3 giocatori, chi comincia ruota | 2000 | 33,3% | 37,5% (±2,1) | 33,6% (±2,1) | 29,0% (±2,0) | — | — | — | — | — |
| 3 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 33,3% | 34,3% (±2,9) | 37,9% (±3,0) | 27,8% (±2,8) | — | — | — | — | — |
| 3 giocatori, 7 round | 1000 | 33,3% | 39,5% (±3,0) | 34,5% (±2,9) | 26,0% (±2,7) | — | — | — | — | — |
| 3 giocatori, Mercato che si rinnova | 1000 | 33,3% | 54,7% (±3,1) | 26,5% (±2,7) | 18,8% (±2,4) | — | — | — | — | — |
| 3 giocatori, mazzo completo | 1000 | 33,3% | 41,9% (±3,1) | 32,9% (±2,9) | 25,2% (±2,7) | — | — | — | — | — |
| 4 giocatori | 2000 | 25,0% | 35,0% (±2,1) | 27,1% (±1,9) | 18,4% (±1,7) | 19,5% (±1,7) | — | — | — | — |
| 4 giocatori, tutti senza difesa | 1000 | 25,0% | 27,8% (±2,8) | 27,8% (±2,8) | 23,2% (±2,6) | 21,2% (±2,5) | — | — | — | — |
| 4 giocatori, il posto k parte con k carte | 2000 | 25,0% | 24,4% (±1,9) | 25,4% (±1,9) | 24,2% (±1,9) | 26,0% (±1,9) | — | — | — | — |
| 4 giocatori, primo turno con 1 mossa | 2000 | 25,0% | 19,7% (±1,7) | 33,3% (±2,1) | 24,3% (±1,9) | 22,7% (±1,8) | — | — | — | — |
| 4 giocatori, chi comincia ruota | 2000 | 25,0% | 27,4% (±2,0) | 26,1% (±1,9) | 26,8% (±1,9) | 19,8% (±1,7) | — | — | — | — |
| 4 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 25,0% | 25,1% (±2,7) | 30,8% (±2,9) | 25,4% (±2,7) | 18,7% (±2,4) | — | — | — | — |
| 4 giocatori, 6 round | 2000 | 25,0% | 33,8% (±2,1) | 25,8% (±1,9) | 21,4% (±1,8) | 19,0% (±1,7) | — | — | — | — |
| 4 giocatori, Mercato che si rinnova | 1000 | 25,0% | 44,9% (±3,1) | 23,7% (±2,6) | 16,7% (±2,3) | 14,7% (±2,2) | — | — | — | — |
| 4 giocatori, mazzo completo | 1000 | 25,0% | 37,2% (±3,0) | 23,6% (±2,6) | 22,2% (±2,6) | 17,0% (±2,3) | — | — | — | — |
| 5 giocatori | 2000 | 20,0% | 32,5% (±2,1) | 20,6% (±1,8) | 18,4% (±1,7) | 14,8% (±1,6) | 13,7% (±1,5) | — | — | — |
| 5 giocatori, tutti senza difesa | 1000 | 20,0% | 25,3% (±2,7) | 22,9% (±2,6) | 18,2% (±2,4) | 18,7% (±2,4) | 14,9% (±2,2) | — | — | — |
| 5 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 20,0% | 17,2% (±1,7) | 18,1% (±1,7) | 20,3% (±1,8) | 21,5% (±1,8) | 22,9% (±1,8) | — | — | — |
| 5 giocatori, chi comincia ruota | 2000 | 20,0% | 24,9% (±1,9) | 24,4% (±1,9) | 24,6% (±1,9) | 14,0% (±1,5) | 12,0% (±1,4) | — | — | — |
| 5 giocatori, mazzo completo | 1000 | 20,0% | 29,2% (±2,8) | 24,4% (±2,7) | 18,3% (±2,4) | 15,5% (±2,2) | 12,6% (±2,1) | — | — | — |
| 6 giocatori | 2000 | 16,7% | 25,6% (±1,9) | 18,6% (±1,7) | 16,4% (±1,6) | 14,0% (±1,5) | 12,7% (±1,5) | 12,8% (±1,5) | — | — |
| 6 giocatori, tutti senza difesa | 1000 | 16,7% | 19,7% (±2,5) | 19,3% (±2,4) | 16,8% (±2,3) | 17,2% (±2,3) | 13,8% (±2,1) | 13,2% (±2,1) | — | — |
| 6 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 16,7% | 13,4% (±1,5) | 15,6% (±1,6) | 16,1% (±1,6) | 19,9% (±1,7) | 17,0% (±1,6) | 18,1% (±1,7) | — | — |
| 6 giocatori, chi comincia ruota | 2000 | 16,7% | 22,1% (±1,8) | 22,7% (±1,8) | 21,4% (±1,8) | 12,6% (±1,5) | 11,3% (±1,4) | 10,0% (±1,3) | — | — |
| 6 giocatori, mazzo completo | 1000 | 16,7% | 26,4% (±2,7) | 20,9% (±2,5) | 14,7% (±2,2) | 14,6% (±2,2) | 14,1% (±2,2) | 9,3% (±1,8) | — | — |
| 7 giocatori | 2000 | 14,3% | 22,0% (±1,8) | 16,4% (±1,6) | 15,0% (±1,6) | 12,8% (±1,5) | 13,0% (±1,5) | 10,1% (±1,3) | 10,8% (±1,4) | — |
| 7 giocatori, tutti senza difesa | 1000 | 14,3% | 16,3% (±2,3) | 16,8% (±2,3) | 14,5% (±2,2) | 13,8% (±2,1) | 15,3% (±2,2) | 12,3% (±2,0) | 11,0% (±1,9) | — |
| 7 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 14,3% | 11,2% (±1,4) | 11,4% (±1,4) | 13,2% (±1,5) | 16,2% (±1,6) | 15,6% (±1,6) | 14,6% (±1,5) | 17,8% (±1,7) | — |
| 7 giocatori, chi comincia ruota | 2000 | 14,3% | 20,4% (±1,8) | 19,7% (±1,7) | 19,1% (±1,7) | 11,6% (±1,4) | 11,0% (±1,4) | 9,7% (±1,3) | 8,5% (±1,2) | — |
| 7 giocatori, mazzo completo | 1000 | 14,3% | 24,3% (±2,7) | 18,1% (±2,4) | 14,7% (±2,2) | 11,6% (±2,0) | 11,5% (±2,0) | 8,9% (±1,8) | 10,9% (±1,9) | — |
| 8 giocatori | 2000 | 12,5% | 19,8% (±1,7) | 15,5% (±1,6) | 14,0% (±1,5) | 10,9% (±1,4) | 10,4% (±1,3) | 9,7% (±1,3) | 9,6% (±1,3) | 10,1% (±1,3) |
| 8 giocatori, tutti senza difesa | 1000 | 12,5% | 14,7% (±2,2) | 14,2% (±2,2) | 14,5% (±2,2) | 13,6% (±2,1) | 10,5% (±1,9) | 11,1% (±1,9) | 9,9% (±1,9) | 11,5% (±2,0) |
| 8 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 12,5% | 9,2% (±1,3) | 9,3% (±1,3) | 11,6% (±1,4) | 13,8% (±1,5) | 13,8% (±1,5) | 11,7% (±1,4) | 15,1% (±1,6) | 15,6% (±1,6) |
| 8 giocatori, chi comincia ruota | 2000 | 12,5% | 19,7% (±1,7) | 17,3% (±1,7) | 19,9% (±1,7) | 10,2% (±1,3) | 9,0% (±1,3) | 8,3% (±1,2) | 8,6% (±1,2) | 7,1% (±1,1) |
| 8 giocatori, mazzo completo | 1000 | 12,5% | 20,5% (±2,5) | 15,7% (±2,3) | 14,0% (±2,2) | 11,8% (±2,0) | 9,6% (±1,8) | 10,3% (±1,9) | 8,6% (±1,7) | 9,5% (±1,8) |

## Da dove vengono i punti

PV medi per voce di punteggio, per tutti i giocatori e per i soli vincitori.

|  | Omini in gioco | Pianeti controllati | SUBITO coperte | Segreto di stato | FINE PARTITA |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori, tutti | 3,6 | 8,8 | 1,4 | 0,2 | 3,2 |
| 2 giocatori, vincitori | 4,0 | 10,3 | 1,2 | 0,2 | 3,9 |
| 3 giocatori, tutti | 2,8 | 6,8 | 1,7 | 0,1 | 1,8 |
| 3 giocatori, vincitori | 3,3 | 8,8 | 1,5 | 0,1 | 2,6 |
| 4 giocatori, tutti | 2,3 | 5,5 | 1,7 | 0,1 | 1,2 |
| 4 giocatori, vincitori | 2,9 | 8,1 | 1,5 | 0,1 | 1,9 |
| 5 giocatori, tutti | 1,8 | 4,5 | 1,6 | 0,1 | 0,7 |
| 5 giocatori, vincitori | 2,6 | 7,2 | 1,5 | 0,1 | 1,3 |
| 6 giocatori, tutti | 1,7 | 4,3 | 1,6 | 0,1 | 0,6 |
| 6 giocatori, vincitori | 2,6 | 7,2 | 1,5 | 0,1 | 1,4 |
| 7 giocatori, tutti | 1,7 | 4,2 | 1,6 | 0,1 | 0,6 |
| 7 giocatori, vincitori | 2,6 | 7,5 | 1,4 | 0,1 | 1,4 |
| 8 giocatori, tutti | 1,6 | 4,1 | 1,5 | 0,1 | 0,6 |
| 8 giocatori, vincitori | 2,6 | 7,6 | 1,4 | 0,1 | 1,5 |

## Ritmo della partita

«Turni a vuoto»: in Fase B non c'era nulla da colonizzare né dove schierare, e il giocatore ha solo pescato.
«Conquiste»: armate schierate che tolgono il controllo di un pianeta a qualcun altro. «Pianeti passati di mano»:
a fine partita controllati da chi non li ha fondati (anche per effetto delle carte). «Mercato che si rinnova»:
variante in cui a fine round si scarta la tessera rimasta più a lungo nel Mercato.

|  | Colonizzazioni a partita | Turni a vuoto | Armate schierate a partita | Conquiste a partita | Pianeti passati di mano |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 7,2 | 8,5% | 7,4 | 0,36 | 1,0% |
| 2 giocatori, tutti senza difesa | 10,1 | 4,5% | 5,2 | 0,36 | 0,9% |
| 2 giocatori, Mercato che si rinnova | 9,0 | 6,2% | 6,1 | 0,39 | 1,3% |
| 3 giocatori | 8,3 | 11,7% | 7,7 | 0,41 | 1,8% |
| 3 giocatori, tutti senza difesa | 11,2 | 7,6% | 5,6 | 0,42 | 1,4% |
| 3 giocatori, Mercato che si rinnova | 9,6 | 10,3% | 6,7 | 0,43 | 1,9% |
| 3 giocatori, 7 round | 9,3 | 10,0% | 9,7 | 0,49 | 1,6% |
| 4 giocatori | 9,1 | 15,7% | 7,9 | 0,41 | 2,2% |
| 4 giocatori, tutti senza difesa | 11,8 | 11,6% | 6,0 | 0,42 | 1,9% |
| 4 giocatori, Mercato che si rinnova | 10,0 | 15,0% | 7,2 | 0,44 | 2,5% |
| 4 giocatori, 6 round | 10,2 | 13,7% | 10,7 | 0,56 | 2,2% |
| 5 giocatori | 9,2 | 21,4% | 6,7 | 0,30 | 2,3% |
| 5 giocatori, tutti senza difesa | 11,8 | 16,5% | 5,1 | 0,27 | 2,0% |
| 6 giocatori | 10,4 | 23,1% | 8,2 | 0,38 | 2,5% |
| 6 giocatori, tutti senza difesa | 13,8 | 18,9% | 5,8 | 0,31 | 2,1% |
| 7 giocatori | 11,9 | 24,2% | 9,5 | 0,46 | 2,7% |
| 7 giocatori, tutti senza difesa | 15,6 | 20,1% | 7,0 | 0,37 | 2,1% |
| 8 giocatori | 13,2 | 25,7% | 10,9 | 0,47 | 2,9% |
| 8 giocatori, tutti senza difesa | 17,6 | 21,2% | 7,8 | 0,39 | 2,1% |

Colonizzazioni medie in ciascun round:

|  | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 1,92 | 1,30 | 0,94 | 0,70 | 0,62 | 0,59 | 0,58 | 0,59 |
| 3 giocatori | 2,71 | 1,56 | 1,21 | 0,95 | 0,92 | 0,93 | — | — |
| 4 giocatori | 3,38 | 1,88 | 1,41 | 1,20 | 1,19 | — | — | — |
| 5 giocatori | 3,89 | 2,18 | 1,66 | 1,43 | — | — | — | — |
| 6 giocatori | 4,37 | 2,48 | 1,84 | 1,75 | — | — | — | — |
| 7 giocatori | 4,85 | 2,88 | 2,14 | 2,04 | — | — | — | — |
| 8 giocatori | 5,25 | 3,15 | 2,45 | 2,31 | — | — | — | — |
| 3 giocatori, 7 round | 2,72 | 1,64 | 1,15 | 0,97 | 0,95 | 0,95 | 0,93 | — |
| 4 giocatori, 6 round | 3,37 | 1,89 | 1,38 | 1,18 | 1,16 | 1,19 | — | — |

## Varianti a confronto

«Scarto fra i posti»: differenza fra la quota di vittorie del posto più fortunato e quella del meno fortunato.

|  | Partite | PV del vincitore | PV medi a giocatore | Partite povere | Turni a vuoto | Scarto fra i posti |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 19,6 | 17,2 | 0,1% | 8,5% | 18,9 punti |
| 2 giocatori, tutti senza difesa | 1000 | 25,8 | 23,0 | 0,0% | 4,5% | 5,0 punti |
| 2 giocatori, il posto k parte con k carte | 2000 | 20,3 | 17,9 | 0,0% | 8,0% | 11,9 punti |
| 2 giocatori, primo turno con 1 mossa | 2000 | 19,3 | 16,9 | 0,3% | 10,3% | 13,6 punti |
| 2 giocatori, chi comincia ruota | 2000 | 23,4 | 20,8 | 0,1% | 6,5% | 2,5 punti |
| 2 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 26,2 | 23,4 | 0,0% | 4,6% | 3,2 punti |
| 2 giocatori, Mercato che si rinnova | 1000 | 23,3 | 20,4 | 0,0% | 6,2% | 44,8 punti |
| 2 giocatori, mazzo completo | 1000 | 19,9 | 17,4 | 0,1% | 8,6% | 18,6 punti |
| 3 giocatori | 2000 | 16,4 | 13,1 | 0,1% | 11,7% | 18,4 punti |
| 3 giocatori, tutti senza difesa | 1000 | 20,6 | 17,0 | 0,0% | 7,6% | 2,9 punti |
| 3 giocatori, il posto k parte con k carte | 2000 | 16,9 | 13,6 | 0,1% | 11,2% | 2,6 punti |
| 3 giocatori, primo turno con 1 mossa | 2000 | 15,9 | 12,6 | 0,5% | 13,1% | 8,8 punti |
| 3 giocatori, chi comincia ruota | 2000 | 16,5 | 13,0 | 0,2% | 11,8% | 8,5 punti |
| 3 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 20,5 | 16,9 | 0,0% | 7,8% | 10,1 punti |
| 3 giocatori, 7 round | 1000 | 18,3 | 14,8 | 0,1% | 10,0% | 13,5 punti |
| 3 giocatori, Mercato che si rinnova | 1000 | 18,6 | 14,6 | 0,0% | 10,3% | 35,9 punti |
| 3 giocatori, mazzo completo | 1000 | 16,4 | 13,0 | 0,3% | 11,6% | 16,7 punti |
| 4 giocatori | 2000 | 14,6 | 10,7 | 0,5% | 15,7% | 16,6 punti |
| 4 giocatori, tutti senza difesa | 1000 | 17,6 | 13,5 | 0,2% | 11,6% | 6,6 punti |
| 4 giocatori, il posto k parte con k carte | 2000 | 15,6 | 11,6 | 0,1% | 14,0% | 1,8 punti |
| 4 giocatori, primo turno con 1 mossa | 2000 | 14,1 | 10,3 | 0,4% | 17,1% | 13,6 punti |
| 4 giocatori, chi comincia ruota | 2000 | 14,6 | 10,7 | 0,1% | 15,7% | 7,6 punti |
| 4 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 18,1 | 13,9 | 0,1% | 11,2% | 12,1 punti |
| 4 giocatori, 6 round | 2000 | 16,3 | 12,1 | 0,3% | 13,7% | 14,8 punti |
| 4 giocatori, Mercato che si rinnova | 1000 | 15,9 | 11,5 | 0,2% | 15,0% | 30,2 punti |
| 4 giocatori, mazzo completo | 1000 | 14,5 | 10,6 | 0,4% | 15,7% | 20,2 punti |
| 5 giocatori | 2000 | 12,7 | 8,6 | 0,8% | 21,4% | 18,8 punti |
| 5 giocatori, tutti senza difesa | 1000 | 14,9 | 10,7 | 0,3% | 16,5% | 10,4 punti |
| 5 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 14,4 | 10,2 | 0,1% | 17,9% | 5,8 punti |
| 5 giocatori, chi comincia ruota | 2000 | 12,8 | 8,7 | 0,9% | 21,0% | 12,8 punti |
| 5 giocatori, mazzo completo | 1000 | 12,7 | 8,7 | 0,8% | 20,8% | 16,6 punti |
| 6 giocatori | 2000 | 12,7 | 8,3 | 0,5% | 23,1% | 12,9 punti |
| 6 giocatori, tutti senza difesa | 1000 | 15,2 | 10,6 | 0,2% | 18,9% | 6,5 punti |
| 6 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 14,6 | 9,9 | 0,1% | 19,1% | 6,5 punti |
| 6 giocatori, chi comincia ruota | 2000 | 12,6 | 8,2 | 0,7% | 23,4% | 12,7 punti |
| 6 giocatori, mazzo completo | 1000 | 12,8 | 8,3 | 0,4% | 23,2% | 17,1 punti |
| 7 giocatori | 2000 | 13,0 | 8,1 | 0,1% | 24,2% | 11,9 punti |
| 7 giocatori, tutti senza difesa | 1000 | 15,3 | 10,3 | 0,1% | 20,1% | 5,8 punti |
| 7 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 14,8 | 9,7 | 0,0% | 20,8% | 6,5 punti |
| 7 giocatori, chi comincia ruota | 2000 | 13,0 | 8,1 | 0,6% | 24,2% | 11,9 punti |
| 7 giocatori, mazzo completo | 1000 | 13,0 | 8,1 | 0,5% | 24,6% | 15,4 punti |
| 8 giocatori | 2000 | 13,1 | 7,9 | 0,5% | 25,7% | 10,2 punti |
| 8 giocatori, tutti senza difesa | 1000 | 15,5 | 10,1 | 0,0% | 21,2% | 4,8 punti |
| 8 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 14,9 | 9,5 | 0,1% | 21,6% | 6,3 punti |
| 8 giocatori, chi comincia ruota | 2000 | 13,1 | 7,9 | 0,4% | 25,4% | 12,7 punti |
| 8 giocatori, mazzo completo | 1000 | 13,2 | 8,0 | 0,5% | 25,9% | 11,9 punti |

## Compensazione in PV

Calcolata sulle stesse partite: il giocatore al posto k (contando da 0) aggiunge k PV, oppure 2k, al punteggio
finale. Con «+1 PV per posto» a 4 giocatori il secondo prende 1 PV, il terzo 2, il quarto 3.

|  | Bonus | 1º posto | 2º posto | 3º posto | 4º posto | 5º posto | 6º posto | 7º posto | 8º posto | Scarto fra i posti |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | nessuno | 59,5% (±2,2) | 40,6% (±2,2) | — | — | — | — | — | — | 18,9 punti |
| 2 giocatori | +1 PV per posto | 52,3% (±2,2) | 47,7% (±2,2) | — | — | — | — | — | — | 4,6 punti |
| 2 giocatori | +2 PV per posto | 46,0% (±2,2) | 54,0% (±2,2) | — | — | — | — | — | — | 8,0 punti |
| 3 giocatori | nessuno | 44,5% (±2,2) | 29,3% (±2,0) | 26,1% (±1,9) | — | — | — | — | — | 18,4 punti |
| 3 giocatori | +1 PV per posto | 33,3% (±2,1) | 30,2% (±2,0) | 36,5% (±2,1) | — | — | — | — | — | 6,3 punti |
| 3 giocatori | +2 PV per posto | 24,1% (±1,9) | 28,9% (±2,0) | 47,0% (±2,2) | — | — | — | — | — | 23,0 punti |
| 4 giocatori | nessuno | 35,0% (±2,1) | 27,1% (±1,9) | 18,4% (±1,7) | 19,5% (±1,7) | — | — | — | — | 16,6 punti |
| 4 giocatori | +1 PV per posto | 21,2% (±1,8) | 23,1% (±1,8) | 23,1% (±1,8) | 32,7% (±2,1) | — | — | — | — | 11,5 punti |
| 4 giocatori | +2 PV per posto | 10,8% (±1,4) | 18,3% (±1,7) | 24,5% (±1,9) | 46,4% (±2,2) | — | — | — | — | 35,6 punti |
| 5 giocatori | nessuno | 32,5% (±2,1) | 20,6% (±1,8) | 18,4% (±1,7) | 14,8% (±1,6) | 13,7% (±1,5) | — | — | — | 18,8 punti |
| 5 giocatori | +1 PV per posto | 16,0% (±1,6) | 15,8% (±1,6) | 18,2% (±1,7) | 21,1% (±1,8) | 29,0% (±2,0) | — | — | — | 13,2 punti |
| 5 giocatori | +2 PV per posto | 5,8% (±1,0) | 9,2% (±1,3) | 14,4% (±1,5) | 23,5% (±1,9) | 47,0% (±2,2) | — | — | — | 41,3 punti |
| 6 giocatori | nessuno | 25,6% (±1,9) | 18,6% (±1,7) | 16,4% (±1,6) | 14,0% (±1,5) | 12,7% (±1,5) | 12,8% (±1,5) | — | — | 12,9 punti |
| 6 giocatori | +1 PV per posto | 9,9% (±1,3) | 11,3% (±1,4) | 13,4% (±1,5) | 16,2% (±1,6) | 18,4% (±1,7) | 30,8% (±2,0) | — | — | 20,8 punti |
| 6 giocatori | +2 PV per posto | 2,1% (±0,6) | 4,3% (±0,9) | 7,6% (±1,2) | 13,6% (±1,5) | 23,1% (±1,8) | 49,4% (±2,2) | — | — | 47,3 punti |
| 7 giocatori | nessuno | 22,0% (±1,8) | 16,4% (±1,6) | 15,0% (±1,6) | 12,8% (±1,5) | 13,0% (±1,5) | 10,1% (±1,3) | 10,8% (±1,4) | — | 11,9 punti |
| 7 giocatori | +1 PV per posto | 5,9% (±1,0) | 7,6% (±1,2) | 10,5% (±1,3) | 11,8% (±1,4) | 17,0% (±1,6) | 17,8% (±1,7) | 29,3% (±2,0) | — | 23,5 punti |
| 7 giocatori | +2 PV per posto | 0,5% (±0,3) | 2,0% (±0,6) | 4,8% (±0,9) | 7,2% (±1,1) | 13,9% (±1,5) | 20,3% (±1,8) | 51,3% (±2,2) | — | 50,8 punti |
| 8 giocatori | nessuno | 19,8% (±1,7) | 15,5% (±1,6) | 14,0% (±1,5) | 10,9% (±1,4) | 10,4% (±1,3) | 9,7% (±1,3) | 9,6% (±1,3) | 10,1% (±1,3) | 10,2 punti |
| 8 giocatori | +1 PV per posto | 4,9% (±0,9) | 4,7% (±0,9) | 7,5% (±1,2) | 8,8% (±1,2) | 11,6% (±1,4) | 14,2% (±1,5) | 18,6% (±1,7) | 29,6% (±2,0) | 24,9 punti |
| 8 giocatori | +2 PV per posto | 0,4% (±0,3) | 0,4% (±0,3) | 1,5% (±0,5) | 4,1% (±0,9) | 7,4% (±1,1) | 12,1% (±1,4) | 24,3% (±1,9) | 49,8% (±2,2) | 49,4 punti |
| 2 giocatori, tutti senza difesa | nessuno | 52,5% (±3,1) | 47,5% (±3,1) | — | — | — | — | — | — | 5,0 punti |
| 2 giocatori, tutti senza difesa | +1 PV per posto | 46,6% (±3,1) | 53,4% (±3,1) | — | — | — | — | — | — | 6,8 punti |
| 2 giocatori, tutti senza difesa | +2 PV per posto | 42,9% (±3,1) | 57,1% (±3,1) | — | — | — | — | — | — | 14,2 punti |
| 3 giocatori, tutti senza difesa | nessuno | 34,5% (±2,9) | 33,9% (±2,9) | 31,6% (±2,9) | — | — | — | — | — | 2,9 punti |
| 3 giocatori, tutti senza difesa | +1 PV per posto | 27,2% (±2,8) | 33,8% (±2,9) | 39,0% (±3,0) | — | — | — | — | — | 11,8 punti |
| 3 giocatori, tutti senza difesa | +2 PV per posto | 19,4% (±2,5) | 33,2% (±2,9) | 47,4% (±3,1) | — | — | — | — | — | 28,0 punti |
| 4 giocatori, tutti senza difesa | nessuno | 27,8% (±2,8) | 27,8% (±2,8) | 23,2% (±2,6) | 21,2% (±2,5) | — | — | — | — | 6,6 punti |
| 4 giocatori, tutti senza difesa | +1 PV per posto | 17,6% (±2,4) | 23,6% (±2,6) | 26,9% (±2,7) | 31,9% (±2,9) | — | — | — | — | 14,3 punti |
| 4 giocatori, tutti senza difesa | +2 PV per posto | 9,4% (±1,8) | 18,9% (±2,4) | 27,3% (±2,8) | 44,4% (±3,1) | — | — | — | — | 35,0 punti |
| 5 giocatori, tutti senza difesa | nessuno | 25,3% (±2,7) | 22,9% (±2,6) | 18,2% (±2,4) | 18,7% (±2,4) | 14,9% (±2,2) | — | — | — | 10,4 punti |
| 5 giocatori, tutti senza difesa | +1 PV per posto | 10,9% (±1,9) | 15,2% (±2,2) | 19,2% (±2,4) | 24,1% (±2,7) | 30,6% (±2,9) | — | — | — | 19,7 punti |
| 5 giocatori, tutti senza difesa | +2 PV per posto | 3,4% (±1,1) | 7,9% (±1,7) | 15,2% (±2,2) | 26,6% (±2,7) | 46,9% (±3,1) | — | — | — | 43,5 punti |
| 6 giocatori, tutti senza difesa | nessuno | 19,7% (±2,5) | 19,3% (±2,4) | 16,8% (±2,3) | 17,2% (±2,3) | 13,8% (±2,1) | 13,2% (±2,1) | — | — | 6,5 punti |
| 6 giocatori, tutti senza difesa | +1 PV per posto | 6,7% (±1,5) | 10,7% (±1,9) | 12,4% (±2,0) | 18,5% (±2,4) | 20,7% (±2,5) | 31,0% (±2,9) | — | — | 24,3 punti |
| 6 giocatori, tutti senza difesa | +2 PV per posto | 1,3% (±0,7) | 4,1% (±1,2) | 6,8% (±1,6) | 14,2% (±2,2) | 23,1% (±2,6) | 50,5% (±3,1) | — | — | 49,2 punti |
| 7 giocatori, tutti senza difesa | nessuno | 16,3% (±2,3) | 16,8% (±2,3) | 14,5% (±2,2) | 13,8% (±2,1) | 15,3% (±2,2) | 12,3% (±2,0) | 11,0% (±1,9) | — | 5,8 punti |
| 7 giocatori, tutti senza difesa | +1 PV per posto | 4,4% (±1,3) | 7,0% (±1,6) | 10,4% (±1,9) | 10,8% (±1,9) | 19,7% (±2,5) | 18,8% (±2,4) | 28,9% (±2,8) | — | 24,5 punti |
| 7 giocatori, tutti senza difesa | +2 PV per posto | 0,5% (±0,4) | 1,2% (±0,7) | 3,3% (±1,1) | 6,5% (±1,5) | 15,8% (±2,3) | 22,8% (±2,6) | 49,9% (±3,1) | — | 49,4 punti |
| 8 giocatori, tutti senza difesa | nessuno | 14,7% (±2,2) | 14,2% (±2,2) | 14,5% (±2,2) | 13,6% (±2,1) | 10,5% (±1,9) | 11,1% (±1,9) | 9,9% (±1,9) | 11,5% (±2,0) | 4,8 punti |
| 8 giocatori, tutti senza difesa | +1 PV per posto | 3,0% (±1,1) | 3,3% (±1,1) | 7,4% (±1,6) | 8,8% (±1,8) | 10,4% (±1,9) | 14,8% (±2,2) | 21,6% (±2,6) | 30,7% (±2,9) | 27,7 punti |
| 8 giocatori, tutti senza difesa | +2 PV per posto | 0,0% (±0,0) | 0,3% (±0,3) | 1,7% (±0,8) | 3,4% (±1,1) | 6,3% (±1,5) | 15,6% (±2,2) | 24,6% (±2,7) | 48,1% (±3,1) | 48,1 punti |
| 2 giocatori, chi comincia ruota | nessuno | 51,2% (±2,2) | 48,8% (±2,2) | — | — | — | — | — | — | 2,5 punti |
| 2 giocatori, chi comincia ruota | +1 PV per posto | 44,4% (±2,2) | 55,6% (±2,2) | — | — | — | — | — | — | 11,3 punti |
| 2 giocatori, chi comincia ruota | +2 PV per posto | 39,4% (±2,1) | 60,6% (±2,1) | — | — | — | — | — | — | 21,2 punti |
| 3 giocatori, chi comincia ruota | nessuno | 37,5% (±2,1) | 33,6% (±2,1) | 29,0% (±2,0) | — | — | — | — | — | 8,5 punti |
| 3 giocatori, chi comincia ruota | +1 PV per posto | 27,1% (±1,9) | 33,7% (±2,1) | 39,2% (±2,1) | — | — | — | — | — | 12,1 punti |
| 3 giocatori, chi comincia ruota | +2 PV per posto | 18,6% (±1,7) | 32,2% (±2,0) | 49,2% (±2,2) | — | — | — | — | — | 30,6 punti |
| 4 giocatori, chi comincia ruota | nessuno | 27,4% (±2,0) | 26,1% (±1,9) | 26,8% (±1,9) | 19,8% (±1,7) | — | — | — | — | 7,6 punti |
| 4 giocatori, chi comincia ruota | +1 PV per posto | 16,2% (±1,6) | 22,8% (±1,8) | 29,5% (±2,0) | 31,4% (±2,0) | — | — | — | — | 15,3 punti |
| 4 giocatori, chi comincia ruota | +2 PV per posto | 7,3% (±1,1) | 16,7% (±1,6) | 32,0% (±2,0) | 44,0% (±2,2) | — | — | — | — | 36,6 punti |
| 5 giocatori, chi comincia ruota | nessuno | 24,9% (±1,9) | 24,4% (±1,9) | 24,6% (±1,9) | 14,0% (±1,5) | 12,0% (±1,4) | — | — | — | 12,8 punti |
| 5 giocatori, chi comincia ruota | +1 PV per posto | 10,3% (±1,3) | 17,5% (±1,7) | 25,1% (±1,9) | 20,1% (±1,8) | 27,1% (±1,9) | — | — | — | 16,8 punti |
| 5 giocatori, chi comincia ruota | +2 PV per posto | 3,3% (±0,8) | 9,0% (±1,3) | 20,9% (±1,8) | 22,8% (±1,8) | 44,0% (±2,2) | — | — | — | 40,8 punti |
| 6 giocatori, chi comincia ruota | nessuno | 22,1% (±1,8) | 22,7% (±1,8) | 21,4% (±1,8) | 12,6% (±1,5) | 11,3% (±1,4) | 10,0% (±1,3) | — | — | 12,7 punti |
| 6 giocatori, chi comincia ruota | +1 PV per posto | 7,5% (±1,2) | 13,2% (±1,5) | 18,0% (±1,7) | 14,9% (±1,6) | 18,8% (±1,7) | 27,7% (±2,0) | — | — | 20,2 punti |
| 6 giocatori, chi comincia ruota | +2 PV per posto | 1,5% (±0,5) | 3,9% (±0,8) | 10,5% (±1,3) | 11,6% (±1,4) | 23,3% (±1,9) | 49,3% (±2,2) | — | — | 47,9 punti |
| 7 giocatori, chi comincia ruota | nessuno | 20,4% (±1,8) | 19,7% (±1,7) | 19,1% (±1,7) | 11,6% (±1,4) | 11,0% (±1,4) | 9,7% (±1,3) | 8,5% (±1,2) | — | 11,9 punti |
| 7 giocatori, chi comincia ruota | +1 PV per posto | 5,8% (±1,0) | 8,9% (±1,2) | 13,4% (±1,5) | 11,8% (±1,4) | 14,3% (±1,5) | 17,4% (±1,7) | 28,4% (±2,0) | — | 22,6 punti |
| 7 giocatori, chi comincia ruota | +2 PV per posto | 0,5% (±0,3) | 1,8% (±0,6) | 6,0% (±1,0) | 7,4% (±1,2) | 13,3% (±1,5) | 20,3% (±1,8) | 50,5% (±2,2) | — | 50,0 punti |
| 8 giocatori, chi comincia ruota | nessuno | 19,7% (±1,7) | 17,3% (±1,7) | 19,9% (±1,7) | 10,2% (±1,3) | 9,0% (±1,3) | 8,3% (±1,2) | 8,6% (±1,2) | 7,1% (±1,1) | 12,7 punti |
| 8 giocatori, chi comincia ruota | +1 PV per posto | 3,5% (±0,8) | 6,3% (±1,1) | 11,3% (±1,4) | 8,2% (±1,2) | 10,2% (±1,3) | 12,8% (±1,5) | 19,1% (±1,7) | 28,4% (±2,0) | 25,0 punti |
| 8 giocatori, chi comincia ruota | +2 PV per posto | 0,1% (±0,1) | 0,8% (±0,4) | 2,6% (±0,7) | 3,0% (±0,8) | 5,8% (±1,0) | 11,8% (±1,4) | 23,4% (±1,9) | 52,5% (±2,2) | 52,4 punti |

## Pianeti

Somma delle 14000 partite base (da 2 a 8 giocatori). «Configurazioni valide»: quota delle 15.625 combinazioni
dei sei indicatori che soddisfano il pianeta (più è bassa, più è difficile). «Passi dal via»: spostamenti minimi
di indicatore dalla posizione iniziale. «Colonizzato»: quota delle partite in cui, una volta comparso nel Mercato,
qualcuno lo ha colonizzato. «Tenuto dal fondatore»: a fine partita lo controlla ancora chi lo ha colonizzato.

Per valore in PV:

| PV | Pianeti | Configurazioni valide | Passi dal via | Colonizzato | Tenuto dal fondatore |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 14 | 6,57% | 1,2 | 75,2% | 99,5% |
| 2 | 18 | 7,33% | 2,0 | 78,1% | 99,0% |
| 3 | 24 | 2,07% | 2,1 | 68,5% | 97,1% |
| 4 | 12 | 0,36% | 3,2 | 46,9% | 94,1% |
| 5 | 4 | 0,08% | 4,8 | 22,5% | 91,2% |

Pianeta per pianeta, dal meno colonizzato:

| Pianeta | PV | Requisiti | Configurazioni valide | Passi dal via | Nel Mercato | Colonizzato | Round medio | Tenuto dal fondatore |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Verusk | 5 | DIP=5 NAT=4 ECO=3 MIL=2 SCI=3 | 0,03% | 4 | 21% | 16,9% | 3,1 | 92% |
| Marazzurra | 5 | SCI=5 CUL=4 DIP≥4 ECO≤2 NAT=3 | 0,13% | 5 | 22% | 22,4% | 3,1 | 90% |
| Elmara | 5 | SCI=2 DIP=5 ECO≥4 MIL=2 NAT≥4 | 0,13% | 6 | 22% | 23,2% | 3,0 | 92% |
| Grovak | 5 | MIL=4 ECO=4 SCI=2 CUL=3 DIP=2 | 0,03% | 4 | 22% | 27,6% | 2,9 | 90% |
| Selentia | 4 | NAT=5 CUL=3 ECO=2 DIP=3 | 0,16% | 3 | 22% | 30,5% | 3,0 | 93% |
| Ovrida | 4 | MIL=1 SCI=3 CUL=4 NAT=2 | 0,16% | 4 | 22% | 31,3% | 2,8 | 95% |
| Miyppu | 4 | SCI≤2 MIL=2 NAT=3 CUL=2 | 0,32% | 3 | 22% | 42,6% | 2,7 | 94% |
| Kharon | 4 | MIL≥4 ECO≤2 SCI=3 DIP=2 | 0,64% | 3 | 22% | 46,1% | 2,8 | 95% |
| Pietrafonda | 4 | SCI=4 DIP=2 MIL=4 ECO=3 | 0,16% | 3 | 22% | 47,8% | 2,6 | 94% |
| Sabbiaurea | 4 | MIL=3 DIP=4 ECO=4 SCI=2 | 0,16% | 3 | 21% | 48,9% | 2,5 | 94% |
| Ferrolume | 4 | ECO=3 NAT=2 DIP=4 MIL=4 | 0,16% | 3 | 21% | 49,4% | 2,6 | 94% |
| Valcrisia | 4 | CUL=3 MIL=4 NAT=2 DIP≤2 | 0,32% | 3 | 22% | 49,9% | 2,7 | 95% |
| Dravonia | 4 | NAT≤2 CUL=4 SCI≥4 ECO=2 | 0,64% | 4 | 22% | 50,4% | 2,8 | 95% |
| Torrescura | 4 | CUL=4 NAT=2 ECO=4 SCI≥4 | 0,32% | 4 | 22% | 51,4% | 2,7 | 95% |
| Piryo | 4 | ECO≥4 DIP≥4 MIL=3 SCI=4 | 0,64% | 3 | 22% | 54,5% | 2,6 | 95% |
| Vesperia | 3 | SCI=2 ECO=2 MIL≥4 | 1,60% | 3 | 20% | 58,7% | 2,7 | 97% |
| Cascaricelsi | 3 | MIL≤2 NAT≥4 SCI=2 | 3,20% | 3 | 21% | 59,8% | 2,5 | 97% |
| Elyssendrae | 4 | CUL≥4 NAT≥4 DIP=3 ECO=3 | 0,64% | 2 | 21% | 60,2% | 2,1 | 91% |
| Neromare | 3 | DIP≤2 NAT=4 CUL≤2 | 3,20% | 3 | 21% | 61,1% | 2,5 | 97% |
| Porporina | 3 | ECO≥4 MIL=2 NAT≥4 | 3,20% | 3 | 21% | 63,3% | 2,5 | 97% |
| Ulvenia | 3 | MIL≤2 CUL≥4 ECO≤2 | 6,40% | 3 | 20% | 63,4% | 2,7 | 98% |
| Laria Est | 3 | SCI≥4 MIL=4 ECO≤2 | 3,20% | 3 | 21% | 63,8% | 2,6 | 97% |
| Ranvelda | 3 | SCI=2 DIP=3 NAT=4 | 0,80% | 2 | 20% | 66,2% | 2,3 | 97% |
| Galimera | 3 | DIP=3 CUL=2 SCI≥4 | 1,60% | 2 | 20% | 67,0% | 2,3 | 97% |
| Nubelia | 3 | CUL=2 SCI=4 DIP=3 | 0,80% | 2 | 21% | 67,6% | 2,2 | 97% |
| Isole Verende | 3 | ECO=3 DIP≥4 CUL=2 | 1,60% | 2 | 21% | 67,7% | 2,3 | 97% |
| Marnebia | 3 | CUL≤2 NAT=3 DIP=4 | 1,60% | 2 | 20% | 68,2% | 2,3 | 97% |
| Ilvaria | 3 | SCI≥4 MIL≥4 NAT≤2 | 6,40% | 3 | 21% | 68,8% | 2,5 | 98% |
| Tàlarc | 3 | MIL=2 ECO=4 SCI=3 | 0,80% | 2 | 21% | 69,8% | 2,2 | 97% |
| Dorvana | 3 | SCI=3 NAT=2 CUL=4 | 0,80% | 2 | 20% | 70,1% | 2,3 | 97% |
| Kessandra | 3 | DIP=3 CUL=3 NAT=4 | 0,80% | 1 | 21% | 70,8% | 2,1 | 96% |
| Karthéa | 3 | NAT≤2 CUL=3 DIP=4 | 1,60% | 2 | 20% | 71,0% | 2,4 | 97% |
| Calendria | 3 | CUL≤2 ECO=4 DIP=3 | 1,60% | 2 | 21% | 71,3% | 2,2 | 97% |
| Brunalba | 3 | CUL=3 NAT≤2 ECO=4 | 1,60% | 2 | 21% | 71,5% | 2,3 | 98% |
| Salazei | 3 | ECO≥4 CUL=3 DIP≤2 | 3,20% | 2 | 20% | 71,8% | 2,3 | 97% |
| Vetraria | 3 | ECO=3 SCI=4 DIP=3 | 0,80% | 1 | 21% | 72,2% | 2,1 | 96% |
| Nevasca | 1 | CUL=4 DIP≥4 | 8,00% | 2 | 21% | 72,5% | 2,5 | 99% |
| Pilsa Nord | 1 | NAT=4 MIL=3 | 4,00% | 1 | 20% | 73,4% | 2,4 | 100% |
| Lunarsa | 1 | NAT=4 SCI=3 | 4,00% | 1 | 21% | 73,7% | 2,4 | 100% |
| Quarzia | 1 | DIP=2 CUL≥4 | 8,00% | 2 | 21% | 73,8% | 2,6 | 100% |
| Kharvane | 3 | CUL≥4 NAT=2 DIP=3 | 1,60% | 2 | 21% | 73,8% | 2,3 | 98% |
| Zefiria | 2 | ECO=2 CUL=2 | 4,00% | 2 | 21% | 73,9% | 2,4 | 99% |
| Opalia | 1 | NAT=2 CUL≥4 | 8,00% | 2 | 21% | 74,2% | 2,5 | 100% |
| Ambrelia | 3 | ECO≥4 MIL=3 DIP=2 | 1,60% | 2 | 20% | 74,4% | 2,3 | 97% |
| Lordinia | 1 | ECO≤2 NAT=3 | 8,00% | 1 | 21% | 74,4% | 2,4 | 99% |
| Foscara | 1 | SCI=3 MIL≤2 | 8,00% | 1 | 21% | 74,7% | 2,4 | 99% |
| Glaciera | 2 | NAT≥4 SCI≤2 | 16,00% | 2 | 21% | 74,8% | 2,3 | 99% |
| Baitello | 1 | MIL=2 ECO=3 | 4,00% | 1 | 20% | 75,2% | 2,3 | 100% |
| Terrascia | 1 | SCI=3 CUL≤2 | 8,00% | 1 | 21% | 75,2% | 2,4 | 100% |
| Sirtenna | 2 | ECO=2 MIL=4 | 4,00% | 2 | 21% | 75,4% | 2,4 | 99% |
| Ardesia | 1 | MIL≤2 NAT=3 | 8,00% | 1 | 21% | 75,5% | 2,3 | 99% |
| Orsalia | 2 | MIL=4 DIP=2 | 4,00% | 2 | 20% | 75,6% | 2,3 | 99% |
| Amsudia | 3 | MIL=3 CUL=4 NAT=3 | 0,80% | 1 | 21% | 75,6% | 2,1 | 96% |
| Efuurd | 2 | MIL≤2 SCI=2 | 8,00% | 2 | 20% | 75,7% | 2,3 | 99% |
| Kronoc | 1 | NAT≥4 DIP=3 | 8,00% | 1 | 21% | 75,9% | 2,4 | 99% |
| Pondravica | 3 | MIL=3 SCI=3 NAT=3 | 0,80% | 0 | 21% | 76,0% | 2,0 | 97% |
| Pilsa Sud | 2 | DIP=4 ECO=2 | 4,00% | 2 | 21% | 76,5% | 2,4 | 99% |
| Grovania | 1 | ECO=4 CUL=3 | 4,00% | 1 | 21% | 77,6% | 2,4 | 100% |
| Iridea | 1 | ECO=4 MIL=3 | 4,00% | 1 | 20% | 78,1% | 2,3 | 99% |
| Amsterra | 1 | MIL=3 ECO≥4 | 8,00% | 1 | 21% | 78,3% | 2,3 | 99% |
| Jaknasash | 2 | SCI=4 MIL≥4 | 8,00% | 2 | 21% | 78,4% | 2,3 | 99% |
| Corvenna | 2 | NAT≤2 MIL=4 | 8,00% | 2 | 20% | 78,5% | 2,3 | 99% |
| Mirtovia | 2 | ECO=4 CUL=2 | 4,00% | 2 | 20% | 78,7% | 2,2 | 99% |
| Partenonia | 2 | MIL=4 CUL≥4 | 8,00% | 2 | 21% | 78,9% | 2,3 | 99% |
| Septurnia | 2 | NAT=2 DIP≥4 | 8,00% | 2 | 20% | 79,0% | 2,3 | 99% |
| Comorro | 2 | CUL=2 NAT≤2 | 8,00% | 2 | 21% | 79,4% | 2,3 | 99% |
| Belvasta | 2 | ECO=4 SCI≤2 | 8,00% | 2 | 21% | 79,5% | 2,4 | 99% |
| Saubipodia | 2 | CUL=4 SCI≤2 | 8,00% | 2 | 21% | 79,6% | 2,3 | 99% |
| Lazulia | 2 | CUL=4 SCI=4 | 4,00% | 2 | 21% | 79,7% | 2,3 | 99% |
| Erbania | 2 | DIP=4 CUL=4 | 4,00% | 2 | 20% | 79,7% | 2,3 | 98% |
| Kepiri | 2 | DIP=2 ECO≥4 | 8,00% | 2 | 21% | 80,8% | 2,3 | 99% |
| Kostazia | 2 | SCI≥4 DIP≤2 | 16,00% | 2 | 21% | 81,2% | 2,3 | 99% |

## Carte

Somma delle partite base. «Vittorie rispetto all'atteso»: 1,00 significa che chi ha la carta vince quanto la media;
1,30 che vince il 30% in più. «Scarto»: distanza dall'atteso in deviazioni standard; con ** quando supera 3, cioè
quando difficilmente è un caso. Attenzione: le carte le usano i bot, con le loro regole (SPEC §11.4), e una carta
forte in mano a un bot che la gioca male sembra debole. Le carte con «Rivelata» a 0% il bot non le gioca mai.

### Carte SUBITO

| Carta | Avuta | Rivelata | Vittorie di chi l'ha avuta | Scarto | Vittorie di chi l'ha rivelata | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Colpo di stato | 3736 | 70% | 1,59 | +19,8 ** | 1,77 | +22,2 ** |
| Prelazione | 3763 | 4% | 0,95 | −1,6 | 1,69 | +5,2 ** |
| Sbarco | 3755 | 72% | 1,50 | +16,9 ** | 1,68 | +19,6 ** |
| Ambasciata galattica | 3741 | 52% | 1,42 | +14,2 ** | 1,68 | +17,2 ** |
| Ribaltone | 3728 | 64% | 1,48 | +16,3 ** | 1,65 | +18,3 ** |
| Rivolta coloniale | 3717 | 3% | 0,97 | −1,0 | 1,64 | +4,4 ** |
| Propaganda | 3788 | 62% | 1,45 | +15,2 ** | 1,63 | +17,6 ** |
| Rimpasto | 3652 | 63% | 1,44 | +14,7 ** | 1,63 | +17,5 ** |
| Elezioni anticipate | 3713 | 59% | 1,43 | +14,6 ** | 1,61 | +16,4 ** |
| Accademia delle scienze | 3793 | 24% | 1,10 | +3,6 ** | 1,60 | +11,6 ** |
| Resistenza | 3815 | 8% | 0,91 | −3,0 ** | 1,55 | +5,6 ** |
| Veto | 3640 | 1% | 0,92 | −2,7 | 1,44 | +2,3 |
| Congiuntura favorevole | 3716 | 48% | 1,21 | +7,1 ** | 1,42 | +10,3 ** |
| Investimenti | 3719 | 29% | 1,05 | +1,8 | 1,42 | +8,2 ** |
| Rivoluzione | 3721 | 52% | 1,28 | +9,5 ** | 1,41 | +10,6 ** |
| Terraformazione | 3640 | 63% | 1,25 | +8,2 ** | 1,39 | +11,0 ** |
| Mecenatismo | 3699 | 42% | 1,12 | +4,0 ** | 1,39 | +9,5 ** |
| Radicalizzazione | 3688 | 20% | 1,05 | +1,6 | 1,37 | +6,0 ** |
| Lobby | 3737 | 2% | 0,94 | −2,1 | 1,37 | +2,1 |
| Caserme | 3705 | 12% | 0,96 | −1,4 | 1,33 | +5,0 ** |
| Doppio mandato | 3708 | 13% | 0,99 | −0,4 | 1,31 | +4,4 ** |
| Amnistia | 3807 | 2% | 0,96 | −1,3 | 1,30 | +1,5 |
| Segreto di stato | 3735 | 73% | 1,21 | +7,0 ** | 1,25 | +7,5 ** |
| Vertice galattico | 3820 | 32% | 1,12 | +4,1 ** | 1,25 | +5,1 ** |
| Borsa galattica | 3761 | 29% | 0,95 | −1,7 | 1,20 | +4,2 ** |
| Polarizzazione | 3787 | 3% | 0,92 | −2,9 | 1,19 | +1,2 |
| Leva di massa | 3696 | 21% | 0,94 | −1,9 | 1,17 | +3,0 ** |
| Mobilitazione | 3762 | 13% | 0,98 | −0,6 | 1,12 | +1,5 |
| Assedio | 3728 | 11% | 0,92 | −2,8 | 1,10 | +1,3 |
| Espropriazione | 3745 | 16% | 1,00 | +0,0 | 1,10 | +1,3 |
| Nuove rotte | 3815 | 71% | 1,08 | +2,9 | 1,09 | +2,6 |
| Archivi imperiali | 3526 | 67% | 1,07 | +2,5 | 1,04 | +1,2 |
| Furto di segreti | 3788 | 72% | 1,01 | +0,2 | 1,02 | +0,6 |
| Mercato nero | 3680 | 70% | 1,02 | +0,5 | 1,01 | +0,4 |
| Corsa allo spazio | 3795 | 6% | 0,89 | −3,9 ** | 0,96 | −0,4 |
| Missione esplorativa | 3666 | 44% | 0,95 | −1,7 | 0,94 | −1,4 |
| Carestia | 3791 | 65% | 0,99 | −0,2 | 0,94 | −1,8 |
| Riforma | 3719 | 57% | 0,98 | −0,7 | 0,91 | −2,3 |
| Censimento galattico | 3758 | 69% | 0,95 | −1,7 | 0,88 | −3,4 ** |
| Crisi di governo | 3688 | 2% | 0,89 | −3,7 ** | 0,88 | −0,7 |
| Alleanza fragile | 3676 | 31% | 0,92 | −2,6 | 0,88 | −2,5 |
| Concessione esclusiva | 3645 | 16% | 0,91 | −3,1 ** | 0,87 | −1,9 |
| Mozione di sfiducia | 3716 | 26% | 0,93 | −2,4 | 0,86 | −3,3 ** |
| Colonia penale | 3752 | 67% | 0,92 | −2,7 | 0,85 | −4,2 ** |
| Ostruzionismo | 3772 | 20% | 0,92 | −2,6 | 0,84 | −3,6 ** |
| Embargo | 3766 | 36% | 0,93 | −2,3 | 0,82 | −3,7 ** |
| Spionaggio | 3595 | 42% | 0,95 | −1,6 | 0,82 | −4,5 ** |
| Esplorazione profonda | 3742 | 69% | 0,89 | −3,6 ** | 0,80 | −5,9 ** |
| Trattato segreto | 3678 | 22% | 0,92 | −2,7 | 0,79 | −3,5 ** |
| Trasferimento di truppe | 3639 | 3% | 0,93 | −2,4 | 0,77 | −1,7 |
| Sabotaggio | 3664 | 40% | 0,87 | −4,5 ** | 0,77 | −5,1 ** |
| Censura | 3703 | 32% | 0,92 | −2,7 | 0,77 | −4,8 ** |
| Tributo | 3769 | 52% | 1,07 | +2,4 | 0,71 | −7,1 ** |
| Sussidi | 3750 | 15% | 0,95 | −1,7 | 0,70 | −4,0 ** |
| Blocco navale | 3602 | 44% | 0,83 | −5,5 ** | 0,69 | −7,5 ** |
| Ritirata forzata | 3783 | 28% | 0,96 | −1,5 | 0,55 | −8,4 ** |

### Carte FINE PARTITA

Contano solo le carte ancora in mano a fine partita.

| Carta | In mano a fine partita | PV medi | Fa punti | Vittorie di chi la tiene | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: |
| Equilibrio politico | 2998 | 2,11 | 70% | 1,46 | +14,6 ** |
| Colonia modello | 2558 | 1,39 | 46% | 1,40 | +11,2 ** |
| Rincorsa | 2589 | 1,26 | 73% | 0,60 | −9,7 ** |
| Concordia | 2740 | 1,21 | 60% | 1,14 | +4,0 ** |
| Conquista simbolica | 2686 | 1,20 | 40% | 1,09 | +2,5 |
| Libero pensiero | 2623 | 1,03 | 51% | 1,15 | +4,3 ** |
| Corona galattica | 2269 | 1,02 | 34% | 1,26 | +6,4 ** |
| Età dell'oro | 2518 | 0,98 | 49% | 1,11 | +3,1 ** |
| Pace armata | 2530 | 0,91 | 45% | 1,16 | +4,3 ** |
| Progresso sostenibile | 2466 | 0,89 | 45% | 1,15 | +3,9 ** |
| Biblioteca galattica | 2789 | 0,88 | 68% | 0,93 | −2,0 |
| Rete commerciale | 2625 | 0,87 | 71% | 1,01 | +0,3 |
| Grande flotta | 2694 | 0,83 | 68% | 0,88 | −3,4 ** |
| Mani pulite | 2037 | 0,83 | 28% | 0,98 | −0,4 |
| Infiltrati | 2418 | 0,82 | 41% | 0,86 | −3,4 ** |
| Egemonia totale | 2176 | 0,72 | 18% | 1,10 | +2,6 |
| Fortezza orbitale | 2375 | 0,67 | 55% | 0,79 | −5,6 ** |
| Rinascimento | 2398 | 0,67 | 33% | 0,99 | −0,3 |
| Impero commerciale | 2323 | 0,64 | 32% | 1,04 | +1,1 |
| Trionfo diplomatico | 2343 | 0,63 | 31% | 0,95 | −1,3 |
| Egemonia militare | 2220 | 0,60 | 30% | 1,04 | +1,1 |
| Signore della guerra | 2456 | 0,59 | 20% | 0,76 | −6,4 ** |
| Custodi della natura | 2300 | 0,59 | 29% | 0,97 | −0,8 |
| Culla della civiltà | 2287 | 0,58 | 29% | 1,01 | +0,2 |
| Tesoro galattico | 2084 | 0,44 | 15% | 0,95 | −1,3 |
| Ceto medio | 2185 | 0,44 | 22% | 0,99 | −0,3 |
| Dominio assoluto | 2201 | 0,40 | 13% | 0,97 | −0,7 |
| Esercito permanente | 2257 | 0,38 | 19% | 0,81 | −4,8 ** |
| Arsenale | 1973 | 0,31 | 10% | 0,93 | −1,5 |
| Collezionista | 1977 | 0,30 | 10% | 0,95 | −1,1 |
| Espansione | 2118 | 0,30 | 15% | 0,84 | −3,9 ** |
| Primo contatto | 2049 | 0,26 | 13% | 0,84 | −3,8 ** |
| Impero minore | 2018 | 0,25 | 13% | 0,85 | −3,5 ** |
| Moderazione | 2082 | 0,23 | 12% | 0,98 | −0,5 |
| Guarnigione | 2034 | 0,20 | 10% | 0,74 | −5,8 ** |
| Invasore | 1989 | 0,13 | 6% | 0,82 | −3,8 ** |

_81000 partite in 2979 secondi._
