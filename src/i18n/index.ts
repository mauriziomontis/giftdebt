import it from './it';
import { leggiQuestionario, confrontaLingue, type Domanda } from '../lib/questionario';

/** Per aggiungere una lingua: un file qui e uno in content/questionari. */
export const lingue = { it } as const;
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
