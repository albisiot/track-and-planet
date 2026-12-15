import { giocabile, planetDef, soddisfa, trackDef, type Tracciati } from '../engine';
import { TrackIcon } from './TrackIcon';

const OP: Record<string, string> = { '=': '=', '>=': '≥', '<=': '≤' };

/**
 * Tessera Pianeta (SPEC §12.4): classe, nome, PV nel cerchio scuro, requisiti come riquadri che si
 * accendono in verde quando la Configurazione li soddisfa. Senza `tracce` non evidenzia nulla.
 */
export function PlanetTile({
  id,
  tracce,
  children,
}: {
  id: string;
  tracce?: Tracciati;
  children?: React.ReactNode;
}) {
  const p = planetDef(id);
  const match = tracce ? giocabile(p, tracce) : false;
  return (
    <div className={`tile classe-${p.classe}${match ? ' match' : ''}`}>
      <div className="tile-top">
        <span className="tile-classe">{p.classe}</span>
        <span className="pv" title={`${p.pv} punti vittoria`}>
          {p.pv}
        </span>
      </div>
      <div className="tile-name">{p.nome}</div>
      <ul className="reqs">
        {p.requisiti.map((r) => {
          const ok = tracce ? soddisfa(r, tracce) : false;
          const t = trackDef(r.tracciato);
          return (
            <li
              key={r.tracciato}
              className={`req${ok ? ' ok' : ''}`}
              style={{ borderLeftColor: t.colore }}
              title={`${t.nome} ${OP[r.op]} ${r.valore}`}
            >
              <TrackIcon id={r.tracciato} color={t.colore} size={13} />
              <span>
                {r.tracciato} {OP[r.op]}
                {r.valore}
              </span>
              {ok && <span className="tick">✓</span>}
            </li>
          );
        })}
      </ul>
      {children}
    </div>
  );
}
