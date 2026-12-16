// Regole pure (SPEC §5.4, §7): match, forza, controllo, legalità delle mosse e dei piazzamenti.

import { planetDef } from './data';
import { TRACK_IDS } from './types';
import type { GameState, Level, Move, Planet, PlanetInPlay, Requirement, Tracciati, TrackId } from './types';

export const LIMITE_MANO = 3;
export const MAX_ARMATE_PER_PIANETA = 2;
export const MAX_DIFFERENZA_ARMATE = 4;
export const ROUND_ARMATE = 3;

export function roundPerGiocatori(n: number): number {
  return n <= 2 ? 8 : n === 3 ? 6 : n === 4 ? 5 : 4;
}

// ---------- ordine di turno (§5.2; variante §5.5) ----------

/** Chi comincia il round `r`: sempre il giocatore 0, oppure, con la variante, ognuno a turno. */
export function primoDelRound(s: GameState, r: number = s.round): number {
  return s.rotazione ? (r - 1) % s.giocatori.length : 0;
}

/** Posizione di `g` nell'ordine del round `r`: 0 = comincia, n − 1 = gioca per ultimo. */
export function posizioneNelRound(s: GameState, g: number, r: number = s.round): number {
  const n = s.giocatori.length;
  return (g - primoDelRound(s, r) + n) % n;
}

/** Chi gioca il turno dopo quello in corso (può essere lo stesso giocatore), oppure null se la partita finisce. */
export function giocatoreDopo(s: GameState): number | null {
  const next = (s.turnoDi + 1) % s.giocatori.length;
  if (next !== primoDelRound(s)) return next;
  return s.round >= s.roundTotali ? null : primoDelRound(s, s.round + 1);
}

// ---------- match (§7.2) ----------

export const soddisfa = (r: Requirement, tracce: Tracciati): boolean => {
  const v = tracce[r.tracciato];
  return r.op === '=' ? v === r.valore : r.op === '>=' ? v >= r.valore : v <= r.valore;
};

export const giocabile = (p: Planet, tracce: Tracciati): boolean => p.requisiti.every((r) => soddisfa(r, tracce));

/** Livelli che mancano perché la tessera combaci: 0 se è già giocabile (Prelazione usa ≤ 1). */
export function distanza(p: Planet, tracce: Tracciati): number {
  let d = 0;
  for (const r of p.requisiti) {
    const v = tracce[r.tracciato];
    d += r.op === '=' ? Math.abs(v - r.valore) : r.op === '>=' ? Math.max(0, r.valore - v) : Math.max(0, v - r.valore);
  }
  return d;
}

// ---------- forza e controllo (§7.3) ----------

export function armateDi(pip: PlanetInPlay, g: number): number {
  return pip.armate[g] ?? 0;
}

export function forza(pip: PlanetInPlay, g: number): number {
  return (pip.fondatore === g ? 1 : 0) + armateDi(pip, g);
}

export function presente(pip: PlanetInPlay, g: number): boolean {
  return forza(pip, g) > 0;
}

/**
 * Il controllore è il giocatore con forza massima. In caso di parità vince il fondatore.
 * (Se la parità è fra due giocatori diversi dal fondatore, il pianeta resta comunque al fondatore:
 * è la lettura letterale di «in caso di parità vince il fondatore» e garantisce che un pianeta
 * abbia sempre un controllore.)
 */
export function controllore(pip: PlanetInPlay, nGiocatori: number): number {
  let max = -1;
  let chi: number[] = [];
  for (let g = 0; g < nGiocatori; g++) {
    const f = forza(pip, g);
    if (f > max) {
      max = f;
      chi = [g];
    } else if (f === max) chi.push(g);
  }
  return chi.length === 1 ? chi[0] : pip.fondatore;
}

export function armateTotali(pip: PlanetInPlay): number {
  return Object.values(pip.armate).reduce((a, b) => a + b, 0);
}

// ---------- piazzamento armate (§5.4, §7.4) ----------

/**
 * Legalità del piazzamento di un'armata di `g` sul pianeta `idx`.
 * Con `faseB` si aggiungono le condizioni dell'azione B2 (round ≥ 3, niente blocco navale, match).
 */
