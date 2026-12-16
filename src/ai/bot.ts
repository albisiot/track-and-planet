// Avversario artificiale (SPEC §11). È onesto: usa solo informazioni pubbliche e la propria mano.
// Riceve lo stato e restituisce UN comando, con la stessa API usata dall'umano.

import { PLANETS, cardDef, cardFx, planetDef } from '../engine/data';
import { createRng, mixSeed, nextRandom, type RngHolder } from '../engine/rng';
import {
  LIMITE_MANO,
  MAX_ARMATE_PER_PIANETA,
  ROUND_ARMATE,
  armateDi,
  armateTotali,
  canAddArmy,
  controllatiCon,
  controllore,
  distanza,
  forza,
  giocabile,
  giocatoreDopo,
  mosseBase,
  mosseLegali,
  pianetiControllati,
  pianetiSchierabili,
  posizioneNelRound,
  presente,
  riservataAdAltri,
  slotColonizzabili,
  tracciatoBloccato,
} from '../engine/rules';
import { punteggioFine, sogliaFine } from '../engine/scoring';
import { attore, carteRivelabili, puoRivelare } from '../engine/turn';
import {
  TRACK_IDS,
  type Choice,
  type Command,
  type GameState,
  type Level,
  type Move,
  type PlanetInPlay,
  type Tracciati,
  type TrackId,
} from '../engine/types';

/** Regolazioni del bot: danno i livelli di gioco e servono all'analisi (`analisi/`) per misurare ogni idea. */
export interface OpzioniBot {
  /** Peso della difesa (§11.1): quanto conta non lasciare tessere al giocatore successivo. 0 la spegne. */
  difesa?: number;
  /** Se il bot tiene conto delle proprie carte FINE PARTITA quando sceglie pianeti e armate. */
  obiettivi?: boolean;
  /** Errore casuale massimo nel valutare una Configurazione, in PV: più è alto, più il bot sbaglia. */
  rumore?: number;
}

const PREDEFINITE: Required<OpzioniBot> = { difesa: 2, obiettivi: true, rumore: 0.09 };

/** Livelli di gioco (SPEC §11.6). Il difficile è il bot completo, quello dell'analisi di bilanciamento. */
export type LivelloBot = 'facile' | 'normale' | 'difficile';
export const LIVELLI_BOT: Record<LivelloBot, OpzioniBot> = {
  facile: { difesa: 0, obiettivi: false, rumore: 6 },
  normale: { difesa: 0, rumore: 3 },
  difficile: {},
};

/** 1 PV nella scala della valutazione (una tessera da `pv` vale `pv * 10 + 6`). */
const PUNTO = 10;
/** Quanto pesa 1 PV atteso da una carta FINE PARTITA (un po' meno di 1 PV sicuro). */
const PESO_OBIETTIVI = 8;

// ---------- utilità di simulazione ----------

function conArmate(pip: PlanetInPlay, delta: Record<number, number>): PlanetInPlay {
  const armate = { ...pip.armate };
  for (const [g, d] of Object.entries(delta)) armate[Number(g)] = Math.max(0, (armate[Number(g)] ?? 0) + d);
  return { ...pip, armate };
}

function conquista(s: GameState, g: number, pip: PlanetInPlay, delta: Record<number, number>): boolean {
  const n = s.giocatori.length;
  return controllore(pip, n) !== g && controllore(conArmate(pip, delta), n) === g;
}

function simulaMossa(s: GameState, m: Move): GameState {
  return {
    ...s,
    tracciati: { ...s.tracciati, [m.tracciato]: m.a },
    mosseQuestoTurno: [...s.mosseQuestoTurno, m],
  };
}

/** Stima della forza di un giocatore: Σ (omini + PV dei pianeti controllati). */
function stima(s: GameState, g: number): number {
  const omini = s.inGioco.filter((p) => p.fondatore === g).length;
  return omini + pianetiControllati(s, g).reduce((a, p) => a + planetDef(p.planetId).pv, 0);
}

function mercatoGiocabile(s: GameState, T: Tracciati = s.tracciati): string[] {
  return s.mercato.filter((id): id is string => !!id && giocabile(planetDef(id), T));
}

// ---------- obiettivi: le carte FINE PARTITA in mano ----------

/**
 * Quanto vale adesso una carta FINE PARTITA: i suoi punti se la condizione è già vera, altrimenti metà del
 * premio in proporzione ai progressi verso la soglia (2 pianeti ECO su 2, 4 omini su 4…).
 */
function potenzialeFine(s: GameState, g: number, carta: string): number {
  const punti = punteggioFine(s, g, carta);
  const soglia = sogliaFine(s, g, carta);
  if (!soglia || punti > 0) return punti;
  return (soglia.premio * 0.5 * soglia.valore) / soglia.soglia;
}

function potenzialeMano(s: GameState, g: number): number {
  let v = 0;
  for (const c of s.giocatori[g].mano) if (cardDef(c).tipo === 'fine') v += potenzialeFine(s, g, c);
  return v;
}

// ---------- gestione della mano ----------

/** Pianeti colonizzati e armate schierate in media per turno di gioco (analisi/: 7-10 pianeti e 7 armate a partita). */
const COLONIE_PER_TURNO = 0.5;
const ARMATE_PER_TURNO = 0.4;
/** Futuri simulati per stimare una carta FINE PARTITA. */
const CAMPIONI = 32;

/** Turni che restano al giocatore `g` (quello in corso conta se non ha ancora mosso) e quanti con le armate. */
function turniRimasti(s: GameState, g: number): { turni: number; conArmate: number } {
  let turni = 0;
  let conArmate = 0;
  const questo =
    posizioneNelRound(s, g) > posizioneNelRound(s, s.turnoDi) || (g === s.turnoDi && s.fase === 'A');
  for (let r = questo ? s.round : s.round + 1; r <= s.roundTotali; r++) {
    turni++;
    if (r >= ROUND_ARMATE) conArmate++;
  }
  return { turni, conArmate };
}

