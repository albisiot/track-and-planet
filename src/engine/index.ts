// API pubblica del motore. Nessuna dipendenza da React o dal DOM: gira anche in Node.

export * from './types';
export { PLANETS, CARDS, TRACKS, ICONS, planetDef, cardDef, cardFx, trackDef, expandDeck, validateData } from './data';
export {
  soddisfa,
  giocabile,
  forza,
  presente,
  controllore,
  armateDi,
  armateTotali,
  canAddArmy,
  mosseLegali,
  mosseBase,
  mossaStretta,
  tracciatoBloccato,
  slotColonizzabili,
  pianetiSchierabili,
  pianetiControllati,
  roundPerGiocatori,
  primoDelRound,
  posizioneNelRound,
  giocatoreDopo,
  trovaMossa,
  LIMITE_MANO,
} from './rules';
export { createGame, COLORI_GIOCATORI, NOMI_COLORI, DIMENSIONE_MAZZO_RIDOTTO, MAX_COMPENSAZIONE, MIN_GIOCATORI, MAX_GIOCATORI, dimensioneMazzoRidotto, cartePartenzaPer, descriviCarteDiPartenza } from './setup';
export {
  applyCommand,
  validateCommand,
  attore,
  puoRivelare,
  carteRivelabili,
  IllegalCommandError,
} from './turn';
export { bonusTerraformazione, calcolaPunteggi, punteggioFine, type Risultato, type Voce } from './scoring';
export { setMoveAuditor, type MoveKind, type MoveAuditor } from './ops';
export { randomSeed } from './rng';
