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
| 2 giocatori | 2000 | 19,8 | 5 | 12 | 20 | 28 | 39 | 17,4 | 4,8 | 6,3% | 0,1% |
| 3 giocatori | 2000 | 16,6 | 6 | 11 | 16 | 23 | 33 | 13,2 | 3,4 | 11,7% | 0,0% |
| 4 giocatori | 2000 | 14,8 | 4 | 9 | 15 | 20 | 28 | 10,9 | 2,8 | 13,3% | 0,4% |
| 5 giocatori | 2000 | 12,9 | 4 | 9 | 13 | 18 | 27 | 8,8 | 2,4 | 14,4% | 0,5% |
| 6 giocatori | 2000 | 12,9 | 3 | 9 | 13 | 17 | 24 | 8,4 | 2,3 | 16,2% | 0,4% |
| 7 giocatori | 2000 | 13,2 | 3 | 9 | 13 | 17 | 25 | 8,3 | 2,3 | 15,8% | 0,1% |
| 8 giocatori | 2000 | 13,3 | 5 | 9 | 13 | 18 | 24 | 8,1 | 2,2 | 16,7% | 0,3% |
| 2 giocatori, tutti senza difesa | 1000 | 25,7 | 7 | 17 | 26 | 33 | 44 | 23,0 | 5,3 | 7,3% | 0,0% |
| 3 giocatori, tutti senza difesa | 1000 | 20,8 | 6 | 14 | 21 | 27 | 37 | 17,2 | 3,7 | 9,3% | 0,0% |
| 4 giocatori, tutti senza difesa | 1000 | 17,8 | 3 | 12 | 18 | 23 | 30 | 13,7 | 3,0 | 12,0% | 0,2% |
| 5 giocatori, tutti senza difesa | 1000 | 15,0 | 4 | 10 | 15 | 20 | 26 | 10,9 | 2,4 | 15,2% | 0,3% |
| 6 giocatori, tutti senza difesa | 1000 | 15,4 | 5 | 11 | 15 | 20 | 25 | 10,8 | 2,3 | 17,9% | 0,2% |
| 7 giocatori, tutti senza difesa | 1000 | 15,4 | 5 | 11 | 15 | 20 | 26 | 10,4 | 2,3 | 16,6% | 0,1% |
| 8 giocatori, tutti senza difesa | 1000 | 15,7 | 6 | 11 | 16 | 20 | 26 | 10,3 | 2,2 | 17,7% | 0,0% |

## Quanto conta giocare bene

Un giocatore «diverso» contro gli altri, con il suo posto che ruota a ogni partita. Se non facesse differenza,
vincerebbe 1/n delle partite.

- **casuale**: muove gli indicatori a caso (ma colonizza e schiera quando può).
- **senza difesa**: il bot del gioco con la difesa spenta: quando colonizza sceglie le mosse pensando solo a sé,
  senza guardare quali pianeti lascia a portata del giocatore successivo.

|  | Partite | Atteso | Vittorie del giocatore diverso | Suoi PV medi | PV medi degli altri |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori: 1 bot contro 1 casuale | 1000 | 50,0% | 100,0% (±0,0) | 22,9 | 3,8 |
| 3 giocatori: 1 bot contro 2 casuali | 1000 | 33,3% | 99,4% (±0,5) | 18,3 | 3,1 |
| 4 giocatori: 1 bot contro 3 casuali | 1000 | 25,0% | 99,0% (±0,6) | 14,9 | 2,7 |
| 5 giocatori: 1 bot contro 4 casuali | 1000 | 20,0% | 95,4% (±1,3) | 12,4 | 2,5 |
| 6 giocatori: 1 bot contro 5 casuali | 1000 | 16,7% | 96,1% (±1,2) | 12,1 | 2,5 |
| 7 giocatori: 1 bot contro 6 casuali | 1000 | 14,3% | 94,9% (±1,4) | 12,2 | 2,5 |
| 8 giocatori: 1 bot contro 7 casuali | 1000 | 12,5% | 92,6% (±1,6) | 11,6 | 2,5 |
| 2 giocatori: 1 bot contro 1 senza difesa | 1000 | 50,0% | 66,0% (±2,9) | 22,0 | 19,4 |
| 3 giocatori: 1 bot contro 2 senza difesa | 1000 | 33,3% | 41,4% (±3,1) | 17,0 | 15,7 |
| 4 giocatori: 1 bot contro 3 senza difesa | 1000 | 25,0% | 31,1% (±2,9) | 13,8 | 13,1 |

## Ordine di turno

Quota di vittorie per posto. Senza vantaggi ogni posto vincerebbe 1/n delle partite. Lo spareggio premia chi gioca
più tardi. Varianti provate: il giocatore al posto k (contando da 0) parte con k carte Storia; il primo giocatore
muove un solo indicatore nel suo primo turno; chi comincia ruota a ogni round (SPEC §5.5: il posto è quello del
primo round, e allo spareggio conta l'ordine dell'ultimo).