/** Arrotondamento casuale: 1,3 diventa 1 sette volte su dieci e 2 tre volte su dieci. */
const arrotonda = (x: number, rng: RngHolder) => Math.floor(x) + (nextRandom(rng) < x - Math.floor(x) ? 1 : 0);

/**
 * Punti attesi a fine partita da una carta FINE PARTITA: la media su futuri simulati in cui il bot colonizza
 * pianeti presi a caso fra quelli non ancora in gioco e schiera armate sui suoi, al ritmo medio di una partita.
 * Il punteggio di ogni futuro lo calcola il motore, con la stessa funzione del punteggio finale.
 */
function valoreAttesoFine(ctx: Ctx, carta: string): number {
  const { s, g, rng } = ctx;
  const p = s.giocatori[g];
  const { turni, conArmate } = turniRimasti(s, g);
  const colonie = Math.min(p.riservaOmini, COLONIE_PER_TURNO * turni);
  const armate = Math.min(p.riservaArmate, ARMATE_PER_TURNO * conArmate);
  if (colonie === 0 && armate === 0) return punteggioFine(s, g, carta);
  const usati = new Set(s.inGioco.map((x) => x.planetId));
  const liberi = PLANETS.map((x) => x.id).filter((id) => !usati.has(id));
  let tot = 0;
  for (let k = 0; k < CAMPIONI; k++) {
    const inGioco = s.inGioco.map((x) => ({ ...x, armate: { ...x.armate } }));
    const pool = liberi.slice();
    for (let c = arrotonda(colonie, rng); c > 0 && pool.length; c--) {
      const [id] = pool.splice(Math.floor(nextRandom(rng) * pool.length), 1);
      inGioco.push({ planetId: id, fondatore: g, armate: {} });
    }
    for (let a = arrotonda(armate, rng); a > 0; a--) {
      const miei = inGioco.filter((x) => x.fondatore === g && armateDi(x, g) < MAX_ARMATE_PER_PIANETA);
      if (!miei.length) break;
      const x = miei[Math.floor(nextRandom(rng) * miei.length)];
      x.armate[g] = armateDi(x, g) + 1;
    }
    tot += punteggioFine({ ...s, inGioco }, g, carta);
  }
  return tot / CAMPIONI;
}

/**
 * Quanto vale tenere `carta` in mano, in PV a fine partita. Una SUBITO coperta vale 1 PV più la possibilità di
 * rivelarla al momento giusto, che si esaurisce verso la fine; Segreto di stato vale 2 PV se resta un turno per
 * rivelarlo; una FINE PARTITA vale i punti che ci si aspetta di farle fare.
 */
function valoreCarta(ctx: Ctx, carta: string): number {
  const { turni } = turniRimasti(ctx.s, ctx.g);
  if (cardDef(carta).tipo === 'fine') return valoreAttesoFine(ctx, carta);
  if (cardFx(carta) === 'segreto') return turni > 0 ? 2 : 1;
  return 1 + 0.3 * Math.min(1, turni / 2);
}

// ---------- contesto di una decisione ----------

/** Quello che serve sapere del giocatore che agirà subito dopo il bot. */
interface Prossimo {
  /** mosse che non potrà fare per il divieto d'inversione, nella forma `MIL:2>3` */
  vietate: Set<string>;
  /** tracciati che resteranno bloccati durante il suo turno */
  bloccati: Set<TrackId>;
  /** Lobby che resteranno in vigore nel suo turno: il solo senso in cui quel tracciato può muoversi */
  senso: Map<TrackId, 1 | -1>;
}

interface Ctx {
  s: GameState;
  g: number;
  rng: RngHolder;
  opz: Required<OpzioniBot>;
  /** valore di colonizzare ciascuna tessera del Mercato (per id), carte FINE comprese */
  colonizza: Map<string, number>;
  /** valore di schierare su ciascun pianeta in gioco, oppure null se non può riceverne a prescindere dai tracciati */
  schiera: (number | null)[];
  /** null se dopo il bot non gioca nessuno che possa colonizzare */
  prossimo: Prossimo | null;
}

const chiaveMossa = (t: TrackId, da: number, a: number) => `${t}:${da}>${a}`;

function prossimoGiocatore(s: GameState, g: number): Prossimo | null {
  if (g !== s.turnoDi) return null;
  const o = giocatoreDopo(s);
  // null: ultimo turno della partita; o === g: con la rotazione a 2 giocatori il bot gioca di nuovo
  if (o === null || o === g || s.giocatori[o].riservaOmini <= 0) return null;
  return {
    vietate: new Set(s.giocatori[o].mosseTurnoPrecedente.map((m) => chiaveMossa(m.tracciato, m.a, m.da))),
    bloccati: new Set(s.bloccoTracciati.filter((b) => b.proprietario !== o).map((b) => b.tracciato)),
    senso: new Map(s.lobby.filter((l) => l.proprietario !== o).map((l) => [l.tracciato, l.direzione])),
  };
}

function valoreSchiera(s: GameState, g: number, idx: number): number {
  const pip = s.inGioco[idx];
  const pv = planetDef(pip.planetId).pv;
  if (conquista(s, g, pip, { [g]: 1 })) return pv * 9;
  if (controllore(pip, s.giocatori.length) === g) return pv * 2.2;
  return pv * 0.8;
}

function contesto(s: GameState, g: number, rng: RngHolder, opz: Required<OpzioniBot>): Ctx {
  const fine = opz.obiettivi && s.giocatori[g].mano.some((c) => cardDef(c).tipo === 'fine');
  const prima = fine ? potenzialeMano(s, g) : 0;
  const obiettivi = (inGioco: PlanetInPlay[]) =>
    fine ? PESO_OBIETTIVI * (potenzialeMano({ ...s, inGioco }, g) - prima) : 0;

  const colonizza = new Map<string, number>();
  for (const id of s.mercato) {
    if (!id) continue;
    const nuovo: PlanetInPlay = { planetId: id, fondatore: g, armate: {} };
    colonizza.set(id, planetDef(id).pv * 10 + 6 + obiettivi([...s.inGioco, nuovo]));
  }
  const schiera = s.inGioco.map((pip, i) => {
    if (!canAddArmy(s, i, g, false)) return null;
    const dopo = s.inGioco.slice();
    dopo[i] = conArmate(pip, { [g]: 1 });
    return valoreSchiera(s, g, i) + obiettivi(dopo);
  });
  return { s, g, rng, opz, colonizza, schiera, prossimo: opz.difesa > 0 ? prossimoGiocatore(s, g) : null };
}

