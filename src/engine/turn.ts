// Macchina a stati del turno (SPEC §6). API a comandi: applyCommand(state, command) → nuovo stato.

import { FX, HANDLERS, etichettaMossa, type Handler } from './cards';
import { cardDef, cardFx, planetDef } from './data';
import {
  aggiungiArmata,
  applicaMossa,
  descriviMossa,
  log,
  nome,
  nomeCarta,
  nomePianeta,
  pescaCarte,
  prepend,
  riempiSlot,
  setChoice,
  togliDallaMano,
} from './ops';
import { calcolaPunteggi } from './scoring';
import {
  LIMITE_MANO,
  canAddArmy,
  controllore,
  giocabile,
  riservataAdAltri,
  giocatoreDopo,
  mosseLegali,
  pianetiSchierabili,
  primoDelRound,
  slotColonizzabili,
  trovaMossa,
} from './rules';
import type { Command, GameState, Move, Task } from './types';

export class IllegalCommandError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IllegalCommandError';
  }
}

/** Chi deve agire adesso: il destinatario della scelta in sospeso, altrimenti il giocatore di turno. */
export function attore(s: GameState): number | null {
  if (s.fase === 'fine') return null;
  if (s.sceltaInSospeso) return s.sceltaInSospeso.giocatore;
  return s.turnoDi;
}

/** Vero se il giocatore di turno può ancora rivelare una carta (inizio turno, §5.3). */
export function puoRivelare(s: GameState): boolean {
  return (
    s.fase === 'A' &&
    !s.sceltaInSospeso &&
    s.finestraRivelazione &&
    !s.giocatori[s.turnoDi].haRivelatoQuestoTurno &&
    !censurato(s)
  );
}

/** Censura: il giocatore di turno non può rivelare carte. */
export function censurato(s: GameState): boolean {
  return !!s.censura && s.censura.proprietario !== s.turnoDi;
}

/** Carte SUBITO che restano scoperte davanti al giocatore invece di andare negli scarti. */
export const SCOPERTE = new Set(['segreto', 'mecenatismo']);

export function carteRivelabili(s: GameState): string[] {
  if (!puoRivelare(s)) return [];
  const p = s.giocatori[s.turnoDi];
  return p.mano.filter((c) => cardDef(c).tipo === 'subito' && !p.pescateQuestoTurno.includes(c));
}

// ---------- inizio turno ----------

export function startTurn(s: GameState): void {
  const g = s.turnoDi;
  const p = s.giocatori[g];
  if (g === primoDelRound(s))
    log(s, `Round ${s.round} di ${s.roundTotali}${s.rotazione ? `: comincia ${p.nome}` : ''}`, 'round');

  // scadono i blocchi di cui il giocatore di turno è proprietario
  const scaduti = s.bloccoTracciati.filter((b) => b.proprietario === g);
  if (scaduti.length) {
    s.bloccoTracciati = s.bloccoTracciati.filter((b) => b.proprietario !== g);
    for (const b of scaduti) log(s, `Termina la Crisi di governo: il tracciato ${b.tracciato} torna libero.`);
  }
  if (s.bloccoNavale && s.bloccoNavale.proprietario === g) {
    s.bloccoNavale = null;
    log(s, 'Termina il Blocco navale: in Fase B si può di nuovo schierare.');
  }
  for (const l of s.lobby.filter((x) => x.proprietario === g))
    log(s, `Termina la Lobby: il tracciato ${l.tracciato} può di nuovo muoversi nei due sensi.`);
  s.lobby = s.lobby.filter((x) => x.proprietario !== g);
  for (const a of s.assedio.filter((x) => x.proprietario === g))
    log(s, `Termina l'Assedio di ${nomePianeta(a.planetId)}.`);
  s.assedio = s.assedio.filter((x) => x.proprietario !== g);
  for (const e of s.esclusiva.filter((x) => x.proprietario === g))
    log(s, `Termina la Concessione esclusiva: ${nomePianeta(e.planetId)} è di nuovo colonizzabile da tutti.`);
  s.esclusiva = s.esclusiva.filter((x) => x.proprietario !== g);
  if (s.censura && s.censura.proprietario === g) {
    s.censura = null;
    log(s, 'Termina la Censura: tutti possono di nuovo rivelare carte.');
  }

  // azzeramento dei contatori PRIMA della rivelazione (così Congiuntura e Doppio mandato non si perdono)
  s.mosseRimaste = 2;
  s.mosseQuestoTurno = [];
  s.azioniPlanciaUsate = 0;
  s.azioniPlanciaMax = 1;
  s.corsaAlloSpazio = false;
  s.riformaInSospeso = false;
  s.sussidiAttivi = false;
  s.investimentiAttivi = false;
  s.sfiduciaAttiva = false;
  s.ostruzionismoAttivo = false;
  p.haRivelatoQuestoTurno = false;
  p.pescateQuestoTurno = [];
  s.fase = 'A';
  s.finestraRivelazione = true;
  log(s, `Turno di ${p.nome}.`, 'turno');
  if (p.unaMossa) {
    p.unaMossa = false;
    s.ostruzionismoAttivo = true;
    s.mosseRimaste = 1;
    log(s, `Ostruzionismo: in questo turno ${p.nome} ha 1 solo movimento politico.`, 'avviso');
  }
  if (p.saltaAzioni) {
    p.saltaAzioni = false;
    s.sfiduciaAttiva = true;
    s.azioniPlanciaMax = 0;
    log(s, `Mozione di sfiducia: in questo turno ${p.nome} non può fare azioni di plancia.`, 'avviso');
  }
  if (censurato(s)) log(s, `Censura: ${p.nome} non può rivelare carte in questo turno.`, 'avviso');
}

