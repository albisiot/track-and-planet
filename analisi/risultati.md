# Bilanciamento: risultati delle partite fra bot

Generato da `npm run bilanciamento -- --partite 2000` (seed fissi: rilanciando con lo stesso numero si ottengono gli
stessi numeri). Le percentuali hanno accanto, fra parentesi, il margine di errore al 95%. Le conclusioni sono in
[README.md](README.md).

Dove non è detto altro: tutti i posti sono il bot del gioco, mazzo ridotto, round secondo la regola (8 / 6 / 5).

## Punteggi

«Partite povere»: il vincitore chiude con 5 PV o meno.

|  | Partite | PV del vincitore | min | 10% | mediana | 90% | max | PV medi a giocatore | Distacco 1º-2º | Decise dallo spareggio | Partite povere |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 22,0 | 0 | 13 | 22 | 30 | 41 | 19,2 | 5,7 | 6,2% | 0,4% |
| 3 giocatori | 2000 | 17,9 | 3 | 11 | 18 | 25 | 33 | 14,1 | 4,0 | 8,6% | 0,6% |
| 4 giocatori | 2000 | 15,9 | 3 | 10 | 16 | 22 | 29 | 11,6 | 3,1 | 11,7% | 0,5% |
| 2 giocatori, tutti difensivi | 1000 | 13,4 | 0 | 6 | 13 | 22 | 32 | 11,3 | 4,2 | 6,2% | 6,9% |
| 3 giocatori, tutti difensivi | 1000 | 11,1 | 3 | 6 | 11 | 17 | 29 | 8,2 | 3,1 | 11,2% | 6,5% |
| 4 giocatori, tutti difensivi | 1000 | 9,7 | 1 | 5 | 9 | 14 | 23 | 6,5 | 2,5 | 13,6% | 10,5% |

## Quanto conta giocare bene

Un giocatore «diverso» contro gli altri, con il suo posto che ruota a ogni partita. Se non facesse differenza,
vincerebbe 1/n delle partite.

- **casuale**: muove gli indicatori a caso (ma colonizza e schiera quando può).
- **difensivo**: gioca come il bot, ma quando muove evita di lasciare al giocatore successivo un pianeta che questi
  potrebbe raggiungere con le sue 2 mosse.

|  | Partite | Atteso | Vittorie del giocatore diverso | Suoi PV medi | PV medi degli altri |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori: 1 bot contro 1 casuale | 1000 | 50,0% | 99,5% (±0,4) | 21,9 | 3,8 |
| 3 giocatori: 1 bot contro 2 casuali | 1000 | 33,3% | 98,4% (±0,8) | 16,8 | 3,1 |
| 4 giocatori: 1 bot contro 3 casuali | 1000 | 25,0% | 98,1% (±0,8) | 14,4 | 2,8 |
| 2 giocatori: 1 difensivo contro 1 bot | 1000 | 50,0% | 71,5% (±2,8) | 18,0 | 14,3 |
| 3 giocatori: 1 difensivo contro 2 bot | 1000 | 33,3% | 43,6% (±3,1) | 13,5 | 11,8 |
| 4 giocatori: 1 difensivo contro 3 bot | 1000 | 25,0% | 30,2% (±2,8) | 11,2 | 10,3 |

## Ordine di turno

Quota di vittorie per posto. Senza vantaggi ogni posto vincerebbe 1/n delle partite. Lo spareggio premia chi gioca
più tardi. Varianti provate: il giocatore al posto k (contando da 0) parte con k carte Storia; il primo giocatore
muove un solo indicatore nel suo primo turno.

