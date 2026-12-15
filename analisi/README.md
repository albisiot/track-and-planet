# Analisi di bilanciamento

36.000 partite simulate fra bot, per capire dove il gioco è sbilanciato prima di provarlo dal vivo. Le tabelle
complete sono in [risultati.md](risultati.md); qui ci sono le conclusioni e le proposte. **Le regole non sono state
toccate:** le varianti sono state provate solo nella simulazione.

I numeri vengono dal bot attuale (15 dicembre 2026, sera), più forte di quello della prima analisi: guarda tutte
le mosse del turno, quando colonizza evita di lasciare pianeti al giocatore successivo e decide quando rivelare
ogni carta confrontando il turno con e senza la carta (SPEC §11). Non fa però piani oltre il proprio turno: i
numeri dicono dove guardare, non danno verdetti. La prima analisi, fatta col bot precedente, è nella storia del
repository (commit `2d042e6`); dove serve, qui sotto i due bot sono messi a confronto.

## In breve

1. **Chi comincia è avvantaggiato, e lo è di più quanto meglio si gioca.** Col bot più forte, a 2 giocatori il
   primo vince il 60% delle partite. È il problema principale.
2. **Il cuore del gioco funziona:** non lasciare pianeti agli avversari conta moltissimo. Se però tutti
   bloccano sempre, la partita si inceppa; difendere solo quando si colonizza la tiene viva.
3. **Le armate contano poco:** un pianeta difeso da 1 armata del fondatore non si può più conquistare.
4. **I pianeti da 4-5 PV si colonizzano di rado, e quelli da 1 PV non sono più facili di quelli da 2.**
5. **Alcune carte sono fuori misura:** Colpo di stato, Propaganda, Riforma ed Elezioni anticipate, usate bene,
   sono le più forti; Equilibrio politico è troppo facile; più di metà delle carte FINE PARTITA vale meno di una
   SUBITO tenuta coperta.
6. **Non fanno differenza:** il mazzo completo invece del ridotto, e un round in più a 4 giocatori.

## 1. L'ordine di turno

Quota di vittorie per posto (senza vantaggi sarebbe 50% a 2, 33% a 3, 25% a 4):

| | 1º | 2º | 3º | 4º |
|---|---:|---:|---:|---:|
| 2 giocatori, bot attuale | **60%** | 40% | | |
| 2 giocatori, bot attuale senza difesa | 53% | 47% | | |
| 2 giocatori, bot precedente | 54% | 46% | | |
| 3 giocatori, bot attuale | **44%** | 30% | 26% | |
| 3 giocatori, bot attuale senza difesa | 37% | 36% | 28% | |
| 3 giocatori, bot precedente | 39% | 33% | 28% | |
| 4 giocatori, bot attuale | **35%** | 25% | 21% | 19% |
| 4 giocatori, bot attuale senza difesa | 30% | 24% | 26% | 21% |
| 4 giocatori, bot precedente | 31% | 28% | 22% | 20% |

Il margine di errore è di 2-3 punti: le differenze sono reali. Lo spareggio a favore di chi gioca più tardi non
basta a compensare. È la difesa a far crescere il vantaggio: chi gioca per primo prende il pianeta migliore del
Mercato iniziale e poi chiude la strada al secondo.

La causa di fondo: all'inizio tutti gli indicatori sono a 3, e da lì molti pianeti sono a 1-2 passi. Il primo
giocatore sceglie per primo nel Mercato iniziale (nel primo round si colonizza quasi a ogni turno), poi può
chiudere la strada agli altri. Il pianeta Pondravica (3 PV, MIL=3 SCI=3 NAT=3) è addirittura già soddisfatto alla
partenza.

Correzioni provate nella simulazione, col bot attuale:

