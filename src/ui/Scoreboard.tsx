import { useRef } from 'react';
import { calcolaPunteggi, type GameState } from '../engine';
import { ColorDot } from './Pieces';
import { useMostraQuandoAppare } from './useMostra';

/** Classifica finale con il dettaglio voce per voce (SPEC §10, §12.2) e il seed della partita. */
export function Scoreboard({
  s,
  onNuova,
  onRivincita,
}: {
  s: GameState;
  onNuova: () => void;
  onRivincita: () => void;
}) {
  const r = calcolaPunteggi(s);
  const box = useRef<HTMLElement>(null);
  useMostraQuandoAppare(box, s.seed);
  return (
    <section ref={box} className="panel scoreboard" aria-label="Classifica finale">
      <h2 className="panel-title">Classifica finale</h2>
      <div className="score-grid">
        {r.map((x) => (
          <div key={x.giocatore} className={`score-card${x.posizione === 1 ? ' vincitore' : ''}`}>
            <div className="score-head">
              <span className="score-pos">{x.posizione}º</span>
              <ColorDot colore={x.colore} />
              <b>{x.nome}</b>
              <span className="score-tot">{x.totale} PV</span>
            </div>
            <table className="score-table">
              <tbody>
                {x.voci.map((v, i) => (
                  <tr key={i} className={v.pv ? '' : 'zero'}>
                    <td>
                      {v.etichetta}
                      {v.nota && <span className="score-nota"> · {v.nota}</span>}
                    </td>
                    <td className="num">{v.pv}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="score-spareggio">
              Spareggio: {x.omini} omini, {x.armate} armate in gioco
            </div>
          </div>
        ))}
      </div>
      <p className="seed">
        Seed della partita: <code>{s.seed}</code> — con lo stesso seed e le stesse scelte la partita si ripete identica.
      </p>
      <div className="row">
        <button className="btn" onClick={onRivincita}>
          Rivincita (stessi giocatori)
        </button>
        <button className="btn btn-light-on-panel" onClick={onNuova}>
          Nuova partita
        </button>
      </div>
    </section>
  );
}
