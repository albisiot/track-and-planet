# Analisi di bilanciamento

81.000 partite simulate fra bot, da 2 a 8 giocatori, per capire dove il gioco è sbilanciato prima di provarlo dal
vivo. Le tabelle complete sono in [risultati.md](risultati.md); qui ci sono le conclusioni e le proposte. Le varianti
che non sono nel sito sono state provate solo nella simulazione.

I numeri vengono dal gioco attuale (16 dicembre 2026): 72 pianeti, 92 carte Storia, da 2 a 8 giocatori, e il bot del
livello Difficile. Il bot guarda tutte le mosse del turno; quando colonizza evita di lasciare pianeti al giocatore
successivo; decide quando rivelare ogni carta confrontando il turno con e senza la carta; al limite di mano scarta la
carta che vale meno da qui a fine partita (SPEC §11). Non fa però piani oltre il proprio turno: i numeri dicono dove
guardare, non danno verdetti. Le analisi precedenti, con 36 pianeti, 46 carte e al massimo 4 giocatori, sono nella
storia del repository.

## In breve

1. **Chi comincia è avvantaggiato, e lo è di più quanto meglio si gioca.** A 2 giocatori il primo vince il 58%
   delle partite, a 8 il 20% invece del 12,5%. È il problema principale. A 2 giocatori lo risolve far ruotare chi
   comincia; **da 3 a 8 giocatori lo risolvono le carte di partenza.** La compensazione in PV va bene a 2 e 3
   giocatori, poi esagera. Nel sito sono tutte e tre varianti facoltative, e la schermata iniziale consiglia quella
   giusta.
2. **Il cuore del gioco funziona:** non lasciare pianeti agli avversari conta moltissimo, soprattutto in due.
3. **Le armate contano poco:** un pianeta difeso da 1 armata del fondatore non si può più conquistare.
4. **I pianeti da 4-5 PV si colonizzano di rado, e quelli da 1 PV non sono più facili di quelli da 2.** Vale per i
   pianeti originali come per quelli nuovi: i 36 nuovi si comportano come gli originali dello stesso valore.
5. **Le carte che cambiano i tracciati sono le più forti**, comprese tre nuove (Sbarco, Ribaltone, Rimpasto).
   Equilibrio politico è troppo facile e tre carte FINE PARTITA originali hanno soglie troppo alte. Le carte FINE
   PARTITA nuove sono state ritoccate e ora valgono quanto le originali.
6. **In tanti la partita regge:** da 5 a 8 giocatori il vincitore fa circa 13 PV e il Mercato non resta mai vuoto,
   ma un turno su quattro passa senza nulla da colonizzare.
7. **Non fanno differenza:** il mazzo completo invece del ridotto, e un round in più a 4 giocatori.

## 1. L'ordine di turno

Quota di vittorie per posto, in percentuale (senza vantaggi ogni posto vincerebbe 1/n delle partite):

| Giocatori | Atteso | Vittorie per posto |
|---|---:|---|
| 2 | 50 | **58** / 42 |
| 3 | 33 | **43** / 30 / 27 |
| 4 | 25 | **35** / 27 / 18 / 19 |
| 5 | 20 | **32** / 21 / 18 / 15 / 14 |
| 6 | 17 | **25** / 19 / 17 / 14 / 13 / 13 |
| 7 | 14 | **22** / 16 / 15 / 13 / 13 / 10 / 10 |
| 8 | 12,5 | **20** / 15 / 14 / 11 / 10 / 10 / 10 / 10 |

Il margine di errore è di 2 punti: le differenze sono reali. Lo spareggio a favore di chi gioca più tardi non basta
a compensare. È la difesa a far crescere il vantaggio: col bot senza difesa a 2 giocatori il primo vince il 53%, a 4
il 28%. Chi gioca per primo prende il pianeta migliore del Mercato iniziale e poi chiude la strada al secondo.

