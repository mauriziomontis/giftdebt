import type { Testi } from '../i18n/it';
import type { Credito } from '../lib/credito';

export interface Pratica {
  t: Testi;
  protocollo: string;
  nome: string;
  nascita: string;
  dal: string;
  al: string;
  oggi: string;
  credito: Credito;
  risposte: { etichetta: string; valore: string }[];
  debitore: string;
}

/** Un tema riceve i dati già pronti e decide solo l'aspetto del documento. */
export interface Tema {
  id: string;
  font: Record<string, { normal: string; bold: string; italics: string; bolditalics: string }>;
  certificato(p: Pratica): object;
  diniego(p: Pratica): object;
}