/** PV controllati + carte FINE PARTITA (se il bot ne tiene conto) con i pianeti in gioco dati. */
function patrimonio(ctx: Ctx, inGioco: PlanetInPlay[]): number {
  const s = { ...ctx.s, inGioco };
  const pv = pianetiControllati(s, ctx.g).reduce((a, p) => a + planetDef(p.planetId).pv, 0);
  return pv + (ctx.opz.obiettivi ? potenzialeMano(s, ctx.g) : 0);
}

// ---------- valutazione (§11.1) ----------

interface Azione {
  chiave: string;
  valore: number;
  omino: boolean;
}

/** Le azioni di plancia che la Configurazione T renderebbe possibili. */
function azioniCon(ctx: Ctx, T: Tracciati): { azioni: Azione[]; flessibilita: number; regalo: number } {
  const { s, g } = ctx;
  const azioni: Azione[] = [];
  let flessibilita = 0;
  let regalo = 0;
  const haOmini = s.giocatori[g].riservaOmini > 0;
  for (const id of s.mercato) {
    if (!id) continue;
    const p = planetDef(id);
    if (!giocabile(p, T)) continue;
    regalo += p.pv * 0.35;
    if (haOmini && !riservataAdAltri(s, g, id)) {
      azioni.push({ chiave: id, valore: ctx.colonizza.get(id)!, omino: true });
      flessibilita += 1.2;
    }
  }
  if (s.round >= ROUND_ARMATE && !s.bloccoNavale) {
    ctx.schiera.forEach((v, i) => {
      if (v === null || !giocabile(planetDef(s.inGioco[i].planetId), T)) return;
      azioni.push({ chiave: `#${i}`, valore: v, omino: false });
      flessibilita += 0.5;
    });
  }
  return { azioni, flessibilita, regalo };
}

/** Le `k` azioni di valore più alto, con gli omini e le armate che il bot ha davvero in riserva. */
function migliori(ctx: Ctx, azioni: Azione[], k: number, escluse: string[] = []) {
  const p = ctx.s.giocatori[ctx.g];
  const ordinate = azioni.slice().sort((a, b) => b.valore - a.valore);
  let somma = 0;
  let omini = 0;
  let armate = 0;
  const prese: string[] = [];
  for (const a of ordinate) {
    if (prese.length >= k) break;
    if (escluse.includes(a.chiave)) continue;
    if (a.omino ? omini >= p.riservaOmini : armate >= p.riservaArmate) continue;
    if (a.omino) omini++;
    else armate++;
    somma += a.valore;
    prese.push(a.chiave);
  }
  return { somma, prese };
}

/** Vero se il giocatore successivo può rendere giocabile la tessera `id` con le sue 2 mosse. */
function raggiungibile(pr: Prossimo, id: string, T: Tracciati): boolean {
  let passi = 0;
  for (const r of planetDef(id).requisiti) {
    const v = T[r.tracciato];
    const meta = r.op === '=' ? r.valore : r.op === '>=' ? Math.max(v, r.valore) : Math.min(v, r.valore);
    if (meta === v) continue;
    if (pr.bloccati.has(r.tracciato)) return false;
    const dir = meta > v ? 1 : -1;
    if ((pr.senso.get(r.tracciato) ?? dir) !== dir) return false;
    for (let x = v; x !== meta; x += dir) {
      if (++passi > 2 || pr.vietate.has(chiaveMossa(r.tracciato, x, x + dir))) return false;
    }
  }
  return true;
}

/** PV della tessera migliore che il giocatore successivo potrà colonizzare, esclusa quella che prende il bot. */
function minaccia(ctx: Ctx, T: Tracciati, prese: string[]): number {
  if (!ctx.prossimo) return 0;
  let max = 0;
  for (const id of ctx.s.mercato) {
    if (!id || prese.includes(id)) continue;
    const pv = planetDef(id).pv;
    if (pv > max && raggiungibile(ctx.prossimo, id, T)) max = pv;
  }
  return ctx.opz.difesa * max;
}

/**
 * Valore della Configurazione T se il bot potrà fare `k` azioni di plancia. La difesa conta solo se il bot
 * agisce: quando non può prendere nulla non spreca il turno a fare ostruzione (fra bot che si bloccano a
 * vicenda le partite si fermerebbero).
 */
function valuta(ctx: Ctx, T: Tracciati, k: number): { valore: number; prese: string[] } {
  const { azioni, flessibilita, regalo } = azioniCon(ctx, T);
  const { somma, prese } = migliori(ctx, azioni, k);
  const difesa = prese.length ? minaccia(ctx, T, prese) : 0;
  const scelta = k > 0 ? flessibilita : 0; // senza azioni di plancia avere opzioni non serve
  const valore = somma + scelta - 0.5 * regalo - difesa + nextRandom(ctx.rng) * ctx.opz.rumore * PUNTO;
  return { valore, prese };
}

// ---------- Fase A (§11.2) ----------

/** Valore dello stato `st` a mosse finite, contando Doppio mandato e Riforma se sono attivi. */
function valoreFinale(ctx: Ctx, st: GameState): number {
  const r = valuta(ctx, st.tracciati, Math.max(0, st.azioniPlanciaMax - st.azioniPlanciaUsate));
  if (!st.riformaInSospeso) return r.valore;
  // Riforma: dopo la Fase B un'altra mossa; se apre un match, un'azione in più
  let extra = 0;
  for (const m of mosseLegali(st).mosse) {
    const T = { ...st.tracciati, [m.tracciato]: m.a };
    extra = Math.max(extra, migliori(ctx, azioniCon(ctx, T).azioni, 1, r.prese).somma);
  }
  return r.valore + extra;
}

