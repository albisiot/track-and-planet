# Bilanciamento: risultati delle partite fra bot

Generato da `npm run bilanciamento -- --partite 2000` (seed fissi: rilanciando con lo stesso numero si ottengono gli
stessi numeri). Le percentuali hanno accanto, fra parentesi, il margine di errore al 95%. Le conclusioni sono in
[README.md](README.md).

Dove non è detto altro: tutti i posti sono il bot del gioco, mazzo ridotto, round secondo la regola (8 / 6 / 5).

## Punteggi

«Partite povere»: il vincitore chiude con 5 PV o meno.

|  | Partite | PV del vincitore | min | 10% | mediana | 90% | max | PV medi a giocatore | Distacco 1º-2º | Decise dallo spareggio | Partite povere |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 22,0 | 7 | 15 | 22 | 30 | 42 | 19,4 | 5,2 | 6,9% | 0,0% |
| 3 giocatori | 2000 | 18,1 | 5 | 12 | 18 | 24 | 33 | 14,5 | 3,7 | 8,8% | 0,1% |
| 4 giocatori | 2000 | 16,1 | 4 | 11 | 16 | 21 | 30 | 11,9 | 3,0 | 11,2% | 0,3% |
| 2 giocatori, tutti senza difesa | 1000 | 26,5 | 6 | 19 | 27 | 34 | 41 | 23,9 | 5,3 | 5,8% | 0,0% |
| 3 giocatori, tutti senza difesa | 1000 | 21,8 | 7 | 16 | 22 | 28 | 34 | 18,0 | 3,9 | 9,5% | 0,0% |
| 4 giocatori, tutti senza difesa | 1000 | 18,7 | 6 | 13 | 19 | 24 | 30 | 14,5 | 2,9 | 12,8% | 0,0% |

## Quanto conta giocare bene

Un giocatore «diverso» contro gli altri, con il suo posto che ruota a ogni partita. Se non facesse differenza,
vincerebbe 1/n delle partite.

- **casuale**: muove gli indicatori a caso (ma colonizza e schiera quando può).
- **senza difesa**: il bot del gioco con la difesa spenta: quando colonizza sceglie le mosse pensando solo a sé,
  senza guardare quali pianeti lascia a portata del giocatore successivo.

|  | Partite | Atteso | Vittorie del giocatore diverso | Suoi PV medi | PV medi degli altri |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori: 1 bot contro 1 casuale | 1000 | 50,0% | 100,0% (±0,0) | 24,3 | 3,7 |
| 3 giocatori: 1 bot contro 2 casuali | 1000 | 33,3% | 99,9% (±0,2) | 18,9 | 3,0 |
| 4 giocatori: 1 bot contro 3 casuali | 1000 | 25,0% | 98,9% (±0,6) | 16,5 | 2,7 |
| 2 giocatori: 1 bot contro 1 senza difesa | 1000 | 50,0% | 66,7% (±2,9) | 23,2 | 20,5 |
| 3 giocatori: 1 bot contro 2 senza difesa | 1000 | 33,3% | 40,5% (±3,0) | 17,7 | 16,5 |
| 4 giocatori: 1 bot contro 3 senza difesa | 1000 | 25,0% | 27,8% (±2,8) | 14,4 | 13,9 |

## Ordine di turno

Quota di vittorie per posto. Senza vantaggi ogni posto vincerebbe 1/n delle partite. Lo spareggio premia chi gioca
più tardi. Varianti provate: il giocatore al posto k (contando da 0) parte con k carte Storia; il primo giocatore
muove un solo indicatore nel suo primo turno; chi comincia ruota a ogni round (SPEC §5.5: il posto è quello del
primo round, e allo spareggio conta l'ordine dell'ultimo).

