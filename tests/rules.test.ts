import { describe, expect, it } from 'vitest';
import {
  applyCommand,
  canAddArmy,
  controllore,
  createGame,
  giocabile,
  IllegalCommandError,
  mosseLegali,
  planetDef,
  validateCommand,
  type GameState,
} from '../src/engine';

function partita2(): GameState {
  return createGame({
    giocatori: [
      { nome: 'Anna', bot: false },
      { nome: 'Bruno', bot: false },
    ],
    mazzo: 'ridotto',
    seed: 42,
  });
}

/** Chiude il turno corrente passando la Fase B (e scartando se il limite di mano lo chiede). */
function finisciTurno(s: GameState): GameState {
  if (s.fase === 'B') s = applyCommand(s, { tipo: 'passaFaseB' });
  while (s.sceltaInSospeso) s = applyCommand(s, { tipo: 'scegli', valore: 0 });
  return s;
}

describe('divieto d’inversione (§7.1)', () => {
  it('3→4 e poi 4→3 nello stesso turno è illegale', () => {
    let s = partita2();
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: 1 });
    expect(s.tracciati.MIL).toBe(4);
    expect(validateCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: -1 })).not.toBeNull();
    expect(() => applyCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: -1 })).toThrow(IllegalCommandError);
  });

  it('3→4 in un turno e 4→3 nel turno successivo è illegale; 4→5 resta legale', () => {
    let s = partita2();
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: 1 });
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'ECO', direzione: 1 });
    s = finisciTurno(s);
    expect(s.turnoDi).toBe(1);
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'SCI', direzione: 1 });
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'CUL', direzione: 1 });
    s = finisciTurno(s);
    expect(s.turnoDi).toBe(0);
    expect(s.tracciati.MIL).toBe(4);
    expect(validateCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: -1 })).not.toBeNull();
    expect(validateCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: 1 })).toBeNull();
  });

  it('un comando illegale non modifica lo stato', () => {
    const s = partita2();
    const prima = JSON.stringify(s);
    expect(() => applyCommand(s, { tipo: 'coloniza', slotMercato: 0 })).toThrow();
    expect(() => applyCommand(s, { tipo: 'scegli', valore: 0 })).toThrow();
    expect(JSON.stringify(s)).toBe(prima);
  });

  it('eccezione dell’estremo: se nessuna mossa rispetta il divieto, tornano tutte legali e il diario lo dice', () => {
    let s = partita2();
    s = structuredClone(s);
    s.tracciati = { MIL: 5, ECO: 5, SCI: 5, CUL: 5, NAT: 5, DIP: 5 };
    s.giocatori[0].mosseTurnoPrecedente = (['MIL', 'ECO', 'SCI', 'CUL', 'NAT', 'DIP'] as const).map((t) => ({
      tracciato: t,
      da: 4 as const,
      a: 5 as const,
    }));
    const { mosse, eccezione } = mosseLegali(s);
    expect(eccezione).toBe(true);
    expect(mosse).toHaveLength(6);
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: -1 });
    expect(s.tracciati.MIL).toBe(4);
    expect(s.log.some((l) => l.testo.includes("eccezione dell'estremo"))).toBe(true);
  });
});

describe('Crisi di governo blocca un tracciato per tutti', () => {
  it('nessuno muove il tracciato bloccato, proprietario incluso, fino al suo prossimo turno', () => {
    let s = structuredClone(partita2());
    s.bloccoTracciati = [{ tracciato: 'MIL', proprietario: 0 }];
    expect(validateCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: 1 })).not.toBeNull();
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'ECO', direzione: 1 });
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'SCI', direzione: 1 });
    s = finisciTurno(s);
    expect(s.turnoDi).toBe(1);
    expect(validateCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: 1 })).not.toBeNull();
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'CUL', direzione: 1 });
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'NAT', direzione: 1 });
    s = finisciTurno(s);
    expect(s.turnoDi).toBe(0);
    expect(s.bloccoTracciati).toEqual([]);
    expect(validateCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: 1 })).toBeNull();
  });
});

