import { describe, expect, it } from 'vitest';
import { botCommand } from '../src/ai/bot';
import {
  applyCommand,
  calcolaPunteggi,
  canAddArmy,
  CARDS,
  createGame,
  mosseLegali,
  pianetiControllati,
  planetDef,
  slotColonizzabili,
  validateCommand,
  type GameState,
} from '../src/engine';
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

describe(`ognuna delle ${SUBITO.length} carte SUBITO termina e la partita arriva alla fine (§14.2)`, () => {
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

// ---------- espansione (SPEC §8.1) ----------

/** Rivela `id` dopo aver ritoccato lo scenario con `prep`, poi lascia risolvere al bot. */
function rivelaCon(id: string, prep: (s: GameState) => void = () => {}, seed?: number): { prima: GameState; dopo: GameState } {
  const prima = scenario(id, seed);
  prep(prima);
  return { prima, dopo: risolvi(applyCommand(prima, { tipo: 'rivela', cartaId: id })) };
}

/** Porta la tessera `id` nello slot del Mercato, togliendola dal mazzo e dagli altri slot. */
function inMercato(s: GameState, id: string, slot = 0): void {
  s.mazzoPianeti = s.mazzoPianeti.filter((x) => x !== id);
  s.mercato = s.mercato.map((x, i) => (i === slot ? id : x === id ? s.mazzoPianeti.shift()! : x));
}

/** Baitello combacia con tutti gli indicatori a 3 e MIL a 2 (vedi Corsa allo spazio). */
function conBaitello(s: GameState): void {
  s.tracciati = { MIL: 2, ECO: 3, SCI: 3, CUL: 3, NAT: 3, DIP: 3 };
  inMercato(s, 'baitello');
  s.mercato = s.mercato.map((x, i) => (i === 0 || !x || !slotColonizzabili(s, 0).includes(i) ? x : s.mazzoPianeti.shift()!));
}

/** Fa giocare i bot fino all'inizio del prossimo turno del giocatore `g`. */
function finoAlTurnoDi(s: GameState, g: number): GameState {
  let n = 0;
  do s = applyCommand(s, botCommand(s));
  while ((s.turnoDi !== g || s.fase !== 'A' || s.sceltaInSospeso || s.mosseQuestoTurno.length) && n++ < 500);
  return s;
}

const cambiati = (a: GameState, b: GameState) =>
  (Object.keys(a.tracciati) as (keyof GameState['tracciati'])[]).filter((t) => a.tracciati[t] !== b.tracciati[t]);

describe('effetti puntuali delle carte dell’espansione', () => {
  it('Radicalizzazione porta un indicatore a un estremo vicino, senza registrare mosse', () => {
    const { prima, dopo } = rivelaCon('radicale');
    const t = cambiati(prima, dopo);
    expect(t).toHaveLength(1);
    expect([1, 5]).toContain(dopo.tracciati[t[0]]);
    expect(Math.abs(dopo.tracciati[t[0]] - prima.tracciati[t[0]])).toBeLessThanOrEqual(2);
    expect(dopo.mosseQuestoTurno).toEqual([]);
  });

  it('Rimpasto alza un indicatore e ne abbassa un altro', () => {
    const { prima, dopo } = rivelaCon('rimpasto');
    const t = cambiati(prima, dopo);
    expect(t).toHaveLength(2);
    expect(t.map((x) => dopo.tracciati[x] - prima.tracciati[x]).sort()).toEqual([-1, 1]);
  });

  it('Polarizzazione porta all’estremo gli indicatori a 2 o 4 scelti', () => {
    const { dopo } = rivelaCon('polarizzazione');
    expect(dopo.tracciati.DIP).toBe(1); // l'unico a 2 o 4 nello scenario
    const { prima: p2, dopo: d2 } = rivelaCon('polarizzazione', (s) => {
      s.tracciati = { MIL: 2, ECO: 4, SCI: 4, CUL: 3, NAT: 3, DIP: 3 };
    });
    const t = cambiati(p2, d2);
    expect(t.length).toBeGreaterThanOrEqual(1);
    expect(t.length).toBeLessThanOrEqual(2);
    for (const x of t) expect(d2.tracciati[x]).toBe(p2.tracciati[x] === 2 ? 1 : 5);
  });

  it('Ribaltone capovolge un indicatore', () => {
    const { prima, dopo } = rivelaCon('ribaltone');
    const t = cambiati(prima, dopo);
    expect(t).toHaveLength(1);
    expect(dopo.tracciati[t[0]]).toBe(6 - prima.tracciati[t[0]]);
  });

  it('Lobby vieta un senso di marcia a tutti fino al prossimo turno di chi la gioca', () => {
    const { dopo } = rivelaCon('lobby');
    expect(dopo.lobby).toHaveLength(1);
    const l = dopo.lobby[0];
    expect(l.proprietario).toBe(0);
    expect(mosseLegali(dopo).mosse.some((m) => m.tracciato === l.tracciato && m.a - m.da !== l.direzione)).toBe(false);
    expect(finoAlTurnoDi(dopo, 0).lobby).toEqual([]);
  });

  it('Prelazione colonizza subito senza spendere l’azione di plancia', () => {
    const { dopo } = rivelaCon('prelazione', conBaitello);
    const pip = dopo.inGioco.find((p) => p.planetId === 'baitello');
    expect(pip?.fondatore).toBe(0);
    expect(dopo.giocatori[0].riservaOmini).toBe(7);
    expect(dopo.azioniPlanciaUsate).toBe(0);
    expect(dopo.mercato).not.toContain('baitello');
  });

  it('Investimenti fa pescare 2 carte alla colonizzazione', () => {
    let { dopo: s } = rivelaCon('investimenti', conBaitello);
    expect(s.investimentiAttivi).toBe(true);
    const mano = s.giocatori[0].mano.length;
    s = structuredClone(s);
    s.fase = 'B';
    s.finestraRivelazione = false;
    s = applyCommand(s, { tipo: 'coloniza', slotMercato: 0 });
    expect(s.log.some((l) => l.testo === 'Investimenti: Anna ha colonizzato e pesca 2 carte.')).toBe(true);
    // 2 carte di Investimenti più quella di fine turno (poi il limite di mano chiede uno scarto)
    expect(s.giocatori[0].mano.length).toBe(mano + 3);
    expect(s.investimentiAttivi).toBe(false);
  });

  it('Accademia delle scienze dà 1 movimento per pianeta SCI controllato', () => {
    const { dopo } = rivelaCon('accademia', (s) => {
      s.inGioco[0].armate = { 0: 2 }; // Pondravica (SCI) ad Anna
    });
    expect(dopo.mosseRimaste).toBe(3);
  });

  it('Leva di massa piazza un’armata sui pianeti fondati senza armate proprie', () => {
    const { dopo } = rivelaCon('leva', (s) => {
      s.inGioco[0].armate = { 1: 2 };
    });
    expect(dopo.inGioco[0].armate[0]).toBe(1);
    expect(dopo.giocatori[0].riservaArmate).toBe(9);
  });

  it('Caserme piazza 1 armata per pianeta MIL controllato, dove si è presenti', () => {
    const { prima, dopo } = rivelaCon('caserme', (s) => {
      s.inGioco[0].armate = { 0: 1 }; // Pondravica (MIL) ad Anna
    });
    expect(prima.giocatori[0].riservaArmate - dopo.giocatori[0].riservaArmate).toBe(1);
  });

  it('Sbarco mette 2 armate su un pianeta dove non si è presenti', () => {
    const { dopo } = rivelaCon('sbarco');
    expect(dopo.inGioco[2].armate[0]).toBe(2); // Grovak, l'unico senza Anna
  });

  it('Resistenza toglie 1 armata a ogni avversario su un pianeta fondato', () => {
    const { dopo } = rivelaCon('resistenza');
    expect(dopo.inGioco[0].armate[1]).toBe(1);
    expect(dopo.giocatori[1].riservaArmate).toBe(10);
  });

  it('Assedio impedisce a chiunque di piazzare armate sul pianeta', () => {
    const { dopo } = rivelaCon('assedio');
    expect(dopo.assedio).toHaveLength(1);
    const i = dopo.inGioco.findIndex((p) => p.planetId === dopo.assedio[0].planetId);
    for (const g of [0, 1, 2]) expect(canAddArmy(dopo, i, g, false)).toBe(false);
    expect(finoAlTurnoDi(dopo, 0).assedio).toEqual([]);
  });

  it('Carestia fa scartare 1 carta a chi ne ha almeno 2', () => {
    const { dopo } = rivelaCon('carestia');
    expect(dopo.giocatori[1].mano).toHaveLength(1);
    expect(dopo.giocatori[2].mano).toHaveLength(1);
  });

  it('Censura impedisce agli avversari di rivelare fino al prossimo turno', () => {
    const { dopo } = rivelaCon('censura');
    expect(dopo.censura?.proprietario).toBe(0);
    const s = finoAlTurnoDi(dopo, 1);
    const carta = s.giocatori[1].mano.find((c) => !s.giocatori[1].pescateQuestoTurno.includes(c))!;
    expect(validateCommand(s, { tipo: 'rivela', cartaId: carta })).toMatch(/Censura/);
    expect(finoAlTurnoDi(s, 0).censura).toBeNull();
  });

  it('Mercato nero pesca 2 carte e ne fa scartare 1', () => {
    const { dopo } = rivelaCon('mercatonero');
    expect(dopo.giocatori[0].mano).toHaveLength(2);
    expect(dopo.scartiCarte).toHaveLength(2);
  });

  it('Archivi imperiali riprende una carta dagli scarti, non rivelabile subito', () => {
    const { dopo } = rivelaCon('archivi', (s) => {
      s.mazzoCarte = s.mazzoCarte.filter((c) => c !== 'corona');
      s.scartiCarte = ['corona'];
    });
    expect(dopo.giocatori[0].mano).toContain('corona');
    expect(dopo.giocatori[0].pescateQuestoTurno).toContain('corona');
    expect(dopo.scartiCarte).toEqual(['archivi']);
  });

  it('Esplorazione profonda scambia la tessera più povera con una da 4-5 PV', () => {
    const { prima, dopo } = rivelaCon('profonda');
    const pv = (id: string | null) => (id ? planetDef(id).pv : 99);
    const via = prima.mercato.reduce((a, x) => (pv(x) < pv(a) ? x : a), prima.mercato[0]);
    expect(dopo.scartiPianeti).toContain(via);
    const nuova = dopo.mercato.find((x) => !prima.mercato.includes(x))!;
    expect(planetDef(nuova).pv).toBeGreaterThanOrEqual(4);
  });

  it('Tributo prende 1 carta da ogni avversario che controlla più pianeti', () => {
    const { prima, dopo } = rivelaCon('tributo', (s) => {
      s.inGioco[0].armate = { 1: 2 }; // Anna non controlla nulla
    });
    const attesi = [1, 2].filter(
      (o) => prima.giocatori[o].mano.length && pianetiControllati(prima, o).length > pianetiControllati(prima, 0).length,
    ).length;
    expect(attesi).toBeGreaterThanOrEqual(1);
    expect(dopo.giocatori[0].mano.length).toBe(prima.giocatori[0].mano.length - 1 + attesi);
  });

  it('Furto di segreti prende 1 carta a caso a un avversario', () => {
    const { prima, dopo } = rivelaCon('furto');
    const altri = (s: GameState) => s.giocatori[1].mano.length + s.giocatori[2].mano.length;
    expect(dopo.giocatori[0].mano).toHaveLength(2);
    expect(altri(dopo)).toBe(altri(prima) - 1);
  });

  it('Amnistia chiude tutti gli effetti in corso', () => {
    const { dopo } = rivelaCon('amnistia', (s) => {
      s.bloccoTracciati = [{ tracciato: 'MIL', proprietario: 1 }];
      s.lobby = [{ tracciato: 'SCI', direzione: 1, proprietario: 2 }];
      s.bloccoNavale = { proprietario: 2 };
      s.giocatori[2].saltaPesca = true;
      s.giocatori[1].unaMossa = true;
    });
    expect(dopo.bloccoTracciati).toEqual([]);
    expect(dopo.lobby).toEqual([]);
    expect(dopo.bloccoNavale).toBeNull();
    expect(dopo.giocatori.some((p) => p.saltaPesca || p.unaMossa)).toBe(false);
  });

  it('Mozione di sfiducia toglie le azioni di plancia del prossimo turno, anche quelle di Doppio mandato', () => {
    const { dopo } = rivelaCon('sfiducia');
    const o = dopo.giocatori.findIndex((p) => p.saltaAzioni);
    expect(o).toBeGreaterThan(0);
    const s = structuredClone(finoAlTurnoDi(dopo, o));
    expect(s.azioniPlanciaMax).toBe(0);
    expect(s.sfiduciaAttiva).toBe(true);
    s.giocatori[o].mano.push('doppio');
    s.mazzoCarte = s.mazzoCarte.filter((c) => c !== 'doppio');
    s.scartiCarte = s.scartiCarte.filter((c) => c !== 'doppio');
    const d = applyCommand(s, { tipo: 'rivela', cartaId: 'doppio' });
    expect(d.azioniPlanciaMax).toBe(0);
  });

  it('Ostruzionismo lascia 1 solo movimento al giocatore successivo', () => {
    const { dopo } = rivelaCon('ostruzionismo');
    expect(dopo.giocatori[1].unaMossa).toBe(true);
    const s = finoAlTurnoDi(dopo, 1);
    expect(s.mosseRimaste).toBe(1);
    expect(s.giocatori[1].unaMossa).toBe(false);
  });

  it('Terraformazione va sotto un pianeta controllato e vale 2 PV a fine partita', () => {
    const prep = (s: GameState) => {
      s.inGioco[0].armate = { 0: 2 };
    };
    const { prima, dopo } = rivelaCon('terraformazione', prep);
    expect(dopo.inGioco[0].carte).toEqual(['terraformazione']);
    expect(dopo.scartiCarte).not.toContain('terraformazione');
    const pv = (s: GameState) => calcolaPunteggi(s).find((r) => r.giocatore === 0)!.voci.find((v) => v.etichetta === 'Pianeti controllati')!.pv;
    expect(pv(dopo) - pv(prima)).toBe(2);
    // senza pianeti controllati la carta va negli scarti
    const { dopo: vuoto } = rivelaCon('terraformazione', (s) => {
      s.inGioco[0].armate = { 1: 2 };
      s.inGioco[1].armate = { 1: 1 };
    });
    expect(vuoto.scartiCarte).toContain('terraformazione');
  });

  it('Borsa galattica pesca 1 carta per pianeta ECO controllato', () => {
    const { prima, dopo } = rivelaCon('borsa', (s) => {
      s.inGioco[2].armate = { 0: 2 }; // Grovak (ECO) ad Anna
    });
    expect(dopo.giocatori[0].mano.length).toBe(prima.giocatori[0].mano.length);
  });

  it('Veto blocca 1 tracciato per pianeta DIP controllato', () => {
    const { dopo } = rivelaCon('veto', (s) => {
      s.inGioco[1].armate = { 0: 2 }; // Kronoc (DIP)
      s.inGioco[2].armate = { 0: 2 }; // Grovak (DIP)
    });
    expect(dopo.bloccoTracciati.filter((b) => b.proprietario === 0)).toHaveLength(2);
  });

  it('Mecenatismo resta scoperto e vale 1 PV per pianeta CUL controllato', () => {
    const { dopo } = rivelaCon('mecenatismo', (s) => {
      s.inGioco[2].armate = { 0: 2 }; // Grovak (CUL)
    });
    expect(dopo.giocatori[0].scoperte).toEqual(['mecenatismo']);
    expect(dopo.giocatori[0].mano).not.toContain('mecenatismo');
    const voce = calcolaPunteggi(dopo).find((r) => r.giocatore === 0)!.voci.find((v) => v.etichetta === 'Mecenatismo');
    expect(voce?.pv).toBe(1);
  });

  it('Concessione esclusiva riserva una tessera del Mercato', () => {
    const { dopo } = rivelaCon('esclusiva', conBaitello);
    expect(dopo.esclusiva).toHaveLength(1);
    const slot = dopo.mercato.indexOf(dopo.esclusiva[0].planetId);
    const s = structuredClone(dopo);
    s.tracciati = { ...s.tracciati };
    expect(slotColonizzabili(s, 1).includes(slot)).toBe(false);
    expect(finoAlTurnoDi(dopo, 0).esclusiva).toEqual([]);
  });
});