|  | Partite | Atteso | 1º posto | 2º posto | 3º posto | 4º posto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 50,0% | 57,4% (±2,2) | 42,6% (±2,2) | — | — |
| 2 giocatori, tutti senza difesa | 1000 | 50,0% | 53,9% (±3,1) | 46,1% (±3,1) | — | — |
| 2 giocatori, il posto k parte con k carte | 2000 | 50,0% | 54,7% (±2,2) | 45,3% (±2,2) | — | — |
| 2 giocatori, primo turno con 1 mossa | 2000 | 50,0% | 46,6% (±2,2) | 53,4% (±2,2) | — | — |
| 2 giocatori, chi comincia ruota | 2000 | 50,0% | 51,2% (±2,2) | 48,8% (±2,2) | — | — |
| 2 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 50,0% | 50,8% (±3,1) | 49,2% (±3,1) | — | — |
| 2 giocatori, Mercato che si rinnova | 1000 | 50,0% | 69,3% (±2,9) | 30,7% (±2,9) | — | — |
| 2 giocatori, mazzo completo | 1000 | 50,0% | 59,2% (±3,0) | 40,8% (±3,0) | — | — |
| 3 giocatori | 2000 | 33,3% | 42,2% (±2,2) | 31,1% (±2,0) | 26,7% (±1,9) | — |
| 3 giocatori, tutti senza difesa | 1000 | 33,3% | 36,8% (±3,0) | 34,3% (±2,9) | 28,9% (±2,8) | — |
| 3 giocatori, il posto k parte con k carte | 2000 | 33,3% | 34,6% (±2,1) | 31,7% (±2,0) | 33,7% (±2,1) | — |
| 3 giocatori, primo turno con 1 mossa | 2000 | 33,3% | 31,4% (±2,0) | 38,2% (±2,1) | 30,4% (±2,0) | — |
| 3 giocatori, chi comincia ruota | 2000 | 33,3% | 37,7% (±2,1) | 34,1% (±2,1) | 28,2% (±2,0) | — |
| 3 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 33,3% | 32,3% (±2,9) | 37,3% (±3,0) | 30,4% (±2,9) | — |
| 3 giocatori, 7 round | 1000 | 33,3% | 40,7% (±3,0) | 31,3% (±2,9) | 28,0% (±2,8) | — |
| 3 giocatori, Mercato che si rinnova | 1000 | 33,3% | 54,2% (±3,1) | 25,9% (±2,7) | 19,9% (±2,5) | — |
| 3 giocatori, mazzo completo | 1000 | 33,3% | 45,2% (±3,1) | 30,0% (±2,8) | 24,8% (±2,7) | — |
| 4 giocatori | 2000 | 25,0% | 34,4% (±2,1) | 24,8% (±1,9) | 20,8% (±1,8) | 19,9% (±1,7) |
| 4 giocatori, tutti senza difesa | 1000 | 25,0% | 29,2% (±2,8) | 24,8% (±2,7) | 24,9% (±2,7) | 21,1% (±2,5) |
| 4 giocatori, il posto k parte con k carte | 2000 | 25,0% | 21,3% (±1,8) | 22,7% (±1,8) | 26,7% (±1,9) | 29,3% (±2,0) |
| 4 giocatori, primo turno con 1 mossa | 2000 | 25,0% | 22,5% (±1,8) | 31,9% (±2,0) | 24,0% (±1,9) | 21,6% (±1,8) |
| 4 giocatori, chi comincia ruota | 2000 | 25,0% | 28,2% (±2,0) | 27,8% (±2,0) | 25,9% (±1,9) | 18,0% (±1,7) |
| 4 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 25,0% | 23,7% (±2,6) | 31,2% (±2,9) | 24,2% (±2,7) | 20,9% (±2,5) |
| 4 giocatori, 6 round | 2000 | 25,0% | 32,4% (±2,1) | 26,0% (±1,9) | 21,8% (±1,8) | 19,8% (±1,7) |
| 4 giocatori, Mercato che si rinnova | 1000 | 25,0% | 46,0% (±3,1) | 21,2% (±2,5) | 17,5% (±2,4) | 15,3% (±2,2) |
| 4 giocatori, mazzo completo | 1000 | 25,0% | 35,0% (±3,0) | 23,3% (±2,6) | 22,8% (±2,6) | 18,9% (±2,4) |

## Da dove vengono i punti

PV medi per voce di punteggio, per tutti i giocatori e per i soli vincitori.

