import { afterEach, describe, expect, it } from 'vitest';
import { botCommand } from '../src/ai/bot';
import {
  applyCommand,
  calcolaPunteggi,
  cardDef,
  carteRivelabili,
  giocatoreDopo,
  primoDelRound,
  setMoveAuditor,
  type GameState,
} from '../src/engine';
import { giocaFinoAllaFine, nuovaPartita, violazioni } from './helpers';

afterEach(() => setMoveAuditor(null));

const punteggi: number[] = [];
const vincitori: number[] = [];

describe('partite complete con soli bot (§14.3)', () => {
  const casi: [number, number][] = [];
  for (const n of [2, 3, 4]) for (let k = 0; k < 4; k++) casi.push([n, 1000 * n + k * 7 + 1]);
  for (const n of [5, 6, 7, 8]) for (let k = 0; k < 2; k++) casi.push([n, 1000 * n + k * 7 + 1]);

  for (const [n, seed] of casi) {
    it(`${n} giocatori, seed ${seed}`, () => {
      const illegali: string[] = [];
      setMoveAuditor((s, m, kind, stretta, eccezione) => {
        // Rivoluzione ignora il divieto per regola; Propaganda verifica solo il primo passo
        if (kind === 'rivoluzione' || kind === 'propaganda-2') return;
        if (!stretta && !eccezione) illegali.push(`${kind} ${m.tracciato} ${m.da}→${m.a} (round ${s.round})`);
      });
      const s0 = nuovaPartita(n, seed);
      const mazzo = s0.mazzoCarte.length;
      const fondatori = new Map<string, number>();
      const { stato, comandi } = giocaFinoAllaFine(s0, (s) => {
        const v = violazioni(s, mazzo, fondatori);
        if (v.length) throw new Error(`Invariante violato: ${v.join('; ')}`);
      });
      expect(stato.fase).toBe('fine');
      expect(stato.round).toBe(stato.roundTotali);
      expect(illegali).toEqual([]);
      expect(comandi).toBeLessThan(2000);
      const r = calcolaPunteggi(stato);
      for (const x of r) {
        expect(x.totale).toBeGreaterThanOrEqual(0);
        expect(x.totale).toBeLessThan(45);
        punteggi.push(x.totale);
      }
      vincitori.push(r[0].totale);
    });
  }

  it('i punteggi dei vincitori cadono in un intervallo plausibile', () => {
    const min = Math.min(...vincitori);
    const max = Math.max(...vincitori);
    console.log(
      `Punteggi finali: tutti ${Math.min(...punteggi)}-${Math.max(...punteggi)} PV, vincitori ${min}-${max} PV`,
    );
    expect(min).toBeGreaterThanOrEqual(5);
    expect(max).toBeLessThanOrEqual(35);
  });
});

