import { useEffect, useState } from 'react';
import { createGame, randomSeed, type GameConfig, type GameState } from '../engine';
import { Game } from './Game';
import { Catalog, Rules } from './Rules';
import { PRINT_AND_PLAY } from './printAndPlay';
import { PREFERENZE_INIZIALI, Setup, type Preferenze, type Velocita } from './Setup';

type Vista = 'home' | 'regole' | 'catalogo';

function vistaDaHash(): Vista {
  const h = window.location.hash.replace(/^#\/?/, '');
  return h === 'regole' || h === 'catalogo' ? h : 'home';
}

export function App() {
  const [vista, setVista] = useState<Vista>(vistaDaHash);
  const [pref, setPref] = useState<Preferenze>(PREFERENZE_INIZIALI);
  const [cfg, setCfg] = useState<GameConfig | null>(null);
  const [partita, setPartita] = useState<{ id: number; stato: GameState } | null>(null);

  useEffect(() => {
    const on = () => {
      setVista(vistaDaHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const avvia = (c: GameConfig) => {
    setCfg(c);
    setPartita((p) => ({ id: (p?.id ?? 0) + 1, stato: createGame(c) }));
    if (window.location.hash) window.location.hash = '';
    setVista('home');
    window.scrollTo(0, 0);
  };

  const nav = (
    <header className="site-header">
      <a className="brand" href="#/">
        TRACK <span>&amp;</span> PLANET
      </a>
      <nav>
        <a href="#/" className={vista === 'home' ? 'on' : ''}>
          {partita ? 'Partita' : 'Gioca'}
        </a>
        <a href="#/regole" className={vista === 'regole' ? 'on' : ''}>
          Regolamento
        </a>
        <a href="#/catalogo" className={vista === 'catalogo' ? 'on' : ''}>
          Pianeti e carte
        </a>
      </nav>
    </header>
  );

  return (
    <>
      {nav}
      <main className="main">
        {vista === 'regole' && (
          <>
            <Rules />
            <p className="panel print-link">
              Per giocare dal vivo: <a href={PRINT_AND_PLAY}>scarica il print &amp; play</a> (PDF A4, 13 pagine con questo
              regolamento, plancia, tessere, carte e segnalini).
            </p>
          </>
        )}
        {vista === 'catalogo' && <Catalog />}
        {/* la partita resta montata anche mentre si legge il regolamento */}
        <div hidden={vista !== 'home'}>
          {partita ? (
            <Game
              key={partita.id}
              iniziale={partita.stato}
              livello={pref.livello}
              velocita={pref.velocita}
              onVelocita={(v: Velocita) => setPref((p) => ({ ...p, velocita: v }))}
              anteprima={pref.anteprima}
              onAnteprima={(v: boolean) => setPref((p) => ({ ...p, anteprima: v }))}
              onNuova={() => {
                setPartita(null);
                window.scrollTo(0, 0);
              }}
              onRivincita={() => cfg && avvia({ ...cfg, seed: randomSeed() })}
            />
          ) : (
            <Setup
              iniziali={pref}
              onStart={(c, p) => {
                setPref(p);
                avvia(c);
              }}
            />
          )}
        </div>
      </main>
      <footer className="site-footer">
        TRACK &amp; PLANET · gioco da tavolo · versione digitale del gioco v1.2
      </footer>
    </>
  );
}
