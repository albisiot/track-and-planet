// Effetti delle 28 carte SUBITO (SPEC §8). Ogni effetto termina sempre: se non ha bersagli validi
// scrive una riga di diario e prosegue. Le scelte sono esposte come stato (`sceltaInSospeso`).

import { cardDef, planetDef, trackDef } from './data';
import {
  aggiungiArmata,
  applicaMossa,
  avversari,
  estraiCarta,
  log,
  nome,
  nomeCarta,
  nomePianeta,
  prepend,
  riempiSlot,
  rimuoviArmata,
  setChoice,
  togliDallaMano,
  type MoveKind,
} from './ops';
import { randInt } from './rng';
import {
  armateDi,
  armateTotali,
  canAddArmy,
  forza,
  mosseBase,
  mosseLegali,
  presente,
  tracciatoBloccato,
} from './rules';
import { TRACK_IDS } from './types';
import type { Choice, ChoiceOption, GameState, Level, Move, TrackId } from './types';

type Fx = (s: GameState, g: number) => void;
export type Handler = (s: GameState, c: Choice, dati: any) => void;

// ---------- utilità ----------

function fallisce(s: GameState, carta: string, motivo: string): void {
  log(s, `«${carta}» non ha effetto: ${motivo}.`, 'avviso');
}

/** Propone una scelta; con `autoSingola` e una sola opzione la risolve subito. */
function offri(s: GameState, c: Choice, autoSingola = false): void {
  if (autoSingola && c.opzioni.length === 1) {
    HANDLERS[c.azione](s, c, c.opzioni[0].dati);
    return;
  }
  setChoice(s, c);
}

export function etichettaMossa(m: Move): string {
  const freccia = m.a > m.da ? '▲' : '▼';
  return `${freccia} ${trackDef(m.tracciato).nome} ${m.da} → ${m.a}`;
}

function opzionePianeta(s: GameState, idx: number): ChoiceOption {
  const pip = s.inGioco[idx];
  const p = planetDef(pip.planetId);
  const pezzi = s.giocatori
    .map((gp) => {
      const a = armateDi(pip, gp.id);
      const o = pip.fondatore === gp.id;
      if (!a && !o) return '';
      return `${gp.nome}: ${o ? '● ' : ''}${'▲'.repeat(a)}`.trim();
    })
    .filter(Boolean)
    .join(' · ');
  return { etichetta: `${p.nome} (${p.pv} PV)`, dettaglio: pezzi, dati: { idx } };
}

function opzioneAvversario(s: GameState, o: number): ChoiceOption {
  const n = s.giocatori[o].mano.length;
  return { etichetta: nome(s, o), dettaglio: `${n} ${n === 1 ? 'carta' : 'carte'} in mano`, dati: { g: o } };
}

/** Pianeti dove `g` potrebbe spostare l'armata tolta da `da` (Trasferimento di truppe). */
function destinazioniTruppe(s: GameState, g: number, da: number): number[] {
  rimuoviArmata(s, da, g);
  const out: number[] = [];
  s.inGioco.forEach((_, i) => {
    if (i !== da && canAddArmy(s, i, g, false)) out.push(i);
  });
  aggiungiArmata(s, da, g);
  return out;
}

function sceltaMossa(
  s: GameState,
  g: number,
  carta: string,
  titolo: string,
  sequenze: Move[][],
  kinds: MoveKind[],
  testo?: string,
  poiPesca = false,
): void {
  setChoice(s, {
    giocatore: g,
    tipo: 'mossa',
    azione: 'mossaExtra',
    titolo,
    testo,
    opzioni: sequenze.map((seq) => ({
      etichetta: seq.length === 1 ? etichettaMossa(seq[0]) : `${etichettaMossa(seq[0])} → ${seq[seq.length - 1].a}`,
      dati: { mosse: seq },
    })),
    ctx: { carta, kinds, poiPesca },
  });
}

// ---------- effetti ----------

