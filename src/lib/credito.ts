/** Regole di calcolo. Le date sono stringhe ISO AAAA-MM-GG, senza fusi orari. */

export const TASSO_MORA = 0.02;

export interface Credito {
  /** Compleanni festeggiati nel periodo, esclusa la nascita. */
  anni: number;
  dovuti: number;
  ricevuti: number;
  credito: number;
  /** Interessi scherzosi, separati dal credito. */
  interessi: number;
}

const valida = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso);

/** Dal 15 dicembre al 6 gennaio, estremi inclusi. */
export function inPeriodo(nascita: string): boolean {
  const mmgg = nascita.slice(5);
  return valida(nascita) && (mmgg >= '12-12' || mmgg <= '01-12');
}

export function compleanni(nascita: string, dal: string, al: string): number {
  if (![nascita, dal, al].every(valida)) return 0;
  const mmgg = nascita.slice(5);
  let n = 0;
  for (let anno = Number(nascita.slice(0, 4)) + 1; anno <= Number(al.slice(0, 4)); anno++) {
    const giorno = `${anno}-${mmgg}`;
    if (giorno >= dal && giorno <= al) n++;
  }
  return n;
}

export function calcolaCredito(nascita: string, dal: string, al: string, anniOnesti = 0): Credito {
  const anni = compleanni(nascita, dal, al);
  const onesti = Math.min(Math.max(0, Math.trunc(anniOnesti) || 0), anni);
  const credito = anni - onesti;
  // Rendita posticipata: un regalo arretrato l'anno, capitalizzato al 2%.
  const montante = ((1 + TASSO_MORA) ** credito - 1) / TASSO_MORA;
  return { anni, dovuti: anni * 2, ricevuti: anni + onesti, credito, interessi: montante - credito };
}

export function oggiIso(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
