// Analisi di bilanciamento. Non fa parte del gioco: fa giocare migliaia di partite fra bot, misura
// punteggi, ordine di turno, ritmo, pianeti e carte, prova alcune varianti di regola e scrive le tabelle
// in analisi/risultati.md.
//
//   npm run bilanciamento                    2000 partite per ciascuna configurazione principale
//   npm run bilanciamento -- --partite 300   prova veloce
//
// Le partite usano seed fissi: con lo stesso numero di partite il risultato è identico.
// Le varianti di regola si applicano qui, ritoccando lo stato fra un comando e l'altro: il motore non cambia.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { botCommand, valutaConfigurazione } from '../src/ai/bot';
import {
  applyCommand,
  attore,
  calcolaPunteggi,
  CARDS,
  cardDef,
  carteRivelabili,
  controllore,
  createGame,
  giocabile,
  mosseLegali,
  pianetiSchierabili,
  PLANETS,
  planetDef,
  punteggioFine,
  slotColonizzabili,
  TRACK_IDS,
  type Command,
  type GameState,
  type Level,
  type Move,
  type Tracciati,
} from '../src/engine';
import { createRng, mixSeed, nextRandom } from '../src/engine/rng';

// ---------- parametri ----------

const args = process.argv.slice(2);
const iN = args.indexOf('--partite');
const N = iN >= 0 ? Number(args[iN + 1]) : 2000;
if (!Number.isInteger(N) || N < 10) throw new Error('--partite vuole un numero intero di almeno 10.');
const MEZZO = Math.max(10, Math.round(N / 2));

type Politica = 'bot' | 'casuale' | 'difensivo';

interface Config {
  id: string;
  nome: string;
  n: number;
  partite: number;
  mazzo: 'ridotto' | 'completo';
  /** round totali, se diversi dalla regola */
  round?: number;
  /** politica di ciascun posto nella partita i-esima (di default tutti bot) */
  politiche?: (i: number) => Politica[];
  /** il giocatore «diverso» delle prove di abilità */
  protagonista?: Politica;
  /** variante di preparazione, applicata allo stato appena creato */
  prepara?: (s: GameState) => void;
  /** variante del Mercato: a fine round si scarta la tessera rimasta più a lungo */
  rinnovo?: boolean;
}

const tutti = (n: number, p: Politica) => () => Array.from({ length: n }, (): Politica => p);
/** la politica `io` al posto i % n (così ruota a ogni partita), `altri` negli altri posti */
const unoContro = (n: number, io: Politica, altri: Politica) => (i: number) =>
  Array.from({ length: n }, (_, k): Politica => (k === i % n ? io : altri));

/** variante: il giocatore al posto k (contando da 0) parte con k carte Storia */
function carteDiPartenza(s: GameState): void {
  s.giocatori.forEach((p, k) => {
    for (let j = 0; j < k; j++) {
      const c = s.mazzoCarte.shift();
      if (c) p.mano.push(c);
    }
  });
}

/** variante: il primo giocatore, nel suo primo turno, muove un solo indicatore */
function primoTurnoCorto(s: GameState): void {
  s.mosseRimaste = 1;
}

const CONFIG: Config[] = [];
for (const n of [2, 3, 4]) {
  const g = `${n} giocatori`;
  CONFIG.push(
    { id: `base${n}`, nome: g, n, partite: N, mazzo: 'ridotto' },
    { id: `abil${n}`, nome: `${g}: 1 bot contro ${n - 1} ${n === 2 ? 'casuale' : 'casuali'}`, n, partite: MEZZO, mazzo: 'ridotto', politiche: unoContro(n, 'bot', 'casuale'), protagonista: 'bot' },
    { id: `dif${n}`, nome: `${g}: 1 difensivo contro ${n - 1} bot`, n, partite: MEZZO, mazzo: 'ridotto', politiche: unoContro(n, 'difensivo', 'bot'), protagonista: 'difensivo' },
    { id: `tdif${n}`, nome: `${g}, tutti difensivi`, n, partite: MEZZO, mazzo: 'ridotto', politiche: tutti(n, 'difensivo') },
    { id: `carte${n}`, nome: `${g}, il posto k parte con k carte`, n, partite: N, mazzo: 'ridotto', prepara: carteDiPartenza },
    { id: `mossa${n}`, nome: `${g}, primo turno con 1 mossa`, n, partite: N, mazzo: 'ridotto', prepara: primoTurnoCorto },
    { id: `rinn${n}`, nome: `${g}, Mercato che si rinnova`, n, partite: MEZZO, mazzo: 'ridotto', rinnovo: true },
    { id: `comp${n}`, nome: `${g}, mazzo completo`, n, partite: MEZZO, mazzo: 'completo' },
  );
}
CONFIG.push(
  { id: 'round3', nome: '3 giocatori, 7 round', n: 3, partite: MEZZO, mazzo: 'ridotto', round: 7 },
  { id: 'round4', nome: '4 giocatori, 6 round', n: 4, partite: N, mazzo: 'ridotto', round: 6 },
);

