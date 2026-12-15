import { describe, expect, it } from 'vitest';
import { botCommand } from '../src/ai/bot';
import { applyCommand, CARDS, createGame, type GameState } from '../src/engine';
import { giocaFinoAllaFine, MAZZO_COMPLETO, violazioni } from './helpers';

/**
 * Stato sintetico di §14.2: round 4, 3 pianeti in gioco con armate miste, mani non vuote.
 * Il giocatore 0 è di turno e ha in mano la carta da provare. I giocatori sono marcati come
 * umani (così Spionaggio mostra la mano), ma le decisioni le prende comunque il bot.
 */
function scenario(carta: string, seed = 11): GameState {
  const s = structuredClone(
    createGame({
      giocatori: [
        { nome: 'Anna', bot: false },
        { nome: 'Bruno', bot: false },
        { nome: 'Carla', bot: false },
      ],
      mazzo: 'completo',
      seed,
    }),
  );
  s.round = 4;
  const pianeti = ['pondravica', 'kronoc', 'grovak'];
  s.mazzoPianeti = s.mazzoPianeti.filter((x) => !pianeti.includes(x));
  s.mercato = s.mercato.map((x) => (x && pianeti.includes(x) ? s.mazzoPianeti.shift()! : x));
  s.inGioco = [
    { planetId: 'pondravica', fondatore: 0, armate: { 0: 1, 1: 2 } },
    { planetId: 'kronoc', fondatore: 1, armate: { 2: 1, 0: 1 } },
    { planetId: 'grovak', fondatore: 2, armate: { 1: 1 } },
  ];
  s.giocatori[0].riservaOmini = 8;
  s.giocatori[1].riservaOmini = 8;
  s.giocatori[2].riservaOmini = 8;
  s.giocatori[0].riservaArmate = 10;
  s.giocatori[1].riservaArmate = 9;
  s.giocatori[2].riservaArmate = 11;

  const prendi = (id?: string) => {
    const c = id ?? s.mazzoCarte.find((x) => x !== carta)!;
    s.mazzoCarte = s.mazzoCarte.filter((x) => x !== c);
    return c;
  };
  s.giocatori[0].mano = [prendi(carta), prendi()];
  s.giocatori[1].mano = [prendi(), prendi()];
  s.giocatori[2].mano = [prendi()];
  // tracciati non tutti al centro, con un estremo, per dare lavoro a Vertice e Colpo di stato
  s.tracciati = { MIL: 3, ECO: 5, SCI: 3, CUL: 1, NAT: 3, DIP: 2 };
  return s;
}

/** Applica comandi del bot finché l'effetto della carta appena rivelata non è risolto. */
function risolvi(s: GameState): GameState {
  let n = 0;
  while (s.sceltaInSospeso && n++ < 50) s = applyCommand(s, botCommand(s));
  return s;
}

const SUBITO = CARDS.filter((c) => c.tipo === 'subito');

describe('ognuna delle 28 carte SUBITO termina e la partita arriva alla fine (§14.2)', () => {
  for (const c of SUBITO) {
    it(`${c.nome} (${c.id})`, () => {
      let s = scenario(c.id);
      s = applyCommand(s, { tipo: 'rivela', cartaId: c.id });
      expect(s.log.some((l) => l.testo.includes(`«${c.nome}»`))).toBe(true);
      s = risolvi(s);
      expect(s.sceltaInSospeso).toBeNull();
      const fondatori = new Map<string, number>();
      const { stato } = giocaFinoAllaFine(s, (x) => {
        const v = violazioni(x, MAZZO_COMPLETO, fondatori);
        if (v.length) throw new Error(v.join('; '));
      });
      expect(stato.fase).toBe('fine');
    });
  }
});

