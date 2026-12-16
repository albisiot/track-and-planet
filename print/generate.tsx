// npm run print → print/out/track-and-planet-print-and-play.pdf (SPEC §13).
// Due documenti HTML in millimetri, uno verticale e uno orizzontale per la plancia, stampati con
// Playwright e uniti con pdf-lib. Opzione --anteprime: salva anche un PNG per ogni foglio.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PDFDocument } from 'pdf-lib';
import { chromium, type Browser } from 'playwright';
import { renderToStaticMarkup } from 'react-dom/server';
import { PAGINE_PRINT_AND_PLAY } from '../src/ui/pagineStampa';
import { DocumentoOrizzontale, DocumentoVerticale, pagineAttese } from './sheets';

export const NOME_PDF = 'track-and-planet-print-and-play.pdf';

const qui = dirname(fileURLToPath(import.meta.url));
const OUT = join(qui, 'out');
const anteprime = process.argv.includes('--anteprime');

function documento(corpo: string, orizzontale: boolean): string {
  const css = readFileSync(join(qui, 'print.css'), 'utf8');
  const pagina = orizzontale ? '@page { size: A4 landscape; margin: 0; }' : '';
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>TRACK &amp; PLANET · print &amp; play</title>
<style>${css}${pagina}</style>
</head>
<body>${corpo}</body>
</html>`;
}

/** Usa un browser già installato (Chrome o Edge); il Chromium di Playwright solo come ultima scelta. */
async function apriBrowser(): Promise<Browser> {
  const canali = process.env.PW_CHANNEL ? [process.env.PW_CHANNEL] : ['chrome', 'msedge', ''];
  const errori: string[] = [];
  for (const channel of canali) {
    try {
      return await chromium.launch(channel ? { channel } : {});
    } catch (e) {
      errori.push(`${channel || 'chromium'}: ${(e as Error).message.split('\n')[0]}`);
    }
  }
  throw new Error(
    `Nessun browser disponibile per stampare. Installa Chrome o Edge, oppure esegui «npx playwright install chromium».\n${errori.join('\n')}`,
  );
}

// Lo script gira nel browser: è una stringa perché il codice trasformato da tsx non è portabile là.
const CONTROLLO_MISURE = `(() => {
  const out = [];
  for (const el of document.querySelectorAll('[data-misura]')) {
    if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
      out.push(el.dataset.misura + ' (' + el.scrollWidth + '×' + el.scrollHeight + ' px in ' + el.clientWidth + '×' + el.clientHeight + ')');
    }
  }
  return out;
})()`;

async function stampa(browser: Browser, nome: string, corpo: string, orizzontale: boolean): Promise<Uint8Array> {
  const page = await browser.newPage({ deviceScaleFactor: anteprime ? 2 : 1 });
  const html = documento(corpo, orizzontale);
  writeFileSync(join(OUT, `${nome}.html`), html);
  await page.setContent(html, { waitUntil: 'load' });
  await page.emulateMedia({ media: 'print' });
  await page.evaluate('document.fonts.ready');

  const fuori = (await page.evaluate(CONTROLLO_MISURE)) as string[];
  if (fuori.length) throw new Error(`Contenuto che esce dal riquadro in «${nome}»:\n  ${fuori.join('\n  ')}`);

  if (anteprime) {
    mkdirSync(join(OUT, 'anteprime'), { recursive: true });
    const fogli = page.locator('.foglio');
    const n = await fogli.count();
    for (let i = 0; i < n; i++) await fogli.nth(i).screenshot({ path: join(OUT, 'anteprime', `${nome}-${i + 1}.png`) });
  }

  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  await page.close();
  return pdf;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const attese = pagineAttese();
  const browser = await apriBrowser();
  let verticale: Uint8Array;
  let orizzontale: Uint8Array;
  try {
    verticale = await stampa(browser, 'verticale', renderToStaticMarkup(<DocumentoVerticale />), false);
    orizzontale = await stampa(browser, 'plancia', renderToStaticMarkup(<DocumentoOrizzontale />), true);
  } finally {
    await browser.close();
  }

  const v = await PDFDocument.load(verticale);
  const o = await PDFDocument.load(orizzontale);
  if (v.getPageCount() !== attese.verticali || o.getPageCount() !== attese.orizzontali) {
    throw new Error(
      `Pagine inattese: ${v.getPageCount()} verticali (attese ${attese.verticali}) e ${o.getPageCount()} orizzontali (attese ${attese.orizzontali}).`,
    );
  }

  // Ordine della SPEC §13.1: regolamento, aiuti, plancia, tessere, carte, segnalini.
  const finale = await PDFDocument.create();
  const pv = await finale.copyPages(v, v.getPageIndices());
  const po = await finale.copyPages(o, o.getPageIndices());
  for (const p of [pv[0], pv[1], ...po, ...pv.slice(2)]) finale.addPage(p);
  finale.setTitle('TRACK & PLANET · print & play');
  finale.setSubject('Gioco da tavolo: regolamento, plancia, tessere, carte e segnalini da stampare in A4');
  finale.setLanguage('it-IT');
  finale.setCreator('npm run print');
  finale.setProducer('TRACK & PLANET');

  const bytes = await finale.save();
  writeFileSync(join(OUT, NOME_PDF), bytes);
  const totale = finale.getPageCount();
  console.log(`${NOME_PDF}: ${totale} pagine, ${(bytes.length / 1024).toFixed(0)} kB in print/out/`);
  if (totale !== PAGINE_PRINT_AND_PLAY)
    throw new Error(
      `Il PDF ha ${totale} pagine ma la home ne annuncia ${PAGINE_PRINT_AND_PLAY}: aggiorna src/ui/pagineStampa.ts (e CLAUDE.md).`,
    );
}

main().catch((e: unknown) => {
  console.error((e as Error).message);
  process.exit(1);
});