// ---------- giocatore casuale (termine di paragone per misurare quanto conta giocare bene) ----------

/** Muove a caso, rivela a caso, sceglie a caso; in Fase B fa sempre un'azione se ce n'è una. */
function comandoCasuale(s: GameState): Command {
  const g = attore(s)!;
  const rng = createRng(mixSeed(s.seed, s.rng, s.comandi, g, 0x5eed));
  const pesca = <T>(a: readonly T[]): T => a[Math.floor(nextRandom(rng) * a.length)];
  if (s.sceltaInSospeso) return { tipo: 'scegli', valore: Math.floor(nextRandom(rng) * s.sceltaInSospeso.opzioni.length) };
  if (s.fase === 'A') {
    const riv = carteRivelabili(s);
    if (riv.length && nextRandom(rng) < 0.25) return { tipo: 'rivela', cartaId: pesca(riv) };
    const m = pesca(mosseLegali(s).mosse);
    return { tipo: 'muovi', tracciato: m.tracciato, direzione: (m.a - m.da) as 1 | -1 };
  }
  const opzioni: Command[] = [
    ...slotColonizzabili(s, g).map((slot): Command => ({ tipo: 'coloniza', slotMercato: slot })),
    ...pianetiSchierabili(s, g).map((i): Command => ({ tipo: 'schiera', pianetaIndex: i })),
  ];
  return opzioni.length ? pesca(opzioni) : { tipo: 'passaFaseB' };
}

// ---------- giocatore difensivo (misura quanto conta non lasciare pianeti agli avversari) ----------

/** Passi di indicatore che mancano perché la Configurazione T soddisfi il pianeta. */
function passiMancanti(id: string, T: Tracciati): number {
  return somma(
    planetDef(id).requisiti.map((r) => {
      const v = T[r.tracciato];
      return r.op === '=' ? Math.abs(v - r.valore) : r.op === '>=' ? Math.max(0, r.valore - v) : Math.max(0, v - r.valore);
    }),
  );
}

const PESO_DIFESA = 2;

/**
 * Identico al bot, tranne che quando muove gli indicatori sconta il pianeta di maggior valore che il giocatore
 * successivo potrebbe raggiungere con le sue 2 mosse (escluso quello che il difensivo colonizza subito).
 */
function comandoDifensivo(s: GameState): Command {
  const cmd = botCommand(s);
  if (cmd.tipo !== 'muovi') return cmd;
  const g = s.turnoDi;
  const rng = createRng(mixSeed(s.seed, s.rng, s.comandi, g));
  const valuta = (T: Tracciati) => {
    const mio =
      s.giocatori[g].riservaOmini > 0
        ? s.mercato
            .filter((id): id is string => !!id && giocabile(planetDef(id), T))
            .sort((a, b) => planetDef(b).pv - planetDef(a).pv)[0]
        : undefined;
    const vicini = s.mercato
      .filter((id): id is string => !!id && id !== mio && passiMancanti(id, T) <= 2)
      .map((id) => planetDef(id).pv);
    return valutaConfigurazione(s, g, T, rng) - PESO_DIFESA * Math.max(0, ...vicini);
  };
  const simula = (st: GameState, m: Move): GameState => ({
    ...st,
    tracciati: { ...st.tracciati, [m.tracciato]: m.a },
    mosseQuestoTurno: [...st.mosseQuestoTurno, m],
  });
  const prime = mosseLegali(s).mosse;
  let best = -Infinity;
  let scelta = prime[0];
  for (const m1 of prime) {
    const s1 = simula(s, m1);
    let v = -Infinity;
    if (s.mosseRimaste >= 2) {
      const seconde = mosseLegali(s1).mosse;
      if (!seconde.length) v = valuta(s1.tracciati);
      for (const m2 of seconde) v = Math.max(v, valuta(simula(s1, m2).tracciati));
    } else v = valuta(s1.tracciati);
    if (v > best) {
      best = v;
      scelta = m1;
    }
  }
  return { tipo: 'muovi', tracciato: scelta.tracciato, direzione: (scelta.a - scelta.da) as 1 | -1 };
}