| Variante | 2 giocatori | 3 giocatori | 4 giocatori |
|---|---|---|---|
| nessuna | 60 / 40 | 44 / 30 / 26 | 35 / 25 / 21 / 19 |
| il posto k parte con k carte Storia | 55 / 45 | 40 / 33 / 27 | 29 / 25 / 26 / 20 |
| il primo giocatore muove 1 solo indicatore nel primo turno | 48 / 52 | 32 / 38 / 30 | 23 / 31 / 25 / 21 |
| +1 PV a fine partita per ogni posto dopo il primo | 55 / 45 | 35 / 31 / 33 | 23 / 22 / 25 / 30 |
| +2 PV a fine partita per ogni posto dopo il primo | 50 / 50 | 27 / 30 / 42 | 15 / 18 / 26 / 41 |

- **Carte di partenza:** aiutano un poco a ogni numero di giocatori, ma non bastano (a 2 giocatori 55 / 45).
- **Primo turno con 1 mossa:** a 2 giocatori funziona quasi del tutto; a 3 e 4 sposta il vantaggio sul secondo.
- **Compensazione in PV** (il 2º giocatore prende k PV a fine partita, il 3º 2k, il 4º 3k): è la più efficace se
  la si tara sul numero di giocatori. **2 PV per posto a 2 giocatori** rendono la partita pari; **1 PV per posto a
  3** la rende quasi pari; a 4, 1 PV per posto esagera un poco a favore dell'ultimo (30%) ma resta meglio di nessuna
  correzione. Più si gioca bene, più compensazione serve: col bot senza difesa a 2 giocatori basta 1 PV (48 / 52).
  La misura giusta va quindi confermata nelle partite vere.
- **Non provata:** far cambiare il primo giocatore a ogni round (a 2 giocatori su 8 round, ognuno comincia 4 volte).
  È la correzione più comune nei giochi di questo tipo, ma per provarla va cambiato il motore.

## 2. Non fare regali: il cuore del gioco funziona

Il bot attuale **difende**: quando colonizza, fra le mosse che gliel'avrebbero permesso sceglie quelle che non
lasciano al giocatore successivo un pianeta migliore raggiungibile con le sue 2 mosse. Quanto vale, contro lo
stesso bot con la difesa spenta:

| | Atteso | Vittorie del bot con la difesa |
|---|---:|---:|
| contro 1 bot senza difesa | 50% | **67%** |
| contro 2 bot senza difesa | 33% | **40%** |
| contro 3 bot senza difesa | 25% | **28%** |

L'idea su cui si regge il gioco (muovendo gli indicatori per te li muovi anche per gli altri) quindi c'è, e chi la
sfrutta vince molto di più, soprattutto in due.

Il rovescio: se si blocca **sempre**, anche nei turni in cui non si prende nulla, la partita si inceppa. La prima
analisi l'aveva visto con un bot difensivo in ogni turno; il bot attuale difende solo quando colonizza, e le
partite restano vive:

| | PV del vincitore | Turni a vuoto | Partite povere (vincitore ≤ 5 PV) |
|---|---:|---:|---:|
| 2 giocatori, bot attuale | 20,8 | 9% | 0,3% |
| 2 giocatori, bot attuale senza difesa | 25,9 | 5% | 0,1% |
| 2 giocatori, difesa in ogni turno (prima analisi) | 13,4 | 17% | 6,9% |
| 2 giocatori, bot precedente | 22,0 | 6% | 0,4% |
| 4 giocatori, bot attuale | 15,7 | 17% | 0,5% |
| 4 giocatori, bot attuale senza difesa | 18,4 | 13% | 0,1% |
| 4 giocatori, difesa in ogni turno (prima analisi) | 9,7 | 27% | 10,5% |
| 4 giocatori, bot precedente | 15,9 | 14% | 0,5% |

Un «turno a vuoto» è un turno in cui in Fase B non c'è nulla da colonizzare né dove schierare, e si pesca soltanto.
Il Mercato non si rinnova finché qualcuno non colonizza, quindi può restare bloccato su tessere difficili.

