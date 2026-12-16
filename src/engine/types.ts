// Tipi dello stato di gioco (SPEC §3). Nessuna dipendenza da React o dal DOM.

export type TrackId = 'MIL' | 'ECO' | 'SCI' | 'CUL' | 'NAT' | 'DIP';
export type Level = 1 | 2 | 3 | 4 | 5;
export type Op = '=' | '>=' | '<=';

export const TRACK_IDS: readonly TrackId[] = ['MIL', 'ECO', 'SCI', 'CUL', 'NAT', 'DIP'];

export interface Requirement {
  tracciato: TrackId;
  op: Op;
  valore: Level;
}

export interface Planet {
  id: string;
  nome: string;
  pv: 1 | 2 | 3 | 4 | 5;
  classe: 'minore' | 'media' | 'maggiore';
  requisiti: Requirement[];
}

export interface Card {
  id: string;
  tipo: 'subito' | 'fine';
  nome: string;
  testo: string;
  copie: number;
  fx?: string;
}

export interface TrackDef {
  id: TrackId;
  nome: string;
  colore: string;
  simbolo: string;
}

export interface IconDef {
  viewBox: string;
  paths: string;
}

export type Tracciati = Record<TrackId, Level>;

export interface Move {
  tracciato: TrackId;
  da: Level;
  a: Level;
}

export interface PlayerState {
  id: number;
  nome: string;
  colore: string;
  bot: boolean;
  mano: string[];
  scoperte: string[];
  riservaOmini: number;
  riservaArmate: number;
  mosseTurnoPrecedente: Move[];
  saltaPesca: boolean;
  pescateQuestoTurno: string[];
  haRivelatoQuestoTurno: boolean;
  /** Mozione di sfiducia: nel prossimo turno niente azioni di plancia */
  saltaAzioni: boolean;
  /** Ostruzionismo: nel prossimo turno 1 solo movimento politico */
  unaMossa: boolean;
}

export interface PlanetInPlay {
  planetId: string;
  fondatore: number;
  armate: Record<number, number>;
  /** carte messe sotto il pianeta (Terraformazione: +2 PV ciascuna per chi lo controlla) */
  carte?: string[];
}

export type LogKind = 'round' | 'turno' | 'fase' | 'carta' | 'azione' | 'avviso' | 'info' | 'fine';

export interface LogEntry {
  round: number;
  tipo: LogKind;
  testo: string;
}

/** Un'opzione di una scelta in sospeso. `dati` è serializzabile e viene letto dal gestore. */
export interface ChoiceOption {
  etichetta: string;
  dettaglio?: string;
  dati: unknown;
}

/**
 * Tipologia della scelta: serve all'interfaccia per disegnarla e al bot per decidere.
 * Il gestore che la risolve è indicato da `azione`.
 */
export type ChoiceKind =
  | 'mossa'
  | 'tracciato'
  | 'scambioTracciati'
  | 'pianeta'
  | 'pianetaAvversario'
  | 'avversario'
  | 'slotMercato'
  | 'carta'
  | 'scarto'
  | 'configurazione'
  | 'info';

export interface Choice {
  giocatore: number;
  tipo: ChoiceKind;
  azione: string;
  titolo: string;
  testo?: string;
  opzioni: ChoiceOption[];
  /** carte da mostrare (Spionaggio, Missione esplorativa) */
  mostraCarte?: string[];
  ctx?: Record<string, unknown>;
}

/** Passi del motore ancora da eseguire. Sono dati, non funzioni: lo stato resta serializzabile. */
export type Task =
  | { k: 'fx'; fx: string; g: number; carta?: string }
  | { k: 'pesca'; g: number; n: number }
  | { k: 'limite'; g: number }
  | { k: 'chiudiB' }
  | { k: 'faseC' }
  | { k: 'sussidi' }
  | { k: 'fineTurno' };

export type Fase = 'A' | 'B' | 'C' | 'fine';

export interface GameState {
  giocatori: PlayerState[];
  tracciati: Tracciati;
  mazzoPianeti: string[];
  mercato: (string | null)[];
  scartiPianeti: string[];
  mazzoCarte: string[];
  scartiCarte: string[];
  inGioco: PlanetInPlay[];
  round: number;
  roundTotali: number;
  turnoDi: number;
  fase: Fase;
  mosseRimaste: number;
  mosseQuestoTurno: Move[];
  azioniPlanciaUsate: number;
  azioniPlanciaMax: number;
  bloccoTracciati: { tracciato: TrackId; proprietario: number }[];
  bloccoNavale: { proprietario: number } | null;
  /** Lobby: il tracciato può muoversi solo nella direzione data, fino al prossimo turno del proprietario */
  lobby: { tracciato: TrackId; direzione: 1 | -1; proprietario: number }[];
  /** Assedio: nessuno può piazzare armate sul pianeta (per id), fino al prossimo turno del proprietario */
  assedio: { planetId: string; proprietario: number }[];
  /** Censura: gli avversari del proprietario non possono rivelare carte */
  censura: { proprietario: number } | null;
  /** Concessione esclusiva: solo il proprietario può colonizzare la tessera del Mercato */
  esclusiva: { planetId: string; proprietario: number }[];
  /** Investimenti: alla prossima colonizzazione di questo turno si pescano 2 carte */
  investimentiAttivi: boolean;
  /** Mozione di sfiducia in corso nel turno: niente azioni di plancia, neppure da Doppio mandato o Riforma */
  sfiduciaAttiva: boolean;
  /** Ostruzionismo in corso nel turno: il giocatore ha 1 movimento politico in meno */
  ostruzionismoAttivo: boolean;
  corsaAlloSpazio: boolean;
  riformaInSospeso: boolean;
  sussidiAttivi: boolean;
  log: LogEntry[];
  seed: number;

  // --- campi aggiuntivi dell'implementazione ---
  /** stato corrente del generatore casuale (avanza a ogni estrazione) */
  rng: number;
  mazzo: 'ridotto' | 'completo';
  /** vero all'inizio del turno, finché il giocatore non muove: è il momento della rivelazione (§5.3) */
  finestraRivelazione: boolean;
  /** variante di compensazione per l'ordine di turno (§10.1): PV per posto dopo il primo, 0 = regole base */
  compensazione: number;
  /** variante §5.5: chi comincia ruota a ogni round */
  rotazione: boolean;
  /** variante §5.6: il giocatore al posto k (contando da 0) parte con k carte Storia */
  carteDiPartenza: boolean;
  sceltaInSospeso: Choice | null;
  coda: Task[];
  /** contatore dei comandi applicati: serve al bot per derivare la propria casualità */
  comandi: number;
}

export type Command =
  | { tipo: 'muovi'; tracciato: TrackId; direzione: 1 | -1 }
  | { tipo: 'coloniza'; slotMercato: number }
  | { tipo: 'schiera'; pianetaIndex: number }
  | { tipo: 'passaFaseB' }
  | { tipo: 'rivela'; cartaId: string }
  | { tipo: 'scegli'; valore: number };

export interface SeatConfig {
  nome: string;
  bot: boolean;
}

export interface GameConfig {
  giocatori: SeatConfig[];
  mazzo: 'ridotto' | 'completo';
  seed: number;
  /** variante facoltativa (§10.1): PV a fine partita per ogni posto dopo il primo; 0 o assente = regole base */
  compensazione?: number;
  /** variante facoltativa (§5.5): a ogni round comincia il giocatore successivo */
  rotazione?: boolean;
  /** variante facoltativa (§5.6): il giocatore al posto k (contando da 0) parte con k carte Storia */
  carteDiPartenza?: boolean;
}
