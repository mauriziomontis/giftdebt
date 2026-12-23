import type { Pratica, Tema } from '../tipi';
import { dataEstesa, decimale, plurale, riempi } from '../../lib/testo';
import { colori as c } from './config';
import { barre, sfondo, stemma, timbroRiquadro, timbroTondo } from './grafica';
import narrow from '@fontsource/archivo-narrow/files/archivo-narrow-latin-400-normal.woff?url';
import narrowB from '@fontsource/archivo-narrow/files/archivo-narrow-latin-700-normal.woff?url';
import atto from '@fontsource/old-standard-tt/files/old-standard-tt-latin-400-normal.woff?url';
import attoB from '@fontsource/old-standard-tt/files/old-standard-tt-latin-700-normal.woff?url';
import attoI from '@fontsource/old-standard-tt/files/old-standard-tt-latin-400-italic.woff?url';
import macchina from '@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff?url';
import macchinaExt from '@fontsource/courier-prime/files/courier-prime-latin-ext-700-normal.woff?url';
import firmaA from '@fontsource/mrs-saint-delafield/files/mrs-saint-delafield-latin-400-normal.woff?url';
import firmaB from '@fontsource/herr-von-muellerhoff/files/herr-von-muellerhoff-latin-400-normal.woff?url';

const uno = (f: string) => ({ normal: f, bold: f, italics: f, bolditalics: f });
const W = 595.28;
const H = 841.89;
const X = 46;
const LARGO = W - 2 * X;

/** Testo "battuto a macchina"; le lettere fuori dal latino di base (š, ő, ł…) usano il font esteso. */
const battuto = (s: string, extra: object = {}) =>
  (s.match(/[\u0100-\u0130\u0132-\u0151\u0154-\u02ba]+|[^\u0100-\u0130\u0132-\u0151\u0154-\u02ba]+/g) ?? ['']).map((text) => ({
    text, font: /^[\u0100-\u02ba]/.test(text) && !/^[\u0131\u0152\u0153]/.test(text) ? 'MacchinaExt' : 'Macchina', ...extra,
  }));

function testata(p: Pratica) {
  const { pdf } = p.t;
  return {
    columns: [
      { width: 104, svg: stemma(), fit: [50, 50] },
      { width: '*', alignment: 'center', margin: [0, 6, 0, 0], stack: [
        { text: pdf.ente, font: 'Narrow', bold: true, fontSize: 19, color: c.inchiostro, characterSpacing: 0.6 },
        { text: pdf.reparto, font: 'Narrow', fontSize: 9.5, color: c.inchiostro, margin: [0, 2, 0, 0] },
      ] },
      { width: 104, alignment: 'right', margin: [0, 4, 0, 0], stack: [
        { text: pdf.protocollo, font: 'Narrow', fontSize: 8.5, color: c.inchiostro },
        { text: battuto(p.protocollo), fontSize: 9.5, margin: [0, 1, 0, 4] },
        { svg: barre(p.protocollo), width: 104, height: 16 },
      ] },
    ],
  };
}

const titolo = (t: string, norma: string) => [
  { text: t, bold: true, fontSize: 18, lineHeight: 1, alignment: 'center', margin: [0, 20, 0, 3] },
  { text: norma, italics: true, fontSize: 10, alignment: 'center', margin: [0, 0, 0, 11] },
];

const premesse = (righe: string[][]) =>
  righe.map(([a, b]) => ({ text: [{ text: `${a} `, italics: true }, b], margin: [18, 0, 0, 2.5] }));

function firme(p: Pratica, sinistra: string) {
  const { pdf } = p.t;
  const f = pdf.firme;
  const col = (ruolo: string, nome = '', font = 'Narrow') => ({
    width: 138, alignment: 'center', stack: [
      { text: ruolo, font: 'Narrow', fontSize: 9, color: c.inchiostro },
      { text: nome || ' ', font, fontSize: 23, color: c.inchiostro, lineHeight: 1, margin: [0, 6, 0, 0], noWrap: true },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 138, y2: 0, lineWidth: 0.6, lineColor: c.testo }] },
      { text: nome || ' ', font: 'Narrow', fontSize: 8.5, margin: [0, 2, 0, 0] },
    ],
  });
  const timbro = timbroTondo(pdf.timbroGiro, pdf.timbroCentro, p.oggi.slice(0, 4), 'Narrow');
  return { unbreakable: true, stack: [
    { columns: [col(sinistra), col(f.funzionario, f.nomeFunzionario, 'FirmaA'), { width: '*', text: '' }, col(f.direttrice, f.nomeDirettrice, 'FirmaB')], columnGap: 6 },
    { svg: timbro, width: 98, relativePosition: { x: 281, y: -74 } },
  ] };
}