|  | Partite | Atteso | 1º posto | 2º posto | 3º posto | 4º posto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 50,0% | 54,4% (±2,2) | 45,6% (±2,2) | — | — |
| 2 giocatori, tutti difensivi | 1000 | 50,0% | 65,9% (±2,9) | 34,1% (±2,9) | — | — |
| 2 giocatori, il posto k parte con k carte | 2000 | 50,0% | 55,0% (±2,2) | 45,0% (±2,2) | — | — |
| 2 giocatori, primo turno con 1 mossa | 2000 | 50,0% | 46,1% (±2,2) | 53,9% (±2,2) | — | — |
| 2 giocatori, Mercato che si rinnova | 1000 | 50,0% | 63,7% (±3,0) | 36,3% (±3,0) | — | — |
| 2 giocatori, mazzo completo | 1000 | 50,0% | 57,9% (±3,1) | 42,1% (±3,1) | — | — |
| 3 giocatori | 2000 | 33,3% | 39,4% (±2,1) | 32,6% (±2,1) | 28,1% (±2,0) | — |
| 3 giocatori, tutti difensivi | 1000 | 33,3% | 50,4% (±3,1) | 30,0% (±2,8) | 19,6% (±2,5) | — |
| 3 giocatori, il posto k parte con k carte | 2000 | 33,3% | 39,5% (±2,1) | 33,3% (±2,1) | 27,3% (±2,0) | — |
| 3 giocatori, primo turno con 1 mossa | 2000 | 33,3% | 29,9% (±2,0) | 40,0% (±2,1) | 30,0% (±2,0) | — |
| 3 giocatori, 7 round | 1000 | 33,3% | 40,4% (±3,0) | 31,0% (±2,9) | 28,6% (±2,8) | — |
| 3 giocatori, Mercato che si rinnova | 1000 | 33,3% | 45,9% (±3,1) | 29,7% (±2,8) | 24,4% (±2,7) | — |
| 3 giocatori, mazzo completo | 1000 | 33,3% | 42,4% (±3,1) | 33,2% (±2,9) | 24,4% (±2,7) | — |
| 4 giocatori | 2000 | 25,0% | 31,2% (±2,0) | 27,6% (±2,0) | 21,8% (±1,8) | 19,5% (±1,7) |
| 4 giocatori, tutti difensivi | 1000 | 25,0% | 42,4% (±3,1) | 26,0% (±2,7) | 21,1% (±2,5) | 10,5% (±1,9) |
| 4 giocatori, il posto k parte con k carte | 2000 | 25,0% | 27,3% (±2,0) | 28,5% (±2,0) | 23,5% (±1,9) | 20,7% (±1,8) |
| 4 giocatori, primo turno con 1 mossa | 2000 | 25,0% | 21,0% (±1,8) | 31,1% (±2,0) | 25,3% (±1,9) | 22,6% (±1,8) |
| 4 giocatori, 6 round | 2000 | 25,0% | 31,8% (±2,0) | 25,8% (±1,9) | 22,9% (±1,8) | 19,7% (±1,7) |
| 4 giocatori, Mercato che si rinnova | 1000 | 25,0% | 39,2% (±3,0) | 26,8% (±2,7) | 19,0% (±2,4) | 15,0% (±2,2) |
| 4 giocatori, mazzo completo | 1000 | 25,0% | 32,4% (±2,9) | 27,4% (±2,8) | 21,7% (±2,6) | 18,5% (±2,4) |

## Da dove vengono i punti

PV medi per voce di punteggio, per tutti i giocatori e per i soli vincitori.

|  | Omini in gioco | Pianeti controllati | SUBITO coperte | Segreto di stato | FINE PARTITA |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori, tutti | 4,4 | 10,2 | 0,4 | 0,3 | 4,0 |
| 2 giocatori, vincitori | 4,8 | 11,7 | 0,4 | 0,4 | 4,8 |
| 3 giocatori, tutti | 3,2 | 7,5 | 0,8 | 0,2 | 2,3 |
| 3 giocatori, vincitori | 3,8 | 9,6 | 0,8 | 0,3 | 3,4 |
| 4 giocatori, tutti | 2,7 | 6,2 | 1,0 | 0,2 | 1,5 |
| 4 giocatori, vincitori | 3,3 | 8,6 | 1,1 | 0,2 | 2,7 |

## Ritmo della partita

«Turni a vuoto»: in Fase B non c'era nulla da colonizzare né dove schierare, e il giocatore ha solo pescato.
«Conquiste»: armate schierate che tolgono il controllo di un pianeta a qualcun altro. «Pianeti passati di mano»:
a fine partita controllati da chi non li ha fondati (anche per effetto delle carte). «Mercato che si rinnova»:
variante in cui a fine round si scarta la tessera rimasta più a lungo nel Mercato.

