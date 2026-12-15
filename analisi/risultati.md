# Bilanciamento: risultati delle partite fra bot

Generato da `npm run bilanciamento -- --partite 2000` (seed fissi: rilanciando con lo stesso numero si ottengono gli
stessi numeri). Le percentuali hanno accanto, fra parentesi, il margine di errore al 95%. Le conclusioni sono in
[README.md](README.md).

Dove non è detto altro: tutti i posti sono il bot del gioco, mazzo ridotto, round secondo la regola (8 / 6 / 5).

## Punteggi

«Partite povere»: il vincitore chiude con 5 PV o meno.

|  | Partite | PV del vincitore | min | 10% | mediana | 90% | max | PV medi a giocatore | Distacco 1º-2º | Decise dallo spareggio | Partite povere |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 20,8 | 3 | 13 | 21 | 29 | 43 | 17,9 | 5,8 | 5,7% | 0,3% |
| 3 giocatori | 2000 | 17,4 | 2 | 11 | 17 | 24 | 33 | 13,5 | 4,1 | 7,8% | 0,5% |
| 4 giocatori | 2000 | 15,7 | 4 | 11 | 15 | 21 | 30 | 11,2 | 3,3 | 10,2% | 0,5% |
| 2 giocatori, tutti senza difesa | 1000 | 25,9 | 4 | 18 | 26 | 34 | 41 | 23,1 | 5,7 | 5,4% | 0,1% |
| 3 giocatori, tutti senza difesa | 1000 | 21,4 | 4 | 14 | 22 | 27 | 34 | 17,3 | 4,1 | 8,1% | 0,1% |
| 4 giocatori, tutti senza difesa | 1000 | 18,4 | 5 | 13 | 19 | 24 | 32 | 13,9 | 3,1 | 12,8% | 0,1% |

## Quanto conta giocare bene

Un giocatore «diverso» contro gli altri, con il suo posto che ruota a ogni partita. Se non facesse differenza,
vincerebbe 1/n delle partite.

- **casuale**: muove gli indicatori a caso (ma colonizza e schiera quando può).
- **senza difesa**: il bot del gioco con la difesa spenta: quando colonizza sceglie le mosse pensando solo a sé,
  senza guardare quali pianeti lascia a portata del giocatore successivo.

|  | Partite | Atteso | Vittorie del giocatore diverso | Suoi PV medi | PV medi degli altri |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori: 1 bot contro 1 casuale | 1000 | 50,0% | 99,5% (±0,4) | 23,5 | 3,6 |
| 3 giocatori: 1 bot contro 2 casuali | 1000 | 33,3% | 99,4% (±0,5) | 18,2 | 3,0 |
| 4 giocatori: 1 bot contro 3 casuali | 1000 | 25,0% | 98,0% (±0,9) | 15,9 | 2,7 |
| 2 giocatori: 1 bot contro 1 senza difesa | 1000 | 50,0% | 66,7% (±2,9) | 22,1 | 19,1 |
| 3 giocatori: 1 bot contro 2 senza difesa | 1000 | 33,3% | 40,1% (±3,0) | 16,9 | 15,6 |
| 4 giocatori: 1 bot contro 3 senza difesa | 1000 | 25,0% | 28,0% (±2,8) | 13,8 | 13,3 |

## Ordine di turno

Quota di vittorie per posto. Senza vantaggi ogni posto vincerebbe 1/n delle partite. Lo spareggio premia chi gioca
più tardi. Varianti provate: il giocatore al posto k (contando da 0) parte con k carte Storia; il primo giocatore
muove un solo indicatore nel suo primo turno.

