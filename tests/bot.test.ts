import { describe, expect, it } from 'vitest';
import { LIVELLI_BOT, botCommand, type OpzioniBot } from '../src/ai/bot';
import { applyCommand, calcolaPunteggi, controllore, planetDef, type GameState, type Tracciati } from '../src/engine';
import { giocaFinoAllaFine, nuovaPartita, violazioni } from './helpers';

/** Partita a 2 al round 2, Mercato vuoto, niente pianeti né carte: ogni test aggiunge solo ciò che serve. */
function scena(T: Partial<Tracciati> = {}): GameState {
  const s = structuredClone(nuovaPartita(2, 5));
  s.round = 2;
  s.inGioco = [];
  s.mercato = s.mercato.map(() => null);
  for (const p of s.giocatori) {
    p.mano = [];
    p.mosseTurnoPrecedente = [];
    p.pescateQuestoTurno = [];
  }
  s.tracciati = { MIL: 3, ECO: 3, SCI: 3, CUL: 3, NAT: 3, DIP: 3, ...T };
  return s;
}

/** Passi di indicatore che mancano perché la Configurazione soddisfi il pianeta. */
function passi(id: string, T: Tracciati): number {
  return planetDef(id).requisiti.reduce((a, r) => {
    const v = T[r.tracciato];
    return a + (r.op === '=' ? Math.abs(v - r.valore) : r.op === '>=' ? Math.max(0, r.valore - v) : Math.max(0, v - r.valore));
  }, 0);
}

const comando = (s: GameState) => applyCommand(s, botCommand(s));

describe('bot: difesa (§11.1)', () => {
  /** Il bot ha Amsterra (MIL=3 ECO≥4) da prendere; Neromare (DIP≤2 NAT=4 CUL≤2) è a 1 passo per l'avversario. */
  function minacciata(seed: number): GameState {
    const s = scena({ MIL: 3, ECO: 5, SCI: 3, CUL: 2, NAT: 4, DIP: 3 });
    s.seed = seed;
    s.mercato[0] = 'amsterra';
    s.mercato[1] = 'neromare';
    // il divieto d'inversione impedisce al bot di abbassare DIP e prendersi Neromare
    s.giocatori[0].mosseTurnoPrecedente = [{ tracciato: 'DIP', da: 2, a: 3 }];
    return s;
  }
  const turno = (s: GameState, difesa?: number) => {
    for (let i = 0; i < 3; i++) s = applyCommand(s, botCommand(s, { difesa }));
    return s;
  };

  it('mentre colonizza non lascia a portata del giocatore successivo un pianeta migliore', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const s = turno(minacciata(seed));
      expect(s.inGioco.map((p) => p.planetId)).toEqual(['amsterra']);
      expect(passi('neromare', s.tracciati)).toBeGreaterThan(2);
    }
    // senza difesa capita di lasciarlo a portata: il test distingue davvero
    const senza = Array.from({ length: 10 }, (_, i) => passi('neromare', turno(minacciata(i + 1), 0).tracciati));
    expect(senza.some((p) => p <= 2)).toBe(true);
  });

  it('quando non può prendere nulla non fa ostruzione (le partite fra bot non si fermano)', () => {
    let s = scena({ MIL: 4, ECO: 4, SCI: 2, CUL: 3, DIP: 3 });
    s.giocatori[0].riservaOmini = 0;
    s.mercato[0] = 'grovak'; // a 1 passo: il bot non ha omini per prenderlo
    const prima = structuredClone(s);
    s = comando(comando(s));
    // con la difesa spenta le scelte sono identiche: la difesa non è entrata nel calcolo
    let t = applyCommand(prima, botCommand(prima, { difesa: 0 }));
    t = applyCommand(t, botCommand(t, { difesa: 0 }));
    expect(t.tracciati).toEqual(s.tracciati);
  });
});

