# Analisi di bilanciamento

36.000 partite simulate fra bot, per capire dove il gioco è sbilanciato prima di provarlo dal vivo. Le tabelle
complete sono in [risultati.md](risultati.md); qui ci sono le conclusioni e le proposte. **Le regole non sono state
toccate:** le varianti sono state provate solo nella simulazione.

Un limite da tenere presente: i bot non giocano come le persone. Guardano solo le 2 mosse del proprio turno, non
fanno piani a lungo termine e usano le carte con regole fisse (SPEC §11). I numeri dicono dove guardare, non danno
verdetti.

## In breve

1. **Chi comincia è avvantaggiato, e lo è di più quanto meglio si gioca.** È il problema principale.
2. **Il cuore del gioco funziona:** non lasciare pianeti agli avversari conta moltissimo. Però se tutti giocano in
   difesa la partita si inceppa.
3. **Le armate contano poco:** un pianeta difeso da 1 armata del fondatore non si può più conquistare.
4. **I pianeti da 4-5 PV si colonizzano di rado, e quelli da 1 PV non sono più facili di quelli da 2.**
5. **Alcune carte sono fuori misura:** Segreto di stato ed Equilibrio politico sono forti; Impero minore e Primo
   contatto fanno punti una volta su quattro.
6. **Non fanno differenza:** il mazzo completo invece del ridotto, e un round in più a 4 giocatori.

## 1. L'ordine di turno

Quota di vittorie per posto (senza vantaggi sarebbe 50% a 2, 33% a 3, 25% a 4):

| | 1º | 2º | 3º | 4º |
|---|---:|---:|---:|---:|
| 2 giocatori, bot del gioco | 54% | 46% | | |
| 2 giocatori, tutti difensivi | **66%** | 34% | | |
| 3 giocatori, bot del gioco | 39% | 33% | 28% | |
| 3 giocatori, tutti difensivi | **50%** | 30% | 20% | |
| 4 giocatori, bot del gioco | 31% | 28% | 22% | 20% |
| 4 giocatori, tutti difensivi | **42%** | 26% | 21% | **10%** |

Il margine di errore è di 2-3 punti: le differenze sono reali. Lo spareggio a favore di chi gioca più tardi non
basta a compensare.

La causa probabile: all'inizio tutti gli indicatori sono a 3, e da lì molti pianeti sono a 1-2 passi. Il primo
giocatore sceglie per primo nel Mercato iniziale (nel primo round si colonizza quasi a ogni turno), poi può
chiudere la strada agli altri. Il pianeta Pondravica (3 PV, MIL=3 SCI=3 NAT=3) è addirittura già soddisfatto alla
partenza.

Correzioni provate nella simulazione:

| Variante | 2 giocatori | 3 giocatori | 4 giocatori |
|---|---|---|---|
| nessuna | 54 / 46 | 39 / 33 / 28 | 31 / 28 / 22 / 20 |
| il posto k parte con k carte Storia | 55 / 45 | 40 / 33 / 27 | 27 / 29 / 24 / 21 |
| il primo giocatore muove 1 solo indicatore nel primo turno | 46 / 54 | 30 / 40 / 30 | 21 / 31 / 25 / 23 |
| +1 PV a fine partita per ogni posto dopo il primo | 49 / 51 | 30 / 33 / 36 | 20 / 24 / 25 / 31 |

- **Carte di partenza:** a 2 e 3 giocatori non cambiano nulla; a 4 aiutano un poco (lo scarto fra il posto più
  fortunato e il meno fortunato scende da 12 a 8 punti).
- **Primo turno con 1 mossa:** sposta il vantaggio dal primo al secondo giocatore, senza eliminarlo.
- **Compensazione in PV** (il 2º giocatore prende 1 PV a fine partita, il 3º 2, il 4º 3): è la più efficace. A 2
  giocatori rende la partita pari; a 3 il vantaggio passa di poco all'ultimo; a 4 esagera. Fra giocatori difensivi,
  dove il vantaggio del primo è più forte, funziona molto bene a 3 e 4 giocatori (38 / 31 / 30 e 27 / 25 / 25 / 23)
  e a 2 non basta (59 / 41; con 2 PV per posto diventa 51 / 49). La misura giusta dipende da quanto bene si gioca,
  quindi va tarata nelle partite vere: 1 PV per posto è un buon punto di partenza.
