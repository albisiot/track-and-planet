import { bonusTerraformazione, pianetiControllati, planetDef, posizioneNelRound, type GameState } from '../engine';
import { ColorDot, Pezzo } from './Pieces';

export function PlayerPanel({ s }: { s: GameState }) {
  return (
    <section className="panel" aria-label="Giocatori">
      <h2 className="panel-title">
        Giocatori{s.rotazione && <span className="muted"> · nell'ordine di questo round</span>}
      </h2>
      <ul className="players">
        {(s.rotazione
          ? [...s.giocatori].sort((a, b) => posizioneNelRound(s, a.id) - posizioneNelRound(s, b.id))
          : s.giocatori
        ).map((p) => {
          const ctrl = pianetiControllati(s, p.id);
          const pv = ctrl.reduce((a, x) => a + planetDef(x.planetId).pv + bonusTerraformazione(x), 0);
          const diTurno = s.fase !== 'fine' && s.turnoDi === p.id;
          return (
            <li key={p.id} className={`player${diTurno ? ' di-turno' : ''}`}>
              <div className="player-name">
                <ColorDot colore={p.colore} />
                <b>{p.nome}</b>
                {p.bot && <span className="tag">bot</span>}
                {diTurno && <span className="tag tag-turno">di turno</span>}
                {p.saltaPesca && <span className="tag tag-warn">embargo</span>}
                {p.saltaAzioni && <span className="tag tag-warn">sfiducia</span>}
                {p.unaMossa && <span className="tag tag-warn">ostruzionismo</span>}
              </div>
              <div className="player-stats">
                <span title="Omini in riserva">
                  <Pezzo tipo="omino" colore={p.colore} size={12} /> {p.riservaOmini}
                </span>
                <span title="Armate in riserva">
                  <Pezzo tipo="armata" colore={p.colore} size={12} /> {p.riservaArmate}
                </span>
                <span title="Carte in mano">carte {p.mano.length}</span>
                {p.scoperte.length > 0 && <span title="Carte scoperte davanti al giocatore">scoperte {p.scoperte.length}</span>}
                <span title="Pianeti controllati e loro PV">
                  controlla {ctrl.length} {ctrl.length === 1 ? 'pianeta' : 'pianeti'} ({pv} PV)
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