function entraFaseB(s: GameState): void {
  s.fase = 'B';
  s.finestraRivelazione = false;
  const g = s.turnoDi;
  if (s.azioniPlanciaUsate >= s.azioniPlanciaMax) {
    log(s, 'Fase B: nessuna azione di plancia disponibile in questo turno.', 'fase');
    return;
  }
  const col = slotColonizzabili(s, g).length;
  const sch = pianetiSchierabili(s, g).length;
  log(
    s,
    `Fase B: ${col} ${col === 1 ? 'tessera colonizzabile' : 'tessere colonizzabili'}, ${sch} ${sch === 1 ? 'pianeta' : 'pianeti'} dove schierare.`,
    'fase',
  );
}

// ---------- validazione ----------

/** Restituisce il motivo per cui il comando è illegale, oppure null se è legale. */
export function validateCommand(s: GameState, cmd: Command): string | null {
  if (s.fase === 'fine') return 'La partita è finita.';
  if (cmd.tipo === 'scegli') {
    const c = s.sceltaInSospeso;
    if (!c) return 'Non ci sono scelte in sospeso.';
    if (!Number.isInteger(cmd.valore) || cmd.valore < 0 || cmd.valore >= c.opzioni.length)
      return 'Opzione inesistente.';
    return null;
  }
  if (s.sceltaInSospeso) return 'Prima va risolta la scelta in sospeso.';
  if (s.coda.length) return 'Il motore sta ancora risolvendo un effetto.';
  const g = s.turnoDi;
  const p = s.giocatori[g];

  switch (cmd.tipo) {
    case 'rivela': {
      if (censurato(s)) return `Censura: fino al prossimo turno di ${s.giocatori[s.censura!.proprietario].nome} non puoi rivelare carte.`;
      if (!puoRivelare(s)) return 'Le carte si rivelano solo all’inizio del turno, una per turno.';
      if (!p.mano.includes(cmd.cartaId)) return 'La carta non è nella tua mano.';
      if (cardDef(cmd.cartaId).tipo !== 'subito') return 'Le carte FINE PARTITA non si giocano durante la partita.';
      if (p.pescateQuestoTurno.includes(cmd.cartaId)) return 'Una carta pescata in questo turno non è ancora rivelabile.';
      return null;
    }
    case 'muovi': {
      if (s.fase !== 'A') return 'I movimenti politici si fanno in Fase A.';
      if (s.mosseRimaste <= 0) return 'Non hai più movimenti.';
      if (cmd.direzione !== 1 && cmd.direzione !== -1) return 'Direzione non valida.';
      const { mosse } = mosseLegali(s);
      if (!trovaMossa(mosse, cmd.tracciato, cmd.direzione)) return 'Mossa illegale.';
      return null;
    }
    case 'coloniza': {
      if (s.fase !== 'B') return 'Si colonizza in Fase B.';
      if (s.azioniPlanciaUsate >= s.azioniPlanciaMax) return 'Hai già usato le azioni di plancia.';
      const id = s.mercato[cmd.slotMercato];
      if (!id) return 'Lo spazio del Mercato è vuoto.';
      if (!giocabile(planetDef(id), s.tracciati)) return 'La Configurazione non soddisfa i requisiti della tessera.';
      if (p.riservaOmini <= 0) return 'Non hai più omini.';
      if (riservataAdAltri(s, g, id)) return 'Questa tessera è riservata a un altro giocatore (Concessione esclusiva).';
      return null;
    }
    case 'schiera': {
      if (s.fase !== 'B') return 'Si schiera in Fase B.';
      if (s.azioniPlanciaUsate >= s.azioniPlanciaMax) return 'Hai già usato le azioni di plancia.';
      if (!s.inGioco[cmd.pianetaIndex]) return 'Pianeta inesistente.';
      if (!canAddArmy(s, cmd.pianetaIndex, g, true)) return 'Non puoi schierare un’armata su questo pianeta adesso.';
      return null;
    }
    case 'passaFaseB':
      return s.fase === 'B' ? null : 'Si può passare solo in Fase B.';
  }
  return 'Comando sconosciuto.';
}