|  | Omini in gioco | Pianeti controllati | SUBITO coperte | Segreto di stato | FINE PARTITA |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori, tutti | 4,1 | 9,8 | 1,1 | 0,3 | 4,1 |
| 2 giocatori, vincitori | 4,5 | 11,4 | 1,0 | 0,3 | 4,7 |
| 3 giocatori, tutti | 3,1 | 7,3 | 1,6 | 0,2 | 2,3 |
| 3 giocatori, vincitori | 3,7 | 9,5 | 1,4 | 0,3 | 3,3 |
| 4 giocatori, tutti | 2,5 | 6,1 | 1,6 | 0,2 | 1,5 |
| 4 giocatori, vincitori | 3,2 | 8,6 | 1,5 | 0,2 | 2,6 |

## Ritmo della partita

«Turni a vuoto»: in Fase B non c'era nulla da colonizzare né dove schierare, e il giocatore ha solo pescato.
«Conquiste»: armate schierate che tolgono il controllo di un pianeta a qualcun altro. «Pianeti passati di mano»:
a fine partita controllati da chi non li ha fondati (anche per effetto delle carte). «Mercato che si rinnova»:
variante in cui a fine round si scarta la tessera rimasta più a lungo nel Mercato.

|  | Colonizzazioni a partita | Turni a vuoto | Armate schierate a partita | Conquiste a partita | Pianeti passati di mano |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 8,2 | 8,7% | 6,9 | 0,40 | 0,8% |
| 2 giocatori, tutti senza difesa | 10,4 | 4,9% | 5,2 | 0,35 | 0,7% |
| 2 giocatori, Mercato che si rinnova | 9,6 | 6,6% | 5,8 | 0,44 | 1,0% |
| 3 giocatori | 9,2 | 12,8% | 6,9 | 0,52 | 1,4% |
| 3 giocatori, tutti senza difesa | 11,7 | 8,2% | 5,2 | 0,45 | 1,2% |
| 3 giocatori, Mercato che si rinnova | 10,6 | 10,7% | 5,9 | 0,46 | 1,6% |
| 3 giocatori, 7 round | 10,3 | 11,2% | 8,8 | 0,54 | 1,5% |
| 4 giocatori | 10,2 | 16,6% | 6,9 | 0,41 | 1,6% |
| 4 giocatori, tutti senza difesa | 12,6 | 12,8% | 5,3 | 0,42 | 1,4% |
| 4 giocatori, Mercato che si rinnova | 11,2 | 15,1% | 6,3 | 0,44 | 1,8% |
| 4 giocatori, 6 round | 11,8 | 14,7% | 9,2 | 0,67 | 2,0% |

Colonizzazioni medie in ciascun round:

|  | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 1,92 | 1,29 | 1,01 | 0,87 | 0,80 | 0,81 | 0,78 | 0,71 |
| 3 giocatori | 2,68 | 1,62 | 1,36 | 1,18 | 1,18 | 1,17 | — | — |
| 4 giocatori | 3,36 | 1,98 | 1,62 | 1,58 | 1,65 | — | — | — |
| 3 giocatori, 7 round | 2,70 | 1,68 | 1,27 | 1,17 | 1,18 | 1,17 | 1,18 | — |
| 4 giocatori, 6 round | 3,35 | 1,95 | 1,71 | 1,58 | 1,58 | 1,62 | — | — |

## Varianti a confronto

«Scarto fra i posti»: differenza fra la quota di vittorie del posto più fortunato e quella del meno fortunato.