|  | Colonizzazioni a partita | Turni a vuoto | Armate schierate a partita | Conquiste a partita | Pianeti passati di mano |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 8,7 | 5,9% | 6,4 | 0,32 | 0,5% |
| 2 giocatori, tutti difensivi | 4,9 | 17,0% | 8,3 | 0,25 | 0,5% |
| 2 giocatori, Mercato che si rinnova | 10,2 | 5,0% | 5,0 | 0,32 | 0,5% |
| 3 giocatori | 9,7 | 9,8% | 6,6 | 0,39 | 1,0% |
| 3 giocatori, tutti difensivi | 5,4 | 19,7% | 9,0 | 0,29 | 1,0% |
| 3 giocatori, Mercato che si rinnova | 11,1 | 8,5% | 5,4 | 0,44 | 0,9% |
| 3 giocatori, 7 round | 10,8 | 8,9% | 8,3 | 0,47 | 1,0% |
| 4 giocatori | 10,6 | 14,1% | 6,6 | 0,36 | 1,2% |
| 4 giocatori, tutti difensivi | 5,6 | 26,7% | 9,0 | 0,33 | 1,4% |
| 4 giocatori, Mercato che si rinnova | 11,7 | 13,0% | 5,7 | 0,42 | 1,5% |
| 4 giocatori, 6 round | 12,1 | 12,4% | 8,9 | 0,56 | 1,4% |

Colonizzazioni medie in ciascun round:

|  | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 1,96 | 1,49 | 1,11 | 0,93 | 0,86 | 0,83 | 0,77 | 0,75 |
| 3 giocatori | 2,85 | 1,86 | 1,37 | 1,21 | 1,19 | 1,16 | — | — |
| 4 giocatori | 3,65 | 2,17 | 1,68 | 1,56 | 1,54 | — | — | — |
| 3 giocatori, 7 round | 2,84 | 1,86 | 1,35 | 1,23 | 1,18 | 1,16 | 1,17 | — |
| 4 giocatori, 6 round | 3,66 | 2,11 | 1,69 | 1,55 | 1,53 | 1,54 | — | — |

## Varianti a confronto

«Scarto fra i posti»: differenza fra la quota di vittorie del posto più fortunato e quella del meno fortunato.

|  | Partite | PV del vincitore | PV medi a giocatore | Partite povere | Turni a vuoto | Scarto fra i posti |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | 2000 | 22,0 | 19,2 | 0,4% | 5,9% | 8,9 punti |
| 2 giocatori, tutti difensivi | 1000 | 13,4 | 11,3 | 6,9% | 17,0% | 31,8 punti |
| 2 giocatori, il posto k parte con k carte | 2000 | 22,1 | 19,2 | 0,3% | 5,8% | 10,0 punti |
| 2 giocatori, primo turno con 1 mossa | 2000 | 21,7 | 18,9 | 0,5% | 7,1% | 7,8 punti |
| 2 giocatori, Mercato che si rinnova | 1000 | 24,9 | 22,0 | 0,0% | 5,0% | 27,4 punti |
| 2 giocatori, mazzo completo | 1000 | 21,8 | 19,0 | 0,4% | 5,8% | 15,8 punti |
| 3 giocatori | 2000 | 17,9 | 14,1 | 0,6% | 9,8% | 11,3 punti |
| 3 giocatori, tutti difensivi | 1000 | 11,1 | 8,2 | 6,5% | 19,7% | 30,8 punti |
| 3 giocatori, il posto k parte con k carte | 2000 | 18,0 | 14,1 | 0,5% | 10,1% | 12,2 punti |
| 3 giocatori, primo turno con 1 mossa | 2000 | 17,6 | 13,7 | 0,5% | 10,6% | 10,1 punti |
| 3 giocatori, 7 round | 1000 | 19,8 | 15,9 | 0,3% | 8,9% | 11,8 punti |
| 3 giocatori, Mercato che si rinnova | 1000 | 20,0 | 16,0 | 0,1% | 8,5% | 21,5 punti |
| 3 giocatori, mazzo completo | 1000 | 18,0 | 14,1 | 0,6% | 9,6% | 18,0 punti |
| 4 giocatori | 2000 | 15,9 | 11,6 | 0,5% | 14,1% | 11,7 punti |
| 4 giocatori, tutti difensivi | 1000 | 9,7 | 6,5 | 10,5% | 26,7% | 31,9 punti |
| 4 giocatori, il posto k parte con k carte | 2000 | 16,3 | 11,8 | 0,4% | 13,2% | 7,8 punti |
| 4 giocatori, primo turno con 1 mossa | 2000 | 15,6 | 11,3 | 0,3% | 14,6% | 10,2 punti |
| 4 giocatori, 6 round | 2000 | 18,0 | 13,3 | 0,4% | 12,4% | 12,1 punti |
| 4 giocatori, Mercato che si rinnova | 1000 | 17,3 | 12,6 | 0,0% | 13,0% | 24,2 punti |
| 4 giocatori, mazzo completo | 1000 | 15,7 | 11,4 | 0,6% | 14,8% | 13,9 punti |

