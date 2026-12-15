import { TRACKS, type GameState, type TrackId } from '../engine';
import { TrackIcon } from './TrackIcon';

interface Props {
  s: GameState;
  /** motivo per cui la mossa è illegale, oppure null se è eseguibile adesso */
  motivo: (t: TrackId, dir: 1 | -1) => string | null;
  onMove: (t: TrackId, dir: 1 | -1) => void;
  attivo: boolean;
}

/** I 6 tracciati politici (SPEC §12.3): livello 5 in alto, 1 in basso. */
export function Board({ s, motivo, onMove, attivo }: Props) {
  return (
    <section className="panel" aria-label="Tracciati politici">
      <h2 className="panel-title">Configurazione</h2>
      <div className="tracks">
        {TRACKS.map((t) => {
          const lvl = s.tracciati[t.id];
          const blocco = s.bloccoTracciati.find((b) => b.tracciato === t.id);
          const su = motivo(t.id, 1);
          const giu = motivo(t.id, -1);
          return (
            <div className="track" key={t.id}>
              <div className="track-head" style={{ background: t.colore }} title={t.nome}>
                <TrackIcon id={t.id} color="#fffdf8" size={20} />
                <span className="track-id">{t.id}</span>
                <span className="track-name">{t.nome}</span>
                {blocco && (
                  <span className="lock" title={`Bloccato da Crisi di governo (${s.giocatori[blocco.proprietario].nome})`}>
                    🔒
                  </span>
                )}
              </div>
              <button
                className="arrow"
                disabled={!attivo || su !== null}
                title={attivo ? (su ?? `Alza ${t.nome} a ${lvl + 1}`) : ''}
                aria-label={`Alza ${t.nome}`}
                onClick={() => onMove(t.id, 1)}
              >
                ▲
              </button>
              {[5, 4, 3, 2, 1].map((l) => (
                <div
                  key={l}
                  className={`cell${l === lvl ? ' on' : ''}`}
                  style={l === lvl ? { background: t.colore, borderColor: t.colore } : undefined}
                  aria-current={l === lvl ? 'true' : undefined}
                >
                  {l}
                </div>
              ))}
              <button
                className="arrow"
                disabled={!attivo || giu !== null}
                title={attivo ? (giu ?? `Abbassa ${t.nome} a ${lvl - 1}`) : ''}
                aria-label={`Abbassa ${t.nome}`}
                onClick={() => onMove(t.id, -1)}
              >
                ▼
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