describe('effetti puntuali', () => {
  const dopo = (id: string, seed?: number) => risolvi(applyCommand(scenario(id, seed), { tipo: 'rivela', cartaId: id }));

  it('Vertice galattico porta gli estremi verso il centro', () => {
    const s = dopo('vertice');
    expect(s.tracciati.ECO).toBe(4);
    expect(s.tracciati.CUL).toBe(2);
    expect(s.tracciati.MIL).toBe(3);
  });
  it('Congiuntura favorevole dà 3 movimenti', () => expect(dopo('congiuntura').mosseRimaste).toBe(3));
  it('Doppio mandato dà 2 azioni di plancia', () => expect(dopo('doppio').azioniPlanciaMax).toBe(2));
  it('Segreto di stato va fra le carte scoperte', () => {
    const s = dopo('segreto');
    expect(s.giocatori[0].scoperte).toEqual(['segreto']);
    expect(s.scartiCarte).not.toContain('segreto');
  });
  it('Elezioni anticipate porta un indicatore a 3 senza registrare mosse', () => {
    const s = dopo('elezioni');
    expect(Object.values(s.tracciati).filter((v) => v === 3).length).toBe(4);
    expect(s.mosseQuestoTurno).toEqual([]);
  });
  it('Colpo di stato scambia due indicatori', () => {
    const prima = scenario('colpo').tracciati;
    const s = dopo('colpo');
    const diversi = Object.keys(prima).filter((k) => (prima as any)[k] !== (s.tracciati as any)[k]);
    expect(diversi).toHaveLength(2);
    const [a, b] = diversi as (keyof typeof prima)[];
    expect(s.tracciati[a]).toBe(prima[b]);
    expect(s.tracciati[b]).toBe(prima[a]);
  });
  it('Propaganda muove di 2 livelli nella stessa direzione', () => {
    const s = dopo('propaganda');
    expect(s.mosseQuestoTurno).toHaveLength(2);
    const [m1, m2] = s.mosseQuestoTurno;
    expect(m1.tracciato).toBe(m2.tracciato);
    expect(m2.a - m2.da).toBe(m1.a - m1.da);
  });
  it('Rivolta coloniale riporta tutte le armate ai proprietari', () => {
    const s = dopo('rivolta');
    const vuoti = s.inGioco.filter((p) => Object.keys(p.armate).length === 0);
    expect(vuoti.length).toBe(1);
  });
  it('Crisi di governo blocca un tracciato', () => expect(dopo('crisi').bloccoTracciati).toHaveLength(1));
  it('Blocco navale si attiva', () => expect(dopo('navale').bloccoNavale).toEqual({ proprietario: 0 }));
  it('Embargo colpisce un avversario', () => {
    const s = dopo('embargo');
    expect(s.giocatori.filter((p) => p.saltaPesca)).toHaveLength(1);
  });
  it('Sabotaggio toglie una carta a un avversario', () => {
    const s = dopo('sabotaggio');
    expect(s.giocatori[1].mano.length + s.giocatori[2].mano.length).toBe(2);
  });
  it('Nuove rotte rinnova tutto il Mercato', () => {
    const prima = scenario('rotte').mercato;
    const s = dopo('rotte');
    expect(s.mercato.some((x) => prima.includes(x))).toBe(false);
    expect(s.scartiPianeti).toEqual(expect.arrayContaining(prima as string[]));
  });
  it('Mobilitazione aggiunge un’armata', () => expect(dopo('mobilitazione').giocatori[0].riservaArmate).toBe(9));
  it('Ambasciata galattica muove e pesca', () => {
    const s = dopo('ambasciata');
    expect(s.mosseQuestoTurno).toHaveLength(1);
    expect(s.giocatori[0].mano).toHaveLength(2);
  });
  it('Spionaggio mostra la mano a un umano e poi pesca', () => {
    let s = applyCommand(scenario('spionaggio'), { tipo: 'rivela', cartaId: 'spionaggio' });
    s = applyCommand(s, { tipo: 'scegli', valore: 0 });
    expect(s.sceltaInSospeso?.tipo).toBe('info');
    expect(s.sceltaInSospeso?.mostraCarte?.length).toBeGreaterThan(0);
    s = applyCommand(s, { tipo: 'scegli', valore: 0 });
    expect(s.giocatori[0].mano).toHaveLength(2);
  });
  it('Missione esplorativa tiene 1 carta e scarta le altre', () => {
    const s = dopo('esplorativa');
    expect(s.giocatori[0].mano).toHaveLength(2);
    expect(s.scartiCarte).toHaveLength(3); // la carta rivelata + 2 scartate
  });
  it('Trattato segreto scambia una carta e la ricevuta non è rivelabile subito', () => {
    const s = dopo('trattato');
    expect(s.giocatori[0].mano).toHaveLength(1);
    expect(s.giocatori[0].pescateQuestoTurno).toHaveLength(1);
  });
  it('Corsa allo spazio piazza un’armata alla colonizzazione', () => {
    let s = dopo('corsa');
    expect(s.corsaAlloSpazio).toBe(true);
    s = structuredClone(s);
    s.fase = 'B';
    s.finestraRivelazione = false;
    s.tracciati = { MIL: 3, ECO: 3, SCI: 3, CUL: 3, NAT: 3, DIP: 3 };
    s.mercato[0] = 'baitello';
    s.tracciati.MIL = 2;
    s.mazzoPianeti = s.mazzoPianeti.filter((x) => x !== 'baitello');
    s = applyCommand(s, { tipo: 'coloniza', slotMercato: 0 });
    const pip = s.inGioco.find((p) => p.planetId === 'baitello')!;
    expect(pip.armate[0]).toBe(1);
    expect(s.corsaAlloSpazio).toBe(false);
  });
  it('Riforma: dopo la Fase B una mossa, e se apre un match una seconda azione', () => {
    let s = dopo('riforma');
    expect(s.riformaInSospeso).toBe(true);
    s = applyCommand(s, botCommand(s));
    s = applyCommand(s, botCommand(s));
    while (s.fase === 'B' && !s.sceltaInSospeso) s = applyCommand(s, { tipo: 'passaFaseB' });
    expect(s.sceltaInSospeso?.azione).toBe('riforma');
    s = applyCommand(s, botCommand(s));
    expect(s.riformaInSospeso).toBe(false);
    expect(['B', 'A'].includes(s.fase) || s.turnoDi !== 0).toBe(true);
  });
});
