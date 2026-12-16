// Creazione della partita (SPEC §5.1).

import { PLANETS, expandDeck } from './data';
import { log } from './ops';
import { shuffle } from './rng';
import { LIMITE_MANO, roundPerGiocatori } from './rules';
import { startTurn } from './turn';
import type { GameConfig, GameState, PlayerState } from './types';

export const COLORI_GIOCATORI = ['#e8590c', '#c2255c', '#f2c200', '#343a40', '#f8f9fa', '#22b8cf', '#94d82d', '#7c4a1e'] as const;
export const NOMI_COLORI = ['Arancio', 'Magenta', 'Giallo', 'Nero', 'Bianco', 'Azzurro', 'Lime', 'Marrone'] as const;
export const MIN_GIOCATORI = 2;
export const MAX_GIOCATORI = 8;
/** Carte del mazzo ridotto fino a 4 giocatori (§5.1). */
export const DIMENSIONE_MAZZO_RIDOTTO = 26;
/** Carte del mazzo ridotto: con più giocatori si pesca di più, quindi il mazzo cresce (§5.1). */
export function dimensioneMazzoRidotto(n: number): number {
  return Math.max(DIMENSIONE_MAZZO_RIDOTTO, 6 * n - 6);
}
/** Carte di partenza del giocatore al posto k (variante §5.6): k, ma mai oltre il limite di mano. */
export function cartePartenzaPer(k: number): number {
  return Math.min(k, LIMITE_MANO);
}
export const OMINI_INIZIALI = 9;
export const ARMATE_INIZIALI = 12;
/** Testo della variante §5.6 per n giocatori, per il diario e la schermata iniziale. */
export function descriviCarteDiPartenza(n: number): string {
  const altri = ['il 3º con 2', n > 4 ? 'dal 4º in poi con 3' : 'il 4º con 3'].slice(0, n - 2);
  return `Il 2º giocatore parte con 1 carta Storia${altri.length ? ', ' + altri.join(', ') : ''}.`;
}

/** Compensazione massima per l'ordine di turno, in PV per posto (§10.1). */
export const MAX_COMPENSAZIONE = 3;

export function createGame(cfg: GameConfig): GameState {
  const n = cfg.giocatori.length;
  if (n < MIN_GIOCATORI || n > MAX_GIOCATORI) throw new Error(`Servono da ${MIN_GIOCATORI} a ${MAX_GIOCATORI} giocatori.`);
  const compensazione = cfg.compensazione ?? 0;
  if (!Number.isInteger(compensazione) || compensazione < 0 || compensazione > MAX_COMPENSAZIONE)
    throw new Error(`La compensazione va da 0 a ${MAX_COMPENSAZIONE} PV per posto.`);

  const giocatori: PlayerState[] = cfg.giocatori.map((g, i) => ({
    id: i,
    nome: g.nome.trim() || `Giocatore ${i + 1}`,
    colore: COLORI_GIOCATORI[i],
    bot: g.bot,
    mano: [],
    scoperte: [],
    riservaOmini: OMINI_INIZIALI,
    riservaArmate: ARMATE_INIZIALI,
    mosseTurnoPrecedente: [],
    saltaPesca: false,
    pescateQuestoTurno: [],
    haRivelatoQuestoTurno: false,
    saltaAzioni: false,
    unaMossa: false,
  }));

  const s: GameState = {
    giocatori,
    tracciati: { MIL: 3, ECO: 3, SCI: 3, CUL: 3, NAT: 3, DIP: 3 },
    mazzoPianeti: [],
    mercato: [null, null, null, null],
    scartiPianeti: [],
    mazzoCarte: [],
    scartiCarte: [],
    inGioco: [],
    round: 1,
    roundTotali: roundPerGiocatori(n),
    turnoDi: 0,
    fase: 'A',
    mosseRimaste: 2,
    mosseQuestoTurno: [],
    azioniPlanciaUsate: 0,
    azioniPlanciaMax: 1,
    bloccoTracciati: [],
    bloccoNavale: null,
    lobby: [],
    assedio: [],
    censura: null,
    esclusiva: [],
    investimentiAttivi: false,
    sfiduciaAttiva: false,
    ostruzionismoAttivo: false,
    corsaAlloSpazio: false,
    riformaInSospeso: false,
    sussidiAttivi: false,
    log: [],
    seed: cfg.seed,
    rng: cfg.seed | 0,
    mazzo: cfg.mazzo,
    finestraRivelazione: true,
    compensazione,
    rotazione: cfg.rotazione ?? false,
    carteDiPartenza: cfg.carteDiPartenza ?? false,
    sceltaInSospeso: null,
    coda: [],
    comandi: 0,
  };

  s.mazzoPianeti = shuffle(s, PLANETS.map((p) => p.id));
  s.mercato = [0, 1, 2, 3].map(() => s.mazzoPianeti.shift() ?? null);
  const mazzo = shuffle(s, expandDeck());
  s.mazzoCarte = cfg.mazzo === 'ridotto' ? mazzo.slice(0, dimensioneMazzoRidotto(n)) : mazzo;

  log(
    s,
    `Nuova partita: ${n} giocatori, ${s.roundTotali} round, mazzo Storia ${cfg.mazzo} (${s.mazzoCarte.length} carte), seed ${cfg.seed}.`,
    'info',
  );
  if (s.rotazione)
    log(s, 'Variante: chi comincia ruota, a ogni round comincia il giocatore successivo.', 'info');
  if (compensazione > 0)
    log(
      s,
      `Variante: a fine partita ogni giocatore prende ${compensazione} PV per ogni posto dopo il primo (compensazione per l'ordine di turno).`,
      'info',
    );
  if (s.carteDiPartenza) {
    // §5.6: si distribuiscono dal mazzo già mescolato (e già ridotto), prima del primo turno
    s.giocatori.forEach((p, k) => {
      for (let j = 0; j < cartePartenzaPer(k); j++) {
        const c = s.mazzoCarte.shift();
        if (c) p.mano.push(c);
      }
    });
    log(s, `Variante: carte di partenza. ${descriviCarteDiPartenza(n)}`, 'info');
  }
  startTurn(s);
  return s;
}
