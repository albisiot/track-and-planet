// Avversario artificiale (SPEC §11). È onesto: usa solo informazioni pubbliche e la propria mano.
// Riceve lo stato e restituisce UN comando, con la stessa API usata dall'umano.

import { cardDef, cardFx, planetDef } from '../engine/data';
import { createRng, mixSeed, nextRandom, type RngHolder } from '../engine/rng';
import {
  armateDi,
  armateTotali,
  canAddArmy,
  controllore,
  forza,
  giocabile,
  mosseLegali,
  pianetiControllati,
  pianetiSchierabili,
  presente,
  slotColonizzabili,
} from '../engine/rules';
import { attore, carteRivelabili, puoRivelare } from '../engine/turn';
import type { Choice, Command, GameState, Move, PlanetInPlay, Tracciati, TrackId } from '../engine/types';

// ---------- utilità di simulazione ----------

function conArmate(pip: PlanetInPlay, delta: Record<number, number>): PlanetInPlay {
  const armate = { ...pip.armate };
  for (const [g, d] of Object.entries(delta)) armate[Number(g)] = Math.max(0, (armate[Number(g)] ?? 0) + d);
  return { ...pip, armate };
}

function conquista(s: GameState, g: number, pip: PlanetInPlay, delta: Record<number, number>): boolean {
  const n = s.giocatori.length;
  return controllore(pip, n) !== g && controllore(conArmate(pip, delta), n) === g;
}

function simulaMossa(s: GameState, m: Move): GameState {
  return {
    ...s,
    tracciati: { ...s.tracciati, [m.tracciato]: m.a },
    mosseQuestoTurno: [...s.mosseQuestoTurno, m],
  };
}

function applicaSequenza(T: Tracciati, mosse: Move[]): Tracciati {
  const out = { ...T };
  for (const m of mosse) out[m.tracciato] = m.a;
  return out;
}

/** Stima della forza di un giocatore: Σ (omini + PV dei pianeti controllati). */
function stima(s: GameState, g: number): number {
  const omini = s.inGioco.filter((p) => p.fondatore === g).length;
  return omini + pianetiControllati(s, g).reduce((a, p) => a + planetDef(p.planetId).pv, 0);
}

function mercatoGiocabile(s: GameState, T: Tracciati = s.tracciati): string[] {
  return s.mercato.filter((id): id is string => !!id && giocabile(planetDef(id), T));
}

// ---------- valutazione (§11.1) ----------

function valoreSchiera(s: GameState, g: number, idx: number): number {
  const pip = s.inGioco[idx];
  const pv = planetDef(pip.planetId).pv;
  if (conquista(s, g, pip, { [g]: 1 })) return pv * 9;
  if (controllore(pip, s.giocatori.length) === g) return pv * 2.2;
  return pv * 0.8;
}

export function valutaConfigurazione(s: GameState, g: number, T: Tracciati, rng: RngHolder): number {
  let migliore = 0;
  let flessibilita = 0;
  let regalo = 0;
  const haOmini = s.giocatori[g].riservaOmini > 0;
  for (const id of s.mercato) {
    if (!id) continue;
    const p = planetDef(id);
    if (!giocabile(p, T)) continue;
    regalo += p.pv * 0.35;
    if (haOmini) {
      migliore = Math.max(migliore, p.pv * 10 + 6);
      flessibilita += 1.2;
    }
  }
  if (s.round >= 3 && !s.bloccoNavale) {
    s.inGioco.forEach((pip, i) => {
      if (!canAddArmy(s, i, g, false) || !giocabile(planetDef(pip.planetId), T)) return;
      migliore = Math.max(migliore, valoreSchiera(s, g, i));
      flessibilita += 0.5;
    });
  }
  return migliore + flessibilita - 0.5 * regalo + nextRandom(rng) * 0.9;
}

// ---------- Fase A (§11.2) ----------

function sceltaMovimento(s: GameState, g: number, rng: RngHolder): Command {
  const { mosse } = mosseLegali(s);
  let best = -Infinity;
  let scelta = mosse[0];
  for (const m1 of mosse) {
    const s1 = simulaMossa(s, m1);
    let v = -Infinity;
    if (s.mosseRimaste >= 2) {
      const seconde = mosseLegali(s1).mosse;
      if (!seconde.length) v = valutaConfigurazione(s, g, s1.tracciati, rng);
      for (const m2 of seconde) v = Math.max(v, valutaConfigurazione(s, g, simulaMossa(s1, m2).tracciati, rng));
    } else v = valutaConfigurazione(s, g, s1.tracciati, rng);
    if (v > best) {
      best = v;
      scelta = m1;
    }
  }
  return { tipo: 'muovi', tracciato: scelta.tracciato, direzione: (scelta.a - scelta.da) as 1 | -1 };
}

