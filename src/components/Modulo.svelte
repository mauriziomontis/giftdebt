<script lang="ts">
  import { tick } from 'svelte';
  import Miniatura from './Miniatura.svelte';
  import type { Testi } from '../i18n/it';
  import type { Domanda } from '../lib/questionario';
  import { calcolaCredito, inPeriodo, oggiIso } from '../lib/credito';
  import { decimale, plurale, riempi } from '../lib/testo';

  let { t, domande }: { t: Testi; domande: Domanda[] } = $props();
  const f = t.form;
  const oggi = oggiIso();
  const vuote = () => Object.fromEntries(domande.map((d) => [d.id, d.tipo === 'scala' ? [0] : []])) as Record<string, number[]>;

  let passo = $state(0);
  let nome = $state('');
  let cognome = $state('');
  let nascita = $state('');
  let onesti = $state<number | null>(0);
  let avvisi = $state(true);
  let invito = $state<'' | 'copiato' | 'manuale'>('');
  let risposte = $state(vuote());
  let errori = $state<Record<string, string>>({});
  let stato = $state<'attesa' | 'lavoro' | 'pronto'>('attesa');
  let file = $state<File | null>(null);
  let url = '';
  let foglio: HTMLElement;

  const nascitaOk = $derived(/^\d{4}-/.test(nascita) && nascita >= '1900-01-01' && nascita <= oggi);
  const accolta = $derived(nascitaOk && inPeriodo(nascita));
  const credito = $derived(accolta ? calcolaCredito(nascita, nascita, oggi, onesti ?? 0) : null);
  const diniego = $derived(nascitaOk && !accolta);
  const condivisibile = $derived(!!file && !!navigator.canShare?.({ files: [file] }));
  const browserInterno = /Instagram|FBAN|FBAV|FB_IAB/i.test(globalThis.navigator?.userAgent ?? '');

  // Tabellone: le cifre girano fino al nuovo credito.
  let mostrato = $state(0);
  $effect(() => {
    const meta = credito?.credito ?? 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { mostrato = meta; return; }
    const id = setInterval(() => {
      if (mostrato === meta) clearInterval(id);
      else mostrato += Math.sign(meta - mostrato);
    }, 28);
    return () => clearInterval(id);
  });
  const cifre = $derived(String(mostrato).padStart(3, '0').split(''));

  function controlla(p: number) {
    const e: Record<string, string> = {};
    if (p === 0) {
      if (!nome.trim()) e.nome = f.err.nome;
      if (!cognome.trim()) e.cognome = f.err.cognome;
      if (!nascitaOk) e.nascita = f.err.nascita;
      else if (accolta && !credito?.credito) e.onesti = f.zero;
    }
    if (p === 1) for (const d of domande) if (!risposte[d.id].length) e[d.id] = f.err.domanda;
    errori = e;
    return !Object.keys(e).length;
  }

  async function vai(p: number) {
    passo = p;
    stato = 'attesa';
    await tick();
    foglio.focus({ preventScroll: true });
    foglio.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  async function invia(ev: SubmitEvent) {
    ev.preventDefault();
    if (!controlla(passo)) {
      await tick();
      foglio.querySelector<HTMLElement>('[aria-invalid="true"] input, input[aria-invalid="true"]')?.focus();
      return;
    }
    if (passo === 0) return vai(diniego ? 2 : 1);
    if (passo === 1) return vai(2);
    scarica();
  }

  // Un errore corretto sparisce subito.
  $effect(() => {
    if (nome.trim()) delete errori.nome;
    if (cognome.trim()) delete errori.cognome;
    if (nascitaOk) delete errori.nascita;
    if (credito?.credito) delete errori.onesti;
  });

  function scegli(d: Domanda, i: number) {
    const r = risposte[d.id];
    if (d.tipo !== 'multipla') risposte[d.id] = [i];
    else risposte[d.id] = r.includes(i) ? r.filter((x) => x !== i) : [...r, i].sort((a, b) => a - b);
    delete errori[d.id];
  }

  async function scarica() {
    stato = 'lavoro';
    delete errori.pdf;
    try {
      const { generaPdf } = await import('../lib/genera');
      const codice = [...crypto.getRandomValues(new Uint32Array(1))][0] % 100000;
      const blob = await generaPdf({
        t, nascita, oggi, dal: nascita, al: oggi,
        nome: `${nome.trim()} ${cognome.trim()}`,
        avvisi: accolta && avvisi,
        protocollo: `URA-${oggi.slice(0, 4)}-${String(codice).padStart(5, '0')}`,
        credito: credito ?? calcolaCredito(nascita, nascita, oggi),
        risposte: domande.map((d) => ({ etichetta: d.pdf, valore: risposte[d.id].map((i) => d.opzioni[i].pdf).join(', ') })),
      }, accolta);
      file = new File([blob], `${accolta ? t.pdf.file : t.pdf.fileDiniego}.pdf`, { type: 'application/pdf' });
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      stato = 'pronto';
    } catch (e) {
      console.error(e);
      errori.pdf = f.err.pdf;
      stato = 'attesa';
    }
  }

  async function condividi() {
    if (file) await navigator.share({ files: [file] }).catch(() => {});
  }

  // Manda solo l'indirizzo del sito, mai i dati della pratica.
  const indirizzo = location.origin + location.pathname;
  async function invita() {
    if (navigator.share) return navigator.share({ title: t.sito.titolo, text: f.invitaDomanda, url: indirizzo }).catch(() => {});
    try {
      await navigator.clipboard.writeText(indirizzo);
      invito = 'copiato';
    } catch {
      invito = 'manuale';
    }
  }

  function nuovo() {
    nome = cognome = nascita = '';
    avvisi = true; invito = '';
    onesti = 0; risposte = vuote(); errori = {}; file = null;
    vai(0);
  }
</script>

{#snippet errore(k: string)}
  {#if errori[k]}<p class="errore" id="err-{k}">{errori[k]}</p>{/if}
{/snippet}

<div class="tabellone" class:spento={!credito}>
  <div class="cifre" aria-hidden="true">{#each cifre as c, i (i)}{#key c}<span>{c}</span>{/key}{/each}</div>
  <p aria-live="polite">
    {#if credito}
      <strong><span class="sr">{credito.credito} </span>{plurale(t.sito.tabellone, credito.credito, t.lingua)}</strong>
      <span>{riempi(t.sito.tabelloneInteressi, { n: decimale(credito.interessi, t.lingua) })}</span>
    {:else}
      <strong>{diniego ? t.sito.tabelloneFuori : t.sito.tabelloneVuoto}</strong>
    {/if}
  </p>
</div>

<div class="pila copia-{passo}">
  <form class="foglio" bind:this={foglio} tabindex="-1" novalidate onsubmit={invia} autocomplete="off" aria-label={f.passi[passo]}>
    <header>
      <h2>{f.passi[passo]}</h2>
      <p>{f.copie[passo]}, {passo + 1}/3</p>
    </header>

    {#if passo === 0}
      <label class="campo">{f.nascita}
        <input type="date" bind:value={nascita} min="1900-01-01" max={oggi} aria-invalid={!!errori.nascita} aria-describedby="err-nascita" />{@render errore('nascita')}</label>
      <div class="due">
        <label class="campo">{f.nome}
          <input type="text" bind:value={nome} maxlength="40" aria-invalid={!!errori.nome} aria-describedby="err-nome" />{@render errore('nome')}</label>
        <label class="campo">{f.cognome}
          <input type="text" bind:value={cognome} maxlength="40" aria-invalid={!!errori.cognome} aria-describedby="err-cognome" />{@render errore('cognome')}</label>
      </div>
      {#if diniego}
        <p class="avviso">{f.fuori}</p>
      {:else}
        <label class="campo">{f.onesti}
          <input class="corto" type="number" inputmode="numeric" bind:value={onesti} min="0" max={credito?.anni ?? 120} aria-invalid={!!errori.onesti} aria-describedby="err-onesti" />
          <small>{credito?.anni && onesti ? plurale(f.onestiSu, credito.anni, t.lingua) : f.onestiAiuto}</small>{@render errore('onesti')}</label>
      {/if}
    {:else if passo === 1}
      {#each domande as d (d.id)}
        <fieldset aria-invalid={!!errori[d.id]}>
          <legend>{d.testo}</legend>
          {#if d.tipo === 'multipla'}<small>{f.multipla}</small>{/if}
          {#if d.tipo === 'scala'}
            <output>{d.opzioni[risposte[d.id][0]].testo}</output>
            <div class="scala">
              <input type="range" min="0" max={d.opzioni.length - 1} value={risposte[d.id][0]} aria-label={d.testo}
                aria-valuetext={d.opzioni[risposte[d.id][0]].testo} oninput={(e) => scegli(d, Number(e.currentTarget.value))} />
              <div class="tacche" aria-hidden="true">{#each d.opzioni as _, i (i)}<span></span>{/each}</div>
              <div class="estremi" aria-hidden="true"><span>{d.opzioni[0].testo}</span><span>{d.opzioni.at(-1)?.testo}</span></div>
            </div>
          {:else}
            <div class="scelte">
              {#each d.opzioni as o, i (i)}
                <label><input type={d.tipo === 'multipla' ? 'checkbox' : 'radio'} name={d.id} checked={risposte[d.id].includes(i)} onchange={() => scegli(d, i)} /><span>{o.testo}</span></label>
              {/each}
            </div>
          {/if}
          {@render errore(d.id)}
        </fieldset>
      {/each}
    {:else}
      <div class="ritiro">
        <Miniatura {t} nome={`${nome.trim()} ${cognome.trim()}`} credito={credito?.credito ?? 0}
          etichetta={plurale(t.sito.tabellone, credito?.credito ?? 0, t.lingua)} {accolta} {avvisi} timbrata={stato === 'pronto'} />
        <div>
          {#if stato === 'pronto'}
            <div role="status">
              <h3>{f.pronto}</h3>
              <p>{accolta ? f.prontoTesto : f.prontoTestoDiniego}</p>
            </div>
            {#if browserInterno}<p class="avviso">{f.browserInterno}</p>{/if}
            <div class="invito">
              <p>{f.invitaDomanda}</p>
              <button type="button" class="secondario" onclick={invita}>{f.invita}</button>
              <p role="status">{invito === 'copiato' ? f.copiato : invito === 'manuale' ? indirizzo : ''}</p>
            </div>
          {:else if accolta}
            <p class="riepilogo">{plurale(f.riepilogo, credito?.credito ?? 0, t.lingua)} {credito?.credito} {plurale(t.sito.tabellone, credito?.credito ?? 0, t.lingua)}</p>
            <label class="spunta"><input type="checkbox" bind:checked={avvisi} />
              <span><b>{f.avvisi}</b><small>{f.avvisiAiuto}</small></span></label>
          {:else}
            <p class="avviso">{f.fuori}</p>
          {/if}
        </div>
      </div>
    {/if}

    {@render errore('pdf')}
    <footer>
      {#if stato === 'pronto'}
        {#if condivisibile}<button type="button" class="primario" onclick={condividi}>{f.condividi}</button>{/if}
        <button type="submit" class={condivisibile ? 'secondario' : 'primario'}>{accolta ? f.scarica : f.scaricaDiniego}</button>
        <button type="button" class="secondario" onclick={nuovo}>{f.nuovo}</button>
      {:else}
        <button type="submit" class="primario" disabled={stato === 'lavoro'}>
          {passo < 2 ? f.avanti : stato === 'lavoro' ? f.preparo : accolta ? f.scarica : f.scaricaDiniego}</button>
        {#if passo > 0}<button type="button" class="secondario" onclick={() => vai(diniego ? 0 : passo - 1)}>{f.indietro}</button>{/if}
      {/if}
    </footer>
    {#if passo === 0}<p class="garanzia">{f.garanzia}</p>{/if}
  </form>
</div>