## Compensazione in PV

Calcolata sulle stesse partite: il giocatore al posto k (contando da 0) aggiunge k PV, oppure 2k, al punteggio
finale. Con «+1 PV per posto» a 4 giocatori il secondo prende 1 PV, il terzo 2, il quarto 3.

|  | Bonus | 1º posto | 2º posto | 3º posto | 4º posto | Scarto fra i posti |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2 giocatori | nessuno | 54,4% (±2,2) | 45,6% (±2,2) | — | — | 8,9 punti |
| 2 giocatori | +1 PV per posto | 48,9% (±2,2) | 51,1% (±2,2) | — | — | 2,2 punti |
| 2 giocatori | +2 PV per posto | 44,0% (±2,2) | 56,0% (±2,2) | — | — | 11,9 punti |
| 3 giocatori | nessuno | 39,4% (±2,1) | 32,6% (±2,1) | 28,1% (±2,0) | — | 11,3 punti |
| 3 giocatori | +1 PV per posto | 30,2% (±2,0) | 33,4% (±2,1) | 36,4% (±2,1) | — | 6,2 punti |
| 3 giocatori | +2 PV per posto | 22,1% (±1,8) | 32,6% (±2,1) | 45,2% (±2,2) | — | 23,1 punti |
| 4 giocatori | nessuno | 31,2% (±2,0) | 27,6% (±2,0) | 21,8% (±1,8) | 19,5% (±1,7) | 11,7 punti |
| 4 giocatori | +1 PV per posto | 19,6% (±1,7) | 24,1% (±1,9) | 25,2% (±1,9) | 31,1% (±2,0) | 11,6 punti |
| 4 giocatori | +2 PV per posto | 10,2% (±1,3) | 18,6% (±1,7) | 27,1% (±1,9) | 44,2% (±2,2) | 34,0 punti |
| 2 giocatori, tutti difensivi | nessuno | 65,9% (±2,9) | 34,1% (±2,9) | — | — | 31,8 punti |
| 2 giocatori, tutti difensivi | +1 PV per posto | 59,3% (±3,0) | 40,7% (±3,0) | — | — | 18,6 punti |
| 2 giocatori, tutti difensivi | +2 PV per posto | 50,8% (±3,1) | 49,2% (±3,1) | — | — | 1,6 punti |
| 3 giocatori, tutti difensivi | nessuno | 50,4% (±3,1) | 30,0% (±2,8) | 19,6% (±2,5) | — | 30,8 punti |
| 3 giocatori, tutti difensivi | +1 PV per posto | 38,2% (±3,0) | 31,4% (±2,9) | 30,4% (±2,9) | — | 7,8 punti |
| 3 giocatori, tutti difensivi | +2 PV per posto | 27,5% (±2,8) | 30,2% (±2,8) | 42,3% (±3,1) | — | 14,8 punti |
| 4 giocatori, tutti difensivi | nessuno | 42,4% (±3,1) | 26,0% (±2,7) | 21,1% (±2,5) | 10,5% (±1,9) | 31,9 punti |
| 4 giocatori, tutti difensivi | +1 PV per posto | 26,9% (±2,7) | 24,7% (±2,7) | 25,3% (±2,7) | 23,1% (±2,6) | 3,8 punti |
| 4 giocatori, tutti difensivi | +2 PV per posto | 13,2% (±2,1) | 18,1% (±2,4) | 27,9% (±2,8) | 40,8% (±3,0) | 27,6 punti |