|  | Partite | Atteso | 1º posto | 2º posto | 3º posto | 4º posto | 5º posto | 6º posto | 7º posto | 8º posto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 50,0% | 58,4% (±2,2) | 41,6% (±2,2) | — | — | — | — | — | — |
| 2 giocatori, tutti senza difesa | 1000 | 50,0% | 52,9% (±3,1) | 47,1% (±3,1) | — | — | — | — | — | — |
| 2 giocatori, il posto k parte con k carte | 2000 | 50,0% | 55,8% (±2,2) | 44,2% (±2,2) | — | — | — | — | — | — |
| 2 giocatori, primo turno con 1 mossa | 2000 | 50,0% | 43,3% (±2,2) | 56,8% (±2,2) | — | — | — | — | — | — |
| 2 giocatori, chi comincia ruota | 2000 | 50,0% | 52,8% (±2,2) | 47,2% (±2,2) | — | — | — | — | — | — |
| 2 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 50,0% | 51,8% (±3,1) | 48,2% (±3,1) | — | — | — | — | — | — |
| 2 giocatori, Mercato che si rinnova | 1000 | 50,0% | 73,4% (±2,7) | 26,6% (±2,7) | — | — | — | — | — | — |
| 2 giocatori, mazzo completo | 1000 | 50,0% | 58,0% (±3,1) | 42,0% (±3,1) | — | — | — | — | — | — |
| 3 giocatori | 2000 | 33,3% | 43,3% (±2,2) | 29,8% (±2,0) | 27,0% (±1,9) | — | — | — | — | — |
| 3 giocatori, tutti senza difesa | 1000 | 33,3% | 34,4% (±2,9) | 34,5% (±2,9) | 31,1% (±2,9) | — | — | — | — | — |
| 3 giocatori, il posto k parte con k carte | 2000 | 33,3% | 33,8% (±2,1) | 33,3% (±2,1) | 33,0% (±2,1) | — | — | — | — | — |
| 3 giocatori, primo turno con 1 mossa | 2000 | 33,3% | 29,3% (±2,0) | 38,4% (±2,1) | 32,3% (±2,0) | — | — | — | — | — |
| 3 giocatori, chi comincia ruota | 2000 | 33,3% | 37,7% (±2,1) | 33,5% (±2,1) | 28,8% (±2,0) | — | — | — | — | — |
| 3 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 33,3% | 33,9% (±2,9) | 38,4% (±3,0) | 27,7% (±2,8) | — | — | — | — | — |
| 3 giocatori, 7 round | 1000 | 33,3% | 39,8% (±3,0) | 34,1% (±2,9) | 26,1% (±2,7) | — | — | — | — | — |
| 3 giocatori, Mercato che si rinnova | 1000 | 33,3% | 54,1% (±3,1) | 26,6% (±2,7) | 19,3% (±2,4) | — | — | — | — | — |
| 3 giocatori, mazzo completo | 1000 | 33,3% | 42,4% (±3,1) | 33,0% (±2,9) | 24,6% (±2,7) | — | — | — | — | — |
| 4 giocatori | 2000 | 25,0% | 34,9% (±2,1) | 27,4% (±2,0) | 18,3% (±1,7) | 19,4% (±1,7) | — | — | — | — |
| 4 giocatori, tutti senza difesa | 1000 | 25,0% | 28,3% (±2,8) | 26,5% (±2,7) | 24,3% (±2,7) | 20,9% (±2,5) | — | — | — | — |
| 4 giocatori, il posto k parte con k carte | 2000 | 25,0% | 25,1% (±1,9) | 25,8% (±1,9) | 22,8% (±1,8) | 26,4% (±1,9) | — | — | — | — |
| 4 giocatori, primo turno con 1 mossa | 2000 | 25,0% | 19,9% (±1,7) | 32,7% (±2,1) | 24,6% (±1,9) | 22,8% (±1,8) | — | — | — | — |
| 4 giocatori, chi comincia ruota | 2000 | 25,0% | 26,8% (±1,9) | 26,3% (±1,9) | 27,2% (±1,9) | 19,8% (±1,7) | — | — | — | — |
| 4 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 25,0% | 24,7% (±2,7) | 30,9% (±2,9) | 25,1% (±2,7) | 19,3% (±2,4) | — | — | — | — |
| 4 giocatori, 6 round | 2000 | 25,0% | 33,8% (±2,1) | 25,1% (±1,9) | 21,7% (±1,8) | 19,4% (±1,7) | — | — | — | — |
| 4 giocatori, Mercato che si rinnova | 1000 | 25,0% | 45,7% (±3,1) | 23,0% (±2,6) | 17,1% (±2,3) | 14,2% (±2,2) | — | — | — | — |
| 4 giocatori, mazzo completo | 1000 | 25,0% | 36,0% (±3,0) | 23,7% (±2,6) | 23,2% (±2,6) | 17,1% (±2,3) | — | — | — | — |
| 5 giocatori | 2000 | 20,0% | 31,9% (±2,0) | 21,2% (±1,8) | 18,3% (±1,7) | 15,1% (±1,6) | 13,6% (±1,5) | — | — | — |
| 5 giocatori, tutti senza difesa | 1000 | 20,0% | 24,9% (±2,7) | 22,7% (±2,6) | 18,2% (±2,4) | 19,9% (±2,5) | 14,3% (±2,2) | — | — | — |
| 5 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 20,0% | 17,8% (±1,7) | 18,2% (±1,7) | 20,4% (±1,8) | 21,1% (±1,8) | 22,4% (±1,8) | — | — | — |
| 5 giocatori, chi comincia ruota | 2000 | 20,0% | 24,9% (±1,9) | 24,5% (±1,9) | 24,6% (±1,9) | 14,0% (±1,5) | 12,0% (±1,4) | — | — | — |
| 5 giocatori, mazzo completo | 1000 | 20,0% | 29,2% (±2,8) | 24,4% (±2,7) | 18,3% (±2,4) | 15,1% (±2,2) | 13,0% (±2,1) | — | — | — |
| 6 giocatori | 2000 | 16,7% | 24,8% (±1,9) | 18,9% (±1,7) | 17,0% (±1,6) | 13,8% (±1,5) | 12,7% (±1,5) | 12,9% (±1,5) | — | — |
| 6 giocatori, tutti senza difesa | 1000 | 16,7% | 19,8% (±2,5) | 20,3% (±2,5) | 16,2% (±2,3) | 16,3% (±2,3) | 13,4% (±2,1) | 14,0% (±2,2) | — | — |
| 6 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 16,7% | 13,3% (±1,5) | 15,1% (±1,6) | 16,7% (±1,6) | 19,9% (±1,7) | 17,3% (±1,7) | 17,8% (±1,7) | — | — |
| 6 giocatori, chi comincia ruota | 2000 | 16,7% | 21,8% (±1,8) | 22,7% (±1,8) | 22,4% (±1,8) | 12,3% (±1,4) | 11,3% (±1,4) | 9,6% (±1,3) | — | — |
| 6 giocatori, mazzo completo | 1000 | 16,7% | 26,3% (±2,7) | 21,2% (±2,5) | 15,0% (±2,2) | 14,0% (±2,2) | 14,1% (±2,2) | 9,4% (±1,8) | — | — |
| 7 giocatori | 2000 | 14,3% | 21,9% (±1,8) | 16,4% (±1,6) | 15,0% (±1,6) | 12,8% (±1,5) | 13,1% (±1,5) | 10,3% (±1,3) | 10,4% (±1,3) | — |
| 7 giocatori, tutti senza difesa | 1000 | 14,3% | 16,2% (±2,3) | 15,7% (±2,3) | 15,9% (±2,3) | 13,4% (±2,1) | 15,3% (±2,2) | 12,0% (±2,0) | 11,5% (±2,0) | — |
| 7 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 14,3% | 11,1% (±1,4) | 11,9% (±1,4) | 13,4% (±1,5) | 16,2% (±1,6) | 14,9% (±1,6) | 15,3% (±1,6) | 17,2% (±1,7) | — |
| 7 giocatori, chi comincia ruota | 2000 | 14,3% | 20,2% (±1,8) | 19,8% (±1,7) | 20,0% (±1,8) | 11,6% (±1,4) | 10,6% (±1,3) | 9,3% (±1,3) | 8,6% (±1,2) | — |
| 7 giocatori, mazzo completo | 1000 | 14,3% | 24,2% (±2,7) | 18,3% (±2,4) | 15,0% (±2,2) | 11,6% (±2,0) | 11,3% (±2,0) | 8,8% (±1,8) | 10,8% (±1,9) | — |
| 8 giocatori | 2000 | 12,5% | 20,3% (±1,8) | 15,0% (±1,6) | 14,1% (±1,5) | 10,7% (±1,4) | 10,4% (±1,3) | 10,0% (±1,3) | 9,5% (±1,3) | 10,0% (±1,3) |
| 8 giocatori, tutti senza difesa | 1000 | 12,5% | 15,2% (±2,2) | 13,7% (±2,1) | 14,7% (±2,2) | 12,9% (±2,1) | 10,3% (±1,9) | 11,6% (±2,0) | 10,0% (±1,9) | 11,6% (±2,0) |
| 8 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 12,5% | 9,3% (±1,3) | 8,5% (±1,2) | 12,2% (±1,4) | 14,0% (±1,5) | 13,1% (±1,5) | 12,2% (±1,4) | 15,2% (±1,6) | 15,6% (±1,6) |
| 8 giocatori, chi comincia ruota | 2000 | 12,5% | 19,6% (±1,7) | 17,3% (±1,7) | 20,5% (±1,8) | 10,3% (±1,3) | 9,1% (±1,3) | 7,7% (±1,2) | 8,3% (±1,2) | 7,2% (±1,1) |
| 8 giocatori, mazzo completo | 1000 | 12,5% | 20,5% (±2,5) | 15,7% (±2,3) | 14,1% (±2,2) | 11,7% (±2,0) | 9,1% (±1,8) | 10,5% (±1,9) | 8,9% (±1,8) | 9,5% (±1,8) |

## Da dove vengono i punti

PV medi per voce di punteggio, per tutti i giocatori e per i soli vincitori.

|  | Omini in gioco | Pianeti controllati | SUBITO coperte | Segreto di stato | FINE PARTITA |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori, tutti | 3,6 | 8,8 | 1,3 | 0,2 | 3,6 |
| 2 giocatori, vincitori | 4,0 | 10,3 | 1,1 | 0,2 | 4,2 |
| 3 giocatori, tutti | 2,7 | 6,7 | 1,6 | 0,1 | 2,1 |
| 3 giocatori, vincitori | 3,3 | 8,8 | 1,4 | 0,1 | 2,9 |
| 4 giocatori, tutti | 2,3 | 5,5 | 1,6 | 0,1 | 1,4 |
| 4 giocatori, vincitori | 2,9 | 8,1 | 1,5 | 0,1 | 2,2 |
| 5 giocatori, tutti | 1,8 | 4,5 | 1,6 | 0,1 | 0,9 |
| 5 giocatori, vincitori | 2,6 | 7,2 | 1,4 | 0,1 | 1,6 |
| 6 giocatori, tutti | 1,7 | 4,3 | 1,6 | 0,1 | 0,8 |
| 6 giocatori, vincitori | 2,6 | 7,2 | 1,4 | 0,1 | 1,7 |
| 7 giocatori, tutti | 1,7 | 4,2 | 1,5 | 0,1 | 0,8 |
| 7 giocatori, vincitori | 2,6 | 7,5 | 1,4 | 0,1 | 1,6 |
| 8 giocatori, tutti | 1,6 | 4,1 | 1,5 | 0,1 | 0,8 |
| 8 giocatori, vincitori | 2,6 | 7,6 | 1,3 | 0,1 | 1,7 |