|  | Partite | Atteso | 1º posto | 2º posto | 3º posto | 4º posto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 50,0% | 60,0% (±2,1) | 40,0% (±2,1) | — | — |
| 2 giocatori, tutti senza difesa | 1000 | 50,0% | 53,3% (±3,1) | 46,7% (±3,1) | — | — |
| 2 giocatori, il posto k parte con k carte | 2000 | 50,0% | 55,5% (±2,2) | 44,5% (±2,2) | — | — |
| 2 giocatori, primo turno con 1 mossa | 2000 | 50,0% | 47,5% (±2,2) | 52,5% (±2,2) | — | — |
| 2 giocatori, Mercato che si rinnova | 1000 | 50,0% | 70,8% (±2,8) | 29,2% (±2,8) | — | — |
| 2 giocatori, mazzo completo | 1000 | 50,0% | 60,5% (±3,0) | 39,5% (±3,0) | — | — |
| 3 giocatori | 2000 | 33,3% | 43,7% (±2,2) | 30,1% (±2,0) | 26,2% (±1,9) | — |
| 3 giocatori, tutti senza difesa | 1000 | 33,3% | 36,8% (±3,0) | 35,7% (±3,0) | 27,5% (±2,8) | — |
| 3 giocatori, il posto k parte con k carte | 2000 | 33,3% | 40,1% (±2,1) | 33,4% (±2,1) | 26,6% (±1,9) | — |
| 3 giocatori, primo turno con 1 mossa | 2000 | 33,3% | 32,5% (±2,1) | 38,0% (±2,1) | 29,5% (±2,0) | — |
| 3 giocatori, 7 round | 1000 | 33,3% | 41,3% (±3,1) | 32,0% (±2,9) | 26,7% (±2,7) | — |
| 3 giocatori, Mercato che si rinnova | 1000 | 33,3% | 53,6% (±3,1) | 27,7% (±2,8) | 18,7% (±2,4) | — |
| 3 giocatori, mazzo completo | 1000 | 33,3% | 46,3% (±3,1) | 30,0% (±2,8) | 23,7% (±2,6) | — |
| 4 giocatori | 2000 | 25,0% | 35,0% (±2,1) | 25,4% (±1,9) | 20,6% (±1,8) | 18,9% (±1,7) |
| 4 giocatori, tutti senza difesa | 1000 | 25,0% | 29,7% (±2,8) | 23,8% (±2,6) | 25,6% (±2,7) | 20,9% (±2,5) |
| 4 giocatori, il posto k parte con k carte | 2000 | 25,0% | 29,0% (±2,0) | 25,3% (±1,9) | 25,8% (±1,9) | 19,9% (±1,7) |
| 4 giocatori, primo turno con 1 mossa | 2000 | 25,0% | 23,3% (±1,9) | 31,2% (±2,0) | 24,6% (±1,9) | 20,9% (±1,8) |
| 4 giocatori, 6 round | 2000 | 25,0% | 33,3% (±2,1) | 26,4% (±1,9) | 21,8% (±1,8) | 18,5% (±1,7) |
| 4 giocatori, Mercato che si rinnova | 1000 | 25,0% | 46,8% (±3,1) | 20,2% (±2,5) | 18,4% (±2,4) | 14,6% (±2,2) |
| 4 giocatori, mazzo completo | 1000 | 25,0% | 36,9% (±3,0) | 24,2% (±2,7) | 22,0% (±2,6) | 16,9% (±2,3) |

## Da dove vengono i punti

PV medi per voce di punteggio, per tutti i giocatori e per i soli vincitori.

|  | Omini in gioco | Pianeti controllati | SUBITO coperte | Segreto di stato | FINE PARTITA |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori, tutti | 3,8 | 9,1 | 0,4 | 0,3 | 4,3 |
| 2 giocatori, vincitori | 4,3 | 10,7 | 0,4 | 0,4 | 5,0 |
| 3 giocatori, tutti | 3,0 | 7,1 | 0,7 | 0,2 | 2,5 |
| 3 giocatori, vincitori | 3,6 | 9,3 | 0,9 | 0,3 | 3,4 |
| 4 giocatori, tutti | 2,5 | 6,0 | 1,0 | 0,2 | 1,5 |
| 4 giocatori, vincitori | 3,2 | 8,5 | 1,1 | 0,2 | 2,6 |

## Ritmo della partita

«Turni a vuoto»: in Fase B non c'era nulla da colonizzare né dove schierare, e il giocatore ha solo pescato.
«Conquiste»: armate schierate che tolgono il controllo di un pianeta a qualcun altro. «Pianeti passati di mano»:
a fine partita controllati da chi non li ha fondati (anche per effetto delle carte). «Mercato che si rinnova»:
variante in cui a fine round si scarta la tessera rimasta più a lungo nel Mercato.