La causa di fondo: all'inizio tutti gli indicatori sono a 3, e da lì molti pianeti sono a 1-2 passi. Il primo
giocatore sceglie per primo nel Mercato iniziale (nel primo round si colonizza quasi a ogni turno), poi può
chiudere la strada agli altri. Pondravica (3 PV, MIL=3 SCI=3 NAT=3) è addirittura già soddisfatto alla partenza;
nessuno dei pianeti nuovi lo è.

### Le correzioni a confronto

«Scarto»: differenza, in punti percentuali, fra il posto più fortunato e il meno fortunato. Più è basso, meglio è.

| Giocatori | Nessuna | Carte di partenza | Chi comincia ruota | +1 PV per posto |
|---|---:|---:|---:|---:|
| 2 | 16,7 | 11,6 | **5,6** | **4,4** |
| 3 | 16,3 | **0,9** | 8,9 | 6,0 |
| 4 | 16,6 | **3,6** | 7,4 | 11,2 |
| 5 | 18,4 | **4,6** | 13,0 | 12,6 |
| 6 | 12,0 | **6,6** | 13,1 | 20,7 |
| 7 | 11,5 | **6,1** | 11,5 | 23,1 |
| 8 | 10,8 | **7,1** | 13,3 | 24,9 |

Il dettaglio da 2 a 4 giocatori, con anche le varianti che non sono nel sito:

| Variante | 2 giocatori | 3 giocatori | 4 giocatori |
|---|---|---|---|
| nessuna | 58 / 42 | 43 / 30 / 27 | 35 / 27 / 18 / 19 |
| carte di partenza (il posto k parte con k carte) | 56 / 44 | **34 / 33 / 33** | **25 / 26 / 23 / 26** |
| chi comincia ruota a ogni round | **53 / 47** | 38 / 34 / 29 | 27 / 26 / 27 / 20 |
| +1 PV a fine partita per ogni posto dopo il primo | **52 / 48** | 33 / 30 / 36 | 21 / 23 / 23 / 32 |
| +2 PV a fine partita per ogni posto dopo il primo | 45 / 55 | 24 / 29 / 46 | 11 / 18 / 25 / 46 |
| chi comincia ruota, più 1 PV per posto | 46 / 54 | 28 / 34 / 39 | 16 / 23 / 30 / 31 |
| il primo giocatore muove 1 solo indicatore nel primo turno | 43 / 57 | 29 / 38 / 32 | 20 / 33 / 25 / 23 |

- **Carte di partenza** (SPEC §5.6: il 2º giocatore parte con 1 carta, il 3º con 2, dal 4º in poi con 3). A 2
  giocatori non bastano, ma da 3 a 8 sono la correzione migliore. A 3 e 4 giocatori la partita diventa pari. Da 5 a
  8 lo scarto scende a circa 6 punti, con un leggero vantaggio per gli ultimi: a 8 giocatori i primi due vincono
  l'8-9% delle partite, gli ultimi due il 15-16%. Con tante carte in gioco le partite sono anche un po' più ricche
  (vincitore da 13 a 15 PV, turni a vuoto dal 26 al 22% a 8 giocatori).
- **Chi comincia ruota** (SPEC §5.5). **A 2 giocatori è la correzione migliore, alla pari con la compensazione:**
  53 / 47 contro 52 / 48, una differenza dentro il margine di errore. Ma la rotazione vale allo stesso modo col bot
  senza difesa (52 / 48), mentre 1 PV per posto lì esagera (47 / 53): la compensazione giusta cambia con la bravura
  dei giocatori, la rotazione no. In più le partite si fanno più ricche (vincitore da 19,8 a 23,5 PV): giocando due
  turni di fila si può preparare la Configurazione e colonizzare. Da 3 giocatori in su aiuta meno, perché il primo
  round, quello in cui si colonizza di più, lo apre comunque il posto 1. Da 5 giocatori in su, con 4 round,
  cominciano un round solo i primi quattro posti: i primi tre vincono il doppio degli ultimi.
