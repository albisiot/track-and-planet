import { useState } from 'react';
import type { LivelloBot } from '../ai/bot';
import {
  COLORI_GIOCATORI,
  DIMENSIONE_MAZZO_RIDOTTO,
  descriviCarteDiPartenza,
  expandDeck,
  randomSeed,
  roundPerGiocatori,
  type GameConfig,
} from '../engine';
import { ColorDot } from './Pieces';
import { PRINT_AND_PLAY } from './printAndPlay';

export const VELOCITA_BOT = [
  { id: 'lenta', nome: 'Lenta', molt: 2 },
  { id: 'normale', nome: 'Normale', molt: 1 },
  { id: 'veloce', nome: 'Veloce', molt: 0.35 },
  { id: 'istantanea', nome: 'Istantanea', molt: 0 },
] as const;
export type Velocita = (typeof VELOCITA_BOT)[number]['id'];

export const LIVELLI: { id: LivelloBot; nome: string; sotto: string }[] = [
  { id: 'facile', nome: 'Facile', sotto: 'per imparare' },
  { id: 'normale', nome: 'Normale', sotto: 'gioca per sé' },
  { id: 'difficile', nome: 'Difficile', sotto: 'ti sbarra la strada' },
];

export interface Preferenze {
  n: number;
  posti: { nome: string; bot: boolean }[];
  mazzo: 'ridotto' | 'completo';
  livello: LivelloBot;
  velocita: Velocita;
  /** variante: PV a fine partita per ogni posto dopo il primo (0 = regole base) */
  compensazione: number;
  /** variante: a ogni round comincia il giocatore successivo */
  rotazione: boolean;
  /** variante: il giocatore al posto k (contando da 0) parte con k carte Storia */
  carteDiPartenza: boolean;
  /** mostra sotto le tessere con quali movimenti si fanno combaciare */
  anteprima: boolean;
}

export const PREFERENZE_INIZIALI: Preferenze = {
  n: 3,
  posti: [
    { nome: 'Giocatore', bot: false },
    { nome: 'Vega', bot: true },
    { nome: 'Orione', bot: true },
    { nome: 'Lira', bot: true },
  ],
  mazzo: 'ridotto',
  livello: 'normale',
  velocita: 'normale',
  compensazione: 0,
  rotazione: false,
  carteDiPartenza: false,
  anteprima: true,
};