|  | Colonizzazioni a partita | Turni a vuoto | Armate schierate a partita | Conquiste a partita | Pianeti passati di mano |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 7,7 | 8,8% | 7,3 | 0,38 | 0,7% |
| 2 giocatori, tutti senza difesa | 10,2 | 4,8% | 5,4 | 0,37 | 0,6% |
| 2 giocatori, Mercato che si rinnova | 9,2 | 6,5% | 6,1 | 0,42 | 1,0% |
| 3 giocatori | 8,9 | 12,7% | 7,2 | 0,52 | 1,2% |
| 3 giocatori, tutti senza difesa | 11,5 | 8,1% | 5,4 | 0,44 | 1,1% |
| 3 giocatori, Mercato che si rinnova | 10,3 | 10,5% | 6,2 | 0,47 | 1,5% |
| 3 giocatori, 7 round | 9,8 | 11,1% | 9,3 | 0,52 | 1,3% |
| 4 giocatori | 10,0 | 16,6% | 7,1 | 0,42 | 1,6% |
| 4 giocatori, tutti senza difesa | 12,5 | 12,8% | 5,4 | 0,42 | 1,3% |
| 4 giocatori, Mercato che si rinnova | 11,0 | 15,2% | 6,4 | 0,44 | 1,8% |
| 4 giocatori, 6 round | 11,4 | 14,4% | 9,7 | 0,69 | 1,8% |

Colonizzazioni medie in ciascun round:

|  | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 1,92 | 1,29 | 1,01 | 0,87 | 0,77 | 0,71 | 0,60 | 0,50 |
| 3 giocatori | 2,68 | 1,62 | 1,35 | 1,18 | 1,08 | 0,99 | — | — |
| 4 giocatori | 3,36 | 1,98 | 1,62 | 1,56 | 1,51 | — | — | — |
| 3 giocatori, 7 round | 2,70 | 1,68 | 1,27 | 1,17 | 1,13 | 0,99 | 0,88 | — |
| 4 giocatori, 6 round | 3,35 | 1,95 | 1,71 | 1,57 | 1,45 | 1,36 | — | — |

## Varianti a confronto

«Scarto fra i posti»: differenza fra la quota di vittorie del posto più fortunato e quella del meno fortunato.

|  | Partite | PV del vincitore | PV medi a giocatore | Partite povere | Turni a vuoto | Scarto fra i posti |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 20,8 | 17,9 | 0,3% | 8,8% | 20,0 punti |
| 2 giocatori, tutti senza difesa | 1000 | 25,9 | 23,1 | 0,1% | 4,8% | 6,6 punti |
| 2 giocatori, il posto k parte con k carte | 2000 | 21,0 | 18,1 | 0,3% | 8,2% | 11,1 punti |
| 2 giocatori, primo turno con 1 mossa | 2000 | 20,5 | 17,7 | 0,5% | 8,8% | 5,0 punti |
| 2 giocatori, Mercato che si rinnova | 1000 | 24,2 | 21,0 | 0,0% | 6,5% | 41,6 punti |
| 2 giocatori, mazzo completo | 1000 | 21,0 | 18,2 | 0,2% | 8,1% | 21,0 punti |
| 3 giocatori | 2000 | 17,4 | 13,5 | 0,5% | 12,7% | 17,5 punti |
| 3 giocatori, tutti senza difesa | 1000 | 21,4 | 17,3 | 0,1% | 8,1% | 9,3 punti |
| 3 giocatori, il posto k parte con k carte | 2000 | 18,1 | 14,2 | 0,2% | 10,9% | 13,5 punti |
| 3 giocatori, primo turno con 1 mossa | 2000 | 17,3 | 13,3 | 0,4% | 12,5% | 8,4 punti |
| 3 giocatori, 7 round | 1000 | 19,4 | 15,1 | 0,0% | 11,1% | 14,6 punti |
| 3 giocatori, Mercato che si rinnova | 1000 | 19,7 | 15,3 | 0,1% | 10,5% | 34,9 punti |
| 3 giocatori, mazzo completo | 1000 | 17,5 | 13,5 | 0,8% | 12,0% | 22,6 punti |
| 4 giocatori | 2000 | 15,7 | 11,2 | 0,5% | 16,6% | 16,1 punti |
| 4 giocatori, tutti senza difesa | 1000 | 18,4 | 13,9 | 0,1% | 12,8% | 8,8 punti |
| 4 giocatori, il posto k parte con k carte | 2000 | 16,6 | 11,9 | 0,1% | 13,5% | 9,2 punti |
| 4 giocatori, primo turno con 1 mossa | 2000 | 15,6 | 11,1 | 0,3% | 16,8% | 10,3 punti |
| 4 giocatori, 6 round | 2000 | 18,0 | 12,9 | 0,3% | 14,4% | 14,8 punti |
| 4 giocatori, Mercato che si rinnova | 1000 | 17,1 | 12,2 | 0,0% | 15,2% | 32,2 punti |
| 4 giocatori, mazzo completo | 1000 | 15,6 | 11,1 | 0,4% | 17,1% | 20,0 punti |

