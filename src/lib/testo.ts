export const riempi = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

export const plurale = (forme: { one: string; other: string }, n: number, lingua: string) =>
  riempi(new Intl.PluralRules(lingua).select(n) === 'one' ? forme.one : forme.other, { n });

export const dataEstesa = (iso: string, lingua: string) =>
  new Intl.DateTimeFormat(lingua, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

export const decimale = (n: number, lingua: string) =>
  new Intl.NumberFormat(lingua, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