describe('armate (§7.4)', () => {
  function conPianeta(): GameState {
    const s = structuredClone(partita2());
    s.inGioco = [{ planetId: 'pondravica', fondatore: 1, armate: {} }];
    s.mazzoPianeti = s.mazzoPianeti.filter((x) => x !== 'pondravica');
    s.mercato = s.mercato.map((x) => (x === 'pondravica' ? null : x));
    s.round = 3;
    return s;
  }

  it('canAddArmy è vero nel caso base (MIL=SCI=NAT=3 rende Pondravica giocabile)', () => {
    expect(canAddArmy(conPianeta(), 0, 0, true)).toBe(true);
  });
  it('falso con 2 armate già presenti', () => {
    const s = conPianeta();
    s.inGioco[0].armate[0] = 2;
    expect(canAddArmy(s, 0, 0, false)).toBe(false);
  });
  it('falso con la riserva esaurita', () => {
    const s = conPianeta();
    s.giocatori[0].riservaArmate = 0;
    expect(canAddArmy(s, 0, 0, false)).toBe(false);
  });
  it('in Fase B falso prima del round 3', () => {
    const s = conPianeta();
    s.round = 2;
    expect(canAddArmy(s, 0, 0, true)).toBe(false);
    expect(canAddArmy(s, 0, 0, false)).toBe(true);
  });
  it('in Fase B falso con il blocco navale', () => {
    const s = conPianeta();
    s.bloccoNavale = { proprietario: 1 };
    expect(canAddArmy(s, 0, 0, true)).toBe(false);
    expect(canAddArmy(s, 0, 0, false)).toBe(true);
  });
  it('in Fase B falso se la Configurazione non soddisfa la tessera', () => {
    const s = conPianeta();
    s.tracciati.MIL = 4;
    expect(canAddArmy(s, 0, 0, true)).toBe(false);
  });
});

describe('match e controllo', () => {
  const base = { MIL: 3, ECO: 3, SCI: 3, CUL: 3, NAT: 3, DIP: 3 } as const;
  it('operatore =', () => {
    expect(giocabile(planetDef('pondravica'), { ...base })).toBe(true);
    expect(giocabile(planetDef('pondravica'), { ...base, NAT: 4 })).toBe(false);
  });
  it('operatore ≥', () => {
    expect(giocabile(planetDef('amsterra'), { ...base, ECO: 4 })).toBe(true);
    expect(giocabile(planetDef('amsterra'), { ...base, ECO: 5 })).toBe(true);
    expect(giocabile(planetDef('amsterra'), { ...base })).toBe(false);
  });
  it('operatore ≤', () => {
    expect(giocabile(planetDef('terrascia'), { ...base, CUL: 2 })).toBe(true);
    expect(giocabile(planetDef('terrascia'), { ...base, CUL: 1 })).toBe(true);
    expect(giocabile(planetDef('terrascia'), { ...base })).toBe(false);
  });
  it('in caso di parità il controllo va al fondatore', () => {
    expect(controllore({ planetId: 'kronoc', fondatore: 0, armate: { 1: 1 } }, 2)).toBe(0);
    expect(controllore({ planetId: 'kronoc', fondatore: 0, armate: { 1: 2 } }, 2)).toBe(1);
    expect(controllore({ planetId: 'kronoc', fondatore: 0, armate: { 0: 1, 1: 2 } }, 2)).toBe(0);
  });
});

describe('rivelazione delle carte (§5.2, §5.3)', () => {
  it('solo all’inizio del turno, non le carte pescate in questo turno, mai le FINE PARTITA', () => {
    let s = structuredClone(partita2());
    const p = s.giocatori[0];
    const subito = ['congiuntura', 'elezioni'];
    s.mazzoCarte = s.mazzoCarte.filter((c) => !subito.includes(c) && c !== 'totale');
    s.scartiCarte = [];
    p.mano = ['congiuntura', 'elezioni', 'totale'];
    p.pescateQuestoTurno = ['elezioni'];
    expect(validateCommand(s, { tipo: 'rivela', cartaId: 'elezioni' })).not.toBeNull();
    expect(validateCommand(s, { tipo: 'rivela', cartaId: 'totale' })).not.toBeNull();
    expect(validateCommand(s, { tipo: 'rivela', cartaId: 'congiuntura' })).toBeNull();
    const dopoMossa = applyCommand(s, { tipo: 'muovi', tracciato: 'MIL', direzione: 1 });
    expect(validateCommand(dopoMossa, { tipo: 'rivela', cartaId: 'congiuntura' })).not.toBeNull();
    s = applyCommand(s, { tipo: 'rivela', cartaId: 'congiuntura' });
    expect(s.mosseRimaste).toBe(3);
    expect(validateCommand(s, { tipo: 'rivela', cartaId: 'totale' })).not.toBeNull();
  });
});