## Compensazione in PV

Calcolata sulle stesse partite: il giocatore al posto k (contando da 0) aggiunge k PV, oppure 2k, al punteggio
finale. Con «+1 PV per posto» a 4 giocatori il secondo prende 1 PV, il terzo 2, il quarto 3.

|  | Bonus | 1º posto | 2º posto | 3º posto | 4º posto | Scarto fra i posti |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | nessuno | 60,0% (±2,1) | 40,0% (±2,1) | — | — | 20,0 punti |
| 2 giocatori | +1 PV per posto | 54,6% (±2,2) | 45,4% (±2,2) | — | — | 9,2 punti |
| 2 giocatori | +2 PV per posto | 50,1% (±2,2) | 49,9% (±2,2) | — | — | 0,2 punti |
| 3 giocatori | nessuno | 43,7% (±2,2) | 30,1% (±2,0) | 26,2% (±1,9) | — | 17,5 punti |
| 3 giocatori | +1 PV per posto | 35,3% (±2,1) | 31,4% (±2,0) | 33,4% (±2,1) | — | 3,9 punti |
| 3 giocatori | +2 PV per posto | 27,3% (±2,0) | 30,4% (±2,0) | 42,3% (±2,2) | — | 14,9 punti |
| 4 giocatori | nessuno | 35,0% (±2,1) | 25,4% (±1,9) | 20,6% (±1,8) | 18,9% (±1,7) | 16,1 punti |
| 4 giocatori | +1 PV per posto | 23,2% (±1,8) | 22,1% (±1,8) | 24,6% (±1,9) | 30,0% (±2,0) | 7,9 punti |
| 4 giocatori | +2 PV per posto | 14,8% (±1,6) | 17,8% (±1,7) | 26,3% (±1,9) | 41,3% (±2,2) | 26,5 punti |
| 2 giocatori, tutti senza difesa | nessuno | 53,3% (±3,1) | 46,7% (±3,1) | — | — | 6,6 punti |
| 2 giocatori, tutti senza difesa | +1 PV per posto | 48,3% (±3,1) | 51,7% (±3,1) | — | — | 3,4 punti |
| 2 giocatori, tutti senza difesa | +2 PV per posto | 42,3% (±3,1) | 57,7% (±3,1) | — | — | 15,4 punti |
| 3 giocatori, tutti senza difesa | nessuno | 36,8% (±3,0) | 35,7% (±3,0) | 27,5% (±2,8) | — | 9,3 punti |
| 3 giocatori, tutti senza difesa | +1 PV per posto | 28,9% (±2,8) | 35,7% (±3,0) | 35,4% (±3,0) | — | 6,8 punti |
| 3 giocatori, tutti senza difesa | +2 PV per posto | 22,2% (±2,6) | 34,8% (±3,0) | 43,0% (±3,1) | — | 20,8 punti |
| 4 giocatori, tutti senza difesa | nessuno | 29,7% (±2,8) | 23,8% (±2,6) | 25,6% (±2,7) | 20,9% (±2,5) | 8,8 punti |
| 4 giocatori, tutti senza difesa | +1 PV per posto | 18,7% (±2,4) | 19,9% (±2,5) | 29,7% (±2,8) | 31,7% (±2,9) | 13,0 punti |
| 4 giocatori, tutti senza difesa | +2 PV per posto | 11,2% (±2,0) | 16,0% (±2,3) | 30,1% (±2,8) | 42,7% (±3,1) | 31,5 punti |