## Ritmo della partita

«Turni a vuoto»: in Fase B non c'era nulla da colonizzare né dove schierare, e il giocatore ha solo pescato.
«Conquiste»: armate schierate che tolgono il controllo di un pianeta a qualcun altro. «Pianeti passati di mano»:
a fine partita controllati da chi non li ha fondati (anche per effetto delle carte). «Mercato che si rinnova»:
variante in cui a fine round si scarta la tessera rimasta più a lungo nel Mercato.

|  | Colonizzazioni a partita | Turni a vuoto | Armate schierate a partita | Conquiste a partita | Pianeti passati di mano |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 7,2 | 8,5% | 7,5 | 0,39 | 1,1% |
| 2 giocatori, tutti senza difesa | 10,1 | 4,5% | 5,3 | 0,40 | 1,0% |
| 2 giocatori, Mercato che si rinnova | 9,0 | 6,2% | 6,1 | 0,40 | 1,2% |
| 3 giocatori | 8,2 | 11,8% | 7,7 | 0,43 | 1,8% |
| 3 giocatori, tutti senza difesa | 11,1 | 7,7% | 5,6 | 0,44 | 1,4% |
| 3 giocatori, Mercato che si rinnova | 9,5 | 10,3% | 6,8 | 0,46 | 1,9% |
| 3 giocatori, 7 round | 9,3 | 10,0% | 9,7 | 0,52 | 1,7% |
| 4 giocatori | 9,0 | 15,7% | 7,9 | 0,44 | 2,3% |
| 4 giocatori, tutti senza difesa | 11,8 | 11,6% | 6,0 | 0,43 | 2,0% |
| 4 giocatori, Mercato che si rinnova | 9,9 | 14,9% | 7,2 | 0,47 | 2,5% |
| 4 giocatori, 6 round | 10,2 | 13,7% | 10,7 | 0,60 | 2,1% |
| 5 giocatori | 9,1 | 21,5% | 6,7 | 0,32 | 2,3% |
| 5 giocatori, tutti senza difesa | 11,8 | 16,4% | 5,1 | 0,27 | 2,1% |
| 6 giocatori | 10,4 | 23,1% | 8,2 | 0,40 | 2,6% |
| 6 giocatori, tutti senza difesa | 13,8 | 18,9% | 5,9 | 0,32 | 2,1% |
| 7 giocatori | 11,9 | 24,2% | 9,5 | 0,47 | 2,8% |
| 7 giocatori, tutti senza difesa | 15,6 | 20,1% | 7,0 | 0,38 | 2,2% |
| 8 giocatori | 13,2 | 25,6% | 10,9 | 0,49 | 3,0% |
| 8 giocatori, tutti senza difesa | 17,6 | 21,2% | 7,8 | 0,40 | 2,2% |

Colonizzazioni medie in ciascun round:

|  | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 1,92 | 1,30 | 0,94 | 0,70 | 0,62 | 0,59 | 0,58 | 0,58 |
| 3 giocatori | 2,71 | 1,56 | 1,20 | 0,94 | 0,91 | 0,91 | — | — |
| 4 giocatori | 3,38 | 1,88 | 1,40 | 1,20 | 1,19 | — | — | — |
| 5 giocatori | 3,89 | 2,18 | 1,66 | 1,42 | — | — | — | — |
| 6 giocatori | 4,37 | 2,48 | 1,84 | 1,75 | — | — | — | — |
| 7 giocatori | 4,85 | 2,88 | 2,15 | 2,05 | — | — | — | — |
| 8 giocatori | 5,25 | 3,15 | 2,45 | 2,31 | — | — | — | — |
| 3 giocatori, 7 round | 2,72 | 1,64 | 1,15 | 0,96 | 0,95 | 0,93 | 0,91 | — |
| 4 giocatori, 6 round | 3,37 | 1,89 | 1,38 | 1,17 | 1,16 | 1,20 | — | — |

## Varianti a confronto

«Scarto fra i posti»: differenza fra la quota di vittorie del posto più fortunato e quella del meno fortunato.

|  | Partite | PV del vincitore | PV medi a giocatore | Partite povere | Turni a vuoto | Scarto fra i posti |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 19,8 | 17,4 | 0,1% | 8,5% | 16,7 punti |
| 2 giocatori, tutti senza difesa | 1000 | 25,7 | 23,0 | 0,0% | 4,5% | 5,8 punti |
| 2 giocatori, il posto k parte con k carte | 2000 | 20,4 | 17,9 | 0,1% | 8,1% | 11,6 punti |
| 2 giocatori, primo turno con 1 mossa | 2000 | 19,5 | 17,0 | 0,2% | 10,4% | 13,5 punti |
| 2 giocatori, chi comincia ruota | 2000 | 23,5 | 20,9 | 0,1% | 6,5% | 5,6 punti |
| 2 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 26,3 | 23,5 | 0,0% | 4,6% | 3,6 punti |
| 2 giocatori, Mercato che si rinnova | 1000 | 23,4 | 20,6 | 0,0% | 6,2% | 46,8 punti |
| 2 giocatori, mazzo completo | 1000 | 20,0 | 17,6 | 0,1% | 8,6% | 16,0 punti |
| 3 giocatori | 2000 | 16,6 | 13,2 | 0,0% | 11,8% | 16,3 punti |
| 3 giocatori, tutti senza difesa | 1000 | 20,8 | 17,2 | 0,0% | 7,7% | 3,4 punti |
| 3 giocatori, il posto k parte con k carte | 2000 | 17,0 | 13,7 | 0,1% | 11,2% | 0,9 punti |
| 3 giocatori, primo turno con 1 mossa | 2000 | 16,1 | 12,8 | 0,3% | 13,1% | 9,0 punti |
| 3 giocatori, chi comincia ruota | 2000 | 16,6 | 13,2 | 0,1% | 11,7% | 8,9 punti |
| 3 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 20,6 | 17,0 | 0,0% | 7,8% | 10,7 punti |
| 3 giocatori, 7 round | 1000 | 18,4 | 14,9 | 0,1% | 10,0% | 13,7 punti |
| 3 giocatori, Mercato che si rinnova | 1000 | 18,6 | 14,8 | 0,0% | 10,3% | 34,8 punti |
| 3 giocatori, mazzo completo | 1000 | 16,5 | 13,2 | 0,1% | 11,6% | 17,8 punti |
| 4 giocatori | 2000 | 14,8 | 10,9 | 0,4% | 15,7% | 16,6 punti |
| 4 giocatori, tutti senza difesa | 1000 | 17,8 | 13,7 | 0,2% | 11,6% | 7,4 punti |
| 4 giocatori, il posto k parte con k carte | 2000 | 15,8 | 11,8 | 0,1% | 14,0% | 3,6 punti |
| 4 giocatori, primo turno con 1 mossa | 2000 | 14,3 | 10,5 | 0,4% | 17,1% | 12,8 punti |
| 4 giocatori, chi comincia ruota | 2000 | 14,8 | 10,9 | 0,1% | 15,7% | 7,4 punti |
| 4 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 18,2 | 14,1 | 0,1% | 11,2% | 11,6 punti |
| 4 giocatori, 6 round | 2000 | 16,5 | 12,3 | 0,1% | 13,7% | 14,4 punti |
| 4 giocatori, Mercato che si rinnova | 1000 | 16,0 | 11,7 | 0,1% | 14,9% | 31,5 punti |
| 4 giocatori, mazzo completo | 1000 | 14,7 | 10,8 | 0,3% | 15,7% | 18,9 punti |
| 5 giocatori | 2000 | 12,9 | 8,8 | 0,5% | 21,5% | 18,4 punti |
| 5 giocatori, tutti senza difesa | 1000 | 15,0 | 10,9 | 0,3% | 16,4% | 10,6 punti |
| 5 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 14,6 | 10,3 | 0,1% | 17,9% | 4,6 punti |
| 5 giocatori, chi comincia ruota | 2000 | 13,0 | 8,9 | 0,7% | 21,0% | 13,0 punti |
| 5 giocatori, mazzo completo | 1000 | 12,9 | 8,9 | 0,5% | 20,9% | 16,2 punti |
| 6 giocatori | 2000 | 12,9 | 8,4 | 0,4% | 23,1% | 12,0 punti |
| 6 giocatori, tutti senza difesa | 1000 | 15,4 | 10,8 | 0,2% | 18,9% | 6,9 punti |
| 6 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 14,8 | 10,0 | 0,1% | 19,0% | 6,6 punti |
| 6 giocatori, chi comincia ruota | 2000 | 12,8 | 8,4 | 0,5% | 23,4% | 13,1 punti |
| 6 giocatori, mazzo completo | 1000 | 13,0 | 8,4 | 0,2% | 23,2% | 16,9 punti |
| 7 giocatori | 2000 | 13,2 | 8,3 | 0,1% | 24,2% | 11,5 punti |
| 7 giocatori, tutti senza difesa | 1000 | 15,4 | 10,4 | 0,1% | 20,1% | 4,7 punti |
| 7 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 15,0 | 9,8 | 0,0% | 20,7% | 6,1 punti |
| 7 giocatori, chi comincia ruota | 2000 | 13,2 | 8,2 | 0,5% | 24,2% | 11,5 punti |
| 7 giocatori, mazzo completo | 1000 | 13,2 | 8,2 | 0,3% | 24,5% | 15,4 punti |
| 8 giocatori | 2000 | 13,3 | 8,1 | 0,3% | 25,6% | 10,8 punti |
| 8 giocatori, tutti senza difesa | 1000 | 15,7 | 10,3 | 0,0% | 21,2% | 5,2 punti |
| 8 giocatori, il posto k parte con k carte (al massimo 3) | 2000 | 15,0 | 9,6 | 0,1% | 21,7% | 7,1 punti |
| 8 giocatori, chi comincia ruota | 2000 | 13,3 | 8,0 | 0,3% | 25,4% | 13,3 punti |
| 8 giocatori, mazzo completo | 1000 | 13,4 | 8,1 | 0,4% | 25,9% | 11,6 punti |