/** Tutti gli stati raggiungibili con le mosse che restano (al massimo 3). */
function foglie(st: GameState, d: number): GameState[] {
  const mosse = d > 0 ? mosseLegali(st).mosse : [];
  if (!mosse.length) return [st];
  return mosse.flatMap((m) => foglie(simulaMossa(st, m), d - 1));
}

/** La sequenza di mosse migliore del turno: il suo valore e la prima mossa da fare. */
function migliorSequenza(ctx: Ctx, st: GameState): { valore: number; prima: Move | null } {
  const d = Math.min(st.mosseRimaste, 3);
  const mosse = d > 0 ? mosseLegali(st).mosse : [];
  if (!mosse.length) return { valore: valoreFinale(ctx, st), prima: null };
  let valore = -Infinity;
  let prima: Move | null = null;
  for (const m of mosse) {
    for (const f of foglie(simulaMossa(st, m), d - 1)) {
      const v = valoreFinale(ctx, f);
      if (v > valore) {
        valore = v;
        prima = m;
      }
    }
  }
  return { valore, prima };
}

/** Valore del turno a partire da uno stato modificato da una carta o da una scelta. */
function valoreDopo(ctx: Ctx, st: GameState): number {
  return migliorSequenza(contesto(st, ctx.g, ctx.rng, ctx.opz), st).valore;
}

function sceltaMovimento(ctx: Ctx): Command {
  const m = migliorSequenza(ctx, ctx.s).prima ?? mosseLegali(ctx.s).mosse[0];
  return { tipo: 'muovi', tracciato: m.tracciato, direzione: (m.a - m.da) as 1 | -1 };
}

/** Nessuna Configurazione raggiungibile in questo turno apre un'azione di plancia. */
function nessunaAzione(ctx: Ctx): boolean {
  return foglie(ctx.s, Math.min(ctx.s.mosseRimaste, 3)).every((f) => azioniCon(ctx, f.tracciati).azioni.length === 0);
}

// ---------- Fase B (§11.3) ----------

function sceltaFaseB(ctx: Ctx): Command {
  const { s, g } = ctx;
  const T = s.tracciati;
  // con Sussidi attivi, restare senza azioni vale 2 carte
  let best = s.sussidiAttivi && s.azioniPlanciaUsate === 0 ? 2 * PUNTO - minaccia(ctx, T, []) : -Infinity;
  let cmd: Command = { tipo: 'passaFaseB' };
  for (const slot of slotColonizzabili(s, g)) {
    const id = s.mercato[slot]!;
    const v = ctx.colonizza.get(id)! - minaccia(ctx, T, [id]);
    if (v > best) {
      best = v;
      cmd = { tipo: 'coloniza', slotMercato: slot };
    }
  }
  for (const i of pianetiSchierabili(s, g)) {
    const v = (ctx.schiera[i] ?? 0) - minaccia(ctx, T, []);
    if (v > best) {
      best = v;
      cmd = { tipo: 'schiera', pianetaIndex: i };
    }
  }
  return cmd;
}

// ---------- effetti sulle armate ----------

/** Spostamenti possibili di un'armata (Trasferimento di truppe) e quanto rendono, in PV × 10. */
function trasferimenti(ctx: Ctx): { da: number; a: number; guadagno: number }[] {
  const { s, g } = ctx;
  const prima = patrimonio(ctx, s.inGioco);
  const out: { da: number; a: number; guadagno: number }[] = [];
  s.inGioco.forEach((pip, da) => {
    if (armateDi(pip, g) < 1) return;
    const senza = s.inGioco.slice();
    senza[da] = conArmate(pip, { [g]: -1 });
    const giocatori = s.giocatori.map((p) => (p.id === g ? { ...p, riservaArmate: p.riservaArmate + 1 } : p));
    const tmp = { ...s, inGioco: senza, giocatori };
    senza.forEach((_, a) => {
      if (a === da || !canAddArmy(tmp, a, g, false)) return;
      const dopo = senza.slice();
      dopo[a] = conArmate(senza[a], { [g]: 1 });
      out.push({ da, a, guadagno: PUNTO * (patrimonio(ctx, dopo) - prima) });
    });
  });
  return out;
}

/** Quanto rende piazzare 1 armata del bot sul pianeta `idx`, in PV × 10. */
function rendePiazzare(ctx: Ctx, idx: number): number {
  const dopo = ctx.s.inGioco.slice();
  dopo[idx] = conArmate(dopo[idx], { [ctx.g]: 1 });
  return PUNTO * (patrimonio(ctx, dopo) - patrimonio(ctx, ctx.s.inGioco));
}

// ---------- rivelazione (§11.4) ----------

function vertice(T: Tracciati): Tracciati {
  const out = { ...T };
  for (const t of TRACK_IDS) {
    if (out[t] === 1) out[t] = 2;
    else if (out[t] === 5) out[t] = 4;
  }
  return out;
}

