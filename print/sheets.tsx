// Fogli del print & play (SPEC §13). Tutto è ricavato dai JSON in data/ attraverso il motore:
// aggiungere un pianeta o una carta aggiorna il PDF senza toccare questo file.

import type { CSSProperties, ReactNode } from 'react';
import {
  CARDS,
  COLORI_GIOCATORI,
  LIMITE_MANO,
  NOMI_COLORI,
  PLANETS,
  TRACKS,
  cardDef,
  expandDeck,
  MAX_GIOCATORI,
  MIN_GIOCATORI,
  roundPerGiocatori,
  type Planet,
} from '../src/engine';
import { Rules } from '../src/ui/Rules';
import { Pezzo } from '../src/ui/Pieces';
import { TrackIcon } from '../src/ui/TrackIcon';

export const TESSERE_PER_FOGLIO = 12;
export const CARTE_PER_FOGLIO = 9;
const LIVELLI = [5, 4, 3, 2, 1] as const;
const OMINI = 9;
const ARMATE = 12;
/** Colori di segnalini per foglio: con 8 colori i segnalini stanno su 2 pagine. */
const COLORI_PER_FOGLIO = 4;

/** I numeri di giocatori raggruppati per durata: 2 → 8 round, 3 → 6, 4 → 5, 5-8 → 4. */
function fasceRound(): { etichetta: string; round: number }[] {
  const out: { da: number; a: number; round: number }[] = [];
  for (let n = MIN_GIOCATORI; n <= MAX_GIOCATORI; n++) {
    const r = roundPerGiocatori(n);
    const ultima = out[out.length - 1];
    if (ultima && ultima.round === r) ultima.a = n;
    else out.push({ da: n, a: n, round: r });
  }
  return out.map((f) => ({ etichetta: f.da === f.a ? `${f.da} giocatori` : `${f.da}-${f.a} giocatori`, round: f.round }));
}
const BIANCO = '#fffdf8';

type Requisito = Planet['requisiti'][number];

function rispetta(livello: number, r: Requisito): boolean {
  if (r.op === '=') return livello === r.valore;
  if (r.op === '>=') return livello >= r.valore;
  return livello <= r.valore;
}

function aGruppi<T>(xs: readonly T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
  return out;
}

const colore = (c: string) => ({ '--c': c }) as CSSProperties;

function Foglio({
  classe,
  titolo,
  nota,
  children,
}: {
  classe: string;
  titolo?: string;
  nota?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`foglio ${classe}`} data-misura={titolo ?? classe}>
      {titolo && (
        <header className="f-testa">
          <span className="marchio">
            TRACK <span>&amp;</span> PLANET
          </span>
          <span className="f-titolo">{titolo}</span>
        </header>
      )}
      {nota && <p className="f-nota">{nota}</p>}
      {children}
    </section>
  );
}

// ---------- tessera Pianeta (§13.2) ----------