const POLITICHE: Record<Politica, (s: GameState) => Command> = {
  bot: botCommand,
  casuale: comandoCasuale,
  difensivo: comandoDifensivo,
};

// ---------- una partita ----------

const CATEGORIE = ['Omini in gioco', 'Pianeti controllati', 'Carte SUBITO coperte', 'Segreto di stato', 'Carte FINE PARTITA'];
const categoria = (etichetta: string) => (CATEGORIE.includes(etichetta) ? etichetta : 'Carte FINE PARTITA');
const base = (c: string) => cardDef(c).id;

interface Esito {
  n: number;
  round: number;
  politiche: Politica[];
  totali: number[];
  /** per lo spareggio (§10): omini e armate in gioco */
  omini: number[];
  armate: number[];
  voci: Record<string, number>[];
  vincitore: number;
  pariInTesta: boolean;
  margine: number;
  colonizzazioni: { pianeta: string; g: number; round: number }[];
  comparsi: Map<string, number>;
  turni: number;
  turniSenzaOpzioni: number;
  schieramenti: number;
  conquiste: number;
  aFine: { pianeta: string; tenuto: boolean }[];
  carteAvute: Set<string>[];
  rivelate: { carta: string; g: number }[];
  fine: { carta: string; g: number; pv: number }[];
}

function giocaPartita(cfg: Config, seed: number, politiche: Politica[]): Esito {
  const n = cfg.n;
  let s = createGame({ giocatori: politiche.map((_, i) => ({ nome: `G${i + 1}`, bot: true })), mazzo: cfg.mazzo, seed });
  if (cfg.round) s.roundTotali = cfg.round;
  cfg.prepara?.(s);
  s.log = [];

  const e: Esito = {
    n,
    round: s.roundTotali,
    politiche,
    totali: [],
    omini: [],
    armate: [],
    voci: [],
    vincitore: -1,
    pariInTesta: false,
    margine: 0,
    colonizzazioni: [],
    comparsi: new Map(),
    turni: 0,
    turniSenzaOpzioni: 0,
    schieramenti: 0,
    conquiste: 0,
    aFine: [],
    carteAvute: s.giocatori.map(() => new Set<string>()),
    rivelate: [],
    fine: [],
  };
  const mercato = (st: GameState) => {
    for (const id of st.mercato) if (id && !e.comparsi.has(id)) e.comparsi.set(id, st.round);
  };
  const mani = s.giocatori.map(() => new Set<string>());
  mercato(s);

  // un "turno" è la coppia round/giocatore di turno; le scelte degli avversari cadono nel turno di chi gioca
  let chiave = '';
  let opzioni: boolean | null = null;
  const chiudiTurno = () => {
    if (!chiave) return;
    e.turni += 1;
    if (opzioni === false) e.turniSenzaOpzioni += 1;
  };

  for (let guard = 0; s.fase !== 'fine'; guard++) {
    if (guard > 6000) throw new Error(`Partita bloccata (seed ${seed}, round ${s.round}).`);
    const k = `${s.round}:${s.turnoDi}`;
    if (k !== chiave) {
      chiudiTurno();
      chiave = k;
      opzioni = null;
    }
    if (s.fase === 'B' && !s.sceltaInSospeso && opzioni === null)
      opzioni = slotColonizzabili(s, s.turnoDi).length + pianetiSchierabili(s, s.turnoDi).length > 0;

    const g = attore(s)!;
    const cmd = POLITICHE[politiche[g]](s);
    const controlloPrima = cmd.tipo === 'schiera' ? controllore(s.inGioco[cmd.pianetaIndex], n) : -1;
    if (cmd.tipo === 'rivela') e.rivelate.push({ carta: base(cmd.cartaId), g: s.turnoDi });

    const prima = s.inGioco.length;
    const round = s.round;
    s = applyCommand(s, cmd);
    s.log = []; // il diario non serve qui e renderebbe lenta la copia dello stato

    if (cmd.tipo === 'schiera') {
      e.schieramenti += 1;
      if (controllore(s.inGioco[cmd.pianetaIndex], n) !== controlloPrima) e.conquiste += 1;
    }
    for (const pip of s.inGioco.slice(prima)) e.colonizzazioni.push({ pianeta: pip.planetId, g: pip.fondatore, round });
    s.giocatori.forEach((p, i) => {
      for (const c of p.mano) if (!mani[i].has(c)) e.carteAvute[i].add(base(c));
      mani[i] = new Set(p.mano);
    });

    if (cfg.rinnovo && s.round > round && s.fase !== 'fine') {
      // a fine round esce la tessera entrata nel Mercato da più tempo
      let slot = -1;
      s.mercato.forEach((id, i) => {
        if (id && (slot < 0 || e.comparsi.get(id)! < e.comparsi.get(s.mercato[slot]!)!)) slot = i;
      });
      if (slot >= 0 && s.mazzoPianeti.length) {
        s.scartiPianeti.push(s.mercato[slot]!);
        s.mercato[slot] = s.mazzoPianeti.shift()!;
      }
    }
    mercato(s);
  }
  chiudiTurno();

  const ris = calcolaPunteggi(s);
  for (const r of ris) {
    e.totali[r.giocatore] = r.totale;
    e.omini[r.giocatore] = r.omini;
    e.armate[r.giocatore] = r.armate;
    const v: Record<string, number> = {};
    for (const x of r.voci) v[categoria(x.etichetta)] = (v[categoria(x.etichetta)] ?? 0) + x.pv;
    e.voci[r.giocatore] = v;
  }
  e.vincitore = ris[0].giocatore;
  e.pariInTesta = ris[1].totale === ris[0].totale;
  e.margine = ris[0].totale - ris[1].totale;
  for (const pip of s.inGioco) e.aFine.push({ pianeta: pip.planetId, tenuto: controllore(pip, n) === pip.fondatore });
  for (const p of s.giocatori)
    for (const c of p.mano)
      if (cardDef(c).tipo === 'fine') e.fine.push({ carta: base(c), g: p.id, pv: punteggioFine(s, p.id, c) });
  return e;
}