## Pianeti

Somma delle 6000 partite base (2, 3 e 4 giocatori). «Configurazioni valide»: quota delle 15.625 combinazioni
dei sei indicatori che soddisfano il pianeta (più è bassa, più è difficile). «Passi dal via»: spostamenti minimi
di indicatore dalla posizione iniziale. «Colonizzato»: quota delle partite in cui, una volta comparso nel Mercato,
qualcuno lo ha colonizzato. «Tenuto dal fondatore»: a fine partita lo controlla ancora chi lo ha colonizzato.

Per valore in PV:

| PV | Pianeti | Configurazioni valide | Passi dal via | Colonizzato | Tenuto dal fondatore |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 7 | 6,29% | 1,0 | 73,7% | 99,5% |
| 2 | 9 | 8,44% | 2,0 | 74,5% | 99,4% |
| 3 | 12 | 1,87% | 2,0 | 64,1% | 98,3% |
| 4 | 6 | 0,43% | 3,0 | 39,5% | 97,5% |
| 5 | 2 | 0,03% | 4,0 | 18,4% | 98,0% |

Pianeta per pianeta, dal meno colonizzato:

| Pianeta | PV | Requisiti | Configurazioni valide | Passi dal via | Nel Mercato | Colonizzato | Round medio | Tenuto dal fondatore |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Verusk | 5 | DIP=5 NAT=4 ECO=3 MIL=2 SCI=3 | 0,03% | 4 | 41% | 13,6% | 3,8 | 98% |
| Grovak | 5 | MIL=4 ECO=4 SCI=2 CUL=3 DIP=2 | 0,03% | 4 | 41% | 23,2% | 3,5 | 98% |
| Selentia | 4 | NAT=5 CUL=3 ECO=2 DIP=3 | 0,16% | 3 | 41% | 23,8% | 3,8 | 98% |
| Ovrida | 4 | MIL=1 SCI=3 CUL=4 NAT=2 | 0,16% | 4 | 40% | 27,0% | 3,5 | 97% |
| Kharon | 4 | MIL≥4 ECO≤2 SCI=3 DIP=2 | 0,64% | 3 | 41% | 40,2% | 3,5 | 98% |
| Miyppu | 4 | SCI≤2 MIL=2 NAT=3 CUL=2 | 0,32% | 3 | 41% | 41,6% | 3,4 | 97% |
| Piryo | 4 | ECO≥4 DIP≥4 MIL=3 SCI=4 | 0,64% | 3 | 41% | 44,1% | 3,2 | 96% |
| Vesperia | 3 | SCI=2 ECO=2 MIL≥4 | 1,60% | 3 | 39% | 54,1% | 3,5 | 99% |
| Neromare | 3 | DIP≤2 NAT=4 CUL≤2 | 3,20% | 3 | 39% | 55,0% | 3,4 | 98% |
| Laria Est | 3 | SCI≥4 MIL=4 ECO≤2 | 3,20% | 3 | 40% | 57,3% | 3,4 | 98% |
| Isole Verende | 3 | ECO=3 DIP≥4 CUL=2 | 1,60% | 2 | 40% | 59,9% | 2,9 | 97% |
| Elyssendrae | 4 | CUL≥4 NAT≥4 DIP=3 ECO=3 | 0,64% | 2 | 41% | 60,2% | 2,4 | 98% |
| Cascaricelsi | 3 | MIL≤2 NAT≥4 SCI=2 | 3,20% | 3 | 40% | 61,9% | 3,2 | 99% |
| Karthéa | 3 | NAT≤2 CUL=3 DIP=4 | 1,60% | 2 | 40% | 63,3% | 2,8 | 98% |
| Salazei | 3 | ECO≥4 CUL=3 DIP≤2 | 3,20% | 2 | 41% | 65,5% | 2,8 | 99% |
| Kharvane | 3 | CUL≥4 NAT=2 DIP=3 | 1,60% | 2 | 39% | 66,1% | 2,7 | 99% |
| Tàlarc | 3 | MIL=2 ECO=4 SCI=3 | 0,80% | 2 | 41% | 68,3% | 2,6 | 98% |
| Vetraria | 3 | ECO=3 SCI=4 DIP=3 | 0,80% | 1 | 40% | 69,5% | 2,6 | 98% |
| Lordinia | 1 | ECO≤2 NAT=3 | 8,00% | 1 | 40% | 70,6% | 3,1 | 99% |
| Baitello | 1 | MIL=2 ECO=3 | 4,00% | 1 | 39% | 71,1% | 3,1 | 100% |
| Amsudia | 3 | MIL=3 CUL=4 NAT=3 | 0,80% | 1 | 40% | 71,2% | 2,5 | 98% |
| Comorro | 2 | CUL=2 NAT≤2 | 8,00% | 2 | 40% | 71,5% | 3,0 | 100% |
| Pilsa Sud | 2 | DIP=4 ECO=2 | 4,00% | 2 | 39% | 72,4% | 2,9 | 99% |
| Septurnia | 2 | NAT=2 DIP≥4 | 8,00% | 2 | 40% | 73,0% | 2,9 | 99% |
| Pilsa Nord | 1 | NAT=4 MIL=3 | 4,00% | 1 | 40% | 73,5% | 3,1 | 100% |
| Grovania | 1 | ECO=4 CUL=3 | 4,00% | 1 | 40% | 74,1% | 3,1 | 100% |
| Jaknasash | 2 | SCI=4 MIL≥4 | 8,00% | 2 | 39% | 74,4% | 2,9 | 99% |
| Kronoc | 1 | NAT≥4 DIP=3 | 8,00% | 1 | 39% | 74,5% | 3,1 | 100% |
| Efuurd | 2 | MIL≤2 SCI=2 | 8,00% | 2 | 40% | 74,6% | 2,9 | 99% |
| Terrascia | 1 | SCI=3 CUL≤2 | 8,00% | 1 | 39% | 74,9% | 3,3 | 100% |
| Kepiri | 2 | DIP=2 ECO≥4 | 8,00% | 2 | 39% | 75,7% | 2,9 | 99% |
| Kostazia | 2 | SCI≥4 DIP≤2 | 16,00% | 2 | 40% | 76,0% | 3,0 | 99% |
| Partenonia | 2 | MIL=4 CUL≥4 | 8,00% | 2 | 40% | 76,2% | 2,9 | 100% |
| Saubipodia | 2 | CUL=4 SCI≤2 | 8,00% | 2 | 40% | 76,6% | 2,9 | 99% |
| Pondravica | 3 | MIL=3 SCI=3 NAT=3 | 0,80% | 0 | 40% | 76,7% | 2,4 | 99% |
| Amsterra | 1 | MIL=3 ECO≥4 | 8,00% | 1 | 41% | 77,2% | 2,9 | 99% |

