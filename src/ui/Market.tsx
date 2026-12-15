import type { GameState } from '../engine';
import { PlanetTile } from './PlanetTile';

interface Props {
  s: GameState;
  puoColonizzare: (slot: number) => boolean;
  onColonizza: (slot: number) => void;
}

/** Le 4 tessere del Mercato. */
export function Market({ s, puoColonizzare, onColonizza }: Props) {
  return (
    <section className="panel" aria-label="Mercato">
      <h2 className="panel-title">
        Mercato <span className="panel-sub">{s.mazzoPianeti.length} tessere nel mazzo</span>
      </h2>
      <div className="tiles">
        {s.mercato.map((id, slot) =>
          id ? (
            <PlanetTile key={`${slot}-${id}`} id={id} tracce={s.tracciati}>
              {puoColonizzare(slot) && (
                <button className="btn btn-go" onClick={() => onColonizza(slot)}>
                  ▶ COLONIZZA
                </button>
              )}
            </PlanetTile>
          ) : (
            <div className="tile tile-vuota" key={`vuoto-${slot}`}>
              Mazzo pianeti esaurito
            </div>
          ),
        )}
      </div>
    </section>
  );
}