// ---------- statistica ----------

function somma(a: number[]): number {
  return a.reduce((x, y) => x + y, 0);
}
const media = (a: number[]) => (a.length ? somma(a) / a.length : 0);
const quantile = (a: number[], q: number) => {
  const b = [...a].sort((x, y) => x - y);
  return b[Math.min(b.length - 1, Math.floor(q * b.length))];
};
/** Semi-ampiezza dell'intervallo al 95% di una proporzione. */
const ic95 = (p: number, n: number) => 1.96 * Math.sqrt((p * (1 - p)) / Math.max(1, n));

// ---------- formattazione ----------

const num = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
const pct = (x: number, d = 1) => `${num(x * 100, d)}%`;
const pctIc = (p: number, n: number) => `${pct(p)} (±${num(ic95(p, n) * 100)})`;

function tabella(intestazione: string[], righe: (string | number)[][], allinea = ''): string {
  const sep = intestazione.map((_, i) => (allinea[i] === 'r' ? '---:' : allinea[i] === 'c' ? ':---:' : '---'));
  const riga = (r: (string | number)[]) => `| ${r.map(String).join(' | ')} |`;
  return [riga(intestazione), riga(sep), ...righe.map(riga)].join('\n');
}

// ---------- dati statici dei pianeti ----------

/** Quota delle 5^6 configurazioni della galassia che soddisfano il pianeta. */
function quotaConfigurazioni(id: string): number {
  const p = planetDef(id);
  let ok = 0;
  let tot = 0;
  const T = {} as Tracciati;
  const visita = (k: number) => {
    if (k === TRACK_IDS.length) {
      tot += 1;
      if (giocabile(p, T)) ok += 1;
      return;
    }
    for (let v = 1; v <= 5; v++) {
      T[TRACK_IDS[k]] = v as Level;
      visita(k + 1);
    }
  };
  visita(0);
  return ok / tot;
}

const VIA = Object.fromEntries(TRACK_IDS.map((t) => [t, 3])) as Tracciati;

// ---------- esecuzione ----------

const t0 = Date.now();
const esiti = new Map<string, Esito[]>();
CONFIG.forEach((cfg, ci) => {
  const out: Esito[] = [];
  const t = Date.now();
  for (let i = 0; i < cfg.partite; i++) {
    const politiche = cfg.politiche?.(i) ?? Array.from({ length: cfg.n }, (): Politica => 'bot');
    out.push(giocaPartita(cfg, (ci + 1) * 1_000_003 + i, politiche));
  }
  esiti.set(cfg.id, out);
  console.log(`${cfg.nome}: ${cfg.partite} partite in ${((Date.now() - t) / 1000).toFixed(1)} s`);
});

// ---------- misure per configurazione ----------

const cfgDi = (id: string) => CONFIG.find((c) => c.id === id)!;
const E = (id: string) => esiti.get(id)!;
const PV_BASSO = 5;