## Carte

Somma delle partite base. «Vittorie rispetto all'atteso»: 1,00 significa che chi ha la carta vince quanto la media;
1,30 che vince il 30% in più. «Scarto»: distanza dall'atteso in deviazioni standard; con ** quando supera 3, cioè
quando difficilmente è un caso. Attenzione: le carte le usano i bot, con le loro regole (SPEC §11.4), e una carta
forte in mano a un bot che la gioca male sembra debole. Le carte con «Rivelata» a 0% il bot non le gioca mai.

### Carte SUBITO

| Carta | Avuta | Rivelata | Vittorie di chi l'ha avuta | Scarto | Vittorie di chi l'ha rivelata | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Rivolta coloniale | 2523 | 4% | 0,96 | −1,6 | 1,66 | +5,1 ** |
| Colpo di stato | 2507 | 74% | 1,40 | +15,1 ** | 1,55 | +17,9 ** |
| Propaganda | 2467 | 66% | 1,29 | +10,8 ** | 1,50 | +15,2 ** |
| Riforma | 2504 | 62% | 1,25 | +9,5 ** | 1,46 | +13,7 ** |
| Elezioni anticipate | 2469 | 65% | 1,27 | +10,2 ** | 1,43 | +13,0 ** |
| Congiuntura favorevole | 2462 | 50% | 1,17 | +6,5 ** | 1,39 | +10,2 ** |
| Rivoluzione | 2381 | 56% | 1,21 | +7,7 ** | 1,39 | +10,5 ** |
| Ambasciata galattica | 2377 | 56% | 1,17 | +6,4 ** | 1,37 | +10,2 ** |
| Vertice galattico | 2429 | 33% | 1,04 | +1,3 | 1,29 | +6,3 ** |
| Trasferimento di truppe | 2478 | 6% | 0,99 | −0,4 | 1,29 | +2,7 |
| Segreto di stato | 2479 | 82% | 1,15 | +5,7 ** | 1,20 | +7,0 ** |
| Mobilitazione | 2479 | 16% | 0,98 | −0,8 | 1,17 | +2,6 |
| Nuove rotte | 2431 | 74% | 1,07 | +2,7 | 1,15 | +5,0 ** |
| Espropriazione | 2530 | 12% | 0,98 | −0,7 | 1,09 | +1,1 |
| Doppio mandato | 2497 | 18% | 0,96 | −1,6 | 1,09 | +1,5 |
| Corsa allo spazio | 2479 | 7% | 0,90 | −3,7 ** | 1,07 | +0,8 |
| Censimento galattico | 2501 | 71% | 0,98 | −0,9 | 1,00 | +0,2 |
| Alleanza fragile | 2501 | 34% | 0,94 | −2,1 | 0,99 | −0,1 |
| Sabotaggio | 2462 | 44% | 0,94 | −2,2 | 0,98 | −0,4 |
| Embargo | 2443 | 39% | 0,98 | −0,8 | 0,97 | −0,6 |
| Missione esplorativa | 2447 | 47% | 0,97 | −1,2 | 0,96 | −1,0 |
| Colonia penale | 2512 | 66% | 0,97 | −1,0 | 0,94 | −1,7 |
| Crisi di governo | 2515 | 3% | 0,91 | −3,4 ** | 0,93 | −0,4 |
| Spionaggio | 2497 | 63% | 0,91 | −3,4 ** | 0,88 | −3,5 ** |
| Ritirata forzata | 2472 | 22% | 1,01 | +0,4 | 0,88 | −2,1 |
| Trattato segreto | 2517 | 26% | 0,88 | −4,4 ** | 0,84 | −3,0 ** |
| Blocco navale | 2484 | 52% | 0,87 | −5,0 ** | 0,83 | −4,5 ** |
| Sussidi | 2409 | 12% | 0,94 | −2,3 | 0,80 | −2,5 |