/** Miniatura dei 6 tracciati: accese le caselle che soddisfano il requisito, grigie le colonne ignorate. */
export function MiniTracciati({ pianeta }: { pianeta: Planet }) {
  return (
    <div className="mini" aria-hidden="true">
      <div className="mini-assi">
        <span className="mini-testa" />
        {LIVELLI.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
      {TRACKS.map((t) => {
        const req = pianeta.requisiti.find((r) => r.tracciato === t.id);
        return (
          <div key={t.id} className={`mini-col${req ? '' : ' spenta'}`} style={colore(t.colore)}>
            <span className="mini-testa">
              <TrackIcon id={t.id} color={BIANCO} />
            </span>
            {LIVELLI.map((l) => (
              <span key={l} className={req && rispetta(l, req) ? 'accesa' : undefined} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function Tessera({ pianeta }: { pianeta: Planet }) {
  return (
    <div className={`tessera t-${pianeta.classe}`} data-misura={`tessera ${pianeta.nome}`}>
      <div className="t-testa">
        <div>
          <div className="t-classe">{pianeta.classe}</div>
          <div className="t-nome">{pianeta.nome}</div>
        </div>
        <div className="t-pv">
          {pianeta.pv}
          <small>PV</small>
        </div>
      </div>
      <MiniTracciati pianeta={pianeta} />
      <div className="t-presenze" />
    </div>
  );
}

// ---------- carta Storia ----------

export function Carta({ id }: { id: string }) {
  const c = cardDef(id);
  return (
    <div className={`carta c-${c.tipo}`} data-misura={`carta ${c.nome}`}>
      <div className="c-tipo">{c.tipo === 'subito' ? 'SUBITO' : 'FINE PARTITA'}</div>
      <div className="c-nome">{c.nome}</div>
      <div className="c-testo">{c.testo}</div>
      <div className="c-piede">
        {c.tipo === 'subito'
          ? 'Effetto immediato quando la riveli nel tuo turno. Coperta in mano a fine partita: +1 PV.'
          : 'Non si gioca: resta in mano e si rivela al conteggio finale.'}
      </div>
    </div>
  );
}

// ---------- pagina 1: regolamento ----------

/** Un pianeta d'esempio che usa tutti e tre gli operatori, per spiegare la miniatura. */
function pianetaEsempio(): Planet {
  return (
    PLANETS.find((p) => (['=', '>=', '<='] as const).every((op) => p.requisiti.some((r) => r.op === op))) ??
    PLANETS[0]
  );
}

function descriviRequisito(r: Requisito): string {
  const t = TRACKS.find((x) => x.id === r.tracciato)!;
  if (r.op === '=') return `${t.nome} esattamente ${r.valore}: una casella accesa`;
  if (r.op === '>=') return `${t.nome} almeno ${r.valore}: caselle accese dal ${r.valore} in su`;
  return `${t.nome} al massimo ${r.valore}: caselle accese dal ${r.valore} in giù`;
}

function ComeSiLegge() {
  const p = pianetaEsempio();
  return (
    <div className="box">
      <h2>Come si legge una tessera</h2>
      <div className="esempio">
        <Tessera pianeta={p} />
      </div>
      <p>
        Sulla tessera c'è una miniatura dei sei tracciati, nello stesso ordine della plancia (5 in alto, 1 in basso).
        Le caselle <b>colorate</b> sono i livelli che vanno bene; quelle bianche sono livelli sbagliati di un tracciato
        che conta; le colonne <b>grigie</b> sono tracciati che il pianeta ignora. Per {p.nome}:
      </p>
      <ul>
        {p.requisiti.map((r) => (
          <li key={r.tracciato}>{descriviRequisito(r)}</li>
        ))}
      </ul>
      <p>
        Il bordo dice il valore: sottile per i pianeti minori, medio per i medi, spesso per i maggiori. Il riquadro
        tratteggiato ospita omini e armate.
      </p>
    </div>
  );
}

function Materiali() {
  const fine = CARDS.filter((c) => c.tipo === 'fine').length;
  return (
    <div className="box">
      <h2>Materiali</h2>
      <ul>
        <li>1 plancia con i 6 tracciati, il segnaround e il Mercato</li>
        <li>
          {PLANETS.length} tessere Pianeta e {CARDS.length} carte Storia ({CARDS.length - fine} SUBITO, {fine} FINE
          PARTITA)
        </li>
        <li>6 indicatori dei tracciati e 1 segnalino round</li>
        <li>
          {COLORI_GIOCATORI.length} set di pezzi, uno per colore: {OMINI} omini e {ARMATE} armate ciascuno
        </li>
        <li>2 aiuti giocatore</li>
      </ul>
      <p className="muted">
        Stampa in A4 al 100% (senza «adatta alla pagina»). Le carte non hanno retro: stampa su carta spessa o incolla i
        fogli su cartoncino prima di ritagliare.
      </p>
    </div>
  );
}

function PaginaRegole() {
  return (
    <Foglio classe="regole" titolo="Regolamento · print & play">
      <div className="regole-colonne" data-misura="colonne del regolamento">
        <Rules />
        <ComeSiLegge />
        <Materiali />
      </div>
    </Foglio>
  );
}

// ---------- pagina 2: aiuti giocatore ----------

function LegendaTracciati() {
  return (
    <ul className="legenda">
      {TRACKS.map((t) => (
        <li key={t.id}>
          <span className="sw" style={{ background: t.colore }}>
            <TrackIcon id={t.id} color={BIANCO} />
          </span>
          <b>{t.id}</b> {t.nome}
        </li>
      ))}
    </ul>
  );
}

function Aiuto() {
  return (
    <div className="aiuto" data-misura="aiuto giocatore">
      <div className="a-testa">
        <div>
          <span className="marchio">
            TRACK <span>&amp;</span> PLANET
          </span>
          <span className="a-sotto">Aiuto giocatore</span>
        </div>
        <LegendaTracciati />
      </div>
      <div className="a-colonne">
        <div>
          <h3>Il tuo turno</h3>
          <p>
            <b>A · Movimento politico.</b> 2 movimenti da 1 livello, anche sullo stesso indicatore (2 livelli nella stessa
            direzione).
          </p>
          <p>
            <b>Divieto d'inversione:</b> non riporti indietro un indicatore che hai mosso tu in questo turno o nel tuo turno
            precedente. Se nessuna mossa è possibile, il divieto cade.
          </p>
          <p>
            <b>B · Azione di plancia</b> (al massimo 1, facoltativa).
          </p>
          <ul>
            <li>
              <b>Colonizza:</b> prendi un Pianeta del Mercato che combacia con la Configurazione e mettici un omino.
            </li>
            <li>
              <b>Schiera</b> (dal round 3): metti un'armata su un Pianeta in gioco che combacia.
            </li>
          </ul>
          <p>
            <b>C · Carta Storia.</b> Peschi 1 carta. Limite di mano {LIMITE_MANO}: scarti coperta quella in più.
          </p>
        </div>
        <div>
          <h3>Carte e pianeti</h3>
          <p>
            Riveli al massimo <b>1 carta SUBITO per turno</b>, mai quella pescata in questo turno. Le carte FINE PARTITA
            restano in mano fino al conteggio.
          </p>
          <p>
            Su ogni Pianeta, per giocatore: al massimo <b>1 omino e 2 armate</b>.
          </p>
          <p>
            <b>Forza</b> = 1 per l'omino + 1 per ogni armata. Controlla il pianeta chi ha più forza; in parità vince il
            fondatore, cioè chi ha l'omino.
          </p>
          <p>
            <b>Tessere:</b> caselle colorate = livelli giusti, bianche = livelli sbagliati, colonna grigia = tracciato
            ignorato.
          </p>
        </div>
        <div>
          <h3>Fine partita</h3>
          <table className="a-round">
            <tbody>
              {fasceRound().map((f) => (
                <tr key={f.etichetta}>
                  <td>{f.etichetta}</td>
                  <td>
                    <b>{f.round}</b> round
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ol>
            <li>+1 PV per ogni tuo omino in gioco</li>
            <li>+ i PV dei Pianeti che controlli</li>
            <li>+1 PV per ogni carta SUBITO coperta in mano</li>
            <li>+2 PV per ogni Segreto di stato scoperto</li>
            <li>+ i PV delle carte FINE PARTITA</li>
          </ol>
          <p>
            <b>Spareggio:</b> più omini in gioco, poi più armate, poi chi gioca più tardi nell'ordine di turno.
          </p>
        </div>
      </div>
    </div>
  );
}

function PaginaAiuti() {
  return (
    <Foglio classe="aiuti">
      <Aiuto />
      <div className="taglio">ritaglia qui</div>
      <Aiuto />
    </Foglio>
  );
}

// ---------- pagina 3: plancia (A4 orizzontale, §13.3) ----------

function Plancia() {
  const roundMax = Math.max(...fasceRound().map((f) => f.round));
  return (
    <Foglio classe="plancia">
      <div className="p-tracciati">
        {TRACKS.map((t) => (
          <div key={t.id} className="p-col" style={colore(t.colore)}>
            <div className="p-testa">
              <TrackIcon id={t.id} color={BIANCO} />
              <b>{t.id}</b>
              <span>{t.nome}</span>
            </div>
            {LIVELLI.map((l) => (
              <div key={l} className="p-cella">
                {l}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="p-lato">
        <div className="marchio grande">
          TRACK <span>&amp;</span> PLANET
        </div>
        <h3>Round</h3>
        <div className="p-round">
          {Array.from({ length: roundMax }, (_, i) => (
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <p className="muted">
          {fasceRound()
            .map((f) => `${f.etichetta.replace(' ', '\u00a0')}:\u00a0${f.round}\u00a0round`)
            .join(' · ')}
        </p>
        <h3>Il turno</h3>
        <ol className="p-turno">
          <li>
            <b>A</b> Muovi gli indicatori: 2 movimenti, rispettando il divieto d'inversione.
          </li>
          <li>
            <b>B</b> Al massimo 1 azione: colonizza un Pianeta del Mercato o, dal round 3, schiera un'armata.
          </li>
          <li>
            <b>C</b> Pesca 1 carta Storia (limite di mano {LIMITE_MANO}).
          </li>
        </ol>
        <p className="muted">Gli indicatori partono tutti dal livello 3.</p>
      </div>
      <div className="p-mercato">
        <div className="p-etichetta">
          <b>Mercato</b>
          <span>4 tessere scoperte: si rimpiazza subito</span>
        </div>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="p-slot" />
        ))}
      </div>
    </Foglio>
  );
}

// ---------- pagine 4-6 e 7-12: tessere e carte ----------

function FogliTessere() {
  const gruppi = aGruppi(PLANETS, TESSERE_PER_FOGLIO);
  return (
    <>
      {gruppi.map((g, i) => (
        <Foglio key={i} classe="tessere">
          <div className="griglia-tessere" data-misura={`foglio tessere ${i + 1}`}>
            {g.map((p) => (
              <Tessera key={p.id} pianeta={p} />
            ))}
          </div>
        </Foglio>
      ))}
    </>
  );
}

function FogliCarte() {
  const gruppi = aGruppi(expandDeck(), CARTE_PER_FOGLIO);
  return (
    <>
      {gruppi.map((g, i) => (
        <Foglio
          key={i}
          classe="carte"
          titolo={`Carte Storia · foglio ${i + 1} di ${gruppi.length}`}
          nota="Le carte non hanno retro: stampa su carta spessa o incolla il foglio su cartoncino prima di ritagliare."
        >
          <div className="griglia-carte">
            {g.map((id) => (
              <Carta key={id} id={id} />
            ))}
          </div>
        </Foglio>
      ))}
    </>
  );
}

// ---------- ultime pagine: segnalini (§13.4) ----------

function Segnalini() {
  const fogli = aGruppi(
    COLORI_GIOCATORI.map((c, i) => ({ c, i })),
    COLORI_PER_FOGLIO,
  );
  return (
    <>
      {fogli.map((colori, f) => (
        <FoglioSegnalini key={f} colori={colori} pagina={f + 1} di={fogli.length} />
      ))}
    </>
  );
}

function FoglioSegnalini({ colori, pagina, di }: { colori: { c: string; i: number }[]; pagina: number; di: number }) {
  const ultimo = pagina === di;
  return (
    <Foglio classe="segnalini" titolo={di > 1 ? `Segnalini ${pagina}/${di}` : 'Segnalini'}>
      {pagina === 1 && (
        <p className="muted">
          Ritaglia i quadretti e incollali su cartoncino. Ogni giocatore prende {OMINI} omini e {ARMATE} armate del
          proprio colore; i dischi sono gli indicatori dei tracciati.
        </p>
      )}
      {colori.map(({ c, i }) => (
        <div key={c} className="s-colore">
          <h3>
            {NOMI_COLORI[i]} <span className="muted">· {OMINI} omini e {ARMATE} armate</span>
          </h3>
          {(['omino', 'armata'] as const).map((tipo) => (
            <div key={tipo} className="s-riga">
              {Array.from({ length: tipo === 'omino' ? OMINI : ARMATE }, (_, k) => (
                <span key={k} className="gettone" style={colore(c)}>
                  <Pezzo tipo={tipo} colore={c} />
                </span>
              ))}
            </div>
          ))}
        </div>
      ))}
      {ultimo && (
        <>
          <h3>Indicatori dei tracciati e segnalino round</h3>
          <div className="s-riga indicatori">
            {TRACKS.map((t) => (
              <span key={t.id} className="indicatore" style={colore(t.colore)}>
                <TrackIcon id={t.id} color={BIANCO} />
                <b>{t.id}</b>
              </span>
            ))}
            <span className="indicatore round">
              <b>ROUND</b>
            </span>
          </div>
        </>
      )}
    </Foglio>
  );
}

// ---------- i due documenti ----------

/** Pagine verticali: regolamento, aiuti, tessere, carte, segnalini (la plancia è a parte). */
export function DocumentoVerticale() {
  return (
    <>
      <PaginaRegole />
      <PaginaAiuti />
      <FogliTessere />
      <FogliCarte />
      <Segnalini />
    </>
  );
}

export function DocumentoOrizzontale() {
  return <Plancia />;
}

/** Pagine attese, ricavate dai dati: regolamento e aiuti, tessere, carte, segnalini, più la plancia (SPEC §13.1). */
export function pagineAttese(): { verticali: number; orizzontali: number } {
  return {
    verticali:
      2 +
      Math.ceil(PLANETS.length / TESSERE_PER_FOGLIO) +
      Math.ceil(expandDeck().length / CARTE_PER_FOGLIO) +
      Math.ceil(COLORI_GIOCATORI.length / COLORI_PER_FOGLIO),
    orizzontali: 1,
  };
}
