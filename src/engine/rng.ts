// Generatore casuale deterministico (mulberry32). Ogni sorgente casuale del gioco passa da qui.

export interface RngHolder {
  rng: number;
}

/** Estrae un numero in [0, 1) e fa avanzare lo stato del generatore contenuto in `h`. */
export function nextRandom(h: RngHolder): number {
  let t = (h.rng = (h.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(h: RngHolder, n: number): number {
  return Math.floor(nextRandom(h) * n);
}

/** Mescola una copia dell'array (Fisher-Yates). */
export function shuffle<T>(h: RngHolder, arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(h, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Generatore indipendente, per chi deve estrarre numeri senza toccare lo stato di partita (il bot). */
export function createRng(seed: number): RngHolder {
  return { rng: seed | 0 };
}

/** Mescola più interi in un seme (per derivare generatori locali riproducibili). */
export function mixSeed(...parts: number[]): number {
  let h = 0x811c9dc5;
  for (const p of parts) {
    h ^= p | 0;
    h = Math.imul(h, 0x01000193);
    h ^= h >>> 13;
  }
  return h | 0;
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}