- **Non provata:** far cambiare il primo giocatore a ogni round (a 2 giocatori su 8 round, ognuno comincia 4 volte).
  È la correzione più comune nei giochi di questo tipo, ma per provarla va cambiato il motore.

## 2. Non fare regali: il cuore del gioco funziona

Ho fatto giocare un bot **difensivo**: identico a quello del gioco, ma quando muove gli indicatori evita di
lasciare al giocatore successivo un pianeta raggiungibile con le sue 2 mosse.

| | Atteso | Vittorie del difensivo |
|---|---:|---:|
| contro 1 bot | 50% | **72%** |
| contro 2 bot | 33% | **44%** |
| contro 3 bot | 25% | **30%** |

L'idea su cui si regge il gioco (muovendo gli indicatori per te li muovi anche per gli altri) quindi c'è, e chi la
sfrutta vince molto di più. Il bot del gioco la sfrutta poco: tiene conto solo dei pianeti che lascia già
colonizzabili, che sono rari, e non di quelli che lascia a 1-2 passi.

Il rovescio: quando **tutti** giocano in difesa, la partita si inceppa.

| | PV del vincitore | Turni a vuoto | Partite povere (vincitore ≤ 5 PV) |
|---|---:|---:|---:|
| 2 giocatori, bot del gioco | 22,0 | 6% | 0,4% |
| 2 giocatori, tutti difensivi | 13,4 | 17% | 6,9% |
| 4 giocatori, bot del gioco | 15,9 | 14% | 0,5% |
| 4 giocatori, tutti difensivi | 9,7 | 27% | 10,5% |

Un «turno a vuoto» è un turno in cui in Fase B non c'è nulla da colonizzare né dove schierare, e si pesca soltanto.
Il Mercato non si rinnova finché qualcuno non colonizza, quindi può restare bloccato su tessere difficili: con il
bot del gioco succede di rado, fra giocatori attenti succederebbe spesso.

Ho provato un Mercato che a fine round scarta la tessera rimasta più a lungo: i punteggi salgono e le partite
povere spariscono, ma il vantaggio del primo giocatore peggiora (a 2 giocatori 64 / 36), perché la tessera nuova
arriva proprio prima del suo turno. Un rinnovo diverso (per esempio: chi passa la Fase B senza azioni può scartare
una tessera del Mercato) sarebbe da provare.

## 3. Le armate contano poco

In media si schierano 6-7 armate a partita, su 12 a testa, e alla fine solo l'1% dei pianeti è controllato da chi
non l'ha fondato. Non dipende dai bot, ma da una regola: la forza del fondatore è 1 (l'omino) più le sue armate,
nessuno può mettere più di 2 armate su un pianeta e la parità va al fondatore. Quindi **un fondatore con 1 armata
non si può più scalzare**. Per conquistare serve un fondatore senza armate e 2 schieramenti, ciascuno con il pianeta
giocabile nella Configurazione del momento.

Di conseguenza la regola «fra i presenti, armate massime meno minime non oltre 4» (SPEC §7.4) non scatta mai: con al
massimo 2 armate a testa la differenza non supera 2.

Possibili correzioni, da provare (servono modifiche al motore):

- 3 armate per giocatore su ogni pianeta, invece di 2;
- la parità va a chi ha più armate, e solo dopo al fondatore;
- l'omino conta per il punteggio ma non per la forza.

## 4. I pianeti

| PV | Pianeti | Configurazioni valide | Colonizzato, quando compare nel Mercato |
|---:|---:|---:|---:|
| 1 | 7 | 6,3% | 79% |
| 2 | 9 | 8,4% | 78% |
| 3 | 12 | 1,9% | 66% |
| 4 | 6 | 0,4% | 36% |
| 5 | 2 | 0,03% | 15% |

