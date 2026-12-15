import { useRef } from 'react';
import type { Choice, GameState } from '../engine';
import { CardView } from './Pieces';
import { useMostraQuandoAppare } from './useMostra';

/** Pannello di scelta generico: il motore espone la scelta come stato, qui la si risolve. */
export function Chooser({ s, c, onScegli }: { s: GameState; c: Choice; onScegli: (i: number) => void }) {
  const chi = s.giocatori[c.giocatore];
  const carte = c.tipo === 'carta' || c.tipo === 'scarto';
  const box = useRef<HTMLElement>(null);
  // ogni nuova scelta (anche il secondo passo di un effetto) torna in vista se era fuori schermo
  useMostraQuandoAppare(box, c);
  return (
    <section ref={box} className="chooser" aria-label="Scelta">
      <div className="chooser-head">
        <span className="chooser-chi">{chi.nome}, scegli</span>
        <h2>{c.titolo}</h2>
        {c.testo && <p>{c.testo}</p>}
      </div>
      {c.tipo === 'info' && c.mostraCarte && (
        <div className="hand">
          {c.mostraCarte.map((id) => (
            <CardView key={id} id={id} />
          ))}
        </div>
      )}
      {carte ? (
        <div className="hand">
          {c.opzioni.map((o, i) => {
            const id = (o.dati as { carta: string }).carta;
            return (
              <CardView
                key={id}
                id={id}
                azione={
                  <button className="btn btn-small" onClick={() => onScegli(i)}>
                    {c.tipo === 'scarto' ? 'Scarta questa' : 'Tieni questa'}
                  </button>
                }
              />
            );
          })}
        </div>
      ) : (
        <div className="options">
          {c.opzioni.map((o, i) => (
            <button key={i} className="option" onClick={() => onScegli(i)}>
              <span className="option-label">{o.etichetta}</span>
              {o.dettaglio && <span className="option-detail">{o.dettaglio}</span>}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
