/**
 * Legge un questionario scritto in Markdown. Gira solo in fase di build:
 * un file sbagliato ferma la pubblicazione con file e riga dell'errore.
 */
export type Tipo = 'singola' | 'multipla' | 'scala';

export interface Domanda {
  id: string;
  testo: string;
  tipo: Tipo;
  /** Etichetta nel PDF; se manca si usa la domanda. */
  pdf: string;
  opzioni: { testo: string; pdf: string }[];
}

const TIPI: Tipo[] = ['singola', 'multipla', 'scala'];

export function leggiQuestionario(md: string, file = 'questionario'): Domanda[] {
  const domande: (Domanda & { riga: number })[] = [];
  let q: (Domanda & { riga: number }) | undefined;
  let commento = false;

  const errore = (riga: number, msg: string): never => {
    throw new Error(`${file}, riga ${riga}: ${msg}`);
  };

  md.split(/\r?\n/).forEach((grezza, i) => {
    const n = i + 1;
    const riga = grezza.trim();
    if (commento || riga.startsWith('<!--')) {
      commento = !riga.includes('-->');
      return;
    }
    if (!riga || /^# /.test(riga)) return;

    if (riga.startsWith('## ')) {
      q = { id: '', testo: riga.slice(3).trim(), tipo: 'singola', pdf: '', opzioni: [], riga: n };
      domande.push(q);
      return;
    }
    if (!q) return; // testo introduttivo prima della prima domanda

    if (/^[-*] /.test(riga)) {
      const [testo, pdf] = riga.slice(2).split('=>').map((s) => s.trim());
      if (!testo) errore(n, 'opzione senza testo');
      q.opzioni.push({ testo, pdf: pdf || testo });
      return;
    }
    const m = riga.match(/^(\w+)\s*:\s*(.+)$/);
    if (!m) return errore(n, `riga non riconosciuta: "${riga}"`);
    const [, chiave, valore] = m;
    if (chiave === 'id') {
      if (!/^[a-z0-9-]+$/.test(valore)) errore(n, `id "${valore}": usa minuscole, cifre e trattini`);
      q.id = valore;
    } else if (chiave === 'tipo') {
      if (!TIPI.includes(valore as Tipo)) errore(n, `tipo "${valore}" sconosciuto (${TIPI.join(', ')})`);
      q.tipo = valore as Tipo;
    } else if (chiave === 'pdf') q.pdf = valore;
    else errore(n, `chiave "${chiave}" sconosciuta (id, tipo, pdf)`);
  });

  const visti = new Set<string>();
  for (const d of domande) {
    if (!d.id) errore(d.riga, `manca "id:" nella domanda "${d.testo}"`);
    if (visti.has(d.id)) errore(d.riga, `id "${d.id}" già usato`);
    if (d.opzioni.length < 2) errore(d.riga, `"${d.id}" ha meno di due opzioni`);
    visti.add(d.id);
  }
  if (!domande.length) errore(1, 'nessuna domanda trovata');
  return domande.map(({ riga, ...d }) => ({ ...d, pdf: d.pdf || d.testo }));
}

/** Le traduzioni devono avere le stesse domande, nello stesso ordine e con lo stesso numero di opzioni. */
export function confrontaLingue(base: Domanda[], altra: Domanda[], file: string): void {
  const firma = (d: Domanda) => `${d.id} (${d.tipo}, ${d.opzioni.length} opzioni)`;
  const n = Math.max(base.length, altra.length);
  for (let i = 0; i < n; i++) {
    const a = base[i] ? firma(base[i]) : 'nessuna domanda';
    const b = altra[i] ? firma(altra[i]) : 'nessuna domanda';
    if (a !== b) throw new Error(`${file}, domanda ${i + 1}: attesa ${a}, trovata ${b}`);
  }
}