export const FX: Record<string, Fx> = {
  rivoluzione(s, g) {
    const mosse = mosseBase(s);
    if (!mosse.length) return fallisce(s, 'Rivoluzione', 'nessun indicatore può muoversi');
    sceltaMossa(
      s,
      g,
      'Rivoluzione',
      'Rivoluzione: muovi 1 indicatore di 1 livello',
      mosse.map((m) => [m]),
      ['rivoluzione'],
      "Mossa extra: ignora il divieto d'inversione.",
    );
  },

  crisi(s, g) {
    const liberi = TRACK_IDS.filter((t) => !tracciatoBloccato(s, t));
    if (!liberi.length) return fallisce(s, 'Crisi di governo', 'tutti i tracciati sono già bloccati');
    setChoice(s, {
      giocatore: g,
      tipo: 'tracciato',
      azione: 'crisi',
      titolo: 'Crisi di governo: scegli il tracciato da bloccare',
      testo: "Nessuno potrà muoverne l'indicatore fino all'inizio del tuo prossimo turno (tu compreso).",
      opzioni: liberi.map((t) => ({ etichetta: `${trackDef(t).nome} (livello ${s.tracciati[t]})`, dati: { tracciato: t } })),
    });
  },

  mobilitazione(s, g) {
    const idx = s.inGioco.map((_, i) => i).filter((i) => canAddArmy(s, i, g, false));
    if (!idx.length) return fallisce(s, 'Mobilitazione', 'nessun pianeta in gioco può ricevere una tua armata');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianeta',
      azione: 'piazza',
      titolo: 'Mobilitazione: scegli dove piazzare 1 armata',
      opzioni: idx.map((i) => opzionePianeta(s, i)),
      ctx: { carta: 'Mobilitazione' },
    });
  },

  truppe(s, g) {
    const da = s.inGioco
      .map((_, i) => i)
      .filter((i) => armateDi(s.inGioco[i], g) >= 1 && destinazioniTruppe(s, g, i).length > 0);
    if (!da.length) return fallisce(s, 'Trasferimento di truppe', 'non hai armate da spostare su un altro pianeta');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianeta',
      azione: 'truppeDa',
      titolo: "Trasferimento di truppe: da quale pianeta parte l'armata?",
      opzioni: da.map((i) => opzionePianeta(s, i)),
    });
  },

  spionaggio(s, g) {
    const avv = avversari(s, g);
    offri(
      s,
      {
        giocatore: g,
        tipo: 'avversario',
        azione: 'spionaggio',
        titolo: 'Spionaggio: di quale avversario guardi la mano?',
        opzioni: avv.map((o) => opzioneAvversario(s, o)),
      },
      true,
    );
  },

  rotte(s) {
    const via = s.mercato.filter((x): x is string => !!x);
    s.scartiPianeti.push(...via);
    log(s, `Nuove rotte: escono dal Mercato ${via.map(nomePianeta).join(', ') || 'nessuna tessera'}.`);
    for (let i = 0; i < s.mercato.length; i++) riempiSlot(s, i);
  },

  doppio(s) {
    s.azioniPlanciaMax = Math.max(s.azioniPlanciaMax, 2);
    log(s, 'Doppio mandato: in questo turno sono possibili 2 azioni di plancia.');
  },

  elezioni(s, g) {
    const t = TRACK_IDS.filter((t) => !tracciatoBloccato(s, t) && s.tracciati[t] !== 3);
    if (!t.length) return fallisce(s, 'Elezioni anticipate', 'tutti gli indicatori liberi sono già al livello 3');
    setChoice(s, {
      giocatore: g,
      tipo: 'tracciato',
      azione: 'elezioni',
      titolo: 'Elezioni anticipate: quale indicatore riporti al livello 3?',
      opzioni: t.map((id) => ({ etichetta: `${trackDef(id).nome} ${s.tracciati[id]} → 3`, dati: { tracciato: id } })),
    });
  },

  propaganda(s, g) {
    const seq: Move[][] = [];
    for (const m of mosseLegali(s).mosse) {
      const dir = m.a - m.da;
      const fin = m.a + dir;
      if (fin >= 1 && fin <= 5) seq.push([m, { tracciato: m.tracciato, da: m.a, a: fin as Level }]);
    }
    if (!seq.length) return fallisce(s, 'Propaganda', 'nessun indicatore può muoversi di 2 livelli');
    sceltaMossa(s, g, 'Propaganda', 'Propaganda: muovi 1 indicatore di 2 livelli', seq, ['propaganda-1', 'propaganda-2']);
  },

  embargo(s, g) {
    offri(
      s,
      {
        giocatore: g,
        tipo: 'avversario',
        azione: 'embargo',
        titolo: 'Embargo: quale avversario non pescherà nel suo prossimo turno?',
        opzioni: avversari(s, g).map((o) => opzioneAvversario(s, o)),
      },
      true,
    );
  },

  alleanza(s, g) {
    prepend(s, { k: 'pesca', g, n: 1 }, { k: 'fx', fx: 'alleanza2', g });
  },

  alleanza2(s, g) {
    offri(
      s,
      {
        giocatore: g,
        tipo: 'avversario',
        azione: 'alleanza',
        titolo: 'Alleanza fragile: quale avversario pesca 1 carta?',
        opzioni: avversari(s, g).map((o) => opzioneAvversario(s, o)),
      },
      true,
    );
  },

  sussidi(s) {
    s.sussidiAttivi = true;
    log(s, 'Sussidi: se in questo turno non farai azioni di plancia, a fine turno peschi 2 carte.');
  },

  riforma(s) {
    s.riformaInSospeso = true;
    log(s, 'Riforma: dopo la Fase B muoverai 1 indicatore; se si apre un match, avrai una seconda azione.');
  },

  ritirata(s, g) {
    const opz: ChoiceOption[] = [];
    s.inGioco.forEach((pip, i) => {
      if (!presente(pip, g)) return;
      for (const o of avversari(s, g)) {
        if (armateDi(pip, o) >= 1)
          opz.push({ etichetta: `${nomePianeta(pip.planetId)}: togli 1 armata a ${nome(s, o)}`, dati: { idx: i, g: o } });
      }
    });
    if (!opz.length) return fallisce(s, 'Ritirata forzata', 'nessuna armata avversaria su pianeti dove sei presente');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianetaAvversario',
      azione: 'ritirata',
      titolo: 'Ritirata forzata: quale armata avversaria rimuovi?',
      opzioni: opz,
    });
  },

  vertice(s) {
    const cambi: string[] = [];
    for (const t of TRACK_IDS) {
      const v = s.tracciati[t];
      if (v === 1 || v === 5) {
        const n = (v === 1 ? 2 : 4) as Level;
        s.tracciati[t] = n;
        cambi.push(`${trackDef(t).nome} ${v}→${n}`);
      }
    }
    if (cambi.length) log(s, `Vertice galattico: ${cambi.join(', ')}.`);
    else fallisce(s, 'Vertice galattico', 'nessun indicatore è a un estremo');
  },

  segreto(s, g) {
    log(s, `${nome(s, g)} tiene «Segreto di stato» scoperto davanti a sé: varrà 2 PV a fine partita.`);
  },

  colpo(s, g) {
    const liberi = TRACK_IDS.filter((t) => !tracciatoBloccato(s, t));
    const opz: ChoiceOption[] = [];
    for (let a = 0; a < liberi.length; a++)
      for (let b = a + 1; b < liberi.length; b++) {
        const i = liberi[a];
        const j = liberi[b];
        if (s.tracciati[i] !== s.tracciati[j])
          opz.push({
            etichetta: `${trackDef(i).nome} (${s.tracciati[i]}) ⇄ ${trackDef(j).nome} (${s.tracciati[j]})`,
            dati: { i, j },
          });
      }
    if (!opz.length) return fallisce(s, 'Colpo di stato', 'non ci sono due indicatori liberi a livelli diversi');
    setChoice(s, {
      giocatore: g,
      tipo: 'scambioTracciati',
      azione: 'colpo',
      titolo: 'Colpo di stato: quali due indicatori scambi?',
      opzioni: opz,
    });
  },

  congiuntura(s) {
    s.mosseRimaste += 1;
    log(s, `Congiuntura favorevole: in questo turno ${s.mosseRimaste} movimenti politici.`);
  },

  ambasciata(s, g) {
    const { mosse } = mosseLegali(s);
    if (!mosse.length) {
      fallisce(s, 'Ambasciata galattica', 'nessuna mossa legale; peschi comunque');
      prepend(s, { k: 'pesca', g, n: 1 });
      return;
    }
    sceltaMossa(
      s,
      g,
      'Ambasciata galattica',
      'Ambasciata galattica: muovi 1 indicatore di 1 livello, poi peschi',
      mosse.map((m) => [m]),
      ['ambasciata'],
      undefined,
      true,
    );
  },

  esplorativa(s, g) {
    const carte: string[] = [];
    for (let i = 0; i < 3; i++) {
      const c = estraiCarta(s);
      if (!c) break;
      carte.push(c);
    }
    if (!carte.length) return fallisce(s, 'Missione esplorativa', 'il mazzo Storia è vuoto');
    setChoice(s, {
      giocatore: g,
      tipo: 'carta',
      azione: 'esplorativa',
      titolo: `Missione esplorativa: tieni 1 delle ${carte.length} carte, le altre vanno negli scarti`,
      mostraCarte: carte,
      opzioni: carte.map((c) => ({ etichetta: nomeCarta(c), dettaglio: cardDef(c).testo, dati: { carta: c } })),
      ctx: { carte },
    });
  },

  navale(s, g) {
    s.bloccoNavale = { proprietario: g };
    log(s, `Blocco navale: fino all'inizio del prossimo turno di ${nome(s, g)} nessuno può schierare armate in Fase B.`);
  },

  censimento(s, g) {
    const slot = s.mercato.map((id, i) => (id ? i : -1)).filter((i) => i >= 0);
    if (!slot.length) return fallisce(s, 'Censimento galattico', 'il Mercato è vuoto');
    setChoice(s, {
      giocatore: g,
      tipo: 'slotMercato',
      azione: 'censimento',
      titolo: 'Censimento galattico: quale tessera del Mercato scarti?',
      opzioni: slot.map((i) => {
        const p = planetDef(s.mercato[i]!);
        return { etichetta: `${p.nome} (${p.pv} PV)`, dati: { slot: i } };
      }),
    });
  },

  corsa(s) {
    s.corsaAlloSpazio = true;
    log(s, 'Corsa allo spazio: se in questo turno colonizzi, piazzi subito anche 1 armata.');
  },

  sabotaggio(s, g) {
    const avv = avversari(s, g).filter((o) => s.giocatori[o].mano.length > 0);
    if (!avv.length) return fallisce(s, 'Sabotaggio', 'nessun avversario ha carte in mano');
    offri(
      s,
      {
        giocatore: g,
        tipo: 'avversario',
        azione: 'sabotaggio',
        titolo: 'Sabotaggio: quale avversario scarta 1 carta a caso?',
        opzioni: avv.map((o) => opzioneAvversario(s, o)),
      },
      true,
    );
  },

  penale(s, g) {
    const idx = s.inGioco.map((_, i) => i).filter((i) => forza(s.inGioco[i], g) === 0 && canAddArmy(s, i, g, false));
    if (!idx.length) return fallisce(s, 'Colonia penale', 'nessun pianeta dove non sei presente può ricevere una tua armata');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianeta',
      azione: 'piazza',
      titolo: 'Colonia penale: su quale pianeta piazzi 1 armata?',
      opzioni: idx.map((i) => opzionePianeta(s, i)),
      ctx: { carta: 'Colonia penale' },
    });
  },

  esproprio(s, g) {
    const opz: ChoiceOption[] = [];
    s.inGioco.forEach((pip, i) => {
      if (!presente(pip, g) || !canAddArmy(s, i, g, false)) return;
      for (const o of avversari(s, g)) {
        if (armateDi(pip, o) >= 1)
          opz.push({
            etichetta: `${nomePianeta(pip.planetId)}: togli 1 armata a ${nome(s, o)} e piazzane 1 tua`,
            dati: { idx: i, g: o },
          });
      }
    });
    if (!opz.length) return fallisce(s, 'Espropriazione', 'nessun pianeta adatto');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianetaAvversario',
      azione: 'esproprio',
      titolo: 'Espropriazione: dove sostituisci un’armata avversaria con una tua?',
      opzioni: opz,
    });
  },

  rivolta(s, g) {
    const idx = s.inGioco.map((_, i) => i).filter((i) => armateTotali(s.inGioco[i]) > 0);
    if (!idx.length) return fallisce(s, 'Rivolta coloniale', 'non ci sono armate su nessun pianeta');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianeta',
      azione: 'rivolta',
      titolo: 'Rivolta coloniale: su quale pianeta tutte le armate tornano ai proprietari?',
      opzioni: idx.map((i) => opzionePianeta(s, i)),
    });
  },

  trattato(s, g) {
    if (!s.giocatori[g].mano.length) return fallisce(s, 'Trattato segreto', 'non hai carte da scambiare');
    const avv = avversari(s, g).filter((o) => s.giocatori[o].mano.length > 0);
    if (!avv.length) return fallisce(s, 'Trattato segreto', 'nessun avversario ha carte in mano');
    offri(
      s,
      {
        giocatore: g,
        tipo: 'avversario',
        azione: 'trattato',
        titolo: 'Trattato segreto: con quale avversario scambi 1 carta a caso?',
        opzioni: avv.map((o) => opzioneAvversario(s, o)),
      },
      true,
    );
  },
};