function vittoriePosto(id: string): number[] {
  const es = E(id);
  return Array.from({ length: cfgDi(id).n }, (_, k) => media(es.map((e) => (e.vincitore === k ? 1 : 0))));
}
/**
 * Vincitore con un bonus di PV per posto, applicato a posteriori: i bot non guardano il punteggio quando decidono,
 * quindi le stesse partite valgono anche con il bonus. Spareggio come §10: omini, armate, poi chi gioca più tardi.
 */
function vincitoreConBonus(e: Esito, bonus: (posto: number) => number): number {
  let best = 0;
  for (let k = 1; k < e.n; k++) {
    const a = e.totali[k] + bonus(k);
    const b = e.totali[best] + bonus(best);
    const meglio =
      a > b ||
      (a === b && (e.omini[k] > e.omini[best] || (e.omini[k] === e.omini[best] && e.armate[k] >= e.armate[best])));
    if (meglio) best = k;
  }
  return best;
}
for (const [id, es] of esiti)
  for (const e of es)
    if (vincitoreConBonus(e, () => 0) !== e.vincitore) throw new Error(`Spareggio ricostruito male in ${id}.`);

const BONUS: { nome: string; f: (posto: number) => number }[] = [
  { nome: 'nessuno', f: () => 0 },
  { nome: '+1 PV per posto', f: (k) => k },
  { nome: '+2 PV per posto', f: (k) => 2 * k },
];

const turniAVuoto = (id: string) => somma(E(id).map((e) => e.turniSenzaOpzioni)) / somma(E(id).map((e) => e.turni));
const pvVincitore = (id: string) => E(id).map((e) => e.totali[e.vincitore]);

// ---------- rapporto ----------

const md: string[] = [];
const sez = (titolo: string, ...righe: string[]) => md.push(`## ${titolo}`, '', ...righe, '');
const BASE = ['base2', 'base3', 'base4'];
const tuttiBase = BASE.flatMap(E);
const perN = (prefisso: string) => [2, 3, 4].map((n) => `${prefisso}${n}`);

md.push(
  '# Bilanciamento: risultati delle partite fra bot',
  '',
  `Generato da \`npm run bilanciamento -- --partite ${N}\` (seed fissi: rilanciando con lo stesso numero si ottengono gli`,
  'stessi numeri). Le percentuali hanno accanto, fra parentesi, il margine di errore al 95%. Le conclusioni sono in',
  '[README.md](README.md).',
  '',
  'Dove non è detto altro: tutti i posti sono il bot del gioco, mazzo ridotto, round secondo la regola (8 / 6 / 5).',
  '',
);

// punteggi
sez(
  'Punteggi',
  `«Partite povere»: il vincitore chiude con ${PV_BASSO} PV o meno.`,
  '',
  tabella(
    ['', 'Partite', 'PV del vincitore', 'min', '10%', 'mediana', '90%', 'max', 'PV medi a giocatore', 'Distacco 1º-2º', 'Decise dallo spareggio', 'Partite povere'],
    [...BASE, ...perN('tdif')].map((id) => {
      const es = E(id);
      const vinc = pvVincitore(id);
      return [
        cfgDi(id).nome,
        es.length,
        num(media(vinc)),
        Math.min(...vinc),
        quantile(vinc, 0.1),
        quantile(vinc, 0.5),
        quantile(vinc, 0.9),
        Math.max(...vinc),
        num(media(es.flatMap((e) => e.totali))),
        num(media(es.map((e) => e.margine))),
        pct(media(es.map((e) => (e.pariInTesta ? 1 : 0)))),
        pct(media(vinc.map((v) => (v <= PV_BASSO ? 1 : 0)))),
      ];
    }),
    'lrrrrrrrrrrr',
  ),
);

// abilità
sez(
  'Quanto conta giocare bene',
  'Un giocatore «diverso» contro gli altri, con il suo posto che ruota a ogni partita. Se non facesse differenza,',
  'vincerebbe 1/n delle partite.',
  '',
  '- **casuale**: muove gli indicatori a caso (ma colonizza e schiera quando può).',
  '- **difensivo**: gioca come il bot, ma quando muove evita di lasciare al giocatore successivo un pianeta che questi',
  '  potrebbe raggiungere con le sue 2 mosse.',
  '',
  tabella(
    ['', 'Partite', 'Atteso', 'Vittorie del giocatore diverso', 'Suoi PV medi', 'PV medi degli altri'],
    [...perN('abil'), ...perN('dif')].map((id) => {
      const es = E(id);
      const cfg = cfgDi(id);
      const chi = (e: Esito) => e.politiche.indexOf(cfg.protagonista!);
      const p = media(es.map((e) => (e.vincitore === chi(e) ? 1 : 0)));
      return [
        cfg.nome,
        es.length,
        pct(1 / cfg.n),
        pctIc(p, es.length),
        num(media(es.map((e) => e.totali[chi(e)]))),
        num(media(es.flatMap((e) => e.totali.filter((_, k) => k !== chi(e))))),
      ];
    }),
    'lrrrrr',
  ),
);

