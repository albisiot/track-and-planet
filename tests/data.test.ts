import { describe, expect, it } from 'vitest';
import { CARDS, PLANETS, TRACKS, ICONS, expandDeck, validateData } from '../src/engine';
import { FX } from '../src/engine/cards';

describe('dati di gioco (milestone 1)', () => {
  it('i JSON sono validi', () => {
    expect(validateData()).toEqual([]);
  });

  it('36 pianeti: 16 minori, 12 medie, 8 maggiori, 95 PV', () => {
    expect(PLANETS).toHaveLength(36);
    expect(PLANETS.filter((p) => p.classe === 'minore')).toHaveLength(16);
    expect(PLANETS.filter((p) => p.classe === 'media')).toHaveLength(12);
    expect(PLANETS.filter((p) => p.classe === 'maggiore')).toHaveLength(8);
    expect(PLANETS.reduce((a, p) => a + p.pv, 0)).toBe(95);
  });

  it('numero di requisiti: 16 × 2, 12 × 3, 6 × 4, 2 × 5', () => {
    const conta = (n: number) => PLANETS.filter((p) => p.requisiti.length === n).length;
    expect([conta(2), conta(3), conta(4), conta(5)]).toEqual([16, 12, 6, 2]);
  });

  it('id univoci e tutti e tre gli operatori presenti', () => {
    expect(new Set(PLANETS.map((p) => p.id)).size).toBe(36);
    const ops = new Set(PLANETS.flatMap((p) => p.requisiti.map((r) => r.op)));
    expect([...ops].sort()).toEqual(['<=', '=', '>=']);
  });

  it('46 carte: 28 SUBITO e 18 FINE PARTITA, ognuna con il suo effetto', () => {
    expect(CARDS).toHaveLength(46);
    expect(expandDeck()).toHaveLength(46);
    const subito = CARDS.filter((c) => c.tipo === 'subito');
    expect(subito).toHaveLength(28);
    expect(CARDS.filter((c) => c.tipo === 'fine')).toHaveLength(18);
    for (const c of subito) expect(FX[c.fx ?? c.id], c.id).toBeTypeOf('function');
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(46);
  });

  it('6 tracciati, ciascuno con il proprio simbolo', () => {
    expect(TRACKS.map((t) => t.id)).toEqual(['MIL', 'ECO', 'SCI', 'CUL', 'NAT', 'DIP']);
    for (const t of TRACKS) expect(ICONS[t.id].paths).toContain('CC');
  });

  it('la validazione intercetta dati sbagliati', () => {
    const rotto = [{ ...PLANETS[0], requisiti: [{ tracciato: 'MIL', op: '>', valore: 7 }] }] as any;
    expect(validateData(rotto, CARDS).length).toBeGreaterThan(0);
  });
});