|  | Partite | PV del vincitore | PV medi a giocatore | Partite povere | Turni a vuoto | Scarto fra i posti |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 22,0 | 19,4 | 0,0% | 8,7% | 14,7 punti |
| 2 giocatori, tutti senza difesa | 1000 | 26,5 | 23,9 | 0,0% | 4,9% | 7,8 punti |
| 2 giocatori, il posto k parte con k carte | 2000 | 22,4 | 19,9 | 0,1% | 8,0% | 9,4 punti |
| 2 giocatori, primo turno con 1 mossa | 2000 | 21,8 | 19,3 | 0,0% | 8,7% | 6,8 punti |
| 2 giocatori, chi comincia ruota | 2000 | 24,7 | 22,0 | 0,0% | 6,4% | 2,5 punti |
| 2 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 26,8 | 24,1 | 0,0% | 4,7% | 1,6 punti |
| 2 giocatori, Mercato che si rinnova | 1000 | 25,0 | 22,0 | 0,0% | 6,6% | 38,6 punti |
| 2 giocatori, mazzo completo | 1000 | 22,0 | 19,6 | 0,1% | 8,3% | 18,4 punti |
| 3 giocatori | 2000 | 18,1 | 14,5 | 0,1% | 12,8% | 15,5 punti |
| 3 giocatori, tutti senza difesa | 1000 | 21,8 | 18,0 | 0,0% | 8,2% | 7,9 punti |
| 3 giocatori, il posto k parte con k carte | 2000 | 19,4 | 15,8 | 0,1% | 11,2% | 2,9 punti |
| 3 giocatori, primo turno con 1 mossa | 2000 | 18,0 | 14,4 | 0,0% | 12,6% | 7,8 punti |
| 3 giocatori, chi comincia ruota | 2000 | 18,3 | 14,6 | 0,1% | 12,4% | 9,5 punti |
| 3 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 21,5 | 17,7 | 0,0% | 8,5% | 6,9 punti |
| 3 giocatori, 7 round | 1000 | 20,2 | 16,4 | 0,0% | 11,2% | 12,7 punti |
| 3 giocatori, Mercato che si rinnova | 1000 | 20,2 | 16,3 | 0,0% | 10,7% | 34,3 punti |
| 3 giocatori, mazzo completo | 1000 | 18,2 | 14,6 | 0,1% | 12,3% | 20,4 punti |
| 4 giocatori | 2000 | 16,1 | 11,9 | 0,3% | 16,6% | 14,5 punti |
| 4 giocatori, tutti senza difesa | 1000 | 18,7 | 14,5 | 0,0% | 12,8% | 8,1 punti |
| 4 giocatori, il posto k parte con k carte | 2000 | 18,0 | 13,7 | 0,0% | 14,2% | 7,9 punti |
| 4 giocatori, primo turno con 1 mossa | 2000 | 16,0 | 11,9 | 0,1% | 16,8% | 10,3 punti |
| 4 giocatori, chi comincia ruota | 2000 | 16,2 | 11,9 | 0,0% | 16,4% | 10,2 punti |
| 4 giocatori, tutti senza difesa, chi comincia ruota | 1000 | 18,9 | 14,7 | 0,0% | 11,9% | 10,3 punti |
| 4 giocatori, 6 round | 2000 | 18,5 | 13,9 | 0,1% | 14,7% | 12,6 punti |
| 4 giocatori, Mercato che si rinnova | 1000 | 17,4 | 12,8 | 0,0% | 15,1% | 30,7 punti |
| 4 giocatori, mazzo completo | 1000 | 16,0 | 11,8 | 0,1% | 17,1% | 16,1 punti |

## Compensazione in PV

Calcolata sulle stesse partite: il giocatore al posto k (contando da 0) aggiunge k PV, oppure 2k, al punteggio
finale. Con «+1 PV per posto» a 4 giocatori il secondo prende 1 PV, il terzo 2, il quarto 3.

