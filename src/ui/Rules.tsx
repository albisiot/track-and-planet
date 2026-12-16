import { CARDS, MAX_GIOCATORI, MIN_GIOCATORI, PLANETS, TRACKS, dimensioneMazzoRidotto, roundPerGiocatori } from '../engine';
import { PlanetTile } from './PlanetTile';
import { CardView, Pezzo } from './Pieces';
import { TrackIcon } from './TrackIcon';

function Tracciati() {
  return (
    <ul className="legend">
      {TRACKS.map((t) => (
        <li key={t.id}>
          <span className="legend-swatch" style={{ background: t.colore }}>
            <TrackIcon id={t.id} color="#fffdf8" size={18} />
          </span>
          <b>{t.id}</b> {t.nome}
        </li>
      ))}
    </ul>
  );
}

/** Regolamento (SPEC §5), con la nota sulla rivelazione nella versione digitale (§5.3). */
export function Rules() {
  const subito = CARDS.filter((c) => c.tipo === 'subito').length;
  const fine = CARDS.filter((c) => c.tipo === 'fine').length;
  return (
    <article className="panel prose">
      <h1>Regolamento</h1>
      <p className="lead">
        Sei tracciati politici condivisi hanno ciascuno 5 livelli e <b>un solo indicatore, comune a tutti i giocatori</b>.
        La combinazione delle posizioni dei sei indicatori è la <b>Configurazione</b> della galassia. Ogni pianeta
        richiede una certa Configurazione: quando i requisiti sono tutti soddisfatti, quel pianeta può essere
        colonizzato. Muovendo gli indicatori verso ciò che serve a te, li muovi anche per tutti gli altri.
      </p>
      <p className="muted">
        {MIN_GIOCATORI}-{MAX_GIOCATORI} giocatori · circa 45-90 minuti · {roundPerGiocatori(2)} round in 2,{' '}
        {roundPerGiocatori(3)} in 3, {roundPerGiocatori(4)} in 4, {roundPerGiocatori(5)} da 5 in su · vince chi ha più
        punti vittoria (PV) alla fine dell'ultimo round.
      </p>

      <h2>I tracciati</h2>
      <Tracciati />

      <h2>Preparazione</h2>
      <ol>
        <li>I sei indicatori partono tutti dal livello 3.</li>
        <li>Si mescolano le {PLANETS.length} tessere Pianeta e se ne scoprono 4: è il Mercato.</li>
        <li>
          Si mescola il mazzo Storia ({CARDS.length} carte). Si può giocare con il mazzo completo o con quello ridotto,
          consigliato: {dimensioneMazzoRidotto(MIN_GIOCATORI)} carte a caso fino a 5 giocatori,{' '}
          {[6, 7, 8].map(dimensioneMazzoRidotto).join(', ')} con 6, 7 e 8 (poco più di quelle che si pescano).
        </li>
        <li>
          Ogni giocatore prende 9 omini <Pezzo tipo="omino" colore="#e8590c" /> e 12 armate{' '}
          <Pezzo tipo="armata" colore="#e8590c" /> del proprio colore. Nessuno ha carte in mano all'inizio.
        </li>
      </ol>

      <h2>Il turno</h2>
      <p>Ogni round, ogni giocatore fa un turno completo, sempre nello stesso ordine.</p>
      <h3>Fase A · Movimento politico</h3>
      <p>
        Sposti un indicatore di 1 livello, per due volte: anche su due tracciati diversi. Muovendo due volte lo stesso
        indicatore nella stessa direzione ottieni un movimento di 2 livelli.
      </p>
      <p>
        <b>Divieto d'inversione.</b> Non puoi riportare un indicatore dove stava se l'hai mosso tu in questo turno, né
        se l'hai mosso tu nel tuo turno precedente (es. lo hai portato da 3 a 4: non puoi riportarlo da 4 a 3, ma puoi
        portarlo a 5). Se nessuna mossa rispetta il divieto, eccezionalmente tornano tutte legali.
      </p>
      <h3>Fase B · Azione di plancia (al massimo 1)</h3>
      <p>Se la Configurazione soddisfa tutti i requisiti di una tessera, puoi:</p>
      <ul>
        <li>
          <b>Colonizzare:</b> prendi 1 Pianeta dal Mercato e ci metti un tuo omino. Il Mercato si rimpiazza subito.
        </li>
        <li>
          <b>Schierare</b> (dal round 3): metti 1 tua armata su un Pianeta già in gioco che sia giocabile con la
          Configurazione attuale.
        </li>
      </ul>
      <p>Se più tessere combaciano, ne scegli comunque una sola. La Fase B si può saltare.</p>
      <h3>Fase C · Carta Storia</h3>
      <p>
        Peschi 1 carta. Il limite di mano è 3: se lo superi, ne scarti una coperta a tua scelta. Una carta pescata in
        questo turno non si può rivelare prima del turno successivo, e puoi rivelare al massimo una carta per turno.
      </p>

      <h2>Armate e controllo</h2>
      <p>
        Su ogni Pianeta ogni giocatore può avere al massimo 1 omino e 2 armate. La <b>forza</b> di un giocatore su un
        pianeta è 1 per l'omino più 1 per ogni armata. Il <b>controllore</b> è chi ha più forza; in caso di parità
        vince il fondatore, cioè chi ha l'omino. Le carte Storia possono infrangere questi limiti solo se lo dicono.
      </p>

      <h2>Carte Storia</h2>
      <p>
        Ci sono {subito} carte <b>SUBITO</b>, con un effetto immediato quando le riveli, e {fine} carte{' '}
        <b>FINE PARTITA</b>, che restano in mano e danno PV al conteggio finale. Le carte FINE PARTITA non si giocano mai
        durante la partita.
      </p>
      <p className="nota">
        <b>Nota per la versione digitale.</b> Nel gioco da tavolo una carta si può rivelare in qualunque momento del
        proprio turno. Qui la rivelazione avviene <b>all'inizio del turno, prima di muovere</b>. Tutte le carte restano
        giocabili: quelle che agiscono più avanti nel turno (Riforma, Doppio mandato, Corsa allo spazio, Sussidi,
        Investimenti)
        restano attive fino al momento giusto.
      </p>

      <h2>Fine partita e punteggio</h2>
      <ol>
        <li>+1 PV per ogni tuo omino in gioco.</li>
        <li>+ i PV di ogni Pianeta che controlli.</li>
        <li>+1 PV per ogni carta SUBITO rimasta coperta in mano.</li>
        <li>+2 PV per ogni Segreto di stato scoperto davanti a te.</li>
        <li>Si rivelano le carte FINE PARTITA e si aggiungono i loro PV.</li>
      </ol>
      <p>
        <b>Spareggio:</b> più omini in gioco, poi più armate in gioco, poi vince chi gioca più tardi nell'ordine di
        turno.
      </p>
      <p>
        <b>Varianti facoltative.</b> Chi comincia è avvantaggiato. Per compensarlo si usa una di queste (nelle partite
        simulate funziona meglio la seconda in 2 giocatori, la terza da 3 giocatori in su):
      </p>
      <ul>
        <li>
          <b>Compensazione:</b> a fine partita ogni giocatore prende 1 PV per ogni posto dopo il primo: il 2º +1, il 3º
          +2, il 4º +3 e così via (a 2 giocatori si può provare anche con 2 PV per posto).
        </li>
        <li>
          <b>Chi comincia ruota:</b> a ogni round comincia il giocatore successivo a chi ha cominciato il round prima (a
          2 giocatori chi chiude un round apre anche il successivo). Allo spareggio conta l'ordine dell'ultimo round.
        </li>
        <li>
          <b>Carte di partenza:</b> il 2º giocatore parte con 1 carta Storia, il 3º con 2, dal 4º in poi con 3.
        </li>
      </ul>
    </article>
  );
}