// ---------- Fase B (§11.3) ----------

function sceltaFaseB(s: GameState, g: number): Command {
  let best = -Infinity;
  let cmd: Command = { tipo: 'passaFaseB' };
  for (const slot of slotColonizzabili(s, g)) {
    const v = planetDef(s.mercato[slot]!).pv * 10 + 6;
    if (v > best) {
      best = v;
      cmd = { tipo: 'coloniza', slotMercato: slot };
    }
  }
  for (const i of pianetiSchierabili(s, g)) {
    const v = valoreSchiera(s, g, i);
    if (v > best) {
      best = v;
      cmd = { tipo: 'schiera', pianetaIndex: i };
    }
  }
  return cmd;
}

// ---------- rivelazione (§11.4) ----------

function superaTest(s: GameState, g: number, carta: string, rng: RngHolder): boolean {
  const fx = cardFx(carta);
  const giocabili = mercatoGiocabile(s).length;
  const avv = s.giocatori.map((p) => p.id).filter((o) => o !== g);
  switch (fx) {
    case 'segreto':
    case 'congiuntura':
      return true;
    case 'doppio':
      return giocabili >= 2;
    case 'mobilitazione':
      return s.inGioco.some((pip, i) => canAddArmy(s, i, g, false) && conquista(s, g, pip, { [g]: 1 }));
    case 'esproprio':
      return s.inGioco.some(
        (pip, i) =>
          presente(pip, g) &&
          canAddArmy(s, i, g, false) &&
          avv.some((o) => armateDi(pip, o) >= 1 && conquista(s, g, pip, { [g]: 1, [o]: -1 })),
      );
    case 'rivolta':
      return s.inGioco.some((pip) => {
        if (armateTotali(pip) === 0) return false;
        const azzerato = { ...pip, armate: {} };
        return controllore(pip, s.giocatori.length) !== g && controllore(azzerato, s.giocatori.length) === g;
      });
    case 'ritirata':
      return s.inGioco.some(
        (pip) =>
          presente(pip, g) &&
          controllore(pip, s.giocatori.length) !== g &&
          avv.some((o) => armateDi(pip, o) >= 1),
      );
    case 'penale':
      return s.inGioco.some(
        (pip, i) => planetDef(pip.planetId).pv >= 3 && forza(pip, g) === 0 && canAddArmy(s, i, g, false),
      );
    case 'rivoluzione':
    case 'propaganda':
    case 'elezioni':
    case 'colpo':
    case 'rotte':
    case 'censimento':
      return giocabili === 0 && s.round >= 2;
    case 'ambasciata':
      return giocabili === 0;
    case 'corsa':
      return giocabili >= 1;
    case 'navale':
      return s.round >= 3 && pianetiControllati(s, g).length >= 1 && nextRandom(rng) < 0.6;
    case 'esplorativa':
      return nextRandom(rng) < 0.45;
    case 'sabotaggio':
      return nextRandom(rng) < 0.4;
    case 'embargo':
      return nextRandom(rng) < 0.35;
    case 'crisi':
      return s.round >= 3 && nextRandom(rng) < 0.5;
    case 'alleanza':
      return nextRandom(rng) < 0.3;
    case 'trattato':
      return nextRandom(rng) < 0.2;
    default:
      return false;
  }
}

function cartaDaRivelare(s: GameState, g: number, rng: RngHolder): string | null {
  for (const c of carteRivelabili(s)) if (superaTest(s, g, c, rng)) return c;
  return null;
}

// ---------- scelte dentro gli effetti (§11.5) ----------

function argmax<T>(items: T[], score: (x: T, i: number) => number): number {
  let best = -Infinity;
  let bi = 0;
  items.forEach((x, i) => {
    const v = score(x, i);
    if (v > best) {
      best = v;
      bi = i;
    }
  });
  return bi;
}