«Configurazioni valide»: quante delle 15.625 combinazioni possibili dei sei indicatori soddisfano il pianeta.

- **I pianeti da 1 PV sono un cattivo affare:** partono più vicini (1 passo dal via invece di 2), ma in generale
  sono più difficili da soddisfare di quelli da 2 PV, perché 10 requisiti su 14 sono di uguaglianza (=) invece che
  di soglia (≥, ≤). Alla fine si colonizzano quanto quelli da 2 PV (79% contro 78%) e valgono la metà. Si potrebbe
  trasformare in soglia un requisito per ciascuno, oppure alzarli a 2 PV.
- **I pianeti da 5 PV quasi non si giocano:** Verusk viene colonizzato nel 9% delle partite in cui compare, Grovak
  nel 21%. Hanno 5 requisiti tutti di uguaglianza: trasformarne uno o due in soglia li renderebbe raggiungibili.
- Anche Selentia e Ovrida (4 PV) restano intorno al 21%.

## 5. Le carte

Le misure dipendono da come il bot usa le carte, quindi valgono soprattutto per le carte che si giocano senza
scelte difficili.

- **Segreto di stato** è la SUBITO più forte: rivelata vale 2 PV invece dell'1 di una carta coperta, e chi l'ha avuta
  vince il 25% in più della media.
- **Equilibrio politico** (FINE PARTITA, 3 PV con pianeti controllati su 4 tracciati diversi) fa punti nell'84% dei
  casi, con 2,5 PV medi: è troppo facile per il valore che dà. Si potrebbe chiedere 5 tracciati, o scendere a 2 PV.
- **Impero minore** (24%) e **Primo contatto** (27%) fanno punti di rado: chi le tiene vince il 13-15% in meno
  della media. Si potrebbe abbassare la soglia (2 pianeti minori invece di 3; presenza su 4 pianeti invece di 5).
- **Cinque carte SUBITO il bot non le gioca mai:** Trasferimento di truppe, Spionaggio, Sussidi, Riforma e Vertice
  galattico. Non è un errore del codice: la tabella di SPEC §11.4 non dice quando rivelarle, e dove non dice nulla
  il bot non rivela. Per queste carte le misure non dicono niente, e contro il bot sono come carte da 1 PV.

## 6. Cosa non fa differenza

- **Mazzo completo o ridotto:** punteggi e ritmo restano uguali; il vantaggio del primo giocatore è simile.
- **6 round a 4 giocatori:** il vincitore passa da 15,9 a 18,0 PV e i turni a vuoto scendono un poco, ma il
  vantaggio del primo giocatore resta identico. È una scelta di durata, non di equilibrio.
- **Il numero di giocatori:** a 4 si fanno meno punti (vincitore 16 PV contro 22 a 2) perché ognuno gioca meno turni
  (5 invece di 8); per turno giocato i PV sono simili.

## Proposte, in ordine

1. **Ordine di turno:** provare dal vivo la compensazione di 1 PV per ogni posto dopo il primo (nel sito basta
   aggiungerla al punteggio). In alternativa, implementare e misurare il primo giocatore che cambia a ogni round.
2. **Armate:** decidere se la conquista deve contare di più; se sì, provare una delle tre correzioni del punto 3.
3. **Pianeti:** ritoccare i requisiti dei pianeti da 1 PV e da 5 PV.
4. **Carte:** ritoccare Equilibrio politico, Impero minore e Primo contatto.
5. **Bot:** dare al bot le regole per le cinque carte che non gioca e la valutazione difensiva. Diventerebbe un
   avversario più forte, e le prossime misure sarebbero più vicine al gioco fra persone.

## Come rifare l'analisi

```bash
npm run bilanciamento                    # circa 9 minuti, riscrive analisi/risultati.md
npm run bilanciamento -- --partite 300   # prova veloce
```

Lo script è [bilanciamento.ts](bilanciamento.ts). Usa il motore e il bot del gioco così come sono; le varianti di
regola le applica ritoccando lo stato della partita fra un comando e l'altro.
