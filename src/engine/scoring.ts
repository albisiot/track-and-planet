// Punteggio finale (SPEC §9, §10), presentato voce per voce.

import { cardDef, cardFx, planetDef } from './data';
import { armateDi, controllatiCon, controllore, forza, pianetiControllati, posizioneNelRound, presente } from './rules';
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

/** PV in più di un pianeta per le carte Terraformazione messe sotto (2 ciascuna). */
export const bonusTerraformazione = (p: PlanetInPlay) =>
  2 * (p.carte ?? []).filter((c) => cardFx(c) === 'terraformazione').length;

/** Due pianeti diversi, uno con un requisito su `a` e uno con un requisito su `b` (Pace armata e simili). */
function coppiaDiversa(pips: PlanetInPlay[], a: TrackId, b: TrackId): number {
  const ha = (p: PlanetInPlay, t: TrackId) => planetDef(p.planetId).requisiti.some((r) => r.tracciato === t);
  const conA = pips.filter((p) => ha(p, a));
  const conB = pips.filter((p) => ha(p, b));
  const unione = new Set([...conA, ...conB]).size;
  return Math.min(unione, (conA.length ? 1 : 0) + (conB.length ? 1 : 0));
}

const armateSuiPianeti = (s: GameState, g: number) => s.inGioco.reduce((a, p) => a + armateDi(p, g), 0);

/** Progresso verso la soglia di una carta FINE PARTITA "a soglia": `premio` PV se `valore >= soglia`. */
export interface Soglia {
  valore: number;
  soglia: number;
  premio: number;
}

/**
 * Per le carte a soglia restituisce a che punto è il giocatore `g`; null per le carte che contano in
 * modo lineare (Flotta, Fortezza, Rete) o che dipendono dagli altri (Corona, Modello, Simbolica).
 * È l'unica definizione delle soglie: la usano sia il punteggio sia il bot.
 */
export function sogliaFine(s: GameState, g: number, cartaId: string): Soglia | null {
  const ctrl = pianetiControllati(s, g);
  const id = cardDef(cartaId).fx ?? cardDef(cartaId).id;
  const coppia = (t: TrackId): Soglia => ({ valore: conRequisito(ctrl, t), soglia: 2, premio: 2 });

  switch (id) {
    case 'egemonia':
      return coppia('MIL');
    case 'commercio':
      return coppia('ECO');
    case 'rinascimento':
      return coppia('CUL');
    case 'trionfo':
      return coppia('DIP');
    case 'custodi':
      return coppia('NAT');
    case 'culla':
      return coppia('SCI');
    case 'espansione':
      return { valore: s.inGioco.filter((p) => p.fondatore === g).length, soglia: 4, premio: 2 };
    case 'minore':
      return { valore: ctrl.filter((p) => planetDef(p.planetId).pv <= 2).length, soglia: 3, premio: 2 };
    case 'equilibrio': {
      const t = new Set<TrackId>();
      for (const p of ctrl) for (const r of planetDef(p.planetId).requisiti) t.add(r.tracciato);
      return { valore: t.size, soglia: 4, premio: 3 };
    }
    case 'contatto':
      return { valore: s.inGioco.filter((p) => presente(p, g)).length, soglia: 5, premio: 2 };
    case 'concordia':
      return {
        valore: ctrl.filter((p) => s.giocatori.every((o) => o.id === g || forza(p, o.id) === 0)).length,
        soglia: 2,
        premio: 2,
      };
    case 'totale':
      return { valore: ctrl.length, soglia: 4, premio: 4 };
    // espansione
    case 'tesoro':
      return { valore: ctrl.reduce((a, p) => a + planetDef(p.planetId).pv, 0), soglia: 8, premio: 3 };
    case 'pace':
      return { valore: coppiaDiversa(ctrl, 'MIL', 'DIP'), soglia: 2, premio: 2 };
    case 'progresso':
      return { valore: coppiaDiversa(ctrl, 'SCI', 'NAT'), soglia: 2, premio: 2 };
    case 'eta':
      return { valore: coppiaDiversa(ctrl, 'ECO', 'CUL'), soglia: 2, premio: 2 };
    case 'moderati':
      return {
        valore: ctrl.filter((p) => planetDef(p.planetId).requisiti.some((r) => r.op === '=' && r.valore === 3)).length,
        soglia: 2,
        premio: 2,
      };
    case 'liberi':
      return { valore: ctrl.filter((p) => planetDef(p.planetId).requisiti.some((r) => r.op !== '=')).length, soglia: 2, premio: 2 };
    case 'infiltrati':
      return { valore: s.inGioco.filter((p) => p.fondatore !== g && armateDi(p, g) > 0).length, soglia: 2, premio: 2 };
    default:
      return null;
  }
}