describe('bot: obiettivi FINE PARTITA', () => {
  it('a parità di PV colonizza il pianeta che completa Rotte del commercio', () => {
    const s = scena({ MIL: 2, ECO: 4, SCI: 2, CUL: 3, DIP: 2 });
    s.inGioco = [{ planetId: 'baitello', fondatore: 0, armate: {} }]; // ha già 1 pianeta con requisito ECO
    s.giocatori[0].mano = ['commercio'];
    s.mercato[0] = 'efuurd'; // 2 PV, senza ECO
    s.mercato[1] = 'kepiri'; // 2 PV, ECO≥4
    s.fase = 'B';
    s.mosseRimaste = 0;
    s.finestraRivelazione = false;
    expect(botCommand(s)).toEqual({ tipo: 'coloniza', slotMercato: 1 });
    expect(botCommand(s, { obiettivi: false })).toEqual({ tipo: 'coloniza', slotMercato: 0 });
  });
});

describe('bot: rivelazione delle carte (§11.4)', () => {
  const rivela = (s: GameState) => {
    const c = botCommand(s);
    return c.tipo === 'rivela' ? c.cartaId : null;
  };

  it('Segreto di stato si rivela sempre', () => {
    const s = scena();
    s.giocatori[0].mano = ['segreto'];
    expect(rivela(s)).toBe('segreto');
  });

  it('Congiuntura solo se la mossa in più apre un pianeta', () => {
    const s = scena({ MIL: 3, ECO: 1 });
    s.mercato[0] = 'amsterra'; // MIL=3 ECO≥4: servono 3 mosse
    s.giocatori[0].mano = ['congiuntura'];
    expect(rivela(s)).toBe('congiuntura');
    s.tracciati.ECO = 3; // basta 1 mossa: la carta resta coperta (vale 1 PV)
    expect(rivela(s)).toBeNull();
  });

  it('Doppio mandato solo se due pianeti sono giocabili insieme', () => {
    const s = scena({ MIL: 2, ECO: 4, SCI: 2, CUL: 3, DIP: 2 });
    s.mercato[0] = 'efuurd';
    s.giocatori[0].mano = ['doppio'];
    expect(rivela(s)).toBeNull();
    s.mercato[1] = 'kepiri';
    expect(rivela(s)).toBe('doppio');
  });

  it('Sussidi solo se il turno non offre azioni', () => {
    const s = scena();
    s.mercato[0] = 'grovak'; // a 4 passi
    s.giocatori[0].mano = ['sussidi'];
    expect(rivela(s)).toBe('sussidi');
    s.mercato[1] = 'amsterra'; // a 1 passo
    expect(rivela(s)).toBeNull();
  });

  it('Spionaggio solo con la mano piena', () => {
    const s = scena();
    s.giocatori[0].mano = ['spionaggio', 'commercio'];
    expect(rivela(s)).toBeNull();
    s.giocatori[0].mano.push('totale');
    expect(rivela(s)).toBe('spionaggio');
  });

  it('Riforma se la mossa dopo la Fase B apre un pianeta', () => {
    const s = scena({ MIL: 3, ECO: 1 });
    s.mercato[0] = 'amsterra'; // 3 mosse: 2 del turno + quella di Riforma
    s.giocatori[0].mano = ['riforma'];
    expect(rivela(s)).toBe('riforma');
  });

  it('Vertice galattico se riportare gli estremi verso il centro apre un pianeta', () => {
    const s = scena({ MIL: 1, ECO: 5, SCI: 1 });
    s.mercato[0] = 'pondravica'; // MIL=3 SCI=3 NAT=3: dagli estremi servono 4 passi, dopo il Vertice 2
    s.giocatori[0].mano = ['vertice'];
    expect(rivela(s)).toBe('vertice');
  });

  it('Trasferimento di truppe sposta un’armata inutile dove conquista un pianeta', () => {
    let s = scena();
    s.inGioco = [
      { planetId: 'pondravica', fondatore: 0, armate: { 0: 1 } }, // lo controlla anche senza l'armata
      { planetId: 'salazei', fondatore: 1, armate: { 0: 1 } }, // 1 contro 1: vince il fondatore
    ];
    s.giocatori[0].mano = ['truppe'];
    expect(rivela(s)).toBe('truppe');
    s = comando(s);
    while (s.sceltaInSospeso) s = comando(s);
    expect(controllore(s.inGioco[1], 2)).toBe(0);
    expect(controllore(s.inGioco[0], 2)).toBe(0);
  });
});

