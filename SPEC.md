# TRACK & PLANET — Specifica tecnica completa

**Versione del documento:** 1.1 · **Gioco:** v2.0 (da 2 a 8 giocatori, 72 pianeti, 92 carte) · **Autore del gioco:** Alberto

Questo documento contiene tutto il necessario per costruire da zero l'implementazione digitale di
TRACK & PLANET e il generatore dei fogli stampabili. È pensato per essere letto da Claude Code come
unica fonte di verità: dove dice *deve*, è un vincolo; dove dice *può*, è una scelta implementativa
libera.

> **Nota sulla lingua.** Il gioco è in italiano: tutti i testi visibili all'utente (interfaccia, carte,
> regolamento, log) devono essere in italiano. Identificatori, nomi di file e commenti del codice in
> inglese o italiano, purché coerenti.

---

## Indice

1. [Il gioco in una pagina](#1-il-gioco-in-una-pagina)
2. [Stack e struttura del progetto](#2-stack-e-struttura-del-progetto)
3. [Modello dati](#3-modello-dati)
4. [I dati del gioco](#4-i-dati-del-gioco)
5. [Regolamento normativo](#5-regolamento-normativo)
6. [Il motore: macchina a stati del turno](#6-il-motore-macchina-a-stati-del-turno)
7. [Regole di legalità](#7-regole-di-legalità)
8. [Le 56 carte SUBITO: specifica d'effetto](#8-le-56-carte-subito-specifica-deffetto)
9. [Le 36 carte FINE PARTITA: specifica di punteggio](#9-le-36-carte-fine-partita-specifica-di-punteggio)
10. [Punteggio finale](#10-punteggio-finale)
11. [L'avversario artificiale](#11-lavversario-artificiale)
12. [Interfaccia](#12-interfaccia)
13. [Generatore print & play](#13-generatore-print--play)
14. [Piano di test](#14-piano-di-test)
15. [Milestone consigliate](#15-milestone-consigliate)
16. [Glossario](#16-glossario)

---

## 1. Il gioco in una pagina

Sei **tracciati politici** condivisi — Militare, Economia, Scienza, Cultura, Natura, Diplomazia —
hanno ciascuno 5 livelli e **un solo indicatore, comune a tutti i giocatori**. La combinazione delle
posizioni dei 6 indicatori è la **Configurazione** della galassia.

Ogni tessera **Pianeta** richiede una certa Configurazione. Quando la Configurazione soddisfa *tutti*
i requisiti di una tessera, quel pianeta può essere colonizzato.

La tensione del gioco nasce da qui: muovendo gli indicatori verso ciò che serve a te, li muovi anche
per tutti gli altri. Ogni tua mossa prepara il tuo piano o spiana la strada a quello degli avversari.

- **Giocatori:** 2-8 · **Durata:** ~45-90 minuti
- **Round:** 8 in 2 giocatori, 6 in 3, 5 in 4, 4 da 5 a 8
- **Vittoria:** più punti vittoria (PV) alla fine dell'ultimo round

---

## 2. Stack e struttura del progetto

**Stack richiesto:** TypeScript · React 18 · Vite · Vitest.

Vincolo architetturale fondamentale: **il motore di gioco non deve dipendere da React né dal DOM.**
Deve essere un insieme di funzioni pure su uno stato serializzabile, testabile da riga di comando
senza browser. L'interfaccia è un consumatore del motore, mai il contrario.

```
track-and-planet/
├── CLAUDE.md                   # istruzioni per Claude Code
├── SPEC.md                     # questo documento
├── package.json
├── vite.config.ts
├── data/
│   ├── planets.json            # 72 pianeti
│   ├── cards.json              # 92 carte
│   ├── tracks.json             # 6 tracciati (id, nome, colore, simbolo)
│   └── icons.json              # path SVG dei 6 simboli
├── src/
│   ├── engine/
│   │   ├── types.ts            # tipi dello stato
│   │   ├── data.ts             # caricamento e validazione dei JSON
│   │   ├── setup.ts            # creazione partita, mescolamento
│   │   ├── rules.ts            # legalità mosse, match, limiti armate, controllo
│   │   ├── turn.ts             # macchina a stati del turno
│   │   ├── cards.ts            # effetti delle 56 carte SUBITO
│   │   ├── scoring.ts          # punteggio finale
│   │   ├── rng.ts              # generatore deterministico con seed
│   │   └── index.ts            # API pubblica del motore
│   ├── ai/
│   │   └── bot.ts              # avversario artificiale
│   ├── ui/
│   │   ├── App.tsx
│   │   ├── Setup.tsx
│   │   ├── Board.tsx           # i 6 tracciati
│   │   ├── Market.tsx
│   │   ├── InPlay.tsx
│   │   ├── Hand.tsx
│   │   ├── PlayerPanel.tsx
│   │   ├── ActionBar.tsx
│   │   ├── Chooser.tsx         # modale di scelta generica
│   │   ├── Log.tsx
│   │   ├── Scoreboard.tsx
│   │   ├── TrackIcon.tsx
│   │   └── tokens.css          # variabili di design
│   └── main.tsx
├── print/
│   └── generate.ts             # generatore dei fogli stampabili (HTML → PDF)
└── tests/
    ├── rules.test.ts
    ├── cards.test.ts
    ├── scoring.test.ts
    └── fullgame.test.ts
```

**Dipendenze consentite:** react, react-dom, vite, typescript, vitest, playwright (solo per il
generatore di stampa e i test end-to-end). Nessuna libreria di UI, nessun framework di stato: lo stato
è un oggetto semplice gestito con `useReducer` o equivalente.

**Niente `localStorage`** per lo stato di partita: lo stato vive in memoria.

---

## 3. Modello dati

```ts
export type TrackId = 'MIL' | 'ECO' | 'SCI' | 'CUL' | 'NAT' | 'DIP';
export type Level = 1 | 2 | 3 | 4 | 5;
export type Op = '=' | '>=' | '<=';

export interface Requirement { tracciato: TrackId; op: Op; valore: Level }

export interface Planet {
  id: string;
  nome: string;
  pv: 1 | 2 | 3 | 4 | 5;
  classe: 'minore' | 'media' | 'maggiore';
  requisiti: Requirement[];          // da 2 a 5
}

export interface Card {
  id: string;
  tipo: 'subito' | 'fine';
  nome: string;
  testo: string;                      // testo stampato sulla carta
  copie: number;                      // default 1
  fx?: string;                        // id dell'effetto, se diverso da id (per le copie)
}

export interface PlayerState {
  id: number;
  nome: string;
  colore: string;
  bot: boolean;
  mano: string[];                     // id di carte
  scoperte: string[];                 // carte giocate scoperte (Segreto di stato, Mecenatismo)
  riservaOmini: number;               // iniziale 9
  riservaArmate: number;              // iniziale 12
  mosseTurnoPrecedente: Move[];       // per il divieto d'inversione
  saltaPesca: boolean;                // effetto Embargo
  pescateQuestoTurno: string[];       // carte non ancora rivelabili
  haRivelatoQuestoTurno: boolean;
  saltaAzioni: boolean;               // Mozione di sfiducia, per il prossimo turno
  unaMossa: boolean;                  // Ostruzionismo, per il prossimo turno
}

export interface Move { tracciato: TrackId; da: Level; a: Level }

export interface PlanetInPlay {
  planetId: string;
  fondatore: number;                  // id del giocatore che l'ha colonizzato
  armate: Record<number, number>;     // playerId → numero di armate (0..2)
  carte?: string[];                   // carte messe sotto il pianeta (Terraformazione)
}

export interface GameState {
  giocatori: PlayerState[];
  tracciati: Record<TrackId, Level>;  // tutti a 3 all'inizio
  mazzoPianeti: string[];
  mercato: (string | null)[];         // esattamente 4 slot
  scartiPianeti: string[];
  mazzoCarte: string[];
  scartiCarte: string[];
  inGioco: PlanetInPlay[];
  round: number;                      // 1-based
  roundTotali: number;                // 8 / 6 / 5 / 4 da 5 giocatori
  turnoDi: number;                    // indice del giocatore
  fase: 'A' | 'B' | 'C' | 'fine';
  mosseRimaste: number;               // in fase A
  mosseQuestoTurno: Move[];
  azioniPlanciaUsate: number;
  azioniPlanciaMax: number;           // 1, oppure 2 con Doppio mandato / Riforma
  bloccoTracciati: { tracciato: TrackId; proprietario: number }[];  // Crisi di governo, Veto
  bloccoNavale: { proprietario: number } | null;                    // Blocco navale
  lobby: { tracciato: TrackId; direzione: 1 | -1; proprietario: number }[];  // Lobby
  assedio: { planetId: string; proprietario: number }[];            // Assedio
  censura: { proprietario: number } | null;                         // Censura
  esclusiva: { planetId: string; proprietario: number }[];          // Concessione esclusiva
  investimentiAttivi: boolean;        // Investimenti, nel turno in corso
  sfiduciaAttiva: boolean;            // Mozione di sfiducia in corso nel turno
  ostruzionismoAttivo: boolean;       // Ostruzionismo in corso nel turno
  corsaAlloSpazio: boolean;           // flag della carta omonima
  riformaInSospeso: boolean;
  sussidiAttivi: boolean;
  log: LogEntry[];
  seed: number;
  compensazione: number;              // variante §10.1: PV per posto dopo il primo, 0 = regole base
  rotazione: boolean;                 // variante §5.5: chi comincia ruota a ogni round
  carteDiPartenza: boolean;           // variante §5.6: il posto k parte con k carte Storia
}
```

**Invarianti che devono valere sempre** (vanno asserite nei test):

- `tracciati[t]` è sempre un intero fra 1 e 5.
- `mercato` ha sempre esattamente 4 elementi (possono essere `null` se il mazzo pianeti è esaurito).
- Ogni `planetId` compare al massimo una volta in `inGioco`.
- Per ogni pianeta in gioco e ogni giocatore: `armate[p] ≤ 2`.
- Un pianeta in gioco ha esattamente un `fondatore`, che non cambia mai.
- La somma di (riserva + pezzi in gioco) per ogni giocatore non aumenta mai.

---

## 4. I dati del gioco

I file in `data/` sono la fonte di verità. **Non vanno duplicati nel codice**: il motore li importa e
li valida all'avvio (numero di requisiti, operatori ammessi, livelli nel range, id univoci).

### 4.1 Tracciati

| id | Nome | Colore | Simbolo |
|---|---|---|---|
| MIL | Militare | `#b23a48` | scudo |
| ECO | Economia | `#c8871b` | monete impilate |
| SCI | Scienza | `#2f6fbf` | beuta da laboratorio |
| CUL | Cultura | `#7d4fa8` | colonna classica |
| NAT | Natura | `#1f7a4f` | foglia |
| DIP | Diplomazia | `#17767f` | anelli intrecciati |

I simboli sono forniti come path SVG in `data/icons.json`, disegnati su `viewBox="0 0 24 24"`. La
stringa `CC` nei path va sostituita con il colore desiderato. Servono sia nell'interfaccia sia nei
fogli stampabili.

### 4.2 Pianeti

72 tessere: le 36 originali e 36 dell'espansione, sempre tutte in gioco (anche a 2-4 giocatori). Il
valore in PV determina la classe: 1-2 PV = minore, 3 PV = media, 4-5 PV = maggiore. Nella versione
stampata la classe si legge dallo spessore del bordo.

Distribuzione: 32 minori, 24 medie, 16 maggiori; **190 PV** complessivi sul tavolo.
Numero di requisiti per tessera: 32 tessere con 2, 24 con 3, 12 con 4, 4 con 5 (più requisiti = pianeta più difficile da far combaciare, e infatti più ricco).
Ogni tracciato compare in 33-35 dei 204 requisiti.

| Pianeta | PV | Classe | Requisiti |
|---|---|---|---|
| Amsterra | 1 | minore | MIL=3 · ECO≥4 |
| Terrascia | 1 | minore | SCI=3 · CUL≤2 |
| Kronoc | 1 | minore | NAT≥4 · DIP=3 |
| Efuurd | 2 | minore | MIL≤2 · SCI=2 |
| Grovania | 1 | minore | ECO=4 · CUL=3 |
| Septurnia | 2 | minore | NAT=2 · DIP≥4 |
| Partenonia | 2 | minore | MIL=4 · CUL≥4 |
| Lordinia | 1 | minore | ECO≤2 · NAT=3 |
| Kostazia | 2 | minore | SCI≥4 · DIP≤2 |
| Baitello | 1 | minore | MIL=2 · ECO=3 |
| Comorro | 2 | minore | CUL=2 · NAT≤2 |
| Jaknasash | 2 | minore | SCI=4 · MIL≥4 |
| Kepiri | 2 | minore | DIP=2 · ECO≥4 |
| Saubipodia | 2 | minore | CUL=4 · SCI≤2 |
| Pilsa Nord | 1 | minore | NAT=4 · MIL=3 |
| Pilsa Sud | 2 | minore | DIP=4 · ECO=2 |
| Pondravica | 3 | media | MIL=3 · SCI=3 · NAT=3 |
| Salazei | 3 | media | ECO≥4 · CUL=3 · DIP≤2 |
| Cascaricelsi | 3 | media | MIL≤2 · NAT≥4 · SCI=2 |
| Isole Verende | 3 | media | ECO=3 · DIP≥4 · CUL=2 |
| Laria Est | 3 | media | SCI≥4 · MIL=4 · ECO≤2 |
| Kharvane | 3 | media | CUL≥4 · NAT=2 · DIP=3 |
| Tàlarc | 3 | media | MIL=2 · ECO=4 · SCI=3 |
| Karthéa | 3 | media | NAT≤2 · CUL=3 · DIP=4 |
| Vesperia | 3 | media | SCI=2 · ECO=2 · MIL≥4 |
| Neromare | 3 | media | DIP≤2 · NAT=4 · CUL≤2 |
| Vetraria | 3 | media | ECO=3 · SCI=4 · DIP=3 |
| Amsudia | 3 | media | MIL=3 · CUL=4 · NAT=3 |
| Kharon | 4 | maggiore | MIL≥4 · ECO≤2 · SCI=3 · DIP=2 |
| Elyssendrae | 4 | maggiore | CUL≥4 · NAT≥4 · DIP=3 · ECO=3 |
| Miyppu | 4 | maggiore | SCI≤2 · MIL=2 · NAT=3 · CUL=2 |
| Piryo | 4 | maggiore | ECO≥4 · DIP≥4 · MIL=3 · SCI=4 |
| Selentia | 4 | maggiore | NAT=5 · CUL=3 · ECO=2 · DIP=3 |
| Ovrida | 4 | maggiore | MIL=1 · SCI=3 · CUL=4 · NAT=2 |
| Grovak | 5 | maggiore | MIL=4 · ECO=4 · SCI=2 · CUL=3 · DIP=2 |
| Verusk | 5 | maggiore | DIP=5 · NAT=4 · ECO=3 · MIL=2 · SCI=3 |

**Pianeti dell'espansione.** Stessa distribuzione delle 36 originali. Sono stati generati con un criterio
misurabile: per ogni tessera la probabilità che una Configurazione presa dalle partite fra bot sia a non
più di 2 passi dal soddisfarla, con un obiettivo per valore (1 PV la più facile, poi a scendere fino ai
5 PV). Nessuna combacia con la Configurazione iniziale (tutti a 3), nessuna ha gli stessi requisiti di
un'altra, e i requisiti riequilibrano i tracciati meno usati dalle tessere originali.

| Pianeta | PV | Classe | Requisiti |
|---|---|---|---|
| Ardesia | 1 | minore | MIL≤2 · NAT=3 |
| Foscara | 1 | minore | SCI=3 · MIL≤2 |
| Iridea | 1 | minore | ECO=4 · MIL=3 |
| Lunarsa | 1 | minore | NAT=4 · SCI=3 |
| Nevasca | 1 | minore | CUL=4 · DIP≥4 |
| Opalia | 1 | minore | NAT=2 · CUL≥4 |
| Quarzia | 1 | minore | DIP=2 · CUL≥4 |
| Belvasta | 2 | minore | ECO=4 · SCI≤2 |
| Corvenna | 2 | minore | NAT≤2 · MIL=4 |
| Erbania | 2 | minore | DIP=4 · CUL=4 |
| Glaciera | 2 | minore | NAT≥4 · SCI≤2 |
| Lazulia | 2 | minore | CUL=4 · SCI=4 |
| Mirtovia | 2 | minore | ECO=4 · CUL=2 |
| Orsalia | 2 | minore | MIL=4 · DIP=2 |
| Sirtenna | 2 | minore | ECO=2 · MIL=4 |
| Zefiria | 2 | minore | ECO=2 · CUL=2 |
| Ambrelia | 3 | media | ECO≥4 · MIL=3 · DIP=2 |
| Brunalba | 3 | media | CUL=3 · NAT≤2 · ECO=4 |
| Calendria | 3 | media | CUL≤2 · ECO=4 · DIP=3 |
| Dorvana | 3 | media | SCI=3 · NAT=2 · CUL=4 |
| Galimera | 3 | media | DIP=3 · CUL=2 · SCI≥4 |
| Ilvaria | 3 | media | SCI≥4 · MIL≥4 · NAT≤2 |
| Kessandra | 3 | media | DIP=3 · CUL=3 · NAT=4 |
| Marnebia | 3 | media | CUL≤2 · NAT=3 · DIP=4 |
| Nubelia | 3 | media | CUL=2 · SCI=4 · DIP=3 |
| Porporina | 3 | media | ECO≥4 · MIL=2 · NAT≥4 |
| Ranvelda | 3 | media | SCI=2 · DIP=3 · NAT=4 |
| Ulvenia | 3 | media | MIL≤2 · CUL≥4 · ECO≤2 |
| Dravonia | 4 | maggiore | NAT≤2 · CUL=4 · SCI≥4 · ECO=2 |
| Ferrolume | 4 | maggiore | ECO=3 · NAT=2 · DIP=4 · MIL=4 |
| Pietrafonda | 4 | maggiore | SCI=4 · DIP=2 · MIL=4 · ECO=3 |
| Torrescura | 4 | maggiore | CUL=4 · NAT=2 · ECO=4 · SCI≥4 |
| Valcrisia | 4 | maggiore | CUL=3 · MIL=4 · NAT=2 · DIP≤2 |
| Sabbiaurea | 4 | maggiore | MIL=3 · DIP=4 · ECO=4 · SCI=2 |
| Elmara | 5 | maggiore | SCI=2 · DIP=5 · ECO≥4 · MIL=2 · NAT≥4 |
| Marazzurra | 5 | maggiore | SCI=5 · CUL=4 · DIP≥4 · ECO≤2 · NAT=3 |

### 4.3 Carte Storia

92 carte: **56 SUBITO** (effetto immediato alla rivelazione) e **36 FINE PARTITA** (restano in mano e
danno PV alla fine): le 46 originali e 46 dell'espansione, sempre tutte nel mazzo. Elenco completo con
gli effetti puntuali nelle sezioni 8 e 9 (le carte dell'espansione in §8.1 e §9.1).

Il campo `copie` permette di avere più copie della stessa carta: il mazzo si costruisce espandendo
quel campo. Una copia oltre la prima riceve un id derivato (`<id>#2`) e un campo `fx` che punta
all'effetto originale, così la risoluzione resta una sola funzione per effetto.

---

## 5. Regolamento normativo

### 5.1 Preparazione

1. I 6 indicatori partono tutti dal **livello 3**.
2. Si mescolano le 72 tessere Pianeta e se ne rivelano **4 nel Mercato** (anche a 8 giocatori: le
   simulazioni non mostrano Mercati vuoti né rimescolamenti).
3. Si mescola il mazzo Storia. **Dimensione del mazzo:** l'utente sceglie fra *completo* (92 carte) e
   *ridotto* (`max(26, 6n − 6)` carte estratte a caso dal mazzo mescolato: 26 fino a 5 giocatori, poi
   30, 36, 42). **Il ridotto è il default**, perché in una partita si pescano solo 16-20 carte in due e
   35-40 in otto, e un mazzo troppo grande diluisce le carte forti.
4. Ogni giocatore riceve 9 omini e 12 armate del proprio colore (8 colori: arancio, magenta, giallo,
   nero, bianco, azzurro, lime, marrone). Nessuna carta in mano iniziale (con la variante §5.6, invece,
   chi gioca dopo parte con qualche carta).
5. Numero di round: **8** in 2 giocatori, **6** in 3, **5** in 4, **4** da 5 a 8.

### 5.2 Struttura del turno

Ogni round, ogni giocatore esegue un turno completo nell'ordine fissato a inizio partita (con la
variante §5.5 cambia chi comincia).

**Fase A — Movimento politico (2 movimenti).** Sposti un indicatore di 1 livello per due volte, anche
su indicatori diversi; muovendo due volte lo stesso indicatore nella stessa direzione ottieni un
movimento da 2 livelli. Vale il **divieto d'inversione** (§7.1).

**Fase B — Azione di plancia (massimo 1).** Se la Configurazione attuale soddisfa *tutti* i requisiti
di una tessera, puoi:

- **B1** giocare 1 Pianeta dal Mercato e mettervi 1 tuo omino. Il Mercato si rimpiazza subito dal
  mazzo pianeti.
- **B2** *dal round 3 in poi*, mettere 1 tua armata su un Pianeta già in gioco che sia giocabile con
  la Configurazione attuale.

Se più tessere matchano, se ne sceglie comunque **una sola**. La Fase B si può saltare.

**Fase C — Carta Storia.** Peschi 1 carta. Il limite di mano è **3 carte**: se lo superi, ne scarti
1 coperta a tua scelta. Una carta pescata in questo turno non è rivelabile prima del turno
successivo, e puoi rivelare **al massimo 1 carta per turno**.

### 5.3 Momento della rivelazione

Nel gioco da tavolo la carta si può rivelare in qualunque momento del proprio turno. **Nella versione
digitale la rivelazione avviene all'inizio del turno**, prima della Fase A. Questa è una
semplificazione deliberata: tutte le carte SUBITO restano giocabili, incluse Riforma, Doppio mandato e
Investimenti che agiscono più avanti nel turno tramite dei flag. L'interfaccia deve dirlo esplicitamente e
il regolamento stampato deve riportare la nota.

### 5.4 Limiti sulle armate

Su ogni Pianeta: massimo **1 omino + 2 armate per giocatore**. Inoltre la differenza fra il giocatore
con più armate e quello con meno *fra i presenti su quel pianeta* non può superare 4.

> Nota per chi implementa: con il tetto di 2 armate a testa la seconda condizione non può mai essere
> violata. Va implementata comunque, perché è la regola scritta e perché una futura carta potrebbe
> alzare il tetto.

Le carte Storia possono infrangere questi vincoli **solo se lo dicono espressamente**.

### 5.5 Variante facoltativa: chi comincia ruota

Con la variante attiva il round `r` comincia dal giocatore `(r − 1) mod n` (contando i posti da 0) e
prosegue nell'ordine dei posti: a 3 giocatori il round 1 è 0-1-2, il 2 è 1-2-0, il 3 è 2-0-1. A 2
giocatori chi chiude un round apre anche il successivo, quindi gioca due turni di fila.

- Tutto ciò che dura «fino all'inizio del tuo prossimo turno» (Crisi di governo, Blocco navale, Lobby,
  Assedio, Censura, Veto, Concessione esclusiva) e il
  divieto d'inversione restano legati al giocatore, non al round: se il proprietario gioca due turni di
  fila, il blocco finisce subito.
- **Spareggio** (§10): vince chi gioca più tardi **nell'ultimo round**.
- La variante è indipendente dalla compensazione in PV (§10.1) e dalle carte di partenza (§5.6); di
  solito se ne usa una sola, perché sommate favoriscono troppo chi gioca dopo.
- Nelle simulazioni (bot difficile, 72 pianeti e 92 carte): a 2 giocatori 53/47 (senza variante 58/42), a 3
  38/34/29, a 4 27/26/27/20; da 5 giocatori in su favorisce i primi tre posti (a 8: 20/17/21/10/9/8/8/7). A 2
  giocatori è la correzione migliore insieme alla compensazione (52/48), e a differenza di quella vale allo stesso
  modo con giocatori più o meno bravi; da 3 in su funzionano meglio le carte di partenza (§5.6). La schermata
  iniziale consiglia la variante adatta al numero di giocatori (§12.2).

### 5.6 Variante facoltativa: carte di partenza

Con la variante attiva, dopo aver mescolato (e, se serve, ridotto) il mazzo Storia, il giocatore al
posto `k` (contando da 0) prende `min(k, 3)` carte dalla cima del mazzo: il 1º nessuna, il 2º 1, il 3º 2,
dal 4º in poi 3 (il limite di mano). Le carte si distribuiscono nell'ordine dei posti.

- Non sono «pescate in questo turno»: le SUBITO si possono rivelare già nel primo turno.
- Dal 4º giocatore in poi si parte al limite di mano (3): quando pesca nel suo primo turno ne scarta una, come di
  regola (§5.2, Fase C), salvo che ne abbia rivelata una.
- A fine partita le SUBITO rimaste coperte valgono 1 PV come le altre (§10).
- Nelle simulazioni (bot difficile, 72 pianeti e 92 carte) è la correzione più equilibrata da 3 giocatori in
  su: a 3 34/33/33 (senza variante 43/30/27), a 4 25/26/23/26 (senza 35/27/18/19); da 5 a 8 lo scarto fra il
  posto più fortunato e il meno fortunato scende da 11-18 punti a 5-7, con un leggero vantaggio per gli ultimi
  posti. A 2 giocatori non basta (56/44).

---

## 6. Il motore: macchina a stati del turno

```
inizioTurno
  ├─ scadono i blocchi e gli effetti di cui il giocatore di turno è proprietario (Crisi, Veto,
  │  Blocco navale, Lobby, Assedio, Censura, Concessione esclusiva)
  ├─ reset dei contatori di turno (mosse=2, azioniPlancia=0/1, flag a false)
  ├─ Ostruzionismo in sospeso: mosse=1 · Mozione di sfiducia in sospeso: azioniPlanciaMax=0
  ├─ opportunità di rivelare 1 carta SUBITO (facoltativa, una sola; nessuna con la Censura altrui)
  │     └─ risoluzione dell'effetto, che può modificare i contatori appena azzerati
  ▼
FASE A ── 2 movimenti (3 con Congiuntura favorevole) ──┐
  │  si chiude quando mosseRimaste = 0                  │
  │  oppure quando non esiste nessuna mossa legale      │
  ▼                                                     │
FASE B ── 0..azioniPlanciaMax azioni ─────────────────┐ │
  │  si chiude quando le azioni sono esaurite o il     │ │
  │  giocatore passa                                   │ │
  ├─ se riformaInSospeso: mossa extra, e se apre un    │ │
  │  match concede +1 azione di plancia                │ │
  ▼                                                     │
FASE C ── pesca ───────────────────────────────────────┘
  │  se saltaPesca (Embargo): nessuna pesca, il flag si consuma
  │  se mano > 3: scarto obbligatorio
  ├─ se sussidiAttivi e nessuna azione di plancia eseguita: pesca 2
  ▼
fineTurno
  ├─ mosseTurnoPrecedente ← mosseQuestoTurno
  ├─ turnoDi avanza; se torna al primo giocatore, round++
  └─ se round > roundTotali: punteggio finale
```

**Ordine di aggiornamento importante:** l'azzeramento dei contatori avviene *prima* della
rivelazione della carta, così Congiuntura favorevole (+1 mossa) e Doppio mandato (+1 azione) non
vengono sovrascritti.

L'API pubblica del motore deve essere a comandi: `applyCommand(state, command): GameState`, con
comandi del tipo `{ tipo: 'muovi', tracciato, direzione }`, `{ tipo: 'coloniza', slotMercato }`,
`{ tipo: 'schiera', pianetaIndex }`, `{ tipo: 'passaFaseB' }`, `{ tipo: 'rivela', cartaId }`,
`{ tipo: 'scegli', valore }`. Ogni comando illegale deve essere rifiutato dal motore, non solo
disabilitato nell'interfaccia.

**Scelte interattive.** Molti effetti richiedono una scelta (quale tracciato, quale avversario, quale
pianeta). Il motore deve esporle come stato — `state.sceltaInSospeso = { titolo, opzioni[] }` — e non
come callback: così il bot risponde con la stessa API dell'umano e i test possono pilotare tutto senza
interfaccia.

---

## 7. Regole di legalità

### 7.1 Divieto d'inversione

Una mossa è descritta da `{ tracciato, da, a }` con `|da - a| = 1`.

Una mossa `{ t, da, a }` è **illegale** se:

1. `a` è fuori dall'intervallo 1-5, **oppure**
2. il tracciato `t` è bloccato da Crisi di governo o Veto, oppure ha una Lobby che consente solo
   l'altra direzione, **oppure**
3. esiste in `mosseQuestoTurno` una mossa `{ t, da: a, a: da }` (le due mosse del turno si
   annullerebbero), **oppure**
4. esiste in `mosseTurnoPrecedente` del giocatore attivo una mossa `{ t, da: a, a: da }` (staresti
   riportando indietro un indicatore che hai mosso nel turno scorso).

**Eccezione dell'estremo.** Se per il giocatore attivo *non esiste nessuna mossa legale* su nessun
tracciato, allora ogni mossa che rispetti i punti 1 e 2 torna legale. Quando l'eccezione si attiva, il
log deve dirlo esplicitamente, altrimenti sembra un bug.

La regola scritta parla di «un indicatore a un estremo senza altre mosse legali»; l'implementazione
sopra è leggermente più larga (vale per qualsiasi tracciato) ed è voluta: serve solo a sbloccare
situazioni di stallo che altrimenti bloccherebbero il turno.

### 7.2 Match di una tessera

```ts
const soddisfa = (r: Requirement, tracce: Tracciati) => {
  const v = tracce[r.tracciato];
  return r.op === '=' ? v === r.valore : r.op === '>=' ? v >= r.valore : v <= r.valore;
};
const giocabile = (p: Planet, tracce: Tracciati) => p.requisiti.every(r => soddisfa(r, tracce));
```

### 7.3 Forza e controllo di un pianeta

```
forza(pianeta, giocatore) = (fondatore === giocatore ? 1 : 0) + armate[giocatore]
```

Il **controllore** è il giocatore con forza massima. **In caso di parità vince il fondatore**, cioè
chi ha l'omino sulla tessera. Siccome il fondatore ha sempre forza ≥ 1, un pianeta ha sempre un
controllore.

«Essere presente» su un pianeta significa forza > 0.

### 7.4 Piazzamento di un'armata

Legale se e solo se:

- `armate[giocatore] < 2`
- la riserva di armate del giocatore è > 0
- dopo il piazzamento, fra i presenti, max(armate) − min(armate) ≤ 4
- il pianeta non è sotto Assedio
- *per la Fase B soltanto:* round ≥ 3, nessun Blocco navale attivo, e il pianeta è giocabile con la
  Configurazione attuale

Le carte che piazzano armate (Mobilitazione, Colonia penale, Corsa allo spazio, Espropriazione, Leva di
massa, Caserme, Sbarco) ignorano le condizioni dell'ultimo punto ma **non** le prime quattro.

---

## 8. Le 56 carte SUBITO: specifica d'effetto

Ogni effetto è una funzione che riceve lo stato e il giocatore attivo e restituisce un nuovo stato,
eventualmente passando per una o più scelte. **Ogni ramo deve terminare**: un effetto che non può
applicarsi (nessun bersaglio valido) scrive una riga di log e prosegue senza bloccare il turno.

| id | Nome | Testo sulla carta |
|---|---|---|
| `rivoluzione` | Rivoluzione | Muovi subito 1 indicatore di 1 livello (mossa extra: ignora il divieto d'inversione). |
| `crisi` | Crisi di governo | Scegli un tracciato: nessuno può muoverne l'indicatore fino all'inizio del tuo prossimo turno. |
| `mobilitazione` | Mobilitazione | Piazza 1 tua armata su un Pianeta in gioco, anche se le armate non sono ancora sbloccate e ignorando la Configurazione. |
| `truppe` | Trasferimento di truppe | Sposta 1 tua armata da un Pianeta in gioco a un altro. |
| `spionaggio` | Spionaggio | Guarda la mano di un avversario, poi pesca 1 carta. |
| `rotte` | Nuove rotte | Scarta le 4 tessere del Mercato e rivelane 4 nuove. |
| `doppio` | Doppio mandato | In questo turno puoi giocare fino a 2 Pianeti (se la Configurazione li rende giocabili). |
| `elezioni` | Elezioni anticipate | Riporta 1 indicatore qualsiasi al livello 3 (centro). |
| `propaganda` | Propaganda | Muovi subito 1 indicatore di 2 livelli nella stessa direzione (mossa extra). |
| `embargo` | Embargo | Un avversario a tua scelta non pesca carte nel suo prossimo turno. |
| `alleanza` | Alleanza fragile | Tu e un avversario a tua scelta pescate 1 carta ciascuno (prima tu). |
| `sussidi` | Sussidi | Se in questo turno non hai giocato Pianeti né armate, pesca 2 carte. |
| `riforma` | Riforma | Dopo la tua Fase B, muovi 1 indicatore di 1: se ora c'è match, puoi fare una seconda azione di plancia. |
| `ritirata` | Ritirata forzata | Rimuovi 1 armata avversaria da un Pianeta su cui sei presente: torna al suo proprietario. |
| `vertice` | Vertice galattico | Tutti gli indicatori a livello 1 o 5 si spostano di 1 verso il centro. |
| `segreto` | Segreto di stato | Gioca questa carta scoperta davanti a te: vale 2 PV a fine partita (non conta nel limite di mano). |
| `colpo` | Colpo di stato | Scambia fra loro le posizioni di 2 indicatori a tua scelta. |
| `congiuntura` | Congiuntura favorevole | Questo turno hai 3 movimenti politici in Fase A invece di 2. |
| `ambasciata` | Ambasciata galattica | Muovi 1 indicatore di 1 livello, poi pesca 1 carta. |
| `esplorativa` | Missione esplorativa | Guarda le prime 3 carte del mazzo Storia: tienine 1, scarta le altre. |
| `navale` | Blocco navale | Fino all'inizio del tuo prossimo turno nessuno può schierare armate in Fase B. |
| `censimento` | Censimento galattico | Scarta 1 tessera del Mercato a tua scelta e rivelane una nuova. |
| `corsa` | Corsa allo spazio | Se in questo turno colonizzi un Pianeta, piazzaci subito 1 tua armata (anche prima del round 3). |
| `sabotaggio` | Sabotaggio | Un avversario a tua scelta scarta 1 carta a caso dalla mano. |
| `penale` | Colonia penale | Piazza 1 tua armata su un Pianeta dove non sei ancora presente, ignorando la Configurazione. |
| `esproprio` | Espropriazione | Su un Pianeta dove sei presente: rimuovi 1 armata avversaria e piazzane 1 tua. |
| `rivolta` | Rivolta coloniale | Scegli un Pianeta: tutte le armate sopra tornano ai rispettivi proprietari. Gli omini restano. |
| `trattato` | Trattato segreto | Scegli un avversario: scambiate 1 carta a caso dalle vostre mani. |

### Specifica puntuale

| id | Effetto da implementare |
|---|---|
| `rivoluzione` | Scelta fra tutte le coppie (tracciato, direzione) con destinazione nel range e tracciato non bloccato — **ignorando il divieto d'inversione**. Applica la mossa e la registra in `mosseQuestoTurno`. |
| `crisi` | Scelta di un tracciato non già bloccato. Aggiunge `{ tracciato, proprietario: giocatoreAttivo }` a `bloccoTracciati`. Il blocco decade all'inizio del prossimo turno del proprietario. Vale per tutti, proprietario incluso. |
| `mobilitazione` | Scelta fra i pianeti in gioco dove il piazzamento è legale (§7.4, primi tre punti). Aggiunge 1 armata. Non consuma l'azione di Fase B. |
| `truppe` | Due scelte in sequenza: pianeta di partenza fra quelli dove hai ≥ 1 armata, pianeta d'arrivo fra gli altri dove il piazzamento è legale. Sposta 1 armata. |
| `spionaggio` | Scelta di un avversario; mostra la sua mano (per un umano: una modale; per un bot: solo una riga di log). Poi pesca 1 carta. |
| `rotte` | Tutte e 4 le tessere del Mercato vanno negli scarti pianeti e si rivelano 4 nuove tessere. |
| `doppio` | `azioniPlanciaMax = 2`. Entrambe le azioni possono essere colonizzazioni. |
| `elezioni` | Scelta fra i tracciati non bloccati che non sono già a 3. Imposta il livello a 3. Non è una «mossa»: non va registrata in `mosseQuestoTurno`. |
| `propaganda` | Scelta fra le coppie (tracciato, direzione) tali che il livello finale (±2) sia nel range **e** il primo passo sia legale secondo §7.1. Applica due passi nella stessa direzione. |
| `embargo` | Scelta di un avversario: `saltaPesca = true`. Si consuma alla sua prossima Fase C. |
| `alleanza` | Il giocatore attivo pesca 1; poi sceglie un avversario che pesca 1. Entrambe le pescate rispettano il limite di mano. |
| `sussidi` | `sussidiAttivi = true`. A fine turno, se `azioniPlanciaUsate === 0`, pesca 2 carte. |
| `riforma` | `riformaInSospeso = true`. Alla chiusura della Fase B: scelta di una mossa singola legale (regole normali, §7.1); se dopo la mossa esiste almeno un match giocabile (tessera del Mercato colonizzabile, oppure pianeta in gioco su cui potresti schierare), `azioniPlanciaMax += 1` e si torna in Fase B. |
| `ritirata` | Scelta fra le coppie (pianeta, avversario) tali che tu sei presente sul pianeta e quell'avversario ha ≥ 1 armata lì. Rimuove 1 armata avversaria, che torna nella sua riserva. |
| `vertice` | Effetto automatico: ogni tracciato a 1 diventa 2, ogni tracciato a 5 diventa 4. Ignora i blocchi. |
| `segreto` | La carta non va negli scarti: si sposta in `scoperte`. Non occupa posto nel limite di mano. Vale 2 PV alla fine. |
| `colpo` | Scelta fra le coppie di tracciati (i, j) con i < j, entrambi non bloccati e con livelli diversi. Scambia i due livelli. Non registra mosse. |
| `congiuntura` | `mosseRimaste += 1` (quindi 3 movimenti in Fase A). |
| `ambasciata` | Scelta di una mossa singola legale (regole normali); applica; poi pesca 1 carta. Se non esiste nessuna mossa legale, pesca comunque. |
| `esplorativa` | Pesca fino a 3 carte dal mazzo (rimescolando gli scarti se serve), le mostra, una scelta la fa entrare in mano (marcata come pescata questo turno), le altre vanno negli scarti. Poi verifica il limite di mano. |
| `navale` | `bloccoNavale = { proprietario }`. Blocca l'azione B2 per **tutti**. Non blocca le armate piazzate dalle carte. Decade all'inizio del prossimo turno del proprietario. |
| `censimento` | Scelta di uno dei 4 slot del Mercato: quella tessera va negli scarti e viene rimpiazzata dal mazzo. |
| `corsa` | `corsaAlloSpazio = true`. Quando in questo turno viene colonizzato un pianeta, subito dopo il piazzamento dell'omino viene aggiunta 1 armata dello stesso giocatore su quel pianeta (se legale secondo §7.4, primi tre punti), e il flag si consuma. |
| `sabotaggio` | Scelta di un avversario con almeno 1 carta in mano: una carta casuale della sua mano va negli scarti. |
| `penale` | Scelta fra i pianeti in gioco dove la tua forza è **esattamente 0** e il piazzamento è legale. Aggiunge 1 armata. |
| `esproprio` | Scelta fra le coppie (pianeta, avversario) tali che tu sei presente, il piazzamento di una tua armata è legale e quell'avversario ha ≥ 1 armata lì. Rimuove 1 armata avversaria **e** piazza 1 tua armata: oscillazione di 2 sul conteggio delle forze. |
| `rivolta` | Scelta fra i pianeti con almeno 1 armata sopra. **Tutte** le armate di **tutti** i giocatori tornano nelle rispettive riserve. Gli omini restano, quindi il controllo torna di fatto al fondatore. |
| `trattato` | Scelta di un avversario con almeno 1 carta. Una carta casuale di ciascuno passa all'altro. La carta ricevuta è marcata come pescata questo turno (non rivelabile subito). Se tu non hai carte, l'effetto fallisce con una riga di log. |

### 8.1 Carte dell'espansione

Le 28 carte SUBITO nuove. Alcune pensano alle partite affollate: colpiscono «ogni avversario» (Carestia,
Tributo) o il giocatore che gioca dopo (Ostruzionismo); altre premiano i pianeti controllati di un certo
tracciato (Accademia, Caserme, Borsa, Veto, Mecenatismo). Gli effetti in corso durano fino all'inizio
del prossimo turno di chi li ha giocati, come Crisi di governo.

| id | Nome | Testo sulla carta |
|---|---|---|
| `radicale` | Radicalizzazione | Porta 1 indicatore al livello 1 o al livello 5, se è a non più di 2 livelli di distanza (non è una mossa). |
| `rimpasto` | Rimpasto | Alza di 1 livello un indicatore e abbassa di 1 livello un altro indicatore (non sono mosse). |
| `polarizzazione` | Polarizzazione | Scegli 1 o 2 indicatori a livello 2 o 4 e portali all'estremo più vicino (non sono mosse). |
| `ribaltone` | Ribaltone | Capovolgi 1 indicatore: il livello 1 diventa 5, il 2 diventa 4, e viceversa (non è una mossa). |
| `lobby` | Lobby | Scegli un tracciato e una direzione: fino all'inizio del tuo prossimo turno il suo indicatore può muoversi solo in quella direzione. |
| `prelazione` | Prelazione | Colonizza subito una tessera del Mercato che combacia con la Configurazione. Non conta come azione di plancia. |
| `investimenti` | Investimenti | Se in questo turno colonizzi un Pianeta, pesca 2 carte. |
| `accademia` | Accademia delle scienze | In questo turno hai 1 movimento politico in più per ogni Pianeta con un requisito SCI che controlli (al massimo 2). |
| `leva` | Leva di massa | Piazza 1 tua armata su ogni Pianeta che hai fondato e su cui non hai armate (al massimo 3), ignorando la Configurazione. |
| `caserme` | Caserme | Piazza 1 tua armata per ogni Pianeta con un requisito MIL che controlli (al massimo 2), su Pianeti dove sei presente, ignorando la Configurazione. |
| `sbarco` | Sbarco | Piazza 2 tue armate su un Pianeta in gioco dove non sei presente, ignorando la Configurazione. |
| `resistenza` | Resistenza | Scegli un Pianeta che hai fondato: ogni avversario che vi ha armate ne rimette 1 nella sua riserva. |
| `assedio` | Assedio | Scegli un Pianeta in gioco: fino all'inizio del tuo prossimo turno nessuno può piazzarvi armate. |
| `carestia` | Carestia | Ogni avversario con almeno 2 carte in mano ne scarta 1 a caso. |
| `censura` | Censura | Fino all'inizio del tuo prossimo turno nessun avversario può rivelare carte. |
| `mercatonero` | Mercato nero | Pesca 2 carte, poi scarta 1 carta a tua scelta dalla mano. |
| `archivi` | Archivi imperiali | Guarda gli scarti del mazzo Storia e riprendi in mano 1 carta a tua scelta. |
| `profonda` | Esplorazione profonda | La tessera del Mercato che vale meno va negli scarti; al suo posto entra la prima tessera da 4-5 PV del mazzo Pianeti. |
| `tributo` | Tributo | Ogni avversario che controlla più Pianeti di te ti dà 1 carta a caso dalla sua mano. |
| `furto` | Furto di segreti | Prendi 1 carta a caso dalla mano di un avversario a tua scelta. |
| `amnistia` | Amnistia | Finiscono subito tutti gli effetti in corso: blocchi dei tracciati, Blocco navale, Lobby, Assedio, Censura, Concessione esclusiva, Embargo, Mozione di sfiducia e Ostruzionismo. |
| `sfiducia` | Mozione di sfiducia | Un avversario a tua scelta non può fare azioni di plancia nel suo prossimo turno. |
| `ostruzionismo` | Ostruzionismo | Il giocatore che gioca dopo di te ha 1 solo movimento politico nel suo prossimo turno. |
| `terraformazione` | Terraformazione | Metti questa carta sotto un Pianeta che controlli: a fine partita quel Pianeta vale 2 PV in più per chi lo controlla. |
| `borsa` | Borsa galattica | Pesca 1 carta per ogni Pianeta con un requisito ECO che controlli (al massimo 2). |
| `veto` | Veto | Per ogni Pianeta con un requisito DIP che controlli (al massimo 2) scegli un tracciato: nessuno può muoverne l'indicatore fino all'inizio del tuo prossimo turno. |
| `mecenatismo` | Mecenatismo | Gioca questa carta scoperta davanti a te: a fine partita vale 1 PV per ogni Pianeta con un requisito CUL che controlli (al massimo 3). Non conta nel limite di mano. |
| `esclusiva` | Concessione esclusiva | Scegli una tessera del Mercato: fino all'inizio del tuo prossimo turno nessun avversario può colonizzarla. |

| id | Effetto da implementare |
|---|---|
| `radicale` | Scelta fra le coppie (tracciato non bloccato, estremo 1 o 5) con l'indicatore diverso dall'estremo e a non più di 2 livelli da esso. Imposta il livello. Non è una mossa: non va registrata in `mosseQuestoTurno`. |
| `rimpasto` | Scelta fra le coppie ordinate (su, giù) di tracciati diversi e non bloccati, con su < 5 e giù > 1. +1 al primo, −1 al secondo. Non sono mosse. |
| `polarizzazione` | Scelta fra gli insiemi di 1 o 2 tracciati non bloccati a livello 2 o 4. Ognuno va all'estremo più vicino (2 → 1, 4 → 5). Non sono mosse. |
| `ribaltone` | Scelta fra i tracciati non bloccati che non sono a 3. Il livello `v` diventa `6 − v`. Non è una mossa. |
| `lobby` | Scelta di una coppia (tracciato non bloccato e senza Lobby, direzione). Aggiunge `{ tracciato, direzione, proprietario }` a `lobby`: le mosse nell'altra direzione sono illegali per tutti, proprietario incluso, comprese quelle delle carte (§7.1, punto 2). Non tocca gli effetti che non sono mosse. Decade all'inizio del prossimo turno del proprietario. |
| `prelazione` | Scelta fra gli slot del Mercato che il giocatore può colonizzare adesso (§7.2, Concessione esclusiva compresa; servono omini in riserva). Colonizza come B1 ma **non** consuma l'azione di plancia: `azioniPlanciaUsate` resta invariato. |
| `investimenti` | `investimentiAttivi = true`. Alla prossima colonizzazione B1 del turno il giocatore pesca 2 carte (poi il limite di mano) e il flag si consuma. Si azzera a inizio turno. |
| `accademia` | `mosseRimaste += min(2, controllati con un requisito SCI)`. Senza pianeti SCI controllati fallisce con una riga di log. |
| `leva` | Automatica: sui pianeti fondati dal giocatore dove non ha armate, in ordine di PV decrescente e fino a 3, aggiunge 1 armata dove il piazzamento è legale (§7.4, primi quattro punti). |
| `caserme` | `n = min(2, controllati con un requisito MIL)`. `n` scelte in sequenza fra i pianeti dove il giocatore è presente e il piazzamento è legale; 1 armata per scelta. |
| `sbarco` | Scelta fra i pianeti dove la forza del giocatore è 0 e il piazzamento è legale. Aggiunge 2 armate (la seconda solo se ancora legale, cioè con riserva). |
| `resistenza` | Scelta fra i pianeti fondati dal giocatore su cui almeno un avversario ha armate. Ogni avversario con ≥ 1 armata lì ne rimette 1 nella riserva. |
| `assedio` | Scelta fra i pianeti in gioco non già assediati. Aggiunge `{ planetId, proprietario }` ad `assedio`: nessuno può piazzarvi armate, né in Fase B né con le carte (§7.4). Decade all'inizio del prossimo turno del proprietario. |
| `carestia` | Automatica: ogni avversario con almeno 2 carte in mano ne scarta 1 a caso. |
| `censura` | `censura = { proprietario }`: gli altri giocatori non possono rivelare carte (il comando è rifiutato). Decade all'inizio del prossimo turno del proprietario. |
| `mercatonero` | Pesca 2 carte (rimescolando gli scarti se serve), poi scelta di 1 carta della mano da scartare, anche una appena pescata. Poi il limite di mano. |
| `archivi` | Scelta fra le carte negli scarti (esclusa questa): va in mano, marcata come pescata in questo turno. Poi il limite di mano. |
| `profonda` | Automatica: la tessera del Mercato di PV più basso (a parità la prima) va negli scarti pianeti; al suo posto entra la prima tessera da 4-5 PV del mazzo Pianeti, tolta dal mazzo, che per il resto non cambia ordine. Se nel mazzo non ce ne sono, fallisce. |
| `tributo` | Automatica: ogni avversario che controlla più pianeti del giocatore e ha carte in mano gli dà 1 carta a caso, marcata come pescata in questo turno. Poi il limite di mano. |
| `furto` | Scelta di un avversario con carte in mano: 1 sua carta a caso passa al giocatore, marcata come pescata in questo turno. Poi il limite di mano. |
| `amnistia` | Automatica: svuota `bloccoTracciati`, `bloccoNavale`, `lobby`, `assedio`, `censura`, `esclusiva` e azzera `saltaPesca`, `saltaAzioni`, `unaMossa` di tutti. Se nel turno sono in corso Mozione di sfiducia o Ostruzionismo, finiscono anche quelli (`azioniPlanciaMax` torna almeno 1, `mosseRimaste += 1`). Senza effetti in corso fallisce con una riga di log. |
| `sfiducia` | Scelta di un avversario: `saltaAzioni = true`. All'inizio del suo turno `azioniPlanciaMax = 0` e `sfiduciaAttiva = true`: in quel turno nemmeno Doppio mandato, Riforma o Prelazione gli danno azioni di plancia (Prelazione non consuma azioni e resta possibile). |
| `ostruzionismo` | Automatica sul giocatore che gioca dopo (`giocatoreDopo`; fallisce se non c'è o se è il giocatore stesso, come a 2 con la rotazione): `unaMossa = true`. All'inizio del suo turno `mosseRimaste = 1`. |
| `terraformazione` | Scelta fra i pianeti controllati: la carta va sotto il pianeta (`PlanetInPlay.carte`) invece che negli scarti. A fine partita il pianeta vale 2 PV in più a carta per chi lo controlla (§10). Se il giocatore non controlla nulla, la carta va negli scarti. |
| `borsa` | Pesca `min(2, controllati con un requisito ECO)` carte. Senza pianeti ECO controllati fallisce. |
| `veto` | `n = min(2, controllati con un requisito DIP)` blocchi come Crisi di governo, scelti in sequenza fra i tracciati non bloccati. Vale per tutti, proprietario incluso. |
| `mecenatismo` | La carta non va negli scarti: si sposta in `scoperte`, come Segreto di stato, e non conta nel limite di mano. A fine partita vale `min(3, controllati con un requisito CUL)` PV. |
| `esclusiva` | Scelta fra gli slot del Mercato con una tessera non già riservata. Aggiunge `{ planetId, proprietario }` a `esclusiva`: gli altri giocatori non possono colonizzarla (B1 e Prelazione). Decade all'inizio del prossimo turno del proprietario. |

---

## 9. Le 36 carte FINE PARTITA: specifica di punteggio

Restano in mano e si rivelano solo al calcolo finale. **Non sono mai giocabili durante la partita.**

| id | Nome | Testo sulla carta |
|---|---|---|
| `egemonia` | Egemonia militare | +2 PV se controlli almeno 2 Pianeti con un requisito MIL. |
| `commercio` | Impero commerciale | +2 PV se controlli almeno 2 Pianeti con un requisito ECO. |
| `rinascimento` | Rinascimento | +2 PV se controlli almeno 2 Pianeti con un requisito CUL. |
| `flotta` | Grande flotta | +1 PV ogni 2 tue armate presenti sui Pianeti. |
| `espansione` | Espansione | +2 PV se hai omini su almeno 4 Pianeti. |
| `simbolica` | Conquista simbolica | +3 PV se controlli il Pianeta con più armate totali sopra. |
| `trionfo` | Trionfo diplomatico | +2 PV se controlli almeno 2 Pianeti con un requisito DIP. |
| `custodi` | Custodi della natura | +2 PV se controlli almeno 2 Pianeti con un requisito NAT. |
| `culla` | Culla della civiltà | +2 PV se controlli almeno 2 Pianeti con un requisito SCI. |
| `fortezza` | Fortezza orbitale | +1 PV per ogni Pianeta su cui hai 2 armate. |
| `minore` | Impero minore | +2 PV se controlli almeno 3 Pianeti minori (1-2 PV). |
| `corona` | Corona galattica | +3 PV se controlli almeno 1 Pianeta maggiore (4-5 PV). |
| `equilibrio` | Equilibrio politico | +3 PV se i Pianeti che controlli hanno requisiti di almeno 4 tracciati diversi. |
| `rete` | Rete commerciale | +1 PV ogni 2 Pianeti che controlli. |
| `contatto` | Primo contatto | +2 PV se sei presente (omino o armata) su almeno 5 Pianeti. |
| `modello` | Colonia modello | +3 PV se controlli il Pianeta di valore più alto fra quelli in gioco. |
| `concordia` | Concordia | +2 PV se controlli almeno 2 Pianeti su cui nessun avversario è presente. |
| `totale` | Egemonia totale | +4 PV se controlli almeno 4 Pianeti. |

### Specifica puntuale

Nelle formule: `controllati` = pianeti in gioco di cui il giocatore è controllore (§7.3); `armate` =
totale delle sue armate su tutti i pianeti; `omini` = numero di pianeti di cui è fondatore.

| id | Punteggio |
|---|---|
| `egemonia` | `controllati` con un requisito MIL ≥ 2 → +2 |
| `commercio` | idem con ECO → +2 |
| `rinascimento` | idem con CUL → +2 |
| `trionfo` | idem con DIP → +2 |
| `custodi` | idem con NAT → +2 |
| `culla` | idem con SCI → +2 |
| `flotta` | `floor(armate / 2)` |
| `espansione` | `omini ≥ 4` → +2 |
| `simbolica` | sia `M` il massimo di armate totali su un singolo pianeta (somma di tutti i giocatori), con `M > 0`: se il giocatore controlla almeno uno dei pianeti con esattamente `M` armate → +3 |
| `fortezza` | +1 per ogni pianeta dove il giocatore ha **2** armate |
| `minore` | almeno 3 `controllati` di classe minore (pv ≤ 2) → +2 |
| `corona` | almeno 1 `controllato` di classe maggiore (pv ≥ 4) → +3 |
| `equilibrio` | unione dei tracciati citati dai requisiti dei `controllati`: se ha cardinalità ≥ 4 → +3 |
| `rete` | `floor(controllati / 2)` |
| `contatto` | presente (forza > 0) su almeno 5 pianeti → +2 |
| `modello` | sia `V` il PV massimo fra i pianeti **in gioco**: se ne controlla almeno uno con `pv === V` → +3 |
| `concordia` | almeno 2 `controllati` su cui nessun avversario è presente → +2 |
| `totale` | `controllati ≥ 4` → +4 |

### 9.1 Carte dell'espansione

Le 18 carte FINE PARTITA nuove. Le relative (Dominio assoluto, Arsenale, Signore della guerra) sono più
difficili in tanti; Rincorsa premia chi resta indietro. Soglie e premi sono stati tarati con le partite fra
bot, abbassando quelli delle carte che facevano punti troppo di rado: tenute fino alla fine le nuove valgono in
media 0,9 PV (da 0,6 a 1,3), le originali 0,8 (da 0,25 a 2,1); vedi `analisi/README.md`.

| id | Nome | Testo sulla carta |
|---|---|---|
| `collezione` | Collezionista | +1 PV se controlli Pianeti di 2 classi diverse, +3 PV se di tutte e 3 (minore, medio, maggiore). |
| `media` | Ceto medio | +1 PV per ogni Pianeta medio (3 PV) che controlli, al massimo 3. |
| `tesoro` | Tesoro galattico | +3 PV se i Pianeti che controlli valgono in tutto almeno 8 PV. |
| `dominio` | Dominio assoluto | +2 PV se controlli almeno 1 Pianeta e nessun avversario ne controlla più di te. |
| `rincorsa` | Rincorsa | +1 PV per ogni avversario che ha più omini in gioco di te (al massimo 2). |
| `guarnigione` | Guarnigione | +1 PV per ogni Pianeta che controlli con almeno 1 tua armata sopra, al massimo 3. |
| `invasore` | Invasore | +1 PV se hai armate su un Pianeta fondato da un avversario, +3 PV invece se ne controlli uno. |
| `esercito` | Esercito permanente | +1 PV se hai armate su almeno 2 Pianeti diversi, +2 PV se su almeno 3. |
| `arsenale` | Arsenale | +2 PV se nessun avversario ha più armate di te in riserva. |
| `pace` | Pace armata | +2 PV se controlli 2 Pianeti diversi: uno con un requisito MIL e uno con un requisito DIP. |
| `progresso` | Progresso sostenibile | +2 PV se controlli 2 Pianeti diversi: uno con un requisito SCI e uno con un requisito NAT. |
| `eta` | Età dell'oro | +2 PV se controlli 2 Pianeti diversi: uno con un requisito ECO e uno con un requisito CUL. |
| `moderati` | Moderazione | +2 PV se controlli almeno 2 Pianeti con un requisito «= 3». |
| `liberi` | Libero pensiero | +2 PV se controlli almeno 2 Pianeti con un requisito «≥» o «≤». |
| `infiltrati` | Infiltrati | +2 PV se hai armate su almeno 2 Pianeti fondati da avversari. |
| `biblioteca` | Biblioteca galattica | +1 PV per ogni altra carta FINE PARTITA che hai in mano. |
| `pulite` | Mani pulite | +3 PV se non hai carte SUBITO in mano. |
| `signore` | Signore della guerra | +3 PV se hai più armate sui Pianeti di ogni avversario. |

| id | Punteggio |
|---|---|
| `collezione` | `controllati` di 2 classi diverse → +1; di tutte e 3 (minore, media, maggiore) → +3 |
| `media` | +1 per ogni `controllato` da 3 PV, al massimo 3 |
| `tesoro` | somma dei PV stampati dei `controllati` ≥ 8 → +3 (Terraformazione non conta) |
| `dominio` | `controllati > 0` e nessun avversario ne ha di più (la parità basta) → +2 |
| `rincorsa` | +1 per ogni avversario con più `omini`, al massimo 2 |
| `guarnigione` | +1 per ogni `controllato` con almeno 1 armata del giocatore, al massimo 3 |
| `invasore` | armate del giocatore su almeno 1 pianeta fondato da un avversario → +1; se ne controlla almeno uno → +3 invece |
| `esercito` | armate del giocatore su 2 pianeti diversi → +1; su almeno 3 → +2 |
| `arsenale` | nessun avversario ha più armate in riserva (la parità basta) → +2 |
| `pace` | due `controllati` diversi, uno con un requisito MIL e l'altro con un requisito DIP → +2 |
| `progresso` | idem con SCI e NAT → +2 |
| `eta` | idem con ECO e CUL → +2 |
| `moderati` | almeno 2 `controllati` con un requisito «= 3» → +2 |
| `liberi` | almeno 2 `controllati` con un requisito «≥» o «≤» → +2 |
| `infiltrati` | armate del giocatore su almeno 2 pianeti fondati da avversari → +2 |
| `biblioteca` | +1 per ogni **altra** carta FINE PARTITA in mano |
| `pulite` | nessuna carta SUBITO in mano → +3 |
| `signore` | `armate > 0` e più di quelle di ogni avversario sui pianeti (in parità niente) → +3 |

---

## 10. Punteggio finale

Al termine dell'ultimo round, per ciascun giocatore:

1. **Omini:** +1 PV per ogni omino in gioco (= per ogni pianeta di cui è fondatore).
2. **Pianeti controllati:** +PV della tessera per ogni pianeta di cui è controllore (§7.3), più 2 PV
   per ogni Terraformazione messa sotto quel pianeta.
3. **Carte SUBITO rimaste coperte in mano:** +1 PV ciascuna.
4. **Segreto di stato** scoperto davanti a sé: +2 PV ciascuno. **Mecenatismo** scoperto: +1 PV per ogni
   pianeta controllato con un requisito CUL, al massimo 3.
5. **Carte FINE PARTITA in mano:** si rivelano e si risolvono secondo §9.

**Spareggio**, in quest'ordine: più omini in gioco → più armate in gioco → **ultimo nell'ordine di
turno** (chi gioca più tardi vince la parità; con la variante §5.5, nell'ordine dell'ultimo round).

Il risultato deve essere presentato con il dettaglio voce per voce, non solo il totale: serve
all'autore per capire da dove arrivano i punti quando bilancia il gioco.

### 10.1 Variante facoltativa: compensazione per l'ordine di turno

Chi gioca per primo è avvantaggiato (analisi in `analisi/`). Con la variante attiva, a fine partita il
giocatore al posto `k` dell'ordine di turno, contando da 0, prende `k × c` PV, dove `c` è la
compensazione scelta prima della partita: con `c = 1` il 2º prende +1, il 3º +2, il 4º +3.

- `c` è un intero da 0 a 3; 0 (il valore predefinito) sono le regole base. Il sito offre 0, 1 e 2.
- Nel punteggio è una voce a parte, «Compensazione per l'ordine di turno», e conta nel totale prima
  dello spareggio.
- Nelle simulazioni (72 pianeti e 92 carte) `c = 1` rende la partita quasi pari a 2 giocatori (52/48) e a 3
  (33/30/36); a 4 favorisce l'ultimo (32%) e da 5 giocatori in su lo favorisce troppo (a 8 l'ultimo vince il
  29% delle partite, il primo il 5%). A 2 giocatori `c = 2` dà 45/55.

---

## 11. L'avversario artificiale

Il bot deve essere **onesto**: usa solo informazioni pubbliche (tracciati, Mercato, pianeti in gioco,
numero di carte in mano altrui) e la propria mano. Non legge le mani avversarie né il mazzo.

### 11.1 Funzione di valutazione

Data una Configurazione ipotetica `T`, il valore per il bot `p` è:

```
valore(T) = miglioreAzione(T) + flessibilità(T) − regalo(T) − difesa(T) + rumore
```

- `miglioreAzione` = somma delle `k` azioni di valore più alto fra quelle possibili con `T` (`k` = azioni di
  plancia del turno: 1, oppure 2 con Doppio mandato; colonizzare richiede un omino in riserva, schierare
  un'armata in riserva):
  - per ogni tessera del Mercato giocabile con `T`: `pv * 10 + 6 + obiettivi`
  - per ogni pianeta in gioco dove potrebbe schierare (se round ≥ 3 e nessun blocco navale):
    `pv * 9` se l'armata gli **fa conquistare** il controllo che non aveva, `pv * 2.2` se lo
    consolida, `pv * 0.8` altrimenti, sempre `+ obiettivi`
- `obiettivi` = 8 × quanto l'azione fa crescere il potenziale delle carte FINE PARTITA che il bot ha in
  mano. Il potenziale di una carta è il suo punteggio se la condizione è già vera; per le carte a soglia
  (2 pianeti con un requisito ECO, 4 omini, 4 pianeti controllati…) è altrimenti metà del premio in
  proporzione ai progressi (1 pianeta ECO su 2 → metà di metà del premio)
- `flessibilità` = 1.2 per ogni tessera del Mercato giocabile + 0.5 per ogni pianeta in gioco su cui
  potrebbe schierare (misura quante porte restano aperte)
- `regalo` = 0.5 × Σ (pv × 0.35) sulle tessere del Mercato che `T` rende giocabili — penalizza le
  configurazioni che servono anche agli altri
- `difesa` = 2 × pv della tessera migliore che il **giocatore successivo** potrà rendere giocabile con le
  sue 2 mosse partendo da `T` (contando il suo divieto d'inversione e i tracciati che resteranno bloccati),
  escluse quelle che il bot prende in questo turno. Conta **solo se il bot fa almeno un'azione** con `T`:
  quando non può prendere nulla non spreca il turno a fare ostruzione (fra bot che si bloccano a vicenda
  le partite si fermerebbero). Vale 0 se il successivo non ha omini o se dopo il bot la partita finisce
- `rumore` = valore casuale in [0, 0.9), per evitare bot identici e prevedibili; ai livelli facile e normale
  è molto più grande (§11.6)

### 11.2 Fase A

Enumera tutte le sequenze legali delle mosse che restano nel turno (2, oppure 3 con Congiuntura
favorevole: al massimo 12 × 12 × 12), valuta la Configurazione risultante e sceglie la prima mossa della
sequenza migliore. Se una sequenza si interrompe perché non esistono altre mosse legali, valuta la
configurazione a cui è arrivata. Con Riforma attiva aggiunge il valore della migliore azione in più che
la mossa dopo la Fase B potrebbe aprire.

### 11.3 Fase B

Sceglie l'azione di valore massimo con la stessa scala della §11.1, difesa compresa (colonizzare una
tessera la toglie dalle minacce). Con Sussidi attivi e nessuna azione ancora fatta, passare vale 20 (le
2 carte). Se nessuna azione è disponibile, passa.

### 11.4 Rivelazione delle carte

All'inizio del turno il bot stima il **guadagno** di ogni carta rivelabile e rivela quella col guadagno
più alto, se è positivo. Il costo-opportunità è reale: una carta SUBITO lasciata coperta vale 1 PV, quindi
il guadagno toglie un **costo** di 10 (1 PV nella scala della §11.1), ridotto a 3 se la mano è piena
(con la pesca di fine turno una carta andrebbe scartata comunque).

Per le carte che cambiano il turno, il guadagno è il confronto fra il valore del turno (la sequenza
migliore della §11.2) con l'effetto e senza, meno il costo; se la carta offre opzioni, conta la migliore.

| Carta | Guadagno |
|---|---|
| `segreto` | 10, sempre (da 1 PV coperta a 2 PV scoperta) |
| `congiuntura`, `doppio`, `riforma`, `vertice` | valore del turno con l'effetto − valore senza − costo |
| `rivoluzione`, `propaganda`, `elezioni`, `colpo`, `crisi` | come sopra, con l'opzione migliore che la carta offrirebbe |
| `ambasciata` | come sopra, senza costo (la carta fa pescare) e con 2 di margine |
| `truppe` | 10 × il miglior spostamento d'armata (PV controllati + potenziale delle carte FINE) − costo |
| `mobilitazione` | 10 × il miglior piazzamento d'armata (stessa misura) − costo |
| `sussidi` | 6 se nessuna Configurazione raggiungibile nel turno apre un'azione di plancia |
| `spionaggio` | 2 se la mano è piena (con la carta pescata sceglie meglio cosa scartare) |
| `esproprio` | 12 se esiste una coppia (pianeta, avversario) dove lo scambio gli fa conquistare il controllo |
| `rivolta` | 12 se esiste un pianeta che non controlla e dove azzerare le armate glielo farebbe controllare |
| `ritirata` | 12 se è presente su un pianeta che non controlla e dove un avversario ha armate |
| `penale` | 12 se esiste un pianeta da 3+ PV dove non è presente e può schierare |
| `corsa` | 12 se almeno una tessera del Mercato è giocabile |
| `rotte`, `censimento` | 8 se nessuna tessera del Mercato è giocabile e round ≥ 2 |
| `navale` | 3 se round ≥ 3 e controlla almeno un pianeta, con probabilità 0.6 |
| `esplorativa` | 3 con probabilità 0.45 |
| `sabotaggio` | 3 con probabilità 0.4 |
| `embargo` | 3 con probabilità 0.35 |
| `alleanza` | 3 con probabilità 0.3 |
| `trattato` | 3 con probabilità 0.2 |
| `radicale`, `rimpasto`, `polarizzazione`, `ribaltone`, `lobby`, `accademia`, `veto`, `amnistia` | valore del turno con l'opzione migliore − valore senza − costo (per la Lobby la difesa tiene conto del senso vietato) |
| `prelazione` | valore della colonizzazione + valore del resto del turno (con l'azione ancora disponibile) − valore del turno senza − costo |
| `investimenti` | 10 per carta pescata (3 oltre il limite di mano), × 2, − costo, se nel turno può colonizzare |
| `borsa`, `furto`, `tributo` | 10 per carta ricevuta (3 oltre il limite), più 3 per carta tolta a un avversario, − costo |
| `leva`, `caserme`, `sbarco` | 10 × quanto rendono le armate (PV controllati + potenziale delle carte FINE), più qualcosa per la difesa, − costo |
| `resistenza` | 10 × quanto rende togliere le armate avversarie sul pianeta migliore, più 3 ad armata, − costo |
| `carestia` | 12 × avversari colpiti / avversari totali − costo |
| `mercatonero` | 4 (la mano resta uguale, con una carta scelta) |
| `archivi` | 10 × il valore della carta migliore negli scarti (vedi §11.5) − costo |
| `terraformazione` | 18 se controlla un pianeta senza avversari presenti, altrimenti 10, − costo |
| `mecenatismo` | 10 × min(3, pianeti CUL controllati) + 2 − costo |
| `sfiducia`, `ostruzionismo` | 16 (o 12) / avversari − costo: in due conviene, in tanti solo con la mano piena |
| `profonda` | 8 se nessuna tessera del Mercato è giocabile e round ≥ 2 |
| `assedio` | 3 dal round 2 se controlla un pianeta conteso, con probabilità 0.5 |
| `esclusiva` | 3 se una tessera è a 1-2 passi e non ancora giocabile, con probabilità 0.5 |
| `censura` | 3 con probabilità 0.3 |

### 11.5 Scelte del bot dentro gli effetti

- **mossa** (Rivoluzione, Propaganda, Ambasciata, Riforma) → quella dopo cui il turno vale di più,
  contando le mosse che restano
- **tracciato** (Elezioni, blocco di Crisi) e **scambio** (Colpo di stato) → idem; per Crisi il valore
  conta anche la difesa, perché il blocco vale per il giocatore successivo
- **piazzamento armata** → dove rende di più in PV controllati e potenziale delle carte FINE, a parità
  quello di PV più alto
- **trasferimento di truppe** → la coppia partenza/arrivo che rende di più con la stessa misura
- **bersaglio ostile** (Embargo, Sabotaggio) → l'avversario in testa, stimato come
  `Σ (omini + pv dei pianeti controllati)`
- **bersaglio amichevole** (Alleanza, Trattato) → l'avversario più debole con lo stesso stimatore
- **tessera da scartare** (Censimento) → una non giocabile, di PV più alto
- **carta da scartare** (limite di mano) → quella che vale meno da qui a fine partita, in PV:
  - una SUBITO coperta vale 1 più 0.3 per la possibilità di rivelarla, che scende a 0.15 quando resta
    1 turno e a 0 quando non ne restano
  - Segreto di stato vale 2 se resta un turno per rivelarlo, altrimenti 1
  - una FINE PARTITA vale i punti attesi: la media su 32 futuri simulati in cui il bot colonizza 0.5
    pianeti a turno, presi a caso fra quelli non ancora in gioco, e dal round 3 schiera 0.4 armate a turno
    sui propri pianeti (il ritmo medio delle partite fra bot); il punteggio di ogni futuro è quello della §9
- **carta da tenere** (Missione esplorativa, Archivi imperiali) → quella che vale di più con la stessa misura
- **Configurazione** (Radicalizzazione, Rimpasto, Polarizzazione, Ribaltone) e **Lobby** → quella dopo cui
  il turno vale di più
- **pianeta** per Resistenza → dove togliere le armate fa riconquistare il controllo, poi il PV più alto;
  per Assedio → un proprio pianeta conteso; per Terraformazione → quello con il margine di forza più largo
- **tessera** per Prelazione → quella che vale di più da colonizzare; per Concessione esclusiva → la più
  ricca fra quelle vicine (PV × 10 − 8 × passi mancanti)

Tutte le scelte del bot devono essere deterministiche a parità di seed.

### 11.6 Livelli

Il bot descritto qui sopra è il livello **difficile**. Gli altri due ne tolgono dei pezzi e aggiungono errore:
alla valutazione di ogni Configurazione (§11.1) si somma un numero casuale fra 0 e un massimo, in PV.

| Livello | Difesa | Obiettivi | Errore massimo |
|---|---:|---|---:|
| facile | 0 | no | 6 PV |
| normale | 0 | sì | 3 PV |
| difficile | 2 | sì | 0,09 PV |

Nelle simulazioni (2 giocatori, 600 partite per coppia) il difficile batte il normale nel 72% delle partite, il
normale batte il facile nell'81%, il difficile batte il facile nel 90%. Il facile batte comunque nel 98% delle
partite un giocatore che muove a caso.

Il livello vale per tutti i bot della partita e non cambia durante la partita: con lo stesso seed, lo stesso
livello e le stesse scelte la partita si ripete identica.

---

## 12. Interfaccia

### 12.1 Design tokens

```css
--bg: #f4f2ec;      /* sfondo pagina */
--panel: #fffdf8;   /* pannelli */
--ink: #1d2230;     /* testo */
--muted: #6b7280;   /* testo secondario */
--line: #d9d5ca;    /* bordi */
--accent: #1f3a68;  /* blu istituzionale: titoli, bottoni, barra azione */
```

Titoli in un serif (Georgia o equivalente), corpo in sans di sistema. L'estetica di riferimento è
quella del print & play dell'autore: sobria, tipografica, niente gradienti né ombre marcate.

### 12.2 Schermate

**Preparazione.** Dimensione del mazzo (ridotto di default, `max(26, 6n − 6)` carte / completo 92),
numero di giocatori (da 2 a 8, sette pulsanti con sotto il conteggio dei round), per ogni posto nome e
tipo (umano / bot), livello dei bot
(facile / normale di default / difficile, §11.6) e loro velocità. Nelle opzioni avanzate: la variante
di compensazione (nessuna di default / +1 / +2 PV per posto, §10.1), la variante «chi comincia ruota»
(§5.5, spenta di default), la variante «carte di partenza» (§5.6, spenta di default) e il seed. Con la
rotazione il pannello giocatori li elenca nell'ordine del round in corso. Sopra le varianti un consiglio
dice quale conviene per il numero di giocatori scelto; se ne sono attive più di una, un avviso ricorda
che di solito se ne usa una sola.

**Partita.** Tre colonne che collassano in verticale sotto i 760 px:

- *sinistra:* i 6 tracciati e il pannello giocatori
- *centro:* Mercato (4 tessere) e Pianeti in gioco
- *destra:* la mano del giocatore di turno e il diario

In cima, una **barra azione** che dice sempre di chi è il turno, in che fase si è, cosa si può fare e
quanti movimenti o azioni restano. È l'elemento più importante dell'interfaccia: un giocatore nuovo
deve poter giocare leggendo solo quella.

**Fine partita.** Classifica con il dettaglio voce per voce di ogni giocatore.

### 12.3 I tracciati

Sei colonne. Testata colorata con il simbolo SVG, la sigla e il nome esteso. Sotto, 5 celle dal
livello 5 in alto al livello 1 in basso; la cella attuale è piena del colore del tracciato. Un
tracciato bloccato mostra un lucchetto, uno con la Lobby una freccia nel senso consentito. La barra
azione elenca gli effetti in corso (blocchi, Lobby, Assedio, Censura, Concessione esclusiva, Mozione di
sfiducia, Ostruzionismo, Investimenti).

Sopra e sotto ogni colonna, due frecce ▲ ▼ che in Fase A eseguono la mossa. **Le mosse illegali
devono essere disabilitate**, non solo rifiutate dopo il clic.

**Annulla movimento.** Finché il giocatore umano di turno ha fatto solo movimenti (nessuna carta
rivelata, nessuna azione di plancia, nessun passaggio), può annullarli uno alla volta, anche dopo
l'apertura automatica della Fase B. Un movimento non pesca e non rivela nulla di nascosto, quindi
annullarlo non dà informazioni in più. È una funzione dell'interfaccia: il motore non cambia.

### 12.4 Le tessere

Mostrano classe, nome, PV in un cerchio scuro e i requisiti. Nel digitale i requisiti sono riquadri
testuali (`MIL =3`) che si evidenziano in verde con una spunta quando sono soddisfatti; una tessera
interamente soddisfatta ha bordo verde e, se l'azione è disponibile, un pulsante «▶ COLONIZZA» o
«▶ SCHIERA ARMATA».

I pianeti in gioco mostrano i pezzi presenti (● omino, ▲ armata, nei colori dei giocatori) e il nome
di chi li controlla in quel momento.

**Anteprima delle mosse** (disattivabile). In Fase A, per il giocatore umano di turno, ogni tessera del
Mercato mostra con quali movimenti di questo turno si può colonizzare: i passi sui tracciati che la
tessera richiede e quanti movimenti restano da fare altrove, oppure «fuori portata». Si considerano
tutti i movimenti che restano, perché la Fase B si apre sulla Configurazione finale, e si rispettano
divieto d'inversione e blocchi. Dal round 3 lo stesso vale per i pianeti in gioco dove si potrà
schierare. Con mouse o tastiera, guardando una freccia, le tessere che quella mossa fa combaciare (o
smettere di combaciare) si contornano.

### 12.5 Hotseat

Se ci sono almeno due giocatori umani, fra un turno e l'altro compare una schermata «passa il
dispositivo a X» e la mano resta nascosta finché il giocatore di turno non conferma. Con un solo umano
la schermata non appare.

### 12.6 Diario

Ogni evento rilevante (mosse, colonizzazioni, carte rivelate, blocchi, eccezione dell'inversione)
produce una riga, con un separatore all'inizio di ogni round. È lo strumento principale di debug e di
bilanciamento: deve essere verboso e in italiano.

---

## 13. Generatore print & play

Un comando `npm run print` genera un PDF A4 pronto da stampare, **ricavando tutto dagli stessi JSON in
`data/`**: aggiungere una carta deve aggiornare il PDF senza ritocchi manuali.

Tecnica consigliata: comporre HTML con unità in millimetri e `@page { margin: 0 }`, poi stampare con
Playwright (`page.pdf({ format: 'A4', printBackground: true })`). Due documenti separati, uno
verticale e uno orizzontale per la plancia, uniti alla fine.

### 13.1 Contenuto, in ordine

| Pagina | Contenuto |
|---|---|
| 1 | Regolamento su 3 colonne |
| 2 | Aiuti giocatore: 2 per foglio, da ritagliare |
| 3 | Plancia (A4 **orizzontale**) |
| 4-9 | Tessere Pianeta: 12 per foglio, 58 × 68 mm |
| 10-20 | Carte Storia: 9 per foglio, 63 × 88 mm |
| 21-22 | Segnalini: 4 colori per foglio, gli indicatori sull'ultimo |

Totale 22 pagine (il numero è anche in `src/ui/pagineStampa.ts`, letto dalla home: `npm run print` si
ferma se non torna). I retri delle carte sono esclusi su richiesta dell'autore: in testa ai fogli delle
carte va la nota di stampare su carta spessa o incollare su cartoncino.

### 13.2 La tessera stampata

Questa è la differenza più importante rispetto al digitale. Sulla tessera **non** si stampano i
requisiti in forma testuale, ma una **miniatura dei 6 tracciati**, nello stesso ordine e con lo stesso
orientamento della plancia (5 in alto, 1 in basso) e con lo stesso simbolo in testa a ogni colonna.

- le caselle **piene del colore del tracciato** sono i livelli che soddisfano il requisito
- le caselle bianche appartengono a un tracciato che conta, ma a un livello sbagliato
- le colonne **grigie e scariche** sono tracciati che quel pianeta ignora

Così la lettura diventa geometrica e i simboli ≥ e ≤ spariscono: una casella accesa significa
«esattamente quel livello», due in alto significano ≥4, due in basso ≤2.

Sotto la miniatura, un riquadro tratteggiato ospita omini e armate. Il valore della tessera si legge
anche dallo spessore del bordo: 0,5 mm minore, 0,8 mm media, 1,2 mm maggiore.

### 13.3 La plancia

A4 orizzontale: a sinistra i 6 tracciati (colonne da 30 mm, celle da 19 mm) con le testate colorate e
i simboli; a destra il segnaround da 1 a 8 (con i round per numero di giocatori) e il promemoria del
turno; in basso la striscia del Mercato
con 4 spazi tratteggiati.

### 13.4 I segnalini

Per ciascuno degli 8 colori: 9 omini (●) e 12 armate (▲), quadretti da 13 mm con bordo e simbolo nel
colore del giocatore. Più i 6 indicatori dei tracciati, dischi da 17 mm con la sigla.

---

## 14. Piano di test

I test non sono un extra: sono il modo in cui si verifica che le regole siano implementate davvero.
Tutti devono girare con `npm test` senza browser.

### 14.1 Regole

- muovere un indicatore da 3 a 4 e poi tentare 4 → 3 nello stesso turno: **illegale**
- muovere da 3 a 4 in un turno e tentare 4 → 3 nel turno successivo: **illegale**
- nello stesso scenario, 4 → 5 resta **legale**
- un tracciato bloccato da Crisi di governo non è muovibile da nessuno, proprietario incluso, e si
  sblocca all'inizio del suo prossimo turno
- `canAddArmy` è falso con 2 armate già presenti, con riserva esaurita, e in Fase B con round < 3 o
  blocco navale attivo
- `giocabile()` verificato su almeno un pianeta per ciascun operatore (`=`, `≥`, `≤`)
- il controllo in caso di parità va al fondatore

### 14.2 Carte

Per **ciascuna** delle 56 carte SUBITO: a partire da uno stato sintetico con round 4, 3 pianeti in
gioco con armate miste e mani non vuote, rivelare la carta e verificare che (a) non lanci eccezioni,
(b) il turno prosegua fino alla fine della partita. Una carta che non chiama mai il proprio
completamento blocca il gioco: questo test lo intercetta.

Per le 36 carte FINE PARTITA: uno scenario costruito a mano con valori attesi calcolati a penna. Ad
esempio, con un giocatore che controlla Amsterra (1 PV), Pondravica (3), Grovak (5) ed Elyssendrae (4),
con 2 armate su Amsterra, 2 su Pondravica e 1 su Elyssendrae: `fortezza` = 2, `corona` = 3,
`equilibrio` = 3, `rete` = 2, `contatto` = 0, `modello` = 3, `concordia` = 2, `totale` = 4,
`minore` = 0, `culla` = 2. Ogni carta dell'espansione ha in più un test d'effetto puntuale.

### 14.3 Partite complete

Almeno 20 partite con soli bot (4 per ciascuna configurazione da 2, 3 e 4 giocatori, 2 per ciascuna da
5 a 8), a velocità piena, verificando che:

- la partita **termini** entro il numero di round previsto (un test che va in timeout segnala un
  effetto che non chiude)
- nessuna eccezione
- nessun pianeta duplicato in gioco
- nessun giocatore con più di 2 armate su un pianeta
- nessuna violazione del divieto d'inversione: si ottiene sostituendo la funzione che applica le mosse
  con una versione che registra ogni applicazione illegale, e controllando che l'elenco resti vuoto
  tranne quando la carta Rivoluzione è stata appena rivelata
- i punteggi finali cadano in un intervallo plausibile (vincitori fra 5 e 35 PV: in 8 i punteggi sono
  più bassi)

### 14.4 Determinismo

Due partite con lo stesso seed e le stesse decisioni devono produrre stati identici. Serve per
riprodurre i bug: il seed va mostrato nell'interfaccia di fine partita.

---

## 15. Milestone consigliate

Ordine di costruzione pensato per avere qualcosa di verificabile a ogni passo.

1. **Dati e tipi.** Caricamento e validazione dei JSON, tipi, test che contano 72 pianeti, 92 carte e
   verificano la coerenza dei requisiti.
2. **Regole pure.** Match, forza, controllo, legalità delle mosse, limiti armate. Test §14.1 verdi.
3. **Turno senza carte.** Fasi A e B, mercato, round, fine partita, punteggio base (omini + pianeti).
   Una partita si può già giocare, solo senza mazzo Storia.
4. **Punteggio completo** e carte FINE PARTITA. Test §14.2 (seconda parte) verdi.
5. **Carte SUBITO**, tutte e 56, con il sistema di scelte in sospeso. Test §14.2 (prima parte) verdi.
6. **Bot.** Test §14.3 verdi: a questo punto il gioco gira da solo.
7. **Interfaccia.** Solo ora: il motore è già dimostrato corretto.
8. **Print & play.**

Il punto 7 va dopo il 6 di proposito. Costruire l'interfaccia su un motore non testato significa
scoprire gli errori di regole attraverso i clic, che è il modo più lento possibile.

---

## 16. Glossario

| Termine | Significato |
|---|---|
| **Configurazione** | la combinazione delle posizioni dei 6 indicatori |
| **Tracciato** | una delle 6 scale politiche, da 1 a 5, con un solo indicatore condiviso |
| **Tessera / Pianeta** | una delle 72 tessere colonizzabili |
| **Mercato** | i 4 pianeti scoperti e disponibili alla colonizzazione |
| **Omino** | il pezzo che segna la colonizzazione; 1 solo per pianeta, del fondatore |
| **Armata** | pezzo che aggiunge forza; max 2 per giocatore per pianeta |
| **Fondatore** | chi ha colonizzato il pianeta; vince le parità di forza |
| **Controllore** | chi ha più forza su un pianeta e ne prende i PV a fine partita |
| **Match** | una tessera i cui requisiti sono tutti soddisfatti dalla Configurazione |
| **PV** | punti vittoria |