## Pianeti

Somma delle 6000 partite base (2, 3 e 4 giocatori). «Configurazioni valide»: quota delle 15.625 combinazioni
dei sei indicatori che soddisfano il pianeta (più è bassa, più è difficile). «Passi dal via»: spostamenti minimi
di indicatore dalla posizione iniziale. «Colonizzato»: quota delle partite in cui, una volta comparso nel Mercato,
qualcuno lo ha colonizzato. «Tenuto dal fondatore»: a fine partita lo controlla ancora chi lo ha colonizzato.

Per valore in PV:

| PV | Pianeti | Configurazioni valide | Passi dal via | Colonizzato | Tenuto dal fondatore |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 7 | 6,29% | 1,0 | 79,3% | 99,8% |
| 2 | 9 | 8,44% | 2,0 | 78,3% | 99,6% |
| 3 | 12 | 1,87% | 2,0 | 66,0% | 98,6% |
| 4 | 6 | 0,43% | 3,0 | 36,8% | 97,8% |
| 5 | 2 | 0,03% | 4,0 | 14,9% | 97,4% |

Pianeta per pianeta, dal meno colonizzato:

| Pianeta | PV | Requisiti | Configurazioni valide | Passi dal via | Nel Mercato | Colonizzato | Round medio | Tenuto dal fondatore |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Verusk | 5 | DIP=5 NAT=4 ECO=3 MIL=2 SCI=3 | 0,03% | 4 | 44% | 9,1% | 4,0 | 97% |
| Selentia | 4 | NAT=5 CUL=3 ECO=2 DIP=3 | 0,16% | 3 | 43% | 20,8% | 3,7 | 97% |
| Grovak | 5 | MIL=4 ECO=4 SCI=2 CUL=3 DIP=2 | 0,03% | 4 | 43% | 20,8% | 3,1 | 98% |
| Ovrida | 4 | MIL=1 SCI=3 CUL=4 NAT=2 | 0,16% | 4 | 43% | 21,0% | 3,5 | 98% |
| Kharon | 4 | MIL≥4 ECO≤2 SCI=3 DIP=2 | 0,64% | 3 | 43% | 34,1% | 3,4 | 98% |
| Miyppu | 4 | SCI≤2 MIL=2 NAT=3 CUL=2 | 0,32% | 3 | 44% | 40,0% | 3,3 | 98% |
| Piryo | 4 | ECO≥4 DIP≥4 MIL=3 SCI=4 | 0,64% | 3 | 43% | 46,2% | 3,1 | 98% |
| Vesperia | 3 | SCI=2 ECO=2 MIL≥4 | 1,60% | 3 | 42% | 54,7% | 3,5 | 99% |
| Neromare | 3 | DIP≤2 NAT=4 CUL≤2 | 3,20% | 3 | 42% | 56,3% | 3,3 | 99% |
| Laria Est | 3 | SCI≥4 MIL=4 ECO≤2 | 3,20% | 3 | 42% | 57,6% | 3,3 | 99% |
| Elyssendrae | 4 | CUL≥4 NAT≥4 DIP=3 ECO=3 | 0,64% | 2 | 43% | 58,7% | 2,5 | 97% |
| Isole Verende | 3 | ECO=3 DIP≥4 CUL=2 | 1,60% | 2 | 42% | 61,2% | 2,9 | 98% |
| Cascaricelsi | 3 | MIL≤2 NAT≥4 SCI=2 | 3,20% | 3 | 42% | 61,6% | 3,2 | 98% |
| Karthéa | 3 | NAT≤2 CUL=3 DIP=4 | 1,60% | 2 | 42% | 65,4% | 2,9 | 99% |
| Kharvane | 3 | CUL≥4 NAT=2 DIP=3 | 1,60% | 2 | 41% | 68,2% | 2,9 | 98% |
| Salazei | 3 | ECO≥4 CUL=3 DIP≤2 | 3,20% | 2 | 42% | 69,2% | 2,9 | 99% |
| Tàlarc | 3 | MIL=2 ECO=4 SCI=3 | 0,80% | 2 | 43% | 72,3% | 2,7 | 99% |
| Vetraria | 3 | ECO=3 SCI=4 DIP=3 | 0,80% | 1 | 41% | 73,0% | 2,7 | 99% |
| Amsudia | 3 | MIL=3 CUL=4 NAT=3 | 0,80% | 1 | 42% | 73,4% | 2,7 | 99% |
| Septurnia | 2 | NAT=2 DIP≥4 | 8,00% | 2 | 43% | 74,8% | 3,0 | 100% |
| Comorro | 2 | CUL=2 NAT≤2 | 8,00% | 2 | 41% | 75,9% | 3,1 | 100% |
| Pilsa Sud | 2 | DIP=4 ECO=2 | 4,00% | 2 | 41% | 76,3% | 3,0 | 100% |
| Lordinia | 1 | ECO≤2 NAT=3 | 8,00% | 1 | 42% | 77,0% | 3,3 | 100% |
| Terrascia | 1 | SCI=3 CUL≤2 | 8,00% | 1 | 41% | 77,3% | 3,3 | 100% |
| Jaknasash | 2 | SCI=4 MIL≥4 | 8,00% | 2 | 41% | 77,8% | 3,0 | 99% |
| Baitello | 1 | MIL=2 ECO=3 | 4,00% | 1 | 42% | 77,8% | 3,2 | 100% |
| Efuurd | 2 | MIL≤2 SCI=2 | 8,00% | 2 | 41% | 78,6% | 3,0 | 100% |
| Partenonia | 2 | MIL=4 CUL≥4 | 8,00% | 2 | 41% | 79,1% | 2,9 | 100% |
| Pondravica | 3 | MIL=3 SCI=3 NAT=3 | 0,80% | 0 | 42% | 79,2% | 2,6 | 98% |
| Kronoc | 1 | NAT≥4 DIP=3 | 8,00% | 1 | 41% | 79,5% | 3,2 | 100% |
| Pilsa Nord | 1 | NAT=4 MIL=3 | 4,00% | 1 | 42% | 80,0% | 3,2 | 100% |
| Kostazia | 2 | SCI≥4 DIP≤2 | 16,00% | 2 | 43% | 80,2% | 3,0 | 100% |
| Grovania | 1 | ECO=4 CUL=3 | 4,00% | 1 | 42% | 80,7% | 3,1 | 100% |
| Kepiri | 2 | DIP=2 ECO≥4 | 8,00% | 2 | 41% | 80,8% | 3,0 | 100% |
| Saubipodia | 2 | CUL=4 SCI≤2 | 8,00% | 2 | 42% | 81,5% | 3,1 | 100% |
| Amsterra | 1 | MIL=3 ECO≥4 | 8,00% | 1 | 42% | 82,8% | 3,1 | 100% |

