import { useEffect, type RefObject } from 'react';

/**
 * Porta in vista un pannello appena compare (una scelta da fare, la classifica finale), ma solo se
 * non si vede già: tiene conto della barra fissa in alto e non scorre se il pannello è sotto gli occhi.
 */
export function useMostraQuandoAppare(ref: RefObject<HTMLElement | null>, chiave: unknown) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const barra = document.querySelector<HTMLElement>('.action-bar');
    const margine = (barra && getComputedStyle(barra).position === 'sticky' ? barra.offsetHeight : 0) + 10;
    const r = el.getBoundingClientRect();
    if (r.top >= margine && r.top <= window.innerHeight - 140) return;
    const fluido = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, window.scrollY + r.top - margine), behavior: fluido ? 'smooth' : 'auto' });
  }, [ref, chiave]);
}