|  | Bonus | 1º posto | 2º posto | 3º posto | 4º posto | Scarto fra i posti |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | nessuno | 57,4% (±2,2) | 42,6% (±2,2) | — | — | 14,7 punti |
| 2 giocatori | +1 PV per posto | 52,0% (±2,2) | 48,0% (±2,2) | — | — | 4,0 punti |
| 2 giocatori | +2 PV per posto | 46,3% (±2,2) | 53,7% (±2,2) | — | — | 7,4 punti |
| 3 giocatori | nessuno | 42,2% (±2,2) | 31,1% (±2,0) | 26,7% (±1,9) | — | 15,5 punti |
| 3 giocatori | +1 PV per posto | 32,9% (±2,1) | 31,9% (±2,0) | 35,3% (±2,1) | — | 3,3 punti |
| 3 giocatori | +2 PV per posto | 23,8% (±1,9) | 30,6% (±2,0) | 45,5% (±2,2) | — | 21,7 punti |
| 4 giocatori | nessuno | 34,4% (±2,1) | 24,8% (±1,9) | 20,8% (±1,8) | 19,9% (±1,7) | 14,5 punti |
| 4 giocatori | +1 PV per posto | 21,6% (±1,8) | 21,9% (±1,8) | 24,3% (±1,9) | 32,2% (±2,0) | 10,6 punti |
| 4 giocatori | +2 PV per posto | 12,8% (±1,5) | 17,0% (±1,6) | 26,7% (±1,9) | 43,5% (±2,2) | 30,6 punti |
| 2 giocatori, tutti senza difesa | nessuno | 53,9% (±3,1) | 46,1% (±3,1) | — | — | 7,8 punti |
| 2 giocatori, tutti senza difesa | +1 PV per posto | 47,6% (±3,1) | 52,4% (±3,1) | — | — | 4,8 punti |
| 2 giocatori, tutti senza difesa | +2 PV per posto | 42,9% (±3,1) | 57,1% (±3,1) | — | — | 14,2 punti |
| 3 giocatori, tutti senza difesa | nessuno | 36,8% (±3,0) | 34,3% (±2,9) | 28,9% (±2,8) | — | 7,9 punti |
| 3 giocatori, tutti senza difesa | +1 PV per posto | 27,6% (±2,8) | 34,4% (±2,9) | 38,0% (±3,0) | — | 10,4 punti |
| 3 giocatori, tutti senza difesa | +2 PV per posto | 21,2% (±2,5) | 32,6% (±2,9) | 46,2% (±3,1) | — | 25,0 punti |
| 4 giocatori, tutti senza difesa | nessuno | 29,2% (±2,8) | 24,8% (±2,7) | 24,9% (±2,7) | 21,1% (±2,5) | 8,1 punti |
| 4 giocatori, tutti senza difesa | +1 PV per posto | 18,4% (±2,4) | 20,0% (±2,5) | 28,2% (±2,8) | 33,4% (±2,9) | 15,0 punti |
| 4 giocatori, tutti senza difesa | +2 PV per posto | 10,3% (±1,9) | 16,0% (±2,3) | 30,1% (±2,8) | 43,6% (±3,1) | 33,3 punti |
| 2 giocatori, chi comincia ruota | nessuno | 51,2% (±2,2) | 48,8% (±2,2) | — | — | 2,5 punti |
| 2 giocatori, chi comincia ruota | +1 PV per posto | 45,8% (±2,2) | 54,2% (±2,2) | — | — | 8,4 punti |
| 2 giocatori, chi comincia ruota | +2 PV per posto | 40,8% (±2,2) | 59,2% (±2,2) | — | — | 18,4 punti |
| 3 giocatori, chi comincia ruota | nessuno | 37,7% (±2,1) | 34,1% (±2,1) | 28,2% (±2,0) | — | 9,5 punti |
| 3 giocatori, chi comincia ruota | +1 PV per posto | 28,9% (±2,0) | 35,1% (±2,1) | 35,9% (±2,1) | — | 7,0 punti |
| 3 giocatori, chi comincia ruota | +2 PV per posto | 21,1% (±1,8) | 34,1% (±2,1) | 44,9% (±2,2) | — | 23,8 punti |
| 4 giocatori, chi comincia ruota | nessuno | 28,2% (±2,0) | 27,8% (±2,0) | 25,9% (±1,9) | 18,0% (±1,7) | 10,2 punti |
| 4 giocatori, chi comincia ruota | +1 PV per posto | 18,2% (±1,7) | 23,8% (±1,9) | 29,0% (±2,0) | 29,0% (±2,0) | 10,8 punti |
| 4 giocatori, chi comincia ruota | +2 PV per posto | 10,4% (±1,3) | 18,6% (±1,7) | 30,6% (±2,0) | 40,3% (±2,1) | 29,9 punti |

## Pianeti