describe('determinismo (§14.4)', () => {
  it('stesso seed e stesse decisioni → stati identici', () => {
    const a = giocaFinoAllaFine(nuovaPartita(3, 77)).stato;
    const b = giocaFinoAllaFine(nuovaPartita(3, 77)).stato;
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
  it('seed diversi → partite diverse', () => {
    const a = giocaFinoAllaFine(nuovaPartita(3, 77)).stato;
    const b = giocaFinoAllaFine(nuovaPartita(3, 78)).stato;
    expect(JSON.stringify(a.log)).not.toBe(JSON.stringify(b.log));
  });
  it('il motore non modifica lo stato che riceve', () => {
    let s: GameState = nuovaPartita(4, 5);
    for (let i = 0; i < 200 && s.fase !== 'fine'; i++) {
      const prima = JSON.stringify(s);
      const next = applyCommand(s, botCommand(s));
      expect(JSON.stringify(s)).toBe(prima);
      s = next;
    }
  });
});

describe('variante: chi comincia ruota (§5.5)', () => {
  /** sequenza dei turni giocati, come coppie [round, giocatore] */
  function turni(s0: GameState): [number, number][] {
    const out: [number, number][] = [[s0.round, s0.turnoDi]];
    giocaFinoAllaFine(s0, (s) => {
      const [r, g] = out[out.length - 1];
      if (s.fase !== 'fine' && (s.round !== r || s.turnoDi !== g)) out.push([s.round, s.turnoDi]);
    });
    return out;
  }
  const ordine = (seq: [number, number][], r: number) => seq.filter(([x]) => x === r).map(([, g]) => g);

  it('a 3 giocatori comincia ogni volta il giocatore successivo', () => {
    const seq = turni(nuovaPartita(3, 41, { rotazione: true }));
    expect(ordine(seq, 1)).toEqual([0, 1, 2]);
    expect(ordine(seq, 2)).toEqual([1, 2, 0]);
    expect(ordine(seq, 3)).toEqual([2, 0, 1]);
    expect(ordine(seq, 4)).toEqual([0, 1, 2]);
    expect(seq).toHaveLength(3 * 6);
  });

  it('a 2 giocatori chi chiude un round apre il successivo', () => {
    const seq = turni(nuovaPartita(2, 42, { rotazione: true }));
    expect(seq.map(([, g]) => g)).toEqual([0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0]);
  });

  it('senza variante l’ordine resta fisso', () => {
    const seq = turni(nuovaPartita(4, 43));
    for (let r = 1; r <= 5; r++) expect(ordine(seq, r)).toEqual([0, 1, 2, 3]);
  });

  it('chi gioca dopo: lo stesso giocatore a 2, nessuno alla fine', () => {
    const s = nuovaPartita(2, 44, { rotazione: true });
    s.turnoDi = 1;
    expect(giocatoreDopo(s)).toBe(1);
    s.round = s.roundTotali;
    s.turnoDi = primoDelRound(s) === 0 ? 1 : 0;
    expect(giocatoreDopo(s)).toBeNull();
  });

  it('allo spareggio vince chi gioca più tardi nell’ultimo round', () => {
    // a inizio partita sono tutti a 0 PV: decide l'ultimo criterio
    expect(calcolaPunteggi(nuovaPartita(3, 45))[0].giocatore).toBe(2);
    // con la rotazione l'ultimo round (il 6º) comincia dal giocatore 2: l'ordine è 2, 0, 1
    expect(calcolaPunteggi(nuovaPartita(3, 45, { rotazione: true }))[0].giocatore).toBe(1);
  });

  for (const n of [2, 3, 4])
    it(`${n} giocatori: partita completa senza violazioni`, () => {
      const illegali: string[] = [];
      setMoveAuditor((s, m, kind, stretta, eccezione) => {
        if (kind === 'rivoluzione' || kind === 'propaganda-2') return;
        if (!stretta && !eccezione) illegali.push(`${kind} ${m.tracciato} ${m.da}→${m.a} (round ${s.round})`);
      });
      const s0 = nuovaPartita(n, 600 + n, { rotazione: true });
      const mazzo = s0.mazzoCarte.length;
      const fondatori = new Map<string, number>();
      const { stato } = giocaFinoAllaFine(s0, (s) => {
        const v = violazioni(s, mazzo, fondatori);
        if (v.length) throw new Error(`Invariante violato: ${v.join('; ')}`);
      });
      expect(stato.fase).toBe('fine');
      expect(illegali).toEqual([]);
      expect(calcolaPunteggi(stato)[0].totale).toBeGreaterThanOrEqual(8);
    });
});

describe('variante: carte di partenza (§5.6)', () => {
  const inMano = (s: GameState) => s.giocatori.map((p) => p.mano.length);

  it('il posto k parte con k carte, prese dalla cima del mazzo', () => {
    const base = nuovaPartita(4, 70);
    const s = nuovaPartita(4, 70, { carteDiPartenza: true });
    expect(inMano(base)).toEqual([0, 0, 0, 0]);
    expect(inMano(s)).toEqual([0, 1, 2, 3]);
    expect(s.mazzoCarte.length).toBe(base.mazzoCarte.length - 6);
    expect(s.giocatori.flatMap((p) => p.mano)).toEqual(base.mazzoCarte.slice(0, 6));
    expect(s.mazzoCarte).toEqual(base.mazzoCarte.slice(6));
    expect(inMano(nuovaPartita(2, 70, { carteDiPartenza: true }))).toEqual([0, 1]);
    expect(inMano(nuovaPartita(3, 70, { carteDiPartenza: true }))).toEqual([0, 1, 2]);
  });

  it('dà lo stesso stato della variante simulata nell’analisi', () => {
    for (const seed of [71, 72, 73]) {
      const a = nuovaPartita(4, seed, { carteDiPartenza: true });
      // come analisi/bilanciamento.ts prima della variante nel motore: carte distribuite dopo la creazione
      const b = nuovaPartita(4, seed);
      b.giocatori.forEach((p, k) => {
        for (let j = 0; j < k; j++) p.mano.push(b.mazzoCarte.shift()!);
      });
      const senza = ({ log: _l, carteDiPartenza: _c, ...resto }: GameState) => resto;
      expect(senza(a)).toEqual(senza(b));
    }
  });

  it('le carte di partenza SUBITO si possono rivelare già nel primo turno', () => {
    let s = nuovaPartita(4, 74, { carteDiPartenza: true });
    const iniziali = [...s.giocatori[3].mano];
    while (s.turnoDi !== 3) s = applyCommand(s, botCommand(s));
    const subito = iniziali.filter((c) => cardDef(c).tipo === 'subito' && s.giocatori[3].mano.includes(c));
    expect(subito.length).toBeGreaterThan(0);
    expect(carteRivelabili(s).filter((c) => iniziali.includes(c)).sort()).toEqual(subito.sort());
  });

  for (const n of [2, 3, 4])
    it(`${n} giocatori: partita completa senza violazioni, limite di mano rispettato`, () => {
      const illegali: string[] = [];
      setMoveAuditor((s, m, kind, stretta, eccezione) => {
        if (kind === 'rivoluzione' || kind === 'propaganda-2') return;
        if (!stretta && !eccezione) illegali.push(`${kind} ${m.tracciato} ${m.da}→${m.a} (round ${s.round})`);
      });
      const s0 = nuovaPartita(n, 700 + n, { carteDiPartenza: true });
      const mazzo = s0.mazzoCarte.length + s0.giocatori.reduce((t, p) => t + p.mano.length, 0);
      const fondatori = new Map<string, number>();
      let scarti = 0;
      const { stato } = giocaFinoAllaFine(s0, (s) => {
        const v = violazioni(s, mazzo, fondatori);
        if (v.length) throw new Error(`Invariante violato: ${v.join('; ')}`);
        const scelta = s.sceltaInSospeso;
        if (scelta?.tipo === 'scarto') scarti++;
        s.giocatori.forEach((p, g) => {
          const scarta = scelta?.tipo === 'scarto' && scelta.giocatore === g;
          if (p.mano.length > (scarta ? 4 : 3)) throw new Error(`${p.nome} ha ${p.mano.length} carte`);
        });
      });
      expect(stato.fase).toBe('fine');
      expect(illegali).toEqual([]);
      expect(calcolaPunteggi(stato)[0].totale).toBeGreaterThanOrEqual(8);
      if (n === 4) expect(scarti).toBeGreaterThan(0);
    });
});
