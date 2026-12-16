import { useEffect, useMemo, useState } from 'react';
import { LIVELLI_BOT, botCommand, type LivelloBot } from '../ai/bot';
import { applyCommand, attore, validateCommand, type Command, type GameState, type TrackId } from '../engine';
import { ActionBar } from './ActionBar';
import { anteprimaTurno } from './anteprima';
import { Board } from './Board';
import { Chooser } from './Chooser';
import { Hand } from './Hand';
import { InPlay } from './InPlay';
import { Log } from './Log';
import { Market } from './Market';
import { ColorDot } from './Pieces';
import { PlayerPanel } from './PlayerPanel';
import { Scoreboard } from './Scoreboard';
import { LIVELLI, VELOCITA_BOT, type Velocita } from './Setup';

const RITARDO_BASE_MS = 650;

interface Props {
  iniziale: GameState;
  /** fisso per tutta la partita: cambiarlo a metà renderebbe la partita non più riproducibile dal seed */
  livello: LivelloBot;
  velocita: Velocita;
  onVelocita: (v: Velocita) => void;
  anteprima: boolean;
  onAnteprima: (v: boolean) => void;
  onNuova: () => void;
  onRivincita: () => void;
}

export function Game({ iniziale, livello, velocita, onVelocita, anteprima, onAnteprima, onNuova, onRivincita }: Props) {
  const [s, setS] = useState(iniziale);
  const [viewer, setViewer] = useState<number | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  // stati prima di ciascun movimento del turno in corso: si svuota a ogni altro comando
  const [indietro, setIndietro] = useState<GameState[]>([]);
  // la mossa che il giocatore sta guardando col mouse o con la tastiera
  const [sopra, setSopra] = useState<{ t: TrackId; dir: 1 | -1 } | null>(null);

  const umani = s.giocatori.filter((p) => !p.bot).map((p) => p.id);
  const a = attore(s);
  const tocca = a !== null && umani.includes(a);
  // hotseat (§12.5): con almeno due umani, prima di mostrare la mano serve la conferma di chi gioca
  const passaggio = umani.length >= 2 && tocca && viewer !== a;
  const umanoAgisce = tocca && !passaggio;
  const owner = umani.length === 0 ? s.turnoDi : umani.length === 1 ? umani[0] : umanoAgisce ? a : null;

  const esegui = (cmd: Command) => {
    try {
      const dopo = applyCommand(s, cmd);
      // un movimento non rivela nulla di nascosto e non pesca: si può annullare finché non si fa altro
      setIndietro(cmd.tipo === 'muovi' ? [...indietro, s] : []);
      setS(dopo);
      setErrore(null);
    } catch (e) {
      // il motore rifiuta i comandi illegali senza toccare lo stato
      setErrore((e as Error).message);
    }
  };

  // i bot giocano da soli, un comando alla volta, con un ritardo configurabile (0 = istantaneo)
  const molt = VELOCITA_BOT.find((v) => v.id === velocita)?.molt ?? 1;
  useEffect(() => {
    if (s.fase === 'fine' || a === null || !s.giocatori[a].bot) return;
    const t = window.setTimeout(() => {
      try {
        setIndietro([]);
        setS(applyCommand(s, botCommand(s, LIVELLI_BOT[livello])));
      } catch (e) {
        setErrore(`Errore del bot: ${(e as Error).message}`);
      }
    }, RITARDO_BASE_MS * molt);
    return () => window.clearTimeout(t);
  }, [s, a, molt, livello]);

  const ok = (cmd: Command) => umanoAgisce && validateCommand(s, cmd) === null;
  const motivoMossa = (t: TrackId, dir: 1 | -1) => validateCommand(s, { tipo: 'muovi', tracciato: t, direzione: dir });
  const attivoA = umanoAgisce && s.fase === 'A' && !s.sceltaInSospeso;

  const puoAnnullare = umanoAgisce && !s.sceltaInSospeso && indietro.length > 0;
  const annulla = () => {
    if (!puoAnnullare) return;
    setS(indietro[indietro.length - 1]);
    setIndietro(indietro.slice(0, -1));
    setErrore(null);
  };
  useEffect(() => {
    if (!puoAnnullare) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        annulla();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // anteprima (solo per chi sta muovendo): per ogni tessera, con quali movimenti di questo turno combacia
  const vista = useMemo(() => (anteprima && attivoA ? anteprimaTurno(s) : null), [s, anteprima, attivoA]);
  useEffect(() => setSopra(null), [s]);
  const dopo =
    vista && sopra && motivoMossa(sopra.t, sopra.dir) === null
      ? { ...s.tracciati, [sopra.t]: s.tracciati[sopra.t] + sopra.dir }
      : undefined;

  const scelta = s.sceltaInSospeso;

  // mentre è aperta la schermata «passa il dispositivo», la pagina dietro non scorre
  useEffect(() => {
    if (!passaggio) return;
    const root = document.documentElement;
    const prima = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = prima;
    };
  }, [passaggio]);

  return (
    <div className="game">
      <ActionBar
        s={s}
        umano={umanoAgisce}
        onPassa={() => esegui({ tipo: 'passaFaseB' })}
        onAnnulla={puoAnnullare ? annulla : undefined}
      />

      <div className="game-tools">
        <label>
          Velocità bot{' '}
          <select value={velocita} onChange={(e) => onVelocita(e.target.value as Velocita)}>
            {VELOCITA_BOT.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="toggle">
          <input type="checkbox" checked={anteprima} onChange={(e) => onAnteprima(e.target.checked)} /> Anteprima delle
          mosse
        </label>
        {s.giocatori.some((p) => p.bot) && (
          <span className="muted">Livello {LIVELLI.find((l) => l.id === livello)?.nome.toLowerCase()}</span>
        )}
        {s.compensazione > 0 && <span className="muted">Compensazione +{s.compensazione} PV per posto</span>}
        {s.rotazione && <span className="muted">Chi comincia ruota</span>}
        {s.carteDiPartenza && <span className="muted">Carte di partenza</span>}
        <span className="muted">Seed {s.seed}</span>
        <button
          className="link-btn"
          onClick={() => {
            if (s.fase === 'fine' || window.confirm('Abbandonare la partita in corso?')) onNuova();
          }}
        >
          Nuova partita
        </button>
      </div>

      {errore && (
        <div className="errore" role="alert">
          {errore}
        </div>
      )}

      {scelta && umanoAgisce && <Chooser s={s} c={scelta} onScegli={(i) => esegui({ tipo: 'scegli', valore: i })} />}

      {s.fase === 'fine' && <Scoreboard s={s} onNuova={onNuova} onRivincita={onRivincita} />}

      <div className="layout">
        <div className="col col-left">
          <div className="area area-board">
            <Board
              s={s}
              attivo={attivoA}
              motivo={motivoMossa}
              onMove={(t, dir) => esegui({ tipo: 'muovi', tracciato: t, direzione: dir })}
              onSopra={vista ? setSopra : undefined}
            />
          </div>
          <div className="area area-players">
            <PlayerPanel s={s} />
          </div>
        </div>
        <div className="col col-center">
          <div className="area area-market">
            <Market
              s={s}
              anteprima={vista && s.giocatori[s.turnoDi].riservaOmini > 0 ? vista.mercato : undefined}
              dopo={dopo}
              puoColonizzare={(slot) => ok({ tipo: 'coloniza', slotMercato: slot })}
              onColonizza={(slot) => esegui({ tipo: 'coloniza', slotMercato: slot })}
            />
          </div>
          <div className="area area-inplay">
            <InPlay
              s={s}
              anteprima={vista && s.round >= 3 ? vista.inGioco : undefined}
              dopo={dopo}
              puoSchierare={(i) => ok({ tipo: 'schiera', pianetaIndex: i })}
              onSchiera={(i) => esegui({ tipo: 'schiera', pianetaIndex: i })}
            />
          </div>
        </div>
        <div className="col col-right">
          <div className="area area-hand">
            <Hand
              s={s}
              owner={owner}
              puoRivelare={(c) => ok({ tipo: 'rivela', cartaId: c })}
              onRivela={(c) => esegui({ tipo: 'rivela', cartaId: c })}
            />
          </div>
          <div className="area area-log">
            <Log log={s.log} />
          </div>
        </div>
      </div>

      {passaggio && a !== null && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Passa il dispositivo">
          <div className="overlay-box">
            <ColorDot colore={s.giocatori[a].colore} />
            <h2>Passa il dispositivo a {s.giocatori[a].nome}</h2>
            <p>
              {s.sceltaInSospeso && s.sceltaInSospeso.giocatore !== s.turnoDi
                ? `Durante il turno di ${s.giocatori[s.turnoDi].nome} serve una tua scelta.`
                : 'La tua mano resta nascosta finché non confermi.'}
            </p>
            <button
              className="btn btn-big"
              autoFocus
              onClick={() => {
                setViewer(a);
                // chi prende il dispositivo parte dalla plancia, non da dove l'ha lasciata l'altro
                window.scrollTo(0, 0);
              }}
            >
              Sono {s.giocatori[a].nome}: mostra
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