export function canAddArmy(s: GameState, idx: number, g: number, faseB: boolean): boolean {
  const pip = s.inGioco[idx];
  if (!pip) return false;
  if (armateDi(pip, g) >= MAX_ARMATE_PER_PIANETA) return false;
  if (s.giocatori[g].riservaArmate <= 0) return false;
  // Assedio: nessuno può piazzarvi armate, né in Fase B né con le carte
  if (s.assedio.some((a) => a.planetId === pip.planetId)) return false;
  // dopo il piazzamento, fra i presenti, max(armate) − min(armate) ≤ 4
  const dopo: number[] = [];
  for (let p = 0; p < s.giocatori.length; p++) {
    const a = armateDi(pip, p) + (p === g ? 1 : 0);
    const f = (pip.fondatore === p ? 1 : 0) + a;
    if (f > 0) dopo.push(a);
  }
  if (dopo.length && Math.max(...dopo) - Math.min(...dopo) > MAX_DIFFERENZA_ARMATE) return false;
  if (faseB) {
    if (s.round < ROUND_ARMATE) return false;
    if (s.bloccoNavale) return false;
    if (!giocabile(planetDef(pip.planetId), s.tracciati)) return false;
  }
  return true;
}

// ---------- movimenti (§7.1) ----------

export function tracciatoBloccato(s: GameState, t: TrackId): boolean {
  return s.bloccoTracciati.some((b) => b.tracciato === t);
}

const inversa = (m: Move, lista: readonly Move[]) =>
  lista.some((x) => x.tracciato === m.tracciato && x.da === m.a && x.a === m.da);

/** Mosse che rispettano solo i punti 1 e 2 di §7.1 (range e blocchi). */
export function mosseBase(s: GameState): Move[] {
  const out: Move[] = [];
  for (const t of TRACK_IDS) {
    if (tracciatoBloccato(s, t)) continue;
    const da = s.tracciati[t];
    const senso = s.lobby.find((l) => l.tracciato === t)?.direzione;
    for (const dir of [1, -1] as const) {
      if (senso && dir !== senso) continue; // Lobby: solo nella direzione scelta
      const a = da + dir;
      if (a >= 1 && a <= 5) out.push({ tracciato: t, da, a: a as Level });
    }
  }
  return out;
}

/** Vero se la mossa rispetta anche il divieto d'inversione (punti 3 e 4). */
export function mossaStretta(s: GameState, m: Move, g: number = s.turnoDi): boolean {
  return !inversa(m, s.mosseQuestoTurno) && !inversa(m, s.giocatori[g].mosseTurnoPrecedente);
}

/**
 * Mosse legali per il giocatore di turno, con l'eccezione dell'estremo: se nessuna mossa rispetta
 * il divieto d'inversione, tornano legali tutte quelle dentro il range e non bloccate.
 */
export function mosseLegali(s: GameState): { mosse: Move[]; eccezione: boolean } {
  const base = mosseBase(s);
  const strette = base.filter((m) => mossaStretta(s, m));
  if (strette.length > 0 || base.length === 0) return { mosse: strette, eccezione: false };
  return { mosse: base, eccezione: true };
}

export function trovaMossa(mosse: readonly Move[], t: TrackId, dir: 1 | -1): Move | undefined {
  return mosse.find((m) => m.tracciato === t && m.a - m.da === dir);
}

// ---------- azioni di plancia ----------

/** Slot del Mercato colonizzabili dal giocatore `g` con la Configurazione `tracce`. */
export function slotColonizzabili(s: GameState, g: number, tracce: Tracciati = s.tracciati): number[] {
  if (s.giocatori[g].riservaOmini <= 0) return [];
  const out: number[] = [];
  s.mercato.forEach((id, i) => {
    if (id && giocabile(planetDef(id), tracce) && !riservataAdAltri(s, g, id)) out.push(i);
  });
  return out;
}

/** Concessione esclusiva: vero se la tessera è riservata a un giocatore diverso da `g`. */
export function riservataAdAltri(s: GameState, g: number, planetId: string): boolean {
  return s.esclusiva.some((e) => e.planetId === planetId && e.proprietario !== g);
}

/** Pianeti in gioco su cui `g` può schierare in Fase B con la Configurazione attuale. */
export function pianetiSchierabili(s: GameState, g: number): number[] {
  const out: number[] = [];
  s.inGioco.forEach((_, i) => {
    if (canAddArmy(s, i, g, true)) out.push(i);
  });
  return out;
}

export function pianetiControllati(s: GameState, g: number): PlanetInPlay[] {
  return s.inGioco.filter((p) => controllore(p, s.giocatori.length) === g);
}

/** Pianeti controllati da `g` che hanno un requisito sul tracciato `t` (carte delle dottrine e FINE PARTITA). */
export function controllatiCon(s: GameState, g: number, t: TrackId): PlanetInPlay[] {
  return pianetiControllati(s, g).filter((p) => planetDef(p.planetId).requisiti.some((r) => r.tracciato === t));
}
