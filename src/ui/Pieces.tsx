import { cardDef } from '../engine';

/** Omino (cerchio) o armata (triangolo) nel colore del giocatore, con bordo scuro per leggibilità. */
export function Pezzo({ tipo, colore, size = 14 }: { tipo: 'omino' | 'armata'; colore: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" className="pezzo" aria-hidden="true">
      {tipo === 'omino' ? (
        <circle cx="8" cy="8" r="6.2" fill={colore} stroke="#1d2230" strokeWidth="1.2" />
      ) : (
        <path d="M8 1.8 14.6 14 1.4 14Z" fill={colore} stroke="#1d2230" strokeWidth="1.2" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function ColorDot({ colore }: { colore: string }) {
  return <span className="color-dot" style={{ background: colore }} aria-hidden="true" />;
}

/** Una carta Storia, a faccia in su. */
export function CardView({
  id,
  nota,
  azione,
  compatta,
}: {
  id: string;
  nota?: string;
  azione?: React.ReactNode;
  compatta?: boolean;
}) {
  const c = cardDef(id);
  return (
    <div className={`card card-${c.tipo}${compatta ? ' compatta' : ''}`}>
      <div className="card-tipo">{c.tipo === 'subito' ? 'SUBITO' : 'FINE PARTITA'}</div>
      <div className="card-nome">{c.nome}</div>
      <div className="card-testo">{c.testo}</div>
      {nota && <div className="card-nota">{nota}</div>}
      {azione && <div className="card-azione">{azione}</div>}
    </div>
  );
}
