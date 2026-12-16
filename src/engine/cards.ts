// Effetti delle carte SUBITO (SPEC §8). Ogni effetto termina sempre: se non ha bersagli validi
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
  pescaCarte,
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
  controllatiCon,
  forza,
  giocatoreDopo,
  mosseBase,
  mosseLegali,
  pianetiControllati,
  presente,
  slotColonizzabili,
  tracciatoBloccato,
} from './rules';
import { TRACK_IDS } from './types';
import type { Choice, ChoiceOption, GameState, Level, Move, Tracciati, TrackId } from './types';

type Fx = (s: GameState, g: number, carta?: string) => void;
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

const tracciatiLiberi = (s: GameState): TrackId[] => TRACK_IDS.filter((t) => !tracciatoBloccato(s, t));

/** Scelta fra Configurazioni alternative (Radicalizzazione, Rimpasto, Ribaltone): non sono mosse. */
function sceltaConfigurazione(
  s: GameState,
  g: number,
  carta: string,
  titolo: string,
  opzioni: { etichetta: string; tracciati: Tracciati }[],
): void {
  setChoice(s, {
    giocatore: g,
    tipo: 'configurazione',
    azione: 'configurazione',
    titolo,
    testo: 'Non è una mossa: non conta per il divieto d’inversione.',
    opzioni: opzioni.map((o) => ({ etichetta: o.etichetta, dati: { tracciati: o.tracciati, descrizione: o.etichetta } })),
    ctx: { carta },
  });
}

/** Piazza `resto` armate una alla volta (Caserme), su pianeti dove `g` è presente se `soloPresente`. */
function piazzaMulti(s: GameState, g: number, carta: string, resto: number, soloPresente: boolean): void {
  const idx = s.inGioco
    .map((_, i) => i)
    .filter((i) => (!soloPresente || presente(s.inGioco[i], g)) && canAddArmy(s, i, g, false));
  if (!idx.length) return fallisce(s, carta, 'nessun pianeta può ricevere un’altra tua armata');
  setChoice(s, {
    giocatore: g,
    tipo: 'pianeta',
    azione: 'piazzaMulti',
    titolo: `${carta}: dove piazzi 1 armata? (${resto === 1 ? 'ultima' : `ancora ${resto}`})`,
    opzioni: idx.map((i) => opzionePianeta(s, i)),
    ctx: { carta, resto, soloPresente },
  });
}

/** Veto: un blocco di tracciato alla volta, finché ne restano. */
function sceltaVeto(s: GameState, g: number, resto: number): void {
  const liberi = tracciatiLiberi(s);
  if (!liberi.length) return fallisce(s, 'Veto', 'tutti i tracciati sono già bloccati');
  setChoice(s, {
    giocatore: g,
    tipo: 'tracciato',
    azione: 'veto',
    titolo: `Veto: quale tracciato blocchi? (${resto === 1 ? 'ultimo' : `ancora ${resto}`})`,
    testo: "Nessuno potrà muoverne l'indicatore fino all'inizio del tuo prossimo turno (tu compreso).",
    opzioni: liberi.map((t) => ({ etichetta: `${trackDef(t).nome} (livello ${s.tracciati[t]})`, dati: { tracciato: t } })),
    ctx: { resto },
  });
}

