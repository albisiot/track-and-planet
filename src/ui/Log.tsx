import { useEffect, useRef, useState } from 'react';
import type { LogEntry } from '../engine';

/** Righe sempre visibili su telefono; le precedenti si aprono a richiesta (niente scorrimento interno). */
const ULTIME_RIGHE = 12;

/** Diario di gioco (SPEC §12.6): verboso, in italiano, con un separatore a ogni round. */
export function Log({ log }: { log: LogEntry[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [tutto, setTutto] = useState(false);
  useEffect(() => {
    // sullo schermo largo il diario scorre al suo interno: si tiene in vista l'ultima riga
    const el = box.current;
    if (el && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight;
  }, [log.length]);
  const nascoste = Math.max(0, log.length - ULTIME_RIGHE);
  return (
    <section className="panel" aria-label="Diario">
      <h2 className="panel-title">Diario</h2>
      {nascoste > 0 && (
        <button className="link-btn log-toggle" onClick={() => setTutto((t) => !t)}>
          {tutto ? 'Mostra solo le ultime righe' : `Mostra le ${nascoste} righe precedenti`}
        </button>
      )}
      <div className={`log${tutto ? ' aperto' : ''}`} ref={box}>
        {log.map((l, i) => {
          const vecchia = i < nascoste ? ' vecchia' : '';
          return l.tipo === 'round' ? (
            <div key={i} className={`log-round${vecchia}`}>
              {l.testo}
            </div>
          ) : (
            <div key={i} className={`log-line log-${l.tipo}${vecchia}`}>
              {l.testo}
            </div>
          );
        })}
      </div>
    </section>
  );
}