Somma delle 6000 partite base (2, 3 e 4 giocatori). «Configurazioni valide»: quota delle 15.625 combinazioni
dei sei indicatori che soddisfano il pianeta (più è bassa, più è difficile). «Passi dal via»: spostamenti minimi
di indicatore dalla posizione iniziale. «Colonizzato»: quota delle partite in cui, una volta comparso nel Mercato,
qualcuno lo ha colonizzato. «Tenuto dal fondatore»: a fine partita lo controlla ancora chi lo ha colonizzato.

Per valore in PV:

| PV | Pianeti | Configurazioni valide | Passi dal via | Colonizzato | Tenuto dal fondatore |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 7 | 6,29% | 1,0 | 73,1% | 99,5% |
| 2 | 9 | 8,44% | 2,0 | 74,4% | 99,3% |
| 3 | 12 | 1,87% | 2,0 | 64,7% | 98,1% |
| 4 | 6 | 0,43% | 3,0 | 40,7% | 97,2% |
| 5 | 2 | 0,03% | 4,0 | 19,4% | 98,1% |

Pianeta per pianeta, dal meno colonizzato:

| Pianeta | PV | Requisiti | Configurazioni valide | Passi dal via | Nel Mercato | Colonizzato | Round medio | Tenuto dal fondatore |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Verusk | 5 | DIP=5 NAT=4 ECO=3 MIL=2 SCI=3 | 0,03% | 4 | 42% | 14,0% | 4,0 | 99% |
| Grovak | 5 | MIL=4 ECO=4 SCI=2 CUL=3 DIP=2 | 0,03% | 4 | 42% | 24,9% | 3,7 | 98% |
| Selentia | 4 | NAT=5 CUL=3 ECO=2 DIP=3 | 0,16% | 3 | 42% | 24,9% | 4,0 | 97% |
| Ovrida | 4 | MIL=1 SCI=3 CUL=4 NAT=2 | 0,16% | 4 | 41% | 28,7% | 3,7 | 97% |
| Kharon | 4 | MIL≥4 ECO≤2 SCI=3 DIP=2 | 0,64% | 3 | 42% | 41,5% | 3,7 | 98% |
| Miyppu | 4 | SCI≤2 MIL=2 NAT=3 CUL=2 | 0,32% | 3 | 42% | 42,5% | 3,5 | 97% |
| Piryo | 4 | ECO≥4 DIP≥4 MIL=3 SCI=4 | 0,64% | 3 | 42% | 45,4% | 3,4 | 97% |
| Vesperia | 3 | SCI=2 ECO=2 MIL≥4 | 1,60% | 3 | 40% | 55,4% | 3,6 | 99% |
| Neromare | 3 | DIP≤2 NAT=4 CUL≤2 | 3,20% | 3 | 41% | 56,4% | 3,5 | 98% |
| Laria Est | 3 | SCI≥4 MIL=4 ECO≤2 | 3,20% | 3 | 41% | 58,4% | 3,5 | 98% |
| Isole Verende | 3 | ECO=3 DIP≥4 CUL=2 | 1,60% | 2 | 41% | 60,8% | 3,0 | 97% |
| Elyssendrae | 4 | CUL≥4 NAT≥4 DIP=3 ECO=3 | 0,64% | 2 | 42% | 61,0% | 2,5 | 97% |
| Cascaricelsi | 3 | MIL≤2 NAT≥4 SCI=2 | 3,20% | 3 | 41% | 62,6% | 3,4 | 98% |
| Karthéa | 3 | NAT≤2 CUL=3 DIP=4 | 1,60% | 2 | 41% | 63,3% | 2,9 | 98% |
| Salazei | 3 | ECO≥4 CUL=3 DIP≤2 | 3,20% | 2 | 42% | 65,5% | 2,9 | 98% |
| Kharvane | 3 | CUL≥4 NAT=2 DIP=3 | 1,60% | 2 | 40% | 67,7% | 2,9 | 99% |
| Tàlarc | 3 | MIL=2 ECO=4 SCI=3 | 0,80% | 2 | 42% | 68,4% | 2,8 | 98% |
| Lordinia | 1 | ECO≤2 NAT=3 | 8,00% | 1 | 41% | 69,9% | 3,2 | 100% |
| Vetraria | 3 | ECO=3 SCI=4 DIP=3 | 0,80% | 1 | 41% | 70,2% | 2,7 | 98% |
| Baitello | 1 | MIL=2 ECO=3 | 4,00% | 1 | 41% | 70,7% | 3,2 | 99% |
| Amsudia | 3 | MIL=3 CUL=4 NAT=3 | 0,80% | 1 | 41% | 71,0% | 2,6 | 98% |
| Comorro | 2 | CUL=2 NAT≤2 | 8,00% | 2 | 41% | 71,6% | 3,1 | 99% |
| Pilsa Sud | 2 | DIP=4 ECO=2 | 4,00% | 2 | 40% | 72,1% | 3,0 | 99% |
| Pilsa Nord | 1 | NAT=4 MIL=3 | 4,00% | 1 | 41% | 72,7% | 3,2 | 100% |
| Septurnia | 2 | NAT=2 DIP≥4 | 8,00% | 2 | 41% | 73,0% | 3,0 | 99% |
| Kronoc | 1 | NAT≥4 DIP=3 | 8,00% | 1 | 40% | 73,5% | 3,2 | 100% |
| Terrascia | 1 | SCI=3 CUL≤2 | 8,00% | 1 | 41% | 73,7% | 3,3 | 100% |
| Grovania | 1 | ECO=4 CUL=3 | 4,00% | 1 | 41% | 73,9% | 3,2 | 100% |
| Kepiri | 2 | DIP=2 ECO≥4 | 8,00% | 2 | 40% | 74,3% | 3,0 | 99% |
| Jaknasash | 2 | SCI=4 MIL≥4 | 8,00% | 2 | 40% | 74,6% | 3,0 | 99% |
| Efuurd | 2 | MIL≤2 SCI=2 | 8,00% | 2 | 41% | 75,3% | 3,0 | 99% |
| Partenonia | 2 | MIL=4 CUL≥4 | 8,00% | 2 | 41% | 75,7% | 3,0 | 100% |
| Kostazia | 2 | SCI≥4 DIP≤2 | 16,00% | 2 | 42% | 75,8% | 3,1 | 99% |
| Saubipodia | 2 | CUL=4 SCI≤2 | 8,00% | 2 | 41% | 76,7% | 3,0 | 99% |
| Pondravica | 3 | MIL=3 SCI=3 NAT=3 | 0,80% | 0 | 41% | 76,8% | 2,5 | 98% |
| Amsterra | 1 | MIL=3 ECO≥4 | 8,00% | 1 | 42% | 77,1% | 3,0 | 99% |

