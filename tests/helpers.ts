import { botCommand, type OpzioniBot } from '../src/ai/bot';
import {
  applyCommand,
  armateDi,
  createGame,
  expandDeck,
  type GameConfig,
  type GameState,
  LIMITE_MANO,
  PLANETS,
} from '../src/engine';

export function nuovaPartita(n: number, seed: number, opts: Partial<GameConfig> = {}): GameState {
  return createGame({
    giocatori: Array.from({ length: n }, (_, i) => ({ nome: `G${i + 1}`, bot: true })),
    mazzo: 'ridotto',
    seed,
    ...opts,
  });
}

/** Fa giocare i bot fino alla fine della partita, chiamando `dopo` dopo ogni comando. */
export function giocaFinoAllaFine(
  s: GameState,
  dopo?: (s: GameState) => void,
  max = 4000,
  opzioni: OpzioniBot = {},
): { stato: GameState; comandi: number } {
  let n = 0;
  while (s.fase !== 'fine') {
    if (++n > max) throw new Error(`La partita non termina dopo ${max} comandi (round ${s.round})`);
    s = applyCommand(s, botCommand(s, opzioni));
    dopo?.(s);
  }
  return { stato: s, comandi: n };
}

/** Verifica gli invarianti di §3. Restituisce l'elenco delle violazioni. */
export function violazioni(s: GameState, mazzoIniziale: number, fondatori: Map<string, number>): string[] {
  const out: string[] = [];
  for (const [t, v] of Object.entries(s.tracciati))
    if (!Number.isInteger(v) || v < 1 || v > 5) out.push(`tracciato ${t} fuori range: ${v}`);
  if (s.mercato.length !== 4) out.push(`mercato con ${s.mercato.length} slot`);

  const ids = s.inGioco.map((p) => p.planetId);
  if (new Set(ids).size !== ids.length) out.push('pianeta duplicato in gioco');
  const tutti = [...ids, ...s.mercato.filter((x): x is string => !!x), ...s.mazzoPianeti, ...s.scartiPianeti];
  if (tutti.length !== PLANETS.length || new Set(tutti).size !== PLANETS.length)
    out.push(`tessere pianeta non conservate (${tutti.length})`);

  for (const pip of s.inGioco) {
    for (const g of s.giocatori) if (armateDi(pip, g.id) > 2) out.push(`${g.nome} ha più di 2 armate su ${pip.planetId}`);
    const f = fondatori.get(pip.planetId);
    if (f === undefined) fondatori.set(pip.planetId, pip.fondatore);
    else if (f !== pip.fondatore) out.push(`il fondatore di ${pip.planetId} è cambiato`);
  }

  for (const g of s.giocatori) {
    const omini = s.inGioco.filter((p) => p.fondatore === g.id).length;
    const armate = s.inGioco.reduce((a, p) => a + armateDi(p, g.id), 0);
    if (g.riservaOmini + omini !== 9) out.push(`${g.nome}: omini non conservati`);
    if (g.riservaArmate + armate !== 12) out.push(`${g.nome}: armate non conservate`);
    if (g.riservaOmini < 0 || g.riservaArmate < 0) out.push(`${g.nome}: riserva negativa`);
    if (!s.sceltaInSospeso && g.mano.length > LIMITE_MANO) out.push(`${g.nome}: ${g.mano.length} carte in mano`);
  }

  const inSospeso = (s.sceltaInSospeso?.ctx?.carte as string[] | undefined) ?? [];
  const carte = [
    ...s.mazzoCarte,
    ...s.scartiCarte,
    ...s.giocatori.flatMap((g) => [...g.mano, ...g.scoperte]),
    ...s.inGioco.flatMap((p) => p.carte ?? []),
    ...inSospeso,
  ];
  if (carte.length !== mazzoIniziale || new Set(carte).size !== carte.length)
    out.push(`carte Storia non conservate (${carte.length} invece di ${mazzoIniziale})`);
  return out;
}

export const MAZZO_COMPLETO = expandDeck().length;
