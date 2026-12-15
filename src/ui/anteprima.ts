// Anteprima delle mosse (solo interfaccia). Per ogni tessera cerca, fra i movimenti legali che restano nel turno,
// una sequenza dopo la quale la tessera si può colonizzare (Mercato) o vi si può schierare un'armata (pianeti in
// gioco). Usa solo informazioni pubbliche e funzioni pure del motore, e non modifica lo stato.

import { canAddArmy, giocabile, mosseLegali, planetDef, type GameState, type Move, type TrackId } from '../engine';

export interface Percorso {
  /** i movimenti sui tracciati che la tessera richiede, nell'ordine in cui farli */
  essenziali: Move[];
  /** quanti degli altri movimenti del turno vanno fatti su tracciati che la tessera non guarda */
  altri: number;
}

export interface Anteprima {
  /** per slot del Mercato: come renderlo colonizzabile in questo turno, oppure null */
  mercato: (Percorso | null)[];
  /** per pianeta in gioco: come potervi schierare un'armata in questo turno, oppure null */
  inGioco: (Percorso | null)[];
}

function simula(s: GameState, m: Move): GameState {
  return {
    ...s,
    tracciati: { ...s.tracciati, [m.tracciato]: m.a },
    mosseQuestoTurno: [...s.mosseQuestoTurno, m],
    mosseRimaste: s.mosseRimaste - 1,
  };
}

const richiesti = (id: string) => new Set<TrackId>(planetDef(id).requisiti.map((r) => r.tracciato));

/**
 * Esplora tutte le sequenze dei movimenti che restano: in Fase A vanno fatti tutti, e la Fase B si apre sulla
 * Configurazione finale. Fra le sequenze che funzionano preferisce quella con meno movimenti sui tracciati della
 * tessera; gli altri movimenti si possono fare dove si vuole, purché fuori da quei tracciati.
 * Restituisce null fuori dalla Fase A o mentre c'è una scelta in sospeso.
 */
export function anteprimaTurno(s: GameState): Anteprima | null {
  if (s.fase !== 'A' || s.sceltaInSospeso || s.coda.length) return null;
  const g = s.turnoDi;
  const omini = s.giocatori[g].riservaOmini > 0;
  const reqMercato = s.mercato.map((id) => (id ? richiesti(id) : null));
  const reqInGioco = s.inGioco.map((p) => richiesti(p.planetId));
  const mercato: (Percorso | null)[] = s.mercato.map(() => null);
  const inGioco: (Percorso | null)[] = s.inGioco.map(() => null);

  const tieni = (lista: (Percorso | null)[], i: number, req: Set<TrackId>, percorso: Move[]) => {
    const essenziali = percorso.filter((m) => req.has(m.tracciato));
    const prima = lista[i];
    if (!prima || essenziali.length < prima.essenziali.length)
      lista[i] = { essenziali, altri: percorso.length - essenziali.length };
  };

  const finale = (st: GameState, percorso: Move[]) => {
    s.mercato.forEach((id, slot) => {
      if (id && omini && giocabile(planetDef(id), st.tracciati)) tieni(mercato, slot, reqMercato[slot]!, percorso);
    });
    s.inGioco.forEach((_, i) => {
      if (canAddArmy(st, i, g, true)) tieni(inGioco, i, reqInGioco[i], percorso);
    });
  };

  const visita = (st: GameState, percorso: Move[]) => {
    const mosse = st.mosseRimaste > 0 ? mosseLegali(st).mosse : [];
    if (!mosse.length) {
      finale(st, percorso);
      return;
    }
    for (const m of mosse) visita(simula(st, m), [...percorso, m]);
  };
  visita(s, []);
  return { mercato, inGioco };
}
