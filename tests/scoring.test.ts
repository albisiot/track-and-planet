import { describe, expect, it } from 'vitest';
import { CARDS, calcolaPunteggi, createGame, punteggioFine, type GameState } from '../src/engine';

function scenario(): GameState {
  const s = structuredClone(
    createGame({
      giocatori: [
        { nome: 'Anna', bot: true },
        { nome: 'Bruno', bot: true },
      ],
      mazzo: 'completo',
      seed: 7,
    }),
  );
  const ids = ['amsterra', 'pondravica', 'grovak', 'elyssendrae'];
  s.inGioco = [
    { planetId: 'amsterra', fondatore: 0, armate: { 0: 2 } },
    { planetId: 'pondravica', fondatore: 0, armate: { 0: 2 } },
    { planetId: 'grovak', fondatore: 0, armate: {} },
    { planetId: 'elyssendrae', fondatore: 0, armate: { 0: 1 } },
  ];
  s.mazzoPianeti = s.mazzoPianeti.filter((x) => !ids.includes(x));
  s.mercato = s.mercato.map((x) => (x && ids.includes(x) ? null : x));
  s.giocatori[0].riservaOmini = 5;
  s.giocatori[0].riservaArmate = 7;
  return s;
}

describe('carte FINE PARTITA (§9, esempio di §14.2)', () => {
  const attesi: Record<string, number> = {
    fortezza: 2,
    corona: 3,
    equilibrio: 3,
    rete: 2,
    contatto: 0,
    modello: 3,
    concordia: 2,
    totale: 4,
    minore: 0,
    culla: 2,
  };
  for (const [id, pv] of Object.entries(attesi)) {
    it(`${id} = ${pv}`, () => expect(punteggioFine(scenario(), 0, id)).toBe(pv));
  }

  it('le altre carte nello stesso scenario', () => {
    const s = scenario();
    // MIL: amsterra, pondravica, grovak → 3 ≥ 2
    expect(punteggioFine(s, 0, 'egemonia')).toBe(2);
    // ECO: amsterra, grovak, elyssendrae
    expect(punteggioFine(s, 0, 'commercio')).toBe(2);
    // CUL: grovak, elyssendrae
    expect(punteggioFine(s, 0, 'rinascimento')).toBe(2);
    // DIP: grovak, elyssendrae
    expect(punteggioFine(s, 0, 'trionfo')).toBe(2);
    // NAT: pondravica, elyssendrae
    expect(punteggioFine(s, 0, 'custodi')).toBe(2);
    // 5 armate → 2
    expect(punteggioFine(s, 0, 'flotta')).toBe(2);
    // 4 omini
    expect(punteggioFine(s, 0, 'espansione')).toBe(2);
    // massimo di armate su un pianeta = 2 (amsterra e pondravica), controllati da Anna
    expect(punteggioFine(s, 0, 'simbolica')).toBe(3);
    // Bruno non ha nulla, salvo le carte che premiano chi resta indietro o tiene le forze in riserva
    const bruno: Record<string, number> = { rincorsa: 1, arsenale: 2, pulite: 3 };
    for (const c of CARDS.filter((c) => c.tipo === 'fine')) expect(punteggioFine(s, 1, c.id), c.id).toBe(bruno[c.id] ?? 0);
  });

  it('le carte FINE PARTITA dell’espansione nello stesso scenario', () => {
    const s = scenario();
    const anna: Record<string, number> = {
      collezione: 3, // un pianeta minore, uno medio e due maggiori
      media: 1, // un solo pianeta da 3 PV
      tesoro: 3, // 1 + 3 + 5 + 4 = 13 PV
      dominio: 2, // 4 pianeti contro 0
      rincorsa: 0,
      guarnigione: 3, // armate su Amsterra, Pondravica ed Elyssendrae, non su Grovak
      invasore: 0, // li ha fondati tutti lei
      esercito: 2, // armate su Amsterra, Pondravica ed Elyssendrae
      arsenale: 0, // 7 in riserva contro le 12 di Bruno
      pace: 2, // MIL su Amsterra, DIP su Grovak
      progresso: 2, // SCI su Pondravica, NAT su Elyssendrae
      eta: 2, // ECO su Amsterra, CUL su Grovak
      moderati: 2, // tutti e 4 hanno un requisito «= 3»
      liberi: 2, // Amsterra ECO≥4, Elyssendrae CUL≥4
      infiltrati: 0,
      biblioteca: 0, // mano vuota
      pulite: 3, // nessuna carta SUBITO in mano
      signore: 3, // 5 armate contro 0
    };
    for (const [id, pv] of Object.entries(anna)) expect(punteggioFine(s, 0, id), id).toBe(pv);
    // Invasore: 1 PV con armate su un pianeta altrui, 3 se ne controlla uno; Esercito: 1 PV con 2 pianeti
    s.inGioco[0].armate[1] = 1; // Amsterra: Anna 1 + 2, Bruno 1
    expect(punteggioFine(s, 1, 'invasore')).toBe(1);
    s.inGioco[3].armate[1] = 2; // Elyssendrae: Anna 1 + 1, Bruno 2 → la parità va al fondatore
    expect(punteggioFine(s, 1, 'invasore')).toBe(1);
    expect(punteggioFine(s, 1, 'esercito')).toBe(1);
    s.inGioco[1].armate = { 1: 2 }; // Pondravica: Anna 1, Bruno 2 → la controlla Bruno
    expect(punteggioFine(s, 1, 'invasore')).toBe(3);
    expect(punteggioFine(s, 1, 'esercito')).toBe(2);
    // la coppia deve stare su due pianeti diversi: un solo pianeta con MIL e DIP non basta
    s.inGioco = [{ planetId: 'grovak', fondatore: 0, armate: {} }];
    expect(punteggioFine(s, 0, 'pace')).toBe(0);
    // Collezionista: due classi valgono 1 PV; Dominio assoluto e Arsenale valgono anche in parità
    s.inGioco = [
      { planetId: 'grovak', fondatore: 0, armate: {} },
      { planetId: 'amsterra', fondatore: 0, armate: {} },
      { planetId: 'kronoc', fondatore: 1, armate: {} },
      { planetId: 'baitello', fondatore: 1, armate: {} },
    ];
    expect(punteggioFine(s, 0, 'collezione')).toBe(1);
    expect(punteggioFine(s, 0, 'dominio')).toBe(2);
    expect(punteggioFine(s, 1, 'dominio')).toBe(2);
    s.giocatori[0].riservaArmate = s.giocatori[1].riservaArmate;
    expect(punteggioFine(s, 0, 'arsenale')).toBe(2);
    expect(punteggioFine(s, 1, 'arsenale')).toBe(2);
    // Biblioteca conta le altre FINE PARTITA in mano, Mani pulite si perde con una SUBITO
    s.giocatori[0].mano = ['biblioteca', 'totale', 'corona', 'rivoluzione'];
    expect(punteggioFine(s, 0, 'biblioteca')).toBe(2);
    expect(punteggioFine(s, 0, 'pulite')).toBe(0);
  });

  it('il dettaglio del punteggio finale è voce per voce', () => {
    const s = scenario();
    s.giocatori[0].mano = ['totale', 'congiuntura'];
    s.giocatori[0].scoperte = ['segreto'];
    const [primo] = calcolaPunteggi(s);
    expect(primo.nome).toBe('Anna');
    const v = Object.fromEntries(primo.voci.map((x) => [x.etichetta, x.pv]));
    expect(v['Omini in gioco']).toBe(4);
    expect(v['Pianeti controllati']).toBe(13);
    expect(v['Carte SUBITO coperte']).toBe(1);
    expect(v['Segreto di stato']).toBe(2);
    expect(v['Egemonia totale']).toBe(4);
    expect(primo.totale).toBe(24);
  });
});

