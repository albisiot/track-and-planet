import { useEffect, useRef } from 'react';
import type { LogEntry } from '../engine';

/** Diario di gioco (SPEC §12.6): verboso, in italiano, con un separatore a ogni round. */
export function Log({ log }: { log: LogEntry[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log.length]);
  return (
    <section className="panel" aria-label="Diario">
      <h2 className="panel-title">Diario</h2>
      <div className="log" ref={box}>
        {log.map((l, i) =>
          l.tipo === 'round' ? (
            <div key={i} className="log-round">
              {l.testo}
            </div>
          ) : (
            <div key={i} className={`log-line log-${l.tipo}`}>
              {l.testo}
            </div>
          ),
        )}
      </div>
    </section>
  );
}