## Compensazione in PV

Calcolata sulle stesse partite: il giocatore al posto k (contando da 0) aggiunge k PV, oppure 2k, al punteggio
finale. Con «+1 PV per posto» a 4 giocatori il secondo prende 1 PV, il terzo 2, il quarto 3.

|  | Bonus | 1º posto | 2º posto | 3º posto | 4º posto | 5º posto | 6º posto | 7º posto | 8º posto | Scarto fra i posti |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | nessuno | 58,4% (±2,2) | 41,6% (±2,2) | — | — | — | — | — | — | 16,7 punti |
| 2 giocatori | +1 PV per posto | 52,2% (±2,2) | 47,8% (±2,2) | — | — | — | — | — | — | 4,4 punti |
| 2 giocatori | +2 PV per posto | 45,3% (±2,2) | 54,8% (±2,2) | — | — | — | — | — | — | 9,5 punti |
| 3 giocatori | nessuno | 43,3% (±2,2) | 29,8% (±2,0) | 27,0% (±1,9) | — | — | — | — | — | 16,3 punti |
| 3 giocatori | +1 PV per posto | 33,3% (±2,1) | 30,3% (±2,0) | 36,4% (±2,1) | — | — | — | — | — | 6,0 punti |
| 3 giocatori | +2 PV per posto | 24,3% (±1,9) | 29,3% (±2,0) | 46,4% (±2,2) | — | — | — | — | — | 22,1 punti |
| 4 giocatori | nessuno | 34,9% (±2,1) | 27,4% (±2,0) | 18,3% (±1,7) | 19,4% (±1,7) | — | — | — | — | 16,6 punti |
| 4 giocatori | +1 PV per posto | 21,3% (±1,8) | 23,2% (±1,8) | 23,2% (±1,8) | 32,4% (±2,1) | — | — | — | — | 11,2 punti |
| 4 giocatori | +2 PV per posto | 10,7% (±1,4) | 17,9% (±1,7) | 25,4% (±1,9) | 46,1% (±2,2) | — | — | — | — | 35,4 punti |
| 5 giocatori | nessuno | 31,9% (±2,0) | 21,2% (±1,8) | 18,3% (±1,7) | 15,1% (±1,6) | 13,6% (±1,5) | — | — | — | 18,4 punti |
| 5 giocatori | +1 PV per posto | 16,2% (±1,6) | 15,9% (±1,6) | 18,4% (±1,7) | 20,9% (±1,8) | 28,5% (±2,0) | — | — | — | 12,6 punti |
| 5 giocatori | +2 PV per posto | 5,7% (±1,0) | 9,2% (±1,3) | 14,9% (±1,6) | 23,1% (±1,8) | 47,2% (±2,2) | — | — | — | 41,5 punti |
| 6 giocatori | nessuno | 24,8% (±1,9) | 18,9% (±1,7) | 17,0% (±1,6) | 13,8% (±1,5) | 12,7% (±1,5) | 12,9% (±1,5) | — | — | 12,0 punti |
| 6 giocatori | +1 PV per posto | 9,4% (±1,3) | 11,3% (±1,4) | 13,6% (±1,5) | 16,8% (±1,6) | 18,8% (±1,7) | 30,1% (±2,0) | — | — | 20,7 punti |
| 6 giocatori | +2 PV per posto | 2,2% (±0,6) | 4,5% (±0,9) | 7,8% (±1,2) | 13,8% (±1,5) | 22,7% (±1,8) | 49,1% (±2,2) | — | — | 46,9 punti |
| 7 giocatori | nessuno | 21,9% (±1,8) | 16,4% (±1,6) | 15,0% (±1,6) | 12,8% (±1,5) | 13,1% (±1,5) | 10,3% (±1,3) | 10,4% (±1,3) | — | 11,5 punti |
| 7 giocatori | +1 PV per posto | 5,5% (±1,0) | 8,0% (±1,2) | 10,0% (±1,3) | 11,9% (±1,4) | 17,7% (±1,7) | 18,1% (±1,7) | 28,7% (±2,0) | — | 23,1 punti |
| 7 giocatori | +2 PV per posto | 0,6% (±0,3) | 1,9% (±0,6) | 4,7% (±0,9) | 7,3% (±1,1) | 14,4% (±1,5) | 20,8% (±1,8) | 50,2% (±2,2) | — | 49,6 punti |
| 8 giocatori | nessuno | 20,3% (±1,8) | 15,0% (±1,6) | 14,1% (±1,5) | 10,7% (±1,4) | 10,4% (±1,3) | 10,0% (±1,3) | 9,5% (±1,3) | 10,0% (±1,3) | 10,8 punti |
| 8 giocatori | +1 PV per posto | 4,6% (±0,9) | 4,8% (±0,9) | 8,1% (±1,2) | 8,8% (±1,2) | 11,1% (±1,4) | 14,1% (±1,5) | 19,1% (±1,7) | 29,4% (±2,0) | 24,9 punti |
| 8 giocatori | +2 PV per posto | 0,4% (±0,3) | 0,4% (±0,3) | 1,7% (±0,6) | 4,0% (±0,9) | 7,2% (±1,1) | 12,3% (±1,4) | 24,6% (±1,9) | 49,4% (±2,2) | 49,0 punti |
| 2 giocatori, tutti senza difesa | nessuno | 52,9% (±3,1) | 47,1% (±3,1) | — | — | — | — | — | — | 5,8 punti |
| 2 giocatori, tutti senza difesa | +1 PV per posto | 46,7% (±3,1) | 53,3% (±3,1) | — | — | — | — | — | — | 6,6 punti |
| 2 giocatori, tutti senza difesa | +2 PV per posto | 40,8% (±3,0) | 59,2% (±3,0) | — | — | — | — | — | — | 18,4 punti |
| 3 giocatori, tutti senza difesa | nessuno | 34,4% (±2,9) | 34,5% (±2,9) | 31,1% (±2,9) | — | — | — | — | — | 3,4 punti |
| 3 giocatori, tutti senza difesa | +1 PV per posto | 26,7% (±2,7) | 33,9% (±2,9) | 39,4% (±3,0) | — | — | — | — | — | 12,7 punti |
| 3 giocatori, tutti senza difesa | +2 PV per posto | 18,8% (±2,4) | 33,2% (±2,9) | 48,0% (±3,1) | — | — | — | — | — | 29,2 punti |
| 4 giocatori, tutti senza difesa | nessuno | 28,3% (±2,8) | 26,5% (±2,7) | 24,3% (±2,7) | 20,9% (±2,5) | — | — | — | — | 7,4 punti |
| 4 giocatori, tutti senza difesa | +1 PV per posto | 17,9% (±2,4) | 22,6% (±2,6) | 27,3% (±2,8) | 32,2% (±2,9) | — | — | — | — | 14,3 punti |
| 4 giocatori, tutti senza difesa | +2 PV per posto | 9,8% (±1,8) | 18,6% (±2,4) | 27,5% (±2,8) | 44,1% (±3,1) | — | — | — | — | 34,3 punti |
| 5 giocatori, tutti senza difesa | nessuno | 24,9% (±2,7) | 22,7% (±2,6) | 18,2% (±2,4) | 19,9% (±2,5) | 14,3% (±2,2) | — | — | — | 10,6 punti |
| 5 giocatori, tutti senza difesa | +1 PV per posto | 11,4% (±2,0) | 14,2% (±2,2) | 18,5% (±2,4) | 24,7% (±2,7) | 31,2% (±2,9) | — | — | — | 19,8 punti |
| 5 giocatori, tutti senza difesa | +2 PV per posto | 2,6% (±1,0) | 7,9% (±1,7) | 15,6% (±2,2) | 26,2% (±2,7) | 47,7% (±3,1) | — | — | — | 45,1 punti |
| 6 giocatori, tutti senza difesa | nessuno | 19,8% (±2,5) | 20,3% (±2,5) | 16,2% (±2,3) | 16,3% (±2,3) | 13,4% (±2,1) | 14,0% (±2,2) | — | — | 6,9 punti |
| 6 giocatori, tutti senza difesa | +1 PV per posto | 6,7% (±1,5) | 11,2% (±2,0) | 12,4% (±2,0) | 17,7% (±2,4) | 21,2% (±2,5) | 30,8% (±2,9) | — | — | 24,1 punti |
| 6 giocatori, tutti senza difesa | +2 PV per posto | 1,1% (±0,6) | 3,8% (±1,2) | 6,4% (±1,5) | 14,5% (±2,2) | 23,8% (±2,6) | 50,4% (±3,1) | — | — | 49,3 punti |
| 7 giocatori, tutti senza difesa | nessuno | 16,2% (±2,3) | 15,7% (±2,3) | 15,9% (±2,3) | 13,4% (±2,1) | 15,3% (±2,2) | 12,0% (±2,0) | 11,5% (±2,0) | — | 4,7 punti |
| 7 giocatori, tutti senza difesa | +1 PV per posto | 4,4% (±1,3) | 6,7% (±1,5) | 11,0% (±1,9) | 11,4% (±2,0) | 18,8% (±2,4) | 19,1% (±2,4) | 28,6% (±2,8) | — | 24,2 punti |
| 7 giocatori, tutti senza difesa | +2 PV per posto | 0,4% (±0,4) | 1,7% (±0,8) | 3,8% (±1,2) | 6,9% (±1,6) | 15,6% (±2,2) | 22,7% (±2,6) | 48,9% (±3,1) | — | 48,5 punti |
| 8 giocatori, tutti senza difesa | nessuno | 15,2% (±2,2) | 13,7% (±2,1) | 14,7% (±2,2) | 12,9% (±2,1) | 10,3% (±1,9) | 11,6% (±2,0) | 10,0% (±1,9) | 11,6% (±2,0) | 5,2 punti |
| 8 giocatori, tutti senza difesa | +1 PV per posto | 3,5% (±1,1) | 3,4% (±1,1) | 7,0% (±1,6) | 9,0% (±1,8) | 10,4% (±1,9) | 14,9% (±2,2) | 21,3% (±2,5) | 30,5% (±2,9) | 27,1 punti |
| 8 giocatori, tutti senza difesa | +2 PV per posto | 0,0% (±0,0) | 0,5% (±0,4) | 1,3% (±0,7) | 3,3% (±1,1) | 6,5% (±1,5) | 14,7% (±2,2) | 24,7% (±2,7) | 49,0% (±3,1) | 49,0 punti |
| 2 giocatori, chi comincia ruota | nessuno | 52,8% (±2,2) | 47,2% (±2,2) | — | — | — | — | — | — | 5,6 punti |
| 2 giocatori, chi comincia ruota | +1 PV per posto | 45,7% (±2,2) | 54,3% (±2,2) | — | — | — | — | — | — | 8,6 punti |
| 2 giocatori, chi comincia ruota | +2 PV per posto | 40,3% (±2,1) | 59,8% (±2,1) | — | — | — | — | — | — | 19,5 punti |
| 3 giocatori, chi comincia ruota | nessuno | 37,7% (±2,1) | 33,5% (±2,1) | 28,8% (±2,0) | — | — | — | — | — | 8,9 punti |
| 3 giocatori, chi comincia ruota | +1 PV per posto | 27,5% (±2,0) | 33,7% (±2,1) | 38,9% (±2,1) | — | — | — | — | — | 11,4 punti |
| 3 giocatori, chi comincia ruota | +2 PV per posto | 18,1% (±1,7) | 32,1% (±2,0) | 49,8% (±2,2) | — | — | — | — | — | 31,6 punti |
| 4 giocatori, chi comincia ruota | nessuno | 26,8% (±1,9) | 26,3% (±1,9) | 27,2% (±1,9) | 19,8% (±1,7) | — | — | — | — | 7,4 punti |
| 4 giocatori, chi comincia ruota | +1 PV per posto | 16,0% (±1,6) | 22,8% (±1,8) | 30,1% (±2,0) | 31,1% (±2,0) | — | — | — | — | 15,1 punti |
| 4 giocatori, chi comincia ruota | +2 PV per posto | 7,1% (±1,1) | 16,9% (±1,6) | 31,1% (±2,0) | 44,8% (±2,2) | — | — | — | — | 37,6 punti |
| 5 giocatori, chi comincia ruota | nessuno | 24,9% (±1,9) | 24,5% (±1,9) | 24,6% (±1,9) | 14,0% (±1,5) | 12,0% (±1,4) | — | — | — | 13,0 punti |
| 5 giocatori, chi comincia ruota | +1 PV per posto | 9,8% (±1,3) | 17,4% (±1,7) | 25,4% (±1,9) | 20,3% (±1,8) | 27,2% (±1,9) | — | — | — | 17,3 punti |
| 5 giocatori, chi comincia ruota | +2 PV per posto | 3,3% (±0,8) | 9,0% (±1,3) | 20,9% (±1,8) | 22,7% (±1,8) | 44,1% (±2,2) | — | — | — | 40,8 punti |
| 6 giocatori, chi comincia ruota | nessuno | 21,8% (±1,8) | 22,7% (±1,8) | 22,4% (±1,8) | 12,3% (±1,4) | 11,3% (±1,4) | 9,6% (±1,3) | — | — | 13,1 punti |
| 6 giocatori, chi comincia ruota | +1 PV per posto | 7,9% (±1,2) | 12,6% (±1,5) | 18,4% (±1,7) | 14,2% (±1,5) | 19,1% (±1,7) | 27,8% (±2,0) | — | — | 19,9 punti |
| 6 giocatori, chi comincia ruota | +2 PV per posto | 1,4% (±0,5) | 3,9% (±0,8) | 10,5% (±1,3) | 11,3% (±1,4) | 23,4% (±1,9) | 49,5% (±2,2) | — | — | 48,1 punti |
| 7 giocatori, chi comincia ruota | nessuno | 20,2% (±1,8) | 19,8% (±1,7) | 20,0% (±1,8) | 11,6% (±1,4) | 10,6% (±1,3) | 9,3% (±1,3) | 8,6% (±1,2) | — | 11,5 punti |
| 7 giocatori, chi comincia ruota | +1 PV per posto | 6,0% (±1,0) | 9,1% (±1,3) | 13,7% (±1,5) | 12,0% (±1,4) | 14,6% (±1,5) | 16,3% (±1,6) | 28,2% (±2,0) | — | 22,2 punti |
| 7 giocatori, chi comincia ruota | +2 PV per posto | 0,6% (±0,3) | 2,1% (±0,6) | 6,3% (±1,1) | 7,4% (±1,2) | 13,2% (±1,5) | 20,4% (±1,8) | 50,0% (±2,2) | — | 49,4 punti |
| 8 giocatori, chi comincia ruota | nessuno | 19,6% (±1,7) | 17,3% (±1,7) | 20,5% (±1,8) | 10,3% (±1,3) | 9,1% (±1,3) | 7,7% (±1,2) | 8,3% (±1,2) | 7,2% (±1,1) | 13,3 punti |
| 8 giocatori, chi comincia ruota | +1 PV per posto | 3,5% (±0,8) | 6,3% (±1,1) | 12,0% (±1,4) | 7,9% (±1,2) | 10,3% (±1,3) | 13,0% (±1,5) | 18,8% (±1,7) | 28,3% (±2,0) | 24,8 punti |
| 8 giocatori, chi comincia ruota | +2 PV per posto | 0,1% (±0,1) | 0,8% (±0,4) | 2,8% (±0,7) | 3,2% (±0,8) | 6,2% (±1,1) | 12,2% (±1,4) | 22,6% (±1,8) | 52,3% (±2,2) | 52,3 punti |