// ordine di turno
const VARIANTI_POSTO = (n: number) =>
  [`base${n}`, `tdif${n}`, `carte${n}`, `mossa${n}`, n === 3 ? 'round3' : n === 4 ? 'round4' : '', `rinn${n}`, `comp${n}`].filter(Boolean);
sez(
  'Ordine di turno',
  'Quota di vittorie per posto. Senza vantaggi ogni posto vincerebbe 1/n delle partite. Lo spareggio premia chi gioca',
  'più tardi. Varianti provate: il giocatore al posto k (contando da 0) parte con k carte Storia; il primo giocatore',
  'muove un solo indicatore nel suo primo turno.',
  '',
  tabella(
    ['', 'Partite', 'Atteso', '1º posto', '2º posto', '3º posto', '4º posto'],
    [2, 3, 4].flatMap((n) =>
      VARIANTI_POSTO(n).map((id) => {
        const v = vittoriePosto(id);
        return [cfgDi(id).nome, E(id).length, pct(1 / n), ...Array.from({ length: 4 }, (_, k) => (k < n ? pctIc(v[k], E(id).length) : '—'))];
      }),
    ),
    'lrrrrrr',
  ),
);

// da dove vengono i punti
sez(
  'Da dove vengono i punti',
  'PV medi per voce di punteggio, per tutti i giocatori e per i soli vincitori.',
  '',
  tabella(
    ['', ...CATEGORIE.map((c) => c.replace('Carte ', ''))],
    BASE.flatMap((id) => {
      const es = E(id);
      const tuttiV = es.flatMap((e) => e.voci);
      const vinc = es.map((e) => e.voci[e.vincitore]);
      return [
        [`${cfgDi(id).nome}, tutti`, ...CATEGORIE.map((c) => num(media(tuttiV.map((v) => v[c] ?? 0))))],
        [`${cfgDi(id).nome}, vincitori`, ...CATEGORIE.map((c) => num(media(vinc.map((v) => v[c] ?? 0))))],
      ];
    }),
    'lrrrrr',
  ),
);

// ritmo
sez(
  'Ritmo della partita',
  '«Turni a vuoto»: in Fase B non c\'era nulla da colonizzare né dove schierare, e il giocatore ha solo pescato.',
  '«Conquiste»: armate schierate che tolgono il controllo di un pianeta a qualcun altro. «Pianeti passati di mano»:',
  'a fine partita controllati da chi non li ha fondati (anche per effetto delle carte). «Mercato che si rinnova»:',
  'variante in cui a fine round si scarta la tessera rimasta più a lungo nel Mercato.',
  '',
  tabella(
    ['', 'Colonizzazioni a partita', 'Turni a vuoto', 'Armate schierate a partita', 'Conquiste a partita', 'Pianeti passati di mano'],
    [2, 3, 4]
      .flatMap((n) => [`base${n}`, `tdif${n}`, `rinn${n}`, n === 3 ? 'round3' : n === 4 ? 'round4' : ''].filter(Boolean))
      .map((id) => {
        const es = E(id);
        const fine = es.flatMap((e) => e.aFine);
        return [
          cfgDi(id).nome,
          num(media(es.map((e) => e.colonizzazioni.length))),
          pct(turniAVuoto(id)),
          num(media(es.map((e) => e.schieramenti))),
          num(media(es.map((e) => e.conquiste)), 2),
          pct(fine.filter((f) => !f.tenuto).length / Math.max(1, fine.length)),
        ];
      }),
    'lrrrrr',
  ),
  '',
  'Colonizzazioni medie in ciascun round:',
  '',
  tabella(
    ['', ...Array.from({ length: 8 }, (_, r) => `R${r + 1}`)],
    [...BASE, 'round3', 'round4'].map((id) => {
      const es = E(id);
      return [
        cfgDi(id).nome,
        ...Array.from({ length: 8 }, (_, r) =>
          r < es[0].round ? num(media(es.map((e) => e.colonizzazioni.filter((c) => c.round === r + 1).length)), 2) : '—',
        ),
      ];
    }),
    'lrrrrrrrr',
  ),
);

