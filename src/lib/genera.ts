import type { Pratica } from '../themes/tipi';
import { temi } from '../themes';

/** Caricato solo quando serve: pdfmake pesa più di tutto il resto del sito. */
export async function generaPdf(p: Pratica, accolta: boolean, idTema = 'polo-nord'): Promise<Blob> {
  const { default: pdfMake } = await import('pdfmake/build/pdfmake.min.js');
  const tema = temi[idTema];
  pdfMake.addFonts(
    Object.fromEntries(Object.entries(tema.font).map(([nome, stili]) => [
      nome, Object.fromEntries(Object.entries(stili).map(([s, url]) => [s, new URL(url, location.href).href])),
    ])),
  );
  return pdfMake.createPdf(accolta ? tema.certificato(p) : tema.diniego(p)).getBlob();
}
