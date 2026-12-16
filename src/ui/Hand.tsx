import { LIMITE_MANO, cardFx, type GameState } from '../engine';
import { CardView } from './Pieces';

interface Props {
  s: GameState;
  /** di chi è la mano mostrata (null = nascosta) */
  owner: number | null;
  puoRivelare: (carta: string) => boolean;
  onRivela: (carta: string) => void;
}

export function Hand({ s, owner, puoRivelare, onRivela }: Props) {
  if (owner === null)
    return (
      <section className="panel" aria-label="Mano">
        <h2 className="panel-title">Mano</h2>
        <p className="vuoto">La mano resta nascosta finché non tocca a un giocatore umano.</p>
      </section>
    );
  const p = s.giocatori[owner];
  return (
    <section className="panel" aria-label={`Mano di ${p.nome}`}>
      <h2 className="panel-title">
        Mano di {p.nome}{' '}
        <span className="panel-sub">
          {p.mano.length}/{LIMITE_MANO} carte · mazzo {s.mazzoCarte.length}
        </span>
      </h2>
      {p.mano.length === 0 && <p className="vuoto">Nessuna carta. Ne peschi una alla fine di ogni turno (Fase C).</p>}
      <div className="hand">
        {p.mano.map((c) => {
          const pescata = p.pescateQuestoTurno.includes(c);
          return (
            <CardView
              key={c}
              id={c}
              nota={pescata ? 'Pescata in questo turno: rivelabile dal prossimo.' : undefined}
              azione={
                puoRivelare(c) ? (
                  <button className="btn btn-small" onClick={() => onRivela(c)}>
                    Rivela
                  </button>
                ) : undefined
              }
            />
          );
        })}
      </div>
      {p.scoperte.length > 0 && (
        <>
          <h3 className="sub-title">Scoperte davanti a te</h3>
          <div className="hand">
            {p.scoperte.map((c) => (
              <CardView
                key={c}
                id={c}
                compatta
                nota={cardFx(c) === 'mecenatismo' ? '1 PV per Pianeta CUL controllato (al massimo 3).' : 'Vale 2 PV a fine partita.'}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