// ---------- risoluzione delle scelte ----------

export const HANDLERS: Record<string, Handler> = {
  mossaExtra(s, c, dati: { mosse: Move[] }) {
    const ctx = c.ctx as { carta: string; kinds: MoveKind[]; poiPesca?: boolean };
    dati.mosse.forEach((m, i) => applicaMossa(s, m, ctx.kinds[i] ?? ctx.kinds[0]));
    const fin = dati.mosse[dati.mosse.length - 1];
    log(s, `${ctx.carta}: ${trackDef(fin.tracciato).nome} ${dati.mosse[0].da}→${fin.a}.`, 'azione');
    if (ctx.poiPesca) prepend(s, { k: 'pesca', g: c.giocatore, n: 1 });
  },

  crisi(s, c, dati: { tracciato: TrackId }) {
    s.bloccoTracciati.push({ tracciato: dati.tracciato, proprietario: c.giocatore });
    log(
      s,
      `Crisi di governo: il tracciato ${trackDef(dati.tracciato).nome} è bloccato fino all'inizio del prossimo turno di ${nome(s, c.giocatore)}.`,
      'azione',
    );
  },

  piazza(s, c, dati: { idx: number }) {
    aggiungiArmata(s, dati.idx, c.giocatore);
    const carta = (c.ctx as { carta: string }).carta;
    log(s, `${carta}: ${nome(s, c.giocatore)} piazza 1 armata su ${nomePianeta(s.inGioco[dati.idx].planetId)}.`, 'azione');
  },

  truppeDa(s, c, dati: { idx: number }) {
    const dest = destinazioniTruppe(s, c.giocatore, dati.idx);
    setChoice(s, {
      giocatore: c.giocatore,
      tipo: 'pianeta',
      azione: 'truppeA',
      titolo: `Trasferimento di truppe: dove va l'armata che lascia ${nomePianeta(s.inGioco[dati.idx].planetId)}?`,
      opzioni: dest.map((i) => opzionePianeta(s, i)),
      ctx: { da: dati.idx },
    });
  },

  truppeA(s, c, dati: { idx: number }) {
    const da = (c.ctx as { da: number }).da;
    rimuoviArmata(s, da, c.giocatore);
    aggiungiArmata(s, dati.idx, c.giocatore);
    log(
      s,
      `Trasferimento di truppe: ${nome(s, c.giocatore)} sposta 1 armata da ${nomePianeta(s.inGioco[da].planetId)} a ${nomePianeta(s.inGioco[dati.idx].planetId)}.`,
      'azione',
    );
  },

  spionaggio(s, c, dati: { g: number }) {
    const g = c.giocatore;
    log(s, `Spionaggio: ${nome(s, g)} guarda la mano di ${nome(s, dati.g)} (${s.giocatori[dati.g].mano.length} carte).`, 'azione');
    if (s.giocatori[g].bot) {
      prepend(s, { k: 'pesca', g, n: 1 });
      return;
    }
    setChoice(s, {
      giocatore: g,
      tipo: 'info',
      azione: 'spionaggioVisto',
      titolo: `Spionaggio: la mano di ${nome(s, dati.g)}`,
      testo: s.giocatori[dati.g].mano.length ? undefined : 'La sua mano è vuota.',
      mostraCarte: s.giocatori[dati.g].mano.slice(),
      opzioni: [{ etichetta: 'Ho visto: pesca 1 carta', dati: {} }],
    });
  },

  spionaggioVisto(s, c) {
    prepend(s, { k: 'pesca', g: c.giocatore, n: 1 });
  },

  elezioni(s, _c, dati: { tracciato: TrackId }) {
    const prima = s.tracciati[dati.tracciato];
    s.tracciati[dati.tracciato] = 3;
    log(s, `Elezioni anticipate: ${trackDef(dati.tracciato).nome} ${prima}→3.`, 'azione');
  },

  embargo(s, c, dati: { g: number }) {
    s.giocatori[dati.g].saltaPesca = true;
    log(s, `Embargo: ${nome(s, dati.g)} non pescherà nel suo prossimo turno (scelto da ${nome(s, c.giocatore)}).`, 'azione');
  },

  alleanza(s, c, dati: { g: number }) {
    log(s, `Alleanza fragile: anche ${nome(s, dati.g)} pesca 1 carta (scelto da ${nome(s, c.giocatore)}).`, 'azione');
    prepend(s, { k: 'pesca', g: dati.g, n: 1 });
  },

  ritirata(s, c, dati: { idx: number; g: number }) {
    rimuoviArmata(s, dati.idx, dati.g);
    log(
      s,
      `Ritirata forzata: ${nome(s, c.giocatore)} rimanda a ${nome(s, dati.g)} 1 armata da ${nomePianeta(s.inGioco[dati.idx].planetId)}.`,
      'azione',
    );
  },

  colpo(s, _c, dati: { i: TrackId; j: TrackId }) {
    const a = s.tracciati[dati.i];
    const b = s.tracciati[dati.j];
    s.tracciati[dati.i] = b;
    s.tracciati[dati.j] = a;
    log(
      s,
      `Colpo di stato: ${trackDef(dati.i).nome} ${a}→${b}, ${trackDef(dati.j).nome} ${b}→${a}.`,
      'azione',
    );
  },

  esplorativa(s, c, dati: { carta: string }) {
    const carte = (c.ctx as { carte: string[] }).carte;
    const p = s.giocatori[c.giocatore];
    p.mano.push(dati.carta);
    p.pescateQuestoTurno.push(dati.carta);
    for (const x of carte) if (x !== dati.carta) s.scartiCarte.push(x);
    log(s, `Missione esplorativa: ${p.nome} tiene 1 carta e ne scarta ${carte.length - 1}.`, 'azione');
    prepend(s, { k: 'limite', g: c.giocatore });
  },

  censimento(s, _c, dati: { slot: number }) {
    const id = s.mercato[dati.slot]!;
    s.scartiPianeti.push(id);
    log(s, `Censimento galattico: esce dal Mercato ${nomePianeta(id)}.`, 'azione');
    riempiSlot(s, dati.slot);
  },

  sabotaggio(s, c, dati: { g: number }) {
    const o = s.giocatori[dati.g];
    const carta = o.mano[randInt(s, o.mano.length)];
    togliDallaMano(s, dati.g, carta);
    s.scartiCarte.push(carta);
    log(s, `Sabotaggio: ${o.nome} scarta 1 carta a caso (scelto da ${nome(s, c.giocatore)}).`, 'azione');
  },

  esproprio(s, c, dati: { idx: number; g: number }) {
    rimuoviArmata(s, dati.idx, dati.g);
    aggiungiArmata(s, dati.idx, c.giocatore);
    log(
      s,
      `Espropriazione: su ${nomePianeta(s.inGioco[dati.idx].planetId)} ${nome(s, c.giocatore)} sostituisce 1 armata di ${nome(s, dati.g)} con una propria.`,
      'azione',
    );
  },

  rivolta(s, _c, dati: { idx: number }) {
    const pip = s.inGioco[dati.idx];
    for (const [g, n] of Object.entries(pip.armate)) s.giocatori[Number(g)].riservaArmate += n;
    const tot = armateTotali(pip);
    pip.armate = {};
    log(
      s,
      `Rivolta coloniale: ${tot} armate lasciano ${nomePianeta(pip.planetId)} e tornano ai proprietari; il controllo torna a ${nome(s, pip.fondatore)}.`,
      'azione',
    );
  },

  trattato(s, c, dati: { g: number }) {
    const io = s.giocatori[c.giocatore];
    const lui = s.giocatori[dati.g];
    const mia = io.mano[randInt(s, io.mano.length)];
    const sua = lui.mano[randInt(s, lui.mano.length)];
    togliDallaMano(s, c.giocatore, mia);
    togliDallaMano(s, dati.g, sua);
    io.mano.push(sua);
    io.pescateQuestoTurno.push(sua);
    lui.mano.push(mia);
    log(s, `Trattato segreto: ${io.nome} e ${lui.nome} si scambiano 1 carta a caso.`, 'azione');
  },
};