- **Compensazione in PV** (SPEC §10.1). È la più semplice. **1 PV per posto** rende la partita quasi pari a 2
  giocatori (52 / 48) e a 3 (33 / 30 / 36). A 4 favorisce già l'ultimo (32%); da 5 giocatori in su lo favorisce
  troppo, perché all'ultimo posto i PV di compensazione diventano tanti in partite da 13 PV (a 8 giocatori
  l'ultimo vince il 29% delle partite, il primo il 5%). 2 PV per posto sono troppi.
- **Primo turno con 1 mossa:** sposta il vantaggio sul secondo giocatore.
- **Più varianti insieme** esagerano a favore degli ultimi: meglio usarne una sola.

## 2. Non fare regali: il cuore del gioco funziona

Il bot **difende**: quando colonizza, fra le mosse che gliel'avrebbero permesso sceglie quelle che non lasciano al
giocatore successivo un pianeta migliore raggiungibile con le sue 2 mosse. Quanto vale, contro lo stesso bot con la
difesa spenta:

| | Atteso | Vittorie del bot con la difesa |
|---|---:|---:|
| contro 1 bot senza difesa | 50% | **66%** |
| contro 2 bot senza difesa | 33% | **41%** |
| contro 3 bot senza difesa | 25% | **31%** |

L'idea su cui si regge il gioco (muovendo gli indicatori per te li muovi anche per gli altri) quindi c'è, e chi la
sfrutta vince di più, soprattutto in due. In tanti conta meno: fra il tuo turno e quello del giocatore che
blocchi ne passano altri, che cambiano la Configurazione.

La difesa toglie punti a tutti, ma le partite restano vive:

| | PV del vincitore | Turni a vuoto | Partite povere (vincitore ≤ 5 PV) |
|---|---:|---:|---:|
| 2 giocatori | 19,8 | 8% | 0,1% |
| 2 giocatori, senza difesa | 25,7 | 5% | 0,0% |
| 4 giocatori | 14,8 | 16% | 0,4% |
| 4 giocatori, senza difesa | 17,8 | 12% | 0,2% |
| 8 giocatori | 13,3 | 26% | 0,3% |
| 8 giocatori, senza difesa | 15,7 | 21% | 0,0% |

Un «turno a vuoto» è un turno in cui in Fase B non c'è nulla da colonizzare né dove schierare, e si pesca soltanto.
Il Mercato non si rinnova finché qualcuno non colonizza, quindi può restare bloccato su tessere difficili. Un
Mercato che a fine round scarta la tessera rimasta più a lungo alza i punteggi, ma peggiora molto il vantaggio del
primo giocatore (a 2 giocatori 73 / 27), perché la tessera nuova arriva proprio prima del suo turno.

### Il bot attuale contro quello precedente

Misurato con i 36 pianeti e le 46 carte originali, 500 partite per ciascun posto del bot nuovo: contro 1, 2 e 3 bot
precedenti il bot attuale vince l'86%, il 61% e il 46% delle partite (atteso 50%, 33% e 25%). Quasi tutto il guadagno
viene dall'uso delle carte, dalla valutazione dell'intero turno e dalla difesa; la gestione della mano aggiunge
circa 1 PV a partita.

## 3. Le armate contano poco