const base = (p: Pratica, titoloDoc: string, fine: number, content: object[]) => ({
  pageSize: 'A4',
  pageMargins: [X, 42, X, 34],
  info: { title: titoloDoc, subject: p.t.pdf.disclaimer, creator: 'giftdebt' },
  background: (pagina: number) => (pagina === 1 ? { svg: sfondo(W, H, fine), width: W, height: H } : null),
  footer: () => ({ text: p.t.pdf.disclaimer, font: 'Narrow', bold: true, fontSize: 8.5, alignment: 'center', margin: [X, 8, X, 0] }),
  defaultStyle: { font: 'Atto', fontSize: 11, lineHeight: 1.12, color: c.testo },
  content,
});

function tagliando(p: Pratica, inFondo: boolean) {
  const { tagliando: g } = p.t.pdf;
  const n = p.credito.credito;
  const forma = new Intl.PluralRules(p.t.lingua).select(n) === 'one' ? g.testo.one : g.testo.other;
  const [prima, dopo] = forma.split('{chi}').map((x) => riempi(x, { n }));
  return {
    ...(inFondo ? { absolutePosition: { x: X, y: 664 } } : { pageBreak: 'before' }), stack: [
      { canvas: [{ type: 'line', x1: -X, y1: 0, x2: W - X, y2: 0, lineWidth: 0.8, dash: { length: 5, space: 4 }, lineColor: c.testo }] },
      { text: g.stacca, font: 'Narrow', fontSize: 8, alignment: 'center', margin: [0, 2, 0, 5] },
      { table: { widths: ['*', 106], body: [[
        { fillColor: c.rosa, border: [false, false, false, false], margin: [12, 9, 6, 9], stack: [
          { text: g.titolo, font: 'Narrow', bold: true, fontSize: 14, color: c.inchiostro, margin: [0, 0, 0, 4] },
          { text: [...(p.debitore ? battuto(riempi(g.caro, { nome: p.debitore }), { fontSize: 11 }) : [{ text: g.anonimo }]), ', ', prima, ...battuto(p.nome, { fontSize: 10.5 }), dopo], fontSize: 10.5 },
          { margin: [0, 7, 0, 0], columnGap: 14, columns: g.casella.map((v) => ({ width: 'auto', columnGap: 4, columns: [
            { width: 9, canvas: [{ type: 'rect', x: 0, y: 1, w: 8, h: 8, lineWidth: 0.8, lineColor: c.inchiostro }] },
            { width: 'auto', text: v, font: 'Narrow', fontSize: 9.5 },
          ] })) },
        ] },
        { fillColor: c.rosa, border: [false, false, false, false], alignment: 'center', margin: [0, 14, 8, 0], stack: [
          { text: String(p.credito.credito), font: 'Narrow', bold: true, fontSize: 42, lineHeight: 0.95, color: c.timbro },
          { text: plurale(p.t.sito.tabellone, p.credito.credito, p.t.lingua), font: 'Narrow', fontSize: 9.5, color: c.timbro },
        ] },
      ]] } },
    ],
  };
}

