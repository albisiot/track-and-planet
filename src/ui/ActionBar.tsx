import {
  attore,
  carteRivelabili,
  pianetiSchierabili,
  planetDef,
  slotColonizzabili,
  trackDef,
  validateCommand,
  type GameState,
} from '../engine';
import { ColorDot } from './Pieces';

interface Props {
  s: GameState;
  /** vero se a decidere adesso è un umano davanti allo schermo */
  umano: boolean;
  onPassa: () => void;
  /** presente quando il giocatore può annullare il suo ultimo movimento */
  onAnnulla?: () => void;
}

/**
 * La barra azione (SPEC §12.2): dice sempre di chi è il turno, in che fase si è, cosa si può fare e
 * quanti movimenti o azioni restano. Un giocatore nuovo deve poter giocare leggendo solo questa.
 */
export function ActionBar({ s, umano, onPassa, onAnnulla }: Props) {
  const a = attore(s);
  const chi = a !== null ? s.giocatori[a] : null;
  const diTurno = s.giocatori[s.turnoDi];

  let fase = '';
  let testo = '';
  let nota = '';
  let bottone: React.ReactNode = null;

  if (s.fase === 'fine') {
    fase = 'Partita finita';
    testo = 'Ecco la classifica con il dettaglio dei punti.';
  } else if (!chi) {
    testo = '';
  } else if (s.sceltaInSospeso) {
    fase = chi.id === s.turnoDi ? 'Scelta' : `Scelta di ${chi.nome}`;
    testo = umano ? s.sceltaInSospeso.titolo : `${chi.nome} sta scegliendo: ${s.sceltaInSospeso.titolo}`;
  } else if (!umano) {
    fase = s.fase === 'A' ? 'Fase A · Movimento' : s.fase === 'B' ? 'Fase B · Azione di plancia' : 'Fase C · Carta';
    testo = chi.bot ? `${chi.nome} (bot) sta giocando…` : `Tocca a ${chi.nome}: passagli il dispositivo.`;
  } else if (s.fase === 'A') {
    fase = 'Fase A · Movimento politico';
    const mov = s.mosseRimaste === 1 ? '1 movimento rimasto' : `${s.mosseRimaste} movimenti rimasti`;
    const rivelabili = carteRivelabili(s).length;
    testo =
      (rivelabili ? 'Inizio turno: se vuoi, rivela 1 carta SUBITO dalla mano, poi ' : '') +
      `${rivelabili ? 'muovi' : 'Muovi'} gli indicatori con ▲ ▼ sui tracciati: ${mov}.`;
    nota = rivelabili
      ? 'Nella versione digitale le carte si rivelano solo prima del primo movimento. '
      : '';
    nota +=
      'Due passi sullo stesso tracciato nella stessa direzione fanno un movimento di 2 livelli. Non puoi riportare indietro un indicatore che hai mosso in questo turno o nel tuo turno precedente.';
  } else if (s.fase === 'B') {
    fase = 'Fase B · Azione di plancia';
    const col = slotColonizzabili(s, s.turnoDi).length;
    const sch = pianetiSchierabili(s, s.turnoDi).length;
    const resta = s.azioniPlanciaMax - s.azioniPlanciaUsate;
    const parti: string[] = [];
    if (col)
      parti.push(`colonizzare ${col === 1 ? 'la tessera evidenziata' : `una delle ${col} tessere evidenziate`} (▶ COLONIZZA)`);
    if (sch) parti.push(`schierare un'armata (▶ SCHIERA ARMATA, ${sch === 1 ? '1 pianeta' : `${sch} pianeti`})`);
    testo = parti.length
      ? `Puoi ${parti.join(' oppure ')}. ${resta === 1 ? 'Ti resta 1 azione' : `Ti restano ${resta} azioni`}.`
      : 'Nessuna tessera combacia con la Configurazione: passa e pesca una carta.';
    const pass = validateCommand(s, { tipo: 'passaFaseB' }) === null;
    bottone = pass ? (
      <button className="btn btn-light" onClick={onPassa}>
        {s.azioniPlanciaUsate > 0 ? 'Fine turno ▶' : 'Passa e pesca ▶'}
      </button>
    ) : null;
  }

  const stato: string[] = [];
  if (s.fase !== 'fine') for (const b of s.bloccoTracciati)
    stato.push(`🔒 ${trackDef(b.tracciato).nome} bloccato fino al turno di ${s.giocatori[b.proprietario].nome}`);
  if (s.bloccoNavale && s.fase !== 'fine') stato.push(`⚓ Blocco navale fino al turno di ${s.giocatori[s.bloccoNavale.proprietario].nome}`);
  if (s.fase !== 'fine') {
    const fino = (g: number) => `fino al turno di ${s.giocatori[g].nome}`;
    for (const l of s.lobby)
      stato.push(`${l.direzione === 1 ? '⬆' : '⬇'} Lobby: ${trackDef(l.tracciato).nome} solo ${l.direzione === 1 ? 'in su' : 'in giù'} ${fino(l.proprietario)}`);
    for (const a of s.assedio) stato.push(`🛡 Assedio di ${planetDef(a.planetId).nome} ${fino(a.proprietario)}`);
    for (const e of s.esclusiva)
      stato.push(`📜 ${planetDef(e.planetId).nome} riservata a ${s.giocatori[e.proprietario].nome} ${fino(e.proprietario)}`);
    if (s.censura) stato.push(`🤐 Censura: solo ${s.giocatori[s.censura.proprietario].nome} può rivelare carte, ${fino(s.censura.proprietario)}`);
    if (s.sfiduciaAttiva) stato.push('Mozione di sfiducia: niente azioni di plancia');
    if (s.ostruzionismoAttivo) stato.push('Ostruzionismo: 1 solo movimento');
    if (s.investimentiAttivi) stato.push('Investimenti: colonizzando peschi 2 carte');
    if (s.azioniPlanciaMax > 1) stato.push(`Doppio mandato: ${s.azioniPlanciaMax} azioni`);
    if (s.corsaAlloSpazio) stato.push('Corsa allo spazio attiva');
    if (s.riformaInSospeso) stato.push('Riforma dopo la Fase B');
    if (s.sussidiAttivi) stato.push('Sussidi attivi');
  }

  return (
    <div className="action-bar" role="status" aria-live="polite">
      <div className="ab-main">
        <div className="ab-who">
          <span className="ab-round">
            Round {s.round}/{s.roundTotali}
          </span>
          {s.fase !== 'fine' && (
            <span className="ab-turn">
              <ColorDot colore={diTurno.colore} /> Turno di <b>{diTurno.nome}</b>
            </span>
          )}
          {fase && <span className="ab-phase">{fase}</span>}
        </div>
        <div className="ab-text">{testo}</div>
        {nota && <div className="ab-hint">{nota}</div>}
        {stato.length > 0 && (
          <div className="ab-flags">
            {stato.map((x) => (
              <span key={x} className="ab-flag">
                {x}
              </span>
            ))}
          </div>
        )}
      </div>
      {(bottone || onAnnulla) && (
        <div className="ab-actions">
          {onAnnulla && (
            <button className="btn btn-ghost" onClick={onAnnulla} title="Annulla l'ultimo movimento (Ctrl+Z)">
              ↶ Annulla movimento
            </button>
          )}
          {bottone}
        </div>
      )}
    </div>
  );
}