// ---------- esecuzione ----------

export function applyCommand(state: GameState, cmd: Command): GameState {
  const err = validateCommand(state, cmd);
  if (err) throw new IllegalCommandError(err);
  const s = structuredClone(state);
  s.comandi += 1;
  esegui(s, cmd);
  drain(s);
  return s;
}

function esegui(s: GameState, cmd: Command): void {
  const g = s.turnoDi;
  const p = s.giocatori[g];
  switch (cmd.tipo) {
    case 'muovi': {
      const { mosse, eccezione } = mosseLegali(s);
      const m = trovaMossa(mosse, cmd.tracciato, cmd.direzione)!;
      if (eccezione)
        log(
          s,
          "Nessuna mossa rispetta il divieto d'inversione: per non bloccare il turno ogni mossa torna legale (eccezione dell'estremo).",
          'avviso',
        );
      applicaMossa(s, m, 'normale');
      s.mosseRimaste -= 1;
      s.finestraRivelazione = false;
      log(s, `${p.nome} muove ${descriviMossa(m)}.`, 'azione');
      return;
    }
    case 'rivela': {
      togliDallaMano(s, g, cmd.cartaId);
      p.haRivelatoQuestoTurno = true;
      s.finestraRivelazione = false;
      const fx = cardFx(cmd.cartaId);
      if (SCOPERTE.has(fx)) p.scoperte.push(cmd.cartaId);
      // Terraformazione decide da sé dove finisce la carta (sotto un pianeta, oppure negli scarti)
      else if (fx !== 'terraformazione') s.scartiCarte.push(cmd.cartaId);
      log(s, `${p.nome} rivela «${nomeCarta(cmd.cartaId)}»: ${cardDef(cmd.cartaId).testo}`, 'carta');
      prepend(s, { k: 'fx', fx, g, carta: cmd.cartaId });
      return;
    }
    case 'coloniza': {
      const id = s.mercato[cmd.slotMercato]!;
      s.inGioco.push({ planetId: id, fondatore: g, armate: {} });
      p.riservaOmini -= 1;
      s.azioniPlanciaUsate += 1;
      s.mercato[cmd.slotMercato] = null;
      log(s, `${p.nome} colonizza ${nomePianeta(id)} (${planetDef(id).pv} PV) e vi mette un omino.`, 'azione');
      if (s.corsaAlloSpazio) {
        s.corsaAlloSpazio = false;
        const idx = s.inGioco.length - 1;
        if (canAddArmy(s, idx, g, false)) {
          aggiungiArmata(s, idx, g);
          log(s, `Corsa allo spazio: ${p.nome} piazza subito 1 armata su ${nomePianeta(id)}.`, 'azione');
        } else log(s, 'Corsa allo spazio non ha effetto: nessuna armata disponibile.', 'avviso');
      }
      riempiSlot(s, cmd.slotMercato);
      if (s.investimentiAttivi) {
        s.investimentiAttivi = false;
        log(s, `Investimenti: ${p.nome} ha colonizzato e pesca 2 carte.`, 'azione');
        prepend(s, { k: 'pesca', g, n: 2 });
      }
      return;
    }
    case 'schiera': {
      const pip = s.inGioco[cmd.pianetaIndex];
      const prima = controllore(pip, s.giocatori.length);
      aggiungiArmata(s, cmd.pianetaIndex, g);
      s.azioniPlanciaUsate += 1;
      const dopo = controllore(pip, s.giocatori.length);
      const extra = prima !== dopo ? ` e ne prende il controllo (prima: ${nome(s, prima)})` : '';
      log(s, `${p.nome} schiera 1 armata su ${nomePianeta(pip.planetId)}${extra}.`, 'azione');
      return;
    }
    case 'passaFaseB':
      log(s, `${p.nome} chiude la Fase B.`);
      prepend(s, { k: 'chiudiB' });
      return;
    case 'scegli': {
      const c = s.sceltaInSospeso!;
      s.sceltaInSospeso = null;
      const h = TURN_HANDLERS[c.azione] ?? HANDLERS[c.azione];
      if (!h) throw new Error(`Nessun gestore per la scelta ${c.azione}`);
      h(s, c, c.opzioni[cmd.valore].dati);
      return;
    }
  }
}