describe('bot: gestione della mano', () => {
  /** Il bot ha 4 carte a fine turno (Fase C) del round dato e deve scartarne 1 per il limite di mano. */
  function limite(round: number, mano: string[], inGioco: GameState['inGioco'] = []): GameState {
    const s = scena();
    s.round = round;
    s.fase = 'C';
    s.inGioco = inGioco;
    s.giocatori[0].mano = mano;
    s.sceltaInSospeso = {
      giocatore: 0,
      tipo: 'scarto',
      azione: 'scarto',
      titolo: 'Limite di mano',
      opzioni: mano.map((c) => ({ etichetta: c, dati: { carta: c } })),
    };
    return s;
  }
  const scartata = (s: GameState) => {
    const c = botCommand(s);
    if (c.tipo !== 'scegli') throw new Error('attesa una scelta');
    return s.giocatori[0].mano[c.valore];
  };
  const tre = (g: number) => ['baitello', 'efuurd', 'kepiri'].map((planetId) => ({ planetId, fondatore: g, armate: {} }));

  it('all’ultimo turno scarta la FINE PARTITA che non può più fare punti, non una SUBITO da 1 PV', () => {
    expect(scartata(limite(8, ['rivoluzione', 'totale', 'elezioni', 'colpo']))).toBe('totale');
  });

  it('tiene la FINE PARTITA quando è a un passo dalla soglia e restano turni', () => {
    // Egemonia totale: +4 PV con 4 pianeti controllati; ne ha già 3 e mancano 6 round
    expect(scartata(limite(2, ['rivoluzione', 'totale', 'elezioni', 'colpo'], tre(0)))).not.toBe('totale');
    // con gli stessi 3 pianeti, all'ultimo turno la soglia non si raggiunge più
    expect(scartata(limite(8, ['rivoluzione', 'totale', 'elezioni', 'colpo'], tre(0)))).toBe('totale');
  });

  it('tiene la FINE PARTITA che fa già punti', () => {
    // Corona galattica: +3 PV con un pianeta maggiore controllato
    const kharon = [{ planetId: 'kharon', fondatore: 0, armate: {} }];
    expect(scartata(limite(8, ['rivoluzione', 'corona', 'elezioni', 'colpo'], kharon))).not.toBe('corona');
  });

  it('non scarta Segreto di stato finché ha un turno per rivelarlo', () => {
    expect(scartata(limite(4, ['segreto', 'rivoluzione', 'elezioni', 'colpo']))).not.toBe('segreto');
  });
});

describe('bot: livelli (§11.6)', () => {
  it('il livello difficile è il bot completo', () => {
    let s = nuovaPartita(3, 31);
    for (let i = 0; i < 150 && s.fase !== 'fine'; i++) {
      const cmd = botCommand(s);
      expect(botCommand(s, LIVELLI_BOT.difficile)).toEqual(cmd);
      s = applyCommand(s, cmd);
    }
  });

  it('ogni livello gioca partite complete senza violare le regole', () => {
    for (const livello of ['facile', 'normale'] as const)
      for (const n of [2, 4]) {
        const s0 = nuovaPartita(n, 500 + n);
        const mazzo = s0.mazzoCarte.length;
        const fondatori = new Map<string, number>();
        const { stato } = giocaFinoAllaFine(
          s0,
          (s) => {
            const v = violazioni(s, mazzo, fondatori);
            if (v.length) throw new Error(`${livello}: ${v.join('; ')}`);
          },
          4000,
          LIVELLI_BOT[livello],
        );
        expect(stato.fase).toBe('fine');
      }
  });

  it('più alto il livello, più vince', () => {
    const vinte = (forte: OpzioniBot, debole: OpzioniBot) => {
      let v = 0;
      for (let i = 0; i < 20; i++)
        for (const posto of [0, 1]) {
          let s = nuovaPartita(2, 900 + i);
          while (s.fase !== 'fine') {
            const g = s.sceltaInSospeso ? s.sceltaInSospeso.giocatore : s.turnoDi;
            s = applyCommand(s, botCommand(s, g === posto ? forte : debole));
          }
          if (calcolaPunteggi(s)[0].giocatore === posto) v++;
        }
      return v;
    };
    // 40 partite per coppia: nelle simulazioni il più forte vince il 70-90%
    expect(vinte(LIVELLI_BOT.difficile, LIVELLI_BOT.normale)).toBeGreaterThan(24);
    expect(vinte(LIVELLI_BOT.normale, LIVELLI_BOT.facile)).toBeGreaterThan(24);
  });
});