describe('spareggio (§10)', () => {
  it('a parità di tutto vince chi gioca più tardi', () => {
    const s = structuredClone(scenario());
    s.inGioco = [];
    const r = calcolaPunteggi(s);
    expect(r[0].nome).toBe('Bruno');
  });
  it('a parità di PV vince chi ha più omini', () => {
    const s = structuredClone(scenario());
    // Anna: pondravica (omino 1 + 3 PV) = 4; Bruno: kronoc (omino 1 + 1 PV) + 2 Segreti? no: armate
    s.inGioco = [
      { planetId: 'pondravica', fondatore: 0, armate: {} },
      { planetId: 'kronoc', fondatore: 1, armate: {} },
      { planetId: 'baitello', fondatore: 1, armate: {} },
    ];
    // Anna 1 + 3 = 4; Bruno 2 + 1 + 1 = 4 → Bruno ha più omini
    const r = calcolaPunteggi(s);
    expect(r[0].totale).toBe(r[1].totale);
    expect(r[0].nome).toBe('Bruno');
  });
});

describe('variante: compensazione per l’ordine di turno (§10.1)', () => {
  const partita = (n: number, compensazione?: number) =>
    createGame({
      giocatori: Array.from({ length: n }, (_, i) => ({ nome: `G${i + 1}`, bot: true })),
      mazzo: 'ridotto',
      seed: 11,
      compensazione,
    });
  const voce = (s: GameState, g: number) =>
    calcolaPunteggi(s)
      .find((r) => r.giocatore === g)!
      .voci.find((v) => v.etichetta.startsWith('Compensazione'));

  it('senza variante non c’è nessuna voce in più', () => {
    const s = partita(4);
    expect(s.compensazione).toBe(0);
    for (const g of [0, 1, 2, 3]) expect(voce(s, g)).toBeUndefined();
  });

  it('il posto k prende k × compensazione PV, il primo niente', () => {
    for (const c of [1, 2]) {
      const s = partita(4, c);
      expect(voce(s, 0)).toBeUndefined();
      for (const g of [1, 2, 3]) expect(voce(s, g)?.pv).toBe(g * c);
      const base = calcolaPunteggi(partita(4));
      for (const r of calcolaPunteggi(s)) expect(r.totale).toBe(base.find((x) => x.giocatore === r.giocatore)!.totale + r.giocatore * c);
    }
  });

  it('la compensazione entra nel totale prima dello spareggio', () => {
    // a parità di tutto il resto vincerebbe comunque l'ultimo; con la variante il distacco cresce
    const s = partita(2, 1);
    const r = calcolaPunteggi(s);
    expect(r[0].giocatore).toBe(1);
    expect(r[0].totale - r[1].totale).toBe(1);
  });

  it('rifiuta valori fuori misura', () => {
    for (const c of [-1, 1.5, 4]) expect(() => partita(2, c)).toThrow(/compensazione/);
  });
});
