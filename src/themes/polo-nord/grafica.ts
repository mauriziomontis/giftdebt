import { colori as c } from './config';

const n = (x: number) => x.toFixed(1);

/** Rosone in stile banconota. */
function rosone(cx: number, cy: number, r: number, petali: number, ampiezza: number): string {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const fase = (k * Math.PI) / 3;
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * 2 * Math.PI;
      const q = r + ampiezza * Math.sin(petali * a + fase);
      d += `${i ? 'L' : 'M'}${n(cx + q * Math.cos(a))} ${n(cy + q * Math.sin(a))}`;
    }
    d += 'Z';
  }
  return `<path d="${d}" fill="none" stroke="${c.velina}" stroke-width="0.6"/>`;
}

function onda(x0: number, x1: number, y: number, verticale = false): string {
  let d = '';
  for (let k = 0; k < 3; k++) {
    for (let s = x0, i = 0; s <= x1; s += 3, i++) {
      const o = y + 3.2 * Math.sin(s / 7 + (k * 2 * Math.PI) / 3);
      d += `${i ? 'L' : 'M'}${verticale ? `${n(o)} ${n(s)}` : `${n(s)} ${n(o)}`}`;
    }
  }
  return `<path d="${d}" fill="none" stroke="${c.inchiostro}" stroke-width="0.45"/>`;
}

export function sfondo(w: number, h: number, fine: number): string {
  const m = 22;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    ${rosone(w / 2, fine / 2 + 20, 170, 12, 34)}${rosone(w / 2, fine / 2 + 20, 100, 9, 26)}${rosone(w / 2, fine / 2 + 20, 48, 7, 16)}
    ${onda(m, w - m, m)}${onda(m, w - m, fine)}${onda(m, fine, m, true)}${onda(m, fine, w - m, true)}
    <rect x="${m + 7}" y="${m + 7}" width="${w - 2 * m - 14}" height="${fine - m - 14}" fill="none" stroke="${c.inchiostro}" stroke-width="0.8"/>
  </svg>`;
}

/** Stemma: un pacco regalo ricevuto a metà. */
export function stemma(colore = c.inchiostro): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <g fill="none" stroke="${colore}" stroke-width="2.2" stroke-linejoin="round">
      <path d="M32 24H7v10h25zM10 34v24h22V34z" fill="${colore}"/>
      <path d="M32 24h25v10H32M54 34v24H32" stroke-dasharray="3.2 2.8"/>
      <path d="M32 24C22 24 14 18 17 11s13-1 15 13z" fill="${colore}" fill-opacity="0.25"/>
      <path d="M32 24c10 0 18-6 15-13s-13-1-15 13z" stroke-dasharray="3.2 2.8"/>
    </g></svg>`;
}

export function timbroTondo(giro: string, centro: string, sotto: string, font: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 160 160">
    <defs><path id="giro" d="M80 80m-58 0a58 58 0 1 1 116 0a58 58 0 1 1 -116 0"/></defs>
    <g transform="rotate(-14 80 80)" opacity="0.82">
      <g fill="none" stroke="${c.inchiostro}"><circle cx="80" cy="80" r="74" stroke-width="3"/><circle cx="80" cy="80" r="69" stroke-width="0.9"/><circle cx="80" cy="80" r="49" stroke-width="1.4"/></g>
      <text font-family="${font}" font-weight="bold" font-size="${n((12.5 * 41) / Math.max(41, giro.length))}" fill="${c.inchiostro}"><textPath xlink:href="#giro" href="#giro" textLength="362">${giro}</textPath></text>
      <text x="80" y="84" text-anchor="middle" font-family="${font}" font-weight="bold" font-size="25" fill="${c.inchiostro}">${centro}</text>
      <text x="80" y="100" text-anchor="middle" font-family="${font}" font-size="11" fill="${c.inchiostro}">${sotto}</text>
      <path d="M50 60h60M50 107h60" stroke="${c.inchiostro}" stroke-width="1"/>
    </g></svg>`;
}

export function timbroRiquadro(testo: string, sotto: string, font: string, largo = 230): string {
  const m = largo / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largo} 100">
    <g transform="rotate(-8 ${m} 50)" opacity="0.8">
      <rect x="10" y="22" width="${largo - 20}" height="56" rx="4" fill="none" stroke="${c.timbro}" stroke-width="3.2"/>
      <rect x="15" y="27" width="${largo - 30}" height="46" rx="2" fill="none" stroke="${c.timbro}" stroke-width="0.9"/>
      <text x="${m}" y="52" text-anchor="middle" font-family="${font}" font-weight="bold" font-size="${n(Math.min(22, ((largo - 44) * 2) / testo.length))}" fill="${c.timbro}">${testo}</text>
      <text x="${m}" y="67" text-anchor="middle" font-family="${font}" font-size="11.5" fill="${c.timbro}">${sotto}</text>
    </g></svg>`;
}

export function barre(codice: string): string {
  let x = 0;
  let s = '';
  for (const ch of codice) {
    const v = ch.charCodeAt(0);
    for (let b = 0; b < 4; b++) {
      const w = 0.7 + ((v >> b) & 1) * 0.9;
      s += `<rect x="${n(x)}" y="0" width="${n(w)}" height="16"/>`;
      x += w + 0.8 + ((v >> (b + 2)) & 1) * 0.7;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(x)} 16"><g fill="${c.testo}">${s}</g></svg>`;
}