/** Esegue i passi in coda finché serve una scelta o un comando del giocatore. */
export function drain(s: GameState): void {
  for (let guard = 0; guard < 10_000; guard++) {
    if (s.sceltaInSospeso || s.fase === 'fine') return;
    const t = s.coda.shift();
    if (t) {
      runTask(s, t);
      continue;
    }
    if (s.fase === 'A') {
      if (s.mosseRimaste <= 0) {
        entraFaseB(s);
        continue;
      }
      if (mosseLegali(s).mosse.length === 0) {
        log(s, 'Nessun indicatore può muoversi: la Fase A si chiude.', 'avviso');
        entraFaseB(s);
        continue;
      }
      return;
    }
    if (s.fase === 'B') {
      if (s.azioniPlanciaUsate >= s.azioniPlanciaMax) {
        s.coda.push({ k: 'chiudiB' });
        continue;
      }
      return;
    }
    return;
  }
  throw new Error('Il motore non converge: un effetto non termina.');
}

function runTask(s: GameState, t: Task): void {
  switch (t.k) {
    case 'fx': {
      const f = FX[t.fx];
      if (!f) throw new Error(`Effetto sconosciuto: ${t.fx}`);
      f(s, t.g, t.carta);
      return;
    }
    case 'pesca': {
      const prese = pescaCarte(s, t.g, t.n);
      if (prese.length)
        log(s, `${nome(s, t.g)} pesca ${prese.length === 1 ? '1 carta' : `${prese.length} carte`}.`);
      prepend(s, { k: 'limite', g: t.g });
      return;
    }
    case 'limite': {
      const p = s.giocatori[t.g];
      if (p.mano.length <= LIMITE_MANO) return;
      setChoice(s, {
        giocatore: t.g,
        tipo: 'scarto',
        azione: 'scarto',
        titolo: `Limite di mano: ${p.nome}, hai ${p.mano.length} carte. Scartane 1 coperta.`,
        opzioni: p.mano.map((c) => ({ etichetta: nomeCarta(c), dettaglio: cardDef(c).testo, dati: { carta: c } })),
      });
      return;
    }
    case 'chiudiB': {
      if (!s.riformaInSospeso) {
        prepend(s, { k: 'faseC' });
        return;
      }
      s.riformaInSospeso = false;
      const { mosse, eccezione } = mosseLegali(s);
      if (!mosse.length) {
        log(s, 'Riforma non ha effetto: nessun indicatore può muoversi.', 'avviso');
        prepend(s, { k: 'faseC' });
        return;
      }
      setChoice(s, {
        giocatore: s.turnoDi,
        tipo: 'mossa',
        azione: 'riforma',
        titolo: 'Riforma: muovi 1 indicatore di 1 livello',
        testo: 'Se dopo la mossa c’è un match, avrai una seconda azione di plancia.',
        opzioni: mosse.map((m) => ({ etichetta: etichettaMossa(m), dati: { mosse: [m] } })),
        ctx: { eccezione },
      });
      return;
    }
    case 'faseC': {
      s.fase = 'C';
      const p = s.giocatori[s.turnoDi];
      if (p.saltaPesca) {
        p.saltaPesca = false;
        log(s, `Embargo: ${p.nome} non pesca in questo turno.`, 'avviso');
        prepend(s, { k: 'sussidi' }, { k: 'fineTurno' });
      } else prepend(s, { k: 'pesca', g: s.turnoDi, n: 1 }, { k: 'sussidi' }, { k: 'fineTurno' });
      return;
    }
    case 'sussidi': {
      if (s.sussidiAttivi && s.azioniPlanciaUsate === 0) {
        log(s, `Sussidi: ${nome(s, s.turnoDi)} non ha fatto azioni di plancia e pesca 2 carte.`);
        prepend(s, { k: 'pesca', g: s.turnoDi, n: 2 });
      } else if (s.sussidiAttivi) log(s, 'Sussidi non ha effetto: in questo turno c’è stata un’azione di plancia.', 'avviso');
      s.sussidiAttivi = false;
      return;
    }
    case 'fineTurno':
      fineTurno(s);
      return;
  }
}