/** Schermata di preparazione (SPEC §12.2). */
export function Setup({
  iniziali,
  onStart,
}: {
  iniziali: Preferenze;
  onStart: (cfg: GameConfig, pref: Preferenze) => void;
}) {
  const [pref, setPref] = useState<Preferenze>(iniziali);
  const [seed, setSeed] = useState('');
  const totale = expandDeck().length;

  const setPosto = (i: number, patch: Partial<{ nome: string; bot: boolean }>) =>
    setPref((p) => ({ ...p, posti: p.posti.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));

  const avvia = () => {
    const n = Number.parseInt(seed, 10);
    const cfg: GameConfig = {
      giocatori: pref.posti.slice(0, pref.n).map((p, i) => ({ nome: p.nome.trim() || `Giocatore ${i + 1}`, bot: p.bot })),
      mazzo: pref.mazzo,
      seed: Number.isFinite(n) ? n : randomSeed(),
      compensazione: pref.compensazione,
      rotazione: pref.rotazione,
      carteDiPartenza: pref.carteDiPartenza,
    };
    onStart(cfg, pref);
  };

  const umani = pref.posti.slice(0, pref.n).filter((p) => !p.bot).length;
  const c = pref.compensazione;
  const bonus = [2, 3, 4]
    .filter((k) => k <= pref.n)
    .map((k) => `il ${k}º +${(k - 1) * c}`)
    .join(', ');
  const attive = [c > 0 && 'compensazione', pref.rotazione && 'chi comincia ruota', pref.carteDiPartenza && 'carte di partenza'].filter(
    (v): v is string => Boolean(v),
  );
  const varianti = attive.join(', ');
  // consiglio dalle simulazioni (analisi/README.md): vittorie per posto senza varianti e con la variante migliore
  const consiglio =
    pref.n === 2
      ? 'A 2 giocatori conviene «Ruota a ogni round»: nelle partite simulate il primo vince il 51% delle volte invece del 57%.'
      : pref.n === 3
        ? 'A 3 giocatori conviene +1 PV per posto, o quasi altrettanto le carte di partenza: nelle partite simulate le vittorie per posto passano da 42 / 31 / 27% a 33 / 32 / 35% (con le carte 35 / 32 / 34%).'
        : 'A 4 giocatori conviene «Carte di partenza»: nelle partite simulate le vittorie per posto passano da 34 / 25 / 21 / 20% a 21 / 23 / 27 / 29%.';

  return (
    <div className="setup">
      <section className="panel intro">
        <h1 className="hero">TRACK &amp; PLANET</h1>
        <p className="lead">
          Sei tracciati politici condivisi, un solo indicatore per ciascuno, comune a tutti. Ogni pianeta chiede una certa
          Configurazione della galassia: quando gli indicatori la soddisfano, puoi colonizzarlo. Il guaio è che, muovendo
          gli indicatori verso ciò che serve a te, li muovi anche per gli avversari.
        </p>
        <p className="muted">
          2-4 giocatori · 45-60 minuti · vince chi ha più punti vittoria alla fine dell'ultimo round.{' '}
          <a href="#/regole">Leggi il regolamento</a> oppure <a href="#/catalogo">sfoglia pianeti e carte</a>.
        </p>
        <p className="muted">
          Vuoi giocarlo dal vivo? <a href={PRINT_AND_PLAY}>Scarica il print &amp; play</a>: un PDF A4 di 13 pagine con
          regolamento, plancia, tessere, carte e segnalini da ritagliare.
        </p>
      </section>

      <section className="panel">
        <h2 className="panel-title">Nuova partita</h2>

        <fieldset className="field">
          <legend>Giocatori</legend>
          <div className="seg">
            {[2, 3, 4].map((n) => (
              <button
                key={n}
                className={`seg-btn${pref.n === n ? ' on' : ''}`}
                aria-pressed={pref.n === n}
                onClick={() => setPref((p) => ({ ...p, n }))}
              >
                {n} giocatori <span className="seg-sub">{roundPerGiocatori(n)} round</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Posti</legend>
          <div className="seats">
            {pref.posti.slice(0, pref.n).map((p, i) => (
              <div className="seat" key={i}>
                <ColorDot colore={COLORI_GIOCATORI[i]} />
                <input
                  aria-label={`Nome del giocatore ${i + 1}`}
                  value={p.nome}
                  maxLength={18}
                  onChange={(e) => setPosto(i, { nome: e.target.value })}
                />
                <div className="seg seg-small">
                  <button className={`seg-btn${!p.bot ? ' on' : ''}`} aria-pressed={!p.bot} onClick={() => setPosto(i, { bot: false })}>
                    Umano
                  </button>
                  <button className={`seg-btn${p.bot ? ' on' : ''}`} aria-pressed={p.bot} onClick={() => setPosto(i, { bot: true })}>
                    Bot
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="hint">
            {umani === 0
              ? 'Solo bot: guarderai una partita fra avversari artificiali.'
              : umani === 1
                ? 'Un solo umano: la tua mano resta sempre visibile a te.'
                : `${umani} umani sullo stesso dispositivo: fra un turno e l'altro comparirà «passa il dispositivo».`}
          </p>
        </fieldset>

        <fieldset className="field">
          <legend>Mazzo Storia</legend>
          <div className="seg">
            <button
              className={`seg-btn${pref.mazzo === 'ridotto' ? ' on' : ''}`}
              aria-pressed={pref.mazzo === 'ridotto'}
              onClick={() => setPref((p) => ({ ...p, mazzo: 'ridotto' }))}
            >
              Ridotto <span className="seg-sub">{DIMENSIONE_MAZZO_RIDOTTO} carte a caso</span>
            </button>
            <button
              className={`seg-btn${pref.mazzo === 'completo' ? ' on' : ''}`}
              aria-pressed={pref.mazzo === 'completo'}
              onClick={() => setPref((p) => ({ ...p, mazzo: 'completo' }))}
            >
              Completo <span className="seg-sub">{totale} carte</span>
            </button>
          </div>
          <p className="hint">In una partita si pescano 16-20 carte: il mazzo ridotto non diluisce le carte forti.</p>
        </fieldset>

        <fieldset className="field">
          <legend>Livello dei bot</legend>
          <div className="seg">
            {LIVELLI.map((l) => (
              <button
                key={l.id}
                className={`seg-btn${pref.livello === l.id ? ' on' : ''}`}
                aria-pressed={pref.livello === l.id}
                onClick={() => setPref((p) => ({ ...p, livello: l.id }))}
              >
                {l.nome} <span className="seg-sub">{l.sotto}</span>
              </button>
            ))}
          </div>
          <p className="hint">
            {pref.livello === 'facile'
              ? 'Sbaglia spesso le mosse e non bada alle sue carte FINE PARTITA: adatto alle prime partite.'
              : pref.livello === 'normale'
                ? 'Gioca bene per sé, ma non bada ai pianeti che lascia a portata degli altri.'
                : 'Quando colonizza evita di lasciarti a portata un pianeta migliore, e sfrutta ogni carta.'}
          </p>
        </fieldset>

        <fieldset className="field">
          <legend>Velocità dei bot</legend>
          <div className="seg">
            {VELOCITA_BOT.map((v) => (
              <button
                key={v.id}
                className={`seg-btn${pref.velocita === v.id ? ' on' : ''}`}
                aria-pressed={pref.velocita === v.id}
                onClick={() => setPref((p) => ({ ...p, velocita: v.id }))}
              >
                {v.nome}
              </button>
            ))}
          </div>
        </fieldset>

        <details className="field" open={varianti ? true : undefined}>
          <summary>Opzioni avanzate{varianti ? ` · varianti: ${varianti}` : ''}</summary>
          <p className="hint">Chi comincia è avvantaggiato. Tre varianti facoltative lo compensano. {consiglio}</p>
          <div className="sub-field">
            <span className="sub-legend">Compensazione per l'ordine di turno</span>
            <div className="seg seg-small">
              {[0, 1, 2].map((k) => (
                <button
                  key={k}
                  className={`seg-btn${c === k ? ' on' : ''}`}
                  aria-pressed={c === k}
                  onClick={() => setPref((p) => ({ ...p, compensazione: k }))}
                >
                  {k === 0 ? 'Nessuna' : `+${k} PV per posto`}
                </button>
              ))}
            </div>
            <p className="hint">
              {c === 0
                ? 'Regole base: nessun punto in più a fine partita.'
                : `Variante: a fine partita ${bonus} PV.`}
            </p>
          </div>
          <div className="sub-field">
            <span className="sub-legend">Chi comincia</span>
            <div className="seg seg-small">
              {[false, true].map((r) => (
                <button
                  key={String(r)}
                  className={`seg-btn${pref.rotazione === r ? ' on' : ''}`}
                  aria-pressed={pref.rotazione === r}
                  onClick={() => setPref((p) => ({ ...p, rotazione: r }))}
                >
                  {r ? 'Ruota a ogni round' : 'Sempre il primo posto'}
                </button>
              ))}
            </div>
            <p className="hint">
              {pref.rotazione
                ? `Variante: a ogni round comincia il giocatore successivo${pref.n === 2 ? ', quindi chi chiude un round apre anche il successivo' : ''}. Allo spareggio conta l'ordine dell'ultimo round.`
                : 'Regole base: ogni round comincia il giocatore del primo posto.'}
            </p>
          </div>
          <div className="sub-field">
            <span className="sub-legend">Carte di partenza</span>
            <div className="seg seg-small">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  className={`seg-btn${pref.carteDiPartenza === v ? ' on' : ''}`}
                  aria-pressed={pref.carteDiPartenza === v}
                  onClick={() => setPref((p) => ({ ...p, carteDiPartenza: v }))}
                >
                  {v ? 'Una in più per posto' : 'Nessuna'}
                </button>
              ))}
            </div>
            <p className="hint">
              {pref.carteDiPartenza
                ? `Variante: ${descriviCarteDiPartenza(pref.n).replace(/^I/, 'i')} Si possono rivelare già nel primo turno.`
                : "Regole base: nessuno ha carte in mano all'inizio."}
            </p>
          </div>
          {attive.length > 1 && (
            <p className="hint">
              Hai scelto più varianti insieme: di solito se ne usa una sola, perché sommate favoriscono troppo chi gioca dopo.
            </p>
          )}
          <label className="seed-field">
            Seed (vuoto = casuale)
            <input inputMode="numeric" value={seed} onChange={(e) => setSeed(e.target.value.replace(/[^0-9]/g, ''))} placeholder="es. 12345" />
          </label>
          <p className="hint">Con lo stesso seed e le stesse scelte la partita si ripete identica: serve a riprodurre una situazione.</p>
        </details>

        <button className="btn btn-big" onClick={avvia}>
          Inizia la partita ▶
        </button>
      </section>
    </div>
  );
}