## Carte

Somma delle partite base. «Vittorie rispetto all'atteso»: 1,00 significa che chi ha la carta vince quanto la media;
1,30 che vince il 30% in più. «Scarto»: distanza dall'atteso in deviazioni standard; con ** quando supera 3, cioè
quando difficilmente è un caso. Attenzione: le carte le usano i bot, con le loro regole (SPEC §11.4), e una carta
forte in mano a un bot che la gioca male sembra debole. Le carte con «Rivelata» a 0% il bot non le gioca mai.

### Carte SUBITO

| Carta | Avuta | Rivelata | Vittorie di chi l'ha avuta | Scarto | Vittorie di chi l'ha rivelata | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Rivolta coloniale | 2509 | 3% | 0,98 | −0,8 | 1,82 | +5,3 ** |
| Espropriazione | 2496 | 11% | 1,05 | +1,9 | 1,43 | +5,1 ** |
| Segreto di stato | 2458 | 82% | 1,25 | +9,3 ** | 1,31 | +10,5 ** |
| Mobilitazione | 2433 | 9% | 1,04 | +1,5 | 1,26 | +2,7 |
| Nuove rotte | 2416 | 75% | 1,11 | +4,0 ** | 1,15 | +4,8 ** |
| Colpo di stato | 2490 | 73% | 1,05 | +2,0 | 1,10 | +3,3 ** |
| Doppio mandato | 2465 | 1% | 0,94 | −2,2 | 1,09 | +0,3 |
| Elezioni anticipate | 2442 | 73% | 1,04 | +1,4 | 1,04 | +1,3 |
| Sabotaggio | 2419 | 46% | 1,03 | +1,1 | 1,03 | +0,9 |
| Missione esplorativa | 2420 | 51% | 1,02 | +0,6 | 1,02 | +0,6 |
| Congiuntura favorevole | 2400 | 76% | 0,99 | −0,4 | 1,02 | +0,5 |
| Colonia penale | 2446 | 67% | 1,03 | +1,3 | 1,01 | +0,4 |
| Trattato segreto | 2471 | 28% | 1,01 | +0,4 | 1,01 | +0,1 |
| Crisi di governo | 2477 | 53% | 0,99 | −0,2 | 0,99 | −0,1 |
| Censimento galattico | 2473 | 72% | 0,99 | −0,5 | 0,99 | −0,3 |
| Ambasciata galattica | 2346 | 75% | 0,96 | −1,6 | 0,98 | −0,6 |
| Alleanza fragile | 2461 | 38% | 0,98 | −0,9 | 0,96 | −0,9 |
| Propaganda | 2431 | 74% | 0,94 | −2,3 | 0,95 | −1,6 |
| Embargo | 2390 | 44% | 0,93 | −2,5 | 0,91 | −2,1 |
| Blocco navale | 2455 | 58% | 0,93 | −2,6 | 0,91 | −2,4 |
| Ritirata forzata | 2446 | 19% | 1,00 | −0,0 | 0,89 | −1,8 |
| Rivoluzione | 2363 | 74% | 0,91 | −3,4 ** | 0,89 | −3,5 ** |
| Corsa allo spazio | 2448 | 9% | 0,99 | −0,3 | 0,87 | −1,5 |
| Trasferimento di truppe | 2452 | 0% | 0,97 | −1,1 | — | — |
| Spionaggio | 2473 | 0% | 0,98 | −0,7 | — | — |
| Sussidi | 2422 | 0% | 1,00 | −0,1 | — | — |
| Riforma | 2485 | 0% | 1,00 | −0,0 | — | — |
| Vertice galattico | 2421 | 0% | 0,91 | −3,3 ** | — | — |