/** Gli stati che una carta sui tracciati o sulle azioni può produrre, con le opzioni che offre il motore. */
function alternative(s: GameState, g: number, fx: string): GameState[] {
  const liberi = TRACK_IDS.filter((t) => !tracciatoBloccato(s, t));
  switch (fx) {
    case 'congiuntura':
      return [{ ...s, mosseRimaste: s.mosseRimaste + 1 }];
    case 'doppio':
      return [{ ...s, azioniPlanciaMax: Math.max(s.azioniPlanciaMax, 2) }];
    case 'riforma':
      return [{ ...s, riformaInSospeso: true }];
    case 'vertice':
      return [{ ...s, tracciati: vertice(s.tracciati) }];
    case 'rivoluzione':
      return mosseBase(s).map((m) => simulaMossa(s, m));
    case 'ambasciata':
      return mosseLegali(s).mosse.map((m) => simulaMossa(s, m));
    case 'propaganda':
      return mosseLegali(s).mosse.flatMap((m) => {
        const fin = 2 * m.a - m.da;
        if (fin < 1 || fin > 5) return [];
        return [simulaMossa(simulaMossa(s, m), { tracciato: m.tracciato, da: m.a, a: fin as Level })];
      });
    case 'elezioni':
      return liberi.filter((t) => s.tracciati[t] !== 3).map((t) => ({ ...s, tracciati: { ...s.tracciati, [t]: 3 } }));
    case 'colpo': {
      const out: GameState[] = [];
      for (const i of liberi)
        for (const j of liberi)
          if (i < j && s.tracciati[i] !== s.tracciati[j])
            out.push({ ...s, tracciati: { ...s.tracciati, [i]: s.tracciati[j], [j]: s.tracciati[i] } });
      return out;
    }
    case 'crisi':
      return liberi.map((t) => ({ ...s, bloccoTracciati: [...s.bloccoTracciati, { tracciato: t, proprietario: g }] }));
    // espansione
    case 'radicale':
      return liberi.flatMap((t) =>
        ([1, 5] as const)
          .filter((fin) => s.tracciati[t] !== fin && Math.abs(s.tracciati[t] - fin) <= 2)
          .map((fin) => ({ ...s, tracciati: { ...s.tracciati, [t]: fin } })),
      );
    case 'rimpasto':
      return liberi.flatMap((su) =>
        liberi
          .filter((giu) => giu !== su && s.tracciati[su] < 5 && s.tracciati[giu] > 1)
          .map((giu) => ({
            ...s,
            tracciati: { ...s.tracciati, [su]: (s.tracciati[su] + 1) as Level, [giu]: (s.tracciati[giu] - 1) as Level },
          })),
      );
    case 'polarizzazione': {
      const adatti = liberi.filter((t) => s.tracciati[t] === 2 || s.tracciati[t] === 4);
      const estremo = (t: TrackId) => (s.tracciati[t] === 2 ? 1 : 5) as Level;
      return [
        ...adatti.map((t) => ({ ...s, tracciati: { ...s.tracciati, [t]: estremo(t) } })),
        ...adatti.flatMap((a, i) =>
          adatti.slice(i + 1).map((b) => ({ ...s, tracciati: { ...s.tracciati, [a]: estremo(a), [b]: estremo(b) } })),
        ),
      ];
    }
    case 'ribaltone':
      return liberi
        .filter((t) => s.tracciati[t] !== 3)
        .map((t) => ({ ...s, tracciati: { ...s.tracciati, [t]: (6 - s.tracciati[t]) as Level } }));
    case 'lobby':
      return liberi
        .filter((t) => !s.lobby.some((l) => l.tracciato === t))
        .flatMap((t) => ([1, -1] as const).map((direzione) => ({ ...s, lobby: [...s.lobby, { tracciato: t, direzione, proprietario: g }] })));
    case 'accademia': {
      const n = Math.min(2, controllatiCon(s, g, 'SCI').length);
      return n ? [{ ...s, mosseRimaste: s.mosseRimaste + n }] : [];
    }
    case 'veto': {
      const n = Math.min(2, controllatiCon(s, g, 'DIP').length);
      const blocco = (ts: TrackId[]) => ({
        ...s,
        bloccoTracciati: [...s.bloccoTracciati, ...ts.map((t) => ({ tracciato: t, proprietario: g }))],
      });
      if (n === 1) return liberi.map((t) => blocco([t]));
      if (n === 2) return liberi.flatMap((a, i) => liberi.slice(i + 1).map((b) => blocco([a, b])));
      return [];
    }
    case 'amnistia': {
      const inCorso =
        s.bloccoTracciati.length || s.bloccoNavale || s.lobby.length || s.assedio.length || s.esclusiva.length;
      if (!inCorso && !s.sfiduciaAttiva && !s.ostruzionismoAttivo) return [];
      return [
        {
          ...s,
          bloccoTracciati: [],
          bloccoNavale: null,
          lobby: [],
          assedio: [],
          censura: null,
          esclusiva: [],
          azioniPlanciaMax: s.sfiduciaAttiva ? Math.max(s.azioniPlanciaMax, 1) : s.azioniPlanciaMax,
          mosseRimaste: s.mosseRimaste + (s.ostruzionismoAttivo ? 1 : 0),
          sfiduciaAttiva: false,
          ostruzionismoAttivo: false,
        },
      ];
    }
    default:
      return [];
  }
}

/** Valore di `n` carte pescate, in PV × 10: oltre il limite di mano una carta conta poco (si scarta la peggiore). */
function valorePesca(s: GameState, g: number, n: number): number {
  const spazio = Math.max(0, LIMITE_MANO - (s.giocatori[g].mano.length - 1));
  const utili = Math.min(n, spazio);
  return utili * PUNTO + (n - utili) * 3;
}

/** Quanto rendono, in PV × 10, le armate aggiunte con `piazza` (indici dei pianeti, con ripetizioni). */
function rendeArmate(ctx: Ctx, piazza: number[]): number {
  const dopo = ctx.s.inGioco.slice();
  for (const i of piazza) dopo[i] = conArmate(dopo[i], { [ctx.g]: 1 });
  return PUNTO * (patrimonio(ctx, dopo) - patrimonio(ctx, ctx.s.inGioco));
}

/** Prelazione: il guadagno migliore fra le tessere che combaciano, colonizzate subito senza spendere l'azione. */
function guadagnoPrelazione(ctx: Ctx, base: () => number, costo: number): number {
  const { s, g } = ctx;
  let meglio = 0;
  for (const slot of slotColonizzabili(s, g)) {
    const id = s.mercato[slot]!;
    const mercato = s.mercato.slice();
    mercato[slot] = null;
    const st: GameState = {
      ...s,
      mercato,
      inGioco: [...s.inGioco, { planetId: id, fondatore: g, armate: {} }],
      giocatori: s.giocatori.map((p) => (p.id === g ? { ...p, riservaOmini: p.riservaOmini - 1 } : p)),
    };
    meglio = Math.max(meglio, ctx.colonizza.get(id)! + valoreDopo(ctx, st) - base() - costo);
  }
  return meglio;
}