## Pianeti

Somma delle 14000 partite base (da 2 a 8 giocatori). «Configurazioni valide»: quota delle 15.625 combinazioni
dei sei indicatori che soddisfano il pianeta (più è bassa, più è difficile). «Passi dal via»: spostamenti minimi
di indicatore dalla posizione iniziale. «Colonizzato»: quota delle partite in cui, una volta comparso nel Mercato,
qualcuno lo ha colonizzato. «Tenuto dal fondatore»: a fine partita lo controlla ancora chi lo ha colonizzato.

Per valore in PV:

| PV | Pianeti | Configurazioni valide | Passi dal via | Colonizzato | Tenuto dal fondatore |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 14 | 6,57% | 1,2 | 75,3% | 99,5% |
| 2 | 18 | 7,33% | 2,0 | 78,1% | 99,0% |
| 3 | 24 | 2,07% | 2,1 | 68,4% | 96,9% |
| 4 | 12 | 0,36% | 3,2 | 47,0% | 93,9% |
| 5 | 4 | 0,08% | 4,8 | 22,6% | 91,1% |

Pianeta per pianeta, dal meno colonizzato:

| Pianeta | PV | Requisiti | Configurazioni valide | Passi dal via | Nel Mercato | Colonizzato | Round medio | Tenuto dal fondatore |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Verusk | 5 | DIP=5 NAT=4 ECO=3 MIL=2 SCI=3 | 0,03% | 4 | 21% | 16,8% | 3,1 | 92% |
| Marazzurra | 5 | SCI=5 CUL=4 DIP≥4 ECO≤2 NAT=3 | 0,13% | 5 | 22% | 22,5% | 3,1 | 90% |
| Elmara | 5 | SCI=2 DIP=5 ECO≥4 MIL=2 NAT≥4 | 0,13% | 6 | 22% | 23,4% | 3,0 | 92% |
| Grovak | 5 | MIL=4 ECO=4 SCI=2 CUL=3 DIP=2 | 0,03% | 4 | 22% | 27,7% | 2,9 | 90% |
| Selentia | 4 | NAT=5 CUL=3 ECO=2 DIP=3 | 0,16% | 3 | 22% | 30,4% | 3,0 | 93% |
| Ovrida | 4 | MIL=1 SCI=3 CUL=4 NAT=2 | 0,16% | 4 | 22% | 31,2% | 2,8 | 95% |
| Miyppu | 4 | SCI≤2 MIL=2 NAT=3 CUL=2 | 0,32% | 3 | 21% | 42,3% | 2,7 | 93% |
| Kharon | 4 | MIL≥4 ECO≤2 SCI=3 DIP=2 | 0,64% | 3 | 22% | 46,3% | 2,8 | 95% |
| Pietrafonda | 4 | SCI=4 DIP=2 MIL=4 ECO=3 | 0,16% | 3 | 22% | 47,8% | 2,6 | 94% |
| Sabbiaurea | 4 | MIL=3 DIP=4 ECO=4 SCI=2 | 0,16% | 3 | 21% | 49,0% | 2,5 | 94% |
| Ferrolume | 4 | ECO=3 NAT=2 DIP=4 MIL=4 | 0,16% | 3 | 21% | 49,7% | 2,6 | 94% |
| Valcrisia | 4 | CUL=3 MIL=4 NAT=2 DIP≤2 | 0,32% | 3 | 21% | 50,0% | 2,7 | 95% |
| Dravonia | 4 | NAT≤2 CUL=4 SCI≥4 ECO=2 | 0,64% | 4 | 22% | 50,5% | 2,8 | 95% |
| Torrescura | 4 | CUL=4 NAT=2 ECO=4 SCI≥4 | 0,32% | 4 | 22% | 51,3% | 2,7 | 95% |
| Piryo | 4 | ECO≥4 DIP≥4 MIL=3 SCI=4 | 0,64% | 3 | 22% | 54,7% | 2,6 | 94% |
| Vesperia | 3 | SCI=2 ECO=2 MIL≥4 | 1,60% | 3 | 20% | 58,6% | 2,7 | 97% |
| Cascaricelsi | 3 | MIL≤2 NAT≥4 SCI=2 | 3,20% | 3 | 21% | 59,5% | 2,5 | 97% |
| Elyssendrae | 4 | CUL≥4 NAT≥4 DIP=3 ECO=3 | 0,64% | 2 | 21% | 60,3% | 2,1 | 91% |
| Neromare | 3 | DIP≤2 NAT=4 CUL≤2 | 3,20% | 3 | 21% | 61,1% | 2,5 | 97% |
| Ulvenia | 3 | MIL≤2 CUL≥4 ECO≤2 | 6,40% | 3 | 20% | 63,3% | 2,7 | 97% |
| Porporina | 3 | ECO≥4 MIL=2 NAT≥4 | 3,20% | 3 | 21% | 63,3% | 2,5 | 97% |
| Laria Est | 3 | SCI≥4 MIL=4 ECO≤2 | 3,20% | 3 | 21% | 63,9% | 2,6 | 97% |
| Ranvelda | 3 | SCI=2 DIP=3 NAT=4 | 0,80% | 2 | 20% | 66,3% | 2,3 | 96% |
| Galimera | 3 | DIP=3 CUL=2 SCI≥4 | 1,60% | 2 | 20% | 66,9% | 2,3 | 97% |
| Nubelia | 3 | CUL=2 SCI=4 DIP=3 | 0,80% | 2 | 21% | 67,6% | 2,2 | 97% |
| Isole Verende | 3 | ECO=3 DIP≥4 CUL=2 | 1,60% | 2 | 21% | 67,6% | 2,3 | 97% |
| Marnebia | 3 | CUL≤2 NAT=3 DIP=4 | 1,60% | 2 | 20% | 68,1% | 2,2 | 96% |
| Ilvaria | 3 | SCI≥4 MIL≥4 NAT≤2 | 6,40% | 3 | 21% | 69,0% | 2,5 | 98% |
| Dorvana | 3 | SCI=3 NAT=2 CUL=4 | 0,80% | 2 | 20% | 70,0% | 2,3 | 97% |
| Tàlarc | 3 | MIL=2 ECO=4 SCI=3 | 0,80% | 2 | 21% | 70,0% | 2,2 | 97% |
| Karthéa | 3 | NAT≤2 CUL=3 DIP=4 | 1,60% | 2 | 21% | 70,5% | 2,4 | 97% |
| Kessandra | 3 | DIP=3 CUL=3 NAT=4 | 0,80% | 1 | 21% | 70,7% | 2,1 | 96% |
| Calendria | 3 | CUL≤2 ECO=4 DIP=3 | 1,60% | 2 | 21% | 71,1% | 2,2 | 97% |
| Brunalba | 3 | CUL=3 NAT≤2 ECO=4 | 1,60% | 2 | 21% | 71,2% | 2,3 | 97% |
| Salazei | 3 | ECO≥4 CUL=3 DIP≤2 | 3,20% | 2 | 20% | 71,5% | 2,3 | 96% |
| Vetraria | 3 | ECO=3 SCI=4 DIP=3 | 0,80% | 1 | 21% | 72,1% | 2,1 | 96% |
| Nevasca | 1 | CUL=4 DIP≥4 | 8,00% | 2 | 21% | 72,3% | 2,5 | 99% |
| Pilsa Nord | 1 | NAT=4 MIL=3 | 4,00% | 1 | 20% | 73,6% | 2,4 | 100% |
| Quarzia | 1 | DIP=2 CUL≥4 | 8,00% | 2 | 21% | 73,6% | 2,6 | 100% |
| Kharvane | 3 | CUL≥4 NAT=2 DIP=3 | 1,60% | 2 | 21% | 73,6% | 2,3 | 98% |
| Zefiria | 2 | ECO=2 CUL=2 | 4,00% | 2 | 21% | 73,8% | 2,4 | 99% |
| Lunarsa | 1 | NAT=4 SCI=3 | 4,00% | 1 | 21% | 73,9% | 2,4 | 100% |
| Opalia | 1 | NAT=2 CUL≥4 | 8,00% | 2 | 21% | 74,2% | 2,5 | 100% |
| Ambrelia | 3 | ECO≥4 MIL=3 DIP=2 | 1,60% | 2 | 20% | 74,3% | 2,3 | 96% |
| Lordinia | 1 | ECO≤2 NAT=3 | 8,00% | 1 | 21% | 74,5% | 2,4 | 99% |
| Glaciera | 2 | NAT≥4 SCI≤2 | 16,00% | 2 | 21% | 74,8% | 2,3 | 99% |
| Foscara | 1 | SCI=3 MIL≤2 | 8,00% | 1 | 21% | 75,0% | 2,4 | 99% |
| Baitello | 1 | MIL=2 ECO=3 | 4,00% | 1 | 20% | 75,2% | 2,3 | 100% |
| Terrascia | 1 | SCI=3 CUL≤2 | 8,00% | 1 | 21% | 75,3% | 2,4 | 100% |
| Amsudia | 3 | MIL=3 CUL=4 NAT=3 | 0,80% | 1 | 21% | 75,5% | 2,1 | 96% |
| Efuurd | 2 | MIL≤2 SCI=2 | 8,00% | 2 | 20% | 75,7% | 2,3 | 99% |
| Kronoc | 1 | NAT≥4 DIP=3 | 8,00% | 1 | 21% | 75,7% | 2,4 | 99% |
| Ardesia | 1 | MIL≤2 NAT=3 | 8,00% | 1 | 21% | 75,8% | 2,3 | 99% |
| Sirtenna | 2 | ECO=2 MIL=4 | 4,00% | 2 | 21% | 76,0% | 2,4 | 99% |
| Orsalia | 2 | MIL=4 DIP=2 | 4,00% | 2 | 20% | 76,0% | 2,4 | 99% |
| Pondravica | 3 | MIL=3 SCI=3 NAT=3 | 0,80% | 0 | 21% | 76,0% | 2,0 | 97% |
| Pilsa Sud | 2 | DIP=4 ECO=2 | 4,00% | 2 | 21% | 76,1% | 2,4 | 99% |
| Grovania | 1 | ECO=4 CUL=3 | 4,00% | 1 | 21% | 77,8% | 2,4 | 100% |
| Jaknasash | 2 | SCI=4 MIL≥4 | 8,00% | 2 | 21% | 78,2% | 2,3 | 99% |
| Iridea | 1 | ECO=4 MIL=3 | 4,00% | 1 | 20% | 78,3% | 2,4 | 99% |
| Corvenna | 2 | NAT≤2 MIL=4 | 8,00% | 2 | 20% | 78,4% | 2,3 | 99% |
| Amsterra | 1 | MIL=3 ECO≥4 | 8,00% | 1 | 21% | 78,6% | 2,3 | 99% |
| Mirtovia | 2 | ECO=4 CUL=2 | 4,00% | 2 | 20% | 78,7% | 2,2 | 99% |
| Septurnia | 2 | NAT=2 DIP≥4 | 8,00% | 2 | 20% | 79,0% | 2,3 | 99% |
| Partenonia | 2 | MIL=4 CUL≥4 | 8,00% | 2 | 21% | 79,0% | 2,3 | 99% |
| Belvasta | 2 | ECO=4 SCI≤2 | 8,00% | 2 | 21% | 79,1% | 2,3 | 99% |
| Comorro | 2 | CUL=2 NAT≤2 | 8,00% | 2 | 21% | 79,2% | 2,3 | 99% |
| Saubipodia | 2 | CUL=4 SCI≤2 | 8,00% | 2 | 21% | 79,4% | 2,3 | 99% |
| Erbania | 2 | DIP=4 CUL=4 | 4,00% | 2 | 20% | 79,7% | 2,3 | 98% |
| Lazulia | 2 | CUL=4 SCI=4 | 4,00% | 2 | 21% | 79,9% | 2,3 | 99% |
| Kostazia | 2 | SCI≥4 DIP≤2 | 16,00% | 2 | 21% | 81,1% | 2,3 | 99% |
| Kepiri | 2 | DIP=2 ECO≥4 | 8,00% | 2 | 21% | 81,3% | 2,3 | 99% |

