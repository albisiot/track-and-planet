# Analisi di bilanciamento

45.000 partite simulate fra bot, per capire dove il gioco è sbilanciato prima di provarlo dal vivo. Le tabelle
complete sono in [risultati.md](risultati.md); qui ci sono le conclusioni e le proposte. **Le regole non sono state
toccate:** le varianti sono state provate solo nella simulazione.

I numeri vengono dal bot attuale (15 dicembre 2026, sera; nel sito è il livello Difficile), più forte di quello
della prima analisi: guarda tutte le mosse del turno, quando colonizza evita di lasciare pianeti al giocatore
successivo, decide quando rivelare ogni carta confrontando il turno con e senza la carta e, al limite di mano,
scarta la carta che vale meno da qui a fine partita (SPEC §11). Non fa però piani oltre il proprio turno: i numeri
dicono dove guardare, non danno verdetti. La prima analisi, fatta col bot precedente, è nella storia del repository
(commit `2d042e6`); dove serve, qui sotto i due bot sono messi a confronto.

## In breve

1. **Chi comincia è avvantaggiato, e lo è di più quanto meglio si gioca.** Col bot più forte, a 2 giocatori il
   primo vince il 57% delle partite. È il problema principale. A 2 giocatori lo risolve far ruotare chi comincia,
   a 3 la compensazione di 1 PV per posto, a 4 dare carte Storia di partenza a chi gioca dopo. Nel sito sono tutte
   e tre varianti facoltative.
2. **Il cuore del gioco funziona:** non lasciare pianeti agli avversari conta moltissimo. Se però tutti
   bloccano sempre, la partita si inceppa; difendere solo quando si colonizza la tiene viva.
3. **Le armate contano poco:** un pianeta difeso da 1 armata del fondatore non si può più conquistare.
4. **I pianeti da 4-5 PV si colonizzano di rado, e quelli da 1 PV non sono più facili di quelli da 2.**
5. **Alcune carte sono fuori misura:** Colpo di stato, Propaganda, Riforma ed Elezioni anticipate, usate bene,
   sono le più forti; Equilibrio politico è troppo facile; molte carte FINE PARTITA hanno soglie troppo alte.
6. **Non fanno differenza:** il mazzo completo invece del ridotto, e un round in più a 4 giocatori.

## 1. L'ordine di turno

Quota di vittorie per posto (senza vantaggi sarebbe 50% a 2, 33% a 3, 25% a 4):

| | 1º | 2º | 3º | 4º |
|---|---:|---:|---:|---:|
| 2 giocatori, bot attuale | **57%** | 43% | | |
| 2 giocatori, bot attuale senza difesa | 54% | 46% | | |
| 2 giocatori, bot precedente | 54% | 46% | | |
| 3 giocatori, bot attuale | **42%** | 31% | 27% | |
| 3 giocatori, bot attuale senza difesa | 37% | 34% | 29% | |
| 3 giocatori, bot precedente | 39% | 33% | 28% | |
| 4 giocatori, bot attuale | **34%** | 25% | 21% | 20% |
| 4 giocatori, bot attuale senza difesa | 29% | 25% | 25% | 21% |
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
| nessuna | 57 / 43 | 42 / 31 / 27 | 34 / 25 / 21 / 20 |
| il posto k parte con k carte Storia | 55 / 45 | 35 / 32 / 34 | 21 / 23 / 27 / 29 |
| il primo giocatore muove 1 solo indicatore nel primo turno | 47 / 53 | 31 / 38 / 30 | 23 / 32 / 24 / 22 |
| +1 PV a fine partita per ogni posto dopo il primo | 52 / 48 | 33 / 32 / 35 | 22 / 22 / 24 / 32 |
| +2 PV a fine partita per ogni posto dopo il primo | 46 / 54 | 24 / 31 / 46 | 13 / 17 / 27 / 44 |
| chi comincia ruota a ogni round | **51 / 49** | 38 / 34 / 28 | 28 / 28 / 26 / 18 |
| chi comincia ruota, più 1 PV per posto | 46 / 54 | 29 / 35 / 36 | 18 / 24 / 29 / 29 |

Con la rotazione il «posto» è quello del primo round.

