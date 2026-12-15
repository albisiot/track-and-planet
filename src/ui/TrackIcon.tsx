import { ICONS, type TrackId } from '../engine';

/** Simbolo di un tracciato, dai path SVG di data/icons.json (la stringa CC diventa il colore). */
export function TrackIcon({ id, color, size = 18 }: { id: TrackId; color: string; size?: number }) {
  const icon = ICONS[id];
  return (
    <svg
      className="track-icon"
      viewBox={icon.viewBox}
      width={size}
      height={size}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon.paths.split('CC').join(color) }}
    />
  );
}
