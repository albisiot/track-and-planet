import { giocabile, planetDef, soddisfa, trackDef, type Tracciati } from '../engine';
import type { Percorso } from './anteprima';
import { TrackIcon } from './TrackIcon';

const OP: Record<string, string> = { '=': '=', '>=': '≥', '<=': '≤' };

/** Riga d'anteprima: con quali movimenti di questo turno la tessera combacia. */
function Via({ percorso }: { percorso: Percorso | null }) {
  if (!percorso) return <div className="via fuori">Fuori portata in questo turno</div>;
  const { essenziali, altri } = percorso;
  if (!essenziali.length)
    return <div className="via gia">✓ Combacia già{altri ? ': muovi altri tracciati' : ''}</div>;
  return (
    <div className="via">
      <span>Combacia con</span>
      {essenziali.map((m, i) => (
        <span key={i} className="via-mossa" style={{ borderLeftColor: trackDef(m.tracciato).colore }}>
          {m.a > m.da ? '▲' : '▼'} {m.tracciato}
        </span>
      ))}
      {altri > 0 && <span>+ {altri === 1 ? '1 movimento su un altro tracciato' : `${altri} movimenti su altri tracciati`}</span>}
    </div>
  );
}

/**
 * Tessera Pianeta (SPEC §12.4): classe, nome, PV nel cerchio scuro, requisiti come riquadri che si
 * accendono in verde quando la Configurazione li soddisfa. Senza `tracce` non evidenzia nulla.
 * Con `percorso` mostra l'anteprima del turno; con `dopo` (la Configurazione dopo la mossa che il giocatore
 * sta guardando) segnala se quella mossa la fa combaciare o le toglie il match.
 */
export function PlanetTile({
  id,
  tracce,
  percorso,
  dopo,
  children,
}: {
  id: string;
  tracce?: Tracciati;
  /** undefined: nessuna anteprima; null: non raggiungibile in questo turno */
  percorso?: Percorso | null;
  dopo?: Tracciati;
  children?: React.ReactNode;
}) {
  const p = planetDef(id);
  const match = tracce ? giocabile(p, tracce) : false;
  const cambia = dopo && giocabile(p, dopo) !== match ? (match ? 'esce' : 'entra') : null;
  return (
    <div className={`tile classe-${p.classe}${match ? ' match' : ''}${cambia ? ` prev-${cambia}` : ''}`}>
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
      {cambia && (
        <div className={`prev-tag ${cambia}`}>
          {cambia === 'entra' ? 'Con questa mossa combacia' : 'Con questa mossa non combacia più'}
        </div>
      )}
      {percorso !== undefined && <Via percorso={percorso} />}
      {children}
    </div>
  );
}