Ho provato un Mercato che a fine round scarta la tessera rimasta più a lungo: i punteggi salgono e le partite
povere spariscono, ma il vantaggio del primo giocatore peggiora molto (a 2 giocatori 71 / 29), perché la tessera
nuova arriva proprio prima del suo turno. Un rinnovo diverso (per esempio: chi passa la Fase B senza azioni può
scartare una tessera del Mercato) sarebbe da provare.

### Il bot attuale contro quello precedente

Misurato a parte, con 500 partite per ciascun posto del bot nuovo:

| | Atteso | Vittorie del bot attuale | Suoi PV medi | PV medi del bot precedente |
|---|---:|---:|---:|---:|
| contro 1 bot precedente | 50% | **82%** | 22,4 | 16,2 |
| contro 2 bot precedenti | 33% | **56%** | 16,3 | 13,1 |
| contro 3 bot precedenti | 25% | **41%** | 13,1 | 11,0 |

Senza la difesa (solo l'uso delle carte e la valutazione dell'intero turno) il bot attuale vince già il 66%, 46%
e 37%. Tenere conto delle proprie carte FINE PARTITA nello scegliere i pianeti non porta differenze misurabili. Il
bot precedente, contro quello attuale, resta senza azioni nel 7% dei turni a 2 giocatori (6% fra bot precedenti):
la difesa toglie punti all'avversario più che turni.

## 3. Le armate contano poco

In media si schierano circa 7 armate a partita, su 12 a testa, e alla fine solo l'1-2% dei pianeti è controllato
da chi non l'ha fondato. Non dipende dai bot, ma da una regola: la forza del fondatore è 1 (l'omino) più le sue
armate, nessuno può mettere più di 2 armate su un pianeta e la parità va al fondatore. Quindi **un fondatore con 1
armata non si può più scalzare**. Per conquistare serve un fondatore senza armate e 2 schieramenti, ciascuno con il
pianeta giocabile nella Configurazione del momento.

Di conseguenza la regola «fra i presenti, armate massime meno minime non oltre 4» (SPEC §7.4) non scatta mai: con al
massimo 2 armate a testa la differenza non supera 2.

Possibili correzioni, da provare (servono modifiche al motore):

- 3 armate per giocatore su ogni pianeta, invece di 2;
- la parità va a chi ha più armate, e solo dopo al fondatore;
- l'omino conta per il punteggio ma non per la forza.

## 4. I pianeti

| PV | Pianeti | Configurazioni valide | Colonizzato, quando compare nel Mercato |
|---:|---:|---:|---:|
| 1 | 7 | 6,3% | 74% |
| 2 | 9 | 8,4% | 75% |
| 3 | 12 | 1,9% | 64% |
| 4 | 6 | 0,4% | 40% |
| 5 | 2 | 0,03% | 18% |

«Configurazioni valide»: quante delle 15.625 combinazioni possibili dei sei indicatori soddisfano il pianeta.

- **I pianeti da 1 PV sono un cattivo affare:** partono più vicini (1 passo dal via invece di 2), ma in generale
  sono più difficili da soddisfare di quelli da 2 PV, perché 10 requisiti su 14 sono di uguaglianza (=) invece che
  di soglia (≥, ≤). Alla fine si colonizzano quanto quelli da 2 PV (74% contro 75%) e valgono la metà. Si potrebbe
  trasformare in soglia un requisito per ciascuno, oppure alzarli a 2 PV.
- **I pianeti da 5 PV quasi non si giocano:** Verusk viene colonizzato nel 14% delle partite in cui compare, Grovak
  nel 23%. Hanno 5 requisiti tutti di uguaglianza: trasformarne uno o due in soglia li renderebbe raggiungibili.
- Anche Selentia e Ovrida (4 PV) restano intorno al 25%.

## 5. Le carte