function sceltaBot(s: GameState, c: Choice, rng: RngHolder): number {
  const g = c.giocatore;
  const n = s.giocatori.length;
  const dati = c.opzioni.map((o) => o.dati as any);

  switch (c.tipo) {
    case 'info':
      return 0;

    case 'mossa':
      return argmax(dati, (d: { mosse: Move[] }) => valutaConfigurazione(s, g, applicaSequenza(s.tracciati, d.mosse), rng));

    case 'tracciato':
      if (c.azione === 'elezioni')
        return argmax(dati, (d: { tracciato: TrackId }) =>
          valutaConfigurazione(s, g, { ...s.tracciati, [d.tracciato]: 3 }, rng),
        );
      // Crisi: il tracciato citato dal maggior numero di tessere del Mercato
      return argmax(dati, (d: { tracciato: TrackId }) =>
        s.mercato.filter((id) => id && planetDef(id).requisiti.some((r) => r.tracciato === d.tracciato)).length,
      );

    case 'scambioTracciati':
      return argmax(dati, (d: { i: TrackId; j: TrackId }) =>
        valutaConfigurazione(s, g, { ...s.tracciati, [d.i]: s.tracciati[d.j], [d.j]: s.tracciati[d.i] }, rng),
      );

    case 'pianeta': {
      if (c.azione === 'truppeDa') {
        // prima una partenza dove togliere l'armata non fa perdere il controllo, poi il PV più basso
        return argmax(dati, (d: { idx: number }) => {
          const pip = s.inGioco[d.idx];
          const perde = controllore(pip, n) === g && controllore(conArmate(pip, { [g]: -1 }), n) !== g;
          return (perde ? 0 : 100) - planetDef(pip.planetId).pv;
        });
      }
      if (c.azione === 'rivolta') {
        return argmax(dati, (d: { idx: number }) => {
          const pip = s.inGioco[d.idx];
          const pv = planetDef(pip.planetId).pv;
          const azzerato = { ...pip, armate: {} };
          if (controllore(pip, n) !== g && controllore(azzerato, n) === g) return 1000 + pv;
          return armateTotali(pip) - 2 * armateDi(pip, g);
        });
      }
      // piazzamento di un'armata: dove conquista il controllo, altrimenti il PV più alto
      return argmax(dati, (d: { idx: number }) => {
        const pip = s.inGioco[d.idx];
        const pv = planetDef(pip.planetId).pv;
        return (conquista(s, g, pip, { [g]: 1 }) ? 100 : 0) + pv;
      });
    }

    case 'pianetaAvversario':
      return argmax(dati, (d: { idx: number; g: number }) => {
        const pip = s.inGioco[d.idx];
        const pv = planetDef(pip.planetId).pv;
        const delta = c.azione === 'esproprio' ? { [g]: 1, [d.g]: -1 } : { [d.g]: -1 };
        return (conquista(s, g, pip, delta) ? 100 : 0) + pv;
      });

    case 'avversario': {
      const amichevole = c.azione === 'alleanza' || c.azione === 'trattato';
      return argmax(dati, (d: { g: number }, i) => (amichevole ? -stima(s, d.g) : stima(s, d.g)) - i * 1e-6);
    }

    case 'slotMercato':
      return argmax(dati, (d: { slot: number }) => {
        const p = planetDef(s.mercato[d.slot]!);
        return giocabile(p, s.tracciati) ? -p.pv : 100 + p.pv;
      });

    case 'scarto':
      // prima le SUBITO generiche, poi le FINE, mai Segreto di stato
      return argmax(dati, (d: { carta: string }, i) => {
        const fx = cardFx(d.carta);
        const pri = fx === 'segreto' ? 0 : cardDef(d.carta).tipo === 'subito' ? 2 : 1;
        return pri * 100 - i;
      });

    case 'carta':
      // da tenere: prima Segreto di stato, poi le FINE, poi le SUBITO
      return argmax(dati, (d: { carta: string }, i) => {
        const fx = cardFx(d.carta);
        const pri = fx === 'segreto' ? 3 : cardDef(d.carta).tipo === 'fine' ? 2 : 1;
        return pri * 100 - i;
      });
  }
  return 0;
}

// ---------- ingresso ----------

/** Il comando che il bot sceglie nello stato dato (deterministico a parità di stato). */
export function botCommand(s: GameState): Command {
  const g = attore(s);
  if (g === null) throw new Error('La partita è finita: il bot non ha nulla da fare.');
  const rng = createRng(mixSeed(s.seed, s.rng, s.comandi, g));
  if (s.sceltaInSospeso) return { tipo: 'scegli', valore: sceltaBot(s, s.sceltaInSospeso, rng) };
  if (s.fase === 'A') {
    if (puoRivelare(s)) {
      const c = cartaDaRivelare(s, g, rng);
      if (c) return { tipo: 'rivela', cartaId: c };
    }
    return sceltaMovimento(s, g, rng);
  }
  if (s.fase === 'B') return sceltaFaseB(s, g);
  throw new Error(`Il bot non sa agire nella fase ${s.fase}`);
}