/** Carte valutate con la tabella fissa della §11.4: vero se la situazione le rende utili. */
function superaTest(s: GameState, g: number, fx: string, rng: RngHolder): boolean {
  const giocabili = mercatoGiocabile(s).length;
  const avv = s.giocatori.map((p) => p.id).filter((o) => o !== g);
  switch (fx) {
    case 'esproprio':
      return s.inGioco.some(
        (pip, i) =>
          presente(pip, g) &&
          canAddArmy(s, i, g, false) &&
          avv.some((o) => armateDi(pip, o) >= 1 && conquista(s, g, pip, { [g]: 1, [o]: -1 })),
      );
    case 'rivolta':
      return s.inGioco.some((pip) => {
        if (armateTotali(pip) === 0) return false;
        const azzerato = { ...pip, armate: {} };
        return controllore(pip, s.giocatori.length) !== g && controllore(azzerato, s.giocatori.length) === g;
      });
    case 'ritirata':
      return s.inGioco.some(
        (pip) =>
          presente(pip, g) &&
          controllore(pip, s.giocatori.length) !== g &&
          avv.some((o) => armateDi(pip, o) >= 1),
      );
    case 'penale':
      return s.inGioco.some(
        (pip, i) => planetDef(pip.planetId).pv >= 3 && forza(pip, g) === 0 && canAddArmy(s, i, g, false),
      );
    case 'rotte':
    case 'censimento':
      return giocabili === 0 && s.round >= 2;
    case 'corsa':
      return giocabili >= 1;
    case 'navale':
      return s.round >= 3 && pianetiControllati(s, g).length >= 1 && nextRandom(rng) < 0.6;
    case 'esplorativa':
      return nextRandom(rng) < 0.45;
    case 'sabotaggio':
      return nextRandom(rng) < 0.4;
    case 'embargo':
      return nextRandom(rng) < 0.35;
    case 'alleanza':
      return nextRandom(rng) < 0.3;
    case 'trattato':
      return nextRandom(rng) < 0.2;
    // espansione
    case 'profonda':
      return giocabili === 0 && s.round >= 2;
    case 'assedio':
      return (
        s.round >= ROUND_ARMATE - 1 &&
        pianetiControllati(s, g).some((pip) => avv.some((o) => presente(pip, o))) &&
        nextRandom(rng) < 0.5
      );
    case 'censura':
      return nextRandom(rng) < 0.3;
    case 'esclusiva':
      return (
        s.giocatori[g].riservaOmini > 0 &&
        s.mercato.some((id) => id && !giocabile(planetDef(id), s.tracciati) && distanza(planetDef(id), s.tracciati) <= 2) &&
        nextRandom(rng) < 0.5
      );
    default:
      return false;
  }
}

const A_CASO = new Set(['navale', 'esplorativa', 'sabotaggio', 'embargo', 'alleanza', 'trattato', 'assedio', 'censura', 'esclusiva']);

