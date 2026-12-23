# giftdebt - Gift Debt Calculator

Webapp goliardica per chi è nato vicino a Natale e riceve un regalo solo per due feste.
Si compila un modulo e si scarica un'autocertificazione in PDF con i regali arretrati.
Il documento non ha alcun valore legale.

Tutto avviene nel browser: nessun dato del modulo viene salvato o inviato.

## Avvio

Serve Node 22.12 o successivo.

```sh
npm install
npm run dev      # sviluppo
npm test         # calcolo e questionario
npm run build    # sito statico in dist/
```

## Pubblicazione

1. In GitHub: Settings, Pages, Source: "GitHub Actions".
2. Push sul ramo `main`.

Indirizzo del sito e link al codice si ricavano dal repository: non c'è nulla da configurare.

## Cambiare le domande

Le domande stanno in `src/content/questionari/`, un file per lingua (`it.md`, `en.md`, `es.md`, `es-419.md`).
Una domanda nuova va aggiunta in tutti i file, nella stessa posizione:

```md
## Era davvero più grande?
id: grande
tipo: singola
pdf: Maggiore dimensione del regalo

- Sì => Confermata, con riserva
- No
```

| Riga | Significato |
|---|---|
| `##` | Testo della domanda |
| `id` | Nome breve, uguale in tutte le lingue |
| `tipo` | `singola` (predefinito), `multipla` o `scala` |
| `pdf` | Etichetta nel PDF; se manca si usa la domanda |
| `- a => b` | Opzione `a` nel modulo, `b` nel PDF |

Un errore nel file ferma la build e indica la riga. Il sito già online resta com'è.
Fino a circa 10 domande il certificato sta in una pagina.

## Struttura

- `src/lib`: calcolo del credito, lettura del questionario
- `src/i18n`: testi del sito e del PDF, un file per lingua
- `public/anteprime`: immagini per le anteprime sui social
- `src/themes/polo-nord`: colori, grafica e layout del PDF
- `src/components/Modulo.svelte`: il modulo


## Disclaimer 

La webapp è stata implementate con l'ausilio di strumenti AI. Idee, architettura, orchestrazione e goliardia sono invece basate su HI (Human Intelligence).