// varianti a confronto
sez(
  'Varianti a confronto',
  '«Scarto fra i posti»: differenza fra la quota di vittorie del posto più fortunato e quella del meno fortunato.',
  '',
  tabella(
    ['', 'Partite', 'PV del vincitore', 'PV medi a giocatore', 'Partite povere', 'Turni a vuoto', 'Scarto fra i posti'],
    [2, 3, 4].flatMap((n) =>
      VARIANTI_POSTO(n).map((id) => {
        const v = vittoriePosto(id);
        return [
          cfgDi(id).nome,
          E(id).length,
          num(media(pvVincitore(id))),
          num(media(E(id).flatMap((e) => e.totali))),
          pct(media(pvVincitore(id).map((x) => (x <= PV_BASSO ? 1 : 0)))),
          pct(turniAVuoto(id)),
          `${num((Math.max(...v) - Math.min(...v)) * 100)} punti`,
        ];
      }),
    ),
    'lrrrrrr',
  ),
);

// compensazione in PV
sez(
  'Compensazione in PV',
  'Calcolata sulle stesse partite: il giocatore al posto k (contando da 0) aggiunge k PV, oppure 2k, al punteggio',
  'finale. Con «+1 PV per posto» a 4 giocatori il secondo prende 1 PV, il terzo 2, il quarto 3.',
  '',
  tabella(
    ['', 'Bonus', '1º posto', '2º posto', '3º posto', '4º posto', 'Scarto fra i posti'],
    [...BASE, ...perN('tdif')].flatMap((id) =>
      BONUS.map((b) => {
        const es = E(id);
        const n = cfgDi(id).n;
        const v = Array.from({ length: n }, (_, k) => media(es.map((e) => (vincitoreConBonus(e, b.f) === k ? 1 : 0))));
        return [
          cfgDi(id).nome,
          b.nome,
          ...Array.from({ length: 4 }, (_, k) => (k < n ? pctIc(v[k], es.length) : '—')),
          `${num((Math.max(...v) - Math.min(...v)) * 100)} punti`,
        ];
      }),
    ),
    'llrrrrr',
  ),
);

// pianeti
{
  const giocate = tuttiBase.length;
  const righe = PLANETS.map((p) => {
    const comparso = tuttiBase.filter((e) => e.comparsi.has(p.id)).length;
    const col = tuttiBase.flatMap((e) => e.colonizzazioni.filter((c) => c.pianeta === p.id));
    const fine = tuttiBase.flatMap((e) => e.aFine.filter((f) => f.pianeta === p.id));
    return {
      p,
      quota: quotaConfigurazioni(p.id),
      dist: passiMancanti(p.id, VIA),
      comparso: comparso / giocate,
      tasso: col.length / Math.max(1, comparso),
      roundMedio: media(col.map((c) => c.round)),
      tenuto: fine.filter((f) => f.tenuto).length / Math.max(1, fine.length),
    };
  }).sort((a, b) => a.tasso - b.tasso);

  const perPv = [1, 2, 3, 4, 5]
    .map((pv) => righe.filter((r) => r.p.pv === pv))
    .filter((g) => g.length)
    .map((g) => [
      g[0].p.pv,
      g.length,
      pct(media(g.map((r) => r.quota)), 2),
      num(media(g.map((r) => r.dist))),
      pct(media(g.map((r) => r.tasso))),
      pct(media(g.map((r) => r.tenuto))),
    ]);

  sez(
    'Pianeti',
    `Somma delle ${giocate} partite base (2, 3 e 4 giocatori). «Configurazioni valide»: quota delle 15.625 combinazioni`,
    'dei sei indicatori che soddisfano il pianeta (più è bassa, più è difficile). «Passi dal via»: spostamenti minimi',
    'di indicatore dalla posizione iniziale. «Colonizzato»: quota delle partite in cui, una volta comparso nel Mercato,',
    'qualcuno lo ha colonizzato. «Tenuto dal fondatore»: a fine partita lo controlla ancora chi lo ha colonizzato.',
    '',
    'Per valore in PV:',
    '',
    tabella(['PV', 'Pianeti', 'Configurazioni valide', 'Passi dal via', 'Colonizzato', 'Tenuto dal fondatore'], perPv, 'rrrrrr'),
    '',
    'Pianeta per pianeta, dal meno colonizzato:',
    '',
    tabella(
      ['Pianeta', 'PV', 'Requisiti', 'Configurazioni valide', 'Passi dal via', 'Nel Mercato', 'Colonizzato', 'Round medio', 'Tenuto dal fondatore'],
      righe.map((r) => [
        r.p.nome,
        r.p.pv,
        r.p.requisiti.map((q) => `${q.tracciato}${q.op === '=' ? '=' : q.op === '>=' ? '≥' : '≤'}${q.valore}`).join(' '),
        pct(r.quota, 2),
        r.dist,
        pct(r.comparso, 0),
        pct(r.tasso),
        num(r.roundMedio),
        pct(r.tenuto, 0),
      ]),
      'lrlrrrrrr',
    ),
  );
}

