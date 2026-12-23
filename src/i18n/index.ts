import it from './it';
import en from './en';
import es from './es';
import es419 from './es-419';
import { leggiQuestionario, confrontaLingue, type Domanda } from '../lib/questionario';

/** Per aggiungere una lingua: un file qui, uno in content/questionari e un'immagine in public/anteprime. */
export const lingue = { it, en, es, 'es-419': es419 };
export const nomi: Record<keyof typeof lingue, string> = { it: 'Italiano', en: 'English', es: 'Español (España)', 'es-419': 'Español (Latam)' };
export type Lingua = keyof typeof lingue;

const sorgenti = import.meta.glob('../content/questionari/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export function questionario(lingua: Lingua): Domanda[] {
  const leggi = (l: string) => {
    const md = sorgenti[`../content/questionari/${l}.md`];
    if (!md) throw new Error(`Manca content/questionari/${l}.md`);
    return leggiQuestionario(md, `${l}.md`);
  };
  const domande = leggi(lingua);
  if (lingua !== 'it') confrontaLingue(leggi('it'), domande, `${lingua}.md`);
  return domande;
}