- **Carte di partenza:** a 2 giocatori non bastano (55 / 45); a 3 rendono la partita quasi pari; a 4 esagerano un
  poco a favore degli ultimi.
- **Primo turno con 1 mossa:** a 2 giocatori funziona quasi del tutto; a 3 e 4 sposta il vantaggio sul secondo.
- **Compensazione in PV** (il 2º giocatore prende k PV a fine partita, il 3º 2k, il 4º 3k): è la più semplice.
  **1 PV per posto** rende la partita quasi pari a 2 giocatori (52 / 48) e a 3 (33 / 32 / 35); a 4 esagera un poco
  a favore dell'ultimo (32%), ma resta meglio di nessuna correzione. 2 PV per posto sono troppi, salvo forse a 2
  giocatori (46 / 54): lì la misura giusta sta fra 1 e 2 PV. Più si gioca bene, più compensazione serve (col bot
  senza difesa, a 2 giocatori 1 PV esagera già: 48 / 52), quindi la misura va confermata nelle partite vere.
- **Chi comincia ruota** (SPEC §5.5: il round r comincia dal giocatore r − 1, a 2 giocatori chi chiude un round
  apre il successivo). Il risultato dipende molto dal numero di giocatori:
  - **a 2 giocatori è la correzione migliore:** 51 / 49, meglio di 1 PV per posto (52 / 48). E vale allo stesso
    modo comunque si giochi: col bot senza difesa dà ancora 51 / 49, mentre la compensazione giusta cambia con la
    bravura dei giocatori. In più le partite si fanno più ricche (il vincitore passa da 22,0 a 24,7 PV, i turni a
    vuoto scendono dal 9 al 6%): giocando due turni di fila si può preparare la Configurazione e colonizzare;
  - **a 3 giocatori aiuta, ma meno della compensazione:** 38 / 34 / 28 contro 33 / 32 / 35. Il primo round, quello
    in cui si colonizza di più, lo apre comunque il posto 1;
  - **a 4 giocatori non basta:** 28 / 28 / 26 / 18. Con 5 round il posto 1 comincia due volte (round 1 e 5) e il
    posto 4 una sola, e il posto 4 gioca per ultimo proprio nel primo e nell'ultimo round. Lo scarto fra i posti
    scende da 15 a 10 punti, quanto con 1 PV per posto, che però sbaglia nell'altro senso (l'ultimo al 32%);
  - **insieme alla compensazione** esagera a favore degli ultimi: meglio usarne una sola.

  A 4 giocatori la correzione più equilibrata fra quelle provate resta dare k carte Storia al posto k (21 / 23 / 27 /
  29, scarto 8 punti). Ora è anche questa una variante del sito (SPEC §5.6, «carte di partenza»), e la schermata
  iniziale la consiglia a 4 giocatori.

## 2. Non fare regali: il cuore del gioco funziona

Il bot attuale **difende**: quando colonizza, fra le mosse che gliel'avrebbero permesso sceglie quelle che non
lasciano al giocatore successivo un pianeta migliore raggiungibile con le sue 2 mosse. Quanto vale, contro lo
stesso bot con la difesa spenta:

| | Atteso | Vittorie del bot con la difesa |
|---|---:|---:|
| contro 1 bot senza difesa | 50% | **67%** |
| contro 2 bot senza difesa | 33% | **41%** |
| contro 3 bot senza difesa | 25% | **28%** |

L'idea su cui si regge il gioco (muovendo gli indicatori per te li muovi anche per gli altri) quindi c'è, e chi la
sfrutta vince molto di più, soprattutto in due.

Il rovescio: se si blocca **sempre**, anche nei turni in cui non si prende nulla, la partita si inceppa. La prima
analisi l'aveva visto con un bot difensivo in ogni turno; il bot attuale difende solo quando colonizza, e le
partite restano vive:

| | PV del vincitore | Turni a vuoto | Partite povere (vincitore ≤ 5 PV) |
|---|---:|---:|---:|
| 2 giocatori, bot attuale | 22,0 | 9% | 0,0% |
| 2 giocatori, bot attuale senza difesa | 26,5 | 5% | 0,0% |
| 2 giocatori, difesa in ogni turno (prima analisi) | 13,4 | 17% | 6,9% |
| 2 giocatori, bot precedente | 22,0 | 6% | 0,4% |
| 4 giocatori, bot attuale | 16,1 | 17% | 0,3% |
| 4 giocatori, bot attuale senza difesa | 18,7 | 13% | 0,0% |
| 4 giocatori, difesa in ogni turno (prima analisi) | 9,7 | 27% | 10,5% |
| 4 giocatori, bot precedente | 15,9 | 14% | 0,5% |

Un «turno a vuoto» è un turno in cui in Fase B non c'è nulla da colonizzare né dove schierare, e si pesca soltanto.
Il Mercato non si rinnova finché qualcuno non colonizza, quindi può restare bloccato su tessere difficili.

Ho provato un Mercato che a fine round scarta la tessera rimasta più a lungo: i punteggi salgono e le partite
povere spariscono, ma il vantaggio del primo giocatore peggiora molto (a 2 giocatori 69 / 31), perché la tessera
nuova arriva proprio prima del suo turno. Un rinnovo diverso (per esempio: chi passa la Fase B senza azioni può
scartare una tessera del Mercato) sarebbe da provare.

### Il bot attuale contro quello precedente

Misurato a parte, con 500 partite per ciascun posto del bot nuovo:

| | Atteso | Vittorie del bot attuale | Suoi PV medi | PV medi del bot precedente |
|---|---:|---:|---:|---:|
| contro 1 bot precedente | 50% | **86%** | 23,3 | 16,4 |
| contro 2 bot precedenti | 33% | **61%** | 17,1 | 13,1 |
| contro 3 bot precedenti | 25% | **46%** | 13,8 | 11,0 |

Da dove viene il guadagno:

- **l'uso delle carte e la valutazione dell'intero turno**, da soli, portano il bot al 66%, 46% e 37%;
- **la difesa** aggiunge il resto quasi tutto (con difesa e carte: 82%, 56%, 41%);
- **la gestione della mano** aggiunge ancora un po': contro lo stesso bot che scarta sempre prima una SUBITO vince
  il 57%, 38% e 28% (atteso 50%, 33%, 25%), con circa 1 PV in più a partita.

Tenere conto delle proprie carte FINE PARTITA nello scegliere i pianeti non porta differenze misurabili. Il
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
| 1 | 7 | 6,3% | 73% |
| 2 | 9 | 8,4% | 74% |
| 3 | 12 | 1,9% | 65% |
| 4 | 6 | 0,4% | 41% |
| 5 | 2 | 0,03% | 19% |

«Configurazioni valide»: quante delle 15.625 combinazioni possibili dei sei indicatori soddisfano il pianeta.

- **I pianeti da 1 PV sono un cattivo affare:** partono più vicini (1 passo dal via invece di 2), ma in generale
  sono più difficili da soddisfare di quelli da 2 PV, perché 10 requisiti su 14 sono di uguaglianza (=) invece che
  di soglia (≥, ≤). Alla fine si colonizzano quanto quelli da 2 PV (73% contro 74%) e valgono la metà. Si potrebbe
  trasformare in soglia un requisito per ciascuno, oppure alzarli a 2 PV.
- **I pianeti da 5 PV quasi non si giocano:** Verusk viene colonizzato nel 14% delle partite in cui compare, Grovak
  nel 25%. Hanno 5 requisiti tutti di uguaglianza: trasformarne uno o due in soglia li renderebbe raggiungibili.
- Anche Selentia e Ovrida (4 PV) restano fra il 25 e il 30%.

## 5. Le carte

Le misure dipendono da come il bot usa le carte. Il bot attuale rivela una carta quando il turno, con la carta,
vale più del punto che la carta varrebbe tenuta coperta: le gioca tutte, e le carte che cambiano i tracciati le
usa nel momento giusto. Al limite di mano scarta la carta che vale meno da qui a fine partita.

- **Le carte sui tracciati sono le più forti:** chi riceve Colpo di stato vince il 36% in più della media,
  Propaganda il 28%, Elezioni anticipate il 27%, Riforma il 26%, Ambasciata galattica il 23%, Rivoluzione il 17%.
  Col bot precedente sembravano normali perché le giocava solo quando nessun pianeta era colonizzabile. Colpo di
  stato (scambia due indicatori) è la candidata principale a un ritocco.