// carte
{
  const vince = (e: Esito, g: number) => (e.vincitore === g ? 1 : 0);
  /** vittorie osservate, attese (1/n ciascuna) e scarto in deviazioni standard */
  const confronto = (casi: { e: Esito; g: number }[]) => {
    const oss = somma(casi.map((c) => vince(c.e, c.g)));
    const att = somma(casi.map((c) => 1 / c.e.n));
    const varianza = somma(casi.map((c) => (1 / c.e.n) * (1 - 1 / c.e.n)));
    return { casi: casi.length, rapporto: att ? oss / att : 0, z: varianza ? (oss - att) / Math.sqrt(varianza) : 0 };
  };
  const zTxt = (z: number) => `${z >= 0 ? '+' : '−'}${num(Math.abs(z))}${Math.abs(z) >= 3 ? ' **' : ''}`;

  const subito = CARDS.filter((c) => c.tipo === 'subito').map((c) => {
    const avute = tuttiBase.flatMap((e) => e.carteAvute.flatMap((set, g) => (set.has(c.id) ? [{ e, g }] : [])));
    const rivelate = tuttiBase.flatMap((e) => e.rivelate.filter((r) => r.carta === c.id).map((r) => ({ e, g: r.g })));
    return { c, avute: confronto(avute), rivelate: confronto(rivelate) };
  });
  const fine = CARDS.filter((c) => c.tipo === 'fine').map((c) => {
    const casi = tuttiBase.flatMap((e) => e.fine.filter((f) => f.carta === c.id).map((f) => ({ e, g: f.g, pv: f.pv })));
    return { c, conf: confronto(casi), pv: media(casi.map((x) => x.pv)), fa: media(casi.map((x) => (x.pv > 0 ? 1 : 0))) };
  });

  sez(
    'Carte',
    'Somma delle partite base. «Vittorie rispetto all\'atteso»: 1,00 significa che chi ha la carta vince quanto la media;',
    '1,30 che vince il 30% in più. «Scarto»: distanza dall\'atteso in deviazioni standard; con ** quando supera 3, cioè',
    'quando difficilmente è un caso. Attenzione: le carte le usano i bot, con le loro regole (SPEC §11.4), e una carta',
    'forte in mano a un bot che la gioca male sembra debole. Le carte con «Rivelata» a 0% il bot non le gioca mai.',
    '',
    '### Carte SUBITO',
    '',
    tabella(
      ['Carta', 'Avuta', 'Rivelata', 'Vittorie di chi l\'ha avuta', 'Scarto', 'Vittorie di chi l\'ha rivelata', 'Scarto'],
      subito
        .sort((a, b) => b.rivelate.rapporto - a.rivelate.rapporto)
        .map((x) => [
          x.c.nome,
          x.avute.casi,
          pct(x.rivelate.casi / Math.max(1, x.avute.casi), 0),
          num(x.avute.rapporto, 2),
          zTxt(x.avute.z),
          x.rivelate.casi ? num(x.rivelate.rapporto, 2) : '—',
          x.rivelate.casi ? zTxt(x.rivelate.z) : '—',
        ]),
      'lrrrrrr',
    ),
    '',
    '### Carte FINE PARTITA',
    '',
    'Contano solo le carte ancora in mano a fine partita.',
    '',
    tabella(
      ['Carta', 'In mano a fine partita', 'PV medi', 'Fa punti', 'Vittorie di chi la tiene', 'Scarto'],
      fine
        .sort((a, b) => b.pv - a.pv)
        .map((x) => [x.c.nome, x.conf.casi, num(x.pv, 2), pct(x.fa, 0), num(x.conf.rapporto, 2), zTxt(x.conf.z)]),
      'lrrrrr',
    ),
  );
}

md.push(`_${somma(CONFIG.map((c) => c.partite))} partite in ${((Date.now() - t0) / 1000).toFixed(0)} secondi._`, '');

const QUI = dirname(fileURLToPath(import.meta.url));
mkdirSync(QUI, { recursive: true });
writeFileSync(join(QUI, 'risultati.md'), md.join('\n'), 'utf8');
console.log('Scritto analisi/risultati.md.');