Si schierano da 7 a 11 armate a partita (su 12 a testa), le conquiste sono meno di mezza a partita e alla fine solo
l'1-3% dei pianeti è controllato da chi non l'ha fondato. Non dipende dai bot, ma da una regola: la forza del
fondatore è 1 (l'omino) più le sue armate, nessuno può mettere più di 2 armate su un pianeta e la parità va al
fondatore. Quindi **un fondatore con 1 armata non si può più scalzare**, se non con le carte (Espropriazione,
Rivolta coloniale, Resistenza, Sbarco). La regola «fra i presenti, armate massime meno minime non oltre 4» (SPEC
§7.4) non scatta mai.

Possibili correzioni, da provare (servono modifiche al motore):

- 3 armate per giocatore su ogni pianeta, invece di 2;
- la parità va a chi ha più armate, e solo dopo al fondatore;
- l'omino conta per il punteggio ma non per la forza.

## 4. I pianeti

| PV | Pianeti | Configurazioni valide | Colonizzato, quando compare nel Mercato | originali | nuovi |
|---:|---:|---:|---:|---:|---:|
| 1 | 14 | 6,6% | 75% | 76% | 75% |
| 2 | 18 | 7,3% | 78% | 79% | 77% |
| 3 | 24 | 2,1% | 68% | 68% | 68% |
| 4 | 12 | 0,4% | 47% | 44% | 50% |
| 5 | 4 | 0,08% | 23% | 22% | 23% |

«Configurazioni valide»: quante delle 15.625 combinazioni possibili dei sei indicatori soddisfano il pianeta. I
pianeti nuovi sono stati costruiti per comportarsi come gli originali dello stesso valore, e infatti si colonizzano
quanto loro.

- **I pianeti da 1 PV sono un cattivo affare:** partono più vicini (1 passo dal via invece di 2), ma sono più
  difficili da soddisfare di quelli da 2 PV, perché quasi tutti i loro requisiti sono di uguaglianza (=) invece che
  di soglia (≥, ≤). Si colonizzano quanto quelli da 2 PV e valgono la metà. Si potrebbe trasformare in soglia un
  requisito per ciascuno, oppure alzarli a 2 PV.
- **I pianeti da 5 PV quasi non si giocano:** Verusk viene colonizzato nel 17% delle partite in cui compare,
  Marazzurra nel 22%, Elmara nel 23%, Grovak nel 28%. Trasformare in soglia uno o due requisiti li renderebbe
  raggiungibili. Anche Selentia e Ovrida (4 PV) restano intorno al 30%.

## 5. Le carte

Le misure dipendono da come il bot usa le carte: rivela una carta quando il turno, con la carta, vale più del punto
che la carta varrebbe tenuta coperta, e al limite di mano scarta quella che vale meno da qui a fine partita.

- **Le carte sui tracciati sono le più forti:** chi riceve Colpo di stato vince il 61% in più della media, Sbarco il
  51%, Ribaltone il 46%, Propaganda e Rimpasto il 44%, Elezioni anticipate il 43%, Ambasciata galattica il 39%.
  Colpo di stato (scambia due indicatori) resta la candidata principale a un ritocco.
- **Le carte nuove, nel complesso, valgono quanto le originali:** chi riceve una SUBITO nuova vince in media il 3%
  in più della media, con una originale il 5%.
- **Alcune carte il bot non le gioca quasi mai:** Veto, Lobby, Amnistia, Crisi di governo, Polarizzazione, Rivolta
  coloniale, Trasferimento di truppe e Prelazione sono rivelate in meno del 5% dei casi in cui il bot le ha. Per
  Veto, Lobby e Crisi il bot non sa valutare il blocco per il turno dopo; quando le rivela, chi le gioca vince più
  della media. Su queste carte servono partite vere.
- **Deboli:** Blocco navale e Sabotaggio (chi le riceve vince il 19% e il 10% in meno della media). Per Tributo,
  Ritirata forzata, Sussidi e Spionaggio il confronto inganna: il bot le rivela proprio quando sta andando male (ha
  meno pianeti degli altri, o nessuna azione possibile), quindi chi le rivela vince meno anche se la carta in sé
  aiuta.
- **Equilibrio politico** (FINE PARTITA, 3 PV con pianeti controllati su 4 tracciati diversi) fa punti nel 71% dei
  casi, con 2,1 PV medi: è troppo facile per il valore che dà. Si potrebbe chiedere 5 tracciati, o scendere a 2 PV.
- **Le carte FINE PARTITA nuove sono state ritoccate.** Nella prima misura 9 delle 18 carte nuove valevano in
  media meno di 0,5 PV a carta tenuta (Invasore faceva punti solo nel 6% dei casi), e in media una FINE nuova
  valeva 0,6 PV contro 0,8 delle originali. Con soglie e premi più bassi (SPEC §9.1) ora le nuove valgono fra 0,6
  e 1,3 PV, in media 0,9.
- **Restano difficili tre carte FINE PARTITA originali:** Impero minore, Primo contatto ed Espansione fanno punti
  nel 13-15% dei casi e valgono in media 0,25-0,3 PV, meno di una SUBITO tenuta coperta (1 PV). Si potrebbero
  abbassare le soglie (2 pianeti minori invece di 3; presenza su 4 pianeti invece di 5; 3 omini invece di 4).
- **Rincorsa** fa punti spesso (1,3 PV medi), ma la tiene chi è indietro: è una carta di consolazione, e va bene
  così.

## 6. Da 5 a 8 giocatori

- **Punteggi:** il vincitore fa circa 13 PV, contro 19,8 a 2 giocatori e 14,8 a 4. Ognuno gioca solo 4 turni, ma
  in tanti si colonizza di più in totale (13 pianeti a partita a 8 giocatori), quindi i punti per turno restano
  simili.
- **Il Mercato regge:** con 72 pianeti nessuna partita è rimasta senza tessere e non serve rimescolare.
- **Più turni a vuoto:** dal 21% a 5 giocatori al 26% a 8. Fra un tuo turno e il successivo gli altri colonizzano
  e muovono molto, e le 4 tessere del Mercato cambiano spesso. Un Mercato da 5 tessere oltre i 6 giocatori sarebbe da
  provare.
- **Lo spareggio conta di più:** decide il 14-17% delle partite (contro il 6% a 2 giocatori).
- **Un bot solo contro bot casuali vince ancora il 93-96% delle partite:** anche in tanti, giocare bene conta.

## 7. Cosa non fa differenza

- **Mazzo completo o ridotto:** punteggi, ritmo e vantaggio del primo giocatore restano simili a ogni numero di
  giocatori.
- **6 round a 4 giocatori:** il vincitore passa da 14,8 a 16,5 PV, ma il vantaggio del primo giocatore resta quasi
  identico. È una scelta di durata, non di equilibrio.

## Proposte, in ordine

1. **Ordine di turno:** provare dal vivo **chi comincia ruota** a 2 giocatori e le **carte di partenza** da 3 a 8.
   Sono varianti del sito (opzioni avanzate) e del regolamento. Da 5 giocatori in su le carte di partenza
   favoriscono un poco gli ultimi: se dal vivo esagerano, si può provare a darne al massimo 2.
2. **Carte:** ritoccare Colpo di stato ed Equilibrio politico; abbassare le soglie di Impero minore, Primo
   contatto ed Espansione; provare dal vivo le carte che il bot non gioca quasi mai.
3. **Armate:** decidere se la conquista deve contare di più; se sì, provare una delle tre correzioni del punto 3.
4. **Pianeti:** ritoccare i requisiti dei pianeti da 1 PV e da 5 PV.
5. **Partite affollate:** provare un Mercato da 5 tessere da 6 giocatori in su.
6. **Bot:** il limite principale che resta è che non fa piani oltre il proprio turno (per esempio preparare i
   tracciati per il turno dopo, o usare bene i blocchi).

## Come rifare l'analisi

```bash
npm run bilanciamento                    # circa 50 minuti, riscrive analisi/risultati.md
npm run bilanciamento -- --partite 300   # prova veloce
```

Lo script è [bilanciamento.ts](bilanciamento.ts). Usa il motore e il bot del gioco così come sono; le varianti di
regola le applica ritoccando lo stato della partita fra un comando e l'altro.