- **Segreto di stato** resta forte: rivelata vale 2 PV invece dell'1 di una carta coperta, e chi l'ha avuta vince il
  9% in più della media.
- **Equilibrio politico** (FINE PARTITA, 3 PV con pianeti controllati su 4 tracciati diversi) fa punti nel 92% dei
  casi in cui arriva a fine partita, con 2,8 PV medi: è troppo facile per il valore che dà. Si potrebbe chiedere 5
  tracciati, o scendere a 2 PV.
- **Molte carte FINE PARTITA hanno soglie troppo alte.** Col bot precedente, che le teneva sempre, 10 su 18
  valevano in media meno di 1 PV, cioè meno di una SUBITO tenuta coperta: Impero minore faceva punti nel 21% dei
  casi, Espansione nel 33%, Primo contatto nel 34%, le sei carte «2 pianeti con un requisito di un certo tracciato»
  fra il 38 e il 46%. Il bot attuale le scarta quando non può completarle (Impero minore arriva a fine partita meno
  della metà delle volte di prima), e anche così Impero minore fa punti solo nel 39% dei casi. Si potrebbero
  abbassare le soglie (2 pianeti minori invece di 3; presenza su 4 pianeti invece di 5; 3 omini invece di 4).
- **Grande flotta e Fortezza orbitale**, le carte FINE PARTITA che contano le armate, fanno punti spesso, ma chi le
  tiene vince il 23% e il 17% in meno della media. Forse spingono a schierare armate invece di colonizzare, e le
  armate contano poco (punto 3).
- **Deboli anche fra le SUBITO:** Blocco navale e Trattato segreto (chi le riceve vince il 19% e il 14% in meno della
  media). Per Spionaggio e Sussidi il confronto inganna: il bot le rivela proprio quando il turno va male (mano
  piena, nessuna azione possibile), quindi chi le rivela vince meno anche se la carta in sé non fa danni.

Attenzione: ora che il bot tiene solo le carte FINE PARTITA che può completare, chi ne ha una a fine partita di solito
sta già andando bene. Per queste carte dicono di più la quota di volte in cui fanno punti e i PV medi che le
vittorie di chi le tiene.

## 6. Cosa non fa differenza

- **Mazzo completo o ridotto:** punteggi e ritmo restano uguali; il vantaggio del primo giocatore è simile.
- **6 round a 4 giocatori:** il vincitore passa da 16,1 a 18,5 PV e i turni a vuoto scendono un poco, ma il
  vantaggio del primo giocatore resta quasi identico. È una scelta di durata, non di equilibrio.
- **Il numero di giocatori:** a 4 si fanno meno punti (vincitore 16 PV contro 22 a 2) perché ognuno gioca meno turni
  (5 invece di 8); per turno giocato i PV sono simili.

## Proposte, in ordine

1. **Ordine di turno:** provare dal vivo **chi comincia ruota** a 2 giocatori, la **compensazione di 1 PV per
   posto** a 3 e le **carte di partenza** a 4. Sono tutte e tre varianti nel sito (opzioni avanzate) e nel
   regolamento. A 4 giocatori le carte di partenza favoriscono un poco gli ultimi (29% al 4º): se dal vivo
   esagerano, si può provare a darne una in meno al 4º.
2. **Carte:** ritoccare Colpo di stato ed Equilibrio politico; abbassare le soglie delle carte FINE PARTITA più
   difficili.
3. **Armate:** decidere se la conquista deve contare di più; se sì, provare una delle tre correzioni del punto 3.
4. **Pianeti:** ritoccare i requisiti dei pianeti da 1 PV e da 5 PV.
5. **Bot:** il limite principale che resta è che non fa piani oltre il proprio turno (per esempio preparare i
   tracciati per il turno dopo).

## Come rifare l'analisi

```bash
npm run bilanciamento                    # circa 20 minuti, riscrive analisi/risultati.md
npm run bilanciamento -- --partite 300   # prova veloce
```

Lo script è [bilanciamento.ts](bilanciamento.ts). Usa il motore e il bot del gioco così come sono; le varianti di
regola le applica ritoccando lo stato della partita fra un comando e l'altro.