/** Guadagno atteso (PV × 10, già tolto il costo della carta) di rivelare `carta` adesso. ≤ 0: tenerla. */
function guadagno(ctx: Ctx, carta: string, base: () => number): number {
  const { s, g } = ctx;
  const fx = cardFx(carta);
  // una SUBITO coperta vale 1 PV a fine partita; con la mano piena una carta andrebbe scartata comunque
  const costo = s.giocatori[g].mano.length >= LIMITE_MANO ? 3 : PUNTO;
  const alt = alternative(s, g, fx);
  if (alt.length) {
    const meglio = Math.max(...alt.map((st) => valoreDopo(ctx, st))) - base() - costo;
    return fx === 'ambasciata' ? meglio + costo - 2 : meglio; // Ambasciata fa pescare: la carta si ripaga
  }
  switch (fx) {
    case 'segreto':
      return PUNTO; // da 1 PV coperta a 2 PV scoperta
    case 'sussidi':
      return nessunaAzione(ctx) ? 6 : 0; // 2 carte al posto di 1, se il turno non offre azioni
    case 'spionaggio':
      return s.giocatori[g].mano.length >= LIMITE_MANO ? 2 : 0; // con la mano piena è un filtro gratuito
    case 'truppe':
      return Math.max(0, ...trasferimenti(ctx).map((t) => t.guadagno)) - costo;
    case 'mobilitazione':
      return Math.max(0, ...s.inGioco.map((_, i) => (canAddArmy(s, i, g, false) ? rendePiazzare(ctx, i) : 0))) - costo;
    // espansione
    case 'prelazione':
      return guadagnoPrelazione(ctx, base, costo);
    case 'investimenti': {
      const colonizza = foglie(s, Math.min(s.mosseRimaste, 3)).some((f) => slotColonizzabili(f, g).length > 0);
      return colonizza && s.azioniPlanciaUsate < s.azioniPlanciaMax ? valorePesca(s, g, 2) - costo : 0;
    }
    case 'borsa':
      return valorePesca(s, g, Math.min(2, controllatiCon(s, g, 'ECO').length)) - costo;
    case 'leva': {
      const idx = s.inGioco
        .map((_, i) => i)
        .filter((i) => s.inGioco[i].fondatore === g && armateDi(s.inGioco[i], g) === 0 && canAddArmy(s, i, g, false))
        .slice(0, Math.min(3, s.giocatori[g].riservaArmate));
      return idx.length ? rendeArmate(ctx, idx) + 3 * idx.length - costo : 0;
    }
    case 'caserme': {
      const n = Math.min(2, controllatiCon(s, g, 'MIL').length, s.giocatori[g].riservaArmate);
      const qui = s.inGioco.map((_, i) => i).filter((i) => presente(s.inGioco[i], g) && canAddArmy(s, i, g, false));
      if (!n || !qui.length) return 0;
      const migliore = qui[argmax(qui, (i) => rendePiazzare(ctx, i))];
      return rendeArmate(ctx, n === 2 && canAddArmy(s, migliore, g, false) ? [migliore, migliore] : [migliore]) + 2 * n - costo;
    }
    case 'sbarco': {
      const qui = s.inGioco.map((_, i) => i).filter((i) => forza(s.inGioco[i], g) === 0 && canAddArmy(s, i, g, false));
      const due = s.giocatori[g].riservaArmate >= 2;
      return Math.max(0, ...qui.map((i) => rendeArmate(ctx, due ? [i, i] : [i]))) - costo;
    }
    case 'resistenza': {
      let meglio = 0;
      s.inGioco.forEach((pip, i) => {
        if (pip.fondatore !== g) return;
        const delta: Record<number, number> = {};
        for (const p of s.giocatori) if (p.id !== g && armateDi(pip, p.id) > 0) delta[p.id] = -1;
        if (!Object.keys(delta).length) return;
        const dopo = s.inGioco.slice();
        dopo[i] = conArmate(pip, delta);
        meglio = Math.max(meglio, PUNTO * (patrimonio(ctx, dopo) - patrimonio(ctx, s.inGioco)) + 3 * Object.keys(delta).length);
      });
      return meglio - costo;
    }
    case 'tributo': {
      const mie = pianetiControllati(s, g).length;
      const da = s.giocatori.filter((p) => p.id !== g && p.mano.length > 0 && pianetiControllati(s, p.id).length > mie).length;
      return da ? valorePesca(s, g, da) + 3 * da - costo : 0;
    }
    case 'furto':
      return s.giocatori.some((p) => p.id !== g && p.mano.length > 0) ? valorePesca(s, g, 1) + 3 - costo : 0;
    case 'carestia': {
      const colpiti = s.giocatori.filter((p) => p.id !== g && p.mano.length >= 2).length;
      return colpiti ? Math.round((12 * colpiti) / (s.giocatori.length - 1)) - costo : 0;
    }
    case 'mercatonero':
      return 4; // pesca 2 e scarta 1: la mano resta uguale, ma con una carta scelta
    case 'archivi': {
      const scarti = s.scartiCarte;
      if (!scarti.length) return 0;
      return Math.max(...scarti.map((c) => valoreCarta(ctx, c))) * PUNTO - costo - 1;
    }
    case 'terraformazione': {
      const ctrl = pianetiControllati(s, g);
      if (!ctrl.length) return 0;
      const sicuro = ctrl.some((pip) => s.giocatori.every((p) => p.id === g || !presente(pip, p.id)));
      return (sicuro ? 18 : 10) - costo;
    }
    case 'mecenatismo': {
      const n = Math.min(3, controllatiCon(s, g, 'CUL').length);
      return n ? n * PUNTO + 2 - costo : 0;
    }
    case 'sfiducia':
      return Math.round(16 / (s.giocatori.length - 1)) - costo;
    case 'ostruzionismo': {
      const o = giocatoreDopo(s);
      return o === null || o === g ? 0 : Math.round(12 / (s.giocatori.length - 1)) - costo;
    }
    default:
      if (!superaTest(s, g, fx, ctx.rng)) return 0;
      return A_CASO.has(fx) ? 3 : fx === 'rotte' || fx === 'censimento' || fx === 'profonda' ? 8 : 12;
  }
}

function cartaDaRivelare(ctx: Ctx): string | null {
  let base: number | undefined;
  const turno = () => (base ??= migliorSequenza(ctx, ctx.s).valore);
  let scelta: string | null = null;
  let meglio = 0;
  for (const c of carteRivelabili(ctx.s)) {
    const v = guadagno(ctx, c, turno);
    if (v > meglio) {
      meglio = v;
      scelta = c;
    }
  }
  return scelta;
}

// ---------- scelte dentro gli effetti (§11.5) ----------

function argmax<T>(items: T[], score: (x: T, i: number) => number): number {
  let best = -Infinity;
  let bi = 0;
  items.forEach((x, i) => {
    const v = score(x, i);
    if (v > best) {
      best = v;
      bi = i;
    }
  });
  return bi;
}

