import { armateDi, controllore, type GameState, type Tracciati } from '../engine';
import type { Percorso } from './anteprima';
import { PlanetTile } from './PlanetTile';
import { ColorDot, Pezzo } from './Pieces';

interface Props {
  s: GameState;
  /** anteprima del turno: per ogni pianeta, come poterci schierare (si mostra solo dove si arriva) */
  anteprima?: (Percorso | null)[];
  dopo?: Tracciati;
  puoSchierare: (idx: number) => boolean;
  onSchiera: (idx: number) => void;
}

/** Pianeti colonizzati, con i pezzi presenti e chi li controlla in questo momento. */
export function InPlay({ s, anteprima, dopo, puoSchierare, onSchiera }: Props) {
  const n = s.giocatori.length;
  return (
    <section className="panel" aria-label="Pianeti in gioco">
      <h2 className="panel-title">
        Pianeti in gioco <span className="panel-sub">{s.round < 3 ? 'le armate si schierano dal round 3' : ''}</span>
      </h2>
      {s.inGioco.length === 0 ? (
        <p className="vuoto">Nessun pianeta colonizzato. Il primo che combacia con la Configurazione può essere tuo.</p>
      ) : (
        <div className="tiles">
          {s.inGioco.map((pip, i) => {
            const ctrl = s.giocatori[controllore(pip, n)];
            return (
              <PlanetTile key={pip.planetId} id={pip.planetId} tracce={s.tracciati} percorso={anteprima?.[i] ?? undefined} dopo={dopo}>
                <div className="pezzi">
                  {s.giocatori.map((g) => {
                    const a = armateDi(pip, g.id);
                    const o = pip.fondatore === g.id;
                    if (!a && !o) return null;
                    return (
                      <span className="pezzi-giocatore" key={g.id} title={`${g.nome}: ${o ? 'omino' : ''}${o && a ? ' + ' : ''}${a ? `${a} ${a === 1 ? 'armata' : 'armate'}` : ''}`}>
                        {o && <Pezzo tipo="omino" colore={g.colore} />}
                        {Array.from({ length: a }, (_, k) => (
                          <Pezzo key={k} tipo="armata" colore={g.colore} />
                        ))}
                      </span>
                    );
                  })}
                </div>
                <div className="controllo">
                  <ColorDot colore={ctrl.colore} /> Controllo: <b>{ctrl.nome}</b>
                </div>
                {(pip.carte?.length ?? 0) > 0 && (
                  <div className="effetto">Terraformazione: +{2 * pip.carte!.length} PV a chi lo controlla</div>
                )}
                {s.assedio.some((a) => a.planetId === pip.planetId) && (
                  <div className="effetto effetto-warn">Assedio: nessuno può schierare</div>
                )}
                {puoSchierare(i) && (
                  <button className="btn btn-go" onClick={() => onSchiera(i)}>
                    ▶ SCHIERA ARMATA
                  </button>
                )}
              </PlanetTile>
            );
          })}
        </div>
      )}
    </section>
  );
}
