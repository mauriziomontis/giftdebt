import type { Tema } from './tipi';
import { poloNord } from './polo-nord/pdf';

/** Per aggiungere un tema: una cartella accanto a polo-nord e una riga qui. */
export const temi: Record<string, Tema> = { [poloNord.id]: poloNord };