/** Una carta a caso passa dalla mano di `da` a quella di `a` (non rivelabile in questo turno). */
function prendiCartaACaso(s: GameState, a: number, da: number): void {
  const mano = s.giocatori[da].mano;
  const c = mano[randInt(s, mano.length)];
  togliDallaMano(s, da, c);
  s.giocatori[a].mano.push(c);
  s.giocatori[a].pescateQuestoTurno.push(c);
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
    if (s.sfiduciaAttiva) return fallisce(s, 'Doppio mandato', 'la Mozione di sfiducia vieta le azioni di plancia in questo turno');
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
  // ---------- carte dell'espansione (SPEC §8.1) ----------

  radicale(s, g) {
    const opz: { etichetta: string; tracciati: Tracciati }[] = [];
    for (const t of tracciatiLiberi(s)) {
      const v = s.tracciati[t];
      for (const fin of [1, 5] as const)
        if (v !== fin && Math.abs(v - fin) <= 2)
          opz.push({ etichetta: `${trackDef(t).nome} ${v} → ${fin}`, tracciati: { ...s.tracciati, [t]: fin } });
    }
    if (!opz.length) return fallisce(s, 'Radicalizzazione', 'nessun indicatore libero è abbastanza vicino a un estremo');
    sceltaConfigurazione(s, g, 'Radicalizzazione', 'Radicalizzazione: quale indicatore porti a un estremo?', opz);
  },

  rimpasto(s, g) {
    const liberi = tracciatiLiberi(s);
    const opz: { etichetta: string; tracciati: Tracciati }[] = [];
    for (const su of liberi)
      for (const giu of liberi) {
        const a = s.tracciati[su];
        const b = s.tracciati[giu];
        if (su === giu || a >= 5 || b <= 1) continue;
        opz.push({
          etichetta: `▲ ${trackDef(su).nome} ${a} → ${a + 1} · ▼ ${trackDef(giu).nome} ${b} → ${b - 1}`,
          tracciati: { ...s.tracciati, [su]: (a + 1) as Level, [giu]: (b - 1) as Level },
        });
      }
    if (!opz.length) return fallisce(s, 'Rimpasto', 'non ci sono due indicatori liberi da spostare');
    sceltaConfigurazione(s, g, 'Rimpasto', 'Rimpasto: quale indicatore alzi e quale abbassi?', opz);
  },

  polarizzazione(s, g) {
    const adatti = tracciatiLiberi(s).filter((t) => s.tracciati[t] === 2 || s.tracciati[t] === 4);
    if (!adatti.length) return fallisce(s, 'Polarizzazione', 'nessun indicatore libero è a livello 2 o 4');
    const estremo = (t: TrackId) => (s.tracciati[t] === 2 ? 1 : 5) as Level;
    const passo = (t: TrackId) => `${trackDef(t).nome} ${s.tracciati[t]} → ${estremo(t)}`;
    const opz = [
      ...adatti.map((t) => ({ etichetta: passo(t), tracciati: { ...s.tracciati, [t]: estremo(t) } })),
      ...adatti.flatMap((a, i) =>
        adatti.slice(i + 1).map((b) => ({
          etichetta: `${passo(a)} · ${passo(b)}`,
          tracciati: { ...s.tracciati, [a]: estremo(a), [b]: estremo(b) },
        })),
      ),
    ];
    sceltaConfigurazione(s, g, 'Polarizzazione', 'Polarizzazione: quali indicatori porti all’estremo?', opz);
  },

  ribaltone(s, g) {
    const opz = tracciatiLiberi(s)
      .filter((t) => s.tracciati[t] !== 3)
      .map((t) => {
        const v = s.tracciati[t];
        return { etichetta: `${trackDef(t).nome} ${v} → ${6 - v}`, tracciati: { ...s.tracciati, [t]: (6 - v) as Level } };
      });
    if (!opz.length) return fallisce(s, 'Ribaltone', 'tutti gli indicatori liberi sono al livello 3');
    sceltaConfigurazione(s, g, 'Ribaltone', 'Ribaltone: quale indicatore capovolgi?', opz);
  },

  lobby(s, g) {
    const opz: ChoiceOption[] = [];
    for (const t of tracciatiLiberi(s)) {
      if (s.lobby.some((l) => l.tracciato === t)) continue;
      for (const direzione of [1, -1] as const)
        opz.push({
          etichetta: `${trackDef(t).nome} solo ${direzione === 1 ? '▲ verso l’alto' : '▼ verso il basso'} (ora ${s.tracciati[t]})`,
          dati: { tracciato: t, direzione },
        });
    }
    if (!opz.length) return fallisce(s, 'Lobby', 'nessun tracciato libero');
    setChoice(s, {
      giocatore: g,
      tipo: 'tracciato',
      azione: 'lobby',
      titolo: 'Lobby: quale tracciato potrà muoversi in un solo senso?',
      testo: 'Vale per tutti, te compreso, fino all’inizio del tuo prossimo turno.',
      opzioni: opz,
    });
  },

  prelazione(s, g) {
    if (s.giocatori[g].riservaOmini <= 0) return fallisce(s, 'Prelazione', 'non hai più omini');
    const slot = slotColonizzabili(s, g);
    if (!slot.length) return fallisce(s, 'Prelazione', 'nessuna tessera del Mercato combacia con la Configurazione');
    offri(
      s,
      {
        giocatore: g,
        tipo: 'slotMercato',
        azione: 'prelazione',
        titolo: 'Prelazione: quale tessera colonizzi subito?',
        testo: 'Non conta come azione di plancia: la tua resta disponibile in Fase B.',
        opzioni: slot.map((i) => {
          const p = planetDef(s.mercato[i]!);
          return { etichetta: `${p.nome} (${p.pv} PV)`, dati: { slot: i } };
        }),
      },
      true,
    );
  },

  investimenti(s) {
    s.investimentiAttivi = true;
    log(s, 'Investimenti: se in questo turno colonizzi, peschi 2 carte.');
  },

  accademia(s, g) {
    const n = Math.min(2, controllatiCon(s, g, 'SCI').length);
    if (!n) return fallisce(s, 'Accademia delle scienze', 'non controlli Pianeti con un requisito SCI');
    s.mosseRimaste += n;
    log(s, `Accademia delle scienze: in questo turno ${s.mosseRimaste} movimenti politici.`);
  },

  leva(s, g) {
    const idx = s.inGioco
      .map((_, i) => i)
      .filter((i) => s.inGioco[i].fondatore === g && armateDi(s.inGioco[i], g) === 0)
      .sort((a, b) => planetDef(s.inGioco[b].planetId).pv - planetDef(s.inGioco[a].planetId).pv);
    const presi: string[] = [];
    for (const i of idx) {
      if (presi.length >= 3) break;
      if (!canAddArmy(s, i, g, false)) continue;
      aggiungiArmata(s, i, g);
      presi.push(nomePianeta(s.inGioco[i].planetId));
    }
    if (!presi.length) return fallisce(s, 'Leva di massa', 'nessun pianeta che hai fondato può ricevere un’armata');
    log(s, `Leva di massa: ${nome(s, g)} piazza 1 armata su ${presi.join(', ')}.`, 'azione');
  },

  caserme(s, g) {
    const n = Math.min(2, controllatiCon(s, g, 'MIL').length);
    if (!n) return fallisce(s, 'Caserme', 'non controlli Pianeti con un requisito MIL');
    piazzaMulti(s, g, 'Caserme', n, true);
  },

  sbarco(s, g) {
    const idx = s.inGioco.map((_, i) => i).filter((i) => forza(s.inGioco[i], g) === 0 && canAddArmy(s, i, g, false));
    if (!idx.length) return fallisce(s, 'Sbarco', 'nessun pianeta dove non sei presente può ricevere armate');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianeta',
      azione: 'sbarco',
      titolo: 'Sbarco: su quale pianeta piazzi 2 armate?',
      opzioni: idx.map((i) => opzionePianeta(s, i)),
    });
  },

  resistenza(s, g) {
    const idx = s.inGioco
      .map((_, i) => i)
      .filter((i) => s.inGioco[i].fondatore === g && avversari(s, g).some((o) => armateDi(s.inGioco[i], o) >= 1));
    if (!idx.length) return fallisce(s, 'Resistenza', 'nessun avversario ha armate sui pianeti che hai fondato');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianeta',
      azione: 'resistenza',
      titolo: 'Resistenza: su quale pianeta ogni avversario rimette 1 armata in riserva?',
      opzioni: idx.map((i) => opzionePianeta(s, i)),
    });
  },

  assedio(s, g) {
    const idx = s.inGioco.map((_, i) => i).filter((i) => !s.assedio.some((a) => a.planetId === s.inGioco[i].planetId));
    if (!idx.length) return fallisce(s, 'Assedio', 'non ci sono pianeti in gioco da assediare');
    setChoice(s, {
      giocatore: g,
      tipo: 'pianeta',
      azione: 'assedio',
      titolo: 'Assedio: su quale pianeta nessuno potrà piazzare armate?',
      testo: 'Vale per tutti, te compreso, fino all’inizio del tuo prossimo turno.',
      opzioni: idx.map((i) => opzionePianeta(s, i)),
    });
  },

  carestia(s, g) {
    const colpiti = avversari(s, g).filter((o) => s.giocatori[o].mano.length >= 2);
    if (!colpiti.length) return fallisce(s, 'Carestia', 'nessun avversario ha almeno 2 carte in mano');
    for (const o of colpiti) {
      const mano = s.giocatori[o].mano;
      const c = mano[randInt(s, mano.length)];
      togliDallaMano(s, o, c);
      s.scartiCarte.push(c);
    }
    log(s, `Carestia: ${colpiti.map((o) => nome(s, o)).join(', ')} ${colpiti.length === 1 ? 'scarta' : 'scartano'} 1 carta a caso.`, 'azione');
  },

  censura(s, g) {
    s.censura = { proprietario: g };
    log(s, `Censura: fino all'inizio del prossimo turno di ${nome(s, g)} nessun altro può rivelare carte.`, 'azione');
  },

  mercatonero(s, g) {
    const prese = pescaCarte(s, g, 2);
    if (prese.length) log(s, `${nome(s, g)} pesca ${prese.length === 1 ? '1 carta' : '2 carte'} al Mercato nero.`);
    const mano = s.giocatori[g].mano;
    if (!mano.length) return fallisce(s, 'Mercato nero', 'non hai carte da scartare');
    setChoice(s, {
      giocatore: g,
      tipo: 'scarto',
      azione: 'mercatonero',
      titolo: 'Mercato nero: scarta 1 carta dalla mano',
      opzioni: mano.map((c) => ({ etichetta: nomeCarta(c), dettaglio: cardDef(c).testo, dati: { carta: c } })),
    });
  },

  archivi(s, g, carta) {
    const scarti = s.scartiCarte.filter((c) => c !== carta);
    if (!scarti.length) return fallisce(s, 'Archivi imperiali', 'gli scarti sono vuoti');
    setChoice(s, {
      giocatore: g,
      tipo: 'carta',
      azione: 'archivi',
      titolo: 'Archivi imperiali: quale carta degli scarti riprendi in mano?',
      opzioni: scarti.map((c) => ({ etichetta: nomeCarta(c), dettaglio: cardDef(c).testo, dati: { carta: c } })),
    });
  },

  profonda(s) {
    const slot = s.mercato
      .map((id, i) => (id ? i : -1))
      .filter((i) => i >= 0)
      .sort((a, b) => planetDef(s.mercato[a]!).pv - planetDef(s.mercato[b]!).pv || a - b)[0];
    if (slot === undefined) return fallisce(s, 'Esplorazione profonda', 'il Mercato è vuoto');
    const k = s.mazzoPianeti.findIndex((id) => planetDef(id).pv >= 4);
    if (k < 0) return fallisce(s, 'Esplorazione profonda', 'nel mazzo Pianeti non ci sono tessere da 4-5 PV');
    const [nuova] = s.mazzoPianeti.splice(k, 1);
    const vecchia = s.mercato[slot]!;
    s.scartiPianeti.push(vecchia);
    s.mercato[slot] = nuova;
    log(s, `Esplorazione profonda: esce dal Mercato ${nomePianeta(vecchia)}, entra ${nomePianeta(nuova)} (${planetDef(nuova).pv} PV).`, 'azione');
  },

  tributo(s, g) {
    const mie = pianetiControllati(s, g).length;
    const da = avversari(s, g).filter((o) => pianetiControllati(s, o).length > mie && s.giocatori[o].mano.length > 0);
    if (!da.length) return fallisce(s, 'Tributo', 'nessun avversario che controlla più pianeti di te ha carte in mano');
    for (const o of da) prendiCartaACaso(s, g, o);
    log(s, `Tributo: ${da.map((o) => nome(s, o)).join(', ')} ${da.length === 1 ? 'dà' : 'danno'} 1 carta a caso a ${nome(s, g)}.`, 'azione');
    prepend(s, { k: 'limite', g });
  },

  furto(s, g) {
    const avv = avversari(s, g).filter((o) => s.giocatori[o].mano.length > 0);
    if (!avv.length) return fallisce(s, 'Furto di segreti', 'nessun avversario ha carte in mano');
    offri(
      s,
      {
        giocatore: g,
        tipo: 'avversario',
        azione: 'furto',
        titolo: 'Furto di segreti: a quale avversario prendi 1 carta a caso?',
        opzioni: avv.map((o) => opzioneAvversario(s, o)),
      },
      true,
    );
  },

  amnistia(s) {
    const finiti: string[] = [];
    if (s.bloccoTracciati.length) finiti.push('blocchi dei tracciati');
    if (s.bloccoNavale) finiti.push('Blocco navale');
    if (s.lobby.length) finiti.push('Lobby');
    if (s.assedio.length) finiti.push('Assedio');
    if (s.censura) finiti.push('Censura');
    if (s.esclusiva.length) finiti.push('Concessione esclusiva');
    if (s.giocatori.some((p) => p.saltaPesca)) finiti.push('Embargo');
    if (s.sfiduciaAttiva || s.giocatori.some((p) => p.saltaAzioni)) finiti.push('Mozione di sfiducia');
    if (s.ostruzionismoAttivo || s.giocatori.some((p) => p.unaMossa)) finiti.push('Ostruzionismo');
    if (!finiti.length) return fallisce(s, 'Amnistia', 'non ci sono effetti in corso');
    s.bloccoTracciati = [];
    s.bloccoNavale = null;
    s.lobby = [];
    s.assedio = [];
    s.censura = null;
    s.esclusiva = [];
    for (const p of s.giocatori) {
      p.saltaPesca = false;
      p.saltaAzioni = false;
      p.unaMossa = false;
    }
    // gli effetti già in corso nel turno di chi rivela finiscono anche loro
    if (s.sfiduciaAttiva) {
      s.sfiduciaAttiva = false;
      s.azioniPlanciaMax = Math.max(s.azioniPlanciaMax, 1);
    }
    if (s.ostruzionismoAttivo) {
      s.ostruzionismoAttivo = false;
      s.mosseRimaste += 1;
    }
    log(s, `Amnistia: finiscono ${finiti.join(', ')}.`, 'azione');
  },

  sfiducia(s, g) {
    offri(
      s,
      {
        giocatore: g,
        tipo: 'avversario',
        azione: 'sfiducia',
        titolo: 'Mozione di sfiducia: quale avversario non farà azioni di plancia nel suo prossimo turno?',
        opzioni: avversari(s, g).map((o) => opzioneAvversario(s, o)),
      },
      true,
    );
  },

  ostruzionismo(s, g) {
    const o = giocatoreDopo(s);
    if (o === null || o === g) return fallisce(s, 'Ostruzionismo', 'dopo di te non gioca un avversario');
    s.giocatori[o].unaMossa = true;
    log(s, `Ostruzionismo: nel suo prossimo turno ${nome(s, o)} avrà 1 solo movimento politico.`, 'azione');
  },

  terraformazione(s, g, carta) {
    const idx = s.inGioco.map((_, i) => i).filter((i) => pianetiControllati(s, g).includes(s.inGioco[i]));
    if (!idx.length) {
      if (carta) s.scartiCarte.push(carta);
      return fallisce(s, 'Terraformazione', 'non controlli nessun pianeta');
    }
    setChoice(s, {
      giocatore: g,
      tipo: 'pianeta',
      azione: 'terraformazione',
      titolo: 'Terraformazione: sotto quale pianeta metti la carta?',
      testo: 'A fine partita quel pianeta varrà 2 PV in più per chi lo controlla.',
      opzioni: idx.map((i) => opzionePianeta(s, i)),
      // la carta resta «in sospeso» nella scelta finché non va sotto il pianeta
      ctx: { carte: carta ? [carta] : [] },
    });
  },

  borsa(s, g) {
    const n = Math.min(2, controllatiCon(s, g, 'ECO').length);
    if (!n) return fallisce(s, 'Borsa galattica', 'non controlli Pianeti con un requisito ECO');
    prepend(s, { k: 'pesca', g, n });
  },

  veto(s, g) {
    const n = Math.min(2, controllatiCon(s, g, 'DIP').length);
    if (!n) return fallisce(s, 'Veto', 'non controlli Pianeti con un requisito DIP');
    sceltaVeto(s, g, n);
  },

  mecenatismo(s, g) {
    log(s, `${nome(s, g)} tiene «Mecenatismo» scoperto davanti a sé: a fine partita 1 PV per ogni pianeta CUL che controlla (al massimo 3).`);
  },

  esclusiva(s, g) {
    const slot = s.mercato
      .map((id, i) => (id && !s.esclusiva.some((e) => e.planetId === id) ? i : -1))
      .filter((i) => i >= 0);
    if (!slot.length) return fallisce(s, 'Concessione esclusiva', 'nessuna tessera del Mercato è libera');
    setChoice(s, {
      giocatore: g,
      tipo: 'slotMercato',
      azione: 'esclusiva',
      titolo: 'Concessione esclusiva: quale tessera riservi a te?',
      testo: 'Fino all’inizio del tuo prossimo turno nessun avversario potrà colonizzarla.',
      opzioni: slot.map((i) => {
        const p = planetDef(s.mercato[i]!);
        return { etichetta: `${p.nome} (${p.pv} PV)`, dati: { slot: i } };
      }),
    });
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

  // ---------- carte dell'espansione ----------

  configurazione(s, c, dati: { tracciati: Tracciati; descrizione: string }) {
    s.tracciati = { ...dati.tracciati };
    log(s, `${(c.ctx as { carta: string }).carta}: ${dati.descrizione}.`, 'azione');
  },

  lobby(s, c, dati: { tracciato: TrackId; direzione: 1 | -1 }) {
    s.lobby.push({ tracciato: dati.tracciato, direzione: dati.direzione, proprietario: c.giocatore });
    log(
      s,
      `Lobby: fino all'inizio del prossimo turno di ${nome(s, c.giocatore)} ${trackDef(dati.tracciato).nome} può solo ${dati.direzione === 1 ? 'salire' : 'scendere'}.`,
      'azione',
    );
  },

  prelazione(s, c, dati: { slot: number }) {
    const g = c.giocatore;
    const id = s.mercato[dati.slot]!;
    s.inGioco.push({ planetId: id, fondatore: g, armate: {} });
    s.giocatori[g].riservaOmini -= 1;
    s.mercato[dati.slot] = null;
    log(s, `Prelazione: ${nome(s, g)} colonizza ${nomePianeta(id)} (${planetDef(id).pv} PV) e vi mette un omino.`, 'azione');
    riempiSlot(s, dati.slot);
  },

  piazzaMulti(s, c, dati: { idx: number }) {
    const ctx = c.ctx as { carta: string; resto: number; soloPresente: boolean };
    aggiungiArmata(s, dati.idx, c.giocatore);
    log(s, `${ctx.carta}: ${nome(s, c.giocatore)} piazza 1 armata su ${nomePianeta(s.inGioco[dati.idx].planetId)}.`, 'azione');
    if (ctx.resto > 1) piazzaMulti(s, c.giocatore, ctx.carta, ctx.resto - 1, ctx.soloPresente);
  },

  sbarco(s, c, dati: { idx: number }) {
    const g = c.giocatore;
    aggiungiArmata(s, dati.idx, g);
    const due = canAddArmy(s, dati.idx, g, false);
    if (due) aggiungiArmata(s, dati.idx, g);
    log(s, `Sbarco: ${nome(s, g)} piazza ${due ? '2 armate' : '1 armata'} su ${nomePianeta(s.inGioco[dati.idx].planetId)}.`, 'azione');
  },

  resistenza(s, c, dati: { idx: number }) {
    const pip = s.inGioco[dati.idx];
    const colpiti = avversari(s, c.giocatore).filter((o) => armateDi(pip, o) >= 1);
    for (const o of colpiti) rimuoviArmata(s, dati.idx, o);
    log(
      s,
      `Resistenza: su ${nomePianeta(pip.planetId)} ${colpiti.map((o) => nome(s, o)).join(', ')} ${colpiti.length === 1 ? 'rimette' : 'rimettono'} 1 armata in riserva.`,
      'azione',
    );
  },

  assedio(s, c, dati: { idx: number }) {
    const id = s.inGioco[dati.idx].planetId;
    s.assedio.push({ planetId: id, proprietario: c.giocatore });
    log(s, `Assedio: fino all'inizio del prossimo turno di ${nome(s, c.giocatore)} nessuno può piazzare armate su ${nomePianeta(id)}.`, 'azione');
  },

  mercatonero(s, c, dati: { carta: string }) {
    togliDallaMano(s, c.giocatore, dati.carta);
    s.scartiCarte.push(dati.carta);
    log(s, `Mercato nero: ${nome(s, c.giocatore)} scarta 1 carta.`, 'azione');
    prepend(s, { k: 'limite', g: c.giocatore });
  },

  archivi(s, c, dati: { carta: string }) {
    const p = s.giocatori[c.giocatore];
    s.scartiCarte.splice(s.scartiCarte.indexOf(dati.carta), 1);
    p.mano.push(dati.carta);
    p.pescateQuestoTurno.push(dati.carta);
    log(s, `Archivi imperiali: ${p.nome} riprende 1 carta dagli scarti.`, 'azione');
    prepend(s, { k: 'limite', g: c.giocatore });
  },

  furto(s, c, dati: { g: number }) {
    prendiCartaACaso(s, c.giocatore, dati.g);
    log(s, `Furto di segreti: ${nome(s, c.giocatore)} prende 1 carta a caso a ${nome(s, dati.g)}.`, 'azione');
    prepend(s, { k: 'limite', g: c.giocatore });
  },

  sfiducia(s, c, dati: { g: number }) {
    s.giocatori[dati.g].saltaAzioni = true;
    log(s, `Mozione di sfiducia: nel suo prossimo turno ${nome(s, dati.g)} non potrà fare azioni di plancia (scelto da ${nome(s, c.giocatore)}).`, 'azione');
  },

  terraformazione(s, c, dati: { idx: number }) {
    const carte = (c.ctx as { carte: string[] }).carte;
    const pip = s.inGioco[dati.idx];
    pip.carte = [...(pip.carte ?? []), ...carte];
    log(s, `Terraformazione: ${nomePianeta(pip.planetId)} varrà 2 PV in più per chi lo controlla a fine partita.`, 'azione');
  },

  veto(s, c, dati: { tracciato: TrackId }) {
    s.bloccoTracciati.push({ tracciato: dati.tracciato, proprietario: c.giocatore });
    log(s, `Veto: il tracciato ${trackDef(dati.tracciato).nome} è bloccato fino all'inizio del prossimo turno di ${nome(s, c.giocatore)}.`, 'azione');
    const resto = (c.ctx as { resto: number }).resto;
    if (resto > 1) sceltaVeto(s, c.giocatore, resto - 1);
  },

  esclusiva(s, c, dati: { slot: number }) {
    const id = s.mercato[dati.slot]!;
    s.esclusiva.push({ planetId: id, proprietario: c.giocatore });
    log(s, `Concessione esclusiva: fino all'inizio del prossimo turno di ${nome(s, c.giocatore)} solo lui può colonizzare ${nomePianeta(id)}.`, 'azione');
  },
};