function sceltaBot(ctx: Ctx, c: Choice): number {
  const { s } = ctx;
  const g = c.giocatore;
  const n = s.giocatori.length;
  const dati = c.opzioni.map((o) => o.dati as any);

  switch (c.tipo) {
    case 'info':
      return 0;

    case 'mossa':
      return argmax(dati, (d: { mosse: Move[] }) => valoreDopo(ctx, d.mosse.reduce(simulaMossa, s)));

    case 'configurazione':
      return argmax(dati, (d: { tracciati: Tracciati }) => valoreDopo(ctx, { ...s, tracciati: d.tracciati }));

    case 'tracciato':
      if (c.azione === 'lobby')
        return argmax(dati, (d: { tracciato: TrackId; direzione: 1 | -1 }) =>
          valoreDopo(ctx, { ...s, lobby: [...s.lobby, { tracciato: d.tracciato, direzione: d.direzione, proprietario: g }] }),
        );
      if (c.azione === 'elezioni')
        return argmax(dati, (d: { tracciato: TrackId }) =>
          valoreDopo(ctx, { ...s, tracciati: { ...s.tracciati, [d.tracciato]: 3 } }),
        );
      // Crisi: il blocco che rende di più fra il proprio turno e la difesa
      return argmax(dati, (d: { tracciato: TrackId }) =>
        valoreDopo(ctx, { ...s, bloccoTracciati: [...s.bloccoTracciati, { tracciato: d.tracciato, proprietario: g }] }),
      );

    case 'scambioTracciati':
      return argmax(dati, (d: { i: TrackId; j: TrackId }) =>
        valoreDopo(ctx, { ...s, tracciati: { ...s.tracciati, [d.i]: s.tracciati[d.j], [d.j]: s.tracciati[d.i] } }),
      );

    case 'pianeta': {
      const pv = (idx: number) => planetDef(s.inGioco[idx].planetId).pv;
      if (c.azione === 'truppeDa' || c.azione === 'truppeA') {
        const da = c.azione === 'truppeA' ? (c.ctx as { da: number }).da : null;
        const tr = trasferimenti(ctx);
        return argmax(dati, (d: { idx: number }) => {
          const qui = tr.filter((t) => (da === null ? t.da === d.idx : t.da === da && t.a === d.idx));
          // a parità: parte dal pianeta che vale meno, arriva su quello che vale di più
          return Math.max(-1e6, ...qui.map((t) => t.guadagno)) + (da === null ? -pv(d.idx) : pv(d.idx)) * 0.01;
        });
      }
      if (c.azione === 'rivolta') {
        return argmax(dati, (d: { idx: number }) => {
          const pip = s.inGioco[d.idx];
          const azzerato = { ...pip, armate: {} };
          if (controllore(pip, n) !== g && controllore(azzerato, n) === g) return 1000 + pv(d.idx);
          return armateTotali(pip) - 2 * armateDi(pip, g);
        });
      }
      if (c.azione === 'resistenza')
        return argmax(dati, (d: { idx: number }) => {
          const pip = s.inGioco[d.idx];
          const delta: Record<number, number> = {};
          for (const p of s.giocatori) if (p.id !== g && armateDi(pip, p.id) > 0) delta[p.id] = -1;
          return (conquista(s, g, pip, delta) ? 100 : 0) + pv(d.idx) + Object.keys(delta).length;
        });
      if (c.azione === 'assedio')
        // si protegge un proprio pianeta conteso; altrimenti si ferma l'avversario sul pianeta che vale di più
        return argmax(dati, (d: { idx: number }) => {
          const pip = s.inGioco[d.idx];
          const contesi = s.giocatori.filter((p) => p.id !== g && presente(pip, p.id)).length;
          return controllore(pip, n) === g ? 100 + 10 * contesi + pv(d.idx) : pv(d.idx);
        });
      if (c.azione === 'terraformazione')
        // il pianeta con il controllo più sicuro: il margine di forza sugli avversari, poi il valore
        return argmax(dati, (d: { idx: number }) => {
          const pip = s.inGioco[d.idx];
          const altri = Math.max(0, ...s.giocatori.filter((p) => p.id !== g).map((p) => forza(pip, p.id)));
          return forza(pip, g) - altri + pv(d.idx) * 0.01;
        });
      // piazzamento di un'armata: dove rende di più (controllo e carte FINE), poi il PV più alto
      return argmax(dati, (d: { idx: number }) => rendePiazzare(ctx, d.idx) + pv(d.idx));
    }

    case 'pianetaAvversario':
      return argmax(dati, (d: { idx: number; g: number }) => {
        const pip = s.inGioco[d.idx];
        const pv = planetDef(pip.planetId).pv;
        const delta = c.azione === 'esproprio' ? { [g]: 1, [d.g]: -1 } : { [d.g]: -1 };
        return (conquista(s, g, pip, delta) ? 100 : 0) + pv;
      });

    case 'avversario': {
      const amichevole = c.azione === 'alleanza' || c.azione === 'trattato';
      return argmax(dati, (d: { g: number }, i) => (amichevole ? -stima(s, d.g) : stima(s, d.g)) - i * 1e-6);
    }

    case 'slotMercato':
      if (c.azione === 'prelazione')
        return argmax(dati, (d: { slot: number }) => ctx.colonizza.get(s.mercato[d.slot]!) ?? 0);
      if (c.azione === 'esclusiva')
        // la tessera che vale di più fra quelle a portata del prossimo turno
        return argmax(dati, (d: { slot: number }) => {
          const p = planetDef(s.mercato[d.slot]!);
          return p.pv * PUNTO - 8 * distanza(p, s.tracciati);
        });
      return argmax(dati, (d: { slot: number }) => {
        const p = planetDef(s.mercato[d.slot]!);
        return giocabile(p, s.tracciati) ? -p.pv : 100 + p.pv;
      });

    case 'scarto':
      // limite di mano: si scarta la carta che vale meno da qui a fine partita
      return argmax(dati, (d: { carta: string }, i) => -valoreCarta(ctx, d.carta) - i * 1e-6);

    case 'carta':
      // Missione esplorativa: si tiene la carta che vale di più
      return argmax(dati, (d: { carta: string }, i) => valoreCarta(ctx, d.carta) - i * 1e-6);
  }
  return 0;
}

// ---------- ingresso ----------

/** Il comando che il bot sceglie nello stato dato (deterministico a parità di stato e di opzioni). */
export function botCommand(s: GameState, opzioni: OpzioniBot = {}): Command {
  const g = attore(s);
  if (g === null) throw new Error('La partita è finita: il bot non ha nulla da fare.');
  const rng = createRng(mixSeed(s.seed, s.rng, s.comandi, g));
  const opz: Required<OpzioniBot> = {
    difesa: opzioni.difesa ?? PREDEFINITE.difesa,
    obiettivi: opzioni.obiettivi ?? PREDEFINITE.obiettivi,
    rumore: opzioni.rumore ?? PREDEFINITE.rumore,
  };
  const ctx = contesto(s, g, rng, opz);
  if (s.sceltaInSospeso) return { tipo: 'scegli', valore: sceltaBot(ctx, s.sceltaInSospeso) };
  if (s.fase === 'A') {
    if (puoRivelare(s)) {
      const c = cartaDaRivelare(ctx);
      if (c) return { tipo: 'rivela', cartaId: c };
    }
    return sceltaMovimento(ctx);
  }
  if (s.fase === 'B') return sceltaFaseB(ctx);
  throw new Error(`Il bot non sa agire nella fase ${s.fase}`);
}
