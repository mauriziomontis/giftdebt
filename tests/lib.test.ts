import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { calcolaCredito, compleanni, inPeriodo } from '../src/lib/credito';
import { confrontaLingue, leggiQuestionario } from '../src/lib/questionario';

describe('credito', () => {
  it('non conta il compleanno non ancora arrivato', () => {
    expect(compleanni('1990-12-26', '1990-12-26', '2026-12-23')).toBe(35);
    expect(compleanni('1990-12-26', '1990-12-26', '2026-12-26')).toBe(36);
  });
  it('gestisce chi nasce a gennaio e i periodi parziali', () => {
    expect(compleanni('2000-01-01', '2000-01-01', '2026-12-23')).toBe(26);
    expect(compleanni('1990-12-26', '2020-01-01', '2024-12-31')).toBe(5);
  });
  it('toglie gli anni onesti e tiene separati gli interessi', () => {
    const c = calcolaCredito('1990-12-26', '1990-12-26', '2026-12-23', 3);
    expect(c).toMatchObject({ anni: 35, dovuti: 70, ricevuti: 38, credito: 32 });
    expect(c.dovuti - c.ricevuti).toBe(c.credito);
    expect(calcolaCredito('1990-12-26', '1990-12-26', '2026-12-23').interessi).toBeCloseTo(14.99, 2);
    expect(calcolaCredito('1990-12-26', '1990-12-26', '2026-12-23', 99).credito).toBe(0);
  });
  it('applica il periodo 15 dicembre - 6 gennaio', () => {
    expect(['2000-12-15', '2000-12-31', '2000-01-01', '2000-01-06'].every(inPeriodo)).toBe(true);
    expect(['2000-12-14', '2000-01-07', '2000-07-20', ''].some(inPeriodo)).toBe(false);
  });
});

describe('questionario', () => {
  const ok = '## Domanda?\nid: a\n- Uno\n- Due => Secondo\n';
  it('legge il file italiano', () => {
    const d = leggiQuestionario(readFileSync('src/content/questionari/it.md', 'utf8'));
    expect(d.map((x) => x.id)).toEqual(['frase', 'grande', 'recidivi', 'carta', 'rancore', 'risarcimento']);
    expect(d[2]).toMatchObject({ tipo: 'multipla' });
  });
  it('usa il testo alternativo per il PDF', () => {
    expect(leggiQuestionario(ok)[0]).toEqual({ id: 'a', testo: 'Domanda?', tipo: 'singola', pdf: 'Domanda?', opzioni: [{ testo: 'Uno', pdf: 'Uno' }, { testo: 'Due', pdf: 'Secondo' }] });
  });
  it.each([
    ['## X\n- a\n- b', /riga 1: manca "id:"/],
    ['## X\nid: a\n- a', /meno di due opzioni/],
    ['## X\nid: a\ntipo: boh\n- a\n- b', /riga 3: tipo "boh"/],
    [ok + ok, /già usato/],
    ['## X\nid: a\nciao\n- a\n- b', /riga 3: riga non riconosciuta/],
  ])('segnala gli errori con la riga', (md, msg) => expect(() => leggiQuestionario(md, 'it.md')).toThrow(msg));
  it.each(['en', 'es', 'es-419'])('%s ha le stesse domande dell\'italiano', (l) => {
    const leggi = (x: string) => leggiQuestionario(readFileSync(`src/content/questionari/${x}.md`, 'utf8'), `${x}.md`);
    expect(() => confrontaLingue(leggi('it'), leggi(l), `${l}.md`)).not.toThrow();
  });
  it('segnala le traduzioni disallineate', () => {
    expect(() => confrontaLingue(leggiQuestionario(ok), leggiQuestionario(ok + '- Tre'), 'en.md')).toThrow(/en\.md, domanda 1/);
  });
});