function certificato(p: Pratica) {
  const { pdf } = p.t;
  const L = p.t.lingua;
  const k = p.credito;
  const d = (iso: string) => dataEstesa(iso, L);
  const onesti = k.anni - k.credito;
  const cella = (text: string, o: object = {}) => ({ text, ...o });
  const righe: object[][] = [
    [cella(pdf.conto.dovuti), { text: battuto(String(k.dovuti)), alignment: 'right', margin: [0, 0.5, 0, 0] }],
    [{ text: [pdf.conto.ricevuti, onesti ? { text: ` (${plurale(pdf.conto.onesti, onesti, L)})`, italics: true } : ''] }, { text: battuto(`−${k.ricevuti}`), alignment: 'right', margin: [0, 0.5, 0, 0] }],
    [cella(pdf.conto.credito, { bold: true, fontSize: 12.5 }), { text: battuto(String(k.credito)), fontSize: 14, alignment: 'right', color: c.timbro, margin: [0, 0, 0, 0] }],
    [cella(pdf.conto.interessi, { italics: true }), { text: battuto(decimale(k.interessi, L)), alignment: 'right', margin: [0, 0.5, 0, 0] }],
  ];
  // Una pagina finché ci sta; con un questionario lungo il tagliando passa sulla seconda.
  const righeRisposte = p.risposte.reduce((n, r) => n + Math.max(1, Math.ceil(r.valore.length / 46)), 0);
  const unaPagina = righeRisposte + (p.nome.length > 28 ? 1 : 0) <= 7;
  return base(p, pdf.titolo, unaPagina ? 646 : 800, [
    testata(p),
    ...titolo(pdf.titolo, pdf.norma),
    { text: [pdf.chi[0], ...battuto(p.nome), pdf.chi[1], ...battuto(d(p.nascita)), pdf.chi[2]], margin: [0, 0, 0, 6] },
    ...premesse(pdf.premesse),
    { text: pdf.dichiara, bold: true, fontSize: 14, alignment: 'center', characterSpacing: 2.5, margin: [0, 5, 0, 4] },
    { text: [pdf.formula[0], ...battuto(d(p.dal)), pdf.formula[1], ...battuto(d(p.al)), pdf.formula[2]], margin: [0, 0, 0, 7] },
    { table: { widths: ['*', 66], body: righe }, layout: {
      hLineWidth: (i: number) => (i === 0 || i === 4 ? 1 : i === 2 || i === 3 ? 0.8 : 0.3), vLineWidth: () => 0,
      hLineColor: () => c.inchiostro, paddingTop: () => 2.6, paddingBottom: () => 1.6 } },
    { svg: timbroRiquadro(pdf.timbroCredito, p.protocollo, 'Narrow'), width: 158, relativePosition: { x: 268, y: -66 } },
    { text: pdf.istruttoria, font: 'Narrow', bold: true, fontSize: 11, color: c.inchiostro, margin: [0, 9, 0, 2] },
    { table: { widths: [200, '*'], body: p.risposte.map((r) => [
      { text: r.etichetta, font: 'Narrow', fontSize: 9.5 }, { text: battuto(r.valore), fontSize: 9.5, margin: [0, 2, 0, 0] }]) }, layout: {
      hLineWidth: () => 0.3, vLineWidth: () => 0, hLineColor: () => c.inchiostro, paddingTop: () => 1.8, paddingBottom: () => 0.6 } },
    { text: riempi(pdf.data, { data: d(p.oggi) }), margin: [0, 13, 0, 12] },
    firme(p, pdf.firme.dichiarante),
    tagliando(p, unaPagina),
  ]);
}

function diniego(p: Pratica) {
  const { pdf } = p.t;
  const g = pdf.diniego;
  return base(p, g.titolo, 800, [
    testata(p),
    ...titolo(g.titolo, g.norma).map((x, i) => (i ? { ...x, margin: [0, 0, 0, 30] } : { ...x, fontSize: 24, margin: [0, 44, 0, 4] })),
    { fontSize: 13, lineHeight: 1.3, stack: [
      { text: [g.apertura[0], ...battuto(p.nome), g.apertura[1], ...battuto(dataEstesa(p.nascita, p.t.lingua)), g.apertura[2]], margin: [0, 0, 0, 10] },
      ...premesse(g.premesse).map((x) => ({ ...x, margin: [18, 0, 0, 7] })),
      { text: g.dispone, bold: true, fontSize: 18, characterSpacing: 2.5, alignment: 'center', margin: [0, 14, 0, 10] },
      { text: g.testo, margin: [0, 0, 0, 12] },
      { text: g.ricorso, italics: true, margin: [0, 0, 0, 26] },
      { text: riempi(pdf.data, { data: dataEstesa(p.oggi, p.t.lingua) }), margin: [0, 0, 0, 22] },
    ] },
    firme(p, pdf.firme.presaVisione),
    { svg: timbroRiquadro(pdf.timbroNo, p.protocollo, 'Narrow', 180), width: 250, relativePosition: { x: LARGO / 2 - 125, y: 14 } },
  ]);
}

export const poloNord: Tema = {
  id: 'polo-nord',
  font: {
    Narrow: { normal: narrow, bold: narrowB, italics: narrow, bolditalics: narrowB },
    Atto: { normal: atto, bold: attoB, italics: attoI, bolditalics: attoB },
    Macchina: uno(macchina), MacchinaExt: uno(macchinaExt), FirmaA: uno(firmaA), FirmaB: uno(firmaB),
  },
  certificato, diniego,
};
