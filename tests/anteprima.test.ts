import { describe, expect, it } from 'vitest';
import { applyCommand, createGame, PLANETS, type GameState, type Tracciati } from '../src/engine';
import { anteprimaTurno } from '../src/ui/anteprima';

const TUTTI_A_3: Tracciati = { MIL: 3, ECO: 3, SCI: 3, CUL: 3, NAT: 3, DIP: 3 };
const id = (nome: string) => PLANETS.find((p) => p.nome === nome)!.id;

/** Partita a 2 bot all'inizio del primo turno, con Mercato e Configurazione scelti dal test. */
function stato(mercato: string[], tracciati: Partial<Tracciati> = {}): GameState {
  const s = createGame({ giocatori: [{ nome: 'A', bot: true }, { nome: 'B', bot: true }], mazzo: 'ridotto', seed: 7 });
  s.mercato = mercato.map(id);
  s.tracciati = { ...TUTTI_A_3, ...tracciati };
  return s;
}

describe('anteprima delle mosse', () => {
  it('una tessera già soddisfatta resta raggiungibile muovendo altri tracciati', () => {
    const a = anteprimaTurno(stato(['Pondravica']))!;
    expect(a.mercato[0]).toEqual({ essenziali: [], altri: 2 });
  });

  it('indica il passo che serve e quanti movimenti restano liberi', () => {
    const a = anteprimaTurno(stato(['Amsterra']))!;
    expect(a.mercato[0]).toEqual({ essenziali: [{ tracciato: 'ECO', da: 3, a: 4 }], altri: 1 });
  });

  it('due passi sullo stesso tracciato', () => {
    const a = anteprimaTurno(stato(['Selentia'], { ECO: 2 }))!;
    expect(a.mercato[0]).toEqual({
      essenziali: [
        { tracciato: 'NAT', da: 3, a: 4 },
        { tracciato: 'NAT', da: 4, a: 5 },
      ],
      altri: 0,
    });
  });

  it('una tessera a più di 2 passi non è raggiungibile in questo turno', () => {
    expect(anteprimaTurno(stato(['Verusk']))!.mercato[0]).toBeNull();
  });

  it('rispetta il divieto d’inversione del turno precedente', () => {
    const s = stato(['Amsterra']);
    s.giocatori[0].mosseTurnoPrecedente = [{ tracciato: 'ECO', da: 4, a: 3 }];
    expect(anteprimaTurno(s)!.mercato[0]).toBeNull();
  });

  it('dopo un movimento conta solo quello che resta', () => {
    const s = applyCommand(stato(['Amsterra', 'Septurnia']), { tipo: 'muovi', tracciato: 'ECO', direzione: 1 });
    const a = anteprimaTurno(s)!;
    expect(a.mercato[0]).toEqual({ essenziali: [], altri: 1 }); // Amsterra combacia già
    expect(a.mercato[1]).toBeNull(); // Septurnia chiede 2 passi, ne resta 1
  });

  it('senza omini in riserva non propone colonie', () => {
    const s = stato(['Amsterra']);
    s.giocatori[0].riservaOmini = 0;
    expect(anteprimaTurno(s)!.mercato[0]).toBeNull();
  });

  it('fuori dalla Fase A non c’è anteprima', () => {
    let s = stato(['Pondravica']);
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'ECO', direzione: 1 });
    s = applyCommand(s, { tipo: 'muovi', tracciato: 'CUL', direzione: 1 });
    expect(s.fase).toBe('B');
    expect(anteprimaTurno(s)).toBeNull();
  });
});