/** Punti di una carta FINE PARTITA per il giocatore `g` (§9, specifica puntuale). */
export function punteggioFine(s: GameState, g: number, cartaId: string): number {
  const soglia = sogliaFine(s, g, cartaId);
  if (soglia) return soglia.valore >= soglia.soglia ? soglia.premio : 0;

  const n = s.giocatori.length;
  const ctrl = pianetiControllati(s, g);
  const armate = s.inGioco.reduce((a, p) => a + armateDi(p, g), 0);
  const id = cardDef(cartaId).fx ?? cardDef(cartaId).id;

  switch (id) {
    case 'flotta':
      return Math.floor(armate / 2);
    case 'simbolica': {
      const tot = (p: PlanetInPlay) => Object.values(p.armate).reduce((a, b) => a + b, 0);
      const M = Math.max(0, ...s.inGioco.map(tot));
      if (M <= 0) return 0;
      return s.inGioco.some((p) => tot(p) === M && controllore(p, n) === g) ? 3 : 0;
    }
    case 'fortezza':
      return s.inGioco.filter((p) => armateDi(p, g) === 2).length;
    case 'corona':
      return ctrl.some((p) => planetDef(p.planetId).pv >= 4) ? 3 : 0;
    case 'rete':
      return Math.floor(ctrl.length / 2);
    case 'modello': {
      if (!s.inGioco.length) return 0;
      const V = Math.max(...s.inGioco.map((p) => planetDef(p.planetId).pv));
      return ctrl.some((p) => planetDef(p.planetId).pv === V) ? 3 : 0;
    }
    // espansione
    case 'collezione': {
      const classi = new Set(ctrl.map((p) => planetDef(p.planetId).classe)).size;
      return classi >= 3 ? 3 : classi === 2 ? 1 : 0;
    }
    case 'media':
      return Math.min(3, ctrl.filter((p) => planetDef(p.planetId).pv === 3).length);
    case 'dominio':
      return ctrl.length > 0 && s.giocatori.every((o) => o.id === g || pianetiControllati(s, o.id).length <= ctrl.length) ? 2 : 0;
    case 'rincorsa': {
      const miei = s.inGioco.filter((p) => p.fondatore === g).length;
      return Math.min(2, s.giocatori.filter((o) => o.id !== g && s.inGioco.filter((p) => p.fondatore === o.id).length > miei).length);
    }
    case 'arsenale': {
      const mie = s.giocatori[g].riservaArmate;
      return s.giocatori.every((o) => o.id === g || o.riservaArmate <= mie) ? 2 : 0;
    }
    case 'guarnigione':
      return Math.min(3, ctrl.filter((p) => armateDi(p, g) >= 1).length);
    case 'invasore': {
      const altrui = s.inGioco.filter((p) => p.fondatore !== g && armateDi(p, g) > 0);
      return altrui.some((p) => controllore(p, n) === g) ? 3 : altrui.length ? 1 : 0;
    }
    case 'esercito': {
      const pianeti = s.inGioco.filter((p) => armateDi(p, g) > 0).length;
      return pianeti >= 3 ? 2 : pianeti === 2 ? 1 : 0;
    }
    case 'biblioteca':
      return s.giocatori[g].mano.filter((c) => cardDef(c).tipo === 'fine' && c !== cartaId).length;
    case 'pulite':
      return s.giocatori[g].mano.some((c) => cardDef(c).tipo === 'subito') ? 0 : 3;
    case 'signore':
      return armate > 0 && s.giocatori.every((o) => o.id === g || armateSuiPianeti(s, o.id) < armate) ? 3 : 0;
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
      pv: ctrl.reduce((a, x) => a + planetDef(x.planetId).pv + bonusTerraformazione(x), 0),
      nota:
        ctrl
          .map((x) => {
            const b = bonusTerraformazione(x);
            return `${planetDef(x.planetId).nome} ${planetDef(x.planetId).pv}${b ? `+${b}` : ''}`;
          })
          .join(', ') || '—',
    });
    const subito = p.mano.filter((c) => cardDef(c).tipo === 'subito');
    voci.push({ etichetta: 'Carte SUBITO coperte', pv: subito.length, nota: `${subito.length} × 1` });
    const segreti = p.scoperte.filter((c) => (cardDef(c).fx ?? cardDef(c).id) === 'segreto');
    voci.push({ etichetta: 'Segreto di stato', pv: segreti.length * 2, nota: `${segreti.length} × 2` });
    for (const c of p.scoperte.filter((c) => cardFx(c) === 'mecenatismo')) {
      const n = controllatiCon(s, g, 'CUL').length;
      voci.push({ etichetta: cardDef(c).nome, pv: Math.min(3, n), nota: `${n} pianeti CUL, al massimo 3` });
    }
    for (const c of p.mano.filter((c) => cardDef(c).tipo === 'fine')) {
      voci.push({ etichetta: cardDef(c).nome, pv: punteggioFine(s, g, c), nota: 'carta FINE PARTITA' });
    }
    // variante §10.1: il giocatore al posto g (contando da 0) prende g × compensazione
    const comp = s.compensazione ?? 0;
    if (comp > 0 && g > 0) {
      voci.push({ etichetta: "Compensazione per l'ordine di turno", pv: g * comp, nota: `${g + 1}º posto · ${g} × ${comp}` });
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
  // spareggio: più omini → più armate → chi gioca più tardi (nell'ultimo round, se chi comincia ruota)
  const tardi = (g: number) => posizioneNelRound(s, g, s.roundTotali);
  const ordinati = res
    .slice()
    .sort((a, b) => b.totale - a.totale || b.omini - a.omini || b.armate - a.armate || tardi(b.giocatore) - tardi(a.giocatore));
  ordinati.forEach((r, i) => (r.posizione = i + 1));
  return ordinati;
}
