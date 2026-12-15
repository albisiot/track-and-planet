// Operazioni elementari su una bozza di stato (mutabile). Le usano turno e carte.
// L'API pubblica clona lo stato prima di chiamarle, quindi dall'esterno il motore resta puro.

import { cardDef, planetDef, trackDef } from './data';
import { shuffle } from './rng';
import { armateDi, mossaStretta, mosseLegali } from './rules';
import type { Choice, GameState, LogKind, Move, Task } from './types';

// ---------- diario ----------

export function log(s: GameState, testo: string, tipo: LogKind = 'info'): void {
  s.log.push({ round: s.round, tipo, testo });
}

export function nome(s: GameState, g: number): string {
  return s.giocatori[g].nome;
}

export function nomeCarta(id: string): string {
  return cardDef(id).nome;
}

export function nomePianeta(id: string): string {
  return planetDef(id).nome;
}

export function descriviMossa(m: Move): string {
  return `${trackDef(m.tracciato).nome} ${m.da}→${m.a}`;
}

// ---------- coda dei passi ----------

/** Inserisce i passi in testa alla coda, nell'ordine dato. */
export function prepend(s: GameState, ...tasks: Task[]): void {
  s.coda.unshift(...tasks);
}

export function setChoice(s: GameState, c: Choice): void {
  s.sceltaInSospeso = c;
}

// ---------- carte ----------

/**
 * Pesca `n` carte per il giocatore `g`, rimescolando gli scarti quando il mazzo finisce.
 * Restituisce le carte pescate. Il controllo del limite di mano è un passo separato.
 */
export function pescaCarte(s: GameState, g: number, n: number): string[] {
  const prese: string[] = [];
  for (let i = 0; i < n; i++) {
    const c = estraiCarta(s);
    if (!c) {
      log(s, 'Il mazzo Storia è esaurito: nessuna carta da pescare.', 'avviso');
      break;
    }
    s.giocatori[g].mano.push(c);
    s.giocatori[g].pescateQuestoTurno.push(c);
    prese.push(c);
  }
  return prese;
}

/** Toglie la prima carta dal mazzo Storia, rimescolando gli scarti se serve. */
export function estraiCarta(s: GameState): string | null {
  if (s.mazzoCarte.length === 0 && s.scartiCarte.length > 0) {
    s.mazzoCarte = shuffle(s, s.scartiCarte);
    s.scartiCarte = [];
    log(s, `Il mazzo Storia è finito: si rimescolano ${s.mazzoCarte.length} carte dagli scarti.`, 'info');
  }
  return s.mazzoCarte.shift() ?? null;
}

export function togliDallaMano(s: GameState, g: number, cartaId: string): void {
  const p = s.giocatori[g];
  const i = p.mano.indexOf(cartaId);
  if (i < 0) throw new Error(`La carta ${cartaId} non è nella mano di ${p.nome}`);
  p.mano.splice(i, 1);
  p.pescateQuestoTurno = p.pescateQuestoTurno.filter((c) => c !== cartaId);
}

// ---------- mercato ----------

/** Riempie lo slot `i` del Mercato dal mazzo pianeti (null se il mazzo è esaurito). */
export function riempiSlot(s: GameState, i: number): void {
  const id = s.mazzoPianeti.shift() ?? null;
  s.mercato[i] = id;
  if (id) log(s, `Entra nel Mercato: ${nomePianeta(id)}.`);
  else log(s, 'Il mazzo Pianeti è esaurito: lo spazio del Mercato resta vuoto.', 'avviso');
}

// ---------- movimenti ----------

export type MoveKind = 'normale' | 'rivoluzione' | 'propaganda-1' | 'propaganda-2' | 'ambasciata' | 'riforma';

export type MoveAuditor = (s: GameState, m: Move, kind: MoveKind, stretta: boolean, eccezione: boolean) => void;

let auditor: MoveAuditor | null = null;

/** Strumento di test (§14.3): riceve ogni mossa applicata, con la sua legalità secondo §7.1. */
export function setMoveAuditor(fn: MoveAuditor | null): void {
  auditor = fn;
}

/** Applica una mossa e la registra in `mosseQuestoTurno`. */
export function applicaMossa(s: GameState, m: Move, kind: MoveKind): void {
  if (auditor) auditor(s, m, kind, mossaStretta(s, m), mosseLegali(s).eccezione);
  if (s.tracciati[m.tracciato] !== m.da) throw new Error(`Mossa incoerente: ${descriviMossa(m)}`);
  if (m.a < 1 || m.a > 5 || Math.abs(m.a - m.da) !== 1) throw new Error(`Mossa fuori regola: ${descriviMossa(m)}`);
  s.tracciati[m.tracciato] = m.a;
  s.mosseQuestoTurno.push(m);
}

// ---------- pezzi ----------

export function aggiungiArmata(s: GameState, idx: number, g: number): void {
  const pip = s.inGioco[idx];
  pip.armate[g] = armateDi(pip, g) + 1;
  s.giocatori[g].riservaArmate -= 1;
}

export function rimuoviArmata(s: GameState, idx: number, g: number): void {
  const pip = s.inGioco[idx];
  const a = armateDi(pip, g);
  if (a <= 0) throw new Error('Nessuna armata da rimuovere');
  if (a === 1) delete pip.armate[g];
  else pip.armate[g] = a - 1;
  s.giocatori[g].riservaArmate += 1;
}

export function avversari(s: GameState, g: number): number[] {
  return s.giocatori.map((p) => p.id).filter((id) => id !== g);
}