function fineTurno(s: GameState): void {
  const g = s.turnoDi;
  s.giocatori[g].mosseTurnoPrecedente = s.mosseQuestoTurno.slice();
  const dopo = giocatoreDopo(s);
  const next = (g + 1) % s.giocatori.length;
  if (next === primoDelRound(s)) s.round += 1;
  s.turnoDi = dopo ?? next;
  if (s.round > s.roundTotali) {
    s.round = s.roundTotali;
    s.fase = 'fine';
    s.finestraRivelazione = false;
    log(s, 'Fine della partita: si calcolano i punteggi.', 'fine');
    for (const r of calcolaPunteggi(s)) {
      const dett = r.voci.filter((v) => v.pv).map((v) => `${v.etichetta} ${v.pv}`).join(', ');
      log(s, `${r.posizione}º ${r.nome}: ${r.totale} PV (${dett || 'nessun punto'}).`, 'fine');
    }
    return;
  }
  startTurn(s);
}

// ---------- gestori delle scelte del turno ----------

const TURN_HANDLERS: Record<string, Handler> = {
  scarto(s, c, dati: { carta: string }) {
    togliDallaMano(s, c.giocatore, dati.carta);
    s.scartiCarte.push(dati.carta);
    log(s, `${nome(s, c.giocatore)} scarta 1 carta coperta per il limite di mano.`);
    prepend(s, { k: 'limite', g: c.giocatore });
  },

  riforma(s, c, dati: { mosse: Move[] }) {
    if ((c.ctx as { eccezione?: boolean })?.eccezione)
      log(s, "Riforma: nessuna mossa rispetta il divieto d'inversione, si applica l'eccezione dell'estremo.", 'avviso');
    const m = dati.mosse[0];
    applicaMossa(s, m, 'riforma');
    log(s, `Riforma: ${nome(s, c.giocatore)} muove ${descriviMossa(m)}.`, 'azione');
    const g = c.giocatore;
    if (s.sfiduciaAttiva) {
      log(s, 'Riforma: la Mozione di sfiducia vieta le azioni di plancia in questo turno.');
      prepend(s, { k: 'faseC' });
    } else if (slotColonizzabili(s, g).length || pianetiSchierabili(s, g).length) {
      s.azioniPlanciaMax += 1;
      s.fase = 'B';
      log(s, 'Riforma apre un match: torna la Fase B con un’azione di plancia in più.', 'fase');
    } else {
      log(s, 'Riforma: nessun match dopo la mossa.');
      prepend(s, { k: 'faseC' });
    }
  },
};