## Carte

Somma delle partite base. «Vittorie rispetto all'atteso»: 1,00 significa che chi ha la carta vince quanto la media;
1,30 che vince il 30% in più. «Scarto»: distanza dall'atteso in deviazioni standard; con ** quando supera 3, cioè
quando difficilmente è un caso. Attenzione: le carte le usano i bot, con le loro regole (SPEC §11.4), e una carta
forte in mano a un bot che la gioca male sembra debole. Le carte con «Rivelata» a 0% il bot non le gioca mai.

### Carte SUBITO

| Carta | Avuta | Rivelata | Vittorie di chi l'ha avuta | Scarto | Vittorie di chi l'ha rivelata | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Colpo di stato | 3733 | 70% | 1,61 | +20,4 ** | 1,79 | +22,7 ** |
| Rivolta coloniale | 3719 | 3% | 0,96 | −1,4 | 1,76 | +5,3 ** |
| Sbarco | 3746 | 72% | 1,51 | +17,4 ** | 1,70 | +20,2 ** |
| Propaganda | 3782 | 62% | 1,44 | +15,0 ** | 1,65 | +18,0 ** |
| Ambasciata galattica | 3734 | 52% | 1,39 | +13,1 ** | 1,65 | +16,4 ** |
| Prelazione | 3762 | 4% | 0,93 | −2,2 | 1,65 | +4,8 ** |
| Ribaltone | 3726 | 64% | 1,46 | +15,5 ** | 1,64 | +17,8 ** |
| Rimpasto | 3645 | 63% | 1,44 | +14,7 ** | 1,63 | +17,4 ** |
| Elezioni anticipate | 3711 | 59% | 1,43 | +14,4 ** | 1,61 | +16,3 ** |
| Accademia delle scienze | 3785 | 24% | 1,07 | +2,6 | 1,58 | +11,1 ** |
| Resistenza | 3806 | 8% | 0,91 | −3,1 ** | 1,55 | +5,7 ** |
| Veto | 3634 | 1% | 0,91 | −3,1 ** | 1,50 | +2,6 |
| Congiuntura favorevole | 3708 | 48% | 1,21 | +7,0 ** | 1,44 | +10,8 ** |
| Rivoluzione | 3712 | 52% | 1,28 | +9,6 ** | 1,44 | +11,2 ** |
| Mecenatismo | 3692 | 41% | 1,10 | +3,4 ** | 1,40 | +9,5 ** |
| Amnistia | 3801 | 2% | 0,96 | −1,5 | 1,39 | +1,9 |
| Caserme | 3702 | 12% | 0,95 | −1,8 | 1,37 | +5,5 ** |
| Investimenti | 3718 | 29% | 1,00 | +0,1 | 1,36 | +7,1 ** |
| Terraformazione | 3637 | 63% | 1,20 | +6,8 ** | 1,34 | +9,5 ** |
| Radicalizzazione | 3691 | 20% | 1,02 | +0,7 | 1,34 | +5,4 ** |
| Vertice galattico | 3817 | 32% | 1,10 | +3,5 ** | 1,27 | +5,4 ** |
| Doppio mandato | 3704 | 14% | 0,99 | −0,5 | 1,26 | +3,8 ** |
| Lobby | 3739 | 2% | 0,91 | −3,2 ** | 1,25 | +1,4 |
| Segreto di stato | 3732 | 73% | 1,21 | +7,0 ** | 1,25 | +7,4 ** |
| Polarizzazione | 3779 | 3% | 0,91 | −3,0 ** | 1,24 | +1,5 |
| Leva di massa | 3692 | 21% | 0,94 | −2,0 | 1,17 | +3,1 ** |
| Mobilitazione | 3755 | 14% | 0,97 | −1,0 | 1,14 | +2,0 |
| Borsa galattica | 3760 | 29% | 0,92 | −2,6 | 1,13 | +2,9 |
| Espropriazione | 3738 | 16% | 0,96 | −1,4 | 1,13 | +1,7 |
| Assedio | 3726 | 10% | 0,91 | −3,2 ** | 1,12 | +1,5 |
| Nuove rotte | 3807 | 71% | 1,09 | +3,0 ** | 1,09 | +2,6 |
| Corsa allo spazio | 3789 | 6% | 0,89 | −3,9 ** | 1,07 | +0,6 |
| Archivi imperiali | 3521 | 67% | 1,06 | +2,0 | 1,04 | +1,0 |
| Furto di segreti | 3779 | 72% | 1,01 | +0,3 | 1,03 | +0,9 |
| Mercato nero | 3675 | 70% | 1,00 | −0,1 | 0,99 | −0,3 |
| Missione esplorativa | 3662 | 44% | 0,96 | −1,4 | 0,96 | −1,0 |
| Crisi di governo | 3680 | 2% | 0,88 | −4,0 ** | 0,95 | −0,3 |
| Carestia | 3786 | 65% | 0,99 | −0,3 | 0,94 | −1,7 |
| Mozione di sfiducia | 3709 | 26% | 0,93 | −2,3 | 0,90 | −2,3 |
| Riforma | 3711 | 57% | 0,96 | −1,4 | 0,88 | −3,1 ** |
| Concessione esclusiva | 3643 | 16% | 0,90 | −3,3 ** | 0,88 | −1,8 |
| Ostruzionismo | 3768 | 20% | 0,94 | −2,2 | 0,87 | −2,8 |
| Censimento galattico | 3751 | 69% | 0,93 | −2,2 | 0,87 | −3,7 ** |
| Colonia penale | 3749 | 67% | 0,92 | −2,6 | 0,87 | −3,7 ** |
| Spionaggio | 3593 | 42% | 0,96 | −1,3 | 0,86 | −3,4 ** |
| Alleanza fragile | 3673 | 31% | 0,91 | −3,1 ** | 0,85 | −2,9 |
| Embargo | 3765 | 36% | 0,92 | −2,6 | 0,83 | −3,6 ** |
| Sabotaggio | 3656 | 40% | 0,90 | −3,4 ** | 0,82 | −4,0 ** |
| Trattato segreto | 3671 | 22% | 0,88 | −3,9 ** | 0,79 | −3,5 ** |
| Trasferimento di truppe | 3632 | 4% | 0,92 | −2,7 | 0,77 | −1,9 |
| Sussidi | 3733 | 16% | 0,95 | −1,7 | 0,77 | −3,0 |
| Esplorazione profonda | 3739 | 68% | 0,86 | −4,6 ** | 0,77 | −6,7 ** |
| Censura | 3696 | 32% | 0,91 | −2,9 | 0,76 | −4,8 ** |
| Tributo | 3767 | 52% | 1,06 | +2,1 | 0,71 | −6,9 ** |
| Blocco navale | 3597 | 44% | 0,81 | −6,4 ** | 0,66 | −8,1 ** |
| Ritirata forzata | 3777 | 29% | 0,95 | −1,8 | 0,54 | −8,6 ** |