### Carte FINE PARTITA

Contano solo le carte ancora in mano a fine partita.

| Carta | In mano a fine partita | PV medi | Fa punti | Vittorie di chi la tiene | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: |
| Equilibrio politico | 2504 | 2,44 | 81% | 1,21 | +7,8 ** |
| Conquista simbolica | 2178 | 1,75 | 58% | 1,11 | +3,7 ** |
| Colonia modello | 2181 | 1,70 | 57% | 1,11 | +4,0 ** |
| Concordia | 2361 | 1,39 | 69% | 0,97 | −1,2 |
| Egemonia totale | 2438 | 1,29 | 32% | 0,95 | −1,9 |
| Rete commerciale | 2260 | 1,25 | 88% | 0,97 | −0,9 |
| Corona galattica | 1991 | 1,13 | 38% | 0,98 | −0,7 |
| Grande flotta | 2200 | 1,13 | 81% | 0,85 | −5,4 ** |
| Fortezza orbitale | 2092 | 0,94 | 69% | 0,87 | −4,5 ** |
| Impero commerciale | 2055 | 0,92 | 46% | 0,87 | −4,5 ** |
| Egemonia militare | 2146 | 0,87 | 44% | 0,89 | −3,9 ** |
| Trionfo diplomatico | 2134 | 0,85 | 42% | 0,95 | −1,6 |
| Custodi della natura | 2148 | 0,84 | 42% | 0,88 | −4,1 ** |
| Culla della civiltà | 2099 | 0,80 | 40% | 0,85 | −5,2 ** |
| Rinascimento | 2087 | 0,77 | 38% | 0,83 | −5,7 ** |
| Primo contatto | 2216 | 0,68 | 34% | 0,85 | −5,3 ** |
| Espansione | 2269 | 0,66 | 33% | 0,85 | −5,3 ** |
| Impero minore | 2065 | 0,42 | 21% | 0,81 | −6,2 ** |

_36000 partite in 667 secondi._