### Carte FINE PARTITA

Contano solo le carte ancora in mano a fine partita.

| Carta | In mano a fine partita | PV medi | Fa punti | Vittorie di chi la tiene | Scarto |
| --- | ---: | ---: | ---: | ---: | ---: |
| Equilibrio politico | 2191 | 2,52 | 84% | 1,26 | +8,9 ** |
| Egemonia totale | 2187 | 1,63 | 41% | 1,10 | +3,4 ** |
| Concordia | 2190 | 1,55 | 78% | 1,03 | +0,9 |
| Colonia modello | 2212 | 1,51 | 50% | 1,13 | +4,6 ** |
| Conquista simbolica | 2144 | 1,43 | 48% | 1,03 | +0,9 |
| Rete commerciale | 2155 | 1,40 | 90% | 1,02 | +0,7 |
| Corona galattica | 2189 | 0,94 | 31% | 0,99 | −0,3 |
| Impero commerciale | 2112 | 0,92 | 46% | 0,98 | −0,6 |
| Egemonia militare | 2136 | 0,91 | 46% | 0,93 | −2,4 |
| Grande flotta | 2174 | 0,89 | 70% | 0,95 | −1,7 |
| Culla della civiltà | 2143 | 0,84 | 42% | 0,95 | −1,6 |
| Custodi della natura | 2164 | 0,81 | 41% | 0,95 | −1,8 |
| Trionfo diplomatico | 2223 | 0,81 | 40% | 0,87 | −4,4 ** |
| Espansione | 2212 | 0,80 | 40% | 0,90 | −3,5 ** |
| Rinascimento | 2122 | 0,77 | 39% | 0,92 | −2,6 |
| Fortezza orbitale | 2106 | 0,70 | 57% | 0,93 | −2,5 |
| Primo contatto | 2080 | 0,55 | 27% | 0,87 | −4,5 ** |
| Impero minore | 2194 | 0,48 | 24% | 0,85 | −5,4 ** |

_36000 partite in 542 secondi._
