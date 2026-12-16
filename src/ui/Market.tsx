import type { GameState, Tracciati } from '../engine';
import type { Percorso } from './anteprima';
import { PlanetTile } from './PlanetTile';

interface Props {
  s: GameState;
  /** anteprima del turno per ogni slot (assente se spenta o fuori dalla Fase A) */
  anteprima?: (Percorso | null)[];
  dopo?: Tracciati;
  puoColonizzare: (slot: number) => boolean;
  onColonizza: (slot: number) => void;
}

/** Le 4 tessere del Mercato. */
export function Market({ s, anteprima, dopo, puoColonizzare, onColonizza }: Props) {
  return (
    <section className="panel" aria-label="Mercato">
      <h2 className="panel-title">
        Mercato <span className="panel-sub">{s.mazzoPianeti.length} tessere nel mazzo</span>
      </h2>
      <div className="tiles">
        {s.mercato.map((id, slot) =>
          id ? (
            <PlanetTile key={`${slot}-${id}`} id={id} tracce={s.tracciati} percorso={anteprima?.[slot]} dopo={dopo}>
              {s.esclusiva
                .filter((e) => e.planetId === id)
                .map((e) => (
                  <div key={e.proprietario} className="effetto">
                    Riservata a {s.giocatori[e.proprietario].nome}
                  </div>
                ))}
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