### Carte FINE PARTITA

Contano solo le carte ancora in mano a fine partita.

| Carta | In mano a fine partita | PV medi | Fa punti | Vittorie di chi la tiene | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: |
| Equilibrio politico | 2962 | 2,13 | 71% | 1,46 | +14,5 ** |
| Colonia modello | 2513 | 1,42 | 47% | 1,43 | +11,9 ** |
| Rincorsa | 2528 | 1,27 | 74% | 0,59 | −9,8 ** |
| Conquista simbolica | 2633 | 1,23 | 41% | 1,08 | +2,4 |
| Concordia | 2704 | 1,21 | 61% | 1,11 | +3,1 ** |
| Arsenale | 2325 | 1,05 | 53% | 1,19 | +4,8 ** |
| Corona galattica | 2215 | 1,05 | 35% | 1,25 | +6,2 ** |
| Libero pensiero | 2556 | 1,04 | 52% | 1,15 | +4,2 ** |
| Età dell'oro | 2457 | 0,99 | 49% | 1,07 | +1,9 |
| Guarnigione | 2804 | 0,97 | 71% | 0,88 | −3,6 ** |
| Invasore | 2670 | 0,95 | 83% | 0,83 | −4,4 ** |
| Dominio assoluto | 2581 | 0,94 | 47% | 1,32 | +8,9 ** |
| Pace armata | 2464 | 0,92 | 46% | 1,14 | +3,8 ** |
| Progresso sostenibile | 2395 | 0,91 | 46% | 1,13 | +3,4 ** |
| Biblioteca galattica | 2771 | 0,91 | 69% | 0,94 | −1,7 |
| Rete commerciale | 2569 | 0,87 | 71% | 1,01 | +0,2 |
| Mani pulite | 1969 | 0,87 | 29% | 0,99 | −0,3 |
| Tesoro galattico | 2219 | 0,86 | 29% | 1,13 | +3,3 ** |
| Ceto medio | 2506 | 0,86 | 63% | 1,06 | +1,5 |
| Grande flotta | 2625 | 0,84 | 68% | 0,83 | −4,6 ** |
| Infiltrati | 2350 | 0,83 | 41% | 0,85 | −3,7 ** |
| Esercito permanente | 2603 | 0,81 | 60% | 0,80 | −5,7 ** |
| Moderazione | 2400 | 0,80 | 40% | 1,12 | +3,0 ** |
| Egemonia totale | 2127 | 0,74 | 19% | 1,08 | +2,1 |
| Collezionista | 2316 | 0,74 | 55% | 1,06 | +1,6 |
| Rinascimento | 2338 | 0,68 | 34% | 1,00 | −0,1 |
| Fortezza orbitale | 2284 | 0,67 | 54% | 0,79 | −5,2 ** |
| Impero commerciale | 2247 | 0,65 | 33% | 1,06 | +1,5 |
| Trionfo diplomatico | 2258 | 0,64 | 32% | 0,97 | −0,8 |
| Egemonia militare | 2133 | 0,62 | 31% | 1,02 | +0,5 |
| Signore della guerra | 2406 | 0,60 | 20% | 0,75 | −6,7 ** |
| Custodi della natura | 2240 | 0,60 | 30% | 0,98 | −0,5 |
| Culla della civiltà | 2217 | 0,60 | 30% | 0,99 | −0,2 |
| Espansione | 2051 | 0,30 | 15% | 0,85 | −3,7 ** |
| Primo contatto | 1978 | 0,26 | 13% | 0,84 | −3,7 ** |
| Impero minore | 1934 | 0,25 | 13% | 0,84 | −3,5 ** |

_81000 partite in 2559 secondi._