/** Catalogo di pianeti e carte, generato dai JSON in data/. */
export function Catalog() {
  const classi = [
    { id: 'minore', nome: 'Pianeti minori', sub: '1-2 PV · 2 requisiti' },
    { id: 'media', nome: 'Pianeti medi', sub: '3 PV · 3 requisiti' },
    { id: 'maggiore', nome: 'Pianeti maggiori', sub: '4-5 PV · 4-5 requisiti' },
  ] as const;
  return (
    <div className="catalog">
      <section className="panel prose">
        <h1>Pianeti e carte</h1>
        <p className="lead">
          {PLANETS.length} tessere Pianeta per {PLANETS.reduce((a, p) => a + p.pv, 0)} PV complessivi, e{' '}
          {CARDS.length} carte Storia. Ogni requisito indica un tracciato, un operatore (=, ≥, ≤) e un livello.
        </p>
        <Tracciati />
      </section>
      {classi.map((c) => (
        <section className="panel" key={c.id}>
          <h2 className="panel-title">
            {c.nome} <span className="panel-sub">{c.sub}</span>
          </h2>
          <div className="tiles">
            {PLANETS.filter((p) => p.classe === c.id).map((p) => (
              <PlanetTile key={p.id} id={p.id} />
            ))}
          </div>
        </section>
      ))}
      <section className="panel">
        <h2 className="panel-title">
          Carte SUBITO <span className="panel-sub">effetto immediato alla rivelazione</span>
        </h2>
        <div className="hand hand-wide">
          {CARDS.filter((c) => c.tipo === 'subito').map((c) => (
            <CardView key={c.id} id={c.id} />
          ))}
        </div>
      </section>
      <section className="panel">
        <h2 className="panel-title">
          Carte FINE PARTITA <span className="panel-sub">restano in mano, valgono a fine partita</span>
        </h2>
        <div className="hand hand-wide">
          {CARDS.filter((c) => c.tipo === 'fine').map((c) => (
            <CardView key={c.id} id={c.id} />
          ))}
        </div>
      </section>
    </div>
  );
}