Le misure dipendono da come il bot usa le carte. Il bot attuale rivela una carta quando il turno, con la carta,
vale più del punto che la carta varrebbe tenuta coperta: le gioca tutte, e le carte che cambiano i tracciati le
usa nel momento giusto.

- **Le carte sui tracciati sono le più forti:** chi riceve Colpo di stato vince il 40% in più della media,
  Propaganda il 29%, Elezioni anticipate il 27%, Riforma il 25%, Rivoluzione il 21%. Col bot precedente sembravano
  normali perché le giocava solo quando nessun pianeta era colonizzabile. Colpo di stato (scambia due indicatori)
  è la candidata principale a un ritocco.
- **Segreto di stato** resta forte: rivelata vale 2 PV invece dell'1 di una carta coperta, e chi l'ha avuta vince il
  15% in più della media.
- **Equilibrio politico** (FINE PARTITA, 3 PV con pianeti controllati su 4 tracciati diversi) fa punti nell'81% dei
  casi, con 2,4 PV medi: è troppo facile per il valore che dà. Si potrebbe chiedere 5 tracciati, o scendere a 2 PV.
- **10 carte FINE PARTITA su 18 valgono in media meno di 1 PV**, cioè meno di una carta SUBITO tenuta coperta:
  Impero minore (fa punti nel 21% dei casi), Espansione (33%), Primo contatto (34%), le sei carte «2 pianeti con un
  requisito di un certo tracciato» (38-46%) e Fortezza orbitale. Chi le tiene vince quasi sempre meno della media,
  fino al 19% in meno. Si potrebbero abbassare le soglie (2 pianeti minori invece di 3; presenza su 4 pianeti
  invece di 5; 3 omini invece di 4).
- **Deboli anche fra le SUBITO:** Blocco navale e Trattato segreto (chi le riceve vince il 12-13% in meno della
  media). Per Spionaggio e Sussidi il confronto inganna: il bot le rivela proprio quando il turno va male (mano
  piena, nessuna azione possibile), quindi chi le rivela vince meno anche se la carta in sé non fa danni.

## 6. Cosa non fa differenza

- **Mazzo completo o ridotto:** punteggi e ritmo restano uguali; il vantaggio del primo giocatore è simile.
- **6 round a 4 giocatori:** il vincitore passa da 15,7 a 18,0 PV e i turni a vuoto scendono un poco, ma il
  vantaggio del primo giocatore resta quasi identico. È una scelta di durata, non di equilibrio.
- **Il numero di giocatori:** a 4 si fanno meno punti (vincitore 16 PV contro 21 a 2) perché ognuno gioca meno turni
  (5 invece di 8); per turno giocato i PV sono simili.

## Proposte, in ordine

1. **Ordine di turno:** provare dal vivo la compensazione in PV, 2 PV per posto a 2 giocatori e 1 PV per posto a 3 e
   4 (nel sito basta aggiungerla al punteggio). In alternativa, implementare e misurare il primo giocatore che
   cambia a ogni round.
2. **Carte:** ritoccare Colpo di stato ed Equilibrio politico; abbassare le soglie delle carte FINE PARTITA più
   deboli.
3. **Armate:** decidere se la conquista deve contare di più; se sì, provare una delle tre correzioni del punto 3.
4. **Pianeti:** ritoccare i requisiti dei pianeti da 1 PV e da 5 PV.
5. **Bot:** il prossimo passo sarebbe la gestione della mano. Oggi, al limite di mano, scarta le SUBITO prima delle
   FINE PARTITA, mentre i numeri del punto 5 dicono che più di metà delle FINE vale meno di una SUBITO coperta.

## Come rifare l'analisi

```bash
npm run bilanciamento                    # circa 11 minuti, riscrive analisi/risultati.md
npm run bilanciamento -- --partite 300   # prova veloce
```

Lo script è [bilanciamento.ts](bilanciamento.ts). Usa il motore e il bot del gioco così come sono; le varianti di
regola le applica ritoccando lo stato della partita fra un comando e l'altro.