## Carte

Somma delle partite base. «Vittorie rispetto all'atteso»: 1,00 significa che chi ha la carta vince quanto la media;
1,30 che vince il 30% in più. «Scarto»: distanza dall'atteso in deviazioni standard; con ** quando supera 3, cioè
quando difficilmente è un caso. Attenzione: le carte le usano i bot, con le loro regole (SPEC §11.4), e una carta
forte in mano a un bot che la gioca male sembra debole. Le carte con «Rivelata» a 0% il bot non le gioca mai.

### Carte SUBITO

| Carta | Avuta | Rivelata | Vittorie di chi l'ha avuta | Scarto | Vittorie di chi l'ha rivelata | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Colpo di stato | 2532 | 79% | 1,36 | +13,7 ** | 1,46 | +15,5 ** |
| Ambasciata galattica | 2413 | 62% | 1,23 | +8,6 ** | 1,39 | +11,6 ** |
| Propaganda | 2499 | 72% | 1,28 | +10,5 ** | 1,38 | +12,3 ** |
| Riforma | 2527 | 70% | 1,26 | +9,8 ** | 1,37 | +12,0 ** |
| Rivolta coloniale | 2570 | 5% | 0,93 | −2,6 | 1,36 | +3,2 ** |
| Elezioni anticipate | 2515 | 71% | 1,27 | +10,2 ** | 1,35 | +11,2 ** |
| Congiuntura favorevole | 2488 | 57% | 1,18 | +6,8 ** | 1,30 | +8,5 ** |
| Rivoluzione | 2420 | 63% | 1,17 | +6,3 ** | 1,26 | +7,7 ** |
| Vertice galattico | 2457 | 39% | 1,02 | +0,7 | 1,16 | +3,9 ** |
| Segreto di stato | 2486 | 81% | 1,09 | +3,2 ** | 1,14 | +4,9 ** |
| Espropriazione | 2556 | 15% | 0,97 | −1,2 | 1,07 | +1,1 |
| Nuove rotte | 2478 | 78% | 1,04 | +1,7 | 1,06 | +2,1 |
| Mobilitazione | 2518 | 19% | 0,94 | −2,2 | 1,05 | +0,8 |
| Doppio mandato | 2540 | 21% | 0,94 | −2,3 | 1,02 | +0,4 |
| Missione esplorativa | 2455 | 52% | 0,96 | −1,4 | 0,98 | −0,5 |
| Corsa allo spazio | 2524 | 8% | 0,91 | −3,3 ** | 0,97 | −0,3 |
| Crisi di governo | 2551 | 4% | 0,86 | −5,2 ** | 0,93 | −0,5 |
| Censimento galattico | 2519 | 77% | 0,94 | −2,2 | 0,93 | −2,2 |
| Sussidi | 2456 | 13% | 0,95 | −1,9 | 0,92 | −1,0 |
| Sabotaggio | 2495 | 49% | 0,93 | −2,6 | 0,92 | −2,1 |
| Alleanza fragile | 2524 | 38% | 0,93 | −2,8 | 0,92 | −1,9 |
| Spionaggio | 2519 | 68% | 0,95 | −2,1 | 0,92 | −2,7 |
| Embargo | 2504 | 43% | 0,95 | −1,8 | 0,90 | −2,4 |
| Colonia penale | 2531 | 71% | 0,93 | −2,6 | 0,86 | −4,4 ** |
| Trasferimento di truppe | 2528 | 7% | 0,95 | −1,8 | 0,86 | −1,5 |
| Ritirata forzata | 2507 | 29% | 0,99 | −0,3 | 0,74 | −5,3 ** |
| Trattato segreto | 2543 | 31% | 0,86 | −5,4 ** | 0,74 | −5,6 ** |
| Blocco navale | 2513 | 57% | 0,81 | −7,1 ** | 0,73 | −7,7 ** |

