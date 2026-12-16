import { describe, expect, it } from 'vitest';
import { CARDS, PLANETS, TRACKS, ICONS, expandDeck, giocabile, punteggioFine, validateData } from '../src/engine';
import { FX } from '../src/engine/cards';
import { nuovaPartita } from './helpers';

describe('dati di gioco (milestone 1)', () => {
  it('i JSON sono validi', () => {
    expect(validateData()).toEqual([]);
  });

  it('72 pianeti: 32 minori, 24 medie, 16 maggiori, 190 PV', () => {
    expect(PLANETS).toHaveLength(72);
    expect(PLANETS.filter((p) => p.classe === 'minore')).toHaveLength(32);
    expect(PLANETS.filter((p) => p.classe === 'media')).toHaveLength(24);
    expect(PLANETS.filter((p) => p.classe === 'maggiore')).toHaveLength(16);
    expect(PLANETS.reduce((a, p) => a + p.pv, 0)).toBe(190);
  });

  it('numero di requisiti: 32 × 2, 24 × 3, 12 × 4, 4 × 5', () => {
    const conta = (n: number) => PLANETS.filter((p) => p.requisiti.length === n).length;
    expect([conta(2), conta(3), conta(4), conta(5)]).toEqual([32, 24, 12, 4]);
  });

  it('i tracciati sono equilibrati: ognuno compare in 33-35 requisiti su 204', () => {
    const req = PLANETS.flatMap((p) => p.requisiti);
    expect(req).toHaveLength(204);
    for (const t of TRACKS) {
      const n = req.filter((r) => r.tracciato === t.id).length;
      expect(n, t.id).toBeGreaterThanOrEqual(33);
      expect(n, t.id).toBeLessThanOrEqual(35);
    }
  });

  it('nessun pianeta dell’espansione combacia già con la Configurazione iniziale', () => {
    const iniziale = nuovaPartita(2, 1).tracciati;
    for (const p of PLANETS.slice(36)) expect(giocabile(p, iniziale), p.nome).toBe(false);
  });

  it('id e nomi univoci, tutti e tre gli operatori presenti', () => {
    expect(new Set(PLANETS.map((p) => p.id)).size).toBe(72);
    expect(new Set(PLANETS.map((p) => p.nome)).size).toBe(72);
    const ops = new Set(PLANETS.flatMap((p) => p.requisiti.map((r) => r.op)));
    expect([...ops].sort()).toEqual(['<=', '=', '>=']);
  });

  it('92 carte: 56 SUBITO e 36 FINE PARTITA, ognuna con il suo effetto', () => {
    expect(CARDS).toHaveLength(92);
    expect(expandDeck()).toHaveLength(92);
    const subito = CARDS.filter((c) => c.tipo === 'subito');
    expect(subito).toHaveLength(56);
    const fine = CARDS.filter((c) => c.tipo === 'fine');
    expect(fine).toHaveLength(36);
    for (const c of subito) expect(FX[c.fx ?? c.id], c.id).toBeTypeOf('function');
    const s = nuovaPartita(4, 2);
    for (const c of fine) expect(punteggioFine(s, 0, c.id), c.id).toBeTypeOf('number');
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(92);
    expect(new Set(CARDS.map((c) => c.nome)).size).toBe(92);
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
