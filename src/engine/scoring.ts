// Punteggio finale (SPEC §9, §10), presentato voce per voce.

import { cardDef, planetDef } from './data';
import { armateDi, controllore, forza, pianetiControllati, presente } from './rules';
import type { GameState, PlanetInPlay, TrackId } from './types';

export interface Voce {
  etichetta: string;
  pv: number;
  nota?: string;
}

export interface Risultato {
  giocatore: number;
  nome: string;
  colore: string;
  voci: Voce[];
  totale: number;
  omini: number;
  armate: number;
  posizione: number;
}

const conRequisito = (pips: PlanetInPlay[], t: TrackId) =>
  pips.filter((p) => planetDef(p.planetId).requisiti.some((r) => r.tracciato === t)).length;

/** Punti di una carta FINE PARTITA per il giocatore `g` (§9, specifica puntuale). */
export function punteggioFine(s: GameState, g: number, cartaId: string): number {
  const n = s.giocatori.length;
  const ctrl = pianetiControllati(s, g);
  const armate = s.inGioco.reduce((a, p) => a + armateDi(p, g), 0);
  const omini = s.inGioco.filter((p) => p.fondatore === g).length;
  const id = cardDef(cartaId).fx ?? cardDef(cartaId).id;

  switch (id) {
    case 'egemonia':
      return conRequisito(ctrl, 'MIL') >= 2 ? 2 : 0;
    case 'commercio':
      return conRequisito(ctrl, 'ECO') >= 2 ? 2 : 0;
    case 'rinascimento':
      return conRequisito(ctrl, 'CUL') >= 2 ? 2 : 0;
    case 'trionfo':
      return conRequisito(ctrl, 'DIP') >= 2 ? 2 : 0;
    case 'custodi':
      return conRequisito(ctrl, 'NAT') >= 2 ? 2 : 0;
    case 'culla':
      return conRequisito(ctrl, 'SCI') >= 2 ? 2 : 0;
    case 'flotta':
      return Math.floor(armate / 2);
    case 'espansione':
      return omini >= 4 ? 2 : 0;
    case 'simbolica': {
      const tot = (p: PlanetInPlay) => Object.values(p.armate).reduce((a, b) => a + b, 0);
      const M = Math.max(0, ...s.inGioco.map(tot));
      if (M <= 0) return 0;
      return s.inGioco.some((p) => tot(p) === M && controllore(p, n) === g) ? 3 : 0;
    }
    case 'fortezza':
      return s.inGioco.filter((p) => armateDi(p, g) === 2).length;
    case 'minore':
      return ctrl.filter((p) => planetDef(p.planetId).pv <= 2).length >= 3 ? 2 : 0;
    case 'corona':
      return ctrl.some((p) => planetDef(p.planetId).pv >= 4) ? 3 : 0;
    case 'equilibrio': {
      const t = new Set<TrackId>();
      for (const p of ctrl) for (const r of planetDef(p.planetId).requisiti) t.add(r.tracciato);
      return t.size >= 4 ? 3 : 0;
    }
    case 'rete':
      return Math.floor(ctrl.length / 2);
    case 'contatto':
      return s.inGioco.filter((p) => presente(p, g)).length >= 5 ? 2 : 0;
    case 'modello': {
      if (!s.inGioco.length) return 0;
      const V = Math.max(...s.inGioco.map((p) => planetDef(p.planetId).pv));
      return ctrl.some((p) => planetDef(p.planetId).pv === V) ? 3 : 0;
    }
    case 'concordia':
      return ctrl.filter((p) => s.giocatori.every((o) => o.id === g || forza(p, o.id) === 0)).length >= 2 ? 2 : 0;
    case 'totale':
      return ctrl.length >= 4 ? 4 : 0;
    default:
      throw new Error(`Carta FINE PARTITA senza punteggio: ${cartaId}`);
  }
}

export function calcolaPunteggi(s: GameState): Risultato[] {
  const res: Risultato[] = s.giocatori.map((p) => {
    const g = p.id;
    const voci: Voce[] = [];
    const omini = s.inGioco.filter((x) => x.fondatore === g);
    voci.push({ etichetta: 'Omini in gioco', pv: omini.length, nota: `${omini.length} × 1` });
    const ctrl = pianetiControllati(s, g);
    voci.push({
      etichetta: 'Pianeti controllati',
      pv: ctrl.reduce((a, x) => a + planetDef(x.planetId).pv, 0),
      nota: ctrl.map((x) => `${planetDef(x.planetId).nome} ${planetDef(x.planetId).pv}`).join(', ') || '—',
    });
    const subito = p.mano.filter((c) => cardDef(c).tipo === 'subito');
    voci.push({ etichetta: 'Carte SUBITO coperte', pv: subito.length, nota: `${subito.length} × 1` });
    const segreti = p.scoperte.filter((c) => (cardDef(c).fx ?? cardDef(c).id) === 'segreto');
    voci.push({ etichetta: 'Segreto di stato', pv: segreti.length * 2, nota: `${segreti.length} × 2` });
    for (const c of p.mano.filter((c) => cardDef(c).tipo === 'fine')) {
      voci.push({ etichetta: cardDef(c).nome, pv: punteggioFine(s, g, c), nota: 'carta FINE PARTITA' });
    }
    const armate = s.inGioco.reduce((a, x) => a + armateDi(x, g), 0);
    return {
      giocatore: g,
      nome: p.nome,
      colore: p.colore,
      voci,
      totale: voci.reduce((a, v) => a + v.pv, 0),
      omini: omini.length,
      armate,
      posizione: 0,
    };
  });
  // spareggio: più omini → più armate → chi gioca più tardi
  const ordinati = res
    .slice()
    .sort((a, b) => b.totale - a.totale || b.omini - a.omini || b.armate - a.armate || b.giocatore - a.giocatore);
  ordinati.forEach((r, i) => (r.posizione = i + 1));
  return ordinati;
}