### Carte FINE PARTITA

Contano solo le carte ancora in mano a fine partita.

| Carta | In mano a fine partita | PV medi | Fa punti | Vittorie di chi la tiene | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: |
| Equilibrio politico | 2267 | 2,77 | 92% | 1,31 | +11,0 ** |
| Egemonia totale | 1357 | 2,43 | 61% | 1,37 | +10,6 ** |
| Colonia modello | 1681 | 2,17 | 72% | 1,34 | +10,5 ** |
| Conquista simbolica | 1761 | 2,07 | 69% | 1,18 | +5,9 ** |
| Corona galattica | 1291 | 1,74 | 58% | 1,22 | +5,7 ** |
| Concordia | 2002 | 1,71 | 86% | 1,03 | +1,1 |
| Rete commerciale | 1817 | 1,45 | 94% | 1,05 | +1,4 |
| Impero commerciale | 1354 | 1,36 | 68% | 1,00 | +0,1 |
| Egemonia militare | 1402 | 1,34 | 67% | 1,08 | +2,4 |
| Custodi della natura | 1311 | 1,31 | 66% | 1,11 | +2,8 |
| Trionfo diplomatico | 1333 | 1,30 | 65% | 1,10 | +2,7 |
| Culla della civiltà | 1254 | 1,25 | 63% | 1,04 | +1,0 |
| Rinascimento | 1244 | 1,23 | 62% | 1,04 | +1,1 |
| Grande flotta | 1547 | 1,21 | 85% | 0,77 | −6,7 ** |
| Espansione | 1240 | 1,20 | 60% | 1,08 | +2,3 |
| Primo contatto | 1144 | 1,09 | 55% | 1,04 | +1,1 |
| Fortezza orbitale | 1189 | 0,97 | 74% | 0,83 | −4,2 ** |
| Impero minore | 979 | 0,78 | 39% | 0,90 | −2,2 |

_45000 partite in 1577 secondi._
