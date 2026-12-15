import { afterEach, describe, expect, it } from 'vitest';
import { botCommand } from '../src/ai/bot';
import { applyCommand, calcolaPunteggi, setMoveAuditor, type GameState } from '../src/engine';
import { giocaFinoAllaFine, nuovaPartita, violazioni } from './helpers';

afterEach(() => setMoveAuditor(null));

const punteggi: number[] = [];
const vincitori: number[] = [];

describe('partite complete con soli bot (§14.3)', () => {
  const casi: [number, number][] = [];
  for (const n of [2, 3, 4]) for (let k = 0; k < 4; k++) casi.push([n, 1000 * n + k * 7 + 1]);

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
    expect(min).toBeGreaterThanOrEqual(8);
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
