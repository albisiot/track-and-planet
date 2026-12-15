// Caricamento e validazione dei dati di gioco (SPEC §4). I JSON in data/ sono l'unica fonte di verità.

import planetsJson from '../../data/planets.json';
import cardsJson from '../../data/cards.json';
import tracksJson from '../../data/tracks.json';
import iconsJson from '../../data/icons.json';
import { TRACK_IDS } from './types';
import type { Card, IconDef, Planet, TrackDef, TrackId } from './types';

export const PLANETS: readonly Planet[] = planetsJson as Planet[];
export const CARDS: readonly Card[] = (cardsJson as Card[]).map((c) => ({ ...c, copie: c.copie ?? 1 }));
export const TRACKS: readonly TrackDef[] = tracksJson as TrackDef[];
export const ICONS: Readonly<Record<TrackId, IconDef>> = iconsJson as Record<TrackId, IconDef>;

const PLANET_BY_ID = new Map(PLANETS.map((p) => [p.id, p]));
const CARD_BY_ID = new Map(CARDS.map((c) => [c.id, c]));
const TRACK_BY_ID = new Map(TRACKS.map((t) => [t.id, t]));

export function planetDef(id: string): Planet {
  const p = PLANET_BY_ID.get(id);
  if (!p) throw new Error(`Pianeta sconosciuto: ${id}`);
  return p;
}

/** Id base di una carta: le copie oltre la prima hanno id `<id>#n`. */
export function baseCardId(id: string): string {
  const i = id.indexOf('#');
  return i < 0 ? id : id.slice(0, i);
}

export function cardDef(id: string): Card {
  const c = CARD_BY_ID.get(baseCardId(id));
  if (!c) throw new Error(`Carta sconosciuta: ${id}`);
  return c;
}

/** Id dell'effetto da risolvere per una carta (campo fx, oppure l'id base). */
export function cardFx(id: string): string {
  const c = cardDef(id);
  return c.fx ?? c.id;
}

export function trackDef(id: TrackId): TrackDef {
  const t = TRACK_BY_ID.get(id);
  if (!t) throw new Error(`Tracciato sconosciuto: ${id}`);
  return t;
}

/** Espande il campo `copie`: la prima copia mantiene l'id, le altre ricevono `<id>#n`. */
export function expandDeck(cards: readonly Card[] = CARDS): string[] {
  const out: string[] = [];
  for (const c of cards) {
    for (let n = 1; n <= (c.copie ?? 1); n++) out.push(n === 1 ? c.id : `${c.id}#${n}`);
  }
  return out;
}

export function classeAttesa(pv: number): Planet['classe'] {
  return pv <= 2 ? 'minore' : pv === 3 ? 'media' : 'maggiore';
}

/** Restituisce l'elenco dei problemi nei dati; vuoto se tutto è coerente. */
export function validateData(
  planets: readonly Planet[] = PLANETS,
  cards: readonly Card[] = CARDS,
  tracks: readonly TrackDef[] = TRACKS,
  icons: Readonly<Record<string, IconDef>> = ICONS,
): string[] {
  const errors: string[] = [];
  const ops = new Set(['=', '>=', '<=']);
  const trackSet = new Set<string>(TRACK_IDS);

  const pIds = new Set<string>();
  for (const p of planets) {
    if (pIds.has(p.id)) errors.push(`Pianeta duplicato: ${p.id}`);
    pIds.add(p.id);
    if (![1, 2, 3, 4, 5].includes(p.pv)) errors.push(`${p.id}: PV fuori range (${p.pv})`);
    if (p.classe !== classeAttesa(p.pv)) errors.push(`${p.id}: classe ${p.classe} incoerente con ${p.pv} PV`);
    if (p.requisiti.length < 2 || p.requisiti.length > 5)
      errors.push(`${p.id}: ${p.requisiti.length} requisiti (ammessi 2-5)`);
    const seen = new Set<string>();
    for (const r of p.requisiti) {
      if (!trackSet.has(r.tracciato)) errors.push(`${p.id}: tracciato sconosciuto ${r.tracciato}`);
      if (!ops.has(r.op)) errors.push(`${p.id}: operatore non ammesso ${r.op}`);
      if (!Number.isInteger(r.valore) || r.valore < 1 || r.valore > 5)
        errors.push(`${p.id}: livello fuori range ${r.valore}`);
      if (seen.has(r.tracciato)) errors.push(`${p.id}: tracciato ${r.tracciato} ripetuto`);
      seen.add(r.tracciato);
      // un requisito impossibile (es. ≥ 6) non è ammesso
      if ((r.op === '>=' && r.valore > 5) || (r.op === '<=' && r.valore < 1))
        errors.push(`${p.id}: requisito impossibile`);
    }
  }

  const cIds = new Set<string>();
  for (const c of cards) {
    if (cIds.has(c.id)) errors.push(`Carta duplicata: ${c.id}`);
    cIds.add(c.id);
    if (c.tipo !== 'subito' && c.tipo !== 'fine') errors.push(`${c.id}: tipo sconosciuto ${c.tipo}`);
    if (!c.nome || !c.testo) errors.push(`${c.id}: nome o testo mancante`);
    if (!Number.isInteger(c.copie) || c.copie < 1) errors.push(`${c.id}: copie non valide`);
  }
  for (const c of cards) if (c.fx && !cIds.has(c.fx)) errors.push(`${c.id}: fx punta a una carta inesistente`);

  if (tracks.length !== 6) errors.push(`Servono 6 tracciati, trovati ${tracks.length}`);
  for (const t of tracks) {
    if (!trackSet.has(t.id)) errors.push(`Tracciato sconosciuto: ${t.id}`);
    if (!icons[t.id]) errors.push(`Manca il simbolo di ${t.id}`);
  }
  return errors;
}

const problems = validateData();
if (problems.length) {
  throw new Error(`Dati di gioco non validi:\n- ${problems.join('\n- ')}`);
}
